/**
 * Inhalte der Anleitung prüfen und laden (PROJ-1). Das Format beschreibt content/SCHREIBANLEITUNG.md.
 *
 * Die Feldnamen entsprechen den Feldern in den Inhaltsdateien und sind deshalb deutsch.
 * scripts/check-content.mjs lädt diese Datei direkt mit Node. Deshalb hier keine Importe über "@/"
 * und nur TypeScript, das Node durch Weglassen der Typen ausführen kann (kein enum, kein namespace).
 */
import fs from "node:fs";
import path from "node:path";
import { parseDocument } from "yaml";
import { z } from "zod";

const ORTE = ["rechner", "terminal", "vscode", "github", "vercel", "supabase"] as const;
/** An diesen Kennungen hängt der Fortschritt der Nutzer. Keine darf fehlen. */
const ETAPPEN = ["werkzeuge", "konten", "projekt", "erste-aenderung"] as const;
const GRUPPEN = ["einmalig", "feature", "jederzeit"] as const;

/** Namen der vorhandenen Prüfregeln. Wird mit PROJ-6 gefüllt. */
const KNOWN_RULES: readonly string[] = [];

export type AppEnv = "local" | "preview" | "production";
export type Ort = (typeof ORTE)[number];

export type ContentIssue = {
  /** Pfad relativ zum Projektordner, z. B. "content/schritte/werkzeuge/git.md" */
  file: string;
  /** Deutsche Meldung, nennt Feld oder Stelle und das Problem, nie einen Schlüssel */
  message: string;
};

export type CheckResult = {
  errors: ContentIssue[];
  warnings: ContentIssue[];
  finished: number;
  drafts: number;
};

type SchrittFelder = {
  reihenfolge: number;
  betriebssystem: "alle" | "macos";
  geltung: "person" | "projekt";
  ort: Ort;
  /** id des Bausteins, zu dem `ort` gehört */
  baustein: string;
  dauer: number;
  pruefart: "selbst" | "regel";
  /** Markdown der Abschnitte */
  warum: string;
  anleitung: string;
};

type SchrittBasis = {
  id: string;
  titel: string;
  etappe: string;
  erfolgsmerkmal?: string;
  regel?: string;
  skill?: string;
  warum_bild?: string;
  warum_bild_text?: string;
  hilfe: { frage: string; antwort: string }[];
};

/** Bei Entwürfen dürfen Angaben fehlen. */
export type Schritt = SchrittBasis &
  (({ entwurf: false } & SchrittFelder) | ({ entwurf: true } & Partial<SchrittFelder>));

export type Etappe = { id: string; titel: string; reihenfolge: number; schritte: Schritt[] };
export type Baustein = { id: string; name: string; kurztext: string; erklaerung: string; orte: Ort[] };
export type Verbindung = { von: string; nach: string; beschriftung: string };
export type Skill = {
  name: string;
  titel: string;
  gruppe: (typeof GRUPPEN)[number];
  reihenfolge: number;
  wann: string;
  warum: string;
  ergebnis: string;
  bausteine: string[];
  /** ids der zugehörigen Schritte in Reihenfolge der Anleitung */
  schritte: string[];
};

export type Guide = {
  etappen: Etappe[];
  bausteine: Baustein[];
  verbindungen: Verbindung[];
  ablauf: { skills: Skill[]; rueckwege: Verbindung[] };
};

// --- Schemas -----------------------------------------------------------------

const text = z.string("muss Text sein").trim().min(1, "ist leer");
const positiveInt = z.int("muss eine ganze Zahl ab 1 sein").min(1, "muss eine ganze Zahl ab 1 sein");
const oneOf = <const T extends readonly string[]>(values: T) =>
  z.enum(values, `hat einen ungültigen Wert, erlaubt sind: ${values.join(", ")}`);
const listOf = <T extends z.ZodType>(entry: T) => z.array(entry, "muss eine Liste sein");
const entry = <T extends z.ZodRawShape>(shape: T) => z.strictObject(shape, "muss aus Feldern bestehen");

