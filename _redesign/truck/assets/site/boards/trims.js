/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The smaller boards of a truck: crown, gate, bumper, number plate, mud flaps, long sides, doors, and the whole front of one coming towards you.
import * as A from '../paint.js';
const { RED, VERM, ORG, YEL, LEM, GRN, DGR, TUR, COB, NAVY, MAG, PNK, PUR, ICE, W, K } = A;

// the board over the back, cut to an outline: sunrise, lotus, two views
export function crown(kind, w, h, px) {
  const cols = {
      name: [RED, VERM],
      work: [YEL, ORG],
      posts: [MAG, '#e8408c'],
      links: [GRN, '#12945a'],
    }[kind] || [RED, VERM],
    b = A.board(w, h, px, cols[0], 31);
  A.rays(w / 2, h, w, 30, cols[0], cols[1]);
  for (const q of [-1, 1]) {
    if (kind === 'name') {
      A.sign(q < 0 ? 'HORN' : 'PLEASE', q < 0 ? w * 0.115 : w * 0.625, h * 0.42, w * 0.26, h * 0.42, {
        thick: 1.2,
        a: W,
        mid: LEM,
        b: YEL,
        foot: ORG,
      });
      A.rose(w / 2 + q * w * 0.435, h * 0.7, h * 0.17, YEL, 5, 1);
      continue;
    }
    for (let i = 0; i < 4; i++)
      A.rose(
        w / 2 + q * (h * 0.95 + i * h * 0.62),
        h * (0.62 + i * 0.04),
        h * (0.24 - i * 0.02),
        [YEL, W, PNK, ORG][i],
        5,
        i,
      );
    A.spray(w / 2 + q * h * 3.3, h * 0.82, q > 0 ? -0.05 : Math.PI + 0.05, h * 1.1, [RED, YEL], q * 0.25);
  }
  A.lotus(w / 2, h * 0.82, h * 0.5, kind === 'posts' ? ORG : MAG);
  A.band('beads', 0, h - 7, w, 7, NAVY, YEL, W);
  return b;
}
export function gate(kind, w, h, px) {
  const b = A.board(w, h, px, YEL, 41);
  A.surround('chevrons', 0, 0, w, h, 6, RED, YEL, W);
  const x = 8,
    W2 = w - 16,
    H = h - 16;
  A.rect(8, 8, W2, H, kind === 'studio' ? K : GRN);
  A.sign('HORN', x + 2, 9, w * 0.28, H - 2, { thick: 1.1 });
  A.sign('PLEASE', w * 0.69, 9, w * 0.27, H - 2, { thick: 1.1 });
  A.medal(w / 2, h / 2, H * 0.46);
  for (const q of [-1, 1])
    A.spray(w / 2 + q * H * 0.55, h * 0.6, q > 0 ? 0 : Math.PI, w * 0.1, [RED, YEL], q * 0.4);
  return b;
}
export function beam(w, h, px) {
  const b = A.board(w, h, px, K, 5);
  A.band('stripes', 0, 0, w, h, K, YEL, YEL);
  return b;
}
export function plate(text, w, h, px) {
  const b = A.board(w, h, px, YEL, 6);
  A.line(A.rp(1, 1, w - 2, h - 2, 1), K, 0.8);
  A.sign(text, 3, 2.4, w - 6, h - 4.8, {
    a: '#222',
    mid: '#111',
    b: '#000',
    rim: YEL,
    block: YEL,
    block2: YEL,
    thick: 0.01,
    half: 1.1,
  });
  return b;
}
export function flap(w, h, px) {
  const b = A.board(w, h, px, '#17171b', 8);
  A.line(A.rp(2, 2, w - 4, h - 4, 2), YEL, 0.8);
  A.lotus(w / 2, h * 0.62, w * 0.3, RED);
  A.disc(w / 2, h * 0.22, w * 0.1, YEL);
  return b;
}
export function side(w, h, px, v = 0) {
  const b = A.board(w, h, px, [RED, COB, GRN][v], 51 + v),
    n = 5,
    t = 13,
    g = 5,
    W1 = (w - g) / n - g;
  A.band('mirrors', 0, 0, w, t, NAVY, YEL, TUR);
  A.band('petals', 0, h - t, w, t, [GRN, RED, NAVY][v], YEL, W);
  A.band('zig', 0, h - t - 7, w, 7, YEL, RED, W);
  for (let i = 0; i < n; i++) {
    const x = g + i * (W1 + g),
      y = t + 4,
      H = h - t * 2 - 16;
    A.fill(A.rp(x, y, W1, H, 3), K);
    A.fill(A.rp(x + 1.2, y + 1.2, W1 - 2.4, H - 2.4, 2.4), [YEL, W, ORG, W, YEL][i]);
    A.rect(x + 3, y + 3, W1 - 6, H - 6, [NAVY, DGR, PUR][(i + v) % 3]);
    const m = (i + v) % 5;
    if (m === 0) A.view(x + W1 * 0.12, y + H * 0.14, W1 * 0.76, H * 0.72, 0);
    else if (m === 1)
      A.clip(A.rp(x + 3, y + 3, W1 - 6, H - 6), () => A.peacock(x + W1 * 0.62, y + H * 0.9, H * 0.66, 1));
    else if (m === 2) A.view(x + W1 * 0.12, y + H * 0.14, W1 * 0.76, H * 0.72, 1);
    else if (m === 3) A.tiger(x + W1 / 2, y + H * 0.52, H * 0.36);
    else A.view(x + W1 * 0.12, y + H * 0.14, W1 * 0.76, H * 0.72, 2);
    A.garden(x + 4, y + 4, W1 - 8, H - 8, [[x + W1 * 0.08, y + H * 0.1, W1 * 0.84, H * 0.84]], {
      size: 9,
      n: 14,
    });
  }
  return b;
}
// the front of a truck, for the ones coming the other way: crown, windscreen with eyes over it, bonnet, lamps
export function front(w, h, px, v = 0) {
  const b = A.board(w, h, px, [ORG, MAG, TUR, YEL][v], 61 + v),
    base = [RED, NAVY, GRN, COB][v];
  A.rays(w / 2, h * 0.34, w * 1.4, 26, [ORG, PNK, TUR, YEL][v], [YEL, W, ICE, ORG][v]);
  A.surround('mirrors', 0, 0, w, h * 0.36, 12, base, YEL, TUR);
  A.medal(w / 2, h * 0.17, h * 0.1);
  for (const q of [-1, 1]) {
    A.view(w / 2 + q * w * 0.27 - w * 0.1, h * 0.08, w * 0.2, h * 0.2, v % 3);
    A.rose(w / 2 + q * w * 0.13, h * 0.24, h * 0.035, [RED, YEL, MAG, W][v], 4);
  }
  A.band('petals', 0, h * 0.36, w, h * 0.035, base, YEL, W);
  A.rect(w * 0.04, h * 0.4, w * 0.92, h * 0.2, '#0d1a24');
  for (const q of [0, 1]) {
    const c = A.ctx();
    c.fillStyle = A.grad.down(h * 0.4, h * 0.2, [0, '#6fa8c8'], [0.5, '#24485c'], [1, '#0c1a22']);
    c.fillRect(w * (q ? 0.515 : 0.06), h * 0.41, w * 0.425, h * 0.18);
  }
  for (let i = 0; i < 15; i++)
    A.dab(w * (0.06 + i * 0.063), h * 0.405, w * (0.06 + i * 0.063), h * 0.455, 3, 0, [RED, YEL, GRN][i % 3]);
  A.rect(0, h * 0.6, w, h * 0.4, base);
  A.surround('roses', 0, h * 0.6, w, h * 0.27, 9, base, YEL, W, 'mirror');
  A.eyes(w / 2, h * 0.74, w * 0.11);
  A.band('stripes', 0, h * 0.9, w, h * 0.1, K, YEL);
  return b;
}
export function door(w, h, px) {
  const b = A.board(w, h, px, '#0b7a43', 51);
  A.rays(w / 2, h * 0.74, w, 26, '#0b7a43', '#12945a');
  A.garden(6, h * 0.5, w - 12, h * 0.46, [[w * 0.22, h * 0.5, w * 0.56, h * 0.46]], { size: 18, n: 18 });
  A.peacock(w * 0.56, h * 0.93, h * 0.3, 1);
  A.surround('petals', 0, 0, w, h, 8, RED, YEL, TUR);
  const x = w * 0.25,
    y = h * 0.06 + 6,
    W = w * 0.5,
    H = h * 0.33;
  A.rect(x, y, W, H, '#17130f');
  return b;
}
