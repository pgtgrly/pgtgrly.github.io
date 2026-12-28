/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Enamel: dials with their figures, plates that hang in a hall for years, and the blued hands that go over them.
import * as T from '../kit/three.min.js';
import { TAU, rng } from '../kit/shape.js';
import { printed } from '../kit/press.js';
import { write, ink } from '../kit/strokes.js';

const lowPower = document.documentElement.hasAttribute('data-low-power');

export const enamel = (map, o = {}) =>
  new T.MeshPhysicalMaterial({
    map,
    roughness: 0.16,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    ...o,
  });
export const dome = (r, h = 0.06) => {
  const g = new T.RingGeometry(0.0005, r, 72, 10),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, h * (1 - (p.getX(i) ** 2 + p.getY(i) ** 2) / (r * r)));
  g.computeVertexNormals();
  return g;
};
const NAVY = '#14233a';
export const small = (x, s, cx, cy, h, { width = h * 0.16, wide = 1, color = NAVY, turn: a = 0 } = {}) => {
  x.save();
  x.translate(cx, cy);
  x.rotate(a);
  x.strokeStyle = color;
  const t = write(String(s), { height: 1, gap: 0.32 });
  ink(x, t, 0, 0, h * wide, h, width);
  x.restore();
  return t.box.w * h * wide;
};
export function dialFace({ n, first = 0, label, every = 1, name, minor = 0, size = 1024 }) {
  if (lowPower) size = Math.min(640, size);
  return printed(size, size, (x, W) => {
    const c = W / 2,
      R = c * 0.985,
      g = x.createRadialGradient(c * 0.8, c * 0.7, c * 0.1, c, c, c);
    g.addColorStop(0, '#fffdf5');
    g.addColorStop(0.8, '#fbf5e6');
    g.addColorStop(1, '#efe5cf');
    x.fillStyle = g;
    x.fillRect(0, 0, W, W);
    x.strokeStyle = NAVY;
    x.lineCap = 'butt';
    const circ = (r, w) => {
      x.lineWidth = w;
      x.beginPath();
      x.arc(c, c, r, 0, TAU);
      x.stroke();
    };
    circ(R * 0.955, 3);
    circ(R * 0.875, 3);
    const T0 = minor || n;
    for (let i = 0; i < T0; i++) {
      const a = (i / T0) * TAU - Math.PI / 2,
        big = i % ((T0 / n) * every) === 0;
      x.lineWidth = big ? 11 : 4;
      x.beginPath();
      x.moveTo(c + Math.cos(a) * R * 0.875, c + Math.sin(a) * R * 0.875);
      x.lineTo(c + Math.cos(a) * R * 0.955, c + Math.sin(a) * R * 0.955);
      x.stroke();
    }
    for (let i = 0; i < n; i += every) {
      const a = (i / n) * TAU,
        h = R * (n / every > 14 ? 0.115 : 0.17);
      small(x, label ? label(i) : i + first, c + Math.sin(a) * R * 0.745, c - Math.cos(a) * R * 0.745, h, {
        width: h * 0.19,
        wide: 0.92,
      });
    }
    small(x, name, c, c - R * 0.36, R * 0.085, { width: R * 0.014 });
  });
}
/* blued hands: a tapered blade with a ring in it, and a tail */
export function hand(L, w = 0.06, fancy = true) {
  const s = new T.Shape(),
    q = (...p) => p.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  const R = w * 2.1,
    c = L * 0.68;
  if (fancy) {
    const pts = [
      [-w * 0.62, -L * 0.2],
      [-w * 0.42, 0],
      [-w * 0.5, c - R * 0.98],
    ];
    for (let i = 0; i <= 14; i++) {
      const a = -Math.PI * 0.5 - 0.28 - ((TAU - 0.56 - Math.PI) * i) / 14;
      pts.push([Math.cos(a) * R, c + Math.sin(a) * R]);
    }
    pts.push([-w * 0.28, c + R * 0.96], [0, L], [w * 0.28, c + R * 0.96]);
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI * 0.5 - 0.28 - ((TAU - 0.56 - Math.PI) * i) / 14;
      pts.push([Math.cos(a) * R, c + Math.sin(a) * R]);
    }
    pts.push([w * 0.5, c - R * 0.98], [w * 0.42, 0], [w * 0.62, -L * 0.2]);
    q(...pts);
    const h = new T.Path();
    h.absarc(0, c, R * 0.56, 0, TAU, true);
    s.holes.push(h);
  } else
    q(
      [-w * 0.6, -L * 0.28],
      [-w * 0.22, 0],
      [-w * 0.12, L],
      [w * 0.12, L],
      [w * 0.22, 0],
      [w * 0.6, -L * 0.28],
    );
  const g = new T.ExtrudeGeometry(s, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelOffset: -0.01,
    bevelSegments: 2,
    curveSegments: 20,
  });
  return T.toCreasedNormals(g, 0.7);
}

