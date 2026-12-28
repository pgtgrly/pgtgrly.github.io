/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The posters beside the studio's words. The word game's letters are one poster each, and the late ones only turn up
// after the bang; any other app gets its mark, pasted up several times over, as posters are. When the app changes the old
// ones tear off and the next ones are slapped up.
import { change, squeeze, printing } from './stencil.js';
import { apps } from '../apps.js';
import { tiles } from '../speller.js';
import { CELLS } from '../spray/press.js';
import { HOW_MANY } from '../spray/paper.js';
import { now } from './now.js';
import { still, any, say } from './room.js';
import { drawn, snap } from './sheets.js';
import { bomb, papers } from './alive.js';
import { forget } from './layers.js';
import { stick } from './stuck.js';
import { later, cancel } from './time.js';
import { dust1 } from './strokes.js';
import { crew } from './crew.js';

export const PLACES = Math.max(1, tiles.length, HOW_MANY); // how many the strip has to hold
let up = Infinity, // how many of them hang already
  hanging = [];

export function strip(all = bomb.r > 0 || now.all) {
  const names = !printing()
    ? tiles.filter((t) => all || !t.late).map((t) => 't' + t.i)
    : Array.from({ length: HOW_MANY }, (_, j) => `${apps.app.slug} ${j}`);
  return names.map((c, i) => {
    const [x, y, w, a] = now.B.paper[i];
    return { c, x, y, w, h: w, a };
  });
}
const paste = (p) => stick(1, now.art, CELLS[p.c], p.x, p.y, p.w, p.h, p.a, { stuff: [0.4, 0.14, 0, 0] });
export function pasteAll() {
  hanging = strip().slice(0, up);
  hanging.forEach(paste);
}
// off the wall and into the air
export function tear(force = 1) {
  for (const p of hanging)
    papers.push({
      ...p,
      vx: (force > 1 ? 300 : -120) + any() * (force > 1 ? 500 : 240),
      vy: -120 * force - any() * 180 * force,
      va: (any() - 0.5) * 9,
      vf: 3 + any() * 6,
      z: 1,
    });
  hanging = [];
}
// and one after another up again
export function pasteUp(after, gap, hard = 2) {
  cancel('paste');
  up = 0;
  strip().forEach((p, i, all) =>
    later('paste', after + i * gap, () => {
      up = i + 1 === all.length ? Infinity : i + 1;
      if (now.piece !== 1 || !drawn[1]) {
        // Returning after a fast scroll must show all the new posters.
        if (up === Infinity) again();
        return;
      }
      paste(p);
      hanging.push(p);
      now.dirty = true;
      forget(1);
      now.shake = Math.max(now.shake, hard);
      for (let j = 0; j < 4; j++) dust1(p.x, p.y, p.w * 0.4, 90, [0.8, 0.76, 0.7], 0.22, 0.5);
      say.slap();
    }),
  );
}
export const again = () => {
  drawn[1] = null;
  now.dirty = true;
  forget(1);
};
const label = () => {
  const button = document.querySelector('[data-do="bomb"]');
  if (button) button.textContent = printing() ? 'Swap inks' : 'Light the fuse';
};
label();
apps.onFrame(() => {
  label();
  if (!now.B) return;
  crew.hung = 0;
  cancel('paste');
  up = Infinity;
  papers.length = 0;
  bomb.on = bomb.r = bomb.t = 0;
  now.replay = null;
  snap.free();
  now.flashy = now.shake = 0;
  change();
  again();
  if (still || now.piece !== 1 || now.Q < 1) return;
  if (printing()) squeeze();
  pasteUp(0, 0.055, 1.2);
});
