import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';
import { examples } from './examples';

function clock(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

export function CallPlayer({
  sample,
  highlight,
}: {
  sample: (typeof examples)[number];
  highlight: (line: number) => void;
}) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(sample.duration);
  const [copied, setCopied] = useState<'copied' | 'manual' | null>(null);
  const url = new URL('/', location.origin);
  url.searchParams.set('demo', sample.id);
  url.hash = 'example';

  useEffect(() => {
    const audio = ref.current!;
    const pause = () => audio.pause();
    window.addEventListener('pagehide', pause);
    document.addEventListener('visibilitychange', pause);
    return () => {
      window.removeEventListener('pagehide', pause);
      document.removeEventListener('visibilitychange', pause);
      audio.pause();
    };
  }, []);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(null), copied === 'copied' ? 2500 : 30000);
    return () => clearTimeout(timer);
  }, [copied]);

  function update(audio: HTMLAudioElement) {
    setTime(audio.currentTime);
    highlight(audio.ended ? -1 : sample.cues.filter((t) => t <= audio.currentTime).length - 1);
  }

  async function toggle() {
    const audio = ref.current!;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    setError(false);
    if (audio.error) audio.load();
    try {
      await audio.play();
    } catch (error) {
      if ((error as Error).name !== 'AbortError') setError(true);
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(url.href);
      setCopied('copied');
    } catch {
      setCopied('manual');
    }
  }
  return (
    <>
      <audio
        ref={ref}
        src={'/calls/' + sample.id + '.mp3'}
        preload="none"
        onLoadedMetadata={(e) => {
          if (Number.isFinite(e.currentTarget.duration)) setDuration(e.currentTarget.duration);
        }}
        onPlay={(e) => {
          setPlaying(true);
          update(e.currentTarget);
        }}
        onTimeUpdate={(e) => update(e.currentTarget)}
        onPause={() => setPlaying(false)}
        onEnded={() => highlight(-1)}
        onError={() => {
          setPlaying(false);
          setError(true);
          highlight(-1);
        }}
      />
      <div className="player">
        <button
          className="listen"
          onClick={toggle}
          aria-label={playing ? 'Pause sample call' : 'Play sample call'}
        >
          <Icon name={playing ? 'pause' : 'play'} />
          {playing ? 'Pause' : time > 0 && time < duration ? 'Resume' : 'Listen'}
        </button>
        <input
          type="range"
          aria-label="Sample call position"
          aria-valuetext={clock(time) + ' of ' + clock(duration)}
          min={0}
          max={duration}
          step={0.1}
          value={time}
          onChange={(e) => {
            const audio = ref.current!;
            if (audio.readyState === 0) audio.preload = 'auto';
            audio.currentTime = e.currentTarget.valueAsNumber;
            update(audio);
          }}
        />
        <span className="time">
          {clock(time)} / {clock(duration)}
        </span>
        <button
          className="copy"
          title="Copy link to this sample"
          aria-label="Copy link to this sample"
          onClick={copy}
        >
          <Icon name={copied === 'copied' ? 'success' : 'link'} />
        </button>
      </div>
      <div className="player-feedback" role="status">
        {error ? (
          'Audio unavailable. Read the full conversation below.'
        ) : copied === 'copied' ? (
          'Sample link copied'
        ) : copied === 'manual' ? (
          <input
            readOnly
            aria-label="Sample link"
            value={url.href}
            onFocus={(e) => e.target.select()}
            autoFocus
          />
        ) : null}
      </div>
    </>
  );
}
