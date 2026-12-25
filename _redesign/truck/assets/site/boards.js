// What is painted on each truck. A board is measured in centimetres, so the same painting fits a wide truck and a tall one.
import * as A from './paint.js';
const { RED, DEEP, VERM, ORG, YEL, LEM, GRN, DGR, LIM, TUR, COB, NAVY, MAG, PNK, PUR, ICE, SKY, W, K, TAU } =
  A;
// the plain place where the real words go: deep colour, a worn sheen, a fine double line, and corners of leaves
export function plank(x, y, w, h, col, edge = YEL, R = 5) {
  A.fill(A.rp(x - 2.4, y - 2.4, w + 4.8, h + 4.8, R + 2), K);
  A.fill(A.rp(x - 1.7, y - 1.7, w + 3.4, h + 3.4, R + 1.4), edge);
  A.fill(A.rp(x, y, w, h, R), K);
  const c = A.ctx();
  c.fillStyle = A.grad.down(y, h, [0, A.tone(col, 0.12)], [0.5, col], [1, A.tone(col, -0.18)]);
  c.fill(A.rp(x + 0.5, y + 0.5, w - 1, h - 1, R - 0.5));
  A.line(A.rp(x + 2, y + 2, w - 4, h - 4, R - 1.4), edge, 0.35);
}
const corner = (x, y, w, h, s, cols = [RED, YEL]) => {
  for (const [X, Y, a] of [
    [x, y, 0.78],
    [x + w, y, Math.PI - 0.78],
    [x, y + h, -0.78],
    [x + w, y + h, Math.PI + 0.78],
  ]) {
    for (const q of [-0.62, 0, 0.62]) A.leaf(X, Y, a + q, s * (q ? 1.25 : 1.05), q ? GRN : LIM, 0.26);
    A.rose(X + Math.cos(a) * s * 0.3, Y + Math.sin(a) * s * 0.3, s * 0.42, cols[0], 0, 0.3);
  }
};

