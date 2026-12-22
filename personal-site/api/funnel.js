// Only fixed labels go to the host's function logs. Never log the request body.
const steps = new Set([
  'sample_played',
  'sample_finished',
  'voicemail_played',
  'pricing_seen',
  'calculator_opened',
  'demo_opened',
  'email_draft_requested',
  'request_accepted',
  'address_copied',
]);

export default function handle(req, res) {
  if (
    req.method !== 'POST' ||
    req.headers['sec-fetch-site'] !== 'same-origin' ||
    !req.headers['content-type']?.startsWith('application/json') ||
    !steps.has(req.body?.step)
  ) {
    res.writeHead(400);
  } else {
    console.info('voicemail-funnel', req.body.step);
    res.writeHead(204);
  }
  res.end();
}
