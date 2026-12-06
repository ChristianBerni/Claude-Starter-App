# Arbeitsablauf: was du wann wo tust

Diese Anleitung ist für jemanden geschrieben, der das nicht jeden Tag macht. Jeder Schritt sagt dir:

- **Wo** du ihn ausführst,
- **was** du genau eintippst oder anklickst,
- **woran** du erkennst, dass es geklappt hat.

Geschrieben für den **Mac**. Die Details stehen in den Skills (`.claude/skills/`) und in `docs/setup.md`, hier steht nur die Reihenfolge.

> ⚠️ **Stand:** Das Template ist gebaut, aber noch in keinem echten Projekt komplett durchlaufen. Schritte mit ⚠️ sind bisher ungetestet. Hakt es dort, liegt der Fehler im Template und nicht bei dir: notieren und im Template-Repo beheben.

**Kurz gemerkt:** Du tippst Befehle in Claude Code. Claude sagt dir am Ende jedes Schritts, welcher Befehl als Nächstes dran ist. Weißt du nicht weiter, tippst du `/status`.

---

## Grundlagen: die drei Orte, an denen du arbeitest

Jeder Schritt in dieser Anleitung ist mit einem dieser drei Zeichen markiert. Das Zeichen sagt dir, wo du ihn ausführst.

### 🖥 Terminal: Befehle für den Rechner

Ein Fenster für Textbefehle wie `node -v` oder `npm ci`. Am einfachsten ist das Terminal **in VS Code**:

- **Öffnen:** in VS Code im Menü **Terminal → New Terminal**. Unten erscheint ein Bereich mit einer Zeile wie
  `christianross@MBPvonChristian mein-projekt %`.
  Das Wort vor dem `%` ist der Ordner, in dem du gerade bist. Für Projektbefehle muss dort der Projektname stehen.
- **Befehl ausführen:** eintippen (oder mit `Cmd` + `V` einfügen) und **Enter** drücken.
- **Laufenden Befehl abbrechen:** `Ctrl` + `C` (die Taste heißt auf dem Mac „control“, nicht `Cmd`).
- **Fertig ist ein Befehl**, wenn wieder eine leere Zeile mit `%` am Ende erscheint.

Ohne VS Code geht es auch über die App **Terminal** (`Cmd` + Leertaste, „Terminal“ tippen, Enter).

### 💬 Claude Code: mit Claude arbeiten

Das Chatfenster von Claude in VS Code. Hier tippst du die Befehle mit Schrägstrich (`/kickoff`, `/spec PROJ-1` …) und beantwortest Claudes Fragen.

- **Öffnen:** in VS Code auf das Claude-Symbol klicken (oben rechts in der Editorleiste oder links in der Seitenleiste). Findest du es nicht: `Cmd` + `Shift` + `P`, „Claude“ tippen und den Eintrag zum Öffnen wählen.
- **Befehl eingeben:** unten ins Eingabefeld tippen, z. B. `/status`, Enter.
- **Erlaubnis-Fragen:** Vor manchen Aktionen fragt Claude, ob er einen Befehl ausführen oder eine Datei ändern darf. Kurz lesen und erlauben. Kommt dir etwas komisch vor, lehnst du ab und fragst nach.

**Nicht verwechseln:** Befehle mit `/` gehören in Claude Code. Befehle ohne `/` wie `npm ci` oder `git pull` gehören ins Terminal.

### 🌐 Browser: GitHub, Vercel, Supabase

Für alles, was du auf den Webseiten anklickst: Repo anlegen, Pull Request mergen, Konten einrichten, die fertige App ansehen.

---

## Die Tools und wofür du sie brauchst

| Tool | Wofür | Wie oft |
| --- | --- | --- |
| **GitHub** (github.com) | Repo anlegen, Pull Requests ansehen und mergen, Produktions-Migration freigeben | bei jedem Merge |
| **VS Code mit Claude Code** | Hier passiert die Arbeit: Claude schreibt Code, Tests und Doku und öffnet Pull Requests | ständig |
| **Vercel** (vercel.com) | Hostet die App. Baut für jeden Pull Request eine Vorschau (Preview), Produktion deployt der Release-Workflow | einmal einrichten, danach nur bei Problemen |
| **Supabase** (supabase.com) | Datenbank und Login. Zwei Projekte: `staging` zum Testen, `prod` für echte Nutzer | einmal einrichten, danach nur zum Nachsehen |

