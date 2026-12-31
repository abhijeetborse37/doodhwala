import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth, type AuthSession } from "@/lib/auth";

export async function getOptionalSession(): Promise<AuthSession | null> {
  try {
    return await getAuth().api.getSession({
      headers: await headers(),
    });
  } catch (error) {
    const digest =
      error && typeof error === "object" && "digest" in error
        ? String(error.digest)
        : "";
    if (digest !== "DYNAMIC_SERVER_USAGE") {
      console.error("[getOptionalSession] Failed:", error);
    }
    throw error;
  }
}

export async function requireSession(): Promise<AuthSession> {
  const session = await getOptionalSession();
  if (!session) {
    redirect("/login");
  }
  return session;
}
