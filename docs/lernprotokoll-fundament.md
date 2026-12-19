# Lernprotokoll: Fundament von Startklar

Mitschrift beim echten Einrichten von Startklar mit `/foundation` (Dezember 2026). Quelle für die Anleitung in Startklar, vor allem Etappe 3 „Projekt aufsetzen“ (PROJ-12). Festgehalten wird pro Schritt: was, wo, warum und woran man hängen bleibt. Vor allem die Fragen, die beim Durchgehen wirklich aufkamen.

## Wichtigste Erkenntnis
**Ohne Gesamtbild verliert man den Überblick.** Wer nur Einzelanweisungen folgt, weiß bald nicht mehr, was er wo warum tut. Startklar muss deshalb bei jedem Schritt zeigen:
- **Wo** bin ich gerade (welcher Dienst, welches Fenster)?
- **Warum** mache ich das (welches Problem löst es)?
- **Wo im Gesamtbild** steht der Schritt (Karte mit Rechner, GitHub, Vercel, Supabase und den Verbindungen dazwischen)?

Gesamtbild, wie es beim Einrichten erklärt wurde:

```
Dein Rechner ──────── GitHub ──────────────── Vercel ─────────── Supabase
(Code, VS Code,      (Repo: Code-Ablage,      (baut & zeigt     (Datenbank + Login)
 Claude, Terminal)    CI prüft jeden PR,       die App an)       ├─ staging: lokal + Previews
                      Release-Workflow)        ├─ Preview je PR  └─ prod: Produktion
                                               └─ Produktion
```

## Schritte

### Repo öffentlich machen
- **Wo:** GitHub, Settings → General → Danger Zone (oder `gh repo edit --visibility public`).
- **Warum:** Branch-Schutz und Freigaben für Umgebungen gibt es bei privaten Repos nur mit GitHub Pro. Ohne sie greifen die Sperren der Vorlage nicht.
- **Vorher:** Die Git-Historie auf Geheimnisse prüfen.

### Zwei Supabase-Projekte anlegen
- **Wo:** supabase.com/dashboard → New project.
- **Warum zwei:** `…-staging` für lokal und alle Previews, `…-prod` nur für die Produktion. Previews berühren so nie echte Nutzerdaten.
- **Datenbank-Passwort:** sofort im Passwort-Manager speichern, Supabase zeigt es nicht noch einmal.
- **Region:** beide Projekte in derselben Region (EU).
- ❓ **„Soll ich ein GitHub-Repo auswählen?“** → **Nein.** Die Supabase-GitHub-Verbindung spielt Migrationen selbst ein und umgeht damit den Release-Workflow und die Freigabe.
- ❓ **„Was soll ich bei Data access anhaken?“**
  - Enable Data API: **ja**, darüber spricht die App mit der Datenbank.
  - Grant API access to new tables automatically: **nein**, jede Migration vergibt die Rechte ausdrücklich.
  - Enable RLS on new tables automatically: **ja**, als Sicherheitsnetz.
- **Project Ref** ist kein Geheimnis: die Zeichenfolge in der URL (`https://<ref>.supabase.co` bzw. `dashboard/project/<ref>`).

### Supabase-Kommandozeile anmelden
- **Wo:** VS Code → Menü Terminal → New Terminal → `npx supabase login`.
- **Warum:** Damit Claude Datenbankänderungen (Migrationen) einspielen kann, ohne dass ein Token abgetippt oder in den Chat kopiert wird.
- ❓ **„Im Browser steht ein Code, was tun?“** → Den Code im **Terminal** eingeben, wo „Enter your verification code“ wartet, nicht im Chat.
- **Erfolg:** „You are now logged in. Happy coding!“

### Vercel-Projekt anlegen
- **Wo:** vercel.com → Add New… → Project → Repo importieren.
- **Projektname** bestimmt die Adresse `<name>.vercel.app`.
- **Keine** Environment Variables beim Import eintragen, die kommen gezielt pro Umgebung.
- ❓ **„Auch keine Supabase hinzufügen?“** → **Nein.** Die Vercel-Supabase-Integration legt Projekte an oder trägt dieselben Zugangsdaten für Preview und Produktion ein, oft auch Schlüssel, die nicht in die App gehören.
- Der erste Build darf scheitern.
- Nach dem Import zeigt Vercel „Deployed to Production“. Beim **ersten Import** wird `main` einmal veröffentlicht, danach nicht mehr von selbst (`vercel.json`), sondern nur über den Release-Workflow. „Add Domain“, „Speed Insights“ und „Onboard Your Agent“ überspringen.

