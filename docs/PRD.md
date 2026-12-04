# Produktanforderungen (PRD)

**Arbeitstitel:** Startklar

## Vision
Startklar ist eine Web-App, die völlige Einsteiger Schritt für Schritt dahin führt, ein eigenes Web-App-Projekt mit Claude Code aufzusetzen. Am Ende haben sie eine Preview- und eine Produktionsumgebung, eine CI mit Tests und eine erste Änderung, die über Pull Request und Release-Workflow live gegangen ist. Startklar ist mehr als eine Checkliste: Eine Übersichtskarte zeigt den Weg, jeder Schritt wird bebildert erklärt, und eine Ampel zeigt den Stand. Im MVP prüft sie die lokalen Tools echt und lässt alles andere mit klarem Erfolgsmerkmal selbst bestätigen. Wer es mit Startklar einmal bis live schafft, schafft auch das nächste „ernste“ Projekt.

Startklar ist zugleich das erste echte Projekt auf Basis von `app-template` und testet die Vorlage im Ernstfall: Login, Migration, E2E-Tests und Release.

## Zielgruppe
- **Einsteiger ohne Vorkenntnisse** (Hauptzielgruppe): Sie wollen mit Claude eine Web-App bauen, wissen aber nicht, was ein Terminal ist, wozu Git dient oder wie GitHub, Vercel und Supabase zusammenhängen. Heute scheitern sie an verstreuten Anleitungen, die Wissen voraussetzen, an Fachbegriffen und daran, dass sie nicht erkennen, ob ein Schritt wirklich geklappt hat.
- **Betreiber** (du): pflegt die Inhalte mit Claude Code im Repo und will sehen, wo Nutzer hängen bleiben (ab P1).

Rollen in der App:
- **Besucher** (ohne Login): kann die Anleitung lesen und die lokalen Tools prüfen.
- **Angemeldeter Nutzer** (Login mit GitHub): Der Fortschritt wird gespeichert, auch über Geräte hinweg. Ab P1 kommen die automatischen Prüfungen für GitHub, Vercel und Supabase hinzu.
- **Betreiber** (ab P1): sieht anonyme Auswertungen über alle Nutzer.

