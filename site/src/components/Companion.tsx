import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../lib/app';
import { api, ApiError, streamSSE } from '../lib/api';
import { CHARACTERS } from '../lib/characters';
import { sfx } from '../lib/sound';

type Msg = { role: 'user' | 'assistant'; content: string };
type Mood = 'idle' | 'listening' | 'thinking' | 'talking' | 'happy';
interface Conv { id: number; title: string; updatedAt: number }

/** Open the companion from anywhere (e.g. after the tour). */
export const openCompanion = (detail: { greet?: boolean; ask?: string } = {}) =>
  window.dispatchEvent(new CustomEvent('mw:companion', { detail }));

const SR: any = typeof window !== 'undefined' ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition : null;
const POS_KEY = 'mawten.companion.pos';

function errText(code: string, L: (en: string, ar: string) => string) {
  if (code === 'ai_not_configured') return L('My AI brain isn’t connected yet — the site owner needs to add the server’s AI credentials.', 'عقلي الذكي لسه مش متوصّل — صاحب الموقع محتاج يضيف بيانات الذكاء الاصطناعي على السيرفر.');
  if (code === 'ai_busy' || code === 'too_many') return L('I’m getting lots of questions right now. Try again in a moment.', 'جايلي أسئلة كتير دلوقتي. جرّب تاني بعد شوية.');
  if (code === 'ai_unreachable') return L('I can’t reach my AI service right now. Check the connection and try again.', 'مش قادر أوصل لخدمة الذكاء الاصطناعي دلوقتي. جرّب تاني.');
  return L('Something went wrong. Please try again.', 'حصلت مشكلة. جرّب تاني.');
}

