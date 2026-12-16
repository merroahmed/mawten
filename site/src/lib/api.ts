export class ApiError extends Error {
  constructor(public status: number, public code: string) {
    super(code);
  }
}

/**
 * Built with VITE_STATIC=1 (GitHub Pages) there is no server: the server code runs inside this page instead,
 * see src/static/server.ts. The check is replaced at build time, so the normal build doesn't contain it.
 */
const STATIC = import.meta.env.VITE_STATIC === '1';

async function staticCall<T>(path: string, method: string, opts: { body?: unknown; raw?: Blob; contentType?: string }): Promise<T> {
  const { handle, localize } = await import('@mawten/static-server');
  const r = await handle(method, path, {
    body: opts.body,
    raw: opts.raw ? new Uint8Array(await opts.raw.arrayBuffer()) : undefined,
    contentType: opts.raw ? opts.contentType || opts.raw.type : 'application/json',
  });
  if (r.status === 204) return undefined as T;
  let data: any = null;
  try {
    data = await localize(JSON.parse(String(r.body)));
  } catch {
    /* not JSON */
  }
  if (r.status >= 400) throw new ApiError(r.status, data?.error || 'network');
  return data as T;
}

/** JSON API call. The X-MW header is the server's CSRF guard. */
export async function api<T = any>(path: string, opts: { method?: string; body?: unknown; raw?: Blob; contentType?: string } = {}): Promise<T> {
  if (STATIC) return staticCall<T>(path, opts.method || (opts.body !== undefined || opts.raw ? 'POST' : 'GET'), opts);
  const headers: Record<string, string> = { 'X-MW': '1' };
  let body: BodyInit | undefined;
  if (opts.raw) {
    body = opts.raw;
    headers['Content-Type'] = opts.contentType || opts.raw.type;
  } else if (opts.body !== undefined) {
    body = JSON.stringify(opts.body);
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(`/api${path}`, { method: opts.method || (body ? 'POST' : 'GET'), headers, body, credentials: 'same-origin' });
  if (res.status === 204) return undefined as T;
  let data: any = null;
  try {
    data = await res.json();
  } catch {
    /* not JSON */
  }
  if (!res.ok) throw new ApiError(res.status, data?.error || 'network');
  return data as T;
}

/** Split Server-Sent Events text into events; returns what is left over (an unfinished event). */
function readEvents(buf: string, onEvent: (event: string, data: any) => void) {
  let i;
  while ((i = buf.indexOf('\n\n')) >= 0) {
    const chunk = buf.slice(0, i);
    buf = buf.slice(i + 2);
    let ev = 'message';
    let data = '';
    for (const line of chunk.split('\n')) {
      if (line.startsWith('event: ')) ev = line.slice(7);
      else if (line.startsWith('data: ')) data += line.slice(6);
    }
    try {
      onEvent(ev, data ? JSON.parse(data) : null);
    } catch {
      /* ignore bad event */
    }
  }
  return buf;
}

/** Stream Server-Sent Events from a POST request. */
export async function streamSSE(path: string, body: unknown, onEvent: (event: string, data: any) => void, signal?: AbortSignal) {
  if (STATIC) {
    const { handle } = await import('@mawten/static-server');
    let buf = '';
    const r = await handle('POST', path, { body, contentType: 'application/json', onWrite: (c: string) => { buf = readEvents(buf + c, onEvent); } });
    if (r.status >= 400) {
      let code = 'network';
      try {
        code = JSON.parse(String(r.body)).error;
      } catch {
        /* ignore */
      }
      throw new ApiError(r.status, code);
    }
    readEvents(buf + String(r.body), onEvent);
    return;
  }
  const res = await fetch(`/api${path}`, {
    method: 'POST',
    headers: { 'X-MW': '1', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok || !res.body) {
    let code = 'network';
    try {
      code = (await res.json()).error;
    } catch {
      /* ignore */
    }
    throw new ApiError(res.status, code);
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf = readEvents(buf + dec.decode(value, { stream: true }), onEvent);
  }
}

export interface User {
  id: number;
  email: string | null;
  name: string;
  role: 'user' | 'admin';
  guest: boolean;
  hasPassword?: boolean;
  google?: boolean;
  avatar: string | null;
  companion: CharacterId | null;
  lang: 'ar' | 'en';
  sound: boolean;
  motion: boolean;
  notifyEmail: boolean;
  onboarded: boolean;
  tourDone: boolean;
  xp: number;
  stars: number;
  level: number;
}
export type CharacterId = 'mohamed' | 'omar' | 'sara' | 'salma';
export type Bi = { ar: string; en: string };
