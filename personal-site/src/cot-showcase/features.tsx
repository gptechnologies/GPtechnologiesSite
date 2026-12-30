import { ExampleFlow } from '../components/ExampleFlow';
import type { ProjectFeature } from '../components/ProjectFeatures';
import { markets } from '../cot-demo';

const euro = markets[1];
const long = euro.long.slice(-13);
const short = euro.short.slice(-13);
const changes = long.slice(1).map((value, i) => (value - short[i + 1]) - (long[i] - short[i]));
const x = (index: number) => 42 + 27 * index;
const positionY = (value: number) => 101 - (value - 180) * .92;
const line = (values: number[]) => values.map((value, i) => x(i) + ',' + positionY(value)).join(' ');

function PositioningExample() {
  return (
    <div className="example-visual example-chart">
      <div className="example-chart-heading">
        <h3>Example positioning</h3><span>Asset · Euro FX</span>
      </div>
      <div className="example-chart-key">
        <span className="example-long">Long</span><span className="example-short">Short</span>
      </div>
      <svg viewBox="0 0 390 225" role="img" aria-label="Illustrative Euro FX long and short positions in thousands of contracts, with bars for weekly changes in net positioning.">
        <g className="example-chart-axis">
          {[280, 230, 180].map(value => (
            <g key={value}>
              <path d={'M42 ' + positionY(value) + 'H370'} />
              <text x="34" y={positionY(value) + 4} textAnchor="end">{value}k</text>
            </g>
          ))}
          <path d="M42 177H370" />
          <text x="34" y="181" textAnchor="end">0</text>
          <text x="42" y="139">Weekly net change</text>
          <text x="42" y="218">Earlier</text>
          <text x="370" y="218" textAnchor="end">Later</text>
        </g>
        <polyline className="example-long-line" points={line(long)} />
        <polyline className="example-short-line" points={line(short)} />
        {changes.map((value, index) => (
          <rect
            key={index}
            className={value >= 0 ? 'example-gain-bar' : 'example-loss-bar'}
            x={x(index + 1) - 8}
            y={177 - Math.max(0, value * 1.2)}
            width="16"
            height={Math.abs(value * 1.2)}
          />
        ))}
      </svg>
    </div>
  );
}

function ReportExample() {
  const latestLong = long.at(-1)!;
  const latestShort = short.at(-1)!;

  return (
    <div className="example-visual">
      <ExampleFlow label="Report update sequence" steps={['CFTC report released', 'Data updated', 'Charts refreshed']} />
      <div className="example-card">
        <h3>Example report · Euro FX</h3>
        <dl className="example-facts">
          <div><dt>Positions as of</dt><dd><time dateTime="2026-01-06">January 6, 2026</time></dd></div>
          <div><dt>Long positions</dt><dd>{latestLong.toLocaleString()},000</dd></div>
          <div><dt>Short positions</dt><dd>{latestShort.toLocaleString()},000</dd></div>
          <div><dt>Net positioning</dt><dd>+{(latestLong - latestShort).toLocaleString()},000</dd></div>
        </dl>
      </div>
    </div>
  );
}

function ArchitectureExample() {
  return (
    <div className="example-visual example-architecture">
      <ExampleFlow
        label="COT Charts data flow"
        steps={['CFTC Public API', 'Python processing', 'SQLite', 'React charts']}
      />
    </div>
  );
}

export const features: ProjectFeature[] = [
  {
    label: 'Charts & Positioning',
    description: 'Visualize how non-commercial traders are positioned across currency futures markets. Compare long and short positions on a line chart, with a histogram showing positioning and changes over time.',
    tags: ['COT Data', 'Positioning', 'Interactive Charts'],
    illustration: <PositioningExample />,
  },
  {
    label: 'Report Updates',
    description: 'The app retrieves the latest public Commitment of Traders data when the CFTC releases a new report. Updated positioning is added to the charts so users can compare the latest figures with historical data.',
    tags: ['CFTC', 'Weekly Reports', 'Historical Data'],
    illustration: <ReportExample />,
  },
  {
    label: 'Architecture & Technology',
    description: 'A Python backend retrieves and processes public CFTC data, organizes positioning history, and calculates changes between reports. SQLite stores the data, while a React frontend renders the charts and allows users to explore different assets and date ranges.',
    tags: ['Python', 'React', 'SQLite', 'CFTC Public API'],
    illustration: <ArchitectureExample />,
  },
];
