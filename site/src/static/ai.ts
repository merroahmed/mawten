// Replaces server/src/ai.js in the static (GitHub Pages) build.
// An AI key in a public page could be copied by anyone, so the page never holds one: it asks the MAWTEN
// Cloudflare Worker (ai-worker/), which keeps the Gemini key and adds the companion's instructions itself.
// Without a Worker address, the companions answer with a short note instead.
import { AI_URL } from './config';

interface Turn {
  role: 'user' | 'assistant';
  content: string;
}
interface Args {
  companionId: string;
  lang: string;
  context?: string;
  history: Turn[];
  signal?: AbortSignal;
}

class AiError extends Error {
  constructor(public code: string) {
    super(code);
  }
}

export function systemPrompt() {
  return ''; // built by the Worker
}

export async function* streamReply({ companionId, lang, context, history, signal }: Args) {
  if (!AI_URL) {
    yield {
      text:
        lang === 'en'
          ? "I can't chat in this version of MAWTEN yet. Everything else works here, so let's keep learning!"
          : 'مش هقدر أتكلم معاك في النسخة دي من موطن لسه. بس كل حاجة تانية شغالة هنا، يلا نكمّل تعلّم!',
    };
    return;
  }
  let res: Response;
  try {
    res = await fetch(AI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ companion: companionId, lang, context: context ?? '', history }),
      signal,
    });
  } catch {
    throw new AiError('ai_unreachable');
  }
  if (!res.ok || !res.body) throw new AiError(res.status === 429 ? 'ai_busy' : 'ai_unreachable');

  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf('\n\n')) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 2);
      if (!line.startsWith('data:')) continue;
      let data: { text?: string; refusal?: boolean; error?: string; done?: boolean };
      try {
        data = JSON.parse(line.slice(5));
      } catch {
        continue;
      }
      if (data.error) throw new AiError(data.error);
      if (data.text) yield { text: data.text };
      if (data.refusal) yield { refusal: true };
    }
  }
}

export function classifyError(e: unknown) {
  return e instanceof AiError ? e.code : 'ai_unreachable';
}