// A plate of enamel as it comes out of the kiln and then hangs in a hall for years: domed, with a painted line around it, hairlines in the glaze and a few chips down to the black iron.
export const pillow = (w, h, d = 0.022) => {
  const g = new T.PlaneGeometry(w, h, 28, 28),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = Math.abs((p.getX(i) / w) * 2),
      y = Math.abs((p.getY(i) / h) * 2),
      e = (Math.min(1 - x, ((1 - y) * h) / w) * w) / 2,
      k = Math.min(1, e / 0.11);
    p.setZ(i, d * (1 - (1 - k) ** 2.4));
  }
  g.computeVertexNormals();
  return g;
};
export function kiln(w, h, seed, { size = 512, line = '#1c4b6e', chips = 5 } = {}) {
  if (lowPower) size = Math.min(384, size);
  return printed(size, Math.round((size * h) / w), (c, W, H) => {
    const r = rng(seed);
    const k = W / w;
    c.fillStyle = '#f8f1df';
    c.fillRect(0, 0, W, H);
    const v = c.createRadialGradient(W * 0.42, H * 0.34, W * 0.1, W * 0.5, H * 0.5, Math.hypot(W, H) * 0.56);
    v.addColorStop(0, '#fffdf4');
    v.addColorStop(0.6, '#fffdf400');
    v.addColorStop(1, '#8c714055');
    c.fillStyle = v;
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) {
      const x = r() * W,
        y = r() * H,
        s = k * (0.05 + r() * 0.3),
        g = c.createRadialGradient(x, y, 0, x, y, s);
      g.addColorStop(0, r() < 0.5 ? '#c9a86422' : '#ffffff33');
      g.addColorStop(1, '#ffffff00');
      c.fillStyle = g;
      c.fillRect(x - s, y - s, s * 2, s * 2);
    }
    c.lineWidth = Math.max(0.6, k * 0.0022);
    for (let i = 0; i < 34; i++) {
      let x = r() * W,
        y = r() * H,
        a = r() * 6.3;
      c.strokeStyle = `rgba(92,72,40,${0.1 + r() * 0.16})`;
      c.beginPath();
      c.moveTo(x, y);
      for (let j = 0; j < 14; j++) {
        a += (r() - 0.5) * 0.9;
        x += Math.cos(a) * k * 0.035;
        y += Math.sin(a) * k * 0.035;
        c.lineTo(x, y);
      }
      c.stroke();
    }
    c.strokeStyle = line;
    const m = k * 0.055,
      q = k * 0.13,
      box = (e, b) => {
        c.lineWidth = b;
        const i = m + e,
          z = q;
        c.beginPath();
        c.moveTo(i + z, i);
        c.lineTo(W - i - z, i);
        c.arcTo(W - i - z, i + z, W - i, i + z, z);
        c.lineTo(W - i, H - i - z);
        c.arcTo(W - i - z, H - i - z, W - i - z, H - i, z);
        c.lineTo(i + z, H - i);
        c.arcTo(i + z, H - i - z, i, H - i - z, z);
        c.lineTo(i, i + z);
        c.arcTo(i + z, i + z, i + z, i, z);
        c.closePath();
        c.stroke();
      };
    box(0, k * 0.017);
    box(k * 0.03, k * 0.005);
    const chip = (x, y, s) => {
      const pts = Array.from({ length: 11 }, (_, i) => {
          const a = (i / 11) * 6.283,
            d = s * (0.6 + r() * 0.55);
          return [x + Math.cos(a) * d * 1.25, y + Math.sin(a) * d];
        }),
        path = (z) => {
          c.beginPath();
          pts.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](x + (a - x) * z, y + (b - y) * z));
          c.closePath();
        };
      path(1.32);
      c.fillStyle = '#d9c9a4';
      c.fill();
      path(1.14);
      c.fillStyle = '#6d6f73';
      c.fill();
      path(1);
      c.fillStyle = '#17191c';
      c.fill();
      path(0.62);
      c.fillStyle = '#3a2417';
      c.fill();
    };
    for (let i = 0; i < chips; i++) {
      const e = (r() * 4) | 0,
        s = k * (0.008 + r() * 0.021),
        t = r();
      chip(e < 2 ? (e ? W - s : s) : t * W, e < 2 ? t * H : e > 2 ? H - s : s, s);
    }
  });
}
