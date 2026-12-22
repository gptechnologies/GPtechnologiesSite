import { mark } from './funnel';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { CallPlayer, type Player } from './CallPlayer';
import { Icon } from './Icon';
import { examples } from './examples';

export function Samples({
  selected,
  select,
  player,
  personalize,
}: {
  selected: number;
  select: (index: number) => void;
  player: RefObject<Player | null>;
  personalize: () => void;
}) {
  return (
    <section className="demo">
      <div className="wrap pad">
        <div id="example" className="label">
          Sample calls
        </div>
        <h2>Hear the call. See the text.</h2>
        <div className="tabs" role="group" aria-label="Choose a sample call">
          {examples.map(({ id, label }, index) => (
            <button key={id} aria-pressed={index === selected} onClick={() => select(index)}>
              {label}
            </button>
          ))}
        </div>
        <CallExample key={selected} sample={examples[selected]} player={player} />
        <div className="sample-foot">
          <p>Fictional calls with AI-generated voices.</p>
          <button onClick={personalize}>Try your business name →</button>
        </div>
      </div>
    </section>
  );
}

function CallExample({
  sample,
  player,
}: {
  sample: (typeof examples)[number];
  player: RefObject<Player | null>;
}) {
  const [line, setLine] = useState(0);
  const voicemail = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    const comparison = voicemail.current;
    return () => comparison?.pause();
  }, []);
  const { shop, person, number, need, time, confirmation } = sample;
  return (
    <div className="call-grid">
      <div className="conversation">
        <div className="bar">
          <span className="barname">
            <Icon name="phone" />
            {shop}
          </span>
        </div>
        <CallPlayer
          sample={sample}
          player={player}
          highlight={setLine}
          onStart={() => voicemail.current?.pause()}
        />
        <div className="caption" aria-hidden="true">
          <div key={line} className={line % 2 ? 'line caller' : 'line'}>
            <small>{line % 2 ? 'Caller' : 'AI assistant'}</small>
            {sample.lines[line]}
          </div>
        </div>
        <details className="transcript">
          <summary>Read the whole call</summary>
          {sample.lines.map((words, i) => (
            <div key={i} className={(i % 2 ? 'line caller' : 'line') + (line === i ? ' speaking' : '')}>
              <small>{i % 2 ? 'Caller' : 'AI assistant'}</small>
              {words}
            </div>
          ))}
        </details>
        {sample.id === 'home' && (
          <details
            className="compare"
            onToggle={(e) => {
              if (!e.currentTarget.open) voicemail.current?.pause();
            }}
          >
            <summary>Compare with regular voicemail</summary>
            <audio
              controls
              preload="none"
              src="/calls/voicemail.mp3"
              ref={voicemail}
              aria-label="Traditional voicemail example"
              onPlaying={() => mark('voicemail_played')}
              onPlay={() => player.current?.pause()}
            />
            <p>“Hi, it’s Chris. Could somebody call me back? Thanks.”</p>
            <p>
              You’d still need to call back to find out where he is, what’s leaking and whether the
              water’s off.
            </p>
          </details>
        )}
      </div>
      <div className="received">
        <div className="sms">
          <div className="bar">
            <span className="barname">
              <Icon name="message" />
              The text you get
            </span>
            <small>Example</small>
          </div>
          <div className="sms-copy">
            <h3>{person}</h3>
            <div className="number">{number}</div>
            <p>{need}</p>
            <div className="best">
              <Icon name="clock" />
              Call back · {time}
            </div>
          </div>
          {confirmation && (
            <details>
              <summary>What Chris gets by text</summary>
              <p>{confirmation}</p>
              <p>Only sent with the caller’s permission.</p>
            </details>
          )}
        </div>
      </div>
    </div>
  );
}
