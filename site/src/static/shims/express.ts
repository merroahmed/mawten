// Stand-in for Express: just the Router the server's route files use (methods, :params, middleware, path prefixes).
/* eslint-disable @typescript-eslint/no-explicit-any */
type Next = (err?: unknown) => void;
type Handler = (req: any, res: any, next: Next) => unknown;
interface Layer {
  method: string | null;
  re: RegExp | null;
  keys: string[];
  handlers: Handler[];
}

function compile(path: string, prefix: boolean) {
  const keys: string[] = [];
  const body = path
    .replace(/\/$/, '')
    .split('/')
    .map((seg) => {
      if (seg.startsWith(':')) {
        keys.push(seg.slice(1));
        return '([^/]+)';
      }
      return seg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    })
    .join('/');
  return { re: new RegExp(`^${body}${prefix ? '(?=/|$)' : '/?$'}`), keys };
}

/** Run a list of handlers in order; done() is called when the last one calls next() or one fails. */
export function runHandlers(handlers: Handler[], req: any, res: any, done: Next) {
  let i = 0;
  const step: Next = (err) => {
    if (err) return done(err);
    const h = handlers[i++];
    if (!h) return done();
    try {
      const r = h(req, res, step);
      if (r && typeof (r as Promise<unknown>).then === 'function') (r as Promise<unknown>).catch(done);
    } catch (e) {
      done(e);
    }
  };
  step();
}

export function Router() {
  const stack: Layer[] = [];
  const router: any = (req: any, res: any, out: Next) => {
    let i = 0;
    const next: Next = (err) => {
      if (err) return out(err);
      while (i < stack.length) {
        const layer = stack[i++];
        if (layer.method && layer.method !== req.method) continue;
        if (layer.re) {
          const m = layer.re.exec(req.path);
          if (!m) continue;
          req.params = Object.fromEntries(layer.keys.map((k, j) => [k, decodeURIComponent(m[j + 1])]));
        }
        return runHandlers(layer.handlers, req, res, next);
      }
      out();
    };
    next();
  };
  const route = (method: string) => (path: string, ...handlers: Handler[]) => {
    stack.push({ method, ...compile(path, false), handlers });
    return router;
  };
  router.get = route('GET');
  router.post = route('POST');
  router.put = route('PUT');
  router.patch = route('PATCH');
  router.delete = route('DELETE');
  router.use = (...args: any[]) => {
    if (typeof args[0] === 'string') stack.push({ method: null, ...compile(args[0], true), handlers: args.slice(1) });
    else stack.push({ method: null, re: null, keys: [], handlers: args });
    return router;
  };
  return router;
}

const passThrough = () => (_req: unknown, _res: unknown, next: Next) => next();
export default { Router, raw: passThrough, json: passThrough };