/* the back: { board, field: [x, y, w, h] in cm } */
export function back(kind, w, h, px, tall) {
  const t = 11,
    seed = { name: 3, work: 5, posts: 7, links: 13 }[kind] || 1;
  let b, f;
  if (kind === 'name') {
    b = A.board(w, h, px, NAVY, seed);
    const bio = tall ? 50 : 27,
      cy = tall ? h * 0.47 : h * 0.42;
    A.rays(w / 2, cy, w * 1.2, 22, '#1242b0', '#0c2f8e');
    A.surround('mirrors', 0, 0, w, h, t, RED, YEL, TUR);
    A.surround('petals', t, t, w - t * 2, h - t * 2, 5, GRN, YEL, VERM, 'rose');
    f = [t + 12, h - t - bio - 8, w - t * 2 - 24, bio];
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
      A.sign('PRANAV', t + 8, h * 0.375, w - t * 2 - 18, h * 0.165, { thick: 1.7 });
      A.sign('GARG', t + 22, h * 0.53, w - t * 2 - 46, h * 0.165, { thick: 1.7 });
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
      A.sign('PRANAV', t + 12, y1, w - t * 2 - 28, L1, { thick: 1.6 });
      A.sign('GARG', w * 0.245, y1 + L1 + 1, w * 0.51, L1 + 1, { thick: 1.6 });
    }
    plank(...f, '#fff1cf', RED);
    return { board: b, field: f, ink: 'light' };
  }
  const look = {
    work: ['#0a5a38', '#0d6e45', RED, YEL, TUR, 'mirrors', '#063c27', YEL],
    posts: ['#5a1a86', '#6d2499', NAVY, YEL, MAG, 'roses', '#33104f', YEL],
    links: ['#a30f1c', '#c21a25', GRN, YEL, ORG, 'mirrors', '#5c0710', YEL],
    studio: ['#ff5a1f', '#ff7a3a', K, W, ORG, 'chevrons', '#0f0f13', '#ff5a1f'],
  }[kind];
  const [r1, r2, a, c1, c2, bk, col, edge] = look,
    art = kind === 'studio' ? 4 : tall ? h * 0.27 : h * 0.27;
  b = A.board(w, h, px, r1, seed);
  A.rays(w / 2, t + art, w * 1.2, 20, r1, r2);
  A.surround(bk, 0, 0, w, h, t, a, c1, c2, kind === 'studio' ? 'rose' : 'mirror');
  A.surround('petals', t, t, w - t * 2, h - t * 2, 4.5, c2, c1, RED, 'rose');
  f = [t + 10, t + 8 + art, w - t * 2 - 20, h - t * 2 - art - 19];
  const y0 = t + 6,
    my = y0 + art * 0.52;
  if (kind === 'work') {
    A.garden(t + 6, y0, w - t * 2 - 12, art, [[w / 2 - art * 0.62, y0, art * 1.24, art]], {
      size: art * 0.34,
      n: 60,
    });
    A.tiger(w / 2, my + art * 0.03, art * 0.5);
  }
  if (kind === 'posts') {
    A.garden(
      t + 6,
      y0,
      w - t * 2 - 12,
      art,
      [[w / 2 - art * (tall ? 1.32 : 1.75), y0 + art * 0.08, art * (tall ? 2.64 : 3.5), art]],
      { size: art * 0.27, n: 70, cols: [MAG, ORG, W, RED] },
    );
    A.eyes(w / 2, my + art * 0.16, tall ? art * 0.5 : art * 0.62, '#0e6b4a');
  }
  if (kind === 'links') {
    A.garden(t + 6, y0, w - t * 2 - 12, art, [[w / 2 - art * 0.8, y0, art * 1.6, art]], {
      size: art * 0.33,
      n: 60,
    });
    A.view(w / 2 - art * 0.72, y0 + 2, art * 1.44, art - 4, 1);
  }
  if (kind === 'studio') {
    // two planks: the workshop's own, and an icy one for its next game
    const [x, y, W2, H2] = f,
      g = 7,
      P1 = tall ? [x, y, W2, H2 * 0.585 - g / 2] : [x, y, W2 * 0.56 - g / 2, H2],
      P2 = tall
        ? [x, y + H2 * 0.585 + g / 2, W2, H2 * 0.415 - g / 2]
        : [x + W2 * 0.56 + g / 2, y, W2 * 0.44 - g / 2, H2];
    plank(...P1, col, edge);
    plank(...P2, '#eaf8ff', COB);
    corner(...P1, tall ? 12 : 11, [ORG]);
    const r = A.rng(4);
    A.clip(A.rp(...P2), () => {
      for (let i = 0; i < 16; i++) {
        const side = i % 2,
          X = P2[0] + (side ? P2[2] - 5 - r() * 8 : 5 + r() * 8),
          Y = P2[1] + 6 + r() * (P2[3] - 12),
          s = 1.6 + r() * 2.6;
        for (let j = 0; j < 3; j++)
          A.line(
            `M${X - Math.cos(j * 1.047) * s} ${Y - Math.sin(j * 1.047) * s}L${X + Math.cos(j * 1.047) * s} ${Y + Math.sin(j * 1.047) * s}`,
            '#8fd0f2',
            0.6,
          );
      }
    });
    return { board: b, field: f, ink: 'dark' };
  }
  plank(...f, col, edge);
  corner(f[0], f[1], f[2], f[3], tall ? 15 : 13, kind === 'posts' ? [MAG] : [RED]);
  return { board: b, field: f, ink: 'dark' };
}
// the board over the back, cut to an outline: sunrise, lotus, two views
export function crown(kind, w, h, px) {
  const cols = {
      name: [RED, VERM],
      work: [YEL, ORG],
      posts: [MAG, '#e8408c'],
      links: [GRN, '#12945a'],
      studio: ['#1b1b22', '#2b2b34'],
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
  A.sign(kind === 'studio' ? 'CAT' : 'HORN', x + 2, 9, w * 0.28, H - 2, { thick: 1.1 });
  A.sign(kind === 'studio' ? 'ER' : 'PLEASE', w * 0.69, 9, w * 0.27, H - 2, { thick: 1.1 });
  A.medal(w / 2, h / 2, H * 0.46);
  for (const q of [-1, 1])
    A.spray(w / 2 + q * H * 0.55, h * 0.6, q > 0 ? 0 : Math.PI, w * 0.1, [RED, YEL], q * 0.4);
  return b;
}
export function beam(w, h, px, kind = 0) {
  const b = A.board(w, h, px, K, 5);
  A.band(
    ['stripes', 'zig', 'vine'][kind],
    0,
    0,
    w,
    h,
    [K, RED, NAVY][kind],
    [YEL, YEL, W][kind],
    [YEL, W, ORG][kind],
  );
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
export function crate(ch, gold) {
  const b = A.board(40, 40, 256, gold ? '#ffb81c' : '#fbfaf2', 7);
  A.sign(ch, 4, 3, 32, 34, {
    plain: true,
    a: '#24489f',
    mid: '#1a3784',
    b: '#12297a',
    foot: '#0d1f66',
    rim: gold ? '#ffb81c' : '#fbfaf2',
    block: gold ? '#e08a00' : '#c8d6e6',
    block2: gold ? '#e08a00' : '#c8d6e6',
    thick: 0.9,
    half: 1.5,
  });
  return b;
}
export function door(w, h, px) {
  const b = A.board(w, h, px, '#0b7a43', 51);
  A.rays(w / 2, h * 0.74, w, 26, '#0b7a43', '#12945a');
  A.garden(6, h * 0.5, w - 12, h * 0.46, [[w * 0.22, h * 0.5, w * 0.56, h * 0.46]], { size: 18, n: 18 });
  A.peacock(w * 0.56, h * 0.93, h * 0.3, 1);
  A.surround('petals', 0, 0, w, h, 8, A.RED, A.YEL, A.TUR);
  const x = w * 0.25,
    y = h * 0.06 + 6,
    W = w * 0.5,
    H = h * 0.33,
    c = A.ctx();
  A.rect(x, y, W, H, '#17130f');
  void c;
  return b;
}
// Fizz, sawn out of plywood and painted
export function fizzboard(px) {
  const b = A.board(100, 130, px, W, 3);
  A.ctx().clearRect(0, 0, 100, 130);
  A.fizz(50, 122, 72);
  return b;
}
