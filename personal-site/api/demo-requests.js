import { validate } from '../src/voicemail/validation.js';

// A fixed recipient prevents visitors from choosing where a request goes.
const recipient = 'jmangat@gptechnologies.ai';
const windows = new Map();

export default async function handle(req, res) {
  function respond(status, data = {}) {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(data));
  }
  if (req.method !== 'POST') return respond(405);
  const { RESEND_API_KEY, DEMO_FROM, VITE_DEMO_INTAKE } = process.env;
  if (VITE_DEMO_INTAKE !== 'enabled' || !RESEND_API_KEY || !DEMO_FROM) return respond(503);
  if (!['https://www.gptechnologies.ai', 'https://gptechnologies.ai'].includes(req.headers.origin))
    return respond(403);
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') return respond(415);
  if (Number(req.headers['content-length']) > 8192) return respond(413);
  const key = req.headers['idempotency-key'];
  if (!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(key)) return respond(400);
  const data = req.body;
  if (!data || typeof data !== 'object' || data.website !== '') return respond(400);
  const errors = validate(data);
  if (Object.keys(errors).length) return respond(422, { errors });
  // Best-effort limit per warm function instance, on top of any host limits.
  const ip = req.headers['x-vercel-forwarded-for'] || req.socket.remoteAddress;
  const now = Date.now();
  for (const [address, info] of windows) if (info.until <= now) windows.delete(address);
  const bucket = windows.get(ip) || { until: now + 60000, count: 0 };
  windows.set(ip, bucket);
  if (++bucket.count > 5) return respond(429);

  try {
    const result = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + RESEND_API_KEY,
        'Content-Type': 'application/json',
        'Idempotency-Key': 'gp-demo/' + key,
      },
      body: JSON.stringify({
        from: DEMO_FROM,
        to: [recipient],
        reply_to: data.email.trim(),
        subject: 'Voicemail demo request',
        text: [data.business.trim(), data.email.trim(), data.topic.trim()].join('\n'),
      }),
      signal: AbortSignal.timeout(7000),
    });
    if (!result.ok) return respond(502);
    const { id } = await result.json();
    return id ? respond(201, { status: 'received', id, preview: false }) : respond(502);
  } catch {
    return respond(502);
  }
}
