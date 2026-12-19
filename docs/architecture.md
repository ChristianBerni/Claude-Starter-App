# Architektur

> Pro Feature ergänzt `/spec` eine kurze Lösungsskizze in der Spec, größere Abweichungen kommen als Entscheidung nach `docs/decisions.md`.

## Überblick
Startklar besteht aus drei Teilen:
1. **Inhalte**: Die Schritte der Anleitung liegen als Markdown-Dateien im Repo. Sie werden beim Build geladen und geprüft, es gibt keine Datenbank und keine Admin-Oberfläche für Inhalte.
2. **Prüfregeln**: Kleine Module im Code. Sie werten eine eingefügte Terminalausgabe **im Browser** aus und liefern nur ein Ergebnis (Ampel und kurzer Text wie „Git 2.47.1“). Die Ausgabe selbst verlässt den Browser nie.
3. **Fortschritt**: Für angemeldete Nutzer liegt er in Supabase, ohne Login nur im Browser.

## Seiten und Navigation
| Route | Zweck | Login nötig | Feature |
| --- | --- | --- | --- |
| `/` | Startseite: was Startklar ist, was man braucht, Wahl des Betriebssystems | nein | PROJ-2 |
| `/weg` | Übersichtskarte mit vier Etappen, Stationen und Ampel | nein | PROJ-3 |
| `/weg/[etappe]/[schritt]` | Schrittansicht | nein | PROJ-4, PROJ-6 |
| `/login` | Anmeldung mit GitHub | nein | PROJ-5 |
| `/auth/callback` | Rücksprung nach dem GitHub-Login (technisch) | nein | PROJ-5 |
| `/impressum`, `/datenschutz` | Pflichtangaben für ein öffentliches Angebot mit Login | nein | Fundament |
| `/api/health` | Lebenszeichen für Smoke-Tests | nein | Fundament |
| `/projekte` | Projekte des Nutzers, weiteres Projekt starten | ja | PROJ-19 (P1) |
| `/auswertung` | anonyme Auswertung | ja, Rolle Betreiber | PROJ-14 (P1) |

**Navigation:** Kopfbereich mit „Startklar“ (zur Startseite), „Der Weg“ (`/weg`) und rechts „Anmelden“ bzw. Profilbild mit Menü (Abmelden). Fußbereich mit Impressum, Datenschutz und Link zum Quellcode.

## Inhalte
- Ablage: `content/schritte/<etappe>/<kurzname>.md`, Bilder unter `public/schritte/<etappe>/`. Felder und Abschnitte legt PROJ-1 fest.
- `content/etappen.yml` beschreibt die vier Etappen, `content/bausteine.yml` die vier Bausteine (Rechner, GitHub, Vercel, Supabase) und ihre Verbindungen für die Übersicht.
- `content/ablauf.yml` beschreibt den Entwicklungsablauf mit den Skills der Vorlage (einmalig, pro Feature, jederzeit) samt Rückwegen. Schritte verweisen mit dem optionalen Feld `skill` darauf.
- Jeder Schritt nennt seinen `ort` und gehört darüber zu genau einem Baustein. Die Pflichtabschnitte sind „Warum?“ und „So geht's“, optional ist „Hängengeblieben?“.
- Ein Zod-Schema prüft alle Dateien mit `npm run content:check`, in `npm run verify` und in der CI. Sobald eine Seite die Inhalte lädt (PROJ-3, PROJ-4), bricht bei Fehlern auch der Build ab. Geprüft werden Pflichtfelder, eindeutige IDs, vorhandene Bilder, bekannte Prüfregeln, keine Schlüssel.
- Schritte mit `entwurf: true` sind nur lokal und in der Preview sichtbar, nie in Produktion.
- `geltung: person` gilt einmal pro Person (Etappen 1 und 2), `geltung: projekt` gilt pro Projekt (Etappen 3 und 4).
- Eine Schreibanleitung für Claude liegt unter `content/SCHREIBANLEITUNG.md` (PROJ-1).

## Prüfregeln
- Eine Regel pro Tool in `src/lib/pruefregeln/`, z. B. `git.ts`: Muster für die Erfolgsausgabe, Mindestversion, bekannte Fehlermeldungen mit Verweis auf die passende Hilfe.
- Jede Regel hat Unit-Tests mit echten Beispielausgaben (Erfolg, zu alt, nicht installiert, unbekannt).
- Vor jeder Auswertung erkennt ein Geheimnis-Filter typische Schlüsselmuster (`ghp_`, `github_pat_`, `sk-`, `eyJ…` usw.). Schlägt er an, wird die Eingabe abgelehnt und gelöscht.
- Ausgewertet wird im Browser. An den Server geht nur das Ergebnis (Status und kurzer Text), und der Server prüft dessen Form mit Zod.

