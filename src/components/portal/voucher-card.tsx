"use client";

/**
 * VoucherCard - printable fee voucher (challan) for the student portal.
 *
 * Server page fetches the voucher + student snapshot and generates the
 * QR data URL (server-side, so the QR is in the print output even if JS
 * is disabled). This component renders the A4-ish voucher surface and
 * owns the only client behaviour it needs: `window.print()`.
 *
 * Print rules in the embedded <style> hide the portal chrome (sidebar,
 * topbar, breadcrumb, page heading, action bar) so the browser's
 * Save-as-PDF produces a clean single-page voucher.
 */
import Image from "next/image";
import { Printer, Download, ShieldCheck } from "lucide-react";
import { COLLEGE } from "@/lib/content";
import { formatDate, formatPKR } from "@/lib/portal-format";
import type { PortalVoucher, PortalVoucherStudent } from "@/lib/portal-data";
import { cn } from "@/lib/utils";

type VoucherCardProps = {
  voucher: PortalVoucher;
  student: PortalVoucherStudent;
  qrDataUrl: string;
};

const STATUS_STYLES: Record<string, string> = {
  PENDING:
    "border-gold/40 bg-gold/10 text-amber-700 dark:text-gold",
  PAID:
    "border-emerald-600/25 bg-emerald-500/10 text-emerald-700 dark:border-emerald-500/25 dark:text-emerald-400",
  CANCELLED:
    "border-destructive/30 bg-destructive/10 text-destructive",
  EXPIRED:
    "border-border bg-muted text-muted-foreground",
};

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  BANK: "Bank Deposit",
  ONLINE: "Online Transfer",
  CASH: "Cash",
  DRAFT: "Pay Order / Demand Draft",
};

