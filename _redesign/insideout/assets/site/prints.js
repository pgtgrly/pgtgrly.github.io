/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is printed on the cloth. The page's own words are copied from where the browser put them, so the print and the real text are in the same place to the pixel; the big letters are cut here, by hand, and wrap round the ball.
import { font, loaded } from './faces.js';
import { before, after } from './speller.js';
import { loops } from './marks.js';
import { draw, BOX, ROBOT, FETCH } from './kit/mascot-flat.js';
await loaded;
const { PI, sin, cos, max } = Math;
// words in an element, as the browser laid them out, on a canvas of w × h css pixels
const paper = document.createElement('canvas'),
  swatch = document.createElement('canvas');
let idle;
export function releasePaper() {
  clearTimeout(idle);
  idle = setTimeout(() => {
    paper.width = paper.height = 0;
    swatch.width = swatch.height = 0;
  }, 750);
}
export function pagePrint(el, w, h, dpr, box) {
  const c = paper,
    q = c.getContext('2d');
  if (c.width !== Math.round(w * dpr)) c.width = Math.round(w * dpr);
  if (c.height !== Math.round(h * dpr)) c.height = Math.round(h * dpr);
  q.setTransform(1, 0, 0, 1, 0, 0);
  q.clearRect(0, 0, c.width, c.height);
  q.scale(dpr, dpr);
  q.translate(-box.left, -box.top);
  q.textBaseline = 'alphabetic';
  const R = document.createRange(),
    walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    const p = n.parentElement,
      st = getComputedStyle(p);
    if (st.display === 'none' || st.visibility === 'collapse' || p.closest('.vh, [hidden], [inert]'))
      continue;
    q.font = `${st.fontStyle} ${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
    q.fillStyle = st.color;
    q.letterSpacing = st.letterSpacing === 'normal' ? '0px' : st.letterSpacing;
    const link = p.closest('a, button');
    for (const m of n.data.matchAll(/\S+/g)) {
      R.setStart(n, m.index);
      R.setEnd(n, m.index + m[0].length);
      const rs = R.getClientRects();
      if (!rs.length) continue;
      let k = 0;
      const put = (s, r) => {
        const a = q.measureText(s),
          up = a.fontBoundingBoxAscent ?? r.height * 0.8,
          down = a.fontBoundingBoxDescent ?? r.height * 0.2,
          y = r.top + (r.height - up - down) / 2 + up;
        q.fillText(s, r.left, y);
        if (link) {
          const z = parseFloat(st.fontSize),
            after = /^\s*\S/.test(n.data.slice(m.index + m[0].length));
          q.fillRect(r.left, y + z * 0.16, r.width + (after ? z * 0.25 : 0), max(1, z * 0.065));
        }
      };
      if (rs.length === 1) put(m[0], rs[0]);
      else
        for (const r of rs) {
          const n_ = Math.max(
            1,
            Math.round((m[0].length * r.width) / [...rs].reduce((a, r) => a + r.width, 0)),
          );
          put(m[0].slice(k, k + n_), r);
          k += n_;
        }
    }
  }
  for (const r of el.querySelectorAll('[data-rule]')) {
    const b = r.getBoundingClientRect();
    q.fillStyle = getComputedStyle(r).color;
    q.fillRect(b.left, b.top, b.width, b.height);
  }
  return c;
}
// Heavy letters with thin slits, each drawn in a box of its own width and height 1 (y down). S is the stem.
const S = 0.33,
  r4 = (q, x, y, w, h, r) => {
    q.roundRect(x, y, w, h, r);
  };
const L = {
  P: [
    0.86,
    (q) => {
      r4(q, 0, 0, 0.86, 0.64, [0.06, 0.32, 0.32, 0]);
      q.rect(0, 0.5, S, 0.5);
    },
    (q) => r4(q, S, 0.245, 0.2, 0.155, [0, 0.077, 0.077, 0]),
  ],
  R: [
    0.9,
    (q) => {
      r4(q, 0, 0, 0.87, 0.62, [0.06, 0.31, 0.31, 0]);
      q.rect(0, 0.5, S, 0.5);
      q.moveTo(0.3, 0.5);
      q.lineTo(0.62, 0.5);
      q.quadraticCurveTo(0.86, 0.56, 0.86, 0.78);
      q.lineTo(0.9, 1);
      q.lineTo(0.56, 1);
      q.lineTo(0.53, 0.8);
      q.quadraticCurveTo(0.52, 0.68, 0.43, 0.68);
      q.lineTo(0.3, 0.68);
      q.closePath();
    },
    (q) => {
      r4(q, S, 0.235, 0.21, 0.15, [0, 0.075, 0.075, 0]);
    },
  ],
  A: [
    0.98,
    (q) => {
      q.moveTo(0.27, 0);
      q.lineTo(0.71, 0);
      q.lineTo(0.98, 1);
      q.lineTo(0.63, 1);
      q.lineTo(0.6, 0.86);
      q.lineTo(0.38, 0.86);
      q.lineTo(0.35, 1);
      q.lineTo(0, 1);
      q.closePath();
    },
    (q) => {
      q.moveTo(0.49, 0.3);
      q.lineTo(0.562, 0.64);
      q.lineTo(0.418, 0.64);
      q.closePath();
    },
  ],
  N: [
    0.94,
    (q) => {
      q.moveTo(0, 0);
      q.lineTo(0.36, 0);
      q.lineTo(0.61, 0.52);
      q.lineTo(0.61, 0);
      q.lineTo(0.94, 0);
      q.lineTo(0.94, 1);
      q.lineTo(0.6, 1);
      q.lineTo(0.33, 0.45);
      q.lineTo(0.33, 1);
      q.lineTo(0, 1);
      q.closePath();
    },
  ],
  V: [
    0.96,
    (q) => {
      q.moveTo(0, 0);
      q.lineTo(0.35, 0);
      q.lineTo(0.48, 0.62);
      q.lineTo(0.61, 0);
      q.lineTo(0.96, 0);
      q.lineTo(0.69, 1);
      q.lineTo(0.27, 1);
      q.closePath();
    },
  ],
  G: [
    0.92,
    (q) => r4(q, 0, 0, 0.92, 1, 0.36),
    (q) => {
      r4(q, 0.34, 0.235, 0.235, 0.53, 0.1);
      q.rect(0.45, 0.335, 0.5, 0.135);
    },
    (q) => {
      q.rect(0.47, 0.47, 0.3, 0.135);
    },
  ],
  C: [
    0.88,
    (q) => r4(q, 0, 0, 0.88, 1, 0.36),
    (q) => {
      r4(q, 0.345, 0.25, 0.2, 0.5, 0.1);
      q.rect(0.44, 0.4, 0.46, 0.2);
    },
  ],
  T: [
    0.84,
    (q) => {
      r4(q, 0, 0, 0.84, 0.3, 0.05);
      q.rect(0.255, 0.2, S, 0.8);
    },
  ],
  E: [
    0.74,
    (q) => {
      r4(q, 0, 0, 0.74, 1, 0.06);
    },
    (q) => {
      q.rect(S, 0.27, 0.5, 0.1);
      q.rect(S, 0.63, 0.5, 0.1);
    },
  ],
};
export const wide = (w, gap = 0.05) => [...w].reduce((a, c) => a + L[c][0], 0) + (w.length - 1) * gap;
export function cut(q, word, x, y, h, ink, { gap = 0.05, sx = 1, each } = {}) {
  let i = 0;
  for (const c of word) {
    const [w, on, off, back] = L[c],
      t = document.createElement('canvas'),
      k = 3;
    t.width = Math.ceil(w * h * sx) + 2 * k;
    t.height = Math.ceil(h) + 2 * k;
    const g = t.getContext('2d');
    g.translate(k, k);
    g.scale(h * sx, h);
    g.fillStyle = ink;
    g.beginPath();
    on(g);
    g.fill('nonzero');
    if (off) {
      g.globalCompositeOperation = 'destination-out';
      g.beginPath();
      off(g);
      g.fill('nonzero');
      if (back) {
        g.globalCompositeOperation = 'source-over';
        g.beginPath();
        back(g);
        g.fill();
      }
    }
    each?.(q, i++, x, y, w * h * sx, h);
    q.drawImage(t, x - k, y - k);
    x += (w + gap) * h * sx;
  }
}
// the wrapped art: 2.6 radians across, 2 up and down
const W = 1536,
  H = 1180,
  at = (lon, lat) => [(lon / 2.6 + 0.5) * W, (0.5 - lat / 2) * H],
  art = (f, c = swatch) => {
    const q = c.getContext('2d');
    if (c.width !== W || c.height !== H) {
      c.width = W;
      c.height = H;
    } else q.clearRect(0, 0, W, H);
    q.save();
    f(q);
    q.restore();
    return c;
  };
export const nameArt = (ink, wide_) =>
  art((q) => {
    const line = (word, lat, h, span) => {
      const hp = (h / 2) * H,
        w = wide(word) * hp,
        sx = ((span / 2.6) * W) / w,
        [x, y] = at(-span / 2, lat + h / 2);
      cut(q, word, x, y, hp, ink, { sx });
    };
    const m = (a, b) => a + (b - a) * wide_;
    line('PRANAV', m(0.23, 0.3), m(0.33, 0.5), m(1.02, 2.02));
    line('GARG', m(-0.13, -0.25), m(0.33, 0.5), m(0.77, 1.46));
  });
function crack(q, x, y, s, ink, w) {
  q.strokeStyle = ink;
  q.lineJoin = 'miter';
  q.lineCap = 'round';
  q.lineWidth = w;
  q.beginPath();
  [
    [0, 0],
    [0.3, 0.34],
    [0.1, 0.62],
    [0.46, 0.95],
    [0.3, 1.25],
  ].forEach(([a, b], i) => q[i ? 'lineTo' : 'moveTo'](x + a * s, y + b * s));
  q.stroke();
  q.lineWidth = w * 0.6;
  q.beginPath();
  q.moveTo(x + 0.3 * s, y + 0.34 * s);
  q.lineTo(x + 0.62 * s, y + 0.3 * s);
  q.moveTo(x + 0.46 * s, y + 0.95 * s);
  q.lineTo(x + 0.8 * s, y + 1.05 * s);
  q.stroke();
}
const tiles = (q, word, lat, whole, back, ink, edge) => {
  if (!word) return;
  const n = word.length,
    size = whole * Math.min(1, 5 / n),
    own = [...after].every((c) => L[c]), // letters cut by hand where they all exist, or else the typeface
    hp = (size / 2) * H,
    wp = (size / 2.6) * W * 1.02,
    g = wp * 0.1;
  let x = W / 2 - (n * wp + (n - 1) * g) / 2;
  const y = at(0, lat + size / 2)[1];
  for (const c of word) {
    q.fillStyle = edge;
    q.beginPath();
    q.roundRect(x - 4, y - 4, wp + 8, hp + 14, hp * 0.24);
    q.fill();
    q.fillStyle = back;
    q.beginPath();
    q.roundRect(x, y, wp, hp, hp * 0.2);
    q.fill();
    const h = hp * 0.56;
    if (own) cut(q, c, x + (wp - L[c][0] * h) / 2, y + hp * 0.22, h, ink);
    else {
      q.fillStyle = ink;
      q.font = font(hp * 0.74, 800);
      q.textAlign = 'center';
      const m = q.measureText(c);
      q.fillText(c, x + wp / 2, y + (hp + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
      q.textAlign = 'left';
    }
    x += wp + g;
  }
};
// Botch and Fetch, sewn on: an ivory backing with a stitched edge, and thread running over all of it
// The two stay with the studio. Keep their raised thread masks for reuse.
const embroidery = new Map();
const badge = (q, who, pose, lon, lat, size) => {
  const [bw, bh] = BOX[who],
    h = (size / 2) * H,
    [x, y] = at(lon, lat - size / 2),
    pad = h * 0.3,
    cacheKey = who + size + pose;
  let c = embroidery.get(cacheKey);
  if (!c) {
    c = document.createElement('canvas');
    embroidery.set(cacheKey, c);
    c.width = Math.ceil((h * bw) / bh + pad * 2);
    c.height = Math.ceil(h + pad * 2);
    const g = c.getContext('2d'),
      put = (dx, dy, skin) =>
        draw(g, who, { x: c.width / 2 + dx, y: pad + h + dy, height: h, pose, time: 0.4, skin });
    const plain = (tone) =>
      Object.fromEntries(Object.keys(who === 'robot' ? ROBOT : FETCH).map((k) => [k, tone]));
    const rim = (r, tone) => {
      for (let i = 0; i < 28; i++) put(cos((i / 28) * 2 * PI) * r, sin((i / 28) * 2 * PI) * r, plain(tone));
    };
    rim(h * 0.085, '#c9b48a');
    rim(h * 0.07, '#f4f0e6');
    put(0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.lineWidth = Math.max(1, h * 0.008);
    for (let i = -c.height; i < c.width; i += h * 0.022) {
      g.strokeStyle = (i / (h * 0.022)) & 1 ? '#0000001c' : '#ffffff24';
      g.beginPath();
      g.moveTo(i, c.height);
      g.lineTo(i + c.height, 0);
      g.stroke();
    }
  }
  q.save();
  q.shadowColor = '#000a';
  q.shadowBlur = h * 0.05;
  q.shadowOffsetY = h * 0.02;
  q.drawImage(c, x - c.width / 2, y - pad - h);
  q.restore();
};
export const TILE = { lat: 0, size: 0.23 };
export const bombArt = (tall) =>
  art((q) => {
    crack(q, W * 0.8, H * 0.13, H * 0.1, '#f4f0e6', 9);
    tiles(q, before, TILE.lat, tall ? 0.18 : TILE.size, '#f4f0e6', '#111215', '#c9b48a');
    badge(q, 'robot', 'wave', tall ? -0.64 : -0.7, tall ? -0.57 : -0.42, tall ? 0.24 : 0.36);
    badge(q, 'fetch', 'sit', tall ? 0.64 : 0.7, tall ? -0.57 : -0.43, tall ? 0.2 : 0.29);
  });
export const boomArt = (tall) =>
  art((q) => {
    const cx = W / 2,
      cy = at(0, 0)[1],
      star = (n, a, b, col, tw = 0, sq = 1) => {
        q.fillStyle = col;
        q.beginPath();
        for (let i = 0; i < n * 2; i++) {
          const g = (i / n) * PI + tw,
            j = i % 2 ? b : a * (0.86 + 0.28 * Math.abs((sin(i * 12.99) * 43.7) % 1));
          q.lineTo(cx + cos(g) * j, cy + sin(g) * j * sq);
        }
        q.closePath();
        q.fill();
      };
    q.fillStyle = '#d8330e';
    q.fillRect(0, 0, W, H);
    q.save();
    for (let i = 0; i < 36; i += 2) {
      q.fillStyle = i % 4 ? '#ff5a1f' : '#f2430f';
      q.beginPath();
      q.moveTo(cx, cy);
      q.arc(cx, cy, W, (i / 36) * 2 * PI, ((i + 1) / 36) * 2 * PI);
      q.fill();
    }
    q.restore();
    star(17, 660, 500, '#ff8a1f', 0.1, 0.95);
    star(15, 590, 470, '#ffc02e', 0.3, 0.95);
    star(13, 535, 445, '#fff1c4', 0.2, 0.95);
    tiles(q, after, TILE.lat, tall ? 0.15 : 0.2, '#111215', '#fff1c4', '#8c1f06');
  });
export const none = () => {
  const c = document.createElement('canvas');
  c.width = c.height = 1;
  return c;
};
// A satin-stitch appliqué. Draw the top thread, a crease and a
// loop of running stitch directly on each side of the cloth.
export function stitchedArt(tall, app, back) {
  const [thread, glint] = {
    attract: ['#d02448', '#ff9447'],
    orbit: ['#6e43bb', '#dfadff'],
    pour: ['#008183', '#8df8da'],
  }[app.motion] ?? ['#bd4c28', '#ffc14b'];
  return art((q) => {
    // Keep room above the name, even for a stem reaching the full height.
    const s = H * 0.18;
    q.save();
    q.translate(0, -0.015 * H);
    const path = new Path2D();
    for (const loop of loops(app, 0.9)) {
      for (const [i, [x, y]] of loop.entries()) {
        const px = W / 2 + x * s,
          py = H / 2 - y * s;
        if (i) path.lineTo(px, py);
        else path.moveTo(px, py);
      }
      path.closePath();
    }
    q.lineCap = q.lineJoin = 'round';
    const seam = (sw, c, dash = []) => {
      q.strokeStyle = c;
      q.lineWidth = sw;
      q.setLineDash(dash);
      q.stroke(path);
    };
    q.save();
    q.translate(0, 3);
    seam(16, '#12091599');
    q.restore();
    seam(10, back ? '#1b111e' : '#ffe9ba');
    const silk = q.createLinearGradient(W / 2 - 0.4 * s, H / 2 - 0.4 * s, W / 2 + 0.4 * s, H / 2 + 0.35 * s);
    silk.addColorStop(0, thread);
    silk.addColorStop(0.25, glint);
    silk.addColorStop(0.61, thread);
    silk.addColorStop(1, glint);
    q.fillStyle = silk;
    q.fill(path, 'evenodd');
    q.save();
    q.clip(path, 'evenodd');
    for (let j = -s; j < s; j += 3) {
      const x = W / 2 + j;
      q.beginPath();
      q.moveTo(x, H / 2 - s * 0.5);
      q.lineTo(x + s * 0.38, H / 2 + s * 0.5);
      q.strokeStyle = j % 2 ? '#ffffff57' : '#230f245c';
      q.lineWidth = 1.6;
      q.stroke();
    }
    q.restore();
    seam(2.7, back ? '#fff3da' : '#46202c', [4, 6]);
    // Loose stitches start at the crests of the outlined picture.
    for (const side of [-1, 1]) {
      q.beginPath();
      q.moveTo(W / 2 + side * s * 0.6, H / 2);
      q.bezierCurveTo(
        W / 2 + side * s * 0.87,
        H / 2 - 36,
        W / 2 + side * s * 0.92,
        H / 2 + 40,
        W / 2 + side * s * 1.25,
        H / 2,
      );
      q.strokeStyle = back ? thread : glint;
      q.lineWidth = 4;
      q.setLineDash([10, 7]);
      q.stroke();
    }
    q.restore();
    badge(q, 'robot', 'wave', tall ? -0.64 : -0.7, tall ? -0.57 : -0.42, tall ? 0.24 : 0.36);
    badge(q, 'fetch', 'sit', tall ? 0.64 : 0.7, tall ? -0.57 : -0.43, tall ? 0.2 : 0.29);
  }, swatch);
}
