import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-6 py-6 text-sm text-muted-foreground">
        <span>Startklar</span>
        <Link href="/impressum" className="hover:text-foreground">
          Impressum
        </Link>
        <Link href="/datenschutz" className="hover:text-foreground">
          Datenschutz
        </Link>
      </div>
    </footer>
  );
}