export function VoucherCard({ voucher, student, qrDataUrl }: VoucherCardProps) {
  const overdue =
    voucher.status === "PENDING" &&
    new Date(voucher.dueDate).getTime() < Date.now();

  const handlePrint = () => {
    if (typeof window !== "undefined") window.print();
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Print stylesheet - hides portal chrome when printing */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @media print {
              @page { margin: 12mm; size: A4; }
              body { background: #ffffff !important; }
              /* Visibility-based isolation: only the voucher subtree is visible */
              body * { visibility: hidden !important; }
              .voucher-root, .voucher-root * { visibility: visible !important; }
              /* Action bar / page chrome */
              .no-print { display: none !important; }
              /* Lift the voucher out of the portal shell so it fills the page */
              .voucher-root {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                margin: 0 !important;
                padding: 0 !important;
              }
              .voucher-card {
                box-shadow: none !important;
                border: 1px solid #e7e5e4 !important;
                border-radius: 12px !important;
                margin: 0 !important;
                padding: 28px !important;
                max-width: none !important;
              }
              .voucher-card, .voucher-card * { color: #0a0a0a !important; }
            }
          `,
        }}
      />

      {/* Action bar (hidden on print) */}
      <div className="no-print flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-gold/30 bg-gold/10 text-gold">
            <ShieldCheck className="h-4 w-4" aria-hidden />
          </span>
          <div>
            <p className="font-display text-[15px] font-semibold leading-tight tracking-tight text-foreground">
              Official fee voucher
            </p>
            <p className="mt-0.5 text-[12.5px] leading-snug text-muted-foreground">
              Print or save as PDF and submit at any HBL / UBL branch before the due date.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-5 text-[13px] font-semibold text-ink shadow-sm transition-all duration-300 hover:brightness-105 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Printer className="h-4 w-4" aria-hidden />
            Print voucher
          </button>
        </div>
      </div>

      {/* Voucher root (the printable card) */}
      <div className="voucher-root">
        <article
          className="voucher-card mx-auto w-full max-w-[820px] rounded-[22px] border border-border bg-white text-ink shadow-[0_16px_48px_rgba(0,0,0,0.06)] print:max-w-none print:shadow-none"
          aria-label={`Fee voucher ${voucher.voucherNo}`}
        >
          {/* Gold top stripe */}
          <div className="h-1.5 w-full rounded-t-[22px] bg-gold" aria-hidden />

          {/* ── Header ── */}
          <header className="flex flex-col gap-5 border-b border-dashed border-border p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="flex items-center gap-4">
              <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/10">
                <Image
                  src="/real-assets/logo.png"
                  alt="Pine Hills INAHS logo"
                  width={40}
                  height={40}
                  className="h-10 w-10 object-contain"
                />
              </span>
              <div className="flex flex-col">
                <p className="font-display text-[19px] font-bold leading-tight tracking-tight text-ink sm:text-[22px]">
                  {COLLEGE.short}
                </p>
                <p className="mt-0.5 text-[12px] leading-snug text-ink/70">
                  {COLLEGE.fullName}
                </p>
                <p className="mt-1 text-[11.5px] leading-snug text-ink/60">
                  {COLLEGE.address}
                </p>
                <p className="text-[11.5px] leading-snug text-ink/60">
                  Tel: {COLLEGE.phone} · {COLLEGE.email}
                </p>
              </div>
            </div>
            <div className="flex flex-col items-start gap-2 sm:items-end">
              <span className="font-mono-label text-[10px] text-ink/60">
                Fee Voucher / Challan
              </span>
              <span className="font-mono text-[15px] font-semibold tracking-[0.08em] text-ink">
                {voucher.voucherNo}
              </span>
              <StatusPill status={voucher.status} />
            </div>
          </header>

          {/* ── Student + Amount summary ── */}
          <section className="grid grid-cols-1 gap-px border-b border-dashed border-border bg-border sm:grid-cols-2">
            <div className="bg-white p-6 sm:p-8">
              <p className="font-mono-label text-[9px] text-ink/55">
                Billed to
              </p>
              <p className="mt-2 font-display text-[18px] font-bold leading-tight tracking-tight text-ink">
                {student.name}
              </p>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[12.5px]">
                <Field label="Roll No" value={student.rollNo} />
                <Field label="Program" value={student.programName} />
                <Field
                  label="Semester"
                  value={voucher.semester ? `Semester ${voucher.semester}` : "-"}
                />
                <Field label="Section" value={student.section} />
              </dl>
            </div>
            <div className="bg-white p-6 sm:p-8">
              <p className="font-mono-label text-[9px] text-ink/55">
                Amount payable
              </p>
              <p className="mt-2 font-display text-[28px] font-bold leading-tight tracking-tight text-ink sm:text-[32px]">
                {formatPKR(voucher.amount)}
              </p>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[12.5px]">
                <Field
                  label="Issued"
                  value={formatDate(voucher.issueDate)}
                />
                <Field
                  label="Due date"
                  value={formatDate(voucher.dueDate)}
                  tone={overdue ? "danger" : "default"}
                />
                {voucher.paidAt && (
                  <Field
                    label="Paid on"
                    value={formatDate(voucher.paidAt)}
                    tone="success"
                  />
                )}
                {voucher.paymentMethod && (
                  <Field
                    label="Method"
                    value={
                      PAYMENT_METHOD_LABELS[voucher.paymentMethod] ??
                      voucher.paymentMethod
                    }
                  />
                )}
                {voucher.transactionId && (
                  <Field
                    label="Transaction"
                    value={voucher.transactionId}
                    mono
                  />
                )}
              </dl>
            </div>
          </section>

          {/* ── Description + QR ── */}
          <section className="flex flex-col gap-5 border-b border-dashed border-border p-6 sm:flex-row sm:items-stretch sm:p-8">
            <div className="flex-1">
              <p className="font-mono-label text-[9px] text-ink/55">
                Description
              </p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink/85">
                {voucher.description}
              </p>
              {voucher.generatedBy && (
                <p className="mt-3 font-mono-label text-[9px] text-ink/50">
                  Issued by {voucher.generatedBy}
                </p>
              )}
            </div>
            <div className="flex shrink-0 flex-col items-center gap-2 border-l-0 border-border pl-0 sm:border-l sm:pl-6">
              <img
                src={qrDataUrl}
                alt={`QR code for voucher ${voucher.voucherNo}`}
                width={140}
                height={140}
                className="size-[140px] rounded-lg border border-border bg-white p-2"
              />
              <p className="font-mono-label text-[8px] text-ink/50">
                Scan to verify
              </p>
            </div>
          </section>

          {/* ── Payment instructions ── */}
          <section className="p-6 sm:p-8">
            <div className="rounded-2xl border border-border bg-muted/40 p-5 sm:p-6">
              <p className="font-mono-label text-[9px] text-ink/55">
                Payment instructions
              </p>
              <h3 className="mt-1.5 font-display text-[15px] font-semibold leading-tight tracking-tight text-ink">
                Deposit at any HBL / UBL branch
              </h3>
              <ul className="mt-3 grid grid-cols-1 gap-2 text-[12.5px] leading-snug text-ink/80 sm:grid-cols-2">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-gold" aria-hidden />
                  Write the voucher number on the deposit slip.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-gold" aria-hidden />
                  Submit the stamped slip at the Accounts Office, Block A.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-gold" aria-hidden />
                  Online transfers must reference the voucher number.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-gold" aria-hidden />
                  Late payments attract a surcharge as per institute policy.
                </li>
              </ul>
              <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-border bg-white p-4 text-[12px] text-ink sm:grid-cols-3">
                <BankField label="Bank" value="Habib Bank Limited (HBL)" />
                <BankField label="Account Title" value="Pine Hills INAHS" />
                <BankField label="Account No" value="XXXX-XXXXXXX" mono />
                <BankField label="Branch" value="Abbottabad Main" />
                <BankField label="IBAN" value="PKXX HBBB XXXX XXXX XXXX" mono />
                <BankField label="Swift" value="HABBPKKA" mono />
              </div>
              <p className="mt-3 text-[11.5px] leading-snug text-ink/55">
                This is a computer-generated voucher and does not require a
                physical signature. Always present the printed copy at the
                bank counter.
              </p>
            </div>
          </section>

          {/* ── Footer ── */}
          <footer className="flex flex-col gap-2 border-t border-border px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p className="font-mono-label text-[9px] text-ink/50">
              {COLLEGE.short} · {COLLEGE.affiliation}
            </p>
            <p className="font-mono-label text-[9px] text-ink/50">
              Generated {formatDate(voucher.createdAt)}
            </p>
          </footer>
        </article>
      </div>

      {/* Download PDF note (hidden on print) */}
      <p className="no-print mx-auto flex w-full max-w-[820px] items-center justify-center gap-2 text-center text-[12.5px] text-muted-foreground">
        <Download className="h-3.5 w-3.5 text-gold" aria-hidden />
        To save as PDF - click <span className="font-medium text-foreground">&nbsp;Print voucher&nbsp;</span> then choose{" "}
        <span className="font-medium text-foreground">“Save as PDF”</span> as the destination.
      </p>
    </div>
  );
}

/* ---------------- internal primitives ---------------- */

function StatusPill({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 font-mono-label text-[9px]",
        STATUS_STYLES[status] ?? STATUS_STYLES.PENDING,
      )}
    >
      {status}
    </span>
  );
}

function Field({
  label,
  value,
  tone = "default",
  mono = false,
}: {
  label: string;
  value: string;
  tone?: "default" | "danger" | "success";
  mono?: boolean;
}) {
  return (
    <div>
      <dt className="font-mono-label text-[9px] text-ink/50">{label}</dt>
      <dd
        className={cn(
          "mt-0.5 text-ink",
          mono && "font-mono tracking-[0.05em]",
          tone === "danger" && "font-semibold text-destructive",
          tone === "success" && "font-semibold text-emerald-700",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

function BankField({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <p className="font-mono-label text-[8px] text-ink/55">{label}</p>
      <p className={cn("mt-0.5 text-ink/85", mono && "font-mono tracking-[0.04em] text-[11px]")}>
        {value}
      </p>
    </div>
  );
}
