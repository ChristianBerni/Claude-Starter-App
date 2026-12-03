# app-template

Starter für neue Web-Projekte mit Next.js, Supabase und Vercel und einem Entwicklungsprozess für Claude Code, der von der Idee bis zum Go-live reicht. Nichts geht live ohne grüne Tests und deine Freigabe.

## So startest du ein neues Projekt

1. Auf GitHub **Use this template → Create a new repository**.
2. Klonen, `npm ci`, Claude Code im Ordner starten.
3. `/kickoff Ich möchte … bauen` eingeben. Claude führt dich von dort weiter.

**Schritt für Schritt zum Abhaken:** [`docs/WORKFLOW.md`](docs/WORKFLOW.md) sagt dir für jede Phase (neues Projekt, Feature, Release, Fehler beheben), was du in welchem Tool tust und welchen Befehl du aufrufst.

## Der Ablauf

```mermaid
flowchart LR
  K["/kickoff<br/>PRD, Feature-Liste"] --> F["/foundation<br/>Architektur, Konten, CI"]
  F --> S
  subgraph Feature ["pro Feature, auf einem Branch mit PR"]
    S["/spec<br/>Akzeptanzkriterien"] --> T["/tests<br/>Tests zuerst"]
    T --> B["/build<br/>bis CI grün"]
    B --> R["/review<br/>Agent + du"]
    R -- Befunde --> B
  end
  R --> L["/release<br/>Migration, Deploy, Smoke"]
  L -- "Änderung, neues Feature" --> S
```

| Schritt | Gate, das technisch geprüft wird |
| --- | --- |
| `/spec` | Spec-Prüfung: Pflichtabschnitte, eindeutige AC-IDs, keine blockierenden Fragen |
| `/tests` | Jedes Akzeptanzkriterium hat einen Test `PROJ-X AC-n:` |
| `/build` | CI grün: Lint, Typen, Unit-Tests, Build, E2E gegen die Vercel-Preview |
| `/review` | Keine offenen Critical/High-Befunde im Prüfbericht |
| `/release` | Produktions-Migration nur mit deiner Freigabe in GitHub, Deployment erst danach, dann Smoke-Test |

`/status` zeigt jederzeit, wo das Projekt steht und was als Nächstes dran ist.

## Bausteine

| Ort | Was | Wofür |
| --- | --- | --- |
| `CLAUDE.md` | Kontext | Stack, Befehle, Ablauf; lädt PRD und Feature-Übersicht |
| `.claude/skills/` | 8 Skills | je ein Schritt im Ablauf |
| `.claude/agents/reviewer.md` | Agent | Prüfung mit frischem Kontext, ändert nichts |
| `.claude/rules/` | Regeln | `workflow.md` immer, `frontend`, `backend`, `security` je nach Datei |
| `.claude/hooks/guard.mjs` | Hook | blockiert Commits auf `main`, Force-Push, `.env`-Zugriff, Änderungen an ausgelieferten Migrationen |
| `.github/workflows/` | CI | `ci.yml` und `e2e-preview.yml` für PRs, `release.yml` für `main` |
| `scripts/check-specs.mjs` | Skript | prüft Specs und Testabdeckung, erzeugt `features/INDEX.md` |
| `docs/WORKFLOW.md` | Checkliste | was du wann in welchem Tool tust |
| `docs/setup.md` | Anleitung | Konten, Secrets, Umgebungen, Sperren |

## Umgebungen

| | Lokal | Test | Produktion |
| --- | --- | --- | --- |
| Code | dein Branch | Vercel-Preview je PR | `main` über den Release-Workflow |
| Datenbank | Supabase staging | Supabase staging | Supabase prod |

## Befehle

```bash
npm run dev        # http://localhost:3000
npm run verify     # lint, typecheck, unit, Spec-Prüfung, build
npm run test:e2e   # Playwright
npm run specs      # Specs prüfen, features/INDEX.md erzeugen
npm run db:new x   # neue Migration
```

## Bewusst nicht enthalten

Lokale Supabase mit Docker, Fehler-Tracking (Sentry), Rate Limiting, Mobile-Apps. Das lässt sich pro Projekt ergänzen und als Entscheidung in `docs/decisions.md` festhalten.
