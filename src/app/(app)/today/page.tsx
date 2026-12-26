import { Suspense } from "react";
import { and, asc, eq, inArray } from "drizzle-orm";
import {
  TodayDeliveryView,
  type DeliveryRowItem,
  type DeliveryUiStatus,
} from "@/components/today/today-delivery-view";
import { db } from "@/db";
import { customers, deliveries, user } from "@/db/schema";
import { getTodayIST, isValidDateString } from "@/lib/date";
import { resolveEffectiveRate } from "@/lib/rates";
import { requireSession } from "@/lib/session";

async function TodayLoader({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; shift?: string }>;
}) {
  const [session, params] = await Promise.all([
    requireSession(),
    searchParams,
  ]);

  const todayDate = getTodayIST();
  const selectedDate = isValidDateString(params.date) ? params.date : todayDate;
  const selectedShift: "morning" | "evening" =
    params.shift === "evening" ? "evening" : "morning";

  const [milkmanRows, activeCustomers, dayDeliveries] = await Promise.all([
    db
      .select({
        defaultCowRate: user.defaultCowRate,
        defaultBuffaloRate: user.defaultBuffaloRate,
      })
      .from(user)
      .where(eq(user.id, session.user.id))
      .limit(1),
    db
      .select({
        id: customers.id,
        name: customers.name,
        phone: customers.phone,
        address: customers.address,
        milkType: customers.milkType,
        defaultQty: customers.defaultQty,
        customRate: customers.customRate,
      })
      .from(customers)
      .where(
        and(
          eq(customers.milkmanId, session.user.id),
          eq(customers.isActive, true),
          inArray(customers.shift, [selectedShift, "both"])
        )
      )
      .orderBy(asc(customers.sortOrder), asc(customers.createdAt)),
    db
      .select({
        customerId: deliveries.customerId,
        quantity: deliveries.quantity,
        status: deliveries.status,
      })
      .from(deliveries)
      .where(
        and(
          eq(deliveries.milkmanId, session.user.id),
          eq(deliveries.deliveryDate, selectedDate),
          eq(deliveries.shift, selectedShift)
        )
      ),
  ]);

  const defaultCowRate = Number(milkmanRows[0]?.defaultCowRate ?? 60);
  const defaultBuffaloRate = Number(milkmanRows[0]?.defaultBuffaloRate ?? 75);

  const deliveryMap = new Map(
    dayDeliveries.map((d) => [d.customerId, d])
  );

  const items: DeliveryRowItem[] = activeCustomers.map((customer) => {
    const existing = deliveryMap.get(customer.id);
    const defaultQty = Number(customer.defaultQty) || 0;
    const effectiveRate = resolveEffectiveRate(
      customer.customRate,
      customer.milkType,
      defaultCowRate,
      defaultBuffaloRate
    );

    const status: DeliveryUiStatus = existing ? existing.status : "pending";
    const quantity = existing ? Number(existing.quantity) : defaultQty;

    return {
      customerId: customer.id,
      name: customer.name,
      phone: customer.phone,
      address: customer.address,
      milkType: customer.milkType,
      defaultQty,
      effectiveRate,
      quantity,
      status,
    };
  });

  return (
    <TodayDeliveryView
      selectedDate={selectedDate}
      todayDate={todayDate}
      selectedShift={selectedShift}
      items={items}
    />
  );
}

export default function TodayPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; shift?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-3">
          <div className="h-14 animate-pulse rounded-2xl bg-muted" />
          <div className="h-14 animate-pulse rounded-2xl bg-muted" />
          <div className="h-32 animate-pulse rounded-2xl border-2 border-border bg-card" />
          <div className="h-32 animate-pulse rounded-2xl border-2 border-border bg-card" />
        </div>
      }
    >
      <TodayLoader searchParams={searchParams} />
    </Suspense>
  );
}
