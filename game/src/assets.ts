// The game's own pictures, used as they are from "game background/".
// Sizes are the files' natural pixel sizes; crops cut single pieces
// out of the sheets without changing the files.
import homeSrc from '../game background/الصفحه الرأيسيه.png';
import filesSrc from '../game background/الملفات.webp';
import docsSrc from '../game background/المستندات.jpg';
import cardsSrc from '../game background/كروت المعلومات الاضافيه.png';
import printsSrc from '../game background/البصمات.jpg';
import type { Crop, Img } from './engine/types';

export const HOME: Img = { src: homeSrc, w: 1672, h: 941 };
/** "الملفات": the sheet of vintage papers the documents are made from. */
export const FILES: Img = { src: filesSrc, w: 1152, h: 895 };
/** "المستندات": case envelope, report forms, tags. */
export const DOCS: Img = { src: docsSrc, w: 1152, h: 896 };
/** "كروت المعلومات الاضافيه": four crime-scene tickets. */
export const CARDS: Img = { src: cardsSrc, w: 1152, h: 2048 };
export const PRINTS: Img = { src: printsSrc, w: 626, h: 626 };

const c = (img: Img, x: number, y: number, w: number, h: number): Crop => ({ img, x, y, w, h });

/** Single papers cut from "الملفات". */
export const PAPER = {
  sealForm: c(FILES, 18, 22, 252, 420),
  fingerprintCard: c(FILES, 287, 24, 260, 428),
  linedStamp: c(FILES, 561, 26, 263, 421),
  blankSilhouette: c(FILES, 842, 27, 285, 413),
  tornPhoto: c(FILES, 14, 466, 216, 398),
  crownRed: c(FILES, 242, 486, 220, 376),
  crowTag: c(FILES, 477, 475, 170, 393),
  indexCard: c(FILES, 661, 494, 189, 363),
  envelope: c(FILES, 859, 454, 273, 218),
  magnifierLabel: c(FILES, 854, 679, 288, 189),
};

/** Pieces cut from "المستندات". */
export const FORMS = {
  caseFiles: c(DOCS, 20, 16, 298, 414),
  incident: c(DOCS, 340, 14, 343, 424),
  specimen: c(DOCS, 714, 20, 188, 400),
  detective: c(DOCS, 926, 32, 214, 354),
  plainEnvelope: c(DOCS, 20, 444, 282, 208),
  evidenceEnvelope: c(DOCS, 340, 458, 280, 188),
  library: c(DOCS, 656, 456, 206, 372),
  caseNotes: c(DOCS, 908, 426, 228, 446),
  ornate: c(DOCS, 12, 670, 306, 200),
  caseNo: c(DOCS, 340, 672, 302, 200),
};

/** The four tickets of the info-card sheet. */
export const TICKETS: Crop[] = [
  c(CARDS, 116, 92, 936, 426),
  c(CARDS, 104, 552, 938, 426),
  c(CARDS, 114, 1018, 938, 426),
  c(CARDS, 114, 1502, 924, 426),
];

/** Single fingerprints from "البصمات". */
export const PRINT = (col: number, row: number) => c(PRINTS, 18 + col * 121, 14 + row * 152, 112, 142);
