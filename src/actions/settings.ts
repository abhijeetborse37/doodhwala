"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { user } from "@/db/schema";
import { getOptionalSession } from "@/lib/session";
import { settingsSchema } from "@/lib/validations/settings";

export interface ActionResult<T = void> {
  ok: boolean;
  data?: T;
  error?: string;
  fieldErrors?: Record<string, string[]>;
}

export async function updateSettingsAction(input: {
  businessName: string;
  phone: string;
  upiId?: string | null;
  defaultCowRate: string | number;
  defaultBuffaloRate: string | number;
}): Promise<ActionResult> {
  const session = await getOptionalSession();
  if (!session) {
    return { ok: false, error: "Please sign in to update settings." };
  }

  const parsed = settingsSchema.safeParse({
    businessName: input.businessName,
    phone: input.phone,
    upiId: input.upiId ?? "",
    defaultCowRate: input.defaultCowRate,
    defaultBuffaloRate: input.defaultBuffaloRate,
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await db
      .update(user)
      .set({
        businessName: parsed.data.businessName,
        phone: parsed.data.phone,
        upiId: parsed.data.upiId,
        defaultCowRate: parsed.data.defaultCowRate.toFixed(2),
        defaultBuffaloRate: parsed.data.defaultBuffaloRate.toFixed(2),
        updatedAt: new Date(),
      })
      .where(eq(user.id, session.user.id));

    revalidatePath("/settings");
    revalidatePath("/customers");
    revalidatePath("/today");
    return { ok: true };
  } catch (error) {
    console.error("[updateSettingsAction] Failed:", error);
    return { ok: false, error: "Failed to save settings. Please try again." };
  }
}
