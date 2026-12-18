/**
 * Pine Hills CMS 2026 — PDF generation library.
 *
 * Uses pdf-lib (pure JS — works in both local dev and Cloudflare Workers
 * runtime via OpenNext) to generate structured PDFs following the pdf skill's
 * Report production line structure:
 *   1. Header band (institution crest + name + document title + reference no)
 *   2. Recipient / context info table
 *   3. Line items table (the structured data)
 *   4. Totals / summary row
 *   5. Signature block (preparer / approver)
 *
 * Design system (applied from the pdf skill's palette guidance):
 *   - Background: warm cream (#FAF8F0) — printable, brand-aligned
 *   - Primary: gold (#B8941F) — header bands, accents, totals
 *   - Deep gold: #8C6F12 — secondary text
 *   - Pine: #0E1A0E — dark accent text
 *   - Body text: #1A1A1A on cream
 *   - Muted text: #6E6A63
 *
 * Task: CMS-ELITE-REBUILD-1
 */
import { PDFDocument, rgb, StandardFonts, PDFFont } from "pdf-lib";
import { readFileSync } from "fs";
import { join } from "path";

// ───────────────────────── palette ─────────────────────────
const CREAM = rgb(0.98, 0.973, 0.941);
const GOLD = rgb(0.722, 0.580, 0.122);
const GOLD_SOFT = rgb(0.91, 0.851, 0.659);
const GOLD_DEEP = rgb(0.549, 0.435, 0.071);
const PINE = rgb(0.055, 0.102, 0.055);
const INK = rgb(0.102, 0.102, 0.102);
const MUTED = rgb(0.431, 0.416, 0.388);
const DIVIDER = rgb(0.89, 0.866, 0.820);
const WHITE = rgb(1, 1, 1);

// ─────────────────────── page geometry ───────────────────────
// A4 portrait in points (1pt = 1/72 inch).
const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN_X = 48;
const CONTENT_W = PAGE_W - MARGIN_X * 2;

let cachedLogo: Uint8Array | null = null;
function loadLogo(): Uint8Array | null {
  if (cachedLogo) return cachedLogo;
  try {
    const logoPath = join(process.cwd(), "public", "real-assets", "logo.png");
    cachedLogo = new Uint8Array(readFileSync(logoPath));
    return cachedLogo;
  } catch {
    // Logo missing in this environment — render gracefully without it.
    return null;
  }
}

function fmtPKR(n: number): string {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(Math.round(n));
}

function fmtDate(d: Date | string): string {
  const dt = typeof d === "string" ? new Date(d) : d;
  if (Number.isNaN(dt.getTime())) return "-";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(dt);
}

interface PdfCtx {
  doc: PDFDocument;
  page: ReturnType<PDFDocument["addPage"]>;
  helv: PDFFont;
  helvBold: PDFFont;
  helvOblique: PDFFont;
  logoImage: Awaited<ReturnType<PDFDocument["embedPng"]>> | null;
  cursorY: number;
}

async function newCtx(): Promise<PdfCtx> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([PAGE_W, PAGE_H]);
  const [helv, helvBold, helvOblique] = await Promise.all([
    doc.embedFont(StandardFonts.Helvetica),
    doc.embedFont(StandardFonts.HelveticaBold),
    doc.embedFont(StandardFonts.HelveticaOblique),
  ]);
  // Pre-embed the logo (if present) so drawHeader / certificate can use it.
  let logoImage: PdfCtx["logoImage"] = null;
  const logoBytes = loadLogo();
  if (logoBytes) {
    try {
      logoImage = await doc.embedPng(logoBytes);
    } catch {
      logoImage = null;
    }
  }
  // Cream background
  page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: CREAM });
  return { doc, page, helv, helvBold, helvOblique, logoImage, cursorY: PAGE_H - MARGIN_X };
}

/** Draw the institution header band — crest + name + gold rule. */
function drawHeader(ctx: PdfCtx, documentTitle: string, referenceNo: string) {
  const { page, helv, helvBold } = ctx;
  // Gold rule across the top
  page.drawRectangle({ x: 0, y: PAGE_H - 6, width: PAGE_W, height: 6, color: GOLD });
  // Crest
  let textX = MARGIN_X;
  if (ctx.logoImage) {
    const logoH = 36;
    const logoW = ctx.logoImage.width * (logoH / ctx.logoImage.height);
    page.drawImage(ctx.logoImage, { x: MARGIN_X, y: PAGE_H - 60, width: logoW, height: logoH });
    textX = MARGIN_X + logoW + 12;
  }
  page.drawText("Pine Hills Institute", { x: textX, y: PAGE_H - 38, size: 14, font: helvBold, color: PINE });
  page.drawText("of Nursing & Allied Health Sciences", {
    x: textX,
    y: PAGE_H - 52,
    size: 8,
    font: helv,
    color: MUTED,
  });
  page.drawText("Abbottabad · KMU affiliated", {
    x: textX,
    y: PAGE_H - 63,
    size: 7,
    font: ctx.helvOblique,
    color: GOLD_DEEP,
  });

  // Document title (right-aligned)
  const titleW = helvBold.widthOfTextAtSize(documentTitle, 13);
  page.drawText(documentTitle, {
    x: PAGE_W - MARGIN_X - titleW,
    y: PAGE_H - 38,
    size: 13,
    font: helvBold,
    color: GOLD_DEEP,
  });
  const refW = helv.widthOfTextAtSize(`Ref: ${referenceNo}`, 8);
  page.drawText(`Ref: ${referenceNo}`, {
    x: PAGE_W - MARGIN_X - refW,
    y: PAGE_H - 50,
    size: 8,
    font: helv,
    color: MUTED,
  });

  // Divider rule under header
  page.drawLine({
    start: { x: MARGIN_X, y: PAGE_H - 76 },
    end: { x: PAGE_W - MARGIN_X, y: PAGE_H - 76 },
    thickness: 0.75,
    color: DIVIDER,
  });
  ctx.cursorY = PAGE_H - 90;
}

