---
id: PROJ-1
title: Schritt-Format und Inhaltsprüfung
status: live
priority: P0
depends_on: []
---

# PROJ-1: Schritt-Format und Inhaltsprüfung

## Ziel
Der Betreiber und Claude schreiben die Anleitung als Dateien in einem festen Format. Eine automatische Prüfung sorgt dafür, dass nur vollständige Schritte live gehen. Übersichtskarte (PROJ-3) und Schrittansicht (PROJ-4) bekommen daraus alles, was sie für die visuelle Darstellung brauchen.

## User Stories
- Als Betreiber möchte ich einen Schritt als einzelne Datei anlegen, damit ich die Anleitung mit Claude laufend ergänzen und korrigieren kann.
- Als Betreiber möchte ich eine verständliche Meldung bekommen, wenn in einem Schritt etwas fehlt, damit kein kaputter Schritt live geht.
- Als Betreiber möchte ich unfertige Schritte als Entwurf speichern, damit ich sie in der Vorschau ansehen kann, ohne dass Nutzer sie sehen.
- Als Claude möchte ich eine Schreibanleitung haben, damit neue Schritte in Aufbau und Ton zu den bestehenden passen.

## Format

### Schritt: `content/schritte/<etappe>/<kurzname>.md`

| Feld | Pflicht | Werte |
| --- | --- | --- |
| `id` | ja | `<etappe>.<kurzname>`, ändert sich nie, weil der Fortschritt der Nutzer daran hängt |
| `titel` | ja | Text |
| `etappe` | ja | eine `id` aus `content/etappen.yml` |
| `reihenfolge` | ja | ganze Zahl ab 1, eindeutig in der Etappe. Üblich sind Zehnerschritte, damit später etwas dazwischen passt |
| `betriebssystem` | ja | `alle`, `macos` |
| `geltung` | ja | `person`, `projekt` |
| `ort` | ja | `rechner`, `terminal`, `vscode`, `github`, `vercel`, `supabase` |
| `dauer` | ja | Minuten, ganze Zahl ab 1 |
| `pruefart` | ja | `selbst`, `regel` |
| `erfolgsmerkmal` | bei `selbst` | Text, ergänzt „Geklappt, wenn …“ |
| `regel` | bei `regel` | Name einer vorhandenen Prüfregel (PROJ-6) |
| `skill` | nein | Name eines Skills aus `content/ablauf.yml`, z. B. `spec`. Verknüpft den Schritt mit seiner Stelle im Entwicklungsablauf |
| `warum_bild`, `warum_bild_text` | nein | Pfad unter `/schritte/` und Beschreibung, nur zusammen |
| `entwurf` | nein | `true`, `false` (Standard `false`) |

Pflichtabschnitte im Text: `## Warum?` und `## So geht's`. Optional: `## Hängengeblieben?`, darin jede Frage als `###`-Überschrift mit Antwort. Bilder liegen unter `public/schritte/<etappe>/`.

### Rahmendateien
- `content/etappen.yml`: die vier Etappen mit `id`, `titel` und Reihenfolge.
- `content/bausteine.yml`: die vier Bausteine (Rechner, GitHub, Vercel, Supabase) mit Name, Kurztext, Erklärung und den zugehörigen `ort`-Werten (`terminal` und `vscode` gehören zum Rechner), dazu die Verbindungen mit Start, Ziel und Beschriftung, z. B. GitHub → Vercel „baut die App“.
- `content/ablauf.yml`: der Entwicklungsablauf mit den Skills der Vorlage. Pro Skill: `name`, `titel`, `gruppe` (`einmalig`: kickoff, foundation; `feature`: spec, tests, build, review, release; `jederzeit`: status), Reihenfolge in der Gruppe, `wann`, `warum`, `ergebnis` und die beteiligten Bausteine. Dazu Rückwege mit Start, Ziel und Beschriftung, z. B. review → build „bei Befunden“.

