import type { CSSProperties } from 'react';
import type { ProjectFeature } from '../components/ProjectFeatures';

const workspace = [
  {
    title: 'New Pair Volume', style: 'wide',
    rows: [['ORBIT', '$124.8K', '+18.4%'], ['AXIS', '$68.2K', '+11.2%'], ['NEON', '$42.6K', '+7.8%']],
  },
  {
    title: 'Above VWAP', style: 'resizable',
    rows: [['VANTA', '+12.8%'], ['NOVA', '+6.1%']],
  },
  {
    title: '5M Highs', style: 'moving',
    rows: [['EMBER', '4.2×'], ['HORIZON', '3.1×']],
  },
];

function WorkspaceIllustration() {
  return (
    <div className="ci-feature-art" role="img" aria-label="A configurable workspace with a wide scanner above two smaller, resizable scanners.">
      <div className="ci-art-header"><strong>Workspace</strong><span className="ci-demo-add">+ Add scanner</span></div>
      <div className="ci-layout-art">
        {workspace.map(({ title, style, rows }) => (
          <div className={'ci-mini-tile ci-mini-' + style} key={title}>
            <div className="ci-mini-heading"><span>⠿ {title}</span><span>⋯</span></div>
            {rows.map(([token, ...values]) => (
              <div className="ci-mini-row" key={token}>
                <span>{token}</span>
                {values.map((value, i) => (
                  <span className={i === values.length - 1 ? 'ci-positive' : undefined} key={value}>{value}</span>
                ))}
              </div>
            ))}
            {style !== 'wide' && <span className="ci-resize-mark">◢</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

const closes = [14, 19, 17, 23, 26, 24, 22, 32, 35, 30, 38, 46, 43, 47, 52, 48, 58, 63, 58, 70, 74, 68, 77, 84, 79, 90];

function AlertsIllustration() {
  return (
    <div className="ci-feature-art" role="img" aria-label="A volume alert adds a pair to the watchlist, where a sample candlestick chart and notes can be saved for review.">
      <div className="ci-alert-line">
        <span className="ci-alert-dot">↗</span>
        <div><strong>Volume trigger met</strong><small>ORBIT · Added to watchlist</small></div>
        <span className="ci-alert-check ci-positive">✓</span>
      </div>
      <div className="ci-chart-art">
        <div className="ci-chart-header"><strong>ORBIT / SOL</strong><span className="ci-positive">+18.4%</span></div>
        <div className="ci-candles">
          {closes.map((close, index) => {
            const open = closes[index - 1] ?? 11;
            const base = Math.min(open, close);
            const low = base - 5;
            const high = Math.max(open, close) + 5;
            const style = {
              '--low': low + '%',
              '--wick': (high - low) + '%',
              '--candle-base': base + '%',
              '--candle-body': Math.abs(close - open) + '%',
            } as CSSProperties;

            return <span key={index} className={close < open ? 'ci-candle down' : 'ci-candle'} style={style} />;
          })}
        </div>
        <div className="ci-chart-times"><span>09:00</span><span>09:15</span><span>09:30</span></div>
      </div>
      <div className="ci-saved"><span>✓ Saved to review</span><span>Chart + notes</span></div>
    </div>
  );
}

const sources = ['Jupiter', 'PumpPortal', 'DEX Screener', 'GeckoTerminal', 'Helius'];

function ArchitectureIllustration() {
  return (
    <div className="ci-feature-art ci-art-architecture" role="img" aria-label="Market data sources feed a Python scanning engine, which updates the React workspace and saves history to SQLite.">
      <div className="ci-sources">{sources.map(source => <span key={source}>{source}</span>)}</div>
      <div className="ci-flow-arrow">↓</div>
      <div className="ci-arch-node"><strong>Python scanning engine</strong><small>Market metrics · Screening rules</small></div>
      <div className="ci-flow-arrow">↓</div>
      <div className="ci-arch-output">
        <div className="ci-arch-node"><strong>React</strong><small>Live workspace</small></div>
        <div className="ci-arch-node"><strong>SQLite</strong><small>Saved history</small></div>
      </div>
    </div>
  );
}

export const features: ProjectFeature[] = [
  {
    label: 'Scanning & Workspace',
    description: 'Trading workspace that works like Trade Ideas. Customize scanners to identify unusual volume, emerging pairs, momentum, and other market conditions. Add, move, and resize scanners to organize your workspace around your trading strategy.',
    tags: ['React', 'Python', 'Jupiter API', 'DEX Screener API'],
    illustration: <WorkspaceIllustration />,
  },
  {
    label: 'Alerts & Tracking',
    description: 'Define criteria to automatically promote qualifying pairs to watchlists, remove pairs when they no longer meet your requirements, and receive custom alerts when custom triggers are met. See price action through mini TradingView charts and save pairs along with charts and notes for historical review.',
    tags: ['Python', 'SQLite', 'DEX Screener API', 'GeckoTerminal API', 'TradingView'],
    illustration: <AlertsIllustration />,
  },
  {
    label: 'Architecture & Technology',
    description: 'ChainIdeas aggregates market and blockchain data from Jupiter, PumpPortal, DEX Screener, GeckoTerminal, and Helius. A Python backend processes incoming data, calculates market metrics, evaluates screening conditions, and stores historical activity in SQLite. A React frontend continuously renders the scanners, live market updates, and interactive charts.',
    tags: ['React', 'Python', 'SQLite', 'Jupiter', 'PumpPortal', 'DEX Screener', 'CoinGecko', 'Helius'],
    illustration: <ArchitectureIllustration />,
  },
];
