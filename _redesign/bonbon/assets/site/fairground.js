/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* Five little bottles take turns at the front of the counter. Each spindle
   runs on the same circle, once behind the central post and once in front. */
import {
  TAU,
  PI,
  min,
  max,
  sin,
  cos,
  ease,
  random,
  place,
  line,
  brush,
  wash,
  bloom,
  oval,
} from './paintbox.js';
import {
  plum,
  berry,
  candy,
  pink,
  pool,
  mint,
  peach,
  vanilla,
  milk,
  gold,
  silk,
  satin,
  glint,
  drop,
  boiled,
  layer,
  print,
  blossom,
  spiral,
} from './glaze.js';
const flavours = [
  [berry, pink, peach],
  ['#11666f', '#5edcc7', '#dfffde'],
  ['#b44a24', '#ffbe5c', '#fff2ae'],
  ['#694598', '#c184d8', '#ffd9bf'],
  ['#216285', '#69c5f7', '#fff5c7'],
];
function bell(c, i) {
  const [dark, mid, light] = flavours[i % flavours.length];
  const side = i % 2 === 0;
  const r = random(499 + i * 49);
  const outline = side
    ? 'M-34-107C-26-46-97-80-90 23C-85 106-75 119 0 119C75 119 85 106 90 23C97-80 26-46 34-107Z'
    : 'M-34-107Q-26-72-57-58Q-88-42-77-17Q-64 7-72 41L-76 89Q-78 122 0 122Q78 122 76 89L72 41Q64 7 77-17Q88-42 57-58Q26-72 34-107Z';
  // A flint glass carafe, a gold stopper and jelly lozenges in the syrup.
  brush(
    c,
    outline,
    wash(c, -98, 0, 102, 0, '#ed9a7f', light, milk, '#fffadab7', light, mid, '#812c47'),
    plum,
    6,
  );
  c.save();
  c.clip(new Path2D(outline));
  const meniscus = side ? -24 : -19;
  c.fillStyle = wash(c, 0, meniscus, 0, 113, light, mid, dark, mid, dark);
  c.fillRect(-95, meniscus, 190, 164);
  for (let j = 0; j < 37; j++) {
    const x = (r() - 0.5) * 154,
      y = r() * 112 + 4;
    const size = 5 + r() * 9;
    const pigment = j % 3 === 0 ? light : j % 3 === 1 ? mid : vanilla;
    drop(c, x, y, size, dark + '66');
    drop(c, x - 1, y - 1, size * 0.85, pigment);
    oval(c, x - size * 0.3, y - size * 0.37, size * 0.32, size * 0.17, milk, -0.47);
  }
  oval(c, 0, meniscus, 84, 18, light, 0, mid, 2);
  oval(c, 0, meniscus - 2, 67, 8, mid);
  c.fillStyle = wash(c, -87, 0, 89, 0, plum + 'a5', '#fff5d83c', '#fff1bc05', '#fff6b449', plum + 'a3');
  c.fillRect(-98, -106, 198, 228);
  c.restore();
  line(c, 'M-28-67Q-65-50-62-24M-58 8L-54 65', milk, 8);
  line(c, 'M57 72Q50 103 6 102', vanilla, 5);
  line(c, 'M43-56Q74-40 68-27', '#fff498', 4);
  brush(c, 'M-46-101L-52-132Q8-146 53-132L46-101Z', gold(c, -48, 0, 43, 0), plum, 5);
  for (let j = 0; j < 8; j++) line(c, `M${-39 + 11 * j}-129v17`, '#77393a', 3);
  oval(c, 0, -97, 46, 13, dark, 0, plum, 4);
  brush(c, 'M-68 16Q0 21 68 16L66 64Q0 81-69 64Z', dark, plum, 3);
  drop(c, 0, 46, 47, gold(c, -22, 0, 47, 24), plum, 5);
  drop(c, 0, 46, 38, light, plum, 2);
  place(c, 0, 46, i * 0.82, 1, () => {
    if (i % 3 === 1) spiral(c, 29, 9, [mid, dark, vanilla], 3.2);
    else if (i % 3 === 0) blossom(c, 0, 0, 34, mid);
    else glint(c, 0, 0, 32, dark);
  });
}
function carousel(c) {
  oval(c, 0, 357, 486, 72, '#460a3270');
  oval(c, 0, 337, 418, 55, gold(c, -325, 0, 354, 0), 0, plum, 7);
  oval(c, 0, 314, 407, 56, satin(c, -427, 0, 384, 0), 0, plum, 7);
  brush(c, 'M-440 237Q-444 388 0 380Q433 374 441 237Z', gold(c, -428, 196, 415, 334), plum, 7);
  oval(c, 0, 249, 449, 86, satin(c, -447, 0, 441, 0), 0, plum, 6);
  oval(c, 0, 222, 446, 90, gold(c, -417, 46, 415, 0), 0, plum, 7);
  oval(c, 0, 214, 421, 81, satin(c, -417, 46, 415, 0), 0, plum, 4);
  for (let j = 0; j < 19; j++) {
    const a = (j * PI) / 18;
    const x = 424 * cos(a),
      y = 275 + 73 * sin(a);
    oval(c, x, y, 17 * max(0.2, sin(a)), 15, j % 2 ? pink : vanilla, a * 0.1, plum, 3);
  }
  line(c, 'M-339 333Q0 414 339 331', '#ffed9c', 5);
}
function centre(c) {
  oval(c, 0, 210, 91, 37, gold(c, -84, 0, 97, 0), 0, plum, 6);
  brush(c, 'M-53-236H53L44 159Q58 191 83 202Q0 237-83 202Q-61 178-44 159Z', gold(c, -52, 0, 62, 0), plum, 6);
  for (let j = 0; j < 5; j++) {
    const y = -157 + j * 77;
    brush(c, `M-52 ${y}l99-38v34l-99 36Z`, satin(c, -52, 0, 51, 0), plum, 4);
  }
  for (const y of [139, -121]) oval(c, 0, y, 64, 20, gold(c, -46, 0, 48, 0), 0, plum, 5);
}
function canopy(c) {
  // Draw the underside before the panels. Their hems follow an ellipse.
  oval(c, 0, -135, 469, 89, plum, 0, candy, 6);
  const n = 11;
  const pitch = PI / n;
  for (let i = 0; i < n; i++) {
    const a = i * pitch,
      b = a + pitch;
    const x = 459 * cos(a),
      u = 459 * cos(b);
    const y = -164 + 71 * sin(a),
      v = -164 + 71 * sin(b);
    const m = (x + u) / 2;
    const colour = i % 2 ? candy : vanilla;
    const pigment = i % 2 ? satin(c, u, -256, x, -219) : silk(c, u, -243, x, -257);
    const path = `M0-349Q${u * 0.42}-207 ${u} ${v}Q${m} ${(y + v) / 2 + 41} ${x} ${y}Q${x * 0.42}-207 0-349Z`;
    brush(c, path, pigment, plum, 4);
    line(c, `M${u} ${v}Q${m} ${(y + v) / 2 + 37} ${x} ${y}`, gold(c, u, 0, x, 0), 7);
    const skirt = `M${u} ${v}Q${m} ${(y + v) / 2 + 45} ${x} ${y}L${x} ${y + 28}Q${m} ${(y + v) / 2 + 99} ${u} ${v + 28}Z`;
    brush(c, skirt, colour, plum, 5);
    if (i > 0 && i < n - 1) blossom(c, m, (y + v) / 2 + 37, 16, i % 2 ? vanilla : pink);
  }
  oval(c, 0, -317, 81, 24, gold(c, -71, -349, 71, -317), 0, plum, 6);
  boiled(c, 0, -355, 41, pink);
  brush(c, 'M0-386Q-73-437-134-404Q-83-346 0-386Z', mint, plum, 5);
  line(c, 'M-9-385Q-61-401-115-402', pool, 5);
  line(c, 'M0-390Q56-440 96-430', plum, 7);
}
function spindle(c, x, y, deep, ink) {
  // A narrow gold inlay in each black post.
  c.beginPath();
  c.moveTo(x, -188 + 41 * deep);
  c.lineTo(x, y);
  c.lineWidth = 14;
  c.strokeStyle = plum;
  c.stroke();
  c.lineWidth = 8;
  c.strokeStyle = ink;
  c.stroke();
}
export function turntable(d) {
  const count = min(7, max(3, document.querySelectorAll('.contact-rows li').length));
  const counter = print(1017, 323, d, (c) => {
    c.translate(0, -280);
    carousel(c);
  });
  const mast = print(204, 545, d, centre);
  const cap = print(992, 447, d, (c) => {
    c.translate(0, 231);
    canopy(c);
  });
  const bottles = Array.from({ length: count }, (_, i) => ({
    seal: print(205, 298, d, (c) => bell(c, i)),
    i,
    deep: 0,
    x: 0,
  }));
  // All twelve lamps share the same soft pool of light.
  const glow = layer(166, 166, (c) => drop(c, 83, 83, 82, bloom(c, 83, 83, 82, '#fff4baaf', '#fff4ba00')), d);
  let last = -1,
    previous = 0,
    progress = 0,
    from = 0,
    show = 0;
  return (c, t, age, lit, still, number) => {
    const gain = age < 0 ? 0 : still ? 1 : ease(age / 1.63);
    if (last !== number) {
      previous = last < 0 ? max(0, number - 1) : progress;
      from = last < 0 && number && !lit ? 1 : show;
      last = number;
    }
    progress = previous + gain;
    const phase = t * 0.214 + (TAU * progress) / count;
    const intensity = still ? 1 : ease(age / (lit ? 0.51 : 0.628));
    show = from + (Number(lit) - from) * intensity;
    const pace = still ? 0 : sin(PI * gain);
    counter(c, 0, 280);
    const gilt = gold(c, 0, -99, 9, 81);
    for (const bottle of bottles) {
      const a = phase + (TAU * bottle.i) / count;
      bottle.x = 328 * cos(a);
      bottle.deep = sin(a);
      const y = 88 + 53 * bottle.deep;
      spindle(c, bottle.x, y, bottle.deep, gilt);
    }
    bottles.sort((a, b) => a.deep - b.deep);
    let central = false;
    for (const { x, deep, seal, i } of bottles) {
      if (!central && deep >= 0) {
        mast(c);
        central = true;
      }
      const y = 85 + 53 * deep;
      const k = 0.749 + deep * 0.162;
      const tilt = 0.022 * sin(i + 2.47 * t) + 0.108 * pace;
      oval(c, x + 17, y + 105 * k, 89 * k, 22 * k, '#700d3066');
      place(c, x, y, tilt, k, () => {
        seal(c);
        glint(c, -53, -31, 10 + show * 14 + 7 * sin(t * 3.18 + i), milk);
      });
    }
    cap(c, 0, -231);
    for (let i = 0; i <= 11; i++) {
      const a = (i * PI) / 11;
      const x = 459 * cos(a),
        y = -139 + 71 * sin(a);
      const f = 0.56 + show * 0.36 + 0.08 * sin(i * 2.1 + t * 4);
      const r = 16.5;
      drop(c, x, y, r, gilt, plum, 4);
      drop(c, x, y, r * 0.72, f > 0.7 ? milk : i % 2 ? mint : pink);
      if (show > 0.05) {
        const light = 46 + 34 * f;
        c.globalAlpha = show;
        c.drawImage(glow, x - light, y - light, 2 * light, 2 * light);
        c.globalAlpha = 1;
        glint(c, x, y, 21 * f, milk);
      }
    }
    if (show > 0.01) glint(c, -18, -366, 26 + 8 * sin(t * 3.92));
  };
}