## Akzeptanzkriterien
- [ ] **AC-1** Angenommen ein Schritt enthält alle Pflichtfelder und Pflichtabschnitte, wenn die Inhaltsprüfung läuft, dann endet sie ohne Fehler und nennt die Zahl der fertigen Schritte und der Entwürfe.
- [ ] **AC-2** Angenommen einem fertigen Schritt fehlt ein Pflichtfeld oder ein Feld hat einen ungültigen Wert, wenn die Inhaltsprüfung läuft, dann schlägt sie fehl und nennt auf Deutsch Datei, Feld und Problem.
- [ ] **AC-3** Angenommen einem fertigen Schritt fehlt „Warum?“ oder „So geht's“ oder der Abschnitt ist leer, wenn die Inhaltsprüfung läuft, dann schlägt sie fehl und nennt Datei und Abschnitt.
- [ ] **AC-4** Angenommen ein fertiger Schritt verweist auf ein Bild, das nicht existiert oder keine Beschreibung hat, wenn die Inhaltsprüfung läuft, dann schlägt sie fehl und nennt Datei und Bild.
- [ ] **AC-5** Angenommen ein fertiger Schritt hat `pruefart: selbst` ohne `erfolgsmerkmal` oder `pruefart: regel` ohne vorhandene Prüfregel, wenn die Inhaltsprüfung läuft, dann schlägt sie fehl.
- [ ] **AC-6** Angenommen ein Mangel aus AC-2 bis AC-5 steckt in einem Schritt mit `entwurf: true`, wenn die Inhaltsprüfung läuft, dann gibt sie eine Warnung aus und schlägt nicht fehl.
- [ ] **AC-7** Angenommen zwei Schritte haben dieselbe `id` oder in einer Etappe dieselbe `reihenfolge`, oder eine `id` passt nicht zur Etappe, wenn die Inhaltsprüfung läuft, dann schlägt sie fehl, auch bei Entwürfen.
- [ ] **AC-8** Angenommen eine Inhaltsdatei enthält Text, der wie ein echter Schlüssel aussieht (z. B. `ghp_` mit langer Zeichenfolge), wenn die Inhaltsprüfung läuft, dann schlägt sie fehl, auch bei Entwürfen, und gibt den Schlüssel nicht aus.
- [ ] **AC-9** Angenommen es gibt fertige Schritte und Entwürfe, wenn die App die Schritte in Produktion lädt, dann sind Entwürfe nicht enthalten. Lokal und in der Preview sind sie enthalten und als Entwurf erkennbar.
- [ ] **AC-10** Angenommen mehrere Etappen haben Schritte, wenn die App die Anleitung lädt, dann kommen Etappen und Schritte in der festgelegten Reihenfolge, und jeder Schritt ist seinem Baustein zugeordnet.
- [ ] **AC-11** Angenommen `etappen.yml` oder `bausteine.yml` ist unvollständig, eine Verbindung zeigt auf einen unbekannten Baustein oder ein `ort` gehört zu keinem oder mehreren Bausteinen, wenn die Inhaltsprüfung läuft, dann schlägt sie fehl und nennt die Stelle.
- [ ] **AC-12** Angenommen ein Pull Request enthält einen fehlerhaften fertigen Schritt, wenn die CI läuft, dann wird der Pflicht-Check `checks` rot.
- [ ] **AC-13** Angenommen Claude soll einen neuen Schritt schreiben, wenn es `content/SCHREIBANLEITUNG.md` liest, dann findet es dort Felder, Abschnitte, Ton und einen vollständigen Beispielschritt, und dieser Beispielschritt besteht die Inhaltsprüfung.
- [ ] **AC-14** Angenommen in `ablauf.yml` fehlt eine Angabe, ein Skill ist doppelt, zwei Skills einer Gruppe haben dieselbe Reihenfolge oder ein Baustein oder Rückweg zeigt auf etwas Unbekanntes, wenn die Inhaltsprüfung läuft, dann schlägt sie fehl und nennt die Stelle.
- [ ] **AC-15** Angenommen ein fertiger Schritt nennt einen `skill`, der nicht in `ablauf.yml` steht, wenn die Inhaltsprüfung läuft, dann schlägt sie fehl und nennt Datei und Skill. Bei einem Entwurf ist es nur eine Warnung.
- [ ] **AC-16** Angenommen der Ablauf ist beschrieben, wenn die App die Anleitung lädt, dann bekommt sie die Skills nach Gruppe und Reihenfolge sortiert, mit Rückwegen, beteiligten Bausteinen und den Schritten, die zu jedem Skill gehören.

