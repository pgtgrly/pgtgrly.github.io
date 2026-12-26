/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The buttons at the bottom, and the tray behind the cap: what goes in, what the tube looks at, how many mirrors it has.
import { $, canvas, root, still } from './page.js';
import { KINDS } from './cap/fill.js';
import { FACING } from './draw.js';
import { sideways } from './tube/mirrors.js';
import { paper } from './tube/paper.js';

const button = (what) => $(`[data-do="${what}"]`)[0];
const press = (all, one) => all.forEach((b) => b.setAttribute('aria-pressed', b === one));

export function tray(w) {
  const box = $('.tray')[0],
    pick = $('.pick')[0],
    after = $('.after')[0];
  let quiet = 0;
  w.say = (text) => {
    after.textContent = text;
    if (w.hint) w.hint.hidden = !!text;
    clearTimeout(quiet);
    if (text) quiet = setTimeout(() => w.say(''), 9000);
  };
  // with reduced motion nothing moves by itself: things are put where they would end up
  const now = (steps) => {
    if (!still) return;
    w.open = w.openTo;
    sideways(w);
    w.settle(steps);
    w.redraw();
  };

  button('cap').addEventListener('click', (e) => {
    const open = box.hidden;
    box.hidden = !open;
    if (!open && w.aim) face(0); // with the cap back on, that is what it sees
    w.openTo = open ? 1 : 0;
    e.currentTarget.setAttribute('aria-expanded', open);
    e.currentTarget.textContent = open ? 'Put it back' : 'Take the cap off';
    if (open && !pick.children.length) choices(w, pick, now);
    root.classList.toggle('capless', open);
    now(1);
  });
  button('keep').addEventListener('click', () => {
    w.render(false);
    canvas.toBlob((picture) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(picture);
      a.download = 'kaleidoscope.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      w.say('Kept. It is in your downloads.');
    });
  });
  button('fuse')?.addEventListener('click', () => {
    if (!still) {
      w.light();
      return;
    }
    w.blow();
    w.crack = w.flash = 0;
    now(120);
  });
  const aims = $('[data-aim]');
  const face = (aim) => {
    w.look(aim);
    w.openTo = aim === 0 ? 1 : 0;
    press(
      aims,
      [...aims].find((b) => +b.dataset.aim === aim),
    );
  };
  for (const b of aims)
    b.addEventListener('click', () => {
      face(+b.dataset.aim);
      now(1);
    });
  const counts = $('[data-n]');
  for (const b of counts)
    b.addEventListener('click', () => {
      w.picked = +b.dataset.n;
      w.openTo = 0;
      w.M0 = null;
      press(counts, b);
      w.hint?.classList.add('gone');
      now(90);
    });
}
// what the tube looks at: 0 its cap, 1 this page, 2 the pointer
export const looking = (w) => (aim) => {
  w.aim = aim;
  if (aim === 1) w.sheet.print ||= paper(w.g, w.phone ? 1 : 1.5);
  w.trail.length = 0;
  w.M0 = null;
};

// the buttons show the things themselves
function choices(w, pick, now) {
  for (const [set, label] of KINDS) {
    const own = w.T.filter((t) => t.set === set),
      one = own.find((t) => t.kind !== 'baked' || w.atlas.at[t.pic]);
    if (!one) continue;
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-pressed', true);
    const picture =
      set === 'charm'
        ? w.portrait({ kind: 'baked', pic: 'b-head', x: 0, y: 4, s: 38, a: 0, home: true })
        : w.portrait({ ...one, x: 0, y: 0, s: 36, a: 0, home: true, layer: 1, stretch: 1, m: FACING });
    picture.setAttribute('aria-hidden', 'true');
    const name = document.createElement('span');
    name.textContent = label;
    b.append(picture, name);
    b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', on);
      for (const t of own) {
        t.in = on;
        t.shut = !on; // the two charms come and go by themselves, unless they are shut out
        if (on && !t.home && t.set !== 'charm') {
          t.x = (Math.random() - 0.5) * w.uE[0] * 0.8;
          t.y = -w.uE[1] * 0.6;
        }
      }
      w.noise('chime', { gain: 0.6 });
      now(80);
    });
    pick.append(b);
  }
}
