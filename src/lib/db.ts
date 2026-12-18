import { PrismaClient } from '@prisma/client'
import { PrismaD1 } from '@prisma/adapter-d1'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function createPrisma(): PrismaClient {
  const log: ("query" | "info" | "warn" | "error")[] = process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error']

  // On Cloudflare Workers, the D1 binding is available via getCloudflareContext().env.DB
  // In local dev (Node), use DATABASE_URL=file:./db/custom.db
  try {
    // Dynamic import to avoid bundling issues in local dev
    const d1Binding = (globalThis as unknown as { DB?: unknown }).DB
    if (d1Binding) {
      return new PrismaClient({
        adapter: new PrismaD1(d1Binding as never),
        log,
      })
    }
  } catch {}

  // Local dev: standard SQLite via DATABASE_URL
  return new PrismaClient({ log })
}

export const db =
  globalForPrisma.prisma ??
  createPrisma()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db

// Direct D1 access helper - uses OpenNext's getCloudflareContext() on Workers
type D1Like = { prepare: (sql: string) => { first: () => Promise<Record<string, unknown> | null>; all: () => Promise<unknown[]>; run: () => Promise<unknown> } }

export async function getD1(): Promise<D1Like | null> {
  try {
    // OpenNext exposes the Cloudflare env via getCloudflareContext()
    const { getCloudflareContext } = await import('@opennextjs/cloudflare')
    const ctx = await getCloudflareContext()
    const d1 = (ctx.env as unknown as { DB?: D1Like }).DB
    if (d1) return d1
  } catch {}
  return null
}
