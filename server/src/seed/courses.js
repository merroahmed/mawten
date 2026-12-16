/**
 * Course skeletons. Titles, goals and practice tasks only — no video links:
 * videos and lesson material are added later from the admin dashboard.
 * Level map positions (x, y in % of the map image) follow each map's path
 * and can be re-placed from the admin dashboard.
 *
 * Shape: level = [titleAr, titleEn, goalAr, goalEn, [lessons], [task]]
 *        lesson = [titleAr, titleEn]
 *        task = [titleAr, titleEn, promptAr, promptEn]
 */
import { CURRICULUM, watchUrl } from './curriculum.js';

const L = (titleAr, titleEn, goalAr, goalEn, lessons, task) => ({ titleAr, titleEn, goalAr, goalEn, lessons, task });

const courses = [
  {
    slug: 'graphic-design', track: 'design', map: 'maps/graphic-design.jpg',
    titleAr: 'التصميم الجرافيكي', titleEn: 'Graphic Design',
    descAr: 'سلسلة كاملة من أساسيات التصميم حتى تنفيذ مشاريع حقيقية.', descEn: 'A full series from design basics to real projects.',
    pos: [[40, 88], [52, 74], [47, 60], [52, 47], [55, 37]],
    levels: [
      L('أساسيات التصميم', 'Design Basics', 'تتعرف على عناصر التصميم ومبادئه.', 'Learn the elements and principles of design.',
        [['عناصر التصميم: الخط والشكل والمساحة', 'Elements: line, shape and space'], ['مبادئ التصميم: التوازن والتباين', 'Principles: balance and contrast']],
        ['حلّل تصميمًا تحبه', 'Analyse a design you like', 'اختر ملصقًا أو إعلانًا، واكتب 3 مبادئ تصميم استخدمها وكيف.', 'Pick a poster or ad and write which 3 design principles it uses and how.']),
      L('الألوان', 'Colour', 'تختار ألوانًا متناسقة تخدم الفكرة.', 'Choose harmonious colours that serve the idea.',
        [['دائرة الألوان وعلاقاتها', 'The colour wheel and its harmonies'], ['معنى الألوان وتأثيرها', 'Colour meaning and mood']],
        ['لوحة ألوان لعلامة تجارية', 'A brand colour palette', 'صمّم لوحة من 5 ألوان لمقهى خيالي، واشرح سبب كل لون.', 'Make a 5-colour palette for an imaginary café and explain each choice.']),
      L('الخطوط والطباعة', 'Typography', 'تختار الخطوط وتنظم النص بوضوح.', 'Pick typefaces and organise text clearly.',
        [['أنواع الخطوط واستخداماتها', 'Type families and their uses'], ['التسلسل البصري للنص', 'Visual hierarchy in text']],
        ['بطاقة دعوة', 'An invitation card', 'صمّم بطاقة دعوة لحدث مدرسي بخطين فقط وتسلسل واضح.', 'Design a school-event invitation using only two typefaces and a clear hierarchy.']),
      L('أدوات التصميم', 'Design Tools', 'تستخدم برنامج تصميم لتنفيذ أفكارك.', 'Use a design tool to build your ideas.',
        [['واجهة برنامج التصميم والطبقات', 'The design tool interface and layers'], ['التعامل مع الصور والأشكال', 'Working with images and shapes']],
        ['ملصق لفيلم', 'A movie poster', 'نفّذ ملصقًا لفيلم تحبه باستخدام الطبقات والصور.', 'Build a poster for a film you like using layers and images.']),
      L('مشروع الهوية البصرية', 'Brand Identity Project', 'تنفّذ هوية بصرية كاملة لمشروع.', 'Deliver a complete visual identity.',
        [['الشعار وأنواعه', 'Logos and their types'], ['دليل الهوية البصرية', 'The brand guidelines']],
        ['هوية مشروع صغير', 'Identity for a small business', 'صمّم شعارًا وألوانًا وخطوطًا ونموذج منشور لمشروع صغير، وارفع رابط عملك.', 'Design a logo, colours, type and a sample post for a small business; share a link to your work.']),
    ],
  },
  {
    slug: 'python', track: 'programming', map: 'maps/python.jpg',
    titleAr: 'البرمجة بلغة بايثون', titleEn: 'Programming with Python',
    descAr: 'من أول سطر كود حتى مشروع كامل بلغة بايثون.', descEn: 'From your first line of code to a full Python project.',
    pos: [[22, 50], [33, 33], [55, 32], [72, 22], [86, 40]],
    levels: [
      L('البداية مع بايثون', 'Getting Started', 'تكتب وتشغّل أول برنامج.', 'Write and run your first program.',
        [['تثبيت بايثون وأول برنامج', 'Installing Python and your first program'], ['المتغيرات وأنواع البيانات', 'Variables and data types']],
        ['بطاقة تعريف', 'An ID card', 'اكتب برنامجًا يسأل عن الاسم والعمر ويطبع بطاقة تعريف.', 'Write a program that asks for name and age and prints an ID card.']),
      L('القرارات والتكرار', 'Decisions and Loops', 'تتحكم في مسار البرنامج.', 'Control the flow of a program.',
        [['الشروط if / else', 'Conditions: if / else'], ['الحلقات for و while', 'Loops: for and while']],
        ['لعبة تخمين الرقم', 'Number guessing game', 'اكتب لعبة يخمّن فيها المستخدم رقمًا عشوائيًا مع تلميحات أكبر/أصغر.', 'Write a game where the player guesses a random number with higher/lower hints.']),
      L('الدوال والقوائم', 'Functions and Lists', 'تنظّم الكود وتتعامل مع مجموعات البيانات.', 'Organise code and handle collections.',
        [['الدوال', 'Functions'], ['القوائم والقواميس', 'Lists and dictionaries']],
        ['دفتر الدرجات', 'A grade book', 'اكتب برنامجًا يخزن درجات الطلاب ويحسب المتوسط وأعلى درجة.', 'Store student grades and compute the average and top score.']),
      L('الملفات والمكتبات', 'Files and Libraries', 'تقرأ وتكتب الملفات وتستخدم المكتبات.', 'Read/write files and use libraries.',
        [['قراءة الملفات وكتابتها', 'Reading and writing files'], ['استخدام المكتبات', 'Using libraries']],
        ['قائمة مهام محفوظة', 'A saved to-do list', 'اكتب قائمة مهام تُحفظ في ملف وتُقرأ عند التشغيل.', 'Build a to-do list that saves to a file and loads on start.']),
      L('مشروع بايثون', 'Python Project', 'تنفّذ مشروعًا متكاملًا.', 'Build a complete project.',
        [['تخطيط المشروع', 'Planning a project'], ['تنفيذ المشروع ومراجعته', 'Building and reviewing it']],
        ['مشروعك الخاص', 'Your own project', 'نفّذ مشروعًا صغيرًا من اختيارك (لعبة، أداة، بوت) وارفع رابط الكود.', 'Build a small project of your choice (game, tool, bot) and share the code link.']),
    ],
  },
  {
    slug: 'javascript', track: 'programming', map: 'maps/javascript.jpg',
    titleAr: 'البرمجة بلغة جافاسكربت', titleEn: 'Programming with JavaScript',
    descAr: 'لغة الويب: من الأساسيات حتى صفحة تفاعلية كاملة.', descEn: 'The language of the web: from basics to a full interactive page.',
    pos: [[30, 84], [44, 78], [58, 82], [57, 62], [56, 48]],
    levels: [
      L('أساسيات جافاسكربت', 'JavaScript Basics', 'تكتب أول كود في المتصفح.', 'Write your first code in the browser.',
        [['جافاسكربت في المتصفح', 'JavaScript in the browser'], ['المتغيرات والأنواع', 'Variables and types']],
        ['آلة حاسبة صغيرة', 'A tiny calculator', 'اكتب كودًا يجمع ويطرح رقمين ويطبع النتيجة في الكونسول.', 'Write code that adds and subtracts two numbers and logs the result.']),
      L('المنطق والدوال', 'Logic and Functions', 'تكتب دوالًا وشروطًا وحلقات.', 'Write functions, conditions and loops.',
        [['الشروط والحلقات', 'Conditions and loops'], ['الدوال', 'Functions']],
        ['FizzBuzz', 'FizzBuzz', 'اكتب دالة تطبع الأرقام من 1 إلى 50 مع Fizz وBuzz.', 'Write a function printing 1–50 with Fizz and Buzz.']),
      L('التعامل مع الصفحة DOM', 'The DOM', 'تغيّر عناصر الصفحة بالكود.', 'Change page elements with code.',
        [['اختيار العناصر وتعديلها', 'Selecting and changing elements'], ['الأحداث والنقر', 'Events and clicks']],
        ['زر عداد', 'A counter button', 'اصنع صفحة فيها زر يزيد عدادًا ويغير لونه كل 10 نقرات.', 'Make a page with a button that counts clicks and changes colour every 10.']),
      L('البيانات والتخزين', 'Data and Storage', 'تحفظ البيانات وتعرضها.', 'Save and display data.',
        [['المصفوفات والكائنات', 'Arrays and objects'], ['التخزين المحلي localStorage', 'localStorage']],
        ['قائمة مهام في الصفحة', 'An in-page to-do list', 'اصنع قائمة مهام تُحفظ في المتصفح.', 'Build a to-do list that persists in the browser.']),
      L('مشروع ويب', 'Web Project', 'تنفّذ صفحة تفاعلية متكاملة.', 'Ship an interactive page.',
        [['تخطيط واجهة المشروع', 'Planning the interface'], ['التنفيذ والنشر', 'Building and publishing']],
        ['لعبة أو أداة ويب', 'A web game or tool', 'نفّذ لعبة أو أداة ويب صغيرة وارفع رابطها.', 'Build a small web game or tool and share its link.']),
    ],
  },
  {
    slug: 'digital-marketing', track: 'marketing', map: 'maps/digital-marketing.jpg',
    titleAr: 'التسويق الإلكتروني', titleEn: 'Digital Marketing',
    descAr: 'سلسلة متكاملة في التسويق الإلكتروني.', descEn: 'A complete digital-marketing series.',
    pos: [[30, 86], [45, 80], [58, 70], [55, 55], [52, 45]],
    levels: [
      L('ما هو التسويق؟', 'What is Marketing?', 'تفهم أساس التسويق وجمهورك.', 'Understand marketing and your audience.',
        [['مفهوم التسويق', 'What marketing means'], ['تحديد الجمهور المستهدف', 'Defining a target audience']],
        ['شخصية العميل', 'A customer persona', 'اكتب وصفًا لعميل مثالي لمنتج تختاره: عمره واهتماماته ومشكلته.', 'Describe the ideal customer for a product you choose: age, interests, problem.']),
      L('المحتوى', 'Content', 'تكتب محتوى يجذب الانتباه.', 'Write attention-grabbing content.',
        [['أنواع المحتوى', 'Types of content'], ['كتابة منشور جذاب', 'Writing an engaging post']],
        ['3 منشورات', 'Three posts', 'اكتب 3 منشورات لصفحة منتج: تعريفي، تعليمي، وعرض.', 'Write 3 posts for a product page: intro, educational and an offer.']),
      L('السوشيال ميديا', 'Social Media', 'تخطط لحضور ناجح على المنصات.', 'Plan a strong social presence.',
        [['اختيار المنصة المناسبة', 'Choosing the right platform'], ['خطة محتوى أسبوعية', 'A weekly content plan']],
        ['خطة أسبوع', 'A week plan', 'جهّز جدول محتوى لأسبوع كامل لصفحة تختارها.', 'Prepare a full week content calendar for a page you choose.']),
      L('الإعلانات والتحليل', 'Ads and Analytics', 'تفهم الإعلانات وتقيس النتائج.', 'Understand ads and measure results.',
        [['أساسيات الإعلانات المدفوعة', 'Paid-ads basics'], ['قراءة الأرقام والتحليلات', 'Reading the numbers']],
        ['تحليل حملة', 'Analyse a campaign', 'اختر إعلانًا رأيته واكتب لمن يستهدف وما الذي يجعله ناجحًا أو لا.', 'Pick an ad you saw and write who it targets and why it works or not.']),
      L('مشروع حملة', 'Campaign Project', 'تخطط لحملة تسويقية كاملة.', 'Plan a full campaign.',
        [['بناء الحملة', 'Building a campaign'], ['قياس النجاح', 'Measuring success']],
        ['حملتك', 'Your campaign', 'خطط لحملة لمنتج حقيقي أو خيالي: الهدف، الجمهور، المحتوى، الميزانية، والقياس.', 'Plan a campaign: goal, audience, content, budget and metrics.']),
    ],
  },
  {
    slug: 'game-development', track: 'gamedev', map: 'maps/game-development.jpg',
    titleAr: 'تطوير الألعاب', titleEn: 'Game Development',
    descAr: 'صمّم وطوّر ألعابك من الفكرة حتى النشر.', descEn: 'Design and build games from idea to release.',
    pos: [[34, 88], [44, 80], [55, 74], [66, 66], [74, 57]],
    levels: [
      L('فكرة اللعبة', 'The Game Idea', 'تحوّل فكرة إلى تصميم لعبة.', 'Turn an idea into a game design.',
        [['ما الذي يجعل اللعبة ممتعة؟', 'What makes a game fun?'], ['وثيقة تصميم اللعبة', 'The game design document']],
        ['وثيقة لعبتك', 'Your game document', 'اكتب صفحة واحدة: فكرة لعبتك، البطل، الهدف، والقواعد.', 'Write one page: your game idea, hero, goal and rules.']),
      L('محرك الألعاب', 'The Game Engine', 'تتعرف على محرك ألعاب وأدواته.', 'Get to know a game engine.',
        [['واجهة المحرك', 'The engine interface'], ['المشاهد والكائنات', 'Scenes and objects']],
        ['مشهدك الأول', 'Your first scene', 'اصنع مشهدًا فيه أرض وشخصية وخلفية.', 'Build a scene with ground, a character and a background.']),
      L('الحركة والتحكم', 'Movement and Controls', 'تجعل الشخصية تتحرك.', 'Make the character move.',
        [['التحكم بلوحة المفاتيح', 'Keyboard controls'], ['الفيزياء والتصادم', 'Physics and collisions']],
        ['شخصية تقفز', 'A jumping character', 'اجعل شخصيتك تمشي وتقفز وتصطدم بالعوائق.', 'Make your character walk, jump and collide with obstacles.']),
      L('قواعد اللعب', 'Game Rules', 'تضيف النقاط والفوز والخسارة.', 'Add score, winning and losing.',
        [['النقاط والعدّاد', 'Score and counters'], ['الفوز والخسارة', 'Win and lose states']],
        ['مستوى كامل', 'A complete level', 'أضف عملات تُجمع ونهاية للمستوى.', 'Add collectible coins and a level end.']),
      L('نشر اللعبة', 'Release', 'تُنهي لعبتك وتشاركها.', 'Finish and share your game.',
        [['الصوت والواجهة', 'Sound and UI'], ['البناء والنشر', 'Building and publishing']],
        ['انشر لعبتك', 'Publish your game', 'انشر لعبتك على منصة ألعاب وارفع الرابط.', 'Publish your game on a game platform and share the link.']),
    ],
  },
  {
    slug: 'start-your-business', track: 'business', map: 'maps/start-your-business.jpg',
    titleAr: 'ابدأ مشروعك', titleEn: 'Start Your Business',
    descAr: 'من اختيار الفكرة حتى التخطيط والتسويق والإدارة.', descEn: 'From picking an idea to planning, marketing and management.',
    pos: [[27, 82], [42, 88], [57, 89], [69, 82], [55, 72]],
    levels: [
      L('اختيار الفكرة', 'Finding the Idea', 'تجد فكرة تحل مشكلة حقيقية.', 'Find an idea that solves a real problem.',
        [['من المشكلة إلى الفكرة', 'From problem to idea'], ['اختبار الفكرة', 'Testing an idea']],
        ['3 أفكار', 'Three ideas', 'اكتب 3 مشاكل حولك واقترح فكرة مشروع لكل واحدة.', 'List 3 problems around you and an idea for each.']),
      L('دراسة السوق', 'Market Research', 'تفهم العملاء والمنافسين.', 'Understand customers and competitors.',
        [['العملاء والمنافسون', 'Customers and competitors'], ['استبيان بسيط', 'A simple survey']],
        ['استبيانك', 'Your survey', 'صمّم استبيانًا من 5 أسئلة واسأل 5 أشخاص، ثم لخّص النتائج.', 'Write a 5-question survey, ask 5 people and summarise.']),
      L('خطة المشروع', 'The Business Plan', 'تكتب خطة واضحة.', 'Write a clear plan.',
        [['نموذج العمل', 'The business model'], ['التكاليف والأرباح', 'Costs and profit']],
        ['نموذج عمل من صفحة', 'A one-page model', 'املأ نموذج عمل من صفحة واحدة لفكرتك.', 'Fill a one-page business model for your idea.']),
      L('التسويق والبيع', 'Marketing and Sales', 'تصل لأول عملائك.', 'Reach your first customers.',
        [['الهوية والرسالة', 'Brand and message'], ['أول عملية بيع', 'The first sale']],
        ['عرض تقديمي', 'A pitch', 'اكتب عرضًا من دقيقة واحدة تقدّم فيه مشروعك.', 'Write a one-minute pitch for your business.']),
      L('إدارة المشروع', 'Running the Business', 'تدير الوقت والمال والفريق.', 'Manage time, money and team.',
        [['إدارة الوقت والمهام', 'Managing time and tasks'], ['المال والقرارات', 'Money and decisions']],
        ['خطة 30 يومًا', 'A 30-day plan', 'اكتب خطة لأول 30 يومًا من مشروعك بالأهداف والمهام.', 'Write a 30-day plan for your business with goals and tasks.']),
    ],
  },
  {
    slug: 'ai-tools', track: 'ai', map: 'maps/ai-tools.png',
    titleAr: 'أدوات الذكاء الاصطناعي', titleEn: 'AI Tools',
    descAr: 'استخدم الذكاء الاصطناعي في الدراسة والتصميم والبرمجة والتسويق.', descEn: 'Use AI for study, design, coding, marketing and productivity.',
    pos: [[56, 95], [62, 84], [69, 76], [60, 68], [54, 62]],
    levels: [
      L('ما هو الذكاء الاصطناعي؟', 'What is AI?', 'تفهم ما يستطيعه وما لا يستطيعه.', 'Understand what AI can and cannot do.',
        [['كيف تعمل نماذج الذكاء الاصطناعي', 'How AI models work'], ['الاستخدام الآمن والمسؤول', 'Safe and responsible use']],
        ['حقيقة أم خطأ؟', 'Fact or mistake?', 'اسأل أداة ذكاء اصطناعي 3 أسئلة وتحقق من الإجابات من مصدر آخر.', 'Ask an AI tool 3 questions and check the answers against another source.']),
      L('كتابة الأوامر', 'Prompting', 'تكتب أوامر واضحة تعطي نتائج أفضل.', 'Write clear prompts for better results.',
        [['مكونات الأمر الجيد', 'What makes a good prompt'], ['التحسين خطوة بخطوة', 'Iterating step by step']],
        ['قبل وبعد', 'Before and after', 'اكتب أمرًا بسيطًا ثم حسّنه 3 مرات، وقارن النتائج.', 'Write a simple prompt, improve it 3 times and compare.']),
      L('للدراسة', 'For Studying', 'تستخدم الذكاء الاصطناعي لتتعلم أسرع.', 'Use AI to learn faster.',
        [['تلخيص وشرح الدروس', 'Summaries and explanations'], ['أسئلة المراجعة', 'Revision questions']],
        ['خطة مذاكرة', 'A study plan', 'استخدم أداة لعمل خطة مذاكرة لمادة، ثم عدّلها بنفسك.', 'Use a tool to draft a study plan for a subject, then adjust it yourself.']),
      L('للإبداع', 'For Creativity', 'تستخدمه في التصميم والمحتوى.', 'Use it for design and content.',
        [['توليد الصور', 'Generating images'], ['كتابة المحتوى', 'Writing content']],
        ['ملصق بمساعدة AI', 'An AI-assisted poster', 'اصنع ملصقًا بمساعدة أداة ذكاء اصطناعي واذكر ما عدلته بنفسك.', 'Make a poster with an AI tool and note what you changed yourself.']),
      L('للبرمجة والإنتاجية', 'For Coding and Productivity', 'تنجز مهامك بذكاء.', 'Get work done smarter.',
        [['مساعد البرمجة', 'Coding assistants'], ['تنظيم المهام بالذكاء الاصطناعي', 'Organising tasks with AI']],
        ['أداة صغيرة', 'A small tool', 'اصنع أداة صغيرة بمساعدة الذكاء الاصطناعي واشرح كل جزء منها.', 'Build a small tool with AI help and explain every part.']),
    ],
  },
];

