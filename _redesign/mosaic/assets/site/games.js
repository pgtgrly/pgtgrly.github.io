/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The makers of the glass shield and the game tiles at their feet.
import { spelling } from './words.js';
import { sin, PI, min, oval, brush, wash, place } from './paintbox.js';
import { ink, night, saffron, pale, shell, madder } from './stones.js';
import { plate, lay } from './artisan.js';
import { mason, support, guest } from './masons.js';
import { shield, present } from './shield.js';
import { laurel, breakers, whitecaps } from './frieze.js';

function letter(p, c) {
  const frame = 'M-34 -52L33 -52L45 -40L45 40L33 51L-36 51L-45 41L-45 -41Z';
  c.save();
  c.translate(0, 6);
  brush(c, frame, madder, night, 7);
  c.restore();
  brush(c, frame, wash(c, 0, -47, 0, 47, saffron, pale, saffron), night, 5);
  brush(c, 'M-31 -43H31L37 -37V37L31 43H-31L-37 37V-37Z', shell, madder, 3.2);
  for (let j = 0; j < 25; j++)
    oval(c, p.r() * 67 - 33, p.r() * 79 - 39, p.r() * 4, p.r() * 0.8, '#84551b45', -0.38);
}

function word(c, b, t, app, act) {
  if (!app?.spell?.length) return;
  // Cut the two sets of letters once, then move the same tiles.
  if (b.words?.app !== app) {
    const { before, after } = spelling(app);
    b.words = { app, before: [...before], after: [...after] };
  }
  const { before, after } = b.words;
  const a = act.long ? after : before;
  const size = min(0.94, 609 / (a.length * 100));
  c.font = '400 76px Marcellus,serif';
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  for (let i = 0; i < a.length; i++) {
    const d = i - (a.length - 1) / 2;
    const late = i >= before.length;
    const x = d * size * 101,
      kick = act.flash * sin((PI * i) / a.length);
    const y = 245 - d * d * 2.7 + 5 * sin(t + 1.3 * i) - (late ? 38 : 17) * kick;
    place(c, x, y, -0.059 * d + 0.037 * sin(i + 1), size, () => {
      lay(c, b.letter);
      c.fillStyle = late ? madder : ink;
      c.fillText(a[i], 0, 26, 61);
    });
  }
}

export function workshop(rate) {
  return {
    crest: shield(rate),
    botch: mason(rate),
    fetch: mason(rate, true),
    fizz: guest(rate),
    letter: plate(-54, -59, 110, 125, rate, letter),
    laurels: plate(-162, -96, 324, 213, rate, laurel),
    wave: breakers(rate),
  };
}
export function assemble(c, b, t, app, act) {
  // The shield can turn, but the two bearers stand on the same
  // narrow ledge as the new wheel comes up from the pool.
  const kick = sin(act.flash * PI);
  const h = -56 - 14 * kick + 3 * sin(2.1 * t);
  c.save();
  c.translate(0, h);
  present(c, b.crest, t, app, act);
  c.restore();
  if (app?.guest === 'fizz') lay(c, b.fizz, 0, h - 281, 0.06 * sin(3 * t), 0.73);
  else
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      lay(c, b.laurels, 153, -260, 0.56 + 0.07 * sin(t) + 0.06 * kick, 1.02);
      c.restore();
    }
  c.save();
  c.translate(-348, -14);
  support(c, b.botch, t, act.bot);
  c.restore();
  c.save();
  c.translate(345, 29);
  c.scale(0.84, 0.84);
  support(c, b.fetch, t + 0.8, act.dog);
  c.restore();
  whitecaps(c, b.wave, t + act.flash * 0.94, 0, 249, 5, 0.91);
  word(c, b, t, app, act);
}
