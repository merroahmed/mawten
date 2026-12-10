export class ApiError extends Error {
  constructor(public status: number, public code: string) {
    super(code);
  }
}

/** JSON API call. The X-MW header is the server's CSRF guard. */
export async function api<T = any>(path: string, opts: { method?: string; body?: unknown; raw?: Blob; contentType?: string } = {}): Promise<T> {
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

/** Stream Server-Sent Events from a POST request. */
export async function streamSSE(path: string, body: unknown, onEvent: (event: string, data: any) => void, signal?: AbortSignal) {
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
    buf += dec.decode(value, { stream: true });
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
