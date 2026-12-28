/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is painted on the back of each truck. A board is measured in centimetres, so the same painting fits a wide truck and a tall one.
import * as A from '../paint.js';
import words, { list } from '../words.js';
import { corners, plank } from './plank.js';
const { RED, VERM, ORG, YEL, GRN, TUR, NAVY, MAG, W, K } = A;

const T = 11; // how wide the border is
const [FIRST, LAST] = words.name.toUpperCase().split(' ');

function nameBack(w, h, px, tall) {
  const t = T;
  const b = A.board(w, h, px, NAVY, 3);
  const bio = tall ? 50 : 27,
    cy = tall ? h * 0.47 : h * 0.42;
  A.rays(w / 2, cy, w * 1.2, 22, '#1242b0', '#0c2f8e');
  A.surround('mirrors', 0, 0, w, h, t, RED, YEL, TUR);
  A.surround('petals', t, t, w - t * 2, h - t * 2, 5, GRN, YEL, VERM, 'rose');
  const f = [t + 12, h - t - bio - 8, w - t * 2 - 24, bio];
  if (tall) {
    const top = t + 8;
    A.garden(
      t + 6,
      top,
      w - t * 2 - 12,
      h - t * 2 - bio - 20,
      [
        [26, top + 6, w - 52, h * 0.3],
        [t + 6, h * 0.375, w - t * 2 - 12, h * 0.3],
        [30, h * 0.685, w - 60, h * 0.115],
      ],
      { size: 17, n: 44 },
    );
    A.clip(A.rp(t + 5, t + 5, w - t * 2 - 10, h - t * 2 - 10), () => {
      A.peacock(w / 2 - 44, top + h * 0.25, 74, 1);
      A.peacock(w / 2 + 44, top + h * 0.25, 74, -1);
    });
    A.medal(w / 2, top + 24, 17);
    A.lotus(w / 2, top + h * 0.25, 26);
    A.sign(FIRST, t + 8, h * 0.375, w - t * 2 - 18, h * 0.165, { thick: 1.7 });
    A.sign(LAST, t + 22, h * 0.53, w - t * 2 - 46, h * 0.165, { thick: 1.7 });
    A.eyes(w / 2, h * 0.755, 25, '#7a3d10');
  } else {
    const L1 = (h - t * 2 - bio - 22) / 2,
      y1 = t + 7;
    A.garden(
      t + 6,
      y1,
      w - t * 2 - 12,
      h - t * 2 - bio - 18,
      [
        [t + 10, y1 + 2, w - t * 2 - 20, L1],
        [w * 0.24, y1 + L1, w * 0.52, L1 + 10],
        [t + 6, y1 + L1 + 8, w * 0.2, 66],
        [w * 0.8 - 6, y1 + L1 + 8, w * 0.2, 66],
      ],
      { size: 13, n: 40 },
    );
    A.clip(A.rp(t + 5, t + 5, w - t * 2 - 10, h - t * 2 - 10), () => {
      A.peacock(w * 0.168, h - t - bio - 13, 64, 1);
      A.peacock(w * 0.832, h - t - bio - 13, 64, -1);
    });
    A.sign(FIRST, t + 12, y1, w - t * 2 - 28, L1, { thick: 1.6 });
    A.sign(LAST, w * 0.245, y1 + L1 + 1, w * 0.51, L1 + 1, { thick: 1.6 });
  }
  plank(...f, '#fff1cf', RED);
  return { board: b, field: f };
}

/* the others: rays, two borders, a picture at the top, and under it the plank for the words */
const LOOKS = {
  work: { rays: ['#0a5a38', '#0d6e45'], ring: ['mirrors', RED, YEL, TUR], plank: '#063c27', seed: 5 },
  posts: { rays: ['#5a1a86', '#6d2499'], ring: ['roses', NAVY, YEL, MAG], plank: '#33104f', seed: 7 },
  links: { rays: ['#a30f1c', '#c21a25'], ring: ['mirrors', GRN, YEL, ORG], plank: '#5c0710', seed: 13 },
  studio: { rays: ['#ff5a1f', '#ff7a3a'], ring: ['chevrons', K, W, ORG], plank: '#0f0f13', seed: 1 },
};
const PICTURES = {
  work(w, y, art) {
    const keep = [[w / 2 - art * 0.62, y, art * 1.24, art]];
    A.garden(T + 6, y, w - T * 2 - 12, art, keep, { size: art * 0.34, n: 60 });
    A.tiger(w / 2, y + art * 0.55, art * 0.5);
  },
  posts(w, y, art, tall) {
    const wide = art * (tall ? 1.32 : 1.75);
    A.garden(T + 6, y, w - T * 2 - 12, art, [[w / 2 - wide, y + art * 0.08, wide * 2, art]], {
      size: art * 0.27,
      n: 70,
      cols: [MAG, ORG, W, RED],
    });
    A.eyes(w / 2, y + art * 0.68, art * (tall ? 0.5 : 0.62), '#0e6b4a');
  },
  links(w, y, art) {
    const keep = [[w / 2 - art * 0.8, y, art * 1.6, art]];
    A.garden(T + 6, y, w - T * 2 - 12, art, keep, { size: art * 0.33, n: 60 });
    A.view(w / 2 - art * 0.72, y + 2, art * 1.44, art - 4, 1);
  },
};

