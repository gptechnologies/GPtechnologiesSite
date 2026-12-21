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
  const [copied, setCopied] = useState(false);
  const local = localIntake;

  useEffect(() => {
    const el = dialog.current!;
    const opener = document.activeElement;
    el.showModal();
    el.querySelector('input')?.focus();
    return () => {
      el.close();
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form)) as Fields;
    const { business, email, topic } = fields;
    const issues = validate({ business, email, topic });
    setErrors(issues);
    const invalid = Object.keys(issues)[0];
    if (invalid) {
      (form.elements.namedItem(invalid) as HTMLElement).focus();
      return;
    }
    if (!local) {
      const details = [
        'I’d like an AI voicemail demo for ' + business.trim() + '.',
        'Contact me at ' + email.trim() + '.',
        topic.trim(),
      ].filter(Boolean);
      setDraft(details.join('\n\n'));
      setCopied(false);
      location.href =
        'mailto:' +
        demoEmail +
        '?subject=' +
        encodeURIComponent('AI voicemail demo request') +
        '&body=' +
        encodeURIComponent(details.join('\n\n'));
      return;
    }
    const body = JSON.stringify({ ...fields, source, scenario });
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
        setErrors({ form: `Please try again in ${response.headers.get('Retry-After') || 60} seconds.` });
        return;
      }
      const data = await response.json();
      if (response.status === 422 && data.errors) {
        setErrors(data.errors);
        return;
      }
      if (!response.ok || !data.id || data.status !== 'received' || !data.preview) throw new Error();
      setSaved(data.id);
    } catch {
      setErrors({ form: 'Couldn’t confirm your request. Check the local server and try again.' });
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
      {source === 'personalize' ? (
        <Personalize scenario={scenario} />
      ) : (
        <>
          <h2 id="dialog-title">{saved ? 'Test request saved' : 'Your custom demo'}</h2>
          {saved ? (
            <div role="status">
              <p>Saved on this computer only. No email or text was sent.</p>
              <button className="solid" onClick={close} autoFocus>
                Done
              </button>
              <small>Request ID {saved}</small>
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
              <p>What should your assistant know about your business?</p>
              <label>
                Business name
                <input
                  required
                  name="business"
                  readOnly={busy}
                  autoComplete="organization"
                  placeholder="Hudson Auto Repair"
                  maxLength={100}
                  aria-invalid={!!errors.business}
                  aria-describedby="business-error"
                />
              </label>
              <span className="feedback" id="business-error" role="alert">
                {errors.business}
              </span>
              <label>
                Work email
                <input
                  type="email"
                  name="email"
                  readOnly={busy}
                  autoComplete="email"
                  placeholder="you@company.com"
                  required
                  maxLength={254}
                  aria-invalid={!!errors.email}
                  aria-describedby="email-error"
                />
              </label>
              <span className="feedback" id="email-error" role="alert">
                {errors.email}
              </span>
              <label>
                What do people call about? <small>Optional</small>
                <textarea
                  name="topic"
                  readOnly={busy}
                  rows={3}
                  placeholder="Quotes, availability, service questions…"
                  maxLength={500}
                  aria-invalid={!!errors.topic}
                  aria-describedby="topic-error"
                />
              </label>
              <span className="feedback" id="topic-error" role="alert">
                {errors.topic}
              </span>
              <label className="trap" aria-hidden="true">
                Leave empty
                <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
              <p className="privacy">
                {local
                  ? 'Local preview. Use test details only. No messages will be sent.'
                  : 'Review and send your request in your email app. Leave out sensitive details.'}{' '}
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
                {busy ? 'Saving…' : local ? 'Request a demo' : 'Open email app'}
              </button>
              {!local && (
                <small>
                  Or email <a href={'mailto:' + demoEmail}>{demoEmail}</a>
                </small>
              )}
              {draft && (
                <button
                  type="button"
                  className="edit"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(draft);
                      setCopied(true);
                    } catch {
                      window.prompt('Copy your request', draft);
                    }
                  }}
                >
                  {copied ? 'Request copied' : 'No email app? Copy your request'}
                </button>
              )}
            </form>
          )}
        </>
      )}
    </dialog>
  );
}
