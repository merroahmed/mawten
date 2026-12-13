import type { BoardSource, Finale, InfoCard, Puzzles, Question, Suspect, T, TimelineEvent } from '../../engine/types';
import { BLUE_BOOK, CLOCK, FOUAD, KEY, LIBRARY, MAHMOUD, MANUSCRIPT, MUD, NADER, PASSAGE, RECORDER, REEM, SALMA, SECURITY, SHOTS } from './assets';

const t = (en: string, ar: string): T => ({ en, ar });

export const SUSPECTS: Suspect[] = [
  {
    id: 'fouad',
    name: t('Fouad Murad', 'فؤاد مراد'),
    role: t('Businessman · Yasin\'s brother', 'رجل أعمال · شقيق ياسين'),
    age: 48,
    portrait: FOUAD,
    focus: '50% 25%',
    summary: t('Wants to sell the palace; Yasin refused. Grew up in the house. Says he never left the guest room.', 'يريد بيع القصر ورفض ياسين. نشأ في البيت. يقول إنه لم يغادر غرفة الضيوف.'),
    docId: 's1',
  },
  {
    id: 'salma',
    name: t('Salma Adel', 'سلمى عادل'),
    role: t('Researcher · his assistant', 'باحثة · مساعدته'),
    age: 32,
    portrait: SALMA,
    focus: '50% 28%',
    summary: t('Five years at his side; a quarrel over credit for the research. The last to see him. Knows the manuscript best.', 'خمس سنوات بجانبه، وخلاف على نسب الأبحاث. آخر من رآه. تعرف المخطوطة أكثر من الجميع.'),
    docId: 's2',
  },
  {
    id: 'nader',
    name: t('Nader El-Khatib', 'نادر الخطيب'),
    role: t('Antiques dealer', 'تاجر تحف'),
    age: 55,
    portrait: NADER,
    focus: '50% 25%',
    summary: t('Wants the manuscript at any price. Left at 8:30 — after a talk with the guard.', 'يريد المخطوطة بأي ثمن. غادر 8:30 — بعد حديث مع الحارس.'),
    docId: 's3',
  },
  {
    id: 'mahmoud',
    name: t('Mahmoud Salem', 'محمود سالم'),
    role: t('Guard & caretaker', 'حارس القصر ومسؤول الصيانة'),
    age: 45,
    portrait: MAHMOUD,
    focus: '58% 30%',
    summary: t('Knows the old ways in and out. Got 4,000 pounds in cash a week ago. Says he never left the security room.', 'يعرف المداخل والمخارج القديمة. حصل على 4,000 جنيه نقدًا قبل أسبوع. يقول إنه لم يغادر غرفة الأمن.'),
    docId: 's4',
  },
  {
    id: 'reem',
    name: t('Reem Sherif', 'ريم شريف'),
    role: t('Investigative journalist', 'صحفية استقصائية'),
    age: 29,
    portrait: REEM,
    focus: '50% 28%',
    summary: t('After a scoop on the manuscript. Says she stayed in the reception room — and wrote down what the others did.', 'تبحث عن سبق عن المخطوطة. تقول إنها بقيت في غرفة الاستقبال — ودوّنت ما فعله الآخرون.'),
    docId: 's5',
  },
];

