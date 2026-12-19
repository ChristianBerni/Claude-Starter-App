// @vitest-environment node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { checkContent, loadGuide, type ContentIssue } from "./content";

const repo = process.cwd();
const tempDirs: string[] = [];

afterEach(() => {
  for (const dir of tempDirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

// Absichtlich nicht sortiert: Die Reihenfolge kommt aus dem Feld, nicht aus der Position.
const ETAPPEN = `etappen:
  - id: projekt
    titel: Projekt aufsetzen
    reihenfolge: 3
  - id: erste-aenderung
    titel: Erste Änderung live
    reihenfolge: 4
  - id: konten
    titel: Konten anlegen
    reihenfolge: 2
  - id: werkzeuge
    titel: Werkzeuge einrichten
    reihenfolge: 1
`;

const BAUSTEINE = `bausteine:
  - id: rechner
    name: Dein Rechner
    kurztext: Hier arbeitest du
    erklaerung: Hier liegen deine Dateien.
    orte: [rechner, terminal, vscode]
  - id: github
    name: GitHub
    kurztext: Hier liegt dein Code
    erklaerung: GitHub speichert jede Version.
    orte: [github]
  - id: vercel
    name: Vercel
    kurztext: Hier läuft deine App
    erklaerung: Vercel macht die App erreichbar.
    orte: [vercel]
  - id: supabase
    name: Supabase
    kurztext: Hier liegen deine Daten
    erklaerung: Supabase ist die Datenbank.
    orte: [supabase]
verbindungen:
  - von: github
    nach: vercel
    beschriftung: baut die App
`;

const skill = (name: string, gruppe: string, reihenfolge: number) => `  - name: ${name}
    titel: Titel ${name}
    gruppe: ${gruppe}
    reihenfolge: ${reihenfolge}
    wann: Wann ${name}
    warum: Warum ${name}
    ergebnis: Ergebnis ${name}
    bausteine: [rechner, github]
`;

const ABLAUF = `skills:
${skill("status", "jederzeit", 1)}${skill("review", "feature", 2)}${skill("build", "feature", 1)}${skill("kickoff", "einmalig", 1)}rueckwege:
  - von: review
    nach: build
    beschriftung: bei Befunden
`;

const BODY = `## Warum?

Git merkt sich jede Version.

## So geht's

1. Öffne das Terminal.
`;

type Fields = Record<string, string | number | boolean | undefined>;

/** Ein vollständiger Schritt. `undefined` entfernt ein Feld. */
function step(fields: Fields = {}, body = BODY) {
  const all: Fields = {
    id: "werkzeuge.git",
    titel: "Git installieren",
    etappe: "werkzeuge",
    reihenfolge: 10,
    betriebssystem: "macos",
    geltung: "person",
    ort: "terminal",
    dauer: 5,
    pruefart: "selbst",
    erfolgsmerkmal: "eine Versionsnummer erscheint",
    ...fields,
  };
  const lines = Object.entries(all)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key}: ${value}`);
  return `---\n${lines.join("\n")}\n---\n\n${body}`;
}

const GIT = "content/schritte/werkzeuge/git.md";
const NODE = "content/schritte/werkzeuge/node.md";

/** Legt einen Projektordner mit gültigen Rahmendateien und den angegebenen Dateien an. */
function project(files: Record<string, string> = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "startklar-content-"));
  tempDirs.push(root);
  const all = {
    "content/etappen.yml": ETAPPEN,
    "content/bausteine.yml": BAUSTEINE,
    "content/ablauf.yml": ABLAUF,
    ...files,
  };
  for (const [file, text] of Object.entries(all)) {
    const full = path.join(root, file);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, text);
  }
  return root;
}

const runCli = (root: string) =>
  spawnSync(process.execPath, [path.join(repo, "scripts/check-content.mjs"), root], { encoding: "utf8" });

/** Es gibt eine Meldung zu dieser Datei, die alle Begriffe nennt. */
function expectIssue(issues: ContentIssue[], file: string, terms: string[], label = "") {
  const found = issues.some((i) => i.file === file && terms.every((term) => i.message.includes(term)));
  expect(found, `${label}: erwartet Meldung zu ${file} mit ${terms.join(", ")}, war ${JSON.stringify(issues)}`).toBe(
    true,
  );
}

/** Ersetzt genau eine vorhandene Stelle, damit ein Testfall nicht unbemerkt wirkungslos ist. */
function replaceOnce(text: string, from: string, to: string) {
  expect(text.split(from).length, `"${from}" muss genau einmal vorkommen`).toBe(2);
  return text.replace(from, to);
}

// Zusammengesetzt, damit im Repo selbst nichts steht, das wie ein Schlüssel aussieht.
const FAKE_KEYS = [
  "ghp" + "_" + "a1B2c3".repeat(6),
  "github" + "_pat_" + "a1B2c3".repeat(10),
  "sk" + "-ant-api03-" + "a1B2c3".repeat(8),
  "sb" + "_secret_" + "a1B2c3".repeat(6),
  ["eyJ" + "hbGciOiJIUzI1NiJ9", "eyJ" + "yb2xlIjoidGVzdCJ9", "a1B2c3".repeat(7)].join("."),
];

/** Mängel aus AC-2 bis AC-5: Änderung am Schritt und was die Meldung nennen muss. */
const INVALID_FIELDS: [label: string, fields: Fields, field: string][] = [
  ...[
    "id",
    "titel",
    "etappe",
    "reihenfolge",
    "betriebssystem",
    "geltung",
    "ort",
    "dauer",
    "pruefart",
  ].map((field): [string, Fields, string] => [`${field} fehlt`, { [field]: undefined }, field]),
  ["unbekannte Etappe", { id: "urlaub.git", etappe: "urlaub" }, "etappe"],
  ["Reihenfolge 0", { reihenfolge: 0 }, "reihenfolge"],
  ["Reihenfolge keine ganze Zahl", { reihenfolge: 1.5 }, "reihenfolge"],
  ["Betriebssystem unbekannt", { betriebssystem: "windows" }, "betriebssystem"],
  ["Geltung unbekannt", { geltung: "team" }, "geltung"],
  ["Ort unbekannt", { ort: "kueche" }, "ort"],
  ["Dauer als Text", { dauer: "lange" }, "dauer"],
  ["Prüfart unbekannt", { pruefart: "ki" }, "pruefart"],
  ["Tippfehler im Feldnamen", { titl: "Git" }, "titl"],
  ["Bild ohne Beschreibung", { warum_bild: "/schritte/werkzeuge/git.png" }, "warum_bild_text"],
  ["Beschreibung ohne Bild", { warum_bild_text: "Ein Bild" }, "warum_bild"],
];

describe("Inhaltsprüfung", () => {
  it("PROJ-1 AC-1: gültige Schritte bestehen, fertige Schritte und Entwürfe werden gezählt", () => {
    const root = project({
      [GIT]: step(),
      [NODE]: step({ id: "werkzeuge.node", reihenfolge: 20 }),
      "content/schritte/projekt/repo.md": step({ id: "projekt.repo", etappe: "projekt", entwurf: true }),
    });

    expect(checkContent(root)).toEqual({ errors: [], warnings: [], finished: 2, drafts: 1 });

    const cli = runCli(root);
    expect(cli.status, cli.stderr).toBe(0);
    expect(cli.stdout).toMatch(/2 fertige/);
    expect(cli.stdout).toMatch(/1 Entw/);
  });

  it("PROJ-1 AC-2: fehlende Pflichtfelder und ungültige Werte sind Fehler mit Datei und Feld", () => {
    for (const [label, fields, field] of INVALID_FIELDS) {
      const { errors } = checkContent(project({ [GIT]: step(fields) }));
      expectIssue(errors, GIT, [field], label);
      for (const { message } of errors) {
        expect(message, `${label}: Meldung ist nicht deutsch`).not.toMatch(
          /invalid|expected|required|unrecognized|received/i,
        );
      }
    }
  });

  it("PROJ-1 AC-3: fehlende oder leere Pflichtabschnitte sind Fehler", () => {
    const cases: [string, string][] = [
      ["## So geht's\n\nText\n", "Warum?"],
      ["## Warum?\n\nText\n", "So geht's"],
      ["## Warum?\n\n## So geht's\n\nText\n", "Warum?"],
      ["## Warum?\n\nText\n\n## So geht's\n\n", "So geht's"],
    ];
    for (const [body, section] of cases) {
      const { errors } = checkContent(project({ [GIT]: step({}, body) }));
      expectIssue(errors, GIT, [section], section);
      expect(errors).toHaveLength(1);
    }
  });

  it("PROJ-1 AC-4: fehlende Bilder und Bilder ohne Beschreibung sind Fehler", () => {
    const image = "/schritte/werkzeuge/git.png";
    const withImage = (markdown: string) => step({}, `${BODY}\n${markdown}\n`);
    const why = { warum_bild: image, warum_bild_text: "Git auf dem Rechner" };

    for (const text of [withImage(`![Terminal mit Git](${image})`), step(why)]) {
      expectIssue(checkContent(project({ [GIT]: text })).errors, GIT, [image], "Bild fehlt");
      expect(checkContent(project({ [GIT]: text, [`public${image}`]: "png" })).errors).toEqual([]);
    }

    const noDescription = project({ [GIT]: withImage(`![](${image})`), [`public${image}`]: "png" });
    expectIssue(checkContent(noDescription).errors, GIT, [image], "Beschreibung fehlt");
  });

  it("PROJ-1 AC-5: jede Prüfart braucht ihr Erfolgsmerkmal oder eine vorhandene Prüfregel", () => {
    const noSign = project({ [GIT]: step({ erfolgsmerkmal: undefined }) });
    expectIssue(checkContent(noSign).errors, GIT, ["erfolgsmerkmal"]);

    const noRule = project({ [GIT]: step({ pruefart: "regel", erfolgsmerkmal: undefined }) });
    expectIssue(checkContent(noRule, { rules: ["git-version"] }).errors, GIT, ["regel"]);

    const withRule = project({
      [GIT]: step({ pruefart: "regel", erfolgsmerkmal: undefined, regel: "git-version" }),
    });
    expectIssue(checkContent(withRule, { rules: ["node-version"] }).errors, GIT, ["git-version"]);
    expectIssue(checkContent(withRule).errors, GIT, ["git-version"]);
    expect(checkContent(withRule, { rules: ["git-version"] }).errors).toEqual([]);
  });

  it("PROJ-1 AC-6: Mängel in Entwürfen sind nur Warnungen", () => {
    const cases: [string, string, string[]][] = [
      ["Feld fehlt", step({ entwurf: true, dauer: undefined }), ["dauer"]],
      ["Wert ungültig", step({ entwurf: true, ort: "kueche" }), ["ort"]],
      ["Abschnitt fehlt", step({ entwurf: true }, "## Warum?\n\nText\n"), ["So geht's"]],
      ["Bild fehlt", step({ entwurf: true }, `${BODY}\n![Git](/schritte/x.png)\n`), ["/schritte/x.png"]],
      ["Erfolgsmerkmal fehlt", step({ entwurf: true, erfolgsmerkmal: undefined }), ["erfolgsmerkmal"]],
      ["Regel unbekannt", step({ entwurf: true, pruefart: "regel", regel: "gibt-es-nicht" }), ["gibt-es-nicht"]],
    ];
    for (const [label, text, terms] of cases) {
      const root = project({ [GIT]: text });
      const result = checkContent(root);
      expect(result.errors, label).toEqual([]);
      expectIssue(result.warnings, GIT, terms, label);
      expect(runCli(root).status, label).toBe(0);
    }
  });

  it("PROJ-1 AC-7: doppelte IDs, doppelte Reihenfolge und unpassende Etappe sind immer Fehler", () => {
    for (const entwurf of [false, true]) {
      const label = entwurf ? "Entwurf" : "fertig";

      const sameId = project({ [GIT]: step(), [NODE]: step({ reihenfolge: 20, entwurf }) });
      expect(
        checkContent(sameId).errors.some((e) => e.message.includes("werkzeuge.git")),
        `${label}: doppelte id`,
      ).toBe(true);

      const sameOrder = project({ [GIT]: step(), [NODE]: step({ id: "werkzeuge.node", entwurf }) });
      expect(
        checkContent(sameOrder).errors.some((e) => e.message.includes("reihenfolge")),
        `${label}: doppelte Reihenfolge`,
      ).toBe(true);

      const wrongStage = project({ [GIT]: step({ id: "projekt.git", entwurf }) });
      expectIssue(checkContent(wrongStage).errors, GIT, ["projekt.git"], `${label}: falsche Etappe`);
    }
  });

  it("PROJ-1 AC-8: Schlüssel sind immer Fehler und werden nicht ausgegeben", () => {
    for (const key of FAKE_KEYS) {
      const label = key.slice(0, 10);
      const files: [string, string][] = [
        [GIT, step({}, `${BODY}\nToken: ${key}\n`)],
        [GIT, step({ entwurf: true }, `${BODY}\nToken: ${key}\n`)],
        [GIT, step({ ort: key })],
        ["content/etappen.yml", `# ${key}\n${ETAPPEN}`],
      ];
      for (const [file, text] of files) {
        const root = project({ [file]: text });
        const result = checkContent(root);
        expectIssue(result.errors, file, ["Schlüssel"], label);
        expect(JSON.stringify(result), label).not.toContain(key);
      }

      const cli = runCli(project({ [GIT]: step({}, `${BODY}\n${key}\n`) }));
      expect(cli.status, label).toBe(1);
      expect(cli.stdout + cli.stderr).toContain(GIT);
      expect(cli.stdout + cli.stderr).not.toContain(key);
    }
  });

  it("PROJ-1 AC-11: unvollständige Etappen und Bausteine sind Fehler mit Fundstelle", () => {
    const cases: [file: string, text: string, terms: string[]][] = [
      ["content/etappen.yml", replaceOnce(ETAPPEN, "    titel: Projekt aufsetzen\n", ""), ["titel"]],
      ["content/etappen.yml", replaceOnce(ETAPPEN, "reihenfolge: 2", "reihenfolge: 1"), ["reihenfolge"]],
      ["content/bausteine.yml", replaceOnce(BAUSTEINE, "    kurztext: Hier läuft deine App\n", ""), ["kurztext"]],
      ["content/bausteine.yml", replaceOnce(BAUSTEINE, "    beschriftung: baut die App\n", ""), ["beschriftung"]],
      ["content/bausteine.yml", replaceOnce(BAUSTEINE, "nach: vercel", "nach: netlify"), ["netlify"]],
      ["content/bausteine.yml", replaceOnce(BAUSTEINE, "terminal, vscode]", "terminal]"), ["vscode"]],
      ["content/bausteine.yml", replaceOnce(BAUSTEINE, "orte: [github]", "orte: [github, vscode]"), ["vscode"]],
    ];
    for (const [file, text, terms] of cases) {
      expectIssue(checkContent(project({ [file]: text })).errors, file, terms, terms[0]);
    }
  });

  it("PROJ-1 AC-12: der CI-Job checks führt die Inhaltsprüfung aus und wird bei Fehlern rot", () => {
    const broken = runCli(project({ [GIT]: step({ titel: undefined }) }));
    expect(broken.status).toBe(1);
    expect(broken.stderr).toContain(GIT);
    expect(broken.stderr).toContain("titel");

    const { scripts } = JSON.parse(fs.readFileSync(path.join(repo, "package.json"), "utf8"));
    expect(scripts["content:check"]).toBe("node scripts/check-content.mjs");
    expect(scripts.verify).toContain("npm run content:check");

    const ci = fs.readFileSync(path.join(repo, ".github/workflows/ci.yml"), "utf8");
    const checksJob = ci.slice(ci.indexOf("\n  checks:"), ci.indexOf("\n  migrate-staging:"));
    expect(checksJob).toMatch(/run: npm run content:check\s*$/m);
    expect(checksJob).not.toContain("continue-on-error");
  });

  it("PROJ-1 AC-13: die Schreibanleitung nennt alle Regeln und ihr Beispielschritt ist gültig", () => {
    const guide = fs.readFileSync(path.join(repo, "content/SCHREIBANLEITUNG.md"), "utf8");
    const terms = [
      ...["id", "titel", "etappe", "reihenfolge", "betriebssystem", "geltung", "ort", "dauer", "pruefart"],
      ...["erfolgsmerkmal", "regel", "skill", "warum_bild", "warum_bild_text", "entwurf"],
    ].map((field) => `\`${field}\``);
    for (const term of [...terms, "## Warum?", "## So geht's", "## Hängengeblieben?", "Ton", "ablauf.yml"]) {
      expect(guide, `Schreibanleitung nennt ${term}`).toContain(term);
    }

    // Der Beispielschritt ist der Codeblock, der mit Frontmatter beginnt.
    const example = guide.match(/^(`{3,})(?:md|markdown)\n(---\n[\s\S]*?)\n\1$/m)?.[2];
    expect(example, "Codeblock mit Beispielschritt").toBeDefined();
    const id = example!.match(/^id: *(\S+)$/m)?.[1];
    expect(id).toMatch(/^[a-z-]+\.[a-z0-9-]+$/);

    const frames = ["etappen", "bausteine", "ablauf"].map((name) => `content/${name}.yml`);
    const root = project({
      ...Object.fromEntries(frames.map((file) => [file, fs.readFileSync(path.join(repo, file), "utf8")])),
      [`content/schritte/${id!.replace(".", "/")}.md`]: `${example}\n`,
    });
    const images = path.join(repo, "public/schritte");
    if (fs.existsSync(images)) fs.cpSync(images, path.join(root, "public/schritte"), { recursive: true });
    expect(checkContent(root)).toEqual({ errors: [], warnings: [], finished: 1, drafts: 0 });
  });

  it("PROJ-1 AC-14: ein fehlerhafter Entwicklungsablauf ist ein Fehler mit Fundstelle", () => {
    const file = "content/ablauf.yml";
    const cases: [text: string, terms: string[]][] = [
      ...["titel: Titel", "wann: Wann", "warum: Warum", "ergebnis: Ergebnis"].map((field): [string, string[]] => [
        replaceOnce(ABLAUF, `    ${field} build\n`, ""),
        [field.split(":")[0]],
      ]),
      [replaceOnce(ABLAUF, "gruppe: einmalig", "gruppe: manchmal"), ["gruppe"]],
      [replaceOnce(ABLAUF, "rueckwege:", `${skill("build", "feature", 9)}rueckwege:`), ["build"]],
      [replaceOnce(ABLAUF, "rueckwege:", `${skill("spec", "feature", 1)}rueckwege:`), ["reihenfolge"]],
      [
        replaceOnce(ABLAUF, "rueckwege:", `${skill("spec", "feature", 9).replace("github", "netlify")}rueckwege:`),
        ["netlify"],
      ],
      [replaceOnce(ABLAUF, "nach: build", "nach: deploy"), ["deploy"]],
    ];
    for (const [text, terms] of cases) {
      expectIssue(checkContent(project({ [file]: text })).errors, file, terms, terms[0]);
    }
  });

  it("PROJ-1 AC-15: ein unbekannter Skill ist ein Fehler, im Entwurf eine Warnung", () => {
    const finished = checkContent(project({ [GIT]: step({ skill: "zaubern" }) }));
    expectIssue(finished.errors, GIT, ["zaubern"]);

    const draft = checkContent(project({ [GIT]: step({ skill: "zaubern", entwurf: true }) }));
    expect(draft.errors).toEqual([]);
    expectIssue(draft.warnings, GIT, ["zaubern"]);

    expect(checkContent(project({ [GIT]: step({ skill: "build" }) })).errors).toEqual([]);
  });

  it("ist ohne Schritte grün", () => {
    expect(checkContent(project())).toEqual({ errors: [], warnings: [], finished: 0, drafts: 0 });
  });

  it("meldet unlesbares Frontmatter auch bei Entwürfen, ohne Schlüssel zu zeigen", () => {
    const key = FAKE_KEYS[0];
    const result = checkContent(project({ [GIT]: `---\nentwurf: true\ntitel: "${key}\n---\n\n${BODY}` }));
    expect(result.errors.some((e) => e.file === GIT)).toBe(true);
    expect(JSON.stringify(result)).not.toContain(key);
  });

  it("meldet alle Fehler in einem Lauf", () => {
    const { errors } = checkContent(
      project({
        [GIT]: step({ titel: undefined, dauer: 0 }),
        [NODE]: step({ id: "werkzeuge.node", reihenfolge: 20, ort: "kueche" }),
      }),
    );
    expectIssue(errors, GIT, ["titel"]);
    expectIssue(errors, GIT, ["dauer"]);
    expectIssue(errors, NODE, ["ort"]);
  });

  it("erlaubt es, über Schlüssel zu schreiben", () => {
    const body = `${BODY}\nSchlüssel beginnen mit \`ghp_…\`, \`sk-…\` oder \`eyJ…\`.\n`;
    expect(checkContent(project({ [GIT]: step({}, body) })).errors).toEqual([]);
  });

  it("meldet fehlende Rahmendateien", () => {
    for (const name of ["etappen", "bausteine", "ablauf"]) {
      const root = project();
      fs.rmSync(path.join(root, `content/${name}.yml`));
      expect(checkContent(root).errors.some((e) => e.file === `content/${name}.yml`), name).toBe(true);
    }
  });
});

