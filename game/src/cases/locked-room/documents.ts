// The case file of "The Secret of the Locked Room". Every fact here has to stay in
// step with the timeline, the questions, the puzzles and solution.ts.
//
// Times that the brief left open and are fixed here (see the case README note in index.ts):
//   - The corridor lights and the back-wing camera share one old circuit. The storm trips it at 8:48;
//     it can only be reset by hand at the panel in the library corridor, and the recorder then needs
//     about eight minutes: back at 8:59. The shadow at 8:50 is near that panel.
//   - The library door is watched by CAM-02, an old camera that keeps one frame every two minutes.
//   - The door was opened at 9:20 by lifting it off its hinges (the pins are on the corridor side),
//     which is why there is no mark of forcing.
import type { Block, CaseDoc, T } from '../../engine/types';
import { FIREPLACE, FOUAD, GARDEN, MAHMOUD, MANUSCRIPT, NADER, RECORDER, REEM, SALMA, SECURITY, SHOTS, STUDY, MUD, CLOCK } from './assets';

const t = (en: string, ar: string): T => ({ en, ar });
const f = (k: [string, string], v: [string, string]): [T, T] => [t(...k), t(...v)];

export const DOC_GROUPS: T[] = [
  t('I · The locked room', 'أولًا · الغرفة المغلقة'),
  t('II · The people', 'ثانيًا · الأشخاص'),
  t('III · Records & cameras', 'ثالثًا · السجلات والكاميرات'),
  t('IV · Yasin\'s papers & the laboratory', 'رابعًا · أوراق ياسين والمعمل'),
];

const PM = (x: string) => t(`${x} PM`, `${x} م`);

function profile(o: {
  id: string;
  n: number;
  name: [string, string];
  age: number;
  job: [string, string];
  relation: [string, string];
  portrait: CaseDoc['portrait'];
  motive: [string, string];
  statement: [string, string];
  known: [string, string];
  extra?: Block[];
  note?: [string, string];
}): CaseDoc {
  const blocks: Block[] = [
    {
      type: 'fields',
      rows: [
        f(['Name', 'الاسم'], o.name),
        f(['Age', 'العمر'], [`${o.age}`, `${o.age} سنة`]),
        f(['Occupation', 'الوظيفة'], o.job),
        f(['Relation to Dr Yasin', 'العلاقة بالدكتور ياسين'], o.relation),
      ],
    },
    { type: 'heading', text: t('Possible motive', 'الدافع المحتمل') },
    { type: 'p', text: t(...o.motive) },
    { type: 'heading', text: t('Statement (summary)', 'الأقوال (ملخص)') },
    { type: 'handwritten', text: t(...o.statement) },
    { type: 'heading', text: t('What is known', 'معلومة مهمة') },
    { type: 'p', text: t(...o.known) },
    ...(o.extra ?? []),
  ];
  if (o.note) blocks.push({ type: 'note', text: t(...o.note) });
  blocks.push({ type: 'stamp', text: t('PERSON OF INTEREST', 'محل اهتمام التحقيق'), tone: 'blue' });
  return {
    id: o.id,
    number: `S-0${o.n}`,
    group: 1,
    title: t(`File — ${o.name[0]}`, `ملف — ${o.name[1]}`),
    code: t(`M-003/S-0${o.n} · Person file`, `M-003/S-0${o.n} · ملف شخص`),
    thumb: o.portrait!,
    portrait: o.portrait,
    blocks,
  };
}

