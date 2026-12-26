import "server-only";
import { and, asc, desc, eq, gte, lt, lte, sql } from "drizzle-orm";
import { db } from "@/db";
import { customers, deliveries, payments, user } from "@/db/schema";
import { getMonthBounds } from "@/lib/date";
import type { MilkType } from "@/lib/rates";

function toPaise(value: string | number | null | undefined): number {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * 100);
}

function fromPaise(paise: number): number {
  return Math.round(paise) / 100;
}

export interface CustomerMonthlyBill {
  customerId: string;
  name: string;
  phone: string;
  address: string | null;
  milkType: MilkType;
  isActive: boolean;
  totalLiters: number;
  absentDays: number;
  previousPending: number;
  currentMonthTotal: number;
  paidThisMonth: number;
  netPayable: number;
}

export interface MonthlyBillingDashboard {
  month: string;
  businessName: string;
  upiId: string | null;
  totalBilled: number;
  totalCollected: number;
  totalPending: number;
  bills: CustomerMonthlyBill[];
}

export interface StatementDeliveryItem {
  id: string;
  deliveryDate: string;
  shift: "morning" | "evening";
  quantity: number;
  rateApplied: number;
  totalAmount: number;
  status: "delivered" | "absent" | "extra";
}

export interface StatementPaymentItem {
  id: string;
  amount: number;
  paymentMode: "cash" | "upi";
  paymentDate: string;
  notes: string | null;
}

export interface CustomerMonthlyStatement {
  month: string;
  businessName: string;
  milkmanPhone: string | null;
  upiId: string | null;
  customer: {
    id: string;
    name: string;
    phone: string;
    address: string | null;
    milkType: MilkType;
    openingBalance: number;
    isActive: boolean;
  };
  summary: CustomerMonthlyBill;
  deliveries: StatementDeliveryItem[];
  payments: StatementPaymentItem[];
}

