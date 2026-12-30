import { replay } from './replay';

// Illustrative positions, in thousands of contracts. Each series includes one
// prior observation for the first change bar, then 26 weeks and 10 updates.
export const markets = [
  {
    name: 'BRITISH POUND', floor: 50,
    long: [137,139,138,134,125,128,122,115,114,103,101,101,93,93,88,79,86,86,88,96,92,95,99,98,108,113,117,111,108,114,121,118,109,105,111,120,127],
    short: [64,68,71,69,76,78,73,79,78,80,89,87,91,94,90,96,92,85,85,75,68,68,63,70,76,73,81,89,92,87,79,85,91,100,96,89,84],
  },
  {
    name: 'EURO FX', floor: 180,
    long: [193,201,210,205,212,217,214,228,227,235,233,241,252,246,256,262,249,241,237,244,241,231,220,215,221,226,233,246,242,252,266,262,254,249,256,267,262],
    short: [245,253,244,235,242,231,225,227,218,217,212,202,212,216,211,204,214,226,223,233,241,246,240,249,260,255,248,239,232,226,221,210,219,220,212,201,195],
  },
  {
    name: 'JAPANESE YEN', floor: 80,
    long: [134,128,122,129,137,131,116,119,108,101,95,104,111,121,115,127,123,134,142,153,149,155,163,151,142,146,152,159,154,145,132,137,128,120,112,119,126],
    short: [110,114,126,133,125,139,148,145,149,155,162,158,152,144,137,148,137,128,124,118,112,102,107,115,127,131,124,115,120,127,140,146,153,156,150,138,144],
  },
];

export function startCotDemo(panel: SVGSVGElement) {
  const plot = panel.querySelector<SVGGElement>('.cot-series')!;
  const axes = plot.querySelector('.cot-axes')!;
  const lines = plot.querySelector('.cot-lines')!;
  const weeks = 26;
  const step = 600 / (weeks - 1);
  const weekMs = 950;
  const runMs = 10 * weekMs;
  const fadeMs = 320;

  function svg(parent: Element, tag: string, attrs: Record<string, string | number>) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, String(value));
    parent.append(el);
    return el;
  }

  const labels: Element[] = [];
  function setMarket(market: typeof markets[number]) {
    plot.querySelector('.cot-name')!.textContent = market.name;
    axes.replaceChildren();
    labels.length = 0;
    function grid(y: number, label: string) {
      svg(axes, 'path', { d: 'M90 ' + y + 'h608', stroke: '#293446' });
      svg(axes, 'text', { x: 84, y: y + 5, 'text-anchor': 'end' }).textContent = label + 'k';
    }
    for (let n = 0; n <= 2; n++) grid(148 + n * 144, String(market.floor + 100 - 50*n));
    for (let n = 2; n >= -2; n--) grid(604 - n * 38, (n > 0 ? '+' : '') + n * 10);
    for (const y of [453, 701]) {
      for (const i of [0, 6, 13, 19, 25]) {
        labels.push(svg(axes, 'text', { x: 94 + i * step, y, 'text-anchor': i === 0 ? 'start' : i === 25 ? 'end' : 'middle' }));
      }
    }
  }

  function series(color: string, offset: number) {
    const bars = svg(lines, 'path', { stroke: color, 'stroke-width': 5, opacity: .8 });
    const line = svg(lines, 'polyline', { stroke: color, 'stroke-width': 2, fill: 'none', 'stroke-linejoin': 'round' });
    const dot = svg(lines, 'circle', { fill: color, cx: 694, r: 3 });
    return (values: number[], floor: number, index: number, fraction: number) => {
      let points = '', changes = '';
      for (let i = 0; i <= weeks; i++) {
        const k = index + i + 1;
        const last = i === weeks;
        const value = last ? values[k-1] + (values[k] - values[k-1]) * fraction : values[k];
        const x = last ? 694 : 94 + (i - fraction) * step;
        const y = 436 - (value - floor) * 2.88;
        points += x + ',' + y + ' ';
        changes += 'M' + (x + offset) + ' 604v' + (values[k-1] - value) * 3.8;
        if (last) dot.setAttribute('cy', String(y));
      }
      line.setAttribute('points', points);
      bars.setAttribute('d', changes);
    };
  }
  const drawLong = series('#14c9ae', -3);
  const drawShort = series('#ff636c', 3);
  let current = -1;
  let lastWeek = -1;
  function render(time: number) {
    const id = Math.floor(time / runMs) % markets.length;
    const market = markets[id];
    const t = time % runMs;
    if (id !== current) {
      setMarket(market);
      current = id;
      lastWeek = -1;
    }
    plot.style.opacity = String(Math.min(1, t / fadeMs, (runMs - t) / fadeMs));
    const progress = t / weekMs;
    const index = Math.min(9, Math.floor(progress));
    const fraction = progress - index;
    const week = index + Math.round(fraction);
    if (week !== lastWeek) {
      labels.forEach((label, i) => label.textContent = 'W' + (16 + week + [0,6,13,19,25][i % 5]));
      lastWeek = week;
    }
    drawLong(market.long, market.floor, index, fraction);
    drawShort(market.short, market.floor, index, fraction);
  }

  return replay(panel, render, 600);
}
