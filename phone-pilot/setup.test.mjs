import assert from 'node:assert/strict';
import { once } from 'node:events';
import { request } from 'node:http';
import test from 'node:test';
import { createLocalPage } from './setup.mjs';
import { readConfig } from './server.mjs';
import { connectNumber, normalizeNumber } from './twilio.mjs';

const creds = {
  account: 'AC' + 'a'.repeat(32),
  token: 'b'.repeat(32),
  project: 'proj_testing',
  number: '+12025550142',
};

function fakeTwilio() {
  const state = {
    phone: {
      phone_number: creds.number,
      account_sid: creds.account,
      sid: 'PN' + 'c'.repeat(32),
      voice_url: 'https://demo.twilio.com/welcome/voice/',
      capabilities: { voice: true },
    },
    trunks: [],
    routes: [],
    numbers: [],
    writes: [],
  };
  state.fetch = async (path, options) => {
    const url = new URL(path);
    assert.equal(options.redirect, 'error');
    assert.equal(
      options.headers.Authorization,
      'Basic ' + Buffer.from(creds.account + ':' + creds.token).toString('base64'),
    );
    if (url.hostname === 'api.twilio.com') {
      assert.equal(options.method, 'GET');
      assert.equal(url.searchParams.get('PhoneNumber'), creds.number);
      return Response.json({ incoming_phone_numbers: [state.phone] });
    }
    assert.equal(url.hostname, 'trunking.twilio.com');
    const resource = url.pathname.split('/').at(-1);
    if (options.method === 'GET')
      return Response.json({
        trunks: state.trunks,
        origination_urls: state.routes,
        phone_numbers: state.numbers,
      });
    const fields = Object.fromEntries(options.body);
    state.writes.push(resource);
    if (resource === 'Trunks') {
      const trunk = {
        friendly_name: fields.FriendlyName,
        account_sid: creds.account,
        sid: 'TK' + 'd'.repeat(32),
        secure: fields.Secure === 'true',
        recording: { mode: state.recording || 'do-not-record' },
      };
      state.trunks.push(trunk);
      return Response.json(trunk);
    }
    if (resource === 'OriginationUrls') {
      state.routes.push({ sip_url: fields.SipUrl, enabled: fields.Enabled === 'true' });
      return Response.json(state.routes[0]);
    }
    assert.equal(resource, 'PhoneNumbers');
    assert.equal(fields.PhoneNumberSid, state.phone.sid);
    state.phone.trunk_sid = state.trunks[0].sid;
    state.numbers.push(state.phone);
    return Response.json(state.phone);
  };
  return state;
}

test('connects only the specified phone and reuses the exact secure route on retry', async () => {
  const tw = fakeTwilio();
  assert.equal(normalizeNumber('(202) 555-0142'), creds.number);
  assert.equal(await connectNumber(creds, tw.fetch), creds.number);
  assert.deepEqual(tw.routes, [
    { sip_url: 'sip:proj_testing@sip.api.openai.com;transport=tls', enabled: true },
  ]);
  assert.equal(await connectNumber(creds, tw.fetch), creds.number);
  assert.deepEqual(tw.writes, ['Trunks', 'OriginationUrls', 'PhoneNumbers']);
});

test('protects active, unowned and non-voice numbers from changes', async () => {
  for (const patch of [
    { voice_url: 'https://example.com/phone' },
    { voice_application_sid: 'APother' },
    { trunk_sid: 'TKother' },
    { phone_number: '+12025550145' },
    { capabilities: { voice: false } },
    { voice_fallback_url: 'https://example.com' },
    { status_callback: 'https://example.com/call' },
  ]) {
    const tw = fakeTwilio();
    Object.assign(tw.phone, patch);
    await assert.rejects(connectNumber(creds, tw.fetch));
    assert.deepEqual(tw.writes, []);
  }
});

test('will not attach numbers to recorded trunks or unexpected destinations', async () => {
  const tw = fakeTwilio();
  tw.recording = 'record-from-answer';
  await assert.rejects(connectNumber(creds, tw.fetch), /secure trunking/);
  tw.trunks[0].recording.mode = 'do-not-record';
  tw.routes.push({ enabled: true, sip_url: 'sip:someone@example.com' });
  await assert.rejects(connectNumber(creds, tw.fetch), /enabled route/);
  assert.deepEqual(tw.writes, ['Trunks']);
});

test('provider errors do not echo credentials or arbitrary remote text', async () => {
  await assert.rejects(
    connectNumber(creds, async () =>
      Response.json(
        {
          code: 20003,
          message: creds.token,
        },
        { status: 401 },
      ),
    ),
    (error) => error.message.includes('20003') && !error.message.includes(creds.token),
  );
});

test('queue-only calls are opt-in locally and delivery has a single configured recipient', () => {
  const env = {
    OPENAI_API_KEY: 'test',
    OPENAI_WEBHOOK_SECRET: 'test',
    PILOT_MAIL_FROM: 'test@example.com',
    PILOT_MAIL_TO: 'owner@example.com',
  };
  assert.throws(() => readConfig(env), /RESEND_API_KEY/);
  assert.equal(readConfig(env, { allowQueueOnly: true }).recipient, env.PILOT_MAIL_TO);
  assert.throws(() =>
    readConfig({ ...env, RESEND_API_KEY: 'mock', PILOT_MAIL_TO: 'a@b.com,c@d.com' }),
  );
});

test('private setup blocks forwarded and cross-origin requests and requires a local form token', async () => {
  let updates = 0;
  const server = createLocalPage({
    status: () => ({ mail: false }),
    submit: () => {
      updates++;
    },
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  function run(headers = {}, method = 'GET') {
    return new Promise((resolve, reject) => {
      const req = request(
        {
          hostname: '127.0.0.1',
          port: server.address().port,
          path: '/pilot',
          method,
          headers: { host: '127.0.0.1:3081', ...headers },
        },
        (res) => {
          let body = '';
          res.on('data', (chunk) => {
            body += chunk;
          });
          res.on('end', () => resolve({ code: res.statusCode, data: JSON.parse(body) }));
        },
      );
      req.on('error', reject);
      req.end(method === 'POST' ? '{}' : undefined);
    });
  }
  try {
    assert.equal((await run({ host: 'example.com' })).code, 403);
    assert.equal((await run({ 'x-forwarded-for': '192.0.2.1' })).code, 403);
    const headers = { origin: 'http://127.0.0.1:3081', 'content-type': 'application/json' };
    assert.equal((await run(headers, 'POST')).code, 403);
    headers['x-pilot-token'] = (await run()).data.csrf;
    assert.equal((await run({ ...headers, origin: 'https://example.com' }, 'POST')).code, 403);
    assert.equal((await run(headers, 'POST')).code, 200);
    assert.equal(updates, 1);
  } finally {
    server.close();
  }
});