export function seedCourses(db) {
  const n = db.prepare('SELECT COUNT(*) AS n FROM courses').get().n;
  if (n === 0) insertCourses(db);
  fillLessonVideos(db);
}

/** Give each level its YouTube lesson (see curriculum.js) — only where the first lesson is still empty. */
function fillLessonVideos(db) {
  const first = db.prepare(
    "SELECT le.id FROM lessons le JOIN levels lv ON lv.id = le.level_id JOIN courses c ON c.id = lv.course_id WHERE c.slug = ? AND lv.idx = ? AND le.video_url = '' AND le.body_ar = '' AND le.body_en = '' ORDER BY le.idx LIMIT 1",
  );
  const set = db.prepare('UPDATE lessons SET video_url = ?, duration_min = ?, source = ? WHERE id = ? AND idx = 0');
  // The marketing note promised links "added later"; every level now has its video.
  db.prepare('UPDATE courses SET source_note = ? WHERE source_note = ?').run('', 'من المصادر المخطط لها: محتوى أحمد هلال — تُضاف الروابط من لوحة الإدارة بعد التأكد منها.');
  for (const [slug, levels] of Object.entries(CURRICULUM)) {
    levels.forEach((g, idx) => {
      const row = first.get(slug, idx);
      if (row) set.run(watchUrl(g.v), g.min, g.ch, row.id);
    });
  }
}

