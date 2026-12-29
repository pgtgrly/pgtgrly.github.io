/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Each app takes the field in a different livery. The two squires hold
// the heater shield while the herald runs a new device up the mast.
import { sin, cos, TAU, max, min, place, oval, wash, line, brush } from './paintbox.js';
import { draw } from './marks.js';
import { font, body } from './faces.js';
import { spelling } from './words.js';
import {
  ink,
  cobalt,
  ruby,
  claret,
  blue,
  leaf,
  jade,
  bronze,
  pearl,
  steel,
  night,
  gold,
  gilt,
  iron,
  rosette,
} from './court.js';
const ember = '#ff8b28',
  teal = '#0b4a51',
  paws = '#ffdfab';
function stud(c, x, y, r = 6) {
  oval(c, x, y, r, r, gold, 0, ink, 1.7);
  oval(c, x - r * 0.22, y - r * 0.25, r * 0.53, r * 0.39, pearl);
}
function botch(c, t, salute) {
  const bounce = 0.5 + sin(t * 2.7) * 4;
  for (let i = 0; i < 2; i++) {
    place(c, i * 77 - 39, 97, 0, 1, () => {
      brush(c, 'M-18-42H20L14 18H-13Z', iron(c, -10, 0, 30, 0), ink, 4);
      brush(c, 'M-20-3H23L41 13V24H-24Z', ember, ink, 5);
      stud(c, 0, -26, 10);
      line(c, 'M-20 14H35', pearl, 4);
    });
  }
  place(c, 0, bounce, 0, 1, () => {
    // A long quilted surcoat, and a gorget made of three plates.
    brush(c, 'M-42-42L45-42L73 77L11 66L0 78L-62 77Z', claret, ink, 5);
    line(c, 'M-54 67L-5 68L8 56L62 67', gold, 4);
    brush(c, 'M-58-23Q0-72 58-23L42 34Q0 60-44 32Z', iron(c, -45, 0, 82, 26), ink, 4);
    line(c, 'M-43-10Q0 24 41-10M-42 12Q0 40 42 12', cobalt, 4);
    place(c, -51, -7, 0.24 - salute * 1.81, 1, () => {
      brush(c, 'M-14-5H14V46H-14Z', iron(c, -14, 0, 29, 0), ink, 4);
      oval(c, 0, 0, 21, 24, ember, 0, ink, 4);
      stud(c, 0, 0, 10);
      oval(c, 0, 46, 19, 22, ember, 0, ink, 4);
      line(c, 'M-15 51H11M-15 43H12', bronze, 3.5);
    });
    place(c, 0, -87, -0.04 + 0.05 * sin(2 * t), 1, () => {
      line(c, 'M-3-50L-8-89L-31-102', ink, 11);
      line(c, 'M-4-49L-9-89L-32-103', steel, 4);
      oval(c, -32, -103, 14, 14, ember, 0, ink, 4);
      oval(c, -35, -106, 7, 7, gold);
      for (const a of [-1, 1]) {
        oval(c, a * 86, -4, 14, 27, gold, 0, ink, 4);
        stud(c, a * 91, -7);
      }
      oval(c, 0, -9, 87, 69, wash(c, -55, -70, 28, 41, '#ffed8c', '#ffac2c', '#f9591a'), 0, ink, 5);
      brush(c, 'M-66-1Q-64-56 7-55Q76-55 77 0Q77 43 10 43Q-65 43-66-1Z', night, ink, 6);
      brush(c, 'M-55-7Q-44-55 50-43Q4-43-55-7Z', '#44657c');
      const blink = max(0.09, min(1, 47 * (1 - cos(t * 1.496 + 0.44))));
      for (const x of [-19, 34]) oval(c, x, -3, 10, 24 * blink, '#e4fbf2');
      place(c, 1, 61, 0, 1, () => rosette(c, 0, 0, 19, ruby));
    });
  });
}
function fetch(c, t, a) {
  const up = sin(t * 2.08) * 4;
  place(c, 71, 20, -0.5 * sin(t * 7) - a * 0.029, 1, () => {
    line(c, 'M0 1Q36-17 30-45T58-81', ink, 10);
    line(c, 'M0 1Q36-17 30-45T58-81', steel, 5);
    stud(c, 58, -81, 9);
  });
  for (const x of [-26, 38]) {
    place(c, x, 80, 0, 1, () => {
      brush(c, 'M-11-16H29L15 44H-18Q-36 39-9 18Z', pearl, ink, 5);
      line(c, 'M-16 28H18', teal, 6);
    });
  }
  oval(c, 23, 40, 66, 60, pearl, 0, ink, 5);
  brush(c, 'M-16-13Q70-52 96 52Q50 91-10 52Z', leaf, ink, 5);
  line(c, 'M-12 43Q53 82 90 43', gold, 5);
  rosette(c, 42, 24, 24, cobalt);
  place(c, -21, -23 + up, 0.11 - 0.27 * a, 1, () => {
    brush(c, 'M-38-8H35V30Q-2 53-34 29Z', ember, ink, 5);
    stud(c, 5, 37, 11);
    brush(c, 'M-86-49Q-72-99-14-97Q59-100 67-48Q72 24 0 21Q-86 29-86-49Z', pearl, ink, 5);
    oval(c, -32, -43, 52, 44, teal, 0, ink, 4);
    for (const x of [-58, -16])
      oval(c, x, -46, 7, 16 * max(0.075, min(1, 61 * (1 - cos(t * 1.193 + 0.36)))), pearl);
    oval(c, -63, -11, 53, 27, paws, 0, ink, 4);
    oval(c, -103, -25, 21, 16, teal, -0.096, ink, 4);
    line(c, 'M-74-4Q-57 5-39-4', ink, 3.2);
    place(c, 40, -84, -0.18 + 0.24 * sin(t * 3) - a * 0.86, 1, () => {
      brush(c, 'M-6-2C27-29 58 41 36 87Q7 116-9 77Q-19 38-6-2Z', teal, ink, 5);
      line(c, 'M7 9Q27 18 27 55', jade, 6);
    });
    // A three-point cap with a little bell on each tip.
    brush(c, 'M-60-84L-72-121L-31-102L-14-142L3-101L28-122L24-83Z', gilt(c, -128, -87), ink, 3.5);
    for (const [x, y] of [
      [-72, -121],
      [-14, -142],
      [28, -122],
    ])
      stud(c, x, y, 7);
  });
}
function page(c, t) {
  place(c, 0, -141, 0.099 * sin(t * 2), 0.81, () => {
    oval(c, 0, -29, 46, 58, night, 0, ink, 3);
    for (const a of [-1, 1]) {
      oval(c, a * 40, -24, 12, 39, cobalt, a * (-0.42 - 0.25 * cos(4 * t)), 0);
      oval(c, a * 13, -34, 18, 34, pearl, a * 0.31);
      oval(c, a * 11, -43, 3.8, 6.1, ink);
      oval(c, a * 22, 6, 15, 7, ember, 0, ink, 1.9);
    }
    brush(c, 'M-13-32L0-17 15-32L0-36Z', ember, ink, 2);
    brush(c, 'M-40-70L22-131L34-68Z', claret, ink, 3);
    line(c, 'M-39-71H34', gold, 9);
    stud(c, 23, -133, 8);
  });
}
const escutcheon = new Path2D('M-109-110Q-51-107 0-138Q52-108 109-110L107-1Q102 80 0 143Q-102 80-107-1Z');
function shield(c, app, col, lo, up, t, turn) {
  brush(c, escutcheon, gilt(c, -138, 143), ink, 6.5);
  c.save();
  c.scale(0.888, 0.888);
  brush(c, escutcheon, wash(c, -65, -124, 74, 102, col, lo, col), bronze, 4);
  c.clip(escutcheon);
  brush(c, 'M-100-119H0V121H100V128H0V0H-100Z', '#1c132736');
  for (let i = 0; i < 28; i++) {
    const angle = (TAU * i) / 28;
    const k = i % 2 ? 0.5 : 1;
    place(c, 0, -13, angle, k, () => brush(c, 'M0 51L-5 194H14Z', '#ffcb6028'));
  }
  const orbit = app?.motion === 'orbit',
    pour = app?.motion === 'pour',
    pop = app?.motion === 'pop';
  place(c, 0, -13 + 4 * sin(t * 1.9), orbit ? up * Math.PI * 2 : -up * 0.06, 1, () => {
    c.fillStyle = '#201834';
    draw(c, app, 0, 5, 146 + up * 15);
    c.fillStyle = gilt(c, -61, 59);
    draw(c, app, 0, 0, 146 + up * 15);
  });
  for (let i = 0; i < 10; i++) {
    const a = (TAU * i) / 10 + turn * 0.42;
    if (pour) oval(c, -78 + 155 * (i / 9), -112 + ((i * 47 + t * 74 + 74 * up) % 220), 3, 7, '#ffeca6aa');
    else if (orbit || pop || up > 0.023) {
      const r = orbit || pop ? 78 + up * 14 : 91 - up * 22;
      const p = a + (orbit ? t : 0.13 * t);
      oval(c, r * cos(p), -9 + r * sin(p), 3.6, 3.6, pearl);
    }
  }
  c.restore();
  stud(c, -94, -94);
  stud(c, 94, -94);
  stud(c, 0, 123);
  stud(c, 0, -119);
}

