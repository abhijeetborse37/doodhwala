import { Suspense } from "react";
import { eq } from "drizzle-orm";
import { SettingsView } from "@/components/settings/settings-view";
import { db } from "@/db";
import { user } from "@/db/schema";
import { requireSession } from "@/lib/session";

async function SettingsLoader() {
  const session = await requireSession();

  const [dbUser] = await db
    .select({
      name: user.name,
      email: user.email,
      businessName: user.businessName,
      phone: user.phone,
      upiId: user.upiId,
      defaultCowRate: user.defaultCowRate,
      defaultBuffaloRate: user.defaultBuffaloRate,
    })
    .from(user)
    .where(eq(user.id, session.user.id))
    .limit(1);

  return (
    <SettingsView
      profile={{
        name: dbUser?.name ?? session.user.name,
        email: dbUser?.email ?? session.user.email,
        businessName: dbUser?.businessName ?? session.user.businessName ?? "",
        phone: dbUser?.phone ?? session.user.phone ?? "",
        upiId: dbUser?.upiId ?? session.user.upiId ?? "",
        defaultCowRate:
          dbUser?.defaultCowRate ?? session.user.defaultCowRate ?? "60.00",
        defaultBuffaloRate:
          dbUser?.defaultBuffaloRate ??
          session.user.defaultBuffaloRate ??
          "75.00",
      }}
    />
  );
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-14 animate-pulse rounded-2xl bg-muted" />
          <div className="h-64 animate-pulse rounded-2xl border-2 border-border bg-card" />
        </div>
      }
    >
      <SettingsLoader />
    </Suspense>
  );
}
