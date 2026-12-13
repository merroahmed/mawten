// ─────────────────────────────────────────────────────────────
// Shared types. A case is pure data (src/cases/<id>/); the
// screens and the engine work for every case.
// ─────────────────────────────────────────────────────────────

export type Lang = 'ar' | 'en';

/** A text in both languages. */
export interface T {
  en: string;
  ar: string;
}

/** An image file (imported from "game background"), with its natural size. */
export interface Img {
  src: string;
  w: number;
  h: number;
}

/** A rectangle cut out of an image, in the image's own pixels. */
export interface Crop {
  img: Img;
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Anything that can be shown as a picture: a whole image or a crop of one. */
export type Pic = Img | Crop;

// ── Documents ────────────────────────────────────────────────

export type Block =
  | { type: 'heading'; text: T }
  | { type: 'fields'; rows: [T, T][] }
  | { type: 'p'; text: T }
  | { type: 'list'; items: T[]; ordered?: boolean }
  | { type: 'table'; head: T[]; rows: (T | string)[][]; mono?: boolean; highlight?: number[] }
  | { type: 'transcript'; who: { q: T; a: T }; lines: { q?: true; text: T }[] }
  | { type: 'email'; from: string; to: string; date: string; subject: T; body: T }
  | { type: 'chat'; owner: T; messages: { time: string; from: T; out?: boolean; text: T; meta?: T }[] }
  | { type: 'photo'; pic: Pic; caption: T; wide?: boolean }
  | { type: 'handwritten'; text: T }
  | { type: 'stamp'; text: T; tone?: 'red' | 'blue' }
  | { type: 'note'; text: T }
  | { type: 'cctv'; cam: string; date?: string; time: string; place: T; text: T; pic: Pic; lost?: boolean }
  | { type: 'plan'; which?: 'manor' | 'palace' }
  /** A picture to search: marks the player taps to reveal what each detail is. x and y are in % of the picture. */
  | { type: 'inspect'; pic: Pic; caption: T; spots: { x: number; y: number; label: T; text: T }[] }
  /** The case's torn-paper puzzle (CaseData.puzzles.scraps). */
  | { type: 'scraps' }
  /** The case's voice recording (CaseData.puzzles.recorder). */
  | { type: 'recorder' }
  | { type: 'divider' };

export interface CaseDoc {
  id: string;
  number: string;
  /** Which part of the investigation it belongs to (index into CaseData.docGroups). */
  group: number;
  title: T;
  /** Short line under the title (report code, author…). */
  code: T;
  /** The picture used for the document's thumbnail on the desk. */
  thumb: Pic;
  /** A portrait shown at the top of the page (suspect / victim files). */
  portrait?: Img;
  classified?: boolean;
  /** A document the player has to ask for (a lab report): sealed until the needs are met and it is requested. */
  sealed?: { needs: { docs?: string[]; cards?: number; puzzles?: string[] }; request: T; why: T };
  blocks: Block[];
}

// ── People, evidence, board ──────────────────────────────────

export interface Suspect {
  id: string;
  name: T;
  role: T;
  age: number;
  portrait: Img;
  /** Where the face is, as object-position (so crops keep the face). */
  focus?: string;
  summary: T;
  docId: string;
}

export interface BoardSource {
  id: string;
  kind: 'person' | 'evidence' | 'doc' | 'event';
  label: T;
  sub?: T;
  pic?: Pic;
  /** Simple drawn icon when there is no picture. */
  icon?: 'link' | 'card' | 'phone' | 'folder' | 'note' | 'clock' | 'print' | 'glass';
  time?: string;
}

export interface InfoCard {
  id: string;
  title: T;
  teaser: T;
  body: T[];
  /** Which ticket of the info-card sheet to use (0–3). */
  ticket: number;
  /** Optional code printed on the card (E-01…) and a photograph. */
  code?: string;
  pic?: Pic;
  /** The photograph can be turned to look at it from every side. */
  spin?: boolean;
}

/** One event of the timeline the player puts in order. */
export interface TimelineEvent {
  id: string;
  time: string;
  text: T;
  /** Where the player can find the time (shown as a hint). */
  source: T;
  /** How sure the time is: a recording, a witness's word, or an observation. */
  kind?: 'record' | 'witness' | 'note';
}

/** A guided question; the answer is a fact found in the file, not the solution. */
export interface Question {
  id: string;
  text: T;
  hint: T;
  options: T[];
  answer: number;
}

/** A part of the score. Points are earned in proportion. */
export type RubricPart =
  | { kind: 'docs'; ids: string[]; pts: number }
  | { kind: 'cards'; pts: number }
  | { kind: 'question'; id: string; pts: number }
  | { kind: 'timeline'; pts: number }
  | { kind: 'accused'; pts: number }
  | { kind: 'evidence'; pts: number }
  | { kind: 'explanation'; pts: number }
  /** A puzzle: full points when solved with few wrong moves. */
  | { kind: 'puzzle'; id: string; pts: number }
  /** A question of the final challenge (answers in the solution). */
  | { kind: 'finale'; id: string; pts: number };

export interface Rubric {
  lines: { label: T; parts: RubricPart[] }[];
  /** From the highest: the first rank whose minimum (in % of the total) is reached. */
  ranks: { min: number; label: T; stars: number }[];
}

/** The final report: evidence the player may cite. Which ones are right is in the solution. */
export interface ReportSpec {
  title: T;
  min: number;
  evidence: { id: string; label: T }[];
}

export interface Solution {
  killer: string;
  /** How the crime was committed, step by step. */
  how: T[];
  /** The evidence that proves it, each tied to a document. */
  proof: { text: T; doc: string }[];
  /** How the pieces connect: motive, means, opportunity, lies. */
  chain: { label: T; text: T }[];
  /** Why each innocent suspect is innocent. */
  innocence: Record<string, T>;
  /** Contradictions the detective should have noticed. */
  contradictions: T[];
  /** Final report: the evidence that really proves it, and the ideas a good explanation names. */
  keyEvidence?: string[];
  keywords?: string[][];
  /** Cinematic lines shown when the case is solved, and what the player earns. */
  reveal?: T[];
  badge?: T;
  /** Final challenge: the right option ids for each question. */
  finale?: Record<string, string[]>;
  /** Board connections that really matter (BoardSource ids). */
  goodLinks?: [string, string][];
  /** A letter found at the end, and the pictures of the closing scene. */
  letter?: T[];
  scenes?: { pic: Pic; caption: T }[];
}

// ── Puzzles and the final challenge ──────────────────────────

export interface LibraryBook {
  id: string;
  label: T;
  /** What the player sees on examining it. */
  note: T;
  color: string;
  tilt?: boolean;
}

export interface LibrarySpec {
  backdrop: Img;
  /** What lies behind the shelf once it opens. */
  open: Pic;
  shelves: { label: T; books: LibraryBook[]; ornament: { id: string; label: T; note: T } }[];
  /** The right actions, in order: ornament ids ("press") and book ids ("pull"). */
  steps: string[];
  /** Said when an action is right but comes too early. */
  early: Record<string, T>;
  hints: T[];
  done: T;
}

export interface Puzzles {
  /** Torn pieces, listed in the right order. */
  scraps?: { pieces: { id: string; text: T }[]; hint: T };
  recorder?: { seconds: number; audio: string; lines: { at: number; text: T }[]; speaker: T };
  library?: LibrarySpec;
}

export interface Finale {
  intro: T;
  questions: { id: string; text: T; help?: T; many?: boolean; min?: number; options: { id: string; label: T }[] }[];
}

export interface CaseData {
  id: string;
  number: string;
  title: T;
  subtitle: T;
  cover: Img;
  story: { scene: Img; lines: T[]; audioBase: string };
  /** Scene behind the investigation desk. */
  desk: Img;
  docGroups: T[];
  documents: CaseDoc[];
  infoCards: InfoCard[];
  suspects: Suspect[];
  board: BoardSource[];
  /** The solution is its own chunk, loaded only when the player accuses. */
  loadSolution: () => Promise<Solution>;
  /** The office whose papers these are. */
  agency: { name: T; unit: T; ref: string };
  /** The desk brief next to the documents. */
  brief: { pic?: Pic; caption: T; question: T; steps: { text: T; docs?: string[]; links?: number; done?: 'accused' | 'timeline' | 'questions'; puzzle?: string }[] };
  /** The accusation question, and what the verdict says ({name} = the accused). */
  accuse: { question: T; right: T; wrong: T };
  cardsPage?: { tab: T; eyebrow: T; title: T; intro: T };
  ambience?: 'storm' | 'museum' | 'palace';
  puzzles?: Puzzles;
  /** A closing challenge instead of an accusation (a case with no culprit). */
  finale?: Finale;
  timeline?: TimelineEvent[];
  questions?: Question[];
  rubric?: Rubric;
  report?: ReportSpec;
  /** Id this game reports to the MAWTEN site. */
  siteGameId?: string;
}

/** What the case list knows before a case is loaded. */
export interface CaseEntry {
  id: string;
  number: string;
  title: T;
  subtitle: T;
  cover?: Pic;
  difficulty: T;
  /** A case that is announced but has no content yet. */
  comingSoon?: boolean;
  load?: () => Promise<CaseData>;
}

// ── Saved progress ───────────────────────────────────────────

export interface BoardItem {
  id: string;
  /** BoardSource id, or undefined for a note. */
  ref?: string;
  note?: string;
  x: number;
  y: number;
  rot: number;
}

export interface BoardLink {
  id: string;
  a: string;
  b: string;
  /** Why the player connected the two. */
  why?: string;
}

export interface BoardState {
  items: BoardItem[];
  links: BoardLink[];
  view: { x: number; y: number; z: number };
}

export interface CaseResult {
  accused: string;
  correct: boolean;
  score: number;
  max?: number;
  evidence?: string[];
  text?: string;
  /** Final challenge answers. */
  finale?: Record<string, string[]>;
  stars: number;
  attempt: number;
  at: number;
}

export interface CaseProgress {
  storySeen: boolean;
  opened: string[];
  cardsRead: string[];
  board: BoardState;
  attempts: number;
  solved: boolean;
  best?: number;
  last?: CaseResult;
  /** Ids of events in the order the player put them. */
  timeline?: string[];
  timelineChecks?: number;
  answers?: Record<string, { pick: number; tries: number; ok: boolean; hint?: boolean }>;
  /** Sealed documents the player has requested. */
  requested?: string[];
  /** Puzzles: solved or not, and the wrong moves made. */
  puzzles?: Record<string, { done: boolean; tries: number; hints?: number }>;
  /** Recordings played to the end. */
  heard?: string[];
}

export interface SaveData {
  v: 3;
  lang: Lang;
  muted: boolean;
  volume: number;
  cases: Record<string, CaseProgress>;
}
