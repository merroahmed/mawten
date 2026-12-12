// SECRET SOLUTION — this file is its own chunk and is only downloaded when the
// player submits the final report. Nothing else in the case imports it.
import type { Solution, T } from '../../engine/types';

const t = (en: string, ar: string): T => ({ en, ar });

export const SOLUTION: Solution = {
  killer: 'adel',
  how: [
    t('Adel, months behind on his fees, knew the King\'s Eye and every detail of its case. He prepared a blue stone that looks like the jewel from a distance.', 'عادل، المتأخرة مستحقاته منذ شهور، كان يعرف قيمة «عين الملك» وكل تفاصيل صندوقها. جهّز حجرًا أزرق يشبه الجوهرة من بعيد.'),
    t('At 6:03 PM he told Nadine the case was "ready, no problem" — then asked for an official maintenance permit, which was activated at 6:45 PM on his account.', 'في 6:03 مساءً أخبر نادين أن الصندوق «جاهز ولا توجد مشكلة» — ثم طلب تصريح صيانة رسميًا فُعّل على حسابه الساعة 6:45.'),
    t('He badged into the hall at 6:48 and switched the case to maintenance mode at 6:50 — the one mode in which it opens without the alarm.', 'دخل القاعة ببطاقته 6:48، وحوّل الصندوق إلى وضع الصيانة 6:50 — الوضع الوحيد الذي يُفتح فيه دون إنذار.'),
    t('At 7:06 PM, during working hours, he opened the case, levered the base cover with his precision screwdriver and lifted out the original jewel.', 'في 7:06 مساءً، أثناء فترة العمل، فتح الصندوق ورفع غطاء القاعدة بمفكّه الدقيق وأخرج الجوهرة الأصلية.'),
    t('The replacement stone was meant to take its place, but it would not sit in the mount Laila had found tampered with. Hearing Nadine arrive at 7:12, he closed the case at 7:13, leaving the cushion empty behind the glare on the glass, and put the stone back in his restoration drawer.', 'كان الحجر البديل سيحلّ مكانها، لكنه لم يثبت في القاعدة التي لاحظت ليلى العبث بتثبيتها. ومع وصول نادين 7:12، أغلق الصندوق 7:13 تاركًا الوسادة فارغة خلف انعكاس الضوء على الزجاج، وأعاد الحجر إلى درج الترميم.'),
    t('He ended maintenance mode at 7:20 PM, so the system looked normal all night.', 'أنهى وضع الصيانة 7:20 مساءً، فبدا النظام طبيعيًا طوال الليل.'),
    t('He hid the jewel in a hollow of his padded tool bag, came out of the restoration corridor at 7:54 PM, told the cleaner he was "just taking the tools back", and left through the gate at 8:02 PM. No one searched the bag.', 'أخفى الجوهرة في تجويف داخل حقيبة أدواته المبطّنة، وخرج من ممر الترميم 7:54، وقال لعامل النظافة إنه «بيرجّع الأدوات»، ثم غادر من البوابة 8:02. ولم يفتّش أحد الحقيبة.'),
  ],
  proof: [
    { text: t('The maintenance permit that let the case open without an alarm was linked to Adel\'s account.', 'تصريح الصيانة الذي سمح بفتح الصندوق دون إنذار مرتبط بحساب عادل.'), doc: 'd05' },
    { text: t('The case was opened at 7:06 PM and closed at 7:13 PM — and never again until morning.', 'فُتح الصندوق 7:06 مساءً وأُغلق 7:13 — ولم يُفتح بعدها حتى الصباح.'), doc: 'd05' },
    { text: t('Adel\'s card entered the hall at 6:48 PM and he left the museum at 8:02 PM, not before 6:30 as he claimed.', 'بطاقة عادل دخلت القاعة 6:48 مساءً وخرج من المتحف 8:02، وليس قبل 6:30 كما ادّعى.'), doc: 'd03' },
    { text: t('The cameras show him going in with his tool bag at 6:52 and coming out of the restoration corridor with the same bag at 7:54.', 'الكاميرات تُظهره داخلًا بحقيبة أدواته 6:52 وخارجًا من ممر الترميم بالحقيبة نفسها 7:54.'), doc: 'd04' },
    { text: t('The mark inside the base cover matches his precision screwdriver; the blue powder on the case matches his tools.', 'الأثر داخل غطاء القاعدة يطابق مفكّه الدقيق، والمسحوق الأزرق على الصندوق يطابق أدواته.'), doc: 'lab' },
    { text: t('Fibres of the display-base fabric were inside his bag, and the replacement stone was in his drawer.', 'ألياف قماش القاعدة كانت داخل حقيبته، والحجر البديل في درجه.'), doc: 'lab' },
    { text: t('A later search found the original jewel in a hidden hollow of his bag; its back mark matches the documentation photo.', 'عُثر لاحقًا عند التفتيش على الجوهرة الأصلية في تجويف مخفي بحقيبته، وعلامتها الخلفية تطابق صورة التوثيق.'), doc: 'lab' },
  ],
  chain: [
    { label: t('Motive', 'الدافع'), text: t('Overdue fees and a money dispute with the management (email of 16 November).', 'مستحقات متأخرة وخلاف مالي مع الإدارة (رسالة 16 نوفمبر).') },
    { label: t('Means', 'الوسيلة'), text: t('His own maintenance permit: the only way to open the case without the alarm.', 'تصريح الصيانة الخاص به: الطريقة الوحيدة لفتح الصندوق دون إنذار.') },
    { label: t('Opportunity', 'الفرصة'), text: t('Alone with the case in maintenance mode, 6:50–7:20 PM, inside working hours.', 'وحده مع الصندوق في وضع الصيانة من 6:50 حتى 7:20 مساءً، داخل فترة العمل.') },
    { label: t('The lies', 'الأكاذيب'), text: t('"Left before 6:30" (he left at 8:02) and "the case is ready" at 6:03 — before it had even been opened.', '«غادرت قبل 6:30» (خرج 8:02)، و«الصندوق جاهز» في 6:03 — قبل أن يُفتح أصلًا.') },
    { label: t('Physical traces', 'الآثار المادية'), text: t('Tool mark, blue powder, fibres in the bag, the replacement stone — and the jewel itself in the bag.', 'أثر المفك، المسحوق الأزرق، الألياف في الحقيبة، الحجر البديل — والجوهرة نفسها في الحقيبة.') },
  ],
  innocence: {
    sameh: t('His debts are real, but he left at 6:32 PM (entry log, CAM-01) and never came back. He approves maintenance requests, but the permit that opened the case was on Adel\'s account. His transfers are a separate matter for the auditors.', 'ديونه حقيقية، لكنه غادر 6:32 مساءً (سجل الدخول، CAM-01) ولم يعد. هو يعتمد طلبات الصيانة، لكن التصريح الذي فتح الصندوق كان على حساب عادل. أما تحويلاته فشأن آخر يخص المراجعين.'),
    laila: t('She left at 5:38 PM, long before the case was opened. Far from stealing the jewel, she warned the management in writing that its mount had been tampered with.', 'غادرت 5:38 مساءً، قبل فتح الصندوق بوقت طويل. وبدل أن تسرق الجوهرة، حذّرت الإدارة كتابيًا من العبث بطريقة تثبيتها.'),
    karim: t('His card never entered the hall, and the system shows no hacking. Maintenance mode needs the technician\'s account, not the security room. His debt is a motive, not evidence.', 'بطاقته لم تدخل القاعة، والنظام لا يُظهر أي اختراق. وضع الصيانة يحتاج حساب الفني لا غرفة الأمن. ديونه دافع وليست دليلًا.'),
    nadine: t('She entered the hall at 7:12 PM — six minutes after the case had been opened — and had no maintenance permit. She was the one who saw Adel with his bag.', 'دخلت القاعة 7:12 مساءً — بعد فتح الصندوق بست دقائق — ولا تملك تصريح صيانة. وهي من رأت عادل بحقيبته.'),
  },
  contradictions: [
    t('Adel says he left before 6:30 PM; the log and CAM-05 show him leaving at 8:02 PM.', 'عادل يقول إنه غادر قبل 6:30 مساءً؛ السجل وCAM-05 يُظهران خروجه 8:02.'),
    t('He wrote "the case is ready" at 6:03 PM, then opened it at 7:06 PM under maintenance mode.', 'كتب «الصندوق جاهز» في 6:03 مساءً، ثم فتحه في 7:06 تحت وضع الصيانة.'),
    t('His log says he used only tweezers and a screwdriver — but his blue powder is on the case.', 'سجلّه يقول إنه استخدم الملقط والمفك فقط — لكن مسحوقه الأزرق على الصندوق.'),
    t('Everyone assumed a night theft, but the only opening was at 7:06 PM, after the supervisor\'s last sight of the jewel at 6:40.', 'افترض الجميع سرقة ليلية، لكن الفتح الوحيد كان 7:06 مساءً، بعد آخر مرة رأت فيها المسؤولة الجوهرة 6:40.'),
    t('He told the cleaner he was "leaving straight away", yet stayed in the building almost an hour after maintenance ended.', 'قال لعامل النظافة إنه «نازل على طول»، لكنه بقي في المبنى قرابة ساعة بعد انتهاء الصيانة.'),
  ],
  keyEvidence: ['r-permit', 'r-log', 'r-cctv', 'r-lie', 'r-mark', 'r-powder', 'r-fibres', 'r-stone'],
  keywords: [
    ['صيانه', 'صيانة', 'maintenance'],
    ['بديل', 'مزيف', 'مقلد', 'تقليد', 'نسخه', 'fake', 'replica', 'substitut', 'copy', 'imitation'],
    ['حقيبه', 'شنطه', 'شنطة', 'حقيبة', 'bag'],
    ['تصريح', 'permit', 'authori', 'بطاقه', 'كارت', 'badge', 'card', '7:06', '٧:٠٦'],
  ],
  reveal: [
    t('The theft needed no break-in, and the case needed no breaking.', 'لم تكن السرقة بحاجة إلى اقتحام، ولم يكن الصندوق بحاجة إلى كسر.'),
    t('The jewel did not vanish in the dark… it vanished in front of everyone.', 'الجوهرة لم تختفِ في الظلام… بل اختفت أمام أعين الجميع.'),
    t('The man responsible for protecting the case was the one who abused the museum\'s trust.', 'الشخص الذي كان مسؤولًا عن حماية الصندوق هو نفسه من استغل ثقة المتحف.'),
    t('Adel Roshdy did not need to get past the protection system: the system let him in.', 'عادل رشدي لم يحتج إلى تجاوز نظام الحماية؛ فقد كان النظام يسمح له بالدخول.'),
    t('But the evidence uncovered what he tried to hide.', 'لكن الأدلة كشفت ما حاول إخفاءه.'),
    t('The original jewel was found in his restoration tool bag, and Adel was arrested.', 'تم العثور على الجوهرة الأصلية داخل حقيبة أدوات الترميم، وأُلقي القبض على عادل.'),
    t('The King\'s Eye has been recovered. Case M-002 is closed.', 'تمت استعادة جوهرة «عين الملك»، وأُغلقت القضية رقم M-002 بنجاح.'),
  ],
  badge: t('Guardian of the King\'s Eye', 'حارس عين الملك'),
};
