import { useRef, useState, type FormEvent, type ReactNode, type RefObject } from 'react';
import { type AccountSettings, type AssistantSettings } from './demoData';
import { Glyph, PageHeading, PanelHeading, type GlyphName } from './ui';

type HeadingRef = RefObject<HTMLHeadingElement | null>;
type FieldProps = {
  label: string;
  value: string;
  change: (value: string) => void;
  rows?: number;
  type?: 'email' | 'tel';
  max?: number;
  tokens?: boolean;
};

function Field({ label, value, change, rows, type, max, tokens }: FieldProps) {
  const props = {
    value,
    required: true,
    maxLength: max ?? (rows ? 3000 : 120),
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      event.currentTarget.setCustomValidity('');
      change(event.currentTarget.value);
    },
  };
  return <label className="id-field"><span>{label}</span>
    {rows ? <textarea {...props} rows={rows} spellCheck={!tokens} /> : <input {...props} type={type || 'text'} />}
    {tokens && <span className="id-field-help">Use <code>{'{business}'}</code> to insert your business name.</span>}
  </label>;
}

function submitSettings(event: FormEvent<HTMLFormElement>, save: () => void) {
  event.preventDefault();
  for (const field of event.currentTarget.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[required], textarea[required]')) {
    const value = field.value.trim();
    const validPhone = field.type !== 'tel' || (/^[+\d(). -]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, '')));
    if (!value || !validPhone) {
      field.setCustomValidity(value ? 'Enter a phone number with 7 to 15 digits.' : 'Enter a value for this field.');
      field.reportValidity();
      return;
    }
  }
  save();
}

function SettingsForm({ title, description, headingRef, onSave, children }: {
  title: string;
  description: string;
  headingRef: HeadingRef;
  onSave: () => void;
  children: ReactNode;
}) {
  return <form className="id-settings" autoComplete="off" onSubmit={(event) => submitSettings(event, onSave)}>
    <PageHeading title={title} description={description} scrollRef={headingRef} action={
      <button className="id-button id-primary id-save" type="submit"><Glyph name="check" />Save changes</button>
    } />
    {children}
  </form>;
}

export function Assistant({ settings, save, headingRef }: {
  settings: AssistantSettings;
  save: (settings: AssistantSettings) => void;
  headingRef: HeadingRef;
}) {
  const [draft, setDraft] = useState(settings);
  const nextFaq = useRef(Math.max(0, ...settings.faqs.map(({ id }) => id)) + 1);
  const business = draft.name.trim() || 'your business';
  const greeting = draft.greeting.replaceAll('{business}', () => business);

  function change(key: Exclude<keyof AssistantSettings, 'faqs'>) {
    return (value: string) => setDraft((current) => ({ ...current, [key]: value }));
  }

  function changeFaq(id: number, key: 'question' | 'answer', value: string) {
    setDraft((current) => ({ ...current, faqs: current.faqs.map((faq) => faq.id === id ? { ...faq, [key]: value } : faq) }));
  }

  return <SettingsForm title="AI Assistant" description="Tell your assistant about your business and how to handle calls." headingRef={headingRef}
    onSave={() => save({ ...draft, name: draft.name.trim(), phone: draft.phone.trim() })}>
    <div className="id-assistant-layout">
      <div className="id-settings-stack">
        <section className="id-panel id-settings-panel">
          <PanelHeading title="Business information" description="Basic details the assistant can use when answering callers." />
          <div className="id-field-grid">
            <Field label="Business name" value={draft.name} change={change('name')} />
            <Field label="Business type" value={draft.industry} change={change('industry')} />
            <Field label="Business phone" type="tel" value={draft.phone} change={change('phone')} />
            <Field label="Service area / location" value={draft.location} change={change('location')} />
            <div className="id-field-wide"><Field label="Business hours" value={draft.hours} change={change('hours')} rows={4} max={700} /></div>
          </div>
        </section>
        <section className="id-panel id-settings-panel">
          <PanelHeading title="Company context" description="Describe your services, policies and what the assistant should collect." />
          <div className="id-field-grid"><div className="id-field-wide"><Field label="Business knowledge and instructions" value={draft.context} change={change('context')} rows={7} /></div></div>
        </section>
        <section className="id-panel id-settings-panel">
          <PanelHeading title="Greeting and FAQs" description="Write the greeting and approve answers to common questions." />
          <div className="id-field-grid"><div className="id-field-wide"><Field label="Call greeting" value={draft.greeting} change={change('greeting')} rows={4} max={800} tokens /></div></div>
          <div className="id-faq-list">{draft.faqs.map((faq, index) => <fieldset key={faq.id}>
            <legend>FAQ {index + 1}</legend>
            <Field label="Question" value={faq.question} change={(value) => changeFaq(faq.id, 'question', value)} />
            <Field label="Approved answer" value={faq.answer} change={(value) => changeFaq(faq.id, 'answer', value)} rows={3} max={800} />
            <button className="id-text-button" type="button" aria-label={`Remove FAQ ${index + 1}`} onClick={() => setDraft((current) => ({ ...current, faqs: current.faqs.filter(({ id }) => id !== faq.id) }))}>Remove</button>
          </fieldset>)}</div>
          <button className="id-button id-secondary" type="button" onClick={() => {
            const id = nextFaq.current++;
            setDraft((current) => ({ ...current, faqs: [...current.faqs, { id, question: '', answer: '' }] }));
          }}><Glyph name="plus" />Add FAQ</button>
        </section>
      </div>
      <aside className="id-panel id-settings-panel id-assistant-preview">
        <div className="id-waveform"><Glyph name="sound" /></div>
        <PanelHeading title="Assistant preview" description="Changes appear here as you type." />
        <section className="id-summary"><h3>Greeting</h3><p>{greeting.trim() || 'Enter a greeting to preview it.'}</p></section>
        <dl>
          <div><dt>Business</dt><dd>{business}</dd></div>
          <div><dt>Knowledge</dt><dd>{draft.context.trim() ? 'Company context provided' : 'No company context yet'}</dd></div>
        </dl>
        <span className="id-preview-badge">Draft · Simulation</span>
        <p className="id-preview-disclaimer">Preview for this demo session.</p>
      </aside>
    </div>
  </SettingsForm>;
}

