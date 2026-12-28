/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A copper morning. Three bands of masonry move past the towers
// at different speeds on the trip down to the sorting office.
import { wash, bloom, paper, random, brush, oval, sin, PI, TAU, min, max } from './paintbox.js';
import { plate, ivory } from './metal.js';

const WIDTH = 1610,
  HEAVEN = 842,
  HORIZON = 620;
function cloud(c, r, x, y, w) {
  c.save();
  c.translate(x, y);
  c.scale(w / 300, w / 300);
  c.beginPath();
  c.moveTo(-192, 0);
  c.lineTo(-94, -6);
  c.quadraticCurveTo(-83, -21, -45, -23);
  c.bezierCurveTo(-8, -22, -2, -77, 30, -66);
  c.bezierCurveTo(74, -59, 58, -36, 103, -31);
  c.quadraticCurveTo(142, -29, 152, -9);
  c.lineTo(235, 0);
  c.closePath();
  c.fillStyle = wash(c, 0, -72, 0, 8, '#ffdb9f6c', '#ffeead9b', '#fff2c991');
  c.fill();
  c.clip();
  for (let i = 0; i < 7; i++) {
    const x = (r() - 0.6) * 202,
      y = -2 - 58 * r() ** 2;
    oval(c, x, y, 133 * r(), 1 + 0.73 * r(), '#eaa86c70');
  }
  c.restore();
}
function sky(c) {
  const r = random(2394);
  c.fillStyle = wash(c, 0, 0, 0, HEAVEN, '#196b77', '#5fa195', '#f2b569', '#f99157', '#e07154');
  c.fillRect(0, 0, WIDTH, HEAVEN);
  const sx = WIDTH * 0.6,
    sy = HEAVEN * 0.47;
  const glow = bloom(c, sx, sy, 682, '#fff9a9', '#ffde8184', '#f89d3100');
  c.fillStyle = glow;
  c.fillRect(0, 0, WIDTH, HEAVEN);
  c.save();
  c.translate(sx, sy);
  c.rotate(-0.16);
  for (let i = 0; i < 37; i++) {
    brush(c, 'M0 0L-42 -1150H49Z', '#fff6b426');
    c.rotate(TAU / 37);
  }
  c.restore();
  oval(c, sx, sy, 139, 139, '#fff4ae');
  for (let j = 1; j <= 4; j++) {
    const rr = 139 + j * j * 5;
    oval(c, sx, sy, rr, rr, null, 0, '#fffac568', 2.7 - j * 0.54);
  }
  for (let i = 0; i < 17; i++) cloud(c, r, WIDTH * r(), 149 + r() * 506, 135 + r() * 275);
  c.fillStyle = '#79352420';
  for (let i = 0; i < 4230; i++) c.fillRect(r() * WIDTH, r() * HEAVEN, 1.4 + r(), 1.2);
}

function skyline(c) {
  const r = random(3815);
  for (let j = 0; j < 3; j++) {
    c.fillStyle = ['#cf7e5473', '#a7614f70', '#92545982'][j];
    for (let x = -30; x < WIDTH;) {
      const w = 18 + r() * 55,
        h = 61 + 254 * r() ** 1.36 - j * 22;
      c.fillRect(x, HORIZON - h, w, h);
      if (r() > 0.29) c.fillRect(x + w * 0.19, HORIZON - h - w * 0.3, w * 0.61, h);
      if (r() > 0.32) c.fillRect(x + w * 0.5, HORIZON - h - w * 0.7, 2, w * 0.6);
      x += w + r() * 4;
    }
  }
}

const tints = [
  ['#c2875a', '#8f5748', '#75444a', '#3f4651', '#ffcc7f'],
  ['#417979', '#235162', '#204654', '#153647', '#fec276'],
  ['#57887e', '#2b6669', '#265657', '#23404b', '#f0c581'],
  ['#b0613b', '#8b4140', '#813c40', '#5d343f', '#ffbe6f'],
  ['#e2a064', '#a36044', '#934d3a', '#7c4140', '#ffe192'],
];
// Cast the dark windows in a single repeating strip. A lit office
// gets its own warm reflection on top of that strip.
function windows(c, t) {
  const tile = paper(2, 18, (q) => {
    q.fillStyle = t[3];
    q.fillRect(0, 0, 2, 18);
    q.fillStyle = t[2];
    q.fillRect(0, 9, 2, 2);
    q.fillStyle = t[1];
    q.fillRect(0, 11, 2, 5);
  });
  return c.createPattern(tile, 'repeat');
}
function block(c, r, x, y, w, h, t, pattern) {
  const [light, body, sh, ink, sun] = t;
  const f = w * 0.72,
    side = w - f,
    edge = side * 0.45;
  c.save();
  c.translate(x, y);
  plate(c, 0, 0, f, h, body);
  plate(c, 0, 0, f, 5, light);
  c.save();
  c.transform(1, -edge / side, 0, 1, f, 0);
  plate(c, 0, 0, side, h, sh);
  plate(c, 0, 0, side, h, '#4e283b38');
  for (let j = 0; j < 3; j++) plate(c, side * (j * 0.33 + 0.051), 3, side * 0.195, h, ink);
  c.restore();
  const n = max(2, Math.floor(f / 11)),
    dx = f / (n + 0.25);
  for (let j = 0; j < n; j++) {
    const left = (j + 0.21) * dx;
    plate(c, left - 1, 5, 1, h, light);
    plate(c, left, 8, dx * 0.64, h - 9, pattern);
    for (let k = 11; k < h - 10; k += 18) if (r() < 0.102) plate(c, left, k, dx * 0.64, 5, sun);
  }
  plate(c, f - 1, 0, 1, h, sun);
  c.restore();
}

