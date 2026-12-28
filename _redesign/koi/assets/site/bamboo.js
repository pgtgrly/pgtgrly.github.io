/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* A shishi-odoshi. A hollow arm fills at the mouth, pours, then strikes a stone.
   The pole, the moving arm and the pivot are printed separately. */
import { wash, bloom, place, line, oval, brush, random, sin, cos, PI, ease, spray } from './paintbox.js';
import { block } from './stock.js';

const ink = '#18211c',
  rim = '#4f3219';
const green = ['#806124', '#d7aa46', '#ffe08a', '#ceaa3f', '#878332', '#58612a', '#292e18'];
const jade = ['#425127', '#a3ae37', '#ced472', '#959833', '#60782c', '#475722', '#26361e'];

function cane(c, w, r, colour, rnd) {
  const side = new Path2D();
  side.rect(0, -r, w, r * 2);
  brush(c, side, wash(c, 0, -r, 0, r, ...colour), ink, 2.6);
  c.save();
  c.clip(side);
  // Hairline fibres, drying from the tips, run along the grain.
  for (let i = 0; i < r * 3; i++) {
    const x = rnd() * w,
      y = r * (rnd() * 2 - 1);
    line(
      c,
      'M' + x + ' ' + y + 'q' + w * 0.1 + ' -1 ' + rnd() * w * 0.45 + ' ' + (rnd() - 0.5) * 3,
      i % 4 ? '#462e0d40' : '#fffec384',
      rnd() * 1.8 + 0.4,
    );
  }
  spray(c, rnd, w, 0, -r, w, 2 * r, '#3f370f4d', 1.1);
  c.restore();
  for (let x = w - 46; x > 42; x -= 126 + rnd() * 54) {
    const d = 'M' + x + ' ' + (-r - 1) + 'q14 ' + r + ' 0 ' + (r * 2 + 2);
    line(c, d, ink, 8);
    line(c, d, wash(c, 0, -r, 0, r, '#fff4ac', '#bf962c', '#675413'), 5);
    c.save();
    c.translate(-6, 0);
    line(c, d, '#402b18bb', 1.5);
    c.restore();
  }
  line(c, 'M8 ' + -r * 0.61 + 'h' + w * 0.73, '#fff6b980', 1.6);
  oval(c, w, 0, r * 0.3, r, '#765427', 0, ink, 2);
  oval(c, 0, 0, r * 0.48, r + 1, wash(c, 0, -r, 0, r, '#e4af53', '#ffe69c', '#fff2ad'), 0, rim, 2.6);
  oval(
    c,
    0,
    0,
    r * 0.36,
    r * 0.82,
    wash(c, -r * 0.2, 0, r * 0.4, 0, '#66431e', '#312d18', '#101912'),
    0,
    rim,
    1.8,
  );
  oval(c, -r * 0.13, r * 0.3, r * 0.14, r * 0.37, '#96843877', 0.05);
}

