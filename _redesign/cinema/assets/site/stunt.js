/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lead role in each print comes from the app. First a thick
// painted foam letter, then the related business with the other props.
import { draw } from './marks.js';
import { spelling } from './words.js';
import { PI, TAU, min, sin, cos, abs, brush, oval, wash, place, paper } from './paintbox.js';
import { ivory, gleam, brass, red, star, panel, shine, dust, cut, stamp } from './prop.js';

const black = '#20132b';
const neon = {
  attract: ['#fffcd4', '#fd4d33', '#cb1634', '#fffce6'],
  orbit: ['#ffecff', '#ee94ff', '#a748bf', '#ffccea'],
  pour: ['#d7ffec', '#32f9ed', '#2bbde3', '#bdfbdc'],
  pop: ['#88ecff', '#479dee', '#5643ba', '#f2ab15'],
};
const inks = (app) => neon[app?.motion] || ['#ffffda', '#ffd574', '#ed8b2a', '#ffc54f'];

// A single sheet is washed and painted again between takes.
function repaint(b, app) {
  if (b.app === app && b.ready) return;
  b.app = app;
  b.ready = true;
  const { before, after } = spelling(app);
  b.letters = before ? { before: [...before], after: [...after] } : null;
  const c = b.prop.getContext('2d');
  const [light, mid, dark] = inks(app);
  c.clearRect(0, 0, 389, 389);
  if (!app) {
    star(c, 194, 191, 174, 6, brass, black, 14);
    star(c, 194, 191, 106, 6, ivory, black, 11);
    return;
  }
  if (app.mark) {
    // Outline the edges of the same die, including the counters.
    // Raising a series of scaled silhouettes would close small holes.
    const edge = new Path2D(app.mark);
    c.save();
    c.translate(38, 34);
    c.scale(3.12, 3.12);
    c.strokeStyle = black;
    c.lineWidth = 11;
    c.save();
    c.translate(0, 2.6);
    c.stroke(edge);
    c.restore();
    c.strokeStyle = ivory;
    c.lineWidth = 7.8;
    c.stroke(edge);
    c.strokeStyle = black;
    c.lineWidth = 4.7;
    c.stroke(edge);
    c.restore();
  } else {
    c.fillStyle = black;
    draw(c, app, 194, 199, 361);
    c.fillStyle = ivory;
    draw(c, app, 194, 190, 344);
    c.fillStyle = black;
    draw(c, app, 194, 190, 330);
  }
  c.fillStyle = wash(c, 2, 17, 20, 92, light, mid, mid, dark);
  draw(c, app, 194, 190, 312);
  c.save();
  c.globalCompositeOperation = 'source-atop';
  brush(c, 'M12 204L370 62V93L20 242ZM25 251L363 105V118L25 270Z', '#ffffe536');
  dust(c, 27, 0, 0, 390, 390, 567, '#23022022');
  c.restore();
}

function board(c) {
  // The feet of the letters sit in slotted pieces of acetate.
  panel(c, -39, -46, 81, 93, 10, black, black, 6);
  panel(c, -40, -51, 80, 88, 9, brass, black, 6);
  panel(c, -35, -47, 70, 80, 8, ivory, red, 2.6);
  for (let i = -1; i < 2; i++) panel(c, i * 15 - 4, 39, 7, 4, 1, ivory);
}
function letters(c, b, t, act) {
  const { before, after } = b.letters;
  const phrase = act.late ? after : before;
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  c.font = '700 71px "Stardos Stencil",serif';
  const k = min(1, 489 / (phrase.length * 88));
  for (let i = 0; i < phrase.length; i++) {
    const x = (i - (phrase.length - 1) * 0.5) * k * 88;
    const v = x / 129;
    const y = pointY(v) - 53 * act.flash * abs(sin(i * 1.9 - t));
    place(c, x, y, v * 0.086 + 0.023 * sin(t * 1.6 + 2 * i), k, () => {
      stamp(c, b.tile);
      c.fillStyle = i < before.length ? black : '#cc2e22';
      c.fillText(phrase[i], 0, 19, 60);
    });
  }
}
const pointY = (v) => 175 + 5.1 * v * v;

