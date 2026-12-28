/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's cloth: its bomb as a jacquard picture, a fuse of real cord, and below them a band of ikat that changes with the app on show.
import { mix, noise, clamp, TAU } from '../kit/shape.js';
import { body, font } from '../faces.js';
import { draw as mark } from '../marks.js';
import { medal, repeat, weft } from './medallions.js';
import { tiles, mixed } from '../speller.js';
import { I, EMPTY, art, css, words, plain, twill, under, rare } from '../draft.js';

/* the bomb on its orange disc: x, a middle, how big */
function bomb(x, e, [a, b], s) {
  const disc = (r, colour) => {
    x.fillStyle = css(colour);
    x.beginPath();
    x.arc(a, b, r, 0, TAU);
    x.fill();
  };
  disc(s, 'night');
  disc(s * 0.955, 'ivory');
  disc(s * 0.845, 'orange');
  x.fillStyle = css('rust');
  for (let k = 0; k < 24; k++) {
    x.save();
    x.translate(a, b);
    x.rotate((k / 24) * TAU);
    x.fillRect(s * 0.74, -s * 0.012, s * 0.1, s * 0.024);
    x.restore();
  }
  const bx = a - s * 0.06,
    by = b + s * 0.12,
    br = s * 0.5;
  x.save();
  x.translate(bx, by);
  x.rotate(0.62);
  x.fillStyle = css('night');
  x.fillRect(-br * 0.3, -br * 1.24, br * 0.6, br * 0.4);
  x.restore();
  x.fillStyle = css('night');
  x.beginPath();
  x.arc(bx, by, br, 0, TAU);
  x.fill();
  x.fillStyle = css('ivory');
  x.beginPath();
  x.ellipse(bx - br * 0.42, by - br * 0.44, br * 0.2, br * 0.11, -0.7, 0, TAU);
  x.fill();
  x.strokeStyle = css('ivory');
  x.lineWidth = Math.max(1.4, s * 0.035);
  x.lineJoin = 'miter';
  x.beginPath();
  for (const [u, v] of [
    [0.1, -0.18],
    [0.3, 0.02],
    [0.14, 0.12],
    [0.38, 0.34],
    [0.22, 0.44],
    [0.4, 0.66],
  ])
    x.lineTo(bx + u * br, by + v * br);
  x.stroke();
  e.heart = [bx, by, br];
}

/* the cord runs from the bomb's neck, round the disc, to the spark in Botch's hand. It is a list of points, bomb first */
function cord(e, [a, b], s, nx) {
  const [bx, by, br] = e.heart,
    end = e.spark,
    neck = [bx + br * 0.72, by - br],
    P = e.narrow
      ? // the short way: over the top and down on the left, so that the dog's head is not in front of it
        [
          neck,
          [a, b - s * 1.7],
          [a - s * 1.7, b - s * 1.3],
          [a - s * 1.2, b + s],
          [end[0] + s * 0.2, end[1] - s * 0.8],
          end,
        ]
      : [
          neck,
          [a + s * 1.05, b - s * 1.15],
          [a + s * 1.42, b + s * 0.7],
          [a + s * 0.5, b + s * 1.5],
          [mix(a, end[0], 0.55), b + s * 1.12],
          end,
        ],
    N = 420;
  return Array.from({ length: N + 1 }, (_, k) => {
    const t = k / N,
      w = Math.sin(t * Math.PI),
      q = P.map((v) => [...v]);
    for (let n = q.length - 1; n; n--)
      for (let i = 0; i < n; i++) {
        q[i][0] = mix(q[i][0], q[i + 1][0], t);
        q[i][1] = mix(q[i][1], q[i + 1][1], t);
      }
    return [
      Math.min(nx - 15, q[0][0] + Math.sin(t * 15) * 3 * w * e.sway),
      q[0][1] + Math.sin(t * 23 + 1) * 2.4 * w * e.sway,
    ];
  });
}
/* how near each crossing is to the cord, and how far along it */
function beside(fuse, nx, n) {
  const near = new Float32Array(nx * n).fill(9),
    along = new Uint8Array(nx * n);
  fuse.forEach((p, k) => {
    for (let v = -5; v <= 5; v++)
      for (let u = -5; u <= 5; u++) {
        const i = Math.round(p[0]) + u,
          j = Math.round(p[1]) + v,
          d = Math.hypot(i - p[0], j - p[1]);
        if (i < 0 || i >= nx || j < 0 || j >= n || d > 5) continue;
        const o = j * nx + i;
        if (d >= near[o]) continue;
        near[o] = d;
        along[o] = 1 + Math.round((1 - k / (fuse.length - 1)) * 240);
      }
  });
  return { near, along };
}
function star(x, [a, b], s) {
  x.lineCap = 'round';
  for (const [colour, w] of [
    ['night', 0.17],
    ['ivory', 0.075],
  ]) {
    x.strokeStyle = css(colour);
    x.lineWidth = Math.max(colour === 'night' ? 4.4 : 1.8, s * w);
    for (let k = 0; k < 3; k++) {
      const o = (k * Math.PI) / 3 + Math.PI / 6,
        l = s * 0.15;
      x.beginPath();
      x.moveTo(a - Math.cos(o) * l, b - Math.sin(o) * l);
      x.lineTo(a + Math.cos(o) * l, b + Math.sin(o) * l);
      x.stroke();
    }
  }
}

