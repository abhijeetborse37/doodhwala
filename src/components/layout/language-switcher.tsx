"use client";

import { useI18n } from "@/components/providers/i18n-provider";
import { LOCALE_LABELS, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const LOCALES: Locale[] = ["en", "hi", "mr"];

export function LanguageSwitcher({
  surface = "muted",
  className,
}: {
  surface?: "muted" | "card";
  className?: string;
}) {
  const { locale, setLocale } = useI18n();

  return (
    <div
      role="group"
      aria-label="Language"
      className={cn(
        "grid w-full grid-cols-3 items-center gap-1.5 rounded-2xl border-2 border-border p-1.5",
        surface === "card" ? "bg-card shadow-xs" : "bg-muted",
        className
      )}
    >
      {LOCALES.map((code) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLocale(code)}
            aria-pressed={active}
            className={cn(
              "flex min-h-12 w-full items-center justify-center rounded-xl px-2 text-sm transition-colors sm:px-3 cursor-pointer",
              active
                ? "bg-primary font-extrabold text-primary-foreground shadow-xs"
                : "font-bold text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <span className="truncate">{LOCALE_LABELS[code]}</span>
          </button>
        );
      })}
    </div>
  );
}
