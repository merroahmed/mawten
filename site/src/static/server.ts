// MAWTEN without a server: the real server code (server/src) runs inside the browser, on an SQLite database kept in
// this browser's IndexedDB. The site's api() calls handle() here instead of fetch() when built with VITE_STATIC=1.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Buffer } from 'buffer';
import { initSql, openDatabase } from './shims/libsql';
import { runHandlers } from './shims/express';

(globalThis as any).Buffer ??= Buffer;

export interface Reply {
  status: number;
  headers: Record<string, string>;
  body: string | Uint8Array;
}

/* ---------- saving the database ---------- */
const IDB = { name: 'mawten', store: 'db', key: 'main' };
function idb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB.name, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(IDB.store);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function loadBytes(): Promise<Uint8Array | null> {
  try {
    const db = await idb();
    return await new Promise((resolve) => {
      const r = db.transaction(IDB.store).objectStore(IDB.store).get(IDB.key);
      r.onsuccess = () => resolve(r.result instanceof Uint8Array ? r.result : null);
      r.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}
let saveTimer: ReturnType<typeof setTimeout> | undefined;
function saveSoon() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 300);
}
async function saveNow() {
  clearTimeout(saveTimer);
  if (!openDatabase) return;
  const bytes = openDatabase.export();
  try {
    const db = await idb();
    db.transaction(IDB.store, 'readwrite').objectStore(IDB.store).put(bytes, IDB.key);
  } catch (e) {
    console.error('[mawten] could not save progress', e);
  }
}
addEventListener('pagehide', () => void saveNow());

/* ---------- the session cookie, kept in localStorage ---------- */
const JAR = 'mawten.cookies';
const readJar = (): Record<string, string> => {
  try {
    return JSON.parse(localStorage.getItem(JAR) || '{}');
  } catch {
    return {};
  }
};
function setCookie(header: string) {
  const [pair, ...attrs] = header.split(';').map((s) => s.trim());
  const i = pair.indexOf('=');
  const jar = readJar();
  if (attrs.some((a) => /^max-age=0$/i.test(a)) || i < 0) delete jar[pair.slice(0, i)];
  else jar[pair.slice(0, i)] = pair.slice(i + 1);
  localStorage.setItem(JAR, JSON.stringify(jar));
}
const cookieHeader = () =>
  Object.entries(readJar())
    .map(([k, v]) => `${k}=${v}`)
    .join('; ');

/* ---------- starting the server code ---------- */
let app: Promise<(req: any, res: any, done: (err?: unknown) => void) => void> | null = null;
function start() {
  app ??= (async () => {
    await initSql(await loadBytes());
    // The server's own modules, unchanged. vite.config.ts swaps in ./config.ts, ./ai.ts and the shims they need.
    // @ts-expect-error the server code is plain JavaScript, without types
    const { cleanup, loadUser } = await import('../../../server/src/auth.js');
    const routers: { default: any }[] = await Promise.all([
      // @ts-expect-error the server code is plain JavaScript, without types
      import('../../../server/src/routes/account.js'),
      // @ts-expect-error the server code is plain JavaScript, without types
      import('../../../server/src/routes/google.js'),
      // @ts-expect-error the server code is plain JavaScript, without types
      import('../../../server/src/routes/learning.js'),
      // @ts-expect-error the server code is plain JavaScript, without types
      import('../../../server/src/routes/plan.js'),
      // @ts-expect-error the server code is plain JavaScript, without types
      import('../../../server/src/routes/achievements.js'),
      // @ts-expect-error the server code is plain JavaScript, without types
      import('../../../server/src/routes/chat.js'),
      // @ts-expect-error the server code is plain JavaScript, without types
      import('../../../server/src/routes/community.js'),
      // @ts-expect-error the server code is plain JavaScript, without types
      import('../../../server/src/routes/admin.js'),
    ]);
    cleanup();
    const health = (req: any, res: any, next: () => void) => (req.path === '/health' ? res.json({ ok: true }) : next());
    const chain = [health, loadUser, ...routers.map((m) => m.default)];
    return (req: any, res: any, done: (err?: unknown) => void) => runHandlers(chain, req, res, done);
  })();
  return app;
}

/* ---------- addresses in answers ---------- */
const BASE = import.meta.env.BASE_URL;
const avatars = new Map<string, Promise<string>>();
async function avatarUrl(u: string) {
  if (!avatars.has(u)) {
    avatars.set(
      u,
      handle('GET', u.slice('/api'.length)).then((r) =>
        r.status === 200 && r.body instanceof Uint8Array ? URL.createObjectURL(new Blob([new Uint8Array(r.body)], { type: r.headers['content-type'] })) : '',
      ),
    );
  }
  return avatars.get(u)!;
}
/**
 * The server answers with site addresses such as /maps/python.jpg or /play/case-001/; on GitHub Pages the site lives
 * under a folder (BASE, e.g. /mawten/). Profile pictures, kept in the database, become blob: addresses.
 */
export async function localize(data: unknown): Promise<unknown> {
  if (typeof data === 'string') {
    if (data.startsWith('/api/avatars/')) return avatarUrl(data);
    if (/^\/(maps|characters|backgrounds|media|play)\//.test(data)) return BASE + data.slice(1);
    return data;
  }
  if (Array.isArray(data)) return Promise.all(data.map(localize));
  if (data && typeof data === 'object') {
    const entries = await Promise.all(Object.entries(data).map(async ([k, v]) => [k, await localize(v)] as const));
    return Object.fromEntries(entries);
  }
  return data;
}

/** Answer one API call, as the server would: path is what follows /api, e.g. "/me" or "/courses/python?x=1". */
export async function handle(method: string, path: string, opts: { body?: unknown; raw?: Uint8Array; contentType?: string; onWrite?: (chunk: string) => void } = {}): Promise<Reply> {
  const run = await start();
  const url = new URL(path, 'http://mawten.local');
  const headers: Record<string, string> = { cookie: cookieHeader(), 'x-mw': '1' };
  if (opts.contentType) headers['content-type'] = opts.contentType;
  const req: any = {
    method,
    path: url.pathname,
    url: url.pathname + url.search,
    query: Object.fromEntries(url.searchParams),
    params: {},
    headers,
    body: opts.raw ? Buffer.from(opts.raw) : (opts.body ?? {}),
    ip: 'browser',
    get: (name: string) => headers[name.toLowerCase()],
  };

  return new Promise<Reply>((resolve) => {
    const out: Record<string, string> = {};
    let status = 200;
    let text = '';
    const finish = (body: string | Uint8Array) => {
      if (method !== 'GET') saveSoon();
      resolve({ status, headers: out, body });
    };
    const res: any = {
      status(n: number) {
        status = n;
        return res;
      },
      set(k: string | Record<string, string>, v?: string) {
        if (typeof k === 'string') out[k.toLowerCase()] = String(v);
        else for (const [kk, vv] of Object.entries(k)) out[kk.toLowerCase()] = String(vv);
        return res;
      },
      append(k: string, v: string) {
        if (k.toLowerCase() === 'set-cookie') setCookie(v);
        return res;
      },
      json(data: unknown) {
        out['content-type'] = 'application/json';
        finish(JSON.stringify(data));
      },
      send(data: unknown) {
        finish(data instanceof Uint8Array ? data : String(data));
      },
      redirect(a: number | string, b?: string) {
        status = typeof a === 'number' ? a : 302;
        out.location = String(typeof a === 'number' ? b : a);
        finish('');
      },
      // Streaming (the companion chat): pass each event on as it comes, or collect them for the end.
      flushHeaders() {},
      on() {},
      write(chunk: string) {
        if (opts.onWrite) opts.onWrite(chunk);
        else text += chunk;
        return true;
      },
      end(chunk?: string) {
        finish(text + (chunk ?? ''));
      },
    };
    run(req, res, (err) => {
      if (err) {
        console.error('[api]', err);
        status = 500;
        res.json({ error: 'server_error' });
      } else {
        status = 404;
        res.json({ error: 'not_found' });
      }
    });
  });
}
