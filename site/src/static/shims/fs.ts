// Stand-in for node:fs. Nothing is written as files in the browser; the database lives in IndexedDB.
export default {
  mkdirSync() {},
  existsSync: () => false,
  rm(_path: string, _opts: unknown, cb?: () => void) {
    cb?.();
  },
};
