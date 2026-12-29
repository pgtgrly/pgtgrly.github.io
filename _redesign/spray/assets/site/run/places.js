/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where everything is in this window.
import { now } from './now.js';
import { soft, cover } from '../spray/gl.js';
import { W, H, small, short, column, root, $, stops, signs, canvas, shape } from './room.js';
import { G, wall, dust, face, blank, snap, under, mine, known, made, drawn, hand } from './sheets.js';
import { drop } from './layers.js';
import { PLACES } from './posters.js';
import { settle } from './crew.js';
import { paper } from './paper.js';

const rect = (e) => {
  const r = e.getBoundingClientRect();
  return [r.left, r.top, r.right, r.bottom];
};
function measure() {
  shape();
  const foot = 56,
    g = H - foot,
    k = small ? W / 660 : Math.min(W / 1440, H / 880);
  now.B = { small, ground: g, top: 46, scale: k };
  if (column) paper(now.B, W, H);
  else {
    now.B.words = stops.map((s, i) =>
      i === 4
        ? [rect(s.querySelector('h2')), ...[...s.querySelectorAll('li, .go')].map(rect)]
        : [...s.querySelectorAll('.copy')].map(rect),
    );
    now.B.nav = rect($('.top'));
    if (small) {
      // the pieces take whatever wall the words leave free
      const e = 10 + 22 * k,
        y = 56 + 6 * k,
        room = (i) => now.B.words[i][0][1] - 14 - e - y,
        h0 = room(0);
      now.B.name = [
        [14 + 14 * k, y, W - 26 - 32 * k, h0 * 0.485],
        [14 + 20 * k, y + h0 * 0.515, W - 36 - 52 * k, h0 * 0.485],
      ];
      const dt = now.B.words[1][0][1] - 14,
        R = Math.max(18, Math.min(W * 0.26, (dt - 62) / 2.16));
      now.B.disc = [W * 0.5, (dt + 62) / 2, R];
      now.B.word = [16 + 12 * k, y + 8, W - 40 - 42 * k, room(2) - 6 - 26 * k];
      const th = Math.max(40, Math.min(room(3) - 14 - (short ? 0 : W * 0.22), W * 0.62)),
        tw = Math.min(W - 34 - 54 * k, th * 3);
      now.B.talk = [16 + 20 * k, y + 14, tw, th];
      const p = now.B.words[4].at(-1),
        l = g - 46 - p[1],
        u = Math.max(26, Math.min(W * 0.25, l * 0.52));
      now.B.brolly = [W - u - 24, p[1] + 10 + u * 0.8 + Math.max(0, l - u * 1.9) * 0.5, u];
      const w = now.B.words[5][0][3] + 22,
        v = Math.min(g - 62 - w, W * 1.0);
      now.B.you = [W * 0.1, w + Math.max(0, g - 62 - w - v) * 0.5, W * 0.78, v];
    } else {
      now.B.name = [
        [W * 0.05, 66, W * 0.885, (g - 66) * 0.42],
        [W * 0.075, 66 + (g - 66) * 0.5, W * 0.575, (g - 66) * 0.4],
      ];
      now.B.disc = [W * 0.275, g * 0.475, Math.min(W * 0.225, g * 0.41)];
      now.B.word = [
        W * 0.055,
        g * 0.11,
        W * 0.87,
        Math.min(g * 0.42, (now.B.words[2][0][1] - 34 - g * 0.11) * 0.74),
      ];
      now.B.talk = [W * 0.05, g * 0.24, W * 0.48, g * 0.44];
      now.B.brolly = [W * 0.8, g * 0.45, W * 0.165];
      now.B.you = [W * 0.53, g * 0.3, W * 0.4, g * 0.42];
    }
    now.B.name.block = small ? [-9, 12] : [-23 * k, 27 * k];
    now.B.name.tilt = small ? -0.008 : -0.018;
    const a = rect(signs[1].querySelector('.copy')),
      next = signs[1].querySelector('.next'), // not there without an app
      n = next ? rect(next) : [a[0], g, a[2], g],
      y0 = a[3] + (small ? 16 : 30),
      y1 = n[1] - (small ? 16 : 30),
      y2 = y1 - y0;
    let z = Math.min((n[2] - n[0]) / (PLACES * 1.02 + 0.1), y2 * 0.82, small ? 78 : 150),
      x0 = a[0],
      ym = (y0 + y1) / 2;
    if (z < 40) {
      // no gap to hang them in: beside the name of the app, clear of the longest of the names
      const names = [...signs[1].querySelectorAll('h3')].map((e) => {
        const g = document.createRange();
        g.selectNodeContents(e);
        return g.getBoundingClientRect();
      });
      x0 = Math.max(a[0], ...names.map((r) => r.right)) + 14;
      z = Math.min(small ? 44 : 52, ((small ? W - 14 : n[2] + 10) - x0) / (PLACES * 1.02));
      ym = names.length ? names[0].top + names[0].height / 2 : ym;
    }
    now.B.paper = Array.from({ length: PLACES }, (_, i) => [
      x0 + z * (0.42 + i * 1.02),
      ym + ([2, -4, 3, -3, 4][i % 5] * z) / 60,
      z,
      [-0.05, 0.03, -0.03, 0.06, -0.04][i % 5],
    ]);
    now.B.slaps = [...signs[5].querySelectorAll('.links a')].map((e, i) => {
      const r = rect(e),
        w = Math.max(r[2] - r[0] + 34, small ? 104 : 138);
      return [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2 - 3, w, [-0.05, 0.035, -0.02, 0.05, -0.035, 0.03][i % 6]];
    });
  }
  // Leave the pavement free except for the sound switch.
  now.B.cans = [[W - 100, H - 58, W, H]];
  settle();
  now.B.course = small ? 18 : 23 * Math.max(0.8, k);
  now.B.lamp = small ? [W * 0.665, 24] : [W * 0.5, 34];
}
export function resize() {
  measure();
  const dpr = devicePixelRatio || 1,
    most = soft ? 1e6 : small ? 1.3e6 : 2.15e6;
  now.S = Math.min(dpr, Math.sqrt(most / (W * H)));
  fine();
  made.forEach(drop);
  for (const s of [...under, ...mine, snap]) s.free();
  now.replay = null;
  // The empty wall is solid colour. A constant texel is enough at any size.
  blank.size(2, 2);
  for (const s of [wall, dust, face]) s.size(W * now.S, H * now.S);
  made.length = known.length = drawn.length = 0;
  const u = {
    uS: now.S,
    uSize: [W, H],
    uC: now.B.course,
    uGround: now.B.ground,
    uTop: 0,
    uPatch: small
      ? [W * 0.86, now.B.ground * 0.8, W * 0.3, now.B.ground * 0.15]
      : [W * 0.87, now.B.ground * 0.84, W * 0.19, now.B.ground * 0.22],
  };
  wall.begin();
  G.wall.use(u);
  cover();
  dust.begin();
  G.dust.use(u);
  cover();
  blank.begin([0, 0, 0, 0], [0.05, 0, 0, 0]);
  hand.size(W, now.B.ground, small ? 0.62 : now.B.scale, now.B.course);
  now.dirty = true;
}
export const fine = () => {
  now.V = Math.min(devicePixelRatio || 1, now.S * 1.0) * now.quality;
  const w = Math.max(2, Math.round(W * now.V)),
    h = Math.max(2, Math.round(H * now.V));
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
};
export function room() {
  const p = innerWidth < 258 || innerHeight < 238;
  if (p !== now.plain) {
    now.plain = p;
    if (p) root.classList.remove('lit');
    else if (now.B) root.classList.add('lit');
  }
  return !p && innerWidth > 1 && innerHeight > 1;
}
