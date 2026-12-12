import type { BoardSource, InfoCard, Suspect, T } from '../../engine/types';
import { FORMS, PRINT } from '../../assets';
import { ARTHUR, CRIME, HENRY, ISABELLA, JAMES, SHOTS, VICTIM, VICTORIA } from './assets';

const t = (en: string, ar: string): T => ({ en, ar });

export const SUSPECTS: Suspect[] = [
  {
    id: 'isabella',
    name: t('Isabella Black', 'إيزابيلا بلاك'),
    role: t('The wife', 'الزوجة'),
    age: 39,
    portrait: ISABELLA,
    focus: '50% 30%',
    summary: t(
      'Proud, guarded and unhappy. Argued with Alexander an hour before his death and inherits 40% of his estate. She is hiding something about where she spent the evening.',
      'متكبّرة ومتحفّظة وغير سعيدة. تشاجرت مع ألكسندر قبل موته بساعة وترث 40% من تركته. تُخفي شيئًا عن المكان الذي قضت فيه السهرة.',
    ),
    docId: 'd07',
  },
  {
    id: 'henry',
    name: t('Henry Morgan', 'هنري مورغان'),
    role: t('The oldest friend', 'أقدم الأصدقاء'),
    age: 61,
    portrait: HENRY,
    focus: '50% 22%',
    summary: t(
      'Co-founder and managing director. Warm, polished, everyone\'s favourite guest. Says he spent the whole night in the ballroom and had no private word with Alexander.',
      'الشريك المؤسس والمدير التنفيذي. ودود وأنيق، والضيف المفضّل لدى الجميع. يقول إنه قضى الليل كله في قاعة الحفل ولم يتحدث مع ألكسندر على انفراد.',
    ),
    docId: 'd08',
  },
  {
    id: 'victoria',
    name: t('Victoria Hill', 'فيكتوريا هيل'),
    role: t('The assistant', 'المساعدة'),
    age: 45,
    portrait: VICTORIA,
    focus: '50% 25%',
    summary: t(
      'Cool and precise; she runs Alexander\'s life to the minute. The last known person to see him alive — and staff whisper that she was about to lose her job.',
      'هادئة ودقيقة؛ تدير حياة ألكسندر بالدقيقة. آخر شخص معروف رآه حيًّا — ويتهامس الطاقم بأنها كانت على وشك فقدان وظيفتها.',
    ),
    docId: 'd09',
  },
  {
    id: 'james',
    name: t('James Collins', 'جيمس كولنز'),
    role: t('The rival', 'المنافس'),
    age: 60,
    portrait: JAMES,
    focus: '50% 25%',
    summary: t(
      'A shipping magnate on the edge of ruin after Alexander cancelled their merger. Threatened him in front of witnesses and was outside, near the weapon, when it fell.',
      'قطب شحن على حافة الإفلاس بعد أن ألغى ألكسندر اندماجهما. هدّده أمام الشهود وكان في الخارج، قرب السلاح، لحظة سقوطه.',
    ),
    docId: 'd10',
  },
  {
    id: 'arthur',
    name: t('Arthur Wells', 'آرثر ويلز'),
    role: t('The butler', 'كبير الخدم'),
    age: 66,
    portrait: ARTHUR,
    focus: '50% 20%',
    summary: t(
      'Thirty-one years of quiet loyalty — and the house he loves was about to be sold. His master card opened the study during the murder, and he found the body.',
      'واحد وثلاثون عامًا من الولاء الصامت — والبيت الذي يحبه كان على وشك أن يُباع. بطاقته الرئيسية فتحت المكتب وقت الجريمة، وهو من وجد الجثة.',
    ),
    docId: 'd11',
  },
];