function drawSectionTitle(ctx: PdfCtx, title: string) {
  const { page, helvBold } = ctx;
  page.drawText(title.toUpperCase(), {
    x: MARGIN_X,
    y: ctx.cursorY,
    size: 8,
    font: helvBold,
    color: GOLD_DEEP,
  });
  // Small gold underline
  const w = helvBold.widthOfTextAtSize(title.toUpperCase(), 8);
  page.drawLine({
    start: { x: MARGIN_X, y: ctx.cursorY - 3 },
    end: { x: MARGIN_X + w + 8, y: ctx.cursorY - 3 },
    thickness: 1,
    color: GOLD,
  });
  ctx.cursorY -= 18;
}

function drawInfoRow(ctx: PdfCtx, label: string, value: string, label2?: string, value2?: string) {
  const { page, helv, helvBold } = ctx;
  const colW = CONTENT_W / 2;
  page.drawText(label, { x: MARGIN_X, y: ctx.cursorY, size: 9, font: helv, color: MUTED });
  page.drawText(value, { x: MARGIN_X + 110, y: ctx.cursorY, size: 9, font: helvBold, color: INK });
  if (label2 && value2 !== undefined) {
    page.drawText(label2, { x: MARGIN_X + colW, y: ctx.cursorY, size: 9, font: helv, color: MUTED });
    const v2x = MARGIN_X + colW + 110;
    page.drawText(value2, { x: v2x > PAGE_W - MARGIN_X ? MARGIN_X + colW + 80 : v2x, y: ctx.cursorY, size: 9, font: helvBold, color: INK });
  }
  ctx.cursorY -= 16;
}

interface TableCol {
  label: string;
  width: number; // fraction of content width
  align?: "left" | "right" | "center";
}

function drawTable(
  ctx: PdfCtx,
  cols: TableCol[],
  rows: string[][],
  options: { totalsRow?: boolean } = {},
) {
  const { page, helv, helvBold } = ctx;
  const totalW = cols.reduce((acc, c) => acc + c.width, 0);
  const widths = cols.map((c) => (c.width / totalW) * CONTENT_W);

  // Header row
  page.drawRectangle({ x: MARGIN_X, y: ctx.cursorY - 12, width: CONTENT_W, height: 16, color: GOLD });
  let x = MARGIN_X;
  cols.forEach((c, i) => {
    const align = c.align ?? "left";
    const text = c.label;
    const tw = helvBold.widthOfTextAtSize(text, 8.5);
    const tx =
      align === "right" ? x + widths[i] - tw - 6 : align === "center" ? x + (widths[i] - tw) / 2 : x + 6;
    page.drawText(text, { x: tx, y: ctx.cursorY - 8, size: 8.5, font: helvBold, color: WHITE });
    x += widths[i];
  });
  ctx.cursorY -= 14;

  // Body rows
  rows.forEach((row, rIdx) => {
    if (ctx.cursorY < 100) {
      // Add a new page
      const newPage = ctx.doc.addPage([PAGE_W, PAGE_H]);
      newPage.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: CREAM });
      ctx.page = newPage;
      ctx.cursorY = PAGE_H - MARGIN_X;
      // Repeat header
      newPage.drawRectangle({ x: MARGIN_X, y: ctx.cursorY - 12, width: CONTENT_W, height: 16, color: GOLD });
      let nx = MARGIN_X;
      cols.forEach((c, i) => {
        const align = c.align ?? "left";
        const text = c.label;
        const tw = helvBold.widthOfTextAtSize(text, 8.5);
        const tx =
          align === "right" ? nx + widths[i] - tw - 6 : align === "center" ? nx + (widths[i] - tw) / 2 : nx + 6;
        newPage.drawText(text, { x: tx, y: ctx.cursorY - 8, size: 8.5, font: helvBold, color: WHITE });
        nx += widths[i];
      });
      ctx.cursorY -= 14;
    }
    // Zebra striping on odd rows
    if (rIdx % 2 === 1) {
      ctx.page.drawRectangle({ x: MARGIN_X, y: ctx.cursorY - 10, width: CONTENT_W, height: 14, color: rgb(0.95, 0.94, 0.91) });
    }
    let rx = MARGIN_X;
    cols.forEach((c, i) => {
      const align = c.align ?? "left";
      const text = row[i] ?? "";
      // Truncate to fit
      let displayText = text;
      const maxWidth = widths[i] - 12;
      while (helv.widthOfTextAtSize(displayText, 8.5) > maxWidth && displayText.length > 4) {
        displayText = displayText.slice(0, -2) + "…";
      }
      const tw = helv.widthOfTextAtSize(displayText, 8.5);
      const tx =
        align === "right" ? rx + widths[i] - tw - 6 : align === "center" ? rx + (widths[i] - tw) / 2 : rx + 6;
      ctx.page.drawText(displayText, {
        x: tx,
        y: ctx.cursorY - 8,
        size: 8.5,
        font: options.totalsRow && rIdx === rows.length - 1 ? helvBold : helv,
        color: INK,
      });
      rx += widths[i];
    });
    ctx.cursorY -= 14;
  });
  ctx.cursorY -= 6;
}

