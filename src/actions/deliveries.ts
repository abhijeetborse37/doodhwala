"use server";

import { revalidatePath } from "next/cache";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { customers, deliveries, user } from "@/db/schema";
import { resolveEffectiveRate } from "@/lib/rates";
import { getOptionalSession } from "@/lib/session";
import {
  markAllRemainingSchema,
  upsertDeliverySchema,
} from "@/lib/validations/deliveries";
import type { ActionResult } from "@/actions/settings";

export async function upsertDeliveryAction(input: {
  customerId: string;
  deliveryDate: string;
  shift: "morning" | "evening";
  quantity: number;
  status: "delivered" | "absent" | "extra";
}): Promise<ActionResult> {
  const parsed = upsertDeliverySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid delivery update." };
  }

  const { customerId, deliveryDate, shift } = parsed.data;
  const normalizedQty = parsed.data.status === "absent" ? 0 : parsed.data.quantity;
  const normalizedStatus =
    normalizedQty === 0 ? "absent" : parsed.data.status;

  try {
    const session = await getOptionalSession();
    if (!session) {
      return { ok: false, error: "Session expired. Please sign in again." };
    }
    const [milkmanRow] = await db
      .select({
        defaultCowRate: user.defaultCowRate,
        defaultBuffaloRate: user.defaultBuffaloRate,
      })
      .from(user)
      .where(eq(user.id, session.user.id))
      .limit(1);

    if (!milkmanRow) {
      return { ok: false, error: "Account not found." };
    }

    const [customerRow] = await db
      .select({
        id: customers.id,
        milkType: customers.milkType,
        customRate: customers.customRate,
      })
      .from(customers)
      .where(
        and(
          eq(customers.id, customerId),
          eq(customers.milkmanId, session.user.id)
        )
      )
      .limit(1);

    if (!customerRow) {
      return { ok: false, error: "Customer not found." };
    }

    const rateApplied = resolveEffectiveRate(
      customerRow.customRate,
      customerRow.milkType,
      milkmanRow.defaultCowRate,
      milkmanRow.defaultBuffaloRate
    );
    const totalAmount = normalizedQty * rateApplied;

    await db
      .insert(deliveries)
      .values({
        milkmanId: session.user.id,
        customerId: customerRow.id,
        deliveryDate,
        shift,
        quantity: normalizedQty.toFixed(2),
        rateApplied: rateApplied.toFixed(2),
        totalAmount: totalAmount.toFixed(2),
        status: normalizedStatus,
      })
      .onConflictDoUpdate({
        target: [
          deliveries.customerId,
          deliveries.deliveryDate,
          deliveries.shift,
        ],
        set: {
          quantity: normalizedQty.toFixed(2),
          rateApplied: rateApplied.toFixed(2),
          totalAmount: totalAmount.toFixed(2),
          status: normalizedStatus,
          updatedAt: new Date(),
        },
      });

    revalidatePath("/today");
    revalidatePath("/bills");
    return { ok: true };
  } catch (error) {
    console.error("[upsertDeliveryAction] Failed:", error);
    return {
      ok: false,
      error: "Failed to save delivery. Reverted to previous state.",
    };
  }
}

export async function markAllRemainingDeliveredAction(input: {
  deliveryDate: string;
  shift: "morning" | "evening";
}): Promise<ActionResult<{ count: number }>> {
  const parsed = markAllRemainingSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid date or shift." };
  }

  const { deliveryDate, shift } = parsed.data;

  try {
    const session = await getOptionalSession();
    if (!session) {
      return { ok: false, error: "Session expired. Please sign in again." };
    }
    const [milkmanRow] = await db
      .select({
        defaultCowRate: user.defaultCowRate,
        defaultBuffaloRate: user.defaultBuffaloRate,
      })
      .from(user)
      .where(eq(user.id, session.user.id))
      .limit(1);

    if (!milkmanRow) {
      return { ok: false, error: "Account not found." };
    }

    const shiftCustomers = await db
      .select({
        id: customers.id,
        milkType: customers.milkType,
        defaultQty: customers.defaultQty,
        customRate: customers.customRate,
      })
      .from(customers)
      .where(
        and(
          eq(customers.milkmanId, session.user.id),
          eq(customers.isActive, true),
          inArray(customers.shift, [shift, "both"])
        )
      );

    if (shiftCustomers.length === 0) {
      return { ok: true, data: { count: 0 } };
    }

    const existingDeliveries = await db
      .select({ customerId: deliveries.customerId })
      .from(deliveries)
      .where(
        and(
          eq(deliveries.milkmanId, session.user.id),
          eq(deliveries.deliveryDate, deliveryDate),
          eq(deliveries.shift, shift)
        )
      );

    const completedIds = new Set(existingDeliveries.map((d) => d.customerId));
    const remaining = shiftCustomers.filter((c) => !completedIds.has(c.id));

    if (remaining.length === 0) {
      return { ok: true, data: { count: 0 } };
    }

    const rowsToInsert = remaining.map((customer) => {
      const qty = Number(customer.defaultQty) || 0;
      const rate = resolveEffectiveRate(
        customer.customRate,
        customer.milkType,
        milkmanRow.defaultCowRate,
        milkmanRow.defaultBuffaloRate
      );
      const total = qty * rate;

      return {
        milkmanId: session.user.id,
        customerId: customer.id,
        deliveryDate,
        shift,
        quantity: qty.toFixed(2),
        rateApplied: rate.toFixed(2),
        totalAmount: total.toFixed(2),
        status: qty === 0 ? ("absent" as const) : ("delivered" as const),
      };
    });

    await db
      .insert(deliveries)
      .values(rowsToInsert)
      .onConflictDoNothing({
        target: [
          deliveries.customerId,
          deliveries.deliveryDate,
          deliveries.shift,
        ],
      });

    revalidatePath("/today");
    revalidatePath("/bills");
    return { ok: true, data: { count: rowsToInsert.length } };
  } catch (error) {
    console.error("[markAllRemainingDeliveredAction] Failed:", error);
    return {
      ok: false,
      error: "Could not mark remaining deliveries. Please try again.",
    };
  }
}
