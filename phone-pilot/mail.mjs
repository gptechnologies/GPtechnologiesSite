const retryDelays = [15_000, 60_000, 300_000, 900_000];

export function startMailWorker({
  store,
  apiKey,
  from,
  recipient,
  fetcher = fetch,
  log = console.error,
}) {
  if (!recipient || !from || !apiKey) throw new Error('Missing mail configuration');
  let running = null;
  async function deliver() {
    const row = store.pending(Date.now());
    if (!row) return;
    if (Date.now() - row.saved_at >= 23 * 3600_000) {
      // A previous process may have sent this before it could save the result.
      store.failure(row.session_id, 'delivery_window_elapsed', null);
      return;
    }
    let code = 'network_error';
    let retry = true;
    try {
      const response = await fetcher('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + apiKey,
          'Content-Type': 'application/json',
          'Idempotency-Key': 'gp-phone-pilot/' + row.session_id,
        },
        body: JSON.stringify({
          from,
          to: [recipient],
          subject: 'GPTechnologies phone pilot · Callback request',
          text: [
            'Name: ' + row.name,
            'Business: ' + row.business,
            'Confirmed number: ' + row.phone,
            'Reason: ' + row.reason,
          ].join('\n'),
        }),
        signal: AbortSignal.timeout(8_000),
      });
      if (response.ok) {
        const { id } = await response.json();
        if (typeof id === 'string' && id) {
          store.sent(row.session_id, id);
          return;
        }
        code = 'missing_email_id';
      } else {
        code = 'http_' + response.status;
        retry = [408, 429].includes(response.status) || response.status >= 500;
      }
    } catch {
      // The result may be unknown. Reusing the same key prevents a second send.
    }
    const delay = retryDelays[row.attempts];
    const withinProviderWindow = delay && Date.now() + delay - row.saved_at < 23 * 3600_000;
    store.failure(row.session_id, code, retry && withinProviderWindow ? Date.now() + delay : null);
    log('Email attempt did not complete:', code);
  }
  function tick() {
    if (!running) {
      running = deliver()
        .catch(() => log('Email queue could not be read or updated'))
        .finally(() => {
          running = null;
        });
    }
    return running;
  }
  const interval = setInterval(tick, 1500);
  interval.unref();
  return {
    tick,
    async stop() {
      clearInterval(interval);
      await running;
    },
  };
}