function drawSignatureBlock(ctx: PdfCtx, left: string, right: string) {
  const { page, helv, helvOblique } = ctx;
  // Push to lower half
  if (ctx.cursorY > 180) ctx.cursorY = 180;
  const colW = CONTENT_W / 2;
  // Left signature line
  page.drawLine({
    start: { x: MARGIN_X, y: ctx.cursorY },
    end: { x: MARGIN_X + colW - 40, y: ctx.cursorY },
    thickness: 0.5,
    color: MUTED,
  });
  page.drawText(left, { x: MARGIN_X, y: ctx.cursorY - 12, size: 8, font: helv, color: INK });
  page.drawText("Prepared by", { x: MARGIN_X, y: ctx.cursorY - 24, size: 7, font: helvOblique, color: MUTED });
  // Right signature line
  page.drawLine({
    start: { x: MARGIN_X + colW + 40, y: ctx.cursorY },
    end: { x: PAGE_W - MARGIN_X, y: ctx.cursorY },
    thickness: 0.5,
    color: MUTED,
  });
  page.drawText(right, { x: MARGIN_X + colW + 40, y: ctx.cursorY - 12, size: 8, font: helv, color: INK });
  page.drawText("Authorised signatory", { x: MARGIN_X + colW + 40, y: ctx.cursorY - 24, size: 7, font: helvOblique, color: MUTED });
  ctx.cursorY -= 40;
}

function drawFooter(ctx: PdfCtx, generatedBy: string, referenceNo: string) {
  const { page, helv, helvOblique } = ctx;
  page.drawLine({
    start: { x: MARGIN_X, y: 60 },
    end: { x: PAGE_W - MARGIN_X, y: 60 },
    thickness: 0.5,
    color: DIVIDER,
  });
  page.drawText("This is a computer-generated document from the Pine Hills CMS 2026 system.", {
    x: MARGIN_X,
    y: 46,
    size: 7,
    font: helvOblique,
    color: MUTED,
  });
  const rightText = `${referenceNo} · Generated ${fmtDate(new Date())} by ${generatedBy}`;
  const rw = helv.widthOfTextAtSize(rightText, 7);
  page.drawText(rightText, {
    x: PAGE_W - MARGIN_X - rw,
    y: 46,
    size: 7,
    font: helv,
    color: MUTED,
  });
}

// ═══════════════════════════════════════════════════════════════
//  Public API
// ═══════════════════════════════════════════════════════════════

export interface SalarySlipData {
  paySlipNo: string;
  staffName: string;
  designation: string;
  department: string;
  month: string; // "2026-10"
  basicSalary: number;
  allowances: number;
  deductions: number;
  generatedBy: string;
}

export async function generateSalarySlipPdf(data: SalarySlipData): Promise<Uint8Array> {
  const ctx = await newCtx();
  drawHeader(ctx, "Salary Slip", data.paySlipNo);
  drawSectionTitle(ctx, "Employee details");
  drawInfoRow(ctx, "Name", data.staffName, "Pay slip no.", data.paySlipNo);
  drawInfoRow(ctx, "Designation", data.designation, "Department", data.department);
  drawInfoRow(ctx, "Pay period", data.month, "Status", "Paid");
  ctx.cursorY -= 8;

  drawSectionTitle(ctx, "Earnings & deductions");
  const netPay = data.basicSalary + data.allowances - data.deductions;
  drawTable(
    ctx,
    [
      { label: "Description", width: 5 },
      { label: "Type", width: 2 },
      { label: "Amount (PKR)", width: 3, align: "right" },
    ],
    [
      ["Basic salary", "Earning", fmtPKR(data.basicSalary)],
      ["Allowances", "Earning", fmtPKR(data.allowances)],
      ["Deductions", "Deduction", `- ${fmtPKR(data.deductions)}`],
    ],
  );
  // Totals row
  drawTable(
    ctx,
    [
      { label: "Net pay", width: 7, align: "left" },
      { label: "", width: 0 },
      { label: fmtPKR(netPay), width: 3, align: "right" },
    ],
    [["Net pay", "", fmtPKR(netPay)]],
    { totalsRow: true },
  );
  // Highlight net pay
  ctx.page.drawRectangle({ x: MARGIN_X, y: ctx.cursorY - 6, width: CONTENT_W, height: 20, color: GOLD_SOFT, opacity: 0.3 });

  drawSignatureBlock(ctx, data.generatedBy || "Accounts", "Director Finance");
  drawFooter(ctx, data.generatedBy, data.paySlipNo);

  ctx.doc.setTitle(`Salary Slip · ${data.staffName} · ${data.month}`);
  ctx.doc.setAuthor("Pine Hills CMS 2026");
  ctx.doc.setSubject("Salary slip");
  ctx.doc.setCreator("Pine Hills CMS");
  return ctx.doc.save();
}

