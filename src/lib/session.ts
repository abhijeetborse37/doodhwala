import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, type AuthSession } from "@/lib/auth";

export async function getOptionalSession(): Promise<AuthSession | null> {
  return auth.api.getSession({
    headers: await headers(),
  });
}

export async function requireSession(): Promise<AuthSession> {
  const session = await getOptionalSession();
  if (!session) {
    redirect("/login");
  }
  return session;
}