**Begriffe:**
- **Repo** (Repository): der Projektordner mit allen Dateien und ihrer Geschichte, auf GitHub gespeichert.
- **Branch:** eine Arbeitskopie, auf der eine Änderung entsteht, ohne die Hauptversion `main` zu berühren.
- **Pull Request (PR):** der Antrag, einen Branch in `main` zu übernehmen. Auf GitHub siehst du dort die Änderungen und ob die Prüfungen grün sind.
- **Mergen:** den PR übernehmen. Erst dann ist die Änderung in `main`.
- **Checks / CI:** automatische Prüfungen, die GitHub bei jedem PR laufen lässt. Grüner Haken heißt bestanden.

Faustregel: **Du arbeitest in VS Code und klickst in GitHub.** Vercel und Supabase siehst du nach `/foundation` kaum noch.

---

## 0. Einmalig pro Rechner

Nur beim allerersten Mal, nicht pro Projekt. Ist ein Punkt schon erledigt, einfach abhaken.

### Node.js

- [ ] 🖥 `node -v`
  - **Geklappt, wenn:** `v22.…` oder eine höhere Zahl erscheint.
  - **Sonst:** Auf nodejs.org die **LTS**-Version für macOS herunterladen, die `.pkg`-Datei doppelklicken, durchklicken. Terminal schließen, neu öffnen, `node -v` wiederholen.

### Git

- [ ] 🖥 `git --version`
  - **Geklappt, wenn:** `git version 2.…` erscheint.
  - **Sonst:** Der Mac bietet die Installation selbst an („Entwicklerwerkzeuge installieren“). Bestätigen, warten, danach den Befehl wiederholen.

### GitHub CLI (`gh`)

Damit kann Claude Pull Requests öffnen und Checks abfragen.

- [ ] 🖥 `gh --version`
  - **Geklappt, wenn:** `gh version 2.…` erscheint. Dann weiter mit der Anmeldung.
  - **Sonst** (`command not found: gh`):
    1. 🌐 https://github.com/cli/cli/releases/latest öffnen.
    2. Unten bei **Assets** die Datei `gh_…_macOS_universal.pkg` herunterladen.
    3. Doppelklick, durch den Installer klicken (er fragt nach deinem Mac-Passwort).
       - **Warnung „Apple konnte nicht überprüfen, ob … frei von Schadsoftware ist“?** Das ist hier harmlos: Die Datei kommt aus dem offiziellen GitHub-Repo, GitHub lässt dieses Paket nur nicht von Apple prüfen. Auf **Fertig** klicken, dann **Systemeinstellungen → Datenschutz & Sicherheit**, ganz nach unten scrollen, bei der Datei **Dennoch öffnen** klicken und mit Passwort oder Touch ID bestätigen. (Der Knopf erscheint nur etwa eine Stunde nach dem Öffnungsversuch. Fehlt er, noch einmal doppelklicken.)
    4. 🖥 Terminal schließen und neu öffnen, dann `gh --version`.
- [ ] 🖥 `gh auth login` und die Fragen mit Pfeiltasten und Enter beantworten:
  - *Where do you use GitHub?* → **GitHub.com**
  - *Preferred protocol?* → **HTTPS**
  - *Authenticate Git with your GitHub credentials?* → **Yes**
  - *How would you like to authenticate?* → **Login with a web browser**
  - Es erscheint ein Code aus 8 Zeichen. Enter drücken, im Browser den Code eintragen und bestätigen.
- [ ] 🖥 `gh auth status`
  - **Geklappt, wenn:** `Logged in to github.com account ChristianBerni` erscheint.

### VS Code und Claude Code

- [ ] 🌐 VS Code von code.visualstudio.com herunterladen, die App in den Ordner **Programme** ziehen, starten.
- [ ] In VS Code links auf das Symbol **Extensions** (vier Quadrate) klicken, „Claude Code“ suchen, die Erweiterung von **Anthropic** installieren.
- [ ] 💬 Claude Code öffnen (siehe Grundlagen) und anmelden.
  - **Geklappt, wenn:** du ins Eingabefeld „Hallo“ tippen kannst und eine Antwort kommt.

### Konten

- [ ] 🌐 **GitHub:** Konto vorhanden. Für private Repos mit Branch-Schutz brauchst du **GitHub Pro**.
- [ ] 🌐 **Vercel:** auf vercel.com mit **Continue with GitHub** anmelden.
- [ ] 🌐 **Supabase:** auf supabase.com mit **Continue with GitHub** anmelden (nur nötig, wenn ein Projekt eine Datenbank braucht).

