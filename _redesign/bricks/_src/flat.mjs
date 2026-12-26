/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pictures for the page without a script, seen straight from the front and drawn from the real builds:
//   node flat.mjs <a built copy of this design>/assets/site ../assets/site
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
globalThis.document = { documentElement: {}, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null };
globalThis.location = { search: '' };
globalThis.matchMedia = () => ({ matches: true });
globalThis.innerWidth = 1440;
globalThis.innerHeight = 900;

const [from, to] = process.argv.slice(2).map((p) => resolve(p)),
  load = (f) => import(`${from}/bricks/${f}.js`),
  { Build, PAINT, TYPES, KIND } = await load('pieces'),
  { fetch } = await load('crew'),
  { lit } = await load('dots');

const turn = ([a, b, c, w], [x, y, z]) => {
  const p = 2 * (b * z - c * y), q = 2 * (c * x - a * z), r = 2 * (a * y - b * x);
  return [x + w * p + b * r - c * q, y + w * q + c * p - a * r, z + w * r + a * q - b * p];
};
const across = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const hull = (P) => {
  P.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (L) => { const h = []; for (const p of L) { while (h.length > 1 && across(h.at(-2), h.at(-1), p) <= 1e-6) h.pop(); h.push(p); } h.pop(); return h; };
  return [...half(P), ...half([...P].reverse())];
};
const U = 5, // units of the picture for one stud
  n = (v) => +v.toFixed(1);

function draw(file, make, { screen, dog } = {}) {
  const o = new Build();
  make(o);
  if (dog) {
    const d = new Build();
    fetch(d);
    for (const s of d.s) o.s.push({ ...s, x: s.x + dog[0], z: s.z + dog[1] });
  }
  const [x0, x1, y0, y1] = o.view || o.box,
    X = (x) => (x - x0) * U,
    Y = (y) => (y1 - y) * U,
    wide = Math.round((x1 - x0) * U),
    high = Math.round((y1 - y0 + 0.6) * U),
    parts = [];
  for (const s of o.s) {
    const [w, d, h, studs] = TYPES[s.t], at = (x, y, z) => { const v = turn(s.q, [x, y, z]); return [v[0] + s.x, v[1] + s.y, v[2] + s.z]; },
      C = [];
    for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) C.push(at((i * w) / 2, (j * h) / 2, (k * d) / 2));
    let colour = PAINT[s.c];
    if (s.k === KIND.turn) colour = (screen || (() => 0))(s.m % o.mos.cols, Math.floor(s.m / o.mos.cols), o.mos) ? '#14171c' : '#f2f0ea';
    parts.push({ s, colour, z: Math.max(...C.map((c) => c[2])), P: hull(C.map((c) => [X(c[0]), Y(c[1])])), k: s.k });
    if (studs === 1 && Math.abs(turn(s.q, [0, 1, 0])[1] - 1) < 1e-3) {
      const ww = Math.abs(turn(s.q, [w / 2, 0, d / 2])[0]) * 2;
      for (let i = 0; i < Math.round(ww); i++) {
        const c = s.x - ww / 2 + i + 0.5;
        parts.push({ colour, z: Math.max(...C.map((c) => c[2])) - 0.01, P: [[X(c - 0.3), Y(s.y + h / 2)], [X(c + 0.3), Y(s.y + h / 2)], [X(c + 0.3), Y(s.y + h / 2 + 0.2)], [X(c - 0.3), Y(s.y + h / 2 + 0.2)]] });
      }
    }
  }
  // only what can be seen: walk from the front to the back and keep whoever still finds an empty spot
  const taken = new Uint8Array(wide * high);
  parts.sort((a, b) => b.z - a.z);
  const seen = parts.filter((p) => {
    const xs = p.P.map((v) => v[0]), ys = p.P.map((v) => v[1]);
    let free = 0;
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y < Math.min(high, Math.max(...ys)); y++)
      for (let x = Math.max(0, Math.floor(Math.min(...xs))); x < Math.min(wide, Math.max(...xs)); x++)
        if (p.P.every((a, i) => across(a, p.P[(i + 1) % p.P.length], [x + 0.5, y + 0.5]) * (p.way ||= Math.sign(across(p.P[0], p.P[1], p.P[2]))) >= 0) && !taken[y * wide + x]) taken[y * wide + x] = ++free ? 1 : 0;
    return free > 1;
  });
  seen.reverse();
  const out = [];
  for (const p of seen) {
    const last = out.at(-1), box = p.P.length === 4 && p.P.every(([x, y], i) => { const q = p.P[(i + 1) % 4]; return Math.abs(x - q[0]) < 0.05 || Math.abs(y - q[1]) < 0.05; }),
      xs = p.P.map((v) => v[0]), ys = p.P.map((v) => v[1]), a = Math.min(...xs), b = Math.min(...ys),
      d = box ? `M${n(a)} ${n(b)}h${n(Math.max(...xs) - a)}v${n(Math.max(...ys) - b)}H${n(a)}z` : 'M' + p.P.map((v) => n(v[0]) + ' ' + n(v[1])).join('L') + 'z';
    last?.c === p.colour ? (last.d += d) : out.push({ c: p.colour, d });
    if (p.k === KIND.botch || p.k === KIND.fetch) {
      const w = Math.max(...xs) - a, h = Math.max(...ys) - b;
      out.push({ c: '#d9fff2', d: [0.27, 0.6].map((k) => `M${n(a + w * k)} ${n(b + h * 0.28)}h${n(w * 0.13)}v${n(h * 0.4)}h${n(-w * 0.13)}z`).join('') });
    }
  }
  writeFileSync(`${to}/${file}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${wide} ${high}"><g stroke="#000" stroke-opacity=".28" stroke-width=".35">${out.map((p) => `<path fill="${p.c}" d="${p.d}"/>`).join('')}</g></svg>\n`);
  console.log(file, wide, 'x', high, seen.length, 'faces', out.length, 'paths');
}

