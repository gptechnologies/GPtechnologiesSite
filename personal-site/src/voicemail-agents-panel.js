// Times are milliseconds of visible playback. Positions are percentages of the waveform.
const stages = [
  { at: 0, position: 8, title: 'Phone Rings', detail: 'No one is available' },
  { at: 3000, position: 35, title: 'AI picks up', detail: 'Assists caller like a person' },
  { at: 7000, position: 62, title: 'Appointment booked', detail: 'Calendar and CRM updated - Tuesday, 10am' },
  { at: 10000, position: 88, title: 'Confirmation sent', detail: 'Auto notify all parties' },
];
const completion = 12000;
const cycle = 15000;

function icon(path) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
}

const delivered = icon('M2 12l5 5L19 5M9 13l5 5 8-8');
const template = document.createElement('template');
template.innerHTML = `
  <div class="demo">
    <div class="audio">
      <canvas></canvas>
      <span class="timer">00:00 / 00:15</span>
      <ol>
        ${stages.map(stage => `<li>
          <strong>${stage.title}</strong>
          <small>${stage.detail}</small>
        </li>`).join('')}
      </ol>
    </div>
    <div class="timeline">
      <div class="action">
        ${icon('M6 3H3a1 1 0 0 0-1 1c0 10 8 18 18 18a1 1 0 0 0 1-1v-4l-5-2-2 2a15 15 0 0 1-7-7l2-2-2-5Z M21 3l-7 7m0-6v6h6')}
        <strong>Incoming call</strong><span>No answer</span>
      </div>
      <div class="action">
        ${icon('M3 14v-2a9 9 0 0 1 18 0v5a4 4 0 0 1-4 4h-4M3 12h4v6H5a2 2 0 0 1-2-2ZM21 12h-4v6h4')}
        <strong>AI answered</strong><span>Appointment inquiry</span>
      </div>
      <div class="action booking">
        ${icon('M4 5h16a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M7 2v5M17 2v5M2 10h20M8 15l3 3 5-5')}
        <strong>Appointment booked</strong><span>Tuesday · 10:00 AM</span>
      </div>
      <div class="notice">
        ${icon('M5 18a9 9 0 1 1 5 3l-7 1 2-4Z')}
        <div>SMS · Customer<small>You're confirmed for Tuesday at 10 AM.</small></div>
        ${delivered}
      </div>
      <div class="notice">
        ${icon('M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M2 6l10 7L22 6')}
        <div>Email · Business<small>New appointment booked.</small></div>
        ${delivered}
      </div>
    </div>
  </div>
  <style>
    :host { display:block; container-type:inline-size; background:#000; }
    * { box-sizing:border-box; }
    .demo {
      --mint:#8bdfcb;
      --pad:clamp(14px,1.7cqw,34px);
      display:grid;
      grid-template-columns:minmax(0, 3fr) minmax(0, 2fr);
      align-items:end;
      padding:var(--pad) var(--pad) var(--caption-space, var(--pad));
      color:#eef5f2;
      font:400 clamp(14px,1.48cqw,28px)/1.3 DM, sans-serif;
      transition:opacity .35s;
    }
    .audio {
      position:relative;
      display:grid;
      grid-template-columns:minmax(0,1fr);
      margin:0 3.5cqw .25em 0;
      font-size:clamp(13px,1.45cqw,28px);
      --wave:clamp(32px,4cqw,76px);
    }
    canvas { grid-area:2/1; display:block; width:100%; height:var(--wave); }
    .timer {
      position:absolute;
      grid-area:3/1;
      top:8px;
      color:#94aaa3;
      font:clamp(10px,.96cqw,17px)/1.2 monospace;
    }
    ol { display:contents; list-style:none; }
    li {
      position:relative;
      left:var(--left);
      width:var(--width);
      color:#828885;
      transition:color .4s;
    }
    li:nth-child(1) { --left:1%; --width:42%; }
    li:nth-child(2) { --left:23%; --width:50%; }
    li:nth-child(3) { --left:49%; --width:51%; }
    li:nth-child(4) { --left:75%; --width:25%; }
    li:nth-child(odd) { grid-area:1/1; align-self:end; padding-bottom:1.65em; }
    li:nth-child(even) { grid-area:3/1; align-self:start; padding-top:1.65em; }
    li::after {
      content:"";
      position:absolute;
      left:var(--line);
      width:1px;
      height:.8em;
      background:currentColor;
    }
    li:nth-child(odd)::after { bottom:.4em; }
    li:nth-child(even)::after { top:.4em; }
    small { display:block; font-size:.91em; margin-top:.28em; color:#b6c8c2; }
    li small { font-size:max(11px,.74em); color:inherit; transition:color .4s; }
    li.lit { color:#effff9; }
    li.lit small, li.lit::after, svg { color:var(--mint); }
    .timeline {
      display:grid;
      font-size:clamp(13px,1.25cqw,24px);
      line-height:1.25;
    }
    .timeline > div {
      display:grid;
      grid-template-columns:auto 1fr auto;
      align-items:center;
      column-gap:.75em;
      transition:opacity .4s, transform .4s;
    }
    .timeline > div:not(.show) { opacity:0; transform:translateY(5px); }
    svg { width:1.25em; }
    .action {
      position:relative;
      padding:.48em .85em;
    }
    .action + .action::before {
      content:"";
      position:absolute;
      left:calc(1.475em - .5px);
      top:-.35em;
      height:.7em;
      width:1px;
      background:#396355;
    }
    .action span { color:#b6c8c2; font-size:.92em; text-align:right; }
    .action.booking span { color:var(--mint); }
    .notice {
      margin-top:.55em;
      padding:.55em .85em;
      background:linear-gradient(115deg,#0c2119,#0c1914);
      border:1px solid #29473d;
      border-radius:.65em;
    }
    .notice small { margin-top:.15em; }
    .reset { opacity:0; }
    .restart * { transition:none; }
    :host([paused]) * { transition:none; }
    @container (max-width:820px) {
      .demo { grid-template-columns:minmax(0,1fr); padding:24px var(--pad) var(--pad); gap:24px; }
      .audio { margin:0; font-size:clamp(12px,3.1cqw,16px); }
      li:nth-child(2) { --left:24%; --width:37%; }
      li:nth-child(4) { --left:64%; --width:36%; text-align:right; }
      .timer { font-size:clamp(9px,2.4cqw,12px); }
      .timeline { width:min(100%,480px); justify-self:center; font-size:clamp(13px,3.6cqw,16px); }
    }
    @media (prefers-reduced-motion:reduce) {
      * { transition:none !important; }
    }
  </style>`;

