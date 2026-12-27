import { describe, expect, it } from 'vitest';
import { createPulse, PULSE } from '../src/audio/pulse';

/** A card, and a game that draws 60 pictures a second. */
function phone(state = 'running', ticking = true) {
  const card = { state, currentTime: 0, resumed: 0, suspended: 0, async resume() { card.resumed++; }, async suspend() { card.suspended++; } };
  const p = createPulse(); let at = 1000, ask = 0;
  const run = (ms: number): void => { for (const to = at + ms; at < to;) { at += 16; if (ticking && card.state === 'running') card.currentTime += 0.016; if (p.look(card, at)) ask++; } };
  return { card, p, run, get at() { return at; }, sleep(ms: number) { at += ms; }, set ticking(v: boolean) { ticking = v; }, get ask() { return ask; } };
}

describe('the pulse of the sound', () => {
  it('leaves a healthy card alone', () => {
    const a = phone(); a.run(60_000); expect(a.card.resumed + a.card.suspended + a.ask).toBe(0); expect(a.p.touch()).toBe(false);
  });
  it('goes on asking one that stays interrupted, and wants another at a touch', () => {
    const a = phone(); a.run(3000); a.card.state = 'interrupted'; a.run(500); expect(a.p.touch()).toBe(false);
    a.run(2500); expect(a.card.resumed).toBeGreaterThanOrEqual(3); expect(a.ask).toBe(0); expect(a.p.touch()).toBe(true);
    a.card.state = 'running'; a.run(200); expect(a.p.touch()).toBe(false);
  });
  it('sees that the clock of a running one stands still, shakes it, and then wants another by itself', () => {
    const a = phone('running', false); a.run(PULSE.again + 100); expect(a.card.suspended).toBe(1); expect(a.ask).toBe(0);
    a.run(PULSE.sick); expect(a.ask).toBe(1);
  });
  it('does not blame the card for the sleep of the game', () => {
    const a = phone(); a.run(1000); a.p.rest(); a.sleep(60_000); a.card.state = 'suspended'; a.run(100); expect(a.p.touch()).toBe(false); expect(a.card.resumed).toBe(0);
  });
  it('gives up after a few new ones that did not help, and trusts again once one has worked', () => {
    const a = phone('running', false); let made = 0;
    for (let i = 0; i < 40; i++) { const was = a.ask; a.run(1000); if (a.ask > was) { made++; a.p.renewed(a.at); } }
    expect(made).toBe(PULSE.most);
    a.ticking = true; a.run(1000); a.ticking = false; a.run(PULSE.trust); expect(a.ask).toBeGreaterThan(made);
  });
});
