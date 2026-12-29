/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* An overland traverse from an eclipse to the evening radio watch. */
import { journey } from './journey.js';
import { whenVisible } from './visible.js';
import { min, max, sin, cos, abs, random, wash, line, paper, place, spray, TAU } from './paintbox.js';
import { assemble, band, star } from './workshop.js';
import { terrain } from './mesa.js';
import { rover } from './rover.js';
import { geode } from './quarry.js';
import { assay } from './analyser.js';
import { survey } from './survey.js';
import { receiver } from './relay.js';

await Promise.allSettled([
  document.fonts.load('400 104px Michroma'),
  document.fonts.load('780 71px "Anek Latin"'),
]);
await whenVisible();
const instruments = [rover, geode, assay, survey, receiver];
const sizes = [
  [1048, 1054],
  [1146, 869],
  [1098, 712],
  [1131, 819],
  [1100, 927],
];
const sounds = ['flight', 'drill', 'flash', 'track', 'link'];
const voices = { attract: 'field', orbit: 'orbit', pour: 'sample', pop: 'chip' };
const totals = [0, 0, 0, 0, 0],
  times = [-1, -1, -1, -1, -1];
const say = (detail) => document.dispatchEvent(new CustomEvent('noise', { detail }));
let direction = 0;
let home, nightfall, pattern;
const retained = new Map();
function scale(s, i) {
  const f = s.frame(i);
  const [w, h] = sizes[i];
  // When the legend scrolls down one side, reserve both its shortcut
  // strip and the fixed-height gesture at the bottom of the picture.
  const centre = abs(f.x - s.W / 2) < 0.11 * s.W;
  const room = centre ? min(s.H, f.h) : max(0, f.h - (f.end - f.top));
  return min(f.w / w, room / h);
}
// The dial glass is textured once. All instruments share these engraved rays.
function compass() {
  return paper(
    1030,
    1030,
    (c) => {
      const rand = random(51);
      c.translate(515, 515);
      c.strokeStyle = '#fff9ca';
      c.lineWidth = 2;
      c.beginPath();
      for (let i = 0; i < 180; i++) {
        const a = (i * TAU) / 180;
        c.moveTo(cos(a) * 463, sin(a) * 463);
        const r = i % 5 === 0 ? 485 : 472;
        c.lineTo(r * cos(a), r * sin(a));
      }
      for (const r of [403, 421, 455, 498]) {
        c.moveTo(r, 0);
        c.arc(0, 0, r, 0, TAU);
      }
      c.stroke();
      for (let i = 0; i < 8; i++) {
        place(c, 0, 0, (TAU * i) / 8, 1, () => {
          line(c, 'M0 368V497M-15 426H15', '#ffffee', 3);
          star(c, 0, 448, 9, '#ffffff');
        });
      }
      spray(c, rand, 1808, -501, -501, 1002, 1002, '#ffffb9', 1.5);
    },
    0.62,
  );
}
const pigment = [
  null,
  ['#142b46', '#287788', '#45aaa0', '#94caa1'],
  ['#1f2443', '#253955', '#1a243b', '#111226'],
  ['#c94320', '#e46927', '#ef9b40', '#654032'],
];
function envelope(s, i) {
  const { c, W, H } = s;
  if (!i) {
    home ??= terrain(s, false);
    home(c, s.calm ? 0 : s.t);
  } else if (i === 4) {
    nightfall ??= terrain(s, true);
    nightfall(c, s.calm ? 0 : s.t);
  } else {
    c.fillStyle = wash(c, -0.24 * W, 0, W, 0.7 * H, ...pigment[i]);
    c.fillRect(0, 0, W, H + 1);
    if (i === 2) {
      c.fillStyle = '#b8dfff0c';
      for (let j = 0; j < H; j += 23) c.fillRect(0, j, W, 2);
    }
  }
}
function retire(i) {
  retained.get(i)?.release();
  retained.delete(i);
}
function instrument(s, i, k) {
  const res = band(s.sharp, k, s.low);
  const current = retained.get(i);
  if (current && current.res === res) return current.part;
  if (current) retire(i);
  // Adjacent instruments may share a frame. A high-resolution desktop
  // also benefits from keeping just two sets of large prints. A resize
  // can lower the limit, so retire as many old sets as necessary.
  const dense = s.W * s.H * s.sharp * s.sharp > 1750000;
  while (retained.size >= (s.low || dense ? 2 : 3)) {
    let far = i;
    for (const key of retained.keys()) if (abs(i - key) > abs(i - far)) far = key;
    retire(far);
  }
  const next = assemble(instruments[i], res, s.low);
  retained.set(i, next);
  return next.part;
}
function drawStop(s, i, track) {
  const { c, calm, H, W } = s;
  const frame = s.frame(i);
  const side = abs(frame.x - W / 2) > 0.11 * W;
  const k = scale(s, i);
  if (k <= 0) return;
  const span = frame.end - frame.top;
  const extra = !i ? min(33, frame.h * 0.058) : 0;
  const y = frame.y + (side ? track - span * 0.5 : frame.top - s.scroll) + extra;
  const r = k * sizes[i][1] * 0.78;
  if (y > H + r || y < -r) return;
  const time = calm ? 0 : s.t;
  const offset = calm || i === 4 ? 0 : min(1, max(-1, s.u - i));
  const held = totals[i] % 2;
  const elapsed = times[i] < 0 ? -1 : s.t - times[i];
  const act = instrument(s, i, k);
  const x = frame.x + offset * (i % 2 ? -0.083 : 0.11) * frame.w;
  if (i > 0 && i < 4) {
    pattern ??= compass();
    const width = min(frame.w * 1.37, max(frame.h * 1.11, W * 0.57));
    c.globalAlpha = 0.235;
    c.drawImage(pattern, x - width / 2, y - width / 2, width, width);
    c.globalAlpha = 1;
  }
  place(c, x, y, offset * 0.04, k, () => {
    switch (i) {
      case 0:
        act(c, time, calm && !held ? -1 : elapsed, calm, (frame.h * 0.5 + extra) / k);
        break;
      case 1:
        act(c, time, calm && !held ? -1 : elapsed, calm);
        break;
      case 2:
        act(c, time, s.app, times[i], held, direction, calm);
        break;
      case 3:
        act(c, time, totals[i], times[i], calm);
        break;
      case 4:
        act(c, time, elapsed, held, calm);
        break;
    }
  });
}
journey({
  pixels: 2460000,
  topInset: 56,
  settle: 0,
  size(s) {
    // The sky is screen-sized. The instruments only change at the
    // boundary between two print sizes, even if the URL bar moves.
    for (const [i, item] of retained) {
      if (item.res !== band(s.sharp, scale(s, i), s.low)) retire(i);
    }
    home?.release();
    nightfall?.release();
    home = nightfall = undefined;
  },
  prepare(s, i) {
    if (i === 4) nightfall ??= terrain(s, true);
    if (i === 1) pattern ??= compass();
    instrument(s, i, scale(s, i));
  },
  tap(s, x, y, i) {
    totals[i]++;
    times[i] = s.t;
    say(sounds[i]);
  },
  change(s, d) {
    direction = d;
    totals[2] = 0;
    times[2] = -1;
    say(voices[s.app?.motion] ?? 'sample');
  },
  draw(s) {
    const { c, W, H } = s,
      scroll = s.scroll;
    c.lineJoin = c.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const f = s.frame(i);
      const start = f.top - scroll;
      const end = i === 4 ? H : s.frame(i + 1).top - scroll;
      if (start >= H || end <= 0) continue;
      const track = min(f.end - scroll, max(start, 0));
      c.save();
      c.beginPath();
      c.rect(0, Math.floor(start), W, Math.ceil(end) - Math.floor(start));
      c.clip();
      c.save();
      c.translate(0, track);
      envelope(s, i);
      c.restore();
      drawStop(s, i, track);
      c.restore();
    }
  },
});
