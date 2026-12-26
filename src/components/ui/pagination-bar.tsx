"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import { cn } from "@/lib/utils";

export const PAGE_SIZE_OPTIONS = [10, 20, 50] as const;

interface PaginationBarProps {
  totalItems: number;
  pageSize: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
}

function getVisiblePages(
  current: number,
  total: number
): Array<number | "ellipsis"> {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: Array<number | "ellipsis"> = [1];

  if (current > 3) {
    pages.push("ellipsis");
  }

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }

  if (current < total - 2) {
    pages.push("ellipsis");
  }

  pages.push(total);
  return pages;
}

export function PaginationBar({
  totalItems,
  pageSize,
  currentPage,
  onPageChange,
  onPageSizeChange,
}: PaginationBarProps) {
  const { t } = useI18n();

  if (totalItems === 0) return null;

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startItem = (safePage - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, safePage * pageSize);

  const showControls = totalPages > 1 || totalItems > PAGE_SIZE_OPTIONS[0];
  if (!showControls) return null;

  const visiblePages = getVisiblePages(safePage, totalPages);

  function goToPage(nextPage: number) {
    const clamped = Math.min(Math.max(1, nextPage), totalPages);
    if (clamped === safePage) return;
    onPageChange(clamped);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <div
      aria-label="Pagination"
      className="space-y-2.5 rounded-2xl border-2 border-border bg-card p-3"
    >
      {/* Top Row: Range summary + Page size chips */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-muted-foreground">
        <span>
          {t.common.showing}{" "}
          <span className="font-extrabold text-foreground">
            {startItem}–{endItem}
          </span>{" "}
          {t.common.of}{" "}
          <span className="font-extrabold text-foreground">{totalItems}</span>
        </span>

        {onPageSizeChange ? (
          <div className="inline-flex items-center gap-1 rounded-xl border border-border bg-muted p-0.5">
            {PAGE_SIZE_OPTIONS.map((size) => {
              const active = pageSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => onPageSizeChange(size)}
                  aria-pressed={active}
                  className={cn(
                    "min-h-8 min-w-9 rounded-lg px-2 text-xs font-extrabold transition-colors cursor-pointer",
                    active
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-foreground hover:bg-background"
                  )}
                >
                  {size}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      {/* Bottom Row: Large >=48px Prev / Page Pills / Next */}
      {totalPages > 1 ? (
        <div className="flex items-center justify-between gap-1.5">
          <button
            type="button"
            onClick={() => goToPage(safePage - 1)}
            disabled={safePage <= 1}
            aria-label={t.common.prev}
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-1 rounded-xl border-2 border-border bg-background px-3 text-sm font-extrabold text-foreground hover:bg-muted active:scale-95 disabled:opacity-35 cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
            <span className="hidden sm:inline">{t.common.prev}</span>
          </button>

          {/* Compact numeric pills (scrollable fallback on ultra-narrow viewports) */}
          <div className="flex min-w-0 items-center justify-center gap-1">
            {visiblePages.map((entry, idx) =>
              entry === "ellipsis" ? (
                <span
                  key={`e-${idx}`}
                  className="px-1 text-sm font-extrabold text-muted-foreground select-none"
                >
                  …
                </span>
              ) : (
                <button
                  key={entry}
                  type="button"
                  onClick={() => goToPage(entry)}
                  aria-current={entry === safePage ? "page" : undefined}
                  className={cn(
                    "flex h-12 min-w-10 items-center justify-center rounded-xl border-2 px-2.5 text-sm font-extrabold transition-colors active:scale-95 cursor-pointer",
                    entry === safePage
                      ? "border-primary bg-primary text-primary-foreground shadow-xs"
                      : "border-border bg-background text-foreground hover:bg-muted"
                  )}
                >
                  {entry}
                </button>
              )
            )}
          </div>

          <button
            type="button"
            onClick={() => goToPage(safePage + 1)}
            disabled={safePage >= totalPages}
            aria-label={t.common.next}
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-1 rounded-xl border-2 border-border bg-background px-3 text-sm font-extrabold text-foreground hover:bg-muted active:scale-95 disabled:opacity-35 cursor-pointer"
          >
            <span className="hidden sm:inline">{t.common.next}</span>
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
