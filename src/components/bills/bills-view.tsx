"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  IndianRupee,
  MessageCircle,
  ReceiptText,
  Search,
} from "lucide-react";
import {
  RecordPaymentDrawer,
  type PaymentTarget,
} from "@/components/bills/record-payment-drawer";
import { useI18n } from "@/components/providers/i18n-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MonthNavigator } from "@/components/ui/month-navigator";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { ToastBanner, useToast } from "@/components/ui/toast-banner";
import type { MonthlyBillingDashboard } from "@/lib/billing";
import { formatMonthYear, shiftMonthString } from "@/lib/date";
import { cn } from "@/lib/utils";
import { generateWhatsAppBillUrl } from "@/lib/whatsapp";

type BillFilter = "all" | "pending" | "settled";

interface BillsViewProps {
  dashboard: MonthlyBillingDashboard;
  currentMonth: string;
  todayDate: string;
}

function formatMoney(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
}

export function BillsView({
  dashboard,
  currentMonth,
  todayDate,
}: BillsViewProps) {
  const { locale, t } = useI18n();
  const router = useRouter();
  const { toast, showToast, dismissToast } = useToast();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<BillFilter>("all");
  const [paymentTarget, setPaymentTarget] = useState<PaymentTarget | null>(
    null
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerKey, setDrawerKey] = useState(0);
  const [isNavigating, startNavTransition] = useTransition();
  const [pendingMonth, setPendingMonth] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const activeMonth =
    isNavigating && pendingMonth ? pendingMonth : dashboard.month;
  const monthLabel = formatMonthYear(dashboard.month, locale);

  useEffect(() => {
    router.prefetch(`/bills?month=${shiftMonthString(dashboard.month, -1)}`);
    if (dashboard.month < currentMonth) {
      router.prefetch(`/bills?month=${shiftMonthString(dashboard.month, 1)}`);
    }
  }, [router, dashboard.month, currentMonth]);

  const counts = useMemo(() => {
    let pending = 0;
    let settled = 0;
    for (const b of dashboard.bills) {
      if (b.netPayable > 0) pending += 1;
      else settled += 1;
    }
    return {
      all: dashboard.bills.length,
      pending,
      settled,
    };
  }, [dashboard.bills]);

  const filteredBills = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dashboard.bills.filter((b) => {
      if (filter === "pending" && b.netPayable <= 0) return false;
      if (filter === "settled" && b.netPayable > 0) return false;
      if (!q) return true;
      return b.name.toLowerCase().includes(q) || b.phone.includes(q);
    });
  }, [dashboard.bills, filter, search]);

  const totalPages = Math.max(1, Math.ceil(filteredBills.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedBills = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredBills.slice(start, start + pageSize);
  }, [filteredBills, safePage, pageSize]);

  function openPaymentDrawer(target: PaymentTarget) {
    setPaymentTarget(target);
    setDrawerKey((k) => k + 1);
    setDrawerOpen(true);
  }

  function navigateMonth(nextMonth: string) {
    if (nextMonth === activeMonth) return;
    setPage(1);
    setPendingMonth(nextMonth);
    startNavTransition(() => {
      router.replace(`/bills?month=${nextMonth}`);
    });
  }

  const filterTabs: { key: BillFilter; label: string; count: number }[] = [
    { key: "all", label: t.pages.bills.filterAll, count: counts.all },
    {
      key: "pending",
      label: t.pages.bills.filterPending,
      count: counts.pending,
    },
    {
      key: "settled",
      label: t.pages.bills.filterSettled,
      count: counts.settled,
    },
  ];

  return (
    <div className="space-y-4">
      {/* Sticky Month Selector + Top Summary Strip */}
      <div className="sticky top-16 z-20 -mx-4 space-y-2.5 border-b-2 border-border bg-background/95 px-4 pt-2 pb-3 backdrop-blur-sm">
        <MonthNavigator
          activeMonth={activeMonth}
          currentMonth={currentMonth}
          isNavigating={isNavigating}
          onSelectMonth={navigateMonth}
        />

        {/* 3 Summary Cards */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl border-2 border-border bg-card px-2.5 py-2">
            <p className="truncate text-[11px] font-extrabold uppercase text-muted-foreground">
              {t.pages.bills.totalBilledLabel}
            </p>
            <p className="truncate text-base font-black text-foreground">
              ₹{formatMoney(dashboard.totalBilled)}
            </p>
          </div>
          <div className="rounded-xl border-2 border-primary/30 bg-accent px-2.5 py-2">
            <p className="truncate text-[11px] font-extrabold uppercase text-accent-foreground">
              {t.pages.bills.totalCollectedLabel}
            </p>
            <p className="truncate text-base font-black text-primary">
              ₹{formatMoney(dashboard.totalCollected)}
            </p>
          </div>
          <div className="rounded-xl border-2 border-destructive/30 bg-red-50 px-2.5 py-2">
            <p className="truncate text-[11px] font-extrabold uppercase text-destructive">
              {t.pages.bills.totalPendingLabel}
            </p>
            <p className="truncate text-base font-black text-destructive">
              ₹{formatMoney(dashboard.totalPending)}
            </p>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder={t.pages.bills.searchPlaceholder}
          className="pl-11"
        />
      </div>

      <div
        role="tablist"
        aria-label="Bills Filter"
        className="grid grid-cols-3 gap-2"
      >
        {filterTabs.map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setFilter(tab.key);
                setPage(1);
              }}
              className={cn(
                "flex min-h-12 items-center justify-center gap-1.5 rounded-xl border-2 px-2 text-xs font-extrabold transition-colors cursor-pointer",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-muted"
              )}
            >
              <span className="truncate">{tab.label}</span>
              <span
                className={cn(
                  "rounded-md px-1.5 py-0.5 text-[11px]",
                  active ? "bg-white/20" : "bg-muted text-muted-foreground"
                )}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Customer Bill Cards */}
      <div
        className={cn(
          "transition-opacity",
          isNavigating && "pointer-events-none opacity-60"
        )}
      >
        {filteredBills.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-10 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <ReceiptText className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-extrabold text-foreground">
              {t.pages.bills.emptyTitle}
            </h2>
            <p className="mt-1 max-w-xs text-sm font-medium text-muted-foreground">
              {t.pages.bills.emptyBody}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {paginatedBills.map((bill) => {
            const isOwing = bill.netPayable > 0;
            const waUrl = generateWhatsAppBillUrl({
              phone: bill.phone,
              businessName: dashboard.businessName,
              monthYear: monthLabel,
              customerName: bill.name,
              totalLiters: bill.totalLiters,
              absentDays: bill.absentDays,
              currentMonthTotal: bill.currentMonthTotal,
              previousPending: bill.previousPending,
              paidThisMonth: bill.paidThisMonth,
              netPayable: bill.netPayable,
              upiId: dashboard.upiId,
            });

            return (
              <Card key={bill.customerId}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      href={`/bills/${bill.customerId}?month=${dashboard.month}`}
                      className="group min-w-0 flex-1"
                    >
                      <div className="flex items-center gap-1">
                        <h3 className="truncate text-lg font-black text-foreground underline-offset-4 group-hover:underline">
                          {bill.name}
                        </h3>
                        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground group-hover:text-primary" />
                      </div>
                      <p className="text-xs font-bold text-muted-foreground">
                        {bill.totalLiters} {t.common.litersUnit} •{" "}
                        {t.common[bill.milkType]}
                      </p>
                    </Link>

                    <div
                      className={cn(
                        "shrink-0 rounded-xl border-2 px-3 py-1.5 text-right",
                        isOwing
                          ? "border-destructive/40 bg-red-50 text-destructive"
                          : "border-primary/40 bg-accent text-primary"
                      )}
                    >
                      <p className="text-[10px] font-extrabold uppercase tracking-wide">
                        {t.pages.bills.netPayableLabel}
                      </p>
                      <p className="text-lg font-black leading-tight">
                        ₹{formatMoney(bill.netPayable)}
                      </p>
                    </div>
                  </div>

                  {/* Breakdown Strip */}
                  <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-border bg-muted/50 px-3 py-2 text-xs">
                    <div>
                      <p className="font-semibold text-muted-foreground">
                        {t.pages.bills.currentMonthLabel}
                      </p>
                      <p className="font-extrabold text-foreground">
                        ₹{formatMoney(bill.currentMonthTotal)}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-muted-foreground">
                        {t.pages.bills.prevPendingLabel}
                      </p>
                      <p className="font-extrabold text-foreground">
                        ₹{formatMoney(bill.previousPending)}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-muted-foreground">
                        {t.pages.bills.paidLabel}
                      </p>
                      <p className="font-extrabold text-primary">
                        ₹{formatMoney(bill.paidThisMonth)}
                      </p>
                    </div>
                  </div>

                  {/* 2 Large Action Buttons (>= 48px height) */}
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#15803d] px-3 py-2.5 text-sm font-extrabold text-white shadow-xs transition-colors hover:bg-[#166534] active:scale-[0.99]"
                    >
                      <MessageCircle className="h-5 w-5 shrink-0" />
                      <span className="truncate">
                        {t.pages.bills.whatsappBillAction}
                      </span>
                    </a>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        openPaymentDrawer({
                          customerId: bill.customerId,
                          name: bill.name,
                          netPayable: bill.netPayable,
                        })
                      }
                    >
                      <IndianRupee className="h-4 w-4 shrink-0" />
                      <span className="truncate">
                        {t.pages.bills.recordPaymentAction}
                      </span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          <PaginationBar
            totalItems={filteredBills.length}
            pageSize={pageSize}
            currentPage={safePage}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
          />
        </div>
      )}
      </div>

      <RecordPaymentDrawer
        key={drawerKey}
        open={drawerOpen}
        target={paymentTarget}
        defaultDate={todayDate}
        onClose={() => setDrawerOpen(false)}
        onSaved={(msg) => showToast("success", msg)}
        onError={(msg) => showToast("error", msg)}
      />

      <ToastBanner toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