### Vercel-Kommandozeile anmelden und verknüpfen
- **Wo:** Terminal → `npx vercel login` (Continue with GitHub, im Browser bestätigen).
- **Danach** verknüpft Claude das Projekt (`vercel link`). Dabei wird ein kurzlebiges Vercel-Token in `.env.local` geschrieben, das ist in Ordnung, die Datei kommt nie ins Repo.

### Produktionsadresse festlegen
- **Stolperfalle:** `<projektname>.vercel.app` kann schon vergeben sein. Hier lief unter `startklar.vercel.app` eine **fremde App** gleichen Namens, und Vercel hat still `startklar-ten.vercel.app` vergeben. Immer prüfen, welche Adresse man wirklich bekommen hat.
- **Warum früh festlegen:** Die Adresse steht später bei Supabase (Rücksprung nach dem Login), in der GitHub OAuth App und als `PRODUCTION_URL`. Eine spätere Änderung heißt, alles nachzuziehen.
- Gewählt: `startklar-app.vercel.app` (frei, per `vercel domains add` zugewiesen).
- **Name:** Es gibt bereits eine App „Startklar“. Vor einem öffentlichen Start den Namen prüfen.

### Variablen bei Vercel eintragen
- **Warum:** Die App muss wissen, in welcher Umgebung sie läuft und welche Datenbank sie nutzt. Preview → staging, Production → prod, Development (lokal) → staging.
- Supabase-URL und **publishable key** sind keine Geheimnisse, sie stehen ohnehin im Browser. Der `secret`/`service_role`-Schlüssel gehört **nie** in die App.
- Lokale Werte holt man mit `npx vercel env pull` in die Datei `.env.local`. Sie verlässt den Rechner nie.

### Login mit GitHub: OAuth App anlegen
- ❓ **„Warum ist dieser Schritt wichtig, wozu dient er?“** Diese Frage kam, bevor es losging. Ohne die Erklärung wirkt der Schritt wie Formularausfüllen ohne Sinn.
- **Bild:** Startklar ist ein Hotel, GitHub das Einwohnermeldeamt. Damit das Hotel Gäste per Ausweis einchecken darf, meldet es sich einmal an und bekommt eine Kennung (**Client ID**) und ein Kennwort (**Client Secret**).
- **Ablauf beim Login:** Klick auf „Mit GitHub anmelden“ → GitHub fragt „Darf *Startklar* deinen Namen sehen?“ → Authorize → GitHub schickt zur **Callback URL** (Supabase) → Supabase prüft mit ID und Secret, legt die Sitzung an → zurück zu Startklar.
- **Felder:** Application name = was der Nutzer bei der Zustimmung sieht. Callback URL = `https://<supabase-ref>.supabase.co/auth/v1/callback`, nur dorthin schickt GitHub zurück. Client Secret = nur bei Supabase eintragen, nirgends sonst.
- ❓ **„Das Feld Authorization callback URL gibt es nicht.“** GitHub hat das Formular umgebaut (Stand Dezember 2026): Es heißt jetzt **Redirect URIs**, mit einem Feld **Redirect URI** und dem Knopf „Add redirect URI“. Dort die Supabase-Callback-Adresse eintragen. **Allow wildcard matching**: aus. **Enable Device Flow**: aus. **Expire user access tokens**: an lassen. Das ist ein Beispiel dafür, wie schnell Anleitungen und Screenshots veralten: Die Anleitung sollte Feldnamen mit ihrer Bedeutung erklären („die Rücksprungadresse, je nach Version *Authorization callback URL* oder *Redirect URI*“).
- **Warum zwei OAuth Apps:** Eine OAuth App kennt nur eine Callback URL, und Staging und Produktion sind getrennte Supabase-Projekte.
- **Ohne diesen Schritt:** Der Knopf ist da, aber der Login scheitert.
- **Test:** Die App lokal starten (`npm run dev`) und unter `http://localhost:3000/login` „Mit GitHub anmelden“ klicken.
- ❓ **„Statt der Zustimmung kommt ein GitHub-Anmeldefenster.“** Das ist normal, wenn der Browser gerade nicht bei GitHub angemeldet ist. Woran man sieht, dass alles stimmt: In der Adresszeile steht `https://github.com/…` (das Passwort geht also an GitHub, nicht an die App), und darunter „to continue to Startklar (Staging)“ (die OAuth App wurde erkannt). Danach folgt die Zustimmung (Authorize).

