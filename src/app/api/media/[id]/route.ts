import { NextRequest, NextResponse } from "next/server";
import { readMediaBinary } from "@/lib/media";

/**
 * GET /api/media/[id] — public media delivery.
 * Storage keys are random UUIDs (not guessable), content is immutable once
 * uploaded, so responses are cached at the edge for a year.
 */
export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  // Strict id shape — random ids from genId; reject traversal/odd input
  if (!/^[a-zA-Z0-9_-]{4,40}$/.test(id)) {
    return NextResponse.json({ error: "Invalid media id." }, { status: 400 });
  }

  const media = await readMediaBinary(id);
  if (!media) {
    return NextResponse.json({ error: "Media not found." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(media.buffer), {
    status: 200,
    headers: {
      "Content-Type": media.mimeType,
      "Content-Length": String(media.buffer.length),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": `inline; filename="${media.filename}"`,
    },
  });
}