export const INFO_CARDS: InfoCard[] = [
  {
    id: 'e01',
    code: 'E-01',
    ticket: 0,
    pic: KEY,
    title: t('An old brass key', 'مفتاح نحاسي قديم'),
    teaser: t('Found in the guard\'s desk.', 'عُثر عليه في مكتب الحارس.'),
    body: [
      t('Found in a drawer of Mahmoud\'s desk in the security room.', 'عُثر عليه داخل درج مكتب الحارس محمود في غرفة الأمن.'),
      t('There is no proof yet that it opens any door in the palace.', 'لا يوجد إثبات حتى الآن أنه يفتح أي باب في القصر.'),
    ],
  },
  {
    id: 'e02',
    code: 'E-02',
    ticket: 1,
    pic: SHOTS.shelves,
    spin: true,
    title: t('The leaning book', 'الكتاب المائل'),
    teaser: t('Third bookcase, library.', 'الرف الثالث، المكتبة.'),
    body: [
      t('An old book standing at an odd angle on the third bookcase of the library.', 'كتاب قديم موضوع بشكل غير طبيعي على الرف الثالث في المكتبة.'),
      t('Turn it over: the bottom of the spine is worn, as if it had been pulled out and pushed back many times. It is not the book that matters — it is where it stands.', 'قلّبه: أسفل الكعب متآكل، كأنه سُحب وأُعيد مرات كثيرة. ليس الكتاب نفسه هو المهم — بل مكانه.'),
    ],
  },
  {
    id: 'e03',
    code: 'E-03',
    ticket: 2,
    pic: CLOCK,
    title: t('The stopped clock', 'الساعة المتوقفة'),
    teaser: t('Stopped at 8:52 PM.', 'توقفت عند 8:52 مساءً.'),
    body: [
      t('The library wall clock stopped at 8:52 PM.', 'ساعة الحائط في المكتبة توقفت عند 8:52 مساءً.'),
      t('The examination shows a mechanical fault, so its time cannot be relied on to fix the moment of the disappearance.', 'تقرير الفحص يوضح أن بها عطلًا ميكانيكيًا، لذلك لا يمكن الاعتماد على توقيتها لتحديد وقت الاختفاء.'),
    ],
  },
  {
    id: 'e04',
    code: 'E-04',
    ticket: 3,
    pic: MUD,
    title: t('Mud traces', 'آثار طين'),
    teaser: t('In front of the third bookcase.', 'أمام الرف الثالث.'),
    body: [
      t('Traces of mud near the library — on the floor in front of the third bookcase.', 'آثار طين بالقرب من المكتبة — على الأرض أمام الرف الثالث.'),
      t('They match the soil of the back garden. None lead from the door.', 'تتطابق مع تربة الحديقة الخلفية. ولا يأتي أيٌّ منها من ناحية الباب.'),
    ],
  },
  {
    id: 'e05',
    code: 'E-05',
    ticket: 0,
    pic: RECORDER,
    title: t('The recorder', 'جهاز التسجيل'),
    teaser: t('Under the papers on the desk.', 'تحت الأوراق على المكتب.'),
    body: [
      t('A small voice recorder holding a recording of Dr Yasin. It is locked with a code.', 'جهاز صوتي صغير يحتوي على تسجيل للدكتور ياسين. مقفل برمز.'),
      t('The technicians can open it (document 08).', 'يستطيع الفنيون فتحه (المستند 08).'),
    ],
  },
  {
    id: 'e06',
    code: 'E-06',
    ticket: 1,
    pic: { img: MANUSCRIPT, x: 520, y: 20, w: 500, h: 650 },
    title: t('The palace plan', 'مخطط القصر'),
    teaser: t('One wall is too thick.', 'جدار أسمك من اللازم.'),
    body: [
      t('An old map showing that one of the library walls is much thicker than expected.', 'خريطة قديمة توضح أن سمك أحد جدران المكتبة أكبر من المتوقع.'),
      t('That suggests a hidden space behind it.', 'مما يشير إلى وجود مساحة مخفية خلفه.'),
    ],
  },
];