export interface DmcSubject {
  subject: string;
  total: number;
  obtained: number;
  grade: string;
}

export interface DmcData {
  referenceNo: string;
  studentName: string;
  fatherName?: string;
  programName: string;
  rollNo: string;
  semester: number;
  session?: string;
  subjects: DmcSubject[];
  gpa?: number;
  cgpa?: number;
  issuedBy: string;
}

function gradeToColor(grade: string) {
  const g = grade.toUpperCase().trim();
  if (g.startsWith("A")) return rgb(0.18, 0.49, 0.42);
  if (g.startsWith("B")) return GOLD_DEEP;
  if (g.startsWith("C")) return rgb(0.788, 0.541, 0.122);
  return rgb(0.70, 0.188, 0.188);
}

export async function generateDmcPdf(data: DmcData): Promise<Uint8Array> {
  const ctx = await newCtx();
  drawHeader(ctx, "Detailed Marks Certificate", data.referenceNo);
  drawSectionTitle(ctx, "Student particulars");
  drawInfoRow(ctx, "Name", data.studentName, "Roll no.", data.rollNo);
  if (data.fatherName) drawInfoRow(ctx, "Father / Guardian", data.fatherName, "Programme", data.programName);
  else drawInfoRow(ctx, "Programme", data.programName, "Semester", String(data.semester));
  drawInfoRow(ctx, "Semester", String(data.semester), "Session", data.session ?? "—");
  ctx.cursorY -= 8;

  drawSectionTitle(ctx, "Subject-wise marks");
  const rows = data.subjects.map((s) => [
    s.subject,
    String(s.total),
    String(s.obtained),
    s.grade,
  ]);
  drawTable(
    ctx,
    [
      { label: "Subject", width: 5 },
      { label: "Total", width: 1.5, align: "right" },
      { label: "Obtained", width: 1.5, align: "right" },
      { label: "Grade", width: 1, align: "center" },
    ],
    rows,
  );

  // Totals
  const totalMarks = data.subjects.reduce((a, s) => a + s.total, 0);
  const obtained = data.subjects.reduce((a, s) => a + s.obtained, 0);
  const pct = totalMarks > 0 ? Math.round((obtained / totalMarks) * 100) : 0;
  drawTable(
    ctx,
    [
      { label: "Aggregate", width: 5 },
      { label: String(totalMarks), width: 1.5, align: "right" },
      { label: String(obtained), width: 1.5, align: "right" },
      { label: `${pct}%`, width: 1, align: "center" },
    ],
    [["Aggregate", String(totalMarks), String(obtained), `${pct}%`]],
    { totalsRow: true },
  );

  if (data.gpa || data.cgpa) {
    drawSectionTitle(ctx, "Grade point average");
    drawInfoRow(ctx, "GPA (this semester)", data.gpa ? data.gpa.toFixed(2) : "—", "CGPA (cumulative)", data.cgpa ? data.cgpa.toFixed(2) : "—");
  }

  // Result status band
  ctx.page.drawRectangle({ x: MARGIN_X, y: ctx.cursorY - 6, width: CONTENT_W, height: 22, color: GOLD_SOFT, opacity: 0.35 });
  ctx.page.drawText("Result: ", { x: MARGIN_X + 8, y: ctx.cursorY + 2, size: 9, font: ctx.helvBold, color: INK });
  ctx.page.drawText(pct >= 50 ? "PASS" : "FAIL", { x: MARGIN_X + 48, y: ctx.cursorY + 2, size: 9, font: ctx.helvBold, color: pct >= 50 ? rgb(0.18, 0.49, 0.42) : rgb(0.70, 0.188, 0.188) });
  ctx.cursorY -= 28;

  drawSignatureBlock(ctx, data.issuedBy || "Controller of Examinations", "Director Academics");
  drawFooter(ctx, data.issuedBy, data.referenceNo);

  ctx.doc.setTitle(`DMC · ${data.studentName} · ${data.programName}`);
  ctx.doc.setAuthor("Pine Hills CMS 2026");
  ctx.doc.setSubject("Detailed Marks Certificate");
  ctx.doc.setCreator("Pine Hills CMS");
  return ctx.doc.save();
}

export interface CertificateData {
  referenceNo: string;
  recipientName: string;
  certificateType: string; // completion | merit | attendance | achievement | experience
  title: string;
  description?: string;
  issuedBy: string;
  issueDate: string;
}

