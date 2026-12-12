// Stand-in for the libsql package: the same synchronous prepare/get/all/run API, over SQLite compiled to WebAssembly (sql.js).
import initSqlJs, { type Database as SqlDatabase, type SqlJsStatic, type SqlValue, type Statement as SqlStatement } from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';

let SQL: SqlJsStatic | null = null;
let saved: Uint8Array | null = null;

/** Load SQLite, and the visitor's saved database if there is one. Must run before the server code is imported. */
export async function initSql(bytes: Uint8Array | null) {
  SQL = await initSqlJs({ locateFile: () => wasmUrl });
  saved = bytes;
}

function values(params: unknown[]): SqlValue[] {
  const list = params.length === 1 && Array.isArray(params[0]) ? (params[0] as unknown[]) : params;
  return list.map((v) => {
    if (v === undefined || v === null) return null;
    if (typeof v === 'boolean') return v ? 1 : 0;
    if (typeof v === 'bigint') return Number(v);
    if (v instanceof Uint8Array) return new Uint8Array(v);
    return v as SqlValue;
  });
}

class Statement {
  constructor(private db: SqlDatabase, private sql: string) {}

  private use<T>(fn: (s: SqlStatement) => T): T {
    const s = this.db.prepare(this.sql);
    try {
      return fn(s);
    } finally {
      s.free();
    }
  }

  get(...params: unknown[]) {
    return this.use((s) => {
      s.bind(values(params));
      return s.step() ? s.getAsObject() : undefined;
    });
  }

  all(...params: unknown[]) {
    return this.use((s) => {
      s.bind(values(params));
      const rows = [];
      while (s.step()) rows.push(s.getAsObject());
      return rows;
    });
  }

  run(...params: unknown[]) {
    this.use((s) => s.run(values(params)));
    const changes = this.db.getRowsModified();
    const id = this.db.exec('SELECT last_insert_rowid()')[0]?.values[0][0];
    return { changes, lastInsertRowid: Number(id ?? 0) };
  }
}

export let openDatabase: Database | null = null;

export default class Database {
  raw: SqlDatabase;

  constructor(_file: string, _opts?: unknown) {
    if (!SQL) throw new Error('initSql() must run first');
    this.raw = new SQL.Database(saved ?? undefined);
    openDatabase = this;
  }

  exec(sql: string) {
    this.raw.exec(sql);
  }

  prepare(sql: string) {
    return new Statement(this.raw, sql);
  }

  sync() {}

  /** The whole database as bytes, to keep in IndexedDB. */
  export() {
    const bytes = this.raw.export();
    // sql.js re-opens the database to export it, which resets pragmas.
    this.raw.exec('PRAGMA foreign_keys = ON;');
    return bytes;
  }
}