export const BOARD_SOURCES: BoardSource[] = [
  { id: 'p-yasin', kind: 'person', label: t('Dr Yasin Murad', 'د. ياسين مراد'), sub: t('Missing', 'مفقود'), icon: 'note' },
  { id: 'p-fouad', kind: 'person', label: t('Fouad Murad', 'فؤاد مراد'), sub: t('Brother', 'الشقيق'), pic: FOUAD },
  { id: 'p-salma', kind: 'person', label: t('Salma Adel', 'سلمى عادل'), sub: t('Assistant', 'المساعدة'), pic: SALMA },
  { id: 'p-nader', kind: 'person', label: t('Nader El-Khatib', 'نادر الخطيب'), sub: t('Dealer', 'تاجر التحف'), pic: NADER },
  { id: 'p-mahmoud', kind: 'person', label: t('Mahmoud Salem', 'محمود سالم'), sub: t('Guard', 'الحارس'), pic: MAHMOUD },
  { id: 'p-reem', kind: 'person', label: t('Reem Sherif', 'ريم شريف'), sub: t('Journalist', 'الصحفية'), pic: REEM },
  { id: 'p-hassan', kind: 'person', label: t('Hassan Ali', 'حسن علي'), sub: t('Gardener · witness', 'عامل الحديقة · شاهد'), icon: 'note' },

  { id: 'pl-library', kind: 'evidence', label: t('The library', 'المكتبة'), sub: t('Place · locked from inside', 'مكان · مغلق من الداخل'), pic: LIBRARY },
  { id: 'pl-garden', kind: 'evidence', label: t('The old garden door', 'باب الحديقة القديم'), sub: t('Place · back wall', 'مكان · السور الخلفي'), pic: SHOTS.doorway },
  { id: 'pl-security', kind: 'evidence', label: t('The security room', 'غرفة الأمن'), sub: t('Place', 'مكان'), pic: SECURITY },

  { id: 'x-letter', kind: 'evidence', label: t('05 · The letter', '05 · الرسالة'), sub: t('"Some doors need no key"', '«بعض الأبواب لا تحتاج مفتاحًا»'), icon: 'note' },
  { id: 'x-scraps', kind: 'evidence', label: t('06 · Torn scraps', '06 · القصاصات'), sub: t('From the basket', 'من السلة'), icon: 'folder' },
  { id: 'x-manuscript', kind: 'evidence', label: t('07 · Manuscript', '07 · المخطوطة'), sub: t('Map and symbol', 'خريطة ورمز'), pic: MANUSCRIPT },
  { id: 'x-plan', kind: 'evidence', label: t('E-06 · Palace plan', 'E-06 · مخطط القصر'), sub: t('A thick wall', 'جدار سميك'), icon: 'print' },
  { id: 'x-book', kind: 'evidence', label: t('E-02 · Leaning book', 'E-02 · الكتاب المائل'), sub: t('Third bookcase', 'الرف الثالث'), pic: SHOTS.shelves },
  { id: 'x-blue', kind: 'evidence', label: t('The blue book', 'الكتاب الأزرق'), sub: t('Third bookcase', 'الرف الثالث'), pic: BLUE_BOOK },
  { id: 'x-key', kind: 'evidence', label: t('E-01 · Brass key', 'E-01 · المفتاح النحاسي'), sub: t('Guard\'s desk', 'مكتب الحارس'), pic: KEY },
  { id: 'x-clock', kind: 'evidence', label: t('E-03 · Clock 8:52', 'E-03 · الساعة 8:52'), sub: t('Mechanical fault', 'عطل ميكانيكي'), pic: CLOCK },
  { id: 'x-mud', kind: 'evidence', label: t('E-04 · Mud', 'E-04 · الطين'), sub: t('Garden soil', 'تربة الحديقة'), pic: MUD },
  { id: 'x-rec', kind: 'evidence', label: t('E-05 · Recorder', 'E-05 · جهاز التسجيل'), sub: t('38 seconds', '38 ثانية'), pic: RECORDER },
  { id: 'x-dust', kind: 'evidence', label: t('Less dust', 'غبار أقل'), sub: t('Arc behind the bookcase', 'قوس خلف الرف'), icon: 'glass' },
  { id: 'x-money', kind: 'evidence', label: t('4,000 pounds', '4,000 جنيه'), sub: t('Paid to Mahmoud', 'دُفعت لمحمود'), icon: 'card' },
  { id: 'x-passage', kind: 'evidence', label: t('Behind the shelf', 'خلف الرف'), sub: t('Found by you', 'اكتشفته أنت'), pic: PASSAGE },

  { id: 'k-2020', kind: 'event', time: '20:20', label: t('Nader talks with Mahmoud', 'نادر يتحدث مع محمود') },
  { id: 'k-2042', kind: 'event', time: '20:42', label: t('Salma leaves the file', 'سلمى تترك الملف') },
  { id: 'k-2045', kind: 'event', time: '20:45', label: t('Yasin enters the library', 'ياسين يدخل المكتبة') },
  { id: 'k-2048', kind: 'event', time: '20:48', label: t('Back camera and lights cut', 'انقطاع الكاميرا الخلفية والأنوار') },
  { id: 'k-2050', kind: 'event', time: '20:50', label: t('A shadow by the corridor', 'ظل بجوار الممر') },
  { id: 'k-2059', kind: 'event', time: '20:59', label: t('Back camera returns', 'عودة الكاميرا الخلفية') },
  { id: 'k-2118', kind: 'event', time: '21:18', label: t('Fouad goes into the garden', 'فؤاد يخرج إلى الحديقة') },
  { id: 'k-2120', kind: 'event', time: '21:20', label: t('The empty room', 'الغرفة الفارغة') },
];

