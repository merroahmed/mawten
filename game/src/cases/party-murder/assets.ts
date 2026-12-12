// Pictures of "The Party Murder", used as they are from "game background/".
import coverSrc from '../../../game background/قتيل الحفل.webp';
import sceneSrc from '../../../game background/الموقع.jfif';
import deskSrc from '../../../game background/القصه.jfif';
import crimeSrc from '../../../game background/مسرح الجريمه.jfif';
import victimSrc from '../../../game background/الضحيه Alexander Black.jfif';
import isabellaSrc from '../../../game background/المشتبه به  إيزابيلا بلاك.jfif';
import henrySrc from '../../../game background/المشتبه به هنري مورغان.jfif';
import victoriaSrc from '../../../game background/المشتبه به فيكتوريا هيل.jfif';
import jamesSrc from '../../../game background/المشتبه به جيمس كولنز.jfif';
import arthurSrc from '../../../game background/المشتبه به آرثر ويلز.jfif';
import type { Crop, Img } from '../../engine/types';

export const COVER: Img = { src: coverSrc, w: 800, h: 1250 };
/** "الموقع": the manor on the night of the storm. */
export const SCENE: Img = { src: sceneSrc, w: 1505, h: 860 };
/** "القصه": the desk the case file is read on. */
export const DESK: Img = { src: deskSrc, w: 1024, h: 576 };
/** "مسرح الجريمه": the study. */
export const CRIME: Img = { src: crimeSrc, w: 1024, h: 1024 };
export const VICTIM: Img = { src: victimSrc, w: 600, h: 900 };
export const ISABELLA: Img = { src: isabellaSrc, w: 1024, h: 1024 };
export const HENRY: Img = { src: henrySrc, w: 512, h: 683 };
export const VICTORIA: Img = { src: victoriaSrc, w: 500, h: 650 };
export const JAMES: Img = { src: jamesSrc, w: 1024, h: 1024 };
export const ARTHUR: Img = { src: arthurSrc, w: 1024, h: 1186 };

const c = (img: Img, x: number, y: number, w: number, h: number): Crop => ({ img, x, y, w, h });

/** Details cut from the scene pictures, used as evidence photographs. */
export const SHOTS = {
  bucket: c(SCENE, 1040, 590, 220, 150),
  steps: c(SCENE, 380, 380, 900, 420),
  glasses: c(CRIME, 330, 420, 90, 80),
  lamp: c(CRIME, 410, 620, 520, 250),
  floorPaper: c(CRIME, 390, 880, 280, 130),
  deskNotes: c(CRIME, 280, 480, 300, 150),
  window: c(CRIME, 380, 130, 340, 360),
  decanter: c(CRIME, 860, 450, 164, 180),
  chalk: c(CRIME, 0, 740, 480, 284),
};
