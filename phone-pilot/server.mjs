import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import OpenAI from 'openai';
import { createLiveCalls } from './live.mjs';
import { startMailWorker } from './mail.mjs';
import { openStore } from './store.mjs';

function intSetting(env, key, fallback, min, max) {
  const value = Number(env[key] ?? fallback);
  if (!Number.isInteger(value) || value < min || value > max)
    throw new Error(key + ' must be an integer from ' + min + ' to ' + max);
  return value;
}

export function readConfig(env = process.env, { allowQueueOnly = false } = {}) {
  const required = ['OPENAI_API_KEY', 'OPENAI_WEBHOOK_SECRET', 'PILOT_MAIL_TO', 'PILOT_MAIL_FROM'];
  if (!allowQueueOnly) required.push('RESEND_API_KEY');
  const missing = required.filter((key) => !env[key]?.trim());
  if (missing.length) throw new Error('Missing settings: ' + missing.join(', '));
  for (const key of ['PILOT_MAIL_TO', 'PILOT_MAIL_FROM']) {
    if (!/^[^\s,<>@]+@[^\s,<>@]+\.[^\s,<>@]+$/.test(env[key])) throw new Error('Invalid ' + key);
  }
  return {
    host: env.HOST ?? '127.0.0.1',
    port: intSetting(env, 'PORT', 3080, 1, 65535),
    database: env.PILOT_DB_PATH ?? '.phone-pilot/pilot.sqlite',
    apiKey: env.OPENAI_API_KEY,
    webhookSecret: env.OPENAI_WEBHOOK_SECRET,
    mailKey: env.RESEND_API_KEY,
    from: env.PILOT_MAIL_FROM,
    recipient: env.PILOT_MAIL_TO,
    model: env.OPENAI_LIVE_MODEL ?? 'gpt-live-1.2',
    backendModel: env.OPENAI_BACKEND_MODEL ?? 'gpt-6-luna',
    maxCallSeconds: intSetting(env, 'MAX_CALL_SECONDS', 150, 30, 600),
    maxConcurrent: intSetting(env, 'MAX_CONCURRENT_CALLS', 2, 1, 10),
    maxCallsPerHour: intSetting(env, 'MAX_CALLS_PER_HOUR', 10, 1, 60),
  };
}

export function createWebhookServer({ verify, receive, log = console.error }) {
  return createServer(
    { requestTimeout: 15_000, headersTimeout: 10_000 },
    async (request, response) => {
      const respond = (code, body) => {
        response.writeHead(code, { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain' });
        response.end(body);
      };

      if (request.method === 'GET' && request.url === '/health') return respond(200, 'ok');
      if (request.url !== '/webhooks/openai') return respond(404);
      if (request.method !== 'POST') return respond(405);
      if (request.headers['content-type']?.split(';')[0] !== 'application/json')
        return respond(415);

      const limit = 32 * 1024;
      if (Number(request.headers['content-length']) > limit) {
        request.resume();
        return respond(413);
      }
      let event;
      try {
        const chunks = [];
        let bytes = 0;
        // Keep the request readable long enough to return an HTTP error if it is too large.
        for await (const chunk of request.iterator({ destroyOnReturn: false })) {
          bytes += chunk.length;
          if (bytes > limit) {
            request.resume();
            return respond(413);
          }
          chunks.push(chunk);
        }
        event = await verify(Buffer.concat(chunks).toString('utf8'), request.headers);
      } catch {
        return respond(400);
      }
      try {
        await receive(event);
        return respond(204);
      } catch {
        log('Verified call event could not be handled');
        return respond(503);
      }
    },
  );
}

export async function startPilot(config, onProbe = () => {}) {
  const client = new OpenAI({ apiKey: config.apiKey, webhookSecret: config.webhookSecret });
  const store = openStore(config.database);
  const live = createLiveCalls({ config, store });
  let mail;
  function enableMail(apiKey) {
    mail ??= startMailWorker({ store, apiKey, from: config.from, recipient: config.recipient });
  }
  const server = createWebhookServer({
    verify: (body, headers) => client.webhooks.unwrap(body, headers),
    receive: (event) => (event.type === 'pilot.check' ? onProbe(event.id) : live.receive(event)),
  });
  try {
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(config.port, config.host, resolve);
    });
  } catch (error) {
    store.close();
    throw error;
  }
  if (config.mailKey) enableMail(config.mailKey);
  async function stop() {
    await new Promise((done) => server.close(done));
    await live.close();
    await mail?.stop();
    store.close();
  }
  return { stop, enableMail, report: store.report };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    process.umask(0o077);
    const { stop } = await startPilot(readConfig());
    console.log('GPTechnologies phone pilot is listening');
    process.once('SIGINT', () => void stop());
    process.once('SIGTERM', () => void stop());
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
