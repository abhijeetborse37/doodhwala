"use client";

import { useRef } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import { formatMonthYear, shiftMonthString } from "@/lib/date";

interface MonthNavigatorProps {
  activeMonth: string;
  currentMonth: string;
  isNavigating?: boolean;
  onSelectMonth: (nextMonth: string) => void;
  className?: string;
}

export function MonthNavigator({
  activeMonth,
  currentMonth,
  isNavigating = false,
  onSelectMonth,
  className,
}: MonthNavigatorProps) {
  const { locale } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);

  const monthLabel = formatMonthYear(activeMonth, locale);

  function openNativePicker() {
    const el = inputRef.current as (HTMLInputElement & { showPicker?: () => void }) | null;
    if (!el) return;
    try {
      el.showPicker?.();
    } catch {
      el.focus();
    }
  }

  return (
    <div className={className}>
      <div className="space-y-2">
        <div className="relative overflow-hidden rounded-2xl border-2 border-border bg-card p-1">
          {isNavigating ? (
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1 animate-pulse bg-primary"
            />
          ) : null}

          <div className="flex items-center justify-between gap-1">
            <button
              type="button"
              onClick={() => onSelectMonth(shiftMonthString(activeMonth, -1))}
              aria-label="Previous month"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-foreground hover:bg-muted active:scale-95 active:bg-secondary cursor-pointer"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            <div
              onClick={openNativePicker}
              className="relative flex min-h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl px-2 hover:bg-muted/70 cursor-pointer"
            >
              <Calendar className="h-4 w-4 shrink-0 text-primary" />
              <span className="truncate text-lg font-extrabold text-foreground">
                {monthLabel}
              </span>

              <input
                ref={inputRef}
                type="month"
                aria-label="Choose billing month"
                max={currentMonth}
                value={activeMonth}
                onChange={(e) => {
                  if (e.target.value && e.target.value <= currentMonth) {
                    onSelectMonth(e.target.value);
                  }
                }}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </div>

            <button
              type="button"
              onClick={() => onSelectMonth(shiftMonthString(activeMonth, 1))}
              disabled={activeMonth >= currentMonth}
              aria-label="Next month"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-foreground hover:bg-muted active:scale-95 active:bg-secondary disabled:opacity-30 cursor-pointer"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>
        </div>

        {activeMonth !== currentMonth ? (
          <button
            type="button"
            onClick={() => onSelectMonth(currentMonth)}
            className="min-h-10 w-full rounded-xl border-2 border-primary/40 bg-accent px-3 py-1.5 text-xs font-extrabold text-accent-foreground hover:bg-emerald-100 active:scale-[0.99] cursor-pointer"
          >
            {formatMonthYear(currentMonth, locale)}
          </button>
        ) : null}
      </div>
    </div>
  );
}
