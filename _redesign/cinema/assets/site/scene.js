/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The projector opens, three reels pass a brass gate, and the audience
// comes out under the lights of the same picture house.
import words from './words.js';
import { journey } from './journey.js';
import { TAU, min, max, abs, oval, mix, ease } from './paintbox.js';
import { cues, cue, pick, advanceTime } from './cue.js';
import { palace, houseLights } from './premiere.js';
import { gate, booth, project } from './gate.js';
import { set, speak } from './soundstage.js';
import { cartoon, chase } from './short.js';
import { cutter, splice } from './editing.js';
import { avenue, midnight } from './boulevard.js';

const library = [(r) => palace(r, words.name), set, cartoon, cutter, avenue, gate];
const copies = [];
function release(b) {
  if (!b) return;
  if (b instanceof HTMLCanvasElement) b.width = b.height = 1;
  else if (typeof b === 'object') {
    for (const key in b) if (key !== 'app') release(b[key]);
  }
}
// Keep one density of each plate, and make just the reels in use.
// A hiding address bar must not reprint every frame.
function print(i, sharp) {
  const rate = min(1.12, max(0.54, Math.ceil(sharp * 8 - 0.33) / 8));
  const b = copies[i];
  if (b && abs(rate - b.rate) < 0.26) return b.art;
  release(b?.art);
  const art = library[i](rate);
  copies[i] = { art, rate };
  return art;
}

function expose(c, p, i) {
  const { s, b, k } = p;
  const reel = print(i, k * s.sharp);
  if (i === 1) speak(c, reel, b.t, b.slate);
  if (i === 2) chase(c, reel, b.t, b.crew, s.app, s.calm);
  if (i === 3) splice(c, reel, b.t, b.rush);
}

function lamp(c, W, H, x, y, open) {
  const span = Math.hypot(max(x, W - x), max(y, H - y));
  const r = span * open;
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.clip();
  return r;
}
function edge(c, x, y, r) {
  c.restore();
  oval(c, x, y, r, r, null, 0, '#10081689', 13);
  oval(c, x, y, r, r, null, 0, '#ffda82', 2.8);
}
function portrait(s) {
  // Only a centred gate sits above the programme.
  return s.frame(1).x < s.W * 0.55;
}
function aperture(narrow, w, h) {
  return min(w / (narrow ? 1380 : 1440), h / 916);
}
function prepare(s, next) {
  const a = s.frame(next);
  const k = next === 4 ? min(a.w / 1036, a.h / 849) : aperture(portrait(s), a.w, a.h);
  if (!k) return;
  if (next === 1) print(5, k * s.sharp);
  print(next, k * s.sharp);
}
// Above the programme on phones, advance the gate into the opening
// between two playbills. A reduced-motion showing uses fixed stills.
function lead(s, frame) {
  return !s.calm && portrait(s) ? max(0, frame.top - s.scroll) : 0;
}
function reel(s, b, v) {
  const { W, H, c, sharp } = s;
  const narrow = portrait(s);
  const i = Math.floor(v);
  const a = s.frame(i),
    z = s.frame(Math.ceil(v));
  const part = v - i;
  // Lettering and list heights vary, especially on phones. Ease the gate
  // continuously to the centre of the next strip of film.
  const k = aperture(narrow, mix(a.w, z.w, part), mix(a.h, z.h, part));
  const x = mix(a.x, z.x, part),
    y = min(H * 0.5, mix(a.y, z.y, part)) + mix(lead(s, a), lead(s, z), ease(part * 2.44));
  booth(c, W, H, x, y, k, v);
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  project(c, print(5, k * sharp), expose, { s, b, k }, v, b.t);
  c.restore();
}
function draw(s, b) {
  const { W, H, c, sharp, u } = s;
  const narrow = portrait(s);
  c.lineJoin = c.lineCap = 'round';
  if (u < 1) {
    const q = s.frame(0);
    // Move the projected title with its arch, below an enlarged menu.
    const low = q.y - 0.5 * q.h + (narrow ? 0.167 : 0.226) * H;
    const screenY = max(H * (narrow ? 0.338 : 0.408), min(0.666 * H, low));
    const r = min(
      (W * (narrow ? 0.838 : 0.609)) / 960,
      (H * (narrow ? 0.383 : 0.526)) / 554,
      (H - screenY) / 396,
    );
    houseLights(c, print(0, r * sharp), W, H, b.t, b.house, narrow, u, screenY, r);
    if (u === 0) return;
    const x = W * (narrow ? 0.5 : 0.472),
      y = narrow ? min(H * 0.93, screenY + lead(s, s.frame(1))) : screenY;
    const size = lamp(c, W, H, x, y, u);
    reel(s, b, 1);
    edge(c, x, y, size);
  } else if (u <= 3) reel(s, b, u);
  else {
    const q = s.frame(4);
    const k = min(q.w / 1036, q.h / 849);
    const x = q.x,
      y = min(H * 0.5, q.y) + k * 13 + lead(s, q);
    let size;
    if (u < 4) {
      reel(s, b, 3);
      size = lamp(c, W, H, x, y, u - 3);
    }
    midnight(c, print(4, k * sharp), W, H, x, y, k, b.t, b.avenue);
    if (size) edge(c, x, y, size);
  }
}
async function open() {
  await document.fonts?.load('700 126px "Stardos Stencil"').catch(() => {});
  const b = cues();
  const s = journey({
    pixels: 2060000,
    fixed: true,
    topInset: 56,
    prepare,
    settle: 2,
    tick: (q, dt) => advanceTime(b, q, dt),
    draw: (q) => draw(q, b),
    tap: (q, x, y, i) => cue(b, q, x, i),
    change: (q, dir) => pick(b, q, dir),
  });
  if (!s) return;
  for (const button of document.querySelectorAll('[data-cue]')) {
    const i = s.frames.findIndex((f) => f.name === button.dataset.cue);
    if (i < 0) continue;
    let side = -1;
    button.addEventListener('click', () => {
      side *= -1;
      const q = s.frame(i);
      s.act(() => cue(b, s, q.x + side * q.w * 0.24, i));
    });
  }
}
open();
