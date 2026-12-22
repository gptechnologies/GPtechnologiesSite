import { createServer } from 'node:http';
import { createHmac, randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readConfig, startPilot } from './server.mjs';
import { connectNumber, SetupError } from './twilio.mjs';

const origin = 'http://127.0.0.1:3081';
const secret = () => randomBytes(24).toString('hex');

function saveSetting(key, value) {
  const env = readFileSync('.env', 'utf8');
  const pattern = new RegExp('^' + key + '=.*$', 'm');
  const next = pattern.test(env)
    ? env.replace(pattern, () => key + '=' + value)
    : env.trimEnd() + '\n' + key + '=' + value + '\n';
  const temp = '.env.' + secret();
  writeFileSync(temp, next, { mode: 0o600, flag: 'wx' });
  renameSync(temp, '.env');
}

// Prove the public URL reaches this process, without starting a billable session.
export async function probe(url, signingSecret, received) {
  if (!/^https:\/\/[a-z0-9.-]+$/i.test(url)) return false;
  const id = 'check_' + secret();
  const timestamp = String(Math.floor(Date.now() / 1000));
  const body = JSON.stringify({ type: 'pilot.check', id });
  const key = Buffer.from(signingSecret.replace(/^whsec_/, ''), 'base64');
  const signature = createHmac('sha256', key)
    .update([id, timestamp, body].join('.'))
    .digest('base64');
  try {
    const response = await fetch(url + '/webhooks/openai', {
      method: 'POST',
      body,
      redirect: 'error',
      signal: AbortSignal.timeout(6500),
      headers: {
        'Content-Type': 'application/json',
        'webhook-id': id,
        'webhook-timestamp': timestamp,
        'webhook-signature': 'v1,' + signature,
      },
    });
    return response.status === 204 && received() === id;
  } catch {
    return false;
  }
}

export function createLocalPage({ status, submit }) {
  const page = new URL('./setup.html', import.meta.url);
  const csrf = secret();
  let busy = false;
  return createServer({ requestTimeout: 10000, headersTimeout: 8000 }, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'none'; style-src 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; form-action 'none'",
    );
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    function send(code, body = {}, type = 'application/json') {
      res.writeHead(code, { 'Content-Type': type });
      res.end(type === 'application/json' ? JSON.stringify(body) : body);
    }
    if (
      'http://' + req.headers.host !== origin ||
      req.headers['x-forwarded-for'] ||
      req.headers['cf-connecting-ip'] ||
      req.headers['sec-fetch-site'] === 'cross-site'
    )
      return send(403);
    if (req.method === 'GET' && req.url === '/')
      return send(200, readFileSync(page), 'text/html; charset=utf-8');
    if (req.method === 'GET' && req.url === '/setup.js')
      return send(200, readFileSync(new URL('./setup.js', import.meta.url)), 'text/javascript');
    if (req.url !== '/pilot') return send(404);
    if (req.method === 'GET') return send(200, { ...status(), csrf });
    if (
      req.method !== 'POST' ||
      req.headers.origin !== origin ||
      req.headers['x-pilot-token'] !== csrf ||
      req.headers['content-type'] !== 'application/json'
    )
      return send(403);
    if (busy) return send(409, { error: 'Setup is already in progress.' });
    busy = true;
    try {
      let body = '';
      for await (const chunk of req.iterator({ destroyOnReturn: false })) {
        body += chunk.toString();
        if (body.length > 4096) {
          req.resume();
          return send(413);
        }
      }
      const data = JSON.parse(body);
      await submit(data);
      send(200, { ...status(), csrf });
    } catch (error) {
      send(400, {
        error:
          error instanceof SetupError
            ? error.message
            : 'Setup could not finish. Check your connection and try again. No number will be purchased.',
      });
    } finally {
      busy = false;
    }
  });
}

