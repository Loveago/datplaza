import { Button } from "@/components/ui/button";
import { PAGE_SIZE_OPTIONS, formatPageSizeLabel } from "@/lib/pagination";

export function Pagination({
  page,
  pages,
  total,
  onPage,
  pageSize,
  pageSizeOptions = PAGE_SIZE_OPTIONS,
  onPageSizeChange,
}: {
  page: number;
  pages: number;
  total?: number;
  onPage: (page: number) => void;
  pageSize?: number;
  pageSizeOptions?: readonly number[];
  onPageSizeChange?: (size: number) => void;
}) {
  if (pages <= 0 && (!total || total === 0)) return null;
  if (pages <= 1 && !onPageSizeChange && (total === undefined || total === 0)) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
      <div className="flex flex-wrap items-center gap-3 text-[#4F5D78] dark:text-[#8F9EBC]">
        <span className="tabular-nums">
          Page {page} of {Math.max(1, pages)}
          {typeof total === "number" ? ` · ${total} total` : ""}
        </span>
        {onPageSizeChange && pageSize != null && (
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-[#4F5D78] dark:text-[#8F9EBC]">Show</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="rounded-lg border border-[#D8DFEE] bg-white px-2.5 py-1 text-xs font-medium text-[#0B1220] shadow-xs transition hover:bg-[#EAEEF7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] dark:border-[#242E47] dark:bg-[#0E1320] dark:text-[#F1F5FF] dark:hover:bg-[#161D31] dark:focus-visible:ring-[#3B82F6] cursor-pointer"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt} className="dark:bg-[#0E1320]">
                  {formatPageSizeLabel(opt)}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Previous
        </Button>
        <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
}