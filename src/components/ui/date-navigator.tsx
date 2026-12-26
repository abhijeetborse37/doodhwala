"use client";

import { useRef } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import { formatDisplayDate, shiftDateString } from "@/lib/date";
import { cn } from "@/lib/utils";

interface DateNavigatorProps {
  activeDate: string;
  todayDate: string;
  isNavigating?: boolean;
  onSelectDate: (nextDate: string) => void;
}

export function DateNavigator({
  activeDate,
  todayDate,
  isNavigating = false,
  onSelectDate,
}: DateNavigatorProps) {
  const { locale, t } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);

  const yesterdayDate = shiftDateString(todayDate, -1);
  const dateLabel = formatDisplayDate(activeDate, locale, "long");
  const dateBadge =
    activeDate === todayDate
      ? t.pages.today.todayBadge
      : activeDate === yesterdayDate
        ? t.pages.today.yesterdayBadge
        : null;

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
            onClick={() => onSelectDate(shiftDateString(activeDate, -1))}
            aria-label="Previous day"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-foreground hover:bg-muted active:scale-95 active:bg-secondary cursor-pointer"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <div
            onClick={openNativePicker}
            className="relative flex min-h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl px-2 hover:bg-muted/70 cursor-pointer"
          >
            <CalendarDays className="h-4 w-4 shrink-0 text-primary" />
            <span className="truncate text-base font-extrabold text-foreground">
              {dateLabel}
            </span>
            {dateBadge ? (
              <span className="shrink-0 rounded-lg bg-accent px-2 py-0.5 text-xs font-extrabold text-accent-foreground">
                {dateBadge}
              </span>
            ) : null}

            <input
              ref={inputRef}
              type="date"
              aria-label="Choose delivery date"
              max={todayDate}
              value={activeDate}
              onChange={(e) => {
                if (e.target.value && e.target.value <= todayDate) {
                  onSelectDate(e.target.value);
                }
              }}
              className={cn(
                "absolute inset-0 h-full w-full cursor-pointer opacity-0"
              )}
            />
          </div>

          <button
            type="button"
            onClick={() => onSelectDate(shiftDateString(activeDate, 1))}
            disabled={activeDate >= todayDate}
            aria-label="Next day"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-foreground hover:bg-muted active:scale-95 active:bg-secondary disabled:opacity-30 cursor-pointer"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* 1-Tap Quick Date Jump Chips */}
      {activeDate !== todayDate ? (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectDate(todayDate)}
            className="min-h-10 flex-1 rounded-xl border-2 border-primary/40 bg-accent px-3 py-1.5 text-xs font-extrabold text-accent-foreground hover:bg-emerald-100 active:scale-[0.99] cursor-pointer"
          >
            {t.pages.today.todayBadge} ({formatDisplayDate(todayDate, locale, "long")})
          </button>
          {activeDate !== yesterdayDate ? (
            <button
              type="button"
              onClick={() => onSelectDate(yesterdayDate)}
              className="min-h-10 rounded-xl border-2 border-border bg-card px-3 py-1.5 text-xs font-extrabold text-foreground hover:bg-muted active:scale-[0.99] cursor-pointer"
            >
              {t.pages.today.yesterdayBadge}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
