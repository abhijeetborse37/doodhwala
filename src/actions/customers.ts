"use server";

import { revalidatePath } from "next/cache";
import { and, asc, eq, max } from "drizzle-orm";
import { db } from "@/db";
import { customers } from "@/db/schema";
import { getOptionalSession } from "@/lib/session";
import {
  customerFormSchema,
  moveCustomerOrderSchema,
  toggleCustomerActiveSchema,
  updateCustomerSchema,
} from "@/lib/validations/customers";
import type { ActionResult } from "@/actions/settings";

export interface CustomerMutationInput {
  id?: string;
  name: string;
  phone: string;
  address?: string | null;
  milkType: "cow" | "buffalo" | "both";
  defaultQty: string | number;
  customRate?: string | number | null;
  shift: "morning" | "evening" | "both";
  openingBalance?: string | number;
}

export async function createCustomerAction(
  input: CustomerMutationInput
): Promise<ActionResult<{ id: string }>> {
  const session = await getOptionalSession();
  if (!session) {
    return { ok: false, error: "Please sign in to add customers." };
  }

  const parsed = customerFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted customer details.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const [{ maxSort }] = await db
      .select({ maxSort: max(customers.sortOrder) })
      .from(customers)
      .where(eq(customers.milkmanId, session.user.id));

    const nextSortOrder = (maxSort ?? -1) + 1;

    const [created] = await db
      .insert(customers)
      .values({
        milkmanId: session.user.id,
        name: parsed.data.name,
        phone: parsed.data.phone,
        address: parsed.data.address,
        milkType: parsed.data.milkType,
        defaultQty: parsed.data.defaultQty.toFixed(2),
        customRate:
          parsed.data.customRate !== null
            ? parsed.data.customRate.toFixed(2)
            : null,
        shift: parsed.data.shift,
        openingBalance: parsed.data.openingBalance.toFixed(2),
        isActive: true,
        sortOrder: nextSortOrder,
      })
      .returning({ id: customers.id });

    revalidatePath("/customers");
    revalidatePath("/today");
    return { ok: true, data: { id: created.id } };
  } catch (error) {
    console.error("[createCustomerAction] Failed:", error);
    return { ok: false, error: "Could not add customer. Please try again." };
  }
}

export async function updateCustomerAction(
  input: CustomerMutationInput & { id: string }
): Promise<ActionResult> {
  const session = await getOptionalSession();
  if (!session) {
    return { ok: false, error: "Please sign in to update customers." };
  }

  const parsed = updateCustomerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted customer details.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const updated = await db
      .update(customers)
      .set({
        name: parsed.data.name,
        phone: parsed.data.phone,
        address: parsed.data.address,
        milkType: parsed.data.milkType,
        defaultQty: parsed.data.defaultQty.toFixed(2),
        customRate:
          parsed.data.customRate !== null
            ? parsed.data.customRate.toFixed(2)
            : null,
        shift: parsed.data.shift,
        openingBalance: parsed.data.openingBalance.toFixed(2),
      })
      .where(
        and(
          eq(customers.id, parsed.data.id),
          eq(customers.milkmanId, session.user.id)
        )
      )
      .returning({ id: customers.id });

    if (updated.length === 0) {
      return { ok: false, error: "Customer not found." };
    }

    revalidatePath("/customers");
    revalidatePath("/today");
    return { ok: true };
  } catch (error) {
    console.error("[updateCustomerAction] Failed:", error);
    return { ok: false, error: "Could not update customer. Please try again." };
  }
}

export async function toggleCustomerActiveAction(input: {
  id: string;
  isActive: boolean;
}): Promise<ActionResult> {
  const session = await getOptionalSession();
  if (!session) {
    return { ok: false, error: "Please sign in to update customer status." };
  }

  const parsed = toggleCustomerActiveSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid customer request." };
  }

  try {
    const updated = await db
      .update(customers)
      .set({ isActive: parsed.data.isActive })
      .where(
        and(
          eq(customers.id, parsed.data.id),
          eq(customers.milkmanId, session.user.id)
        )
      )
      .returning({ id: customers.id });

    if (updated.length === 0) {
      return { ok: false, error: "Customer not found." };
    }

    revalidatePath("/customers");
    revalidatePath("/today");
    return { ok: true };
  } catch (error) {
    console.error("[toggleCustomerActiveAction] Failed:", error);
    return { ok: false, error: "Could not update customer status." };
  }
}

export async function moveCustomerOrderAction(input: {
  id: string;
  direction: "up" | "down";
}): Promise<ActionResult> {
  const session = await getOptionalSession();
  if (!session) {
    return { ok: false, error: "Please sign in to reorder route." };
  }

  const parsed = moveCustomerOrderSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid reorder request." };
  }

  try {
    await db.transaction(async (tx) => {
      const ordered = await tx
        .select({
          id: customers.id,
          sortOrder: customers.sortOrder,
          isActive: customers.isActive,
        })
        .from(customers)
        .where(eq(customers.milkmanId, session.user.id))
        .orderBy(asc(customers.sortOrder), asc(customers.createdAt));

      const currentIdx = ordered.findIndex((c) => c.id === parsed.data.id);
      if (currentIdx === -1) return;

      const targetIdx =
        parsed.data.direction === "up" ? currentIdx - 1 : currentIdx + 1;
      if (targetIdx < 0 || targetIdx >= ordered.length) return;

      const reordered = [...ordered];
      const [moved] = reordered.splice(currentIdx, 1);
      reordered.splice(targetIdx, 0, moved);

      await Promise.all(
        reordered.map((item, idx) => {
          if (item.sortOrder === idx) return Promise.resolve();
          return tx
            .update(customers)
            .set({ sortOrder: idx })
            .where(
              and(
                eq(customers.id, item.id),
                eq(customers.milkmanId, session.user.id)
              )
            );
        })
      );
    });

    revalidatePath("/customers");
    revalidatePath("/today");
    return { ok: true };
  } catch (error) {
    console.error("[moveCustomerOrderAction] Failed:", error);
    return { ok: false, error: "Could not update route order." };
  }
}
