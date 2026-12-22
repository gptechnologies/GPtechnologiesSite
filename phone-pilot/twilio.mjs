import { createHash } from 'node:crypto';

export class SetupError extends Error {}

export function normalizeNumber(value) {
  let number = String(value).replace(/[ ().-]/g, '');
  if (/^\d{10}$/.test(number)) number = '+1' + number;
  if (/^1\d{10}$/.test(number)) number = '+' + number;
  if (!/^\+[1-9]\d{7,14}$/.test(number))
    throw new SetupError('Enter a phone number including the country code, such as +12025550142.');
  return number;
}

const trunks = 'https://trunking.twilio.com/v1/Trunks';
const demoRoute = /^https?:\/\/demo\.twilio\.com\/welcome\/voice\/?$/i;

// This routine can attach an already-owned, unused number. It cannot purchase a number.
export async function connectNumber({ account, token, number, project }, fetcher = fetch) {
  if (!/^AC[0-9a-f]{32}$/i.test(account) || !/^[a-z0-9]{32}$/i.test(token))
    throw new SetupError('Check your Twilio Account SID and Auth Token in the Twilio console.');
  if (!/^proj_[A-Za-z0-9_-]+$/.test(project ?? ''))
    throw new SetupError('Set OPENAI_PROJECT_ID to the pilot project in .env.');
  number = normalizeNumber(number);
  const authorization = 'Basic ' + Buffer.from(account + ':' + token).toString('base64');
  const marker = createHash('sha256')
    .update(project + number)
    .digest('hex')
    .slice(0, 16);
  const name = 'GPTechnologies Phone Pilot ' + marker;
  const uri = 'sip:' + project + '@sip.api.openai.com;transport=tls';

  async function request(url, fields) {
    const response = await fetcher(url, {
      method: fields ? 'POST' : 'GET',
      headers: { Authorization: authorization },
      body: fields ? new URLSearchParams(fields) : undefined,
      redirect: 'error',
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      const code = Number.isInteger(error?.code) ? error.code : response.status;
      const reason =
        response.status === 401
          ? 'Check your Account SID and Auth Token.'
          : 'Check that the account supports Elastic SIP Trunking, then retry.';
      throw new SetupError('Twilio returned error ' + code + '. ' + reason);
    }
    return response.json();
  }

  async function list(url, key) {
    const data = await request(url + '?PageSize=100');
    if (data.meta?.next_page_url || !Array.isArray(data[key]))
      throw new SetupError('Could not safely verify all Twilio routes. Check the trunk in Twilio.');
    return data[key];
  }

  async function lookup() {
    const url =
      'https://api.twilio.com/2010-04-01/Accounts/' +
      account +
      '/IncomingPhoneNumbers.json?PhoneNumber=' +
      encodeURIComponent(number);
    const data = await request(url);
    const phone = data.incoming_phone_numbers?.find((row) => row.phone_number === number);
    if (!phone || phone.account_sid !== account || !/^PN[a-f0-9]{32}$/i.test(phone.sid))
      throw new SetupError(
        'This Twilio account does not own that number. Use a dedicated Twilio test number.',
      );
    if (!(phone.capabilities?.voice ?? phone.capabilities?.Voice))
      throw new SetupError('Choose a Twilio number with voice calling enabled.');
    if (
      phone.voice_application_sid ||
      phone.voice_fallback_url ||
      phone.status_callback ||
      (phone.voice_url && !demoRoute.test(phone.voice_url))
    )
      throw new SetupError(
        'This number already has a custom voice route. Use an unused test number.',
      );
    return phone;
  }

  const phone = await lookup();
  const matches = (await list(trunks, 'trunks')).filter((t) => t.friendly_name === name);
  if (matches.length > 1 || (phone.trunk_sid && phone.trunk_sid !== matches[0]?.sid))
    throw new SetupError('There is a conflicting SIP trunk. Choose an unused number.');
  const trunk = matches[0] ?? (await request(trunks, { FriendlyName: name, Secure: 'true' }));
  if (
    trunk.account_sid !== account ||
    !/^TK[a-f0-9]{32}$/i.test(trunk.sid) ||
    trunk.secure !== true ||
    trunk.recording?.mode !== 'do-not-record' ||
    trunk.disaster_recovery_url
  )
    throw new SetupError('Could not verify secure trunking with recording and fallback disabled.');
  const base = trunks + '/' + trunk.sid;
  const linked = await list(base + '/PhoneNumbers', 'phone_numbers');
  if (linked.some((row) => row.sid !== phone.sid))
    throw new SetupError('The pilot trunk has another number attached. No routing changed.');
  const origins = () => list(base + '/OriginationUrls', 'origination_urls');
  let routes = await origins();
  if (!routes.length && !linked.length && !phone.trunk_sid) {
    await request(base + '/OriginationUrls', {
      FriendlyName: 'OpenAI Live',
      SipUrl: uri,
      Weight: '1',
      Priority: '1',
      Enabled: 'true',
    });
    routes = await origins();
  }
  if (routes.length !== 1 || routes[0].sip_url !== uri || routes[0].enabled !== true)
    throw new SetupError(
      'The pilot trunk does not have exactly one enabled route to this OpenAI project.',
    );
  if (!phone.trunk_sid) {
    const current = await lookup();
    if (current.sid !== phone.sid || current.trunk_sid || linked.length)
      throw new SetupError('The routing changed during setup. Check the number and retry.');
    await request(base + '/PhoneNumbers', { PhoneNumberSid: phone.sid });
  }
  if ((await lookup()).trunk_sid !== trunk.sid)
    throw new SetupError('Twilio has not confirmed the new route yet. Retry in a moment.');
  return number;
}