async function main() {
  process.umask(0o077);
  const config = readConfig(process.env, { allowQueueOnly: true });
  const project = process.env.OPENAI_PROJECT_ID;
  if (config.host !== '127.0.0.1' || config.port === 3081 || !/^proj_[\w-]+$/.test(project ?? ''))
    throw new SetupError('Use HOST=127.0.0.1, port 3080 and the pilot OPENAI_PROJECT_ID in .env.');
  let lastProbe;
  const pilot = await startPilot(config, (id) => {
    lastProbe = id;
  });
  let url = process.env.PILOT_PUBLIC_URL;
  let tunnel;
  let needsUpdate = false;
  let number = process.env.PILOT_CONNECTED_NUMBER || '';
  let mail = Boolean(config.mailKey);
  let network = 'Checking the call connection…';
  const verify = () => probe(url, config.webhookSecret, () => lastProbe);
  async function check() {
    if (!(await verify()))
      throw new SetupError('The tunnel is offline. Restart the pilot to reconnect.');
    for (const model of [config.model, config.backendModel]) {
      const response = await fetch(
        'https://api.openai.com/v1/models/' + encodeURIComponent(model),
        {
          headers: { Authorization: 'Bearer ' + config.apiKey },
          signal: AbortSignal.timeout(8000),
          redirect: 'error',
        },
      );
      if (!response.ok)
        throw new SetupError(
          'OpenAI could not verify ' +
            model +
            ' (' +
            response.status +
            '). Check the pilot key, expiry and model read permission in .env.',
        );
    }
  }
  const page = createLocalPage({
    status: () => ({
      network,
      number,
      mail,
      update: needsUpdate ? { url: url + '/webhooks/openai', project } : null,
      calls: pilot.report().slice(0, 5),
    }),
    submit: async (data) => {
      if (data.action === 'mail') {
        if (mail || typeof data.key !== 'string' || !/^re_[\w-]{10,200}$/.test(data.key))
          throw new SetupError('Enter a Resend sending key that starts with re_.');
        saveSetting('RESEND_API_KEY', data.key);
        pilot.enableMail(data.key);
        mail = true;
        return;
      }
      if (data.action === 'updated' && needsUpdate) {
        if (!(await verify()))
          throw new SetupError('Tunnel is still connecting. Try again in a moment.');
        saveSetting('PILOT_PUBLIC_URL', url);
        needsUpdate = false;
      } else if (!['connect', 'check'].includes(data.action) || needsUpdate) {
        throw new SetupError('Finish the webhook update first.');
      }
      await check();
      network = '';
      if (data.action === 'connect') {
        if (data.dedicated !== true || number)
          throw new SetupError('Use an unused, dedicated test number.');
        number = await connectNumber({ ...data, project });
        saveSetting('PILOT_CONNECTED_NUMBER', number);
      }
    },
  });
  function stop() {
    page.close();
    tunnel?.kill();
    void pilot.stop();
  }
  page.once('error', () => {
    console.error('Local setup port 3081 is in use.');
    stop();
    process.exitCode = 1;
  });
  page.listen(3081, '127.0.0.1', () => console.log('Private phone setup: ' + origin));
  process.once('SIGTERM', stop);
  process.once('SIGINT', stop);
  async function refresh() {
    try {
      await check();
      network = '';
    } catch (e) {
      network = e instanceof SetupError ? e.message : 'Check your network and retry.';
    }
  }
  if ((await verify()) || (await verify())) return refresh();
  if (url && !/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(url)) return refresh();
  const binary = existsSync('.phone-pilot/cloudflared')
    ? './.phone-pilot/cloudflared'
    : 'cloudflared';
  tunnel = spawn(
    binary,
    [
      'tunnel',
      '--no-autoupdate',
      '--protocol',
      'http2',
      '--url',
      'http://127.0.0.1:' + config.port,
    ],
    {
      stdio: ['ignore', 'ignore', 'pipe'],
      env: { PATH: process.env.PATH, HOME: process.env.HOME },
    },
  );
  tunnel.once('error', () => {
    network = 'Install cloudflared and restart the pilot.';
  });
  tunnel.once('exit', () => {
    network = 'Tunnel closed. Restart the pilot to reconnect.';
  });
  let output = '';
  tunnel.stderr.on('data', (chunk) => {
    output = (output + chunk).slice(-4096);
    const found = output.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/);
    if (!found || url === found[0]) return;
    url = found[0];
    needsUpdate = true;
    network = 'Update the webhook for this new tunnel.';
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(
      error.code === 'EADDRINUSE'
        ? 'Pilot port already in use. Check the existing session.'
        : error.message,
    );
    process.exitCode = 1;
  });
}
