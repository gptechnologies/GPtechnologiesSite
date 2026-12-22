import { Header, Footer } from '../SiteChrome';
import { InstantDemo, useInstantDemo } from '../instant-demo/InstantDemo';
import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Icon } from './Icon';
import { Scene } from './Scene';
import type { Player } from './CallPlayer';
import { Samples } from './Samples';
import { DemoDialog } from './DemoDialog';
import { Pricing } from './Pricing';
import { examples } from './examples';
import { demoEmail } from './config';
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
  const [source, setSource] = useState('');
  const instantDemo = useInstantDemo();
  const player = useRef<Player>(null);
  const sample = examples[selected];

  function request(from: string) {
    document.querySelectorAll('audio').forEach((audio) => audio.pause());
    setSource(from);
  }

  function listen() {
    // Play within the original tap, including on browsers that restrict autoplay.
    player.current?.listen();
    document.getElementById('example')?.scrollIntoView();
  }

  function select(index: number) {
    const url = new URL(location.href);
    url.searchParams.set('demo', examples[index].id);
    history.replaceState(null, '', url);
    setSelected(index);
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
      <Header onDemo={instantDemo.enter} />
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
                Voicemail replacement
              </div>
              <h1>
                You hate voicemail.
                <br />
                <span>So do your customers.</span>
              </h1>
              <p>
                Keep your number. When you can’t pick up, our AI answers instead of voicemail. You get a
                text with the caller’s name, number and what they need.
              </p>
              <div className="actions">
                <button className="solid" onClick={listen}>
                  <Icon name="play" /> Hear a call · {Math.round(sample.duration)} sec
                </button>
                <a className="outline" href="#pricing">
                  See pricing
                </a>
              </div>
            </div>
            <Scene suspended={instantDemo.open} />
          </div>
        </section>
        <Samples
          player={player}
          personalize={() => request('personalize')}
          selected={selected}
          select={select}
        />
        <section id="how" className="wrap pad appear">
          <div className="label">How it works</div>
          <h2>Your phone still rings first.</h2>
          <div className="steps">
            <article>
              <div className="step-icon">
                <Icon name="ring" />
              </div>
              <h3>Pick up as usual.</h3>
              <p>
                Busy on a job? Only calls that would have gone to voicemail get passed to the assistant,
                even after hours.
              </p>
            </article>
            <article>
              <div className="step-icon">
                <Icon name="sound" />
              </div>
              <h3>Your caller gets an answer.</h3>
              <p>
                The assistant says it’s AI, answers questions like “Do you cover my town?” and asks
                what’s wrong.
              </p>
            </article>
            <article>
              <div className="step-icon">
                <Icon name="message" />
              </div>
              <h3>Call back prepared.</h3>
              <p>
                You get the job details by text. Your caller can ask for a confirmation too. No
                recordings to replay or new app to check.
              </p>
            </article>
          </div>
        </section>
        <Pricing onDemo={() => request('pricing')} />
        <section className="wrap pad faq appear" id="faq">
          <div>
            <div className="label">Common questions</div>
            <h2>
              Before you <br />
              switch over.
            </h2>
          </div>
          <div className="questions">
            <details id="compatibility">
              <summary>Can I keep my number and phone company?</summary>
              <p>
                Yes, if your provider can forward unanswered calls. We check that with you first and test
                a missed call before switching over. Your customers keep dialing the same number.
              </p>
            </details>
            <details>
              <summary>Will it jump in before I can answer?</summary>
              <p>
                No. Your phone rings as usual. The assistant only gets the calls your phone system
                forwards when you don’t pick up.
              </p>
            </details>
            <details>
              <summary>What if my customer just wants a person?</summary>
              <p>
                The greeting makes it clear they’re talking to AI. They can leave their name, number and
                a short message for you to call back.
              </p>
            </details>
            <details>
              <summary>Can it quote a job or promise a visit?</summary>
              <p>
                No. You approve the answers about your hours, services and service area. You decide the
                price and when you can get there.
              </p>
            </details>
            <details>
              <summary>What about urgent calls?</summary>
              <p>
                A text still needs someone to read it. Keep your existing emergency or on-call line in
                place. We’ll go over which calls should go straight to a person.
              </p>
            </details>
            <details>
              <summary>Who sets it up and changes my hours?</summary>
              <p>
                We set up the greeting and questions with you. If your hours or services change,{' '}
                <a href={'mailto:' + demoEmail}>email us</a> and we’ll update them. You don’t have to
                learn any software.
              </p>
            </details>
          </div>
        </section>
        <section className="end appear" id="contact">
          <div className="wrap">
            <h2>
              Ready to retire
              <br />
              your voicemail?
            </h2>
            <p>
              I’m Jai. Tell me what your customers usually ask. I’ll show you how a missed call would
              sound at your shop.
            </p>
            <button className="solid" onClick={() => request('closing')}>
              <Icon name="phone" /> Get my demo
            </button>
            <a className="direct" href={'mailto:' + demoEmail}>
              {demoEmail}
            </a>
          </div>
        </section>
      </main>
      <Footer />
      {instantDemo.open && <InstantDemo close={instantDemo.close} />}
      {source && <DemoDialog source={source} scenario={sample.id} close={() => setSource('')} />}
    </>
  );
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Voicemail />
  </StrictMode>,
);
