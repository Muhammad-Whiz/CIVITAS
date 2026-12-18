"use client";

/**
 * Pine Hills CMS - fees table with voucher generation drawer + SMS trigger.
 */
import { useMemo, useState } from "react";
import { Banknote, CreditCard, Download, Plus, Send, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  CmsDataTable,
  type Column,
  type FilterOption,
} from "@/components/cms/cms-data-table";
import { CmsDate, FeeStatusBadge, formatPKR } from "@/components/cms/cms-ui-bits";

export interface VoucherRow {
  id: string;
  voucherNo: string;
  amount: number;
  status: string;
  dueDate: string;
  issueDate: string;
  paymentMethod: string | null;
  studentRollNo: string;
  studentName: string;
}

export interface StudentOption {
  id: string;
  rollNo: string;
  fullName: string;
  programName: string;
  semester: number;
  section: string;
}

interface Props {
  vouchers: VoucherRow[];
  students: StudentOption[];
}

export function CmsFeesTable({ vouchers, students }: Props) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<string>("");
  const [amount, setAmount] = useState<string>("");
  const [semester, setSemester] = useState<string>("1");
  const [dueInDays, setDueInDays] = useState<string>("14");
  const [description, setDescription] = useState<string>("Semester fee challan");

  const statusOptions: FilterOption[] = [
    { label: "All statuses", value: "all" },
    { label: "Pending", value: "PENDING" },
    { label: "Paid", value: "PAID" },
    { label: "Cancelled", value: "CANCELLED" },
    { label: "Expired", value: "EXPIRED" },
  ];

  const methodOptions: FilterOption[] = [
    { label: "All methods", value: "all" },
    { label: "Bank", value: "BANK" },
    { label: "Online", value: "ONLINE" },
    { label: "Cash", value: "CASH" },
    { label: "Draft", value: "DRAFT" },
  ];

  const columns: Column<VoucherRow>[] = [
    {
      key: "voucherNo",
      header: "Voucher #",
      sortable: true,
      cell: (row) => (
        <span className="font-mono text-xs text-[#E8D9A8]">{row.voucherNo}</span>
      ),
      value: (row) => row.voucherNo,
    },
    {
      key: "student",
      header: "Student",
      sortable: true,
      cell: (row) => (
        <div>
          <p className="text-sm font-medium text-[#F8F6F0]">{row.studentName ?? "-"}</p>
          <p className="font-mono text-[10px] text-[#6E6A63]">{row.studentRollNo}</p>
        </div>
      ),
      value: (row) => row.studentName ?? "",
    },
    {
      key: "amount",
      header: "Amount",
      sortable: true,
      align: "right",
      cell: (row) => (
        <span className="font-mono text-sm font-semibold text-[#F8F6F0]">
          {formatPKR(row.amount)}
        </span>
      ),
      value: (row) => row.amount,
    },
    {
      key: "method",
      header: "Method",
      cell: (row) =>
        row.paymentMethod ? (
          <span className="inline-flex items-center gap-1.5 rounded-md border border-[#232323] bg-[#0F0F0F] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#9A958C]">
            {row.paymentMethod === "BANK" && <Banknote className="size-3" />}
            {row.paymentMethod === "ONLINE" && <CreditCard className="size-3" />}
            {row.paymentMethod === "CASH" && <Wallet className="size-3" />}
            {row.paymentMethod === "DRAFT" && <Banknote className="size-3" />}
            {row.paymentMethod}
          </span>
        ) : (
          <span className="text-xs text-[#6E6A63]">-</span>
        ),
    },
    {
      key: "dueDate",
      header: "Due",
      sortable: true,
      cell: (row) => (
        <span className="text-xs text-[#9A958C]">
          <CmsDate date={row.dueDate} />
        </span>
      ),
      value: (row) => row.dueDate,
    },
    {
      key: "issued",
      header: "Issued",
      sortable: true,
      cell: (row) => (
        <span className="text-xs text-[#9A958C]">
          <CmsDate date={row.issueDate} />
        </span>
      ),
      value: (row) => row.issueDate,
    },
    {
      key: "status",
      header: "Status",
      align: "right",
      cell: (row) => <FeeStatusBadge status={row.status} />,
    },
  ];

  const pendingCount = useMemo(
    () => vouchers.filter((v) => v.status === "PENDING" || v.status === "EXPIRED").length,
    [vouchers],
  );

  return (
    <>
      <CmsDataTable
        data={vouchers}
        columns={columns}
        rowKey={(v) => v.id}
        searchPlaceholder="Search by voucher #, student, roll no…"
        searchKeys={(v) => `${v.voucherNo} ${v.studentName ?? ""} ${v.studentRollNo}`}
        filters={[
          { key: "status", label: "Status", options: statusOptions, onFilter: (r, v) => r.status === v },
          { key: "method", label: "Method", options: methodOptions, onFilter: (r, v) => r.paymentMethod === v },
        ]}
        toolbarRight={
          <>
            <Button
              variant="outline"
              size="sm"
              disabled={pendingCount === 0}
              className="h-9 gap-1.5 rounded-lg border-[#232323] bg-[#0F0F0F] text-xs text-[#B5B0A6] hover:border-[#B8941F]/40 hover:text-[#E8D9A8] disabled:opacity-40"
            >
              <Send className="size-3.5" /> SMS {pendingCount} pending
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-9 gap-1.5 rounded-lg border-[#232323] bg-[#0F0F0F] text-xs text-[#B5B0A6] hover:border-[#B8941F]/40 hover:text-[#E8D9A8]"
            >
              <Download className="size-3.5" /> Export CSV
            </Button>
            <Button
              onClick={() => setDrawerOpen(true)}
              className="cms-gold-metallic cms-shimmer h-9 gap-1.5 rounded-lg font-semibold"
            >
              <Plus className="size-3.5" /> Generate Voucher
            </Button>
          </>
        }
      />

      {/* Voucher generation drawer */}
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent
          side="right"
          className="cms-glass-strong w-full border-l border-[#232323] bg-[#0F0F0F] p-0 text-[#F8F6F0] sm:max-w-md"
        >
          <SheetHeader className="border-b border-[#1F1F1F] p-5">
            <SheetTitle className="cms-display text-base font-semibold text-[#F8F6F0]">
              Generate fee voucher
            </SheetTitle>
            <SheetDescription className="text-xs text-[#9A958C]">
              Issue a QR-enabled challan to a student. The voucher syncs to the
              student portal where they can pay and download a PDF.
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-4 p-5">
            <div>
              <Label className="cms-mono mb-1.5 text-[9px]">Student</Label>
              <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                <SelectTrigger className="h-10 rounded-lg border-[#232323] bg-[#0A0A0A] text-sm text-[#F8F6F0]">
                  <SelectValue placeholder="Select student…" />
                </SelectTrigger>
                <SelectContent className="max-h-72 border-[#232323] bg-[#181818]">
                  {students.map((s) => (
                    <SelectItem
                      key={s.id}
                      value={s.id}
                      className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F]"
                    >
                      {s.fullName} · {s.rollNo} · {s.programName.slice(0, 30)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="cms-mono mb-1.5 text-[9px]">Semester</Label>
                <Select value={semester} onValueChange={setSemester}>
                  <SelectTrigger className="h-10 rounded-lg border-[#232323] bg-[#0A0A0A] text-sm text-[#F8F6F0]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-[#232323] bg-[#181818]">
                    {["1", "2", "3", "4", "5", "6", "7", "8"].map((n) => (
                      <SelectItem key={n} value={n} className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F]">
                        Semester {n}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="cms-mono mb-1.5 text-[9px]">Amount (PKR)</Label>
                <Input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="50000"
                  className="h-10 rounded-lg border-[#232323] bg-[#0A0A0A] font-mono text-sm text-[#F8F6F0] placeholder:text-[#6E6A63]"
                />
              </div>
            </div>

            <div>
              <Label className="cms-mono mb-1.5 text-[9px]">Description</Label>
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="h-10 rounded-lg border-[#232323] bg-[#0A0A0A] text-sm text-[#F8F6F0]"
              />
            </div>

            <div>
              <Label className="cms-mono mb-1.5 text-[9px]">Due in (days)</Label>
              <Select value={dueInDays} onValueChange={setDueInDays}>
                <SelectTrigger className="h-10 rounded-lg border-[#232323] bg-[#0A0A0A] text-sm text-[#F8F6F0]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-[#232323] bg-[#181818]">
                  {["7", "14", "21", "30", "45"].map((d) => (
                    <SelectItem key={d} value={d} className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F]">
                      {d} days
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] p-3 text-xs">
              <p className="cms-mono mb-2 text-[9px] text-[#B8941F]">Preview</p>
              <div className="space-y-1.5 text-[#9A958C]">
                <div className="flex justify-between">
                  <span>Voucher #</span>
                  <span className="font-mono text-[#E8D9A8]">
                    VCH-{new Date().getFullYear()}-XXXXX
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Amount</span>
                  <span className="font-mono text-[#F8F6F0]">{formatPKR(Number(amount) || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Due date</span>
                  <span className="font-mono text-[#F8F6F0]">
                    {new Date(Date.now() + Number(dueInDays) * 86400000).toLocaleDateString("en-GB")}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setDrawerOpen(false)}
                className="h-10 flex-1 rounded-lg border-[#232323] bg-[#0F0F0F] text-xs text-[#9A958C] hover:text-[#F8F6F0]"
              >
                Cancel
              </Button>
              <Button
                disabled={!selectedStudent || !amount}
                onClick={() => setDrawerOpen(false)}
                className="cms-gold-metallic cms-shimmer h-10 flex-1 rounded-lg text-xs font-semibold"
              >
                <Plus className="size-3.5" /> Generate
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
