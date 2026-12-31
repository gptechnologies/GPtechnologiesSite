// Times are milliseconds of visible playback. Positions are percentages of the waveform.
const stages = [
  { at: 0, position: 8, status: 'Ringing', title: 'Phone Rings', detail: 'No one is available' },
  { at: 3000, position: 35, status: 'In progress', title: 'AI picks up', detail: 'Assists caller like a person' },
  { at: 7000, position: 62, status: 'Booked', title: 'Appointment booked', detail: 'Calendar and CRM updated - Tuesday, 10am' },
  { at: 10000, position: 88, status: 'Completed', title: 'Confirmation sent', detail: 'Auto notify all parties' },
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
    <div class="records">
      <div class="live">
        <section>
          <header>Call record <span class="status">Ringing</span></header>
          <div class="caller">
            ${icon('M17 7a5 5 0 1 1-10 0 5 5 0 0 1 10 0M3 22a9 9 0 0 1 18 0')}
            <div>
              <div class="incoming"><strong>Incoming caller</strong><small>Unanswered call</small></div>
              <div class="customer"><strong>New customer</strong><small>Appointment inquiry</small></div>
            </div>
          </div>
          <div class="reveal"><div><div class="handler">Call handled by <span>AI assistant</span></div></div></div>
          <div class="reveal"><div><div class="booking">
            ${icon('M4 5h16a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M7 2v5M17 2v5M2 10h20M8 15l3 3 5-5')}
            <div>Appointment booked<small>Tuesday · 10:00 AM</small></div>
          </div></div></div>
        </section>
        <div class="notice">
          <div>${icon('M5 18a9 9 0 1 1 5 3l-7 1 2-4Z')} SMS · Customer ${delivered}</div>
          <small>You're confirmed for Tuesday at 10 AM.</small>
        </div>
        <div class="notice">
          <div>${icon('M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M2 6l10 7L22 6')} Email · Business ${delivered}</div>
          <small>New appointment booked.</small>
        </div>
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
      align-items:center;
      padding:var(--pad) var(--pad) var(--caption-space, var(--pad));
      color:#eef5f2;
      font:400 clamp(14px,1.48cqw,28px)/1.3 DM, sans-serif;
      transition:opacity .35s;
    }
    .audio {
      position:relative;
      margin-right:3.5cqw;
      font-size:clamp(13px,1.45cqw,28px);
      --wave:clamp(32px,4cqw,76px);
    }
    canvas { display:block; width:100%; height:var(--wave); }
    .timer {
      position:absolute;
      top:calc(100% + 8px);
      color:#94aaa3;
      font:clamp(10px,.96cqw,17px)/1.2 monospace;
    }
    ol { list-style:none; margin:0; padding:0; }
    li {
      position:absolute;
      left:var(--left);
      width:var(--width);
      color:#828885;
      transition:color .4s;
    }
    li:nth-child(1) { --left:1%; --width:42%; }
    li:nth-child(2) { --left:23%; --width:50%; }
    li:nth-child(3) { --left:49%; --width:51%; }
    li:nth-child(4) { --left:75%; --width:25%; }
    li:nth-child(odd) { bottom:100%; padding-bottom:1.65em; }
    li:nth-child(even) { top:100%; padding-top:1.65em; }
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
    li.lit small, li.lit::after, svg, .handler span, .booking { color:var(--mint); }
    .records { display:grid; align-items:start; }
    .records > div { grid-area:1/1; min-width:0; }
    .measure { visibility:hidden; }
    section, .notice {
      padding:var(--pad);
      background:linear-gradient(115deg,#0a110e,#0d1712);
      border:1px solid #29473d;
      border-radius:clamp(10px,1cqw,20px);
    }
    header, .handler, .caller, .booking, .notice > div {
      display:flex;
      gap:.65em;
      align-items:center;
    }
    header, .handler { justify-content:space-between; }
    header { font-size:1.22em; padding-bottom:1.1em; border-bottom:1px solid #283e35; }
    .status {
      padding:.42em 1.2em;
      font-size:.7em;
      border-radius:99px;
      background:#153728;
      color:#94e5bc;
      white-space:nowrap;
    }
    svg { width:1.25em; flex:none; }
    .caller { font-size:1.23em; margin-top:1.1em; align-items:flex-start; }
    .caller > div { display:grid; }
    .caller > div > div { grid-area:1/1; transition:opacity .35s, transform .35s; }
    .caller small { font-size:.8em; }
    .customer, .answered .incoming { opacity:0; transform:translateY(4px); }
    .answered .customer { opacity:1; transform:none; }
    .handler, .booking { margin-top:1.45em; }
    .booking { background:#87ebbb18; border-radius:8px; padding:.65em .85em; }
    .reveal { display:grid; grid-template-rows:0fr; transition:grid-template-rows .4s ease, opacity .4s, transform .4s; }
    .reveal > div { overflow:hidden; }
    .reveal.show, .measure .reveal { grid-template-rows:1fr; }
    .notice {
      margin-top:.65em;
      padding-block:.82em;
      background:linear-gradient(115deg,#0c2119,#0c1914);
      transition:opacity .4s, transform .4s;
    }
    .notice svg:last-child { margin-left:auto; }
    .notice small { margin-top:.8em; }
    .live :is(.notice,.reveal):not(.show) { opacity:0; transform:translateY(6px); }
    .reset { opacity:0; }
    .restart * { transition:none; }
    :host([paused]) * { transition:none; }
    @container (max-width:820px) {
      .demo { grid-template-columns:1fr; padding:0 var(--pad) var(--pad); }
      .audio { margin:8em 0 8em; font-size:clamp(12px,3.1cqw,16px); }
      li:nth-child(2) { --left:24%; --width:37%; }
      li:nth-child(4) { --left:64%; --width:36%; text-align:right; }
      .timer { font-size:clamp(9px,2.4cqw,12px); }
      .records { width:min(100%,480px); justify-self:center; }
      header { padding-bottom:.65em; }
      .caller, .handler, .booking { margin-top:.8em; }
      .notice small { margin-top:.4em; }
    }
    @container (min-width:420px) and (max-width:820px) {
      .audio { margin-block:6em; }
    }
    @media (prefers-reduced-motion:reduce) {
      * { transition:none !important; }
    }
  </style>`;

// Reserve the completed height outside the visible card, including any wrapped text.
const measure = template.content.querySelector('.live').cloneNode(true);
measure.className = 'measure';
measure.setAttribute('aria-hidden', 'true');
template.content.querySelector('.records').append(measure);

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
    const record = demo.querySelector('.live');
    const status = record.querySelector('.status');
    const timer = demo.querySelector('.timer');
    const reveals = record.querySelectorAll('.reveal');
    const notices = record.querySelectorAll('.notice');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let width, height, bars;
    let elapsed = 0, previous = 0, frame = 0, visible = false;
    let active = -1, seconds = -1, lastX = -1;

    function render() {
      const time = motion.matches ? cycle : elapsed % cycle;
      const stage = stages.findLastIndex(item => time >= item.at);
      if (stage !== active) {
        status.textContent = stages[stage].status;
        record.classList.toggle('answered', stage >= 1);
        reveals[0].classList.toggle('show', stage >= 1);
        reveals[1].classList.toggle('show', stage >= 2);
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
