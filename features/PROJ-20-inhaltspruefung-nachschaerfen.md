---
id: PROJ-20
title: Inhaltsprüfung nachschärfen
status: backlog
priority: P0
depends_on: [PROJ-1]
---

Sechs kleine Lücken aus der zweiten Prüfung von PROJ-1 schließen, bevor die ersten Anleitungsschritte entstehen (PROJ-10 bis PROJ-13):

- Fehlermeldungen geben auch bei privaten Schlüsseln und Passwörtern mit `@` keinen Teil des Schlüssels aus.
- Übliche Platzhalter in Datenbank-Adressen wie `PASSWORT` oder `$PASSWORT` sind erlaubt, oder Meldung und Schreibanleitung nennen die erlaubte Form.
- Eingerückte Überschriften und `##` ohne Leerzeichen werden gemeldet, damit „Hängengeblieben?“ nicht unbemerkt verschwindet.
- Eine Frage ohne Text (`###`) ist ein Mangel.
- Nicht geschlossene Kommentare, bloße Trennlinien und leere Codeblöcke gelten nicht als Inhalt.
- `docs/setup.md` erklärt, dass eine gebaute App ohne `NEXT_PUBLIC_APP_ENV` als Produktion gilt und `/api/health` dann `production` meldet.
