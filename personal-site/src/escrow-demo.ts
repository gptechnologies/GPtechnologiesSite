import { replay } from './replay';

export function startEscrowDemo(panel: SVGSVGElement) {
  const phase = panel.querySelector('.phase')!;
  const status = panel.querySelector('.contract-state')!;
  const activity = panel.querySelector('.activity')!;
  const meter = panel.querySelector('.meter')!;
  const indicator = panel.querySelector('.transfer')!;
  const parties = panel.querySelectorAll('.party');
  const labels = panel.querySelectorAll('.milestones text');
  const phases = ['Created', 'Funding', 'Active', 'Settlement', 'Terminal'];
  const stageMs = 2600;
  const cycleMs = stageMs * phases.length;
  let previous = '';

  function render(time: number) {
    const refund = Math.floor(time / cycleMs) % 2 === 1;
    const stage = (time % cycleMs) / stageMs;
    const index = Math.floor(stage);
    const fraction = stage - index;
    const arrived = fraction >= .65;
    const recipient = refund ? 'buyer' : 'seller';
    const key = [refund, index, arrived].join('-');

    if (key !== previous) {
      previous = key;
      const [state, message, participant] = [
        ['Awaiting funding', 'Both parties agreed on the terms, arbitrator and payout rules.', ''],
        arrived ? ['Funds received', 'The buyer deposited 2,500 USDC.', ''] :
          ['Funding in progress', 'The buyer is funding the contract.', 'buyer'],
        ['Funds held in escrow', 'The seller confirmed the agreement.', 'seller'],
        ['Funds held in escrow', 'The selected arbitrator is applying the agreed rules.', 'arbitrator'],
        arrived ? [refund ? 'Buyer refunded' : 'Seller paid', 'The ' + recipient + ' received 2,500 USDC.', recipient] :
          [refund ? 'Refunding buyer' : 'Paying seller', 'The arbitrator approved the ' + (refund ? 'refund.' : 'payout.'), recipient],
      ][index];
      phase.textContent = phases[index];
      status.textContent = state;
      activity.textContent = message;
      parties.forEach(party => {
        const highlight = !!participant && party.classList.contains(participant);
        party.classList.toggle('selected', highlight);
        party.classList.toggle('paid', highlight && index === 4 && arrived);
      });
      labels.forEach((label, i) => label.setAttribute('fill', i <= index ? '#91e9cd' : '#b6aaca'));
      indicator.setAttribute('fill', index === 3 ? '#c8a3ff' : '#89f2d1');
    }

    meter.setAttribute('width', String(658 * Math.min(1, (stage + .35) / phases.length)));
    const moving = index === 1 || index === 3 || index === 4;
    const t = Math.min(1, fraction / (index === 3 ? .95 : .65));
    indicator.setAttribute('opacity', moving ? String(Math.sin(Math.PI * t)) : '0');
    if (!moving) return;
    const x = index === 1 ? 182 + 49*t : index === 3 ? 375 : refund ? 231 - 49*t : 519 + 49*t;
    indicator.setAttribute('transform', 'translate(' + x + ' ' + (index === 3 ? 176 + 45*t : 298) + ')');
  }

  return replay(panel, render, 0);
}