/* ikat: these threads are dyed before they are woven, so every edge is feathered. y is measured from the top of the band */
function edges(x, nx, high, u) {
  x.fillStyle = css('ice');
  x.fillRect(0, 0, nx, high);
  for (const y of [0, high])
    for (let i = 0; i < nx / u + 1; i++) {
      x.fillStyle = css(i & 1 ? 'navy' : 'frost');
      x.beginPath();
      x.moveTo(i * u, y - u * 0.8);
      x.lineTo(i * u + u * 0.8, y);
      x.lineTo(i * u, y + u * 0.8);
      x.lineTo(i * u - u * 0.8, y);
      x.fill();
    }
}
/* times: how often the bomb has gone off. The late letters come with the first one; after that they change places */
function letters(x, e, times) {
  const s = e.tile,
    { x: left, y } = e.row;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  mixed(Math.max(0, times - 1)).forEach((which, i) => {
    const { letter, late } = tiles[which],
      a = left + i * s * 1.1;
    x.beginPath();
    x.roundRect(a, y, s, s, s * 0.2);
    if (late && !times) {
      x.strokeStyle = css('navy');
      x.setLineDash([2, 4]);
      x.lineWidth = 1.2;
      x.stroke();
      x.setLineDash([]);
      return;
    }
    x.fillStyle = css(late ? 'gold' : 'frost');
    x.fill();
    x.fillStyle = css('navy');
    x.font = font(s * 0.92, 700, body);
    x.fillText(letter, a + s / 2, y + s * 0.58);
  });
}
/* another app: its own picture, and its name as long as the band has room for it */
function other(x, e, card) {
  const { app, dye } = card,
    { rim, ink } = weft(app, dye);
  const { x: left, y, w, h } = e.row,
    s = h * 1.16;
  x.fillStyle = css(ink);
  x.beginPath();
  x.roundRect(left, y - h * 0.08, s, s, s * 0.2);
  x.fill();
  x.fillStyle = css('frost');
  mark(x, app, left + s / 2, y + h / 2, s * 0.86);
  x.fillStyle = css(rim);
  x.textBaseline = 'middle';
  x.font = font(100, 700, body);
  const size = Math.min(h * 0.9, ((w - s * 1.25) / x.measureText(app.name).width) * 100);
  x.font = font(size, 700, body);
  x.fillText(app.name, left + s * 1.25, y + h * 0.54);
  const end = left + s * 1.25 + x.measureText(app.name).width;
  const right = Math.min(e.nx - 14, left + w + h * 1.5);
  if (right - end > h * 1.6)
    repeat(x, card, (end + right) / 2, y + h * 0.5, Math.min(h * 0.95, (right - end) * 0.31));
}

/* the penguin sits on the band, in brocade, so his edges are sharp */
function penguin(x, [a, b, s]) {
  const oval = (colour, u, v, w, h) => {
    x.fillStyle = css(colour);
    x.beginPath();
    x.ellipse(a + u * s, b + v * s, w * s, h * s, 0, 0, TAU);
    x.fill();
  };
  oval('beak', -0.36, 1.28, 0.3, 0.12);
  oval('beak', 0.36, 1.28, 0.3, 0.12);
  oval('navy', 0, 0, 1.04, 1.36);
  oval('blue', -0.95, 0.3, 0.22, 0.62);
  oval('blue', 0.95, 0.3, 0.22, 0.62);
  oval('blue', 0, 0, 0.95, 1.28);
  oval('frost', 0, 0.32, 0.66, 0.9);
  oval('frost', -0.3, -0.55, 0.33, 0.36);
  oval('frost', 0.3, -0.55, 0.33, 0.36);
  oval('navy', -0.24, -0.52, 0.14, 0.17);
  oval('navy', 0.24, -0.52, 0.14, 0.17);
  x.fillStyle = css('beak');
  x.beginPath();
  x.moveTo(a - 0.2 * s, b - 0.32 * s);
  x.lineTo(a + 0.2 * s, b - 0.32 * s);
  x.lineTo(a, b + 0.02 * s);
  x.fill();
}

