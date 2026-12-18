/**
 * D1 query helper — production uses Cloudflare D1 binding via OpenNext.
 * Local dev uses Prisma + SQLite via a D1-compatible adapter.
 *
 * Provides a uniform D1Like API surface so all callers (auth, audit, rate-limit,
 * CMS routes, public form routes) work in BOTH environments without code changes.
 *
 * Error handling: all queries return empty/null/false on failure instead of
 * throwing, so server components render gracefully even if the binding is
 * temporarily unavailable.
 *
 * IMPORTANT for local dev: when no Cloudflare context is present, we fall back
 * to the Prisma SQLite client (src/lib/db). This is REQUIRED for local login
 * and CMS API routes to work — without it, every d1Query* call returns null
 * and every login attempt fails with "Invalid email or password."
 */
type D1Record = Record<string, unknown>

type D1Result = { results?: D1Record[]; meta?: unknown }

interface D1Like {
  prepare(sql: string): {
    bind(...values: unknown[]): {
      all(): Promise<D1Result>
      first<T = D1Record>(): Promise<T | null>
      run(): Promise<{ meta?: unknown; success?: boolean }>
    }
    all(): Promise<D1Result>
    first<T = D1Record>(): Promise<T | null>
    run(): Promise<{ meta?: unknown; success?: boolean }>
  }
  exec(sql: string): Promise<D1Result>
}

let cachedD1: D1Like | null = null

/**
 * Prisma-backed adapter that exposes a D1-compatible API surface.
 * Used when running locally (no Cloudflare Workers context).
 * Routes all SQL through Prisma's $queryRawUnsafe / $executeRawUnsafe
 * with parameterized ? placeholders (same syntax as D1).
 */
function makePrismaAdapter(prismaClient: {
  $queryRawUnsafe: (sql: string, ...params: unknown[]) => Promise<unknown[]>
  $executeRawUnsafe: (sql: string, ...params: unknown[]) => Promise<number>
}): D1Like {
  return {
    prepare(sql: string) {
      const runQuery = async (...values: unknown[]): Promise<D1Record[]> => {
        const results = await prismaClient.$queryRawUnsafe(sql, ...values)
        // Prisma raw queries return BigInt for SQLite COUNT/INTEGER aggregates;
        // D1 returns plain numbers. Normalize BigInt -> Number so page code that
        // does arithmetic on counts works identically in both environments.
        return (Array.isArray(results) ? results : []).map((row) => {
          if (row && typeof row === "object") {
            const out: D1Record = {}
            for (const [k, v] of Object.entries(row as D1Record)) {
              out[k] = typeof v === "bigint" ? Number(v) : v
            }
            return out
          }
          return row as D1Record
        })
      }
      const runExec = async (...values: unknown[]): Promise<number> => {
        return await prismaClient.$executeRawUnsafe(sql, ...values)
      }
      return {
        bind(...values: unknown[]) {
          return {
            all: async () => ({ results: await runQuery(...values) }),
            first: async <T = D1Record>(): Promise<T | null> => {
              const arr = await runQuery(...values)
              return (arr[0] as T) ?? null
            },
            run: async () => {
              const n = await runExec(...values)
              return { success: n > 0, meta: { changes: n } }
            },
          }
        },
        all: async () => ({ results: await runQuery() }),
        first: async <T = D1Record>(): Promise<T | null> => {
          const arr = await runQuery()
          return (arr[0] as T) ?? null
        },
        run: async () => {
          const n = await runExec()
          return { success: n > 0, meta: { changes: n } }
        },
      }
    },
    async exec(sql: string): Promise<D1Result> {
      // D1.exec takes multi-statement SQL with no parameters; Prisma equivalent
      // is $executeRawUnsafe which only runs one statement. We pass through as-is.
      try {
        await prismaClient.$executeRawUnsafe(sql)
      } catch {
        // Multi-statement SQL fails on Prisma raw exec; fall back to splitting
        const stmts = sql.split(';').map((s) => s.trim()).filter(Boolean)
        for (const s of stmts) {
          try { await prismaClient.$executeRawUnsafe(s) } catch { /* skip */ }
        }
      }
      return {}
    },
  }
}

export async function getD1(): Promise<D1Like | null> {
  if (cachedD1) return cachedD1

  // 1. Try Cloudflare Workers D1 binding (production)
  try {
    const mod = await import('@opennextjs/cloudflare')
    const ctx = await mod.getCloudflareContext()
    const d1 = (ctx.env as unknown as { DB?: D1Like }).DB
    if (d1) {
      cachedD1 = d1
      return d1
    }
  } catch {
    // Not on Cloudflare — fall through
  }

  // 2. Check process.env.DB (some Workers / test contexts expose D1 there)
  try {
    const envDB = (process.env as unknown as { DB?: D1Like }).DB
    if (envDB && typeof envDB === 'object' && 'prepare' in envDB) {
      cachedD1 = envDB as D1Like
      return cachedD1
    }
  } catch {
    // ignore
  }

  // 3. Local dev fallback: Prisma + SQLite
  try {
    const { db } = await import('@/lib/db')
    if (db && typeof db.$queryRawUnsafe === 'function' && typeof db.$executeRawUnsafe === 'function') {
      cachedD1 = makePrismaAdapter(db as unknown as {
        $queryRawUnsafe: (sql: string, ...params: unknown[]) => Promise<unknown[]>
        $executeRawUnsafe: (sql: string, ...params: unknown[]) => Promise<number>
      })
      return cachedD1
    }
  } catch (e) {
    console.error('[d1] Prisma fallback failed to initialize:', e instanceof Error ? e.message : String(e))
  }

  return null
}

/** Run a query that returns multiple rows */
export async function d1Query<T = D1Record>(sql: string, ...params: unknown[]): Promise<T[]> {
  try {
    const d1 = await getD1()
    if (!d1) return []
    const stmt = params.length > 0 ? d1.prepare(sql).bind(...params) : d1.prepare(sql)
    const result = await stmt.all()
    return (result.results ?? []) as T[]
  } catch (e) {
    console.error('[d1Query] error:', e instanceof Error ? e.message : String(e))
    return []
  }
}

/** Run a query that returns a single row (or null) */
export async function d1QuerySingle<T = D1Record>(sql: string, ...params: unknown[]): Promise<T | null> {
  try {
    const d1 = await getD1()
    if (!d1) return null
    const stmt = params.length > 0 ? d1.prepare(sql).bind(...params) : d1.prepare(sql)
    const result = await stmt.first<T>()
    return result ?? null
  } catch (e) {
    console.error('[d1QuerySingle] error:', e instanceof Error ? e.message : String(e))
    return null
  }
}

/** Run an INSERT/UPDATE/DELETE */
export async function d1Exec(sql: string, ...params: unknown[]): Promise<{ success: boolean }> {
  try {
    const d1 = await getD1()
    if (!d1) return { success: false }
    const stmt = params.length > 0 ? d1.prepare(sql).bind(...params) : d1.prepare(sql)
    const result = await stmt.run()
    return { success: result.success ?? true }
  } catch (e) {
    console.error('[d1Exec] error:', e instanceof Error ? e.message : String(e))
    return { success: false }
  }
}

/** Generate a cuid-like ID */
export function genId(prefix = ''): string {
  const ts = Date.now().toString(36)
  const rand = Math.random().toString(36).slice(2, 10)
  return `${prefix}${ts}${rand}`
}

/** Boolean to SQLite integer */
export function toBool(v: boolean): number {
  return v ? 1 : 0
}

/** SQLite integer to boolean */
export function fromBool(v: unknown): boolean {
  return v === 1 || v === true
}
