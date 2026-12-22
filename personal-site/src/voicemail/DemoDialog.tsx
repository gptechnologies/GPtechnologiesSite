import { mark } from './funnel';
import { demoEmail, localIntake } from './config';
import { Personalize } from './Personalize';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Icon } from './Icon';
import { validate } from './validation.js';

type Fields = Record<string, string>;
export function DemoDialog({
  source,
  scenario,
  close,
}: {
  source: string;
  scenario: string;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const attempt = useRef({ body: '', key: '' });
  const [errors, setErrors] = useState<Fields>({});
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState('');
  const [draft, setDraft] = useState('');
  const [copied, setCopied] = useState('');
  const [preview, setPreview] = useState(source === 'personalize');
  const [business, setBusiness] = useState('');
  const [phone, setPhone] = useState('');
  const local = localIntake;
  const [direct, setDirect] = useState(
    local || (import.meta.env.PROD && import.meta.env.VITE_DEMO_INTAKE === 'enabled'),
  );

  useEffect(() => {
    const el = dialog.current!;
    const opener = document.activeElement;
    el.showModal();

    return () => {
      el.close();
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    dialog.current?.querySelector<HTMLElement>('#dialog-title')?.focus();
    if (!preview) mark('demo_opened');
  }, [preview]);

  function compose() {
    mark('email_draft_requested');
    const message = [
      'Hi Jai,',
      'I’d like to try a voicemail demo' + (business.trim() ? ' for ' + business.trim() : '') + '.',
      phone.trim() ? 'Please call me at ' + phone.trim() + '.' : 'Please email me to set up a time.',
    ].join('\n\n');
    setDraft(message);
    setCopied('');
    location.href =
      'mailto:' + demoEmail + '?subject=Voicemail%20demo&body=' + encodeURIComponent(message);
  }

  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      if (value === demoEmail) mark('address_copied');
      setCopied(value);
    } catch {
      window.prompt('Copy this text', value);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form)) as Fields;
    const topic = phone.trim() ? 'Please call me at ' + phone.trim() : 'Please reply by email.';
    const issues = direct ? validate({ business, email: fields.email, topic }) : {};
    if (phone.trim() && (!/^[+\d(). -]+$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g, ''))))
      issues.phone = 'Check the phone number, including the area code.';
    setErrors(issues);
    const invalid = Object.keys(issues)[0];
    if (invalid) {
      (form.elements.namedItem(invalid) as HTMLElement).focus();
      return;
    }
    if (!direct) return compose();
    const body = JSON.stringify({
      business,
      email: fields.email,
      topic,
      website: fields.website,
      source,
      scenario,
    });
    if (attempt.current.body !== body) attempt.current = { body, key: crypto.randomUUID() };
    setBusy(true);
    try {
      const response = await fetch('/api/demo-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': attempt.current.key },
        body,
        signal: AbortSignal.timeout(10000),
      });
      if (response.status === 429) {
        setErrors({ form: 'Please wait a minute or email me directly.' });
        return;
      }
      const data = await response.json();
      if (response.status === 422 && data.errors) {
        setErrors(data.errors);
        return;
      }
      if (!response.ok || !data.id || data.status !== 'received' || data.preview !== local)
        throw new Error();
      mark('request_accepted');
      setSaved(data.id);
    } catch {
      if (!local) setDirect(false);
      setErrors({
        form: local
          ? 'Check the local server and try again.'
          : 'I couldn’t confirm your request. Please send it by email instead.',
      });
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target !== dialog.current) return;
        const r = e.currentTarget.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
          close();
      }}
    >
      <button className="close" aria-label="Close dialog" onClick={close}>
        <Icon name="x" />
      </button>
      <div className="label">GPTechnologies</div>
      {preview ? (
        <Personalize
          scenario={scenario}
          onDemo={(name) => {
            setBusiness(name);
            setPreview(false);
          }}
        />
      ) : (
        <>
          <h2 tabIndex={-1} id="dialog-title">
            {saved ? (local ? 'Test request saved' : 'Thanks for reaching out.') : 'Your 10‑minute demo'}
          </h2>
          {saved ? (
            <div role="status">
              <p>
                {local
                  ? 'Saved on this computer only. No email or text was sent.'
                  : 'I’ll be in touch to set up a time to walk through a missed call at your business.'}
              </p>
              <button className="solid" onClick={close} autoFocus>
                Done
              </button>
              {local && <small>Request ID {saved}</small>}
            </div>
          ) : (
            <form
              noValidate
              onSubmit={submit}
              onInput={(e) => {
                setDraft('');
                const { name } = e.target as HTMLInputElement;
                if (errors[name] || errors.form) setErrors({ ...errors, [name]: '', form: '' });
              }}
            >
              <p>
                I’m Jai. I’ll show you what a caller would hear and check if your phone line works with
                the service.
              </p>
              <label>
                Business name {!direct && <small>Optional</small>}
                <input
                  required={direct}
                  name="business"
                  readOnly={busy}
                  value={business}
                  onChange={(e) => setBusiness(e.target.value)}
                  autoComplete="organization"
                  placeholder="Oak Plumbing"
                  maxLength={100}
                  aria-invalid={!!errors.business}
                  aria-describedby="business-error"
                />
              </label>
              <span className="feedback" id="business-error" role="alert">
                {errors.business}
              </span>
              {direct && (
                <>
                  <label>
                    Email
                    <input
                      type="email"
                      name="email"
                      readOnly={busy}
                      autoComplete="email"
                      placeholder="you@example.com"
                      required
                      maxLength={254}
                      aria-invalid={!!errors.email}
                      aria-describedby="email-error"
                    />
                  </label>
                  <span className="feedback" id="email-error" role="alert">
                    {errors.email}
                  </span>
                </>
              )}
              <label>
                Call me at <small>Optional</small>
                <input
                  name="phone"
                  type="tel"
                  readOnly={busy}
                  autoComplete="tel"
                  maxLength={28}
                  placeholder="(518) 555-0123"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  aria-invalid={!!errors.phone}
                  aria-describedby="phone-error"
                />
              </label>
              <span className="feedback" id="phone-error" role="alert">
                {errors.phone}
              </span>
              <label className="trap" aria-hidden="true">
                Leave empty
                <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
              <p className="privacy">
                {local
                  ? 'Local preview. Use test details only.'
                  : direct
                    ? 'I’ll use these details to arrange your demo.'
                    : 'We’ll open a draft. Just tap Send in your email app.'}{' '}
                <a href="/voicemail-privacy.html" target="_blank" rel="noopener">
                  Privacy
                </a>
              </p>
              {errors.form && (
                <p className="feedback warning" role="alert">
                  {errors.form}
                </p>
              )}
              <button className="solid" type="submit" disabled={busy}>
                {busy ? 'Sending…' : direct ? 'Request my demo' : 'Email Jai for a demo'}
              </button>
              {!local && (
                <div className="contact-options">
                  {draft && (
                    <p role="status">
                      No email app? Copy the address and message into your usual email.
                    </p>
                  )}
                  <a href={'mailto:' + demoEmail}>{demoEmail}</a>
                  <button type="button" onClick={() => copy(demoEmail)}>
                    {copied === demoEmail ? 'Copied' : 'Copy'}
                  </button>
                  {draft && (
                    <button type="button" className="edit" onClick={() => copy(draft)}>
                      {copied === draft ? 'Copied' : 'Copy message'}
                    </button>
                  )}
                </div>
              )}
            </form>
          )}
        </>
      )}
    </dialog>
  );
}
