import { startEscrowDemo } from '../escrow-demo';
import { startCotDemo } from '../cot-demo';
import crow from './crow.svg?raw';
import cot from './cot.svg?raw';
import './style.css';

const demos = {
  crow: { markup: crow, start: startEscrowDemo },
  cot: { markup: cot, start: startCotDemo },
};

class GalleryReplay extends HTMLElement {
  static observedAttributes = ['paused'];
  private playback?: ReturnType<typeof startEscrowDemo>;

  connectedCallback() {
    if (this.closest('[inert]')) return;
    const name = this.dataset.demo;
    if (name !== 'crow' && name !== 'cot') return;
    const demo = demos[name];
    this.innerHTML = demo.markup;
    const panel = this.querySelector('svg')!;
    this.playback = demo.start(panel);
    this.attributeChangedCallback();
  }

  attributeChangedCallback() {
    this.playback?.setPaused(this.hasAttribute('paused'));
  }

  disconnectedCallback() {
    this.playback?.dispose();
    this.playback = undefined;
  }
}

customElements.define('gallery-replay', GalleryReplay);
