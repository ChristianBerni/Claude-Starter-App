/**
 * Inhalte der Anleitung prüfen und laden (PROJ-1).
 * Bisher nur die Schnittstelle, gegen die die Tests geschrieben sind. Die Umsetzung folgt mit /build.
 *
 * Die Feldnamen entsprechen den Feldern in den Inhaltsdateien und sind deshalb deutsch.
 */
export type AppEnv = "local" | "preview" | "production";
export type Ort = "rechner" | "terminal" | "vscode" | "github" | "vercel" | "supabase";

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
  gruppe: "einmalig" | "feature" | "jederzeit";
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

type CheckContent = (root: string, options?: { rules?: readonly string[] }) => CheckResult;
type LoadGuide = (root: string, appEnv: AppEnv) => Guide;

/** Prüft alle Inhaltsdateien. `rules` sind die Namen der vorhandenen Prüfregeln (PROJ-6). */
export const checkContent: CheckContent = () => {
  throw new Error("PROJ-1: checkContent ist noch nicht umgesetzt");
};

/** Lädt die Anleitung sortiert. In Produktion ohne Entwürfe. */
export const loadGuide: LoadGuide = () => {
  throw new Error("PROJ-1: loadGuide ist noch nicht umgesetzt");
};