describe("Befunde aus der Prüfung von PROJ-1", () => {
  it("findet Bilder auch mit Klammern in der Beschreibung und meldet nicht prüfbare Formen", () => {
    const image = "/schritte/fehlt.png";
    const missing = [
      `![Menü [Terminal] offen](${image})`,
      `![Menü \\[Terminal\\] offen](${image})`,
      `Drücke \` einmal.\n\n![Terminal](${image})\n\nDrücke \` noch einmal.`,
    ];
    for (const markdown of missing) {
      expectIssue(checkContent(project({ [GIT]: step({}, `${BODY}\n${markdown}\n`) })).errors, GIT, [image], markdown);
    }
    for (const markdown of [`![Bild]\n\n[Bild]: ${image}`, `![Bild][b]\n\n[b]: ${image}`, `<img src="${image}">`]) {
      expectIssue(checkContent(project({ [GIT]: step({}, `${BODY}\n${markdown}\n`) })).errors, GIT, ["Bild"], markdown);
    }
    const inCode = `${BODY}\nSchreibe \`![Text](${image})\`.\n\n\`\`\`md\n![Text](${image})\n\`\`\`\n`;
    expect(checkContent(project({ [GIT]: step({}, inCode) })).errors).toEqual([]);
  });

  it("erkennt Codeblöcke am Listenpunkt und meldet nicht geschlossene", () => {
    const list = "## Warum?\n\nText\n\n## So geht's\n\n1. ```bash\n   ## kein Abschnitt\n   ```\n";
    const help = "\n## Hängengeblieben?\n\n### Fehler?\n\nStarte neu.\n";
    const root = project({ [GIT]: step({}, list + help) });
    expect(checkContent(root).errors).toEqual([]);
    expect(loadGuide(root, "production").etappen[0].schritte[0].hilfe).toEqual([
      { frage: "Fehler?", antwort: "Starte neu." },
    ]);

    const open = project({ [GIT]: step({}, `${BODY}\n\`\`\`bash\nnode -v\n${help}`) });
    expectIssue(checkContent(open).errors, GIT, ["Codeblock"]);
  });

  it("meldet unpassende und doppelte IDs in Entwürfen auch bei ungültiger Form", () => {
    const draft = (id: string, reihenfolge: number) => step({ id, reihenfolge, entwurf: true });
    const same = checkContent(project({ [GIT]: draft("Werkzeuge.git", 10), [NODE]: draft("Werkzeuge.git", 20) }));
    expectIssue(same.errors, GIT, ["Werkzeuge.git"]);
    expectIssue(same.errors, NODE, ["Werkzeuge.git"]);
    expectIssue(checkContent(project({ [GIT]: draft("Projekt.git", 10) })).errors, GIT, ["Projekt.git"]);
  });

  it("wertet Kommentare und bloße Überschriften als leeren Abschnitt, Code aber als Inhalt", () => {
    const why = (content: string) => step({}, `## Warum?\n\n${content}\n\n## So geht's\n\nText\n`);
    for (const content of ["<!-- TODO -->", "<!-- TODO\nspäter -->", "### Hintergrund"]) {
      expectIssue(checkContent(project({ [GIT]: why(content) })).errors, GIT, ["Warum?", "leer"], content);
    }
    expect(checkContent(project({ [GIT]: why("```bash\n# Kommentar\n```") })).errors).toEqual([]);
  });

  it("erkennt weitere Schlüsselarten, aber keine Platzhalter", () => {
    const secret = "a1B2c3".repeat(6);
    const keys = [
      "-----BEGIN " + "PRIVATE KEY-----",
      "-----BEGIN RSA " + "PRIVATE KEY-----",
      "postgresql://postgres.abc:" + "geheim123" + "@aws-1.pooler.supabase.com:5432/postgres",
      "AKIA" + "ABCDEFGH12345678",
      "AIza" + secret.slice(0, 35),
      "TOKEN_ghp" + "_" + secret,
    ];
    for (const key of keys) {
      const result = checkContent(project({ [GIT]: step({}, `${BODY}\n${key}\n`) }));
      expectIssue(result.errors, GIT, ["Schlüssel"], key.slice(0, 12));
    }
    const harmless = [
      "postgresql://postgres:[YOUR-PASSWORD]@db.example.com:5432/postgres",
      "postgresql://postgres:<passwort>@db.example.com:5432/postgres",
      "postgresql://postgres:…@db.example.com",
      "http://localhost:3000",
      "git@github.com:ChristianBerni/app-template.git",
    ];
    expect(checkContent(project({ [GIT]: step({}, `${BODY}\n${harmless.join("\n\n")}\n`) })).errors).toEqual([]);
  });

  it("meldet Dateien mit anderer Endung im Schritte-Ordner", () => {
    for (const name of ["git.markdown", "git.MD", "git.txt"]) {
      const file = `content/schritte/werkzeuge/${name}`;
      expectIssue(checkContent(project({ [file]: step() })).errors, file, [".md"], name);
    }
  });

  it("meldet eine ganz fehlende Etappe", () => {
    const text = replaceOnce(ETAPPEN, "  - id: konten\n    titel: Konten anlegen\n    reihenfolge: 2\n", "");
    expectIssue(checkContent(project({ "content/etappen.yml": text })).errors, "content/etappen.yml", ["konten"]);
  });

  it("zeigt Entwürfe nur in ausdrücklich bekannten Umgebungen", () => {
    const root = project({ [GIT]: step({ entwurf: true }) });
    for (const env of [undefined, "", "staging"]) {
      const { etappen } = loadGuide(root, env as unknown as "production");
      expect(etappen.flatMap((e) => e.schritte), String(env)).toEqual([]);
    }
  });

  it("nennt leere Felder leer und nicht fehlend", () => {
    const { errors } = checkContent(project({ [GIT]: step({ skill: "", titel: "" }) }));
    expectIssue(errors, GIT, ["skill", "leer", "entfernen"]);
    expectIssue(errors, GIT, ["titel", "leer"]);
    expect(errors.some((e) => e.message.includes("fehlt"))).toBe(false);
  });
});

