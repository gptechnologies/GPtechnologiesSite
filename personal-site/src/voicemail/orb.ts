// The original mockup's seeded particles and three interference bands.
export function animateOrb(c: HTMLCanvasElement, ctx: CanvasRenderingContext2D, scene: HTMLElement) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0,
    height = 0,
    pixel = 1,
    frame = 0,
    last = 0,
    running = false,
    px = 0,
    py = 0,
    dx = 0,
    dy = 0;
  let paused = false,
    onScreen = true,
    phase = 1.5,
    slowFrames = 0;
  let sparse = navigator.hardwareConcurrency <= 4;
  const { sin, cos, PI, pow } = Math,
    tau = PI * 2;
  let seed = 398;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const sparks = Array.from({ length: 1560 }, () => [
    rand() * tau,
    0.88 + pow(rand(), 2) * 0.85,
    rand() * 0.95 + 0.2,
    rand() * tau,
    rand(),
  ]);
  const lightSparks = sparks.slice(0, 780);
  function glow(x: number, y: number, r: number, color: string) {
    let g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function paint(t: number) {
    ctx.setTransform(pixel, 0, 0, pixel, 0, 0);
    ctx.clearRect(0, 0, width, height);
    dx += (px - dx) * 0.055;
    dy += (py - dy) * 0.055;
    let s = width / 1.68 / 540;
    ctx.translate(width * 0.5 + s * dx * 8, height * 0.5 + s * dy * 9);
    ctx.scale(s, s);
    ctx.globalCompositeOperation = 'lighter';
    glow(-97, -82, 242, 'rgba(0,234,199,.14)');
    glow(98, 61, 250, 'rgba(42,103,255,.19)');
    glow(0, 0, 215, 'rgba(16,88,93,.12)');
    ctx.save();
    ctx.rotate(-0.32 + sin(t * 0.26) * 0.12);
    let grad = ctx.createLinearGradient(-156, -141, 156, 141);
    for (let [pt, col] of [
      [0, '#2be9b6'],
      [0.23, '#66ffd6'],
      [0.43, '#27dfef'],
      [0.7, '#3689ff'],
      [1, '#7672ff'],
    ] as const)
      grad.addColorStop(pt, col);
    ctx.strokeStyle = grad;
    ctx.fillStyle = grad;
    for (let [angle, r, size, phase, v] of sparse ? lightSparks : sparks) {
      let a = angle + t * (0.015 + v * 0.045),
        rad = 201 * r + 15 * sin(3 * a + t * 0.4 + phase);
      let x = rad * cos(a),
        y = rad * sin(a);
      ctx.globalAlpha = (0.45 + 0.33 * cos(phase + t * 1.3)) * (1.86 - r);
      ctx.fillRect(x, y, size * 1.25, size * 1.25);
    }
    const slices = 174;
    for (let band = 0; band < 3; band++) {
      const count = (band === 0 ? 92 : 52) / (sparse ? 2 : 1);
      let p = band * 2.09 + t * 0.44;
      for (let i = 0; i < count; i++) {
        let u = i / count,
          v = u * 2 - 1;
        let strength = 0.4 + 0.6 * pow(cos(v * PI * 0.5), 2);
        ctx.globalAlpha = (band === 0 ? 0.31 : 0.23) * strength;
        ctx.lineWidth = i % 10 === 1 ? 1.21 : 0.64;
        ctx.beginPath();
        for (let j = 0; j <= slices; j++) {
          const a = (j * tau) / slices;
          const lobe =
            sin(3 * a + p + v * 0.85) * 0.105 + cos(2 * a - t * 0.55 + band * 0.9 + u * 1.9) * 0.086;
          let rad =
            177 + 44 * v + 177 * lobe + 15 * sin(4 * a + v * 2.4 + p) + 6 * cos(5 * a - v * 1.2 - p);
          let x = rad * cos(a) + v * 18 * sin(2 * a + p) + 14 * sin(a + p * 0.73) + dx * v * 13;
          let y = rad * sin(a) + 18 * sin(a * 2 + v * 2.2 + p) + 14 * cos(a * 3 - p) + dy * v * 13;
          if (j === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 0.68;
    for (let j = 0; j < 380; j++) {
      const a = (tau * j) / 380,
        p = t * 0.44;
      let rad = 210 + 15 * sin(3 * a + p) + 21 * cos(2 * a - t * 0.55) + 8 * sin(4 * a + p);
      ctx.fillRect(rad * cos(a), rad * sin(a), 1.2, 1.2);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  function draw(now: number) {
    if (!running) return;
    const elapsed = now - last;
    if (elapsed >= 1000 / 31) {
      phase += Math.min(elapsed, 80) / 1000;
      paint(phase);
      if (elapsed > 48 && ++slowFrames > 12) sparse = true;
      last = now;
    }
    frame = requestAnimationFrame(draw);
  }
  function sync() {
    cancelAnimationFrame(frame);
    running = !paused && !reduce.matches && !document.hidden && onScreen;
    scene.closest('.intro')?.classList.toggle('still', !running);
    if (running) {
      last = performance.now();
      frame = requestAnimationFrame(draw);
    } else if (reduce.matches) {
      phase = 1.5;
      px = py = dx = dy = 0;
      paint(phase);
    }
  }
  function resize() {
    width = c.clientWidth;
    height = c.clientHeight;
    pixel = Math.min(devicePixelRatio || 1, 1.8);
    c.width = width * pixel;
    c.height = height * pixel;
    paint(phase);
  }
  function move(e: PointerEvent) {
    const b = scene.getBoundingClientRect();
    px = ((e.clientX - b.left) / b.width) * 2 - 1;
    py = ((e.clientY - b.top) / b.height) * 2 - 1;
  }
  function leave() {
    px = py = 0;
  }
  const size = new ResizeObserver(resize);
  const observer = new IntersectionObserver(([o]) => {
    onScreen = o.isIntersecting;
    sync();
  });
  size.observe(c);
  observer.observe(c);
  resize();
  sync();
  reduce.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  scene.addEventListener('pointermove', move);
  scene.addEventListener('pointerleave', leave);
  return {
    pause(value: boolean) {
      paused = value;
      sync();
    },
    dispose() {
      running = false;
      cancelAnimationFrame(frame);
      size.disconnect();
      observer.disconnect();
      reduce.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      scene.removeEventListener('pointermove', move);
      scene.removeEventListener('pointerleave', leave);
    },
  };
}
