/// <reference types="vite/client" />

// Count milestones once per page. No identifiers, form inputs or calculator values.
type Step =
  | 'sample_played'
  | 'sample_finished'
  | 'voicemail_played'
  | 'pricing_seen'
  | 'calculator_opened'
  | 'demo_opened'
  | 'email_draft_requested'
  | 'request_accepted'
  | 'address_copied';
const seen = new Set<Step>();

export function mark(step: Step) {
  if (
    !import.meta.env.PROD ||
    location.hostname !== 'www.gptechnologies.ai' ||
    seen.has(step) ||
    navigator.doNotTrack === '1' ||
    ('globalPrivacyControl' in navigator && navigator.globalPrivacyControl)
  )
    return;
  seen.add(step);
  void fetch('/api/funnel', {
    method: 'POST',
    body: JSON.stringify({ step }),
    headers: { 'Content-Type': 'application/json' },
    keepalive: true,
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
  }).catch(() => {});
}
