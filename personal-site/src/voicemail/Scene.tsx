import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Icon } from './Icon';
import { animateOrb } from './orb';

const bars = [8, 16, 28, 15, 44, 65, 30, 57, 84, 45, 29, 68, 42, 24, 39, 20, 11];
export function Scene({ suspended = false }: { suspended?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const orb = useRef<ReturnType<typeof animateOrb> | null>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const el = canvas.current!;
    try {
      const context = el.getContext('2d');
      if (context) orb.current = animateOrb(el, context, el.parentElement!);
    } catch {
      /* The fallback is a still frame of the same illustration. */
    }
    if (!orb.current) el.classList.add('fallback');
    return () => {
      orb.current?.dispose();
      orb.current = null;
    };
  }, []);
  useEffect(() => {
    orb.current?.pause(paused || suspended);
  }, [paused, suspended]);
  const label = paused ? 'Resume animation' : 'Pause animation';
  return (
    <div className="scene">
      <canvas ref={canvas} aria-hidden="true" />
      <div className="bars" aria-hidden="true">
        {bars.map((h, i) => (
          <i
            key={i}
            style={
              {
                '--h': `min(${h}px,${h / 5}vw)`,
                '--s': `${0.36 + (i % 5) * 0.098}s`,
                '--d': `-${i * 0.23}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <button className="motion" title={label} aria-label={label} onClick={() => setPaused(!paused)}>
        {paused ? (
          <Icon name="play" />
        ) : (
          <svg aria-hidden="true" viewBox="0 0 16 16">
            <path stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M5 3v10M11 3v10" />
          </svg>
        )}
      </button>
      <div className="notification">
        <div className="check">
          <Icon name="success" />
        </div>
        <div className="notice-copy">
          <div className="notice-head">
            Missed call <small>Example text</small>
          </div>
          <div className="person">
            Chris Ortiz <span>·</span> Sink leak in Albany
          </div>
          <div className="calltime">Call this morning · (518) 555-0186</div>
        </div>
      </div>
    </div>
  );
}
