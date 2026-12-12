// The case file of "The Party Murder". Every fact the player needs is here;
// none of the documents names the killer. Edit the text freely, but keep the
// facts in step with solution.ts.
import type { Block, CaseDoc, T } from '../../engine/types';
import { FORMS, PAPER, PRINT } from '../../assets';
import { ARTHUR, CRIME, HENRY, ISABELLA, JAMES, SHOTS, VICTIM, VICTORIA } from './assets';

const t = (en: string, ar: string): T => ({ en, ar });
const f = (en: string, ar: string, ven: string, var_: string): [T, T] => [t(en, ar), t(ven, var_)];
const who = (en: string, ar: string) => ({ q: t('Det. Sgt. Clarke', 'الرقيب كلارك'), a: t(en, ar) });

export const DOC_GROUPS: T[] = [
  t('I · The Night', 'أولًا · الليلة'),
  t('II · The Scene', 'ثانيًا · مسرح الجريمة'),
  t('III · The People', 'ثالثًا · الأشخاص'),
  t('IV · The Records', 'رابعًا · السجلات'),
  t('V · Reconstruction', 'خامسًا · إعادة البناء'),
];

// ── Suspect files share one layout ───────────────────────────

function suspectFile(o: {
  id: string;
  number: string;
  name: T;
  portrait: CaseDoc['portrait'];
  fields: [T, T][];
  background: T[];
  interest: T[];
  speaker: T;
  interview: { q?: true; text: T }[];
  note?: T;
}): CaseDoc {
  const blocks: Block[] = [
    { type: 'fields', rows: o.fields },
    { type: 'heading', text: t('Background', 'الخلفية') },
    ...o.background.map((p): Block => ({ type: 'p', text: p })),
    { type: 'heading', text: t('Points of interest', 'ما يثير الانتباه') },
    { type: 'list', items: o.interest },
    { type: 'divider' },
    { type: 'heading', text: t('Interview transcript — 14 Dec, 00:40–03:10', 'محضر الاستجواب — 14 ديسمبر، 00:40–03:10') },
    { type: 'transcript', who: who(o.speaker.en, o.speaker.ar), lines: o.interview },
  ];
  if (o.note) blocks.push({ type: 'handwritten', text: o.note });
  return {
    id: o.id,
    number: o.number,
    group: 2,
    title: o.name,
    code: t('Person of interest file · RCID-1213', 'ملف شخص محل اهتمام · RCID-1213'),
    thumb: PAPER.crownRed,
    portrait: o.portrait,
    classified: true,
    blocks,
  };
}

