"use client";

/**
 * Pine Hills CMS - premium data table with search, filter, and pagination.
 * Built on shadcn/ui Table primitives. Designed for dark obsidian panel.
 */
import { useMemo, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronFirst,
  ChevronLast,
  Filter,
  Search,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: string;
  sortable?: boolean;
  align?: "left" | "right" | "center";
  className?: string;
  cell: (row: T, index: number) => ReactNode;
  value?: (row: T) => string | number;
}

export interface FilterOption {
  label: string;
  value: string;
}

export interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  searchable?: boolean;
  searchPlaceholder?: string;
  searchKeys?: (row: T) => string;
  filters?: {
    key: string;
    label: string;
    options: FilterOption[];
    onFilter: (row: T, value: string) => boolean;
  }[];
  pageSize?: number;
  emptyState?: ReactNode;
  toolbarRight?: ReactNode;
  onRowClick?: (row: T) => void;
  rowKey: (row: T) => string;
}

export function CmsDataTable<T>({
  data,
  columns,
  searchable = true,
  searchPlaceholder = "Search…",
  searchKeys,
  filters = [],
  pageSize = 10,
  emptyState,
  toolbarRight,
  onRowClick,
  rowKey,
}: DataTableProps<T>) {
  const [search, setSearch] = useState("");
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let rows = data;
    if (search && searchKeys) {
      const q = search.toLowerCase();
      rows = rows.filter((r) => searchKeys(r).toLowerCase().includes(q));
    }
    for (const f of filters) {
      const v = filterValues[f.key];
      if (v && v !== "all") {
        rows = rows.filter((r) => f.onFilter(r, v));
      }
    }
    if (sortKey) {
      const col = columns.find((c) => c.key === sortKey);
      if (col?.value) {
        rows = [...rows].sort((a, b) => {
          const av = col.value!(a);
          const bv = col.value!(b);
          if (typeof av === "number" && typeof bv === "number") {
            return sortDir === "asc" ? av - bv : bv - av;
          }
          return sortDir === "asc"
            ? String(av).localeCompare(String(bv))
            : String(bv).localeCompare(String(av));
        });
      }
    }
    return rows;
  }, [data, search, searchKeys, filterValues, filters, sortKey, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  function toggleSort(key: string) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  const hasActiveFilters =
    search !== "" || Object.values(filterValues).some((v) => v && v !== "all");

  return (
    <div className="cms-frame overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-[#1F1F1F] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          {searchable ? (
            <div className="relative max-w-xs flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#6E6A63]" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder={searchPlaceholder}
                className="h-9 rounded-lg border-[#232323] bg-[#0F0F0F] pl-9 font-sans text-sm text-[#F8F6F0] placeholder:text-[#6E6A63] focus-visible:border-[#B8941F]/40"
              />
            </div>
          ) : null}
          {filters.map((f) => (
            <div key={f.key} className="flex items-center gap-1.5">
              <Filter className="size-3.5 text-[#6E6A63]" />
              <Select
                value={filterValues[f.key] ?? "all"}
                onValueChange={(v) => {
                  setFilterValues((prev) => ({ ...prev, [f.key]: v }));
                  setPage(1);
                }}
              >
                <SelectTrigger className="h-9 w-auto gap-2 rounded-lg border-[#232323] bg-[#0F0F0F] px-3 text-xs text-[#B5B0A6] hover:border-[#B8941F]/40">
                  <span className="cms-mono">{f.label}</span>
                  <SelectValue placeholder="" />
                </SelectTrigger>
                <SelectContent className="border-[#232323] bg-[#181818]">
                  {f.options.map((opt) => (
                    <SelectItem
                      key={opt.value}
                      value={opt.value}
                      className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F] focus:text-[#E8D9A8]"
                    >
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
          {hasActiveFilters ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearch("");
                setFilterValues({});
                setPage(1);
              }}
              className="h-9 gap-1 rounded-lg text-xs text-[#9A958C] hover:text-[#F8F6F0]"
            >
              <X className="size-3" /> Clear
            </Button>
          ) : null}
        </div>
        {toolbarRight ? <div className="flex items-center gap-2">{toolbarRight}</div> : null}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-[#1F1F1F] hover:bg-transparent">
              {columns.map((col) => (
                <TableHead
                  key={col.key}
                  className={cn(
                    "h-11 px-4 cms-mono",
                    col.align === "right" && "text-right",
                    col.align === "center" && "text-center",
                    col.sortable && "cursor-pointer select-none hover:text-[#E8D9A8]",
                    col.className,
                  )}
                  onClick={col.sortable ? () => toggleSort(col.key) : undefined}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.header}
                    {col.sortable && sortKey === col.key ? (
                      <ChevronDown
                        className={cn(
                          "size-3 transition-transform",
                          sortDir === "asc" && "rotate-180",
                        )}
                      />
                    ) : null}
                  </span>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageRows.length === 0 ? (
              <TableRow className="border-transparent hover:bg-transparent">
                <TableCell colSpan={columns.length} className="px-4 py-12">
                  {emptyState ?? (
                    <div className="flex flex-col items-center justify-center gap-2 text-center">
                      <Search className="size-5 text-[#6E6A63]" />
                      <p className="text-sm text-[#9A958C]">No records found.</p>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ) : (
              pageRows.map((row, i) => (
                <TableRow
                  key={rowKey(row)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn(
                    "border-b border-[#1A1A1A] transition-colors",
                    "hover:bg-[#161616]",
                    onRowClick && "cursor-pointer",
                  )}
                >
                  {columns.map((col) => (
                    <TableCell
                      key={col.key}
                      className={cn(
                        "px-4 py-3 text-sm text-[#B5B0A6]",
                        col.align === "right" && "text-right",
                        col.align === "center" && "text-center",
                        col.className,
                      )}
                    >
                      {col.cell(row, (currentPage - 1) * pageSize + i)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {filtered.length > 0 ? (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#1F1F1F] px-4 py-3 sm:flex-row">
          <p className="cms-mono">
            {filtered.length.toLocaleString()} records · page {currentPage} of {totalPages}
          </p>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setPage(1)}
              className="size-8 rounded-lg p-0 text-[#9A958C] hover:text-[#F8F6F0] disabled:opacity-30"
              aria-label="First page"
            >
              <ChevronFirst className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="size-8 rounded-lg p-0 text-[#9A958C] hover:text-[#F8F6F0] disabled:opacity-30"
              aria-label="Previous page"
            >
              <ArrowLeft className="size-4" />
            </Button>
            <div className="flex h-8 items-center rounded-lg border border-[#232323] bg-[#0F0F0F] px-3 cms-mono">
              {currentPage} / {totalPages}
            </div>
            <Button
              variant="ghost"
              size="sm"
              disabled={currentPage === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="size-8 rounded-lg p-0 text-[#9A958C] hover:text-[#F8F6F0] disabled:opacity-30"
              aria-label="Next page"
            >
              <ArrowRight className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={currentPage === totalPages}
              onClick={() => setPage(totalPages)}
              className="size-8 rounded-lg p-0 text-[#9A958C] hover:text-[#F8F6F0] disabled:opacity-30"
              aria-label="Last page"
            >
              <ChevronLast className="size-4" />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
