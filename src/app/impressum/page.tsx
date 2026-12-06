import type { Metadata } from "next";

export const metadata: Metadata = { title: "Impressum" };

// Platzhalter: Die Angaben liefert der Betreiber vor dem öffentlichen Start.
export default function ImpressumPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Impressum</h1>
      <p className="text-muted-foreground">Die Angaben werden vor dem öffentlichen Start ergänzt.</p>
    </div>
  );
}
