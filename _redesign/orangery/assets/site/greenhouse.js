/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A long glass vault with a single vanishing point. Sun pours between the iron ribs onto a tiled path.

import { PI, cos, sin, min, max, random, place, brush, line, wash, bloom, oval } from './paintbox.js';
import { paper } from './paintbox.js';
import { cream, pine, spot, dash, box, scattering } from './palette.js';

const verdigris = '#4e8261';
const tileWidth = 1420,
  tileHeight = 1110;
const capital = 518;
function curve(c, x, y, w, dark) {
  const a = 'M-585 519V-55Q-543 -328 -269 -490Q-188 -544 0 -594Q188 -544 269 -490Q543 -328 585 -55V519';
  const b = 'M-572 519V-46Q-516 -333 -251 -483Q-186 -523 0 -562Q186 -523 251 -483Q516 -333 572 -46V519';
  const arc = new Path2D(a);
  place(c, x, y, 0, w, () => {
    const pen = wash(c, -600, -419, 587, 8, '#1d472e', '#71916b', '#eef3aa', '#b0b26d', '#3f7251', '#15423a');
    line(c, arc, dark ? pine : '#84a371', 22.5);
    line(c, arc, pen, 19.4);
    line(c, b, pen, 6.6);
    c.save();
    c.translate(-2, -5);
    line(c, arc, '#ecedb9', 2.6);
    c.restore();
    for (let i = 0; i < 33; i++) {
      const a = (-i * PI) / 32;
      const px = 566 * cos(a),
        py = -34 + 470 * sin(a) - 58 * Math.abs(sin(a));
      dash(c, px, py, px * 1.033, py * 1.03, verdigris, 5.25);
      spot(c, px * 1.024, py * 1.024, 5.4, '#d0c475', pine, 2.2);
    }
    for (const d of [-1, 1]) {
      const x = d * 585;
      box(c, x - 26, -64, 52, 28, 5, pen, pine, 4.2);
      box(c, x - 24, -31, 48, 18, 2, '#bda373', pine, 3.8);
      box(c, x - 32, 203, 64, 22, 4, pen, pine, 4.2);
      const ornament =
        'M54 0C131 -7 120 -141 50 -103C19 -85 43 -30 72 -62C79 -71 66 -84 61 -73M7 74Q176 31 154 -128';
      place(c, x, 8, 0, 1, () => {
        c.scale(-d, 1);
        line(c, ornament, pine, 10.6);
        line(c, ornament, '#78a55a', 5.5);
      });
    }
  });
}
function benches(c, r) {
  for (const d of [-1, 1]) {
    // The fronts of both planted beds converge with the terracotta path.
    // Their top boards continue below the crop in the nearer bays.
    c.save();
    c.scale(d, 1);
    const boards = wash(c, 0, 97, 0, 497, '#68814a', '#446739', '#24452e', '#1a3328');
    brush(c, 'M126 82L773 468V535L126 128Z', boards);
    for (let n = 0; n <= 4; n++) dash(c, 126, 84 + 10 * n, 773, 449 + n * 24, '#9fb571', 2);
    for (let n = 0; n < 11; n++) {
      const x = 134 + 17 * n + 5 * n * n;
      dash(c, x, 7 + x * 0.56, x, 12 + x * 0.88, '#355332', 3 + x * 0.016);
      dash(c, x - 2, 7 + x * 0.56, x - 2, 13 + x * 0.88, '#98a05a', 1 + x * 0.0045);
    }
    c.restore();
    for (let j = 0; j < 8; j++) {
      const h = 0.27 + 0.124 * j,
        y = h * capital;

      for (let n = 0; n < 97; n++) {
        const x = d * h * (541 + 281 * r()),
          sy = y - h * (44 + 172 * r()),
          k = (28 + 60 * r()) * h;
        const a = d * (1.76 * r() - 1);
        const colour = ['#155139', '#467c36', '#7b8d27', '#89a544', '#336c46'][n % 5];
        dash(c, x, sy, x + d * 39, y, colour, 5.8 * h);
        oval(c, x, sy, k * 0.4, k, colour, a);
        if (n % 9 === 0) spot(c, x, sy, k * 0.37, '#fcb035');
      }
    }
  }
}
function floor(c) {
  const p = 'M-741 562L-186 78H186L741 562Z';
  brush(c, p, wash(c, -95, 165, 81, 526, '#ecbd80', '#f6d9a3', '#cf9564'));
  c.save();
  c.clip(new Path2D(p));
  let h = 91;
  for (let row = 0; row < 13; row++) {
    const dh = 6.76 + row * 0.86 + row * row * 0.43;
    for (let j = -9; j < 9; j++) {
      if ((j + row) % 2) continue;
      const dx = h * 0.31,
        dx1 = (h + dh) * 0.31;
      const q = new Path2D();
      q.moveTo(j * dx, h);
      q.lineTo((j + 1) * dx, h);
      q.lineTo((j + 1) * dx1, h + dh);
      q.lineTo(j * dx1, h + dh);
      q.closePath();
      brush(c, q, '#9f5738aa', cream, 2);
    }
    h += dh;
  }
  c.restore();
}
function shell(c) {
  const rnd = random(719);
  c.translate(tileWidth * 0.5, tileHeight * 0.557);
  c.fillStyle = wash(c, 26, -563, -51, 461, '#97c4ba', '#d8e6cb', '#fef6c5', '#f8da96', '#f5e4b6');
  c.fillRect(-731, -662, 1462, 1261);
  for (let j = 0; j < 207; j++) {
    const d = j % 2 ? 1 : -1;
    const y = 144 - 350 * rnd(),
      x = (123 + rnd() * 627) * d;
    const radius = 28 + 146 * rnd();
    spot(
      c,
      x,
      y,
      radius,
      bloom(c, x, y, radius, j % 4 ? '#648d4766' : '#a7aa58a3', '#71933754', '#728a2400'),
    );
  }
  floor(c);
  // The ridges, the gutter and all the glazing bars meet at one point.
  for (let i = 0; i < 23; i++) {
    const a = (-PI * i) / 22;
    const x = 1147 * cos(a),
      y = -124 + 887 * sin(a);
    const dark = i % 5 === 0;
    dash(c, 0, 0, x, y, verdigris, dark ? 15.7 : 4.8);
    dash(c, 0, -4, x - 4, y - 4, '#edf8c7', dark ? 6 : 2);
  }
  for (let k = 0; k < 6; k++) {
    const scale = [0.19, 0.29, 0.44, 0.67, 0.96, 1.34][k];
    c.globalAlpha = 0.38 + 0.096 * k;
    curve(c, 0, 0, scale, k === 4);
  }
  c.globalAlpha = 1;
  benches(c, rnd);
  // Oblique light falls through each pane in a slightly different colour.
  for (let n = 0; n < 16; n++) {
    const x = 710 * rnd(),
      w = 12 + 116 * rnd(),
      y = -593;
    const path = new Path2D();
    path.moveTo(x, y);
    path.lineTo(x + w, y);
    path.lineTo(x - 558 + w * 1.83, 465);
    path.lineTo(x - 666, 465);
    path.closePath();
    brush(c, path, wash(c, x, y, x - 530, 313, '#fffef0be', '#fff9c427', '#fff5c80b'));
  }
  for (let j = 0; j < 203; j++) {
    const x = (rnd() - 0.5) * 1553,
      y = (rnd() - 0.5) * 1086;
    const r = 4 + 29 * rnd();
    spot(c, x, y, r, bloom(c, x, y, r, '#fcffd933', '#ffefba3a', '#fcfcbd0a'));
  }
  scattering(c, 9363, 24281, tileWidth, tileHeight, 0.12);
}
export function glasshouse() {
  // The distant ironwork sits behind two layers of mist.
  const back = paper(tileWidth, tileHeight, shell, 0.61);
  let oldW, oldH, sunshine, glow;
  return (s) => {
    const { c, W, H } = s;
    const u = min(1, max(0, s.scroll / max(1, s.frame(4).top)));
    const k = max(W / tileWidth, (H * 1.21) / tileHeight);
    const shift = s.calm ? 0 : (0.5 - u) * H * 0.126;
    const y = (H - k * tileHeight) * 0.5 + shift;
    if (oldW !== W || oldH !== H) {
      oldW = W;
      oldH = H;
      sunshine = wash(c, 0, 0, W * 0.14, H, '#e3eac9', '#fff9dc', '#fff7d6', '#f2d9a5');
      glow = bloom(
        c,
        W * 0.362,
        H * 0.4,
        W * 0.53 + H * 0.19,
        '#ffffe7ed',
        '#fffbe9c4',
        '#fbf4d57e',
        '#e3efa000',
      );
    }
    c.fillStyle = sunshine;
    c.fillRect(0, 0, W, H);
    c.save();
    c.globalAlpha = 0.48 + 0.23 * u;
    c.drawImage(back, (W - k * tileWidth) * 0.5, y, tileWidth * k, tileHeight * k);
    c.restore();
    c.fillStyle = glow;
    c.fillRect(0, 0, W, H);
    if (u > 0.56) {
      c.fillStyle =
        'rgba(19,55,47,' + Math.min(0.925, 0.303 + 1.41 * (u - 0.56)) * min(1, (u - 0.56) * 8.22) + ')';
      c.fillRect(0, 0, W, H);
    }
    const t = s.calm ? 0 : s.t;
    for (let j = 0; j < 39; j++) {
      const a = t * (0.12 + 0.03 * (j % 3)) + j * 29.77;
      const x = W * (0.017 + ((j * 23.555) % 1)) + 0.039 * W * sin(a);
      const y = H * ((j * 0.413) % 1) + 0.13 * H * cos(a * 0.91);
      spot(c, x, y, 0.91 + 0.66 * (j % 4), j % 5 ? '#fffecea3' : '#e6a4318c');
    }
  };
}
