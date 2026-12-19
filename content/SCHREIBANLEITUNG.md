# Schreibanleitung für Schritte

Für alle, die Inhalte für Startklar schreiben, vor allem für Claude. Vor jedem neuen oder geänderten Schritt lesen.

## Für wen du schreibst

Für Menschen, die noch nie ein Terminal geöffnet haben. Sie sind nicht dumm, ihnen fehlt nur der Überblick. Jeder Schritt beantwortet deshalb drei Fragen: **Wo** bin ich gerade? **Warum** mache ich das? **Woran** merke ich, dass es geklappt hat?

## So legst du einen Schritt an

1. Datei `content/schritte/<etappe>/<kurzname>.md` anlegen. Kurzname: Kleinbuchstaben, Ziffern, Bindestriche.
2. Solange der Schritt unfertig ist, `entwurf: true` setzen. Er erscheint dann nur lokal und in der Preview.
3. `npm run content:check` ausführen und alle Meldungen beheben.
4. Ist alles vollständig und einmal wirklich durchgespielt, `entwurf` entfernen.

## Felder

| Feld | Pflicht | Bedeutung |
| --- | --- | --- |
| `id` | ja | `<etappe>.<kurzname>`, muss zum Dateipfad passen. **Nach der Veröffentlichung nie ändern**, auch nicht durch Umbenennen der Datei: Daran hängt der Fortschritt der Nutzer. Die Prüfung erkennt das nicht |
| `titel` | ja | Was der Nutzer tut, kurz und aktiv: „Git installieren“ |
| `etappe` | ja | eine `id` aus `content/etappen.yml` |
| `reihenfolge` | ja | ganze Zahl, eindeutig in der Etappe. In Zehnerschritten vergeben, damit später etwas dazwischen passt |
| `betriebssystem` | ja | `alle` oder `macos` |
| `geltung` | ja | `person` (einmal pro Person und Rechner) oder `projekt` (bei jedem neuen Projekt) |
| `ort` | ja | wo der Nutzer arbeitet: `rechner`, `terminal`, `vscode`, `github`, `vercel`, `supabase` |
| `dauer` | ja | Minuten für jemanden, der es zum ersten Mal macht, mit Wartezeit |
| `pruefart` | ja | `selbst` (Nutzer bestätigt) oder `regel` (automatische Prüfung der Terminalausgabe) |
| `erfolgsmerkmal` | bei `selbst` | ergänzt den Satz „Geklappt, wenn …“ |
| `regel` | bei `regel` | Name einer vorhandenen Prüfregel. Bis es Regeln gibt (PROJ-6), bleiben solche Schritte Entwürfe |
| `skill` | nein | Skill aus `content/ablauf.yml`, wenn der Schritt zu einem gehört, z. B. `spec` |
| `warum_bild` | nein | Bild zum Warum, Pfad ab `/schritte/` |
| `warum_bild_text` | mit `warum_bild` | Beschreibung dieses Bildes |
| `entwurf` | nein | `true`, solange der Schritt unfertig ist |

Andere Felder sind nicht erlaubt, damit Tippfehler auffallen. Enthält ein Text einen Doppelpunkt, setze ihn in Anführungszeichen.

## Abschnitte

Genau diese Überschriften, sonst meldet die Prüfung einen Fehler:

- `## Warum?` (Pflicht): zwei bis vier Sätze. Welches Problem löst der Schritt, und wo steht er im Gesamtbild aus Rechner, GitHub, Vercel und Supabase?
- `## So geht's` (Pflicht): nummerierte Liste, eine Aktion pro Punkt.
- `## Hängengeblieben?` (optional): echte Fragen und Fehler als `###`-Überschrift, darunter die Antwort. Gute Quelle: `docs/lernprotokoll-fundament.md`.

## Ton

- Du-Form, kurze Sätze, ruhig und ermutigend. Nie „einfach“, „nur kurz“ oder „wie gewohnt“.
- Jeden Fachbegriff beim ersten Auftreten in einem Halbsatz erklären.
- Jede Aktion exakt beschreiben: „Klicke oben im Menü auf *Terminal* → *New Terminal*“, nicht „Öffne ein Terminal“.
- Beschriftungen so schreiben, wie sie auf dem Bildschirm stehen, auch auf Englisch, und kursiv setzen.
- Befehle in einen eigenen Codeblock, einer pro Block.
- Sagen, was normal ist, auch wenn es wie ein Fehler aussieht.

## Bilder

- Ablage: `public/schritte/<etappe>/`, Einbindung: `![Beschreibung](/schritte/<etappe>/<datei>.png)`.
- Die Beschreibung ist Pflicht und sagt, was zu sehen ist.
- Lieber ein Bild als ein langer Absatz. Nur den wichtigen Ausschnitt zeigen.
- Vor dem Speichern prüfen: keine Namen, E-Mail-Adressen, Schlüssel oder Passwörter im Bild. Die Prüfung erkennt das **nicht**.

## Geheimnisse

Nie echte Passwörter, Tokens oder Schlüssel in Text oder Bildern, auch keine abgelaufenen. Startklar fragt auch nie danach. Brauchst du ein Beispiel, kürze es ab: `ghp_…`. Erkläre, **wo** der Nutzer den Wert einträgt, z. B. bei Vercel oder in seiner lokalen Datei.

## Rahmendateien

- `content/etappen.yml`: die Etappen
- `content/bausteine.yml`: Rechner, GitHub, Vercel, Supabase und ihre Verbindungen
- `content/ablauf.yml`: der Entwicklungsablauf mit den Skills der Vorlage. Ändern sich die Skills in `app-template`, muss die Datei von Hand nachgezogen werden, die Prüfung merkt das nicht.

## Beispielschritt

````md
---
id: werkzeuge.node
titel: Node.js installieren
etappe: werkzeuge
reihenfolge: 20
betriebssystem: macos
geltung: person
ort: terminal
dauer: 10
pruefart: selbst
erfolgsmerkmal: im Terminal eine Zeile wie „v22.18.0“ oder mit einer höheren Zahl erscheint
---

## Warum?

Deine App ist in JavaScript geschrieben, der Sprache, die jeder Browser versteht. Node.js führt JavaScript auch außerhalb des Browsers aus. So kann deine App auf deinem Rechner laufen, bevor Vercel sie für alle veröffentlicht.

## So geht's

1. Öffne im Browser die Seite `nodejs.org` und lade die Version mit dem Zusatz *LTS* für macOS herunter. LTS heißt, dass diese Version besonders lange gepflegt wird.
2. Öffne die heruntergeladene Datei mit einem Doppelklick und klicke dich durch die Installation. Dein Mac fragt dabei nach deinem Passwort. Das ist normal.
3. Öffne VS Code und klicke oben im Menü auf *Terminal* → *New Terminal*. Unten erscheint ein Bereich, in den du Befehle tippst.
4. Füge diesen Befehl ein und drücke Enter:

   ```bash
   node -v
   ```

## Hängengeblieben?

### Es erscheint „command not found: node“

Das Terminal war schon vor der Installation offen und kennt Node.js noch nicht. Klicke im Terminal-Bereich auf den Papierkorb, öffne ein neues Terminal und gib den Befehl noch einmal ein.

### Die Zahl ist kleiner als 22

Auf deinem Rechner ist noch eine ältere Version. Wiederhole die Schritte 1 und 2. Die neue Version ersetzt die alte.
````
