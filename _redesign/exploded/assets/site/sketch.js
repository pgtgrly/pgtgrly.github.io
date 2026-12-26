/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch and Botch as they are in the drawing of the watch: thin lines, and colour only where a part is made of enamel.
const INK = '#16181d',
  ORANGE = '#e2491d',
  TEAL = '#0f7a74',
  PALE = '#fbf8f0',
  BLUE = '#173a8c',
  DARK = '#1d222c',
  TAU = Math.PI * 2;

// x, y: what they stand on. high: how high they are, in pixels
const drawing = (c, x, y, high, make) => {
  c.save();
  c.translate(x, y);
  c.scale(high, -high);
  c.lineCap = c.lineJoin = 'round';
  const pen = {
    shape(fill, trace, thick = 1.2, ink = INK) {
      c.beginPath();
      trace();
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      c.lineWidth = thick / high;
      c.strokeStyle = ink;
      if (thick) c.stroke();
    },
    box: (X, Y, w, h, r) => c.roundRect(X - w / 2, Y - h / 2, w, h, r),
    round: (X, Y, r) => c.arc(X, Y, r, 0, TAU),
    path: (...p) => p.forEach(([X, Y], i) => c[i ? 'lineTo' : 'moveTo'](X, Y)),
  };
  make(pen);
  c.restore();
};
// two eyes on a screen; open: 0 to 1
const eyes = ({ shape, box }, x, y, apart, h, open) => {
  for (const s of [-1, 1])
    shape('#dffcf0', () => box(x + s * apart, y, h * 0.45, Math.max(h * 0.12, h * open), h * 0.2), 0);
};

export function dog(c, x, y, high, step, t) {
  drawing(c, x, y, high, (pen) => {
    const { shape, box, round, path } = pen,
      up = Math.abs(Math.sin(step)) * 0.035;
    for (const [X, n] of [
      [-0.24, 0],
      [0.22, Math.PI],
      [-0.2, Math.PI],
      [0.26, 0],
    ]) {
      const a = Math.sin(step + n) * 0.6,
        fx = X + Math.sin(a) * 0.24,
        fy = 0.3 + up - Math.cos(a) * 0.24;
      shape(null, () => path([X, 0.32 + up], [fx, fy]), 2);
      shape(PALE, () => box(fx + 0.02, fy - 0.01, 0.13, 0.09, 0.04));
    }
    // the tail is a hairspring
    shape(
      null,
      () => {
        for (let i = 0; i <= 60; i++) {
          const a = i * 0.32 + Math.sin(t * 6) * 0.3,
            r = 0.012 + i * 0.0021;
          c[i ? 'lineTo' : 'moveTo'](-0.52 + Math.cos(a) * r, 0.62 + up + Math.sin(a) * r);
        }
      },
      1,
      BLUE,
    );
    shape(PALE, () => box(0, 0.44 + up, 0.82, 0.32, 0.15));
    shape(TEAL, () => path([-0.24, 0.51 + up], [-0.24, 0.39 + up]), 3, TEAL);
    shape(TEAL, () => path([-0.3, 0.45 + up], [-0.18, 0.45 + up]), 3, TEAL);
    shape(null, () => path([0.27, 0.58 + up], [0.42, 0.4 + up]), 3.4, ORANGE);
    shape(null, () => path([0.52, 0.92 + up], [0.54, 1.02 + up], [0.62, 1.06 + up]), 1.2, BLUE);
    shape(ORANGE, () => box(0.65, 1.07 + up, 0.07, 0.07, 0.01));
    shape(PALE, () => box(0.42, 0.75 + up, 0.5, 0.38, 0.13));
    shape(DARK, () => box(0.46, 0.76 + up, 0.36, 0.23, 0.08));
    eyes(pen, 0.47, 0.76 + up, 0.08, 0.13, (t * 0.37) % 1 < 0.05 ? 0 : 1);
    shape(TEAL, () => c.ellipse(0.17, 0.77 + up * 0.3, 0.065, 0.15, -0.2, 0, TAU));
    shape(INK, () => round(0.66, 0.63 + up, 0.02), 0);
  });
}

/** He sits, and he has dropped off. */
export function robot(c, x, y, high, t) {
  drawing(c, x, y, high, (pen) => {
    const { shape, box, round, path } = pen,
      nod = Math.sin(t * 1.1) * 0.012;
    for (const s of [-1, 1]) {
      shape(null, () => path([s * 0.1, 0.06], [s * 0.13, -0.12]), 2);
      shape(ORANGE, () => box(s * 0.14, -0.15, 0.13, 0.09, 0.04));
      shape(null, () => path([s * 0.18, 0.28], [s * 0.27, 0.12]), 2);
      shape(ORANGE, () => round(s * 0.275, 0.1, 0.05));
      shape('#e8b04a', () => box(s * 0.345, 0.6 + nod, 0.06, 0.15, 0.02));
    }
    shape(ORANGE, () => c.ellipse(0, 0.18, 0.2, 0.2, 0, 0, TAU));
    shape(PALE, () => round(0, 0.17, 0.12));
    shape(null, () => path([0, 0.17], [0.06, 0.23]), 1.4, BLUE);
    shape(null, () => path([0.05, 0.8 + nod], [0.05, 0.89 + nod], [0.13, 0.94 + nod]), 1.2, BLUE);
    shape(ORANGE, () => box(0.165, 0.95 + nod, 0.07, 0.07, 0.01));
    shape(ORANGE, () => box(0, 0.6 + nod, 0.64, 0.44, 0.15));
    shape(DARK, () => box(0, 0.6 + nod, 0.48, 0.3, 0.1));
    eyes(pen, 0, 0.58 + nod, 0.11, 0.16, 0);
  });
}
