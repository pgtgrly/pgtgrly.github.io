/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Walking the length of the bath. The light on the stone, the inlays
// and the leaves at the surface move on three different planes.
import { journey } from './journey.js';
import words from './words.js';
import { min, max, mix } from './paintbox.js';
import { lay } from './artisan.js';
import { bath, thermae } from './bath.js';
import { refraction, shimmer } from './refraction.js';
import { garland, canopy } from './olive.js';
import { mount, under } from './setting.js';
import { current, dip, choose, tide, centre } from './current.js';
import { fountain, spring } from './fountain.js';
import { herald, call } from './herald.js';
import { workshop, assemble } from './games.js';
import { writing, write } from './vellum.js';
import { harbour, view } from './harbour.js';

const sizes = [
  [1108, 1110],
  [1064, 836],
  [1112, 799],
  [1050, 796],
  [1012, 793],
];
const create = [fountain, herald, workshop, writing, harbour];

function install(s, b) {
  if (b.rate) return;
  // Stonework has a fixed size. Browser bars, rotation and small
  // resizes do not require another cut of the same narrow courses.
  const rate = (b.rate = min(1.18, max(0.68, (min(s.W, s.H) * s.sharp) / 920)));
  b.bath = thermae(rate);
  b.trim = garland(rate);
  b.mount = mount(rate);
  b.light = refraction();
  b.figures = [];
}

function platform(s, u) {
  const r = s.frame(u);
  const [w, h] = sizes[u];
  const k = min(r.w / w, r.h / h);
  return { x: r.x, y: centre(s, r) + k * (u === 2 ? 34 : u === 4 ? 13 : 0), k, radius: h * k * 0.5 };
}

function inlay(b, i) {
  return (b.figures[i] ??= create[i](b.rate, words.name));
}
function lower(c, b, d, i, x, y, k, app) {
  const f = inlay(b, i);
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  under(c, b.mount, i, d.t);
  if (i === 0) spring(c, f, d.t, d.hero);
  if (i === 1) call(c, f, d.t, d.horn);
  if (i === 2) assemble(c, f, d.t, app, d.games);
  if (i === 3) write(c, f, d.t, d.pen);
  if (i === 4) view(c, f, d.t, d.gate);
  c.restore();
}
function draw(s, b, d) {
  const { c, W, H, u } = s;
  c.lineCap = c.lineJoin = 'round';
  bath(c, b.bath, W, H, u);
  const i = Math.floor(u),
    v = u - i,
    here = platform(s, i),
    next = v ? platform(s, i + 1) : here;
  const step = max(
    H * 0.88,
    here.radius + next.radius + H * 0.07,
    here.y + here.radius,
    H - next.y + next.radius,
  );
  const x = mix(here.x, next.x, v);
  const up = here.y - step * v,
    down = next.y + step * (1 - v);
  const currentVisible = up + here.radius > -2;
  if (currentVisible) lower(c, b, d, i, x, up, here.k, s.app);
  if (v && down - next.radius < H + 2) lower(c, b, d, i + 1, x, down, next.k, s.app);
  shimmer(c, b.light, W, H, d.t, u, min(1.22, max(0.71, W / 953)), 0.28);
  // The inscription is a shallow bridge, just above the running water.
  if (!i && currentVisible) lay(c, b.figures[0].arch, x, up, 0, here.k);
  if (!s.calm) d.waves.draw(c, W, H);
  canopy(c, b.trim, W, H, u, d.t);
}

async function open() {
  await document.fonts?.load('400 80px Marcellus').catch(() => {});
  const d = current(),
    b = {};
  const s = journey({
    pixels: 2160000,
    fixed: true,
    topInset: 56,
    prepare: (_q, next) => inlay(b, next),
    settle: 3,
    size: (q) => install(q, b),
    tick: (q, dt) => tide(d, q, dt),
    draw: (q) => draw(q, b, d),
    change: (q, dir) => choose(d, q, dir),
    tap: (q, x, y, i) => dip(d, q, x, y, i),
  });
  if (!s) return;
  for (const button of document.querySelectorAll('[data-water]')) {
    const i = s.frames.findIndex((r) => r.name === button.dataset.water);
    if (i < 0) continue;
    let side = -1;
    button.addEventListener('click', () => {
      const r = s.frame(i);
      side *= -1;
      s.act(() => dip(d, s, r.x + side * r.w * 0.18, centre(s, r), i));
    });
  }
}
open();
