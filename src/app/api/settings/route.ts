import { NextResponse } from "next/server";
import { d1Query } from "@/lib/d1";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await d1Query<{ key: string; value: string }>(
      "SELECT key, value FROM SiteSetting WHERE key IN ('popup_enabled','popup_delay_seconds','popup_duration_seconds','strip_enabled','strip_content','birthday_celebration_enabled')"
    );
    const settings: Record<string, string> = {};
    for (const r of rows) settings[r.key] = r.value;
    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json({ settings: {} });
  }
}
