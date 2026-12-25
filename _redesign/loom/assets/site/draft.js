// Pattern drafts. For every crossing of two threads this decides which one lies on top and what colour each of them is.
// One crossing is four bytes: warp thread, weft thread, who is on top, and where on the fuse it is.
import { clamp, mix, noise, TAU } from './kit/shape.js';
import { write, ink } from './kit/strokes.js';
import { body, font, loaded } from './faces.js';
import { tiles as letters } from './words.js';
await loaded;

// colour, and what the thread is: 0 cotton, .5 silk, 1 gold wound on silk
const C = {
  black: ['#15131a', 0.2],
  red: ['#7d0a24', 0.5],
  wine: ['#3f0618', 0.5],
  pink: ['#a00f3f', 0.5],
  zari: ['#cd8834', 1],
  silver: ['#cfd3d6', 1],
  green: ['#06463b', 0.5],
  leaf: ['#1c7d5e', 0.5],
  mustard: ['#d6941c', 0.5],
  cream: ['#e6dbc0', 0],
  oat: ['#cfc09c', 0],
  indigo: ['#1f2f63', 0],
  sky: ['#6d8fc0', 0],
  ivory: ['#f1e8d6', 0.5],
  orange: ['#ff5a1f', 0.5],
  rust: ['#b8360c', 0.5],
  night: ['#121118', 0.12],
  fuse: ['#a8733a', 0],
  ice: ['#a9d8ec', 0],
  frost: ['#eaf6fb', 0],
  navy: ['#10243f', 0],
  gold: ['#f0b52c', 0],
  blue: ['#2c79c4', 0],
  beak: ['#f0932b', 0],
  madder: ['#a8321f', 0],
  teal: ['#176d70', 0],
  plum: ['#4c1e45', 0],
  chalk: ['#f3efe4', 0],
  gamosa: ['#c0162c', 0],
  marigold: ['#e99a1a', 0],
  bottle: ['#123f33', 0],
};
export const NAMES = Object.keys(C),
  I = Object.fromEntries(NAMES.map((n, i) => [n, i])),
  lin = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)),
  hex = (h) => [1, 3, 5].map((i) => lin(parseInt(h.slice(i, i + 2), 16) / 255));
export const PAL = new Float32Array(48 * 4);
NAMES.forEach((n, i) => PAL.set([...hex(C[n][0]), C[n][1]], i * 4));
const plain = (i, j) => (i + j) & 1,
  twill = (i, j) => ((i + j) & 3) < 2,
  over = (i, j) => (i * 3 + j) % 8 !== 0,
  under = (i, j) => (i * 3 + j) % 8 === 0,
  rare = (i, j) => (i * 5 + j) % 13 === 0,
  half = (i, j) => (i + j * 2) % 5 === 0;

export class Draft {
  constructor(nx, ny) {
    this.nx = nx;
    this.ny = ny;
    this.a = new Uint8Array(nx * ny * 4);
  }
  set(i, j, w, f, up, x = 0) {
    const k = (j * this.nx + i) * 4,
      a = this.a;
    a[k] = w;
    a[k + 1] = f;
    a[k + 2] = up ? 255 : 0;
    a[k + 3] = x;
  }
}
// artwork is painted flat, one pixel for each crossing, then read back as threads
const sheet = document.createElement('canvas'),
  cx = sheet.getContext('2d', { willReadFrequently: true });
