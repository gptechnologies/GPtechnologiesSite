import { createHmac } from 'node:crypto';
import { EventEmitter, once } from 'node:events';
import assert from 'node:assert/strict';
import test from 'node:test';
import OpenAI from 'openai';
import { createLiveCalls } from './live.mjs';
import { startMailWorker } from './mail.mjs';
import { createWebhookServer } from './server.mjs';
import { openStore } from './store.mjs';

const config = {
  model: 'gpt-live-1.2',
  backendModel: 'gpt-6-luna',
  apiKey: 'test-key-for-mock',
  maxConcurrent: 2,
  maxCallsPerHour: 10,
  maxCallSeconds: 60,
};

function setup() {
  const store = openStore(':memory:');
  const calls = [];
  const sockets = [];
  const live = createLiveCalls({
    config,
    store,
    fetcher: async (url, options) => {
      calls.push({ url, options });
      return new Response(null, { status: 200 });
    },
    connect: (url) => {
      const socket = new EventEmitter();
      socket.url = url;
      socket.sent = [];
      socket.send = (message) => socket.sent.push(JSON.parse(message));
      socket.close = () => socket.emit('close');
      socket.message = (message) => socket.emit('message', Buffer.from(JSON.stringify(message)));
      sockets.push(socket);
      return socket;
    },
  });
  return { store, calls, sockets, live };
}

function incoming(id) {
  return { type: 'live.transport.incoming', data: { session_id: id, type: 'sip' } };
}

const details = {
  name: 'Casey Tester',
  business: 'Casey’s Example Shop',
  reason: 'Wants a demo for after-hours calls.',
  phone: '(202) 555-0142',
  confirmed: true,
};

function delegate(socket, key, args = details) {
  const response = { id: 'resp_' + key };
  const emit = (event) =>
    socket.message({ type: 'response.event', delegation_id: 'delegation_1', event });
  emit({ type: 'response.created', response });
  emit({
    type: 'response.output_item.done',
    item: {
      type: 'function_call',
      status: 'completed',
      call_id: 'tool_' + key,
      name: 'save_callback',
      arguments: JSON.stringify(args),
    },
  });
  emit({ type: 'response.completed', response });
}
function remoteHangup(socket, seconds = 42) {
  socket.message({ type: 'session.closed', reason: 'remote_hangup', usage: { seconds } });
}

test('a signed incoming call is accepted once and a confirmed tool request generates one email', async () => {
  const { store, calls, sockets, live } = setup();
  const signingKey = Buffer.from('synthetic test-only signing key');
  const client = new OpenAI({
    apiKey: config.apiKey,
    webhookSecret: 'whsec_' + signingKey.toString('base64'),
  });
  const server = createWebhookServer({
    verify: (body, headers) => client.webhooks.unwrap(body, headers),
    receive: live.receive,
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  async function webhook(event, valid = true) {
    const body = JSON.stringify(event);
    const id = 'webhook_fixture';
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = createHmac('sha256', signingKey)
      .update(id + '.' + timestamp + '.' + body)
      .digest('base64');
    return fetch('http://127.0.0.1:' + server.address().port + '/webhooks/openai', {
      method: 'POST',
      body,
      headers: {
        'content-type': 'application/json',
        'webhook-id': id,
        'webhook-timestamp': String(timestamp),
        'webhook-signature': 'v1,' + (valid ? signature : 'invalid'),
      },
    });
  }

  const sent = [];
  const mail = startMailWorker({
    store,
    apiKey: 'mock',
    from: 'test@example.com',
    recipient: 'owner@example.com',
    log: () => {},
    fetcher: async (_url, options) => {
      sent.push(options);
      return Response.json({ id: 'mail_mock' });
    },
  });
  try {
    const event = incoming('live_first');
    assert.equal((await webhook(event, false)).status, 400);
    assert.equal(calls.length, 0);
    const deliveries = await Promise.all([webhook(event), webhook(event)]);
    assert.deepEqual(
      deliveries.map((r) => r.status),
      [204, 204],
    );
    assert.equal(calls.length, 1);
    assert.match(calls[0].url, /live_first\/accept$/);
    assert.equal(JSON.parse(calls[0].options.body).session.store, false);
    assert.equal(JSON.parse(calls[0].options.body).session.type, 'live');
    assert.match(sockets[0].url, /live_first\/attach$/);
    const socket = sockets[0];
    socket.message({ type: 'session.output_transcript.delta', delta: 'Thanks' });
    delegate(socket, 'unconfirmed', { ...details, confirmed: false });
    assert.equal(JSON.parse(socket.sent[0].item.output).status, 'invalid_callback');
    assert.equal(store.pending(Date.now()), undefined);
    delegate(socket, 'confirmed');
    assert.equal(JSON.parse(socket.sent[2].item.output).status, 'saved');
    delegate(socket, 'confirmed');
    assert.equal(socket.sent.length, 4);
    delegate(socket, 'second');
    assert.equal(JSON.parse(socket.sent[4].item.output).status, 'already_saved');
    remoteHangup(socket);
    await mail.tick();
    await mail.tick();
    assert.equal(sent.length, 1);
    const body = JSON.parse(sent[0].body);
    assert.deepEqual(body.to, ['owner@example.com']);
    assert.match(body.text, /Confirmed number: 2025550142/);
    assert.equal(store.report()[0].email, 'sent');
    assert.equal(store.report()[0].duration_ms, 42_000);
    assert.equal(store.report()[0].confirmed_last_four, '0142');
    assert.ok(!JSON.stringify(store.report()).includes('2025550142'));

    await webhook(incoming('live_early_hangup'));
    remoteHangup(sockets[1], 2);
    await mail.tick();
    assert.equal(sent.length, 1);
    assert.equal(store.report()[0].email, 'none');
  } finally {
    await mail.stop();
    for (const socket of sockets) remoteHangup(socket);
    await live.close();
    await new Promise((done) => server.close(done));
    store.close();
  }
});

test('a transient sender failure keeps the callback queued and retries with the same delivery key', async () => {
  const store = openStore(':memory:');
  const now = Date.now();
  store.claim('live_retry', now);
  store.save('live_retry', 'tool_retry', details, now);
  const keys = [];
  const worker = startMailWorker({
    store,
    apiKey: 'mock',
    from: 'test@example.com',
    recipient: 'owner@example.com',
    log: () => {},
    fetcher: async (_url, options) => {
      keys.push(options.headers['Idempotency-Key']);
      return keys.length === 1 ? new Response(null, { status: 503 }) : Response.json({ id: 'email' });
    },
  });
  const clock = test.mock.method(Date, 'now', () => now);
  try {
    await worker.tick();
    assert.equal(store.report()[0].email, 'pending');
    assert.equal(store.report()[0].attempts, 1);
    clock.mock.mockImplementation(() => now + 20_000);
    await worker.tick();
    assert.equal(store.report()[0].email, 'sent');
    assert.equal(keys.length, 2);
    assert.equal(keys[0], keys[1]);
  } finally {
    clock.mock.restore();
    await worker.stop();
    store.close();
  }
});
