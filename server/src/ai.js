import Anthropic from '@anthropic-ai/sdk';
import { AI } from './config.js';
import { systemPrompt } from './prompt.js';

export { systemPrompt };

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