const stepShape = {
  id: z
    .string("muss Text sein")
    .regex(/^[a-z0-9-]+\.[a-z0-9-]+$/, "muss die Form <etappe>.<kurzname> haben (Kleinbuchstaben, Ziffern, Bindestrich)"),
  titel: text,
  etappe: text,
  reihenfolge: positiveInt,
  betriebssystem: oneOf(["alle", "macos"]),
  geltung: oneOf(["person", "projekt"]),
  ort: oneOf(ORTE),
  dauer: positiveInt,
  pruefart: oneOf(["selbst", "regel"]),
  erfolgsmerkmal: text.optional(),
  regel: text.optional(),
  skill: text.optional(),
  warum_bild: text.optional(),
  warum_bild_text: text.optional(),
  entwurf: z.boolean("muss true oder false sein").optional(),
};

const connection = entry({ von: text, nach: text, beschriftung: text });

const etappenSchema = entry({
  etappen: listOf(entry({ id: text, titel: text, reihenfolge: positiveInt })).min(1, "ist leer"),
});
const bausteineSchema = entry({
  bausteine: listOf(
    entry({ id: text, name: text, kurztext: text, erklaerung: text, orte: listOf(oneOf(ORTE)).min(1, "ist leer") }),
  ).min(1, "ist leer"),
  verbindungen: listOf(connection),
});
const ablaufSchema = entry({
  skills: listOf(
    entry({
      name: text,
      titel: text,
      gruppe: oneOf(GRUPPEN),
      reihenfolge: positiveInt,
      wann: text,
      warum: text,
      ergebnis: text,
      bausteine: listOf(text).min(1, "ist leer"),
    }),
  ).min(1, "ist leer"),
  rueckwege: listOf(connection),
});

// --- Schlüssel ---------------------------------------------------------------

const SECRET = new RegExp(
  "(?<![A-Za-z0-9])(?:" +
    [
      "gh[pousr]_[A-Za-z0-9]{20,}",
      "github_pat_\\w{20,}",
      "sk-[\\w-]{20,}",
      "sb_secret_[\\w-]{20,}",
      "sbp_[A-Za-z0-9_]{20,}",
      "eyJ[\\w-]{15,}(?:\\.[\\w-]+)*",
      "AKIA[0-9A-Z]{16}",
      "AIza[\\w-]{35}",
      "-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----",
      // Adresse mit Passwort, außer es ist erkennbar ein Platzhalter wie [YOUR-PASSWORD], <passwort> oder …
      "[a-z][a-z0-9+.-]*://[^\\s:/@]+:(?![[<{(*…]|\\.\\.\\.)[^\\s/@]+@",
    ].join("|") +
    ")",
  "g",
);

/** Letzte Sicherung: Keine Meldung darf einen Schlüssel enthalten, auch nicht als Teil eines falschen Werts. */
const redact = (value: string) => value.replace(SECRET, "[Schlüssel entfernt]");

// --- Hilfsfunktionen ---------------------------------------------------------

type Raw = Record<string, unknown>;

const isRecord = (value: unknown): value is Raw =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Einträge einer Liste, auch wenn die Datei sonst Fehler hat. So meldet ein Lauf alle Probleme. */
const entries = (raw: Raw, key: string): Raw[] => (Array.isArray(raw[key]) ? raw[key].filter(isRecord) : []);

const duplicates = (values: unknown[]) => [
  ...new Set(values.filter((v, i) => v !== undefined && v !== null && values.indexOf(v) !== i)),
];

function listFiles(root: string, dir: string): string[] {
  const full = path.join(root, dir);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full, { withFileTypes: true })
    .filter((e) => !e.name.startsWith("."))
    .flatMap((e) => (e.isDirectory() ? listFiles(root, `${dir}/${e.name}`) : [`${dir}/${e.name}`]))
    .sort();
}

