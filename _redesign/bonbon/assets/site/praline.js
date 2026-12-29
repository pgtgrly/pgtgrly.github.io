/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* Each app has a mould pressed in a new flavour. The pressed seal,
   wafer letters and two sugar pearls fit on one reusable moistened sheet. */
import { layer as sheetFor } from './glaze.js';
import { draw } from './marks.js';
import { tilesFor } from './words.js';
import {
  sin,
  cos,
  PI,
  TAU,
  min,
  max,
  ease,
  random,
  oval,
  brush,
  line,
  place,
  wash,
  bloom,
} from './paintbox.js';
import {
  plum,
  vanilla,
  milk,
  candy,
  berry,
  pool,
  satin,
  gold,
  silk,
  drop,
  pearl,
  glint,
  print,
} from './glaze.js';
import { syrup, caramel, cup, tin, heartBadge, wafer } from './cocoa.js';
import { assistants } from './patissiers.js';

const flavours = {
  pop: ['#ffde86', '#e88936', '#bd5624', '#68212c', '#572126', '#411224', '#9d4117'],
  attract: ['#ff97a7', '#f73552', '#b20e41', '#640e42', '#fff8bd', '#411b29', '#ffee91'],
  orbit: ['#ca88f2', '#753e9e', '#4d1e74', '#240e43', '#ffc880', '#b3285b', '#fff8bc'],
  pour: ['#c4ffe7', '#69ded1', '#218583', '#143453', '#fff1c7', '#591638', '#eafff8'],
};
const choose = (app) => flavours[app?.motion] || flavours.pour;
function truffle(c, app) {
  const inks = choose(app);
  // A dome of couverture over a deeper chocolate. The little ears around
  // the edge are the flutes of the mould, with a break at the pouring gate.
  drop(c, 2, 18, 176, syrup(c, -157, -161, 163, 161), plum, 5);
  drop(c, 0, 7, 172, syrup(c, -152, 0, 161, 66), plum, 4);
  for (let i = 0; i < 32; i++) {
    const a = (i * TAU) / 32;
    if (i === 23) continue;
    place(c, 156 * cos(a), 156 * sin(a) + 7, a, 1, () => {
      oval(c, 0, 0, 18, 13, caramel(c, -12, -10, 14, 11), 0, plum, 3);
    });
  }
  drop(c, 0, -3, 156, bloom(c, -32, -76, 224, inks[0], inks[1], inks[2], inks[3]), plum, 6);
  drop(c, 0, -3, 150, null, '#fff5d478', 3);
  drop(c, 0, 0, 142, null, inks[2], 2);
  oval(c, -69, -108, 62, 13, '#ffffe970', -0.6);
  oval(c, 44, 132, 27, 4, '#fffcbd88', -0.27);
  const layer = (x, y, w, ink) => {
    c.fillStyle = ink;
    draw(c, app, x, y, w);
  };
  layer(1, 9, 307, '#220d23ac');
  layer(0, 6, 304, inks[3]);
  layer(-1, 1, 304, inks[0]);
  layer(-1, -3, 298, inks[5]);
  layer(-1, -5, 296, inks[4]);
  layer(1, -9, 289, wash(c, -73, -137, 126, 76, inks[4], inks[6], inks[4]));
  // Hard reflections on a rounded shell.
  line(c, 'M-134-50Q-119-101-66-126', milk, 6);
  line(c, 'M64 126Q103 107 124 65', '#ffef935e', 7);
  glint(c, -101, -94, 21, milk);
}
function sheets(d) {
  const sheet = sheetFor(542, 695, () => {}, d);
  const ctx = sheet.getContext('2d');
  let last,
    ready = false,
    letters;
  const slot = (x, y, w, h, draw) => {
    place(ctx, x + w / 2, y + h / 2, 0, 1, () => draw(ctx));
    return (c) => c.drawImage(sheet, x * d, y * d, w * d, h * d, -w / 2, -h / 2, w, h);
  };
  let piece;
  return function press(app) {
    if (ready && last === app) return false;
    ctx.clearRect(0, 0, 542, 695);
    piece = slot(69, 1, 404, 403, (c) => truffle(c, app));
    letters = tilesFor(app).map((item, j) => ({
      ...item,
      show: slot(4 + (j % 4) * 134, 414 + (j >> 2) * 139, 131, 134, (c) => wafer(c, item.letter, item.late)),
    }));
    last = app;
    ready = true;
    return { piece, letters };
  };
}
function sweets(c, t, on, dust, shadow, inks) {
  const style = shadow?.motion;
  const streak = style === 'pour',
    arc = style === 'orbit',
    pull = style === 'attract';
  for (let i = 0; i < 7; i++) {
    const x0 = (i - 3) * 78;
    const q = i % 2 ? 1 : -1;
    const phase = t * 1.79 + q + i * 0.61;
    const delta = sin(phase);
    const twist = arc ? phase * 0.4 : 0.043 * delta;
    const flux = on ? 1 : 0.3;
    const radius = 31 + 3 * cos(phase) + dust * 6;
    const yy = (1 - (x0 / 262) ** 2) * 52;
    const u = (i * 0.21 + 0.61 * t) % 1;
    const x = x0 + (arc ? 17 * cos(phase) : pull ? -20 * delta * flux : 0);
    const y = 158 + yy + (streak ? (u * u - 0.5) * 32 : 16 * flux * delta) - dust * 13 * q;
    drop(c, x, y + 9, radius + 6, '#5c1f2e88');
    place(c, x, y, twist, 1, () => {
      drop(c, 0, 0, radius, q > 0 ? inks[1] : inks[2], plum, 5);
      drop(c, 0, 0, radius * 0.84, null, vanilla, 2.9);
      if (arc) oval(c, 0, 0, radius * 1.3, radius * 0.392, null, 0.46, milk, 3);
      if (pull) brush(c, 'M-18 0Q0 31 18 0Q0-31-18 0Z', milk);
      if (streak) brush(c, 'M0-23Q-35 10 0 17Q33 10 0-23Z', milk);
      if (!arc && !pull && !streak) glint(c, 0, 0, 19, milk);
      oval(c, -radius * 0.46, -radius * 0.49, radius * 0.246, radius * 0.101, '#fffdca', -0.78);
    });
  }
}
function train(c, t, state, age, on, still, pulse) {
  const all = state.letters;
  const prefix = all.findIndex((item) => item.late);
  const n = on || prefix < 0 ? all.length : prefix;
  const scale = min(1.12, 651 / (119 * n));
  for (let i = 0; i < n; i++) {
    const tile = all[i],
      p = (i - 0.5 * (n - 1)) * 118 * scale;
    const seatY = 227 - 0.000669 * p * p;
    const enter = tile.late && !still ? ease((age - 0.033 * (i - prefix)) / 0.38) : 1;
    const y = seatY + (still ? 0 : sin(t * 3.1 + i * 0.71) * 6) - pulse * 15;
    place(c, p, y + 43 * (1 - enter), -0.00111 * p, scale * max(0.004, enter), () => {
      oval(c, 0, 33, 57, 35, '#51103661');
      tile.show(c);
    });
  }
}
function helper(c) {
  oval(c, 0, 1, 74, 91, bloom(c, -34, -27, 117, '#4c6988', '#302842', '#13142b'), 0.01, plum, 7);
  for (let sign = -1; sign <= 1; sign += 2) oval(c, sign * 64, 23, 22, 46, '#28243d', -sign * 0.66, plum, 5);
  brush(
    c,
    'M0-35C-41-72-76-16-48 39C-28 85 52 79 55 21C64-37 27-65 0-35Z',
    silk(c, -63, -22, 56, 48),
    plum,
    5,
  );
  for (const x of [-25, 24]) {
    oval(c, x, -14, 8, 13, plum);
    drop(c, x - 1, -19, 2.5, milk);
  }
  brush(c, 'M-18 2Q0-13 19 2Q1 28-18 2Z', '#ff9947', plum, 4);
  brush(c, 'M-53 28Q0 49 62 29L53 53Q0 68-52 49Z', satin(c, -58, 5, 59, 62), plum, 5);
  pearl(c, 37, 42, 12);
  brush(c, 'M-48-67L-32-90L-22-71L1-97L13-75L38-91L50-59Q-4-71-48-53Z', gold(c, -51, -83, 54, -67), plum, 5);
  glint(c, 29, -71, 14);
}
function cone(c, right) {
  // The filled bags flatten towards the mouth of the fluted nozzle.
  const paper = right ? '#9eebce' : '#ff98ba';
  const foil = right ? pool : berry;
  brush(
    c,
    'M-126-34L-174-57L-184 12L-140 71L-102 37Z',
    wash(c, -160, -66, -150, 61, vanilla, foil, paper),
    plum,
    5,
  );
  brush(
    c,
    'M-123-9C-147-101-40-119 83-12V18Q-122 138-123-9Z',
    wash(c, -110, -65, -89, 88, foil, paper, vanilla, paper, foil),
    plum,
    6,
  );
  line(c, 'M-106-35Q-73-74 18-27', milk, 7);
  line(c, 'M-97 30Q-45 56 27 14', foil, 6);
  brush(c, 'M57-28L123-9V12L57 30Z', gold(c, 72, -25, 72, 29), plum, 5);
  for (let j = -1; j <= 1; j++) line(c, `M76 ${17 * j}L116 ${7 * j}`, '#8d552a', 2.4);
  pearl(c, -129, -3, 16, vanilla);
  oval(c, -45, -51, 46, 28, right ? vanilla : '#ff973b', 0.21, plum, 4.5);
  for (let i = -1; i <= 1; i++)
    oval(c, -35 + i * 21, -44 + i * 4, 11, 18, right ? vanilla : '#ffad43', 0.19, plum, 4);
}
function stream(c, t, side, beat, still) {
  const n = 17;
  const reach = still ? 1 : min(1, beat * 1.69);
  const end = 99 * reach;
  c.save();
  c.scale(side, 1);
  c.beginPath();
  c.moveTo(155, -112);
  for (let j = 1; j <= n; j++) {
    const u = j / n;
    c.lineTo(155 + 26 * u + 9 * Math.sin(t * 16 - 8 * u) * u, -112 + end * u);
  }
  c.strokeStyle = '#782836';
  c.lineWidth = 13;
  c.stroke();
  c.strokeStyle = vanilla;
  c.lineWidth = 9;
  c.stroke();
  c.restore();
}
function drizzle(c, t, stroke) {
  const r = 154;
  c.beginPath();
  for (let i = 0; i < 43; i++) {
    const q = i / 42;
    const a = -0.41 + q * stroke * TAU;
    const w = r + 6 * sin(19 * a + t * 0.081);
    c.lineTo(w * cos(a), w * sin(a));
  }
  c.strokeStyle = '#982b3c';
  c.lineWidth = 13;
  c.stroke();
  c.strokeStyle = milk;
  c.lineWidth = 10;
  c.stroke();
  if (stroke > 0.97)
    for (let i = 0; i < 10; i++) {
      const a = (TAU * i) / 10;
      drop(c, cos(a) * r, sin(a) * r, 8, candy, plum, 2.1);
    }
}
export function chocolate(d) {
  const pan = print(1112, 947, d, tin);
  const mould = print(457, 457, d, (c) => cup(c, 213, 44, true));
  const bot = assistants(d);
  const bags = [false, true].map((side) => print(397, 211, d, (c) => cone(c, side)));
  const badge = print(216, 211, d, heartBadge);
  const press = sheets(d);
  const scatter = random(321);
  const chips = Array.from({ length: 17 }, () => [scatter(), scatter(), scatter(), scatter()]);
  let state, entered;
  return function chest(c, t, age, on, still, app, direction) {
    const next = press(app);
    if (next) {
      entered = state ? t : -5;
      state = next;
    }
    const arrival = still ? 1 : ease((t - entered) / 0.35);
    const pulse = age < 0 ? 0 : still ? Number(on) : ease(age / 0.34) * (1 - ease((age - 1.21) / 1.03));
    const drip = age < 0 ? 0 : still ? Number(on) : on ? ease(age / 1.43) : 1 - ease(age / 0.7);
    const shimmy = sin(1.32 * t);
    bot(c, t, pulse, still);
    if (app?.guest === 'fizz') place(c, 8, -288 - 13 * pulse, 0.11 * shimmy, 0.96, () => helper(c));
    pan(c, 0, 39);
    mould(c, 0, -18);
    place(
      c,
      0,
      -34 - 19 * pulse + shimmy * 5,
      direction * (1 - arrival) * -0.594 + shimmy * 0.038,
      0.9 + 0.1 * arrival + 0.056 * pulse,
      () => {
        state.piece(c);
        if (drip > 0.035) drizzle(c, t, drip);
      },
    );
    if (state.letters.length) train(c, t, state, age, on, still, pulse);
    else sweets(c, t, on, pulse, app, choose(app));
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1;
      if (pulse > 0.52) stream(c, t, side, pulse, still);
      c.save();
      c.scale(-side, 1);
      const tilt = 0.42 - pulse * 0.32 + 0.042 * sin(t * 1.94 + side);
      place(c, -302 + 39 * pulse, -43 - pulse * 73, tilt, 0.865, () => {
        c.scale(1 - 0.08 * pulse, 1 + 0.035 * pulse);
        bags[i](c);
      });
      c.restore();
    }
    place(c, -1, 350, -0.026, 0.73, () => badge(c));
    for (const [q, a, b, g] of chips) {
      if (pulse <= 0) break;
      const u = still ? q : (q + 1.03 * t) % 1;
      const x = 155 + 174 * a * u;
      const y = -101 - 269 * b * u + 284 * u * u;
      glint(c, g > 0.52 ? x : -x, y, 2 + 16 * sin(PI * u) * pulse, g < 0.46 ? milk : vanilla);
    }
  };
}