export function arms(c, t, app, up, turn) {
  const { before, after } = spelling(app);
  const [col, lo] = {
    pop: [claret, ruby],
    attract: [cobalt, blue],
    orbit: [night, '#5c4696'],
    pour: [leaf, jade],
  }[app?.motion] ?? [claret, bronze];
  oval(c, 0, 141, 293, 26, '#10152b8c');
  place(c, -219, 13, 0, 0.93, () => botch(c, t, up));
  place(c, 218, 10, 0, 1.02, () => fetch(c, t, up));
  place(c, 0, -12 - up * 21, 0.023 * sin(t * 1.76) + 0.08 * up, 1, () => {
    shield(c, app, col, lo, up, t, turn);
    if (app?.guest === 'fizz') page(c, t);
    // The articulated gauntlet grips the rim.
    oval(c, -106, 16, 21, 22, ember, 0, ink, 4);
    line(c, 'M-119 15H-95M-119 23H-97M-115 7H-95', bronze, 4);
  });
  place(c, 0, 157, 0, 1, () => {
    line(c, 'M-278-8Q0 23 278-8', ink, 9);
    line(c, 'M-278-8Q0 23 278-8', gold, 5);
    const count = after.length || 7;
    const w = min(59, 485 / count);
    for (let i = 0; i < count; i++) {
      const x = w * (i - (count - 1) / 2);
      const lift = after && i >= before.length ? up : 1;
      const angle = 0.05 * sin(t * 2 + i * 0.66) + 0.27 * up * sin(i * 2);
      place(c, x, 7 - 14 * (x / 278) ** 2, angle, w / 64, () => {
        brush(c, 'M-30-5H30V47L0 67L-30 47Z', lift < 0.45 ? night : i % 2 ? col : lo, ink, 4);
        line(c, 'M-26-3V44L0 60L26 44V-3', gold, 2.4);
        if (after) {
          c.font = font(43, 700, body);
          c.fillStyle = lift > 0.45 ? pearl : '#e5bf73';
          c.textAlign = 'center';
          c.fillText(after[i], 0, 40, 48);
        } else {
          c.fillStyle = pearl;
          draw(c, app, 0, 24, 36);
        }
      });
    }
  });
}