const view = (o, box) => (o.view = box),
  text = (word) => (x, y, M) => { const a = x - ((M.cols - word.length * 6 + 1) >> 1), v = y - ((M.rows - 7) >> 1); return a >= 0 && a % 6 < 5 && v >= 0 && v < 7 && lit(word[Math.floor(a / 6)] || ' ', a % 6, v); },
  not = (f) => (x, y, M) => !f(x, y, M);
// Botch with his eyes open, as in botch.js
const face = (x, y) => {
  const a = Math.abs(Math.abs(x - 17.5) - 7), b = Math.abs(y - 6.5), u = Math.abs(x - 17.5);
  return !((a < 1.6 && b < 3.6 && a + b < 4.6) || (u < 1.6 && y === 13) || (u > 1.6 && u < 2.6 && y === 12));
};
const build = async (file) => (await load('builds/' + file)).default;
const [name, rocket, stage, writer, studio] = await Promise.all(['name', 'rocket', 'stage', 'writer', 'studio'].map(build));
draw('name', (o) => { name(o, { tall: false, first: 'PRANAV', last: 'GARG' }); view(o, [-66, 66, 0, 73]); }, { screen: not(text('HELLO')), dog: [30, 17] });
draw('rocket', (o) => { rocket(o, {}); view(o, [o.box[0] - 1, o.box[1] + 1, 0, o.box[3] + 1]); }, { screen: text('READY'), dog: [8, 19] });
draw('stage', (o) => { stage(o, {}); view(o, [o.box[0] - 1, o.box[1] + 1, 0, o.box[3] + 1]); }, { screen: text('HELLO'), dog: [26, 18] });
draw('typewriter', (o) => { writer(o, {}); view(o, [-46, 46, 0, 41]); }, { screen: text('HELLO') });
draw('studio', (o) => { studio(o, { app: null }); view(o, [-38, 34, 0, 48]); }, { screen: face, dog: [27, 14] });