function blocks(c, r, near) {
  const strips = tints.map((t) => windows(c, t));
  for (let x = -12; x < WIDTH;) {
    const w = (52 + r() * 83) * (near ? 1.23 : 1);
    const len = (143 + r() * 348) * (near ? 0.8 : 1);
    const kind = (r() * tints.length) | 0;
    const t = tints[kind];
    const levels = r() < 0.29 ? 2 : 3;
    const top = HORIZON - len;
    if (r() < 0.65) {
      const m = x + w * 0.58;
      plate(c, m, top - 83, 1.6, 119, t[3]);
      plate(c, m - 4, top - 39, 10, 86, t[1]);
      oval(c, m + 0.8, top - 82, 2.7, 2.7, ivory);
    }
    for (let j = 0; j < levels; j++) {
      const scale = j / (levels - 1),
        width = w * (0.43 + 0.57 * scale);
      const left = x + w * 0.56 - width * 0.56;
      block(c, r, left, top + len * 0.36 * scale, width, len * (1 - 0.36 * scale) + 1, t, strips[kind]);
    }
    x += w * (0.82 + r() * 0.26);
  }
}

function bridge(c) {
  c.save();
  c.translate(0, 261);
  c.fillStyle = '#163f4a';
  c.fillRect(0, 15, WIDTH, 9);
  for (let x = 0; x < WIDTH; x += 64) {
    c.fillRect(x, -34, 3, 52);
    c.beginPath();
    c.moveTo(x, -11);
    c.lineTo(x + 31, 15);
    c.lineTo(x + 64, -11);
    c.strokeStyle = '#18434c';
    c.lineWidth = 3;
    c.stroke();
  }
  c.fillRect(0, -17, WIDTH, 7);
  c.fillRect(0, -35, WIDTH, 2);
  for (let x = 30; x < WIDTH; x += 320) {
    c.save();
    c.translate(x, 23);
    brush(c, 'M-58 0H58L16 39V364H-16V39Z', '#163843');
    plate(c, -14, 22, 6, 353, '#295459');
    c.restore();
  }
  c.restore();
}

// The roofs stop well short of the sky. Crop off transparent rows
// before retaining each layer for the lift's journey.
function strip(top, rate, paint) {
  const h = HORIZON - top;
  return {
    h,
    sheet: paper(
      WIDTH,
      h,
      (c) => {
        c.translate(0, -top);
        paint(c);
      },
      rate,
    ),
  };
}
export function city(small) {
  return {
    sky: paper(WIDTH, HEAVEN, sky, small ? 0.69 : 0.87),
    horizon: strip(244, 0.42, skyline),
    middle: strip(35, small ? 0.59 : 0.76, (c) => blocks(c, random(9130), false)),
    towpath: strip(130, small ? 0.81 : 1, (c) => {
      blocks(c, random(4671), true);
      bridge(c);
    }),
  };
}

function band(c, image, W, H, k, bottom, x, sill) {
  const w = k * WIDTH,
    h = k * image.h;
  const left = -(((x % w) + w) % w);
  for (let at = left; at < W; at += w) c.drawImage(image.sheet, at, bottom - h, w + 1, h + 1);
  if (bottom < H) {
    c.fillStyle = sill;
    c.fillRect(0, bottom, W, H - bottom);
  }
}

export function cityscape(c, b, W, H, u) {
  const drop = sin((u * PI) / 4);
  const k = max(W / WIDTH, H / HEAVEN);
  const skyLeft = (W - WIDTH * k) * 0.57;
  c.drawImage(b.sky, skyLeft, -H * 0.28 * drop, WIDTH * k, HEAVEN * k);
  const d = max(0.49, min(1.6, W / 850, H / 705));
  band(c, b.horizon, W, H, d * 0.75, H * (0.92 - 0.28 * drop), 22 * u, '#cc775a');
  band(c, b.middle, W, H, d * 0.78, H * (1.084 - 0.39 * drop), 91 * u, '#284753');
  band(c, b.towpath, W, H, d, H * (1.32 - 0.52 * drop), 150 + 162 * u, '#123440');
  c.fillStyle = wash(c, 0, H * 0.43, 0, H, '#07374500', '#0632413b', '#092937ab', '#082936ee');
  c.fillRect(0, H * 0.43, W, H * 0.57 + 1);
}
