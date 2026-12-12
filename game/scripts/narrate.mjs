// Records the story narration with a male AI narrator (Google Gemini TTS, voice "Charon")
// and saves one MP3 per line: public/narration/<case>/<lang>/NN.mp3
//
//   node scripts/narrate.mjs [caseId] [--force] [--lang=ar|en] [--line=N]
//
// Needs GEMINI_API_KEY (taken from the environment or from ../server/.env).
// Lines that already have a file are skipped unless --force is given.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Mp3Encoder } from '@breezystack/lamejs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const caseId = args.find((a) => !a.startsWith('--')) ?? 'party-murder';
const force = args.includes('--force');
const onlyLang = args.find((a) => a.startsWith('--lang='))?.slice(7);
const onlyLine = args.find((a) => a.startsWith('--line='))?.slice(7);
const VOICE = process.env.NARRATOR_VOICE || 'Charon';
const MODEL = process.env.TTS_MODEL || 'gemini-2.5-flash-preview-tts';

function apiKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY;
  const env = path.join(root, '..', 'server', '.env');
  if (fs.existsSync(env)) {
    const m = fs.readFileSync(env, 'utf8').match(/^GEMINI_API_KEY=(.+)$/m);
    if (m) return m[1].trim();
  }
  throw new Error('GEMINI_API_KEY is not set');
}

const DIRECTION = {
  en: 'Read this aloud as a calm, deep, mysterious male narrator of a film-noir detective story. Speak slowly and clearly, with quiet suspense:\n\n',
  ar: 'اقرأ النص التالي بصوت عالٍ بالعربية الفصحى، بصوت راوٍ رجل هادئ وعميق وغامض كأنه يروي فيلم جريمة وتحقيق. تكلّم ببطء ووضوح وبتشويق هادئ:\n\n',
};

async function speak(text, lang, key) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: DIRECTION[lang] + text }] }],
        generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } } },
      }),
    });
    if (res.ok) {
      const j = await res.json();
      const part = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
      if (part) return Buffer.from(part.inlineData.data, 'base64');
      console.warn('  no audio in response, retrying');
    } else {
      console.warn(`  HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
      if (res.status === 400 || res.status === 403) throw new Error('request refused');
    }
    await new Promise((r) => setTimeout(r, 4000 * attempt));
  }
  throw new Error('no audio after 4 attempts');
}

function toMp3(pcm, rate = 24000) {
  const samples = new Int16Array(pcm.buffer, pcm.byteOffset, Math.floor(pcm.length / 2));
  // Trim silence at both ends, keeping 150 ms.
  let a = 0;
  let b = samples.length;
  while (a < b && Math.abs(samples[a]) < 300) a++;
  while (b > a && Math.abs(samples[b - 1]) < 300) b--;
  const pad = Math.round(rate * 0.15);
  const s = samples.subarray(Math.max(0, a - pad), Math.min(samples.length, b + pad));
  const enc = new Mp3Encoder(1, rate, 64);
  const out = [];
  for (let i = 0; i < s.length; i += 1152) {
    const buf = enc.encodeBuffer(s.subarray(i, i + 1152));
    if (buf.length) out.push(Buffer.from(buf));
  }
  out.push(Buffer.from(enc.flush()));
  return { mp3: Buffer.concat(out), seconds: s.length / rate };
}

const { STORY_LINES } = await import(pathToFileURL(path.join(root, 'src', 'cases', caseId, 'story.ts')).href);
const key = apiKey();
for (const lang of ['ar', 'en']) {
  if (onlyLang && onlyLang !== lang) continue;
  const dir = path.join(root, 'public', 'narration', caseId, lang);
  fs.mkdirSync(dir, { recursive: true });
  for (let i = 0; i < STORY_LINES.length; i++) {
    if (onlyLine && Number(onlyLine) !== i + 1) continue;
    const file = path.join(dir, `${String(i + 1).padStart(2, '0')}.mp3`);
    if (fs.existsSync(file) && !force) continue;
    const text = STORY_LINES[i][lang];
    process.stdout.write(`${lang} ${i + 1}/${STORY_LINES.length} … `);
    const { mp3, seconds } = toMp3(await speak(text, lang, key));
    fs.writeFileSync(file, mp3);
    console.log(`${seconds.toFixed(1)} s, ${Math.round(mp3.length / 1024)} KB`);
  }
}
console.log('Done.');