export async function getMonthlyBillingDashboard(
  milkmanId: string,
  month: string
): Promise<MonthlyBillingDashboard> {
  const { firstDay, lastDay } = getMonthBounds(month);

  const [
    milkmanRows,
    customerRows,
    prevDeliveryAggs,
    prevPaymentAggs,
    curDeliveryAggs,
    curPaymentAggs,
  ] = await Promise.all([
    db
      .select({
        name: user.name,
        businessName: user.businessName,
        upiId: user.upiId,
      })
      .from(user)
      .where(eq(user.id, milkmanId))
      .limit(1),
    db
      .select({
        id: customers.id,
        name: customers.name,
        phone: customers.phone,
        address: customers.address,
        milkType: customers.milkType,
        openingBalance: customers.openingBalance,
        isActive: customers.isActive,
      })
      .from(customers)
      .where(eq(customers.milkmanId, milkmanId))
      .orderBy(asc(customers.sortOrder), asc(customers.createdAt)),
    db
      .select({
        customerId: deliveries.customerId,
        totalAmount: sql<string>`COALESCE(SUM(${deliveries.totalAmount}), 0)`,
      })
      .from(deliveries)
      .where(
        and(
          eq(deliveries.milkmanId, milkmanId),
          lt(deliveries.deliveryDate, firstDay)
        )
      )
      .groupBy(deliveries.customerId),
    db
      .select({
        customerId: payments.customerId,
        totalPaid: sql<string>`COALESCE(SUM(${payments.amount}), 0)`,
      })
      .from(payments)
      .where(
        and(
          eq(payments.milkmanId, milkmanId),
          lt(payments.paymentDate, firstDay)
        )
      )
      .groupBy(payments.customerId),
    db
      .select({
        customerId: deliveries.customerId,
        totalAmount: sql<string>`COALESCE(SUM(${deliveries.totalAmount}), 0)`,
        totalLiters: sql<string>`COALESCE(SUM(${deliveries.quantity}), 0)`,
        absentDays: sql<number>`COALESCE(COUNT(DISTINCT CASE WHEN ${deliveries.status} = 'absent' THEN ${deliveries.deliveryDate} END), 0)::int`,
      })
      .from(deliveries)
      .where(
        and(
          eq(deliveries.milkmanId, milkmanId),
          gte(deliveries.deliveryDate, firstDay),
          lte(deliveries.deliveryDate, lastDay)
        )
      )
      .groupBy(deliveries.customerId),
    db
      .select({
        customerId: payments.customerId,
        totalPaid: sql<string>`COALESCE(SUM(${payments.amount}), 0)`,
      })
      .from(payments)
      .where(
        and(
          eq(payments.milkmanId, milkmanId),
          gte(payments.paymentDate, firstDay),
          lte(payments.paymentDate, lastDay)
        )
      )
      .groupBy(payments.customerId),
  ]);

  const prevDelivMap = new Map(
    prevDeliveryAggs.map((r) => [r.customerId, toPaise(r.totalAmount)])
  );
  const prevPayMap = new Map(
    prevPaymentAggs.map((r) => [r.customerId, toPaise(r.totalPaid)])
  );
  const curDelivMap = new Map(curDeliveryAggs.map((r) => [r.customerId, r]));
  const curPayMap = new Map(
    curPaymentAggs.map((r) => [r.customerId, toPaise(r.totalPaid)])
  );

  let totalBilledPaise = 0;
  let totalCollectedPaise = 0;
  let totalPendingPaise = 0;

  const bills: CustomerMonthlyBill[] = [];

  for (const c of customerRows) {
    const openingPaise = toPaise(c.openingBalance);
    const prevDelivPaise = prevDelivMap.get(c.id) ?? 0;
    const prevPayPaise = prevPayMap.get(c.id) ?? 0;
    const prevPendingPaise = openingPaise + prevDelivPaise - prevPayPaise;

    const curDeliv = curDelivMap.get(c.id);
    const curTotalPaise = toPaise(curDeliv?.totalAmount);
    const curLiters = Math.round((Number(curDeliv?.totalLiters ?? 0) || 0) * 100) / 100;
    const absentDays = curDeliv?.absentDays ?? 0;
    const paidPaise = curPayMap.get(c.id) ?? 0;

    const netPayablePaise = prevPendingPaise + curTotalPaise - paidPaise;

    // Include all active customers, plus inactive customers with any activity or balance
    if (
      !c.isActive &&
      prevPendingPaise === 0 &&
      curTotalPaise === 0 &&
      paidPaise === 0
    ) {
      continue;
    }

    totalBilledPaise += curTotalPaise;
    totalCollectedPaise += paidPaise;
    if (netPayablePaise > 0) {
      totalPendingPaise += netPayablePaise;
    }

    bills.push({
      customerId: c.id,
      name: c.name,
      phone: c.phone,
      address: c.address,
      milkType: c.milkType,
      isActive: c.isActive,
      totalLiters: curLiters,
      absentDays,
      previousPending: fromPaise(prevPendingPaise),
      currentMonthTotal: fromPaise(curTotalPaise),
      paidThisMonth: fromPaise(paidPaise),
      netPayable: fromPaise(netPayablePaise),
    });
  }

  const milkman = milkmanRows[0];

  return {
    month,
    businessName: milkman?.businessName || milkman?.name || "Doodhwala Dairy",
    upiId: milkman?.upiId ?? null,
    totalBilled: fromPaise(totalBilledPaise),
    totalCollected: fromPaise(totalCollectedPaise),
    totalPending: fromPaise(totalPendingPaise),
    bills,
  };
}

