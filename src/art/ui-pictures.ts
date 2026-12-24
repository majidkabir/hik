// The things on the wall inside the front door of number 7. tools/art-ui.mjs turns them into src/art/ui/*.svg for ui.css.
import type { GameView, HouseView } from '../contract';
import { drawHat, HC, SHOE, SOCK } from './hik';
import { drawHouse } from './house';
import { drawText, script } from './lettering';
import { circle, type Ctx, moved, parse, Pen, poly, spline } from './pen';
import { INK } from './places';

export { learn } from './lettering'; // the mat in Persian needs its letters
export const PICTURES: Record<string, [number, number]> = { 'sound-on': [100, 100], 'sound-off': [100, 100], 'music-on': [100, 100], 'music-off': [100, 100], 'vibration-on': [100, 100], 'vibration-off': [100, 100], 'calm-on': [100, 100], 'calm-off': [100, 100], 'mat-en': [170, 62], 'mat-da': [170, 62], 'mat-fa': [170, 62], hall: [350, 170] };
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
    case 'music-on': case 'music-off': { // somebody in the street plays the trumpet, or has been asked not to
      const on = id === 'music-on';
      F('10,12! 60,10! 62,84! 9,85! z', '#fff', 1.1); F('17,19! 54,17! 55,77! 16,78! z', on ? '#2a2358' : '#ffb547'); F('3,84! 68,82! 67,93! 4,94! z', '#2c9a55');
      if (on) { // the shutter stands open on the left, a cheek and a hand can be seen
        F('10,14! -3,20! -4,80! 10,84! z', '#ee4327'); L('4,24 3,76', 0.8);
        p.shape(circle(25, 47, 12, 13), HC.pink, w); L('19,42 23,39 27,42', 0.9); p.shape(circle(33, 52, 7.5), HC.pinkL, w * 0.8);
        F('40,49! 72,45 84,38 96,22! 101,48! 98,74! 85,60 72,56 40,56! z', '#ffc81f', 1.1); L('50,56 50,68 70,68 70,56', 1.3); L('52,48 52,39', 1.3); L('60,47 60,37', 1.3); L('68,46 68,38', 1.3); L('86,42 92,34', 1, '#fff'); F('47,58 58,57 63,63 56,70 46,67 z', HC.pink, 0.8);
        L('78,6 76,18', 1.1); L('78,6 90,3 88,15', 1.1); p.fill(circle(73, 19, 4.4, 3.4), INK); p.fill(circle(85, 16, 4.4, 3.4), INK);
      } else { // shut. The shutters too
        F('10,13! 35,12! 35,84! 9,85! z', '#ee4327'); F('36,12! 61,11! 62,83! 36,84! z', '#ee4327'); for (const y of [24, 36, 48, 60, 72]) { L(`15,${y} 30,${y - 1}`, 0.8, '#8a2a16'); L(`41,${y - 1} 56,${y - 2}`, 0.8, '#8a2a16'); }
        L('29,49 43,48', 1.6); // and bolted
      }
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
    case 'mat-en': case 'mat-da': case 'mat-fa': {
      p.shape(poly([6, 8, 162, 4, 166, 54, 4, 57]), '#c98242', w * 1.1); for (let i = 0; i < 9; i++) { L(`6,${12 + i * 5} 1,${12.5 + i * 5}`, 0.6, '#7a4526'); L(`166,${9 + i * 5} 170,${9 + i * 5}`, 0.6, '#7a4526'); }
      if (id === 'mat-fa') { const was = script.lang; script.lang = 'fa'; drawText(ctx, 'خوش آمدید', 85, 37, 29, { weight: 0.15, align: 'center', color: INK, seed: 3 }); script.lang = was; break; }
      const t = id === 'mat-en' ? 'WELCOME' : 'VELKOMMEN'; drawText(ctx, t, 85, id === 'mat-en' ? 42 : 40, id === 'mat-en' ? 31 : 25, { weight: 0.17, align: 'center', color: INK, seed: 3 }); break;
    }
    case 'hall': {
      const floor = (x0: number, x1: number, y: number): void => p.line({ closed: false, p: [x0, y, (x0 + x1) / 2, y + 2, x1, y - 1, (x0 + x1) / 2, y + 5, x0 + 12, y + 5] }, 5, '#a86a35');
      floor(14, 150, 158); floor(168, 262, 158); floor(272, 340, 160);
      // a rack for two shoes. One of them is out
      F('8,122! 146,120! 148,130! 8,132! z', '#c98242'); L('16,132 14,156', 1.3); L('140,131 142,155', 1.3);
      ctx.save(); ctx.translate(100, 106); ctx.scale(2.1, 2.1); p.shape(parse(SHOE), HC.shoe, w * 0.5); p.line(parse('-7,5 7,5.5 20,5'), w * 0.5, '#fff'); p.line(parse('2,-3 9,-8 10,-1 15,-5'), w * 0.4, '#fff'); ctx.restore();
      ctx.save(); ctx.setLineDash([]); for (const d of ['24,118 24,104', '34,102 48,103', '54,108 62,112', '66,118 68,119']) L(d, 0.7, '#7a4526'); ctx.restore();
      // the post
      const letter = (x: number, y: number, r: number, c: string): void => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); p.shape(poly([-26, -9, 26, -9, 26, 9, -26, 9]), c, w * 0.8); p.line(parse('-26,-9 0,3! 26,-9'), w * 0.6); ctx.restore(); };
      letter(204, 148, 0.04, '#fff'); letter(222, 138, -0.13, '#ffd9e6'); letter(198, 127, 0.1, '#fff'); letter(218, 116, -0.06, '#fff2b8'); letter(206, 105, 0.16, '#fff'); letter(248, 150, 0.5, '#fff');
      // and a stand, with a relative of the hat on it
      p.tube(poly([306, 154, 305, 90, 306, 18], false), 6, '#7a4526', w * 0.8); L('306,150 290,160', 1.6); L('306,150 324,159', 1.6); L('305,40 288,34 284,24', 1.5); L('306,40 324,34 328,24', 1.5);
      ctx.save(); ctx.translate(329, 40); ctx.rotate(0.35); ctx.scale(1.15, 1.15); drawHat(p, 0, 0, 0, w * 0.75); ctx.restore(); break;
    }
    default: break;
  }
  ctx.restore();
}
