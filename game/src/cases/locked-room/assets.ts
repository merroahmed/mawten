// Pictures of "The Secret of the Locked Room", used as they are from "game background/LEVEL 03/".
// Not used on purpose:
//   "مخطط القصر"  — it is the mansion board of a published board game; the palace plan is drawn in ui/PalacePlan.tsx instead.
//   "الموقع"      — the corridor has broken glass on the floor, but nothing in this case was broken.
// The archive room ("غرفه الارشيف المخفيه") and the open shelf ("الرف الثالث") give the ending away:
// they are imported only by solution.ts, so they load with the solution.
import librarySrc from '../../../game background/LEVEL 03/المكتبة القديمة.webp';
import studySrc from '../../../game background/LEVEL 03/الموقع 2.jfif';
import officeSrc from '../../../game background/LEVEL 03/مكتمب المجني عليه.jfif';
import fireplaceSrc from '../../../game background/LEVEL 03/المدفأه والمكتب.jfif';
import passageSrc from '../../../game background/LEVEL 03/الممر السري.webp';
import gardenSrc from '../../../game background/LEVEL 03/الحديقة الخلفية والباب القديم.jfif';
import securitySrc from '../../../game background/LEVEL 03/غرفه الامن.jfif';
import manuscriptSrc from '../../../game background/LEVEL 03/المخطوطه القديمه.jfif';
import blueBookSrc from '../../../game background/LEVEL 03/الكتاب الازرق.jfif';
import keySrc from '../../../game background/LEVEL 03/المفتاح النحاسي.jfif';
import clockSrc from '../../../game background/LEVEL 03/الساعه المتوقفه.jfif';
import mudSrc from '../../../game background/LEVEL 03/اثار الطين.jfif';
import recorderSrc from '../../../game background/LEVEL 03/جهاز التسجيل.jfif';
import fouadSrc from '../../../game background/LEVEL 03/المشتبه به فؤاد مراد.jfif';
import salmaSrc from '../../../game background/LEVEL 03/المشتبه به سلمى عادل.jfif';
import naderSrc from '../../../game background/LEVEL 03/المشتبه به نادر الخطيب.jfif';
import mahmoudSrc from '../../../game background/LEVEL 03/المشتبه به محمود سالم.webp';
import reemSrc from '../../../game background/LEVEL 03/المشتبه به ريم شريف.jfif';
import type { Crop, Img } from '../../engine/types';

/** "المكتبة القديمة": Yasin's library — the case cover and the shelf puzzle. */
export const LIBRARY: Img = { src: librarySrc, w: 1314, h: 736 };
/** "الموقع 2": the study on the stormy evening, behind the opening story. */
export const STUDY: Img = { src: studySrc, w: 1376, h: 720 };
/** "مكتمب المجني عليه": the archive office, behind the case file. */
export const OFFICE: Img = { src: officeSrc, w: 1332, h: 850 };
/** "المدفأه والمكتب": Yasin's desk by the fireplace, inside the library. */
export const FIREPLACE: Img = { src: fireplaceSrc, w: 1024, h: 1024 };
/** "الممر السري": what lies behind the third shelf. */
export const PASSAGE: Img = { src: passageSrc, w: 1248, h: 831 };
export const GARDEN: Img = { src: gardenSrc, w: 2048, h: 1365 };
export const SECURITY: Img = { src: securitySrc, w: 1024, h: 1024 };
export const MANUSCRIPT: Img = { src: manuscriptSrc, w: 1024, h: 689 };
export const BLUE_BOOK: Img = { src: blueBookSrc, w: 1080, h: 1086 };
export const KEY: Img = { src: keySrc, w: 700, h: 700 };
export const CLOCK: Img = { src: clockSrc, w: 1238, h: 860 };
export const MUD: Img = { src: mudSrc, w: 2048, h: 1366 };
export const RECORDER: Img = { src: recorderSrc, w: 1250, h: 850 };
export const FOUAD: Img = { src: fouadSrc, w: 606, h: 606 };
export const SALMA: Img = { src: salmaSrc, w: 1024, h: 1024 };
export const NADER: Img = { src: naderSrc, w: 512, h: 683 };
export const MAHMOUD: Img = { src: mahmoudSrc, w: 1309, h: 736 };
export const REEM: Img = { src: reemSrc, w: 1024, h: 1024 };

const c = (img: Img, x: number, y: number, w: number, h: number): Crop => ({ img, x, y, w, h });

/** Details cut from the pictures, used as photographs and camera stills. */
export const SHOTS = {
  cover: c(LIBRARY, 330, 0, 660, 736),
  shelves: c(LIBRARY, 800, 90, 200, 420),
  desk: c(FIREPLACE, 0, 560, 1024, 464),
  coffee: c(STUDY, 560, 440, 300, 180),
  doorway: c(GARDEN, 760, 330, 700, 700),
  monitors: c(SECURITY, 60, 380, 440, 220),
  // CCTV stills
  cam1: c(SECURITY, 640, 280, 330, 560),
  cam2: c(OFFICE, 380, 260, 560, 420),
  cam3: c(LIBRARY, 500, 40, 320, 520),
  cam4: c(GARDEN, 0, 0, 1100, 820),
  cam5: c(GARDEN, 500, 200, 1300, 1000),
  cam6: c(GARDEN, 900, 500, 1000, 800),
  bookSpine: c(BLUE_BOOK, 360, 80, 400, 940),
};