function art(nx, n, draw) {
  sheet.width = nx;
  sheet.height = n;
  cx.clearRect(0, 0, nx, n);
  draw(cx);
  const d = cx.getImageData(0, 0, nx, n).data,
    out = new Uint8Array(nx * n),
    seen = new Map();
  for (let k = 0; k < nx * n; k++) {
    if (d[k * 4 + 3] < 128) {
      out[k] = 255;
      continue;
    }
    const key = (d[k * 4] << 16) | (d[k * 4 + 1] << 8) | d[k * 4 + 2];
    let b = seen.get(key);
    if (b == null) {
      let bd = 1e9;
      NAMES.forEach((m, i) => {
        const h = parseInt(C[m][0].slice(1), 16),
          e =
            ((h >> 16) - (key >> 16)) ** 2 +
            (((h >> 8) & 255) - ((key >> 8) & 255)) ** 2 +
            ((h & 255) - (key & 255)) ** 2;
        if (e < bd) {
          bd = e;
          b = i;
        }
      });
      seen.set(key, b);
    }
    out[k] = b;
  }
  return out;
}
const css = (n) => C[n][0];
// words, set where the page has already set them, so the woven letters sit where the real ones do
function words(x, W, colour) {
  x.fillStyle = css(colour);
  x.textBaseline = 'alphabetic';
  for (const w of W) {
    x.font = w.font;
    x.fillText(w.text, w.x, w.y);
  }
}
const buttas = [
    '....1....',
    '...111...',
    '..11.11..',
    '.11.1.11.',
    '11.111.11',
    '.11.1.11.',
    '..11.11..',
    '...111...',
    '....1....',
  ],
  mango = [
    '....111..',
    '..11...1.',
    '.1..11..1',
    '1..1..1.1',
    '1..1....1',
    '1...11.1.',
    '.1....1..',
    '..1111...',
    '...11....',
  ];
const stamp = (bits, i, j) => bits[j]?.[i] === '1';

