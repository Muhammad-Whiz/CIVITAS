import type { Metadata } from "next";
import { d1Query, fromBool } from "@/lib/d1";
import { getAuthUser } from "@/lib/auth";
import { EmptyState } from "@/components/admin/ui-bits";
import { InquiriesManager, type AdminInquiry } from "@/app/admin/inquiries/inquiries-manager";

export const metadata: Metadata = { title: "Inquiries" };
export const dynamic = "force-dynamic";

type InquiryRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  category: string;
  priority: string;
  status: string;
  assignedTo: string | null;
  response: string | null;
  isRead: number;
  createdAt: string;
  updatedAt: string;
};

export default async function InquiriesPage() {
  const user = await getAuthUser();
  const canManage =
    user?.role === "SUPER_ADMIN" ||
    user?.role === "ADMISSIONS_ADMIN" ||
    user?.role === "ACADEMIC_ADMIN";

  if (!canManage) {
    return (
      <div className="py-10">
        <EmptyState
          title="Inquiries inbox is restricted"
          description="Only Super Admin, Admissions and Academic admins can respond to contact inquiries."
        />
      </div>
    );
  }

  const inquiries = await d1Query<InquiryRow>(
    `SELECT * FROM ContactInquiry
       ORDER BY status ASC, createdAt DESC
       LIMIT 200`,
  );

  const serializable: AdminInquiry[] = inquiries.map((i) => ({
    id: i.id,
    name: i.name,
    email: i.email,
    phone: i.phone,
    subject: i.subject,
    message: i.message,
    category: i.category,
    priority: i.priority,
    status: i.status,
    assignedTo: i.assignedTo,
    response: i.response,
    isRead: fromBool(i.isRead),
    createdAt: i.createdAt,
    updatedAt: i.updatedAt,
  }));

  return <InquiriesManager initialInquiries={serializable} canManage={canManage} />;
}
