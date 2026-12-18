import { Building2, Mail, Phone, ShieldCheck } from "lucide-react";
import { requireStudentPage } from "@/lib/portal-page";
import { formatDate, initialsOf } from "@/lib/portal-format";
import { PageHeading } from "@/components/portal/page-heading";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export const metadata = {
  title: "Profile",
};

export const dynamic = "force-dynamic";

function maskCnic(cnic: string | null): string {
  if (!cnic) return "Not on record";
  const digits = cnic.replaceAll(/\D/g, "");
  if (digits.length < 5) return "•••••";
  return `••••••••••${digits.slice(-4)}`;
}

function InfoRow({ label, value, mono = false }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex flex-col gap-1 border-b border-border/70 py-3.5 last:border-b-0">
      <dt className="font-mono-label text-[9px] text-muted-foreground">{label}</dt>
      <dd className={mono ? "font-mono-label text-[12px] tracking-[0.08em] text-foreground" : "text-[14px] font-medium text-foreground"}>
        {value}
      </dd>
    </div>
  );
}

export default async function PortalProfilePage() {
  const { student } = await requireStudentPage();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-7">
      <PageHeading
        eyebrow="Digital Campus · Account"
        title="Profile"
        description="Your enrolment record as held by the institute. Corrections go through the Registrar Office. Nothing on this page can be edited in the portal."
      />

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        {/* Identity card */}
        <section aria-label="Student identity" className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="pointer-events-none absolute -right-10 -top-14 size-44 rounded-full bg-gold/10 blur-2xl" aria-hidden />
          <div className="relative flex flex-col items-center gap-4 text-center">
            <Avatar className="size-20 border-2 border-gold/40">
              <AvatarFallback className="bg-pine font-display text-[24px] font-bold text-gold dark:bg-pine-deep">
                {initialsOf(student.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="font-display text-[20px] font-bold tracking-tight text-foreground">{student.name}</h2>
              <p className="mt-1 font-mono-label text-[10px] text-gold">{student.rollNo}</p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Badge
                variant="outline"
                className={
                  student.status === "ACTIVE"
                    ? "rounded-full border-emerald-600/25 bg-emerald-500/10 font-mono-label text-[9px] text-emerald-700 dark:text-emerald-400"
                    : "rounded-full border-border bg-muted font-mono-label text-[9px] text-muted-foreground"
                }
              >
                <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
                {student.status}
              </Badge>
              <Badge variant="outline" className="rounded-full border-border bg-muted font-mono-label text-[9px] text-muted-foreground">
                Section {student.section}
              </Badge>
            </div>
            <div className="mt-1 flex w-full flex-col gap-2 border-t border-border/70 pt-4 text-left">
              <p className="flex items-center gap-2 text-[13px] text-muted-foreground">
                <Mail className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden />
                <span className="truncate">{student.email}</span>
              </p>
              <p className="flex items-center gap-2 text-[13px] text-muted-foreground">
                <Phone className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden />
                {student.phone ?? "Not on record"}
              </p>
            </div>
          </div>
        </section>

        {/* Academic + personal record */}
        <div className="flex flex-col gap-4">
          <section aria-labelledby="profile-academic" className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h3 id="profile-academic" className="font-display text-[16px] font-semibold tracking-tight text-foreground">
              Academic record
            </h3>
            <dl className="mt-2 grid gap-x-8 sm:grid-cols-2">
              <InfoRow label="Programme" value={student.programName} />
              <InfoRow label="Roll number" value={student.rollNo} mono />
              <InfoRow label="Current semester" value={`Semester ${student.semester}`} />
              <InfoRow label="Section" value={student.section} />
              <InfoRow label="Admission date" value={formatDate(student.admissionDate)} />
              <InfoRow label="Enrolment status" value={student.status} />
            </dl>
          </section>

          <section aria-labelledby="profile-personal" className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h3 id="profile-personal" className="font-display text-[16px] font-semibold tracking-tight text-foreground">
              Personal &amp; guardian record
            </h3>
            <dl className="mt-2 grid gap-x-8 sm:grid-cols-2">
              <InfoRow label="CNIC" value={maskCnic(student.cnic)} mono />
              <InfoRow label="Guardian name" value={student.guardianName ?? "Not on record"} />
              <InfoRow label="Phone" value={student.phone ?? "Not on record"} />
              <InfoRow label="Institutional email" value={student.email} />
            </dl>
          </section>

          <aside className="flex items-start gap-3 rounded-2xl border border-dashed border-gold/40 bg-gold/5 p-5">
            <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
            <p className="text-[13.5px] leading-relaxed text-muted-foreground">
              <span className="font-medium text-foreground">Corrections through the Registrar Office.</span> Name,
              guardian details, CNIC and contact changes must be requested in person at the Registrar Office, Block A. Bring
              your student ID card. Records are never edited from the portal.
            </p>
          </aside>

          <p className="flex items-center gap-2 text-[12px] text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-gold" aria-hidden />
            Your session is protected with an HttpOnly signed cookie. Sign out on shared devices.
          </p>
        </div>
      </div>
    </div>
  );
}
