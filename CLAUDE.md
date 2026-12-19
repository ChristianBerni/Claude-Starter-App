# Projektkontext für Claude

@AGENTS.md

## Stack

Next.js (App Router, TypeScript), Tailwind CSS, shadcn/ui, Supabase (Postgres, Auth, Storage; optional), Vercel, Zod, Vitest, Playwright.

## Ablauf

Jede Arbeit folgt diesem Prozess. Details stehen in den Skills, die Regeln in `.claude/rules/workflow.md`.

| Befehl | Wann | Ergebnis |
| --- | --- | --- |
| `/kickoff` | einmal, ganz am Anfang | `docs/PRD.md`, Feature-Liste (Status `backlog`) |
| `/foundation` | einmal, nach dem Kickoff | Architektur, Konten verbunden, CI aktiv, leere App live |
| `/spec PROJ-X` | pro Feature, auch für Änderungen | vollständige Spec, Status `specified` |
| `/tests PROJ-X` | nach der Spec | Tests pro Akzeptanzkriterium, Draft-PR, Status `in-build` |
| `/build PROJ-X` | nach den Tests und nach Befunden | Code bis CI grün, Status `in-review` |
| `/review PROJ-X` | wenn die Preview steht | Prüfbericht, bei Befunden zurück zu `in-build` |
| `/release PROJ-X` | nach deiner Freigabe | Merge, Migration, Deployment, Status `live` |
| `/status` | jederzeit | Stand und nächster Befehl |

## Befehle

```bash
npm run dev          # lokaler Server, http://localhost:3000
npm run verify       # lint, typecheck, unit tests, Spec- und Inhaltsprüfung, build
npm test             # Vitest
npm run test:e2e     # Playwright (lokal oder gegen PLAYWRIGHT_BASE_URL)
npm run specs        # Specs prüfen und features/INDEX.md neu erzeugen
npm run content:check  # Schritte und Rahmendateien in content/ prüfen
npm run db:new name  # neue Migration in supabase/migrations/
```

## Wo was liegt

- `docs/PRD.md` Produktziel, Nutzer, Feature-Liste, Rahmen
- `docs/architecture.md` Seiten, Datenmodell, Auth, externe Dienste
- `docs/decisions.md` technische Entscheidungen mit Begründung
- `docs/WORKFLOW.md` Checkliste für den Nutzer: was wann in welchem Tool passiert
- `docs/setup.md` Konten, Secrets, Umgebungen
- `content/` Inhalte der Anleitung, vor jeder Änderung `content/SCHREIBANLEITUNG.md` lesen
- `features/PROJ-X-name.md` eine Spec pro Feature, Status im Frontmatter
- `features/INDEX.md` erzeugt, nie von Hand bearbeiten
- `supabase/migrations/` alle Datenbankänderungen als SQL-Dateien
- `tests/e2e/` Playwright-Tests, Titel `PROJ-X AC-n: …`

## Produkt

@docs/PRD.md

## Features

@features/INDEX.md
