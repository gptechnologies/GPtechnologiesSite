import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import handle from '../api/demo-requests.js';

test('direct intake is opt-in, validates requests and only acknowledges provider acceptance', async (t) => {
  const key = randomUUID();
  async function submit(body = {}, headers = {}) {
    const response = {};
    await handle(
      {
        method: 'POST',
        headers: {
          origin: 'https://www.gptechnologies.ai',
          'content-type': 'application/json',
          'idempotency-key': key,
          ...headers,
        },
        socket: { remoteAddress: '127.0.0.1' },
        body: {
          business: 'Garage',
          email: 'owner@example.com',
          topic: 'Please reply by email.',
          website: '',
          ...body,
        },
      },
      {
        writeHead(status) {
          response.status = status;
        },
        end(body) {
          response.body = JSON.parse(body);
        },
      },
    );
    return response;
  }
  const env = process.env;
  process.env = {
    ...env,
    VITE_DEMO_INTAKE: 'off',
    RESEND_API_KEY: 'test',
    DEMO_FROM: 'test@example.com',
  };
  t.after(() => {
    process.env = env;
  });
  const send = t.mock.method(global, 'fetch', async () => Response.json({ id: 'accepted' }));
  assert.equal((await submit()).status, 503);
  process.env.VITE_DEMO_INTAKE = 'enabled';
  assert.equal((await submit({}, { origin: 'https://other.example' })).status, 403);
  assert.equal((await submit({ website: 'spam' })).status, 400);
  assert.equal((await submit({ email: 'invalid' })).status, 422);
  assert.equal(send.mock.calls.length, 0);
  assert.equal((await submit({ to: 'other@example.com' })).body.id, 'accepted');
  const [, opts] = send.mock.calls[0].arguments;
  assert.deepEqual(JSON.parse(opts.body).to, ['jmangat@gptechnologies.ai']);
  assert.equal(opts.headers['Idempotency-Key'], 'gp-demo/' + key);
  send.mock.mockImplementation(async () => new Response(null, { status: 403 }));
  assert.equal((await submit()).status, 502);
  send.mock.mockImplementation(async () => {
    throw new Error('offline');
  });
  assert.equal((await submit()).status, 502);
  await submit();
  await submit();
  assert.equal((await submit()).status, 429);
});
