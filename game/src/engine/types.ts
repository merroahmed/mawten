// ───────────────────────────────────────────────────────────────
// Case engine types. A case is pure data; the engine and UI are
// shared by every case. Add a new case by adding a folder under
// src/cases/ that exports a CaseDefinition (+ a server-side solution).
// ───────────────────────────────────────────────────────────────

export type DocTemplate =
  | 'incident'
  | 'suspects'
  | 'discovery'
  | 'accessLog'
  | 'cctvMail'
  | 'maintenance'
  | 'timeline'
  | 'inspection';

export interface CaseDocument {
  id: string;
  number: string; // "01"
  title: string;
  code: string; // report / log id
  template: DocTemplate;
  /** Stage index at which this document becomes available. */
  unlockStage: number;
  tagline: string;
}

export interface Suspect {
  id: string;
  name: string;
  position: string;
  department: string;
  access: string;
  statement: string[];
  statementTime: string;
  portrait: { skin: string; hair: string; hairStyle: 'short' | 'long' | 'cap'; shirt: string };
}

export interface EvidenceItem {
  id: string;
  docId: string;
  title: string;
  detail: string;
  time?: string;
  people?: string[];
  kind: 'statement' | 'record' | 'image' | 'email' | 'report';
}

export interface TimelineEventDef {
  id: string;
  time: string; // display
  text: string;
  sourceDocId: string;
  sourceLabel: string;
}

export interface Stage {
  id: string;
  title: string;
  objective: string;
  hints: [string, string, string];
}

export interface CompanionAnswer {
  keywords: string[];
  answer: string;
}

export interface ChoiceQuestion {
  id: 'what' | 'when' | 'why' | 'where';
  label: string;
  options: { id: string; text: string }[];
}

export interface CaseDefinition {
  id: string;
  caseNumber: string;
  title: string;
  company: string;
  difficulty: string;
  documents: CaseDocument[];
  suspects: Suspect[];
  reportCandidates: { id: string; name: string; role: string }[];
  evidence: EvidenceItem[];
  timelineEvents: TimelineEventDef[];
  stages: Stage[];
  companionKnowledge: CompanionAnswer[];
  questions: ChoiceQuestion[];
  skills: string[];
}

// ── Player progress (persisted) ──────────────────────────────

export interface BoardCard {
  id: string;
  kind: 'evidence' | 'note';
  refId?: string; // evidence id
  text?: string; // note text
  x: number;
  y: number;
  color?: 'yellow' | 'blue' | 'pink';
}

export interface BoardLink {
  id: string;
  from: string;
  to: string;
  label: string;
}

export interface TimelineCard {
  id: string;
  /** Player override; when absent the localized case text is shown. */
  time?: string;
  text?: string;
  note: string;
  sourceDocId?: string;
  sourceLabel?: string;
  custom?: boolean;
}

export interface ReportDraft {
  suspect: string;
  what: string;
  when: string;
  why: string;
  where: string;
  evidence: string[];
  timeline: string[]; // ordered timeline event ids
  explanation: string;
}

export interface ScoreLine {
  key: string;
  label: string;
  earned: number;
  max: number;
  feedback: string;
}

export interface EvaluationResult {
  lang?: Lang;
  total: number;
  max: number;
  stars: number;
  bonus: number;
  bonusMax: number;
  lines: ScoreLine[];
  badge: string;
  nextLevelUnlocked: boolean;
  solutionSummary: string[];
  evidenceChain: string[];
  submittedAt: number;
}

export type Lang = 'ar' | 'en';

export interface GameState {
  version: 1;
  lang: Lang;
  caseId: string;
  playerName: string;
  introSeen: boolean;
  companionId: string;
  muted: boolean;
  opened: string[];
  marked: string[];
  notes: Record<string, string>;
  board: { cards: BoardCard[]; links: BoardLink[]; savedAt?: number };
  timeline: { cards: TimelineCard[]; savedAt?: number };
  hintsUsed: Record<string, number>;
  report: ReportDraft;
  result?: EvaluationResult;
}
