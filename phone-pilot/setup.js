const el = (id) => document.getElementById(id);
let csrf,
  busy = false;
function render(state) {
  csrf = state.csrf;
  el('network').textContent = state.network || '✓ OpenAI models and signed webhook checked';
  el('network').classList.toggle('good', !state.network);
  el('update').hidden = !state.update;
  el('retry').hidden = !!state.update || !state.network;
  if (state.update) {
    el('webhook').textContent = state.update.url;
    el('openai').href =
      'https://platform.openai.com/settings/' + state.update.project + '/webhooks';
  }
  el('dial').hidden = !state.number;
  el('connect').hidden = !!state.number || !!state.update;
  el('twilio').querySelector('button').disabled = !!state.network || busy;
  if (state.number) {
    el('dialTitle').textContent = state.network ? 'Your test number' : 'Call your test number';
    el('number').href = 'tel:' + state.number;
    el('number').textContent = state.number;
  }
  el('mail').hidden = state.mail;
  el('mailStatus').textContent = state.mail
    ? 'Resend key saved. Check your inbox after a confirmed callback.'
    : 'Callback requests are saved locally. Email is off.';
  const items = state.calls.map((row) => {
    const item = document.createElement('li');
    const delivery = {
      sent: 'Resend accepted',
      pending: 'Email queued',
      failed: 'Email failed',
      none: 'No callback',
    };
    const when = new Date(row.received_at).toLocaleTimeString();
    item.textContent = [
      when,
      row.outcome?.replaceAll('_', ' ') || 'Call started',
      row.confirmed_last_four && 'Callback ending in ' + row.confirmed_last_four,
      delivery[row.email],
      row.error_code,
    ]
      .filter(Boolean)
      .join(' · ');
    return item;
  });
  el('calls').replaceChildren(...items);
  if (!items.length) el('calls').textContent = 'Waiting for your first call.';
}

async function refresh() {
  if (busy) return;
  try {
    const response = await fetch('/pilot');
    if (!response.ok) throw new Error();
    const data = await response.json();
    if (!busy) render(data);
  } catch {
    el('network').textContent = 'Local service stopped. Restart the phone pilot on this Mac.';
    el('twilio').querySelector('button').disabled = true;
  }
}
async function submit(action, button, fields = {}) {
  if (busy) return;
  busy = true;
  el('error').textContent = '';
  const label = button.textContent;
  button.disabled = true;
  button.textContent = 'Checking…';
  try {
    const response = await fetch('/pilot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Pilot-Token': csrf },
      body: JSON.stringify({ action, ...fields }),
    });
    const state = await response.json();
    if (!response.ok) el('error').textContent = state.error || 'Reload this page and try again.';
    else {
      render(state);
      button.form?.reset();
    }
  } catch {
    el('error').textContent = 'Connection interrupted. Check the pilot and try again.';
  } finally {
    button.textContent = label;
    button.disabled = false;
    busy = false;
    await refresh();
  }
}
for (const [id, action] of [
  ['twilio', 'connect'],
  ['resend', 'mail'],
]) {
  el(id).onsubmit = (event) => {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.target));
    for (const name of Object.keys(fields)) fields[name] = fields[name].trim();
    fields.dedicated = fields.dedicated === 'on';
    event.target.querySelector('input[type=password]').value = '';
    void submit(action, event.target.querySelector('button'), fields);
  };
}
el('updated').onclick = () => submit('updated', el('updated'));
el('retry').onclick = () => submit('check', el('retry'));
void refresh();
setInterval(refresh, 5000);
