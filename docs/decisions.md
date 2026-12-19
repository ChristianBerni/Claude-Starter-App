# Entscheidungen

Technische Entscheidungen mit Begründung. Neueste oben. Produktentscheidungen zu einzelnen Features stehen in der jeweiligen Spec.

| Datum | Entscheidung | Begründung | Alternativen |
| --- | --- | --- | --- |
| 2026-12-19 | Etappen, Bausteine und Entwicklungsablauf (Skills) in eigenen YAML-Dateien, Reihenfolge nur im Frontmatter, Pflichtabschnitt „Warum?“ statt „Worum geht es?“ (PROJ-1) | Die Übersicht zeigt das Zusammenspiel der Bausteine und den Ablauf der Skills als Bild und braucht dafür eigene Daten | Etappen aus Ordnernamen ableiten, Bausteine fest in der Komponente |
| 2026-12-06 | Neuanmeldungen in Produktion gesperrt bis zum öffentlichen Start (nur der Betreiber hat ein Konto) | Ohne Datenschutzerklärung keine personenbezogenen Daten Fremder speichern | Login offen lassen, Login-Knopf ausblenden, Produktion per Vercel-Schutz sperren |
| 2026-12-05 | Supabase: Data API an, keine automatische Freigabe neuer Tabellen, RLS automatisch an. Rechte vergibt jede Migration ausdrücklich | Eine vergessene Tabelle ist nie aus Versehen erreichbar, RLS als Netz darunter | Automatische Freigabe für alle neuen Tabellen (Supabase-Standard) |
| 2026-12-05 | Fortschritt ohne Login nur im Browser (`localStorage`) | Kein Konto nötig, um anzufangen, keine Daten auf dem Server ohne Einwilligung | Anonyme Supabase-Sessions, Login von Anfang an Pflicht |
| 2026-12-05 | E2E-Tests melden sich mit einem E-Mail-Testkonto an, das nur im Staging-Projekt aktiv ist | GitHub-OAuth lässt sich in Tests nicht durchspielen, und Produktion bleibt bei nur GitHub | OAuth in Tests nachbilden, eigene Test-Login-Route in der App |
| 2026-12-05 | Login nur über GitHub mit minimalen Rechten, das GitHub-Token wird nicht gespeichert | Zielgruppe braucht ohnehin ein GitHub-Konto, Sicherheitsgrundsatz aus dem PRD | E-Mail mit Magic Link, GitHub App mit Zugriff auf Repositories |
| 2026-12-05 | Ergebnisse gelten pro Person (Etappen 1–2) oder pro Projekt (Etappen 3–4), `project_id` ist dafür leer oder gesetzt | „Weiteres Projekt starten“ (P1) ohne Umbau, Werkzeuge bleiben grün | Alles pro Projekt speichern und kopieren, eigene Tabellen je Geltung |
| 2026-12-05 | Prüfregeln laufen im Browser, an den Server geht nur das Ergebnis | Terminalausgaben können persönliche Daten enthalten und verlassen den Rechner so nie | Auswertung auf dem Server, KI-Auswertung |
| 2026-12-05 | Inhalte als Markdown-Dateien in `content/`, beim Build mit Zod geprüft | Pflege mit Claude über Pull Requests, versioniert und testbar, keine Admin-Oberfläche | Inhalte in Supabase mit Admin-Oberfläche, externes CMS |
| (Template) | Vercel deployt `main` nicht selbst, das macht der Release-Workflow | Neuer Code darf erst nach der Datenbank-Migration live gehen | Vercel-Auto-Deploy mit manueller Migration |
| (Template) | Eine Test-Datenbank für lokal und alle Previews | Passt in den kostenlosen Supabase-Plan, keine Docker-Pflicht | Lokale Supabase mit Docker, Supabase Branching (kostenpflichtig) |
| (Template) | Status nur im Frontmatter der Spec, `features/INDEX.md` wird erzeugt | Eine Quelle, kein Auseinanderlaufen | Status in INDEX und Spec von Hand gepflegt |
