import { useEffect, useRef, useState } from 'react';
import { useGame } from '../engine/store';
import { sfx } from '../engine/sound';

export const companions = [
  { id: 'owl', name: 'Zaher', nameAr: 'زاهر', species: 'Owl', speciesAr: 'البومة', img: './companions/owl.webp' },
  { id: 'fox', name: 'Fox', nameAr: 'الثعلب', species: 'Fox', speciesAr: 'الثعلب', img: './companions/fox.webp' },
  { id: 'panda', name: 'Panda', nameAr: 'الباندا', species: 'Panda', speciesAr: 'الباندا', img: './companions/panda.webp' },
  { id: 'mouse', name: 'Explorer', nameAr: 'المستكشف', species: 'Mouse', speciesAr: 'الفأر', img: './companions/mouse.webp' },
];

interface Msg {
  id: number;
  from: 'ally' | 'me';
  text: string;
  tag?: string;
}

const SOLUTION_SEEKING = [
  'who did', 'who took', 'who moved', 'who stole', 'culprit', 'guilty', 'the answer', 'solution', 'solve it for', 'tell me who', 'just tell',
  'مين حرك', 'مين نقل', 'مين سرق', 'مين اخد', 'مين أخذ', 'من نقل', 'من سرق', 'من حرك', 'من أخذ', 'الحل', 'الإجابة', 'الاجابة', 'الجاني', 'المذنب', 'قولي مين', 'قول مين',
];

