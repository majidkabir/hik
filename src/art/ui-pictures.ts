// The things on the wall inside the front door of number 7. tools/art-ui.mjs turns them into src/art/ui/*.svg for ui.css.
import type { GameView, HouseView } from '../contract';
import { HC, SOCK } from './hik';
import { drawHouse } from './house';
import { drawText } from './lettering';
import { circle, type Ctx, moved, parse, Pen, poly, spline } from './pen';
import { INK } from './places';

export const PICTURES: Record<string, [number, number]> = { 'sound-on': [100, 100], 'sound-off': [100, 100], 'vibration-on': [100, 100], 'vibration-off': [100, 100], 'calm-on': [100, 100], 'calm-off': [100, 100], 'mat-en': [170, 62], 'mat-da': [170, 62] };
export function drawPicture(ctx: Ctx, id: string): void {
  const p = new Pen(ctx), w = 4.4; p.amp = 0; p.fine = 2; p.begin(3); ctx.save();
  const L = (s: string, k = 1, c?: string): void => p.line(parse(s), w * k, c), F = (s: string, c: string, k = 1): void => p.shape(parse(s), c, w * k);
  switch (id) {
    case 'sound-on': case 'sound-off': { // a bell on a spring, or a bell with a sock in it
      const on = id === 'sound-on'; F('14,10! 34,8! 35,26! 15,27! z', '#3a5aa8'); L('34,17 46,8 60,9 62,20', 1.5); L('56,16 66,20 58,24 66,28', 0.8);
      ctx.save(); ctx.translate(60, 28); ctx.rotate(on ? 0.3 : 0); ctx.translate(-60, -28);
      F('60,26 48,30 43,46 36,62 34,70! 86,70! 84,62 77,46 72,30 z', '#ffc81f', 1.1); L('46,50 45,60', 1, '#fff'); L('33,70 60,73 87,70', 1.3); if (on) p.shape(circle(60, 79, 6), '#e07b00', w * 0.9);
      ctx.restore();
      if (on) { L('20,46 13,54 17,64'); L('9,42 1,55 7,71', 0.9); L('90,40 97,48 95,58'); L('98,30 108,46 104,64', 0.9); }
      else { p.shape(moved(parse(SOCK), 62, 80, -0.5, -1.5, 1.5), '#fff', w); p.line(moved(parse('-4,-5 5,-5.5'), 62, 80, -0.5, -1.5, 1.5), w * 1.5, HC.green); p.line(moved(parse('-5,0 4,-0.5'), 62, 80, -0.5, -1.5, 1.5), w * 1.5, HC.green); }
      break;
    }
    case 'vibration-on': case 'vibration-off': { // a washing machine. when it spins, it walks
      const on = id === 'vibration-on'; if (on) { ctx.translate(50, 50); ctx.rotate(0.13); ctx.translate(-50, -54); L('30,82 26,94 16,95', 1.4); L('66,82 74,90 84,86', 1.4); } else { F('22,86! 32,86! 31,92! 23,92! z', '#3a3550', 0.8); F('66,86! 76,86! 75,92! 67,92! z', '#3a3550', 0.8); }
      F('16,14! 82,12! 84,86! 15,87! z', '#fff', 1.1); L('17,30 82,29', 0.9); p.shape(circle(27, 22, 4), '#f5222d', w * 0.7); L('42,22 60,21', 0.9); p.shape(circle(50, 58, 20), '#9fd4f5', w * 1.1);
      if (on) { p.line(spline([[36, 60], [44, 50], [52, 62], [64, 52]], false), w * 1.2, HC.shoe); p.line(spline([[40, 68], [50, 58], [60, 68]], false), w * 1.2, '#f5222d'); L('6,30 0,38 5,46'); L('4,60 -3,68 3,76'); L('94,26 100,34 95,42'); }
      else { L('38,55 43,58 48,55'); L('54,55 59,58 64,55'); L('45,67 55,67', 0.9); }
      break;
    }
    case 'calm-on': case 'calm-off': { // the house sits, or it cannot
      const calm = id === 'calm-on'; ctx.save(); ctx.translate(12, calm ? 95 : 80); ctx.scale(0.215, 0.215); if (!calm) ctx.rotate(-0.09);
      const h: HouseView = { x: 0, gag: 'overRoof', phase: 'waiting', p: calm ? 1 : 0 }; p.fine = 1; drawHouse(p, h, { t: 0, hik: { x: -4, y: 0 }, house: h, pickups: [] } as unknown as GameView, { lw: 13, t: 0, step: 0, calm: true, night: 1, hikDx: 0, tr: (k) => k, ink: INK, biro: false }, 'back'); ctx.restore();
      if (!calm) { L('20,92 34,95', 1.1); L('48,96 66,96', 1.1); L('78,95 90,91', 1.1); } else L('6,96 50,97 96,96', 1.1); break;
    }
    case 'mat-en': case 'mat-da': {
      p.shape(poly([6, 8, 162, 4, 166, 54, 4, 57]), '#c98242', w * 1.1); for (let i = 0; i < 9; i++) { L(`6,${12 + i * 5} 1,${12.5 + i * 5}`, 0.6, '#7a4526'); L(`166,${9 + i * 5} 170,${9 + i * 5}`, 0.6, '#7a4526'); }
      const t = id === 'mat-en' ? 'WELCOME' : 'VELKOMMEN'; drawText(ctx, t, 85, id === 'mat-en' ? 42 : 40, id === 'mat-en' ? 31 : 25, { weight: 0.17, align: 'center', color: INK, seed: 3 }); break;
    }
    default: break;
  }
  ctx.restore();
}
