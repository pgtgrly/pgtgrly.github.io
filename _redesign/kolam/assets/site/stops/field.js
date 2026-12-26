/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The drawing you make yourself: which dots are joined, and what happens when a finger goes from one to the next.
import { $ } from '../page.js';
import { Line } from '../floor/flour.js';
import { line1, dots } from '../line/pour.js';
import { wash } from './drawn.js';
import { noises } from '../voice.js';
import { poke } from '../tick.js';
import * as K from '../line/knot.js';

export const field = { g: null, ways: 8, powder: null, now: new Map() };
let marker;
export const toXY = (i) => [field.x + field.g.dots[i][0] * field.u, field.z - field.g.dots[i][1] * field.u],
  say = (t) => {
    const c = $('[data-count]');
    if (c.textContent !== t) c.textContent = t;
  };
export function count() {
  const f = K.follow(field.g),
    n = field.g.dots.length - f.lone.length,
    l = f.loops.length;
  say(
    !n
      ? 'Nothing drawn yet.'
      : l === 1
        ? `One line, going round ${n} dots.`
        : `${l} lines, going round ${n} dots.`,
  );
}
const pieceLine = (pts) => {
  const q = [];
  for (let i = 0; i < pts.length; i += 2) q.push(field.x + pts[i] * field.u, field.z - pts[i + 1] * field.u);
  return new Line(q, { closed: false, w: field.u * 0.15, seed: pts[0] * 7 + pts[1] });
};
function change() {
  const p = field.p,
    next = K.pieces(field.g),
    touched = new Set();
  for (const [k, pts] of field.now)
    if (!next.has(k)) {
      p.start(line1(pieceLine(pts), { take: true, time: 0.1 }));
      touched.add(+k.split(':')[0]);
    }
  for (const [k, pts] of next)
    if (!field.now.has(k)) {
      const l = pieceLine(pts),
        v = +k.split(':')[0];
      touched.add(v);
      p.start(line1(l, { wait: 0.1, time: 0.16 + l.len * 1.6 }));
    }
  if (touched.size) p.start(dots([...touched].map(toXY), field.u * 0.1, { wait: 0.1, time: 0.05 }));
  field.now = next;
  count();
}
function bond(a, b, take) {
  const g = field.g,
    O = K.orbit(g, a, b, field.ways);
  let did = false;
  if (take) {
    for (const [p, q] of O) {
      const i = g.has(p, q);
      if (i >= 0) {
        g.bonds.splice(i, 1);
        did = true;
      }
    }
  } else {
    if (
      O.some(
        ([p, q], i) =>
          g.crosses(p, q) ||
          O.some(
            ([s, t], j) =>
              j > i &&
              Math.abs(g.dots[p][0] + g.dots[q][0] - g.dots[s][0] - g.dots[t][0]) +
                Math.abs(g.dots[p][1] + g.dots[q][1] - g.dots[s][1] - g.dots[t][1]) <
                0.1,
          ),
      )
    )
      return false;
    for (const [p, q] of O)
      if (g.has(p, q) < 0) {
        g.bonds.push([p, q, 0]);
        did = true;
      }
  }
  if (did) change();
  return true;
}
const nearest = (x, z, max = 0.62) => {
  const g = field.g,
    i = g.at(Math.round((x - field.x) / field.u), Math.round(-(z - field.zz) / field.u));
  if (i < 0) return -1;
  const d = g.dots[i];
  return Math.hypot((x - field.x) / field.u - d[0], -(z - field.zz) / field.u - d[1]) < max ? i : -1;
};
Object.assign(field, {
  near: (x, z) => field.p?.seen && Math.abs(x - field.x) < field.half && Math.abs(z - field.zz) < field.half,
  begin(x, z) {
    field.cur = nearest(x, z, 1);
    field.back = -1;
    if (field.auto) {
      field.auto = false;
      wash();
    }
  },
  go(x, z) {
    const i = nearest(x, z, 0.46);
    if (i < 0) return;
    if (field.cur < 0) {
      field.cur = i;
      return;
    }
    step(i);
  },
  end() {
    field.cur = -1;
  },
});
function step(i) {
  const g = field.g;
  let guard = 0;
  while (i !== field.cur && guard++ < 12) {
    const a = g.dots[field.cur],
      b = g.dots[i],
      dx = Math.sign(b[0] - a[0]),
      dy = Math.sign(b[1] - a[1]),
      n = g.at(a[0] + dx, a[1] + dy);
    if (n < 0) {
      field.cur = i;
      return;
    }
    if (n === field.back && g.has(field.cur, n) >= 0) {
      bond(field.cur, n, true);
      field.back = -1;
    } else {
      bond(field.cur, n, false);
      field.back = field.cur;
    }
    field.cur = n;
    noises.pour(field.u * 3);
  }
}
$('.field')?.addEventListener('keydown', (e) => {
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
  if (!d) return;
  e.preventDefault();
  const g = field.g;
  if (!(field.cur >= 0)) field.cur = g.at(0, 0);
  else {
    const a = g.dots[field.cur],
      n = g.at(a[0] + d[0], a[1] + d[1]);
    if (n >= 0) {
      field.auto = false;
      if (g.has(field.cur, n) >= 0 && n === field.back) {
        bond(field.cur, n, true);
        field.back = -1;
      } else {
        bond(field.cur, n, false);
        field.back = field.cur;
      }
      field.cur = n;
    }
  }
  if (!marker) {
    marker = document.createElement('span');
    marker.className = 'at';
    $('.field').append(marker);
  }
  const q = g.dots[field.cur];
  marker.style.left = 50 + ((q[0] * field.u) / field.half) * 50 + '%';
  marker.style.top = 50 - ((q[1] * field.u) / field.half) * 50 + '%';
  poke();
});
$('.field')?.addEventListener('blur', () => {
  marker?.remove();
  marker = null;
  field.cur = -1;
});
