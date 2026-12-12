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
  | { type: 'plan' }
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
  solution: Solution;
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
}

export interface SaveData {
  v: 3;
  lang: Lang;
  muted: boolean;
  volume: number;
  cases: Record<string, CaseProgress>;
}