### Testkonto für E2E-Tests (nur Staging)
- **Warum:** Ein Testprogramm kann sich nicht bei GitHub anmelden (Passwort, Zwei-Faktor, Zustimmung). Deshalb gibt es in Staging ein Konto mit E-Mail und Passwort. In Produktion ist der E-Mail-Login aus.
- Supabase staging → Authentication → Users → Add user → Create new user. Eine erfundene Adresse wie `e2e@startklar.test` reicht, **Auto Confirm User** anhaken, sonst wartet das Konto auf eine Bestätigungs-E-Mail, die nie ankommt.

### Geheimnisse für GitHub Actions
- **Grundidee:** GitHub Actions arbeiten ohne dich (bei jedem PR und Release). Sie brauchen eigene Zugänge, die GitHub verschlüsselt als **Secrets** verwahrt.
- **Eintragen:** im Terminal `gh secret set NAME`. Die Eingabe bleibt unsichtbar und geht direkt an GitHub, nicht in Dateien und nicht in den Chat.
- ❓ **„Warum tue ich das mit den drei Passwörtern?“**
  - `STAGING_DB_PASSWORD`: Die CI spielt Migrationen aus einem PR in die Staging-Datenbank ein, damit die Preview passt.
  - `PROD_DB_PASSWORD`: Nur der Release-Workflow nach deiner Freigabe spielt Migrationen in die echte Datenbank ein, **vor** dem Deployment. Deshalb liegt es nur in der Umgebung `production` (`--env production`).
  - `E2E_USER_PASSWORD`: Die Tests melden sich als Testkonto an.
- **`SUPABASE_ACCESS_TOKEN`:** supabase.com/dashboard/account/tokens → Generate new token. Das Formular ist neu und fein gegliedert (Stand Dezember 2026), das hat **zwei Rückfragen** ausgelöst:
  - Name z. B. `GitHub Actions <Projekt>`. Ablauf ein Jahr, **Erinnerung im Kalender** für ein neues Token setzen, sonst scheitern danach die Migrationen in CI.
  - Resource access: **Project** (nicht „legacy token“ mit vollem Zugriff), Organisation wählen, **beide** Projekte (staging und prod) anhaken.
  - ❓ **Rechte in der Gruppe Project:** nur **Project settings: Read**, alles andere „No access“.
  - ❓ **Rechte in der Gruppe Database:** nur **Migrations: Read & write**. Nicht **Database** (das wäre voller Datenzugriff) und nicht Backups.
  - Alle anderen Gruppen: No access.
  - Grundsatz: mit dem Minimum starten. Fehlt etwas, nennt die Fehlermeldung im CI-Lauf das Recht.
  - **Zu prüfen beim ersten CI-Lauf:** ob diese Rechte reichen.
- **`VERCEL_TOKEN`:** vercel.com/account/settings/tokens, Scope nur das Team, ein Jahr Laufzeit. Warum: Der Release-Workflow schaltet nach der Migration die Produktion live, weil Vercel `main` nicht selbst veröffentlicht.
- **`VERCEL_AUTOMATION_BYPASS_SECRET`:** Projekt → Settings → Deployment Protection → Protection Bypass for Automation. Warum: Previews sind für Fremde geschützt (Vercel Authentication), die Tests brauchen einen „Hausausweis“.
- **Kontrolle:** `gh secret list`, `gh variable list` und `gh secret list --env production` zeigen alle Namen aus `docs/setup.md` (die Werte sieht niemand).
- **Offen:** Mit Supabase CLI v3 und `SUPABASE_ACCESS_TOKEN` gehen Migrationen womöglich ohne Datenbank-Passwort. Nach dem ersten Lauf prüfen und in `app-template` ggf. streichen.

### Erstes Deployment
- **Erster PR:** Die Checks `checks`, `migrate-staging`, `e2e-preview` und Vercel müssen grün sein. Erfolg der Preview: `<preview-url>/api/health` zeigt `"env":"preview"`.
- ❓ **„Squash and merge ausgelöst, aber sonst ist nichts passiert.“** Das ist richtig so: Der Merge bringt den Code nur auf `main`. Der Live-Gang läuft im Hintergrund unter **Actions → Release**, nicht auf der PR-Seite. Gibt es eine Migration, **wartet** der Lauf auf die Freigabe: gelber Hinweis „Waiting for review“ → **Review deployments** → `production` anhaken → **Approve and deploy**. Danach laufen Migration, Deployment, Smoke-Test und Tag nacheinander durch.
- **Erfolg:** `<produktions-url>/api/health` zeigt `"env":"production"` und den Commit des Merges.
- Die Anleitung muss diese Lücke zwischen Merge und Live-Gang ausdrücklich zeigen. Für Einsteiger wirkt der Merge wie das Ende.

