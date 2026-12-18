import type { Metadata } from "next";
import { ScheduleManager } from "./schedule-manager";

export const metadata: Metadata = { title: "Exam Schedule" };
export const dynamic = "force-dynamic";

/** Exam Schedule management — data lives in the client manager via the guarded API. */
export default function ExamSchedulePage() {
  return <ScheduleManager />;
}
