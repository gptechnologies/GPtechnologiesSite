import './gallery-previews/gallery-replay';
import './scanner-demo';
import './voicemail-agents-panel.js';

// Route previously shared project links to the current portfolio pages.
function resolveLegacyLink() {
  const { hash, search } = location;
  if (/^#(example|how|pricing|faq|contact|compatibility)$/.test(hash) ||
      new URLSearchParams(search).has('demo')) {
    const section = hash === '#how' ? '#under-the-hood' : hash === '#example' ? '#call-preview' : '#overview';
    location.replace('/work/voicemail' + section);
  } else if (/^#(chainideas|crow|cot|purchase-offer|audit|voicemail|forecasting|rfp|billing)$/.test(hash)) {
    location.replace('/work' + search + hash);
  }
}
resolveLegacyLink();
window.addEventListener('hashchange', resolveLegacyLink);

const brand = document.querySelector<HTMLElement>('.hero-center')!;
const hero = document.querySelector('header')!;

// Drive the slide and scale together, easing into the sticky position.
function updateHeader() {
  const distance = Math.min(1, Math.max(0, scrollY / (hero.offsetHeight * .48)));
  brand.classList.toggle('compact', distance > .35);
  brand.style.setProperty('--progress', String(1 - (1 - distance) ** 1.5));
}
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('resize', updateHeader);

let overlay: HTMLElement | undefined;
function clearTransition() {
  overlay?.remove();
  overlay = undefined;
}
window.addEventListener('pageshow', clearTransition);
window.addEventListener('pagehide', clearTransition);

for (const panel of document.querySelectorAll<HTMLAnchorElement>('a.panel[href]')) {
  panel.addEventListener('click', async event => {
    if (panel.classList.contains('voice') || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey ||
        matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    event.preventDefault();
    if (overlay) return;
    const { top, left, width, height } = panel.getBoundingClientRect();
    const layer = document.createElement('div');
    overlay = layer;
    layer.inert = true;
    layer.style.cssText = 'position:fixed;inset:0;z-index:2;background:#06080c';
    const copy = panel.cloneNode(true) as HTMLElement;
    copy.style.cssText = `position:absolute;left:${left}px;top:${top}px;width:${width}px;height:${height}px`;
    copy.querySelector('div')?.remove();
    layer.append(copy);
    document.body.append(layer);
    const scale = Math.max(innerWidth / width, innerHeight / height);
    const dx = (innerWidth - width) / 2 - left;
    const dy = (innerHeight - height) / 2 - top;
    const timing = { duration: 390, easing: 'cubic-bezier(.35,0,.35,1)', fill: 'forwards' as const };
    layer.animate([{ background: 'transparent' }, { background: '#06080c' }], timing);
    await copy.animate([
      { transform: 'none', opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 0 },
    ], timing).finished;
    location.assign(panel.href);
    window.setTimeout(clearTransition, 2500);
  });
}
