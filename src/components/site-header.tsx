import Link from "next/link";
import { Suspense } from "react";
import { UserNav } from "@/components/user-nav";

export function SiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-4 px-6">
        <nav className="flex items-center gap-6">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            Startklar
          </Link>
          <Link href="/weg" className="text-muted-foreground hover:text-foreground">
            Der Weg
          </Link>
        </nav>
        <Suspense fallback={<div className="h-8 w-24" aria-hidden />}>
          <UserNav />
        </Suspense>
      </div>
    </header>
  );
}
