import { Suspense } from "react";
import { notFound } from "next/navigation";
import { z } from "zod";
import { CustomerStatementView } from "@/components/bills/customer-statement-view";
import { getCustomerMonthlyStatement } from "@/lib/billing";
import {
  getCurrentMonthIST,
  getTodayIST,
  isValidMonthString,
} from "@/lib/date";
import { requireSession } from "@/lib/session";

const uuidSchema = z.string().uuid();

async function StatementLoader({
  params,
  searchParams,
}: {
  params: Promise<{ customerId: string }>;
  searchParams: Promise<{ month?: string }>;
}) {
  const [session, routeParams, queryParams] = await Promise.all([
    requireSession(),
    params,
    searchParams,
  ]);

  if (!uuidSchema.safeParse(routeParams.customerId).success) {
    notFound();
  }

  const currentMonth = getCurrentMonthIST();
  const todayDate = getTodayIST();
  const selectedMonth = isValidMonthString(queryParams.month)
    ? queryParams.month
    : currentMonth;

  const statement = await getCustomerMonthlyStatement(
    session.user.id,
    routeParams.customerId,
    selectedMonth
  );

  if (!statement) {
    notFound();
  }

  return (
    <CustomerStatementView
      statement={statement}
      currentMonth={currentMonth}
      todayDate={todayDate}
    />
  );
}

export default function CustomerStatementPage({
  params,
  searchParams,
}: {
  params: Promise<{ customerId: string }>;
  searchParams: Promise<{ month?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-3">
          <div className="h-12 animate-pulse rounded-xl bg-muted" />
          <div className="h-44 animate-pulse rounded-2xl border-2 border-border bg-card" />
          <div className="h-64 animate-pulse rounded-2xl border-2 border-border bg-card" />
        </div>
      }
    >
      <StatementLoader params={params} searchParams={searchParams} />
    </Suspense>
  );
}