/* what the band can say. `card` is a pattern card: { app } for another app, { times } for the spelling app */
function bands(e, nx, top, high, low, tall) {
  const kept = new Map();
  return (card) => {
    const key = card.app ? card.app.slug + ' ' + card.dye : `first ${card.times}`;
    if (!kept.has(key)) {
      if (kept.size >= 7) kept.delete(kept.keys().next().value);
      kept.set(key, {
        ikat: art(nx, high, (x) => {
          edges(x, nx, high, e.u);
          x.translate(0, -top);
          if (card.app) other(x, e, card);
          else letters(x, e, card.times);
        }),
        guest:
          card.app || !e.guest
            ? null
            : art(nx, tall, (x) => {
                x.translate(0, -low);
                penguin(x, e.guest);
              }),
      });
    }
    return kept.get(key);
  };
}

/* e.weave(from, to, card) weaves those rows again, as the card says */
export function studio(D, y0, n, e) {
  const { nx, art: R, row } = e,
    c = [R.x + R.w / 2, R.y + R.h / 2],
    s = Math.min(R.w, R.h) / 2,
    picture = art(nx, n, (x) => {
      words(x, e.words, 'night');
    }),
    emblem = art(nx, n, (x) => bomb(x, e, c, s)),
    fuse = (e.fuse = cord(e, c, s, nx)),
    { near, along } = beside(fuse, nx, n),
    tip = art(nx, n, (x) => star(x, e.spark, s)),
    u = (e.u = e.narrow ? 6 : 8),
    b0 = Math.round(row.y - u * 1.7),
    b1 = Math.round(row.y + row.h + u * 1.7),
    first = Math.max(0, Math.min(b0 - 4, e.guest ? Math.floor(e.guest[1] - e.guest[2] * 1.5) : 1e4)),
    last = Math.min(n, b1 + 4),
    band = bands(e, nx, b0, b1 - b0, first, last - first),
    cordWide = e.narrow ? 1.2 : 1.6,
    drop = Int8Array.from({ length: nx }, (_, i) =>
      Math.round((noise(i * 0.37, 1, 5) + noise(i * 3.1, 7, 2)) * e.blur * 1.4),
    ),
    high = Math.max(0, Math.floor(R.y) - 1),
    rows = Math.ceil(R.h) + 3;
  // The heading and cord never change. Keep just the newest small
  // picture to replace them below the heading, one thread per pixel.
  let badge = null,
    shown = null;

  e.rows = [first, last];
  // whatever the blast reaches begins here
  e.top = Math.max(0, Math.floor(Math.min(high, ...fuse.map((p) => p[1] - 6))));
  e.ground = b0 - Math.round(u * 0.8);
  e.weave = (from, to, card) => {
    const { ikat, guest } = band(card);
    const own = !card.app && tiles.length > 0;
    if (card.app && shown !== card) {
      badge = art(nx, rows, (x) => {
        x.translate(0, -high);
        medal(x, c, s, card);
      });
      shown = card;
    }
    for (let j = Math.max(0, from); j < Math.min(n, to); j++) {
      const slide = Math.round((noise(j * 0.31, 3, 0) + noise(j * 2.7, 9, 0)) * e.blur);
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i,
          m = Math.min(i, nx - 1 - i),
          sharp = guest && j >= first && j < last ? guest[(j - first) * nx + i] : EMPTY;
        let w = I.ivory,
          f = I.ivory,
          up = twill(i, (j >> 4) & 1 ? -j & 1023 : j);
        if (j > b0 && j < b1) {
          w = ikat[clamp(j - b0 + drop[i], 0, b1 - b0 - 1) * nx + i];
          f = ikat[(j - b0) * nx + clamp(i + slide, 0, nx - 1)];
          up = plain(i, j);
        }
        if (m < 12) {
          w = f = m > 8 ? I.night : I.orange;
          up = twill(i, j);
        }
        if (picture[k] !== EMPTY) {
          f = picture[k];
          up = rare(i, j);
        }
        const icon = own
          ? emblem[k]
          : card.app && j >= high && j < high + rows
            ? badge[k - high * nx]
            : EMPTY;
        if (icon !== EMPTY) {
          f = icon;
          up = rare(i, j);
        }
        if (own && near[k] < cordWide) {
          f = I.fuse;
          up = under(i, j);
        }
        if ((own && tip[k] !== EMPTY) || sharp !== EMPTY) {
          f = sharp !== EMPTY ? sharp : tip[k];
          up = rare(i, j);
        }
        D.set(i, y0 + j, w, f, up, own && near[k] < 5 ? along[k] : 0);
      }
    }
  };
  e.weave(0, n, e.card);
}
