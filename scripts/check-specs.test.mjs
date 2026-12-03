import { describe, expect, it } from "vitest";
import { checkSpec, renderIndex } from "./check-specs.mjs";

const spec = (status, extra = "") => `---
id: PROJ-1
title: Kontaktformular
status: ${status}
priority: P0
depends_on: []
---

# PROJ-1: Kontaktformular

## Ziel
Besucher können eine Anfrage senden.

## User Stories
- Als Besucher möchte ich eine Nachricht senden, damit ich eine Antwort bekomme.

## Akzeptanzkriterien
- [ ] **AC-1** Angenommen das Formular ist leer, wenn ich absende, dann sehe ich Fehlermeldungen.
- [ ] **AC-2** Angenommen alle Felder sind gültig, wenn ich absende, dann sehe ich eine Bestätigung.

## Edge Cases
- Netzwerkfehler beim Absenden

## Außerhalb des Umfangs
- Dateianhänge

## Lösungsskizze
Server Action, Tabelle contact_requests.

## Offene Fragen
- [x] Pflichtfeld Telefon? → nein

## Entscheidungen
| Entscheidung | Begründung | Datum |
| --- | --- | --- |
${extra}`;

const file = "features/PROJ-1-kontaktformular.md";

describe("checkSpec", () => {
  it("akzeptiert eine vollständige Spec", () => {
    expect(checkSpec({ file, text: spec("specified"), testTitles: [] }).errors).toEqual([]);
  });

  it("verlangt nur das Frontmatter im Backlog", () => {
    const text = "---\nid: PROJ-1\ntitle: X\nstatus: backlog\npriority: P1\n---\n\nKurz.";
    expect(checkSpec({ file, text, testTitles: [] }).errors).toEqual([]);
  });

  it("meldet ungültigen Status", () => {
    const { errors } = checkSpec({ file, text: spec("done"), testTitles: [] });
    expect(errors.join()).toMatch(/Status "done" ungültig/);
  });

  it("meldet blockierende offene Fragen", () => {
    const text = spec("specified").replace("- [x] Pflichtfeld Telefon? → nein", "- [ ] Wer bekommt die Mail? (blockierend)");
    expect(checkSpec({ file, text, testTitles: [] }).errors.join()).toMatch(/blockierende/);
  });

  it("verlangt ab in-build einen Test pro AC", () => {
    const { errors } = checkSpec({ file, text: spec("in-build"), testTitles: ["PROJ-1 AC-1: leeres Formular"] });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatch(/PROJ-1 AC-2/);
  });

  it("blockiert in-review bei offenem High-Befund", () => {
    const text = spec("in-review", "\n## Prüfbericht\n- [ ] **High** Bestätigung fehlt auf Mobil\n");
    const titles = ["PROJ-1 AC-1: a", "PROJ-1 AC-2: b"];
    expect(checkSpec({ file, text, testTitles: titles }).errors.join()).toMatch(/Critical\/High/);
  });

  it("verlangt Go-live-Abschnitt bei live", () => {
    const titles = ["PROJ-1 AC-1: a", "PROJ-1 AC-2: b"];
    expect(checkSpec({ file, text: spec("live"), testTitles: titles }).errors.join()).toMatch(/Go-live/);
  });
});

describe("renderIndex", () => {
  it("sortiert nach ID und nennt die nächste freie ID", () => {
    const out = renderIndex([
      { file: "features/PROJ-2-b.md", data: { id: "PROJ-2", title: "B", status: "backlog", priority: "P1", depends_on: ["PROJ-1"] } },
      { file: "features/PROJ-1-a.md", data: { id: "PROJ-1", title: "A", status: "live", priority: "P0", depends_on: [] } },
    ]);
    expect(out.indexOf("PROJ-1 |")).toBeLessThan(out.indexOf("PROJ-2 |"));
    expect(out).toMatch(/Nächste freie ID: PROJ-3/);
  });
});