export const DOCUMENTS: CaseDoc[] = [
  // ── I · The Night ─────────────────────────────────────────
  {
    id: 'd01',
    number: '01',
    group: 0,
    title: t('Incident Report', 'تقرير البلاغ'),
    code: t('Ravensmoor Constabulary · CID · Report RCID-1213', 'شرطة رافنزمور · المباحث الجنائية · تقرير RCID-1213'),
    thumb: FORMS.incident,
    blocks: [
      {
        type: 'fields',
        rows: [
          f('Date', 'التاريخ', 'Saturday 13 December 2025', 'السبت 13 ديسمبر 2025'),
          f('Call received', 'وقت البلاغ', '23:14 — emergency line', '23:14 — خط الطوارئ'),
          f('Caller', 'المُبلِّغ', 'Arthur Wells, butler of Black Manor', 'آرثر ويلز، كبير خدم قصر بلاك'),
          f('Location', 'المكان', 'Black Manor, Ravensmoor Hill — the study, ground floor, east wing', 'قصر بلاك، تلّ رافنزمور — المكتب، الطابق الأرضي، الجناح الشرقي'),
          f('Officers on scene', 'وصول الشرطة', '23:41 (road partly flooded)', '23:41 (الطريق غمرته المياه جزئيًا)'),
          f('Reporting officer', 'محرر التقرير', 'Det. Sgt. Owen Clarke', 'الرقيب المحقق أوين كلارك'),
          f('Classification', 'التصنيف', 'Suspicious death — treated as murder', 'وفاة مريبة — تُعامل كجريمة قتل'),
        ],
      },
      { type: 'heading', text: t('Summary', 'الملخص') },
      {
        type: 'p',
        text: t(
          'During the 35th-anniversary gala of Black & Morgan Holdings, the host, Mr Alexander Black (58), was found dead in his private study by the butler, Mr Arthur Wells, at approximately 23:12. Mr Wells had gone to fetch Mr Black for a photograph planned for 23:15. He found the study window open, rain entering the room, and Mr Black lying face down between the desk and the window.',
          'أثناء الحفل السنوي بمناسبة مرور 35 عامًا على تأسيس شركة «بلاك آند مورغان القابضة»، عُثر على صاحب الحفل السيد ألكسندر بلاك (58 عامًا) متوفّى داخل مكتبه الخاص، وذلك على يد كبير الخدم السيد آرثر ويلز في حوالي الساعة 23:12. كان السيد ويلز قد ذهب لاستدعاء السيد بلاك لالتقاط صورة مقررة في 23:15، فوجد نافذة المكتب مفتوحة والمطر يدخل الغرفة، والسيد بلاك ملقى على وجهه بين المكتب والنافذة.',
        ),
      },
      {
        type: 'p',
        text: t(
          'Mr Wells raised the alarm and called the police at 23:14. A guest who is a retired physician confirmed death at 23:16. Nothing in the room was moved after that, except the window, which was left open as found.',
          'أطلق السيد ويلز الإنذار واتصل بالشرطة في 23:14. وأكّد أحد الضيوف — وهو طبيب متقاعد — الوفاة في 23:16. لم يُحرَّك شيء في الغرفة بعد ذلك، وتُركت النافذة مفتوحة كما وُجدت.',
        ),
      },
      { type: 'heading', text: t('Measures taken', 'الإجراءات المتخذة') },
      {
        type: 'list',
        items: [
          t('All 64 guests and 11 staff were kept in the ballroom until statements were taken. The only road down the hill was flooded from 22:00, so no car left the manor that night.', 'احتُجز جميع الضيوف الـ64 وأفراد الطاقم الـ11 في قاعة الحفل حتى أُخذت أقوالهم. الطريق الوحيد أسفل التلّ غمرته المياه منذ 22:00، فلم تغادر أي سيارة القصر تلك الليلة.'),
          t('The study was sealed at 23:45. The key-card system and the cameras were secured with the help of the security officer, Mr Peter Lang.', 'خُتم المكتب في 23:45. وأُمِّن نظام بطاقات الدخول والكاميرات بمساعدة ضابط الأمن السيد بيتر لانغ.'),
          t('The grounds were searched with torches from 23:50. A silver champagne bucket was found in the flowerbed beside the front steps at 23:55 (see Evidence Log, E1).', 'فُتّشت الحديقة بالمصابيح اليدوية ابتداءً من 23:50، وعُثر على دلو شمبانيا فضّي في حوض الزهور بجوار درج المدخل في 23:55 (انظر سجل الأدلة، E1).'),
        ],
      },
      { type: 'heading', text: t('Persons of interest', 'الأشخاص محل الاهتمام') },
      {
        type: 'p',
        text: t(
          'Five people had a close connection to the victim, a reason to be in conflict with him, and no confirmed position for part of the evening. Their files are in Part III.',
          'خمسة أشخاص تربطهم صلة وثيقة بالضحية، ولكلٍّ منهم سبب للخلاف معه، ولا يوجد تأكيد لمكان أيٍّ منهم خلال جزء من السهرة. ملفاتهم في القسم الثالث.',
        ),
      },
      {
        type: 'table',
        head: [t('Name', 'الاسم'), t('Relation to the victim', 'الصلة بالضحية')],
        rows: [
          [t('Isabella Black', 'إيزابيلا بلاك'), t('Wife', 'زوجته')],
          [t('Henry Morgan', 'هنري مورغان'), t('Co-founder and managing director; friend for 35 years', 'شريكه المؤسس والمدير التنفيذي؛ صديقه منذ 35 عامًا')],
          [t('Victoria Hill', 'فيكتوريا هيل'), t('Executive assistant for 12 years', 'مساعدته التنفيذية منذ 12 عامًا')],
          [t('James Collins', 'جيمس كولنز'), t('Chairman of Collins Maritime; business rival', 'رئيس «كولنز البحرية»؛ منافسه في العمل')],
          [t('Arthur Wells', 'آرثر ويلز'), t('Butler of Black Manor for 31 years', 'كبير خدم قصر بلاك منذ 31 عامًا')],
        ],
      },
      { type: 'stamp', text: t('OPEN INVESTIGATION', 'تحقيق مفتوح') },
    ],
  },
  {
    id: 'd02',
    number: '02',
    group: 0,
    title: t('Victim Profile — Alexander Black', 'ملف الضحية — ألكسندر بلاك'),
    code: t('Prepared by CID from family, company and police records', 'أعدّته المباحث من سجلات العائلة والشركة والشرطة'),
    thumb: PAPER.sealForm,
    portrait: VICTIM,
    blocks: [
      {
        type: 'fields',
        rows: [
          f('Full name', 'الاسم الكامل', 'Alexander Edward Black', 'ألكسندر إدوارد بلاك'),
          f('Age', 'العمر', '58', '58'),
          f('Occupation', 'المهنة', 'Founder and chairman, Black & Morgan Holdings (shipping and property)', 'مؤسس ورئيس مجلس إدارة «بلاك آند مورغان القابضة» (شحن وعقارات)'),
          f('Residence', 'الإقامة', 'Black Manor, Ravensmoor Hill', 'قصر بلاك، تلّ رافنزمور'),
          f('Family', 'العائلة', 'Married to Isabella Black (second marriage, 6 years). No children.', 'متزوج من إيزابيلا بلاك (زواج ثانٍ منذ 6 سنوات). لا أبناء.'),
          f('Mobile', 'الهاتف', '+44 7700 90 2290', '+44 7700 90 2290'),
          f('Key card', 'بطاقة الدخول', '0001 (all doors)', '0001 (كل الأبواب)'),
          f('Last seen alive', 'آخر مرة شوهد حيًّا', '22:29 by Victoria Hill, in the study', '22:29 على يد فيكتوريا هيل، داخل المكتب'),
        ],
      },
      { type: 'heading', text: t('Background', 'الخلفية') },
      {
        type: 'p',
        text: t(
          'Black founded the company in 1990 with his university friend Henry Morgan. He was known as charming in public and hard in business. Colleagues say that over the last months he had become "a man settling his accounts": he paid old debts, apologised to former partners and spoke often about "leaving things clean".',
          'أسّس بلاك الشركة عام 1990 مع صديق الجامعة هنري مورغان. عُرف بلباقته أمام الناس وقسوته في العمل. يقول زملاؤه إنه في الأشهر الأخيرة أصبح «رجلًا يصفّي حساباته»: سدّد ديونًا قديمة، واعتذر لشركاء سابقين، وكثيرًا ما تحدّث عن «ترك الأمور نظيفة».',
        ),
      },
      {
        type: 'p',
        text: t(
          'Under his current will (2019), his estate is divided between his wife (40%), a maritime charity (35%) and the company\'s staff fund (25%). His solicitor confirms that no new will had been signed.',
          'بموجب وصيته الحالية (2019)، تُقسم تركته بين زوجته (40%) وجمعية خيرية بحرية (35%) وصندوق موظفي الشركة (25%). ويؤكد محاميه أنه لم تُوقَّع أي وصية جديدة.',
        ),
      },
      { type: 'heading', text: t('The evening of 13 December', 'مساء 13 ديسمبر') },
      {
        type: 'list',
        items: [
          t('21:15 — Toast in the ballroom: "At midnight I will tell you a truth that will change this company forever."', '21:15 — نخب في قاعة الحفل: «عند منتصف الليل سأخبركم بحقيقة ستغيّر هذه الشركة إلى الأبد».'),
          t('21:40 — Argument with his wife in the entrance hall, witnessed by several guests.', '21:40 — شجار مع زوجته في البهو، شهده عدد من الضيوف.'),
          t('21:58 — Enters the study with his own card and stays there.', '21:58 — يدخل المكتب ببطاقته ويبقى هناك.'),
          t('22:05 — Asks the butler for a bottle of champagne, the silver bucket and two flutes.', '22:05 — يطلب من كبير الخدم زجاجة شمبانيا والدلو الفضّي وكأسين.'),
        ],
      },
      { type: 'note', text: t('He had planned a speech for midnight. His notes were found on the desk (E6).', 'كان قد جهّز خطابًا لمنتصف الليل. وُجدت ملاحظاته على المكتب (E6).') },
    ],
  },

  // ── II · The Scene ────────────────────────────────────────
  {
    id: 'd03',
    number: '03',
    group: 1,
    title: t('Crime Scene Report', 'تقرير مسرح الجريمة'),
    code: t('Scene examination 00:05–02:30 · Forensic officer R. Hale', 'معاينة المسرح 00:05–02:30 · ضابط الأدلة ر. هيل'),
    thumb: PAPER.tornPhoto,
    blocks: [
      { type: 'photo', pic: CRIME, caption: t('The study as found, after the body was removed and outlined.', 'المكتب كما وُجد، بعد نقل الجثة ورسم موضعها.'), wide: true },
      { type: 'heading', text: t('The room', 'الغرفة') },
      {
        type: 'p',
        text: t(
          'Private study, ground floor, east wing. One door to the east corridor with an electronic card lock (reader STUDY-01) that locks itself when closed and opens from inside with a button. One tall sash window facing the front of the house. The window is about 3 metres above the flowerbed next to the front steps.',
          'مكتب خاص في الطابق الأرضي بالجناح الشرقي. باب واحد يطلّ على الممر الشرقي بقفل إلكتروني يعمل بالبطاقات (القارئ STUDY-01) يُقفل تلقائيًا عند إغلاقه ويُفتح من الداخل بزر. ونافذة طويلة منزلقة تطلّ على واجهة البيت، ترتفع نحو 3 أمتار فوق حوض الزهور المجاور لدرج المدخل.',
        ),
      },
      { type: 'heading', text: t('Observations', 'الملاحظات') },
      {
        type: 'list',
        ordered: true,
        items: [
          t('The body lay face down between the desk and the window, head towards the window.', 'كانت الجثة ملقاة على الوجه بين المكتب والنافذة، والرأس باتجاه النافذة.'),
          t('The window was open about 40 cm. Its latch is opened from inside only. Rain had soaked the carpet and the curtain under the window over about 1.2 m.', 'النافذة مفتوحة نحو 40 سم. مزلاجها يُفتح من الداخل فقط. بلّل المطر السجادة والستارة تحت النافذة على مساحة نحو 1.2 متر.'),
          t('A brass floor lamp lay on its side by the desk. No blood or hair on it. Its shade is dented only on the side that hit the floor.', 'مصباح أرضي نحاسي ملقى على جانبه بجوار المكتب. لا دم ولا شعر عليه، وغطاؤه منبعج فقط من الجهة التي ارتطمت بالأرض.'),
          t('On the desk: an open bottle of champagne and two flutes (E2, E3). A wet ring on the leather desk top shows where a round container about 22 cm wide had stood. The silver champagne bucket the butler brought at 22:05 was not in the room.', 'على المكتب: زجاجة شمبانيا مفتوحة وكأسان (E2 و E3). وعلى سطح المكتب الجلدي حلقة مبللة تدل على مكان وعاء دائري قطره نحو 22 سم. الدلو الفضّي الذي أحضره كبير الخدم في 22:05 لم يكن في الغرفة.'),
          t('Papers on the floor near the body, among them a blue folder (E5). Seven playing cards from the solitaire deck kept in the desk\'s top drawer, which was half open.', 'أوراق على الأرض قرب الجثة، منها ملف أزرق (E5). وسبع أوراق لعب من مجموعة «السوليتير» المحفوظة في الدرج العلوي للمكتب، وكان الدرج نصف مفتوح.'),
          t('Under the hem of the curtain, by the window: a small gold chain link (E4).', 'تحت طرف الستارة عند النافذة: حلقة صغيرة من سلسلة ذهبية (E4).'),
          t('A decanter of whisky and a clean tumbler on the side table, untouched. The fire was lit.', 'دورق ويسكي وكأس نظيفة على الطاولة الجانبية، لم يُلمسا. والمدفأة مشتعلة.'),
          t('No sign of forced entry. The victim\'s watch and wallet were on him.', 'لا أثر لاقتحام. ساعة الضحية ومحفظته كانتا معه.'),
        ],
      },
      { type: 'photo', pic: SHOTS.lamp, caption: t('The fallen floor lamp — no blood, no hair.', 'المصباح الأرضي الساقط — لا دم ولا شعر.') },
      { type: 'photo', pic: SHOTS.window, caption: t('The window and the soaked curtain.', 'النافذة والستارة المبللة.') },
      { type: 'note', text: t('The lamp does not match the wound (see Medical Examiner\'s Report). It probably fell, or was pushed over.', 'المصباح لا يطابق الجرح (انظر تقرير الطبيب الشرعي). الأرجح أنه سقط أو دُفع.') },
    ],
  },
  {
    id: 'd04',
    number: '04',
    group: 1,
    title: t("Medical Examiner's Report", 'تقرير الطبيب الشرعي'),
    code: t('Dr Eleanor Shaw · examination on scene 23:58 · post-mortem 14 Dec', 'د. إليانور شو · فحص في المسرح 23:58 · تشريح 14 ديسمبر'),
    thumb: PAPER.linedStamp,
    blocks: [
      {
        type: 'fields',
        rows: [
          f('Deceased', 'المتوفى', 'Alexander Edward Black, 58', 'ألكسندر إدوارد بلاك، 58'),
          f('Cause of death', 'سبب الوفاة', 'Blunt force injury to the back of the head', 'إصابة بجسم صلب في مؤخرة الرأس'),
          f('Manner', 'طبيعة الوفاة', 'Homicide', 'قتل عمد'),
          f('Estimated time of death', 'الوقت التقديري للوفاة', 'between 22:30 and 22:55', 'بين 22:30 و 22:55'),
        ],
      },
      { type: 'heading', text: t('Findings', 'النتائج') },
      {
        type: 'list',
        items: [
          t('Two blows to the back left of the head. Each left a curved mark, part of a circle about 22 cm across, with a sharp edge — the rim of a heavy round metal object.', 'ضربتان في الجزء الخلفي الأيسر من الرأس. تركت كل منهما أثرًا منحنيًا هو جزء من دائرة قطرها نحو 22 سم، بحافة حادة — حافة جسم معدني دائري ثقيل.'),
          t('Cold water and tiny ice crystals were found in the wound and the hair. The weapon was wet and cold when it struck.', 'وُجد ماء بارد وبلورات ثلج دقيقة في الجرح والشعر. كان السلاح مبللًا وباردًا لحظة الضرب.'),
          t('No defensive wounds on the hands or arms. The victim was struck from behind and did not see the blow coming — he had most likely turned his back to someone he did not fear.', 'لا جروح دفاعية على اليدين أو الذراعين. ضُرب الضحية من الخلف ولم يرَ الضربة قادمة — والأرجح أنه أدار ظهره لشخص لم يكن يخشاه.'),
          t('Blood alcohol low: about one glass of champagne. No poison or drug found in the body or in flute E2.', 'نسبة الكحول في الدم منخفضة: ما يعادل كأس شمبانيا واحدة تقريبًا. لم يُعثر على سم أو مخدر في الجسم أو في الكأس E2.'),
          t('Blood group: O negative.', 'فصيلة الدم: O سالب.'),
        ],
      },
      { type: 'heading', text: t('Time of death', 'وقت الوفاة') },
      {
        type: 'p',
        text: t(
          'Body temperature at 23:58, no stiffening yet and the pattern of settled blood place death between 22:30 and 22:55. Medical signs cannot narrow this further; other evidence (messages, sightings, records) may.',
          'درجة حرارة الجسم عند 23:58، وعدم بدء التيبّس، ونمط ترسّب الدم، كلها تضع الوفاة بين 22:30 و 22:55. لا يمكن للعلامات الطبية تضييق هذا النطاق أكثر؛ لكن أدلة أخرى (رسائل، مشاهدات، سجلات) قد تفعل.',
        ),
      },
      { type: 'stamp', text: t('CERTIFIED', 'معتمد'), tone: 'blue' },
    ],
  },
  {
    id: 'd05',
    number: '05',
    group: 1,
    title: t('Physical Evidence Log', 'سجل الأدلة المادية'),
    code: t('Exhibits E1–E9 · collected 23:55–02:30', 'المضبوطات E1–E9 · جُمعت 23:55–02:30'),
    thumb: FORMS.specimen,
    blocks: [
      { type: 'photo', pic: SHOTS.bucket, caption: t('E1 where it was found, in the flowerbed beside the front steps.', 'E1 حيث وُجد، في حوض الزهور بجوار درج المدخل.') },
      {
        type: 'table',
        head: [t('No.', 'رقم'), t('Item', 'الدليل'), t('Where found', 'مكان العثور'), t('Findings', 'النتائج')],
        rows: [
          ['E1', t('Silver champagne bucket, engraved "B&M — 35 Years"', 'دلو شمبانيا فضّي محفور عليه «B&M — 35 عامًا»'), t('Flowerbed beside the front steps, right under the study window, 23:55', 'حوض الزهور بجوار درج المدخل، أسفل نافذة المكتب مباشرة، 23:55'), t('Rim dented, 22 cm across. Blood, group O negative. Ice melted inside. Wiped: no fingerprints at all.', 'حافته منبعجة، قطرها 22 سم. دم من فصيلة O سالب. ثلج ذائب بداخله. ممسوح: لا بصمات إطلاقًا.')],
          ['E2', t('Champagne flute A', 'كأس شمبانيا A'), t('Desk, near the chair', 'المكتب، قرب الكرسي'), t('Half full. Victim\'s fingerprints and lip marks.', 'نصف ممتلئة. بصمات الضحية وآثار شفتيه.')],
          ['E3', t('Champagne flute B', 'كأس شمبانيا B'), t('Desk, visitor\'s side', 'المكتب، جهة الزائر'), t('Empty, with a trace of champagne at the bottom — it was drunk from. Wiped: no fingerprints, no lip marks.', 'فارغة، وفي قاعها أثر شمبانيا — أي شُرب منها. ممسوحة: لا بصمات ولا آثار شفاه.')],
          ['E4', t('Gold chain link', 'حلقة سلسلة ذهبية'), t('Under the curtain hem, by the window', 'تحت طرف الستارة، عند النافذة'), t('18-carat gold, 6 mm, "curb" pattern, bent open as if torn from a chain.', 'ذهب عيار 18، طولها 6 مم، من نمط «الكورب»، مفتوحة كأنها انتُزعت من سلسلة.')],
          ['E5', t('Blue folder "Board Resolution — to be read at midnight"', 'ملف أزرق «قرار مجلس الإدارة — يُقرأ عند منتصف الليل»'), t('Floor near the body', 'الأرض قرب الجثة'), t('Index lists 4 sections. Section 3 is missing. Fingerprints of the victim and of Victoria Hill.', 'الفهرس يذكر 4 أقسام. القسم 3 مفقود. بصمات الضحية وفيكتوريا هيل.')],
          ['E6', t('Handwritten speech notes', 'ملاحظات خطاب بخط اليد'), t('Desk', 'المكتب'), t('Victim\'s handwriting. Text below.', 'بخط الضحية. النص أدناه.')],
          ['E7', t('Master key card M-02', 'البطاقة الرئيسية M-02'), t('Hook in the butler\'s pantry', 'الخطّاف في مخزن كبير الخدم'), t('See Fingerprint Analysis.', 'انظر تحليل البصمات.')],
          ['E8', t('Brass floor lamp', 'مصباح أرضي نحاسي'), t('On the floor by the desk', 'على الأرض بجوار المكتب'), t('No blood, no hair. Not the weapon.', 'لا دم ولا شعر. ليس أداة الجريمة.')],
          ['E9', t('Victim\'s mobile phone', 'هاتف الضحية'), t('Inside jacket pocket', 'الجيب الداخلي للسترة'), t('Unlocked with the family\'s consent. See Phone Messages.', 'فُتح بموافقة العائلة. انظر رسائل الهاتف.')],
        ],
      },
      { type: 'heading', text: t('E5 — index of the blue folder', 'E5 — فهرس الملف الأزرق') },
      {
        type: 'list',
        ordered: true,
        items: [
          t('Opening remarks — 35 years', 'كلمة افتتاحية — 35 عامًا'),
          t('Appointment of a Chief Operating Officer', 'تعيين مدير للعمليات'),
          t('Audit summary — Hollow Oak Consulting Ltd (Ellis & Crane)  ← MISSING', 'ملخص التدقيق — شركة «هولو أوك للاستشارات» (إليس آند كرين)  ← مفقود'),
          t('Proposal: sale of Black Manor', 'مقترح: بيع قصر بلاك'),
        ],
      },
      { type: 'heading', text: t('E6 — speech notes (transcribed)', 'E6 — ملاحظات الخطاب (منقولة)') },
      {
        type: 'handwritten',
        text: t(
          'Midnight —\n1. Thank them all. 35 years!\n2. V. → COO. She earned it.\n3. H.O. — the board deserves the truth. No more covering.\n4. The Manor: sell, and repay every penny.\n5. Bella — let her go with grace.',
          'منتصف الليل —\n1. أشكرهم جميعًا. 35 عامًا!\n2. ف. ← مديرة العمليات. تستحقها.\n3. H.O. — المجلس يستحق الحقيقة. لا مزيد من التستّر.\n4. القصر: يُباع، ويُعاد كل قرش.\n5. بيلا — أتركها ترحل بكرامة.',
        ),
      },
    ],
  },
  {
    id: 'd06',
    number: '06',
    group: 1,
    title: t('Fingerprint Analysis', 'تحليل البصمات'),
    code: t('Forensic laboratory · report FL-5530', 'المختبر الجنائي · تقرير FL-5530'),
    thumb: PAPER.fingerprintCard,
    blocks: [
      { type: 'photo', pic: PAPER.fingerprintCard, caption: t('Reference print card used for comparison.', 'بطاقة البصمات المرجعية المستخدمة في المقارنة.') },
      {
        type: 'table',
        head: [t('Surface', 'السطح'), t('Result', 'النتيجة')],
        rows: [
          [t('E1 bucket', 'الدلو E1'), t('Wiped clean. No prints.', 'ممسوح. لا بصمات.')],
          [t('E2 flute A', 'الكأس A ‏E2'), t('Alexander Black only.', 'ألكسندر بلاك فقط.')],
          [t('E3 flute B', 'الكأس B ‏E3'), t('Wiped clean. No prints.', 'ممسوحة. لا بصمات.')],
          [t('Window latch', 'مزلاج النافذة'), t('Alexander Black (old, partly covered). Over them: smudges with a woven fabric pattern — someone opened the latch through a cloth, such as a handkerchief.', 'بصمات ألكسندر بلاك (قديمة ومغطاة جزئيًا). وفوقها لطخات بنمط نسيج منسوج — أحدهم فتح المزلاج من خلال قطعة قماش، كمنديل.')],
          [t('Study door, inside handle', 'مقبض باب المكتب من الداخل'), t('Wiped clean.', 'ممسوح.')],
          [t('E7 master card M-02', 'البطاقة الرئيسية M-02 ‏E7'), t('Arthur Wells (several, clear). One more partial print from another person: 7 matching points found, 12 are required to name anyone. Cannot be identified.', 'بصمات آرثر ويلز (عدة بصمات واضحة). وبصمة جزئية لشخص آخر: 7 نقاط تطابق، والمطلوب 12 لتحديد هوية أي شخص. لا يمكن التعرف عليها.')],
          [t('E5 folder', 'الملف E5'), t('Alexander Black, Victoria Hill.', 'ألكسندر بلاك، فيكتوريا هيل.')],
          [t('Desk drawer', 'درج المكتب'), t('Alexander Black.', 'ألكسندر بلاك.')],
        ],
      },
      { type: 'photo', pic: PRINT(2, 1), caption: t('Partial print on M-02 (enlarged). Too incomplete to compare.', 'البصمة الجزئية على M-02 (مكبّرة). ناقصة جدًا للمقارنة.') },
      { type: 'note', text: t('Someone cleaned the bucket, flute B and the door handle, and avoided touching the latch with bare fingers.', 'شخص ما نظّف الدلو والكأس B ومقبض الباب، وتجنّب لمس المزلاج بأصابعه العارية.') },
    ],
  },

  // ── III · The People ──────────────────────────────────────
  suspectFile({
    id: 'd07',
    number: '07',
    name: t('Isabella Black', 'إيزابيلا بلاك'),
    portrait: ISABELLA,
    fields: [
      f('Age', 'العمر', '39', '39'),
      f('Relation', 'الصلة', 'Wife of the victim (married 6 years). Former opera singer.', 'زوجة الضحية (متزوجان منذ 6 سنوات). مغنية أوبرا سابقة.'),
      f('Dress that night', 'ملابسها تلك الليلة', 'Black lace gown, ruby earrings and ruby pendant', 'فستان دانتيل أسود، أقراط ياقوت وقلادة ياقوت'),
      f('Mobile', 'الهاتف', '+44 7700 90 1187', '+44 7700 90 1187'),
      f('Key card', 'بطاقة الدخول', '0002 (family: all doors, including the study)', '0002 (عائلية: كل الأبواب بما فيها المكتب)'),
      f('Says she was', 'تقول إنها كانت', '22:15–22:58 in her bedroom with a migraine', '22:15–22:58 في غرفة نومها بسبب صداع نصفي'),
    ],
    background: [
      t('Married Alexander six years ago. Friends describe the marriage as "cold for a year". At 21:40 guests heard the couple argue in the entrance hall. Isabella was heard saying: "You will regret this, Alexander."', 'تزوجت ألكسندر قبل ست سنوات. يصف الأصدقاء الزواج بأنه «بارد منذ عام». في 21:40 سمع الضيوف شجار الزوجين في البهو، وسُمعت إيزابيلا تقول: «ستندم على هذا يا ألكسندر».'),
      t('Under the 2019 will she inherits 40% of the estate. Under their marriage contract, a divorce would leave her with a fixed sum worth far less.', 'بموجب وصية 2019 ترث 40% من التركة. أما بموجب عقد الزواج فإن الطلاق يمنحها مبلغًا ثابتًا أقل بكثير.'),
    ],
    interest: [
      t('Strong money motive: as a widow she inherits far more than as a divorcee.', 'دافع مالي قوي: كأرملة ترث أكثر بكثير مما ستحصل عليه كمطلّقة.'),
      t('Public argument with the victim one hour before his death.', 'شجار علني مع الضحية قبل وفاته بساعة.'),
      t('Out of the ballroom from 22:15 to 22:58 (CCTV).', 'غائبة عن قاعة الحفل من 22:15 إلى 22:58 (الكاميرات).'),
      t('Her card opens the study.', 'بطاقتها تفتح المكتب.'),
    ],
    speaker: t('I. Black', 'إ. بلاك'),
    interview: [
      { q: true, text: t('What was the argument about at 21:40?', 'ما سبب الشجار في 21:40؟') },
      { text: t('Private matters. Every marriage has them.', 'أمور خاصة. كل زواج فيه مثلها.') },
      { q: true, text: t('Guests heard you say "You will regret this".', 'سمعك الضيوف تقولين «ستندم على هذا».') },
      { text: t('People say things when they are angry. It was not a threat.', 'الناس يقولون أشياء حين يغضبون. لم يكن تهديدًا.') },
      { q: true, text: t('Where were you between 22:15 and 23:00?', 'أين كنتِ بين 22:15 و23:00؟') },
      { text: t('In my bedroom upstairs. I had a terrible migraine. I lay in the dark and saw no one.', 'في غرفة نومي في الطابق العلوي. كان عندي صداع نصفي فظيع. استلقيت في الظلام ولم أرَ أحدًا.') },
      { q: true, text: t('Did you use your phone during that time?', 'هل استخدمتِ هاتفك خلال ذلك الوقت؟') },
      { text: t('…I don\'t remember. Perhaps.', '…لا أذكر. ربما.') },
      { q: true, text: t('Did you go to the study tonight?', 'هل ذهبتِ إلى المكتب الليلة؟') },
      { text: t('No. Check your machines, Sergeant. My card was in my bag all night.', 'لا. افحص أجهزتك يا سيادة الرقيب. كانت بطاقتي في حقيبتي طوال الليل.') },
      { q: true, text: t('Did your husband know you wanted a divorce?', 'هل كان زوجك يعلم أنك تريدين الطلاق؟') },
      { text: t('(long silence) I would like my lawyer now.', '(صمت طويل) أريد محاميّ الآن.') },
    ],
    note: t('Hiding something about the call? Check her phone and the staff statements.', 'تُخفي شيئًا بخصوص المكالمة؟ راجع هاتفها وأقوال الطاقم.'),
  }),
  suspectFile({
    id: 'd08',
    number: '08',
    name: t('Henry Morgan', 'هنري مورغان'),
    portrait: HENRY,
    fields: [
      f('Age', 'العمر', '61', '61'),
      f('Relation', 'الصلة', 'Co-founder and managing director of Black & Morgan Holdings. Friends with the victim since university.', 'الشريك المؤسس والمدير التنفيذي لـ«بلاك آند مورغان القابضة». صديق الضحية منذ الجامعة.'),
      f('Dress that night', 'ملابسه تلك الليلة', 'Charcoal dinner suit with waistcoat, gold-rimmed spectacles, his late father\'s gold pocket watch on an Albert chain', 'بدلة سهرة رمادية داكنة مع صدرية، نظارة بإطار ذهبي، وساعة جيب ذهبية ورثها عن والده معلقة بسلسلة «ألبرت»'),
      f('Mobile', 'الهاتف', '+44 7700 90 4471', '+44 7700 90 4471'),
      f('Key card', 'بطاقة الدخول', '0044 (partner: guest wing and study)', '0044 (شريك: جناح الضيوف والمكتب)'),
      f('Says he was', 'يقول إنه كان', 'In the ballroom from 20:00 until the body was found, mostly at the card table by the bar', 'في قاعة الحفل من 20:00 حتى اكتشاف الجثة، غالبًا عند طاولة الورق بجوار البار'),
    ],
    background: [
      t('Built the company with Alexander from one rented office in 1990. As managing director he signs payments and contracts. Close to the family; has his own room in the guest wing and stays at the manor often.', 'بنى الشركة مع ألكسندر انطلاقًا من مكتب مستأجر واحد عام 1990. بصفته المدير التنفيذي يوقّع المدفوعات والعقود. قريب من العائلة؛ له غرفة خاصة في جناح الضيوف ويقيم في القصر كثيرًا.'),
      t('Gave the warmest speech of the evening at 20:45: "Thirty-five years, and I would do every day of it again."', 'ألقى أدفأ كلمة في السهرة عند 20:45: «خمسة وثلاثون عامًا، ولو عاد بي الزمن لعشتُ كل يوم منها من جديد».'),
    ],
    interest: [
      t('Calm and helpful during questioning. Asked twice whether "the police have found the missing papers".', 'هادئ ومتعاون أثناء الاستجواب. سأل مرتين إن كانت «الشرطة قد وجدت الأوراق المفقودة».'),
      t('Declined to hand over his mobile phone without a warrant.', 'رفض تسليم هاتفه المحمول دون أمر قضائي.'),
      t('Has his own card for the study.', 'لديه بطاقة خاصة تفتح المكتب.'),
    ],
    speaker: t('H. Morgan', 'هـ. مورغان'),
    interview: [
      { q: true, text: t('Where were you between 22:30 and 23:00?', 'أين كنت بين 22:30 و23:00؟') },
      { text: t('In the ballroom, Sergeant. At the card table, then at the bar under the gallery. I never left the ballroom all night.', 'في قاعة الحفل يا سيادة الرقيب. عند طاولة الورق، ثم عند البار تحت الشرفة الداخلية. لم أغادر القاعة طوال الليل.') },
      { q: true, text: t('When did you last speak to Mr Black?', 'متى تحدثت آخر مرة مع السيد بلاك؟') },
      { text: t('After my speech, around nine. A few words, nothing private. We had no private conversation at all tonight; he was busy with his guests.', 'بعد كلمتي، حوالي التاسعة. بضع كلمات، لا شيء خاص. لم يكن بيننا أي حديث خاص الليلة؛ كان مشغولًا بضيوفه.') },
      { q: true, text: t('Did he message you this evening?', 'هل راسلك هذا المساء؟') },
      { text: t('No. The last message I had from Alex was weeks ago, about a contract.', 'لا. آخر رسالة وصلتني من أليكس كانت قبل أسابيع، بشأن عقد.') },
      { q: true, text: t('Do you know a company called Hollow Oak Consulting?', 'هل تعرف شركة اسمها «هولو أوك للاستشارات»؟') },
      { text: t('Hollow Oak? No. It means nothing to me. We work with hundreds of suppliers.', 'هولو أوك؟ لا. لا يعني لي شيئًا. نتعامل مع مئات الموردين.') },
      { q: true, text: t('Did you go outside at any time tonight?', 'هل خرجت من المبنى في أي وقت الليلة؟') },
      { text: t('In that storm? Certainly not. I never set foot outside.', 'في تلك العاصفة؟ بالطبع لا. لم أضع قدمي خارج البيت.') },
      { q: true, text: t('What was Mr Black going to announce at midnight?', 'ماذا كان السيد بلاك سيعلن عند منتصف الليل؟') },
      { text: t('I imagine the new appointment — Victoria, perhaps. Alex loved a surprise.', 'أظن أنه تعيين جديد — فيكتوريا ربما. كان أليكس يحب المفاجآت.') },
    ],
  }),
  suspectFile({
    id: 'd09',
    number: '09',
    name: t('Victoria Hill', 'فيكتوريا هيل'),
    portrait: VICTORIA,
    fields: [
      f('Age', 'العمر', '45', '45'),
      f('Relation', 'الصلة', 'Executive assistant to the victim for 12 years', 'المساعدة التنفيذية للضحية منذ 12 عامًا'),
      f('Dress that night', 'ملابسها تلك الليلة', 'Black trouser suit, small pearl earrings', 'بدلة سوداء بسروال، أقراط لؤلؤ صغيرة'),
      f('Mobile', 'الهاتف', '+44 7700 90 3302', '+44 7700 90 3302'),
      f('Key card', 'بطاقة الدخول', '0117 (staff: study and office)', '0117 (موظفة: المكتب والإدارة)'),
      f('Says she was', 'تقول إنها كانت', 'In the study 22:24–22:29, then in the ballroom running the gift table and the midnight programme', 'في المكتب 22:24–22:29، ثم في قاعة الحفل تدير طاولة الهدايا وبرنامج منتصف الليل'),
    ],
    background: [
      t('Organised the gala. Known in the company as "the only person Alexander listens to". A maid reports overhearing Mr Black say last week that "Victoria\'s days in that office are over".', 'نظّمت الحفل. معروفة في الشركة بأنها «الشخص الوحيد الذي يصغي إليه ألكسندر». تقول إحدى الخادمات إنها سمعت السيد بلاك يقول الأسبوع الماضي إن «أيام فيكتوريا في ذلك المكتب انتهت».'),
    ],
    interest: [
      t('The last known person to see the victim alive, alone with him in the study.', 'آخر شخص معروف رأى الضحية حيًّا، وكانت وحدها معه في المكتب.'),
      t('Her fingerprints are on the blue folder, whose section 3 is missing.', 'بصماتها على الملف الأزرق الذي فُقد قسمه الثالث.'),
      t('May have believed she was about to be dismissed.', 'ربما ظنّت أنها على وشك أن تُفصل.'),
    ],
    speaker: t('V. Hill', 'ف. هيل'),
    interview: [
      { q: true, text: t('Why did you go to the study?', 'لماذا ذهبتِ إلى المكتب؟') },
      { text: t('He messaged me at 21:52 to bring the blue folder at 22:25, sealed. I went in at 22:24 with my card and gave it to him.', 'راسلني في 21:52 لأحضر الملف الأزرق في 22:25 مختومًا. دخلت في 22:24 ببطاقتي وسلّمته إياه.') },
      { q: true, text: t('How was he?', 'كيف كان حاله؟') },
      { text: t('Calm. Nervous, maybe. He had poured two glasses of champagne. I joked that one was for me; he said, "No — I\'m expecting an old friend." He told me to go back and keep the guests happy.', 'هادئ. متوتر ربما. كان قد سكب كأسي شمبانيا. مازحته بأن إحداهما لي؛ فقال: «لا — أنتظر صديقًا قديمًا». وطلب مني العودة والاهتمام بالضيوف.') },
      { q: true, text: t('Did you read the folder?', 'هل قرأتِ الملف؟') },
      { text: t('It was sealed. I prepared the index only. The audit section came straight from the accountants in a sealed envelope; I put it in without opening it.', 'كان مختومًا. أعددت الفهرس فقط. قسم التدقيق وصل مباشرة من المحاسبين في مظروف مختوم، فوضعته دون أن أفتحه.') },
      { q: true, text: t('Did you know he planned to remove you from your post?', 'هل كنتِ تعلمين أنه يخطط لإبعادك عن منصبك؟') },
      { text: t('Remove me? (laughs) Is that what people are saying? Ask Ruth Adams in HR.', 'إبعادي؟ (تضحك) هل هذا ما يقوله الناس؟ اسأل روث آدامز في الموارد البشرية.') },
      { q: true, text: t('Where were you after 22:29?', 'أين كنتِ بعد 22:29؟') },
      { text: t('Back in the ballroom by half past ten, at the gift table, until Arthur raised the alarm. A hundred people saw me.', 'عدت إلى قاعة الحفل قبل العاشرة والنصف، عند طاولة الهدايا، حتى أطلق آرثر الإنذار. مئة شخص رأوني.') },
    ],
  }),
  suspectFile({
    id: 'd10',
    number: '10',
    name: t('James Collins', 'جيمس كولنز'),
    portrait: JAMES,
    fields: [
      f('Age', 'العمر', '60', '60'),
      f('Relation', 'الصلة', 'Chairman of Collins Maritime; was negotiating a merger with Black & Morgan', 'رئيس «كولنز البحرية»؛ كان يتفاوض على اندماج مع «بلاك آند مورغان»'),
      f('Dress that night', 'ملابسه تلك الليلة', 'Navy three-piece suit, steel wristwatch, no spectacles', 'بدلة كحلية من ثلاث قطع، ساعة يد فولاذية، بلا نظارة'),
      f('Mobile', 'الهاتف', '+44 7700 90 5528', '+44 7700 90 5528'),
      f('Key card', 'بطاقة الدخول', 'None (guest)', 'لا يوجد (ضيف)'),
      f('Says he was', 'يقول إنه كان', 'On the front porch smoking a cigar from about 22:20 to 22:45', 'على شرفة المدخل الأمامية يدخّن سيجارًا من حوالي 22:20 إلى 22:45'),
    ],
    background: [
      t('Collins Maritime is deep in debt. The merger with Black & Morgan was its last chance. On 12 December the victim cancelled it by email.', '«كولنز البحرية» غارقة في الديون، وكان الاندماج مع «بلاك آند مورغان» فرصتها الأخيرة. في 12 ديسمبر ألغاه الضحية برسالة إلكترونية.'),
      t('At 21:05, at the bar, Collins argued loudly with the victim. The bartender heard: "You\'ll ruin me, Alex. I won\'t let it happen."', 'في 21:05 عند البار تشاجر كولنز بصوت عالٍ مع الضحية. سمعه الساقي يقول: «ستدمّرني يا أليكس. لن أسمح بذلك».'),
    ],
    interest: [
      t('Clear motive: the cancelled merger could ruin him.', 'دافع واضح: إلغاء الاندماج قد يدمّره.'),
      t('Openly threatened the victim.', 'هدّد الضحية علنًا.'),
      t('Was outside, near the place where the weapon was found, at the time of the murder.', 'كان في الخارج، قرب المكان الذي وُجد فيه السلاح، وقت الجريمة.'),
    ],
    speaker: t('J. Collins', 'ج. كولنز'),
    interview: [
      { q: true, text: t('You threatened Mr Black at 21:05.', 'هدّدت السيد بلاك في 21:05.') },
      { text: t('I lost my temper. He tore up two years of work with one email. But I don\'t kill people, Sergeant — I sue them.', 'فقدت أعصابي. مزّق عامين من العمل برسالة واحدة. لكني لا أقتل الناس يا سيادة الرقيب — أقاضيهم.') },
      { q: true, text: t('Did you try to see him again?', 'هل حاولت رؤيته مرة أخرى؟') },
      { text: t('I texted him at 22:06 asking for five minutes. He never answered. So I went out for a cigar to calm down.', 'أرسلت له رسالة في 22:06 أطلب خمس دقائق. لم يرد أبدًا. فخرجت لأدخّن سيجارًا وأهدأ.') },
      { q: true, text: t('Where exactly?', 'أين بالضبط؟') },
      { text: t('Under the portico at the top of the front steps. It\'s covered. I stayed there till the rain started blowing in, around quarter to eleven.', 'تحت الرواق المسقوف أعلى درج المدخل. وهو مسقوف. بقيت هناك حتى بدأ المطر يهبّ إلى الداخل، حوالي الحادية عشرة إلا ربعًا.') },
      { q: true, text: t('Did you see or hear anything?', 'هل رأيت أو سمعت شيئًا؟') },
      { text: t('Just before I went in there was a clang, metal, in the flowerbed to my right. I thought the wind had knocked a lantern down. I didn\'t go and look — it was pouring.', 'قبل أن أدخل بقليل سمعت قرقعة، صوت معدن، في حوض الزهور على يميني. ظننت أن الريح أسقطت فانوسًا. لم أذهب لأرى — كان المطر غزيرًا.') },
      { q: true, text: t('Did you look up at the house?', 'هل نظرت إلى أعلى، نحو البيت؟') },
      { text: t('I looked towards the noise. It was dark. I saw nothing.', 'نظرت نحو الصوت. كان المكان مظلمًا. لم أرَ شيئًا.') },
    ],
  }),
  suspectFile({
    id: 'd11',
    number: '11',
    name: t('Arthur Wells', 'آرثر ويلز'),
    portrait: ARTHUR,
    fields: [
      f('Age', 'العمر', '66', '66'),
      f('Relation', 'الصلة', 'Butler of Black Manor for 31 years', 'كبير خدم قصر بلاك منذ 31 عامًا'),
      f('Dress that night', 'ملابسه تلك الليلة', 'Black tailcoat, white waistcoat and bow tie, white serving gloves. No watch.', 'معطف ذيل أسود، صدرية وربطة عنق فراشة بيضاوان، قفازات تقديم بيضاء. بلا ساعة.'),
      f('Mobile', 'الهاتف', 'None — uses the house phone', 'لا يوجد — يستخدم هاتف المنزل'),
      f('Key card', 'بطاقة الدخول', 'M-02 (staff master: all doors)', 'M-02 (بطاقة رئيسية للطاقم: كل الأبواب)'),
      f('Says he was', 'يقول إنه كان', 'Serving in the ballroom; built the champagne tower from 22:30', 'يقدّم الضيافة في قاعة الحفل؛ وبنى برج الشمبانيا ابتداءً من 22:30'),
    ],
    background: [
      t('Has served the family since before Alexander inherited the manor. Lives in the staff cottage. Unmarried; staff say the house "is his whole life".', 'يخدم العائلة منذ ما قبل أن يرث ألكسندر القصر. يقيم في كوخ الطاقم. غير متزوج؛ يقول الطاقم إن البيت «هو حياته كلها».'),
      t('On 12 December an estate agent confirmed the valuation of the manor for a sale. All staff contracts would end at the sale.', 'في 12 ديسمبر أكّد وكيل عقارات تقييم القصر تمهيدًا لبيعه، وتنتهي عقود جميع الطاقم عند البيع.'),
    ],
    interest: [
      t('His master card M-02 opened the study at 22:36 — inside the time of death.', 'بطاقته الرئيسية M-02 فتحت المكتب في 22:36 — ضمن وقت الوفاة.'),
      t('Knew about the planned sale of the house he loves.', 'كان يعلم ببيع البيت الذي يحبه.'),
      t('Brought the silver bucket — the weapon — to the study himself at 22:05.', 'أحضر بنفسه الدلو الفضّي — أداة الجريمة — إلى المكتب في 22:05.'),
      t('Found the body.', 'هو من وجد الجثة.'),
    ],
    speaker: t('A. Wells', 'آ. ويلز'),
    interview: [
      { q: true, text: t('Your card opened the study at 22:36.', 'بطاقتك فتحت المكتب في 22:36.') },
      { text: t('That is impossible, Sergeant. At 22:36 I was on a ladder in the ballroom, building the champagne tower in front of everyone.', 'هذا مستحيل يا سيادة الرقيب. في 22:36 كنت على سلّم في قاعة الحفل أبني برج الشمبانيا أمام الجميع.') },
      { q: true, text: t('Where was your card?', 'أين كانت بطاقتك؟') },
      { text: t('On its hook in the pantry. When I serve I wear gloves and a tailcoat with no proper pocket, so I hang it there. I have done so for years. Everyone in the house knows it.', 'على خطّافها في المخزن. حين أقدّم الضيافة أرتدي القفازات ومعطفًا بلا جيب مناسب، فأعلّقها هناك. أفعل ذلك منذ سنوات، والجميع في البيت يعرف ذلك.') },
      { q: true, text: t('Who else goes into the pantry?', 'من يدخل المخزن غيرك؟') },
      { text: t('Staff. And anyone who uses the service corridor — it runs from the ballroom\'s service door, past the pantry and the kitchen, to the east wing.', 'الطاقم. وكل من يستخدم ممر الخدمة — يمتد من باب الخدمة في قاعة الحفل، مرورًا بالمخزن والمطبخ، حتى الجناح الشرقي.') },
      { q: true, text: t('Tell me about 22:05.', 'حدّثني عمّا جرى في 22:05.') },
      { text: t('Mr Black rang for champagne, the silver bucket with ice, and two flutes. Two — he was expecting someone. I left at 22:07; he was alone.', 'طلب السيد بلاك شمبانيا، والدلو الفضّي بالثلج، وكأسين. كأسين — كان ينتظر أحدًا. غادرت في 22:07؛ وكان وحده.') },
      { q: true, text: t('Did you know the manor was to be sold?', 'هل كنت تعلم أن القصر سيُباع؟') },
      { text: t('Yes. I saw the agent\'s letter on his desk last week. Thirty-one years… It broke my heart. But I would sooner have died than hurt him.', 'نعم. رأيت رسالة الوكيل على مكتبه الأسبوع الماضي. واحد وثلاثون عامًا… انفطر قلبي. لكني كنت أفضّل الموت على أن أؤذيه.') },
      { q: true, text: t('What did you find at 23:12?', 'ماذا وجدت في 23:12؟') },
      { text: t('I took my card from the hook — it was there — and opened the study. The window was open, the rain was coming in, and he was on the floor. The bucket was gone.', 'أخذت بطاقتي من الخطّاف — كانت في مكانها — وفتحت المكتب. كانت النافذة مفتوحة والمطر يدخل، وكان على الأرض. والدلو قد اختفى.') },
    ],
  }),
  {
    id: 'd12',
    number: '12',
    group: 2,
    title: t('Staff Statements', 'أقوال طاقم الخدمة'),
    code: t('Statements taken 00:30–02:00', 'أقوال أُخذت 00:30–02:00'),
    thumb: PAPER.indexCard,
    blocks: [
      { type: 'heading', text: t('Tom Becket — sous-chef', 'توم بيكيت — مساعد رئيس الطهاة') },
      {
        type: 'p',
        text: t(
          '"At about 22:35 — I know, because I\'d just looked at the clock; the tower was going up at 22:40 — a gentleman came along the service corridor from the ballroom end, walking towards the pantry and the east wing. Guests aren\'t meant to be back there. Dark dinner suit, gold spectacles. A gold watch chain across his waistcoat caught the light. He kept his head down; I didn\'t see his face properly.',
          '«حوالي الساعة 22:35 — أعرف ذلك لأني كنت قد نظرت إلى الساعة للتو؛ فبرج الشمبانيا كان سيُرفع في 22:40 — جاء رجل نبيل عبر ممر الخدمة من جهة قاعة الحفل، متجهًا نحو المخزن والجناح الشرقي. الضيوف لا يُفترض أن يأتوا إلى هناك. بدلة سهرة داكنة، ونظارة ذهبية. وسلسلة ساعة ذهبية على صدريته لمعت في الضوء. كان مطأطئ الرأس؛ لم أرَ وجهه جيدًا.',
        ),
      },
      {
        type: 'p',
        text: t(
          'About a quarter of an hour later he came back the other way, fast, towards the ballroom. The shoulders of his jacket were wet, like he\'d been out in the rain. I thought he\'d sneaked out for a smoke."',
          'وبعد ربع ساعة تقريبًا عاد في الاتجاه المعاكس مسرعًا نحو قاعة الحفل. كان كتفا سترته مبللين، كأنه كان تحت المطر. ظننت أنه تسلّل ليدخّن».',
        ),
      },
      { type: 'heading', text: t('Nora Finch — housemaid', 'نورا فينش — خادمة') },
      {
        type: 'p',
        text: t(
          '"I took tea to the conservatory at about half past ten. Mrs Black was there, on her mobile, crying. She said something about \'the papers\' and \'my lawyer will send them on Monday\'. She was still there at quarter to eleven when I went back for the cups. The conservatory is at the far west end, past the ballroom.',
          '«أخذت الشاي إلى البيت الزجاجي حوالي العاشرة والنصف. كانت السيدة بلاك هناك، على هاتفها، تبكي. قالت شيئًا عن «الأوراق» و«محاميّ سيرسلها يوم الاثنين». وكانت لا تزال هناك في الحادية عشرة إلا ربعًا حين عدت لأخذ الفناجين. البيت الزجاجي في أقصى الطرف الغربي، بعد قاعة الحفل.',
        ),
      },
      {
        type: 'p',
        text: t(
          'Last week I heard Mr Black on the phone in his study say "Victoria\'s days in that office are over." I don\'t know what he meant."',
          'والأسبوع الماضي سمعت السيد بلاك يقول على الهاتف في مكتبه: «أيام فيكتوريا في ذلك المكتب انتهت». لا أعرف ماذا كان يقصد».',
        ),
      },
      { type: 'heading', text: t('Ollie Grant — bartender (catering company)', 'أولي غرانت — ساقي (شركة الضيافة)') },
      {
        type: 'p',
        text: t(
          '"Mr Collins and Mr Black had words at the bar at about five past nine — Mr Collins said, \'You\'ll ruin me, Alex. I won\'t let it happen.\' Mr Morgan played cards at the table next to the bar most of the evening. From about half ten to ten to eleven the bar was empty — everybody went to watch the champagne tower. I didn\'t see Mr Morgan in that time. He was back at his table just before eleven."',
          '«تبادل السيد كولنز والسيد بلاك كلامًا حادًا عند البار حوالي التاسعة وخمس دقائق — قال السيد كولنز: «ستدمّرني يا أليكس. لن أسمح بذلك». أما السيد مورغان فقد لعب الورق على الطاولة المجاورة للبار معظم السهرة. من حوالي العاشرة والنصف حتى الحادية عشرة إلا عشر دقائق كان البار خاليًا — ذهب الجميع لمشاهدة برج الشمبانيا. لم أرَ السيد مورغان خلال ذلك الوقت. عاد إلى طاولته قبل الحادية عشرة بقليل».',
        ),
      },
      { type: 'heading', text: t('Peter Lang — security officer', 'بيتر لانغ — ضابط الأمن') },
      {
        type: 'p',
        text: t(
          '"The card system and the cameras run on the same clock, synchronised every night — the times match to the second. Camera 3 in the east corridor has been out of order since 10 December; Mr Wells reported it and the engineer was due on Monday. There are two master cards: M-01 stays in the safe in my office all night — I checked, it was there — and M-02 is Mr Wells\'s. A card tells you which card opened a door. It does not tell you whose hand was holding it."',
          '«نظام البطاقات والكاميرات يعملان على الساعة نفسها، وتُضبط كل ليلة — الأوقات متطابقة حتى الثانية. الكاميرا 3 في الممر الشرقي معطلة منذ 10 ديسمبر؛ أبلغ عنها السيد ويلز وكان الفني سيأتي يوم الاثنين. توجد بطاقتان رئيسيتان: M-01 تبقى في الخزنة في مكتبي طوال الليل — تحققت منها وكانت هناك — وM-02 هي بطاقة السيد ويلز. البطاقة تخبرك أي بطاقة فتحت الباب، لكنها لا تخبرك أي يدٍ كانت تحملها».',
        ),
      },
    ],
  },

  // ── IV · The Records ──────────────────────────────────────
  {
    id: 'd13',
    number: '13',
    group: 3,
    title: t('Key Card Access Log', 'سجل بطاقات الدخول'),
    code: t('SecureEntry v4 · export 14 Dec 00:20 · times synchronised with CCTV', 'SecureEntry v4 · استخراج 14 ديسمبر 00:20 · الأوقات متزامنة مع الكاميرات'),
    thumb: FORMS.library,
    blocks: [
      {
        type: 'p',
        text: t(
          '"IN" = a card was presented at the reader. "EXIT" = the door was opened from inside with the exit button; no card is needed and no name is recorded.',
          '«دخول» = قُدّمت بطاقة عند القارئ. «خروج» = فُتح الباب من الداخل بزر الخروج؛ لا يلزم بطاقة ولا يُسجَّل اسم.',
        ),
      },
      { type: 'heading', text: t('Reader STUDY-01 (study door)', 'القارئ STUDY-01 (باب المكتب)') },
      {
        type: 'table',
        mono: true,
        head: [t('Time', 'الوقت'), t('Event', 'الحدث'), t('Card', 'البطاقة'), t('Holder', 'حاملها')],
        rows: [
          ['21:58:12', t('IN', 'دخول'), '0001', t('A. Black', 'أ. بلاك')],
          ['22:05:40', t('IN', 'دخول'), 'M-02', t('Staff master — A. Wells', 'رئيسية للطاقم — آ. ويلز')],
          ['22:07:02', t('EXIT', 'خروج'), '—', '—'],
          ['22:24:40', t('IN', 'دخول'), '0117', t('V. Hill', 'ف. هيل')],
          ['22:29:05', t('EXIT', 'خروج'), '—', '—'],
          ['22:36:18', t('IN', 'دخول'), 'M-02', t('Staff master — A. Wells', 'رئيسية للطاقم — آ. ويلز')],
          ['22:49:51', t('EXIT', 'خروج'), '—', '—'],
          ['23:12:30', t('IN', 'دخول'), 'M-02', t('Staff master — A. Wells', 'رئيسية للطاقم — آ. ويلز')],
          ['23:13:02', t('ALARM — door held open', 'إنذار — الباب مفتوح'), '—', '—'],
        ],
      },
      { type: 'heading', text: t('Other readers, same evening', 'قارئات أخرى، المساء نفسه') },
      {
        type: 'table',
        mono: true,
        head: [t('Time', 'الوقت'), t('Reader', 'القارئ'), t('Event', 'الحدث'), t('Card', 'البطاقة'), t('Holder', 'حاملها')],
        rows: [
          ['19:52:31', t('GUEST-WING', 'جناح الضيوف'), t('IN', 'دخول'), '0044', t('H. Morgan', 'هـ. مورغان')],
          ['20:10:05', t('OFFICE', 'الإدارة'), t('IN', 'دخول'), '0117', t('V. Hill', 'ف. هيل')],
          ['21:30:44', t('CELLAR', 'القبو'), t('IN', 'دخول'), 'M-02', t('Staff master — A. Wells', 'رئيسية للطاقم — آ. ويلز')],
          ['21:44:10', t('MASTER-BED', 'الجناح الرئيسي'), t('IN', 'دخول'), '0002', t('I. Black', 'إ. بلاك')],
          ['21:47:52', t('MASTER-BED', 'الجناح الرئيسي'), t('EXIT', 'خروج'), '—', '—'],
          ['23:58:15', t('GUEST-WING', 'جناح الضيوف'), t('IN', 'دخول'), '0044', t('H. Morgan', 'هـ. مورغان')],
        ],
      },
      { type: 'note', text: t('Cards 0002 (I. Black) and 0044 (H. Morgan) both open the study. Neither was used at the study that night.', 'البطاقتان 0002 (إ. بلاك) و0044 (هـ. مورغان) تفتحان المكتب. لم تُستخدم أيٌّ منهما عند المكتب تلك الليلة.') },
    ],
  },
  {
    id: 'd14',
    number: '14',
    group: 3,
    title: t('CCTV Log', 'سجل كاميرات المراقبة'),
    code: t('Reviewed by DC Amira Saleh · cameras CAM-1, CAM-2, CAM-4 (CAM-3 out of order)', 'راجعته المحققة أميرة صالح · الكاميرات CAM-1 وCAM-2 وCAM-4 (CAM-3 معطلة)'),
    thumb: PAPER.magnifierLabel,
    blocks: [
      {
        type: 'fields',
        rows: [
          f('CAM-1', 'CAM-1', 'Front porch and front steps (looks down from above the door)', 'شرفة المدخل ودرجه (تطلّ من أعلى الباب)'),
          f('CAM-2', 'CAM-2', 'Ballroom, wide view. Cannot see the area under the gallery (bar and card table)', 'قاعة الحفل، زاوية واسعة. لا ترى المنطقة الواقعة تحت الشرفة الداخلية (البار وطاولة الورق)'),
          f('CAM-3', 'CAM-3', 'East corridor (to the study) — OUT OF ORDER since 10 Dec', 'الممر الشرقي (نحو المكتب) — معطلة منذ 10 ديسمبر'),
          f('CAM-4', 'CAM-4', 'Kitchen doorway on the service corridor (does not show the pantry)', 'باب المطبخ على ممر الخدمة (لا تُظهر المخزن)'),
        ],
      },
      { type: 'heading', text: t('CAM-2 · Ballroom', 'CAM-2 · قاعة الحفل') },
      {
        type: 'table',
        mono: true,
        head: [t('Time', 'الوقت'), t('What is seen', 'ما يظهر')],
        rows: [
          ['21:15:02', t('A. Black gives his toast from the stage.', 'أ. بلاك يلقي نخبه من المنصة.')],
          ['22:15:30', t('I. Black leaves through the west doors (towards the conservatory and the stairs).', 'إ. بلاك تغادر عبر الأبواب الغربية (نحو البيت الزجاجي والدرج).')],
          ['22:20:10', t('J. Collins leaves through the main doors towards the entrance hall.', 'ج. كولنز يغادر عبر الأبواب الرئيسية نحو البهو.')],
          ['22:31:15', t('V. Hill enters from the hall, goes to the gift table. Visible there without a break until 23:13.', 'ف. هيل تدخل من البهو وتتجه إلى طاولة الهدايا. تظهر هناك دون انقطاع حتى 23:13.')],
          ['22:32:40', t('H. Morgan seen at the edge of the gallery, walking towards the bar. Not visible after 22:33.', 'هـ. مورغان يظهر عند طرف الشرفة الداخلية متجهًا نحو البار. لا يظهر بعد 22:33.')],
          ['22:30–22:52', t('A. Wells on a step-ladder in the centre of the room building the champagne tower, then pouring. In view the whole time.', 'آ. ويلز على سلّم في وسط القاعة يبني برج الشمبانيا ثم يصبّ. ظاهر طوال الوقت.')],
          ['22:40:00', t('Champagne tower complete. Most guests gather around it.', 'اكتمال برج الشمبانيا. يتجمع معظم الضيوف حوله.')],
          ['22:48:30', t('J. Collins returns through the main doors, brushing rain from his sleeves only.', 'ج. كولنز يعود عبر الأبواب الرئيسية، ينفض المطر عن كُمّيه فقط.')],
          ['22:53:20', t('H. Morgan comes out of the service door beside the bar, dabbing the shoulders of his jacket with a handkerchief.', 'هـ. مورغان يخرج من باب الخدمة بجوار البار، ويجفّف كتفي سترته بمنديل.')],
          ['22:58:05', t('I. Black returns through the west doors.', 'إ. بلاك تعود عبر الأبواب الغربية.')],
          ['23:13:40', t('A. Wells runs in; guests turn towards the hall.', 'آ. ويلز يدخل راكضًا؛ يلتفت الضيوف نحو البهو.')],
        ],
      },
      { type: 'heading', text: t('CAM-1 · Front porch', 'CAM-1 · شرفة المدخل') },
      {
        type: 'table',
        mono: true,
        head: [t('Time', 'الوقت'), t('What is seen', 'ما يظهر')],
        rows: [
          ['22:22:05', t('J. Collins comes out and stands under the covered portico, lights a cigar.', 'ج. كولنز يخرج ويقف تحت الرواق المسقوف ويشعل سيجارًا.')],
          ['22:22–22:47', t('J. Collins stays under the portico the whole time. Heavy rain in front of him.', 'ج. كولنز يبقى تحت الرواق طوال الوقت. مطر غزير أمامه.')],
          ['22:47:10', t('A shiny metal object falls from the upper right of the picture (the east side of the house, above the frame) into the flowerbed by the steps.', 'جسم معدني لامع يسقط من أعلى يمين الصورة (الجهة الشرقية للبيت، أعلى الإطار) في حوض الزهور بجوار الدرج.')],
          ['22:47:14', t('J. Collins turns towards the flowerbed, stands still for a few seconds.', 'ج. كولنز يلتفت نحو حوض الزهور ويقف ساكنًا بضع ثوانٍ.')],
          ['22:47:40', t('J. Collins goes back inside.', 'ج. كولنز يعود إلى الداخل.')],
        ],
      },
      { type: 'photo', pic: SHOTS.steps, caption: t('The front steps and the flowerbed seen from the drive (daylight reference, 14 Dec).', 'درج المدخل وحوض الزهور من الممر الخارجي (صورة مرجعية، 14 ديسمبر).') },
      { type: 'heading', text: t('CAM-4 · Kitchen doorway', 'CAM-4 · باب المطبخ') },
      {
        type: 'table',
        mono: true,
        head: [t('Time', 'الوقت'), t('What is seen', 'ما يظهر')],
        rows: [
          ['22:33–22:37', t('T. Becket (sous-chef) stands in the kitchen doorway, looking down the corridor towards the pantry. The corridor itself is outside the picture.', 'ت. بيكيت (مساعد الطاهي) يقف عند باب المطبخ وينظر في الممر نحو المخزن. الممر نفسه خارج الصورة.')],
          ['22:50–22:53', t('T. Becket in the doorway again, turns his head quickly to follow someone passing.', 'ت. بيكيت عند الباب مجددًا، يدير رأسه بسرعة ليتابع شخصًا مارًّا.')],
        ],
      },
    ],
  },
  {
    id: 'd15',
    number: '15',
    group: 3,
    title: t('Emails', 'رسائل البريد الإلكتروني'),
    code: t("From the victim's company account, 11–12 Dec", 'من حساب الضحية في الشركة، 11–12 ديسمبر'),
    thumb: PAPER.envelope,
    blocks: [
      {
        type: 'email',
        from: 'Margaret Ellis <m.ellis@elliscrane.co.uk>',
        to: 'Alexander Black',
        date: '11 Dec 2025, 18:02',
        subject: t('CONFIDENTIAL — audit findings', 'سرّي — نتائج التدقيق'),
        body: t(
          'Alexander,\n\nOur review is complete. Between 2021 and 2025, 37 payments totalling £2,412,000 were made to Hollow Oak Consulting Ltd. We found no work, report or service behind any of them.\n\nEvery payment was approved with the managing director\'s personal digital signature. Hollow Oak\'s bank account is in Jersey; its only director is an 84-year-old woman in a care home.\n\nThe full summary is sealed and on its way to Victoria for your board folder, as you asked. I strongly advise you to go to the police before you speak to anyone involved.\n\nMargaret Ellis\nEllis & Crane, Forensic Accountants',
          'ألكسندر،\n\nاكتملت مراجعتنا. بين 2021 و2025 صُرفت 37 دفعة مجموعها 2,412,000 جنيه إسترليني لشركة «هولو أوك للاستشارات». لم نجد أي عمل أو تقرير أو خدمة مقابل أيٍّ منها.\n\nكل دفعة اعتُمدت بالتوقيع الرقمي الشخصي للمدير التنفيذي. حساب «هولو أوك» البنكي في جيرسي، ومديرتها الوحيدة امرأة في الرابعة والثمانين تعيش في دار رعاية.\n\nالملخص الكامل مختوم وفي طريقه إلى فيكتوريا لتضعه في ملف مجلس الإدارة كما طلبت. أنصحك بشدة أن تذهب إلى الشرطة قبل أن تتحدث مع أي شخص متورط.\n\nمارغريت إليس\nإليس آند كرين، محاسبون جنائيون',
        ),
      },
      {
        type: 'email',
        from: 'Alexander Black',
        to: 'Margaret Ellis',
        date: '12 Dec 2025, 08:15',
        subject: t('RE: CONFIDENTIAL — audit findings', 'رد: سرّي — نتائج التدقيق'),
        body: t(
          'Thank you, Margaret. I will tell the board at midnight tomorrow, at the gala, and the police on Monday.\n\nBut I owe him one chance to explain himself first — face to face, before I say it in front of everyone. Thirty-five years. I cannot do less.\n\nA.',
          'شكرًا يا مارغريت. سأخبر مجلس الإدارة عند منتصف ليلة الغد، في الحفل، والشرطة يوم الاثنين.\n\nلكني مدين له بفرصة واحدة ليشرح موقفه أولًا — وجهًا لوجه، قبل أن أقولها أمام الجميع. خمسة وثلاثون عامًا. لا أستطيع أن أفعل أقل من ذلك.\n\nأ.',
        ),
      },
      {
        type: 'email',
        from: 'Alexander Black',
        to: 'Ruth Adams (HR)',
        date: '12 Dec 2025, 09:40',
        subject: t('Victoria', 'فيكتوريا'),
        body: t(
          'Ruth — please prepare the papers: Victoria Hill becomes Chief Operating Officer from 1 January, with her own office on the board floor. Her days in that little office outside mine are over! Keep it quiet; I want to announce it myself at midnight.\n\nA.',
          'روث — من فضلك جهّزي الأوراق: فيكتوريا هيل تصبح مديرة العمليات اعتبارًا من 1 يناير، ولها مكتب خاص في طابق مجلس الإدارة. انتهت أيامها في ذلك المكتب الصغير خارج مكتبي! أبقي الأمر سرًّا؛ أريد أن أعلنه بنفسي عند منتصف الليل.\n\nأ.',
        ),
      },
      {
        type: 'email',
        from: 'Hartwell & Rowe Estate Agents',
        to: 'Alexander Black',
        date: '12 Dec 2025, 11:20',
        subject: t('Black Manor — valuation', 'قصر بلاك — التقييم'),
        body: t(
          'Dear Mr Black,\n\nWe confirm our valuation of Black Manor at £14.5 million. As you asked, the sale would be arranged quickly; first viewings in January. As discussed, all household staff contracts would end on completion.\n\nYours sincerely,\nP. Hartwell',
          'السيد بلاك المحترم،\n\nنؤكد تقييمنا لقصر بلاك بمبلغ 14.5 مليون جنيه إسترليني. وكما طلبت، سيُرتّب البيع بسرعة؛ والمعاينات الأولى في يناير. وكما اتفقنا، تنتهي عقود جميع طاقم المنزل عند إتمام البيع.\n\nمع خالص التحية،\nب. هارتويل',
        ),
      },
      {
        type: 'email',
        from: 'Alexander Black',
        to: 'James Collins',
        date: '12 Dec 2025, 16:05',
        subject: t('The merger', 'الاندماج'),
        body: t(
          'James — I won\'t sign. Black & Morgan is about to go through a difficult time and I cannot take your company into it with us. I am sorry. You will understand on Saturday.\n\nAlexander',
          'جيمس — لن أوقّع. «بلاك آند مورغان» مقبلة على فترة صعبة ولا أستطيع أن أُدخل شركتك فيها معنا. أنا آسف. ستفهم يوم السبت.\n\nألكسندر',
        ),
      },
      {
        type: 'email',
        from: 'James Collins',
        to: 'Alexander Black',
        date: '12 Dec 2025, 16:31',
        subject: t('RE: The merger', 'رد: الاندماج'),
        body: t(
          'You will ruin me. Collins Maritime cannot survive this. We will talk tomorrow at your party — you owe me that.\n\nJ.',
          'ستدمّرني. «كولنز البحرية» لن تنجو من هذا. سنتحدث غدًا في حفلك — أنت مدين لي بذلك.\n\nج.',
        ),
      },
    ],
  },
  {
    id: 'd16',
    number: '16',
    group: 3,
    title: t('Phone Messages', 'رسائل الهاتف'),
    code: t("Extraction of the victim's phone (E9), 13 Dec", 'استخراج هاتف الضحية (E9)، 13 ديسمبر'),
    thumb: PAPER.crowTag,
    blocks: [
      {
        type: 'p',
        text: t(
          'Messages sent and received on 13 December. Contact names are shown as saved in the victim\'s phone, with the number.',
          'الرسائل المرسلة والمستقبلة في 13 ديسمبر. أسماء جهات الاتصال كما هي محفوظة في هاتف الضحية، مع الرقم.',
        ),
      },
      {
        type: 'chat',
        owner: t("Alexander Black's phone", 'هاتف ألكسندر بلاك'),
        messages: [
          { time: '21:41', from: t('Bella · …1187', 'Bella · …1187'), text: t('I\'ve made up my mind. Don\'t follow me.', 'لقد حسمت أمري. لا تلحق بي.') },
          { time: '21:52', from: t('Victoria · …3302', 'Victoria · …3302'), out: true, text: t('Bring the blue folder to the study at 22:25. Sealed.', 'أحضري الملف الأزرق إلى المكتب في 22:25. مختومًا.'), meta: t('Read 21:53', 'قُرئت 21:53') },
          { time: '22:02', from: t('Old Friend · +44 7700 90 4471', 'Old Friend · +44 7700 90 4471'), out: true, text: t('Study, 10:35. Come by the back corridor. Alone. We talk before midnight.', 'المكتب، 10:35. تعال من الممر الخلفي. وحدك. نتحدث قبل منتصف الليل.'), meta: t('Delivered 22:02 · Read 22:04', 'وصلت 22:02 · قُرئت 22:04') },
          { time: '22:06', from: t('J. Collins · …5528', 'J. Collins · …5528'), text: t('I need five minutes with you tonight. Please.', 'أحتاج خمس دقائق معك الليلة. من فضلك.'), meta: t('No reply', 'لا رد') },
          { time: '22:33', from: t('Bella · …1187', 'Bella · …1187'), out: true, text: t('Whatever you decide, I won\'t fight you. I\'m sorry for everything.', 'مهما قررتِ، لن أقف في طريقك. أنا آسف على كل شيء.'), meta: t('Delivered 22:33 · Read 22:34', 'وصلت 22:33 · قُرئت 22:34') },
        ],
      },
      { type: 'heading', text: t('Call records (from the phone companies)', 'سجل المكالمات (من شركات الاتصالات)') },
      {
        type: 'table',
        mono: true,
        head: [t('Phone', 'الهاتف'), t('Call', 'المكالمة'), t('Start', 'البداية'), t('End', 'النهاية')],
        rows: [
          ['…1187 (I. Black)', t('Outgoing to D. Price, family lawyer', 'صادرة إلى د. برايس، محامي أحوال شخصية'), '22:19', '22:47'],
          ['…2290 (A. Black)', t('No calls after 20:30', 'لا مكالمات بعد 20:30'), '—', '—'],
          ['…5528 (J. Collins)', t('No calls 22:00–23:15', 'لا مكالمات 22:00–23:15'), '—', '—'],
        ],
      },
      { type: 'note', text: t('Who is "Old Friend"? Compare the number with the files.', 'من هو «Old Friend»؟ قارن الرقم بالملفات.') },
    ],
  },

  // ── V · Reconstruction ────────────────────────────────────
  {
    id: 'd17',
    number: '17',
    group: 4,
    title: t('Floor Plan — Ground Floor', 'مخطط الطابق الأرضي'),
    code: t('Black Manor · drawn from the architect\'s plans', 'قصر بلاك · مرسوم من مخططات المهندس'),
    thumb: FORMS.caseNo,
    blocks: [
      { type: 'plan' },
      {
        type: 'list',
        items: [
          t('The service corridor joins the ballroom (service door beside the bar) to the east corridor, passing the butler\'s pantry and the kitchen.', 'ممر الخدمة يصل قاعة الحفل (باب الخدمة بجوار البار) بالممر الشرقي، مرورًا بمخزن كبير الخدم والمطبخ.'),
          t('From the bar, the study is about 1 minute away by the service corridor.', 'من البار، يبعد المكتب نحو دقيقة واحدة عبر ممر الخدمة.'),
          t('The conservatory is at the far west end: about 3 minutes from the study, through the ballroom and the hall.', 'البيت الزجاجي في أقصى الغرب: نحو 3 دقائق من المكتب، عبر قاعة الحفل والبهو.'),
          t('The study window is above the flowerbed on the east side of the front steps. The portico over the top of the steps is roofed.', 'نافذة المكتب فوق حوض الزهور في الجهة الشرقية من درج المدخل. والرواق أعلى الدرج مسقوف.'),
        ],
      },
    ],
  },
  {
    id: 'd18',
    number: '18',
    group: 4,
    title: t('Preliminary Timeline', 'الخط الزمني الأولي'),
    code: t('Compiled by CID — gaps still to be explained', 'أعدّته المباحث — ثغرات لم تُفسَّر بعد'),
    thumb: FORMS.caseNotes,
    blocks: [
      {
        type: 'table',
        mono: true,
        head: [t('Time', 'الوقت'), t('Event', 'الحدث'), t('Source', 'المصدر')],
        rows: [
          ['20:45', t('H. Morgan\'s speech', 'كلمة هـ. مورغان'), t('Guests', 'الضيوف')],
          ['21:05', t('J. Collins argues with the victim at the bar', 'ج. كولنز يتشاجر مع الضحية عند البار'), t('Bartender', 'الساقي')],
          ['21:15', t('Victim\'s toast: "a truth at midnight"', 'نخب الضحية: «حقيقة عند منتصف الليل»'), 'CAM-2'],
          ['21:40', t('Victim argues with his wife in the hall', 'الضحية يتشاجر مع زوجته في البهو'), t('Guests', 'الضيوف')],
          ['21:58', t('Victim enters the study', 'الضحية يدخل المكتب'), t('Card log', 'سجل البطاقات')],
          ['22:02', t('Victim texts "Old Friend": study at 10:35', 'الضحية يراسل «Old Friend»: المكتب في 10:35'), t('Phone', 'الهاتف')],
          ['22:05–22:07', t('Butler brings champagne, bucket, two flutes', 'كبير الخدم يحضر الشمبانيا والدلو وكأسين'), t('Card log', 'سجل البطاقات')],
          ['22:24–22:29', t('V. Hill delivers the blue folder', 'ف. هيل تسلّم الملف الأزرق'), t('Card log', 'سجل البطاقات')],
          ['22:33', t('Victim texts his wife — he is alive', 'الضحية يراسل زوجته — ما زال حيًّا'), t('Phone', 'الهاتف')],
          ['22:36', t('Study opened with master card M-02', 'فُتح المكتب بالبطاقة الرئيسية M-02'), t('Card log', 'سجل البطاقات')],
          ['22:36–22:49', t('? ? ?', '؟ ؟ ؟'), '—'],
          ['22:47', t('Metal object falls into the flowerbed', 'جسم معدني يسقط في حوض الزهور'), 'CAM-1'],
          ['22:49', t('Study door opened from inside', 'باب المكتب يُفتح من الداخل'), t('Card log', 'سجل البطاقات')],
          ['23:12', t('Butler finds the body', 'كبير الخدم يجد الجثة'), t('Card log', 'سجل البطاقات')],
        ],
        highlight: [10],
      },
      { type: 'handwritten', text: t('Who came in at 22:36? Who left at 22:49? Where was everyone in between?', 'من دخل في 22:36؟ ومن خرج في 22:49؟ وأين كان الجميع بينهما؟') },
    ],
  },
];