export async function generateCertificatePdf(data: CertificateData): Promise<Uint8Array> {
  const ctx = await newCtx();
  // Decorative gold border
  ctx.page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: CREAM });
  ctx.page.drawRectangle({ x: 18, y: 18, width: PAGE_W - 36, height: PAGE_H - 36, color: CREAM });
  ctx.page.drawRectangle({ x: 18, y: PAGE_H - 24, width: PAGE_W - 36, height: 6, color: GOLD });
  ctx.page.drawRectangle({ x: 18, y: 18, width: PAGE_W - 36, height: 6, color: GOLD });
  ctx.page.drawRectangle({ x: 18, y: 18, width: 6, height: PAGE_H - 36, color: GOLD });
  ctx.page.drawRectangle({ x: PAGE_W - 24, y: 18, width: 6, height: PAGE_H - 36, color: GOLD });

  // Inner thin rule
  ctx.page.drawRectangle({ x: 32, y: 32, width: PAGE_W - 64, height: PAGE_H - 64, color: CREAM });
  ctx.page.drawLine({ start: { x: 32, y: PAGE_H - 32 }, end: { x: PAGE_W - 32, y: PAGE_H - 32 }, thickness: 0.5, color: GOLD });
  ctx.page.drawLine({ start: { x: 32, y: 32 }, end: { x: PAGE_W - 32, y: 32 }, thickness: 0.5, color: GOLD });
  ctx.page.drawLine({ start: { x: 32, y: 32 }, end: { x: 32, y: PAGE_H - 32 }, thickness: 0.5, color: GOLD });
  ctx.page.drawLine({ start: { x: PAGE_W - 32, y: 32 }, end: { x: PAGE_W - 32, y: PAGE_H - 32 }, thickness: 0.5, color: GOLD });

  // Crest (centered top)
  let crestBottom = PAGE_H - 130;
  if (ctx.logoImage) {
    const logoH = 70;
    const logoW = ctx.logoImage.width * (logoH / ctx.logoImage.height);
    ctx.page.drawImage(ctx.logoImage, { x: (PAGE_W - logoW) / 2, y: PAGE_H - 120, width: logoW, height: logoH });
    crestBottom = PAGE_H - 130;
  } else {
    crestBottom = PAGE_H - 100;
  }

  // Institution name
  const instW = ctx.helvBold.widthOfTextAtSize("PINE HILLS INSTITUTE", 16);
  ctx.page.drawText("PINE HILLS INSTITUTE", { x: (PAGE_W - instW) / 2, y: crestBottom - 20, size: 16, font: ctx.helvBold, color: PINE });
  const subW = ctx.helv.widthOfTextAtSize("of Nursing & Allied Health Sciences, Abbottabad", 9);
  ctx.page.drawText("of Nursing & Allied Health Sciences, Abbottabad", { x: (PAGE_W - subW) / 2, y: crestBottom - 34, size: 9, font: ctx.helv, color: MUTED });

  // Certificate title
  ctx.cursorY = crestBottom - 70;
  const titleW = ctx.helvBold.widthOfTextAtSize(data.title.toUpperCase(), 22);
  ctx.page.drawText(data.title.toUpperCase(), { x: (PAGE_W - titleW) / 2, y: ctx.cursorY, size: 22, font: ctx.helvBold, color: GOLD_DEEP });
  // Small gold flourish under title
  ctx.page.drawLine({ start: { x: PAGE_W / 2 - 60, y: ctx.cursorY - 10 }, end: { x: PAGE_W / 2 + 60, y: ctx.cursorY - 10 }, thickness: 1.5, color: GOLD });
  ctx.cursorY -= 36;

  // "This is to certify that"
  const preW = ctx.helvOblique.widthOfTextAtSize("This is to certify that", 11);
  ctx.page.drawText("This is to certify that", { x: (PAGE_W - preW) / 2, y: ctx.cursorY, size: 11, font: ctx.helvOblique, color: MUTED });
  ctx.cursorY -= 26;

  // Recipient name (large)
  const nameW = ctx.helvBold.widthOfTextAtSize(data.recipientName, 24);
  ctx.page.drawText(data.recipientName, { x: (PAGE_W - nameW) / 2, y: ctx.cursorY, size: 24, font: ctx.helvBold, color: PINE });
  // Underline under name
  ctx.page.drawLine({ start: { x: (PAGE_W - nameW) / 2, y: ctx.cursorY - 6 }, end: { x: (PAGE_W + nameW) / 2, y: ctx.cursorY - 6 }, thickness: 0.75, color: GOLD });
  ctx.cursorY -= 36;

  // Description (wrapped)
  if (data.description) {
    const desc = data.description;
    const maxWidth = CONTENT_W - 80;
    const words = desc.split(/\s+/);
    let line = "";
    const lines: string[] = [];
    for (const w of words) {
      const candidate = line ? `${line} ${w}` : w;
      if (ctx.helv.widthOfTextAtSize(candidate, 11) > maxWidth) {
        if (line) lines.push(line);
        line = w;
      } else {
        line = candidate;
      }
    }
    if (line) lines.push(line);
    for (const ln of lines) {
      const lnW = ctx.helv.widthOfTextAtSize(ln, 11);
      ctx.page.drawText(ln, { x: (PAGE_W - lnW) / 2, y: ctx.cursorY, size: 11, font: ctx.helv, color: INK });
      ctx.cursorY -= 16;
    }
    ctx.cursorY -= 12;
  }

  // Reference + date (two columns)
  ctx.page.drawText(`Reference: ${data.referenceNo}`, { x: MARGIN_X + 16, y: 90, size: 9, font: ctx.helv, color: MUTED });
  const dateText = `Issue date: ${fmtDate(data.issueDate)}`;
  const dateW = ctx.helv.widthOfTextAtSize(dateText, 9);
  ctx.page.drawText(dateText, { x: PAGE_W - MARGIN_X - 16 - dateW, y: 90, size: 9, font: ctx.helv, color: MUTED });

  // Signature
  ctx.page.drawLine({ start: { x: MARGIN_X + 16, y: 110 }, end: { x: MARGIN_X + 160, y: 110 }, thickness: 0.5, color: MUTED });
  ctx.page.drawText(data.issuedBy || "Director", { x: MARGIN_X + 16, y: 98, size: 9, font: ctx.helvBold, color: INK });
  ctx.page.drawText("Issued by", { x: MARGIN_X + 16, y: 86, size: 7, font: ctx.helvOblique, color: MUTED });

  // Seal placeholder (gold circle)
  const sealX = PAGE_W - 120;
  const sealY = 90;
  ctx.page.drawCircle({ x: sealX, y: sealY, size: 30, color: GOLD_SOFT, opacity: 0.4 });
  ctx.page.drawCircle({ x: sealX, y: sealY, size: 30, borderColor: GOLD, borderWidth: 1, color: WHITE, opacity: 0 });
  const sealW = ctx.helvBold.widthOfTextAtSize("PINE HILLS", 6);
  ctx.page.drawText("PINE HILLS", { x: sealX - sealW / 2, y: sealY + 2, size: 6, font: ctx.helvBold, color: GOLD_DEEP });
  ctx.page.drawText("INAHS", { x: sealX - ctx.helvBold.widthOfTextAtSize("INAHS", 5) / 2, y: sealY - 6, size: 5, font: ctx.helvBold, color: GOLD_DEEP });

  ctx.doc.setTitle(`${data.title} · ${data.recipientName}`);
  ctx.doc.setAuthor("Pine Hills CMS 2026");
  ctx.doc.setSubject(`${data.certificateType} certificate`);
  ctx.doc.setCreator("Pine Hills CMS");
  return ctx.doc.save();
}

