/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A side cut through the lock. Six pins follow the hills and valleys
// of the actual key. The same profile determines the length of the springs.
import { outline } from './marks.js';
import { spelling } from './words.js';
import { PI, sin, cos, min, max, ease, place, paper, wash, brush, line, oval } from './paintbox.js';
import {
  dark,
  black,
  light,
  amber,
  gleam,
  tarnish,
  lacquer,
  brass,
  steel,
  disc,
  ring,
  rim,
  screw,
  stone,
  ticks,
  rubbed,
  shine,
  latch,
} from './gild.js';
import { keepers, keepWatch, keepKeys } from './keepers.js';

const springY = -198,
  pinHeight = 109,
  raise = 26,
  step = 60;
const hills = [42, 27, 62, 49, 35, 54];
const centre = (i) => (i + 1) * step;
const start = 60;
function bed(c) {
  c.translate(136, 298);
  const g = brass(c, 0, -251, 377, -29);
  const frame = 'M18-211Q9-253 63-251H358Q401-251 394-207V10L370 83H42L18 42Z';
  rim(c, 'M-107-158H32V-142L-105-141Z', g, g, 5);
  rim(c, 'M-71-141Q10-119 21-34L38-158Z', steel(c, -12, -115, 21, -94), g, 7);
  rim(c, frame, lacquer(c, 91, -240, 370, 31), g, 20);
  for (let i = 0; i < hills.length; i++) {
    const x = centre(i);
    const slot = new Path2D();
    slot.roundRect(x - 24, springY - 10, 48, 225, 13);
    brush(c, slot, black, g, 5);
    screw(c, x, -231, 12, i * 0.54 + 0.9);
  }
  const wall = 'M32 37H381V76H32Z';
  rim(c, wall, g, g, 5);
  c.save();
  c.clip(new Path2D(frame));
  rubbed(c, 9, -261, 397, 339, 0.44);
  c.restore();
}
function stem(c) {
  c.translate(135, 87);
  const g = brass(c, -27, -59, 323, 86);
  const form = new Path2D();
  form.moveTo(-113, -3);
  form.lineTo(7, -3);
  for (let i = 0; i < hills.length; i++) {
    const x = centre(i);
    const y = -hills[i];
    form.lineTo(x - 47, -3);
    form.lineTo(x - raise - 8, y);
    form.lineTo(x - raise, y);
    form.bezierCurveTo(x - (raise * 2) / 3, y, x - raise / 3, -3, x, -3);
  }
  form.lineTo(368, -3);
  form.lineTo(372, 49);
  form.lineTo(354, 62);
  form.lineTo(-113, 62);
  form.closePath();
  rim(c, form, g, g, 7);
  c.save();
  c.clip(form);
  rubbed(c, -132, -73, 513, 155, 0.8);
  c.restore();
  line(c, 'M-123 42H362', tarnish, 9);
  line(c, 'M-123 46H362', light, 4);
  line(c, 'M-123 24H362', gleam, 4);
  for (let x = 21; x < 330; x += 24) disc(c, 5, dark, gleam, 2, x, 12);
  for (const x of [-53, -15]) {
    const knob = new Path2D();
    knob.roundRect(x - 16, -22, 32, 107, 9);
    brush(c, knob, steel(c, x - 16, 0, x + 16, 0), dark, 4);
  }
}
function pin(c) {
  c.translate(25, 115);
  const g = brass(c, -18, -67, 18, -67);
  const brassPin = 'M-11-107H11V-15L6-4Q0 5-6-4L-11-15Z';
  rim(c, brassPin, g, g, 4);
  for (const y of [-100, -51]) {
    const lip = new Path2D();
    lip.roundRect(-19, y - 7, 38, 14, 3);
    brush(c, lip, steel(c, -19, y, 19, y), dark, 4);
  }
  stone(c, 0, -74, 8, 'red');
}
function spring(c) {
  const coil = new Path2D();
  for (let i = 0; i < 6; i++) {
    const y = 12 * i;
    coil.moveTo(5, y + 14);
    coil.lineTo(39, y + 5);
  }
  line(c, 'M5 17L39 27L5 43L39 53L5 70', '#2e565d', 4);
  line(c, coil, '#376370', 7);
  line(c, coil, '#bbccc2', 3);
}
function bow(c) {
  c.translate(201, 201);
  const g = brass(c, -126, -160, 186, 162);
  disc(c, 183, black, dark, 8);
  disc(c, 176, g, black, 6);
  disc(c, 161, lacquer(c, -34, -144, 114, 156), tarnish, 4);
  ticks(c, 52, 147, 10, 5, amber);
  ticks(c, 52, 148, 8, 2, light);
  ring(c, 146, 3, dark);
  disc(c, 139, brass(c, -92, 173, 96, -145), black, 6);
  c.save();
  c.beginPath();
  c.arc(0, 0, 136, 0, 2 * PI);
  c.clip();
  rubbed(c, -142, -142, 284, 284, 0.9);
  c.restore();
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2 + PI * 0.25;
    const x = 164 * cos(a),
      y = 164 * sin(a);
    disc(c, 26, g, dark, 4, x, y);
    stone(c, x, y, 14, i % 2 ? 'blue' : 'red');
  }
  ring(c, 132, 3, tarnish);
}
const glass = {
  pop: ['#461121', '#aa2034', '#e2372a', '#fb813a'],
  attract: ['#123764', '#1e4379', '#2888a3', '#8ad8cd'],
  orbit: ['#382850', '#6a2b77', '#b54979', '#ff9256'],
  pour: ['#06314d', '#086484', '#16a4b5', '#42efe2'],
};
const uncut = ['#061522', '#0f2f3f', '#0e7268', '#85e3a7'];
function pierce(c, state) {
  const { path, inks } = state;
  c.translate(131, 131);
  c.scale(2.24, 2.24);
  c.translate(-50, -50);
  c.translate(0, 1.3);
  line(c, path, light, 5);
  c.translate(0, -1.3);
  line(c, path, dark, 4.2);
  c.fillStyle = wash(c, 15, 12, 48, 96, ...inks);
  c.fill(path, 'evenodd');
  c.clip(path, 'evenodd');
  c.translate(0, 3);
  line(c, path, black, 2.2);
  c.translate(0, -3);
  line(c, path, '#fff8deaa', 1.2);
  brush(c, 'M-5 39L100 9V17L3 46Z M16 60L89 42V44L13 62Z', '#fffbee2b');
}
// Separate bittings fit beneath the blade. Each tooth descends with a click.
const unit = 72;
function tooth(c, letter, x) {
  c.save();
  c.translate(x + 36, 6);
  const g = brass(c, -27, 3, 23, 86);
  rim(c, 'M-30 0H30V80L24 86H-22L-30 77Z', g, g, 4);
  brush(c, 'M-25 21H25V73H-25Z', lacquer(c, -8, 21, 5, 73), tarnish, 2.5);
  line(c, 'M-24 8H24 M-24 12H24 M-20 81H20', tarnish, 2);
  c.fillStyle = light;
  c.font = '46px "Uncial Antiqua"';
  c.textAlign = 'center';
  c.fillText(letter, 0, 65, 45);
  c.restore();
}
let parts, seal, glyphs, state;
function prepare(s) {
  if (parts) return;
  const d = s.low ? 0.77 : 1.2;
  keepers(d);
  parts = {
    frame: paper(562, 396, bed, d),
    shank: paper(534, 176, stem, d),
    pin: paper(50, 126, pin, d),
    coil: paper(44, 84, spring, d),
    bow: paper(402, 402, bow, d),
  };
}
// Updating the app changes only a small piece of coloured glass. Keep the cast
// hardware and reuse the same two working surfaces however often the key turns.
// A keyhole stands in for the sign if the catalogue is empty.
const keyhole = 'M39 53A25 25 0 1 1 61 53L72 89Q50 95 28 89Z';
function setSeal(s) {
  const app = s.app;
  state = {
    app,
    path: new Path2D(app ? outline(app) : keyhole),
    inks: glass[app?.motion] ?? uncut,
    ...spelling(app),
  };
  const d = s.low ? 1 : 1.36;
  seal ??= paper(262, 262, () => {}, d);
  const c = seal.getContext('2d');
  c.clearRect(0, 0, 262, 262);
  c.save();
  pierce(c, state);
  c.restore();
  const { after } = state;
  if (!after) return;
  if (!glyphs) glyphs = paper(unit * max(8, after.length), 98, () => {}, 1);
  if (glyphs.width < after.length * unit) glyphs.width = after.length * unit;
  const row = glyphs.getContext('2d');
  row.clearRect(0, 0, glyphs.width, 98);
  for (let i = 0; i < after.length; i++) tooth(row, after[i], i * unit);
}
function nuts(c, k) {
  for (let i = 0; i < hills.length; i++) {
    const y = -3 - (hills[i] - 3) * ease(k);
    const x = centre(i);
    c.drawImage(parts.coil, x - 22, springY, 44, y - springY - pinHeight);
    c.drawImage(parts.pin, x - 25, y - 115, 50, 126);
  }
}
function letters(c, k, raised) {
  const n = raised ? state.after.length : state.before.length;
  if (!n) return;
  const w = min(heightLimit, 366 / n);
  for (let i = 0; i < n; i++) {
    const x = start + (i - (n - hills.length) * 0.5) * w - 0.5 * w;
    const rise = i >= state.before.length ? ease(k * 1.54 - 0.42) : 1;
    if (!rise) continue;
    c.drawImage(glyphs, i * unit, 0, unit, 98, x, 51 - (1 - rise) * w, w, (w * 98) / unit);
  }
}
const heightLimit = 58;
function spectrum(c, t, k, still) {
  const motion = state.app?.motion;
  if (!motion || motion === 'pop') return;
  const time = still ? 0 : t;
  const radius = 117;
  if (motion === 'attract') {
    for (let i = 0; i < 8; i++) {
      const x = -63 + (i % 2) * 126;
      const y = -121 + (((i >> 1) * 8 + time * 18) % 32);
      c.fillStyle = black;
      c.fillRect(x - 9, y, 17, 5);
      c.fillStyle = light;
      c.fillRect(x - 9, y + 1, 17, 2);
    }
  } else if (motion === 'orbit') {
    const phi = time * 0.86 + PI * 0.33 + k * 0.72;
    disc(c, 13, light, dark, 3, radius * cos(phi), radius * sin(phi));
    disc(c, 9, amber, dark, 2, radius * cos(phi), radius * sin(phi));
  } else if (motion === 'pour') {
    for (let i = 0; i < 4; i++) {
      const a = PI * 0.91 + sin(i * 13) * 0.21 - time * 0.04;
      const x = 29 * sin(i * 13),
        y = -71 + ((i * 24 + 31 * time) % 78);
      oval(c, x, y, 2.8, 6.1, '#efffffaa', a);
    }
  }
}
let key = latch(0.48),
  since = -10;
export const pins = {
  prepare,
  change(s) {
    key = latch(0.48);
    since = s.t;
  },
  tap(s) {
    key.turn(s);
  },
  draw(s) {
    prepare(s);
    const { c, app, t, calm } = s;
    if (state?.app !== app || !state) setSeal(s);
    const k = key.value(s);
    const fresh = calm ? 0 : 1 - ease((t - since) / 0.44);
    keepWatch(c, t, k, app?.guest === 'fizz', calm);
    c.drawImage(parts.frame, -136, -298, 562, 396);
    nuts(c, k);
    c.save();
    c.translate(k * raise, 0);
    letters(c, k, key.open);
    c.drawImage(parts.shank, -135, -87, 534, 176);
    c.translate(-225, 45);
    c.drawImage(parts.bow, -201, -201, 402, 402);
    place(c, 0, 0, -fresh * 0.32, 1 - 0.18 * fresh, () => c.drawImage(seal, -131, -131, 262, 262));
    spectrum(c, t, k, calm);
    shine(c, -149, -77, 34, calm ? 0.67 : 0.4 + 0.58 * sin(t * 2.3));
    c.restore();
    keepKeys(c, t, k, calm);
  },
};
