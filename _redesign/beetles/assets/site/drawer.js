/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is in the cabinet, and where: a tray for the toy, a label for the studio, a wall of small trays with a beetle in each,
// and five that stand beside what is written about. Everything is given in px of the page and goes by with it.
import { clip, ease, max, min, sin, cos, PI, random } from './paintbox.js';
import { step as part } from './hours.js';
import { DEEP } from './view.js';
import { at, on, roll, tilt, scaled } from './forms.js';

export function drawer({ cabinet, bugs, play }, s, view) {
  const { W, H } = view,
    [, , f2, f3] = s.frames,
    list = [],
    wall = [],
    five = [],
    edge = view.tall > 0.5 ? 9 : 16;
  const plank = (x, y, w, h, z = 0, thick = 1.6) => list.push({ kind: 'plank', x, y, w, h, z, thick }),
    tray = (x, y, w, h) => list.push({ kind: 'tray', x, y, w, h }),
    paper = (x, y, w, h) => list.push({ kind: 'paper', x, y, w, h });
  const v = f2.view,
    b = f2.board,
    top = f2.top + v.y + (view.broad ? H * 0.2 : max(70, H * 0.18)),
    foot = f3.top + max(f3.high, H) + 26,
    under = f2.top + max(f2.high, view.broad ? H : 0);
  // its upper edge, on which somebody can sit, two posts, and what it stands on
  plank(-60, top - 16, W + 120, 16, 1.7, 3.4);
  plank(-30, top, 30 + edge, foot - top, 0.5, 2);
  plank(W - edge, top, 30 + edge, foot - top, 0.5, 2);
  plank(-60, foot - 26, W + 120, 34, 1.4, 3);
  const toy = view.broad
    ? [v.x + 6, top + edge, v.w - edge - 6, f2.top + v.y + v.h - top - edge * 2]
    : [edge, top + 7, W - edge * 2, f2.top + v.y + v.h - top - 14];
  tray(...toy);
  const label = view.broad
    ? [b.x + edge, min(top + edge, f2.top + b.y), b.w - edge - 6, max(b.h, f2.top + b.y + b.h - top - edge)]
    : [b.x + edge, f2.top + b.y, b.w - edge * 2, b.h];
  tray(label[0], label[1], label[2], view.broad ? max(label[3], under - edge - label[1]) : label[3]);
  paper(label[0] + 6, label[1] + 6, label[2] - 12, label[3] - 12);
  if (view.broad) plank(v.x - 6 - edge / 2, top, edge + 4, under - top);
  else plank(0, f2.top + v.y + v.h - 7, W, 8);
  // the wall
  const to = f3.top - 4,
    cols = view.broad ? max(5, Math.round(W / 190)) : 3,
    each = (W - edge * 2) / cols,
    rows = max(1, Math.round((to - under) / each)),
    high = (to - under) / rows,
    dice = random(4711);
  for (let j = 0; j <= rows; j++) plank(0, under + j * high - 5, W, 10);
  for (let i = 1; i < cols; i++) plank(edge + i * each - 4, under, 8, to - under, -0.1);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const x = edge + i * each + 4,
        y = under + j * high + 5;
      tray(x, y, each - 8, high - 10);
      wall.push({ x: x + each / 2 - 4, y: y + high / 2 - 5, r: min(each, high) * 0.33, kind: (i * 2 + j * 3 + (dice() > 0.7 ? 1 : 0)) % 5, hue: dice(), a: (dice() - 0.5) * 0.24, id: j * cols + i, out: 99 }); // prettier-ignore
    }
  tray(edge, to + 5, W - edge * 2, foot - 26 - to - 5);
  // in a broad window there is room under the label of the studio. They have seen the lamp already
  const free = under - edge - label[1] - label[3];
  if (view.broad && free > 110)
    for (let i = 0; i < 3; i++)
      wall.push({ x: label[0] + (label[2] * (i + 0.5)) / 3, y: label[1] + label[3] + free / 2, r: min(free, label[2] / 3) * 0.33, kind: [1, 3, 0][i], hue: [0.3, 0.6, 0.8][i], a: 0.1 * (i - 1), id: 900 + i, out: 99, lit: 1 }); // prettier-ignore
  // the five, and their labels
  const page = (q) => {
    const r = q.getBoundingClientRect();
    return { x: r.left, y: r.top + scrollY, w: r.width, h: r.height };
  };
  f3.e.querySelectorAll('[data-label]').forEach((li, i) => {
    const r = page(li),
      t = page(li.querySelector('a')),
      x = t.x - 13;
    paper(x, r.y + 2, r.x + r.w - x, r.h - 4);
    five.push({
      x: (r.x + x) / 2,
      y: r.y + r.h / 2,
      r: min((x - r.x - 4) * 0.46, r.h * 0.52),
      kind: i,
      hue: 0.5,
      id: i,
      out: 99,
    });
  });
  const plate = page(f3.e.querySelector('[data-plate]'));
  paper(plate.x, plate.y - 2, plate.w, plate.h + 4);
  play.fit(toy[2] / toy[3]);
  let turns = -1;

  return {
    top,
    foot,
    toy,
    // whoever sits there under a point of the page
    at(x, y) {
      let best = null,
        near = 1;
      for (const q of [...wall, ...five]) {
        const d = Math.hypot(q.x - x, q.y - y) / (q.r * 1.7);
        if (d < near) ((near = d), (best = q));
      }
      return best;
    },
    // the button has no place of its own: they take turns
    next: () => five[(turns = (turns + 1) % five.length)],
    step(dt) {
      for (const q of wall) q.out += dt;
      for (const q of five) q.out += dt;
    },
    draw(s, lampY) {
      const { u, t, y } = s,
        k = view.each(DEEP),
        seen = (a, b) => b - y > -130 && a - y < H + 130,
        sx = (px) => view.X(px, DEEP),
        sy = (py) => view.Y(py - y, DEEP);
      for (const q of list) {
        if (!seen(q.y, q.y + q.h)) continue;
        const cx = sx(q.x + q.w / 2),
          cy = sy(q.y + q.h / 2);
        if (q.kind === 'plank') cabinet.plank(cx, cy, q.w * k, q.h * k, -DEEP + q.z, q.thick);
        else if (q.kind === 'tray') cabinet.tray(cx, cy, q.w * k, q.h * k, -DEEP, 1.2);
        else cabinet.paper(cx, cy, q.w * k, q.h * k, -DEEP - 0.75, [1, 0.2, 0, 0], view.broad ? 0.17 : 0.2);
      }
      if (seen(toy[1], toy[1] + toy[3]))
        play.put({ x: sx(toy[0] + toy[2] / 2), y: sy(toy[1] + toy[3] / 2), w: toy[2] * k * 0.94, h: toy[3] * k * 0.94, z: -DEEP - 1.15 }, t); // prettier-ignore
      // a small one in its tray: its back to us, its head up. Somebody who was knocked at flies a round and comes back
      const small = (q, own, extra) => {
        const p = clip(q.out / 2.6),
          fly = p < 1 ? sin(p * PI) ** 0.6 : 0,
          a = p < 1 ? ease(p) * PI * 2 : 0,
          m = on(at(sx(q.x) + sin(a) * fly * 2.4, sy(q.y) + (1 - cos(a)) * fly * 1.6, -DEEP - 0.8 + own.up + fly * 4), roll(own.a - a), tilt(PI / 2 - 0.12 - fly * 0.5), scaled(q.r * k)); // prettier-ignore
        const open = max(own.open, min(1, fly * 2));
        bugs.put(q.kind, m, { ...extra, open, pin: extra.pin && !fly, dead: extra.dead * (1 - fly) });
        if (open > 0.4) bugs.wings(m, [1, min(1, open * 1.5), 0.3 + 0.7 * sin(t * 41 + q.id), 0.8]);
      };
      for (const q of wall) {
        if (!seen(q.y - q.r, q.y + q.r)) continue;
        const live = q.lit ?? ease(clip((lampY - q.y) / 150 + 0.55)) * part(u, 2.02, 2.1),
          wake = live * clip((lampY - q.y) / 260),
          off = part(u, 3.02 + (q.id % 7) * 0.012, 3.2 + (q.id % 7) * 0.012);
        small(q, { up: off * 14, a: q.a + wake * 0.12 * sin(t * 3 + q.id), open: max(off, 0.12 * wake * max(0, sin(t * 2 + q.id * 2.4))) }, { dead: 1 - live, hue: (q.hue - 0.5) * 0.5, pin: off < 0.05, glow: 0.04 * live }); // prettier-ignore
      }
      for (const q of five) {
        if (!seen(q.y - q.r * 3, q.y + q.r)) continue;
        const go = part(u, 3.05 + q.id * 0.022, 3.16 + q.id * 0.022);
        small(q, { up: go * 16, a: 0.1 * sin(q.id * 2.2) + 0.05 * sin(t * 1.3 + q.id * 1.7), open: go > 0.02 ? ease(go * 4) : 0.16 * max(0, sin(t * 0.9 + q.id * 1.3)) ** 8 }, { dead: 0, hue: 0.02 * sin(t + q.id), pin: go < 0.2, glow: 0.04 }); // prettier-ignore
      }
    },
  };
}
