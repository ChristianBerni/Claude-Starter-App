import type { Metadata } from "next";

export const metadata: Metadata = { title: "Der Weg" };

// Platzhalter aus dem Fundament. Die Übersichtskarte baut PROJ-3.
export default function WegPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Der Weg</h1>
      <p className="text-muted-foreground">Hier entsteht die Übersichtskarte mit allen Etappen.</p>
    </div>
  );
}
