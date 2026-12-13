// THE SOLUTION — secret. Imported only through loadSolution() in index.ts, so the
// bundler puts it (and the two pictures that give the ending away) in its own chunk,
// downloaded only when the player submits the final challenge.
import archiveSrc from '../../../game background/LEVEL 03/غرفه الارشيف المخفيه.jfif';
import shelfSrc from '../../../game background/LEVEL 03/الرف الثالث.jfif';
import type { Img, Solution, T } from '../../engine/types';

const t = (en: string, ar: string): T => ({ en, ar });
const ARCHIVE: Img = { src: archiveSrc, w: 800, h: 533 };
const SHELF: Img = { src: shelfSrc, w: 750, h: 623 };

export const SOLUTION: Solution = {
  // No one took Dr Yasin: there is no culprit to name.
  killer: '',
  how: [
    t('Dr Yasin found that the manuscript held something important — and did not know whom he could trust.', 'اكتشف الدكتور ياسين أن المخطوطة تحتوي على معلومات مهمة، ولم يكن متأكدًا ممن يمكنه الوثوق به.'),
    t('He knew of an old passage behind the third bookcase, leading to a hidden archive room inside the palace, and from there to the back garden.', 'كان يعرف بوجود ممر قديم خلف الرف الثالث، يؤدي إلى غرفة أرشيف مخفية داخل القصر، ومنها طريق قديم إلى الحديقة الخلفية.'),
    t('A week before, he paid Mahmoud 4,000 pounds to repair the old door in the garden wall, and asked him to keep quiet.', 'قبل أسبوع، دفع لمحمود 4,000 جنيه لإصلاح الباب القديم في سور الحديقة، وطلب منه الكتمان.'),
    t('In the afternoon, in the rain, he walked the route from the garden door to the library — leaving garden mud in front of the third bookcase.', 'بعد الظهر، تحت المطر، جرّب الطريق من باب الحديقة إلى المكتبة — فترك طين الحديقة أمام الرف الثالث.'),
    t('At 8:45 he took Salma\'s file, locked himself in, and left the letter, the torn note and the recording for whoever came looking.', 'في 8:45 أخذ ملف سلمى، وأغلق على نفسه، وترك الرسالة والقصاصات والتسجيل لمن يأتي باحثًا.'),
    t('A minute or two later he pressed the carving of three books, pulled the blue book, and went down through the passage. The bookcase swung shut behind him.', 'بعد دقيقة أو اثنتين ضغط زخرفة الكتب الثلاثة، وسحب الكتاب الأزرق، ونزل عبر الممر. وعاد الرف إلى مكانه خلفه.'),
    t('He stayed in the hidden archive room. He never went out to the garden that night: CAM-04 saw no one.', 'بقي في غرفة الأرشيف المخفية. لم يخرج إلى الحديقة تلك الليلة: CAM-04 لم تسجل أحدًا.'),
  ],
  proof: [
    { text: t('The CAM-02 frames: after 20:46 the library door stays shut and no one stands before it until Salma knocks.', 'لقطات CAM-02: بعد 20:46 يبقى باب المكتبة مغلقًا ولا يقف أحد أمامه حتى تطرق سلمى.'), doc: 'd04' },
    { text: t('The torn note: "the old entrance… behind the third shelf… no one sees it from inside".', 'القصاصات: «المدخل القديم… خلف الرف الثالث… لا يراه أحد من الداخل».'), doc: 'd06' },
    { text: t('The manuscript: a wall drawn twice as thick, and the sign of three stacked books.', 'المخطوطة: جدار مرسوم بسمك مضاعف، ورمز الكتب الثلاثة المتراصة.'), doc: 'd07' },
    { text: t('The recording: "the mark is in the place we took for decoration… the third shelf… the blue book".', 'التسجيل: «العلامة في المكان الذي اعتبرناه زينة… الرف الثالث… الكتاب الأزرق».'), doc: 'd08' },
    { text: t('The laboratory: garden mud before the third bookcase, less dust in an arc behind it, and a thicker wall on the old plan.', 'المعمل: طين الحديقة أمام الرف الثالث، وغبار أقل في قوس خلفه، وجدار أسمك في المخطط القديم.'), doc: 'lab' },
    { text: t('The gardener: an old door in the garden wall, fresh mud by it — and Mahmoud working there last week.', 'عامل الحديقة: باب قديم في سور الحديقة، وطين جديد بجواره — ومحمود يعمل هناك الأسبوع الماضي.'), doc: 'w01' },
  ],
  chain: [
    { label: t('The locked door', 'الباب المغلق'), text: t('The door was truly locked from inside and watched by CAM-02. No one lied about it: the way out was not the door.', 'الباب كان مغلقًا فعلًا من الداخل وتراقبه CAM-02. لم يكذب أحد بشأنه: طريق الخروج لم يكن الباب.') },
    { label: t('The third bookcase', 'الرف الثالث'), text: t('The torn note, the recording, the manuscript\'s sign and the carving all point to one place. The mud and the dust show it had moved.', 'القصاصات والتسجيل ورمز المخطوطة والزخرفة كلها تشير إلى مكان واحد. والطين والغبار يثبتان أنه تحرّك.') },
    { label: t('The thick wall', 'الجدار السميك'), text: t('The old plan shows room for a passage in the wall behind the library — and the gardener\'s door shows where it comes out.', 'المخطط القديم يُظهر مساحة لممر داخل الجدار خلف المكتبة — وباب عامل الحديقة يُظهر أين يخرج.') },
    { label: t('Who knew', 'من كان يعرف'), text: t('Yasin knew the passage. Mahmoud knew the old garden door, which he repaired — not that it led to the library. No evidence shows anyone else took part.', 'ياسين كان يعرف الممر. ومحمود كان يعرف باب الحديقة القديم الذي أصلحه — لا أنه يؤدي إلى المكتبة. ولا دليل على مشاركة أي شخص آخر.') },
  ],
  innocence: {
    fouad: t('He hid his trip to the garden at 9:18 because he was on the phone to a buyer for the palace — the sale Yasin refused. It is a lie about a sale, not about his brother.', 'أخفى خروجه إلى الحديقة 9:18 لأنه كان على الهاتف مع مشترٍ للقصر — البيع الذي رفضه ياسين. كذبة عن صفقة، لا عن أخيه.'),
    salma: t('Her account is borne out by CAM-02 frame by frame. Her quarrel over credit was real — Yasin\'s letter in the archive puts her name on the research.', 'روايتها تؤكدها لقطات CAM-02 لقطة بلقطة. خلافها على نسب البحث كان حقيقيًا — ورسالة ياسين في الأرشيف تضع اسمها على البحث.'),
    nader: t('He left at 8:30 and the gate was locked behind him. He did ask about old storerooms — he suspected Yasin had hidden papers — but he never found them.', 'غادر 8:30 وأُغلقت البوابة خلفه. سأل فعلًا عن مخازن قديمة — كان يشك أن ياسين يخفي أوراقًا — لكنه لم يجدها.'),
    mahmoud: t('The 4,000 pounds paid for repairing the old garden door, and the brass key is its key. He left the security room at 8:50 to reset the panel — the shadow on CAM-03 — and hid it for fear of losing his job. He did not know the door led to the library.', 'الـ 4,000 جنيه كانت أجر إصلاح باب الحديقة القديم، والمفتاح النحاسي مفتاحه. غادر غرفة الأمن 8:50 ليعيد تشغيل اللوحة — الظل في CAM-03 — وأخفى ذلك خوفًا على عمله. لم يكن يعرف أن الباب يؤدي إلى المكتبة.'),
    reem: t('She never left the reception room. Her notes were honest — and they are what gave Fouad and Mahmoud away.', 'لم تغادر غرفة الاستقبال. ملاحظاتها كانت صادقة — وهي التي كشفت فؤاد ومحمود.'),
  },
  contradictions: [
    t('Fouad said he never left the guest room — CAM-05 and Reem\'s notes put him in the garden at 9:18.', 'قال فؤاد إنه لم يغادر غرفة الضيوف — CAM-05 وملاحظات ريم تضعانه في الحديقة 9:18.'),
    t('Mahmoud said the camera came back by itself — it can only be reset by hand, at the panel by the library corridor.', 'قال محمود إن الكاميرا عادت وحدها — ولا تعود إلا يدويًا، من اللوحة بجوار ممر المكتبة.'),
    t('Nader said he asked the guard about his car — Mahmoud says he asked about old storerooms.', 'قال نادر إنه سأل الحارس عن سيارته — ويقول محمود إنه سأل عن مخازن قديمة.'),
    t('The clock says 8:52 — but its spring was broken. It proves no time at all.', 'الساعة تقول 8:52 — لكن زنبركها مكسور. لا تثبت أي وقت.'),
  ],
  keyEvidence: ['plan', 'wall', 'scraps', 'blue', 'mud', 'rec', 'witness', 'dust'],
  finale: {
    where: ['passage'],
    who: ['yasin', 'mahmoud'],
    proof: ['plan', 'wall', 'scraps', 'blue', 'mud', 'rec', 'witness', 'dust'],
  },
  goodLinks: [
    ['x-scraps', 'x-book'],
    ['x-scraps', 'x-blue'],
    ['x-manuscript', 'x-plan'],
    ['x-plan', 'x-dust'],
    ['x-rec', 'x-blue'],
    ['x-mud', 'pl-garden'],
    ['p-hassan', 'pl-garden'],
    ['p-mahmoud', 'pl-garden'],
    ['p-mahmoud', 'x-key'],
    ['p-mahmoud', 'x-money'],
    ['x-mud', 'x-book'],
    ['x-passage', 'pl-library'],
  ],
  reveal: [
    t('Dr Yasin Murad was not killed. No one took him.', 'الدكتور ياسين مراد لم يُقتل، ولم يختطفه أحد.'),
    t('He planned his own disappearance, for a while — because he no longer knew whom to trust.', 'لقد دبّر اختفاءه بنفسه، لفترة مؤقتة — لأنه لم يعد يعرف بمن يثق.'),
    t('Behind the third bookcase, an old passage leads to a hidden archive room, and from there to the back garden.', 'خلف الرف الثالث ممر قديم يؤدي إلى غرفة أرشيف مخفية، ومنها طريق قديم إلى الحديقة الخلفية.'),
    t('He left the letter, the torn note and the recording, so that a real investigator would find the way.', 'ترك الرسالة والقصاصات والتسجيل، حتى يجد المحقق الحقيقي الطريق.'),
    t('Mahmoud repaired the garden door for money — without knowing where it led.', 'أصلح محمود باب الحديقة مقابل المال — دون أن يعرف إلى أين يؤدي.'),
    t('At the bottom of the steps, in the hidden archive, a letter is waiting for you.', 'وفي آخر الدرجات، داخل الأرشيف المخفي، رسالة تنتظرك.'),
  ],
  letter: [
    t('Well done.', 'أحسنت.'),
    t('You were not looking for a man who vanished — you were looking for a place no one thought to see.', 'أنت لم تبحث عن شخص اختفى، بل بحثت عن مكان لم يفكر أحد في رؤيته.'),
    t('But remember… finding the truth does not always mean the case is over.', 'لكن تذكر… اكتشاف الحقيقة لا يعني دائمًا أن القضية انتهت.'),
  ],
  scenes: [
    { pic: SHELF, caption: t('The third bookcase, open.', 'الرف الثالث، مفتوحًا.') },
    { pic: ARCHIVE, caption: t('The hidden archive room.', 'غرفة الأرشيف المخفية.') },
  ],
  badge: t('Keeper of the Hidden Door', 'حارس الباب الخفي'),
};