export async function getCustomerMonthlyStatement(
  milkmanId: string,
  customerId: string,
  month: string
): Promise<CustomerMonthlyStatement | null> {
  const { firstDay, lastDay } = getMonthBounds(month);

  const [milkmanRows, customerRows] = await Promise.all([
    db
      .select({
        name: user.name,
        businessName: user.businessName,
        phone: user.phone,
        upiId: user.upiId,
      })
      .from(user)
      .where(eq(user.id, milkmanId))
      .limit(1),
    db
      .select({
        id: customers.id,
        name: customers.name,
        phone: customers.phone,
        address: customers.address,
        milkType: customers.milkType,
        openingBalance: customers.openingBalance,
        isActive: customers.isActive,
      })
      .from(customers)
      .where(
        and(eq(customers.id, customerId), eq(customers.milkmanId, milkmanId))
      )
      .limit(1),
  ]);

  const customer = customerRows[0];
  if (!customer) return null;

  const [
    prevDelivAgg,
    prevPayAgg,
    curDelivAgg,
    curPayAgg,
    monthDeliveries,
    monthPayments,
  ] = await Promise.all([
    db
      .select({
        totalAmount: sql<string>`COALESCE(SUM(${deliveries.totalAmount}), 0)`,
      })
      .from(deliveries)
      .where(
        and(
          eq(deliveries.milkmanId, milkmanId),
          eq(deliveries.customerId, customerId),
          lt(deliveries.deliveryDate, firstDay)
        )
      ),
    db
      .select({
        totalPaid: sql<string>`COALESCE(SUM(${payments.amount}), 0)`,
      })
      .from(payments)
      .where(
        and(
          eq(payments.milkmanId, milkmanId),
          eq(payments.customerId, customerId),
          lt(payments.paymentDate, firstDay)
        )
      ),
    db
      .select({
        totalAmount: sql<string>`COALESCE(SUM(${deliveries.totalAmount}), 0)`,
        totalLiters: sql<string>`COALESCE(SUM(${deliveries.quantity}), 0)`,
        absentDays: sql<number>`COALESCE(COUNT(DISTINCT CASE WHEN ${deliveries.status} = 'absent' THEN ${deliveries.deliveryDate} END), 0)::int`,
      })
      .from(deliveries)
      .where(
        and(
          eq(deliveries.milkmanId, milkmanId),
          eq(deliveries.customerId, customerId),
          gte(deliveries.deliveryDate, firstDay),
          lte(deliveries.deliveryDate, lastDay)
        )
      ),
    db
      .select({
        totalPaid: sql<string>`COALESCE(SUM(${payments.amount}), 0)`,
      })
      .from(payments)
      .where(
        and(
          eq(payments.milkmanId, milkmanId),
          eq(payments.customerId, customerId),
          gte(payments.paymentDate, firstDay),
          lte(payments.paymentDate, lastDay)
        )
      ),
    db
      .select({
        id: deliveries.id,
        deliveryDate: deliveries.deliveryDate,
        shift: deliveries.shift,
        quantity: deliveries.quantity,
        rateApplied: deliveries.rateApplied,
        totalAmount: deliveries.totalAmount,
        status: deliveries.status,
      })
      .from(deliveries)
      .where(
        and(
          eq(deliveries.milkmanId, milkmanId),
          eq(deliveries.customerId, customerId),
          gte(deliveries.deliveryDate, firstDay),
          lte(deliveries.deliveryDate, lastDay)
        )
      )
      .orderBy(asc(deliveries.deliveryDate), asc(deliveries.shift)),
    db
      .select({
        id: payments.id,
        amount: payments.amount,
        paymentMode: payments.paymentMode,
        paymentDate: payments.paymentDate,
        notes: payments.notes,
      })
      .from(payments)
      .where(
        and(
          eq(payments.milkmanId, milkmanId),
          eq(payments.customerId, customerId),
          gte(payments.paymentDate, firstDay),
          lte(payments.paymentDate, lastDay)
        )
      )
      .orderBy(desc(payments.paymentDate), desc(payments.createdAt)),
  ]);

  const openingPaise = toPaise(customer.openingBalance);
  const prevDelivPaise = toPaise(prevDelivAgg[0]?.totalAmount);
  const prevPayPaise = toPaise(prevPayAgg[0]?.totalPaid);
  const prevPendingPaise = openingPaise + prevDelivPaise - prevPayPaise;

  const curTotalPaise = toPaise(curDelivAgg[0]?.totalAmount);
  const curLiters =
    Math.round((Number(curDelivAgg[0]?.totalLiters ?? 0) || 0) * 100) / 100;
  const absentDays = curDelivAgg[0]?.absentDays ?? 0;
  const paidPaise = toPaise(curPayAgg[0]?.totalPaid);
  const netPayablePaise = prevPendingPaise + curTotalPaise - paidPaise;

  const milkman = milkmanRows[0];

  return {
    month,
    businessName: milkman?.businessName || milkman?.name || "Doodhwala Dairy",
    milkmanPhone: milkman?.phone ?? null,
    upiId: milkman?.upiId ?? null,
    customer: {
      id: customer.id,
      name: customer.name,
      phone: customer.phone,
      address: customer.address,
      milkType: customer.milkType,
      openingBalance: fromPaise(openingPaise),
      isActive: customer.isActive,
    },
    summary: {
      customerId: customer.id,
      name: customer.name,
      phone: customer.phone,
      address: customer.address,
      milkType: customer.milkType,
      isActive: customer.isActive,
      totalLiters: curLiters,
      absentDays,
      previousPending: fromPaise(prevPendingPaise),
      currentMonthTotal: fromPaise(curTotalPaise),
      paidThisMonth: fromPaise(paidPaise),
      netPayable: fromPaise(netPayablePaise),
    },
    deliveries: monthDeliveries.map((d) => ({
      id: d.id,
      deliveryDate: d.deliveryDate,
      shift: d.shift,
      quantity: Number(d.quantity),
      rateApplied: Number(d.rateApplied),
      totalAmount: Number(d.totalAmount),
      status: d.status,
    })),
    payments: monthPayments.map((p) => ({
      id: p.id,
      amount: Number(p.amount),
      paymentMode: p.paymentMode,
      paymentDate: p.paymentDate,
      notes: p.notes,
    })),
  };
}
