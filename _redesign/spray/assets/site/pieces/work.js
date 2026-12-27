/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The day job, in chrome.
import { Art, fit, letters, gleam, boxOf } from '../spray/art.js';
import { BLOCK } from '../spray/letters.js';
import words from '../words.js';
import { roll, calm, grad, drips } from './tools.js';

const broken = (w, small) => {
  const p = w.split(/(?<=[a-z0-9])(?=[A-Z])|\s+/).filter(Boolean);
  return (small && p.length > 1) || (w.length > 13 && p.length > 1) ? [p[0], p.slice(1).join('')] : [w];
};
export function work(W, H, S, B) {
  const A = new Art(W, H, S, 21),
    sm = B.small,
    f = A.f,
    k = B.scale;
  roll(
    A,
    [sm ? 6 : W * 0.014, sm ? 8 : 14, W - (sm ? 5 : W * 0.018), B.ground - (sm ? 8 : 22)],
    '#243a63',
    0,
    0.8,
    { w: sm ? 78 : 130, dry: 0.4 },
  );
  calm(A, B.words[2][0], '#131a2b', 0.8, 1, B);
  const T = broken(words.project || 'Search', sm).map((t) => t.toUpperCase()),
    [x, y, w, h] = B.word,
    n = T.length,
    L = T.flatMap((t, i) =>
      fit(
        t,
        x + (n > 1 && !sm ? i * w * 0.04 : 0),
        y + ((i * h) / n) * 1.02,
        w * (n > 1 && !sm ? 0.94 : 1),
        (h / n) * (n > 1 ? (sm ? 0.95 : 0.84) : 1),
        {
          set: BLOCK,
          tall: sm,
          tight: 0.99,
          bounce: 0.018,
          turn: 0.012,
          tilt: sm ? 0 : -0.012,
          grow: 0.02,
          seed: i + 5,
        },
      ),
    );
  // a halo of blue fog and a red one, straight from a fat cap
  const b = boxOf(L);
  for (const [c, r, e] of [
    ['#1f74d6', 92, 0],
    ['#e5265c', 58, 1],
  ]) {
    const t = document.createElement('canvas'),
      z = 1 / 8;
    t.width = W * z;
    t.height = H * z;
    const y = t.getContext('2d');
    y.scale(z, z);
    y.strokeStyle = c;
    y.lineCap = y.lineJoin = 'round';
    for (const g of L)
      for (const l of g.lines) {
        y.lineWidth = g.thick + r * k;
        A.path(
          y,
          l.map((q) => [q[0] + (e ? 26 * k : 0), q[1] + (e ? 34 * k : 0)]),
          false,
        );
        y.stroke();
      }
    const v = document.createElement('canvas');
    v.width = t.width;
    v.height = t.height;
    const u = v.getContext('2d');
    const blur = 26 * k * z;
    if ('filter' in u) {
      u.filter = 'blur(' + blur + 'px)';
      u.drawImage(t, 0, 0);
    } else {
      // Resample through a small sheet. Interpolation gives a soft penumbra on WebKit.
      const tiny = document.createElement('canvas');
      tiny.width = Math.max(1, Math.round(t.width / Math.max(1, blur * 1.5)));
      tiny.height = Math.max(1, Math.round(t.height / Math.max(1, blur * 1.5)));
      const a = tiny.getContext('2d');
      a.imageSmoothingQuality = u.imageSmoothingQuality = 'high';
      a.drawImage(t, 0, 0, tiny.width, tiny.height);
      u.drawImage(tiny, 0, 0, v.width, v.height);
    }
    f.save();
    f.globalAlpha = 0.98;
    f.imageSmoothingQuality = 'high';
    f.drawImage(v, 0, 0, W, H);
    f.restore();
  }
  letters(A, L, {
    line: (sm ? 13 : 12) * k,
    rim: (sm ? 6 : 6) * k,
    block: [(sm ? 24 : 22) * k, (sm ? 26 : 30) * k],
    side: () => '#0c0c12',
    shine: 4 * k,
    fill(x, b) {
      x.fillStyle = grad(x, 0, b[1], 0, b[3], [
        [0, '#ededf0'],
        [0.46, '#cfcfd3'],
        [0.52, '#8c8c90'],
        [0.6, '#a9a9ad'],
        [1, '#f2f2f4'],
      ]);
      x.fillRect(b[0] - 9, b[1] - 9, b[2] - b[0] + 18, b[3] - b[1] + 18);
    },
  });
  gleam(A, b[0] + (b[2] - b[0]) * 0.115, b[1] + 16 * k, 60 * k, 0.4);
  gleam(A, b[2] - 30 * k, b[1] + (b[3] - b[1]) * 0.3, 44 * k, 0.6);
  drips(A, L, sm ? 7 : 13, 1, 4.2 * k, '#c4c4c6', 0.75, 80 * k);
  return {
    A,
    ink: ['#0b0b10', '#ffffff', '#f3f6ff'],
    metal: 1,
    fluo: 0,
    peel: 0.72,
    can: ['#c8c8ca', '#0b0b10', '#ffffff'],
  };
}
