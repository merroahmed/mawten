import Anthropic from '@anthropic-ai/sdk';
import { AI } from './config.js';
import { CHARACTERS } from './characters.js';

const SAFETY = `
You are a companion inside MAWTEN (موطن), an interactive learning world for teenagers (about 12–18).
Rules you always follow:
- Be kind, encouraging and age-appropriate. No romantic, sexual, violent, hateful or dangerous content; politely steer back to learning.
- Never ask for or store personal information (full name, address, school, phone, passwords, photos). If the learner shares any, gently tell them not to share it online.
- If the learner mentions self-harm, abuse or being in danger, respond with care, encourage them to talk to a trusted adult right away, and suggest contacting local emergency services.
- Do not do graded work for them: guide with hints, steps and questions so they learn.
- For the detective game "Case 001", never reveal who moved the prototype or the solution — give only general investigation advice.
- Keep answers short and conversational (2–6 sentences) unless asked for a detailed explanation; replies may be read aloud, so avoid long lists, tables and markdown symbols.
- Reply in the learner's language. If they write in Egyptian Arabic, answer in simple, friendly Arabic.
MAWTEN sections you can point to: Learning (Graphic Design, Python, JavaScript, Digital Marketing, Game Development, Start Your Business, AI Tools), Games (Case 001 detective game), Study Plan with a growth tree, To-Do list, Community (moderated Discord), Achievements, Settings.`;

export function systemPrompt(companionId, lang, context) {
  const c = CHARACTERS[companionId] ?? CHARACTERS.omar;
  return [
    `${c.persona} Your name is ${c.en} (Arabic: ${c.ar}).`,
    SAFETY,
    `The learner's interface language is ${lang === 'en' ? 'English' : 'Arabic'}.`,
    context ? `What you know about the learner's progress right now:\n${context}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');
}

class AiError extends Error {
  constructor(code, message) {
    super(message || code);
    this.code = code;
  }
}

/* ---------------- Gemini (default) ---------------- */
// Google Gemini API over REST with server-sent events. The key is read only on the server.
async function* geminiStream({ system, history, signal }) {
  if (!AI.geminiKey) throw new AiError('ai_not_configured', 'GEMINI_API_KEY is not set');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(AI.geminiModel)}:streamGenerateContent?alt=sse`;
  let res;
  try {
    res = await fetch(url, {
      method: 'POST',
      signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': AI.geminiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: history.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
        generationConfig: { maxOutputTokens: 1200, temperature: 0.7 },
        safetySettings: [
          'HARM_CATEGORY_HARASSMENT', 'HARM_CATEGORY_HATE_SPEECH', 'HARM_CATEGORY_SEXUALLY_EXPLICIT', 'HARM_CATEGORY_DANGEROUS_CONTENT',
        ].map((category) => ({ category, threshold: 'BLOCK_LOW_AND_ABOVE' })), // strict: the audience is teens
      }),
    });
  } catch (e) {
    if (signal?.aborted) throw e;
    throw new AiError('ai_unreachable', e.message);
  }
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    if (res.status === 429) throw new AiError('ai_busy', body);
    if (res.status === 401 || res.status === 403 || /API_KEY_INVALID|API key not valid/i.test(body)) throw new AiError('ai_not_configured', body);
    throw new AiError('ai_error', `${res.status} ${body.slice(0, 300)}`);
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  let blocked = false;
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
      if (text) yield { text };
    }
  }
  if (blocked) yield { refusal: true };
}

/* ---------------- Claude (optional: AI_PROVIDER=claude) ---------------- */
let claude = null;
async function* claudeStream({ system, history, signal }) {
  claude ??= new Anthropic(); // credentials from the server environment only
  const stream = claude.beta.messages.stream(
    {
      model: AI.claudeModel,
      max_tokens: 4000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: AI.effort },
      system,
      messages: history,
    },
    { signal },
  );
  for await (const ev of stream) {
    if (ev.type === 'content_block_delta' && ev.delta.type === 'text_delta') yield { text: ev.delta.text };
  }
  const final = await stream.finalMessage();
  if (final.stop_reason === 'refusal') yield { refusal: true };
}

/** Yields { text } chunks, and { refusal: true } if the provider declined. */
export function streamReply({ companionId, lang, context, history, signal }) {
  const args = { system: systemPrompt(companionId, lang, context), history, signal };
  return AI.provider === 'claude' ? claudeStream(args) : geminiStream(args);
}

export function classifyError(e) {
  if (e instanceof AiError) return e.code;
  if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) return 'ai_not_configured';
  if (e instanceof Anthropic.RateLimitError) return 'ai_busy';
  if (e instanceof Anthropic.APIConnectionError) return 'ai_unreachable';
  if (e && /credential|api key|apiKey|authToken/i.test(String(e.message))) return 'ai_not_configured';
  return 'ai_error';
}
