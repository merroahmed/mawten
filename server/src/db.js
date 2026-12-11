import Database from 'libsql';
import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR, TURSO, ON_VERCEL } from './config.js';
import { seedCourses } from './seed/courses.js';

fs.mkdirSync(DATA_DIR, { recursive: true });
// With TURSO_DATABASE_URL set, the file below is a local replica of the Turso database: reads are local and fast,
// writes go to Turso, so data survives restarts on hosts without a disk (such as Render's free plan).
const file = path.join(DATA_DIR, TURSO.url ? 'replica.db' : 'mawten.db');
export const db = TURSO.url ? new Database(file, { syncUrl: TURSO.url, authToken: TURSO.token }) : new Database(file);
if (TURSO.url) db.sync();
else if (ON_VERCEL) console.warn('[db] TURSO_DATABASE_URL is not set: on Vercel all data is lost whenever the function restarts.');
if (!TURSO.url) db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  email TEXT UNIQUE,
  password_hash TEXT,
  name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'user',          -- user | admin
  is_guest INTEGER NOT NULL DEFAULT 0,
  avatar TEXT,
  companion TEXT,
  lang TEXT NOT NULL DEFAULT 'ar',
  sound INTEGER NOT NULL DEFAULT 1,
  motion INTEGER NOT NULL DEFAULT 1,
  notify_email INTEGER NOT NULL DEFAULT 1,
  onboarded INTEGER NOT NULL DEFAULT 0,       -- intro + character choice done
  tour_done INTEGER NOT NULL DEFAULT 0,
  xp INTEGER NOT NULL DEFAULT 0,
  stars INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  last_seen INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS password_resets (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL,
  used INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS courses (
  id INTEGER PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  track TEXT NOT NULL,                        -- design | programming | marketing | gamedev | business | ai
  title_ar TEXT NOT NULL, title_en TEXT NOT NULL,
  desc_ar TEXT NOT NULL DEFAULT '', desc_en TEXT NOT NULL DEFAULT '',
  map_image TEXT,
  source_note TEXT NOT NULL DEFAULT '',
  sort INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS levels (
  id INTEGER PRIMARY KEY,
  course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  idx INTEGER NOT NULL,
  title_ar TEXT NOT NULL, title_en TEXT NOT NULL,
  goal_ar TEXT NOT NULL DEFAULT '', goal_en TEXT NOT NULL DEFAULT '',
  x REAL NOT NULL DEFAULT 50, y REAL NOT NULL DEFAULT 50   -- % position on the map image
);
CREATE TABLE IF NOT EXISTS lessons (
  id INTEGER PRIMARY KEY,
  level_id INTEGER NOT NULL REFERENCES levels(id) ON DELETE CASCADE,
  idx INTEGER NOT NULL,
  title_ar TEXT NOT NULL, title_en TEXT NOT NULL,
  goal_ar TEXT NOT NULL DEFAULT '', goal_en TEXT NOT NULL DEFAULT '',
  body_ar TEXT NOT NULL DEFAULT '', body_en TEXT NOT NULL DEFAULT '',
  video_url TEXT NOT NULL DEFAULT '',
  start_sec INTEGER, end_sec INTEGER,         -- a chapter of a longer video
  duration_min INTEGER,
  source TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY,
  level_id INTEGER NOT NULL REFERENCES levels(id) ON DELETE CASCADE,
  idx INTEGER NOT NULL,
  title_ar TEXT NOT NULL, title_en TEXT NOT NULL,
  prompt_ar TEXT NOT NULL DEFAULT '', prompt_en TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS progress (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,                         -- lesson | task
  item_id INTEGER NOT NULL,
  submission TEXT NOT NULL DEFAULT '',
  done_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, kind, item_id)
);
CREATE TABLE IF NOT EXISTS level_done (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  level_id INTEGER NOT NULL REFERENCES levels(id) ON DELETE CASCADE,
  done_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, level_id)
);
CREATE TABLE IF NOT EXISTS certificates (
  id INTEGER PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,                         -- course | game
  ref TEXT NOT NULL,
  title_ar TEXT NOT NULL, title_en TEXT NOT NULL,
  score INTEGER, stars INTEGER,
  revoked INTEGER NOT NULL DEFAULT 0,
  issued_at INTEGER NOT NULL,
  UNIQUE (user_id, kind, ref)
);
CREATE TABLE IF NOT EXISTS game_results (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  game_id TEXT NOT NULL,
  best_score INTEGER NOT NULL,
  stars INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 1,
  completed_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, game_id)
);
CREATE TABLE IF NOT EXISTS badges (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  badge TEXT NOT NULL,
  earned_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, badge)
);
CREATE TABLE IF NOT EXISTS xp_log (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  reason TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS todos (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  due_at TEXT,                                -- YYYY-MM-DD or YYYY-MM-DDTHH:mm
  in_plan INTEGER NOT NULL DEFAULT 0,
  done INTEGER NOT NULL DEFAULT 0,
  done_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS goals (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  target_date TEXT,
  done INTEGER NOT NULL DEFAULT 0,
  done_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS trees (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT '',
  target INTEGER NOT NULL DEFAULT 12,
  growth INTEGER NOT NULL DEFAULT 0,
  species INTEGER NOT NULL DEFAULT 0,
  started_at INTEGER NOT NULL,
  completed_at INTEGER
);
CREATE TABLE IF NOT EXISTS conversations (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  companion TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY,
  conversation_id INTEGER NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL,                         -- user | assistant
  content TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY,
  type TEXT NOT NULL,
  user_id INTEGER,
  data TEXT NOT NULL DEFAULT '{}',
  emailed INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS pageviews (
  id INTEGER PRIMARY KEY,
  day TEXT NOT NULL,
  path TEXT NOT NULL,
  ref_host TEXT NOT NULL DEFAULT '',
  new_visit INTEGER NOT NULL DEFAULT 0,
  user_id INTEGER,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS reports (
  id INTEGER PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  category TEXT NOT NULL,
  details TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',        -- open | reviewed
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_pv_day ON pageviews(day);
CREATE INDEX IF NOT EXISTS idx_events_created ON events(created_at);
CREATE INDEX IF NOT EXISTS idx_msg_conv ON messages(conversation_id);
-- Profile pictures are kept in the database (not as files) so they survive on hosts without a disk.
CREATE TABLE IF NOT EXISTS avatars (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  mime TEXT NOT NULL,
  data BLOB NOT NULL
);
`);

// migrations for databases created by earlier versions
const userCols = db.prepare('PRAGMA table_info(users)').all().map((c) => c.name);
if (!userCols.includes('google_sub')) db.exec('ALTER TABLE users ADD COLUMN google_sub TEXT');
db.exec('CREATE UNIQUE INDEX IF NOT EXISTS users_google ON users(google_sub)');

seedCourses(db);

/** Run fn inside a transaction. */
export function tx(fn) {
  db.exec('BEGIN');
  try {
    const r = fn();
    db.exec('COMMIT');
    return r;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

export const now = () => Date.now();

/**
 * On Vercel several copies of the server run at once, each with its own replica, so one copy can miss what another
 * just wrote (a sign-in, a new task). There, pull Turso's latest changes before each API request.
 * A single long-running server (local, Render) writes through its own replica and never needs this.
 */
export function freshen(_req, _res, next) {
  if (TURSO.url && ON_VERCEL) {
    try {
      db.sync();
    } catch (e) {
      console.error('[db] sync failed:', e.message);
    }
  }
  next();
}
