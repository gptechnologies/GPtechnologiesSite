import { Header, Footer } from '../SiteChrome';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Icon } from './Icon';
import { Scene } from './Scene';
import { Samples } from './Samples';
import { DemoDialog } from './DemoDialog';
import { examples } from './examples';
import './style.css';

// Fragments do not reach Vercel. Preserve links shared before the homepage moved.
function redirectPortfolio() {
  if (
    /^#(projects|chainideas|crow|cot|purchase-offer|audit|voicemail|forecasting|rfp|billing)$/.test(
      location.hash,
    )
  ) {
    location.replace('/work' + location.search + location.hash);
  }
}
redirectPortfolio();
window.addEventListener('hashchange', redirectPortfolio);

function Voicemail() {
  const [selected, setSelected] = useState(() => {
    const id = new URLSearchParams(location.search).get('demo');
    return Math.max(
      0,
      examples.findIndex((example) => example.id === id),
    );
  });
  const [playback, setPlayback] = useState(0);
  const [source, setSource] = useState('');
  useEffect(() => {
    if (source) document.querySelector('audio')?.pause();
  }, [source]);
  function select(index: number) {
    if (index !== selected) {
      const url = new URL(location.href);
      url.searchParams.set('demo', examples[index].id);
      history.replaceState(null, '', url);
    }
    setSelected(index);
    setPlayback((n) => n + 1);
  }
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add('on');
            observer.unobserve(entry.target);
          }
      },
      { threshold: 0.08 },
    );
    document.querySelectorAll('.appear').forEach((section) => observer.observe(section));
    if (location.hash === '#compatibility')
      (document.getElementById('compatibility') as HTMLDetailsElement).open = true;
    if (location.hash)
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <Header onDemo={() => setSource('header')} />
      <main id="top">
        <section className="intro">
          <div className="wrap hero">
            <div className="hero-copy">
              <div className="label">
                <span className="signal" aria-hidden="true">
                  <b></b>
                  <b></b>
                  <b></b>
                  <b></b>
                  <b></b>
                </span>
                AI voicemail
              </div>
              <h1>
                Miss the call.
                <br />
                <span>Keep the lead.</span>
              </h1>
              <p>
                When you can’t pick up, your AI assistant answers instead of voicemail. It finds out what
                the caller needs and texts you the details.
              </p>
              <div className="actions">
                <button className="solid" onClick={() => setSource('hero')}>
                  <Icon name="phone" />
                  Request a demo
                </button>
                <a className="outline" href="#example" onClick={() => select(selected)}>
                  <Icon name="play" />
                  See it in action
                </a>
              </div>
            </div>
            <Scene />
          </div>
        </section>
        <div className="wrap assurances">
          <div>
            <Icon name="number" />
            <a
              href="#compatibility"
              onClick={() => {
                (document.getElementById('compatibility') as HTMLDetailsElement).open = true;
              }}
            >
              Keep your business number
            </a>
          </div>
          <div>
            <Icon name="moon" />
            Cover after-hours calls
          </div>
          <div>
            <Icon name="message" />
            Get a text after each call
          </div>
        </div>
        <section id="how" className="wrap pad appear">
          <div className="label">How it works</div>
          <h2>Skip the beep.</h2>
          <div className="steps">
            <article>
              <div className="step-icon">
                <Icon name="ring" />
              </div>
              <h3>Your phone rings.</h3>
              <p>
                Pick up as usual. If you’re with a customer or closed for the day, the call goes to your
                assistant.
              </p>
            </article>
            <article>
              <div className="step-icon">
                <Icon name="sound" />
              </div>
              <h3>Your assistant answers.</h3>
              <p>
                It introduces itself, answers questions using details you’ve approved and asks what you
                need to know.
              </p>
            </article>
            <article>
              <div className="step-icon">
                <Icon name="file" />
              </div>
              <h3>You get the details.</h3>
              <p>
                See who called, what they need and when to call back, without listening to a recording.
              </p>
            </article>
          </div>
        </section>
        <Samples
          personalize={() => setSource('personalize')}
          selected={selected}
          select={select}
          playback={playback}
        />
        <section className="wrap pad faq appear" id="faq">
          <div>
            <div className="label">FAQ</div>
            <h2>
              Before you <br />
              switch over.
            </h2>
          </div>
          <div className="questions">
            <details id="compatibility">
              <summary>Can I keep my current phone number?</summary>
              <p>
                Yes, if your provider supports conditional call forwarding. We check that first, then
                test how calls route when your team is busy or unavailable.
              </p>
            </details>
            <details>
              <summary>Will it pick up before my team does?</summary>
              <p>
                You decide when the assistant takes over. For missed calls, your team gets the first
                chance to answer. We can also configure after-hours coverage on compatible phone systems.
              </p>
            </details>
            <details>
              <summary>What can the assistant tell customers?</summary>
              <p>
                We build its answers around your approved hours, location, services and common questions.
                If a caller needs a custom quote or a confirmed appointment, the assistant collects the
                request for your team.
              </p>
            </details>
            <details>
              <summary>Do callers know they’re speaking with AI?</summary>
              <p>Yes. The greeting identifies the assistant as AI and explains how it can help.</p>
            </details>
            <details>
              <summary>Do I need another app?</summary>
              <p>
                No. You can receive the caller’s details by text or email. We’ll agree on the format and
                who gets each summary during setup.
              </p>
            </details>
          </div>
        </section>
        <section className="end appear">
          <div className="wrap">
            <h2>
              What will your next
              <br />
              caller hear?
            </h2>
            <p>Try a demo built around your own business.</p>
            <button className="solid" onClick={() => setSource('closing')}>
              <Icon name="phone" />
              Request a demo
            </button>
          </div>
        </section>
      </main>
      <Footer />
      {source && (
        <DemoDialog source={source} scenario={examples[selected].id} close={() => setSource('')} />
      )}
    </>
  );
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Voicemail />
  </StrictMode>,
);
