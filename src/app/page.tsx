import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getOptionalSession } from "@/lib/session";

async function HomeRedirect() {
  const session = await getOptionalSession();
  if (session) {
    redirect("/today");
  }
  redirect("/login");
  return null;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-background">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      }
    >
      <HomeRedirect />
    </Suspense>
  );
}