/** Liest YAML. Meldungen der Bibliothek zitieren den Text und werden deshalb nicht weitergegeben. */
function parseYaml(source: string, firstLine = 1): { data: Raw } | { problem: string } {
  const doc = parseDocument(source);
  const error = doc.errors[0];
  if (error) {
    const line = (error.linePos?.[0].line ?? 1) + firstLine - 1;
    return { problem: `ist kein gültiges YAML (Zeile ${line})` };
  }
  let data: unknown;
  try {
    data = doc.toJS();
  } catch {
    return { problem: "ist kein gültiges YAML" };
  }
  return isRecord(data) ? { data } : { problem: "enthält keine Felder" };
}

/** Übersetzt Zod-Fehler in „<Stelle> <Problem>“, z. B. „etappen, Eintrag 2, titel fehlt“. */
function describeIssues(error: z.ZodError, raw: unknown, prefix: PropertyKey[] = []): string[] {
  return error.issues.map((issue) => {
    const place = [...prefix, ...issue.path]
      .map((part) => (typeof part === "number" ? `Eintrag ${part + 1}` : String(part)))
      .join(", ");
    if (issue.code === "unrecognized_keys") {
      return `${place ? `${place}: ` : ""}unbekanntes Feld ${issue.keys.join(", ")}`;
    }
    const value = issue.path.reduce<unknown>((v, key) => (v as Raw | undefined)?.[key as string], raw);
    return `${place} ${value === undefined ? "fehlt" : value === null ? "ist leer" : issue.message}`;
  });
}

// --- Rahmendateien -----------------------------------------------------------

type Report = (file: string, message: string) => void;

function readFrame<T>(
  root: string,
  name: string,
  schema: z.ZodType<T>,
  error: Report,
  crossCheck: (raw: Raw, problem: (message: string) => void) => void,
): { raw: Raw | null; data: T | null } {
  const file = `content/${name}.yml`;
  const full = path.join(root, file);
  if (!fs.existsSync(full)) {
    error(file, "Datei fehlt");
    return { raw: null, data: null };
  }
  const parsed = parseYaml(fs.readFileSync(full, "utf8"));
  if ("problem" in parsed) {
    error(file, `Datei ${parsed.problem}`);
    return { raw: null, data: null };
  }
  const result = schema.safeParse(parsed.data);
  if (!result.success) for (const message of describeIssues(result.error, parsed.data)) error(file, message);
  crossCheck(parsed.data, (message) => error(file, message));
  return { raw: parsed.data, data: result.success ? result.data : null };
}

function checkConnections(raw: Raw, key: string, known: unknown[], kind: string, problem: (m: string) => void) {
  entries(raw, key).forEach((item, i) => {
    for (const end of ["von", "nach"]) {
      if (typeof item[end] === "string" && !known.includes(item[end])) {
        problem(`${key}, Eintrag ${i + 1}, ${end}: unbekannter ${kind} „${item[end]}“`);
      }
    }
  });
}

function readFrames(root: string, error: Report) {
  const etappen = readFrame(root, "etappen", etappenSchema, error, (raw, problem) => {
    const list = entries(raw, "etappen");
    const ids = list.map((e) => e.id);
    for (const id of ETAPPEN) if (!ids.includes(id)) problem(`Etappe „${id}“ fehlt`);
    for (const id of duplicates(ids)) problem(`id „${id}“ ist doppelt`);
    for (const n of duplicates(list.map((e) => e.reihenfolge))) problem(`reihenfolge ${n} ist doppelt`);
  });

  const bausteine = readFrame(root, "bausteine", bausteineSchema, error, (raw, problem) => {
    const list = entries(raw, "bausteine");
    const ids = list.map((b) => b.id);
    for (const id of duplicates(ids)) problem(`id „${id}“ ist doppelt`);
    for (const ort of ORTE) {
      const count = list.filter((b) => Array.isArray(b.orte) && b.orte.includes(ort)).length;
      if (count === 0) problem(`ort „${ort}“ gehört zu keinem Baustein`);
      if (count > 1) problem(`ort „${ort}“ gehört zu mehreren Bausteinen`);
    }
    checkConnections(raw, "verbindungen", ids, "Baustein", problem);
  });

  const ablauf = readFrame(root, "ablauf", ablaufSchema, error, (raw, problem) => {
    const list = entries(raw, "skills");
    const names = list.map((s) => s.name);
    for (const name of duplicates(names)) problem(`Skill „${name}“ ist doppelt`);
    for (const gruppe of GRUPPEN) {
      const orders = list.filter((s) => s.gruppe === gruppe).map((s) => s.reihenfolge);
      for (const n of duplicates(orders)) problem(`reihenfolge ${n} ist in der Gruppe „${gruppe}“ doppelt`);
    }
    if (bausteine.raw) {
      const known = entries(bausteine.raw, "bausteine").map((b) => b.id);
      for (const s of list) {
        for (const id of Array.isArray(s.bausteine) ? s.bausteine : []) {
          if (!known.includes(id)) problem(`Skill „${s.name}“: unbekannter Baustein „${id}“`);
        }
      }
    }
    checkConnections(raw, "rueckwege", names, "Skill", problem);
  });

  return { etappen, bausteine, ablauf };
}

