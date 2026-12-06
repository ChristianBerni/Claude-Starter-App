import type { Metadata } from "next";

export const metadata: Metadata = { title: "Datenschutz" };

// Platzhalter: Die Datenschutzerklärung liefert der Betreiber vor dem öffentlichen Start.
export default function DatenschutzPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Datenschutz</h1>
      <p className="text-muted-foreground">Die Datenschutzerklärung wird vor dem öffentlichen Start ergänzt.</p>
    </div>
  );
}
