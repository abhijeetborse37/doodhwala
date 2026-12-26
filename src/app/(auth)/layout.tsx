import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { getOptionalSession } from "@/lib/session";

async function RedirectIfAuthenticated() {
  const session = await getOptionalSession();
  if (session) {
    redirect("/today");
  }
  return null;
}

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-muted/40 px-4 py-6">
      <Suspense fallback={null}>
        <RedirectIfAuthenticated />
      </Suspense>

      <main className="mx-auto my-auto flex w-full max-w-md flex-col gap-3">
        <LanguageSwitcher surface="card" />
        {children}
      </main>
    </div>
  );
}
