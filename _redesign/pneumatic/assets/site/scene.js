/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// From the counter to the roof. All five floors of the exchange
// share a view of the same, slowly changing, morning sky.
import { journey } from './journey.js';
import words from './words.js';
import { min, max, mix, abs } from './paintbox.js';
import { city, cityscape } from './city.js';
import { shafts, climb, landing } from './rise.js';
import { carriers } from './glass.js';
import { station, order } from './exchange.js';
import { switchboard, blow } from './voice.js';
import { dock, checkIn } from './gondola.js';
import { plotter, write } from './writer.js';
import { rooftop, weather } from './vane.js';
import { state, tick, tap, deliver } from './dispatch.js';

const floors = [
  { make: station },
  { make: switchboard },
  { make: dock },
  { make: plotter },
  { make: rooftop },
];

function release(b) {
  if (b instanceof HTMLCanvasElement) {
    if (b.width > 1) b.width = b.height = 1;
  } else if (b && typeof b === 'object') Object.values(b).forEach(release);
}

function detail(f, sharp) {
  const d = min(1.25, max(0.5, Math.ceil(sharp * 8 - 0.33) / 8));
  if (!f.cast || abs(f.d - d) > 0.22) {
    release(f.cast);
    f.cast = f.make(d, words.name);
    f.d = d;
  }
  return f.cast;
}

function frame(s, i) {
  const { W, H } = s;
  const { x, y, w, h } = s.frame(i);
  if (i === 0) {
    const k = min(W / (s.narrow ? 962 : 1140), H / 893, h / 741);
    // Leave the station sign clear of an enlarged navigation row.
    const nameplate = y - h * 0.5 + 0.186 * H;
    return { x, y: max(min(0.452 * H, max(0.385 * H, y)), min(0.69 * H, nameplate)), k };
  }
  // The dispatch slip can be taller than the window.
  return { x, y: min(y, H * 0.5), k: min(w / 1047, h / 785) };
}

function floor(s, mail, m, d, i, x, y, k) {
  if (!(k > 0) || y > s.H + 596 * k || y < -(i ? 645 : 814) * k) return;
  const { c } = s;
  const b = detail(floors[i], k * s.sharp);
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  landing(c, m, i);
  if (i === 0) order(c, b, d.t, d.house, mail);
  if (i === 1) blow(c, b, d.voice, d.t, mail);
  if (i === 2) checkIn(c, b, d.t, s.app, d.post);
  if (i === 3) write(c, b, d.t, d.pen, mail);
  if (i === 4) weather(c, b, d.t, d.vane, mail);
  c.restore();
}

function draw(s, b, d) {
  const { c, W, H, u } = s;
  c.lineJoin = c.lineCap = 'round';
  cityscape(c, b.east, W, H, u);
  const i = Math.floor(u),
    f = u - i;
  const a = frame(s, i),
    h = f ? frame(s, i + 1) : a;
  const x = mix(a.x, h.x, f);
  const k = mix(a.k, h.k, f);
  const stride = H * (s.narrow ? 1.047 : 1.283);
  const y = mix(a.y, h.y, f) - stride * f;
  // The counter stands on the same trusses as the upper floors.
  if (k > 0) climb(c, b.m, H, k, x, (y - i * stride) / k, d.t, b.mail);
  floor(s, b.mail, b.m, d, i, x, y, a.k);
  if (f) floor(s, b.mail, b.m, d, i + 1, x, y + stride, h.k);
}

async function open() {
  await document.fonts?.load('700 96px "Josefin Sans"').catch(() => {});
  const d = state(),
    b = { m: shafts(0.94), mail: carriers(1) };
  const s = journey({
    pixels: 2190000,
    fixed: true,
    topInset: 56,
    prepare: (q, next) => detail(floors[next], frame(q, next).k * q.sharp),
    size: (q) => {
      b.east ??= city(min(q.W, q.H) < 580);
    },
    settle: 3,
    draw: (q) => draw(q, b, d),
    tick: (q, dt) => tick(d, q, dt),
    tap: (q, x, y, i) => tap(d, q, x, i),
    change: (q, dir) => deliver(d, q, dir),
  });
  if (!s) return;
  for (const button of document.querySelectorAll('[data-push]')) {
    const i = s.frames.findIndex((r) => r.name === button.dataset.push);
    if (i < 0) continue;
    let side = -1;
    button.addEventListener('click', () => {
      side *= -1;
      const r = s.frame(i);
      s.act(() => tap(d, s, r.x + side * r.w * 0.24, i));
    });
  }
}
open();
