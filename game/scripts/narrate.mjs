// Records the story narration with a male AI narrator (Google Gemini TTS, voice "Charon")
// and saves one MP3 per line: public/narration/<case>/<lang>/NN.mp3
//
//   node scripts/narrate.mjs [caseId] [--force] [--lang=ar|en] [--line=N]
//   node scripts/narrate.mjs locked-room --recorder [--lang=ar|en] [--force]
//
// --recorder records Dr Yasin's voice message (RECORDER_LINES in the case's story.ts) as one
// clip, public/narration/<case>/recorder-<lang>.mp3, each line starting at its own second.
//
// Needs GEMINI_API_KEY (taken from the environment or from ../server/.env). Extra keys
// GEMINI_API_KEY_2, GEMINI_API_KEY_3 … are used in turn when one runs out of quota (HTTP 429).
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
const recorder = args.includes('--recorder');
const onlyLine = args.find((a) => a.startsWith('--line='))?.slice(7);
const VOICE = process.env.NARRATOR_VOICE || 'Charon';
const MODEL = process.env.TTS_MODEL || 'gemini-2.5-flash-preview-tts';

function apiKeys() {
  const envFile = path.join(root, '..', 'server', '.env');
  const text = fs.existsSync(envFile) ? fs.readFileSync(envFile, 'utf8') : '';
  const get = (name) => process.env[name] || text.match(new RegExp('^' + name + '=(.+)$', 'm'))?.[1].trim();
  const keys = [];
  for (let i = 1; i <= 9; i++) {
    const k = get(i === 1 ? 'GEMINI_API_KEY' : 'GEMINI_API_KEY_' + i);
    if (k && !keys.includes(k)) keys.push(k);
  }
  if (!keys.length) throw new Error('GEMINI_API_KEY is not set');
  return keys;
}

// The key in use; moves on to the next one when a key's quota runs out. Keys are never printed.
let keyNo = 0;

const DIRECTION = {
  en: 'Read this aloud as a calm, deep, mysterious male narrator of a film-noir detective story. Speak slowly and clearly, with quiet suspense:\n\n',
  ar: 'اقرأ النص التالي بصوت عالٍ بالعربية الفصحى، بصوت راوٍ رجل هادئ وعميق وغامض كأنه يروي فيلم جريمة وتحقيق. تكلّم ببطء ووضوح وبتشويق هادئ:\n\n',
};

const MEMO = {
  en: 'Read this aloud as a tired, worried older man secretly recording a voice message on a small recorder late at night. Low voice, slow, with pauses, as if afraid of being overheard:\n\n',
  ar: 'اقرأ النص التالي بالعربية الفصحى كأنك رجل كبير متعب وقلق يسجّل رسالة صوتية سرية على جهاز تسجيل صغير في الليل. صوت منخفض، بطيء، بوقفات، كأنه يخشى أن يسمعه أحد:\n\n',
};

async function speak(text, lang, keys, direction = DIRECTION) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    const key = keys[keyNo];
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: direction[lang] + text }] }],
        generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } } },
      }),
    });
    if (res.ok) {
      const j = await res.json();
      const part = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
      if (part) return Buffer.from(part.inlineData.data, 'base64');
      console.warn('  no audio in response, retrying');
    } else {
      console.warn(`  HTTP ${res.status} (key ${keyNo + 1} of ${keys.length}): ${(await res.text()).slice(0, 200)}`);
      if (res.status === 400 || res.status === 403) throw new Error('request refused');
      if (res.status === 429 && keyNo + 1 < keys.length) {
        keyNo++;
        console.warn(`  quota reached, switching to key ${keyNo + 1}`);
        attempt--;
        continue;
      }
    }
    await new Promise((r) => setTimeout(r, 4000 * attempt));
  }
  throw new Error('no audio after 4 attempts');
}

function trim(pcm, rate = 24000) {
  const samples = new Int16Array(pcm.buffer, pcm.byteOffset, Math.floor(pcm.length / 2));
  let a = 0;
  let b = samples.length;
  while (a < b && Math.abs(samples[a]) < 300) a++;
  while (b > a && Math.abs(samples[b - 1]) < 300) b--;
  const pad = Math.round(rate * 0.15);
  return samples.slice(Math.max(0, a - pad), Math.min(samples.length, b + pad));
}

function encode(s, rate = 24000) {
  const enc = new Mp3Encoder(1, rate, 64);
  const out = [];
  for (let i = 0; i < s.length; i += 1152) {
    const buf = enc.encodeBuffer(s.subarray(i, i + 1152));
    if (buf.length) out.push(Buffer.from(buf));
  }
  out.push(Buffer.from(enc.flush()));
  return Buffer.concat(out);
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

const { STORY_LINES, RECORDER_LINES } = await import(pathToFileURL(path.join(root, 'src', 'cases', caseId, 'story.ts')).href);
const key = apiKeys();
console.log(`${key.length} API key(s) available`);

if (recorder) {
  // One clip per language: every line is recorded on its own, then laid on a silent track at its second.
  if (!RECORDER_LINES) throw new Error(`${caseId} has no RECORDER_LINES`);
  const rate = 24000;
  for (const lang of ['ar', 'en']) {
    if (onlyLang && onlyLang !== lang) continue;
    const file = path.join(root, 'public', 'narration', caseId, `recorder-${lang}.mp3`);
    if (fs.existsSync(file) && !force) continue;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const parts = [];
    for (const [i, l] of RECORDER_LINES.entries()) {
      process.stdout.write(`recorder ${lang} ${i + 1}/${RECORDER_LINES.length} … `);
      const s = trim(await speak(l.text[lang], lang, key, MEMO), rate);
      console.log(`${(s.length / rate).toFixed(1)} s`);
      parts.push(s);
    }
    // Only now, with every line in hand, build and save the clip: a quota stop leaves no half-made file.
    let at = 0;
    const starts = parts.map((s, i) => {
      const want = Math.round(RECORDER_LINES[i].at * rate);
      if (at > want) console.warn(`  line ${i + 1} runs late by ${((at - want) / rate).toFixed(1)} s (its words will show a little early)`);
      const st = Math.max(at, want);
      at = st + s.length + Math.round(rate * 0.4);
      return st;
    });
    const track = new Int16Array(Math.max(at, Math.round(38 * rate)));
    parts.forEach((s, i) => track.set(s, starts[i]));
    const mp3 = encode(track, rate);
    fs.writeFileSync(file, mp3);
    console.log(`recorder-${lang}.mp3: ${(track.length / rate).toFixed(1)} s, ${Math.round(mp3.length / 1024)} KB`);
  }
  console.log('Done.');
  process.exit(0);
}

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
