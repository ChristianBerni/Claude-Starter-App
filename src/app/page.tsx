import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

// Platzhalter aus dem Fundament. Die richtige Startseite baut PROJ-2.
export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-6 py-24">
      <h1 className="text-4xl font-semibold tracking-tight">Startklar</h1>
      <p className="text-lg text-muted-foreground">
        Schritt für Schritt vom leeren Mac zu deiner eigenen Web-App mit Claude Code. Für Einsteiger ohne
        Vorkenntnisse.
      </p>
      <div>
        <Link href="/weg" className={buttonVariants({ size: "lg" })}>
          Zum Weg
        </Link>
      </div>
    </div>
  );
}