## Ziel der Anleitung
Am Ende hat der Nutzer:
- ein eigenes, **öffentliches** GitHub-Repository, erzeugt aus der öffentlichen Vorlage [`ChristianBerni/app-template`](https://github.com/ChristianBerni/app-template) (mit `/kickoff`, `/spec`, `/build`, `/release` usw.),
- das Projekt lokal in VS Code geöffnet und Claude Code darin gestartet,
- die App auf Vercel mit **Preview-Umgebung** (pro Pull Request) und **Produktion**. Die Produktion wird **nicht** automatisch aus `main` gebaut, sondern über den Release-Workflow auf GitHub Actions: erst die Migration (bei Datenbankänderungen nach Freigabe in der Umgebung `production`), dann das Deployment und ein Smoke-Test. So ist neuer Code nie vor der passenden Datenbank-Änderung online.
- Supabase verbunden,
- eine CI mit Tests, die grün läuft,
- eine kleine Änderung über Pull Request, Preview und `/release` bis live gebracht und dabei verstanden, warum Merge und Live-Gang zwei Schritte sind.

## Erfolg
1. **Hauptziel, der Praxistest:** Eine Person ohne Vorkenntnisse kommt auf einem frischen Mac **ohne fremde Hilfe** bis „Erste Änderung live“, in höchstens **3 Stunden** reiner Arbeitszeit. Erster Testfall ist der Betreiber selbst auf einem frischen macOS-Benutzerkonto, danach ein bis zwei Bekannte.
2. **Durchlaufquote:** Mindestens **50 %** der angemeldeten Nutzer, die die erste Station beginnen, erreichen die letzte. Gemessen wird aus dem gespeicherten Fortschritt, ohne Tracking-Tools.
3. **Hängenbleiben sichtbar:** Der Betreiber sieht, an welchem Schritt Nutzer am häufigsten aufgeben oder rot bleiben (Auswertungsseite, P1).
4. **Vorlage bewährt:** Das erste Feature von Startklar mit Login und Migration geht über den vollständigen Ablauf der Vorlage live (Spec, Tests, Build, Review, Release). Was dabei an `app-template` hakt, wird dort korrigiert.

## Umfang
Die Feature-Liste steht in `features/INDEX.md`. Hier nur der Rahmen:
- **MVP (P0):** Übersichtskarte und Schrittansicht, Inhalte als geprüfte Dateien im Repo, Login mit GitHub und gespeicherter Fortschritt, echte Prüfung der lokalen Tools über eingefügte Terminalausgabe, **Selbstbestätigung** für GitHub, Vercel und Supabase, vollständige Anleitung für **macOS** in vier Etappen.
- **Danach (P1):** automatische Prüfungen für GitHub, Vercel und Supabase, Anleitung für Windows, Auswertung für den Betreiber, Hilfsprogramm (`npx …`) für die automatische Prüfung der lokalen Tools, „Weiteres Projekt starten“.
- **Später (P2):** KI-Fehlerhilfe für unbekannte Ausgaben (nur mit ausdrücklicher Zustimmung), Ansicht für Kursleitende.

### Etappen der Anleitung (MVP)
`Werkzeuge einrichten → Konten anlegen → Projekt aufsetzen → Erste Änderung live`

### Einmal pro Person, einmal pro Projekt
| Teil | Etappen | Wie oft |
| --- | --- | --- |
| Pro Person und Rechner | 1 Werkzeuge, 2 Konten | einmal, bleibt danach grün |
| Pro Projekt | 3 Projekt aufsetzen, 4 Erste Änderung live | bei jedem neuen Projekt |

Im MVP hat jeder Nutzer **ein** Projekt. Das Datenmodell erlaubt aber von Anfang an mehrere Projekte pro Nutzer. Mit „Weiteres Projekt starten“ (P1) legt der Nutzer ein neues Projekt an: Die Etappen 1 und 2 werden übernommen, die Etappen 3 und 4 laufen für das neue Projekt mit eigenem Fortschritt. Auch dann erzeugt Startklar das Repo nicht selbst, der Nutzer klickt bei GitHub auf „Use this template“.

### Wie die Ampel prüft
| Bereich | MVP (P0) | Später (P1) |
| --- | --- | --- |
| Lokale Tools (VS Code, Git, Node, Claude Code, Git-Einstellungen) | Der Nutzer führt einen angezeigten Befehl aus (auch einen kombinierten für alle Tools) und fügt die Ausgabe ein. **Feste Regeln** (Textmuster, Mindestversion, bekannte Fehlermeldungen) bewerten sie. Keine KI. | Hilfsprogramm `npx …` |
| GitHub | Selbstbestätigung mit klarem Erfolgsmerkmal (z. B. „Geklappt, wenn: der Lauf *CI* unter *Actions* grün ist“) | öffentliche Daten des Übungs-Repos automatisch lesen: Repo existiert, stammt aus der Vorlage, CI-Status, gemergter Pull Request, keine `.env.local` im Repo |
| Vercel und Release | Selbstbestätigung (z. B. „Geklappt, wenn: `<produktions-url>/api/health` `"env":"production"` zeigt“) | Preview-Deployments, Lauf *Release* und Antwort der Produktions-URL automatisch prüfen |
| Supabase | Selbstbestätigung | Statusseite der Übungs-App (`/api/health`) meldet, dass die Datenbank erreichbar ist |

Ampelzustände, immer mit Symbol und Text: 🟢 Erledigt, 🟡 Prüfen (z. B. Version zu alt), 🔴 Fehlt, ⚪ Offen.

### Inhalte und Pflege
- Jeder Schritt ist eine Datei im Repo (Text, Screenshots, Befehle, Prüfregel, Hilfe bei Problemen) in einem festen Format.
- Die CI prüft das Format: Pflichtfelder vorhanden, Screenshots existieren, jede Prüfregel hat Tests.
- Eine Schreibanleitung im Repo legt Aufbau und Ton fest, damit Claude neue Schritte im gleichen Stil schreibt: für Einsteiger, jeder Fachbegriff erklärt, jede Aktion exakt beschrieben (z. B. „Klicke oben im Menü auf *Terminal* → *New Terminal*“).
- Änderungen laufen über Claude Code in VS Code, als Pull Request, mit Preview und Merge. Die Inhalte wachsen ständig.

## Sicherheitsgrundsatz
**Startklar sieht, speichert und verlangt nie Geheimnisse.**
1. Die App fragt nie nach Passwörtern, Tokens oder Schlüsseln. Wo der Nutzer welche braucht, erklärt sie, **wo** er sie einträgt (bei Vercel oder in `.env.local`), nie in Startklar.
2. Eingefügte Terminalausgaben werden nicht gespeichert, nur das Ergebnis (z. B. „Git 2.47 🟢“). Text, der wie ein Schlüssel aussieht (`ghp_…`, `sk-…`, `eyJ…` usw.), wird abgelehnt, und der Nutzer wird gewarnt.
3. Der GitHub-Login dient nur zur Identifikation (Name, Profilbild). Startklar bekommt keinen Zugriff auf die Repositories des Nutzers und speichert kein GitHub-Token des Nutzers. Deshalb ist das Übungs-Repo öffentlich.
4. Der richtige Umgang mit Geheimnissen ist selbst Lerninhalt und hat einen eigenen Schritt (im MVP selbst bestätigt, ab P1 automatisch geprüft).

## Nicht im Umfang
- **Keine Aktionen im Namen des Nutzers:** Startklar legt bei GitHub, Vercel oder Supabase nichts an, ändert nichts und löscht nichts. Der Nutzer macht jeden Schritt selbst.
- Keine kostenpflichtigen Dienste in der Anleitung, nur Gratis-Tarife. Ausnahme: Claude Code braucht ein Claude-Abo, darauf weist die App zu Beginn hin.
- Kein Forum, kein Chat, keine Community-Funktionen.
- Keine Programmierschule: Es wird nicht erklärt, wie man React oder SQL schreibt.
- Keine Videos (veralten schnell), sondern beschriftete Screenshots.
- Keine KI im MVP.
- Keine Admin-Oberfläche zum Bearbeiten von Inhalten.
- Kein Windows und kein Linux im MVP. Die App fragt aber nach dem Betriebssystem, und Windows-Nutzer sehen einen ehrlichen Hinweis „kommt bald“.
- Keine automatischen Prüfungen für GitHub, Vercel und Supabase im MVP (P1), kein automatisches Hilfsprogramm für lokale Tools im MVP.

## Rahmen
- **Kommerziell:** nein, nicht-kommerziell und öffentlich nutzbar (Vercel Hobby ist damit zulässig).
- **Team:** eine Person mit Claude Code.
- **Budget:** 0 € laufende Kosten (GitHub Free, Vercel Hobby, Supabase Free).
- **Zeit:** keine feste Deadline. Wichtiger als das ganze MVP ist ein **früher erster Release** eines Features mit Login und Migration, damit die Vorlage im Ernstfall getestet wird.
- **Sprache:** nur Deutsch.

### Risiken und Abhängigkeiten
- **Supabase Free pausiert** Projekte nach rund einer Woche ohne Aktivität. Das gilt für Startklar selbst und für die Übungsprojekte der Nutzer. Die Anleitung muss das erklären.
- **Vorlage braucht einen Datenbank-Check (erst P1):** `/api/health` in `app-template` meldet bisher nur Umgebung und Commit, nicht, ob Supabase erreichbar ist. Für die automatische Supabase-Prüfung (PROJ-9) muss `app-template` das ergänzen.
- **Produktion läuft über den Release-Workflow:** Die automatische Vercel-Prüfung (PROJ-8) muss das berücksichtigen, also den Lauf *Release* und die Produktions-URL prüfen und nicht ein automatisches Deployment von `main` erwarten.
- **Anleitung und Vorlage müssen zusammenpassen:** Ändert sich der Ablauf in `app-template` (z. B. `docs/WORKFLOW.md`), müssen die Schritte in Startklar nachziehen. `docs/WORKFLOW.md` der Vorlage ist die Quelle für die Inhalte der Etappen 3 und 4.
- **Screenshots veralten** mit Updates von VS Code, GitHub, Vercel und Supabase. Gegenmittel sind ein einheitlicher Stil und gezielter Austausch über Pull Requests.
- **GitHub-API-Limits (erst P1):** Die Abfragen öffentlicher Daten laufen serverseitig mit einem eigenen Token von Startklar und brauchen Zwischenspeicherung.

## Technische Eckpunkte
- **Datenbank und Login:** Supabase ja, für den Fortschritt der Nutzer (Ergebnisse der Prüfungen und Selbstbestätigungen, Projekte). Login über GitHub (OAuth über Supabase Auth), nur Identifikation, ohne Zugriff auf Repositories. Die Anleitung ist ohne Login lesbar. Rollen: Nutzer, ab P1 Betreiber.
- **Gestaltung:** shadcn/ui-Standard mit Festlegungen in `docs/design.md` (Ampel mit Symbol und Text, große ruhige Schrift, einheitlicher Screenshot-Stil).
- **Domain:** vorerst `*.vercel.app` (z. B. `startklar.vercel.app`), eigene Domain später möglich.
