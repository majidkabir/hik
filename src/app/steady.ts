// How the pictures are drawn in this browser. Has to be the first thing that main.ts loads: a canvas decides at its first getContext.
/** On a desk Edge sometimes loses what is drawn afresh by the graphics card: he disappears, and the stored houses stay on top of each other. There everything is drawn without the card. ?card=0 does that in any browser, ?card=1 in none. */
export function withoutCard(agent: string, asked: string | null): boolean { return asked === '0' || (asked !== '1' && /\bEdg\//.test(agent)); }

export function drawWithoutCard(proto: { getContext: (...given: any[]) => unknown }): void {
  const get = proto.getContext;
  proto.getContext = function (this: unknown, kind: string, how?: object) { return get.call(this, kind, kind === '2d' ? { ...how, willReadFrequently: true } : how); };
}
/** So many pixels at most in the big picture where the card does not help: a large window on a desk is less sharp, and he walks evenly. */
export const MOST = typeof HTMLCanvasElement !== 'undefined' && withoutCard(navigator.userAgent, new URLSearchParams(location.search).get('card')) ? 1.3e6 : Infinity;
if (MOST < Infinity) drawWithoutCard(HTMLCanvasElement.prototype);
