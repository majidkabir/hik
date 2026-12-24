// art.html?ui=settings|pause|fridge  shows ui.css with pretend content. Not part of the game.
import './ui.css';
import type { Art } from '../contract';
export function uiSample(kind: string, art: Art, root: HTMLElement): void {
  const st = (id: string, s: number): string => `<canvas data-id="${id}" data-size="${s}"></canvas>`, slip = (c: string, id: string, t: string): string => `<li class="slip ${c}">${st('magnet', 22)}${st(id, 84)}<p>${t}</p></li>`;
  const head = (t: string): string => `<header><button class="icon" aria-label="Back">${st('back', 40)}</button><h1>${t}</h1></header>`;
  const pages: Record<string, string> = {
    settings: `${head('Indstillinger')}<div class="rows"><button class="row" data-key="sound" aria-checked="true"><span>Lyd</span><b class="on">Til</b></button><button class="row" data-key="vibration" aria-checked="false"><span>Vibration</span><b class="off">Fra</b></button><button class="row" data-key="calm" aria-checked="false"><span>Rolige bevægelser</span><b class="off">Fra</b></button><div class="row"><span>Sprog</span><button lang="en">English</button><button lang="da" class="chosen">Dansk</button></div></div>`,
    pause: `<div class="carry-on"><h1>Pause</h1>${st('play', 96)}<button class="big">Carry on</button></div><footer><button>The fridge</button><button>Settings</button></footer>`,
    fridge: `${head('The fridge')}<div class="facts"><p>7 of 41</p><p>Best: 212 m too far</p><p>Closest: 11 cm</p></div><ul class="wants">${st('magnet', 22)}${st('magnet', 22)}<li class="done">Say hello to a bin. From above.</li><li>Come a bit closer. 60 cm is fine.</li><li>Milk.</li></ul><ul class="door">${slip('house', 'overRoof', 'You went over me.')}${slip('hik', 'lamp', 'The lamp post bowed. I should have bowed too.')}${slip('hik', 'ducks', 'I am number six in a row of ducks.')}${slip('house', 'spoon', 'That was a spoon.')}${slip('house', 'withThePost', 'You came with the post. And left with it.')}${slip('hik', 'undrawn', "I have fallen out of the drawing. It's quiet here.")}${`<li class="slip empty">${st('magnet', 22)}</li>`.repeat(6)}</ul>`,
  };
  const page = document.createElement('section'); page.className = 'page'; page.dataset.screen = kind; page.innerHTML = pages[kind] ?? ''; root.style.height = '100vh'; root.append(page); if (kind === 'pause') root.style.background = 'linear-gradient(#ffd23c, #ffb547 60%, #d8c0f2 60%)';
  page.querySelectorAll('canvas').forEach((c) => { const s = Number(c.dataset.size), d = devicePixelRatio; c.width = c.height = s * d; c.style.width = c.style.height = s + 'px'; const x = c.getContext('2d')!; x.scale(d, d); art.sticker(x, c.dataset.id!, s); });
}
