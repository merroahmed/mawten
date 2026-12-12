/**
 * Explore Fields (استكشف المجالات): the fields a learner can discover, and one free YouTube course for each.
 *
 * To add a field, add an entry to FIELDS. Its `id` becomes its address (/app/explore/<id>).
 * Course facts (title, channel, length, level) are only filled in when checked against YouTube itself;
 * leave them out rather than guess. A course is either:
 *   - kind 'video': one YouTube video, shown inside the page (embedding must be allowed by the video), or
 *   - kind 'search': a YouTube search, opened on YouTube (a search can't be embedded).
 */
import type { Bi } from '../lib/api';

export type BiList = { ar: string[]; en: string[] };

export type FieldCourse =
  | {
      kind: 'video';
      videoId: string;
      /** The video's title and channel as YouTube shows them (checked 2026-12-12). */
      title: string;
      channel: string;
      /** Length in seconds, from YouTube. */
      seconds?: number;
      level?: Bi;
      about: Bi;
    }
  | {
      kind: 'search';
      /** The search typed on YouTube. */
      query: string;
      about: Bi;
    };

export interface Field {
  id: string;
  icon: string;
  /** Picture for the card and the page (in site/public). */
  image: string;
  /** The matching MAWTEN learning path (/app/learn/<slug>), if there is one. */
  courseSlug?: string;
  name: Bi;
  summary: Bi;
  about: Bi;
  jobs: BiList;
  skills: BiList;
  tools: string[];
  course: FieldCourse;
}

