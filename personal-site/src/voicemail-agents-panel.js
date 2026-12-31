// Illustrative call playback. All timings are in milliseconds of visible time.
const phases = [
  { at: 0, title: 'Incoming call', detail: 'Your customer is calling',
    icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 3v6h6M22 3l-6 6"/><path d="M21 16.5v3a2 2 0 0 1-2.2 2 18 18 0 0 1-7.9-2.8 18 18 0 0 1-5.5-5.5 18 18 0 0 1-2.8-7.9A2 2 0 0 1 4.6 3h3a2 2 0 0 1 2 1.7l.5 3a2 2 0 0 1-.6 2L8.2 11a14 14 0 0 0 4.8 4.8l1.3-1.3a2 2 0 0 1 2-.6l3 .5a2 2 0 0 1 1.7 2.1z"/></svg>' },
  { at: 2000, title: 'AI answered', detail: 'Helping your customer',
    icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 3a6 6 0 0 1 5 5M16 7a2 2 0 0 1 1 1"/><path d="M20 16.5v3a2 2 0 0 1-2.2 2 18 18 0 0 1-7.9-2.8 18 18 0 0 1-5.5-5.5 18 18 0 0 1-2.8-7.9A2 2 0 0 1 3.6 3h3a2 2 0 0 1 2 1.7l.5 3a2 2 0 0 1-.6 2L7.2 11a14 14 0 0 0 4.8 4.8l1.3-1.3a2 2 0 0 1 2-.6l3 .5a2 2 0 0 1 1.7 2.1z"/></svg>' },
  { at: 6100, title: 'Meeting booked', detail: 'Tuesday · 10:00 AM',
    icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-12 5 2 2 4-4"/></svg>' },
  { at: 8600, title: 'Confirmation sent', detail: 'Customer and business notified',
    icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 12 4 4 9-9m-3 9 2 2 7-7"/></svg>' },
];
const completion = 10600;
const cycle = 12000;

const template = document.createElement('template');
template.innerHTML = `
  <section class="voice-panel">
    <div class="voice-copy">
      <h3>Voicemail Agents</h3>
      <p>Replace voicemail with an AI agent that answers client questions, books meetings, schedules follow-ups, and sends confirmations.</p>
    </div>
    <ol>
      ${phases.map(phase => `
        <li>
          <span>${phase.icon}</span>
          <div><strong>${phase.title}</strong><small>${phase.detail}</small></div>
        </li>`).join('')}
    </ol>
    <canvas aria-hidden="true"></canvas>
  </section>
  <style>
    :host { display:block; width:100%; container-type:inline-size; }
    * { box-sizing:border-box; }
    .voice-panel {
      font-family:DM,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
      display:flex;
      flex-direction:column;
      justify-content:space-evenly;
      width:100%;
      aspect-ratio:3;
      min-height:310px;
      padding:0 5.4%;
      color:#f5f5f7;
      border:1px solid #ffffff12;
      border-radius:5px;
      background:
        linear-gradient(180deg,#080a0f14,#080a0f38 37%,transparent 65%,#06090d24),
        linear-gradient(transparent 78%,#090b0fad),
        radial-gradient(circle at 50% 45%,#05080c59 4cqw,#04060a8c 72cqw),
        linear-gradient(108deg,#30232e,#15171e 38%,#11191d 76%,#263831);
    }
    .voice-copy { text-align:center; text-shadow:0 2px 24px #080a10af; }
    :host([hide-copy]) .voice-copy { display:none; }
    h3 { margin:0; font-size:clamp(26px,6.3cqi,85px); letter-spacing:-.055em; line-height:1.05; color:#f8f8fa; }
    p { font-size:clamp(12px,1.65cqi,17px); font-weight:450; line-height:1.55; margin:12px auto 0; max-width:700px; color:#f0f0f1dd; }
    ol { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:1.2cqw; list-style:none; padding:0; margin:0; }
    li {
      display:flex;
      align-items:center;
      gap:1cqw;
      padding:clamp(8px,1.25cqw,26px);
      border:1px solid #88efd338;
      border-radius:clamp(7px,1.15cqw,16px);
      background:#84dbc10b;
      opacity:0;
      transform:translateY(6px);
      color:#d5dcdd;
      font-size:clamp(12px,1.7cqw,24px);
      line-height:1.16;
      letter-spacing:-.025em;
    }
    li.revealed {
      opacity:1;
      transform:none;
      transition:opacity .35s, transform .35s ease-out, border-color .3s, background-color .3s, color .3s;
    }
    li.current { color:white; background:#77e8bd1c; border-color:#8eeac58c; }
    li span {
      width:clamp(26px,3.8cqw,52px);
      aspect-ratio:1;
      flex:none;
      display:grid;
      place-items:center;
      color:#9af0d4;
      background:#9af0d411;
      border:1px solid #9af0d437;
      border-radius:50%;
    }
    svg { width:56%; }
    small { display:block; margin-top:.45em; color:#b9c8c6; font-size:.79em; letter-spacing:0; line-height:1.3; }
    canvas { display:block; width:100%; height:clamp(32px,4.8cqw,84px); }
    @container (max-width:700px) {
      .voice-panel { padding-inline:3%; }
      li { text-align:center; flex-direction:column; justify-content:center; gap:7px; padding:9px 1px; font-size:clamp(9px,2.8cqw,14px); }
      small { display:none; }
    }
    @container (max-width:600px) {
      .voice-panel { aspect-ratio:1.65; }
      .voice-copy { margin-inline:4%; }
      p { font-size:12px; line-height:1.5; margin-top:10px; }
    }
    @media (prefers-reduced-motion:reduce) { li.revealed { transition:none; } }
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
    const cards = [...this.shadowRoot.querySelectorAll('li')];
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let width, height, bars, centers;
    let elapsed = 0, previous = 0, frame = 0, visible = false, active = -1;

    function render() {
      const time = motion.matches ? completion : elapsed % cycle;
      const stage = phases.findLastIndex(phase => time >= phase.at);
      if (stage !== active) {
        cards.forEach((card, i) => {
          card.classList.toggle('revealed', i <= stage);
          card.classList.toggle('current', i === stage);
        });
        active = stage;
      }

      // Interpolate between card centers, then run to the right edge.
      const start = phases[stage].at;
      const end = phases[stage + 1]?.at ?? completion;
      const fraction = Math.min(1, (time - start) / (end - start));
      const x = centers[stage] + (centers[stage + 1] - centers[stage]) * fraction;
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
      if (time < completion) {
        ctx.save();
        ctx.clip(bars);
        const glow = ctx.createLinearGradient(x - 12, 0, x + 12, 0);
        glow.addColorStop(0, 'transparent');
        glow.addColorStop(.5, '#caffee');
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.fillRect(x - 12, 0, 24, height);
        ctx.restore();
      }
    }

    function resize() {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      centers = cards.map(card => {
        const rect = card.getBoundingClientRect();
        return rect.left + rect.width / 2 - bounds.left;
      });
      centers.push(width);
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
      if (visible || motion.matches || elapsed) render();
      else {
        ctx.fillStyle = '#344745';
        ctx.fill(bars);
      }
    }

    function tick(now) {
      elapsed += Math.max(0, now - previous);
      previous = now;
      render();
      frame = requestAnimationFrame(tick);
    }
    const sync = () => {
      cancelAnimationFrame(frame);
      if (motion.matches) render();
      else if (visible && !document.hidden && !this.hasAttribute('paused')) {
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
