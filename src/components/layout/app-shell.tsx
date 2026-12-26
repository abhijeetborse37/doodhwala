"use client";

import type { ReactNode } from "react";
import { Milk } from "lucide-react";
import { BottomNav } from "@/components/layout/bottom-nav";
import { useI18n } from "@/components/providers/i18n-provider";

interface AppShellProps {
  businessName?: string | null;
  userName: string;
  children: ReactNode;
}

export function AppShell({ businessName, userName, children }: AppShellProps) {
  const { t } = useI18n();

  return (
    <div className="min-h-dvh bg-background text-foreground print:bg-white">
      <header className="sticky top-0 z-30 border-b-2 border-border bg-card/95 backdrop-blur-sm print:hidden">
        <div className="mx-auto flex h-16 max-w-md items-center justify-between gap-3 px-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Milk className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-base font-extrabold leading-tight text-foreground">
                {businessName || t.app.name}
              </p>
              <p className="truncate text-xs font-semibold text-muted-foreground">
                {userName}
              </p>
            </div>
          </div>

          <span className="shrink-0 rounded-lg border border-primary/30 bg-accent px-2.5 py-1 text-xs font-bold text-accent-foreground">
            {t.app.name}
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-md px-4 pt-4 pb-28 print:max-w-none print:p-0">
        {children}
      </main>

      <BottomNav />
    </div>
  );
}
