// The opening story, one line per narration clip (public/narration/locked-room/<lang>/NN.mp3).
// No imports: scripts/narrate.mjs reads this file directly.

const t = (en: string, ar: string) => ({ en, ar });

export const STORY_LINES = [
  t(
    'Alexandria. The seventh of December, 2026. Rain beats against the windows of Palm Palace — an old family house that has kept its secrets for more than a century.',
    'الإسكندرية. السابع من ديسمبر 2026. المطر يضرب نوافذ قصر النخيل — بيت عائلة قديم يحتفظ بأسراره منذ أكثر من قرن.',
  ),
  t(
    'Inside lives Dr Yasin Murad, a historian who has spent years studying one rare manuscript.',
    'في الداخل يعيش الدكتور ياسين مراد، مؤرخ قضى سنوات طويلة في دراسة مخطوطة نادرة واحدة.',
  ),
  t(
    'Some believe the manuscript holds a map to an ancient site that no one has ever found.',
    'يعتقد البعض أن المخطوطة تحمل خريطة لموقع أثري لم يكتشفه أحد من قبل.',
  ),
  t(
    'That evening, five people were in the palace: his brother, his assistant, an antiques dealer, the palace guard, and a journalist.',
    'في ذلك المساء، كان في القصر خمسة أشخاص: شقيقه، ومساعدته، وتاجر تحف، وحارس القصر، وصحفية.',
  ),
  t(
    'At a quarter to nine, Yasin went into his private library and asked not to be disturbed.',
    'في الثامنة وخمس وأربعين دقيقة، دخل ياسين مكتبته الخاصة، وطلب من الجميع ألّا يزعجه أحد.',
  ),
  t(
    'The library door was locked from the inside.',
    'أُغلق باب المكتبة من الداخل.',
  ),
  t(
    'Half an hour later, his assistant knocked to check on him. No answer.',
    'بعد نصف ساعة، طرقت مساعدته الباب لتطمئن عليه. لا أحد يرد.',
  ),
  t(
    'The windows were shut. There was no sign that anyone had forced their way in.',
    'النوافذ كانت مغلقة. ولا أثر لأي محاولة اقتحام.',
  ),
  t(
    'At twenty past nine, the door was opened.',
    'في التاسعة وعشرين دقيقة، فُتح الباب.',
  ),
  t(
    'The room was empty. His glasses were on the desk, his phone beside them, and a cup of coffee, still half full.',
    'كانت الغرفة فارغة. نظارته على المكتب، وهاتفه بجوارها، وفنجان قهوة ما زال نصفه ممتلئًا.',
  ),
  t(
    'And a single sheet of paper, in his own hand: "If I disappear, do not look for me where you saw me last."',
    'وورقة واحدة بخط يده: «إذا اختفيت، لا تبحثوا عني في المكان الذي رأيتموني فيه آخر مرة.»',
  ),
  t(
    'Dr Yasin Murad has vanished from a room locked from the inside. Detective — the case is yours.',
    'الدكتور ياسين مراد اختفى من غرفة مغلقة من الداخل. أيها المحقق — القضية الآن بين يديك.',
  ),
];

/** Dr Yasin's voice recording (document 08). Each line starts at its second in the clip.
 *  Kept here, with no imports, so scripts/narrate.mjs --recorder can read it. */
export const RECORDER_LINES = [
  { at: 0, text: t('If you have reached this recording, you have most likely found that my disappearance is not what you think.', 'إذا وصلت إلى هذا التسجيل، فغالبًا اكتشفت أن اختفائي ليس كما تظن.') },
  { at: 11, text: t('What happened today was necessary.', 'ما حدث اليوم كان ضروريًا.') },
  { at: 17, text: t('The mark is in the place we always took for mere decoration.', 'العلامة موجودة في المكان الذي اعتبرناه مجرد زينة.') },
  { at: 27, text: t('Remember… the third shelf… and the blue book.', 'تذكر… الرف الثالث… والكتاب الأزرق.') },
];
