/**
 * Media Library — server-side storage layer (spec §5.5)
 *
 * Solves the historical "images fail after upload" problem:
 *  - Files are validated server-side (MIME whitelist + magic-byte sniff + size cap)
 *  - Storage keys are randomized (UUID) — no user-controlled paths
 *  - Binary payloads are stored as chunked base64 rows in the database, so uploads
 *    survive redeploys on Cloudflare Workers where the filesystem is ephemeral,
 *    and every insert stays within D1 bound-parameter limits.
 *  - Public delivery goes through /api/media/[id] with immutable cache headers.
 *  - When the institution provisions Cloudflare R2 credentials, `storeUpload`
 *    can be extended to write to R2 first (same metadata rows keep working).
 *
 * SECURITY: credentials never touch the browser. Only authorized roles may upload.
 */
import { d1Query, d1QuerySingle, d1Exec, genId } from "@/lib/d1";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
const CHUNK_B64 = 100 * 1024; // ~100 KB per bound parameter (D1-safe)

export const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "application/pdf": ".pdf",
};

/** Magic-byte sniffing — never trust the browser-supplied MIME type alone. */
function sniffMime(bytes: Uint8Array): string | null {
  if (bytes.length < 12) return null;
  const b = bytes;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return "image/gif";
  const riff = String.fromCharCode(b[0], b[1], b[2], b[3]);
  const webp = String.fromCharCode(b[8], b[9], b[10], b[11]);
  if (riff === "RIFF" && webp === "WEBP") return "image/webp";
  if (b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46) return "application/pdf";
  return null;
}

export type SessionLite = { sub: string; email: string; role: string };

export type MediaUploadResult =
  | { ok: true; assetId: string; url: string }
  | { ok: false; error: string; status: number };

export async function storeUpload(
  buf: Uint8Array,
  effectiveMime: string,
  meta: { filename: string; folder: string; tags?: string | null; altText?: string | null; caption?: string | null; uploadedBy: string },
): Promise<{ ok: true; assetId: string; url: string }> {
  const id = genId("media");
  const url = `/api/media/${id}`;
  const b64 = Buffer.from(buf).toString("base64");

  await d1Exec(
    `INSERT INTO MediaAsset (id, filename, url, folder, mimeType, sizeBytes, tags, altText, caption, uploadedBy, uploadedAt)
     VALUES (?,?,?,?,?,?,?,?,?,?,datetime('now'))`,
    id, meta.filename, url, meta.folder, effectiveMime, buf.length, meta.tags ?? null, meta.altText ?? null, meta.caption ?? null, meta.uploadedBy
  );

  const chunks: string[] = [];
  for (let i = 0; i < b64.length; i += CHUNK_B64) chunks.push(b64.slice(i, i + CHUNK_B64));
  for (let seq = 0; seq < chunks.length; seq++) {
    await d1Exec(
      `INSERT INTO MediaChunk (id, assetId, seq, data) VALUES (?,?,?,?)`,
      genId("mchunk"), id, seq, chunks[seq]
    );
  }
  return { ok: true, assetId: id, url };
}

export async function validateAndUpload(
  formData: FormData,
  session: SessionLite,
): Promise<MediaUploadResult> {
  const allowedRoles = ["SUPER_ADMIN", "CONTENT_EDITOR", "ADMISSIONS_ADMIN", "ACADEMIC_ADMIN", "FINANCE_ADMIN"];
  if (!allowedRoles.includes(session.role)) {
    return { ok: false, error: "Forbidden: your role cannot upload media.", status: 403 };
  }

  const file = formData.get("file");
  if (!(file instanceof File)) return { ok: false, error: "No file provided.", status: 400 };
  if (file.size === 0) return { ok: false, error: "Empty file.", status: 400 };
  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, error: `File exceeds the ${MAX_UPLOAD_BYTES / (1024 * 1024)} MB limit.`, status: 413 };
  }

  const declaredMime = (file.type || "").toLowerCase();
  const buf = new Uint8Array(await file.arrayBuffer());
  const sniffed = sniffMime(buf);
  const effectiveMime = sniffed ?? declaredMime;

  // Declared type must itself be whitelisted — a sender claiming "application/x-msdownload"
  // is rejected even if the bytes happen to be a valid image (tampering signal).
  if (declaredMime && !ALLOWED_MIME[declaredMime]) {
    return { ok: false, error: `Unsupported file type: ${declaredMime}. Allowed: JPG, PNG, WEBP, GIF, PDF.`, status: 415 };
  }
  if (!ALLOWED_MIME[effectiveMime]) {
    return { ok: false, error: `Unsupported file content. Allowed: JPG, PNG, WEBP, GIF, PDF.`, status: 415 };
  }
  if (sniffed && declaredMime && sniffed !== declaredMime) {
    return { ok: false, error: "File content does not match its declared type.", status: 415 };
  }

  const safeOriginal = (file.name || "upload").replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
  const folder = String(formData.get("folder") || "general").replace(/[^a-zA-Z0-9._-]/g, "-").slice(0, 60);

  const res = await storeUpload(buf, effectiveMime, {
    filename: safeOriginal,
    folder,
    tags: (formData.get("tags") as string | null)?.slice(0, 200) ?? null,
    altText: (formData.get("altText") as string | null)?.slice(0, 300) ?? null,
    caption: (formData.get("caption") as string | null)?.slice(0, 500) ?? null,
    uploadedBy: session.email,
  });
  return res;
}

/** Returns binary for a stored asset (or null). */
export async function readMediaBinary(assetId: string) {
  const asset = await d1QuerySingle<{ mimeType: string; filename: string }>(
    `SELECT mimeType, filename FROM MediaAsset WHERE id = ?`, assetId
  );
  if (!asset) return null;
  const chunks = await d1Query<{ data: string }>(
    `SELECT data FROM MediaChunk WHERE assetId = ? ORDER BY seq ASC`, assetId
  );
  let b64 = "";
  if (chunks.length > 0) {
    b64 = chunks.map((c) => c.data).join("");
  } else {
    const legacy = await d1QuerySingle<{ dataBase64: string | null }>(
      `SELECT dataBase64 FROM MediaAsset WHERE id = ?`, assetId
    );
    if (!legacy?.dataBase64) return null;
    b64 = legacy.dataBase64;
  }
  return { buffer: Buffer.from(b64, "base64"), mimeType: asset.mimeType, filename: asset.filename };
}

export type MediaRow = {
  id: string; filename: string; url: string; folder: string; mimeType: string;
  sizeBytes: number; tags: string | null; altText: string | null; caption: string | null;
  usedIn: string | null; uploadedBy: string | null; uploadedAt: string;
};

export async function listMedia(opts: { search?: string; folder?: string; mime?: string; limit?: number }) {
  const limit = Math.min(Math.max(opts.limit ?? 200, 1), 500);
  const conditions: string[] = [];
  const params: unknown[] = [];
  if (opts.search) {
    conditions.push("(filename LIKE ? OR tags LIKE ? OR altText LIKE ?)");
    const q = `%${opts.search}%`;
    params.push(q, q, q);
  }
  if (opts.folder) { conditions.push("folder = ?"); params.push(opts.folder); }
  if (opts.mime) { conditions.push("mimeType LIKE ?"); params.push(`${opts.mime}%`); }
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  return d1Query<MediaRow>(
    `SELECT id, filename, url, folder, mimeType, sizeBytes, tags, altText, caption, usedIn, uploadedBy, uploadedAt
     FROM MediaAsset ${where} ORDER BY uploadedAt DESC LIMIT ${limit}`, ...params
  );
}