## Datenmodell
Alle Tabellen mit Row Level Security. Ohne Policy ist der Zugriff gesperrt.

**`profiles`**: ein Eintrag pro Nutzer, wird beim ersten Login automatisch angelegt.
- Felder: `id` (= `auth.users.id`, Fremdschlüssel, löschen kaskadiert), `github_login`, `display_name`, `avatar_url`, `role` (`user` oder `betreiber`, Standard `user`), `created_at`.
- Lesen und ändern: nur der Nutzer selbst, die Rolle aber nicht. Die Rolle wird nur per SQL vom Betreiber gesetzt. Anlegen nur über den Trigger beim Login. Löschen über die Löschung des Kontos.

**`projects`**: die Projekte eines Nutzers. Im MVP wird genau eines automatisch angelegt.
- Felder: `id`, `user_id` (Fremdschlüssel auf `profiles`, löschen kaskadiert), `name`, `repo_full_name` (leer bis P1), `created_at`.
- Lesen, anlegen, ändern, löschen: nur der Eigentümer.

**`step_results`**: der Stand eines Schritts.
- Felder: `id`, `user_id` (Fremdschlüssel, kaskadiert), `project_id` (leer bei `geltung: person`, sonst Fremdschlüssel, kaskadiert), `step_id` (die `id` aus der Inhaltsdatei), `status` (`offen`, `erledigt`, `pruefen`, `fehlt`), `detail` (kurzer Ergebnistext, höchstens 200 Zeichen, **nie** die eingefügte Ausgabe), `quelle` (`regel` oder `selbst`, ab P1 `automatisch`), `updated_at`.
- Eindeutig: (`user_id`, `project_id`, `step_id`), wobei leere `project_id` als gleich gelten.
- Lesen, anlegen, ändern, löschen: nur der Eigentümer.
- Index auf `user_id` und `project_id`.

**Auswertung (P1):** Der Betreiber liest keine einzelnen Zeilen, sondern nur zusammengefasste Zahlen über eine Datenbankfunktion, die die Rolle prüft.

**Ohne Login** liegt der Fortschritt nur im Browser (`localStorage`). Ob er beim ersten Login übernommen wird, klärt `/spec PROJ-5`.

## Auth und Rollen
- **Anmeldung:** nur GitHub (OAuth über Supabase Auth). Startklar fragt nur die Profildaten ab (Name, Login, Profilbild, E-Mail), **keinen** Zugriff auf Repositories. Das GitHub-Token aus dem Login wird nicht gespeichert und nicht verwendet.
- **Session:** Supabase SSR mit Cookies. Ein Proxy hält die Session aktuell. Auf dem Server wird immer mit `getUser()` geprüft.
- **Ohne Login sichtbar:** alles außer `/projekte` und `/auswertung`. Lokale Tools lassen sich auch ohne Login prüfen.
- **Rollen:** `user` (alle) und `betreiber` (ab P1, für `/auswertung`).
- **E2E-Tests:** GitHub-OAuth lässt sich in Tests nicht durchspielen. Im Staging-Projekt ist deshalb zusätzlich die Anmeldung mit E-Mail und Passwort aktiv, nur für ein Testkonto (Registrierung gesperrt). Die Tests melden sich damit über die Supabase-Bibliothek an, ohne eigene Login-Seite. In Produktion ist nur GitHub aktiv.
- **GitHub OAuth Apps:** je eine für Staging und Produktion, weil die Rücksprungadresse das jeweilige Supabase-Projekt ist. Client-ID und Secret stehen nur im Supabase-Dashboard, nicht in Startklar.

## Externe Dienste
| Dienst | Wofür | Umgebungsvariablen in Startklar |
| --- | --- | --- |
| Supabase | Datenbank und Auth | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| GitHub OAuth | Login (über Supabase) | keine, Einstellung im Supabase-Dashboard |
| GitHub REST API | erst P1, automatische Prüfungen | kommt mit PROJ-7 |

Keine E-Mail-Versand-, Zahlungs- oder Analytics-Dienste. Die Auswertung (P1) kommt aus den eigenen Daten.

## Umgebungen
| | Lokal | Test (Preview) | Produktion |
| --- | --- | --- | --- |
| Code | eigener Branch | jeder Pull Request | `main` über den Release-Workflow |
| Datenbank | Supabase „startklar-staging“ | Supabase „startklar-staging“ | Supabase „startklar-prod“ |
| Login | GitHub (OAuth App Staging), Testkonto | wie lokal | nur GitHub (OAuth App Produktion) |
| URL | `localhost:3000` | Vercel-Preview je PR | `*.vercel.app`, z. B. `startklar.vercel.app` |