function props(c, t, d, app) {
  const a = t * 0.72 + d.dir * d.flash * 0.94 + (d.late ? 0.23 : 0);
  const role = app?.motion;
  // Each prop describes a different kind of movement. All the action
  // still fits within the same 35 mm frame.
  if (role === 'attract') {
    for (let i = 0; i < 19; i++) {
      const f = (i * 0.121 + t * 0.89) % 1;
      const q = 1 - f;
      const side = i % 2 ? -1 : 1;
      const x = side * (89 + q * 136 + q * 37 * sin(i * 2.8));
      const y = -225 + 133 * q * q - 69 * q;
      const u = d.late ? -f : f;
      place(c, x, y, side * (u * 0.89 + i), 0.94, () =>
        star(c, 0, 0, 8 + (i % 3) * 4, 5, i % 2 ? ivory : brass, black, 2.5),
      );
    }
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      c.translate(105, -228);
      c.rotate(0.29 * sin(t * 3 + side));
      brush(c, 'M0 0L5 -23L15 -18L36 -48L25 -8L17 -15Z', ivory, black, 1.7);
      c.restore();
    }
  } else if (role === 'orbit') {
    const r = d.late ? 181 : 215;
    oval(c, 0, -94, r, 112, null, 0.39, '#ffed8a89', 5.1);
    for (let i = 0; i < 4; i++) {
      const angle = i * PI * 0.5 + a * 1.7;
      const x = r * cos(angle),
        y = -92 + 145 * sin(angle + 0.49);
      oval(c, x, y, 29 - i * 3, 29 - i * 3, i % 2 ? '#ff8fc1' : brass, 0, black, 6);
      oval(c, x - 5, y - 10, 12, 5, gleam, -0.6);
      if (!i) oval(c, x, y, 49, 9, null, -0.41, ivory, 3);
    }
  } else if (role === 'pour') {
    for (let i = 0; i < 19; i++) {
      const n = (i * 0.14 + t * 0.92) % 1;
      const side = i % 2 ? 1 : -1;
      const x = side * (124 + n * 85),
        y = -132 + 68 * n * (n - 0.9) * 9;
      oval(c, x, y, 5.3 + (i % 5), 11 + (i % 8), i % 3 ? '#5fecf9' : ivory, side * (0.36 - n), black, 2.9);
    }
    for (let i = 0; i < 4; i++) {
      const n = (i * 0.25 + t * 0.81) % 1;
      c.save();
      c.globalAlpha = 1 - n;
      oval(c, 0, 84, 44 + n * 174, 14 + n * 18, null, 0, '#71fdff', 6.3);
      c.restore();
    }
  } else {
    for (let i = 0; i < 9; i++) {
      const angle = (i * TAU) / 9 + a;
      const r = 200 + 9 * sin(t * 1.85 + 1.2 * i);
      place(c, r * cos(angle), -73 + r * sin(angle), angle, 1, () =>
        star(c, 0, 0, 14 + (i % 3) * 4, 5, i % 2 ? gleam : brass, black, 4.1),
      );
    }
  }
}

export function stunt(rate) {
  return {
    prop: paper(389, 389, () => {}, rate),
    tile: cut(-51, -63, 105, 125, rate, board),
    ready: false,
    app: null,
  };
}
export function lead(c, b, t, d, app) {
  repaint(b, app);
  const role = app?.motion;
  const orbit = role === 'orbit',
    fall = role === 'pour';
  const swish = d.dir * d.flash;
  const w = orbit ? 0.22 * sin(t * 1.8) : 0.041 * sin(t * 2.3);
  const k = 1 - 0.23 * d.flash;
  const y = -78 + 7 * sin(t * 2.1) + d.flash * 18;
  props(c, t, d, app);
  c.save();
  c.translate(0, y);
  c.rotate(w + 0.32 * swish + (d.late ? -0.09 : 0.038));
  c.scale(k * (fall ? 1 + 0.06 * cos(t * 2.8) : 1), k * (fall ? 1 + 0.09 * sin(t * 2.8) : 1));
  c.drawImage(b.prop, -194, -194, 389, 389);
  c.restore();
}
export function closeup(c, b, t, d) {
  if (b.letters) return letters(c, b, t, d);
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 73;
    const y = 181 - 17 * abs(sin(t * 3 + i)) - d.flash * 75;
    place(c, x, y, (i - 2) * 0.24 + i + 0.62 * t, 1, () =>
      star(c, 0, 0, 31, 5, d.late ? '#f47433' : brass, black, 5),
    );
    shine(c, x - 9, y - 6, 11);
  }
}
