// Stand-in for node:crypto, with only what the server code uses.
import { Buffer } from 'buffer';
import { sha256 } from '../sha256';

// Node's Buffer knows the base64url encoding (used for session tokens); the browser version of Buffer doesn't.
const toString = Buffer.prototype.toString;
Buffer.prototype.toString = function (this: Buffer, enc?: string, start?: number, end?: number) {
  if (enc !== 'base64url') return toString.call(this, enc, start, end);
  return toString.call(this, 'base64', start, end).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

type Bytes = Uint8Array | string;
const bytes = (x: Bytes) => (typeof x === 'string' ? new TextEncoder().encode(x) : x);
function concat(parts: Uint8Array[]) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

function createHash(alg: string) {
  if (alg !== 'sha256') throw new Error(`hash ${alg} is not available here`);
  const chunks: Uint8Array[] = [];
  const hash = {
    update(x: Bytes) {
      chunks.push(bytes(x));
      return hash;
    },
    digest(enc?: string) {
      const out = Buffer.from(sha256(concat(chunks)));
      return enc ? out.toString(enc) : out;
    },
  };
  return hash;
}

function randomBytes(n: number) {
  const b = Buffer.alloc(n);
  globalThis.crypto.getRandomValues(b);
  return b;
}

/**
 * Password key derivation. Not real scrypt: here every visitor's data stays in their own browser, so this only has to
 * be deterministic and keep the password itself out of the stored data (repeated SHA-256 over salt and password).
 */
function scryptSync(pw: Bytes, salt: Bytes, len: number) {
  const s = bytes(salt);
  let block = sha256(concat([s, bytes(pw)]));
  const out: number[] = [];
  while (out.length < len) {
    for (let i = 0; i < 2000; i++) block = sha256(concat([block, s]));
    out.push(...block);
  }
  return Buffer.from(out.slice(0, len));
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array) {
  return a.length === b.length && a.every((x, i) => x === b[i]);
}

export default { createHash, randomBytes, scryptSync, timingSafeEqual };