export const INFO_CARDS: InfoCard[] = [
  {
    id: 'c1',
    ticket: 0,
    title: t('Reading the access log', 'كيف تقرأ سجل البطاقات'),
    teaser: t('A card is not a person.', 'البطاقة ليست شخصًا.'),
    body: [
      t('"IN" means a card was presented at the reader. It records which card was used — not who was holding it.', '«دخول» يعني أن بطاقة قُدّمت عند القارئ. السجل يحفظ أي بطاقة استُخدمت — لا من كان يحملها.'),
      t('"EXIT" means the door was opened from inside with a button. No name is recorded, so the log cannot tell you who left — only when.', '«خروج» يعني أن الباب فُتح من الداخل بزر. لا يُسجَّل اسم، فالسجل لا يخبرك من خرج — بل متى فقط.'),
      t('Ask two questions of every line: could the card holder really have been there at that time? And if someone else used the card, why would they avoid using their own?', 'اطرح سؤالين على كل سطر: هل كان صاحب البطاقة فعلًا هناك في ذلك الوقت؟ وإن استخدم شخص آخر البطاقة، فلماذا تجنّب استخدام بطاقته هو؟'),
      t('Pair each IN with the next EXIT to see how long someone stayed in a room.', 'اربط كل «دخول» بـ«الخروج» الذي يليه لتعرف كم بقي شخص ما في الغرفة.'),
    ],
  },
  {
    id: 'c2',
    ticket: 1,
    title: t('Cameras and blind spots', 'الكاميرات والنقاط العمياء'),
    teaser: t('What the camera does not see matters too.', 'ما لا تراه الكاميرا مهم أيضًا.'),
    body: [
      t('At Black Manor the cameras and the card system share one clock, so their times can be compared to the second.', 'في قصر بلاك تعمل الكاميرات ونظام البطاقات على ساعة واحدة، فيمكن مقارنة أوقاتهما حتى الثانية.'),
      t('A person "not visible" on a camera is not necessarily somewhere else: check what the camera cannot see. A blind spot is a place to hide — or a door to slip through.', 'الشخص «غير الظاهر» في الكاميرا ليس بالضرورة في مكان آخر: تحقّق مما لا تراه الكاميرا. النقطة العمياء مكان للاختباء — أو باب للتسلّل.'),
      t('Look at how people come back, not only when they leave: which door, in what state, carrying or wiping what.', 'انظر كيف يعود الناس، لا متى يغادرون فقط: من أي باب، وبأي حال، وماذا يحملون أو يمسحون.'),
      t('A camera that is out of order is known to everyone who lives or stays in the house.', 'الكاميرا المعطلة يعرفها كل من يعيش في البيت أو يقيم فيه.'),
    ],
  },
  {
    id: 'c3',
    ticket: 2,
    title: t('Time of death', 'وقت الوفاة'),
    teaser: t('Medicine gives a window. Evidence closes it.', 'الطب يعطيك نافذة، والأدلة تضيّقها.'),
    body: [
      t('Body temperature, stiffening and settled blood give a range of time, never an exact minute.', 'حرارة الجسم والتيبّس وترسّب الدم تعطي مدى زمنيًا، لا دقيقة محددة أبدًا.'),
      t('Narrow the range with facts from outside the body: the last message the victim sent himself, the last person who saw him alive, a door opening, a noise heard.', 'ضيّق المدى بحقائق من خارج الجسد: آخر رسالة أرسلها الضحية بنفسه، وآخر من رآه حيًّا، وباب يُفتح، وصوت يُسمع.'),
      t('Anyone who was with the victim before he was last known to be alive did not necessarily kill him.', 'من كان مع الضحية قبل آخر لحظة عُرف فيها أنه حيّ لم يقتله بالضرورة.'),
    ],
  },
  {
    id: 'c4',
    ticket: 3,
    title: t('When there are no fingerprints', 'حين لا توجد بصمات'),
    teaser: t('A clean surface is a clue.', 'السطح النظيف دليل.'),
    body: [
      t('In a room where people drink and talk, objects collect fingerprints. An object wiped completely clean was cleaned on purpose.', 'في غرفة يشرب فيها الناس ويتحدثون، تتجمع البصمات على الأشياء. والشيء الممسوح تمامًا نُظّف عن قصد.'),
      t('Ask: why would someone wipe this particular glass, and not the other? Whose presence did it reveal?', 'اسأل: لماذا يمسح أحدهم هذه الكأس بالذات دون الأخرى؟ وجود مَن كانت تكشفه؟'),
      t('Smudges with a fabric pattern mean a hand covered with cloth — gloves, a sleeve or a handkerchief.', 'اللطخات ذات نمط النسيج تعني يدًا مغطاة بقماش — قفازات أو كمّ أو منديل.'),
      t('A partial print with fewer than 12 matching points cannot name anyone. It only proves that someone else touched the object.', 'البصمة الجزئية ذات أقل من 12 نقطة تطابق لا تحدد هوية أحد. إنها تثبت فقط أن شخصًا آخر لمس الشيء.'),
    ],
  },
  {
    id: 'c5',
    ticket: 0,
    title: t('Every contact leaves a trace', 'كل تلامس يترك أثرًا'),
    teaser: t('Small objects, big answers.', 'أشياء صغيرة، وإجابات كبيرة.'),
    body: [
      t('The "exchange principle": whoever enters a scene takes something away and leaves something behind — a fibre, a drop, a button, a link of jewellery.', '«مبدأ التبادل»: كل من يدخل مسرح الجريمة يأخذ منه شيئًا ويترك فيه شيئًا — خيطًا، أو قطرة، أو زرًّا، أو حلقة من حلية.'),
      t('Compare what was found with what each person was wearing that night. The files describe their clothes and accessories.', 'قارن ما عُثر عليه بما كان كل شخص يرتديه تلك الليلة. الملفات تصف ملابسهم وإكسسواراتهم.'),
      t('An "Albert chain" is the chain that holds a pocket watch across a waistcoat. Earrings, bracelets and Albert chains are made of very different links.', 'سلسلة «ألبرت» هي السلسلة التي تثبّت ساعة الجيب عبر الصدرية. والأقراط والأساور وسلاسل ألبرت مصنوعة من حلقات مختلفة تمامًا.'),
      t('Water is a trace too: on a stormy night, who came back wet, and where could they have got wet?', 'والماء أثر أيضًا: في ليلة عاصفة، من عاد مبللًا، وأين يمكن أن يكون قد تبلّل؟'),
    ],
  },
  {
    id: 'c6',
    ticket: 1,
    title: t('Motive · Means · Opportunity', 'الدافع · الوسيلة · الفرصة'),
    teaser: t('A suspect needs all three.', 'المشتبه به يحتاج إلى الثلاثة معًا.'),
    body: [
      t('Motive: why would this person want the victim dead — and why tonight, before midnight?', 'الدافع: لماذا يريد هذا الشخص موت الضحية — ولماذا الليلة، قبل منتصف الليل تحديدًا؟'),
      t('Means: could they reach the weapon and get into the room?', 'الوسيلة: هل كان بإمكانه الوصول إلى السلاح ودخول الغرفة؟'),
      t('Opportunity: is there a gap in their evening that covers the time of the murder, with no one to confirm where they were?', 'الفرصة: هل في سهرته فجوة تغطي وقت الجريمة، دون أحد يؤكد مكانه؟'),
      t('Several people can have a motive. Usually only one has all three. Build a small table for each suspect on the board.', 'قد يملك عدة أشخاص دافعًا، لكن عادةً واحد فقط يملك الثلاثة. ابنِ جدولًا صغيرًا لكل مشتبه به على السبورة.'),
    ],
  },
  {
    id: 'c7',
    ticket: 2,
    title: t('A lie is not a confession', 'الكذب ليس اعترافًا'),
    teaser: t('Find out what each lie protects.', 'اكتشف ماذا تحمي كل كذبة.'),
    body: [
      t('Innocent people lie too — to hide an affair, a divorce, a debt or a moment of shame.', 'الأبرياء يكذبون أيضًا — ليُخفوا علاقة، أو طلاقًا، أو دَينًا، أو لحظة خجل.'),
      t('When you catch a lie, ask what it protects. If the truth behind it gives the person an alibi, the lie points away from the murder.', 'حين تكشف كذبة، اسأل ماذا تحمي. إن كانت الحقيقة خلفها تمنح الشخص حجة غياب، فالكذبة تبعده عن الجريمة.'),
      t('A lie about the time and place of the murder is the one that matters most.', 'الكذبة المتعلقة بوقت الجريمة ومكانها هي الأهم.'),
    ],
  },
  {
    id: 'c8',
    ticket: 3,
    title: t('The storm', 'العاصفة'),
    teaser: t('The weather is a witness.', 'الطقس شاهد.'),
    body: [
      t('Met Office record for Ravensmoor, 13 December: rain from 21:30, very heavy from 22:20 to 23:30. Strong wind from the north-east, driving the rain against the front and east sides of the manor.', 'سجل الأرصاد لرافنزمور في 13 ديسمبر: مطر منذ 21:30، غزير جدًا من 22:20 حتى 23:30. رياح قوية من الشمال الشرقي تدفع المطر نحو الواجهة الأمامية والجهة الشرقية للقصر.'),
      t('Anyone who stood in the open, or at an open window on that side, even for a few seconds, would have been soaked on the head and shoulders.', 'أي شخص وقف في العراء، أو عند نافذة مفتوحة في تلك الجهة، ولو لثوانٍ، سيتبلّل رأسه وكتفاه.'),
      t('The portico at the top of the front steps is roofed: someone standing under it stays mostly dry.', 'الرواق أعلى درج المدخل مسقوف: من يقف تحته يبقى جافًّا في الغالب.'),
    ],
  },
];

