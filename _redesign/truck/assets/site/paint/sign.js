/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Signwriting: letters with a rim, a block shadow and a lit top half.
import { GL, shape, step, span } from './font.js';
import { K, W, RED, DEEP, VERM, ORG, YEL, LEM, clamp, c, m, r, clip, down, solid, dab } from './board.js';

/* signwriting: a thrown block, a cream rim, a sunrise in the letters, and a lit edge */
export function sign(
  text,
  x,
  y,
  w,
  h,
  {
    a = LEM,
    b = ORG,
    mid = YEL,
    block = DEEP,
    block2 = RED,
    rim = W,
    half = 1.3,
    flare = 0.42,
    arch = 0,
    thick = 1.5,
    fit = null,
    foot = VERM,
    plain = false,
  } = {},
) {
  const T = span(text, half) + half * 2.6,
    S = Math.min(w / T, h / ((10 + half * 1.6) * (1 + arch))),
    sc = fit || S,
    X = x + (w - T * sc) / 2 + half * 1.3 * sc,
    base = y + (h + (10 + half * 1.6) * (1 + arch) * sc) / 2 - half * 0.6 * sc,
    p = new Path2D();
  let pen = 0;
  for (let q = 0; q < text.length; q++) {
    const ch = text[q];
    if (ch !== ' ' && GL[ch])
      for (const s of shape(ch, half, 0.28, flare)) {
        s.forEach(([u, v], i) => {
          const px = X + (pen + u) * sc,
            t = clamp((px - x - (w - T * sc) / 2) / (T * sc)),
            k = 1 + arch * Math.sin(t * Math.PI),
            py = base - (10 - v) * sc * k;
          i ? p.lineTo(px, py) : p.moveTo(px, py);
        });
        p.closePath();
      }
    pen += (GL[ch] || GL[' '])[0] + step(text, q, half);
  }
  const top = base - 10 * sc * (1 + arch) - half * sc,
    tall = base + half * sc - top,
    d = sc * thick,
    n = Math.max(6, Math.ceil(d / 1.5)),
    sh = (dx, f) => {
      c.save();
      c.translate(dx, dx);
      f();
      c.restore();
    };
  c.lineJoin = c.lineCap = 'round';
  const ln = (s, W_) => {
    c.strokeStyle = s;
    c.lineWidth = W_;
    c.lineJoin = 'round';
    c.stroke(p);
  };
  c.save();
  c.globalAlpha = 0.35;
  sh(d * 1.7, () => ln(K, sc * 2));
  c.restore();
  for (let i = n; i > 0; i--)
    sh((d * i) / n, () => {
      if (i === n) ln(K, sc * 1.7);
      ln(i > n * 0.55 ? block : block2, sc * 1.2);
    });
  ln(K, sc * 1.9);
  ln(rim, sc * 1.35);
  ln(K, sc * 0.5);
  c.fillStyle = down(top, tall, [0, a], [0.44, mid], [0.62, b], [1, foot]);
  c.fill(p);
  if (!plain)
    clip(p, () => {
      for (let i = 0; i < 90; i++) {
        const t = r(),
          Y = top + tall * t,
          X0 = x + r() * w;
        dab(
          X0,
          Y,
          X0 + sc * (4 + r() * 8),
          Y - sc * 0.2,
          sc * 0.07,
          0,
          t < 0.4 ? 'rgba(255,255,255,.5)' : t < 0.7 ? 'rgba(255,240,120,.5)' : 'rgba(255,190,40,.55)',
        );
      }
    });
  // light along the top left edges, shade along the others
  const edge = (col, q) => {
    const t = document.createElement('canvas'),
      k = c.getTransform();
    t.width = c.canvas.width;
    t.height = c.canvas.height;
    const z = t.getContext('2d');
    z.setTransform(k);
    z.fillStyle = col;
    z.fill(p);
    z.globalCompositeOperation = 'destination-out';
    z.fillStyle = '#000';
    z.translate(q, q);
    z.fill(p);
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(t, 0, 0);
    t.width = 0;
    c.restore();
  };
  if (!plain) {
    edge('rgba(255,255,255,.92)', sc * 0.3);
    edge('rgba(150,20,0,.55)', -sc * 0.28);
  }
  m.save();
  m.strokeStyle = 'rgb(150,60,0)';
  m.lineWidth = sc * 1.3;
  m.lineJoin = 'round';
  m.stroke(p);
  m.restore();
  solid(p, 215, 34, 0);
  return { x: x + (w - T * sc) / 2, w: T * sc, sc, top, base };
}