function Toggle({ icon, label, description, checked, change }: {
  icon: GlyphName;
  label: string;
  description: string;
  checked: boolean;
  change: () => void;
}) {
  return <label className="id-toggle-row">
    <span className="id-icon-box"><Glyph name={icon} /></span>
    <span><strong>{label}</strong><span className="id-toggle-description">{description}</span></span>
    <input type="checkbox" role="switch" aria-label={label} checked={checked} onChange={change} />
  </label>;
}

const timezones = ['America/New_York', 'America/Chicago', 'America/Denver', 'America/Phoenix', 'America/Los_Angeles', 'America/Anchorage', 'Pacific/Honolulu'];

export function Account({ settings, businessPhone, save, headingRef }: {
  settings: AccountSettings;
  businessPhone: string;
  save: (settings: AccountSettings) => void;
  headingRef: HeadingRef;
}) {
  const [draft, setDraft] = useState(settings);
  function change(key: 'name' | 'email' | 'mobile' | 'timezone') {
    return (value: string) => setDraft((current) => ({ ...current, [key]: value }));
  }
  return <SettingsForm title="Account" description="Manage your profile and call notifications." headingRef={headingRef}
    onSave={() => save({ ...draft, name: draft.name.trim(), email: draft.email.trim(), mobile: draft.mobile.trim() })}>
    <div className="id-settings-stack id-account-layout">
      <section className="id-panel id-settings-panel">
        <PanelHeading title="Profile" description="Your business owner details." />
        <div className="id-field-grid">
          <Field label="Full name" value={draft.name} change={change('name')} />
          <Field label="Email address" type="email" value={draft.email} change={change('email')} max={254} />
          <Field label="Mobile number" type="tel" value={draft.mobile} change={change('mobile')} />
          <label className="id-field"><span>Time zone</span>
            <span className="id-select">
              <select value={draft.timezone} onChange={(event) => change('timezone')(event.target.value)}>
                {timezones.map((zone) => <option key={zone}>{zone}</option>)}
              </select>
              <Glyph name="down" />
            </span>
          </label>
        </div>
      </section>
      <section className="id-panel id-settings-panel">
        <PanelHeading title="Notifications" description="Choose how you receive call summaries and callback requests." />
        <div className="id-toggles">
          <Toggle icon="message" label="Text messages" description="Send call summaries to your mobile number." checked={draft.texts} change={() => setDraft((current) => ({ ...current, texts: !current.texts }))} />
          <Toggle icon="mail" label="Email summaries" description="Send call summaries to your email address." checked={draft.emails} change={() => setDraft((current) => ({ ...current, emails: !current.emails }))} />
        </div>
      </section>
      <section className="id-panel id-settings-panel">
        <PanelHeading title="Phone setup" description="Example routing for missed calls to your business number." />
        <dl className="id-phone-setup">
          <div><dt>Business number</dt><dd>{businessPhone}</dd></div>
          <div><dt>Forwarding destination</dt><dd>(518) 555-0199</dd></div>
          <div><dt>Connection</dt><dd><span className="id-status id-status-1"><span aria-hidden="true" />Connected · Simulation</span></dd></div>
        </dl>
      </section>
    </div>
  </SettingsForm>;
}