/* ────────────────────────────────────────────────────────────────
   Student self-service reports (portal downloads) — Task STUDENT-PDF
   Transcript (published results) · Fee statement · Attendance summary
   ──────────────────────────────────────────────────────────────── */

export interface TranscriptSubject {
  subject: string;
  total: number;
  obtained: number;
  grade: string;
  semester: number | null;
}

export interface TranscriptData {
  referenceNo: string;
  studentName: string;
  rollNo: string;
  programName: string;
  semester: number;
  section: string;
  status: string;
  admissionDate: string;
  subjects: TranscriptSubject[];
  issuedBy: string;
}

export async function generateTranscriptPdf(data: TranscriptData): Promise<Uint8Array> {
  const ctx = await newCtx();
  drawHeader(ctx, "Official Academic Transcript", data.referenceNo);
  drawSectionTitle(ctx, "Student particulars");
  drawInfoRow(ctx, "Name", data.studentName, "Roll no.", data.rollNo);
  drawInfoRow(ctx, "Programme", data.programName, "Semester", String(data.semester));
  drawInfoRow(ctx, "Section", data.section, "Status", data.status);
  drawInfoRow(ctx, "Admission date", data.admissionDate, "Issued", fmtDate(new Date()));
  ctx.cursorY -= 8;

  if (data.subjects.length === 0) {
    drawSectionTitle(ctx, "Published results");
    ctx.page.drawText(
      "No published results yet. Results appear here once the Examination\ndepartment publishes them.",
      { x: MARGIN_X + 4, y: ctx.cursorY - 14, size: 9, font: ctx.helv, color: MUTED, lineHeight: 14 },
    );
    ctx.cursorY -= 44;
  } else {
    drawSectionTitle(ctx, "Published results (per subject)");
    const rows = data.subjects.map((s) => [
      s.subject,
      s.semester != null ? String(s.semester) : "—",
      String(s.total),
      String(s.obtained),
      s.grade,
    ]);
    drawTable(
      ctx,
      [
        { label: "Subject", width: 4.4 },
        { label: "Sem", width: 1, align: "center" },
        { label: "Total", width: 1.2, align: "right" },
        { label: "Obtained", width: 1.4, align: "right" },
        { label: "Grade", width: 1.1, align: "center" },
      ],
      rows,
    );

    const totalMarks = data.subjects.reduce((a, s) => a + s.total, 0);
    const obtained = data.subjects.reduce((a, s) => a + s.obtained, 0);
    const pct = totalMarks > 0 ? Math.round((obtained / totalMarks) * 100) : 0;
    drawTable(
      ctx,
      [
        { label: "Aggregate (published subjects)", width: 4.4 },
        { label: "—", width: 1, align: "center" },
        { label: String(totalMarks), width: 1.2, align: "right" },
        { label: String(obtained), width: 1.4, align: "right" },
        { label: `${pct}%`, width: 1.1, align: "center" },
      ],
      [["Aggregate", "—", String(totalMarks), String(obtained), `${pct}%`]],
      { totalsRow: true },
    );

    // Grade legend
    ctx.cursorY -= 10;
    ctx.page.drawText("Grading: A+ (90%+) · A (80–89%) · B (70–79%) · C (60–69%) · D (50–59%) · F (<50%)", {
      x: MARGIN_X + 4,
      y: ctx.cursorY,
      size: 8,
      font: ctx.helv,
      color: MUTED,
    });
    ctx.cursorY -= 18;
  }

  ctx.page.drawText(
    "This transcript is generated from the institute's records and is valid without a\nphysical seal for online verification. Certified copies are issued from the office.",
    { x: MARGIN_X + 4, y: ctx.cursorY - 6, size: 8, font: ctx.helvOblique, color: MUTED, lineHeight: 12 },
  );
  ctx.cursorY -= 34;

  drawSignatureBlock(ctx, data.issuedBy || "Controller of Examinations", "Registrar");
  drawFooter(ctx, data.issuedBy || "Registrar Office", data.referenceNo);

  ctx.doc.setTitle(`Academic Transcript · ${data.studentName} · ${data.rollNo}`);
  ctx.doc.setAuthor("Pine Hills INAHS");
  ctx.doc.setSubject("Official Academic Transcript");
  ctx.doc.setCreator("Pine Hills CMS");
  return ctx.doc.save();
}