export const TIMELINE: TimelineEvent[] = [
  { id: 't01', time: '7:20 PM', text: t('Nader El-Khatib arrives', 'وصول نادر الخطيب'), source: t('Entry log · 03', 'سجل الدخول · 03'), kind: 'record' },
  { id: 't02', time: '8:20 PM', text: t('Nader talks with Mahmoud the guard', 'نادر يتحدث مع محمود الحارس'), source: t('CAM-01 · 04', 'CAM-01 · 04'), kind: 'record' },
  { id: 't03', time: '8:30 PM', text: t('Nader leaves the palace', 'نادر يغادر القصر'), source: t('Entry log · 03', 'سجل الدخول · 03'), kind: 'record' },
  { id: 't04', time: '8:42 PM', text: t('Salma leaves a file in front of the library', 'سلمى تترك ملفًا أمام المكتبة'), source: t('CAM-02 · 04', 'CAM-02 · 04'), kind: 'record' },
  { id: 't05', time: '8:45 PM', text: t('Yasin enters the library — according to Salma', 'ياسين يدخل المكتبة — وفقًا لشهادة سلمى'), source: t('Salma\'s statement · S-02', 'أقوال سلمى · S-02'), kind: 'witness' },
  { id: 't06', time: '8:48 PM', text: t('The back camera stops recording', 'توقف الكاميرا الخلفية'), source: t('CAM-06 · 04', 'CAM-06 · 04'), kind: 'record' },
  { id: 't07', time: '8:50 PM', text: t('A shadow near the library corridor', 'ظهور ظل بالقرب من ممر المكتبة'), source: t('CAM-03 · 04', 'CAM-03 · 04'), kind: 'record' },
  { id: 't08', time: '8:52 PM', text: t('The clock stops — because of its fault', 'الساعة تتوقف بسبب عطلها'), source: t('E-03 · LAB', 'E-03 · LAB'), kind: 'note' },
  { id: 't09', time: '8:59 PM', text: t('The back camera works again', 'عودة الكاميرا للعمل'), source: t('CAM-06 · 04', 'CAM-06 · 04'), kind: 'record' },
  { id: 't10', time: '9:15 PM', text: t('Salma comes back to check on Yasin', 'سلمى تعود للاطمئنان على ياسين'), source: t('Salma\'s statement · 02', 'أقوال سلمى · 02'), kind: 'witness' },
  { id: 't11', time: '9:20 PM', text: t('Yasin\'s disappearance is discovered', 'اكتشاف اختفاء ياسين'), source: t('Report · 01 · CAM-02', 'التقرير · 01 · CAM-02'), kind: 'record' },
  { id: 't12', time: '9:30 PM', text: t('Fouad is seen in the garden', 'مشاهدة فؤاد في الحديقة'), source: t('Entry log · 03 · Reem\'s notes', 'سجل الدخول · 03 · ملاحظات ريم'), kind: 'note' },
];

