import { Suspense, type ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { requireSession } from "@/lib/session";

async function ProtectedAppShell({ children }: { children: ReactNode }) {
  const session = await requireSession();

  return (
    <AppShell
      businessName={session.user.businessName}
      userName={session.user.name}
    >
      {children}
    </AppShell>
  );
}

function AppShellFallback() {
  return (
    <div className="min-h-dvh bg-background">
      <div className="h-16 border-b-2 border-border bg-card" />
      <div className="mx-auto max-w-md px-4 pt-6">
        <div className="h-32 animate-pulse rounded-2xl border-2 border-border bg-card" />
      </div>
    </div>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AppShellFallback />}>
      <ProtectedAppShell>{children}</ProtectedAppShell>
    </Suspense>
  );
}