export interface FeeStatementRow {
  challanNo: string;
  title: string;
  semester: number | null;
  amountDue: number;
  amountPaid: number;
  status: string;
  dueDate: string | null;
  paidAt: string | null;
}

export interface FeeStatementData {
  referenceNo: string;
  studentName: string;
  rollNo: string;
  programName: string;
  semester: number;
  rows: FeeStatementRow[];
  totalDue: number;
  totalPaid: number;
  outstanding: number;
  issuedBy: string;
}

export async function generateFeeStatementPdf(data: FeeStatementData): Promise<Uint8Array> {
  const ctx = await newCtx();
  drawHeader(ctx, "Student Fee Statement", data.referenceNo);
  drawSectionTitle(ctx, "Student particulars");
  drawInfoRow(ctx, "Name", data.studentName, "Roll no.", data.rollNo);
  drawInfoRow(ctx, "Programme", data.programName, "Semester", String(data.semester));
  drawInfoRow(ctx, "Statement date", fmtDate(new Date()), "Currency", "PKR");
  ctx.cursorY -= 8;

  drawSectionTitle(ctx, "Ledger");
  if (data.rows.length === 0) {
    ctx.page.drawText("No fee records have been issued to your account yet.", {
      x: MARGIN_X + 4,
      y: ctx.cursorY - 14,
      size: 9,
      font: ctx.helv,
      color: MUTED,
    });
    ctx.cursorY -= 40;
  } else {
    const rows = data.rows.map((r) => [
      r.challanNo,
      r.title,
      r.semester != null ? String(r.semester) : "—",
      fmtPKR(r.amountDue),
      fmtPKR(r.amountPaid),
      r.status,
      r.dueDate ? fmtDate(r.dueDate) : "—",
    ]);
    drawTable(
      ctx,
      [
        { label: "Challan", width: 2 },
        { label: "Title", width: 3 },
        { label: "Sem", width: 0.9, align: "center" },
        { label: "Due", width: 1.7, align: "right" },
        { label: "Paid", width: 1.7, align: "right" },
        { label: "Status", width: 1.3, align: "center" },
        { label: "Due date", width: 1.5, align: "center" },
      ],
      rows,
    );

    drawTable(
      ctx,
      [
        { label: "Totals", width: 5 },
        { label: "Due", width: 1.7, align: "right" },
        { label: "Paid", width: 1.7, align: "right" },
        { label: "Balance", width: 1.7, align: "right" },
      ],
      [[`Totals (${data.rows.length} records)`, fmtPKR(data.totalDue), fmtPKR(data.totalPaid), fmtPKR(data.outstanding)]],
      { totalsRow: true },
    );
  }

  ctx.page.drawText(
    "Payments made at the accounts office or through bank challans are reflected\nwithin one working day. Contact accounts@pinehills.edu.pk for corrections.",
    { x: MARGIN_X + 4, y: ctx.cursorY - 6, size: 8, font: ctx.helvOblique, color: MUTED, lineHeight: 12 },
  );
  ctx.cursorY -= 34;

  drawSignatureBlock(ctx, data.issuedBy || "Accounts Office", "Principal");
  drawFooter(ctx, data.issuedBy || "Accounts Office", data.referenceNo);

  ctx.doc.setTitle(`Fee Statement · ${data.studentName} · ${data.rollNo}`);
  ctx.doc.setAuthor("Pine Hills INAHS");
  ctx.doc.setSubject("Student Fee Statement");
  ctx.doc.setCreator("Pine Hills CMS");
  return ctx.doc.save();
}

