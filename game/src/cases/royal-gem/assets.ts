// Pictures of "The Missing Royal Gem", used as they are from "game background/LEVEL 02/".
import coverSrc from '../../../game background/LEVEL 02/سرقه جوهره الملك.webp';
import sceneSrc from '../../../game background/LEVEL 02/الموقع.webp';
import deskSrc from '../../../game background/LEVEL 02/التحقيق.jfif';
import hallSrc from '../../../game background/LEVEL 02/المتحف من الداخل.jfif';
import samehSrc from '../../../game background/LEVEL 02/المشتبه به دكتور سامح نادر.jfif';
import lailaSrc from '../../../game background/LEVEL 02/المشتبه به ليلى منصور.webp';
import karimSrc from '../../../game background/LEVEL 02/المشتبه به كريم فؤاد.webp';
import nadineSrc from '../../../game background/LEVEL 02/المشتبه به نادين شريف.jfif';
import adelSrc from '../../../game background/LEVEL 02/المشتبه به عادل رشدي.jfif';
import type { Crop, Img } from '../../engine/types';

/** "سرقه جوهره الملك": the case cover — the King's Eye on its cushion. */
export const COVER: Img = { src: coverSrc, w: 736, h: 1313 };
/** "الموقع": the Royal Hall, behind the opening story. */
export const SCENE: Img = { src: sceneSrc, w: 1344, h: 756 };
/** "التحقيق": the investigation room, behind the case file. */
export const DESK: Img = { src: deskSrc, w: 1528, h: 860 };
/** "المتحف من الداخل": the "Treasures of the Kings" showcases. */
export const HALL: Img = { src: hallSrc, w: 1248, h: 832 };
export const SAMEH: Img = { src: samehSrc, w: 780, h: 928 };
export const LAILA: Img = { src: lailaSrc, w: 864, h: 1152 };
export const KARIM: Img = { src: karimSrc, w: 1315, h: 736 };
export const NADINE: Img = { src: nadineSrc, w: 1024, h: 1024 };
export const ADEL: Img = { src: adelSrc, w: 1290, h: 860 };

const c = (img: Img, x: number, y: number, w: number, h: number): Crop => ({ img, x, y, w, h });

/** Details cut from the pictures, used as photographs and camera stills. */
export const SHOTS = {
  gem: c(COVER, 90, 590, 556, 380),
  gemWide: c(COVER, 0, 540, 736, 560),
  showcase: c(HALL, 30, 50, 830, 760),
  plinth: c(HALL, 430, 460, 230, 200),
  pedestals: c(HALL, 120, 480, 700, 260),
  hall: c(SCENE, 0, 0, 1344, 756),
  hallDoor: c(SCENE, 690, 360, 330, 330),
  // CCTV stills
  cam1: c(SCENE, 600, 300, 560, 420),
  cam2: c(ADEL, 560, 0, 730, 860),
  cam3: c(NADINE, 180, 60, 680, 900),
  cam4: c(ADEL, 0, 0, 1000, 860),
  cam5: c(HALL, 780, 160, 468, 640),
  workbench: c(ADEL, 0, 380, 760, 480),
};
