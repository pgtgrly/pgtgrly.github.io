/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The city: streets, houses with roofs of their own, a square, a park, lamps along the water.
import { clamp, mix } from './kit/shape.js';
import { LAND, HERE } from './land.js';
import { RIVER, bend, TOWN, plan, S, PLACE } from './city.js';

// a house: walls with windows, and a roof of its own: gravel, tiles, a garden, a pool, a stack of smaller floors
const builder =
  ({ r, put, lamp, RED, bar }) =>
  (x, z, w, t, h, yaw) => {
    const o = { yaw, tone: 0.16 + 0.3 * r() },
      c = Math.cos(yaw),
      s = Math.sin(yaw),
      at = (a, b) => [x + c * a + s * b, z - s * a + c * b],
      q = r();
    if (h > 20 && h < 46 && w > 34 && q < 0.3) {
      for (const [a, b, wa, tb] of [
        [0, -t * 0.34, w, t * 0.32],
        [-w * 0.36, t * 0.16, w * 0.28, t * 0.68],
        [w * 0.36, t * 0.16, w * 0.28, t * 0.68],
      ]) {
        const [X, Z] = at(a, b);
        put('box', X, LAND, Z, wa, h, tb, S.house, { ...o, id: r() });
      }
      return;
    }
    put('box', x, LAND, z, w, h, t, S.house, o);
    if (h > 44 && r() < 0.8) {
      let W2 = w,
        T2 = t;
      for (let i = 0; i < 2 + (h > 90); i++) {
        W2 *= 0.62 + 0.2 * r();
        T2 *= 0.62 + 0.2 * r();
        const e = h * (0.07 + 0.12 * r());
        put('box', x, LAND + h, z, W2, e, T2, S.house, { yaw, tone: 0.2 + 0.2 * r() });
        h += e;
      }
      if (r() < 0.3)
        put('spire', x, LAND + h, z, W2, 9 + 9 * r(), T2, S.flood, { yaw, tone: 0.4, glow: 0.25 });
    }
    if (h > 70) {
      bar([x, LAND + h, z], [x, LAND + h + 12, z], 0.5, 0.5, S.steel);
      lamp(x, LAND + h + 12.5, z, 1.1, RED, -1);
    } else if (h < 30 && q < 0.55) {
      const along = w > t;
      put('gable', x, LAND + h, z, (along ? w : t) * 1.03, 3.4 + r() * 4, (along ? t : w) * 1.03, S.tile, {
        yaw: yaw + (along ? 0 : Math.PI / 2),
        tone: 0.3 + 0.3 * r(),
      });
    } else
      for (let i = 0; i < 3; i++)
        if (r() < 0.75) {
          const [X, Z] = at((r() - 0.5) * w * 0.66, (r() - 0.5) * t * 0.66),
            k = r();
          put(k < 0.25 ? 'drum' : 'box', X, LAND + h, Z, 2 + r() * 4, 1.2 + r() * 2.4, 2 + r() * 4, S.steel, {
            yaw,
            tone: 0.3 + 0.25 * r(),
          });
        }
  };
const near2 = ([u, v, q], U, Vv) => Math.hypot(U - u, Vv - v) < q,
  inPark = (u, v) =>
    u > TOWN.park[0] - 4 &&
    u < TOWN.park[0] + TOWN.park[2] - 6 &&
    v > TOWN.park[1] - 26 &&
    v < TOWN.park[1] + TOWN.park[3] - 10;