function insertCourses(db) {
  const insC = db.prepare('INSERT INTO courses (slug, track, title_ar, title_en, desc_ar, desc_en, map_image, source_note, sort) VALUES (?,?,?,?,?,?,?,?,?)');
  const insL = db.prepare('INSERT INTO levels (course_id, idx, title_ar, title_en, goal_ar, goal_en, x, y) VALUES (?,?,?,?,?,?,?,?)');
  const insLe = db.prepare('INSERT INTO lessons (level_id, idx, title_ar, title_en) VALUES (?,?,?,?)');
  const insT = db.prepare('INSERT INTO tasks (level_id, idx, title_ar, title_en, prompt_ar, prompt_en) VALUES (?,?,?,?,?,?)');
  db.exec('BEGIN');
  courses.forEach((c, ci) => {
    const cid = insC.run(c.slug, c.track, c.titleAr, c.titleEn, c.descAr, c.descEn, c.map, c.source || '', ci).lastInsertRowid;
    c.levels.forEach((lv, li) => {
      const [x, y] = c.pos[li];
      const lid = insL.run(cid, li, lv.titleAr, lv.titleEn, lv.goalAr, lv.goalEn, x, y).lastInsertRowid;
      lv.lessons.forEach(([ar, en], i) => insLe.run(lid, i, ar, en));
      const [tar, ten, par, pen] = lv.task;
      insT.run(lid, 0, tar, ten, par, pen);
    });
  });
  db.exec('COMMIT');
}
