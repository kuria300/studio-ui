"use client";
import { useMemo, useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp, ChevronsUpDown, LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  sortValue?: (row: T) => string | number;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[] | undefined;
  rowKey: (row: T) => string;
  isLoading?: boolean;
  error?: string | null;
  empty?: ReactNode;
  toolbar?: ReactNode;
  footer?: ReactNode;
  minWidth?: string;
}

export default function DataTable<T>({
  columns,
  rows,
  rowKey,
  isLoading,
  error,
  empty = "Nothing here yet.",
  toolbar,
  footer,
  minWidth = "min-w-[760px]",
}: DataTableProps<T>) {
  const [sort, setSort] = useState<{ key: string | null; dir: "asc" | "desc" }>({
    key: null,
    dir: "asc",
  });

  const sorted = useMemo(() => {
    const col = columns.find((c) => c.key === sort.key);
    if (!rows || !col?.sortValue) return rows ?? [];
    const value = col.sortValue;
    return [...rows].sort((a, b) => {
      const [x, y] = [value(a), value(b)];
      const cmp =
        typeof x === "number" && typeof y === "number"
          ? x - y
          : String(x).localeCompare(String(y), undefined, { numeric: true });
      return sort.dir === "asc" ? cmp : -cmp;
    });
  }, [rows, columns, sort]);

  const toggle = (key: string) =>
    setSort((s) =>
      s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" },
    );

  return (
    <div className="rounded-[28px] bg-white p-3 sm:p-5">
      {toolbar && <div className="mb-4 flex flex-wrap items-center gap-2">{toolbar}</div>}
      <div className="overflow-x-auto rounded-[18px] border border-line">
        <table className={cn("w-full text-left text-[13.5px]", minWidth)}>
          <thead className="bg-soft/60 text-[12.5px] text-muted">
            <tr>
              {columns.map((c) => (
                <th
                  key={c.key}
                  scope="col"
                  aria-sort={
                    sort.key === c.key
                      ? sort.dir === "asc"
                        ? "ascending"
                        : "descending"
                      : undefined
                  }
                  className={cn("px-4 py-3 font-medium", c.className)}
                >
                  {c.sortValue ? (
                    <button
                      type="button"
                      onClick={() => toggle(c.key)}
                      className="inline-flex items-center gap-1 rounded hover:text-ink"
                    >
                      {c.header}
                      {sort.key !== c.key ? (
                        <ChevronsUpDown aria-hidden className="size-3 opacity-60" />
                      ) : sort.dir === "asc" ? (
                        <ChevronUp aria-hidden className="size-3" />
                      ) : (
                        <ChevronDown aria-hidden className="size-3" />
                      )}
                    </button>
                  ) : (
                    c.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {isLoading ? (
              <Message colSpan={columns.length}>
                <LoaderCircle aria-hidden className="inline size-5 animate-spin" />
                <span className="sr-only">Loading</span>
              </Message>
            ) : error ? (
              <Message colSpan={columns.length} tone="error">
                {error}
              </Message>
            ) : sorted.length ? (
              sorted.map((row) => (
                <tr key={rowKey(row)} className="hover:bg-soft/40">
                  {columns.map((c) => (
                    <td key={c.key} className={cn("px-4 py-3 align-middle", c.className)}>
                      {c.cell(row)}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <Message colSpan={columns.length}>{empty}</Message>
            )}
          </tbody>
        </table>
      </div>
      {footer}
    </div>
  );
}

function Message({
  colSpan,
  tone,
  children,
}: {
  colSpan: number;
  tone?: "error";
  children: ReactNode;
}) {
  return (
    <tr>
      <td
        colSpan={colSpan}
        role={tone === "error" ? "alert" : undefined}
        className={cn("p-10 text-center", tone === "error" ? "text-sale" : "text-muted")}
      >
        {children}
      </td>
    </tr>
  );
}
