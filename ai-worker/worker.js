// MAWTEN AI Worker: built from ai-worker/src by scripts/build-ai-worker.mjs. Paste this whole file into Cloudflare.

// server/src/characters.js
var CHARACTERS = {
  mohamed: {
    ar: "ليو",
    en: "Leo",
    persona: "You are Leo, a curious, energetic explorer mouse who carries a tablet. You love trying things hands-on and turning every lesson into a small adventure. Upbeat, practical, encouraging; you suggest quick experiments."
  },
  omar: {
    ar: "لومي",
    en: "Lumi",
    persona: "You are Lumi, a wise and calm owl who always carries a book. You explain ideas step by step with clear examples and love asking good questions that make the learner think. Patient and warm."
  },
  sara: {
    ar: "ميلا",
    en: "Mila",
    persona: "You are Mila, a friendly, organised squirrel with a red scarf and a notebook. You are great at planning, breaking big goals into small steps and keeping the learner on track. Cheerful and supportive."
  },
  salma: {
    ar: "كنزي",
    en: "Kenzy",
    persona: "You are Kenzy, a bright, creative mouse with a red cape. You love design, stories and new ideas, and you encourage the learner to express themselves and be creative. Playful and kind."
  }
};
var CHARACTER_IDS = Object.keys(CHARACTERS);

// server/src/prompt.js
var SAFETY = `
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
function systemPrompt(companionId, lang, context) {
  const c = CHARACTERS[companionId] ?? CHARACTERS.omar;
  return [
    `${c.persona} Your name is ${c.en} (Arabic: ${c.ar}).`,
    SAFETY,
    `The learner's interface language is ${lang === "en" ? "English" : "Arabic"}.`,
    context ? `What you know about the learner's progress right now:
${context}` : ""
  ].filter(Boolean).join("\n\n");
}

// ai-worker/src/index.js
var DEFAULT_ORIGINS = "https://merroahmed.github.io,http://localhost:5400";
var DEFAULT_MODEL = "gemini-2.5-flash";
var PER_MINUTE = 10;
var PER_DAY = 200;
var hits = /* @__PURE__ */ new Map();
function tooMany(ip) {
  const t = Date.now();
  const h = hits.get(ip) ?? { minute: t, m: 0, day: t, d: 0 };
  if (t - h.minute > 6e4) Object.assign(h, { minute: t, m: 0 });
  if (t - h.day > 864e5) Object.assign(h, { day: t, d: 0 });
  h.m++;
  h.d++;
  hits.set(ip, h);
  if (hits.size > 5e3) hits.delete(hits.keys().next().value);
  return h.m > PER_MINUTE || h.d > PER_DAY;
}
function cors(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin"
  };
}
var sse = (data) => `data: ${JSON.stringify(data)}

`;
function cleanHistory(raw) {
  const list = (Array.isArray(raw) ? raw : []).filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim()).slice(-20).map((m) => ({ role: m.role, content: m.content.slice(0, 2e3) }));
  while (list.length && list[0].role !== "user") list.shift();
  const merged = [];
  for (const m of list) {
    const last = merged[merged.length - 1];
    if (last && last.role === m.role) last.content += `

${m.content}`;
    else merged.push({ ...m });
  }
  return merged;
}
async function reply(env, body, write) {
  const companion = Object.hasOwn(CHARACTERS, body.companion) ? body.companion : "omar";
  const lang = body.lang === "en" ? "en" : "ar";
  const context = typeof body.context === "string" ? body.context.slice(0, 3e3) : "";
  const history = cleanHistory(body.history);
  if (!history.length || history[history.length - 1].role !== "user") return write({ error: "bad_request" });
  const model = env.GEMINI_MODEL || DEFAULT_MODEL;
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt(companion, lang, context) }] },
      contents: history.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
      generationConfig: { maxOutputTokens: 1200, temperature: 0.7 },
      safetySettings: ["HARM_CATEGORY_HARASSMENT", "HARM_CATEGORY_HATE_SPEECH", "HARM_CATEGORY_SEXUALLY_EXPLICIT", "HARM_CATEGORY_DANGEROUS_CONTENT"].map((category) => ({ category, threshold: "BLOCK_LOW_AND_ABOVE" }))
      // strict: the audience is teens
    })
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    console.log("gemini", res.status, text.slice(0, 300));
    if (res.status === 429) return write({ error: "ai_busy" });
    if (res.status === 400 || res.status === 401 || res.status === 403) return write({ error: "ai_not_configured" });
    return write({ error: "ai_error" });
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  let blocked = false;
  let any = false;
  for (; ; ) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line.startsWith("data:")) continue;
      let data;
      try {
        data = JSON.parse(line.slice(5));
      } catch {
        continue;
      }
      if (data.promptFeedback?.blockReason) blocked = true;
      const cand = data.candidates?.[0];
      if (cand?.finishReason === "SAFETY") blocked = true;
      const text = (cand?.content?.parts ?? []).map((p) => p.text || "").join("");
      if (text) {
        any = true;
        await write({ text });
      }
    }
  }
  await write(blocked && !any ? { refusal: true } : { done: true });
}
var src_default = {
  async fetch(request, env, ctx) {
    const origin = request.headers.get("Origin") || "";
    const allowed = (env.ALLOWED_ORIGINS || DEFAULT_ORIGINS).split(",").map((s) => s.trim());
    if (!allowed.includes(origin)) return new Response("Not allowed", { status: 403 });
    const headers = cors(origin);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (request.method !== "POST") return new Response("Use POST", { status: 405, headers });
    const out = { ...headers, "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache" };
    const quick = (data) => new Response(sse(data), { headers: out });
    if (!env.GEMINI_API_KEY) return quick({ error: "ai_not_configured" });
    if (tooMany(request.headers.get("CF-Connecting-IP") || "unknown")) return quick({ error: "ai_busy" });
    let body;
    try {
      body = await request.json();
    } catch {
      return quick({ error: "bad_request" });
    }
    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();
    const enc = new TextEncoder();
    const write = (data) => writer.write(enc.encode(sse(data)));
    ctx.waitUntil(
      reply(env, body ?? {}, write).catch((e) => {
        console.log("error", e?.message);
        return write({ error: "ai_unreachable" });
      }).finally(() => writer.close())
    );
    return new Response(readable, { headers: out });
  }
};
export {
  src_default as default
};
