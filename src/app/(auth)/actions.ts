"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";
import { getAuth } from "@/lib/auth";
import { loginSchema, signUpSchema } from "@/lib/validations/auth";

export interface AuthActionState {
  error?: string;
  fieldErrors?: Record<string, string[]>;
}

function formatActionError(err: unknown) {
  if (!(err instanceof Error)) {
    return err;
  }
  const cause =
    err.cause instanceof Error
      ? { name: err.cause.name, message: err.cause.message }
      : err.cause;
  return { name: err.name, message: err.message, cause };
}

export async function signInAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error: "Please check your email and password.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await getAuth().api.signInEmail({
      body: {
        email: parsed.data.email,
        password: parsed.data.password,
      },
      headers: await headers(),
    });
  } catch (err) {
    if (err instanceof APIError) {
      return { error: err.message || "Invalid email or password." };
    }
    console.error("[signInAction] Unexpected error:", formatActionError(err));
    return { error: "Unable to sign in right now. Please try again." };
  }

  redirect("/today");
}

export async function signUpAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = signUpSchema.safeParse({
    name: formData.get("name"),
    businessName: formData.get("businessName"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await getAuth().api.signUpEmail({
      body: {
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
        businessName: parsed.data.businessName,
        phone: parsed.data.phone,
      },
      headers: await headers(),
    });
  } catch (err) {
    if (err instanceof APIError) {
      return { error: err.message || "Could not create your account." };
    }
    console.error("[signUpAction] Unexpected error:", formatActionError(err));
    return { error: "Unable to create account right now. Please try again." };
  }

  redirect("/today");
}

export async function signOutAction(): Promise<void> {
  await getAuth().api.signOut({
    headers: await headers(),
  });
  redirect("/login");
}
