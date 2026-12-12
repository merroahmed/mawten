import type { CharacterId } from './api';
import { asset } from './asset';

export interface Character {
  id: CharacterId;
  name: { ar: string; en: string };
  role: { ar: string; en: string };
  img: string;
  bg: string;
  accent: string;
  intro: { ar: string; en: string };
  greet: { ar: string; en: string };
}

/** The four companions — the original artwork each on its own background. */
export const CHARACTERS: Record<CharacterId, Character> = {
  mohamed: {
    id: 'mohamed',
    name: { ar: 'ليو', en: 'Leo' },
    role: { ar: 'المستكشف', en: 'The Explorer' },
    img: asset('/characters/mohamed.png'),
    bg: asset('/backgrounds/mohamed.jpg'),
    accent: '#9bd65a',
    intro: {
      ar: 'أنا ليو! بحب أجرّب كل حاجة بإيدي. معايا هنحوّل كل درس لمغامرة صغيرة ونطبّق على طول.',
      en: "I'm Leo! I love trying things hands-on. With me, every lesson becomes a small adventure we practise right away.",
    },
    greet: { ar: 'يلا بينا يا بطل! تحب نبدأ بإيه النهارده؟', en: "Let's go, hero! What do you want to start with today?" },
  },
  omar: {
    id: 'omar',
    name: { ar: 'لومي', en: 'Lumi' },
    role: { ar: 'الحكيم', en: 'The Wise One' },
    img: asset('/characters/omar.png'),
    bg: asset('/backgrounds/omar.png'),
    accent: '#f4c35a',
    intro: {
      ar: 'أنا لومي. بحب أشرح الأفكار خطوة بخطوة وبالأمثلة، وأسألك الأسئلة اللي تخليك تفكر وتفهم بجد.',
      en: "I'm Lumi. I explain ideas step by step with examples, and ask the questions that help you really understand.",
    },
    greet: { ar: 'أهلًا بيك! ها، تحب نبدأ بإيه النهارده؟', en: 'Welcome! So, what would you like to start with today?' },
  },
  sara: {
    id: 'sara',
    name: { ar: 'ميلا', en: 'Mila' },
    role: { ar: 'المنظِّمة', en: 'The Organiser' },
    img: asset('/characters/sara.png'),
    bg: asset('/backgrounds/sara.jpg'),
    accent: '#7fd8ff',
    intro: {
      ar: 'أنا ميلا! شاطرة في التنظيم والتخطيط. هقسّم معاك الأهداف الكبيرة لخطوات صغيرة ونمشي عليها سوا.',
      en: "I'm Mila! I'm great at planning. I'll help you split big goals into small steps and follow them together.",
    },
    greet: { ar: 'جاهز؟ ها، تحب نبدأ بإيه النهارده؟', en: 'Ready? So, what shall we start with today?' },
  },
  salma: {
    id: 'salma',
    name: { ar: 'كنزي', en: 'Kenzy' },
    role: { ar: 'المبدعة', en: 'The Creative' },
    img: asset('/characters/salma.png'),
    bg: asset('/backgrounds/salma.png'),
    accent: '#ff9f7a',
    intro: {
      ar: 'أنا كنزي! بحب التصميم والأفكار الجديدة. معايا هتعبّر عن نفسك وتطلع أحلى حاجة عندك.',
      en: "I'm Kenzy! I love design and new ideas. With me you'll express yourself and bring out your best work.",
    },
    greet: { ar: 'أهلًا يا مبدع! ها، تحب نبدأ بإيه النهارده؟', en: 'Hi, creative! So, what would you like to start with today?' },
  },
};
export const CHARACTER_ORDER: CharacterId[] = ['mohamed', 'omar', 'sara', 'salma'];
