# Einrichtung eines neuen Projekts

Diese Anleitung arbeitet `/foundation` mit dir Schritt für Schritt ab. Du brauchst etwa 1 bis 2 Stunden beim ersten Projekt. Was im Browser passieren muss, machst du. Was per Kommandozeile geht, macht Claude und prüft es.

Voraussetzungen auf deinem Rechner: Node.js 22 oder neuer, Git, die GitHub CLI (`gh auth login`), Claude Code.

## 1. GitHub

1. Auf github.com im Template-Repo auf **Use this template → Create a new repository**.
2. **Öffentlich oder privat:** Branch-Schutz und Freigaben für Umgebungen gibt es bei privaten Repos nur mit GitHub Pro. Ohne Pro greifen nur Hook und CI, und die lassen sich umgehen.
3. Die Claude GitHub App für das neue Repo installieren: https://github.com/apps/claude/installations/select_target
4. Klonen, `npm ci`, `cp .env.example .env.local`.

## 2. Supabase (nur wenn das PRD eine Datenbank vorsieht)

Zwei Projekte auf supabase.com, beide in derselben Region:

| Projekt | Zweck | Notieren |
| --- | --- | --- |
| `<name>-staging` | lokal und alle Previews | Project Ref, Datenbank-Passwort, URL, anon/publishable key |
| `<name>-prod` | Produktion | Project Ref, Datenbank-Passwort, URL, anon/publishable key |

- Project Ref steht in der URL des Dashboards und unter Project Settings → General.
- URL und Key stehen unter Project Settings → API.
- Persönliches Access Token: Account → Access Tokens → neues Token.
- Mit Login: unter Authentication → URL Configuration die Produktions-Domain als Site URL eintragen. Beim Staging-Projekt zusätzlich `http://localhost:3000/**` und `https://*-<vercel-team>.vercel.app/**` als Redirect URLs.
- **Pooler-Host:** oben im Projekt auf **Connect** → Wert bei **host:** (Shared pooler). GitHub-Runner können kein IPv6, die direkte Datenbankadresse ist nur IPv6, deshalb laufen Migrationen in CI über den Pooler. Das kostenpflichtige „IPv4 add-on“ ist nicht nötig.
- Kostenlose Projekte pausieren nach 7 Tagen ohne Zugriff. Für eine echte Produktion später auf den bezahlten Plan wechseln.

Lokal in `.env.local` die Staging-Werte eintragen.

## 3. Vercel

1. Auf vercel.com anmelden (am besten mit GitHub), **Add New → Project**, das Repo importieren. Framework: Next.js, sonst nichts ändern.
2. Lokal verknüpfen: `npx vercel link`. Das legt `.vercel/project.json` mit `orgId` und `projectId` an (nicht im Repo).
3. **Umgebungsvariablen** unter Settings → Environment Variables:

   | Variable | Preview | Production |
   | --- | --- | --- |
   | `NEXT_PUBLIC_APP_ENV` | `preview` | `production` |
   | `NEXT_PUBLIC_SUPABASE_URL` | Staging-URL | Prod-URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Staging-Key | Prod-Key |

4. **Deployments an GitHub melden:** Settings → Git → **`deployment_status Events`** einschalten. Neue Projekte haben das aus. Ohne diese Meldung startet `e2e-preview` nie, und wegen des Branch-Schutzes lässt sich kein Pull Request mergen.
5. **Bypass für Tests:** Settings → Deployment Protection → Protection Bypass for Automation → Secret erzeugen und kopieren. Die Previews bleiben für Fremde geschützt, die Tests in CI kommen durch.
6. **Token für den Release-Workflow:** Account Settings → Tokens → neues Token mit Zugriff auf dieses Team.
7. Optional eigene Domain: Settings → Domains.

Hinweis: Vercel Hobby ist kostenlos, aber nur für nicht-kommerzielle Projekte erlaubt.

## 4. GitHub-Secrets und -Variablen

Unter Settings → Secrets and variables → Actions, oder per CLI (`gh secret set NAME`, `gh variable set NAME`):

| Name | Art | Wert | Wofür |
| --- | --- | --- | --- |
| `VERCEL_TOKEN` | Secret | Token aus 3.6 | Release-Deployment |
| `VERCEL_ORG_ID` | Variable | `orgId` aus `.vercel/project.json` | Release-Deployment |
| `VERCEL_PROJECT_ID` | Variable | `projectId` aus `.vercel/project.json` | Release-Deployment |
| `VERCEL_AUTOMATION_BYPASS_SECRET` | Secret | Secret aus 3.5 | E2E gegen Previews |
| `PRODUCTION_URL` | Variable | z. B. `https://mein-projekt.vercel.app` | Smoke-Test nach dem Release |
| `SUPABASE_ACCESS_TOKEN` | Secret | Access Token aus 2 | Migrationen |
| `STAGING_PROJECT_REF` | Variable | Ref von staging | Migrationen in CI |
| `STAGING_POOLER_HOST` | Variable | Host des Shared Pooler von staging (Connect → host, z. B. `aws-1-eu-west-1.pooler.supabase.com`) | Migrationen in CI über IPv4 |
| `STAGING_DB_PASSWORD` | Secret | Passwort von staging | Migrationen in CI |
| `PROD_PROJECT_REF` | Variable | Ref von prod | Release-Migration |
| `PROD_POOLER_HOST` | Variable | Host des Shared Pooler von prod | Release-Migration über IPv4 |
| `PROD_DB_PASSWORD` | Secret | Passwort von prod (als Secret der Umgebung `production`) | Release-Migration |
| `E2E_USER_EMAIL`, `E2E_USER_PASSWORD` | Secret | Testkonto im Staging-Projekt | E2E-Tests mit Login |

## 5. Sperren aktivieren

Claude führt diese Befehle mit deiner Zustimmung aus. `OWNER/REPO` und deine GitHub-ID werden eingesetzt (`gh api user --jq .id`).

Branch-Schutz für `main`: Pull Request Pflicht, Checks müssen grün sein, kein Force-Push.

```bash
gh api -X PUT repos/OWNER/REPO/branches/main/protection --input - <<'JSON'
{
  "required_status_checks": { "strict": true, "contexts": ["checks", "e2e-preview"] },
  "enforce_admins": true,
  "required_pull_request_reviews": { "required_approving_review_count": 0 },
  "restrictions": null,
  "allow_force_pushes": false,
  "allow_deletions": false
}
JSON
```

Umgebung `production` mit dir als Pflicht-Freigeber für die Produktions-Migration:

```bash
gh api -X PUT repos/OWNER/REPO/environments/production --input - <<'JSON'
{ "reviewers": [{ "type": "User", "id": DEINE_GITHUB_ID }] }
JSON
gh secret set PROD_DB_PASSWORD --env production
```

Eine Pflicht-Review durch eine zweite Person ist bewusst auf 0 gesetzt: Allein kannst du deine eigenen PRs nicht genehmigen. Deine Freigabe ist der Merge und die Freigabe der Migration.

## 6. Prüfen

- Ein Pull Request zeigt die Checks `checks` und `e2e-preview` und einen Vercel-Kommentar mit Preview-URL.
- `<preview-url>/api/health` antwortet mit `"env":"preview"`.
- Nach dem Merge läuft der Workflow **Release** durch, und `<produktions-url>/api/health` antwortet mit `"env":"production"`.