### Nach dem ersten Deployment: Wer kann sich anmelden?
- ❓ **„Kann sich jetzt jeder anmelden, der zufällig auf die Seite stößt?“** Ja. Jeder mit GitHub-Konto bekommt ein Profil in der Produktionsdatenbank. Sehen kann er dank RLS nur sein eigenes, aber es sind personenbezogene Daten, und ohne Datenschutzerklärung sollte man sie nicht sammeln.
- **Lösung bis zum Start:** selbst einmal in Produktion anmelden, dann in Supabase prod → Authentication → Sign In / Providers → **Allow new users to sign up** ausschalten. Wer schon ein Konto hat, kann sich weiter anmelden.
- Gehört in die Anleitung: Nach dem ersten Live-Gang daran denken, wer Zugang hat.

### Befehle mit `npm run …`
- ❓ **„Was bedeutet denn `npm run content:check`?“** → „Führe das Skript mit dem Namen `content:check` aus.“ `npm` kam mit Node.js auf den Rechner. Die Namen stehen in `package.json` unter `scripts`, deshalb geht der Befehl nur im Projektordner.
- Gehört in die Anleitung: vor dem **ersten** `npm run …` erklären, was npm ist, woher der Name kommt und ob der Befehl etwas verändert.

## Fehler in der Vorlage, die dabei auffielen
- **Smoke-Test und Tag laufen ohne Migration nicht:** Beim ersten Release ohne Datenbankänderung (PROJ-1) wurde `migrate` wie gewollt übersprungen, danach aber auch `smoke` und `tag`, obwohl `deploy` erfolgreich war. GitHub überspringt Jobs, wenn ein früherer Job der Kette übersprungen wurde, solange ihre Bedingung das nicht ausdrücklich aufhebt. `deploy` hat dafür `always()`, `smoke` und `tag` hatten nichts davon. Der Lauf ist trotzdem grün, man merkt es nur an den grauen Jobs. Lösung: `smoke` mit `if: ${{ !cancelled() && needs.deploy.result == 'success' && needs.deploy.outputs.url != '' }}` und `tag` mit `if: ${{ !cancelled() && needs.smoke.result == 'success' }}`. **In Startklar korrigiert (PR #6) und im echten Release bestätigt, in `app-template` als PR #8.**
- **Reine Textänderungen gehen nicht live:** `paths-ignore` im Release-Workflow enthielt `**/*.md`. Für Startklar sind Markdown-Dateien in `content/` aber Inhalte der App. Lösung: `paths` mit Ausnahmen statt `paths-ignore`, denn nur dort lässt sich `content/**` wieder einschließen. **In Startklar korrigiert**, betrifft nur Projekte mit Inhalten als Markdown.
- **Vercel meldet keine Deployments an GitHub:** Neue Vercel-Projekte haben „Create Deployments“ für GitHub ausgeschaltet (`gitProviderOptions.createDeployments: disabled`). Dann startet `e2e-preview` (Auslöser `deployment_status`) nie, und wegen des Branch-Schutzes ließe sich **kein PR mergen**. Lösung: in Vercel unter Settings → Git einschalten. Woran man es merkt: Bei einem PR fehlt der Check `e2e-preview` dauerhaft, und `gh api repos/<owner>/<repo>/deployments` ist leer. **In `app-template` korrigiert (PR #7).**
- **IPv6:** Der erste CI-Lauf scheiterte bei `migrate-staging` mit „IPv6 is not supported on your current network“. Die direkte Datenbankadresse `db.<ref>.supabase.co` ist nur über IPv6 erreichbar, GitHub-Runner können nur IPv4. Lokal fiel das nicht auf, weil das Heimnetz IPv6 kann. Lösung: Migrationen über den **Shared Pooler** (IPv4, Session-Modus Port 5432). Neue Variablen `STAGING_POOLER_HOST` und `PROD_POOLER_HOST`, das Passwort wird für die URL kodiert und im Log maskiert. ❓ **„Soll ich aus dem Connection String den Teil rauskopieren?“** → Ja, aber einfacher: bei **Connect** steht er unter *Connection parameters* bei **host:**. **Nicht** „Enable IPv4 add-on“ klicken, das kostet Geld und ist unnötig. **In `app-template` korrigiert (PR #7).**
- **Supabase CLI v3:** `supabase db push` zielt ohne `--remote` auf die lokale Datenbank, und `supabase link` kennt kein `--password` mehr. CI- und Release-Workflow scheiterten deshalb. Korrigiert auf `supabase db push --remote="$PROJECT_REF" --password … --yes`. **In `app-template` korrigiert (PR #7).**
