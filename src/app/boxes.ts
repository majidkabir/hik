// ?debug=1: what can be hit, and nothing else.
import type { GameView } from '../contract';
import { HOUSE } from '../core/tuning';
import type { Translate } from './stage';

const GROUND = 0.715; // of the height, as in src/art/index.ts, so that boxes can be laid over a picture

export function drawBoxes(ctx: CanvasRenderingContext2D, v: GameView, w: number, h: number, tr: Translate): void {
  const k = w / v.streetW, floor = h * GROUND, X = (x: number): number => (x - v.camX) * k, Y = (x: number, y: number): number => floor - (y + v.slopeAt(x)) * k;
  const box = (x: number, y: number, bw: number, bh: number, color: string): void => { ctx.strokeStyle = color; ctx.strokeRect(X(x), Y(x, y + bh), bw * k, bh * k); };
  const text = (s: string, x: number, y: number): void => ctx.fillText(s, X(x), Y(x, y));
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#222'; ctx.font = '12px monospace'; ctx.lineWidth = 2;
  ctx.fillText(`${v.dist.toFixed(1)} m  place ${v.place}  night ${v.night}  ${v.tricks.join(' + ')}  seed ${v.seed}`, 10, 80);
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) { const x = v.camX + (i / 60) * v.streetW; ctx.lineTo(X(x), Y(x, 0)); }
  ctx.strokeStyle = '#222'; ctx.stroke();
  for (const o of v.obstacles) {
    if (o.gone) continue;
    ctx.globalAlpha = o.ghost ?? (o.aside ? 0.2 : 1);
    if (o.hi === 0) box(o.x, -0.6, o.w, 0.6, '#c00'); else box(o.x, o.lo + (o.y ?? 0), o.w, o.hi - o.lo, o.fallen?.every(f => f === 1) ? '#9c9' : '#c00');
    text(o.id, o.x, o.lo + 0.1); ctx.globalAlpha = 1;
  }
  for (const p of v.pickups) if (!p.taken) { box(p.x - 0.15, p.y - 0.15, 0.3, 0.3, '#06c'); text(p.id, p.x, p.y + 0.3); }
  if (v.house) { box(v.house.x, 0, HOUSE.width, 3.6, '#888'); text(`${v.house.gag} ${v.house.phase} ${v.house.p.toFixed(2)} ${v.house.keyCm?.toFixed(0) ?? ''}`, v.house.x, 3.8); }
  for (const m of v.marks) { ctx.globalAlpha = m.strength; ctx.font = 'bold 24px monospace'; text(m.kind === 'o' ? 'o' : 'x', m.x - 0.12, (m.y ?? -0.55) + 0.1); ctx.globalAlpha = 1; }
  for (const l of v.lids ?? []) text(String(l.n), l.x, l.y + 0.3);
  if (v.thumb) box(v.thumb.x, -0.8, v.thumb.xEnd - v.thumb.x, 0.2, v.thumb.down ? '#c0c' : '#ccc');
  ctx.font = '12px monospace';
  v.texts.forEach((t, i) => text(tr(t.key, t.vars), t.x, -1.2 - (i % 6) * 0.35));
  box(v.hik.x - 0.25, v.hik.y, 0.5, v.hik.hitH, v.hik.holding ? '#c0c' : '#e39');
  text(`${v.hik.mode} ${v.hik.hold.toFixed(2)}${v.hik.big ? ' BIG' : ''}${v.hik.hats ? ` hats ${v.hik.hats}` : ''}`, v.hik.x - 0.25, v.hik.y + 1);
}