/** Everything the player can pin on the investigation board. */
export const BOARD_SOURCES: BoardSource[] = [
  { id: 'p-victim', kind: 'person', label: t('Alexander Black', 'ألكسندر بلاك'), sub: t('Victim', 'الضحية'), pic: VICTIM },
  { id: 'p-isabella', kind: 'person', label: t('Isabella Black', 'إيزابيلا بلاك'), sub: t('Wife', 'الزوجة'), pic: ISABELLA },
  { id: 'p-henry', kind: 'person', label: t('Henry Morgan', 'هنري مورغان'), sub: t('Partner', 'الشريك'), pic: HENRY },
  { id: 'p-victoria', kind: 'person', label: t('Victoria Hill', 'فيكتوريا هيل'), sub: t('Assistant', 'المساعدة'), pic: VICTORIA },
  { id: 'p-james', kind: 'person', label: t('James Collins', 'جيمس كولنز'), sub: t('Rival', 'المنافس'), pic: JAMES },
  { id: 'p-arthur', kind: 'person', label: t('Arthur Wells', 'آرثر ويلز'), sub: t('Butler', 'كبير الخدم'), pic: ARTHUR },

  { id: 'e1', kind: 'evidence', label: t('E1 · Silver bucket', 'E1 · الدلو الفضّي'), sub: t('The weapon, wiped', 'السلاح، ممسوح'), pic: SHOTS.bucket },
  { id: 'e2', kind: 'evidence', label: t('E2/E3 · Two flutes', 'E2/E3 · الكأسان'), sub: t('One wiped clean', 'إحداهما ممسوحة'), pic: SHOTS.glasses },
  { id: 'e4', kind: 'evidence', label: t('E4 · Gold chain link', 'E4 · حلقة السلسلة الذهبية'), sub: t('Under the curtain', 'تحت الستارة'), icon: 'link' },
  { id: 'e5', kind: 'evidence', label: t('E5 · Blue folder', 'E5 · الملف الأزرق'), sub: t('Section 3 missing', 'القسم 3 مفقود'), pic: FORMS.evidenceEnvelope },
  { id: 'e6', kind: 'evidence', label: t('E6 · Speech notes', 'E6 · ملاحظات الخطاب'), sub: t('"H.O. — the truth"', '«H.O. — الحقيقة»'), pic: SHOTS.floorPaper },
  { id: 'e7', kind: 'evidence', label: t('E7 · Master card M-02', 'E7 · البطاقة الرئيسية M-02'), sub: t('On the pantry hook', 'على خطّاف المخزن'), icon: 'card' },
  { id: 'e8', kind: 'evidence', label: t('E8 · Fallen lamp', 'E8 · المصباح الساقط'), sub: t('Not the weapon', 'ليس السلاح'), pic: SHOTS.lamp },
  { id: 'e9', kind: 'evidence', label: t('E9 · Victim\'s phone', 'E9 · هاتف الضحية'), sub: t('"Old Friend" …4471', '«Old Friend» …4471'), icon: 'phone' },
  { id: 'e-latch', kind: 'evidence', label: t('Window latch', 'مزلاج النافذة'), sub: t('Opened through a cloth', 'فُتح من خلال قماش'), pic: PRINT(0, 2) },
  { id: 'e-scene', kind: 'evidence', label: t('The study', 'المكتب'), sub: t('Crime scene', 'مسرح الجريمة'), pic: CRIME },

  { id: 'k-2202', kind: 'event', time: '22:02', label: t('Text to "Old Friend": study at 10:35', 'رسالة إلى «Old Friend»: المكتب 10:35') },
  { id: 'k-2224', kind: 'event', time: '22:24', label: t('V. Hill in the study (to 22:29)', 'ف. هيل في المكتب (حتى 22:29)') },
  { id: 'k-2233', kind: 'event', time: '22:33', label: t('Victim texts his wife — alive', 'الضحية يراسل زوجته — حيّ') },
  { id: 'k-2233b', kind: 'event', time: '22:33', label: t('H. Morgan disappears from CAM-2', 'هـ. مورغان يختفي من CAM-2') },
  { id: 'k-2235', kind: 'event', time: '22:35', label: t('Man with gold chain in service corridor', 'رجل بسلسلة ذهبية في ممر الخدمة') },
  { id: 'k-2236', kind: 'event', time: '22:36', label: t('Study opened with M-02', 'فُتح المكتب بـ M-02') },
  { id: 'k-2230', kind: 'event', time: '22:30', label: t('Butler on the ladder (to 22:52)', 'كبير الخدم على السلّم (حتى 22:52)') },
  { id: 'k-2219', kind: 'event', time: '22:19', label: t('I. Black on the phone (to 22:47)', 'إ. بلاك على الهاتف (حتى 22:47)') },
  { id: 'k-2247', kind: 'event', time: '22:47', label: t('Bucket falls into the flowerbed', 'الدلو يسقط في حوض الزهور') },
  { id: 'k-2249', kind: 'event', time: '22:49', label: t('Study door opened from inside', 'باب المكتب يُفتح من الداخل') },
  { id: 'k-2253', kind: 'event', time: '22:53', label: t('H. Morgan returns via service door, wet', 'هـ. مورغان يعود من باب الخدمة مبللًا') },
  { id: 'k-2312', kind: 'event', time: '23:12', label: t('Body found', 'اكتشاف الجثة') },

];
