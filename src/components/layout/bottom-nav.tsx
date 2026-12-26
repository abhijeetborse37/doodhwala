"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Milk, Users, ReceiptText, Settings } from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const pathname = usePathname();
  const { t } = useI18n();

  const navItems = [
    {
      href: "/today",
      label: t.nav.today,
      icon: Milk,
    },
    {
      href: "/customers",
      label: t.nav.customers,
      icon: Users,
    },
    {
      href: "/bills",
      label: t.nav.bills,
      icon: ReceiptText,
    },
    {
      href: "/settings",
      label: t.nav.settings,
      icon: Settings,
    },
  ] as const;

  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-border bg-card/95 backdrop-blur-sm pb-[env(safe-area-inset-bottom)] print:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-4">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex min-h-14 flex-col items-center justify-center gap-1 px-2 py-2 text-xs transition-colors select-none",
                isActive
                  ? "font-extrabold text-primary"
                  : "font-semibold text-muted-foreground hover:text-foreground"
              )}
            >
              {isActive ? (
                <span
                  aria-hidden="true"
                  className="absolute top-0 h-1 w-12 rounded-b-full bg-primary"
                />
              ) : null}
              <span
                className={cn(
                  "flex h-8 w-12 items-center justify-center rounded-full transition-colors",
                  isActive ? "bg-accent text-accent-foreground" : ""
                )}
              >
                <Icon className="h-5 w-5" strokeWidth={isActive ? 2.5 : 2} />
              </span>
              <span className="truncate leading-none">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
