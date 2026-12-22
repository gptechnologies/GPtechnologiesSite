import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { durationLabel, receivedLabel, transcriptFor, type Call } from './demoData';
import { Avatar, Glyph, StatusBadge } from './ui';

const tabs = ['Details', 'Transcript', 'Activity'] as const;
type Tab = (typeof tabs)[number];

export function CallDrawer({ call, close, toggleFollowup, addNote, announce }: {
  call: Call;
  close: () => void;
  toggleFollowup: () => void;
  addNote: (note: string) => void;
  announce: (text: string) => void;
}) {
  const [tab, setTab] = useState<Tab>('Details');
  const [note, setNote] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const content = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { heading.current?.focus(); }, []);

  function switchTab(next: Tab) {
    setTab(next);
    if (content.current) content.current.scrollTop = 0;
  }

  function keyTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = { ArrowLeft: (index + 2) % 3, ArrowRight: (index + 1) % 3, Home: 0, End: 2 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    switchTab(tabs[next]);
    document.getElementById(`id-call-tab-${tabs[next]}`)?.focus();
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(call.phone);
      announce('Number copied.');
    } catch {
      announce('Couldn’t copy the number. You can select it above.');
    }
  }

  const notes = call.activity.filter(({ note }) => note);
  return <section className="id-drawer" role="dialog" aria-labelledby="id-call-name">
    <div className="id-drawer-head">
      <button className="id-icon-button id-drawer-close" aria-label="Close call details" onClick={close}><Glyph name="x" /></button>
      <div className="id-drawer-identity">
        <Avatar name={call.name} />
        <div><h2 id="id-call-name" ref={heading} tabIndex={-1}>{call.name}</h2><p>{call.phone || 'Number withheld'} <span>· {call.id}</span></p></div>
      </div>
      <div className="id-drawer-meta"><StatusBadge status={call.status} /><span>{receivedLabel(call.received)}</span><span><Glyph name="clock" />{durationLabel(call.duration)}</span></div>
      <div className="id-drawer-actions">
        <button className="id-button id-secondary" disabled={!call.phone} onClick={copy}><Glyph name="copy" /> Copy number</button>
        {call.canFollowUp && <button className="id-button id-primary" onClick={toggleFollowup}>
          <Glyph name="check" /> {call.status === 'Needs callback' ? 'Mark resolved' : 'Reopen follow-up'}
        </button>}
      </div>
    </div>
    <div className="id-drawer-tabs" role="tablist" aria-label="Call information">
      {tabs.map((name, index) => <button key={name} type="button" role="tab" id={`id-call-tab-${name}`}
        aria-selected={tab === name} aria-controls="id-call-panel" tabIndex={tab === name ? 0 : -1}
        onClick={() => switchTab(name)} onKeyDown={(event) => keyTab(event, index)}>{name}</button>)}
    </div>
    <div ref={content} className="id-drawer-body" role="tabpanel" id="id-call-panel" aria-labelledby={`id-call-tab-${tab}`} tabIndex={0}>
      {tab === 'Details' && <>
        <section className="id-summary"><h3>AI summary</h3><p>{call.summary}</p></section>
        <dl className="id-call-fields">
          <div><dt>Caller type</dt><dd>{call.isLead ? 'New inquiry' : call.status === 'Incomplete' ? 'Unknown' : 'Existing customer or general inquiry'}</dd></div>
          <div><dt>Preferred callback</dt><dd>{call.preferredTime || 'Not provided'}</dd></div>
          <div><dt>Phone number</dt><dd>{call.phone || 'Withheld'}</dd></div>
          <div><dt>Duration</dt><dd>{durationLabel(call.duration)}</dd></div>
        </dl>
        <section className="id-recent"><h3>Recent activity</h3><p>{call.activity.at(-1)?.text}</p><button className="id-text-button" onClick={() => { switchTab('Activity'); document.getElementById('id-call-tab-Activity')?.focus(); }}>View activity <Glyph name="right" /></button></section>
      </>}
      {tab === 'Transcript' && <section className="id-transcript">
        <h3>Illustrative transcript</h3><p className="id-panel-description">Sample dialogue for this simulated call.</p>
        <ol>{transcriptFor(call).map(({ at, who, text }) => <li key={at} className={who === 'Caller' ? 'id-caller-bubble' : 'id-ai-bubble'}>
          <div><strong>{who}</strong><span>{at}</span></div><p>{text}</p>
        </li>)}</ol>
      </section>}
      {tab === 'Activity' && <section><h3>Call timeline</h3><ol className="id-timeline">
        {call.activity.map(({ at, text, note }, index) => <li key={index}><strong>{text}</strong><time dateTime={new Date(at).toISOString()}>{receivedLabel(at)}</time>{note && <p>{note}</p>}</li>)}
      </ol></section>}
      {tab !== 'Transcript' && <section className="id-notes">
        <h3>Internal notes</h3>
        {notes.length ? <ul>{notes.map(({ at, note }, index) => <li key={index}><p>{note}</p><time dateTime={new Date(at).toISOString()}>{receivedLabel(at)}</time></li>)}</ul> : <p className="id-panel-description">No notes yet.</p>}
        <form onSubmit={(event) => {
          event.preventDefault();
          if (!note.trim()) return;
          addNote(note.trim());
          setNote('');
        }}>
          <textarea aria-label="New internal note" placeholder="Write a note…" rows={3} maxLength={300} value={note} onChange={(event) => setNote(event.target.value)} />
          <button className="id-button id-secondary" disabled={!note.trim()}><Glyph name="plus" /> Add note</button>
        </form>
      </section>}
    </div>
  </section>;
}
