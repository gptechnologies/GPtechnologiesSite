// Count visible time only, preserving the current frame when a panel leaves view.
export function replay(panel: Element, render: (ms: number) => void, still: number) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let elapsed = still;
  let previous = 0;
  let frame = 0;
  let visible = false;
  function tick(now: number) {
    elapsed += Math.max(0, Math.min(now - previous, 100));
    previous = now;
    render(elapsed);
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (reduced.matches) render(still);
    else if (visible && !document.hidden) {
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  render(still);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(panel);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
}
