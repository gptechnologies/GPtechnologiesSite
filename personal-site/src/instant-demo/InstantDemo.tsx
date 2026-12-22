import { useEffect, useLayoutEffect, useRef, useState, type ComponentType } from 'react';
import { Glyph } from './ui';
import './instant-demo.css';

const historyKey = 'gptechnologiesInstantDemo';

export function useInstantDemo() {
  const [open, setOpen] = useState(() => history.state?.[historyKey] === true);
  const closing = useRef(false);

  useEffect(() => {
    function sync() {
      closing.current = false;
      setOpen(history.state?.[historyKey] === true);
    }
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  function enter() {
    if (history.state?.[historyKey]) return;
    history.pushState({ ...history.state, [historyKey]: true }, '');
    setOpen(true);
  }

  function close() {
    if (closing.current || !history.state?.[historyKey]) return;
    closing.current = true;
    history.back();
  }

  return { open, enter, close };
}

export function InstantDemo({ close }: { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [Workspace, setWorkspace] = useState<ComponentType<{ close: () => void }>>();
  const [error, setError] = useState(false);

  useLayoutEffect(() => {
    const el = dialog.current!;
    const trigger = document.getElementById('instant-demo-trigger');
    const { scrollX: x, scrollY: y } = window;
    document.querySelectorAll('audio').forEach((element) => element.pause());
    el.showModal();

    return () => {
      el.close();
      trigger?.focus({ preventScroll: true });
      window.scrollTo({ left: x, top: y, behavior: 'instant' });
    };
  }, []);

  useEffect(() => {
    let active = true;
    import('./Workspace').then(({ default: loaded }) => {
      if (active) setWorkspace(() => loaded);
    }).catch(() => {
      if (active) setError(true);
    });
    return () => { active = false; };
  }, []);

  return <dialog className="id-dialog" ref={dialog} aria-label="GPTechnologies Instant Demo" onCancel={(event) => {
    event.preventDefault();
    close();
  }}>
    {Workspace ? <Workspace close={close} /> : <div className="id-loading">
      <div className="id-loading-bar">
        <strong>GPTechnologies</strong>
        <span className="id-demo-mode"><Glyph name="flask" />Demo mode</span>
        <button className="id-icon-button id-exit" aria-label="Close instant demo" onClick={close}><Glyph name="x" /></button>
      </div>
      <div className="id-loading-message" role="status">
        <p>{error ? 'The demo couldn’t load.' : 'Opening the demo workspace…'}</p>
        {error && <button className="id-button id-primary" onClick={() => location.reload()}>Retry loading</button>}
      </div>
    </div>}
  </dialog>;
}