// --- Schritte ----------------------------------------------------------------

const WARUM = "Warum?";
const ANLEITUNG = "So geht's";
const HILFE = "Hängengeblieben?";
const SECTIONS = [WARUM, ANLEITUNG, HILFE];

/** Zeilen mit der Angabe, ob sie zu einem Codeblock gehören. Ein Block darf auch direkt am Listenpunkt beginnen. */
function scanLines(markdown: string) {
  let fence: string | null = null;
  const lines = markdown.split(/\r?\n/).map((line) => {
    if (fence === null) {
      const start = line.match(/^\s*(?:(?:[-*+]|\d+[.)]|>)\s+)*(`{3,}(?=[^`]*$)|~{3,})/);
      if (start) fence = start[1];
      return { line, code: start !== null };
    }
    const end = line.match(/^[\s>]*(`{3,}|~{3,})\s*$/);
    if (end?.[1].startsWith(fence)) fence = null;
    return { line, code: true };
  });
  return { lines, unclosed: fence !== null };
}

/** Teilt Markdown an Überschriften einer Ebene. Zeilen in Codeblöcken zählen nicht als Überschrift. */
function splitByHeading(markdown: string, marker: "##" | "###") {
  const parts: { heading: string | null; lines: string[] }[] = [{ heading: null, lines: [] }];
  for (const { line, code } of scanLines(markdown).lines) {
    if (!code && line.startsWith(`${marker} `)) {
      parts.push({ heading: line.slice(marker.length + 1).trim(), lines: [] });
    } else {
      parts[parts.length - 1].lines.push(line);
    }
  }
  return parts.map(({ heading, lines }) => ({ heading, text: lines.join("\n").trim() }));
}

/** Kommentare und bloße Überschriften sind kein Inhalt. */
const hasContent = (markdown: string) =>
  scanLines(markdown.replace(/<!--[\s\S]*?-->/g, "")).lines.some(
    ({ line, code }) => code || (line.trim() !== "" && !/^\s*#{1,6}(?:\s|$)/.test(line)),
  );

/** Entfernt Codeblöcke und Code in einer Zeile, damit Beispiele darin nicht als Bilder zählen. */
const withoutCode = (markdown: string) =>
  scanLines(markdown)
    .lines.filter(({ code }) => !code)
    .map(({ line }) => line.replace(/(?<!`)(`+)(?!`)[^`]+\1(?!`)/g, ""))
    .join("\n");

/** ![Beschreibung](Pfad), die Beschreibung darf eckige Klammern enthalten */
const IMAGE = /!\[((?:\\.|[^[\]\\]|\[[^[\]]*\])*)\]\(\s*([^)\s]+)[^)]*\)/g;