export const youtubeWatchUrl = (videoId: string) => `https://www.youtube.com/watch?v=${videoId}`;
export const youtubeSearchUrl = (query: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(query).replace(/%20/g, '+')}`;
/** Address of the course on YouTube, whatever its kind. */
export const courseUrl = (c: FieldCourse) => (c.kind === 'video' ? youtubeWatchUrl(c.videoId) : youtubeSearchUrl(c.query));

const BEGINNERS: Bi = { en: 'Beginners', ar: 'للمبتدئين' };

export const FIELDS: Field[] = [
  {
    id: 'python',
    icon: '🐍',
    image: '/maps/python.jpg',
    courseSlug: 'python',
    name: { en: 'Python Programming', ar: 'برمجة بايثون' },
    summary: {
      en: 'Learn programming with Python, from variables and conditions to functions and real projects.',
      ar: 'اتعلم أساسيات البرمجة بلغة بايثون، من المتغيرات والشروط لحد الدوال والمشاريع العملية.',
    },
    about: {
      en: 'Python is one of the easiest languages to start with: its code reads almost like English. It is also one of the most used languages in the world, from small scripts that save you time to data analysis and artificial intelligence.',
      ar: 'بايثون من أسهل لغات البرمجة للبداية، لأن الكود بتاعها بيتقري تقريبًا زي الكلام العادي. وفي نفس الوقت من أكتر اللغات استخدامًا في العالم، من سكريبتات صغيرة توفر وقتك لحد تحليل البيانات والذكاء الاصطناعي.',
    },
    jobs: {
      en: ['Data analysis and reports', 'Artificial intelligence and machine learning', 'Websites and back-end services', 'Automating repetitive tasks', 'Science and research'],
      ar: ['تحليل البيانات والتقارير', 'الذكاء الاصطناعي وتعلّم الآلة', 'المواقع والخدمات اللي ورا الكواليس', 'أتمتة المهام اللي بتتكرر', 'العلوم والأبحاث'],
    },
    skills: {
      en: ['Thinking step by step like a programmer', 'Variables, conditions and loops', 'Writing your own functions', 'Lists and dictionaries', 'Finding and fixing errors'],
      ar: ['تفكر خطوة بخطوة زي المبرمجين', 'المتغيرات والشروط والتكرار', 'تكتب الدوال بتاعتك', 'القوائم والقواميس', 'تلاقي الأخطاء وتصلحها'],
    },
    tools: ['Python', 'VS Code', 'PyCharm', 'Jupyter Notebook', 'Replit'],
    course: {
      kind: 'video',
      videoId: 'rfscVS0vtbw',
      title: 'Learn Python - Full Course for Beginners [Tutorial]',
      channel: 'freeCodeCamp.org',
      seconds: 16012,
      level: BEGINNERS,
      about: {
        en: 'A complete beginner course in one video: installing Python, then the basics of the language step by step, with small programs along the way.',
        ar: 'كورس كامل للمبتدئين في فيديو واحد: بيبدأ بتثبيت بايثون، وبعدين أساسيات اللغة خطوة بخطوة مع برامج صغيرة على الطريق.',
      },
    },
  },
  {
    id: 'javascript',
    icon: '⚡',
    image: '/maps/javascript.jpg',
    courseSlug: 'javascript',
    name: { en: 'JavaScript Programming', ar: 'برمجة جافاسكريبت' },
    summary: {
      en: 'Learn JavaScript and use it to build interactive websites and apps.',
      ar: 'اتعلم جافاسكريبت واستخدمها في بناء مواقع وتطبيقات تفاعلية.',
    },
    about: {
      en: 'JavaScript is the language of the web: every modern browser runs it. It is what makes a page react when you click, type or scroll, and with it you can also build servers, mobile apps and games.',
      ar: 'جافاسكريبت هي لغة الويب: كل متصفح حديث بيشغّلها. هي اللي بتخلي الصفحة تتفاعل لما تدوس أو تكتب أو تنزل لتحت، ومعاها كمان تقدر تبني سيرفرات وتطبيقات موبايل وألعاب.',
    },
    jobs: {
      en: ['Front-end web development', 'Full-stack development', 'Mobile apps', 'Browser games', 'Online stores and dashboards'],
      ar: ['تطوير واجهات المواقع', 'تطوير المواقع كاملة (Full-stack)', 'تطبيقات الموبايل', 'ألعاب المتصفح', 'المتاجر الإلكترونية ولوحات التحكم'],
    },
    skills: {
      en: ['Programming basics in JavaScript', 'Making pages respond to the user', 'Working with data (arrays and objects)', 'Organizing code in functions', 'Reading and fixing errors in the browser'],
      ar: ['أساسيات البرمجة بجافاسكريبت', 'تخلي الصفحة ترد على المستخدم', 'التعامل مع البيانات (المصفوفات والكائنات)', 'تنظيم الكود في دوال', 'تقرا الأخطاء في المتصفح وتصلحها'],
    },
    tools: ['JavaScript', 'HTML & CSS', 'VS Code', 'Chrome DevTools', 'Node.js', 'React'],
    course: {
      kind: 'video',
      videoId: 'PkZNo7MFNFg',
      title: 'Learn JavaScript - Full Course for Beginners',
      channel: 'freeCodeCamp.org',
      seconds: 12403,
      level: BEGINNERS,
      about: {
        en: 'A full beginner course covering the core of the language, with exercises to code along with.',
        ar: 'كورس كامل للمبتدئين بيغطي أساسيات اللغة، وفيه تمارين تكتبها مع الشرح.',
      },
    },
  },
  {
    id: 'graphic-design',
    icon: '🎨',
    image: '/maps/graphic-design.jpg',
    courseSlug: 'graphic-design',
    name: { en: 'Graphic Design', ar: 'تصميم الجرافيك' },
    summary: {
      en: 'Learn the principles of design: colour, type, layout and visual composition.',
      ar: 'اتعلم مبادئ التصميم: الألوان، والخطوط، وتوزيع العناصر، والتكوين البصري.',
    },
    about: {
      en: 'Graphic design is solving problems with images and words: making a message clear, attractive and easy to remember. Logos, posters, social media posts and app screens all start with the same principles.',
      ar: 'تصميم الجرافيك هو إنك تحل مشكلة بالصورة والكلمة: تخلي الرسالة واضحة وحلوة وسهل تتفتكر. اللوجوهات والبوسترات وبوستات السوشيال ميديا وشاشات التطبيقات كلها بتبدأ من نفس المبادئ.',
    },
    jobs: {
      en: ['Brand identity and logos', 'Social media and advertising', 'App and website interfaces (UI)', 'Print: posters, packaging, books', 'Freelance design work'],
      ar: ['الهوية البصرية واللوجوهات', 'السوشيال ميديا والإعلانات', 'واجهات التطبيقات والمواقع (UI)', 'المطبوعات: بوسترات وتغليف وكتب', 'الشغل الحر في التصميم'],
    },
    skills: {
      en: ['Choosing colours that work together', 'Pairing and using fonts', 'Layout, balance and white space', 'Visual hierarchy: what the eye sees first', 'Giving and taking feedback on designs'],
      ar: ['تختار ألوان متناسقة', 'تختار الخطوط وتستخدمها صح', 'توزيع العناصر والتوازن والمساحات الفاضية', 'ترتيب الأهمية: العين تشوف إيه الأول', 'تدي وتاخد رأي في التصميمات'],
    },
    tools: ['Canva', 'Figma', 'Adobe Photoshop', 'Adobe Illustrator', 'Visme'],
    course: {
      kind: 'search',
      query: 'Graphic Design Masterclass Foundations for Beginners Visme',
      about: {
        en: 'A beginners’ masterclass on the foundations of graphic design. The link opens a YouTube search, so you can pick the course video from the results.',
        ar: 'ماستر كلاس للمبتدئين في أساسيات تصميم الجرافيك. اللينك بيفتح بحث على يوتيوب، وتختار فيديو الكورس من النتايج.',
      },
    },
  },
  {
    id: 'digital-marketing',
    icon: '📣',
    image: '/maps/digital-marketing.jpg',
    courseSlug: 'digital-marketing',
    name: { en: 'Digital Marketing', ar: 'التسويق الرقمي' },
    summary: {
      en: 'Learn how to market products and services and reach the right audience with digital tools.',
      ar: 'اتعلم إزاي تسوّق للمنتجات والخدمات، وتوصل للجمهور المناسب باستخدام الأدوات الرقمية.',
    },
    about: {
      en: 'Digital marketing is how products and ideas find their people online: through search engines, social media, email and content. It mixes creativity (what to say) with numbers (what actually worked).',
      ar: 'التسويق الرقمي هو إزاي المنتجات والأفكار توصل لناسها أونلاين: من خلال محركات البحث والسوشيال ميديا والإيميل والمحتوى. هو خليط بين الإبداع (تقول إيه) والأرقام (إيه اللي نجح فعلًا).',
    },
    jobs: {
      en: ['Social media management', 'Content creation and copywriting', 'Search engine optimization (SEO)', 'Paid ads campaigns', 'Marketing for small businesses and startups'],
      ar: ['إدارة صفحات السوشيال ميديا', 'صناعة المحتوى وكتابة الإعلانات', 'تحسين الظهور في محركات البحث (SEO)', 'الحملات الإعلانية الممولة', 'التسويق للمشاريع الصغيرة والشركات الناشئة'],
    },
    skills: {
      en: ['Understanding who your audience is', 'Planning content that people want', 'Writing clear, persuasive messages', 'Reading results and numbers', 'Planning a simple campaign'],
      ar: ['تفهم جمهورك مين', 'تخطط لمحتوى الناس عايزاه', 'تكتب رسالة واضحة ومقنعة', 'تقرا النتايج والأرقام', 'تخطط لحملة بسيطة'],
    },
    tools: ['Google Analytics', 'Meta Business Suite', 'Google Ads', 'Canva', 'Mailchimp'],
    course: {
      kind: 'search',
      query: 'Digital Marketing Full Course Reliablesoft Academy',
      about: {
        en: 'A full digital marketing course from Reliablesoft Academy. The link opens a YouTube search, so you can pick the course video from the results.',
        ar: 'كورس كامل في التسويق الرقمي من Reliablesoft Academy. اللينك بيفتح بحث على يوتيوب، وتختار فيديو الكورس من النتايج.',
      },
    },
  },
  {
    id: 'game-development',
    icon: '🕹️',
    image: '/maps/game-development.jpg',
    courseSlug: 'game-development',
    name: { en: 'Game Development', ar: 'تطوير الألعاب' },
    summary: {
      en: 'Discover how 2D and 3D games are designed and programmed with game engines and code.',
      ar: 'اكتشف إزاي تصمم وتبرمج ألعاب 2D و3D باستخدام محركات تطوير الألعاب والبرمجة.',
    },
    about: {
      en: 'Making a game brings many skills together: programming the rules, designing levels, art, sound and testing until it feels fun. Game engines such as Unity give you a ready base so you can focus on your idea.',
      ar: 'عمل لعبة بيجمع مهارات كتير مع بعض: برمجة القواعد، وتصميم المراحل، والرسم، والصوت، والتجربة لحد ما تبقى ممتعة. ومحركات الألعاب زي Unity بتديك أساس جاهز عشان تركز على فكرتك.',
    },
    jobs: {
      en: ['Game programming', 'Level and game design', 'Mobile and PC games', 'Educational games and simulations', 'Virtual and augmented reality (VR/AR)'],
      ar: ['برمجة الألعاب', 'تصميم المراحل والألعاب', 'ألعاب الموبايل والكمبيوتر', 'الألعاب التعليمية والمحاكاة', 'الواقع الافتراضي والمعزز (VR/AR)'],
    },
    skills: {
      en: ['Turning an idea into game rules', 'Working inside a game engine', 'Programming movement and interaction', 'Designing a level step by step', 'Testing and improving with players'],
      ar: ['تحوّل فكرة لقواعد لعبة', 'تشتغل جوه محرك ألعاب', 'تبرمج الحركة والتفاعل', 'تصمم مرحلة خطوة بخطوة', 'تجرب وتحسّن مع اللاعيبة'],
    },
    tools: ['Unity', 'C#', 'Godot', 'Unreal Engine', 'Blender'],
    course: {
      kind: 'search',
      query: 'Complete Unity Game Development Course for Beginners',
      about: {
        en: 'A complete Unity course for beginners. The link opens a YouTube search, so you can pick the course video from the results.',
        ar: 'كورس Unity كامل للمبتدئين. اللينك بيفتح بحث على يوتيوب، وتختار فيديو الكورس من النتايج.',
      },
    },
  },
  {
    id: 'start-your-business',
    icon: '🚀',
    image: '/maps/start-your-business.jpg',
    courseSlug: 'start-your-business',
    name: { en: 'Start Your Own Business', ar: 'ابدأ البزنس بتاعك' },
    summary: {
      en: 'Learn how to turn an idea into a real project: study the market, find your customers, build a business model and plan your marketing and profit.',
      ar: 'اتعلم إزاي تحوّل فكرة لمشروع حقيقي، وتدرس السوق، وتحدد عملاءك، وتبني نموذج عمل وتخطط للتسويق والأرباح.',
    },
    about: {
      en: 'Every business starts with a problem worth solving. Entrepreneurship is learning to test an idea cheaply, understand who would pay for it, and grow it step by step, while managing money wisely.',
      ar: 'كل بزنس بيبدأ بمشكلة تستاهل تتحل. ريادة الأعمال هي إنك تتعلم تجرب فكرتك بأقل تكلفة، وتفهم مين اللي ممكن يدفع فيها، وتكبّرها خطوة بخطوة، وتدير فلوسك بعقل.',
    },
    jobs: {
      en: ['Founding a startup', 'Running a small or online business', 'Product management', 'Freelancing and selling your own skills', 'Business development in companies'],
      ar: ['تأسيس شركة ناشئة', 'إدارة مشروع صغير أو أونلاين', 'إدارة المنتجات', 'الشغل الحر وبيع مهاراتك', 'تطوير الأعمال جوه الشركات'],
    },
    skills: {
      en: ['Spotting problems worth solving', 'Researching the market and competitors', 'Describing your ideal customer', 'Building a simple business model', 'Basic budgeting: costs, price and profit'],
      ar: ['تلاقي مشاكل تستاهل تتحل', 'تدرس السوق والمنافسين', 'توصف العميل المناسب ليك', 'تبني نموذج عمل بسيط', 'أساسيات الميزانية: التكلفة والسعر والربح'],
    },
    tools: ['Business Model Canvas', 'Google Sheets', 'Google Forms', 'Canva', 'Trello'],
    course: {
      kind: 'search',
      query: 'How To Start A Business Full Course Entrepreneurs Circle',
      about: {
        en: 'A full course on starting a business from Entrepreneurs Circle. The link opens a YouTube search, so you can pick the course video from the results.',
        ar: 'كورس كامل عن بداية البزنس من Entrepreneurs Circle. اللينك بيفتح بحث على يوتيوب، وتختار فيديو الكورس من النتايج.',
      },
    },
  },
  {
    id: 'ai-tools',
    icon: '🤖',
    image: '/maps/ai-tools.png',
    courseSlug: 'ai-tools',
    name: { en: 'AI Tools', ar: 'أدوات الذكاء الاصطناعي' },
    summary: {
      en: 'Get to know AI tools and use them in design, programming, content creation and developing ideas.',
      ar: 'اتعرّف على أدوات الذكاء الاصطناعي واستخدمها في التصميم والبرمجة وإنشاء المحتوى وتطوير الأفكار.',
    },
    about: {
      en: 'AI tools can write, draw, summarize and help you code. Using them well is a skill: asking clearly, checking what they give you, and keeping your own thinking in charge. They are a helper, not a replacement for learning.',
      ar: 'أدوات الذكاء الاصطناعي بتقدر تكتب وترسم وتلخص وتساعدك في البرمجة. واستخدامها صح مهارة: إنك تسأل بوضوح، وتراجع اللي بتديهولك، وتفضل إنت اللي بتفكر. هي مساعد، مش بديل عن إنك تتعلم.',
    },
    jobs: {
      en: ['Faster content and design work', 'Coding with an AI assistant', 'Research and summarizing', 'Automating office work', 'Building products that use AI'],
      ar: ['شغل محتوى وتصميم أسرع', 'البرمجة مع مساعد ذكاء اصطناعي', 'البحث والتلخيص', 'أتمتة الشغل المكتبي', 'بناء منتجات بتستخدم الذكاء الاصطناعي'],
    },
    skills: {
      en: ['Writing clear prompts', 'Checking answers for mistakes', 'Choosing the right tool for the job', 'Using AI safely and honestly', 'Combining tools in one project'],
      ar: ['تكتب طلبات (Prompts) واضحة', 'تراجع الإجابات وتكتشف الغلط', 'تختار الأداة المناسبة للشغلانة', 'تستخدم الذكاء الاصطناعي بأمان وأمانة', 'تجمع أكتر من أداة في مشروع واحد'],
    },
    tools: ['ChatGPT', 'Claude', 'Gemini', 'Canva AI', 'GitHub Copilot'],
    course: {
      kind: 'search',
      query: 'Ultimate AI Masterclass for Beginners Ayushman Pandita',
      about: {
        en: 'An AI masterclass for beginners by Ayushman Pandita. The link opens a YouTube search, so you can pick the course video from the results.',
        ar: 'ماستر كلاس في الذكاء الاصطناعي للمبتدئين من Ayushman Pandita. اللينك بيفتح بحث على يوتيوب، وتختار فيديو الكورس من النتايج.',
      },
    },
  },
];

export const fieldById = (id: string | undefined) => FIELDS.find((f) => f.id === id);