export default function Companion({ companion, openDoc }: { companion: (typeof companions)[number]; openDoc: (id: string) => void }) {
  const { c, s, set, stage, hintsTotal, L, lang } = useGame();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [talking, setTalking] = useState(false);
  const idRef = useRef(0);
  const logRef = useRef<HTMLDivElement>(null);
  const greeted = useRef(false);
  const name = L(companion.name, companion.nameAr);

  const say = (text: string, tag?: string) => {
    setTalking(true);
    setTimeout(() => setTalking(false), 900);
    setMsgs((m) => [...m, { id: ++idRef.current, from: 'ally', text, tag }]);
  };

  useEffect(() => {
    if (greeted.current) return;
    greeted.current = true;
    const pn = s.playerName ? L(`, ${s.playerName}`, ` يا ${s.playerName}`) : '';
    say(
      s.opened.length
        ? L(`Welcome back${pn}. Your case file is exactly as you left it. `, `أهلًا بعودتك${pn}. ملف القضية كما تركته تمامًا. `) + c.stages[Math.min(stage, 4)].objective
        : L(
            `Welcome to your first case${pn}! I'm ${name}, your investigation partner. I won't solve it for you — but I'll help you think. Start by opening "01 · The Incident" in the archive.`,
            `أهلًا بك في قضيتك الأولى${pn}! أنا ${name}، شريكك في التحقيق. لن أحل القضية بدلًا منك — لكني سأساعدك على التفكير. ابدأ بفتح "01 · الواقعة" من الأرشيف.`,
          ),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // greet again in the new language when switching
  const prevLang = useRef(lang);
  useEffect(() => {
    if (prevLang.current !== lang) {
      prevLang.current = lang;
      say(L("Switched to English. I'm still here to help!", 'تم التبديل إلى العربية. ما زلت هنا لمساعدتك!'));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  // announce stage changes
  const prev = useRef(stage);
  useEffect(() => {
    if (stage !== prev.current && stage < 5) {
      const msg =
        stage === 1
          ? L('Good. Now you know what is missing and when it was last seen. Next, examine documents 02 to 06 — every source, before judging anyone.', 'ممتاز. الآن تعرف ما المفقود ومتى شوهد آخر مرة. بعد ذلك، افحص المستندات من 02 إلى 06 — كل المصادر، قبل أن تحكم على أحد.')
          : stage === 2
          ? L('You have read all the initial evidence. Time to reconstruct the sequence: open 07 · Investigation Timeline, arrange the events and file it.', 'قرأت كل الأدلة الأولية. حان وقت إعادة بناء التسلسل: افتح 07 · الخط الزمني للتحقيق، رتّب الأحداث ثم قدّمه.')
          : stage === 3
          ? L('Your timeline is filed — and Security just released a new document: 08 · Storage Inspection Report. Take a look.', 'تم تقديم خطك الزمني — وأفرجت إدارة الأمن للتو عن مستند جديد: 08 · تقرير فحص المخزن. ألقِ نظرة.')
          : L('You have everything you need. When your board and timeline make sense to you, open the Final Report.', 'لديك الآن كل ما تحتاجه. عندما تصبح لوحتك وخطك الزمني منطقيين، افتح التقرير النهائي.');
      say(msg, L('Update', 'تحديث'));
    }
    if (stage === 5 && prev.current !== 5) say(L('Report filed! Whatever the score, notice which sources carried your conclusion. Great work, investigator.', 'تم تقديم التقرير! مهما كانت النتيجة، لاحظ أي المصادر دعمت استنتاجك. عمل رائع أيها المحقق.'), L('Case closed', 'القضية مغلقة'));
    prev.current = stage;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' });
  }, [msgs]);

  const st = c.stages[Math.min(stage, 4)];
  const used = s.hintsUsed[st.id] ?? 0;
  const hintTag = (n: number) => L(`Hint ${n}/3`, `تلميح ${n}/3`);

  const hint = () => {
    if (stage >= 5) return say(L('The case is closed — no more hints needed!', 'القضية مغلقة — لا حاجة لمزيد من التلميحات!'));
    sfx.click();
    if (used >= 3) {
      say(L('That was my last hint for this stage: ', 'كان هذا آخر تلميح لهذه المرحلة: ') + st.hints[2], hintTag(3));
      return;
    }
    const level = used + 1;
    set((p) => ({ ...p, hintsUsed: { ...p.hintsUsed, [st.id]: level } }));
    say(st.hints[level - 1], hintTag(level));
  };

  const whatNow = () => {
    sfx.click();
    say(
      stage >= 5 ? L('The case is closed. Open your results from the archive panel.', 'القضية مغلقة. افتح نتيجتك من لوحة الأرشيف.') : `${L('Stage', 'المرحلة')} ${stage + 1} · ${st.title}. ${st.objective}`,
      L('Task', 'المهمة'),
    );
  };

  const unchecked = () => {
    sfx.click();
    const tag = L('Reminder', 'تذكير');
    const avail = c.documents.filter((d) => d.unlockStage <= stage && !s.opened.includes(d.id));
    const unmarkedDocs = c.documents.filter((d) => s.opened.includes(d.id) && !c.evidence.some((e) => e.docId === d.id && s.marked.includes(e.id)) && c.evidence.some((e) => e.docId === d.id));
    if (avail.length) {
      say(L("You haven't opened: ", 'لم تفتح بعد: ') + avail.map((d) => `${d.number} · ${d.title}`).join(L(', ', '، ')) + '.', tag);
    } else if (unmarkedDocs.length) {
      say(
        L(
          `You've opened everything available. You haven't highlighted anything yet in: ${unmarkedDocs.map((d) => d.number).join(', ')}. Highlighting key lines makes them easy to pin.`,
          `فتحت كل المتاح. لكنك لم تميّز أي سطر بعد في: ${unmarkedDocs.map((d) => d.number).join('، ')}. تمييز الأسطر المهمة يسهّل تثبيتها على اللوحة.`,
        ),
        tag,
      );
    } else if (s.board.cards.length < 3) {
      say(L('Every document is examined. Try pinning evidence to the Evidence Board and connecting the pieces that share a time, place or person.', 'فحصت كل المستندات. جرّب تثبيت الأدلة على لوحة الأدلة وربط القطع التي تشترك في وقت أو مكان أو شخص.'), tag);
    } else {
      say(L("You've examined every available source. Compare them side by side — where does a statement disagree with a record?", 'فحصت كل المصادر المتاحة. قارنها جنبًا إلى جنب — أين تختلف إفادة ما مع سجل ما؟'), tag);
    }
  };

  const ask = (q: string) => {
    const text = q.trim();
    if (!text) return;
    setMsgs((m) => [...m, { id: ++idRef.current, from: 'me', text }]);
    setInput('');
    const low = text.toLowerCase();
    setTimeout(() => {
      if (SOLUTION_SEEKING.some((w) => low.includes(w)) && stage < 5) {
        say(L("I can't hand you the answer — that's your job, detective! Ask me about a document, a person, a room or a time, or press Hint for a nudge.", 'لا أستطيع إعطاءك الإجابة — هذه مهمتك أيها المحقق! اسألني عن مستند أو شخص أو غرفة أو وقت، أو اضغط "تلميح".'));
        return;
      }
      const scored = c.companionKnowledge
        .map((k) => ({ k, n: k.keywords.filter((w) => low.includes(w)).length }))
        .filter((x) => x.n > 0)
        .sort((a, b) => b.n - a.n)
        .slice(0, 2);
      if (scored.length) say(scored.map((x) => x.k.answer).join(' '));
      else if (/hint|help|stuck|تلميح|مساعدة|ساعدني/.test(low)) hint();
      else if (/what.*(do|now|next)|task|objective|أعمل ايه|اعمل ايه|المهمة|ماذا أفعل/.test(low)) whatNow();
      else
        say(
          L(
            'Hmm, I can only talk about this case. Try asking about NOVA-X, the cooling alert, S-02, the access log, the cameras, the emails — or a person: Adam, Sarah, Omar or Lina.',
            'أستطيع التحدث عن هذه القضية فقط. جرّب السؤال عن NOVA-X، أو تنبيه التبريد، أو S-02، أو سجل الدخول، أو الكاميرات، أو الرسائل — أو عن شخص: آدم، سارة، عمر، لينا.',
          ),
        );
    }, 350);
  };

  const notOpened = c.documents.filter((d) => d.unlockStage <= stage && !s.opened.includes(d.id));

  return (
    <div className="companion">
      <div className="cp-head">
        <div className={`cp-avatar ${talking ? 'talking' : ''}`}>
          <img src={companion.img} alt={L(`${companion.name} the ${companion.species}`, `${companion.nameAr} — ${companion.speciesAr}`)} />
        </div>
        <div>
          <div className="cp-name">{name}</div>
          <div className="cp-role">{L('Investigation Assistant', 'مساعد التحقيق')}</div>
          <div className="cp-hints">
            {L('Hints used', 'التلميحات المستخدمة')}: {hintsTotal} · {L('bonus', 'المكافأة')} {Math.max(0, 15 - hintsTotal * 3)}/15
          </div>
        </div>
      </div>
      <div className="cp-log" ref={logRef} aria-live="polite">
        {msgs.map((m) => (
          <div key={m.id} className={`cp-msg ${m.from}`}>
            {m.tag && <span className="cp-tag">{m.tag}</span>}
            {m.text}
          </div>
        ))}
      </div>
      {notOpened.length > 0 && stage < 5 && (
        <div className="cp-quick-docs">
          {notOpened.slice(0, 3).map((d) => (
            <button key={d.id} onClick={() => openDoc(d.id)}>
              {L('Open', 'افتح')} {d.number}
            </button>
          ))}
        </div>
      )}
      <div className="cp-chips">
        <button onClick={whatNow}>{L('What should I do?', 'ماذا أفعل الآن؟')}</button>
        <button onClick={hint} className="hint">
          💡 {hintTag(Math.min(used + 1, 3))}
        </button>
        <button onClick={unchecked}>{L('What did I miss?', 'ماذا فاتني؟')}</button>
      </div>
      <form
        className="cp-input"
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
      >
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={L(`Ask ${name} about the case…`, `اسأل ${name} عن القضية…`)} aria-label={L('Ask the companion', 'اسأل الرفيق')} />
        <button type="submit" aria-label={L('Send', 'إرسال')}>➤</button>
      </form>
    </div>
  );
}