## Edge Cases
- Was passiert, wenn es noch keine Schritte gibt? → Die Prüfung ist grün, die App bekommt die Etappen mit leeren Listen.
- Was passiert, wenn das Frontmatter kein gültiges YAML ist? → Fehler mit Dateiname, auch bei Entwürfen, weil `entwurf` dann nicht lesbar ist.
- Was passiert bei einem unbekannten Feld, z. B. einem Tippfehler wie `titl`? → Wie ein ungültiges Feld (AC-2), damit Tippfehler auffallen.
- Was passiert, wenn mehrere Fehler vorliegen? → Alle werden in einem Lauf gemeldet, nicht nur der erste.
- Was passiert, wenn die `id` eines veröffentlichten Schritts geändert wird? → Das erkennt die Prüfung nicht. Die Schreibanleitung verbietet es.
- Was passiert, wenn zu einem Skill noch kein Schritt gehört? → Kein Fehler, seine Schrittliste ist leer.
- Was passiert, wenn sich die Skills in `app-template` ändern? → Das erkennt die Prüfung nicht. Die Schreibanleitung weist darauf hin, `ablauf.yml` dann nachzuziehen.

## Außerhalb des Umfangs
- Darstellung der Schritte, des Entwicklungsablaufs und des Hinweises „Entwurf“ → PROJ-3 und PROJ-4
- Prüfregeln für Terminalausgaben und die Vorgabe, dass jede Regel Tests hat → PROJ-6. Bis dahin können Schritte mit `pruefart: regel` nur Entwürfe sein.
- Die echten Inhalte der vier Etappen → PROJ-10 bis PROJ-13
- Inhalte für Windows → PROJ-15
- Bearbeitung im Browser (laut PRD nicht vorgesehen)

## Lösungsskizze
- **Seiten und Komponenten:** keine sichtbaren.
- **Inhalte:** `content/etappen.yml`, `content/bausteine.yml` und `content/ablauf.yml` mit echten Inhalten, `content/SCHREIBANLEITUNG.md`, Ordner `content/schritte/`. Der Beispielschritt steht in der Schreibanleitung und erscheint nicht in der App.
- **Daten:** keine Änderung an der Datenbank.
- **Server:** Ein Modul unter `src/lib/` enthält Schema, Prüfung und Laden. App und Prüfbefehl nutzen dasselbe Schema. Gelesen wird beim Build. Ob Entwürfe dabei sind, entscheidet `NEXT_PUBLIC_APP_ENV`.
- **Befehl:** neuer Prüfbefehl, Teil von `npm run verify` und eigener Schritt im CI-Job `checks`.
- **Neue Pakete:** `yaml` zum Lesen von Frontmatter und Rahmendateien.
- **Abweichung von docs/architecture.md:** neue Felder, „Warum?“ statt „Worum geht es?“, Dateiname ohne Nummer, eigene Dateien für Etappen, Bausteine und Ablauf. Siehe `docs/decisions.md`.

## Offene Fragen
- keine

