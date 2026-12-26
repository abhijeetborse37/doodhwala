"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  IndianRupee,
  MessageCircle,
  Printer,
  Trash2,
} from "lucide-react";
import { deletePaymentAction } from "@/actions/payments";
import { RecordPaymentDrawer } from "@/components/bills/record-payment-drawer";
import { useI18n } from "@/components/providers/i18n-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MonthNavigator } from "@/components/ui/month-navigator";
import { ToastBanner, useToast } from "@/components/ui/toast-banner";
import type { CustomerMonthlyStatement } from "@/lib/billing";
import {
  formatDisplayDate,
  formatMonthYear,
  shiftMonthString,
} from "@/lib/date";
import { cn } from "@/lib/utils";
import { generateWhatsAppBillUrl } from "@/lib/whatsapp";

interface CustomerStatementViewProps {
  statement: CustomerMonthlyStatement;
  currentMonth: string;
  todayDate: string;
}

function formatMoney(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
}

export function CustomerStatementView({
  statement,
  currentMonth,
  todayDate,
}: CustomerStatementViewProps) {
  const { locale, t } = useI18n();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { toast, showToast, dismissToast } = useToast();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerKey, setDrawerKey] = useState(0);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isNavigating, startNavTransition] = useTransition();
  const [pendingMonth, setPendingMonth] = useState<string | null>(null);

  const activeMonth =
    isNavigating && pendingMonth ? pendingMonth : statement.month;
  const monthLabel = formatMonthYear(statement.month, locale);
  const { summary, customer } = statement;
  const isOwing = summary.netPayable > 0;

  useEffect(() => {
    router.prefetch(
      `/bills/${customer.id}?month=${shiftMonthString(statement.month, -1)}`
    );
    if (statement.month < currentMonth) {
      router.prefetch(
        `/bills/${customer.id}?month=${shiftMonthString(statement.month, 1)}`
      );
    }
  }, [router, customer.id, statement.month, currentMonth]);

  const waUrl = generateWhatsAppBillUrl({
    phone: customer.phone,
    businessName: statement.businessName,
    monthYear: monthLabel,
    customerName: customer.name,
    totalLiters: summary.totalLiters,
    absentDays: summary.absentDays,
    currentMonthTotal: summary.currentMonthTotal,
    previousPending: summary.previousPending,
    paidThisMonth: summary.paidThisMonth,
    netPayable: summary.netPayable,
    upiId: statement.upiId,
  });

  function navigateMonth(nextMonth: string) {
    if (nextMonth === activeMonth) return;
    setPendingMonth(nextMonth);
    startNavTransition(() => {
      router.replace(`/bills/${customer.id}?month=${nextMonth}`);
    });
  }

  function handleDeletePayment(paymentId: string) {
    startTransition(async () => {
      const result = await deletePaymentAction({
        id: paymentId,
        customerId: customer.id,
      });

      setConfirmDeleteId(null);

      if (!result.ok) {
        showToast("error", result.error ?? "Failed to delete payment.");
        return;
      }

      showToast("success", t.pages.bills.paymentDeletedToast);
    });
  }

  return (
    <div className="space-y-4">
      {/* Top Bar (Hidden on Print) */}
      <div className="flex items-center justify-between gap-2 print:hidden">
        <Link
          href={`/bills?month=${statement.month}`}
          className="inline-flex min-h-12 items-center gap-1.5 rounded-xl border-2 border-border bg-card px-3.5 py-2 text-sm font-extrabold text-foreground hover:bg-muted"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.pages.bills.backToBills}</span>
        </Link>

        <Button
          type="button"
          variant="outline"
          onClick={() => window.print()}
        >
          <Printer className="h-4 w-4" />
          <span>{t.pages.bills.printPdfAction}</span>
        </Button>
      </div>

      {/* Month Selector (Hidden on Print) */}
      <MonthNavigator
        activeMonth={activeMonth}
        currentMonth={currentMonth}
        isNavigating={isNavigating}
        onSelectMonth={navigateMonth}
        className="print:hidden"
      />

      {/* Printable Header & Balance Summary */}
      <Card className="print:border print:border-black print:shadow-none">
        <CardHeader className="border-b border-border pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-extrabold uppercase tracking-wider text-primary print:text-black">
                {statement.businessName} • {t.pages.bills.statementTitle} (
                {monthLabel})
              </p>
              <CardTitle className="mt-1 text-2xl font-black">
                {customer.name}
              </CardTitle>
              <p className="text-sm font-semibold text-muted-foreground print:text-black">
                +91 {customer.phone}
                {customer.address ? ` • ${customer.address}` : ""}
              </p>
            </div>

            <div
              className={cn(
                "shrink-0 rounded-xl border-2 px-3 py-2 text-right print:border-black print:bg-white print:text-black",
                isOwing
                  ? "border-destructive/40 bg-red-50 text-destructive"
                  : "border-primary/40 bg-accent text-primary"
              )}
            >
              <p className="text-[10px] font-extrabold uppercase">
                {t.pages.bills.netPayableLabel}
              </p>
              <p className="text-xl font-black">
                ₹{formatMoney(summary.netPayable)}
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="grid grid-cols-2 gap-3 pt-4 text-sm sm:grid-cols-4">
          <div className="rounded-xl bg-muted/60 p-3 print:border print:border-gray-300 print:bg-white">
            <p className="text-xs font-bold text-muted-foreground">
              {t.pages.today.totalLitersLabel}
            </p>
            <p className="text-base font-black text-foreground">
              {summary.totalLiters} {t.common.litersUnit}
            </p>
            <p className="text-[11px] font-semibold text-muted-foreground">
              {t.pages.today.absentStatus}: {summary.absentDays}d
            </p>
          </div>
          <div className="rounded-xl bg-muted/60 p-3 print:border print:border-gray-300 print:bg-white">
            <p className="text-xs font-bold text-muted-foreground">
              {t.pages.bills.prevPendingLabel}
            </p>
            <p className="text-base font-black text-foreground">
              ₹{formatMoney(summary.previousPending)}
            </p>
          </div>
          <div className="rounded-xl bg-muted/60 p-3 print:border print:border-gray-300 print:bg-white">
            <p className="text-xs font-bold text-muted-foreground">
              {t.pages.bills.currentMonthLabel}
            </p>
            <p className="text-base font-black text-foreground">
              ₹{formatMoney(summary.currentMonthTotal)}
            </p>
          </div>
          <div className="rounded-xl bg-muted/60 p-3 print:border print:border-gray-300 print:bg-white">
            <p className="text-xs font-bold text-muted-foreground">
              {t.pages.bills.paidLabel}
            </p>
            <p className="text-base font-black text-primary print:text-black">
              ₹{formatMoney(summary.paidThisMonth)}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons (Hidden on Print) */}
      <div className="grid grid-cols-2 gap-2.5 print:hidden">
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#15803d] px-4 py-3 text-base font-extrabold text-white shadow-xs transition-colors hover:bg-[#166534]"
        >
          <MessageCircle className="h-5 w-5 shrink-0" />
          <span className="truncate">{t.pages.bills.whatsappBillAction}</span>
        </a>

        <Button
          type="button"
          size="lg"
          onClick={() => {
            setDrawerKey((k) => k + 1);
            setDrawerOpen(true);
          }}
        >
          <IndianRupee className="h-5 w-5 shrink-0" />
          <span className="truncate">{t.pages.bills.recordPaymentAction}</span>
        </Button>
      </div>

      {/* Day-by-Day Deliveries */}
      <Card className="print:border print:border-black print:shadow-none">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">
            {t.pages.bills.deliveriesSectionTitle} ({statement.deliveries.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {statement.deliveries.length === 0 ? (
            <p className="text-sm font-medium text-muted-foreground">
              {t.pages.bills.noDeliveriesMonth}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-border text-xs font-extrabold uppercase text-muted-foreground">
                    <th className="py-2 pr-2">Date</th>
                    <th className="px-2 py-2">Shift</th>
                    <th className="px-2 py-2 text-right">Qty</th>
                    <th className="px-2 py-2 text-right">Rate</th>
                    <th className="py-2 pl-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {statement.deliveries.map((d) => {
                    const isAbsent = d.status === "absent";
                    return (
                      <tr key={d.id} className="font-semibold">
                        <td className="py-2.5 pr-2 whitespace-nowrap text-foreground">
                          {formatDisplayDate(d.deliveryDate, locale)}
                        </td>
                        <td className="px-2 py-2.5 text-xs font-bold uppercase text-muted-foreground">
                          {t.common[d.shift]}
                        </td>
                        <td className="px-2 py-2.5 text-right tabular-nums">
                          {isAbsent ? (
                            <span className="rounded bg-destructive/15 px-1.5 py-0.5 text-xs font-extrabold text-destructive print:bg-white print:text-black">
                              {t.pages.today.absentStatus}
                            </span>
                          ) : (
                            `${d.quantity} ${t.common.litersUnit}`
                          )}
                        </td>
                        <td className="px-2 py-2.5 text-right tabular-nums text-muted-foreground">
                          ₹{formatMoney(d.rateApplied)}
                        </td>
                        <td className="py-2.5 pl-2 text-right font-extrabold tabular-nums text-foreground">
                          ₹{formatMoney(d.totalAmount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payments Received */}
      <Card className="print:border print:border-black print:shadow-none">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">
            {t.pages.bills.paymentsSectionTitle} ({statement.payments.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {statement.payments.length === 0 ? (
            <p className="text-sm font-medium text-muted-foreground">
              {t.pages.bills.noPaymentsMonth}
            </p>
          ) : (
            <div className="space-y-2.5">
              {statement.payments.map((payment) => {
                const isConfirming = confirmDeleteId === payment.id;

                return (
                  <div
                    key={payment.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 p-3 print:border-gray-300 print:bg-white"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-base font-black text-primary print:text-black">
                          ₹{formatMoney(payment.amount)}
                        </span>
                        <span className="rounded-md bg-accent px-2 py-0.5 text-xs font-extrabold uppercase text-accent-foreground print:border print:border-gray-400 print:bg-white print:text-black">
                          {payment.paymentMode}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-muted-foreground">
                        {formatDisplayDate(payment.paymentDate, locale)}
                        {payment.notes ? ` • ${payment.notes}` : ""}
                      </p>
                    </div>

                    <div className="shrink-0 print:hidden">
                      {isConfirming ? (
                        <div className="flex items-center gap-1.5">
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            disabled={isPending}
                            onClick={() => handleDeletePayment(payment.id)}
                          >
                            {t.pages.bills.deletePaymentConfirm}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isPending}
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            {t.common.cancel}
                          </Button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(payment.id)}
                          disabled={isPending}
                          aria-label="Delete payment entry"
                          className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-border bg-background text-destructive hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {statement.upiId ? (
        <p className="hidden text-center text-xs font-bold text-black print:block">
          Pay via UPI: {statement.upiId}
        </p>
      ) : null}

      <RecordPaymentDrawer
        key={drawerKey}
        open={drawerOpen}
        target={{
          customerId: customer.id,
          name: customer.name,
          netPayable: summary.netPayable,
        }}
        defaultDate={todayDate}
        onClose={() => setDrawerOpen(false)}
        onSaved={(msg) => showToast("success", msg)}
        onError={(msg) => showToast("error", msg)}
      />

      <ToastBanner toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
