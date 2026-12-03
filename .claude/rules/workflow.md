# Workflow-Regeln (gelten immer)

## Projektstand zuerst prüfen
- Enthält `docs/PRD.md` noch `<!-- TEMPLATE -->`, ist das Projekt nicht gestartet. Schlage `/kickoff` vor und schreibe keinen Code.
- Wünscht sich der Nutzer ein Feature, das keine Spec mit Status `specified` oder höher hat: zuerst `/spec`, kein Code.
- Bei Unsicherheit über den Stand: `features/INDEX.md` lesen oder `/status`.

## Status
- Es gibt genau fünf Status: `backlog` → `specified` → `in-build` → `in-review` → `live`.
- Der Status steht nur im Frontmatter der Spec. Nur die Skills ändern ihn, jeder nur in seinen Zielstatus.
- Einziger Rückweg im Ablauf: `in-review` → `in-build` bei Befunden. Eine Änderung an einem `live`-Feature setzt es über `/spec` auf `specified`.
- Nach jeder Änderung an einer Spec: `npm run specs` ausführen und `features/INDEX.md` mit committen.

## Git
- Nie auf `main` committen oder pushen. Ein Hook blockiert das, GitHub ebenfalls.
- Ein Feature = ein Branch `feat/PROJ-X-kurzname` = ein Pull Request. Sonstiges: `chore/…`, `docs/…`, `fix/PROJ-X-…`.
- Commit-Format: `typ(PROJ-X): Beschreibung` mit typ aus feat, fix, test, refactor, docs, chore.
- Kein Force-Push, keine umgeschriebene Historie auf geteilten Branches.

## Arbeiten mit Dateien
- Erst lesen, dann ändern. Pfade, Komponenten und Routen nie raten, sondern nachsehen.
- Nach dem Schreiben einer Spec oder eines Berichts die Datei erneut lesen und prüfen, ob die Änderung da ist.
- Fortschritt nie nur im Chat beschreiben, sondern in die Datei schreiben.

## Interviews (Kickoff, Spec)
- Eine Frage pro Nachricht, immer mit einer empfohlenen Antwort, die der Nutzer bestätigt oder korrigiert.
- Was sich aus Dateien beantworten lässt, nicht fragen, sondern nachlesen.
- Aufhören, wenn das Verständnis vollständig ist, nicht nach einer festen Zahl von Fragen.

## Übergaben
- Am Ende jedes Skills: `Nächster Schritt: /befehl PROJ-X, um …`
- Den nächsten Skill nie selbst starten. Der Nutzer entscheidet.

## Sprache
- Specs, Doku und Kommunikation auf Deutsch. Code, Bezeichner und Commit-Typen auf Englisch.
