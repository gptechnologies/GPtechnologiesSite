import { useEffect, useRef, useState } from 'react';
import { demoEmail } from './voicemail/config';
function Brand() {
  return (
    <a className="brand" href="/">
      <span className="star" aria-hidden="true">
        <i></i>
        <i></i>
        <i></i>
        <i></i>
      </span>
      GPTechnologies
    </a>
  );
}
export function Header({ onDemo, work = false }: { onDemo: () => void; work?: boolean }) {
  const [menu, setMenu] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menu) return;
    function close(event: MouseEvent) {
      if (!toggle.current?.contains(event.target as Node)) setMenu(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenu(false);
        toggle.current?.focus();
      }
    }
    document.addEventListener('click', close);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('click', close);
      document.removeEventListener('keydown', escape);
    };
  }, [menu]);

  return (
    <header className={work ? '' : 'sales-header'}>
      <div className="wrap nav">
        <Brand />
        <nav id="links" className={menu ? 'open' : ''}>
          <a href="/voicemail#example">Sample calls</a>
          <a href="/voicemail#how">How it works</a>
          <a href="/voicemail#pricing">Pricing</a>
          <a href="/voicemail#faq">FAQ</a>
          {work ? <a href="/voicemail">AI voicemail</a> : <a href="/work">Our work</a>}
        </nav>
        <button
          className="outline request"
          id={work ? undefined : 'instant-demo-trigger'}
          aria-haspopup={work ? undefined : 'dialog'}
          onClick={onDemo}
        >
          {work ? 'Get my demo' : 'Instant Demo'}
        </button>
        <button
          className="menu"
          ref={toggle}
          onClick={() => setMenu(!menu)}
          aria-expanded={menu}
          aria-label="Toggle navigation"
          aria-controls="links"
        >
          <i></i>
          <i></i>
        </button>
      </div>
    </header>
  );
}
export function Footer({ work = false }: { work?: boolean }) {
  return (
    <footer className="wrap">
      <div>
        <Brand />
        <p>AI consulting and automation</p>
      </div>
      <div className="foot-links">
        {work ? <a href="/voicemail">AI voicemail</a> : <a href="/work">Our work</a>}
        <a href="https://github.com/gptechnologies" target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
        <a href="/voicemail-privacy.html">Privacy</a>
        <a href={'mailto:' + demoEmail}>Get in touch</a>
        <span>© {new Date().getFullYear()} GPTechnologies</span>
      </div>
    </footer>
  );
}
