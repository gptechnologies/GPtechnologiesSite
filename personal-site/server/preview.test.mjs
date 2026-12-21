import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { randomUUID } from 'node:crypto';
import { handler } from './preview.mjs';
import { openStore } from './store.mjs';

const body = {
  business: ' Fictional Garage ',
  email: 'preview@example.com',
  topic: 'Brakes',
  scenario: 'auto',
  source: 'hero',
};
const key = randomUUID();
function setup() {
  const db = openStore(':memory:');
  const handle = handler(() => db);
  async function request(fields = {}, headers = {}) {
    const req = Readable.from([Buffer.from(JSON.stringify({ ...body, ...fields }))]);
    Object.assign(req, {
      method: 'POST',
      socket: { remoteAddress: '::1' },
      headers: {
        host: 'localhost:3000',
        origin: 'http://localhost:3000',
        'content-type': 'application/json',
        'idempotency-key': key,
        ...headers,
      },
    });
    const result = {};
    await handle(req, {
      writeHead(status) {
        result.status = status;
      },
      setHeader(name, value) {
        result[name] = value;
      },
      end(data) {
        result.body = JSON.parse(data);
      },
    });
    return result;
  }
  return { db, request };
}
test('one prospect and outbox record across retries and key conflicts', async () => {
  const { db, request } = setup();
  const first = await request();
  assert.equal(first.status, 201);
  assert.deepEqual(Object.keys(first.body).sort(), ['id', 'preview', 'status']);
  assert.deepEqual(await request(), first);
  assert.equal((await request({ business: 'Other' })).status, 409);
  const rows = db
    .prepare('SELECT business,status,id FROM demo_requests JOIN demo_outbox ON id=request_id')
    .all();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].id, first.body.id);
  assert.equal(rows[0].business, 'Fictional Garage');
  assert.equal(rows[0].status, 'preview_only');
  db.close();
});
test('transaction rolls back on outbox failure and a retry can succeed', async () => {
  const { db, request } = setup();
  db.exec(
    "CREATE TRIGGER outage BEFORE INSERT ON demo_outbox BEGIN SELECT RAISE(ABORT,'offline'); END;",
  );
  assert.equal((await request()).status, 503);
  assert.equal(db.prepare('SELECT count(*) AS n FROM demo_requests').get().n, 0);
  db.exec('DROP TRIGGER outage');
  assert.equal((await request()).status, 201);
  db.close();
});
test('rejects invalid fields, extra input, bad origin, size and abuse', async () => {
  const { db, request } = setup();
  for (const fields of [
    { business: '  ' },
    { business: 4 },
    { business: 'a'.repeat(101) },
    { email: 'a@b' },
    { email: 'a@b.com\r\nBcc:a@example.com' },
    { topic: 'x'.repeat(501) },
  ]) {
    assert.equal((await request(fields)).status, 422);
  }
  for (const fields of [
    { website: 'spam' },
    { recipient: 'other' },
    { source: 'test' },
    { scenario: 'other' },
  ])
    assert.equal((await request(fields)).status, 400);
  assert.equal((await request({ topic: 'x'.repeat(8300) })).status, 413);
  assert.equal((await request({}, { 'idempotency-key': '' })).status, 400);
  assert.equal((await request({}, { origin: 'https://example.com' })).status, 403);
  assert.equal(db.prepare('SELECT count(*) AS n FROM demo_requests').get().n, 0);
  for (let i = 0; i < 8; i++) assert.equal((await request()).status, 201);
  const blocked = await request();
  assert.equal(blocked.status, 429);
  assert.ok(blocked['Retry-After'] > 0);
  db.close();
});
