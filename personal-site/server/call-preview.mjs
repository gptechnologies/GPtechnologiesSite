// Offline end-of-call fixtures only. No provider credentials or real destinations.
import { examples } from '../src/voicemail/examples.ts';

const profiles = examples.map(({ id, shop }) => ({
  business: id,
  shop,
  route: 'demo-line-' + id,
  assistant: 'demo-assistant-' + id,
  recipient: 'preview-inbox-' + id,
  verified: true,
  timezone: 'America/New_York',
}));

export function fixture(id) {
  const profile = profiles.find((p) => p.business === id);
  const sample = examples.find((p) => p.id === id);
  if (!profile) throw Error('Choose auto, home or salon.');
  return {
    route: profile.route,
    assistant: profile.assistant,
    callId: 'fictional-call-' + id,
    endedAt: '2026-05-06T13:15:00Z',
    summary: {
      schemaVersion: 1,
      disposition: 'new_inquiry',
      callerName: sample.person,
      callbackNumber: '+1' + sample.number.replace(/\D/g, ''),
      numberSource: 'caller_confirmed',
      callbackRequested: true,
      request: sample.need,
      preferredCallback: sample.time,
      requestedAppointment: id === 'salon' ? 'Friday afternoon' : null,
      needsReview: false,
    },
  };
}

const dispositions = ['new_inquiry', 'existing_customer', 'faq_only', 'spam', 'incomplete', 'other'];
function safeText(value, max) {
  if (typeof value !== 'string' || value.length > max) return null;
  return (
    value
      .replace(/\S*(?:https?:\/\/|www\.|\.[a-z]{2,}\b)\S*/gi, '[link removed]')
      .replace(/\s+/g, ' ')
      .trim() || null
  );
}
function classify(s) {
  if (
    !s ||
    s.schemaVersion !== 1 ||
    !dispositions.includes(s.disposition) ||
    typeof s.callbackRequested !== 'boolean' ||
    s.needsReview !== false
  )
    return { status: 'review' };
  if (!s.callbackRequested && ['spam', 'faq_only'].includes(s.disposition))
    return { status: 'no_callback' };
  const name = safeText(s.callerName, 80);
  const request = safeText(s.request, 250);
  const time = safeText(s.preferredCallback, 100);
  const appointment = safeText(s.requestedAppointment, 100);
  if (
    !s.callbackRequested ||
    !['new_inquiry', 'existing_customer'].includes(s.disposition) ||
    s.numberSource !== 'caller_confirmed' ||
    typeof s.callbackNumber !== 'string' ||
    !/^\+[1-9]\d{7,14}$/.test(s.callbackNumber) ||
    !name ||
    !request ||
    !time ||
    (s.requestedAppointment !== null && !appointment)
  )
    return { status: 'review' };
  return { status: 'callback', name, request, time, appointment, phone: s.callbackNumber };
}

export function createSimulation(routes = profiles) {
  const calls = new Map();
  const inboxes = new Map();
  return {
    record({ route, assistant, callId, endedAt, summary }) {
      const profile = routes.find((p) => p.route === route && p.assistant === assistant);
      if (!profile?.verified || !profile.recipient || !callId || !Number.isFinite(Date.parse(endedAt)))
        return 'quarantined';
      if (calls.has(callId)) return calls.get(callId) === profile.business ? 'duplicate' : 'quarantined';
      calls.set(callId, profile.business);
      const result = classify(summary);
      if (result.status === 'no_callback') return result.status;
      const lines =
        result.status === 'callback'
          ? [
              profile.shop + ' · Callback requested',
              result.name + ' · ' + result.phone,
              result.request,
              result.appointment ? 'Requested appointment (unconfirmed) — ' + result.appointment : null,
              'Best time to call back — ' + result.time,
            ]
          : [profile.shop + ' · Incomplete call. Review needed.'];
      const inbox = inboxes.get(profile.recipient) ?? [];
      inbox.push({
        callId,
        endedAt,
        timezone: profile.timezone,
        message: lines.filter(Boolean).join('\n'),
      });
      inboxes.set(profile.recipient, inbox);
      return result.status;
    },
    inbox(recipient) {
      return structuredClone(inboxes.get(recipient) ?? []);
    },
  };
}
if (import.meta.main) {
  const id = process.argv[2] || 'auto';
  const simulation = createSimulation();
  console.log('OFFLINE SIMULATION · No call placed or message sent.');
  console.log(simulation.record(fixture(id)));
  console.log(simulation.inbox('preview-inbox-' + id));
}