export const QUESTIONS: Question[] = [
  {
    id: 'q1',
    text: t('Whose account of where they were is backed by an independent record?', 'أقوال مَن عن مكانه تدعمها وثيقة مستقلة؟'),
    hint: t('Compare the statements with the gate book (03) and CAM-01.', 'قارن الأقوال بدفتر البوابة (03) وCAM-01.'),
    options: [t('Fouad', 'فؤاد'), t('Mahmoud', 'محمود'), t('Nader — the gate book shows him leaving at 8:30', 'نادر — دفتر البوابة يثبت خروجه 8:30'), t('No one\'s', 'لا أحد')],
    answer: 2,
  },
  {
    id: 'q2',
    text: t('Fouad says he never left the guest room. What shows otherwise?', 'يقول فؤاد إنه لم يغادر غرفة الضيوف. ما الذي يثبت العكس؟'),
    hint: t('Look at CAM-05 and Reem\'s notebook.', 'انظر إلى CAM-05 ودفتر ريم.'),
    options: [t('The stopped clock', 'الساعة المتوقفة'), t('CAM-05 at 9:18 and Reem\'s notes: he went out into the garden', 'CAM-05 الساعة 9:18 وملاحظات ريم: خرج إلى الحديقة'), t('The mud in the library', 'الطين في المكتبة'), t('Nothing — his story holds', 'لا شيء — أقواله متماسكة')],
    answer: 1,
  },
  {
    id: 'q3',
    text: t('Mahmoud says the back camera "came back by itself" at 8:59. What does the engineer\'s note say?', 'يقول محمود إن الكاميرا الخلفية «عادت وحدها» الساعة 8:59. ماذا تقول ملاحظة المهندس؟'),
    hint: t('Read the end of the camera report (04).', 'اقرأ نهاية تقرير الكاميرات (04).'),
    options: [t('It restarts by itself after the storm', 'تعود وحدها بعد العاصفة'), t('It can only be reset by hand, at the panel in the library corridor — so someone went there', 'لا تعود إلا يدويًا من اللوحة في ممر المكتبة — إذن ذهب أحد إلى هناك'), t('It was switched off from the security room', 'أُطفئت من غرفة الأمن'), t('The note does not say', 'الملاحظة لا تذكر شيئًا')],
    answer: 1,
  },
  {
    id: 'q4',
    text: t('Does the camera cut from 8:48 to 8:59 prove that someone was involved?', 'هل يثبت انقطاع الكاميرا من 8:48 إلى 8:59 تورط شخص ما؟'),
    hint: t('What caused it, and what does the note under the cameras say?', 'ما سببه، وماذا تقول الملاحظة أسفل الكاميرات؟'),
    options: [t('Yes — Mahmoud cut it', 'نعم — محمود قطعها'), t('Yes — it was cut so Yasin could leave by the door', 'نعم — قُطعت ليخرج ياسين من الباب'), t('No — the storm tripped the circuit; on its own it proves nothing about anyone', 'لا — العاصفة فصلت الدائرة، ووحدها لا تثبت شيئًا على أحد'), t('Yes — Fouad cut it', 'نعم — فؤاد قطعها')],
    answer: 2,
  },
  {
    id: 'q5',
    text: t('Can the CAM-02 frames tell whether anyone came out through the library door?', 'هل تكشف لقطات CAM-02 إن كان أحد خرج من باب المكتبة؟'),
    hint: t('Read the table of frames in 04.', 'اقرأ جدول اللقطات في 04.'),
    options: [t('No — the camera was off all evening', 'لا — الكاميرا كانت مطفأة طوال المساء'), t('Yes — from 20:52 to 21:14 the door stays closed and no one is in front of it', 'نعم — من 20:52 إلى 21:14 الباب مغلق ولا أحد أمامه'), t('Yes — Salma came out at 21:00', 'نعم — سلمى خرجت 21:00'), t('Yes — Yasin came out at 20:46', 'نعم — ياسين خرج 20:46')],
    answer: 1,
  },
  {
    id: 'q6',
    text: t('Which detail of the manuscript matches something in the library?', 'أي تفصيلة في المخطوطة تطابق شيئًا في المكتبة؟'),
    hint: t('Examine each mark on the manuscript (07), then look at the carvings above the bookcases.', 'افحص كل علامة على المخطوطة (07)، ثم انظر إلى الزخارف فوق الأرفف.'),
    options: [t('The list of rooms', 'قائمة الغرف'), t('The stamp itself', 'الختم نفسه'), t('The sign of three stacked books — carved above the third bookcase', 'رمز الكتب الثلاثة المتراصة — المحفور فوق الرف الثالث'), t('The date', 'التاريخ')],
    answer: 2,
  },
];

