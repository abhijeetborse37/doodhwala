import { Suspense } from "react";
import { BillsView } from "@/components/bills/bills-view";
import { getMonthlyBillingDashboard } from "@/lib/billing";
import {
  getCurrentMonthIST,
  getTodayIST,
  isValidMonthString,
} from "@/lib/date";
import { requireSession } from "@/lib/session";

async function BillsLoader({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const [session, params] = await Promise.all([
    requireSession(),
    searchParams,
  ]);

  const currentMonth = getCurrentMonthIST();
  const todayDate = getTodayIST();
  const selectedMonth = isValidMonthString(params.month)
    ? params.month
    : currentMonth;

  const dashboard = await getMonthlyBillingDashboard(
    session.user.id,
    selectedMonth
  );

  return (
    <BillsView
      dashboard={dashboard}
      currentMonth={currentMonth}
      todayDate={todayDate}
    />
  );
}

export default function BillsPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-3">
          <div className="h-14 animate-pulse rounded-2xl bg-muted" />
          <div className="grid grid-cols-3 gap-2">
            <div className="h-16 animate-pulse rounded-xl bg-muted" />
            <div className="h-16 animate-pulse rounded-xl bg-muted" />
            <div className="h-16 animate-pulse rounded-xl bg-muted" />
          </div>
          <div className="h-40 animate-pulse rounded-2xl border-2 border-border bg-card" />
          <div className="h-40 animate-pulse rounded-2xl border-2 border-border bg-card" />
        </div>
      }
    >
      <BillsLoader searchParams={searchParams} />
    </Suspense>
  );
}