export interface AttendanceSummaryData {
  referenceNo: string;
  studentName: string;
  rollNo: string;
  programName: string;
  semester: number;
  section: string;
  perCourse: { courseCode: string; courseTitle: string; present: number; absent: number; late: number; leave: number; total: number }[];
  overall: { present: number; absent: number; late: number; leave: number; total: number };
  requiredPct: number;
  issuedBy: string;
}

export async function generateAttendanceSummaryPdf(data: AttendanceSummaryData): Promise<Uint8Array> {
  const ctx = await newCtx();
  drawHeader(ctx, "Attendance Summary", data.referenceNo);
  drawSectionTitle(ctx, "Student particulars");
  drawInfoRow(ctx, "Name", data.studentName, "Roll no.", data.rollNo);
  drawInfoRow(ctx, "Programme", data.programName, "Semester", String(data.semester));
  drawInfoRow(ctx, "Section", data.section, "Report date", fmtDate(new Date()));
  ctx.cursorY -= 8;

  drawSectionTitle(ctx, "Course-wise attendance");
  if (data.perCourse.length === 0) {
    ctx.page.drawText(
      "No attendance has been marked for your enrollments yet. Records appear\nhere as soon as your teachers mark daily attendance.",
      { x: MARGIN_X + 4, y: ctx.cursorY - 14, size: 9, font: ctx.helv, color: MUTED, lineHeight: 14 },
    );
    ctx.cursorY -= 44;
  } else {
    const rows = data.perCourse.map((c) => {
      const pct = c.total > 0 ? Math.round(((c.present + c.late) / c.total) * 100) : 0;
      return [
        `${c.courseCode} — ${c.courseTitle}`,
        String(c.present),
        String(c.absent),
        String(c.late),
        String(c.leave),
        `${pct}%`,
      ];
    });
    drawTable(
      ctx,
      [
        { label: "Course", width: 4.4 },
        { label: "Present", width: 1.2, align: "right" },
        { label: "Absent", width: 1.1, align: "right" },
        { label: "Late", width: 1, align: "right" },
        { label: "Leave", width: 1, align: "right" },
        { label: "Rate", width: 1.2, align: "center" },
      ],
      rows,
    );

    const ov = data.overall;
    const ovPct = ov.total > 0 ? Math.round(((ov.present + ov.late) / ov.total) * 100) : 0;
    drawTable(
      ctx,
      [
        { label: "Overall", width: 4.4 },
        { label: String(ov.present), width: 1.2, align: "right" },
        { label: String(ov.absent), width: 1.1, align: "right" },
        { label: String(ov.late), width: 1, align: "right" },
        { label: String(ov.leave), width: 1, align: "right" },
        { label: `${ovPct}%`, width: 1.2, align: "center" },
      ],
      [["Overall", String(ov.present), String(ov.absent), String(ov.late), String(ov.leave), `${ovPct}%`]],
      { totalsRow: true },
    );

    ctx.cursorY -= 12;
    const eligible = ovPct >= data.requiredPct;
    ctx.page.drawRectangle({ x: MARGIN_X, y: ctx.cursorY - 6, width: CONTENT_W, height: 22, color: GOLD_SOFT, opacity: 0.35 });
    ctx.page.drawText("Eligibility: ", { x: MARGIN_X + 8, y: ctx.cursorY + 2, size: 9, font: ctx.helvBold, color: INK });
    ctx.page.drawText(
      eligible ? `ELIGIBLE (>= ${data.requiredPct}% required)` : `BELOW ${data.requiredPct}% THRESHOLD — contact your programme coordinator`,
      { x: MARGIN_X + 58, y: ctx.cursorY + 2, size: 9, font: ctx.helvBold, color: eligible ? rgb(0.18, 0.49, 0.42) : rgb(0.7, 0.188, 0.188) },
    );
    ctx.cursorY -= 28;
  }

  ctx.page.drawText("Present + Late count toward the attendance rate; Leave and Excused are excluded from the rate denominator.", {
    x: MARGIN_X + 4,
    y: ctx.cursorY - 4,
    size: 8,
    font: ctx.helvOblique,
    color: MUTED,
  });
  ctx.cursorY -= 30;

  drawSignatureBlock(ctx, data.issuedBy || "Director Academics", "Controller of Examinations");
  drawFooter(ctx, data.issuedBy || "Academics Office", data.referenceNo);

  ctx.doc.setTitle(`Attendance Summary · ${data.studentName} · ${data.rollNo}`);
  ctx.doc.setAuthor("Pine Hills INAHS");
  ctx.doc.setSubject("Attendance Summary");
  ctx.doc.setCreator("Pine Hills CMS");
  return ctx.doc.save();
}
