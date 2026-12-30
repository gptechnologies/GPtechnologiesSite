import { useEffect, useRef, useState } from 'react';

const screens = [
  { id: 'new', title: 'New Pair Volume', columns: ['Age', '24H Vol', 'Mcap', 'Liq.'], count: 12 },
  { id: 'vwap', title: 'Above 5M VWAP', columns: ['Age', '5M Vol', '5M %', 'vs VWAP'], count: 22 },
  { id: 'trend', title: '24H Trending Pairs', columns: ['Age', '24H Vol', 'Mcap', 'Liq.'], count: 18 },
  { id: 'high', title: '5M Highs + Volume', columns: ['Age', '5M Vol', '5M %', 'RVOL'], count: 8 },
] as const;

const tokens = 'ORBIT AXIS NEON VANTA NOVA EMBER HORIZON VOLT MINT ECHO FLUX ASTRA SOLAR NEXUS GLINT VECTOR PRISM QUARTZ WAVE LUMEN ZENITH ION HALO TEMPO ARC CHROME ORION FLARE AURA ECLIPSE'.split(' ');
const exchanges = ['PumpSwap', 'Raydium', 'Meteora'];
const motionQuery = '(prefers-reduced-motion: reduce)';
const compactQuery = '(max-width: 680px)';
const rowCount = 5;

function sampleRow(screen: (typeof screens)[number], seed: number, incoming = false) {
  function sample(offset: number) {
    const value = Math.sin((seed * 9 + offset) * 129.13 + 9.13) * 43758.5453;
    return value - Math.floor(value);
  }

  const money = (value: number) => '$' + value.toFixed(1) + 'K';
  const isQuote = screen.id === 'vwap' || screen.id === 'high';
  const minutes = incoming ? 1 + Math.floor(sample(3) * 4) : 3 + Math.floor(sample(3) * 55);
  const age = minutes + 'm ' + Math.floor(sample(4) * 58) + 's';
  const volume = money(4 + sample(6) * (isQuote ? 119 : 630));
  const capOrChange = isQuote ? '+' + (2 + sample(7) * 38).toFixed(1) + '%' : money(12 + sample(7) * 180);
  const lastMetric = {
    new: money(5 + sample(8) * 68),
    trend: money(5 + sample(8) * 68),
    vwap: '+' + (1 + sample(8) * 18).toFixed(1) + '%',
    high: (1.5 + sample(8) * 6).toFixed(1) + '×',
  }[screen.id];

  return {
    seed,
    incoming,
    token: tokens[seed % tokens.length],
    exchange: exchanges[Math.floor(sample(1) * exchanges.length)],
    values: [age, volume, capOrChange, lastMetric],
  };
}

export function ScannerShowcase() {
  const showcase = useRef<HTMLDivElement>(null);
  const nextScreen = useRef(0);
  const nextSeed = useRef(31);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => matchMedia(motionQuery).matches);
  const [feeds, setFeeds] = useState(() => screens.map((screen, index) => ({
    count: screen.count as number,
    rows: Array.from({ length: rowCount }, (_, row) => sampleRow(screen, index * 7 + row + 1)),
  })));

  useEffect(() => {
    const motion = matchMedia(motionQuery);
    const updatePreference = () => setReducedMotion(motion.matches);
    updatePreference();
    motion.addEventListener('change', updatePreference);
    return () => motion.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion || !showcase.current) return;
    const compact = matchMedia(compactQuery);
    let visible = false;
    let timer: number | undefined;

    function update() {
      const index = nextScreen.current % (compact.matches ? 2 : screens.length);
      const row = sampleRow(screens[index], nextSeed.current++, true);
      nextScreen.current++;

      setFeeds((previous) => previous.map((feed, i) => i === index ? {
        count: feed.count + 1,
        rows: [row, ...feed.rows.slice(0, rowCount - 1)],
      } : feed));
    }

    function schedule() {
      window.clearInterval(timer);
      if (visible && !document.hidden) timer = window.setInterval(update, 2100);
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(showcase.current);
    document.addEventListener('visibilitychange', schedule);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', schedule);
      window.clearInterval(timer);
    };
  }, [paused, reducedMotion]);

  return (
    <section id="scanner" aria-label="Animated scanner preview" tabIndex={-1}>
      <div className="ci-showcase" ref={showcase}>
        <div className="ci-app-titlebar">
          <div className="ci-app-title">
            <span className="ci-app-symbol" aria-hidden="true">◇</span>
            <strong>Workspace</strong>
            <span className="ci-app-nav">Discovery</span>
            <span className="ci-app-nav">Review</span>
          </div>
          <span className="ci-scanner-status">{paused || reducedMotion ? 'Preview paused' : 'Scanner preview'}</span>
        </div>
        <div className="ci-scanner-grid">
          {screens.map((screen, index) => (
            <div className="ci-screen" data-screen={screen.id} key={screen.id}>
              <div className="ci-screen-title" id={'scanner-' + screen.id}>
                {screen.title} <span className="ci-count">{feeds[index].count}</span>
              </div>
              <table aria-labelledby={'scanner-' + screen.id}>
                <thead>
                  <tr>
                    {['Token', ...screen.columns].map(column => <th key={column} scope="col">{column}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {feeds[index].rows.map(({ seed, incoming, token, exchange, values }) => (
                    <tr className={incoming ? 'ci-incoming' : undefined} key={seed}>
                      <td>
                        <span className="ci-token">{token}</span>
                        <span className="ci-dex">{exchange}</span>
                      </td>
                      {values.map((value, column) => (
                        <td key={column} className={/[%×]$/.test(value) ? 'ci-positive' : undefined}>{value}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </div>
      <div className="ci-scanner-caption">
        <span>Illustrative market data</span>
        {reducedMotion ? <span>Reduced motion is on</span> : (
          <button type="button" className="ci-pause" onClick={() => setPaused(!paused)}>
            <span aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span> {paused ? 'Resume animation' : 'Pause animation'}
          </button>
        )}
      </div>
    </section>
  );
}
