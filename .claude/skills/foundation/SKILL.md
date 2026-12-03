---
name: foundation
description: Richtet einmalig das Fundament ein, nachdem der Kickoff gemergt ist. Architektur, Gestaltung, Konten bei GitHub, Vercel und Supabase, Branch-Schutz und eine leere App, die auf Test und Produktion läuft.
disable-model-invocation: true
---

# Fundament

Am Ende dieses Schritts läuft eine leere App auf der Test-Umgebung und in Produktion, und jede Sperre aus `docs/setup.md` greift. Danach haben Features keine Einrichtungsarbeit mehr.

Arbeite die Abschnitte der Reihe nach ab. Ein Abschnitt ist erst fertig, wenn seine Prüfung erfolgreich war. Schritte, die der Nutzer im Browser machen muss, erklärst du einzeln und wartest auf seine Bestätigung. Den Ablauf und alle Werte findest du in `docs/setup.md`.

## Vorbedingung

1. `docs/PRD.md` ist ausgefüllt (keine Zeile `<!-- TEMPLATE -->`) und auf `main`. Sonst: `/kickoff`.
2. `git switch main && git pull && git switch -c chore/foundation`.
3. Werkzeuge prüfen: `node -v` (mindestens 22), `gh auth status`, `npx vercel --version`. Fehlt etwas, sag es und hör auf.

## 1. Architektur

Schreibe `docs/architecture.md` nach der Gliederung in der Datei und entferne die Zeile `<!-- TEMPLATE -->`:

- Seitenstruktur (Routen) und Navigation
- Datenmodell in Worten: Tabellen, wichtigste Felder, Beziehungen, wer darf was lesen und schreiben
- Auth-Konzept: Anmeldeart, Rollen, was ohne Login sichtbar ist
- Externe Dienste (E-Mail, Zahlung, Karten …)

Jede Entscheidung mit Alternativen kommt als Zeile in `docs/decisions.md`. Zeige beides dem Nutzer und warte auf Zustimmung. Kein Code in diesen Dateien.

## 2. App-Grundgerüst

1. shadcn/ui einrichten: `npx shadcn@latest init`. Farben und Schrift aus `docs/design.md` übernehmen, wenn vorhanden.
2. Basis-Komponenten hinzufügen, die fast jedes Projekt braucht: `npx shadcn@latest add button card input label form sonner`.
3. `src/app/layout.tsx` (Titel, Sprache) und eine einfache Startseite mit Kopf- und Fußbereich anlegen.
4. **Ohne Supabase** (laut PRD): `src/lib/supabase/`, `supabase/` und die Pakete `@supabase/ssr`, `@supabase/supabase-js`, `supabase` entfernen, Supabase-Variablen aus `src/lib/env.ts` und `.env.example` löschen. Die CI-Jobs für Migrationen überspringen sich dann selbst.
5. **Mit Supabase und Login:** Login-Grundgerüst nach dem aktuellen Supabase-SSR-Leitfaden für Next.js bauen (Proxy für die Session-Aktualisierung, Login-Seite, Logout). Vorher die Next.js-Doku zu `proxy.ts` in `node_modules/next/dist/docs/` lesen. Eine erste Migration für Profile und Rollen, falls die Architektur sie vorsieht: `npm run db:new init`.
6. `npm run verify` muss grün sein.

## 3. Konten und Verbindungen

Führe den Nutzer durch `docs/setup.md`, Abschnitte 1 bis 4: GitHub, Supabase (zwei Projekte), Vercel und die GitHub-Secrets. Prüfe jeden Abschnitt selbst, soweit es geht:

- `gh secret list` und `gh variable list` zeigen alle Namen aus der Tabelle in `docs/setup.md`.
- `npx vercel env ls` zeigt die Variablen für Preview und Production.
- Mit Supabase: `npx supabase link --project-ref <staging-ref>` und `npx supabase db push` gegen Staging laufen ohne Fehler.

## 4. Sperren aktivieren

Mit Zustimmung des Nutzers über die GitHub-API (Befehle in `docs/setup.md`, Abschnitt 5):

- Branch-Schutz für `main`: Pull Request Pflicht, Checks `checks` und `e2e-preview` müssen grün sein, kein Force-Push, kein Löschen.
- Umgebung `production` mit dem Nutzer als Pflicht-Freigeber.

Prüfe danach mit `gh api repos/{owner}/{repo}/branches/main/protection`.

## 5. Erstes Deployment

1. Commit `chore: Fundament – Architektur, Grundgerüst, CI`, push, `gh pr create --fill --base main`.
2. Warte auf die Checks: `gh pr checks --watch`. Die Preview-URL steht im PR. Prüfe `<preview-url>/api/health`.
3. Der Nutzer merged den PR (oder sagt dir, dass du es tun sollst: `gh pr merge --squash --delete-branch`).
4. Beobachte den Release-Workflow: `gh run watch`. Prüfe `<produktions-url>/api/health`.

## Abschluss

Fasse zusammen, was eingerichtet ist, mit Test- und Produktions-URL. Hake in `docs/setup.md` nichts ab, die Datei bleibt eine Anleitung.

Nächster Schritt: `/spec PROJ-1`, um das erste Feature zu spezifizieren.
