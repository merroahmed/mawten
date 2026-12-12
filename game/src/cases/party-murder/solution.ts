import type { Solution, T } from '../../engine/types';

const t = (en: string, ar: string): T => ({ en, ar });

export const SOLUTION: Solution = {
  killer: 'henry',
  how: [
    t('Alexander had learned from his accountants that £2.4 million had been stolen from the company through Hollow Oak Consulting, with every payment signed by the managing director — Henry Morgan. He meant to reveal it at midnight, but first wanted to give his oldest friend a chance to explain.', 'علم ألكسندر من محاسبيه أن 2.4 مليون جنيه سُرقت من الشركة عبر «هولو أوك للاستشارات»، وأن كل دفعة وقّعها المدير التنفيذي — هنري مورغان. كان ينوي كشف ذلك عند منتصف الليل، لكنه أراد أولًا أن يمنح أقدم أصدقائه فرصة للشرح.'),
    t('At 22:02 he texted "Old Friend" — Henry\'s number, …4471 — to come to the study at 10:35 by the back corridor. Henry read it at 22:04. Alexander asked the butler for two flutes.', 'في 22:02 راسل «Old Friend» — رقم هنري …4471 — ليأتي إلى المكتب في 10:35 عبر الممر الخلفي. قرأها هنري في 22:04. وطلب ألكسندر من كبير الخدم كأسين.'),
    t('At 22:33, while everyone moved towards the champagne tower, Henry slipped through the service door beside the bar — in the ballroom camera\'s blind spot.', 'في 22:33، بينما تحرّك الجميع نحو برج الشمبانيا، تسلّل هنري عبر باب الخدمة بجوار البار — في النقطة العمياء لكاميرا القاعة.'),
    t('In the service corridor the sous-chef saw a man in gold spectacles with a gold watch chain heading for the pantry. Henry took the butler\'s master card M-02 from its hook, so that his own card, 0044, would not appear in the study log.', 'في ممر الخدمة رأى مساعد الطاهي رجلًا بنظارة ذهبية وسلسلة ساعة ذهبية يتجه نحو المخزن. أخذ هنري البطاقة الرئيسية M-02 الخاصة بكبير الخدم من خطّافها، كي لا تظهر بطاقته 0044 في سجل المكتب.'),
    t('At 22:36 he opened the study with M-02. Alexander poured him champagne (flute B) and confronted him with the audit. When Alexander turned towards the window, Henry struck him twice from behind with the heavy silver ice bucket — leaving cold water and ice in the wound.', 'في 22:36 فتح المكتب بـ M-02. صبّ له ألكسندر الشمبانيا (الكأس B) وواجهه بالتدقيق. وحين التفت ألكسندر نحو النافذة، ضربه هنري مرتين من الخلف بدلو الثلج الفضّي الثقيل — تاركًا ماءً باردًا وثلجًا في الجرح.'),
    t('He wiped his flute and the bucket, took section 3 of the blue folder — the audit summary — and knocked over the lamp to make the room look like a struggle.', 'مسح كأسه والدلو، وأخذ القسم الثالث من الملف الأزرق — ملخص التدقيق — وأسقط المصباح ليبدو المكان وكأنه شهد عراكًا.'),
    t('Through his handkerchief he opened the window latch and threw the bucket out into the flowerbed (CAM-1, 22:47). The wind drove the rain onto his head and shoulders, and his Albert chain caught on the latch: a gold link fell under the curtain.', 'فتح مزلاج النافذة من خلال منديله، ورمى الدلو إلى حوض الزهور (CAM-1، 22:47). دفعت الريح المطر على رأسه وكتفيه، وعلقت سلسلة «ألبرت» بالمزلاج فسقطت حلقة ذهبية تحت الستارة.'),
    t('At 22:49 he left with the exit button, hung M-02 back on the pantry hook, and walked back into the ballroom through the service door at 22:53, drying his shoulders — the sous-chef saw him pass, wet, on the way.', 'في 22:49 خرج بزر الخروج، وأعاد M-02 إلى خطّاف المخزن، ثم عاد إلى قاعة الحفل عبر باب الخدمة في 22:53 وهو يجفّف كتفيه — ورآه مساعد الطاهي يمرّ مبللًا في طريقه.'),
  ],
  proof: [
    { text: t('The "Old Friend" who was invited to the study at 10:35 has Henry\'s number, …4471 — and Henry claims Alexander sent him no message that night.', '«Old Friend» المدعو إلى المكتب في 10:35 يحمل رقم هنري …4471 — بينما يدّعي هنري أن ألكسندر لم يرسل له أي رسالة تلك الليلة.'), doc: 'd16' },
    { text: t('Every Hollow Oak payment was signed by the managing director. The audit section is exactly what is missing from the folder.', 'كل دفعة لـ«هولو أوك» وقّعها المدير التنفيذي. وقسم التدقيق هو بالضبط ما فُقد من الملف.'), doc: 'd15' },
    { text: t('Henry vanishes from CAM-2 at 22:33 and comes back through the service door at 22:53, drying his shoulders. The bartender confirms he was not at the bar.', 'هنري يختفي من CAM-2 في 22:33 ويعود عبر باب الخدمة في 22:53 وهو يجفّف كتفيه. ويؤكد الساقي أنه لم يكن عند البار.'), doc: 'd14' },
    { text: t('The sous-chef saw a man with gold spectacles and a gold watch chain going towards the pantry at 22:35 and back, wet, about 22:52. Only Henry wore both.', 'رأى مساعد الطاهي رجلًا بنظارة ذهبية وسلسلة ساعة ذهبية يتجه نحو المخزن في 22:35 ثم يعود مبللًا حوالي 22:52. وحده هنري كان يرتدي الاثنين.'), doc: 'd12' },
    { text: t('M-02 opened the study at 22:36 while its owner, the butler, was in full view on CAM-2 building the tower. Someone else held it.', 'فتحت M-02 المكتب في 22:36 بينما كان صاحبها، كبير الخدم، ظاهرًا بوضوح في CAM-2 يبني البرج. شخص آخر كان يحملها.'), doc: 'd13' },
    { text: t('A torn 18-carat gold curb link was found by the window — the kind of link an Albert watch chain is made of.', 'عُثر على حلقة ذهبية عيار 18 من نمط «الكورب» مقطوعة عند النافذة — وهو نوع الحلقات التي تُصنع منها سلسلة ساعة «ألبرت».'), doc: 'd05' },
    { text: t('The latch was opened through cloth; Henry was filmed with a handkerchief minutes later.', 'فُتح المزلاج من خلال قماش؛ وصُوّر هنري بمنديل بعد دقائق.'), doc: 'd06' },
  ],
  chain: [
    { label: t('Motive', 'الدافع'), text: t('The audit email + the speech notes ("H.O. — the truth") + the missing section 3: at midnight Henry would be exposed as a thief and handed to the police.', 'رسالة التدقيق + ملاحظات الخطاب («H.O. — الحقيقة») + القسم الثالث المفقود: عند منتصف الليل كان هنري سيُفضح كلص ويُسلَّم للشرطة.') },
    { label: t('Opportunity', 'الفرصة'), text: t('The meeting text (…4471, read at 22:04) + his 20-minute absence from CAM-2 (22:33–22:53) + the 1-minute service corridor to the study.', 'رسالة الموعد (…4471، قُرئت 22:04) + غيابه 20 دقيقة عن CAM-2 (22:33–22:53) + ممر الخدمة الذي يبعد دقيقة واحدة عن المكتب.') },
    { label: t('Means', 'الوسيلة'), text: t('The pantry hook everyone in the house knew about gave him a card that was not his own; the ice bucket was already on the desk.', 'الخطّاف الذي يعرفه كل من في البيت منحه بطاقة ليست له؛ ودلو الثلج كان موجودًا أصلًا على المكتب.') },
    { label: t('Physical traces', 'الآثار المادية'), text: t('Gold chain link + latch opened through cloth + wet shoulders on a night when the rain was driven onto the east windows.', 'حلقة السلسلة الذهبية + المزلاج المفتوح من خلال قماش + الكتفان المبللان في ليلة كانت الريح تدفع فيها المطر نحو النوافذ الشرقية.') },
    { label: t('Lies', 'الأكاذيب'), text: t('"I never left the ballroom", "no private conversation", "no message tonight", "Hollow Oak means nothing to me", "I never set foot outside" — each one is contradicted by a record.', '«لم أغادر القاعة»، «لا حديث خاص»، «لا رسالة الليلة»، «هولو أوك لا يعني لي شيئًا»، «لم أخرج» — كلٌّ منها يناقضه سجل.') },
  ],
  innocence: {
    isabella: t(
      'Isabella lied about a migraine because she was secretly arranging her divorce. Her phone shows a call to a family lawyer from 22:19 to 22:47, and the maid saw her in the conservatory — at the far west end — at 22:30 and 22:45. Her card never touched the study door. Alexander\'s last message to her ("I won\'t fight you") shows she had no need to kill him.',
      'كذبت إيزابيلا بشأن الصداع لأنها كانت ترتّب طلاقها سرًّا. هاتفها يُظهر مكالمة مع محامي أحوال شخصية من 22:19 إلى 22:47، ورأتها الخادمة في البيت الزجاجي — في أقصى الغرب — في 22:30 و22:45. بطاقتها لم تقترب من باب المكتب. ورسالة ألكسندر الأخيرة لها («لن أقف في طريقك») تُظهر أنها لم تكن بحاجة لقتله.',
    ),
    henry: t('', ''),
    victoria: t(
      'Victoria left the study at 22:29 and Alexander was still alive at 22:33, when he texted his wife. CAM-2 shows Victoria at the gift table without a break from 22:31 to 23:13. And the "days in that office are over" rumour was about a promotion: the HR email names her the new Chief Operating Officer.',
      'غادرت فيكتوريا المكتب في 22:29، وكان ألكسندر لا يزال حيًّا في 22:33 حين راسل زوجته. ويُظهر CAM-2 فيكتوريا عند طاولة الهدايا دون انقطاع من 22:31 حتى 23:13. أما شائعة «انتهاء أيامها في ذلك المكتب» فكانت عن ترقية: رسالة الموارد البشرية تعيّنها مديرة جديدة للعمليات.',
    ),
    james: t(
      'James had a strong motive and stood near the weapon — but that is exactly what clears him. CAM-1 shows him under the roofed portico from 22:22 to 22:47, and the bucket falls from the east side above him while he is in view. He came back in almost dry. He could not be in the study and on the porch at the same time.',
      'كان لدى جيمس دافع قوي ووقف قرب السلاح — وهذا تحديدًا ما يبرّئه. يُظهره CAM-1 تحت الرواق المسقوف من 22:22 حتى 22:47، ويسقط الدلو من الجهة الشرقية فوقه وهو ظاهر في الصورة. وعاد إلى الداخل شبه جاف. لم يكن بإمكانه أن يكون في المكتب وعلى الشرفة في الوقت نفسه.',
    ),
    arthur: t(
      'Arthur\'s card was used, but Arthur was not: CAM-2 shows him on the ladder building the champagne tower from 22:30 to 22:52, in front of everyone. He wears no watch, so the gold chain link is not his, and he told the truth about the sale even though it gave him a motive. The card hung on a hook that everyone in the house knew about.',
      'استُخدمت بطاقة آرثر، لكن آرثر لم يكن هناك: يُظهره CAM-2 على السلّم يبني برج الشمبانيا من 22:30 حتى 22:52 أمام الجميع. ولا يرتدي ساعة، فحلقة السلسلة الذهبية ليست له، وقد قال الحقيقة بشأن البيع رغم أنها منحته دافعًا. وكانت البطاقة معلّقة على خطّاف يعرفه كل من في البيت.',
    ),
  },
  contradictions: [
    t('Henry: "I never left the ballroom" — but CAM-2 loses him at 22:33, the bartender did not see him at the bar, and he comes back through the service door at 22:53.', 'هنري: «لم أغادر القاعة» — لكن CAM-2 يفقده في 22:33، والساقي لم يرَه عند البار، ويعود عبر باب الخدمة في 22:53.'),
    t('Henry: "No message from Alex tonight" — but the 22:02 meeting text to …4471 was read at 22:04.', 'هنري: «لا رسالة من أليكس الليلة» — لكن رسالة الموعد في 22:02 إلى …4471 قُرئت في 22:04.'),
    t('Henry: "Hollow Oak means nothing to me" — but he personally signed all 37 payments to it.', 'هنري: «هولو أوك لا يعني لي شيئًا» — لكنه وقّع بنفسه الدفعات الـ37 كلها.'),
    t('Henry: "I never set foot outside" — yet his shoulders were wet. The only way to get wet indoors that night was at the open study window.', 'هنري: «لم أضع قدمي خارج البيت» — ومع ذلك كان كتفاه مبللين. والطريقة الوحيدة للتبلّل داخل البيت تلك الليلة كانت عند نافذة المكتب المفتوحة.'),
    t('The master card M-02 entered the study at 22:36 while its owner was on camera in the ballroom.', 'البطاقة الرئيسية M-02 دخلت المكتب في 22:36 بينما كان صاحبها أمام الكاميرا في القاعة.'),
    t('Henry had his own study card but did not use it: the only reason to borrow someone else\'s is to keep your own name out of the log.', 'كان لدى هنري بطاقة خاصة للمكتب ولم يستخدمها: والسبب الوحيد لاستعارة بطاقة غيرك هو إبعاد اسمك عن السجل.'),
  ],
};