type ReadStep = Partial<SchrittFelder> & SchrittBasis & { entwurf: boolean };
type StepContext = {
  root: string;
  rules: readonly string[];
  /** null, wenn die Rahmendatei nicht lesbar ist. Dann gibt es dazu schon eine Meldung. */
  etappen: unknown[] | null;
  skills: unknown[] | null;
  bausteine: Raw[];
  error: Report;
  warning: Report;
};

function readStep(file: string, ctx: StepContext): ReadStep | null {
  const error = (message: string) => ctx.error(file, message);

  const location = file.match(/^content\/schritte\/([^/]+)\/([^/]+)\.md$/);
  if (!location) {
    error("Datei muss direkt in content/schritte/<etappe>/ liegen");
    return null;
  }
  const [, folder, shortName] = location;

  const source = fs.readFileSync(path.join(ctx.root, file), "utf8").replace(/^\uFEFF/, "");
  const parts = source.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n([\s\S]*))?$/);
  if (!parts) {
    error("Frontmatter fehlt (Block zwischen zwei Zeilen mit ---)");
    return null;
  }
  const parsed = parseYaml(parts[1], 2);
  if ("problem" in parsed) {
    error(`Frontmatter ${parsed.problem}`);
    return null;
  }
  const raw = parsed.data;
  const entwurf = raw.entwurf === true;
  /** Mangel, der bei Entwürfen erlaubt ist */
  const defect = (message: string) => (entwurf ? ctx.warning : ctx.error)(file, message);

  // Jedes Feld einzeln prüfen: Entwürfe behalten so die Felder, die schon stimmen.
  const fields: Raw = {};
  for (const [key, schema] of Object.entries(stepShape)) {
    const result = schema.safeParse(raw[key]);
    if (result.success) fields[key] = result.data;
    else {
      const optional = schema.safeParse(undefined).success;
      const hint = optional && (raw[key] === null || raw[key] === "") ? ", bitte ausfüllen oder entfernen" : "";
      for (const message of describeIssues(result.error, raw[key], [key])) defect(message + hint);
    }
  }
  for (const key of Object.keys(raw)) if (!(key in stepShape)) defect(`unbekanntes Feld ${key}`);
  const valid = fields as Partial<SchrittFelder & SchrittBasis>;

  // Kennung: Fehler auch bei Entwürfen, weil der Fortschritt der Nutzer daran hängt.
  // Verglichen wird der Wert aus der Datei, auch wenn seine Form ungültig ist. Weil jede id zu ihrem
  // Dateipfad passen muss, sind doppelte ids damit ausgeschlossen.
  const id = `${folder}.${shortName}`;
  if (typeof raw.id === "string" && raw.id && raw.id !== id) {
    error(`id „${raw.id}“ passt nicht zum Dateipfad, erwartet „${id}“`);
  }
  if (typeof raw.id === "string" && raw.id && valid.etappe && raw.id.split(".")[0] !== valid.etappe) {
    error(`id „${raw.id}“ passt nicht zur etappe „${valid.etappe}“`);
  }

  if (valid.etappe && ctx.etappen && !ctx.etappen.includes(valid.etappe)) {
    defect(`etappe „${valid.etappe}“ steht nicht in content/etappen.yml`);
    delete valid.etappe;
  }
  if (valid.skill && ctx.skills && !ctx.skills.includes(valid.skill)) {
    defect(`skill „${valid.skill}“ steht nicht in content/ablauf.yml`);
    delete valid.skill;
  }
  if (valid.pruefart === "selbst" && raw.erfolgsmerkmal === undefined) {
    defect("erfolgsmerkmal fehlt, es ist bei pruefart „selbst“ Pflicht");
  }
  if (valid.pruefart === "regel") {
    if (raw.regel === undefined) defect("regel fehlt, sie ist bei pruefart „regel“ Pflicht");
    else if (valid.regel && !ctx.rules.includes(valid.regel)) {
      defect(`regel „${valid.regel}“ ist keine vorhandene Prüfregel`);
    }
  }

  // Abschnitte
  const body = parts[2] ?? "";
  if (scanLines(body).unclosed) defect("Codeblock ist nicht geschlossen, der Text danach würde als Code gelten");
  const sections = new Map<string, string>();
  for (const { heading, text: content } of splitByHeading(body, "##")) {
    const name = heading?.replace(/’/g, "'");
    if (name === undefined) {
      if (content) defect("Text vor dem ersten Abschnitt, er würde nicht angezeigt");
    } else if (!SECTIONS.includes(name)) {
      defect(`unbekannter Abschnitt „${name}“, erlaubt sind: ${SECTIONS.join(", ")}`);
    } else if (sections.has(name)) {
      defect(`Abschnitt „${name}“ ist doppelt`);
    } else {
      sections.set(name, content);
    }
  }
  for (const name of [WARUM, ANLEITUNG]) {
    if (!sections.has(name)) defect(`Abschnitt „${name}“ fehlt`);
    else if (!hasContent(sections.get(name) ?? "")) defect(`Abschnitt „${name}“ ist leer`);
  }
  const hilfe: SchrittBasis["hilfe"] = [];
  for (const { heading, text: content } of splitByHeading(sections.get(HILFE) ?? "", "###")) {
    if (heading === null) {
      if (content) defect(`Abschnitt „${HILFE}“: Text vor der ersten Frage (###), er würde nicht angezeigt`);
    } else if (!hasContent(content)) {
      defect(`Abschnitt „${HILFE}“: Antwort fehlt bei „${heading}“`);
    } else {
      hilfe.push({ frage: heading, antwort: content });
    }
  }

  // Bilder
  const checkImage = (src: string) => {
    if (!src.startsWith("/schritte/") || src.split("/").includes("..")) {
      defect(`Bild ${src} muss unter /schritte/ liegen`);
    } else if (!fs.statSync(path.join(ctx.root, "public", src), { throwIfNoEntry: false })?.isFile()) {
      defect(`Bild ${src} fehlt im Ordner public`);
    }
  };
  if (valid.warum_bild) {
    checkImage(valid.warum_bild);
    if (raw.warum_bild_text === undefined) defect("warum_bild_text fehlt, die Beschreibung zu warum_bild ist Pflicht");
  } else if (valid.warum_bild_text && raw.warum_bild === undefined) {
    defect("warum_bild fehlt, warum_bild_text gibt es nur zusammen mit einem Bild");
  }
  const visible = withoutCode(body);
  for (const [, alt, src] of visible.matchAll(IMAGE)) {
    checkImage(src);
    if (!alt.trim()) defect(`Bild ${src} hat keine Beschreibung`);
  }
  // Alles, was nach einem Bild aussieht und oben nicht geprüft wurde
  for (const line of visible.replace(IMAGE, "").split("\n")) {
    if (/!\[|<img\b/i.test(line)) {
      defect(`Bild nicht prüfbar, bitte als ![Beschreibung](/schritte/…) einbinden: ${line.trim()}`);
    }
  }

  const baustein = ctx.bausteine.find((b) => Array.isArray(b.orte) && b.orte.includes(valid.ort))?.id;
  return {
    ...valid,
    id,
    titel: valid.titel ?? id,
    etappe: valid.etappe ?? folder,
    entwurf,
    baustein: typeof baustein === "string" ? baustein : undefined,
    warum: sections.get(WARUM),
    anleitung: sections.get(ANLEITUNG),
    hilfe,
  };
}