function stone(c, rnd, x, y, k) {
  place(c, x, y, 0, k, () => {
    oval(c, 9, 11, 130, 38, '#00142099');
    oval(c, 3, 1, 128, 26, null, 0, '#b4ead675', 2);
    const rock =
      'M-115 -7 Q-96 -68 -71 -76 Q-21 -117 45 -102 Q89 -87 98 -66 L121 -24 Q128 4 113 12 Q30 31 -93 15 Q-124 9 -115 -7Z';
    brush(c, rock, wash(c, -45, -120, 12, 12, '#c7b694', '#848270', '#54554e', '#292e2e', '#152026'), ink, 3);
    line(c, 'M-111 -12Q-75 -60 -38 -66L36 -52L81 -81M-35 -67L-18 -87L12 -105', '#ffdfa544', 3.2);
    brush(c, 'M-74 -67 L-46 -52L-24 -64L-12 -45L50 -41L11 -1L-78 4L-18 -11L-90 -36Z', '#19262859');
    c.save();
    c.clip(new Path2D(rock));
    spray(c, rnd, 1250, -126, -103, 252, 124, '#21262678', 2);
    spray(c, rnd, 700, -126, -103, 252, 124, '#f4d49650', 1.65);
    c.restore();
    for (let i = 0; i < 9; i++) {
      const x = rnd() * 126 - 82,
        y = -89 + 0.004 * x * x + 21 * rnd();
      const moss = bloom(c, x, y - 10, 26, '#dcce53', '#8f982c', '#4a5a17', '#2a3b17');
      for (let z = 0; z < 70; z++) {
        const a = rnd() * 2 * PI;
        oval(c, x + cos(a) * rnd() * 19, y + sin(a) * rnd() * 16, 3 + rnd() * 4, 3 + rnd() * 4, moss);
      }
    }
    line(c, 'M-82 13Q-10 27 73 16M-67 23Q25 32 114 11', '#c4e2c5bd', 1.7);
  });
}
function sprayOfLeaves(c, rnd, x, y, a, z) {
  place(c, x, y, a, z, () => {
    const stem = 'M0 0Q-60 -112 -218 -116';
    line(c, stem, ink, 7);
    line(c, stem, '#767c26', 3.4);
    for (let i = 0; i < 10; i++) {
      const u = i / 10;
      const x = -120 * u - 98 * u * u,
        y = -224 * u + 108 * u * u;
      place(c, x, y, (i % 2 ? -0.43 : 1.16) + i * 0.018, 0.6 + rnd() * 0.57, () => {
        const shape = 'M0 0Q-66 -56 -135 7Q-102 -6 -68 4Q-11 19 0 0Z';
        brush(
          c,
          shape,
          wash(
            c,
            0,
            -34,
            -59,
            9,
            ...(i % 3 ? ['#a8af4a', '#608632', '#28421d'] : ['#eee46d', '#aabb3b', '#526b20']),
          ),
          ink,
          1.6,
        );
        line(c, 'M0 0Q-64 -23 -119 1', '#fff5a09c', 1.4);
      });
    }
  });
}

function post(c, rnd) {
  stone(c, rnd, 226, 175, 1.25);
  place(c, 194, -256, PI / 2, 1, () => cane(c, 403, 47, jade, rnd));
  sprayOfLeaves(c, rnd, 211, -151, 2.54, 0.62);
  sprayOfLeaves(c, rnd, 166, -149, -0.12, 1.08);
  stone(c, rnd, 98, 221, 0.71);
  stone(c, rnd, 289, 214, 0.56);
  stone(c, rnd, -43, 246, 0.79);
  place(c, -31, -17, PI / 2, 1, () => cane(c, 246, 22, jade, rnd));
  place(c, -207, -159, -0.045, 1, () => cane(c, 408, 31, green, rnd));
  for (let i = 0; i < 8; i++) {
    const x = 163 + i * 7;
    const cord = 'M' + x + ' -211q' + (i < 4 ? 10 : -10) + ' 31 ' + (i < 4 ? 35 : -35) + ' 73';
    line(c, cord, '#241b12', 8);
    line(c, cord, '#723821', 5);
    line(c, cord, '#ffcb75', 1.35);
  }
  sprayOfLeaves(c, rnd, 232, 4, 2.74, 0.52);
}

function pivot(c, rnd) {
  place(c, -65, 9, PI / 2, 1, () => cane(c, 228, 25, green, rnd));
  oval(c, -66, 41, 17, 17, bloom(c, -71, 35, 20, '#f8d671', '#6e3515', '#391812'), 0, ink, 3);
  oval(c, -66, 41, 10, 10, null, 0, '#fada6f', 1.4);
  for (let i = 0; i < 7; i++) {
    const d = 'M-91 ' + (71 + i * 5) + 'q25 8 51 -2';
    line(c, d, '#181413', 6.2);
    line(c, d, '#a26431', 3.9);
    line(c, d, '#ffcc75', 1);
  }
  stone(c, rnd, -87, 259, 0.55);
  stone(c, rnd, 20, 265, 0.42);
}