## Entscheidungen
| Entscheidung | Begründung | Datum |
| --- | --- | --- |
| „Warum?“ ist Pflicht, `ort` zeigt, wo man gerade ist | Wichtigste Erkenntnis aus dem Lernprotokoll: Ohne Wo und Warum geht der Überblick verloren | 2026-12-19 |
| Bausteine und Verbindungen in einer eigenen Datei, optionales Bild zum Warum | Die Übersicht zeigt zuerst das Zusammenspiel als Bild, Details erst auf Klick | 2026-12-19 |
| Entwicklungsablauf mit Skills in eigener Datei, Schritte verweisen per `skill` darauf | Skills liegen im Repo, laufen in Claude Code und wirken auf alle Bausteine, gehören also zu keinem einzelnen. Ihre Logik soll als Bild sichtbar sein | 2026-12-19 |
| Entwürfe mit `entwurf: true`: in Produktion unsichtbar, Mängel nur als Warnung | Die Anleitung wächst Stück für Stück, live geht nur Vollständiges | 2026-12-19 |
| Doppelte IDs, unlesbare Dateien und Schlüssel sind auch bei Entwürfen Fehler | Sie beschädigen andere Schritte oder verletzen den Sicherheitsgrundsatz | 2026-12-19 |
| Reihenfolge steht nur im Feld, nicht im Dateinamen | Eine Quelle, kein Umbenennen beim Einfügen | 2026-12-19 |

## Umsetzung
- **Modul:** `src/lib/content.ts` mit `checkContent(root)` (prüfen) und `loadGuide(root, appEnv)` (sortiert laden, bricht bei Fehlern ab). Die Seiten aus PROJ-3 und PROJ-4 übergeben `NEXT_PUBLIC_APP_ENV`.
- **Befehl:** `npm run content:check` (`scripts/check-content.mjs`), Teil von `npm run verify` und eigener Schritt im CI-Job `checks`.
- **Inhalte:** `content/etappen.yml`, `content/bausteine.yml`, `content/ablauf.yml`, `content/SCHREIBANLEITUNG.md`. Schritte gibt es noch keine.
- **Neues Paket:** `yaml`. Node mindestens 22.18 (vorher 22), weil der Befehl die TypeScript-Datei direkt ausführt.
- **Migrationen, Umgebungsvariablen:** keine.

**Genauer als die Spec, damit nichts unbemerkt verloren geht:**
- Die `id` muss auch zum Dateipfad passen, Fehler auch bei Entwürfen.
- Unbekannte oder doppelte Abschnitte, Text außerhalb der Abschnitte und Fragen ohne Antwort sind Mängel wie in AC-3.
- Bilder sind nur als `![Beschreibung](/schritte/…)` erlaubt, weil andere Formen nicht geprüft werden.

**Nach der Prüfung ergänzt (c9441cb):**
- Alle vier Etappen müssen in `content/etappen.yml` stehen, im Ordner `content/schritte/` sind nur `.md`-Dateien erlaubt.
- Bilder, die sich nicht prüfen lassen, und nicht geschlossene Codeblöcke sind Mängel.
- Entwürfe erscheinen nur, wenn die Umgebung ausdrücklich `local` oder `preview` ist. Fehlt `NEXT_PUBLIC_APP_ENV`, gilt eine gebaute App als Produktion (`src/lib/env.ts`).
- Die Beispieldaten der Tests enthalten jetzt alle vier Etappen statt zwei, weil eine fehlende Etappe nun ein Fehler ist.

**Offen, außerhalb dieses Features:** Der Release-Workflow ignoriert Änderungen, die nur `.md`-Dateien betreffen (`paths-ignore` in `.github/workflows/release.yml`). Ein Pull Request, der nur Schritte ändert, geht deshalb nach dem Merge nicht live. Muss vor den ersten Inhalten (PROJ-10 bis PROJ-13) gelöst sein.

## Prüfbericht
Geprüft am 2026-12-19, Commit d6cf076, Preview https://startklar-git-feat-proj-1-schritt-format-rossi21.vercel.app (zweite Prüfung)

Kein Critical, kein High, kein Medium. Alle Akzeptanzkriterien sind erfüllt, AC-8 für die in der Spec genannte Form. Vom Prüfer mit eigenen Testordnern nachgestellt.

