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
type HeaderProps =
  | { onDemo: () => void; work?: never; projectLinks?: never }
  | { work: true; onDemo?: never; projectLinks?: never }
  | { projectLinks: { label: string; href: string }[]; onDemo?: never; work?: never };

export function Header({ onDemo, work, projectLinks }: HeaderProps) {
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
    <header className={projectLinks ? 'project-header' : work ? '' : 'sales-header'}>
      <div className="wrap nav">
        <Brand />
        <nav id="links" aria-label={projectLinks ? 'Project navigation' : undefined} className={menu ? 'open' : ''}>
          {projectLinks ? projectLinks.map(({ label, href }) => (
            <a key={href} href={href} onClick={() => setMenu(false)}>{label}</a>
          )) : work ? (
            <>
              <a href="/#projects">Our work</a>
              <a href="/work/voicemail">Voicemail Agent</a>
            </>
          ) : (
            <>
              <a href="#example">Sample calls</a>
              <a href="#how">How it works</a>
              <a href="#pricing">Pricing</a>
              <a href="#faq">FAQ</a>
              <a href="/#projects">Our work</a>
            </>
          )}
        </nav>
        {onDemo && <button
          className="outline request"
          id="instant-demo-trigger"
          aria-haspopup="dialog"
          onClick={onDemo}
        >
          Instant Demo
        </button>}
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
export function Footer() {
  return (
    <footer className="wrap">
      <div>
        <Brand />
        <p>AI consulting and automation</p>
      </div>
      <div className="foot-links">
        <a href="/#projects">Our work</a>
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