function checkUnique(steps: { file: string; raw: ReadStep }[], error: Report) {
  const seen = new Map<string, string>();
  for (const { file, raw } of steps) {
    if (raw.reihenfolge === undefined) continue;
    const key = `${raw.etappe} ${raw.reihenfolge}`;
    const other = seen.get(key);
    if (other) error(file, `reihenfolge ${raw.reihenfolge} gibt es in der Etappe „${raw.etappe}“ schon in ${other}`);
    else seen.set(key, file);
  }
}

// --- Prüfen und Laden --------------------------------------------------------

function readContent(root: string, rules: readonly string[]) {
  const errors: ContentIssue[] = [];
  const warnings: ContentIssue[] = [];
  const add = (list: ContentIssue[]) => (file: string, message: string) => {
    list.push({ file, message: redact(message) });
  };
  const error = add(errors);

  for (const file of listFiles(root, "content")) {
    fs.readFileSync(path.join(root, file), "utf8")
      .split("\n")
      .forEach((line, i) => {
        if (line.search(SECRET) !== -1) error(file, `Zeile ${i + 1} enthält Text, der wie ein echter Schlüssel aussieht`);
      });
  }

  const frames = readFrames(root, error);
  const ctx: StepContext = {
    root,
    rules,
    etappen: frames.etappen.raw && entries(frames.etappen.raw, "etappen").map((e) => e.id),
    skills: frames.ablauf.raw && entries(frames.ablauf.raw, "skills").map((s) => s.name),
    bausteine: frames.bausteine.raw ? entries(frames.bausteine.raw, "bausteine") : [],
    error,
    warning: add(warnings),
  };
  const steps = listFiles(root, "content/schritte")
    .flatMap((file) => {
      if (!file.endsWith(".md")) {
        error(file, "Schritte brauchen die Endung .md, Bilder gehören nach public/schritte/");
        return [];
      }
      const raw = readStep(file, ctx);
      return raw ? [{ file, raw }] : [];
    });
  checkUnique(steps, error);

  return { errors, warnings, frames, steps: steps.map((s) => s.raw) };
}

