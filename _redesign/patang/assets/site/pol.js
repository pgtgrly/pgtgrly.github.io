/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Weathered wood, lime wash and carved jalis in the pol.
import { random, place, brush, line, oval, wash, paper } from './paintbox.js';
const indigo = '#3c2341',
  plum = '#672645',
  ink = '#231936',
  clay = '#b33b3d',
  cream = '#ffe8a8';
export function slab(c, x, y, w, h, fill) {
  c.fillStyle = fill;
  c.fillRect(x, y, w, h);
}
export function ray(c, x, y, u, v, ink, w = 1) {
  c.lineWidth = w;
  c.strokeStyle = ink;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(u, v);
  c.stroke();
}
function sill(c, w, y) {
  slab(c, 0, y, w, 15, indigo);
  slab(c, 0, y, w, 6, clay);
  slab(c, -2, y, w + 4, 2.3, '#ffac5b');
  for (let j = 3; j < w; j += 10) slab(c, j, y + 5, 5, 6, '#bb553b');
}
function fret(c, x) {
  c.save();
  c.translate(x, 0);
  brush(
    c,
    'M-7 0H7V8L4 11V94H6V103H-6V94H-4V11L-7 8Z',
    wash(c, -6, 0, 6, 0, '#cf5a34', cream, '#db6337', clay, plum),
    indigo,
    1.7,
  );
  for (let j = 0; j < 2; j++) {
    c.save();
    c.scale(j ? 1 : -1, 1);
    brush(c, 'M1 6V32Q9 30 9 24C9 18 17 17 18 12Q21 8 17 3H4Z', clay, indigo, 1.8);
    line(c, 'M3 27Q3 14 12 14C18 13 16 7 12 7Q8 6 10 10', cream, 1.8);
    c.restore();
  }
  for (const y of [33, 40, 80, 89]) {
    slab(c, -5.5, y, 11, 4, indigo);
    slab(c, -6, y, 12, 1.8, '#ffc568');
  }
  c.restore();
}
// A grille of pierced stars inside a cusped arch.
export function jali(c, x, y, w, h, pal = 0) {
  c.save();
  c.translate(x, y);
  c.scale(w / 104, h / 123);
  const fog = pal ? '#d6916a' : '#ffca72';
  slab(c, 0, 0, 104, 123, indigo);
  slab(c, 2, 2, 100, 119, pal ? '#eb8242' : '#eb9745');
  slab(c, 5, 5, 94, 113, fog);
  const arch = new Path2D(
    'M12 116V54Q12 43 20 41Q17 29 29 29Q31 17 40 19L52 9L64 19Q73 17 75 29Q87 29 84 41Q92 43 92 54V116Z',
  );
  brush(c, arch, pal ? '#652449' : '#392442', plum, 6);
  c.save();
  c.clip(arch);
  c.strokeStyle = fog;
  c.lineWidth = 2.3;
  c.beginPath();
  for (let i = -90; i < 200; i += 20) {
    c.moveTo(i, 4);
    c.lineTo(i + 114, 118);
    c.moveTo(i, 4);
    c.lineTo(i - 114, 118);
  }
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 6; j++) {
      const x = 10 + i * 20,
        y = 4 + j * 20;
      c.moveTo(x - 7, y - 2);
      c.lineTo(x - 2, y - 2);
      c.lineTo(x - 2, y - 7);
      c.lineTo(x + 2, y - 7);
      c.lineTo(x + 2, y - 2);
      c.lineTo(x + 7, y - 2);
      c.lineTo(x + 7, y + 2);
      c.lineTo(x + 2, y + 2);
      c.lineTo(x + 2, y + 7);
      c.lineTo(x - 2, y + 7);
      c.lineTo(x - 2, y + 2);
      c.lineTo(x - 7, y + 2);
      c.closePath();
    }
  c.stroke();
  c.restore();
  line(c, arch, cream, 1.8);
  for (const x of [14, 90]) {
    oval(c, x, 17, 8, 8, '#c85639', 0, cream, 1.4);
    oval(c, x, 17, 4, 4, cream);
  }
  for (const y of [116, 120]) slab(c, -2, y, 108, 2, indigo);
  c.restore();
}
export function balcony(c, n = 3) {
  const w = n * 66;
  slab(c, 0, 0, w, 150, indigo);
  for (let i = 0; i < n; i++) {
    const x = i * 66;
    c.save();
    c.translate(x, 0);
    slab(c, 9, 6, 48, 88, i % 2 ? '#2d2641' : '#231b34');
    for (const s of [-1, 1]) {
      c.save();
      c.translate(33, 0);
      c.scale(s, 1);
      slab(c, 24, 3, 7, 100, '#994436');
      slab(c, 24, 27, 2, 72, '#f1a64c');
      for (let k = 0; k < 7; k++) slab(c, 25, 36 + k * 8, 3, 4, '#4e2641');
      c.restore();
    }
    brush(c, 'M8 41Q8 24 16 24Q15 18 23 16L33 9L43 16Q51 18 50 24Q58 24 58 41L58 1L8 1Z', plum);
    line(c, 'M8 41Q8 24 16 24Q15 18 23 16L33 9L43 16Q51 18 50 24Q58 24 58 41', cream, 2.6);
    c.restore();
  }
  for (let i = 0; i <= n; i++) fret(c, i * 66);
  slab(c, -8, 69, w + 16, 32, indigo);
  for (let x = 0; x < w; x += 10) {
    oval(c, x, 87, 2.2, 9, '#d66438');
    oval(c, x - 1, 83, 1.7, 4, cream);
    slab(c, x - 1.4, 76, 2.8, 24, '#d66438');
  }
  sill(c, w, 65);
  sill(c, w, 97);
  for (let i = 0; i <= n; i++) {
    c.save();
    c.translate(i * 66, 112);
    brush(c, 'M-9 0H9L7 13L3 19L1 31L-2 31L-6 13Z', clay, indigo, 2.8);
    line(c, 'M-6 1Q-2 4 -3 20M5 1Q0 8 1 25', '#f49743', 2);
    c.restore();
  }
  brush(c, 'M-8 1L0-18H' + w + 'L' + (w + 8) + ' 1Z', clay, indigo, 3);
  for (let x = 3; x < w; x += 8) ray(c, x, -17, x + 4, -3, '#ed723a', 3);
  slab(c, -11, -3, w + 22, 6, indigo);
  slab(c, -9, -3, w + 18, 2, cream);
}
// A black ribbed rooftop water tank with a float pipe.
export function tank(c, x, y, k) {
  place(c, x, y, 0, k, () => {
    line(c, 'M-38 0V-55Q-38-60-33-60H0', indigo, 4);
    brush(
      c,
      'M-29 0V-47Q-29-53-14-54V-60H14V-54Q29-53 29-47V0Z',
      wash(c, -29, 0, 30, 0, '#542d49', '#533352', ink, indigo),
      ink,
      3,
    );
    for (let i = 0; i < 6; i++) {
      slab(c, -31, -8 - i * 7, 62, 4, ink);
      slab(c, -28, -8 - i * 7, 17, 1.4, '#a45356');
    }
    ray(c, -25, -49, -7, -52, '#f5a06d', 2.4);
  });
}
function laundry(c, x, y, w, r) {
  c.save();
  c.translate(x, y);
  c.scale(w / 140, 1);
  line(c, 'M0 3Q70 22 140-1', ink, 1.5);
  for (let i = 0; i < 6; i++) {
    const dy = 12 - (i - 2.6) ** 2;
    c.save();
    c.translate(12 + 20 * i, dy);
    c.transform(1, 0.09 - 0.052 * i, -0.22, 1, 0, 0);
    const h = 10 + 22 * r(),
      d = 9 + r() * 10;
    slab(c, 0, 0, d, h, ['#ffda49', '#3ab3ae', '#be2b3e', '#ffefe1', '#3d5972', '#ffc385'][i]);
    slab(c, 0, h - 4, d, 1.7, cream);
    slab(c, 0, h - 1, d, 2, clay);
    c.restore();
  }
  c.restore();
}
// Chabutaro, a tall communal bird feeder found in the narrow streets.
export function tower(c, x, y, k) {
  place(c, x, y, 0, k, () => {
    slab(c, -10, -135, 20, 135, indigo);
    slab(c, -8, -135, 6, 135, clay);
    slab(c, -9, -135, 3, 135, cream);
    brush(c, 'M-10-89L-19-113L-43-129H43L19-113L10-89Z', clay, indigo, 4);
    for (let i = -1; i <= 1; i++) ray(c, 0, -97, i * 23, -124, '#e69448', 3);
    for (let i = -2; i <= 2; i++) {
      const x = i * 21;
      slab(c, x - 3, -194, 6, 72, indigo);
      slab(c, x - 3, -189, 1.5, 58, cream);
      oval(c, x, -173, 4.8, 5.4, clay, 0, indigo, 1.5);
    }
    for (let y of [-140, -133, -128]) slab(c, -47, y, 94, 4, indigo);
    brush(c, 'M-53-181Q-29-191 0-223Q34-190 53-181Z', clay, indigo, 4);
    brush(c, 'M-50-181L0-221L-21-181Z', '#ff9548');
    for (let i = -2; i <= 2; i++) ray(c, 0, -219, 20 * i, -182, indigo, 2);
    for (let i = -5; i <= 5; i++) oval(c, 9.4 * i, -178, 5.1, 4.5, clay, 0, indigo, 2);
    slab(c, -55, -183, 110, 4, indigo);
    slab(c, -55, -184, 110, 2, cream);
    oval(c, 0, -223, 6, 6, '#ffca4b', 0, indigo, 2);
    brush(c, 'M-3-225L0-245L3-225Z', indigo);
  });
}
// A cotton kurta, gathered skirt and tiny pair tending the reel.
function couple(c, x, y, a) {
  c.save();
  c.translate(x, y);
  c.scale(a, a);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side * 15, 0);
    const coat = side > 0 ? '#0b706f' : '#c71839';
    for (const i of [-1, 1]) ray(c, 4 * i, -19, 6 * i, 0, ink, 4.8);
    brush(c, 'M-6-38H6L11-11H-12Z', coat, ink, 2.2);
    ray(c, 0, -31, -3, -15, cream, 2.6);
    oval(c, 0, -44, 7, 7, '#c97133', 0, ink, 2.2);
    brush(c, 'M-8-44Q-10-57 2-53Q12-52 9-39L1-48Z', ink);
    if (side < 0) {
      brush(c, 'M-7-43Q-11-23-22-14Q-20-47-7-46Z', clay, ink, 1.6);
      ray(c, -4, -30, -17, -36, coat, 5);
      ray(c, -18, -34, -26, -51, ink, 4);
      ray(c, 4, -29, 20, -36, ink, 4);
    } else {
      ray(c, 7, -28, -10, -23, cream, 5);
      oval(c, -12, -23, 5, 7, clay, 0, ink, 1.7);
      ray(c, -21, -25, -4, -21, '#ffd058', 3);
    }
    c.restore();
  }
  c.restore();
}
function houses(c, d) {
  const randoms = random(223);
  const facades = [
    '#ea8e43',
    '#ebb75e',
    '#e67362',
    '#e6af56',
    '#f7b670',
    '#d35a45',
    '#a54d42',
    '#efa35b',
    '#d68c69',
    '#eb8b3b',
    '#f99456',
  ];
  const n = 12,
    w = 154;
  for (let i = 0; i < n; i++) {
    const x = w * i,
      y = d + 11 + randoms() * 61 - (i === 9 ? 57 : 0);
    c.save();
    c.translate(x, y);
    if (i % 4 === 0) tank(c, 94, 6, 0.88);
    if (i % 5 === 3 || i === 11) tower(c, 96, 41, 0.69);
    if (i === 1 || i === 5 || i === 9 || i === 10) couple(c, i === 5 ? 113 : 62, 7, 0.97);
    if (i % 3 === 2) {
      const h = 64 + randoms() * 36;
      slab(c, 15, -h, 5, h + 5, indigo);
      ray(c, 17, -h + 16, 134, 0, indigo, 1.1);
      brush(c, 'M17 ' + -h + 'q20 8 39 4l-11 8l10 8q-18 4-38-3Z', '#d4253b');
    }
    if (i % 3 === 0) {
      for (let j = 0; j < 2; j++) {
        slab(c, 3 + j * 75, -25, 4, 26, ink);
      }
      laundry(c, 5, -23, 70, randoms);
    }
    slab(c, -1, 0, w + 2, 325, facades[i % facades.length]);
    const side = i % 2 ? 112 : 123;
    slab(c, side, 0, w - side, 325, '#56173856');
    slab(c, 0, 4, w, 4, cream);
    for (let j = 1; j < 7; j++) {
      slab(c, 19 * j - 8, -5, 10, 15, cream);
      slab(c, 19 * j - 7, -4, 7, 2, clay);
    }
    slab(c, 0, 14, w, 7, plum);
    slab(c, 0, 22, w, 3, '#842a3b88');
    if (i % 3 === 1) {
      jali(c, 5, 39, 54, 74);
      jali(c, 60, 39, 54, 74, 1);
      slab(c, -1, 119, w + 1, 4, indigo);
      for (let k = 0; k < 5; k++) {
        slab(c, 19 * k + 13, 118, 11, 13, clay);
        slab(c, 19 * k + 12, 117, 11, 6, indigo);
      }
    } else {
      c.save();
      c.translate(6, 47);
      c.scale(0.8, 0.84);
      balcony(c, 2);
      c.restore();
      if (i % 4 === 2) {
        c.save();
        c.translate(0, 49);
        slab(c, 6, 0, 106, 54, '#d98534');
        for (let j = 0; j < 11; j++)
          ray(c, 5, 4 + 4.5 * j, 111, 4 + 4.5 * j, j % 3 === 2 ? cream : '#8f3532', 2);
        ray(c, 16, 1, 16, 52, indigo, 2);
        ray(c, 100, 1, 100, 52, indigo, 2);
        c.restore();
      } else if (i % 3 === 0) {
        slab(c, 43, 113, 36, 35, '#169188');
        slab(c, 44, 116, 35, 3, clay);
        slab(c, 44, 137, 35, 3, cream);
      }
    }
    for (let j = 0; j < 3; j++) {
      const yy = 53 + 34 * j;
      slab(c, side + 5, yy, 18, 26, plum);
      slab(c, side + 7, yy + 2, 14, 24, ink);
      for (let k = 0; k < 3; k++) slab(c, side + 6, yy + 17 + 2 * k, 16, 1, clay);
    }
    slab(c, -1, 154, w, 6, clay);
    slab(c, -1, 152, w, 3, '#ffe49a');
    for (let j = 0; j < 3; j++) {
      slab(c, 7 + j * 38, 169, 32, 63, indigo);
      slab(c, 8 + j * 38, 170, 28, 60, '#81273a');
      for (let k = 0; k < 4; k++) slab(c, 9 + j * 38, 171 + 14 * k, 24, 4, ink);
    }
    c.restore();
  }
}
export const length = 1848;
let roofs, lights;
export function pol(c, low, x, y, k, t, W) {
  roofs ??= paper(length, 409, (g) => houses(g, 143), low ? 0.71 : 1.16);
  const width = length * k;
  for (let left = x - width; left < W; left += width) {
    if (left + width < 0) continue;
    c.drawImage(roofs, left, y, width + 0.5, 409 * k);
    if (t > 0.02) {
      lights ??= paper(
        length,
        409,
        (g) => {
          g.drawImage(roofs, 0, 0, length, 409);
          g.globalCompositeOperation = 'source-atop';
          slab(g, 0, 0, length, 409, '#311443ad');
          g.globalCompositeOperation = 'source-over';
          const r = random(223);
          for (let i = 0; i < 12; i++) {
            const x = i * 154,
              y = 154 + r() * 61 - (i === 9 ? 57 : 0);
            if (i % 3 === 2) r();
            if (i % 3 === 0) for (let j = 0; j < 12; j++) r();
            if (i % 3 === 1) {
              for (let j = 0; j < 2; j++) {
                const X = x + 32 + j * 55;
                oval(g, X, y + 80, 17, 28, '#ffc95680');
                g.save();
                g.translate(X, y + 80);
                g.scale(0.49, 0.59);
                line(g, 'M-35-16L14 32M-40 5L-8 39M-8-39L38 8M33-25L-23 32M36-1L-1 37M5-40L-37 2', indigo, 2);
                g.restore();
              }
            } else
              for (let j = 0; j < 2; j++) {
                slab(
                  g,
                  x + 14 + j * 54,
                  y + 69,
                  35,
                  34,
                  wash(g, 0, y + 61, 0, y + 104, '#ff622e', '#ffdf70'),
                );
                ray(g, x + 30 + j * 54, y + 67, x + 30 + j * 54, y + 103, plum, 2);
              }
          }
        },
        low ? 0.64 : 0.95,
      );
      c.globalAlpha = t;
      c.drawImage(lights, left, y, width + 0.5, 409 * k);
      c.globalAlpha = 1;
    }
  }
}