---

## 1. Neues Projekt starten

Dauer: ein Nachmittag beim ersten Mal. Ergebnis: eine leere App, die als Vorschau und in Produktion läuft.

### 1a. Repo anlegen

- [ ] 🌐 https://github.com/ChristianBerni/app-template öffnen.
- [ ] Grüner Knopf **Use this template → Create a new repository**.
- [ ] Bei **Repository name** den Projektnamen eintragen (klein, mit Bindestrichen, z. B. `workflow-checkliste`).
- [ ] **Private** wählen, dann **Create repository**.
  - **Geklappt, wenn:** du auf der Seite des neuen Repos landest und dort die Dateien des Templates siehst.
- [ ] Optional, nur wenn Claude auch in der Cloud (claude.ai/code) am Repo arbeiten soll: die Claude GitHub App für das neue Repo freigeben (https://github.com/apps/claude/installations/select_target).

### 1b. Projekt auf den Mac holen

- [ ] In VS Code `Cmd` + `Shift` + `P` drücken, „Git: Clone“ tippen, Enter.
- [ ] **Clone from GitHub** wählen und das neue Repo aus der Liste anklicken. (Beim ersten Mal fragt VS Code, ob es sich bei GitHub anmelden darf: erlauben.)
- [ ] Einen Ordner wählen, z. B. einen Ordner `Projekte` in deinem Benutzerordner. VS Code legt darin einen Unterordner mit dem Projektnamen an.
- [ ] Auf die Frage „Would you like to open the cloned repository?“ **Open** klicken.
  - **Geklappt, wenn:** links im Explorer die Projektdateien stehen (`README.md`, `docs`, `src` …).
- [ ] 🖥 Terminal in VS Code öffnen. Vor dem `%` steht jetzt der Projektname.
- [ ] 🖥 `npm ci`. Lädt alle Bausteine der App, dauert ein bis zwei Minuten.
  - **Geklappt, wenn:** am Ende `added … packages` steht und keine rote Zeile mit `ERR!`.
- [ ] 🖥 `cp .env.example .env.local`. Legt die Datei für deine lokalen Zugangsdaten an. Die Werte trägst du erst bei `/foundation` ein.

### 1c. Idee klären: `/kickoff`

- [ ] 💬 `/kickoff Ich möchte … bauen` (mit einem Satz zu deiner Idee).
- [ ] 💬 Fragen beantworten. Claude stellt eine Frage pro Nachricht und schlägt jeweils eine Antwort vor. Du kannst mit „passt“ bestätigen oder korrigieren.
- [ ] 💬 PRD und Feature-Liste lesen und so lange korrigieren lassen, bis es passt.
  - **Geklappt, wenn:** Claude meldet, dass er einen Pull Request geöffnet hat, und dir den Link nennt.

### 1d. Kickoff übernehmen (mergen)

- [ ] 🌐 Den Link zum Pull Request öffnen (oder im Repo auf den Reiter **Pull requests** klicken und den PR wählen).
- [ ] Nach unten scrollen und warten, bis bei den Checks ein **grüner Haken** steht (ein bis drei Minuten, Seite ggf. neu laden).
- [ ] **Squash and merge** klicken, dann **Confirm squash and merge**.
  - **Geklappt, wenn:** oben ein lila Symbol **Merged** erscheint.
- [ ] 🖥 `git switch main && git pull`. Holt den neuen Stand auf deinen Mac.

### 1e. Fundament: `/foundation`

Der längste Schritt. Claude führt dich durch `docs/setup.md` und wartet nach jedem Browser-Schritt, bis du „erledigt“ schreibst. Halte einen Zettel oder eine Notiz-App für Zugangsdaten bereit, die du kurz zwischenspeichern musst, und lösche sie danach.

- [ ] 💬 `/foundation`
- [ ] 💬 **Architektur:** Claude schreibt `docs/architecture.md` und `docs/decisions.md`. Lesen, zustimmen oder korrigieren.
- [ ] 💬 **Grundgerüst:** Claude richtet Gestaltung, Layout und ggf. Login ein. Du musst nur Erlaubnis-Fragen bestätigen.
- [ ] 🌐 **Supabase** (nur wenn das PRD eine Datenbank vorsieht):
  - [ ] Projekt `<name>-staging` anlegen, Werte notieren (Ref, Passwort, URL, Key)
  - [ ] Projekt `<name>-prod` anlegen, gleiche Region, Werte notieren
  - [ ] In beiden Projekten oben auf **Connect** klicken und den Wert bei **host:** notieren (z. B. `aws-1-eu-west-1.pooler.supabase.com`). Über diesen Pooler erreicht GitHub die Datenbank, denn GitHub kann kein IPv6. **Nicht** „Enable IPv4 add-on“ klicken, das kostet Geld.
  - [ ] Access Token anlegen (Account → Access Tokens)
  - [ ] Bei Login: Site URL und Redirect URLs eintragen (genau wie in `docs/setup.md`, Abschnitt 2)
  - [ ] Die Staging-Werte in `.env.local` eintragen. Das machst **du** in VS Code (Datei links im Explorer anklicken, Werte hinter das `=` schreiben, `Cmd` + `S`). Claude darf `.env`-Dateien absichtlich nicht lesen.
- [ ] 🌐 **Vercel:**
  - [ ] **Add New → Project**, das Repo importieren, nichts ändern, **Deploy**
  - [ ] 🖥 `npx vercel login`, dann `npx vercel link` und die Fragen bestätigen
  - [ ] Umgebungsvariablen für Preview und Production setzen (Tabelle in `docs/setup.md`, Abschnitt 3)
  - [ ] Settings → Git → **`deployment_status Events`** einschalten. Ohne diesen Schalter starten die Tests gegen die Preview nie.
  - [ ] Protection Bypass for Automation: Secret erzeugen
  - [ ] Token für den Release-Workflow anlegen
- [ ] 💬 **GitHub-Secrets:** Claude setzt sie mit `gh secret set`. Wenn er nach einem Wert fragt, fügst du ihn ein. Er prüft am Ende mit `gh secret list`.
- [ ] 💬 **Sperren:** Claude aktiviert den Branch-Schutz für `main` und die Umgebung `production` mit dir als Freigeber. Du stimmst zu.
- [ ] 🌐 ⚠️ **Erstes Deployment:** Claude öffnet den PR `chore/foundation`. Auf GitHub prüfen, dass `checks` und `e2e-preview` grün sind und Vercel einen Kommentar mit Preview-Link geschrieben hat.
- [ ] 🌐 PR mergen wie in 1d (oder in Claude Code schreiben: „merge“).
- [ ] 🌐 ⚠️ Im Repo auf **Actions** klicken. Der Lauf **Release** muss grün werden. Danach `<produktions-url>/api/health` im Browser öffnen.
  - **Geklappt, wenn:** dort `"env":"production"` steht.

**Fertig, wenn:** Preview und Produktion laufen und `main` geschützt ist. Ab hier gibt es keine Einrichtungsarbeit mehr.

---

## 2. Ein Feature umsetzen

Gilt für jedes Feature aus dem Backlog und für neue Anforderungen. Ein Feature = ein Branch = ein Pull Request. Du bleibst die ganze Zeit in 💬 Claude Code, außer beim Ansehen der Vorschau und beim Mergen.

| # | 💬 Du tippst | Du tust | Claude tut | Status danach |
| --- | --- | --- | --- | --- |
| 1 | `/status` | lesen, welches Feature dran ist | zeigt den Stand und empfiehlt den nächsten Befehl | |
| 2 | `/spec PROJ-X` (oder `/spec neu <Name>`) | Fragen beantworten, Entwurf freigeben | legt den Branch an, schreibt die Spec mit Akzeptanzkriterien | `specified` |
| 3 | `/tests PROJ-X` | kurz ansehen, dass die Tests „aus dem richtigen Grund“ rot sind | schreibt einen Test pro Kriterium, öffnet einen Draft-PR | `in-build` |
| 4 | `/build PROJ-X` | warten, bei Rückfragen antworten | schreibt Code (ggf. Migration), bis alle Checks grün sind | `in-review` |
| 5 | `/review PROJ-X` | ⚠️ 🌐 die Vorschau nach Claudes Klickliste durchgehen, auch am Handy, Auffälligkeiten melden | Prüfung durch den Reviewer-Agent, Prüfbericht in Spec und PR | `in-review` oder zurück auf `in-build` |
| 6 | `/release PROJ-X` | ⚠️ 🌐 bei Migrationen: auf GitHub freigeben (Abschnitt 3) | Merge, Deployment, Smoke-Test, Status-PR | `live` |

Checkliste pro Feature:

- [ ] 🖥 `git switch main && git pull` (aktuellen Stand holen)
- [ ] 💬 `/status`
- [ ] 💬 `/spec PROJ-X`, Spec freigegeben
- [ ] 💬 `/tests PROJ-X`, Draft-PR existiert
- [ ] 💬 `/build PROJ-X`, alle Checks grün, Preview-Link bekommen
- [ ] 💬 `/review PROJ-X`, 🌐 Vorschau selbst durchgeklickt
- [ ] Befunde? Dann 💬 `/build PROJ-X` (behebt nur die Befunde) und danach wieder `/review PROJ-X`
- [ ] Kleinere Befunde (Medium/Low) entschieden: jetzt beheben, in den Backlog oder bewusst akzeptieren
- [ ] 💬 `/release PROJ-X`

Wichtig:

- **Den nächsten Schritt startest du.** Claude schlägt ihn vor, führt ihn aber nicht selbst aus.
- **Ändert sich während des Baus eine Anforderung:** `/spec PROJ-X` erneut aufrufen, statt Claude „einfach mal“ etwas ändern zu lassen. Sonst passen Spec, Tests und Code nicht mehr zusammen.
- **`/kickoff`, `/foundation` und `/release` musst du selbst eintippen.** Claude ruft diese drei nie von sich aus auf.

---

## 3. Release und Deployment

`/release PROJ-X` ist deine Freigabe. Ab da läuft alles über GitHub.

- [ ] 💬 `/release PROJ-X`
- [ ] 💬 Claude prüft: Prüfbericht ohne offene schwere Befunde, Checks grün, Branch aktuell.
- [ ] 💬 Enthält der PR Datenbank-Änderungen, die etwas löschen, umbenennen oder umwandeln (`drop`, `rename`, Typwechsel), zeigt Claude sie dir. **Genau lesen.** Das ist der einzige Schritt, den man nicht per Klick zurücknehmen kann.
- [ ] Claude merged den PR, auf GitHub startet der Lauf **Release**.
- [ ] 🌐 ⚠️ **Nur mit Migrationen:** Der Lauf wartet auf dich. Im Repo **Actions → Release** öffnen, gelber Knopf **Review deployments**, `production` anhaken, **Approve and deploy**.
- [ ] 🌐 ⚠️ Warten, bis alle Schritte des Laufs grün sind (Deployment, Smoke-Test, Tag).
- [ ] 💬 Claude öffnet einen kleinen PR `docs/PROJ-X-live` und merged ihn nach grünen Checks.
  - **Geklappt, wenn:** die neue Funktion auf der Produktions-URL im Browser zu sehen ist.

Was wo passiert:

| Was | Wo | Wer |
| --- | --- | --- |
| Merge | GitHub | Claude, nach deinem `/release` |
| Migration Produktion | GitHub Actions → Supabase prod | du gibst frei |
| Deployment | GitHub Actions → Vercel | automatisch, erst nach der Migration |
| Smoke-Test | GitHub Actions gegen die Produktions-URL | automatisch |

Vercel veröffentlicht `main` bewusst **nicht** von selbst (`vercel.json`). Neuer Code geht nur über den Release-Lauf live, damit er nie vor der passenden Datenbank-Änderung online ist. Reine Doku-Änderungen lösen kein Deployment aus.

---

## 4. Fehler beheben

Erst klären, **wo** der Fehler auftaucht. Davon hängt der Weg ab.

### Checks im PR sind rot (während `/build`)

- [ ] Nichts tun. `/build` behebt rote Checks selbst und hält nach drei erfolglosen Versuchen am selben Check an.
- [ ] 💬 Hält Claude an: seinen Bericht lesen. Meist ist entweder die Spec unklar (`/spec PROJ-X`) oder es fehlt ein Zugang (`docs/setup.md`).
- [ ] 🌐 Selbst nachsehen: im PR beim roten Check auf **Details** klicken.

### Beim Review gefunden

- [ ] Der Befund steht im Prüfbericht der Spec.
- [ ] 💬 `/build PROJ-X` (arbeitet nur die offenen Befunde ab)
- [ ] 💬 `/review PROJ-X`

### ⚠️ Release ist schiefgegangen

- **Datenbank-Migration fehlgeschlagen:** Es wurde nichts veröffentlicht, die alte Version läuft weiter.
  - [ ] 🌐 Im Repo **Actions → Release →** den roten Schritt `migrate` öffnen und die Fehlermeldung kopieren.
  - [ ] 💬 Claude die Meldung geben. Die Behebung kommt über einen neuen Branch `fix/PROJ-X-…` mit einer **neuen** Migration. Bestehende Migrationen auf `main` werden nie geändert, der Hook blockiert das.
- **Deployment oder Smoke-Test fehlgeschlagen:** Die neue Version kann schon online sein.
  - [ ] 🌐 **Sofort zurück:** Vercel → dein Projekt → **Deployments** → das vorherige Deployment → **⋯ → Instant Rollback**.
  - [ ] 💬 Danach den Fehler mit Claude auf einem Branch `fix/PROJ-X-…` beheben.

### Fehler in einem Feature, das schon live ist

Dafür gibt es keinen eigenen Befehl. Der Weg geht über die Spec, damit der Fehler danach durch einen Test abgedeckt ist:

- [ ] 💬 `/spec PROJ-X` und dazu schreiben: „Fehler: …, erwartet wäre …“. Claude legt einen neuen Branch an und ergänzt ein Akzeptanzkriterium, das den Fehler beschreibt.
- [ ] 💬 `/tests PROJ-X`: Der neue Test ist rot, der Fehler ist damit nachgewiesen.
- [ ] 💬 `/build PROJ-X` → `/review PROJ-X` → `/release PROJ-X`
- [ ] Ist es dringend und die App kaputt: zuerst 🌐 in Vercel per **Instant Rollback** zurück, dann in Ruhe den Weg oben gehen.

---

## 5. Wieder einsteigen nach einer Pause

- [ ] VS Code öffnen. Ist nicht das richtige Projekt offen: **File → Open Recent** und den Projektordner wählen.
- [ ] 🖥 Terminal öffnen, prüfen, dass vor dem `%` der Projektname steht.
- [ ] 🖥 `git switch main && git pull`
  - Meldet Git, dass du ungesicherte Änderungen hast: nichts erzwingen, sondern in Claude Code fragen „Was sind das für Änderungen?“.
- [ ] 💬 `/status`
- [ ] 💬 den empfohlenen Befehl eintippen.

`/status` liest PRD, Specs, offene PRs und deinen Branch und nennt dir genau einen nächsten Befehl. Du musst dir den Stand also nicht merken.

---

## Wenn etwas hakt

### Typische Terminal-Meldungen

| Meldung | Bedeutung | Was tun |
| --- | --- | --- |
| `command not found: …` | Das Programm ist nicht installiert, oder das Terminal wurde seit der Installation nicht neu geöffnet | Terminal schließen und neu öffnen. Hilft das nicht: Abschnitt 0 |
| `npm ERR! … ENOENT … package.json` | Du bist im falschen Ordner | Im Terminal steht vor dem `%` nicht der Projektname: Projekt in VS Code öffnen (**File → Open Recent**) und neues Terminal starten |
| `not a git repository` | Du bist im falschen Ordner | wie oben |
| Befehl läuft und läuft | Ein Server oder Test läuft absichtlich weiter | `Ctrl` + `C` beendet ihn |

### Meldungen des Schutz-Hooks

Der Hook `.claude/hooks/guard.mjs` hält Claude an, wenn ein Schritt den Ablauf umgehen würde. Das ist Absicht:

| Meldung | Bedeutung | Was tun |
| --- | --- | --- |
| „Commits auf main sind nicht erlaubt“ | du bist auf `main` | Branch über den passenden Befehl anlegen lassen (`/spec`, `/kickoff`) |
| „Force-Push ist nicht erlaubt“ | die Historie würde überschrieben | normal pushen, ggf. vorher `git pull` |
| „Zugriff auf .env-Dateien …“ | Claude soll keine Zugangsdaten sehen | Werte selbst in `.env.local` eintragen |
| „… ist schon auf main und damit ausgeliefert“ | eine ausgelieferte Migration würde geändert | `npm run db:new <name>` für eine neue Migration |

### Wenn du gar nicht weiterweißt

💬 In Claude Code beschreiben, was du tun wolltest und was passiert ist, am besten mit der kopierten Fehlermeldung. Claude kann im Projekt nachsehen und den nächsten Schritt nennen.