// Fixed syllable peaks and gaps, sampled at the panel's current resolution.
const peaks = [
  .12,.32,.14,.55,.31,.8,.23,.67,.38,.1,.23,.08,.72,.46,.12,.18,.07,
  .15,.6,.17,.44,.79,.47,.24,.94,.27,.18,.65,.96,.35,.18,.08,.16,.05,
  .63,.82,.18,.92,.54,.24,.13,.42,.26,.81,.14,.38,.08,.25,.11,.74,.56,
  .21,.87,.44,.17,.38,.63,.9,.36,.52,.16,.31,.1,.15,.04,
];

class VoicemailAgentsPanel extends HTMLElement {
  static observedAttributes = ['paused'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).append(template.content.cloneNode(true));
  }

  connectedCallback() {
    const canvas = this.shadowRoot.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const demo = this.shadowRoot.querySelector('.demo');
    const labels = [...demo.querySelectorAll('li')];
    const timer = demo.querySelector('.timer');
    const actions = demo.querySelectorAll('.action');
    const notices = demo.querySelectorAll('.notice');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let width, height, bars;
    let elapsed = 0, previous = 0, frame = 0, visible = false;
    let active = -1, seconds = -1, lastX = -1;

    function render() {
      const time = motion.matches ? cycle : elapsed % cycle;
      const stage = stages.findLastIndex(item => time >= item.at);
      if (stage !== active) {
        actions.forEach((action, index) => action.classList.toggle('show', index <= stage));
        notices[0].classList.toggle('show', stage >= 3);
        active = stage;
      }
      notices[1].classList.toggle('show', time >= 11000);
      demo.classList.toggle('reset', !motion.matches && time >= cycle - 350);
      labels.forEach((label, index) => {
        label.classList.toggle('lit', index <= stage && time >= 350);
      });

      demo.classList.toggle('restart', time < 350);
      const nextSecond = time >= cycle - 450 ? 15 : Math.floor(time / 1000);
      if (nextSecond !== seconds) {
        seconds = nextSecond;
        timer.textContent = '00:' + String(seconds).padStart(2, '0') + ' / 00:15';
      }

      // Follow the annotated positions, then hold the fully lit waveform.
      const current = stages[stage];
      const next = stages[stage + 1];
      const start = Math.max(350, current.at);
      const fraction = Math.min(1, Math.max(0, time - start) / ((next?.at ?? completion) - start));
      const position = current.position + ((next?.position ?? 100) - current.position) * fraction;
      const x = width * position / 100 * Math.min(1, time / 350);
      if (x === lastX) return;
      lastX = x;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#344745';
      ctx.fill(bars);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, x, height);
      ctx.clip();
      ctx.fillStyle = '#8bdfcb';
      ctx.fill(bars);
      ctx.restore();
    }

    function resize() {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      lastX = -1;
      labels.forEach((label, index) => {
        const offset = width * stages[index].position / 100 - label.offsetLeft;
        label.style.setProperty('--line', offset + 'px');
      });
      bars = new Path2D();
      const count = Math.max(1, Math.min(180, Math.floor(width / 3.5)));
      const pitch = width / count;
      const thickness = pitch * .57;
      for (let i = 0; i < count; i++) {
        const sample = i / count * (peaks.length - 1);
        const j = Math.floor(sample);
        const amplitude = peaks[j] + (peaks[j + 1] - peaks[j]) * (sample - j);
        const h = Math.max(thickness, height * amplitude * (.85 + .15 * Math.sin(i * 2.4)));
        bars.roundRect((i + .5) * pitch - thickness / 2, (height - h) / 2, thickness, h, thickness / 2);
      }
      render();
    }

    function tick(now) {
      elapsed += Math.max(0, now - previous);
      previous = now;
      render();
      frame = requestAnimationFrame(tick);
    }
    const sync = () => {
      cancelAnimationFrame(frame);
      render();
      if (!motion.matches && visible && !document.hidden && !this.hasAttribute('paused')) {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    this.sync = sync;
    const size = new ResizeObserver(resize);
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    resize();
    size.observe(canvas);
    view.observe(this);
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', sync);
    this.cleanup = () => {
      size.disconnect();
      view.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', sync);
      motion.removeEventListener('change', sync);
      this.sync = undefined;
    };
  }

  attributeChangedCallback() { this.sync?.(); }
  disconnectedCallback() { this.cleanup(); }
}

customElements.define('voicemail-agents-panel', VoicemailAgentsPanel);
