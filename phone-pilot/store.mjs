import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export function openStore(filename) {
  if (filename !== ':memory:') mkdirSync(dirname(filename), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(filename);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 3000;
    CREATE TABLE IF NOT EXISTS calls (
      session_id TEXT PRIMARY KEY, received_at INTEGER NOT NULL, accepted_at INTEGER,
      first_speech_at INTEGER, ended_at INTEGER, outcome TEXT, duration_ms INTEGER
    );
    CREATE TABLE IF NOT EXISTS callbacks (
      session_id TEXT PRIMARY KEY REFERENCES calls(session_id), tool_id TEXT NOT NULL,
      name TEXT NOT NULL, business TEXT NOT NULL, phone TEXT NOT NULL, reason TEXT NOT NULL,
      saved_at INTEGER NOT NULL, delivery TEXT NOT NULL DEFAULT 'pending',
      attempts INTEGER NOT NULL DEFAULT 0, next_attempt_at INTEGER NOT NULL,
      provider_id TEXT, error_code TEXT
    );
  `);
  const prepare = (sql) => db.prepare(sql);
  const claim = prepare('INSERT OR IGNORE INTO calls (session_id, received_at) VALUES (?, ?)');
  const recent = prepare('SELECT count(*) AS total FROM calls WHERE accepted_at >= ?');
  const accepted = prepare('UPDATE calls SET accepted_at = ? WHERE session_id = ?');
  const speech = prepare(
    'UPDATE calls SET first_speech_at = COALESCE(first_speech_at, ?) WHERE session_id = ?',
  );
  const finish = prepare(
    'UPDATE calls SET ended_at = ?, outcome = ?, duration_ms = ? WHERE session_id = ?',
  );
  const enqueue = prepare(`
    INSERT OR IGNORE INTO callbacks
      (session_id, tool_id, name, business, phone, reason, saved_at, next_attempt_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const savedTool = prepare('SELECT tool_id FROM callbacks WHERE session_id = ?');
  const pending = prepare(`
    SELECT * FROM callbacks WHERE delivery = 'pending' AND next_attempt_at <= ?
    ORDER BY next_attempt_at, saved_at LIMIT 1
  `);
  const sent = prepare(`
    UPDATE callbacks SET delivery = 'sent', provider_id = ?, attempts = attempts + 1,
      error_code = NULL WHERE session_id = ?
  `);
  const failure = prepare(`
    UPDATE callbacks SET delivery = ?, attempts = attempts + 1, error_code = ?, next_attempt_at = ?
    WHERE session_id = ?
  `);
  return {
    claim: (id, now) => claim.run(id, now).changes === 1,
    recentCount: (since) => recent.get(since).total,
    accepted: (id, now) => accepted.run(now, id),
    speech: (id, now) => speech.run(now, id),
    finish: (id, outcome, duration, now) => finish.run(now, outcome, duration, id),
    save(id, toolId, details, now) {
      const { name, business, phone, reason } = details;
      const result = enqueue.run(id, toolId, name, business, phone, reason, now, now);
      return result.changes || savedTool.get(id)?.tool_id === toolId ? 'saved' : 'already_saved';
    },
    pending: (now) => pending.get(now),
    sent: (id, providerId) => sent.run(providerId, id),
    failure: (id, error, retryAt) =>
      failure.run(retryAt ? 'pending' : 'failed', error, retryAt ?? 0, id),
    report: () =>
      prepare(`
      SELECT c.received_at, c.outcome, c.duration_ms,
        c.first_speech_at - c.accepted_at AS first_speech_event_ms,
        COALESCE(b.delivery, 'none') AS email, b.attempts, b.error_code,
        substr(b.phone, -4) AS confirmed_last_four
      FROM calls c LEFT JOIN callbacks b USING (session_id)
      ORDER BY c.received_at DESC LIMIT 30
    `).all(),
    close: () => db.close(),
  };
}
