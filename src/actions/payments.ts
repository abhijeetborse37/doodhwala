"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import type { ActionResult } from "@/actions/settings";
import { db } from "@/db";
import { customers, payments } from "@/db/schema";
import { getOptionalSession } from "@/lib/session";
import {
  deletePaymentSchema,
  recordPaymentSchema,
} from "@/lib/validations/payments";

export async function recordPaymentAction(input: {
  customerId: string;
  amount: string | number;
  paymentMode: "cash" | "upi";
  paymentDate: string;
  notes?: string | null;
}): Promise<ActionResult<{ id: string }>> {
  const session = await getOptionalSession();
  if (!session) {
    return { ok: false, error: "Please sign in to record payments." };
  }

  const parsed = recordPaymentSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please check the payment details.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const [customer] = await db
      .select({ id: customers.id })
      .from(customers)
      .where(
        and(
          eq(customers.id, parsed.data.customerId),
          eq(customers.milkmanId, session.user.id)
        )
      )
      .limit(1);

    if (!customer) {
      return { ok: false, error: "Customer not found." };
    }

    const [created] = await db
      .insert(payments)
      .values({
        milkmanId: session.user.id,
        customerId: customer.id,
        amount: parsed.data.amount.toFixed(2),
        paymentMode: parsed.data.paymentMode,
        paymentDate: parsed.data.paymentDate,
        notes: parsed.data.notes,
      })
      .returning({ id: payments.id });

    revalidatePath("/bills");
    revalidatePath(`/bills/${customer.id}`);
    return { ok: true, data: { id: created.id } };
  } catch (error) {
    console.error("[recordPaymentAction] Failed:", error);
    return { ok: false, error: "Could not save payment. Please try again." };
  }
}

export async function deletePaymentAction(input: {
  id: string;
  customerId: string;
}): Promise<ActionResult> {
  const session = await getOptionalSession();
  if (!session) {
    return { ok: false, error: "Please sign in to delete payments." };
  }

  const parsed = deletePaymentSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid payment delete request." };
  }

  try {
    const deleted = await db
      .delete(payments)
      .where(
        and(
          eq(payments.id, parsed.data.id),
          eq(payments.customerId, parsed.data.customerId),
          eq(payments.milkmanId, session.user.id)
        )
      )
      .returning({ id: payments.id });

    if (deleted.length === 0) {
      return { ok: false, error: "Payment entry not found." };
    }

    revalidatePath("/bills");
    revalidatePath(`/bills/${parsed.data.customerId}`);
    return { ok: true };
  } catch (error) {
    console.error("[deletePaymentAction] Failed:", error);
    return { ok: false, error: "Could not delete payment. Please try again." };
  }
}
