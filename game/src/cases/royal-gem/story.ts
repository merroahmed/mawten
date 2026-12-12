// The opening story, one line per narration clip (public/narration/royal-gem/<lang>/NN.mp3).
// No imports: scripts/narrate.mjs reads this file directly.

const t = (en: string, ar: string) => ({ en, ar });

export const STORY_LINES = [
  t(
    'Cairo. The Royal Museum of Antiquities was getting ready to open a new exhibition: "Treasures of the Kings" — a rare collection of ancient royal jewels.',
    'القاهرة. كان المتحف الملكي للآثار يستعد لافتتاح معرض جديد بعنوان «كنوز الملوك»، يضم مجموعة نادرة من المجوهرات الملكية القديمة.',
  ),
  t(
    'Its most precious piece was a jewel known as "the King\'s Eye": a rare relic of gold, set with a deep blue stone.',
    'أهم قطعة في المعرض كانت جوهرة تُعرف باسم «عين الملك»، قطعة أثرية نادرة من الذهب، مرصّعة بحجر أزرق داكن.',
  ),
  t(
    'It rested inside a glass display case, guarded by an electronic alarm.',
    'كانت الجوهرة محفوظة داخل صندوق عرض زجاجي، مزوّد بنظام إنذار إلكتروني.',
  ),
  t(
    'On the night of the seventeenth of November, the exhibition was finished. The museum team confirmed the jewel was in its case before the staff went home.',
    'في ليلة السابع عشر من نوفمبر، انتهى تجهيز المعرض، وأكّد فريق المتحف وجود الجوهرة داخل الصندوق قبل مغادرة الموظفين.',
  ),
  t(
    'But the next morning, at a quarter past eight, the exhibition manager walked into the hall for her daily check…',
    'لكن في صباح اليوم التالي، في الثامنة وربع، دخلت مسؤولة المعرض القاعة لتفقّد التجهيزات…',
  ),
  t('…and found the jewel gone.', '…واكتشفت اختفاء الجوهرة!'),
  t(
    'The glass was untouched. There was no sign of a break-in. And the alarm had not recorded a single unauthorised attempt to open the case.',
    'الزجاج سليم تمامًا، ولا توجد أي علامات اقتحام، ونظام الإنذار لم يسجّل أي محاولة فتح غير مصرّح بها.',
  ),
  t(
    'How does a royal relic vanish from a locked, guarded case — without anyone noticing?',
    'كيف تختفي قطعة أثرية من صندوق مغلق ومحميّ… دون أن يلاحظ أحد؟',
  ),
  t(
    'Five people had the keys, the codes or the trust to come close to it.',
    'خمسة أشخاص امتلكوا المفاتيح، أو الصلاحيات، أو الثقة التي تسمح لهم بالاقتراب منها.',
  ),
  t(
    'In front of you: five suspects, seven investigation files, and evidence waiting to be examined and connected.',
    'أمامك خمسة مشتبه بهم، وسبعة ملفات تحقيق، ومجموعة من الأدلة التي تنتظر التحليل والربط.',
  ),
  t(
    'Your task, Detective: name the thief, rebuild how the theft was done — and bring the evidence that proves it.',
    'مهمتك أيها المحقق: أن تحدّد السارق، وأن تعيد بناء طريقة تنفيذ الجريمة، وأن تقدّم الأدلة التي تثبت اتهامك.',
  ),
  t('The file is open. The King\'s Eye is waiting.', 'الملف مفتوح… وعين الملك في انتظارك.'),
];
