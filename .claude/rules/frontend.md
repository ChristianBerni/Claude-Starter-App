---
paths:
  - "src/app/**/*.tsx"
  - "src/components/**"
  - "src/hooks/**"
---

# Frontend-Regeln

- shadcn/ui zuerst: vor jeder UI-Komponente `ls src/components/ui/` prüfen. Fehlt eine, `npx shadcn@latest add <name>`. Keine eigenen Nachbauten von Button, Input, Dialog, Select, Table usw.
- Eigene Komponenten nur als Zusammensetzung aus shadcn-Bausteinen, in `src/components/`.
- Styling nur mit Tailwind. Keine Inline-Styles, keine CSS-Module.
- Jede Komponente mit Daten hat einen Lade-, Fehler- und Leerzustand.
- Responsive für 375, 768 und 1440 px Breite.
- Semantisches HTML, Labels an jedem Formularfeld, sichtbarer Fokus, Bedienung per Tastatur.
- Server Components sind der Standard. `"use client"` nur, wenn State, Effekte oder Browser-APIs nötig sind.
- Formulare: Zod-Schema für die Validierung, dasselbe Schema auf dem Server noch einmal prüfen.
- Vor neuem Next.js-Code die passende Seite in `node_modules/next/dist/docs/` lesen (siehe AGENTS.md).
