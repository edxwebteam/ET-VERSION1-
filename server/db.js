import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const DATA_DIR = path.resolve(process.env.KLAPROOS_DATA_DIR || path.join(ROOT_DIR, 'data'));
const DB_PATH = path.resolve(process.env.KLAPROOS_DB_PATH || path.join(DATA_DIR, 'klaproos.db'));

let dbInstance = null;

export function getDbPath() {
  return DB_PATH;
}

export function getDb() {
  if (dbInstance) return dbInstance;

  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);

  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA busy_timeout = 5000;');

  runMigrations(db);
  dbInstance = db;
  return dbInstance;
}

export function runMigrations(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL
    );
  `);

  const appliedStmt = db.prepare('SELECT 1 FROM schema_migrations WHERE version = ?');
  const markStmt = db.prepare('INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)');

  const migrations = [
    {
      version: '001_initial_reviews_and_admins',
      sql: `
        CREATE TABLE IF NOT EXISTS reviews (
          id TEXT PRIMARY KEY,
          customer_name TEXT NOT NULL,
          customer_city TEXT NOT NULL DEFAULT '',
          review_text TEXT NOT NULL,
          rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
          language TEXT NOT NULL CHECK (language IN ('nl', 'en', 'fa')),
          customer_image_url TEXT DEFAULT NULL,
          status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'HIDDEN')),
          is_featured INTEGER NOT NULL DEFAULT 0 CHECK (is_featured IN (0, 1)),
          is_demo INTEGER NOT NULL DEFAULT 0 CHECK (is_demo IN (0, 1)),
          is_verified INTEGER NOT NULL DEFAULT 0 CHECK (is_verified IN (0, 1)),
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          published_at TEXT DEFAULT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_reviews_status_featured_pub
          ON reviews (status, is_featured DESC, published_at DESC, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_reviews_language
          ON reviews (language);
        CREATE INDEX IF NOT EXISTS idx_reviews_rating
          ON reviews (rating);
        CREATE INDEX IF NOT EXISTS idx_reviews_created_at
          ON reviews (created_at DESC);

        CREATE TABLE IF NOT EXISTS admins (
          id TEXT PRIMARY KEY,
          username TEXT NOT NULL UNIQUE,
          password_hash TEXT DEFAULT NULL,
          role TEXT NOT NULL DEFAULT 'super_admin',
          is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
          failed_attempts INTEGER NOT NULL DEFAULT 0,
          locked_until TEXT DEFAULT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          last_login_at TEXT DEFAULT NULL
        );

        CREATE TABLE IF NOT EXISTS admin_sessions (
          id TEXT PRIMARY KEY,
          admin_id TEXT NOT NULL,
          token_hash TEXT NOT NULL UNIQUE,
          csrf_token TEXT NOT NULL,
          ip_address TEXT NOT NULL DEFAULT '',
          user_agent TEXT NOT NULL DEFAULT '',
          expires_at TEXT NOT NULL,
          created_at TEXT NOT NULL,
          FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_admin_sessions_token_hash
          ON admin_sessions (token_hash);
        CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires
          ON admin_sessions (expires_at);

        CREATE TABLE IF NOT EXISTS seed_meta (
          seed_key TEXT PRIMARY KEY,
          seeded_at TEXT NOT NULL
        );
      `
    }
  ];

  for (const migration of migrations) {
    const exists = appliedStmt.get(migration.version);
    if (!exists) {
      db.exec('BEGIN IMMEDIATE;');
      try {
        db.exec(migration.sql);
        markStmt.run(migration.version, new Date().toISOString());
        db.exec('COMMIT;');
      } catch (err) {
        db.exec('ROLLBACK;');
        throw err;
      }
    }
  }

  // Ensure customer_image_url column exists even if a prior migration removed it
  const cols = db.prepare('PRAGMA table_info(reviews)').all();
  if (!cols.some(c => c.name === 'customer_image_url')) {
    db.exec('ALTER TABLE reviews ADD COLUMN customer_image_url TEXT DEFAULT NULL;');
  }
}

export function withTransaction(db, fn) {
  db.exec('BEGIN IMMEDIATE;');
  try {
    const result = fn();
    db.exec('COMMIT;');
    return result;
  } catch (err) {
    try {
      db.exec('ROLLBACK;');
    } catch (_) {
      // ignore rollback error
    }
    throw err;
  }
}
