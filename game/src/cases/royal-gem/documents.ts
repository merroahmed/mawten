// The case file of "The Missing Royal Gem". Every fact here has to stay in step
// with the timeline, the questions and solution.ts.
import type { Block, CaseDoc, T } from '../../engine/types';
import { ADEL, KARIM, LAILA, NADINE, SAMEH, SHOTS, HALL, COVER } from './assets';
import { FORMS, PAPER } from '../../assets';

const t = (en: string, ar: string): T => ({ en, ar });
const f = (k: [string, string], v: [string, string]): [T, T] => [t(...k), t(...v)];

export const DOC_GROUPS: T[] = [
  t('I · The scene', 'أولًا · مكان الحادث'),
  t('II · The people', 'ثانيًا · الأشخاص'),
  t('III · The records', 'ثالثًا · السجلات'),
  t('IV · Messages & laboratory', 'رابعًا · المراسلات والمعمل'),
];

const AM = (x: string) => t(`${x} AM`, `${x} ص`);
const PM = (x: string) => t(`${x} PM`, `${x} م`);

function profile(o: {
  id: string;
  n: number;
  name: [string, string];
  age: number;
  job: [string, string];
  portrait: CaseDoc['portrait'];
  duties: [string, string][];
  access: [string, string];
  motive: [string, string];
  statement: [string, string];
  note?: [string, string];
}): CaseDoc {
  const blocks: Block[] = [
    {
      type: 'fields',
      rows: [
        f(['Name', 'الاسم'], o.name),
        f(['Age', 'العمر'], [`${o.age}`, `${o.age} سنة`]),
        f(['Position', 'الوظيفة'], o.job),
        f(['Access', 'الصلاحيات'], o.access),
      ],
    },
    { type: 'heading', text: t('Duties', 'المهام') },
    { type: 'list', items: o.duties.map((d) => t(...d)) },
    { type: 'heading', text: t('Possible motive', 'الدافع المحتمل') },
    { type: 'p', text: t(...o.motive) },
    { type: 'heading', text: t('Official statement', 'التصريح الرسمي') },
    { type: 'handwritten', text: t(...o.statement) },
  ];
  if (o.note) blocks.push({ type: 'note', text: t(...o.note) });
  blocks.push({ type: 'stamp', text: t('UNDER INVESTIGATION', 'قيد التحقيق'), tone: 'blue' });
  return {
    id: o.id,
    number: `S-0${o.n}`,
    group: 1,
    title: t(`Suspect file — ${o.name[0]}`, `ملف المشتبه به — ${o.name[1]}`),
    code: t(`M-002/S-0${o.n} · Personnel & interview file`, `M-002/S-0${o.n} · ملف الموظف والاستجواب`),
    thumb: o.portrait!,
    portrait: o.portrait,
    blocks,
  };
}