export const PUZZLES: Puzzles = {
  scraps: {
    pieces: [
      { id: 'a', text: t('…the old entrance…', '…المدخل القديم…') },
      { id: 'b', text: t('…behind the third shelf…', '…خلف الرف الثالث…') },
      { id: 'c', text: t('…no one sees it from inside…', '…لا يراه أحد من الداخل…') },
    ],
    hint: t('The old entrance is tied to the third shelf of the library.', 'المدخل القديم مرتبط بالرف الثالث في المكتبة.'),
  },
  recorder: {
    seconds: 38,
    audio: 'narration/locked-room/recorder',
    speaker: t('Dr Yasin Murad', 'الدكتور ياسين مراد'),
    lines: [
      { at: 0, text: t('If you have reached this recording, you have most likely found that my disappearance is not what you think.', 'إذا وصلت إلى هذا التسجيل، فغالبًا اكتشفت أن اختفائي ليس كما تظن.') },
      { at: 11, text: t('What happened today was necessary.', 'ما حدث اليوم كان ضروريًا.') },
      { at: 17, text: t('The mark is in the place we always took for mere decoration.', 'العلامة موجودة في المكان الذي اعتبرناه مجرد زينة.') },
      { at: 27, text: t('Remember… the third shelf… and the blue book.', 'تذكر… الرف الثالث… والكتاب الأزرق.') },
    ],
  },
  library: {
    backdrop: LIBRARY,
    open: PASSAGE,
    shelves: [
      {
        label: t('First bookcase — north wall', 'الرف الأول — الحائط الشمالي'),
        ornament: { id: 'o-lion', label: t('Carving: a lion', 'زخرفة: أسد'), note: t('A carved lion\'s head. Solid wood — it does not move.', 'رأس أسد محفور. خشب مصمت — لا يتحرك.') },
        books: [
          { id: 'b11', label: t('Atlas of the Nile', 'أطلس النيل'), note: t('A heavy atlas, full of dust.', 'أطلس ثقيل، يغطيه الغبار.'), color: '#6b3a2a' },
          { id: 'b12', label: t('Letters, 1890–1910', 'رسائل 1890–1910'), note: t('Family letters, tied with string.', 'رسائل عائلية، مربوطة بخيط.'), color: '#3f4a2e' },
          { id: 'b13', label: t('Navy ledger', 'دفتر كحلي'), note: t('Dark blue, almost black: a household account book. Ordinary.', 'أزرق داكن يكاد يكون أسود: دفتر حسابات البيت. عادي.'), color: '#1d2840' },
          { id: 'b14', label: t('Poems', 'دواوين شعر'), note: t('A row of poetry, worn by reading.', 'صف من دواوين الشعر، تآكلت من القراءة.'), color: '#7a5a2a' },
        ],
      },
      {
        label: t('Second bookcase — north wall', 'الرف الثاني — الحائط الشمالي'),
        ornament: { id: 'o-crescent', label: t('Carving: a crescent', 'زخرفة: هلال'), note: t('A crescent and a star. It is glued in place.', 'هلال ونجمة. مثبّت بالغراء.') },
        books: [
          { id: 'b21', label: t('Coins of Alexandria', 'عملات الإسكندرية'), note: t('A catalogue of old coins.', 'كتالوج عملات قديمة.'), color: '#5a2d36' },
          { id: 'b22', label: t('Ships\' logs', 'سجلات السفن'), note: t('Port records from the harbour.', 'سجلات الميناء.'), color: '#45332a' },
          { id: 'b23', label: t('Dictionary', 'معجم'), note: t('A great dictionary. Nothing behind it.', 'معجم ضخم. لا شيء خلفه.'), color: '#2e3a3a' },
          { id: 'b24', label: t('Travel notes', 'مذكرات رحلات'), note: t('Yasin\'s own notebooks from the desert.', 'دفاتر ياسين من رحلات الصحراء.'), color: '#6d4b2b' },
        ],
      },
      {
        label: t('Third bookcase — west wall', 'الرف الثالث — الحائط الغربي'),
        ornament: { id: 'o-books', label: t('Carving: three stacked books', 'زخرفة: ثلاثة كتب متراصة'), note: t('Three books carved one on another — the sign from the manuscript. The wood around it is polished by fingers.', 'ثلاثة كتب محفورة فوق بعضها — رمز المخطوطة. الخشب حوله مصقول من أثر الأصابع.') },
        books: [
          { id: 'b31', label: t('History of the palace', 'تاريخ القصر'), note: t('A history of Palm Palace. Ordinary.', 'تاريخ قصر النخيل. عادي.'), color: '#5b3424' },
          { id: 'b32', label: t('The leaning book', 'الكتاب المائل'), note: t('It leans, worn at the bottom. Behind it, a strip of wood free of dust — but nothing to grip.', 'مائل، ومتآكل من أسفل. خلفه شريط من الخشب بلا غبار — لكن لا شيء يُمسك.'), color: '#4c3b25', tilt: true },
          { id: 'b33', label: t('The blue book', 'الكتاب الأزرق'), note: t('Bright blue, with gold scrolls. It is fixed to something behind it: it will not slide out freely.', 'أزرق لامع بزخارف ذهبية. مثبّت بشيء خلفه: لا يخرج بسهولة.'), color: '#1f4f8f' },
          { id: 'b34', label: t('Old law', 'قوانين قديمة'), note: t('Bound law reports.', 'مجلدات قوانين.'), color: '#3b2a2a' },
        ],
      },
    ],
    steps: ['o-books', 'b33'],
    early: {
      b33: t('The blue book moves a finger\'s width, then stops — something still holds it. "The mark is in the place we took for decoration…"', 'يتحرك الكتاب الأزرق قدر إصبع ثم يتوقف — شيء ما يمسكه. «العلامة في المكان الذي اعتبرناه زينة…»'),
    },
    hints: [
      t('The torn note and the recording both point to one bookcase.', 'القصاصات والتسجيل يشيران إلى رف واحد.'),
      t('The manuscript\'s sign — three stacked books — is carved somewhere in this room. Press it.', 'رمز المخطوطة — ثلاثة كتب متراصة — محفور في مكان ما في هذه الغرفة. اضغط عليه.'),
      t('After the carving, pull the book the recording names.', 'بعد الزخرفة، اسحب الكتاب الذي يذكره التسجيل.'),
    ],
    done: t('A click inside the wall. The third bookcase moves, slowly, on hidden hinges — and behind it, stone steps go down into the dark.', 'صوت طقطقة داخل الجدار. يتحرك الرف الثالث ببطء على مفصّلات خفية — وخلفه درجات حجرية تنزل في الظلام.'),
  },
};