// the square with its column, and the park with its pond
function green({ r, wheel, put, lamp, WARM, tree }) {
  {
    const [u, v, q] = TOWN.square,
      [x, z] = plan(u, v, true);
    put('drum', x, LAND, z, 9, 1.2, 9, S.stone, { tone: 0.5 });
    put('drum', x, LAND + 1.2, z, 3, 26, 3, S.flood, { tone: 0.6, glow: 0.9 });
    put('ball', x, LAND + 27, z, 3.4, 3.4, 3.4, S.flood, { glow: 1 });
    for (let i = 0; i < 22; i++) {
      const [c, s] = wheel(i / 22);
      tree(x + c * (q - 7), z + s * (q - 7), 5.4);
      lamp(x + c * (q - 14), LAND + 5, z + s * (q - 14), 0.8, WARM);
    }
  }
  {
    const [u, v, w, t] = TOWN.park,
      [pu, pv, pr] = TOWN.pond;
    for (let k = 0; k < 330; k++) {
      const a = u + r() * (w - 14),
        b = v - 10 + r() * (t - 6),
        n = Math.sin(a * 0.06 + 2) + Math.sin(b * 0.07) + Math.sin((a + b) * 0.035);
      if (
        Math.hypot(a - pu, b - pv) < pr + 5 ||
        n < -0.1 ||
        Math.abs(Math.sin((a - pu) * 0.035 + (b - pv) * 0.02)) < 0.1
      )
        continue;
      tree(...plan(a, b, true));
    }
    for (let i = 0; i < 18; i++) {
      const [c, s] = wheel(i / 18),
        [x, z] = plan(pu + c * (pr + 4), pv + s * (pr + 4), true);
      lamp(x, LAND + 4, z, 0.6, WARM);
    }
  }
}
// street lamps, along the water and into the nearer streets
function lights({ r, put, lamp, WARM, bar, onBridge }) {
  for (const far of [true, false]) {
    const e = far ? 1 : -1,
      z0 = (x) => bend(x) + (far ? RIVER : 0);
    for (let x = -1500; x <= 1500; x += 17) {
      if (!far && Math.abs(x) < 62) continue;
      if (!far && Math.abs(x - HERE.x) < 22) {
        r();
        r();
        continue;
      }
      const z = z0(x) + e * 3.5;
      lamp(x, LAND + 5.2, z, 0.62, WARM);
      if (Math.abs(x) < 520) bar([x, LAND, z], [x, LAND + 5.2, z], 0.14, 0.14, S.steel);
    }
    for (let j = 0; j < (far ? 9 : 5); j++)
      for (let x = -900; x <= 900; x += 31)
        if (!(j === 0 && !far && Math.abs(x) < 60)) {
          const v = 30 + j * 84 + (j % 2 ? 4 : -4),
            u = x + (j % 2) * 15;
          if (far && inPark(u, v)) continue;
          const [X, Z] = plan(u, v, far);
          lamp(X, LAND + 7, Z, 0.7, WARM);
        }
    for (let x = -1200; x < 1200; x += 7 + r() * 14) {
      const s = 4.4 + r() * 4,
        d = 9 + r() * 12;
      if ((!far && Math.abs(x) < 64) || onBridge(x, z0(x) + e * d, 20)) continue;
      put('ball', x, LAND + 1.4, z0(x) + e * d, s, s * 1.12, s, S.leaf);
      bar([x, LAND, z0(x) + e * d], [x, LAND + 2.4, z0(x) + e * d], 0.4, 0.4, S.leaf);
    }
  }
}
export function streets({ r, wheel, put, lamp, WARM, RED, bar }) {
  const B = PLACE.bridge,
    onBridge = (x, z, m = 26) => {
      const t = (z - B.a[1]) / (B.b[1] - B.a[1]);
      return Math.abs(x - mix(B.a[0], B.b[0], t)) < m;
    };
  const tall = (x, d, far) =>
    far
      ? 13 +
        15 * r() +
        118 * Math.exp(-(((x - 250) / 210) ** 2) - ((d - 300) / 190) ** 2) * (0.25 + 0.75 * r()) +
        64 * Math.exp(-(((x + 470) / 150) ** 2) - ((d - 380) / 170) ** 2) * (0.4 + 0.6 * r())
      : 12 + 13 * r() + clamp(d / 900) * 34 * r();
  const house = builder({ r, put, lamp, RED, bar }),
    tree = (x, z, s = 5 + r() * 5) =>
      put('ball', x, LAND + s * 0.22, z, s, s * (0.95 + 0.4 * r()), s, S.leaf);
  for (const far of [true, false]) {
    const rows = far ? 15 : 9,
      wide = far ? 27 : 20;
    for (let j = 0; j < rows; j++)
      for (let i = -wide; i < wide; i++) {
        const u0 = i * 62,
          v0 = 30 + j * 84,
          cu = u0 + 31,
          cv = v0 + 42,
          [cx, cz] = plan(cu, cv, far);
        if (
          (far &&
            j === 0 &&
            [
              [-118, 40],
              [84, 26],
              [-352, 26],
              [330, 26],
            ].some(([a, w]) => Math.abs(cx - a) < w + 8)) ||
          (onBridge(cx, cz, 26) && j < 2)
        ) {
          for (let k = 0; k < 26; k++) {
            const [x, z] = plan(u0 + 9 + r() * 44, v0 + 9 + r() * 66, far);
            if (
              onBridge(x, z, 13) ||
              [
                [-118, 34],
                [84, 20],
              ].some(([a, q]) => far && !j && Math.abs(x - a) < q)
            )
              continue;
            tree(x, z);
          }
          continue;
        }
        if (far && inPark(cu, cv)) continue;
        const park = !(i * 7 + j * 3 + 40) % 9 || (r() < 0.05 && j);
        if (!far && j === 0 && Math.abs(cx) < 170) {
          for (let k = 0; k < 7; k++) {
            const [x, z] = plan(u0 + 4 + r() * 54, v0 - 4 + r() * 50, false),
              h = 3.4 + r() * 2;
            bar([x, LAND, z], [x, LAND + h + 1, z], 0.5, 0.5, S.steel, { tone: 0.12 });
            for (let i = 0; i < 5; i++) {
              const [c, q] = wheel(i / 5 + r() * 0.1),
                m = i ? 1.7 : 0,
                w = 2.2 + r() * 1.3;
              put(
                'ball',
                x + c * m,
                LAND + h + (i ? 0.8 + r() * 1.6 : 2.9),
                z + q * m,
                w,
                w * 0.85,
                w,
                S.leaf,
              );
            }
          }
          continue;
        }
        if (park) {
          for (let k = 0; k < 22; k++) tree(...plan(u0 + 9 + r() * 44, v0 + 9 + r() * 66, far));
          continue;
        }
        const nx = r() < 0.55 ? 2 : 1,
          nd = r() < 0.72 ? 2 : r() < 0.5 ? 1 : 3;
        for (let a = 0; a < nx; a++)
          for (let b = 0; b < nd; b++) {
            const w = 46 / nx - 1.5,
              t = 68 / nd - 2,
              u = u0 + 8 + ((a + 0.5) * 46) / nx,
              v = v0 + 8 + ((b + 0.5) * 68) / nd;
            if (
              far &&
              (near2([...TOWN.square.slice(0, 2), TOWN.square[2] + 9 + Math.max(w, t) * 0.45], u, v) ||
                inPark(u, v))
            )
              continue;
            const [x, z] = plan(u, v, far),
              [x2, z2] = plan(u + 4, v, far),
              yaw = -Math.atan2(z2 - z, x2 - x);
            house(x, z, w * (0.8 + 0.16 * r()), t * (0.8 + 0.16 * r()), tall(cx, cv, far), yaw);
          }
      }
  }
  green({ r, wheel, put, lamp, WARM, tree });
  lights({ r, put, lamp, WARM, bar, onBridge });
  return { B, onBridge };
}
