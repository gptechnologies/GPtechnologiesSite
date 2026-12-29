import './scanner-demo.css';

const demo = document.querySelector<HTMLElement>('.scanner-demo')!;
const tokens = 'FLINT KITE ORBIT EMBER NOVA AERO PULSE VISTA POV CLANK LUMA NIFE AGI RUNE PIXEL JOLT TIDE MOCHI ONYX WISP BEAM QUILL GLOW SAGE'.split(' ');
const venues = ['Meteora', 'PumpSwap', 'Raydium', 'Pump.fun'];
const random = (max: number) => Math.floor(Math.random() * max);
const dollars = (max: number) => '$' + (2 + Math.random() * max).toFixed(1) + 'K';
const momentum = () => '+' + (8 + Math.random() * 28).toFixed(1) + '%';

const feeds = [
  { title: 'New Pair Volume', columns: ['Age', '24H Vol', 'Mcap'],
    values: () => [8 + random(50) + 's', dollars(22), dollars(42)] },
  { title: 'Above 5M VWAP', columns: ['5M Vol', '5M %'],
    values: () => [dollars(16), momentum()] },
  { title: '24H Trending Pairs', columns: ['Age', '24H Vol', 'Mcap'],
    values: () => [3 + random(50) + 'm ' + random(60) + 's', dollars(220), dollars(180)] },
  { title: '5M Highs + Volume', columns: ['5M %', 'RVOL'],
    values: () => [momentum(), (2 + Math.random() * 4).toFixed(1) + '×'] },
];

function span(className: string, text = '') {
  const el = document.createElement('span');
  el.className = className;
  el.textContent = text;
  return el;
}

const updates = feeds.map(({ title, columns, values }, index) => {
  const card = span('feed');
  const heading = span('feed-title', title);
  if (columns.length === 3) heading.append(span('feed-search', 'Search'));
  const labels = span('feed-columns');
  labels.append(...['Token', ...columns].map(label => span('', label)));
  const list = span('feed-list');
  const track = span('feed-track');
  list.append(track);
  card.append(heading, labels, list);
  demo.append(card);

  function row(token: string) {
    const item = span('feed-row');
    const name = span('symbol', token);
    name.append(span('venue', venues[tokens.indexOf(token) % venues.length]));
    item.append(name, ...values().map(value => span(/[%×]$/.test(value) ? 'gain' : '', value)));
    return item;
  }

  const size = 8;
  const recent = tokens.slice(index * 3, index * 3 + size);
  track.append(...recent.map(row));

  return () => {
    const available = tokens.filter(token => !recent.includes(token));
    const next = available[random(available.length)];
    recent.unshift(next);
    recent.pop();
    const entry = row(next);
    track.prepend(entry);
    // The outgoing row stays in the clipped list until it has slid out.
    const slide = track.animate([{ transform: 'translateY(-12.5%)' }, { transform: 'none' }],
      { duration: 360, easing: 'cubic-bezier(.2,.75,.25,1)' });
    slide.onfinish = () => track.lastElementChild?.remove();
    entry.animate([{ backgroundColor: '#926221' }, { backgroundColor: 'transparent' }],
      { duration: 950 });
  };
});

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let visible = false;
let timer: number | undefined;
let last = -1;
function schedule() {
  clearTimeout(timer);
  if (!visible || document.hidden || reduced.matches) return;
  timer = window.setTimeout(() => {
    last = (last + 1 + random(updates.length - 1)) % updates.length;
    updates[last]();
    schedule();
  }, 1000 + random(2001));
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  schedule();
}).observe(demo);
document.addEventListener('visibilitychange', schedule);
reduced.addEventListener('change', schedule);