export const CLOTHS = {
  // Kanchipuram silk: red shot with pink, a green border locked in with temple spires, and the name in gold
  name(D, y0, n, e) {
    const { nx, narrow } = e,
      b = e.edge,
      t = e.word
        ? write([e.word], { gap: narrow ? 0.34 : 0.24 })
        : write(['PRANAV', 'GARG'], { gap: 0.2, lead: 1.24 }),
      r = e.name,
      first = write(['PRANAV'], { gap: 0.2 }),
      second = write(['GARG'], { gap: 0.2 }),
      lay = (x, width) => {
        x.strokeStyle = '#000';
        if (e.word) {
          ink(x, t, r.x + r.w / 2, r.y + r.h / 2, r.w / t.box.w, r.h, width);
          return;
        }
        const s = r.w / first.box.w;
        ink(x, first, r.x + r.w / 2, r.y + r.h / 2, s, r.h, width);
        ink(
          x,
          second,
          narrow ? r.x + r.w / 2 : r.x + (second.box.w * s) / 2,
          r.y + r.h * 1.5 + r.gap,
          narrow ? r.w / second.box.w : s,
          r.h,
          width,
        );
      };
    const g = art(nx, n, (x) => lay(x, r.t)),
      o = art(nx, n, (x) => lay(x, r.t + (narrow ? 3 : 5))),
      far = art(nx, n, (x) => lay(x, r.t + (narrow ? 14 : 20))),
      S = narrow ? 16 : 26,
      sp = narrow ? 9 : 16;
    for (let j = 0; j < n; j++)
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i,
          m = Math.min(i, nx - 1 - i),
          tri = Math.abs(((j + 4e3) % sp) / sp - 0.5) * 2 * (narrow ? 7 : 13),
          head = narrow ? 10 : 16;
        let w = I.red,
          f = I.pink,
          up = plain(i, j);
        if (m < b + tri || j < head) {
          w = I.green;
          f = I.green;
          up = twill(i, j);

          if (m < b + 1 || j < head) {
            const s = j < head && m >= b ? j : m;
            if (
              s === 2 ||
              s === 3 ||
              s === b - 3 ||
              s === b - 2 ||
              (j < head && m >= b && (s === head - 2 || s === head - 3))
            ) {
              f = w = I.zari;
              up = under(i, j);
            } else if (!narrow && s > 5 && s < b - 5) {
              const u = (j < head && m >= b ? i : j) % 14,
                v = s - ((b - 9) >> 1);
              if (v < 9 && stamp(buttas, v, u - 1)) {
                f = I.zari;
                up = under(i, j);
              }
            }
          } else if (m > b + tri - 1.6) {
            f = I.zari;
            up = half(i, j);
          }
        } else if (g[k] !== 255) {
          f = I.zari;
          up = under(i, j);
        } else if (o[k] !== 255) {
          f = w = I.wine;
          up = over(i, j);
        } else {
          const q = Math.floor((j - head) / S),
            u = (i + (q & 1) * (S >> 1)) % S,
            v = (j - head) % S,
            mi = i - u + (S >> 1),
            mj = j - v + (S >> 1);
          if (
            (far[mj * nx + mi] ?? 255) === 255 &&
            Math.min(mi, nx - 1 - mi) > b + (narrow ? 14 : 24) &&
            stamp(q & 1 ? buttas : mango, u - (narrow ? 3 : 8), v - (narrow ? 3 : 8))
          ) {
            f = I.zari;
            up = under(i, j);
          }
        }
        D.set(i, y0 + j, w, f, up);
      }
  },
  // khadi: spun by hand, so no thread is the same thickness twice
  khadi(D, y0, n, e) {
    const { nx } = e,
      a = art(nx, n, (x) => words(x, e.words, 'indigo')),
      stripe = (i) => {
        const m = Math.min(i, nx - 1 - i);
        return m < 26 && (m % 9 < 2 || (m > 10 && m < 16));
      };
    for (let j = 0; j < n; j++) {
      const band =
        (j > 6 && j < 26 && (j % 7 < 2 || (j > 13 && j < 18))) ||
        (n - j > 6 && n - j < 26 && (n - j) % 7 < 2);
      for (let i = 0; i < nx; i++) {
        const w = stripe(i) ? I.indigo : (i * 13) % 7 ? I.cream : I.oat,
          k = a[j * nx + i];
        D.set(
          i,
          y0 + j,
          w,
          k !== 255 ? k : band ? I.indigo : (j * 11) % 9 ? I.cream : I.oat,
          k !== 255 ? under(i, j) : plain(i, j),
        );
      }
    }
  },
  // the studio's cloth: a jacquard picture, a fuse, and behind them a band of ikat with its next game in it. e.paint weaves some rows again, with CAT (0) or CATER (1)
  bomb(D, y0, n, e) {
    const { nx } = e,
      R = e.art,
      c = [R.x + R.w / 2, R.y + R.h / 2],
      s = Math.min(R.w, R.h) / 2,
      fuse = (e.fuse = []);
    const a = art(nx, n, (x) => {
      words(x, e.words, 'night');
      const d = (r, f) => {
        x.fillStyle = css(f);
        x.beginPath();
        x.arc(c[0], c[1], r, 0, TAU);
        x.fill();
      };
      d(s, 'night');
      d(s * 0.955, 'ivory');
      d(s * 0.845, 'orange');
      x.fillStyle = css('rust');
      for (let k = 0; k < 24; k++) {
        x.save();
        x.translate(...c);
        x.rotate((k / 24) * TAU);
        x.fillRect(s * 0.74, -s * 0.012, s * 0.1, s * 0.024);
        x.restore();
      }
      const bx = c[0] - s * 0.06,
        by = c[1] + s * 0.12,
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
      [
        [0.1, -0.18],
        [0.3, 0.02],
        [0.14, 0.12],
        [0.38, 0.34],
        [0.22, 0.44],
        [0.4, 0.66],
      ].forEach(([u, v], i) => x[i ? 'lineTo' : 'moveTo'](bx + u * br, by + v * br));
      x.stroke();
      e.heart = [bx, by, br];
      penguin(x, e);
    });
    const [bx, by, br] = e.heart,
      p0 = [bx + br * 0.72, by - br * 1.0],
      end = [e.spark.x, e.spark.y],
      N = 420,
      P = [
        p0,
        [c[0] + s * (e.narrow ? 1.12 : 1.3), c[1] - s * 0.75],
        [c[0] + s * (e.narrow ? 1.18 : 1.36), c[1] + s * 1.0],
        [mix(c[0], end[0], 0.25), end[1] - s * 0.06],
        end,
      ];
    const at = (t) => {
      const q = P.map((v) => [...v]);
      for (let k = q.length - 1; k; k--)
        for (let i = 0; i < k; i++) {
          q[i][0] = mix(q[i][0], q[i + 1][0], t);
          q[i][1] = mix(q[i][1], q[i + 1][1], t);
        }
      return q[0];
    };
    for (let k = 0; k <= N; k++) {
      const t = k / N,
        w = Math.sin(t * Math.PI),
        q = at(t);
      fuse.push([
        Math.min(nx - 9, q[0] + Math.sin(t * 15) * 6 * w * e.sway),
        q[1] + Math.sin(t * 23 + 1) * 5 * w * e.sway,
      ]);
    }
    const z = new Uint8Array(nx * n),
      near = new Float32Array(nx * n).fill(9);
    fuse.forEach((p, k) => {
      for (let v = -5; v <= 5; v++)
        for (let u = -5; u <= 5; u++) {
          const i = Math.round(p[0]) + u,
            j = Math.round(p[1]) + v,
            d = Math.hypot(i - p[0], j - p[1]);
          if (i < 0 || i >= nx || j < 0 || j >= n || d > 5) continue;
          const o = j * nx + i;
          if (d < near[o]) {
            near[o] = d;
            z[o] = 1 + Math.round((1 - k / N) * 240);
          }
        }
    });
    const star = art(nx, n, (x) => {
      const [q, y] = end;
      x.strokeStyle = css('orange');
      x.lineCap = 'round';
      x.lineWidth = Math.max(2.4, s * 0.075);
      for (let k = 0; k < 3; k++) {
        const o = (k * Math.PI) / 3,
          l = s * 0.17;
        x.beginPath();
        x.moveTo(q - Math.cos(o) * l, y - Math.sin(o) * l);
        x.lineTo(q + Math.cos(o) * l, y + Math.sin(o) * l);
        x.stroke();
      }
    });
    // ikat: these threads are dyed before they are woven, so every edge is feathered
    const T = e.art2,
      u = e.narrow ? 11 : 17,
      b0 = Math.round(T.y - u * 1.9),
      b1 = Math.round(T.y + T.h + u * 1.9),
      band = [0, 1].map((extra) =>
        art(nx, n, (x) => {
          x.fillStyle = css('ice');
          x.fillRect(0, b0, nx, b1 - b0);
          for (const y of [b0, b1])
            for (let i = 0; i < nx / u + 1; i++) {
              x.fillStyle = css(i & 1 ? 'navy' : 'frost');
              x.beginPath();
              x.moveTo(i * u, y - u * 0.8);
              x.lineTo(i * u + u * 0.8, y);
              x.lineTo(i * u, y + u * 0.8);
              x.lineTo(i * u - u * 0.8, y);
              x.fill();
            }
          tiles(x, e, extra);
        }),
      );
    e.rows = [Math.max(0, b0 - 4), Math.min(n, b1 + 4)];
    e.paint = (j0, j1, on) => {
      const B = band[on];
      for (let j = Math.max(0, j0); j < Math.min(n, j1); j++) {
        const fj = Math.round((noise(j * 0.31, 3, 0) + noise(j * 2.7, 9, 0)) * e.blur);
        for (let i = 0; i < nx; i++) {
          const k = j * nx + i,
            m = Math.min(i, nx - 1 - i);
          let w = I.ivory,
            f = I.ivory,
            up = twill(i, (j >> 4) & 1 ? -j & 1023 : j);
          if (j > b0 && j < b1) {
            const jw = clamp(
                j + Math.round((noise(i * 0.37, 1, 5) + noise(i * 3.1, 7, 2)) * e.blur * 1.5),
                b0 + 1,
                b1 - 1,
              ),
              q = clamp(i + fj, 0, nx - 1);
            w = B[jw * nx + i];
            f = B[j * nx + q];
            up = plain(i, j);
            if (w === 255) w = I.ice;
            if (f === 255) f = I.ice;
          }
          if (m < 12) {
            w = f = I.orange;
            up = twill(i, j);
            if (m > 8) {
              w = f = I.night;
            }
          }
          if (a[k] !== 255) {
            f = a[k];
            up = rare(i, j);
          }
          if (near[k] < (e.narrow ? 1.3 : 1.9)) {
            f = I.fuse;
            up = under(i, j);
          }
          if (star[k] !== 255) {
            f = I.orange;
            up = under(i, j);
          }
          D.set(i, y0 + j, w, f, up, near[k] < 5 ? z[k] : 0);
        }
      }
    };
    e.paint(0, n, e.done ? 1 : 0);
  },
  // Madras checks
  madras(D, y0, n, e) {
    const { nx } = e,
      seq = [
        ['madder', 14],
        ['marigold', 2],
        ['madder', 5],
        ['navy', 9],
        ['chalk', 1],
        ['navy', 3],
        ['teal', 12],
        ['marigold', 1],
        ['teal', 4],
        ['plum', 8],
        ['chalk', 2],
        ['plum', 5],
      ],
      line = [];
    for (const [c, k] of seq) for (let i = 0; i < k * (e.narrow ? 0.7 : 1.25); i++) line.push(I[c]);
    const a = art(nx, n, (x) => {
        words(x, e.words, 'chalk');
      }),
      o = art(nx, n, (x) => {
        x.lineWidth = e.narrow ? 4 : 7;
        x.lineJoin = 'round';
        x.strokeStyle = css('plum');
        for (const w of e.words) {
          x.font = w.font;
          x.strokeText(w.text, w.x, w.y);
        }
      });
    for (let j = 0; j < n; j++)
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i,
          w = line[(i + 7) % line.length];
        if (a[k] !== 255) D.set(i, y0 + j, I.plum, I.chalk, under(i, j));
        else if (o[k] !== 255) D.set(i, y0 + j, I.plum, I.plum, twill(i, j));
        else D.set(i, y0 + j, w, line[(j + 20) % line.length], twill(i, j));
      }
  },
  // a gamosa from Assam: white cotton, red laid in by hand
  gamosa(D, y0, n, e) {
    const { nx } = e,
      u = e.narrow ? 14 : 22,
      a = art(nx, n, (x) => {
        x.fillStyle = css('gamosa');
        words(x, e.words, 'gamosa');
        const row = (y, f) => {
            for (let i = 0; i < nx / u + 1; i++) f(i * u, y, i);
          },
          tree = (q, y) => {
            x.fillRect(q - 0.5, y - u * 0.8, 2, u * 1.6);
            for (let k = -3; k < 4; k++) {
              const w = (3.6 - Math.abs(k)) * u * 0.13;
              x.fillRect(q - w, y + k * u * 0.2, w * 2 + 1, Math.max(1, u * 0.07));
            }
          },
          dia = (q, y) => {
            x.beginPath();
            x.moveTo(q, y - u * 0.5);
            x.lineTo(q + u * 0.46, y);
            x.lineTo(q, y + u * 0.5);
            x.lineTo(q - u * 0.46, y);
            x.fill();
          };
        for (const y of [u * 1.6, n - u * 1.6]) {
          x.fillRect(0, y - u * 1.05, nx, 2);
          x.fillRect(0, y + u * 1.05, nx, 2);
          row(y, (q, v, i) => (i & 1 ? tree : dia)(q, v));
        }
      });
    for (let j = 0; j < n; j++)
      for (let i = 0; i < nx; i++) {
        const m = Math.min(i, nx - 1 - i),
          k = a[j * nx + i],
          s = (m > 3 && m < 9) || m === 12 || m === 13;
        D.set(
          i,
          y0 + j,
          s ? I.gamosa : I.chalk,
          k !== 255 ? k : I.chalk,
          k !== 255 ? under(i, j) : plain(i, j),
        );
      }
  },
  // the end piece, heavy with gold
  pallu(D, y0, n, e) {
    const { nx } = e;
    for (let j = 0; j < n; j++)
      for (let i = 0; i < nx; i++) {
        const r = n - 1 - j,
          m = Math.min(i, nx - 1 - i);
        let w = I.green,
          f = I.green,
          up = plain(i, j);
        const S = 20,
          u = i % S,
          v = j % S;
        if (stamp((((i / S) | 0) + ((j / S) | 0)) & 1 ? buttas : mango, u - 5, v - 5)) {
          f = I.zari;
          up = under(i, j);
        }
        if (m < 9 && m > 5) {
          w = f = I.zari;
          up = under(i, j);
        }
        if (r < 60) {
          const q = r % 15;
          if (q < 8) {
            f = q < 2 || q > 5 || (i + j) % 12 < 6 ? I.zari : I.red;
            up = under(i, j);
          } else {
            w = f = I.wine;
            up = twill(i, j);
          }
        }
        if (j < 5) {
          f = I.zari;
          up = under(i, j);
        }
        D.set(i, y0 + j, w, f, up);
      }
  },
};
function tiles(x, e, extra) {
  const s = e.tile,
    R = e.art2;
  for (const { letter, i, late } of letters) {
    if (late && !extra) continue;
    const px = R.x + i * s * 1.12,
      py = R.y,
      q = s * 0.2;
    x.fillStyle = css(late ? 'gold' : 'frost');
    x.beginPath();
    x.roundRect(px, py, s, s, q);
    x.fill();
    x.fillStyle = css('navy');
    x.font = font(s * 0.74, 700, body);
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(letter, px + s / 2, py + s * 0.54);
    x.textAlign = 'left';
  }
  if (!extra) {
    x.strokeStyle = css('navy');
    x.setLineDash([2, 4]);
    x.lineWidth = 1.2;
    for (const { i } of letters.filter((l) => l.late)) {
      x.beginPath();
      x.roundRect(R.x + i * s * 1.12 + 1, R.y + 1, s - 2, s - 2, s * 0.2);
      x.stroke();
    }
    x.setLineDash([]);
  }
}
function penguin(x, e) {
  const [q, y, s] = e.fizz,
    E = (c, a, b, w, h) => {
      x.fillStyle = css(c);
      x.beginPath();
      x.ellipse(q + a * s, y + b * s, w * s, h * s, 0, 0, TAU);
      x.fill();
    };
  E('beak', -0.36, 1.28, 0.3, 0.1);
  E('beak', 0.36, 1.28, 0.3, 0.1);
  E('blue', -0.95, 0.3, 0.22, 0.62);
  E('blue', 0.95, 0.3, 0.22, 0.62);
  E('blue', 0, 0, 0.95, 1.3);
  E('frost', 0, 0.32, 0.66, 0.9);
  E('frost', -0.3, -0.55, 0.33, 0.36);
  E('frost', 0.3, -0.55, 0.33, 0.36);
  E('navy', -0.24, -0.52, 0.13, 0.16);
  E('navy', 0.24, -0.52, 0.13, 0.16);
  x.fillStyle = css('beak');
  x.beginPath();
  x.moveTo(q - 0.2 * s, y - 0.32 * s);
  x.lineTo(q + 0.2 * s, y - 0.32 * s);
  x.lineTo(q, y + 0.02 * s);
  x.fill();
}
