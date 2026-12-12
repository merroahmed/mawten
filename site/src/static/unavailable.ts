// What '@mawten/static-server' points to in the normal build (with the real server): never called there,
// and keeps the server code and its Node modules out of that build. See vite.config.ts.
import type * as StaticServer from './server';

const unavailable = (): never => {
  throw new Error('This build talks to the MAWTEN server; it was not built with VITE_STATIC=1.');
};
export const handle: typeof StaticServer.handle = unavailable;
export const localize: typeof StaticServer.localize = unavailable;