// In the empty slot the sign painter flies a pair of kites over the lake.
function kites(x, y, w, h) {
  const wide = Math.min(w * 0.72, h * 1.18),
    high = Math.min(h * 0.86, wide * 1.1),
    cx = x + w * 0.5,
    cy = y + h * 0.5;
  A.clip(A.rp(x, y, w, h, 4), () => {
    A.rays(cx, cy, w + h, 18, '#3f0e61', '#721673');
    A.view(cx - wide / 2, cy - high * 0.46, wide, high, 2);
    for (const d of [-1, 1]) {
      const wing = d < 0 ? RED : MAG;
      A.at(cx + wide * 0.31 * d, cy - high * (d < 0 ? 0.03 : 0.17), (-d * wide) / 100, d * 0.44, () => {
        A.line('M0 14 C13 28 0 29 4 39', K, 1.55);
        A.line('M0 14 C13 28 0 29 4 39', W, 0.7);
        const panel = 'M0 -16L15 -1 0 14 -15 -1Z';
        A.fill(panel, wing);
        A.solid(A.P(panel), 218, 75, 130);
        A.fill('M0 -16L15 -1Q6 -5 0 -5ZM0 -5Q-6 -5 -15 -1L0 14Z', YEL);
        A.line(panel, K, 1.5);
        A.line(panel, W, 0.65);
        A.line('M-14 -1Q0 -9 14 -1M0 -15V13', NAVY, 0.85);
        A.disc(0, -5, 2.5, K);
        A.disc(0, -5, 1.6, W);
        for (let i = 0; i < 3; i++)
          A.at([4, 6, 4][i], 20 + i * 6, 0.95, 0.3 - i * 0.4, () =>
            A.fill('M-4 -2L4 2 4 -2 -4 2Z', [TUR, YEL, wing][i]),
          );
      });
      const r = Math.min(w * 0.083, h * 0.19);
      for (const s of [-1, 1]) A.rose(cx + d * (w * 0.5 - r), cy + s * (h * 0.5 - r), r, wing);
    }
  });
}

// the studio has two: its own, and a dark opening where an app's plank stands (studio/tailgate.js)
function twoPlanks([x, y, w, h], tall, col) {
  const [g, k] = [7, 0.54];
  const shop = tall ? [x, y, w, h * k - g / 2] : [x, y, w * k - g / 2, h];
  const app = tall
    ? [x, y + h * k + g / 2, w, h * (1 - k) - g / 2]
    : [x + w * k + g / 2, y, w * (1 - k) - g / 2, h];
  plank(...shop, col, '#ff5a1f');
  corners(...shop, tall ? 12 : 11, ORG);
  A.fill(A.rp(app[0] - 2.4, app[1] - 2.4, app[2] + 4.8, app[3] + 4.8, 7), K);
  A.fill(A.rp(app[0] - 1.7, app[1] - 1.7, app[2] + 3.4, app[3] + 3.4, 6.4), W);
  if (!list.length) {
    kites(...app);
    return { shop };
  }
  A.solid(A.rp(...app, 4), 40, 240, 0);
  A.fill(A.rp(...app, 4), '#0a0908');
  return { shop, app };
}

/* { board, field: where the words go, [x, y, w, h] in cm from the top left, planks: the same for each of the studio's two } */
export function back(kind, w, h, px, tall) {
  if (kind === 'name') return nameBack(w, h, px, tall);
  const { rays, ring, plank: col, seed } = LOOKS[kind];
  const studio = kind === 'studio';
  const art = studio ? 4 : h * (tall && kind === 'posts' ? 0.2 : 0.27); // the posts need the room on a phone
  const board = A.board(w, h, px, rays[0], seed);
  const [pattern, a, c1, c2] = ring;
  A.rays(w / 2, T + art, w * 1.2, 20, ...rays);
  A.surround(pattern, 0, 0, w, h, T, a, c1, c2, studio ? 'rose' : 'mirror');
  A.surround('petals', T, T, w - T * 2, h - T * 2, 4.5, c2, c1, RED, 'rose');
  const field = [T + 10, T + 8 + art, w - T * 2 - 20, h - T * 2 - art - 19];
  if (studio) return { board, field, planks: twoPlanks(field, tall, col) };
  PICTURES[kind](w, T + 6, art, tall);
  plank(...field, col, YEL);
  corners(...field, tall ? 15 : 13, kind === 'posts' ? MAG : RED);
  return { board, field };
}
