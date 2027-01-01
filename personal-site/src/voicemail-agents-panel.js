// Times are in milliseconds. Each marker sits at a percentage of the waveform.
const stages = [
  {
    at: 0, position: 9, title: 'Phone Rings', detail: 'No one is available',
    action: 'Incoming call', result: 'No answer',
  },
  {
    at: 2000, position: 33, title: 'AI picks up', detail: 'Assists caller like a person',
    action: 'AI answered', result: 'Appointment inquiry',
  },
  {
    at: 5000, position: 58, title: 'Appointment booked', detail: 'Calendar and CRM updated - Tuesday, 10am',
    action: 'Appointment booked', result: 'Tuesday · 10:00 AM',
  },
  {
    at: 8000, position: 83, title: 'Confirmation sent', detail: 'Auto notify all parties',
    action: 'Confirmation sent', result: 'SMS + email sent',
  },
];
const cycle = 12000;
const fade = 250;
const waveformEnd = cycle - 2 * fade;

function formatTime(milliseconds) {
  return '00:' + String(Math.floor(milliseconds / 1000)).padStart(2, '0');
}

function icon(path) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
}

const delivered = icon('M4 12l5 5L20 6');
const template = document.createElement('template');
template.innerHTML = `
  <div class="demo">
    <div class="audio">
      <div class="captions">
        ${stages.map(stage => `
          <div class="caption">
            <strong>${stage.title}</strong>
            <span>${stage.detail}</span>
          </div>`).join('')}
      </div>
      <div class="wave">
        <canvas></canvas>
        ${stages.map((stage, index) => `
          <span class="tag" style="left:${stage.position}%">${index + 1}</span>`).join('')}
      </div>
      <div class="timer">00:00 / ${formatTime(cycle)}</div>
    </div>
    <div class="timeline">
      ${stages.map((stage, index) => `
        <div class="action">
          <span class="tag">${index + 1}</span>
          <strong>${stage.action}</strong>
          <span class="result">${stage.result}</span>
        </div>`).join('')}
      <div class="notice">
        ${icon('M5 18a9 9 0 1 1 5 3l-7 1 2-4Z M8 12h.1M12 12h.1M16 12h.1')}
        <div>SMS · Customer<small>You're confirmed for Tuesday at 10 AM.</small></div>
        ${delivered}
      </div>
      <div class="notice">
        ${icon('M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M2 6l10 7L22 6')}
        <div>Email · Business<small>New appointment booked: Tuesday at 10 AM.</small></div>
        ${delivered}
      </div>
    </div>
  </div>
  <style>
    :host { display:block; container-type:inline-size; background:#000; }
    * { box-sizing:border-box; }
    .demo {
      --mint:#80efd1;
      --pad:clamp(14px,1.75cqw,36px);
      --tag:1.36em;
      --gap:.86em;
      display:grid;
      grid-template-columns:minmax(0, 1.2fr) minmax(0, 1fr);
      align-items:center;
      gap:3cqw;
      padding:calc(1.6 * var(--pad)) var(--pad) var(--caption-space, var(--pad));
      color:#f6f6f6;
      font:400 clamp(13px,1.66cqw,30px)/1.25 DM, sans-serif;
      transition:opacity ${fade}ms;
    }
    /* Overlap the captions so the longest one always sets the height. */
    .captions { display:grid; text-align:center; margin-bottom:1.8em; }
    .caption { grid-area:1/1; align-self:center; color:var(--mint); font-size:1.34em; }
    .caption strong { display:block; font-size:1.48em; color:white; letter-spacing:-.03em; }
    .caption span { display:block; margin-top:.12em; }
    .wave { position:relative; padding-block:calc(var(--tag) + .4em); }
    canvas { display:block; width:100%; height:clamp(26px,4.1cqw,78px); }
    .timer { margin-top:.35em; color:#a0afac; font:clamp(10px,1.2cqw,20px)/1.2 monospace; }
    .tag {
      display:grid;
      place-items:center;
      width:var(--tag);
      height:var(--tag);
      border:clamp(1px,.12cqw,2px) solid var(--mint);
      border-radius:.37em;
      color:var(--mint);
      font-weight:700;
      line-height:1;
      transition:color .25s, background-color .25s, opacity .3s, transform .3s;
    }
    .wave .tag { position:absolute; translate:-50% 0; }
    .wave .tag:nth-of-type(odd) { top:0; }
    .wave .tag:nth-of-type(even) { bottom:0; }
    .tag.current, .current .tag { background:var(--mint); color:#061a15; }
    .timeline { display:grid; row-gap:.63em; }
    .action, .notice {
      display:grid;
      grid-template-columns:auto minmax(0,1fr) auto;
      align-items:center;
      column-gap:var(--gap);
    }
    .action strong { letter-spacing:-.02em; }
    .result { text-align:right; font-size:.94em; }
    .action:nth-child(3) .result, svg { color:var(--mint); }
    .notice {
      margin-left:calc(var(--tag) + var(--gap));
      background:linear-gradient(110deg,#091711,#050c09);
      border:1px solid #305445;
      border-radius:.55em;
      padding:.38em .7em;
      column-gap:.75em;
    }
    .notice div { padding-left:1em; border-left:1px solid #477566; font-size:.75em; font-weight:700; }
    .notice small { display:block; font-size:.95em; font-weight:400; margin-top:.14em; }
    svg { width:1.1em; }
    .notice svg:last-child { stroke-width:3; }
    .caption, .action, .notice { transition:opacity .3s, transform .3s; }
    .caption:not(.current), .wave .tag:not(.show), .timeline > div:not(.show) {
      opacity:0;
      transform:translateY(4px);
    }
    .caption:not(.current) { transition-duration:.2s; }
    .caption.current { transition-delay:.2s; }
    .reset { opacity:0; }
    .restart *, :host([paused]) * { transition:none; }
    @container (max-width:820px) {
      .demo {
        grid-template-columns:minmax(0,1fr);
        gap:2.25em;
        font-size:clamp(13px,3.52cqw,19px);
      }
      .timeline { width:min(100%,560px); padding-inline:2cqw; justify-self:center; row-gap:.82em; }
      .captions { margin-bottom:1.3em; }
      .caption { font-size:1.05em; }
      .caption strong { font-size:1.4em; }
      .notice div { font-size:max(11px,.75em); }
    }
    @container (max-width:365px) {
      .demo { --gap:.55em; }
      .timeline { padding-inline:0; }
      .action { grid-template-columns:auto minmax(0,1fr) minmax(0,1fr); }
      .notice { padding:.5em; column-gap:.5em; }
      .notice div { padding-left:.55em; }
    }
    @media (prefers-reduced-motion:reduce) {
      *, .demo { transition:none !important; }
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
    const captions = demo.querySelectorAll('.caption');
    const markers = demo.querySelectorAll('.wave .tag');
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
        actions.forEach((action, index) => {
          captions[index].classList.toggle('current', index === stage);
          markers[index].classList.toggle('current', index === stage);
          markers[index].classList.toggle('show', index <= stage);
          action.classList.toggle('current', index === stage);
          action.classList.toggle('show', index <= stage);
        });
        active = stage;
      }
      notices[0].classList.toggle('show', time >= 8450);
      notices[1].classList.toggle('show', time >= 9250);
      demo.classList.toggle('reset', !motion.matches && time >= cycle - fade);
      demo.classList.toggle('restart', time < fade);

      // Finish the last bar before fading out so the endpoint is visible.
      const playback = time >= waveformEnd ? cycle : time;
      const nextSecond = Math.floor(playback / 1000);
      if (nextSecond !== seconds) {
        seconds = nextSecond;
        timer.textContent = formatTime(playback) + ' / ' + formatTime(cycle);
      }

      const current = stages[stage];
      const next = stages[stage + 1];
      const start = Math.max(fade, current.at);
      const fraction = Math.min(1, Math.max(0, time - start) / ((next?.at ?? waveformEnd) - start));
      const position = current.position + ((next?.position ?? 100) - current.position) * fraction;
      const x = width * position / 100 * Math.min(1, time / fade);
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
