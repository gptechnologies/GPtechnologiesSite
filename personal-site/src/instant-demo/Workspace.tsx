import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CallDrawer } from './CallDrawer';
import { accountDefaults, assistantDefaults, createDemoCalls, demoNow, type Activity, type Call } from './demoData';
import { Overview } from './Overview';
import { Account, Assistant } from './Settings';
import { Avatar, Glyph, type GlyphName } from './ui';

const pages: { title: 'Overview' | 'AI Assistant' | 'Account'; icon: GlyphName }[] = [
  { title: 'Overview', icon: 'grid' }, { title: 'AI Assistant', icon: 'sound' }, { title: 'Account', icon: 'settings' },
];
type Page = (typeof pages)[number]['title'];
type Surface = 'menu' | 'help' | null;

export default function Workspace({ close }: { close: () => void }) {
  const [page, setPage] = useState<Page>('Overview');
  const [surface, setSurface] = useState<Surface>(null);
  const [calls, setCalls] = useState(createDemoCalls);
  const [callId, setCallId] = useState<string>();
  const [assistant, setAssistant] = useState(assistantDefaults);
  const [account, setAccount] = useState(accountDefaults);
  const [toast, setToast] = useState({ text: '', count: 0 });
  const [openedAt] = useState(Date.now);
  const content = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  const firstNav = useRef<HTMLButtonElement>(null);
  const help = useRef<HTMLButtonElement>(null);
  const helpTitle = useRef<HTMLHeadingElement>(null);
  const callOpener = useRef<HTMLElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const call = calls.find(({ id }) => id === callId);
  const blocked = Boolean(call || surface);

  useLayoutEffect(() => {
    if (content.current) content.current.scrollTop = 0;
    heading.current?.focus({ preventScroll: true });
  }, [page]);

  useLayoutEffect(() => {
    if (surface === 'menu') firstNav.current?.focus();
    if (surface === 'help') helpTitle.current?.focus();
  }, [surface]);

  useEffect(() => {
    const desktop = matchMedia('(min-width: 761px)');
    function sync() {
      if (desktop.matches) setSurface((current) => current === 'menu' ? null : current);
    }
    desktop.addEventListener('change', sync);
    return () => desktop.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!toast.text) return;
    const timer = window.setTimeout(() => setToast((current) => ({ ...current, text: '' })), 4400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function announce(text: string) {
    setToast(({ count }) => ({ text, count: count + 1 }));
  }

  function openCall(id: string, trigger: HTMLElement) {
    callOpener.current = trigger;
    setCalls((records) => records.map((record) => record.id === id ? { ...record, unread: false } : record));
    setCallId(id);
  }

  function closeCall() {
    setCallId(undefined);
    requestAnimationFrame(() => {
      if (callOpener.current?.isConnected) callOpener.current.focus({ preventScroll: true });
      else (search.current ?? heading.current)?.focus();
    });
  }

  function changeCall(update: (current: Call) => Call, event: Omit<Activity, 'at'>) {
    const at = demoNow + (Date.now() - openedAt);
    setCalls((records) => records.map((record) => record.id === callId
      ? { ...update(record), activity: [...record.activity, { ...event, at }] }
      : record));
  }

  function closeSurface() {
    setSurface(null);
    (surface === 'help' ? help : menu).current?.focus();
  }

  function navigate(next: Page) {
    setSurface(null);
    setPage(next);
    if (next === page && surface === 'menu') requestAnimationFrame(() => heading.current?.focus());
  }

  return <div className="id-workspace" onKeyDown={(event) => {
    if (event.key !== 'Escape' || !blocked) return;
    event.preventDefault();
    event.stopPropagation();
    if (call) closeCall();
    else closeSurface();
  }}>
    <aside className={`id-sidebar${surface === 'menu' ? ' id-sidebar-open' : ''}`} id="id-side" inert={Boolean(call || surface === 'help')}>
      <div className="id-brand"><span className="star" aria-hidden="true"><i /><i /><i /><i /></span><div><strong>GPTechnologies</strong><span>Business workspace</span></div></div>
      <div className="id-business"><span className="id-icon-box"><Glyph name="shop" /></span><div><strong title={assistant.name}>{assistant.name}</strong><span>Demo workspace</span></div></div>
      <nav aria-label="Demo workspace">
        {pages.map(({ title, icon }, index) => <button key={title} ref={index === 0 ? firstNav : undefined} type="button"
          aria-current={page === title ? 'page' : undefined} onClick={() => navigate(title)}><Glyph name={icon} />{title}</button>)}
      </nav>
      <div className="id-sidebar-end">
        <div className="id-simulation"><span className="id-live-dot" aria-hidden="true" /><div><strong>Assistant preview</strong><span>Simulated call data</span></div></div>
        <button className="id-owner" type="button" onClick={() => navigate('Account')}><Avatar name={account.name} /><span><strong>{account.name}</strong><span>Business owner</span></span><Glyph name="right" /></button>
      </div>
    </aside>
    <div className="id-topbar">
      <button className="id-icon-button id-menu-toggle" ref={menu} type="button" aria-label="Workspace menu" aria-expanded={surface === 'menu'} aria-controls="id-side"
        disabled={Boolean(call)} onClick={() => setSurface(surface === 'menu' ? null : 'menu')}><Glyph name="menu" /></button>
      <span className="id-topbar-page">{page}</span>
      <span className="id-demo-mode"><Glyph name="flask" />Demo mode</span>
      <button className="id-icon-button" ref={help} type="button" aria-label="Demo help" aria-expanded={surface === 'help'} disabled={Boolean(call)}
        onClick={() => setSurface(surface === 'help' ? null : 'help')}><Glyph name="help" /></button>
      <button className="id-icon-button id-exit" type="button" aria-label="Close instant demo" title="Close instant demo" onClick={close}><Glyph name="x" /></button>
    </div>
    <div className="id-content" ref={content} inert={blocked}>
      {page === 'Overview' && <Overview calls={calls} openCall={openCall} headingRef={heading} searchRef={search} />}
      {page === 'AI Assistant' && <Assistant settings={assistant} headingRef={heading} save={(settings) => { setAssistant(settings); announce('Assistant changes saved.'); }} />}
      {page === 'Account' && <Account settings={account} businessPhone={assistant.phone} headingRef={heading} save={(settings) => { setAccount(settings); announce('Account changes saved.'); }} />}
    </div>
    {(call || surface) && <div className={`id-scrim${surface === 'menu' ? ' id-menu-scrim' : ''}`} onClick={call ? closeCall : closeSurface} aria-hidden="true" />}
    {call && <CallDrawer key={call.id} call={call} close={closeCall} announce={announce}
      toggleFollowup={() => {
        const status = call.status === 'Needs callback' ? 'Resolved' : 'Needs callback';
        const action = status === 'Resolved' ? 'marked resolved' : 'reopened';
        changeCall((current) => ({ ...current, status }), { text: `Follow-up ${action} by ${account.name}` });
        announce(`Follow-up ${action}.`);
      }}
      addNote={(note) => {
        changeCall((current) => current, { text: `Note added by ${account.name}`, note });
        announce('Note added.');
      }}
    />}
    {surface === 'help' && <section className="id-help id-panel" role="dialog" aria-labelledby="id-help-title">
      <h2 id="id-help-title" tabIndex={-1} ref={helpTitle}>About this demo</h2>
      <p>Hudson Auto Repair and its callers are fictional. Changes are kept for this session and reset when you exit.</p>
      <p>Sample calls are dated December 2026 and shown in Albany time.</p>
      <button className="id-button id-secondary" type="button" onClick={closeSurface}>Got it</button>
    </section>}
    <div className={`id-toast${toast.text ? ' id-toast-visible' : ''}`} role="status">{toast.text && <span key={toast.count}>{toast.text}</span>}</div>
  </div>;
}
