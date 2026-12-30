import { useEffect, useState } from 'react';
import { Header, Footer } from './SiteChrome';
import { DemoDialog } from './voicemail/DemoDialog';
import { demoEmail } from './voicemail/config';
import { Icon } from './voicemail/Icon';
import { ProjectScene } from './components/ProjectScene';
import { projects } from './data/projects';

const filters = ['All work', 'AI assistants', 'Operations', 'Markets'];

export default function Work() {
  const [filter, setFilter] = useState(filters[0]);
  const [paused, setPaused] = useState(false);
  const [demo, setDemo] = useState(false);
  const visible = projects.filter((project) => filter === filters[0] || project.group === filter);
  useEffect(() => {
    function reveal() {
      if (!location.hash) return;
      setFilter(filters[0]);
      requestAnimationFrame(() =>
        document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }),
      );
    }
    reveal();
    window.addEventListener('hashchange', reveal);
    return () => window.removeEventListener('hashchange', reveal);
  }, []);
  return (
    <>
      <Header work onDemo={() => setDemo(true)} />
      <main className="work">
        <div className="wrap">
          <section className="work-heading">
            <div className="label">Our work</div>
            <h1>
              What we’ve <span>built.</span>
            </h1>
            <p>
              We build AI assistants and automation tools that help teams answer calls, prepare proposals
              and review financial documents.
            </p>
          </section>
          <section id="projects" aria-label="Selected work">
            <div className="work-controls">
              <div className="tabs" role="group" aria-label="Filter our work">
                {filters.map((f) => (
                  <button
                    key={f}
                    aria-pressed={filter === f}
                    onClick={() => {
                      setFilter(f);
                      if (location.hash) history.replaceState(null, '', location.pathname);
                    }}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <button
                className="motion-control"
                aria-pressed={paused}
                onClick={() => setPaused(!paused)}
              >
                <Icon name={paused ? 'play' : 'pause'} />
                {paused ? 'Resume motion' : 'Pause motion'}
              </button>
            </div>
            <div className="work-grid">
              {visible.map((project) => (
                <article
                  key={project.id}
                  id={project.id}
                  className={project.showcase ? 'case case-showcase' : 'case'}
                  aria-labelledby={project.id + '-title'}
                >
                  <ProjectScene project={project} paused={paused} />
                  <div className="case-copy">
                    <div className="label">{project.category}</div>
                    <h2 id={project.id + '-title'}>{project.title}</h2>
                    <p>{project.description}</p>
                    {project.id === 'voicemail' && (
                      <a className="solid" href="/voicemail#example">
                        <Icon name="play" />
                        Listen to sample calls
                      </a>
                    )}
                    {(project.link || project.showcase) && (
                      <div className="case-links">
                        {project.showcase && (
                          <a className="case-showcase-link" href={project.showcase} aria-label={'Explore ' + project.title}>
                            Explore project <span aria-hidden="true">→</span>
                          </a>
                        )}
                        {project.link && (
                          <a href={project.link} target="_blank" rel="noopener noreferrer">
                            {project.showcase ? 'Open ' + project.title : project.id === 'purchase-offer' ? 'Client sign-in' : 'View project'}{' '}
                            <span aria-hidden="true">↗</span>
                          </a>
                        )}
                        {project.resources?.map((r) => (
                          <a key={r.href} href={r.href} target="_blank" rel="noopener noreferrer">
                            {r.label} <span aria-hidden="true">↗</span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
        <section className="end">
          <div className="wrap">
            <h2>
              What could we build
              <br /> for your team?
            </h2>
            <p>Tell us about a task that takes up too much of your day.</p>
            <a className="solid" href={'mailto:' + demoEmail + '?subject=Project%20inquiry'}>
              <Icon name="message" />
              Get in touch
            </a>
          </div>
        </section>
      </main>
      <Footer work />
      {demo && <DemoDialog source="header" scenario="auto" close={() => setDemo(false)} />}
    </>
  );
}
