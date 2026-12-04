---
id: PROJ-8
title: Vercel-Deployments prüfen
status: backlog
priority: P1
depends_on: [PROJ-7]
---

Startklar prüft automatisch die Preview-Deployments, die Vercel an GitHub meldet, und den Lauf *Release* auf GitHub Actions, und ob die Produktions-URL antwortet (`/api/health` mit `"env":"production"`). Die Produktion wird in `app-template` nicht automatisch aus `main` deployt, sondern über den Release-Workflow. Der Nutzer muss keinen Vercel-Schlüssel herausgeben. Ersetzt die Selbstbestätigung aus dem MVP.
