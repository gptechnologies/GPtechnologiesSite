import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { CallPlayer } from './CallPlayer';
import { Icon } from './Icon';
import { examples } from './examples';

export function Samples({
  selected,
  select,
  playback,
  personalize,
}: {
  selected: number;
  select: (index: number) => void;
  playback: number;
  personalize: () => void;
}) {
  const [cue, setCue] = useState({ playback: 0, line: -1 });
  const speaking = cue.playback === playback ? cue.line : -1;
  const panel = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(0);
  useEffect(() => {
    if (!playback) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setStarted(playback);
        observer.disconnect();
      }
    });
    observer.observe(panel.current!);
    return () => observer.disconnect();
  }, [playback]);
  const phase =
    !playback || cue.playback === playback ? '' : playback === started ? 'playing' : 'waiting';
  return (
    <section id="example" className="demo appear">
      <div className="wrap pad">
        <div className="label">Sample calls</div>
        <h2>From first hello to follow-up.</h2>
        <div className="tabs" role="group" aria-label="Choose a sample call">
          {examples.map(({ id, label }, index) => (
            <button key={id} aria-pressed={index === selected} onClick={() => select(index)}>
              {label}
            </button>
          ))}
        </div>
        <div className={'call-grid ' + phase} ref={panel}>
          <div className="conversation">
            <div className="bar">
              <span className="barname">
                <Icon name="phone" />
                <strong>{examples[selected].shop}</strong>
              </span>
              <button className="replay" onClick={() => select(selected)}>
                <Icon name="replay" />
                Replay
              </button>
            </div>
            <CallPlayer
              key={playback}
              sample={examples[selected]}
              highlight={(line) => setCue({ playback, line })}
            />
            {/* Overlap the scripts to reserve space for the longest one at each width. */}
            <div className="transcripts" key={`script-${playback}`}>
              {examples.map(({ id, lines }, index) => (
                <div key={id} aria-hidden={index !== selected}>
                  {lines.map((line, i) => (
                    <div
                      key={i}
                      className={(i % 2 ? 'line caller' : 'line') + (speaking === i ? ' speaking' : '')}
                      style={{ '--delay': i * 0.92 + 's' } as CSSProperties}
                    >
                      <small>{i % 2 ? 'Caller' : 'AI assistant'}</small>
                      {line}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="received" key={playback}>
            {examples.map(({ id, person, number, need, time }, index) => (
              <div key={id} className="sms" aria-hidden={index !== selected}>
                <div className="bar">
                  <span className="barname">
                    <Icon name="message" />
                    Text to your team
                  </span>
                  <small>Example</small>
                </div>
                <div className="sms-copy">
                  <div className="result-label">
                    <Icon name="success" />
                    Callback requested
                  </div>
                  <h3>{person}</h3>
                  <div className="number">{number}</div>
                  <p>{need}</p>
                  <div className="best">
                    <Icon name="clock" />
                    <span>{time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="sample-foot">
          <p>These fictional calls use AI-generated voices.</p>
          <button onClick={personalize}>Try it with your business name</button>
        </div>
      </div>
    </section>
  );
}
