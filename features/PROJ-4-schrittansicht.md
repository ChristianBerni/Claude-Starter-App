---
id: PROJ-4
title: Schrittansicht
status: backlog
priority: P0
depends_on: [PROJ-1]
---

Ein Schritt pro Bildschirm, immer gleich aufgebaut: Worum geht es, So geht's mit beschrifteten Screenshots, Befehle mit Kopier-Knopf, Prüfen mit Ampel, Hängengeblieben mit aufklappbarer Hilfe. Mit Vor und Zurück und dem Weg zurück zur Karte.

**Anforderung des Betreibers (2026-12-19):** Auch die Details sind visuell aufbereitet, nicht nur Text. Jeder Schritt zeigt, bei welchem Baustein man gerade ist, und erklärt das Warum möglichst mit einem Bild. Entwurf, Aufbau bestätigt, Farben und Feinschliff offen: https://claude.ai/artifact/9HbAsdQPu8D8k3drt7zcVb

**Entwicklungsablauf (2026-12-19):** Gehört ein Schritt zu einem Skill (Feld `skill`), zeigt die Schrittansicht den Ablauf als kleines Bild und markiert den aktuellen Skill.