export default function Companion() {
  const { L, t, lang, prefs, user, setPrefs } = useApp();
  const nav = useNavigate();
  const c = CHARACTERS[prefs.companion || 'omar'];
  const [open, setOpen] = useState(false);
  const [mood, setMood] = useState<Mood>('idle');
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [convId, setConvId] = useState<number | null>(null);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [voiceMode, setVoiceMode] = useState(false);
  const [muted, setMuted] = useState(() => localStorage.getItem('mawten.companion.muted') === '1');
  const [listening, setListening] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<Conv[]>([]);
  const [startOptions, setStartOptions] = useState(false);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(() => {
    try {
      return JSON.parse(localStorage.getItem(POS_KEY) || 'null');
    } catch {
      return null;
    }
  });
  const recRef = useRef<any>(null);
  const abortRef = useRef<AbortController | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const voiceModeRef = useRef(voiceMode);
  voiceModeRef.current = voiceMode;
  const account = !!user && !user.guest;

  useEffect(() => {
    localStorage.setItem('mawten.companion.muted', muted ? '1' : '0');
    if (muted) speechSynthesis?.cancel();
  }, [muted]);
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [msgs, busy]);

  /* ---------- speech out ---------- */
  const speak = useCallback(
    (text: string, then?: () => void) => {
      if (muted || !('speechSynthesis' in window) || !text) return then?.();
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/[*_#`>]/g, ''));
      const want = lang === 'ar' ? 'ar' : 'en';
      const voices = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(want));
      u.voice = voices.find((v) => /EG/i.test(v.lang)) || voices[0] || null;
      u.lang = u.voice?.lang || (lang === 'ar' ? 'ar-EG' : 'en-US');
      u.rate = 1;
      u.onstart = () => setMood('talking');
      u.onend = () => {
        setMood('idle');
        then?.();
      };
      u.onerror = () => {
        setMood('idle');
        then?.();
      };
      speechSynthesis.speak(u);
    },
    [muted, lang],
  );

  /* ---------- send ---------- */
  const send = useCallback(
    async (text: string) => {
      const q = text.trim();
      if (!q || busy) return;
      setStartOptions(false);
      setInput('');
      const prior = msgs;
      setMsgs([...prior, { role: 'user', content: q }, { role: 'assistant', content: '' }]);
      setBusy(true);
      setMood('thinking');
      const ac = new AbortController();
      abortRef.current = ac;
      let full = '';
      let errCode = '';
      try {
        await streamSSE(
          '/chat',
          { message: q, companion: c.id, lang, conversationId: convId, history: account ? undefined : prior.slice(-12) },
          (ev, data) => {
            if (ev === 'start' && data?.conversationId) setConvId(data.conversationId);
            if (ev === 'delta') {
              full += data.text;
              setMood('talking');
              setMsgs((m) => [...m.slice(0, -1), { role: 'assistant', content: full }]);
            }
            if (ev === 'error') errCode = data.error;
          },
          ac.signal,
        );
      } catch (e) {
        if (!ac.signal.aborted) errCode = e instanceof ApiError ? e.code : 'network';
      }
      if (errCode) {
        full = errText(errCode, L);
        setMsgs((m) => [...m.slice(0, -1), { role: 'assistant', content: full }]);
        sfx.error();
      } else if (!full) {
        setMsgs((m) => m.slice(0, -1));
      }
      setBusy(false);
      setMood('idle');
      if (full && !errCode) {
        speak(full, () => {
          if (voiceModeRef.current) listen();
        });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [busy, msgs, c.id, lang, convId, account, L, speak],
  );
  const sendRef = useRef(send);
  sendRef.current = send;

  /* ---------- speech in ---------- */
  const listen = useCallback(() => {
    if (!SR) return;
    speechSynthesis?.cancel();
    try {
      recRef.current?.abort();
    } catch {
      /* ignore */
    }
    const rec = new SR();
    rec.lang = lang === 'ar' ? 'ar-EG' : 'en-US';
    rec.interimResults = true;
    rec.continuous = false;
    let finalText = '';
    rec.onresult = (e: any) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) finalText += e.results[i][0].transcript;
        else interim += e.results[i][0].transcript;
      }
      setInput(finalText || interim);
    };
    rec.onstart = () => {
      setListening(true);
      setMood('listening');
    };
    rec.onend = () => {
      setListening(false);
      setMood((m) => (m === 'listening' ? 'idle' : m));
      if (finalText.trim()) sendRef.current(finalText);
    };
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    rec.start();
  }, [lang]);
  const stopListening = () => {
    try {
      recRef.current?.stop();
    } catch {
      /* ignore */
    }
  };

  /* ---------- open / greet ---------- */
  const greet = useCallback(() => {
    const text = t(c.greet);
    setMsgs([{ role: 'assistant', content: text }]);
    setConvId(null);
    setStartOptions(true);
    setMood('happy');
    setTimeout(() => setMood('idle'), 1400);
    speak(text);
  }, [c, t, speak]);

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent).detail || {};
      setOpen(true);
      sfx.open();
      if (d.greet) greet();
      if (d.ask) setTimeout(() => sendRef.current(d.ask), 50);
    };
    window.addEventListener('mw:companion', on);
    return () => window.removeEventListener('mw:companion', on);
  }, [greet]);

  const openPanel = () => {
    sfx.open();
    setOpen(true);
    if (!msgs.length) greet();
  };
  const close = () => {
    setOpen(false);
    abortRef.current?.abort();
    speechSynthesis?.cancel();
    stopListening();
    setVoiceMode(false);
  };
  const newChat = () => {
    abortRef.current?.abort();
    setShowHistory(false);
    greet();
  };
  const loadHistory = async () => {
    setShowHistory((s) => !s);
    if (!showHistory) {
      const r = await api<{ conversations: Conv[] }>('/chat/conversations').catch(() => ({ conversations: [] }));
      setHistory(r.conversations);
    }
  };
  const openConv = async (id: number) => {
    const r = await api<{ messages: { role: Msg['role']; content: string }[] }>(`/chat/conversations/${id}`);
    setMsgs(r.messages);
    setConvId(id);
    setShowHistory(false);
    setStartOptions(false);
  };
  const deleteConv = async (id: number) => {
    await api(`/chat/conversations/${id}`, { method: 'DELETE' });
    setHistory((h) => h.filter((x) => x.id !== id));
    if (convId === id) newChat();
  };

  /* ---------- dragging ---------- */
  const drag = useRef<{ dx: number; dy: number; sx: number; sy: number; moved: boolean } | null>(null);
  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    drag.current = { dx: e.clientX - r.left, dy: e.clientY - r.top, sx: e.clientX, sy: e.clientY, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    const x = Math.max(4, Math.min(window.innerWidth - 104, e.clientX - d.dx));
    const y = Math.max(4, Math.min(window.innerHeight - 124, e.clientY - d.dy));
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 6) return;
    d.moved = true;
    setPos({ x, y });
  };
  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    if (d?.moved) localStorage.setItem(POS_KEY, JSON.stringify(pos));
    else (open ? close : openPanel)();
  };
  useEffect(() => {
    const fit = () => setPos((p) => (p ? { x: Math.min(p.x, window.innerWidth - 104), y: Math.min(p.y, window.innerHeight - 124) } : p));
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  const options = [
    { en: 'Continue learning', ar: 'أكمّل التعلم', go: '/app/learn' },
    { en: 'Play Case 001', ar: 'ألعب القضية 001', go: '/app/games' },
    { en: 'Plan my day', ar: 'أنظّم يومي', go: '/app/plan' },
    { en: 'Just chat', ar: 'نتكلم شوية', ask: L('Hi! What can you help me with?', 'أهلًا! تقدر تساعدني في إيه؟') },
  ];

  const avatarStyle = pos ? { left: pos.x, top: pos.y, right: 'auto', bottom: 'auto' } : undefined;

  return (
    <>
      <button
        className={`companion mood-${mood} ${open ? 'is-open' : ''}`}
        style={avatarStyle}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        aria-label={open ? L('Close companion', 'اقفل الرفيق') : `${L('Talk to', 'اتكلم مع')} ${t(c.name)}`}
        aria-expanded={open}
      >
        <span className="companion-glow" style={{ background: c.accent }} />
        <img src={c.img} alt="" draggable={false} />
        {mood === 'thinking' && <span className="companion-bubble">…</span>}
        {mood === 'listening' && <span className="companion-bubble">🎙️</span>}
      </button>

      {open && (
        <section className="chat glass" aria-label={`${L('Chat with', 'محادثة مع')} ${t(c.name)}`} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
          <header className="chat-head">
            <img src={c.img} alt="" />
            <div>
              <b>{t(c.name)}</b>
              <small>{account ? L('Conversations are saved', 'المحادثات بتتحفظ') : L('Guest chat — not saved', 'محادثة ضيف — مش بتتحفظ')}</small>
            </div>
            <div className="chat-tools">
              {account && <button onClick={loadHistory} title={L('History', 'السجل')} aria-label={L('History', 'السجل')}>🕘</button>}
              <button onClick={newChat} title={L('New chat', 'محادثة جديدة')} aria-label={L('New chat', 'محادثة جديدة')}>＋</button>
              <button onClick={() => setMuted((m) => !m)} title={muted ? L('Unmute', 'تشغيل الصوت') : L('Mute', 'كتم الصوت')} aria-label={muted ? L('Unmute', 'تشغيل الصوت') : L('Mute', 'كتم الصوت')}>{muted ? '🔇' : '🔊'}</button>
              <button onClick={close} title={L('Close', 'إغلاق')} aria-label={L('Close', 'إغلاق')}>×</button>
            </div>
          </header>

          {showHistory ? (
            <div className="chat-history">
              {history.length === 0 && <p className="muted">{L('No saved conversations yet.', 'مفيش محادثات محفوظة لسه.')}</p>}
              {history.map((h) => (
                <div key={h.id} className="hist-row">
                  <button onClick={() => openConv(h.id)}>{h.title || '…'}<small>{new Date(h.updatedAt).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB')}</small></button>
                  <button className="del" onClick={() => deleteConv(h.id)} aria-label={L('Delete', 'حذف')}>🗑</button>
                </div>
              ))}
            </div>
          ) : (
            <div className="chat-list" ref={listRef}>
              {msgs.map((m, i) => (
                <div key={i} className={`msg ${m.role}`}>{m.content || <span className="typing"><i /><i /><i /></span>}</div>
              ))}
              {startOptions && (
                <div className="start-opts">
                  {options.map((o) => (
                    <button
                      key={o.en}
                      className="chip"
                      onClick={() => {
                        sfx.click();
                        setStartOptions(false);
                        if (o.go) {
                          nav(o.go);
                          setMsgs((m) => [...m, { role: 'user', content: L(o.en, o.ar) }]);
                        } else if (o.ask) send(o.ask);
                      }}
                    >
                      {L(o.en, o.ar)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="chat-mode">
            <button className={!voiceMode ? 'on' : ''} onClick={() => { setVoiceMode(false); stopListening(); }}>⌨️ {L('Text', 'كتابة')}</button>
            <button
              className={voiceMode ? 'on' : ''}
              disabled={!SR}
              title={SR ? '' : L('Voice input needs Chrome or Edge', 'الإدخال الصوتي محتاج كروم أو إيدج')}
              onClick={() => { setVoiceMode(true); setMuted(false); listen(); }}
            >
              🎙️ {L('Voice', 'صوت')}
            </button>
          </div>

          {voiceMode ? (
            <div className="voice-pad">
              <button className={`mic ${listening ? 'live' : ''}`} onClick={() => (listening ? stopListening() : listen())} disabled={busy} aria-label={listening ? L('Stop listening', 'وقف الاستماع') : L('Speak', 'اتكلم')}>
                🎙️
              </button>
              <p>{listening ? input || L('Listening…', 'بسمعك…') : busy ? L('Thinking…', 'بفكر…') : L('Tap the mic and speak', 'دوس على المايك واتكلم')}</p>
            </div>
          ) : (
            <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(input); }}>
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={L('Write a message…', 'اكتب رسالة…')} maxLength={2000} aria-label={L('Message', 'الرسالة')} />
              {SR && <button type="button" className="mic-sm" onClick={() => (listening ? stopListening() : listen())} aria-label={L('Speak', 'اتكلم')}>{listening ? '⏺' : '🎙️'}</button>}
              <button className="btn gold sm" disabled={busy || !input.trim()}>{L('Send', 'إرسال')}</button>
            </form>
          )}
          {!account && (
            <p className="chat-note">
              <button className="btn link" onClick={() => { setPrefs({}); nav('/register'); }}>{L('Create an account', 'اعمل حساب')}</button>
              {L(' to keep your conversations.', ' عشان تحفظ محادثاتك.')}
            </p>
          )}
        </section>
      )}
    </>
  );
}