function fall(c, x, y, X, Y, r, t) {
  const h = Y - y;
  if (h < 5) return;
  const d = 'M' + x + ' ' + y + 'Q' + X + ' ' + y + ' ' + X + ' ' + Y;
  line(c, d, '#0a4255ad', r * 2.5);
  line(c, d, wash(c, x, y, X, Y, '#aee3ceaa', '#d9f4edc4', '#8bdace9f', '#effdf1cf'), r * 2);
  c.save();
  c.translate(-r * 0.58, 0);
  line(c, d, '#f7fff5cc', 1.9);
  c.restore();
  for (let i = 0; i < 8; i++) {
    const u = (t * 1.86 + i / 8) % 1;
    const px = X + (x - X) * (1 - u) ** 2 + r * cos(i * 2.4) * 0.5;
    oval(c, px, y + u * u * h, r * 0.19, 2 + u * 5, '#f7fff2d4');
  }
}

function splash(c, x, y, t, k) {
  for (let i = 0; i < 14; i++) {
    const u = (i / 14 + t * 1.8) % 1;
    const dx = sin(i * 7.13) * u * 84 * k,
      dy = ((i % 5) + 4) * 24 * k * u * (1 - u);
    oval(c, x + dx, y - dy, 4 * (1 - u), 7 * (1 - u), '#e6fff4c7', u * 2.5, '#7095aa', 0.8);
  }
}
export function fountain() {
  const rnd = random(973),
    d = 1.55;
  // The axle is the only piece in front of the swinging trough. Most of
  // the 830 by 655 sheet of the scene would be blank on its printing block.
  const back = block(
    659,
    608,
    (c) => {
      c.translate(240, 306);
      post(c, rnd);
    },
    d,
  );
  const front = block(
    261,
    312,
    (c) => {
      c.translate(163, 14);
      pivot(c, rnd);
    },
    d,
  );
  const bamboo = block(
    548,
    122,
    (c) => {
      c.translate(29, 61);
      cane(c, 500, 49, green, rnd);
    },
    d,
  );
  let last = -5,
    forced = false;
  function tip(s) {
    last = s.t;
    forced = !forced;
  }
  function draw({ c, t, calm }) {
    const age = t - last;
    const u = age < 2.5 ? age : (t + 2.4) % 9;
    const quantity = calm ? Number(forced) : ease((u - 0.14) / 0.55) * (1 - ease((u - 1.28) / 0.46));
    const a =
      0.273 -
      0.844 * quantity +
      0.017 * sin(t * 2) +
      0.048 * ease((u - 1.67) / 0.05) * Math.exp(-Math.max(0, u - 1.68) * 6) * sin((u - 1.68) * 31);
    const x = -52 - 224 * cos(a),
      y = 39 - 224 * sin(a);
    // Incoming water reaches the inside wall. The long fall appears below as the mouth swings away.
    for (let i = 0; i < 4; i++) {
      const f = (i * 0.25 + 0.69 * t) % 1;
      oval(
        c,
        -292,
        209,
        121 * f,
        22 * f,
        null,
        0,
        'rgba(241,248,203,' + (1 - f) * (0.17 + quantity * 0.65) + ')',
        2,
      );
    }
    c.drawImage(back, -240, -306, 659, 608);
    fall(c, -211, -150, x + 1, y + 6, 9, t);
    place(c, -52, 39, a, 1, () => c.drawImage(bamboo, -253, -61, 548, 122));
    if (quantity > 0.2) {
      fall(c, x - 2, y + 17, x - 61, 210, 18 * quantity, t + 0.2);
      splash(c, x - 61, 210, t, quantity * 1.6);
    }
    splash(c, x + 2, y - 1, t, 0.44);
    c.drawImage(front, -163, -14, 261, 312);
  }
  return { tip, draw };
}
