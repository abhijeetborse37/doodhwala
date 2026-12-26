import { Suspense } from "react";
import { asc, eq } from "drizzle-orm";
import { CustomersView } from "@/components/customers/customers-view";
import { db } from "@/db";
import { customers, user } from "@/db/schema";
import { requireSession } from "@/lib/session";

async function CustomersLoader() {
  const session = await requireSession();

  const [milkmanRows, customerRows] = await Promise.all([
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
        shift: customers.shift,
        openingBalance: customers.openingBalance,
        isActive: customers.isActive,
        sortOrder: customers.sortOrder,
      })
      .from(customers)
      .where(eq(customers.milkmanId, session.user.id))
      .orderBy(asc(customers.sortOrder), asc(customers.createdAt)),
  ]);

  const defaultCowRate = Number(milkmanRows[0]?.defaultCowRate ?? 60);
  const defaultBuffaloRate = Number(milkmanRows[0]?.defaultBuffaloRate ?? 75);

  return (
    <CustomersView
      customers={customerRows}
      defaultCowRate={defaultCowRate}
      defaultBuffaloRate={defaultBuffaloRate}
    />
  );
}

export default function CustomersPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-3">
          <div className="h-12 animate-pulse rounded-xl bg-muted" />
          <div className="h-12 animate-pulse rounded-xl bg-muted" />
          <div className="h-36 animate-pulse rounded-2xl border-2 border-border bg-card" />
          <div className="h-36 animate-pulse rounded-2xl border-2 border-border bg-card" />
        </div>
      }
    >
      <CustomersLoader />
    </Suspense>
  );
}
