// MAWTEN AI: a small Cloudflare Worker that lets the GitHub Pages version of MAWTEN talk to Gemini.
// The Gemini key lives only here, as the secret GEMINI_API_KEY, never in the public page.
// The page sends { companion, lang, context, history }; the Worker adds the companion's
// instructions itself (so the key can only be used as a MAWTEN companion) and streams the reply
// back as Server-Sent Events: {"text": "..."} chunks, then {"done": true}, or {"error": "code"}.
import { systemPrompt } from '../../server/src/prompt.js';
import { CHARACTERS } from '../../server/src/characters.js';

const DEFAULT_ORIGINS = 'https://merroahmed.github.io,http://localhost:5400';
const DEFAULT_MODEL = 'gemini-2.5-flash';
const PER_MINUTE = 10; // messages per visitor per minute
const PER_DAY = 200; // messages per visitor per day

// Best-effort limits, kept in this Worker instance's memory.
const hits = new Map();
function tooMany(ip) {
  const t = Date.now();
  const h = hits.get(ip) ?? { minute: t, m: 0, day: t, d: 0 };
  if (t - h.minute > 60_000) Object.assign(h, { minute: t, m: 0 });
  if (t - h.day > 86_400_000) Object.assign(h, { day: t, d: 0 });
  h.m++;
  h.d++;
  hits.set(ip, h);
  if (hits.size > 5000) hits.delete(hits.keys().next().value);
  return h.m > PER_MINUTE || h.d > PER_DAY;
}

function cors(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

const sse = (data) => `data: ${JSON.stringify(data)}\n\n`;

/** Keep only well-formed turns, short enough, alternating and starting with the learner. */
function cleanHistory(raw) {
  const list = (Array.isArray(raw) ? raw : [])
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-20)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
  while (list.length && list[0].role !== 'user') list.shift();
  const merged = [];
  for (const m of list) {
    const last = merged[merged.length - 1];
    if (last && last.role === m.role) last.content += `\n\n${m.content}`;
    else merged.push({ ...m });
  }
  return merged;
}

async function reply(env, body, write) {
  const companion = Object.hasOwn(CHARACTERS, body.companion) ? body.companion : 'omar';
  const lang = body.lang === 'en' ? 'en' : 'ar';
  const context = typeof body.context === 'string' ? body.context.slice(0, 3000) : '';
  const history = cleanHistory(body.history);
  if (!history.length || history[history.length - 1].role !== 'user') return write({ error: 'bad_request' });

  const model = env.GEMINI_MODEL || DEFAULT_MODEL;
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt(companion, lang, context) }] },
      contents: history.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
      generationConfig: { maxOutputTokens: 1200, temperature: 0.7 },
      safetySettings: ['HARM_CATEGORY_HARASSMENT', 'HARM_CATEGORY_HATE_SPEECH', 'HARM_CATEGORY_SEXUALLY_EXPLICIT', 'HARM_CATEGORY_DANGEROUS_CONTENT']
        .map((category) => ({ category, threshold: 'BLOCK_LOW_AND_ABOVE' })), // strict: the audience is teens
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    console.log('gemini', res.status, text.slice(0, 300)); // visible in the Worker's logs, never sent to the page
    if (res.status === 429) return write({ error: 'ai_busy' });
    if (res.status === 400 || res.status === 401 || res.status === 403) return write({ error: 'ai_not_configured' });
    return write({ error: 'ai_error' });
  }

  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  let blocked = false;
  let any = false;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line.startsWith('data:')) continue;
      let data;
      try {
        data = JSON.parse(line.slice(5));
      } catch {
        continue;
      }
      if (data.promptFeedback?.blockReason) blocked = true;
      const cand = data.candidates?.[0];
      if (cand?.finishReason === 'SAFETY') blocked = true;
      const text = (cand?.content?.parts ?? []).map((p) => p.text || '').join('');
      if (text) {
        any = true;
        await write({ text });
      }
    }
  }
  await write(blocked && !any ? { refusal: true } : { done: true });
}

export default {
  async fetch(request, env, ctx) {
    const origin = request.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || DEFAULT_ORIGINS).split(',').map((s) => s.trim());
    if (!allowed.includes(origin)) return new Response('Not allowed', { status: 403 });
    const headers = cors(origin);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST') return new Response('Use POST', { status: 405, headers });

    const out = { ...headers, 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache' };
    const quick = (data) => new Response(sse(data), { headers: out });
    if (!env.GEMINI_API_KEY) return quick({ error: 'ai_not_configured' });
    if (tooMany(request.headers.get('CF-Connecting-IP') || 'unknown')) return quick({ error: 'ai_busy' });
    let body;
    try {
      body = await request.json();
    } catch {
      return quick({ error: 'bad_request' });
    }

    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();
    const enc = new TextEncoder();
    const write = (data) => writer.write(enc.encode(sse(data)));
    ctx.waitUntil(
      reply(env, body ?? {}, write)
        .catch((e) => {
          console.log('error', e?.message);
          return write({ error: 'ai_unreachable' });
        })
        .finally(() => writer.close()),
    );
    return new Response(readable, { headers: out });
  },
};
