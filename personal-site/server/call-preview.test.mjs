import test from 'node:test';
import assert from 'node:assert/strict';
import { createSimulation, fixture } from './call-preview.mjs';

test('separates business summaries, rejects mismatches and ignores recipient substitution', () => {
  const sim = createSimulation();
  const auto = fixture('auto'),
    salon = fixture('salon');
  assert.equal(sim.record({ ...auto, assistant: salon.assistant }), 'quarantined');
  assert.equal(sim.record({ ...auto, recipient: 'preview-inbox-salon' }), 'callback');
  assert.equal(sim.record(auto), 'duplicate');
  assert.equal(sim.record({ ...salon, callId: auto.callId }), 'quarantined');
  assert.equal(sim.record(salon), 'callback');
  const shop = sim.inbox('preview-inbox-auto');
  assert.equal(shop.length, 1);
  assert.match(shop[0].message, /Maya Chen/);
  const stylist = sim.inbox('preview-inbox-salon');
  assert.equal(stylist.length, 1);
  assert.match(stylist[0].message, /unconfirmed.*Friday afternoon/);
  assert.match(stylist[0].message, /Tomorrow before noon/);
  assert.doesNotMatch(stylist[0].message, /Maya/);
});
test('incomplete calls, contradictions and unconfirmed numbers require manual review', () => {
  const sim = createSimulation();
  for (const [i, change] of [
    { numberSource: 'caller_id' },
    { callbackNumber: null },
    { needsReview: true },
    { disposition: 'spam' },
    { callbackNumber: '123' },
  ].entries()) {
    const event = fixture('home');
    Object.assign(event.summary, change);
    assert.equal(sim.record({ ...event, callId: 'bad-' + i }), 'review');
  }
  assert.equal(sim.record({ ...fixture('home'), summary: null }), 'review');
  for (const item of sim.inbox('preview-inbox-home'))
    assert.doesNotMatch(item.message, /Chris|555|Callback requested/);
});
