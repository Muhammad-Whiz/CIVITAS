import type { Metadata } from "next";
import { MarksManager } from "./marks-manager";

export const metadata: Metadata = { title: "Marks Verification" };
export const dynamic = "force-dynamic";

/** Marks verification — data lives in the client manager via the guarded API. */
export default function MarksPage() {
  return <MarksManager />;
}