describe("Anleitung laden", () => {
  it("PROJ-1 AC-9: Entwürfe fehlen in Produktion und sind sonst als Entwurf erkennbar", () => {
    const root = project({
      [GIT]: step({ skill: "build" }),
      // Unvollständig: Auch so muss ein Entwurf in der Preview ladbar sein.
      [NODE]: step({ id: "werkzeuge.node", reihenfolge: 20, skill: "build", entwurf: true, dauer: undefined }),
    });
    const load = (env: "local" | "preview" | "production") => {
      const guide = loadGuide(root, env);
      return {
        steps: guide.etappen.flatMap((e) => e.schritte.map((s) => [s.id, s.entwurf])),
        linked: guide.ablauf.skills.find((s) => s.name === "build")?.schritte,
      };
    };

    expect(load("production")).toEqual({ steps: [["werkzeuge.git", false]], linked: ["werkzeuge.git"] });
    for (const env of ["local", "preview"] as const) {
      expect(load(env)).toEqual({
        steps: [
          ["werkzeuge.git", false],
          ["werkzeuge.node", true],
        ],
        linked: ["werkzeuge.git", "werkzeuge.node"],
      });
    }
  });

  it("PROJ-1 AC-10: Etappen und Schritte sind sortiert und einem Baustein zugeordnet", () => {
    const root = project({
      "content/schritte/werkzeuge/a.md": step({ id: "werkzeuge.a", reihenfolge: 100, ort: "vscode" }),
      "content/schritte/werkzeuge/b.md": step({ id: "werkzeuge.b", reihenfolge: 20, ort: "terminal" }),
      "content/schritte/werkzeuge/c.md": step({ id: "werkzeuge.c", reihenfolge: 3, ort: "rechner" }),
      "content/schritte/projekt/repo.md": step({ id: "projekt.repo", etappe: "projekt", ort: "github" }),
    });
    const { etappen } = loadGuide(root, "production");
    expect(etappen.map((e) => [e.id, e.schritte.map((s) => [s.id, s.baustein])])).toEqual([
      [
        "werkzeuge",
        [
          ["werkzeuge.c", "rechner"],
          ["werkzeuge.b", "rechner"],
          ["werkzeuge.a", "rechner"],
        ],
      ],
      ["konten", []],
      ["projekt", [["projekt.repo", "github"]]],
      ["erste-aenderung", []],
    ]);
  });

  it("PROJ-1 AC-16: der Ablauf kommt sortiert mit Rückwegen, Bausteinen und Schritten", () => {
    const root = project({
      [GIT]: step({ reihenfolge: 20, skill: "build" }),
      [NODE]: step({ id: "werkzeuge.node", reihenfolge: 10, skill: "build" }),
    });
    const { skills, rueckwege } = loadGuide(root, "production").ablauf;

    expect(skills.map((s) => [s.gruppe, s.name])).toEqual([
      ["einmalig", "kickoff"],
      ["feature", "build"],
      ["feature", "review"],
      ["jederzeit", "status"],
    ]);
    expect(skills[1]).toEqual({
      name: "build",
      titel: "Titel build",
      gruppe: "feature",
      reihenfolge: 1,
      wann: "Wann build",
      warum: "Warum build",
      ergebnis: "Ergebnis build",
      bausteine: ["rechner", "github"],
      schritte: ["werkzeuge.node", "werkzeuge.git"],
    });
    expect(skills[2].schritte).toEqual([]);
    expect(rueckwege).toEqual([{ von: "review", nach: "build", beschriftung: "bei Befunden" }]);
  });

  it("liefert ohne Schritte alle Etappen mit leeren Listen", () => {
    const { etappen } = loadGuide(project(), "production");
    expect(etappen.map((e) => [e.id, e.schritte])).toEqual([
      ["werkzeuge", []],
      ["konten", []],
      ["projekt", []],
      ["erste-aenderung", []],
    ]);
  });

  it("liefert die Abschnitte und die Fragen aus „Hängengeblieben?“", () => {
    const help = "\n## Hängengeblieben?\n\n### Nichts passiert?\n\nDrücke Enter.\n\n### Fehler?\n\nStarte neu.\n";
    const [stage] = loadGuide(project({ [GIT]: step({}, BODY + help) }), "production").etappen;
    expect(stage.schritte[0]).toMatchObject({
      warum: "Git merkt sich jede Version.",
      anleitung: "1. Öffne das Terminal.",
      hilfe: [
        { frage: "Nichts passiert?", antwort: "Drücke Enter." },
        { frage: "Fehler?", antwort: "Starte neu." },
      ],
    });
  });
});

describe("Echte Inhalte im Repo", () => {
  it("bestehen die Prüfung und beschreiben Etappen, Bausteine und Skills vollständig", () => {
    expect(checkContent(repo).errors).toEqual([]);
    const guide = loadGuide(repo, "production");
    expect(guide.etappen.map((e) => e.titel)).toEqual([
      "Werkzeuge einrichten",
      "Konten anlegen",
      "Projekt aufsetzen",
      "Erste Änderung live",
    ]);
    expect(guide.bausteine.map((b) => b.id)).toEqual(["rechner", "github", "vercel", "supabase"]);
    expect(guide.ablauf.skills.map((s) => s.name)).toEqual([
      "kickoff",
      "foundation",
      "spec",
      "tests",
      "build",
      "review",
      "release",
      "status",
    ]);
    expect(guide.ablauf.rueckwege).toContainEqual({ von: "review", nach: "build", beschriftung: "bei Befunden" });
  });
});