export const DOCUMENTS: CaseDoc[] = [
  // ── I · The scene ──────────────────────────────────────────
  {
    id: 'd01',
    number: '01',
    group: 0,
    title: t('Theft discovery report', 'تقرير اكتشاف السرقة'),
    code: t('Report M-002/01 · Royal Museum of Antiquities', 'التقرير رقم M-002/01 · المتحف الملكي للآثار'),
    thumb: SHOTS.showcase,
    blocks: [
      {
        type: 'fields',
        rows: [
          f(['Report no.', 'رقم التقرير'], ['M-002/01', 'M-002/01']),
          f(['Written by', 'محرر التقرير'], ['Mona Abdel Rahman — Royal Hall supervisor', 'منى عبد الرحمن — مسؤولة القاعة الملكية']),
          f(['Date', 'التاريخ'], ['18 November 2026', '18 نوفمبر 2026']),
          f(['Written at', 'وقت تحرير التقرير'], ['8:40 AM', '8:40 صباحًا']),
          f(['Missing item', 'القطعة المفقودة'], ['The King\'s Eye — gold, set with a dark blue stone (case DISPLAY-ROYAL-04)', 'جوهرة «عين الملك» — ذهب مرصّع بحجر أزرق داكن (الصندوق DISPLAY-ROYAL-04)']),
        ],
      },
      {
        type: 'p',
        text: t(
          'At 8:15 AM exactly I entered the Royal Hall for the daily check before visitors arrive. I noticed that the display case of the King\'s Eye was empty, although the display cushion was in its correct place.',
          'في تمام الساعة 8:15 صباحًا، دخلتُ القاعة الملكية لإجراء الفحص اليومي قبل استقبال الزوار. لاحظتُ أن صندوق عرض جوهرة «عين الملك» فارغ، رغم أن وسادة العرض كانت في موضعها الصحيح.',
        ),
      },
      { type: 'p', text: t('I informed the museum director and the head of security at once.', 'قمتُ بإبلاغ مدير المتحف ومسؤول الأمن فورًا.') },
      { type: 'heading', text: t('Examination of the case', 'عند فحص الصندوق') },
      {
        type: 'list',
        items: [
          t('The outer glass is intact.', 'الزجاج الخارجي سليم.'),
          t('There are no marks of breaking.', 'لا توجد آثار كسر.'),
          t('The electronic lock works.', 'القفل الإلكتروني يعمل.'),
          t('The system showed no alarm during the night.', 'لم يُظهر النظام أي إنذار خلال فترة الليل.'),
          t('The jewel was not found in the hall or in the restoration room.', 'لم يتم العثور على الجوهرة في القاعة أو في غرفة الترميم.'),
        ],
      },
      {
        type: 'note',
        text: t(
          'Note: the hall supervisor confirms she saw the jewel inside the case the evening before, at about 6:40 PM, during her last round before leaving.',
          'ملاحظة: تؤكد مسؤولة القاعة أنها شاهدت الجوهرة داخل الصندوق في الليلة السابقة، حوالي الساعة 6:40 مساءً، أثناء جولتها الأخيرة قبل مغادرتها.',
        ),
      },
      { type: 'stamp', text: t('THEFT REPORTED · 18/11/2026', 'تم الإبلاغ · 18/11/2026') },
    ],
  },
  {
    id: 'sc',
    number: 'SC',
    group: 0,
    title: t('The scene — the Royal Hall', 'مكان الجريمة — القاعة الملكية'),
    code: t('Scene examination · morning of 18 November', 'معاينة المكان · صباح 18 نوفمبر'),
    thumb: SHOTS.pedestals,
    blocks: [
      { type: 'photo', pic: HALL, caption: t('The "Treasures of the Kings" showcases, Royal Hall.', 'صناديق عرض «كنوز الملوك» في القاعة الملكية.'), wide: true },
      { type: 'heading', text: t('Layout of the hall', 'تخطيط القاعة') },
      {
        type: 'list',
        items: [
          t('Glass case DISPLAY-ROYAL-04 in the middle of the hall, on a stone base.', 'صندوق العرض الزجاجي DISPLAY-ROYAL-04 في منتصف القاعة، فوق قاعدة حجرية.'),
          t('Inside: a blue display cushion — empty.', 'بداخله: وسادة عرض زرقاء — فارغة.'),
          t('Main electronic door (card reader), opening on the hall corridor.', 'الباب الإلكتروني الرئيسي (قارئ بطاقات)، يفتح على ممر القاعة.'),
          t('Cameras: one inside the hall, others in the corridors and at the gates.', 'كاميرات مراقبة: واحدة داخل القاعة، وأخرى في الممرات وعند البوابات.'),
          t('Behind the hall: a small office with the case control panel.', 'خلف القاعة: مكتب صغير به لوحة التحكم في الصناديق.'),
          t('A side door leading to the restoration room.', 'باب جانبي يؤدي إلى غرفة الترميم.'),
        ],
      },
      { type: 'photo', pic: SHOTS.plinth, caption: t('Edge of the display base, photographed under raking light.', 'حافة قاعدة العرض، مصوّرة تحت إضاءة جانبية.') },
      { type: 'heading', text: t('Investigator\'s notes', 'ملاحظات المحقق') },
      {
        type: 'list',
        items: [
          t('The case is intact.', 'الصندوق سليم.'),
          t('The lock works.', 'القفل يعمل.'),
          t('The jewel is not there.', 'لا توجد الجوهرة.'),
          t('No alarm was recorded.', 'لا يوجد إنذار مسجّل.'),
          t('A little blue powder on the edge of the display base.', 'يوجد مسحوق أزرق صغير على حافة قاعدة العرض.'),
          t('The door to the restoration room was locked when the theft was discovered.', 'باب غرفة الترميم كان مغلقًا عند اكتشاف السرقة.'),
        ],
      },
      { type: 'handwritten', text: t('No forcing, no alarm… whoever did this did not need to break anything.', 'لا كسر، لا إنذار… من فعلها لم يكن بحاجة إلى كسر أي شيء.') },
    ],
  },

  // ── II · The people ────────────────────────────────────────
  profile({
    id: 's1',
    n: 1,
    name: ['Dr Sameh Nader', 'دكتور سامح نادر'],
    age: 52,
    job: ['Museum director', 'مدير المتحف'],
    portrait: SAMEH,
    access: ['Approves the opening of display cases · supervises all staff', 'يعتمد فتح صناديق العرض · يشرف على جميع الموظفين'],
    duties: [
      ['Runs the museum and its collections.', 'مسؤول عن إدارة المتحف والمقتنيات.'],
      ['Signs off maintenance requests for display cases.', 'يعتمد طلبات صيانة صناديق العرض.'],
      ['Supervises the staff and the exhibition schedule.', 'يشرف على الموظفين وجدول المعرض.'],
    ],
    motive: [
      'Heavy personal debts. Bank records show unusual transfers in his account over the last two months; he has not yet explained them.',
      'يعاني من ديون مالية كبيرة، وظهرت تحويلات مالية غير معتادة في حسابه خلال الشهرين الماضيين، ولم يقدّم لها تفسيرًا بعد.',
    ],
    statement: ['"I left the museum at half past six in the evening and never came back."', '«غادرتُ المتحف الساعة السادسة والنصف مساءً ولم أعد إليه بعد ذلك.»'],
  }),
  profile({
    id: 's2',
    n: 2,
    name: ['Laila Mansour', 'ليلى منصور'],
    age: 34,
    job: ['Archaeologist', 'عالمة آثار'],
    portrait: LAILA,
    access: ['Research laboratory · examines pieces before display', 'معمل الأبحاث · تفحص القطع قبل عرضها'],
    duties: [
      ['Studies and documents the King\'s Eye.', 'مسؤولة عن دراسة الجوهرة وتوثيقها.'],
      ['Was the last researcher to examine the jewel before it went on display.', 'كانت آخر باحثة فحصت الجوهرة قبل عرضها.'],
      ['Took the official documentation photographs.', 'التقطت صور التوثيق الرسمية.'],
    ],
    motive: [
      'She objected to putting the jewel on display and asked for it to be moved to a safer store room. The management refused.',
      'اعترضت على عرض الجوهرة، وطلبت نقلها إلى مخزن أكثر أمانًا، لكن الإدارة رفضت.',
    ],
    statement: ['"I left the museum at half past five."', '«غادرتُ المتحف الساعة الخامسة والنصف مساءً.»'],
  }),
  profile({
    id: 's3',
    n: 3,
    name: ['Karim Fouad', 'كريم فؤاد'],
    age: 29,
    job: ['Head of security', 'مسؤول الأمن'],
    portrait: KARIM,
    access: ['Control room · cameras, entry system and alarms', 'غرفة المراقبة · الكاميرات ونظام الدخول والإنذار'],
    duties: [
      ['Watches the cameras.', 'مراقبة الكاميرات.'],
      ['Runs the entry-card system and the alarms.', 'إدارة نظام بطاقات الدخول والإنذار.'],
      ['Knows the schedule of the protection system.', 'يعرف مواعيد عمل نظام الحماية.'],
    ],
    motive: ['He has debts and recently asked the management for a salary advance.', 'لديه ديون مالية، وسبق أن طلب سلفة من الإدارة.'],
    statement: ['"I was in the security room. I never went into the Royal Hall."', '«كنتُ في غرفة الأمن، ولم أدخل القاعة الملكية.»'],
  }),
  profile({
    id: 's4',
    n: 4,
    name: ['Nadine Sherif', 'نادين شريف'],
    age: 31,
    job: ['Exhibition organiser', 'منظمة المعرض'],
    portrait: NADINE,
    access: ['Temporary pass to every exhibition hall', 'تصريح دخول مؤقت لجميع قاعات المعرض'],
    duties: [
      ['Prepares the exhibition and arranges the pieces.', 'تجهيز المعرض وترتيب القطع.'],
      ['Keeps the opening schedule.', 'متابعة مواعيد الافتتاح.'],
      ['Hands the finished hall over to the management.', 'تسليم القاعة جاهزة للإدارة.'],
    ],
    motive: ['She risked losing her job because the exhibition was running late.', 'كانت معرّضة لخسارة وظيفتها بسبب تأخر تجهيز المعرض.'],
    statement: ['"I left the hall at half past seven."', '«غادرتُ القاعة الساعة السابعة والنصف مساءً.»'],
  }),
  profile({
    id: 's5',
    n: 5,
    name: ['Adel Roshdy', 'عادل رشدي'],
    age: 43,
    job: ['Restoration technician', 'فني ترميم'],
    portrait: ADEL,
    access: ['Official maintenance permit · restoration room', 'تصريح صيانة رسمي · غرفة الترميم'],
    duties: [
      ['Maintains the display cases.', 'صيانة صناديق العرض.'],
      ['Prepares the pieces for display.', 'تجهيز القطع الأثرية للعرض.'],
      ['Checked the jewel\'s case before the opening.', 'قام بفحص صندوق الجوهرة قبل افتتاح المعرض.'],
    ],
    motive: ['A money dispute with the management: his fees are months overdue.', 'لديه خلاف مالي مع الإدارة بسبب تأخر مستحقاته.'],
    statement: ['"I finished my work and left the museum before half past six."', '«انتهيتُ من عملي وغادرتُ المتحف قبل الساعة السادسة والنصف.»'],
  }),
  {
    id: 'd02',
    number: '02',
    group: 1,
    title: t('Statements of the suspects', 'أقوال المشتبه بهم'),
    code: t('M-002/02 · Interviews of 18 November', 'M-002/02 · استجوابات 18 نوفمبر'),
    thumb: PAPER.blankSilhouette,
    blocks: [
      { type: 'heading', text: t('Dr Sameh Nader — museum director', 'دكتور سامح نادر — مدير المتحف') },
      {
        type: 'transcript',
        who: { q: t('Detective', 'المحقق'), a: t('Sameh', 'سامح') },
        lines: [
          { q: true, text: t('When did you leave the museum yesterday?', 'متى غادرت المتحف أمس؟') },
          { text: t('I left at half past six in the evening. I was very tired and went straight home. I did not come back.', 'غادرتُ المتحف الساعة السادسة والنصف مساءً. كنتُ مرهقًا جدًا وذهبتُ إلى المنزل مباشرة. لم أعد إلى المتحف.') },
        ],
      },
      { type: 'heading', text: t('Laila Mansour — archaeologist', 'ليلى منصور — عالمة آثار') },
      {
        type: 'transcript',
        who: { q: t('Detective', 'المحقق'), a: t('Laila', 'ليلى') },
        lines: [
          { q: true, text: t('Where were you yesterday afternoon?', 'أين كنتِ بعد ظهر أمس؟') },
          { text: t('In the research laboratory until half past five. I did not touch the jewel after the official examination. I had asked for it to be moved to the store room, but the management said no.', 'كنتُ في معمل الأبحاث حتى الساعة الخامسة والنصف. لم ألمس الجوهرة بعد انتهاء الفحص الرسمي. كنتُ قد طلبتُ نقلها إلى المخزن، لكن الإدارة رفضت.') },
        ],
      },
      { type: 'heading', text: t('Karim Fouad — head of security', 'كريم فؤاد — مسؤول الأمن') },
      {
        type: 'transcript',
        who: { q: t('Detective', 'المحقق'), a: t('Karim', 'كريم') },
        lines: [
          { q: true, text: t('What did you see on the cameras?', 'ماذا رأيت على الكاميرات؟') },
          { text: t('I was in the security room watching the cameras. The system worked normally all night, and I saw no unusual movement.', 'كنتُ في غرفة الأمن أراقب الكاميرات. النظام كان يعمل بصورة طبيعية طوال الليل، ولم ألاحظ أي حركة غير عادية.') },
        ],
      },
      { type: 'heading', text: t('Nadine Sherif — exhibition organiser', 'نادين شريف — منظمة المعرض') },
      {
        type: 'transcript',
        who: { q: t('Detective', 'المحقق'), a: t('Nadine', 'نادين') },
        lines: [
          { q: true, text: t('What were you doing in the hall?', 'ماذا كنتِ تفعلين في القاعة؟') },
          { text: t('I was going over the layout of the exhibition. I left the hall at about half past seven. I saw Adel in the corridor carrying his tool bag.', 'كنتُ أراجع ترتيب المعرض. غادرتُ القاعة في حدود السابعة والنصف مساءً. رأيتُ عادل في الممر وهو يحمل حقيبة أدواته.') },
        ],
      },
      { type: 'heading', text: t('Adel Roshdy — restoration technician', 'عادل رشدي — فني ترميم') },
      {
        type: 'transcript',
        who: { q: t('Detective', 'المحقق'), a: t('Adel', 'عادل') },
        lines: [
          { q: true, text: t('When did you finish with the display case?', 'متى انتهيت من صندوق العرض؟') },
          { text: t('I finished checking the case before half past six. I did not go back to the hall after that, and I left the museum at my usual time.', 'انتهيتُ من فحص صندوق العرض قبل السادسة والنصف. لم أعد إلى القاعة بعد ذلك، وغادرتُ المتحف في موعدي المعتاد.') },
        ],
      },
      {
        type: 'note',
        text: t(
          'Investigator\'s note: Nadine\'s statement and Adel\'s do not agree on how late he was still in the museum.',
          'ملاحظة المحقق: هناك اختلاف بين شهادة نادين وشهادة عادل حول موعد انتهاء وجوده في المتحف.',
        ),
      },
    ],
  },
  {
    id: 'w01',
    number: 'W-01',
    group: 1,
    title: t('Additional witness — Mahmoud Hassan', 'شاهد إضافي — محمود حسن'),
    code: t('Cleaner · statement taken 18 November 2026, 11:20 AM', 'عامل نظافة · وقت أخذ الإفادة 18 نوفمبر 2026 – 11:20 صباحًا'),
    thumb: FORMS.evidenceEnvelope,
    blocks: [
      {
        type: 'fields',
        rows: [
          f(['Name', 'الاسم'], ['Mahmoud Hassan', 'محمود حسن']),
          f(['Position', 'الوظيفة'], ['Cleaner', 'عامل نظافة']),
          f(['Statement taken', 'وقت أخذ الإفادة'], ['18 November 2026 — 11:20 AM', '18 نوفمبر 2026 – 11:20 صباحًا']),
        ],
      },
      {
        type: 'handwritten',
        text: t(
          '"The night of the exhibition I was cleaning the corridor near the restoration room. I saw Adel coming out of the room with his tool bag. I was surprised he was still there, so I asked him if he was still working. He told me he was taking the tools back to the store and leaving straight away. After that I saw him going out through the museum gate."',
          '«كنت بنضّف الممر القريب من غرفة الترميم ليلة المعرض. شُفت عادل خارج من الغرفة ومعاه حقيبة الأدوات. استغربت إنه لسه موجود، فسألته إذا كان لسه بيشتغل. قال لي إنه بيرجّع الأدوات للمخزن ونازل على طول. بعد كده شُفته خارج من بوابة المتحف.»',
        ),
      },
      { type: 'stamp', text: t('SIGNED BY THE WITNESS', 'موقّع من الشاهد'), tone: 'blue' },
    ],
  },

  // ── III · The records ──────────────────────────────────────
  {
    id: 'd03',
    number: '03',
    group: 2,
    title: t('Entry and exit log', 'سجل الدخول والخروج'),
    code: t('M-002/03 · Card readers, 17 November 2026', 'M-002/03 · قارئات البطاقات، 17 نوفمبر 2026'),
    thumb: FORMS.caseFiles,
    blocks: [
      {
        type: 'table',
        head: [t('Employee', 'الموظف'), t('Entered museum', 'دخول المتحف'), t('Entered Royal Hall', 'دخول القاعة الملكية'), t('Left museum', 'خروج المتحف')],
        rows: [
          [t('Sameh Nader', 'سامح نادر'), AM('8:05'), AM('9:10'), PM('6:32')],
          [t('Laila Mansour', 'ليلى منصور'), AM('8:20'), AM('11:15'), PM('5:38')],
          [t('Karim Fouad', 'كريم فؤاد'), AM('7:45'), t('not recorded', 'غير مسجّل'), PM('8:30')],
          [t('Nadine Sherif', 'نادين شريف'), AM('9:00'), PM('7:12'), PM('7:46')],
          [t('Adel Roshdy', 'عادل رشدي'), AM('10:10'), PM('6:48'), PM('8:02')],
        ],
      },
      { type: 'heading', text: t('Notes', 'ملاحظات') },
      {
        type: 'list',
        items: [
          t('No entry into the hall is recorded after 7:20 PM.', 'لا يوجد دخول مسجّل للقاعة بعد الساعة 7:20 مساءً.'),
          t('Adel\'s card was used at the hall door at 6:48 PM.', 'بطاقة عادل استُخدمت في القاعة الساعة 6:48 مساءً.'),
          t('Adel left the museum at 8:02 PM — not at 6:30 as he said.', 'خرج عادل الساعة 8:02 مساءً، وليس 6:30 كما قال.'),
          t('Karim\'s card never recorded an entry into the hall.', 'بطاقة كريم لم تسجّل دخول القاعة.'),
        ],
      },
    ],
  },
  {
    id: 'd04',
    number: '04',
    group: 2,
    title: t('Surveillance cameras', 'كاميرات المراقبة'),
    code: t('M-002/04 · Stills from the recordings of 17 November', 'M-002/04 · لقطات من تسجيلات 17 نوفمبر'),
    thumb: SHOTS.cam3,
    blocks: [
      { type: 'cctv', cam: 'CAM-01', date: '17-11-2026', time: '18:25', pic: SHOTS.cam1, place: t('Museum entrance', 'مدخل المتحف'), text: t('Sameh leaves the building.', 'سامح يغادر المبنى.') },
      { type: 'cctv', cam: 'CAM-02', date: '17-11-2026', time: '18:52', pic: SHOTS.cam2, place: t('Hall corridor', 'ممر القاعة'), text: t('Adel goes in carrying a tool bag.', 'عادل يدخل حاملًا حقيبة أدوات.') },
      { type: 'cctv', cam: 'CAM-03', date: '17-11-2026', time: '19:18', pic: SHOTS.cam3, place: t('Hall corridor', 'ممر القاعة'), text: t('Nadine leaves the area.', 'نادين تغادر المنطقة.') },
      { type: 'cctv', cam: 'CAM-04', date: '17-11-2026', time: '19:54', pic: SHOTS.cam4, place: t('Restoration room corridor', 'ممر غرفة الترميم'), text: t('Adel comes out carrying the same bag.', 'عادل يخرج حاملًا الحقيبة نفسها.') },
      { type: 'cctv', cam: 'CAM-05', date: '17-11-2026', time: '20:02', pic: SHOTS.cam5, place: t('Exit gate', 'بوابة الخروج'), text: t('Adel leaves the museum.', 'عادل يغادر المتحف.') },
      {
        type: 'note',
        text: t(
          'Technical note: the cameras worked normally, but the camera inside the hall does not show the inside of the case: the lighting reflects on the glass.',
          'ملاحظة فنية: الكاميرات تعمل بصورة طبيعية، لكن كاميرا داخل القاعة لا تُظهر تفاصيل الصندوق من الداخل بسبب انعكاس الإضاءة على الزجاج.',
        ),
      },
    ],
  },
  {
    id: 'd05',
    number: '05',
    group: 2,
    title: t('Protection system report', 'تقرير نظام الحماية'),
    code: t('M-002/05 · Device DISPLAY-ROYAL-04', 'M-002/05 · رقم الجهاز DISPLAY-ROYAL-04'),
    thumb: FORMS.caseFiles,
    classified: true,
    blocks: [
      {
        type: 'table',
        mono: true,
        head: [t('Time', 'الوقت'), t('System event', 'حدث النظام')],
        rows: [
          [PM('6:45'), t('Maintenance permit activated', 'تفعيل تصريح الصيانة')],
          [PM('6:50'), t('Case switched to maintenance mode', 'تحويل الصندوق إلى وضع الصيانة')],
          [PM('7:06'), t('Case lock opened', 'فتح قفل صندوق العرض')],
          [PM('7:13'), t('Case locked again', 'إعادة إغلاق الصندوق')],
          [PM('7:20'), t('Maintenance mode ended', 'إنهاء وضع الصيانة')],
          [t('7:20 PM → 8:15 AM', '7:20 م ← 8:15 ص'), t('No opening attempts recorded', 'لا توجد محاولات فتح مسجّلة')],
        ],
      },
      { type: 'heading', text: t('Technical information', 'المعلومات الفنية') },
      {
        type: 'list',
        items: [
          t('Maintenance mode lets the case be opened without setting off the alarm.', 'وضع الصيانة يسمح بفتح الصندوق دون تشغيل الإنذار.'),
          t('Switching it on needs the permit of an authorised employee.', 'تفعيل الوضع يحتاج تصريح موظف معتمد.'),
          t('The permit used is linked to the account of restoration technician Adel Roshdy.', 'التصريح المستخدم مرتبط بحساب فني الترميم عادل رشدي.'),
          t('No power failure and no hacking attempt was recorded.', 'لا يوجد عطل كهربائي أو محاولة اختراق مسجّلة.'),
        ],
      },
    ],
  },
  {
    id: 'd06',
    number: '06',
    group: 2,
    title: t('Restoration work log', 'سجل أعمال الترميم'),
    code: t('M-002/06 · Technician: Adel Roshdy · 17 November 2026', 'M-002/06 · الفني: عادل رشدي · 17 نوفمبر 2026'),
    thumb: SHOTS.workbench,
    blocks: [
      {
        type: 'table',
        head: [t('Time', 'الوقت'), t('Task', 'العمل')],
        rows: [
          [PM('4:30'), t('Examined the blue display base', 'فحص قاعدة العرض الزرقاء')],
          [PM('5:05'), t('Prepared the maintenance tools', 'تجهيز أدوات الصيانة')],
          [PM('5:40'), t('Tested the lock system', 'اختبار نظام القفل')],
          [PM('6:10'), t('Asked for an official maintenance permit', 'طلب تصريح صيانة رسمي')],
          [PM('6:45'), t('Permit received', 'استلام التصريح')],
          [PM('6:50'), t('Maintenance started', 'بدء الصيانة')],
          [PM('7:20'), t('Maintenance recorded as finished', 'تسجيل انتهاء الصيانة')],
        ],
      },
      { type: 'heading', text: t('Tools', 'الأدوات') },
      {
        type: 'list',
        ordered: true,
        items: [
          t('Precision multi-bit screwdriver', 'مفك دقيق متعدد الرؤوس'),
          t('Metal tweezers', 'ملقط معدني'),
          t('Restoration gloves', 'قفازات ترميم'),
          t('Tin of blue powder', 'عبوة مسحوق أزرق'),
          t('Tool bag, padded inside', 'حقيبة أدوات مبطّنة من الداخل'),
        ],
      },
      { type: 'heading', text: t('Notes', 'ملاحظات') },
      {
        type: 'list',
        items: [
          t('The blue powder was used while preparing the display base.', 'تم استخدام المسحوق الأزرق أثناء تجهيز قاعدة العرض.'),
          t('A small amount of it is on the edge of the case.', 'توجد كمية صغيرة منه على حافة الصندوق.'),
          t('The technician\'s bag was not searched when he left.', 'لم يتم فحص محتويات حقيبة الفني عند خروجه.'),
          t('Adel wrote that he used only the tweezers and the screwdriver.', 'عادل سجّل أنه استخدم الملقط والمفك فقط.'),
        ],
      },
    ],
  },

  // ── IV · Messages & laboratory ─────────────────────────────
  {
    id: 'd07',
    number: '07',
    group: 3,
    title: t('Messages and correspondence', 'الرسائل والمراسلات'),
    code: t('M-002/07 · Museum mail server, 16–17 November', 'M-002/07 · خادم بريد المتحف، 16–17 نوفمبر'),
    thumb: PAPER.blankSilhouette,
    blocks: [
      {
        type: 'email',
        from: 'Adel Roshdy <a.roshdy@royalmuseum.eg>',
        to: 'Dr Sameh Nader <s.nader@royalmuseum.eg>',
        date: '16/11/2026 · 10:15',
        subject: t('Overdue payment', 'تأخير المستحقات المالية'),
        body: t(
          'Please review my overdue payments. I have finished all the restoration work requested, and I need the amount settled before the end of the month.',
          'أرجو مراجعة مستحقاتي المالية المتأخرة. لقد انتهيتُ من جميع أعمال الترميم المطلوبة، وأحتاج إلى تسوية المبلغ قبل نهاية الشهر.',
        ),
      },
      {
        type: 'email',
        from: 'Laila Mansour <l.mansour@royalmuseum.eg>',
        to: 'Museum management <admin@royalmuseum.eg>',
        date: '17/11/2026 · 14:30',
        subject: t('Notes on the jewel\'s case', 'ملاحظات حول صندوق الجوهرة'),
        body: t(
          'I recommend checking the inner display base again before the opening: during the last examination I noticed a slight difference in the way the piece is fixed.',
          'أوصي بإعادة فحص قاعدة العرض الداخلية قبل افتتاح المعرض؛ فقد لاحظتُ اختلافًا بسيطًا في طريقة تثبيت القطعة أثناء الفحص الأخير.',
        ),
      },
      {
        type: 'email',
        from: 'Nadine Sherif <n.sherif@royalmuseum.eg>',
        to: 'Adel Roshdy <a.roshdy@royalmuseum.eg>',
        date: '17/11/2026 · 17:55',
        subject: t('Hall ready?', 'انتهاء تجهيز القاعة'),
        body: t(
          'Have you finished checking the case? I need to hand the hall over to the management before eight tonight.',
          'هل انتهيتَ من فحص الصندوق؟ أحتاج إلى تسليم القاعة للإدارة قبل الثامنة مساءً.',
        ),
      },
      {
        type: 'email',
        from: 'Adel Roshdy <a.roshdy@royalmuseum.eg>',
        to: 'Nadine Sherif <n.sherif@royalmuseum.eg>',
        date: '17/11/2026 · 18:03',
        subject: t('Re: Hall ready?', 'Re: انتهاء تجهيز القاعة'),
        body: t('Yes, I have finished everything. The case is ready and there is no problem at all.', 'نعم، انتهيتُ من كل شيء، والصندوق جاهز ولا توجد أي مشكلة.'),
      },
      {
        type: 'note',
        text: t(
          'Investigator\'s note: according to the system log, this reply was sent before maintenance mode was switched on and before the case was opened.',
          'ملاحظة المحقق: الرسالة أُرسلت قبل تفعيل وضع الصيانة وقبل فتح الصندوق حسب السجل.',
        ),
      },
    ],
  },
  {
    id: 'lab',
    number: 'LAB',
    group: 3,
    title: t('Forensic examination', 'ملف الفحص الفني'),
    code: t('Report LAB-M002 · Criminal laboratory', 'التقرير رقم LAB-M002 · المعمل الجنائي'),
    thumb: COVER,
    classified: true,
    sealed: {
      needs: { docs: ['sc', 'd06'], cards: 4 },
      request: t('Request the forensic examination', 'اطلب الفحص الفني'),
      why: t(
        'The laboratory examines the traces from the scene once the detective has collected the first evidence: read the scene examination and the restoration log, and examine the evidence cards.',
        'يفحص المعمل آثار مكان الحادث بعد أن يجمع المحقق الأدلة الأولية: اقرأ معاينة المكان وسجل أعمال الترميم، وافحص كروت الأدلة.',
      ),
    },
    blocks: [
      {
        type: 'fields',
        rows: [
          f(['Report no.', 'رقم التقرير'], ['LAB-M002', 'LAB-M002']),
          f(['Samples', 'العينات'], ['Powder from the case edge · base cover · tool bag fibres · stone from the restoration drawer', 'مسحوق حافة الصندوق · غطاء القاعدة · ألياف من الحقيبة · حجر من درج الترميم']),
        ],
      },
      { type: 'heading', text: t('Findings', 'النتائج') },
      {
        type: 'list',
        ordered: true,
        items: [
          t('The blue powder on the case matches the sample of powder in the restoration tools.', 'خصائص المسحوق الأزرق الموجود على الصندوق تتطابق مع عينة المسحوق الموجودة في أدوات الترميم.'),
          t('The mark inside the base cover matches the shape of the precision screwdriver bit in Adel\'s bag.', 'العلامة على الجزء الداخلي من غطاء القاعدة تتطابق مع شكل رأس المفك الدقيق الموجود في حقيبة عادل.'),
          t('Fibres of the display-base fabric were found inside the bag.', 'توجد ألياف من قماش قاعدة العرض داخل الحقيبة.'),
          t('The blue stone found in the restoration drawer is not the original jewel.', 'الحجر الأزرق الموجود في درج الترميم ليس الجوهرة الأصلية.'),
          t('The official documentation photo shows a small distinctive mark on the back of the jewel; the replacement stone does not have it.', 'صورة التوثيق الرسمية تُظهر علامة خلفية مميزة لا توجد في الحجر البديل.'),
        ],
      },
      {
        type: 'p',
        text: t(
          'Conclusion: there is physical evidence linking the restoration bag and Adel\'s tools to the opening of the display case and the handling of its contents.',
          'النتيجة: توجد أدلة مادية تربط حقيبة الترميم وأدوات عادل بعملية فتح صندوق العرض والتعامل مع محتوياته.',
        ),
      },
      { type: 'stamp', text: t('LABORATORY — CERTIFIED', 'المعمل الجنائي — معتمد') },
    ],
  },
];
