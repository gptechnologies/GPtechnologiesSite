import WebSocket from 'ws';
import { sessionConfig, validateCallback } from './agent.mjs';

const closeReasons = new Set([
  'close_requested',
  'expired',
  'content',
  'remote_hangup',
  'connection_lost',
]);

export function createLiveCalls({
  config,
  store,
  fetcher = fetch,
  connect = (url, options) => new WebSocket(url, options),
  log = console.error,
}) {
  const active = new Map();
  const authorization = 'Bearer ' + config.apiKey;

  async function control(id, action, payload) {
    return fetcher('https://api.openai.com/v1/live/sessions/' + encodeURIComponent(id) + '/' + action, {
      method: 'POST',
      headers: { Authorization: authorization, 'Content-Type': 'application/json' },
      body: payload ? JSON.stringify(payload) : undefined,
      signal: AbortSignal.timeout(4500),
    });
  }

  async function hangup(id) {
    try {
      const result = await control(id, 'hangup');
      if (!result.ok && ![404, 409].includes(result.status)) log('Live hangup returned', result.status);
    } catch {
      log('Live hangup could not be confirmed');
    }
  }

  function attach(id, call) {
    const socket = connect(
      'wss://api.openai.com/v1/live/sessions/' + encodeURIComponent(id) + '/attach',
      {
        headers: { Authorization: authorization },
        handshakeTimeout: 4500,
        maxPayload: 256 * 1024,
      },
    );
    const responses = new Map();
    const processed = new Set();
    let finalized = false;
    let closing = false;
    let finishTimer;
    let settle;
    const finished = new Promise((resolve) => {
      settle = resolve;
    });

    function finish(reason, usage = null) {
      if (finalized) return;
      finalized = true;
      clearTimeout(deadline);
      clearTimeout(finishTimer);
      active.delete(id);
      socket.close();
      try {
        store.finish(id, reason, usage, Date.now());
      } catch {
        log('Call outcome could not be saved');
      }
      settle();
    }

    async function end(outcome) {
      if (!closing && !finalized) {
        closing = true;
        await hangup(id);
        if (!finalized) finishTimer = setTimeout(() => finish(outcome), 2500);
      }
      return finished;
    }

    const deadline = setTimeout(() => void end('time_limit_unconfirmed'), config.maxCallSeconds * 1000);
    call.end = end;

    function runTool(item) {
      if (
        item.name !== 'save_callback' ||
        typeof item.arguments !== 'string' ||
        item.arguments.length > 2500
      )
        return { status: 'invalid_callback' };
      let details;
      try {
        details = validateCallback(JSON.parse(item.arguments));
      } catch {
        return { status: 'invalid_callback' };
      }
      if (!details) return { status: 'invalid_callback' };
      try {
        return { status: store.save(id, item.call_id, details, Date.now()) };
      } catch {
        log('Callback could not be saved');
        return { status: 'save_failed' };
      }
    }

    function onResponse(message) {
      const event = message.event;
      const delegation = message.delegation_id;
      if (!event || !delegation) return;
      if (event.type === 'response.created') {
        responses.set(delegation, { id: event.response?.id, calls: new Map() });
        return;
      }
      const response = responses.get(delegation);
      if (!response) return;
      if (event.type === 'response.output_item.done' && event.item?.type === 'function_call') {
        if (typeof event.item.call_id === 'string' && event.item.status !== 'incomplete')
          response.calls.set(event.item.call_id, event.item);
        return;
      }
      if (['response.failed', 'response.incomplete'].includes(event.type)) {
        if (response.id === event.response?.id) responses.delete(delegation);
        return;
      }
      if (event.type !== 'response.completed' || response.id !== event.response?.id) return;

      responses.delete(delegation);
      let submitted = false;
      for (const [callId, item] of response.calls) {
        if (processed.has(callId)) continue;
        processed.add(callId);
        socket.send(
          JSON.stringify({
            type: 'response.item.create',
            item: {
              type: 'function_call_output',
              call_id: callId,
              output: JSON.stringify(runTool(item)),
            },
          }),
        );
        submitted = true;
      }
      if (submitted) socket.send(JSON.stringify({ type: 'response.create' }));
    }

    socket.on('message', (raw) => {
      try {
        const message = JSON.parse(raw.toString());
        if (message.type === 'session.closed') {
          const seconds = message.usage?.seconds;
          const usage = Number.isFinite(seconds) && seconds >= 0 ? Math.round(seconds * 1000) : null;
          finish(closeReasons.has(message.reason) ? message.reason : 'closed', usage);
        } else if (message.type === 'session.output_transcript.delta') {
          if (!call.speechSeen) {
            store.speech(id, Date.now());
            call.speechSeen = true;
          }
        } else if (message.type === 'response.event' && !closing) {
          onResponse(message);
        } else if (message.type === 'transport.failed') {
          void end('transport_failed');
        } else if (message.type === 'error') {
          log('Live reported a session or command error');
        }
      } catch {
        log('An event on the Live call could not be handled');
      }
    });
    socket.on('error', () => void end('sideband_error'));
    socket.on('close', () => {
      if (!finalized) void end('sideband_closed_unconfirmed');
    });
  }

  async function receive(event) {
    if (event.type !== 'live.transport.incoming' || event.data?.type !== 'sip') return;
    const id = event.data.session_id;
    if (typeof id !== 'string' || !/^live_[A-Za-z0-9_-]{1,150}$/.test(id)) return;
    const now = Date.now();
    if (!store.claim(id, now)) return;

    if (
      active.size >= config.maxConcurrent ||
      store.recentCount(now - 3600_000) >= config.maxCallsPerHour
    ) {
      try {
        const response = await control(id, 'reject', { status_code: 486 });
        store.finish(id, response.ok ? 'pilot_limit' : 'reject_unconfirmed', null, Date.now());
      } catch {
        store.finish(id, 'reject_unconfirmed', null, Date.now());
      }
      return;
    }

    const call = {};
    active.set(id, call);
    try {
      // Count attempts conservatively even if the provider response is lost.
      store.accepted(id, Date.now());
      const response = await control(id, 'accept', { session: sessionConfig(config) });
      if (!response.ok) {
        log('Live accept returned', response.status);
        store.finish(id, 'accept_http_' + response.status, null, Date.now());
        active.delete(id);
        return;
      }
      attach(id, call);
    } catch {
      await hangup(id);
      try {
        store.finish(id, 'setup_unconfirmed', null, Date.now());
      } finally {
        active.delete(id);
      }
    }
  }

  return {
    receive,
    close: () => Promise.all([...active.values()].map((call) => call.end?.('shutdown_unconfirmed'))),
  };
}