export const FINALE: Finale = {
  intro: t('Three questions stand between you and the truth. Answer only what the evidence can carry.', 'ثلاثة أسئلة تفصلك عن الحقيقة. أجب فقط بما تستطيع الأدلة أن تحمله.'),
  questions: [
    {
      id: 'where',
      text: t('Where did Dr Yasin go?', 'أين ذهب الدكتور ياسين؟'),
      options: [
        { id: 'door', label: t('He left through the main door.', 'غادر من الباب الرئيسي.') },
        { id: 'hid', label: t('He hid somewhere inside the library.', 'اختبأ داخل المكتبة.') },
        { id: 'passage', label: t('He used a secret passage behind the third shelf.', 'استخدم ممرًا سريًا خلف الرف الثالث.') },
        { id: 'unknown', label: t('There is not enough evidence to say.', 'لا توجد أدلة كافية لتحديد ذلك.') },
      ],
    },
    {
      id: 'who',
      many: true,
      min: 1,
      text: t('Who knew that an old way in existed?', 'من كان يعرف بوجود مدخل أو ممر قديم؟'),
      help: t('Choose everyone the evidence shows knew of it — and only them. Knowing is not the same as taking part.', 'اختر كل من تُثبت الأدلة أنه كان يعرف — وهم فقط. المعرفة ليست مشاركة.'),
      options: [
        { id: 'yasin', label: t('Dr Yasin himself', 'الدكتور ياسين نفسه') },
        { id: 'fouad', label: t('Fouad Murad', 'فؤاد مراد') },
        { id: 'salma', label: t('Salma Adel', 'سلمى عادل') },
        { id: 'nader', label: t('Nader El-Khatib', 'نادر الخطيب') },
        { id: 'mahmoud', label: t('Mahmoud Salem', 'محمود سالم') },
        { id: 'reem', label: t('Reem Sherif', 'ريم شريف') },
      ],
    },
    {
      id: 'proof',
      many: true,
      min: 3,
      text: t('What proves the passage exists?', 'ما الأدلة التي تثبت وجود الممر؟'),
      help: t('Choose at least three. Evidence that proves nothing about the passage counts against you.', 'اختر ثلاثة على الأقل. الدليل الذي لا يثبت شيئًا عن الممر يُحسب ضدك.'),
      options: [
        { id: 'plan', label: t('The palace plan (E-06)', 'مخطط القصر (E-06)') },
        { id: 'wall', label: t('The thick wall behind the library', 'اختلاف سمك الجدار خلف المكتبة') },
        { id: 'scraps', label: t('The torn scraps (06)', 'قصاصات الورق (06)') },
        { id: 'blue', label: t('The blue book and the carving', 'الكتاب الأزرق والزخرفة') },
        { id: 'mud', label: t('The mud traces (E-04)', 'آثار الطين (E-04)') },
        { id: 'rec', label: t('The voice recording (08)', 'التسجيل الصوتي (08)') },
        { id: 'witness', label: t('The gardener\'s statement (W-01)', 'شهادة عامل الحديقة (W-01)') },
        { id: 'dust', label: t('Less dust behind the third shelf', 'الغبار الأقل خلف الرف الثالث') },
        { id: 'clock', label: t('The clock stopped at 8:52', 'الساعة المتوقفة عند 8:52') },
        { id: 'camera', label: t('The camera cut 8:48–8:59', 'انقطاع الكاميرا 8:48–8:59') },
        { id: 'money', label: t('Mahmoud\'s 4,000 pounds', 'مبلغ محمود 4,000 جنيه') },
        { id: 'fouad', label: t('Fouad\'s trip to the garden', 'خروج فؤاد إلى الحديقة') },
      ],
    },
  ],
};

