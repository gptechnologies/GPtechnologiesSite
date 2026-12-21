import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { randomUUID, createHash } from 'node:crypto';

export function openStore(filename) {
  if (!filename) {
    // Keep submitted data outside Vite's file-serving root.
    const dir = resolve(process.cwd(), '../.voicemail-data');
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    filename = resolve(dir, 'preview.sqlite');
  }
  const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite');
  const db = new DatabaseSync(filename);
  db.exec(`
    PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS demo_requests(
      id TEXT PRIMARY KEY, idem TEXT UNIQUE NOT NULL, digest TEXT NOT NULL,
      business TEXT NOT NULL, email TEXT NOT NULL, topic TEXT NOT NULL, source TEXT NOT NULL, scenario TEXT NOT NULL,
      stage TEXT NOT NULL DEFAULT 'new' CHECK(stage IN ('new','contacted','demo_scheduled','won','closed')),
      created_at TEXT DEFAULT CURRENT_TIMESTAMP, updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS demo_outbox(
      request_id TEXT PRIMARY KEY REFERENCES demo_requests(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'preview_only', created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);
  return db;
}

export function transaction(db, fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function saveRequest(db, key, { business, email, topic, source, scenario }) {
  const values = [business.trim(), email.trim(), topic.trim(), source, scenario];
  const digest = createHash('sha256').update(JSON.stringify(values)).digest('hex');
  return transaction(db, () => {
    const previous = db.prepare('SELECT id,digest FROM demo_requests WHERE idem=?').get(key);
    if (previous) return previous.digest === digest ? previous.id : null;
    const id = randomUUID();
    db.prepare(
      'INSERT INTO demo_requests(id,idem,digest,business,email,topic,source,scenario) VALUES (?,?,?,?,?,?,?,?)',
    ).run(id, key, digest, ...values);
    db.prepare('INSERT INTO demo_outbox(request_id) VALUES (?)').run(id);
    return id;
  });
}