export const DOCUMENTS: CaseDoc[] = [
  // ── I · The locked room ─────────────────────────────────────
  {
    id: 'd01',
    number: '01',
    group: 0,
    title: t('Disappearance report', 'تقرير الاختفاء'),
    code: t('Report CASE-M003-01 · Palm Palace, Alexandria', 'التقرير CASE-M003-01 · قصر النخيل، الإسكندرية'),
    thumb: SHOTS.desk,
    blocks: [
      {
        type: 'fields',
        rows: [
          f(['Report no.', 'رقم التقرير'], ['CASE-M003-01', 'CASE-M003-01']),
          f(['Written by', 'المحرر'], ['Captain Omar Farid', 'النقيب عمر فريد']),
          f(['Date', 'التاريخ'], ['7 December 2026', '7 ديسمبر 2026']),
          f(['Written at', 'وقت التحرير'], ['10:05 PM', '10:05 مساءً']),
          f(['Missing person', 'الشخص المفقود'], ['Dr Yasin Murad — historian, manuscript researcher', 'الدكتور ياسين مراد — مؤرخ وباحث في المخطوطات']),
          f(['Discovered', 'وقت الاكتشاف'], ['9:20 PM', '9:20 مساءً']),
        ],
      },
      {
        type: 'p',
        text: t(
          'A report was received of the disappearance of Dr Yasin Murad from his private library at Palm Palace. According to those present, he entered the library at about 8:45 PM and asked not to be disturbed. At 9:15 PM his assistant knocked and got no answer. The door was locked from the inside, with the bolt drawn and the key turned in the lock.',
          'تم الإبلاغ عن اختفاء الدكتور ياسين مراد من مكتبته الخاصة بقصر النخيل. وفقًا للحاضرين، دخل المكتبة حوالي الساعة 8:45 مساءً وطلب عدم إزعاجه. في الساعة 9:15 مساءً طرقت مساعدته الباب ولم تتلقَّ ردًا. كان الباب مغلقًا من الداخل، والمزلاج مسحوبًا، والمفتاح مُدارًا في القفل.',
        ),
      },
      {
        type: 'p',
        text: t(
          'At 9:20 PM the palace guard lifted the old door off its hinges, whose pins are on the corridor side. The room was empty.',
          'في الساعة 9:20 مساءً رفع حارس القصر الباب القديم عن مفصّلاته، ومساميرها من جهة الممر. كانت الغرفة فارغة.',
        ),
      },
      { type: 'heading', text: t('Found in the library', 'عُثر في المكتبة على') },
      {
        type: 'list',
        items: [
          t('Dr Yasin\'s phone.', 'هاتف الدكتور ياسين.'),
          t('His reading glasses.', 'نظارته الطبية.'),
          t('A cup of coffee, half full, cold.', 'فنجان قهوة نصف ممتلئ، بارد.'),
          t('A sheet of paper written by hand.', 'ورقة مكتوبة بخط اليد.'),
          t('Torn scraps of paper in the waste basket.', 'قصاصات ورق ممزقة في سلة المهملات.'),
          t('An old book leaning at an angle on a shelf.', 'كتاب قديم موضوع بشكل مائل على الرف.'),
        ],
      },
      {
        type: 'p',
        text: t('No clear sign of violence or of forced entry was found on the door or the windows.', 'لم يتم العثور على أي علامات واضحة للعنف أو الاقتحام على الباب أو النوافذ.'),
      },
      { type: 'stamp', text: t('MISSING PERSON · 07/12/2026', 'بلاغ اختفاء · 07/12/2026') },
    ],
  },
  {
    id: 'sc',
    number: 'SC',
    group: 0,
    title: t('The scene — Yasin\'s library', 'المعاينة — مكتبة ياسين'),
    code: t('Scene examination · 7 December, 10:30 PM', 'معاينة المكان · 7 ديسمبر، 10:30 مساءً'),
    thumb: SHOTS.shelves,
    blocks: [
      { type: 'photo', pic: FIREPLACE, caption: t('Dr Yasin\'s desk by the fireplace, as it was found.', 'مكتب الدكتور ياسين بجوار المدفأة، كما وُجد.'), wide: true },
      { type: 'heading', text: t('Layout of the library', 'تخطيط المكتبة') },
      {
        type: 'list',
        items: [
          t('One oak door onto the library corridor — the only way in. Bolt drawn from the inside.', 'باب واحد من خشب البلوط يطل على ممر المكتبة — المدخل الوحيد. المزلاج مسحوب من الداخل.'),
          t('Two tall windows facing the street, shut and latched. Iron bars outside.', 'نافذتان طويلتان على الشارع، مغلقتان بالمزلاج. وعليهما قضبان حديدية من الخارج.'),
          t('Three main bookcases: two on the north wall, the third alone on the west wall.', 'ثلاثة أرفف رئيسية: اثنان على الحائط الشمالي، والثالث وحده على الحائط الغربي.'),
          t('Above each bookcase, a carved wooden ornament.', 'فوق كل رف زخرفة خشبية محفورة.'),
          t('A fireplace and the desk between the two windows.', 'مدفأة، والمكتب بين النافذتين.'),
        ],
      },
      { type: 'heading', text: t('Investigator\'s notes', 'ملاحظات المحقق') },
      {
        type: 'list',
        items: [
          t('No one is hiding in the room: the cupboards and the space under the desk were searched.', 'لا يوجد أحد مختبئ في الغرفة: فُتّشت الخزائن والمساحة أسفل المكتب.'),
          t('On the third bookcase, one old book leans at an angle, as if pulled and pushed back.', 'على الرف الثالث، كتاب قديم مائل، كأنه سُحب ثم أُعيد.'),
          t('Traces of mud on the floor in front of the third bookcase. None between the door and the desk.', 'آثار طين على الأرض أمام الرف الثالث. لا شيء بين الباب والمكتب.'),
          t('The wall clock has stopped at 8:52.', 'ساعة الحائط متوقفة عند 8:52.'),
          t('A small recording device under the papers on the desk. It asks for a code.', 'جهاز تسجيل صغير تحت الأوراق على المكتب. يطلب رمزًا للفتح.'),
        ],
      },
      { type: 'photo', pic: SHOTS.coffee, caption: t('The coffee cup, half full. The coffee was cold when the room was opened.', 'فنجان القهوة نصف ممتلئ. كانت القهوة باردة عند فتح الغرفة.') },
      { type: 'note', text: t('A room locked from the inside, with no one in it. Either someone lies about the door — or there is another way out.', 'غرفة مغلقة من الداخل ولا أحد بداخلها. إمّا أن أحدًا يكذب بشأن الباب — أو أن هناك طريقًا آخر للخروج.') },
    ],
  },

  // ── II · The people ─────────────────────────────────────────
  profile({
    id: 's1',
    n: 1,
    name: ['Fouad Murad', 'فؤاد مراد'],
    age: 48,
    job: ['Businessman', 'رجل أعمال'],
    relation: ['Dr Yasin\'s brother', 'شقيق الدكتور ياسين'],
    portrait: FOUAD,
    motive: ['A long family quarrel about selling the palace. Yasin refused to sell; Fouad has a buyer.', 'خلاف عائلي قديم حول بيع القصر. رفض ياسين البيع، ولدى فؤاد مشترٍ جاهز.'],
    statement: ['"I was in the guest room all evening, on the phone for work. I never went into the library. I heard the noise at the door and came."', '«كنت في غرفة الضيوف طوال المساء، على الهاتف في أمور العمل. لم أدخل المكتبة. سمعت الضجة عند الباب فجئت.»'],
    known: ['He grew up in the palace and knew much of it as a child — "every corner", in his words, "forty years ago".', 'نشأ في القصر وكان يعرف أجزاء كثيرة منه منذ طفولته — «كل ركن» على حد قوله، «قبل أربعين عامًا».'],
  }),
  profile({
    id: 's2',
    n: 2,
    name: ['Salma Adel', 'سلمى عادل'],
    age: 32,
    job: ['Researcher — Dr Yasin\'s assistant', 'باحثة — مساعدة الدكتور ياسين'],
    relation: ['Has worked with him for five years', 'عملت معه خمس سنوات'],
    portrait: SALMA,
    motive: ['A dispute over credit: parts of the manuscript research are hers, but only his name is on them.', 'خلاف على نسب الأبحاث: أجزاء من بحث المخطوطة من عملها، لكن اسمه وحده عليها.'],
    statement: ['"I was in the archive room. I went to the library once, at 8:42, to hand him a file — he wasn\'t there yet, so I left it by the door. A few minutes later I saw him come down the corridor, pick it up and lock himself in."', '«كنت في غرفة الأرشيف. ذهبت إلى المكتبة مرة واحدة، الساعة 8:42، لأسلّمه ملفًا — لم يكن قد وصل بعد، فتركته أمام الباب. بعد دقائق رأيته يأتي من الممر، يأخذه، ويغلق على نفسه.»'],
    known: ['She knows the manuscript better than anyone present. Lately, she says, Yasin told her its secret was "closer than anyone thinks".', 'تعرف تفاصيل المخطوطة أكثر من أي شخص موجود. تقول إن ياسين قال لها مؤخرًا إن سرّها «أقرب مما يظن أحد».'],
  }),
  profile({
    id: 's3',
    n: 3,
    name: ['Nader El-Khatib', 'نادر الخطيب'],
    age: 55,
    job: ['Dealer in antiques and rare collections', 'تاجر تحف ومقتنيات نادرة'],
    relation: ['Wants to buy the manuscript', 'مهتم بشراء المخطوطة'],
    portrait: NADER,
    motive: ['To get the manuscript, one way or another. Yasin turned down his offer twice.', 'الحصول على المخطوطة بأي طريقة. رفض ياسين عرضه مرتين.'],
    statement: ['"I came to make a last offer. He said no. I left at 8:30 — the gate will show it. Before I went I asked the guard about my car, nothing more."', '«جئت لأقدّم عرضًا أخيرًا. رفض. غادرت الساعة 8:30 — البوابة تثبت ذلك. قبل أن أخرج سألت الحارس عن سيارتي، لا أكثر.»'],
    known: ['He was seen talking with the palace guard before he left.', 'شوهد يتحدث مع حارس القصر قبل مغادرته.'],
  }),
  profile({
    id: 's4',
    n: 4,
    name: ['Mahmoud Salem', 'محمود سالم'],
    age: 45,
    job: ['Palace guard and caretaker', 'حارس القصر ومسؤول الصيانة'],
    relation: ['Has worked at the palace for years', 'يعمل في القصر منذ سنوات'],
    portrait: MAHMOUD,
    motive: ['He received an unexplained sum of money a week ago: 4,000 pounds, paid in cash.', 'حصل على مبلغ مالي مجهول قبل أسبوع: 4,000 جنيه نقدًا.'],
    statement: ['"I was in the security room the whole time, watching the screens. The back camera went off at 8:48 — the storm — and came back by itself at 8:59. Nader asked me if the house had old storerooms; I told him no. The money is a private matter."', '«كنت في غرفة الأمن طوال الوقت أراقب الشاشات. الكاميرا الخلفية انطفأت الساعة 8:48 — بسبب العاصفة — ثم عادت وحدها الساعة 8:59. نادر سألني إن كان في البيت مخازن قديمة؛ قلت له لا. أما المال فأمر خاص.»'],
    known: ['He knows the palace\'s old ways in and out better than anyone living there.', 'يعرف المداخل والمخارج القديمة للقصر أكثر من أي شخص يعيش فيه.'],
    extra: [{ type: 'photo', pic: SECURITY, caption: t('The security room, where Mahmoud says he spent the evening.', 'غرفة الأمن، حيث يقول محمود إنه قضى المساء.') }],
  }),
  profile({
    id: 's5',
    n: 5,
    name: ['Reem Sherif', 'ريم شريف'],
    age: 29,
    job: ['Investigative journalist', 'صحفية استقصائية'],
    relation: ['Was trying to get an exclusive interview', 'كانت تحاول الحصول على مقابلة حصرية'],
    portrait: REEM,
    motive: ['A scoop about the manuscript. Yasin kept putting her off.', 'سبق صحفي عن المخطوطة. كان ياسين يؤجّلها باستمرار.'],
    statement: ['"I was in the reception room, writing. I never went into the library. I keep notes on everything — it\'s my job."', '«كنت في غرفة الاستقبال أكتب. لم أدخل المكتبة. أدوّن ملاحظات عن كل شيء — هذا عملي.»'],
    known: ['She kept notes on what the others did. She handed this page of her notebook to the police:', 'كانت تسجّل ملاحظات عن تصرفات الموجودين. سلّمت هذه الصفحة من دفترها للشرطة:'],
    extra: [
      {
        type: 'handwritten',
        text: t(
          '8:40 — S. carries a blue file toward the library corridor.\n8:48 — lights die in the corridor. Storm?\n8:51 — lights back. Someone walked past the reception door toward the library wing just before. Couldn\'t see who.\n9:18 — F. goes out to the garden, no coat, phone to his ear.\n9:30 — F. in the garden again, with a torch.',
          '8:40 — س. تحمل ملفًا أزرق نحو ممر المكتبة.\n8:48 — انطفأت أنوار الممر. العاصفة؟\n8:51 — عادت الأنوار. قبلها مرّ أحد أمام باب الاستقبال نحو جناح المكتبة. لم أرَ من.\n9:18 — ف. يخرج إلى الحديقة، بلا معطف، والهاتف على أذنه.\n9:30 — ف. في الحديقة مرة أخرى، ومعه كشّاف.',
        ),
      },
    ],
  }),
  {
    id: 'd02',
    number: '02',
    group: 1,
    title: t('Statements compared', 'مقارنة الأقوال'),
    code: t('CASE-M003-02 · Interviews, night of 7 December', 'CASE-M003-02 · الاستجوابات، ليلة 7 ديسمبر'),
    thumb: SHOTS.desk,
    blocks: [
      { type: 'p', text: t('Each person was interviewed separately between 10:00 and 11:30 PM. Their answers to the same three questions:', 'استُجوب كل شخص على حدة بين 10:00 و11:30 مساءً. وهذه إجاباتهم عن الأسئلة الثلاثة نفسها:') },
      {
        type: 'table',
        head: [t('Person', 'الشخص'), t('Where were you 8:45–9:20?', 'أين كنت بين 8:45 و9:20؟'), t('Did you go near the library?', 'هل اقتربت من المكتبة؟'), t('Did you leave the house?', 'هل خرجت من البيت؟')],
        rows: [
          [t('Fouad', 'فؤاد'), t('Guest room, on the phone', 'غرفة الضيوف، على الهاتف'), t('No', 'لا'), t('No', 'لا')],
          [t('Salma', 'سلمى'), t('Archive room', 'غرفة الأرشيف'), t('Once, 8:42, with a file', 'مرة واحدة، 8:42، بملف'), t('No', 'لا')],
          [t('Nader', 'نادر'), t('Gone — left 8:30', 'غادر — الساعة 8:30'), t('No', 'لا'), t('Yes, 8:30', 'نعم، 8:30')],
          [t('Mahmoud', 'محمود'), t('Security room, the whole time', 'غرفة الأمن، طوال الوقت'), t('No', 'لا'), t('No', 'لا')],
          [t('Reem', 'ريم'), t('Reception room', 'غرفة الاستقبال'), t('No', 'لا'), t('No', 'لا')],
        ],
      },
      { type: 'heading', text: t('Mahmoud, asked about his talk with Nader', 'محمود، عند سؤاله عن حديثه مع نادر') },
      { type: 'handwritten', text: t('"He wanted to know if the palace had old storerooms — places where the family kept papers in the old days. I said there were none."', '«كان يريد أن يعرف إن كان في القصر مخازن قديمة — أماكن كانت العائلة تحفظ فيها الأوراق زمان. قلت له لا يوجد.»') },
      { type: 'heading', text: t('Salma, asked when she came back', 'سلمى، عند سؤالها متى عادت') },
      { type: 'handwritten', text: t('"At 9:15 I knocked to see if he wanted dinner. Nothing. I called Mahmoud on the house phone."', '«في 9:15 طرقت الباب لأسأله إن كان يريد العشاء. لا رد. اتصلت بمحمود على هاتف البيت.»') },
      { type: 'note', text: t('Compare each answer with the cameras (04), the entry log (03) and Reem\'s notebook (S-05). Not every difference is a crime — but each one needs an explanation.', 'قارن كل إجابة بالكاميرات (04) وسجل الدخول (03) ودفتر ريم (S-05). ليس كل اختلاف جريمة — لكن كل اختلاف يحتاج تفسيرًا.') },
    ],
  },
  {
    id: 'w01',
    number: 'W-01',
    group: 1,
    title: t('Witness — Hassan Ali, gardener', 'شاهد — حسن علي، عامل الحديقة'),
    code: t('CASE-M003/W-01 · Statement, 11:40 PM', 'CASE-M003/W-01 · أقوال، 11:40 مساءً'),
    thumb: SHOTS.doorway,
    blocks: [
      {
        type: 'fields',
        rows: [
          f(['Name', 'الاسم'], ['Hassan Ali', 'حسن علي']),
          f(['Occupation', 'الوظيفة'], ['Gardener at Palm Palace', 'عامل الحديقة في قصر النخيل']),
          f(['Not a suspect', 'الصفة'], ['Witness', 'شاهد']),
        ],
      },
      {
        type: 'handwritten',
        text: t(
          '"I was working in the back garden, and I noticed a small wooden door by the wall, all covered with plants. I had never seen that door open before. That same night I saw fresh mud near it, but I didn\'t see who made it. One more thing — last week I saw Mahmoud working at that wall with his tools. He told me it was nothing."',
          '«كنت بشتغل في الحديقة الخلفية، ولاحظت باب خشب صغير عند السور، كان متغطي بالنباتات. الباب ده عمري ما شفته مفتوح قبل كده. وفي نفس الليلة لاحظت آثار طين جديدة بالقرب منه، لكن ما شوفتش مين عملها. وحاجة كمان — الأسبوع اللي فات شفت محمود شغال عند السور ده بعدّته. قال لي مفيش حاجة.»',
        ),
      },
      { type: 'photo', pic: GARDEN, caption: t('The old door in the back-garden wall.', 'الباب القديم في سور الحديقة الخلفية.'), wide: true },
    ],
  },

  // ── III · Records & cameras ─────────────────────────────────
  {
    id: 'd03',
    number: '03',
    group: 2,
    title: t('Entry and exit log', 'سجل الدخول والخروج'),
    code: t('CASE-M003-03 · Gate book and guard\'s rounds', 'CASE-M003-03 · دفتر البوابة وجولات الحراسة'),
    thumb: SHOTS.monitors,
    blocks: [
      {
        type: 'table',
        head: [t('Name', 'الاسم'), t('Arrived', 'وقت الدخول'), t('Last seen', 'آخر مكان شوهد فيه'), t('Left', 'وقت المغادرة')],
        rows: [
          [t('Fouad Murad', 'فؤاد مراد'), PM('6:10'), t('9:30 PM — back garden', '9:30 م — الحديقة الخلفية'), t('Did not leave', 'لم يغادر')],
          [t('Salma Adel', 'سلمى عادل'), PM('7:00'), t('9:15 PM — library corridor', '9:15 م — ممر المكتبة'), t('Did not leave', 'لم يغادر')],
          [t('Nader El-Khatib', 'نادر الخطيب'), PM('7:20'), t('8:30 PM — main gate', '8:30 م — البوابة الرئيسية'), PM('8:30')],
          [t('Mahmoud Salem', 'محمود سالم'), PM('4:00'), t('10:00 PM — security room', '10:00 م — غرفة الأمن'), t('Did not leave', 'لم يغادر')],
          [t('Reem Sherif', 'ريم شريف'), PM('7:40'), t('9:00 PM — reception room', '9:00 م — غرفة الاستقبال'), t('Did not leave', 'لم يغادر')],
        ],
      },
      {
        type: 'note',
        text: t(
          'These times come from the gate book and the guard\'s notes on his rounds. "Last seen" is the last time a person was noted — not proof of where they were at every moment.',
          'هذه الأوقات مأخوذة من دفتر البوابة وملاحظات الحارس في جولاته. «آخر مكان شوهد فيه» هو آخر مرة دُوّن فيها الشخص — وليس إثباتًا لمكانه في كل لحظة.',
        ),
      },
      { type: 'p', text: t('The main gate is the only way out of the grounds that is in use. It was locked at 8:31 PM after Nader left, and not opened again that night.', 'البوابة الرئيسية هي المخرج المستخدم الوحيد من أرض القصر. أُغلقت الساعة 8:31 مساءً بعد خروج نادر، ولم تُفتح مرة أخرى تلك الليلة.') },
    ],
  },
  {
    id: 'd04',
    number: '04',
    group: 2,
    title: t('Camera recordings', 'تسجيلات كاميرات المراقبة'),
    code: t('CASE-M003-04 · Palace CCTV, 7 December', 'CASE-M003-04 · كاميرات القصر، 7 ديسمبر'),
    thumb: SHOTS.cam3,
    classified: true,
    blocks: [
      { type: 'cctv', cam: 'CAM-01', date: '07-12-2026', time: '20:20:14', place: t('Entrance hall, by the main gate', 'بهو المدخل، بجوار البوابة'), text: t('Nader talks with Mahmoud the guard for about four minutes.', 'نادر يتحدث مع محمود الحارس نحو أربع دقائق.'), pic: SHOTS.cam1 },
      { type: 'cctv', cam: 'CAM-02', date: '07-12-2026', time: '20:42:06', place: t('Library corridor, facing the library door', 'ممر المكتبة، مقابل باب المكتبة'), text: t('Salma leaves a file in front of the library door. (This old camera keeps one frame every two minutes.)', 'سلمى تترك ملفًا أمام باب المكتبة. (هذه الكاميرا القديمة تحفظ لقطة واحدة كل دقيقتين.)'), pic: SHOTS.cam2 },
      { type: 'cctv', cam: 'CAM-03', date: '07-12-2026', time: '20:50:33', place: t('Far end of the library corridor, by the service stairs', 'نهاية ممر المكتبة، بجوار سلم الخدمة'), text: t('The shadow of a person near the library corridor, in very low light. The face cannot be seen.', 'ظل شخص بالقرب من ممر المكتبة، في إضاءة ضعيفة جدًا. لا يظهر الوجه.'), pic: SHOTS.cam3 },
      { type: 'cctv', cam: 'CAM-04', date: '07-12-2026', time: '21:05:00', place: t('Back garden', 'الحديقة الخلفية'), text: t('No clear movement in the garden.', 'لا توجد حركة واضحة في الحديقة.'), pic: SHOTS.cam4 },
      { type: 'cctv', cam: 'CAM-05', date: '07-12-2026', time: '21:18:40', place: t('Terrace door onto the garden', 'باب التراس على الحديقة'), text: t('Fouad goes out into the garden, then comes back a few minutes later (21:23).', 'فؤاد يخرج إلى الحديقة، ثم يعود بعد عدة دقائق (21:23).'), pic: SHOTS.cam5 },
      { type: 'cctv', cam: 'CAM-06', date: '07-12-2026', time: '20:48 – 20:59', place: t('Back wing, along the garden wall', 'الجناح الخلفي، بمحاذاة سور الحديقة'), text: t('Recording stopped: temporary power cut.', 'توقف التسجيل بسبب انقطاع مؤقت.'), pic: SHOTS.cam6, lost: true },
      { type: 'heading', text: t('CAM-02 — the frames around the door', 'CAM-02 — اللقطات حول الباب') },
      {
        type: 'table',
        mono: true,
        head: [t('Frame', 'اللقطة'), t('What it shows', 'ما تظهره')],
        rows: [
          ['20:42', t('Salma puts a file down by the door.', 'سلمى تضع ملفًا بجوار الباب.')],
          ['20:44', t('The file on the floor. Corridor empty.', 'الملف على الأرض. الممر فارغ.')],
          ['20:46', t('The file is gone. Door closed.', 'الملف اختفى. الباب مغلق.')],
          ['20:48 – 20:50', t('Dark — corridor lights off.', 'مظلم — أنوار الممر مطفأة.')],
          ['20:52 – 21:14', t('Door closed. No one in front of it.', 'الباب مغلق. لا أحد أمامه.')],
          ['21:16', t('Salma at the door, knocking.', 'سلمى عند الباب تطرق.')],
          ['21:20', t('Salma and Mahmoud lift the door away.', 'سلمى ومحمود يرفعان الباب.')],
        ],
        highlight: [2, 4],
      },
      { type: 'heading', text: t('Security engineer\'s note', 'ملاحظة مهندس الأمن') },
      {
        type: 'p',
        text: t(
          'The back-wing camera (CAM-06) and the corridor lights are on the same old circuit. When it trips, it can only be reset by hand, at the electrical panel at the end of the library corridor. After a reset, the recorder needs about eight minutes to start again. It cannot come back on by itself.',
          'كاميرا الجناح الخلفي (CAM-06) وأنوار الممر على دائرة كهربائية قديمة واحدة. إذا فصلت، لا يمكن إعادتها إلا يدويًا من اللوحة الكهربائية في نهاية ممر المكتبة. وبعد إعادة التشغيل يحتاج جهاز التسجيل نحو ثماني دقائق ليعمل من جديد. لا يمكن أن تعود وحدها.',
        ),
      },
      { type: 'note', text: t('The cut matches the storm. On its own it does not show who was where, or that anyone was involved.', 'الانقطاع يتوافق مع العاصفة. وحده لا يثبت من كان أين، ولا تورط أي شخص.') },
    ],
  },

  // ── IV · Yasin's papers & the laboratory ────────────────────
  {
    id: 'd05',
    number: '05',
    group: 3,
    title: t('The mysterious letter', 'الرسالة الغامضة'),
    code: t('CASE-M003-05 · Found on the desk', 'CASE-M003-05 · وُجدت على المكتب'),
    thumb: SHOTS.desk,
    blocks: [
      { type: 'p', text: t('Two sheets in Dr Yasin\'s handwriting were on the desk. The first, on top:', 'كانت على المكتب ورقتان بخط الدكتور ياسين. الأولى، في الأعلى:') },
      { type: 'handwritten', text: t('"If I disappear, do not look for me where you saw me last."', '«إذا اختفيت، لا تبحثوا عني في المكان الذي رأيتموني فيه آخر مرة.»') },
      { type: 'p', text: t('The second, on old paper, folded underneath:', 'والثانية، على ورق قديم، مطوية أسفلها:') },
      {
        type: 'handwritten',
        text: t(
          '"The truth is not in the manuscript itself.\nWhat you are looking for is in a place no one thought to look inside.\nDo not trust everything you see — some doors need no key."',
          '«الحقيقة ليست في المخطوطة نفسها.\nما تبحث عنه موجود في مكان لم يفكر أحد في البحث داخله.\nلا تثق بكل ما تراه، فبعض الأبواب لا تحتاج إلى مفتاح.»',
        ),
      },
      { type: 'note', text: t('Handwriting compared with Dr Yasin\'s notebooks: a match.', 'تمت مقارنة الخط بدفاتر الدكتور ياسين: مطابق.') },
    ],
  },
  {
    id: 'd06',
    number: '06',
    group: 3,
    title: t('The torn scraps', 'قصاصات الورق الممزقة'),
    code: t('CASE-M003-06 · From the library waste basket', 'CASE-M003-06 · من سلة مهملات المكتبة'),
    thumb: STUDY,
    blocks: [
      { type: 'p', text: t('Three pieces of one note, torn and thrown in the basket. Put them back in order.', 'ثلاث قطع من ورقة واحدة، مُزّقت وأُلقيت في السلة. أعد ترتيبها.') },
      { type: 'scraps' },
    ],
  },
  {
    id: 'd07',
    number: '07',
    group: 3,
    title: t('The old manuscript', 'المخطوطة القديمة'),
    code: t('CASE-M003-07 · Photographed copy', 'CASE-M003-07 · نسخة مصوّرة'),
    thumb: MANUSCRIPT,
    blocks: [
      { type: 'p', text: t('A copy of the manuscript Dr Yasin was studying. Zoom in, and tap the marks to examine each detail.', 'نسخة من المخطوطة التي كان الدكتور ياسين يدرسها. كبّر الصورة، وانقر على العلامات لفحص كل تفصيلة.') },
      {
        type: 'inspect',
        pic: MANUSCRIPT,
        caption: t('The manuscript, both pages.', 'المخطوطة، الصفحتان.'),
        spots: [
          { x: 24, y: 40, label: t('The list', 'القائمة'), text: t('A numbered list of the rooms of a house, in an old hand.', 'قائمة مرقّمة بغرف بيت، بخط قديم.') },
          { x: 70, y: 45, label: t('The map', 'الخريطة'), text: t('An old plan of the palace — the rooms are the ones of Palm Palace before it was rebuilt.', 'مخطط قديم للقصر — الغرف هي غرف قصر النخيل قبل إعادة بنائه.') },
          { x: 64, y: 72, label: t('The wall', 'الجدار'), text: t('One wall is drawn unclearly, twice as thick as the others, with a faint dotted line running inside it.', 'جدار مرسوم بشكل غير واضح، بسمك ضعف بقية الجدران، ويمر بداخله خط منقّط باهت.') },
          { x: 33, y: 88, label: t('The note', 'الملاحظة'), text: t('In the margin: "The way visitors never see is the way the owners used."', 'في الهامش: «الطريق الذي لا يراه الزوار هو الطريق الذي استخدمه أصحاب القصر.»') },
          { x: 90, y: 11, label: t('The symbol', 'الرمز'), text: t('Next to the stamp, a small drawn sign: three books stacked one on another.', 'بجوار الختم، رمز صغير مرسوم: ثلاثة كتب متراصة فوق بعضها.') },
        ],
      },
      { type: 'heading', text: t('The map, traced by the laboratory', 'الخريطة كما نقلها المعمل') },
      { type: 'plan', which: 'palace' },
    ],
  },
  {
    id: 'd08',
    number: '08',
    group: 3,
    title: t('The voice recorder', 'جهاز التسجيل الصوتي'),
    code: t('CASE-M003-08 · Recording recovered by the technicians', 'CASE-M003-08 · تسجيل استعاده الفنيون'),
    thumb: RECORDER,
    sealed: {
      needs: { docs: ['d05', 'd07'], puzzles: ['scraps'] },
      request: t('Ask the technicians to unlock it', 'اطلب من الفنيين فتحه'),
      why: t('The recorder from the desk asks for a code. The technicians can unlock it — once you can tell them what to look for: read the letter and the manuscript, and put the torn note back together.', 'جهاز التسجيل الذي وُجد على المكتب يطلب رمزًا. يستطيع الفنيون فتحه — بعد أن تعرف ما الذي تبحث عنه: اقرأ الرسالة والمخطوطة، وأعد تجميع الورقة الممزقة.'),
    },
    blocks: [
      { type: 'photo', pic: RECORDER, caption: t('The recorder found under the papers on the desk.', 'جهاز التسجيل الذي وُجد تحت الأوراق على المكتب.') },
      { type: 'fields', rows: [f(['Length', 'المدة'], ['38 seconds', '38 ثانية']), f(['Voice', 'الصوت'], ['Dr Yasin Murad (confirmed by Salma Adel)', 'الدكتور ياسين مراد (أكدته سلمى عادل)'])] },
      { type: 'recorder' },
    ],
  },
  {
    id: 'lab',
    number: 'LAB',
    group: 3,
    title: t('Forensic report', 'تقرير الفحص الفني'),
    code: t('LAB-M003 · Alexandria forensic laboratory', 'LAB-M003 · المعمل الجنائي بالإسكندرية'),
    thumb: MUD,
    classified: true,
    sealed: {
      needs: { docs: ['d01', 'sc', 'w01'], cards: 4 },
      request: t('Request the forensic examination', 'اطلب الفحص الفني'),
      why: t('The laboratory needs to know what to examine. Read the report and the scene, hear the gardener, and look at the evidence cards first.', 'يحتاج المعمل أن يعرف ماذا يفحص. اقرأ التقرير والمعاينة، واسمع شهادة عامل الحديقة، وافحص كروت الأدلة أولًا.'),
    },
    blocks: [
      { type: 'fields', rows: [f(['Report no.', 'رقم التقرير'], ['LAB-M003', 'LAB-M003']), f(['Date', 'التاريخ'], ['8 December 2026', '8 ديسمبر 2026'])] },
      { type: 'heading', text: t('Findings', 'النتائج') },
      {
        type: 'list',
        ordered: true,
        items: [
          t('The mud near the library — in front of the third bookcase — matches the soil of the back garden.', 'الطين الموجود بالقرب من المكتبة — أمام الرف الثالث — يتطابق مع تربة الحديقة الخلفية.'),
          t('There are no clear footprints leading to the main door after Dr Yasin disappeared.', 'لا توجد آثار أقدام واضحة تؤدي إلى الباب الرئيسي بعد اختفاء ياسين.'),
          t('There is an area behind the third bookcase with less dust than the areas around it — an arc on the floor, as if the bookcase had swung.', 'توجد منطقة خلف الرف الثالث بها غبار أقل من المناطق المحيطة — قوس على الأرض، كأن الرف تحرّك.'),
          t('The old palace plan shows a difference in the thickness of the wall behind the library.', 'مخطط القصر القديم يوضح اختلافًا في سمك الجدار خلف المكتبة.'),
          t('The clock stopped because of a mechanical fault, and is not reliable evidence of the time of the disappearance.', 'الساعة توقفت بسبب عطل ميكانيكي، ولا تمثل دليلًا موثوقًا على وقت الاختفاء.'),
          t('There are no signs of forcing on the door or the windows.', 'لا توجد علامات اقتحام على الباب أو النوافذ.'),
        ],
      },
      { type: 'photo', pic: MUD, caption: t('Mud traces on the library floor.', 'آثار الطين على أرض المكتبة.') },
      { type: 'photo', pic: CLOCK, caption: t('The wall clock, opened in the laboratory: a broken spring.', 'ساعة الحائط بعد فتحها في المعمل: زنبرك مكسور.') },
      { type: 'heading', text: t('Technical conclusion', 'الاستنتاج الفني') },
      { type: 'p', text: t('There may be a hidden space or an old passage behind the library, but the investigator must prove it with the other evidence.', 'هناك احتمال بوجود مساحة مخفية أو ممر قديم خلف المكتبة، لكن يجب على المحقق إثبات ذلك باستخدام الأدلة الأخرى.') },
      { type: 'stamp', text: t('EXAMINED · LAB-M003', 'تم الفحص · LAB-M003') },
    ],
  },
];