- [x] **Low** AC-8: Bei privaten Schlüsseln und Passwörtern mit `@` kann ein Teil in der Fehlermeldung stehen (src/lib/content.ts:160, :169, :493) → PROJ-20
- [x] **Low** AC-8: Fehlalarm bei Platzhaltern wie `PASSWORT` oder `$PASSWORT` in Datenbank-Adressen. Welche Form erlaubt ist, steht weder in der Meldung noch in der Schreibanleitung (src/lib/content.ts:162) → PROJ-20
- [x] **Low** „Hängengeblieben?“ geht ohne Meldung verloren, wenn die Überschrift eingerückt ist oder das Leerzeichen nach `##` fehlt (src/lib/content.ts:334) → PROJ-20
- [x] **Low** Eine leere Frage (`###` ohne Text) wird akzeptiert (src/lib/content.ts:461) → PROJ-20
- [x] **Low** AC-3: Nicht geschlossener Kommentar, bloße Trennlinie und leerer Codeblock gelten als Inhalt (src/lib/content.ts:344) → PROJ-20
- [x] **Low** Fehlt `NEXT_PUBLIC_APP_ENV`, meldet `/api/health` in jeder gebauten App `production`. Hinweis in `docs/setup.md` fehlt (src/lib/env.ts:14) → PROJ-20
- [x] **Low** Fehlalarm „Codeblock ist nicht geschlossen“ bei einem Block direkt an einem Aufgabenpunkt oder in einem Kommentar (src/lib/content.ts:319) → akzeptiert: in der Anleitung kaum zu erwarten, der Fehlalarm fällt beim Schreiben sofort auf
- [x] **Low** AC-4: Randfälle bei Bildern: maskierte Backticks, Code in der Beschreibung, Klammern im Dateinamen, auskommentierte Bilder (src/lib/content.ts:353, :357, :488) → akzeptiert: ungewöhnliche Schreibweisen, in der Anleitung kaum zu erwarten
- [x] **Low** AC-8: Seltene Schlüsselformen werden nicht erkannt, z. B. Adressen ohne Benutzernamen, PGP-Schlüssel, `ASIA…` (src/lib/content.ts:149) → akzeptiert: sehr selten, Vollständigkeit verlangt die Spec nicht

**Erste Prüfung (Commit 750ec17):** 1 Medium und 10 Low. Zehn davon sind in c9441cb behoben und nachgeprüft, die Randfälle stehen oben. Offen bleibt der Release-Workflow, der reine `.md`-Änderungen überspringt: eigener Pull Request, als Voraussetzung in PROJ-10 bis PROJ-13 vermerkt. Der erste Bericht steht als Kommentar in PR #4.

**Entscheidung des Betreibers (2026-12-19):** Sechs Befunde kommen als PROJ-20 in den Backlog, drei sind akzeptiert. PROJ-1 ist freigabebereit.

**Prüfung durch den Betreiber:** Preview unverändert, `/api/health` zeigt `"env":"preview"`.

**Nicht geprüft:** roter Pflicht-Check mit einem echten fehlerhaften Pull Request, Laden der Inhalte in einer gebauten Seite auf Vercel (folgt mit PROJ-3/PROJ-4), Beispielschritt praktisch durchgespielt.

## Go-live
- **Datum:** 2026-12-19
- **Merge-Commit:** c3c38f0 (PR #4)
- **Produktion:** https://startklar-app.vercel.app, `/api/health` meldet `"env":"production"` und Commit `c3c38f0`
- **Release-Lauf:** https://github.com/ChristianBerni/Claude-Starter-App/actions/runs/50516572189, Prüfung und Deployment erfolgreich
- **Smoke-Test:** im Lauf übersprungen, von Hand gegen Produktion nachgeholt, 4 von 4 grün
- **Release-Tag:** keiner, der Job wurde ebenfalls übersprungen. Ursache und Lösung stehen in `docs/lernprotokoll-fundament.md` unter „Fehler in der Vorlage“.