/** Prüft alle Inhaltsdateien. `rules` sind die Namen der vorhandenen Prüfregeln (PROJ-6). */
export function checkContent(root: string, options: { rules?: readonly string[] } = {}): CheckResult {
  const { errors, warnings, steps } = readContent(root, options.rules ?? KNOWN_RULES);
  const drafts = steps.filter((s) => s.entwurf).length;
  return { errors, warnings, finished: steps.length - drafts, drafts };
}

/**
 * Lädt die Anleitung sortiert. Entwürfe nur, wenn die Umgebung ausdrücklich "local" oder "preview" ist. Bricht bei Fehlern ab,
 * damit der Build scheitert, statt eine kaputte Anleitung zu veröffentlichen.
 */
export function loadGuide(root: string, appEnv: AppEnv): Guide {
  const { errors, frames, steps } = readContent(root, KNOWN_RULES);
  const etappen = frames.etappen.data;
  const bausteine = frames.bausteine.data;
  const ablauf = frames.ablauf.data;
  if (errors.length || !etappen || !bausteine || !ablauf) {
    throw new Error(`Inhalte sind fehlerhaft:\n${errors.map((e) => `  ${e.file}: ${e.message}`).join("\n")}`);
  }

  const byOrder = (a: { reihenfolge?: number }, b: { reihenfolge?: number }) =>
    (a.reihenfolge ?? Number.MAX_SAFE_INTEGER) - (b.reihenfolge ?? Number.MAX_SAFE_INTEGER);
  // Ohne Fehler sind bei fertigen Schritten alle Pflichtfelder da, nur Entwürfe dürfen unvollständig sein.
  const showDrafts = appEnv === "local" || appEnv === "preview";
  const visible = steps.filter((s) => showDrafts || !s.entwurf).sort(byOrder) as Schritt[];

  const stages = etappen.etappen
    .toSorted(byOrder)
    .map((e) => ({ ...e, schritte: visible.filter((s) => s.etappe === e.id) }));
  const ordered = stages.flatMap((e) => e.schritte);

  return {
    etappen: stages,
    bausteine: bausteine.bausteine,
    verbindungen: bausteine.verbindungen,
    ablauf: {
      skills: ablauf.skills
        .toSorted((a, b) => GRUPPEN.indexOf(a.gruppe) - GRUPPEN.indexOf(b.gruppe) || byOrder(a, b))
        .map((skill) => ({ ...skill, schritte: ordered.filter((s) => s.skill === skill.name).map((s) => s.id) })),
      rueckwege: ablauf.rueckwege,
    },
  };
}
