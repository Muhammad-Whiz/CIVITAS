import type { Metadata } from "next";
import { LeaveApprovals } from "./leave-approvals";

export const metadata: Metadata = { title: "Approvals" };
export const dynamic = "force-dynamic";

/** Leave approvals — data lives in the client manager via the guarded API. */
export default function PrincipalApprovalsPage() {
  return <LeaveApprovals />;
}
