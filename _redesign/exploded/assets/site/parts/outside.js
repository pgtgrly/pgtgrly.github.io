/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The rotor, the case and the back of it, with words cut into the steel.
import * as T from '../kit/three.min.js';
import { printed } from '../kit/press.js';
import { TAU, smin, smax } from '../kit/shape.js';
import { ball, at } from '../kit/geo.js';
import { plate, round, spin, trace, teeth, screw } from '../metal.js';
import { M, finish, glass } from '../finish.js';
import { font } from '../faces.js';
import { P2, turnover, alongX } from './where.js';
import words from '../words.js';
export function rotor(add) {
  /* rotor */
  {
    const q = trace(
      (x, y) => {
        const r = Math.hypot(x, y),
          rim = Math.max(Math.abs(r - 12.9) - 1.75, y + 0.35),
          web = Math.max(r - 12, Math.abs(Math.abs(Math.atan2(x, -y)) - 0.0) * r - Math.max(1.5, r * 0.52)),
          hollow = Math.max(3.6 - r, r - 10.2, Math.abs(Math.atan2(x, -y)) * r - r * 0.33);
        return smax(smin(smin(rim, web, 1.2), r - 2.6, 0.8), -hollow, 0.4);
      },
      -15.2,
      -15.2,
      15.2,
      3.4,
      0.17,
    );
    add(
      'rotor',
      [plate(q.outer[0], [...q.holes, round(1.5, 40)], 0, 0.62, 0.16)],
      M.rose(),
      [0, 0, -3.65],
      -66,
      { turn: 'rotor' },
    );
    add(
      'race',
      spin(
        [
          [1.62, 0],
          [1.5, 0.0],
          [1.5, 0.5],
          [1.62, 0.5],
          [1.62, 0.0],
        ].reverse(),
        40,
      ),
      M.steel(),
      [0, 0, -3.6],
      -62,
    );
    add('race', plate(round(1.05, 40), [round(0.4, 24)], -0.1, 0.5, 0.06), M.steel(), [0, 0, -3.6], -70);
    const b = ball(0.2, 16, 10);
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * TAU;
      add('ball', b, M.steel(), [Math.cos(a) * 1.28, Math.sin(a) * 1.28, -3.36], -62, {
        turn: 'rotorball',
        more: { orbit: [1.28, a] },
      });
    }
    add('screw', turnover(screw(0.62, 0.32, 0.36, 1.2)), M.blue(), [0, 0, -3.7], -73.5);
  }
}
export function body(add) {
  /* case */
  const holder = plate(round(17.3, 140), [round(15.55, 130)], -1.6, 1.4, 0.14);
  add('holder', holder, M.brushed(), [0, 0, 0], -58);
  for (const a of [150, -30]) {
    const p = P2(16.0, a),
      g = plate(
        [
          [-1.3, -0.6],
          [1.1, -0.6],
          [1.5, 0],
          [1.1, 0.6],
          [-1.3, 0.6],
        ],
        [round(0.3, 16)],
        0,
        0.22,
        0.05,
      );
    g.rotateZ(((a + 180) / 180) * Math.PI);
    add('clamp', g, M.straight(), [...p, -1.95], -61);
    add('screw', turnover(screw(0.5, 0.3, 0.28, 1.0)), M.blue(), [...p, -1.98], -63.5);
  }
  {
    const ring = spin(
        [
          [17.65, -3.2],
          [20.3, -3.2],
          [20.6, -2.9],
          [20.6, 3.6],
          [20.25, 3.98],
          [17.65, 3.98],
          [17.65, -3.2],
        ],
        160,
      ),
      lug = plate(
        [
          [14.5, 3.4],
          [18.5, 3.5],
          [21.5, 2.9],
          [24.0, 1.1],
          [25.6, -1.6],
          [26.0, -4.1],
          [25.0, -4.5],
          [22.6, -3.6],
          [19.5, -3.1],
          [14.5, -3.0],
        ],
        [round(0.36, 16, 23.9, -2.2)],
        -1.45,
        1.45,
        0.32,
        0.5,
      ),
      L = [];
    for (const sx of [-1, 1])
      for (const sy of [-1, 1]) {
        const g = lug.clone();
        g.applyMatrix4(new T.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1));
        if (sy < 0) g.rotateZ(Math.PI);
        g.translate(sx * 11.55, 0, 0);
        L.push(g);
      }
    add('case', [ring, ...L], M.casing(), [0, 0, 0], -78, { more: { hold: true } });
  }
  add(
    'stem',
    alongX(
      spin(
        [
          [0, 4.6],
          [0.22, 4.6],
          [0.3, 5],
          [0.3, 12],
          [0.42, 12.1],
          [0.42, 13],
          [0.3, 13.1],
          [0.3, 21.6],
          [0, 21.6],
        ].map(([r, z]) => [r, z]),
        20,
      ),
    ),
    M.steel(),
    [0, 0, 0],
    0,
    { out: [16, 0], more: { front: false } },
  );
  add('slide', alongX(plate(teeth(16, 0.11), [round(0.34, 18)], 6.2, 7.4, 0.05)), M.steel(), [0, 0, 0], 0, {
    out: [9, 0],
    more: { front: false },
  });
  add('slide', alongX(plate(teeth(16, 0.13), [round(0.34, 18)], 8.0, 9.0, 0.05)), M.steel(), [0, 0, 0], 0, {
    out: [12.5, 0],
    more: { front: false },
  });
  {
    const k = [];
    for (let i = 0; i < 36; i++)
      for (const [r, a] of [
        [2.55, -0.32],
        [2.9, -0.18],
        [2.9, 0.18],
        [2.55, 0.32],
      ]) {
        const t = ((i + a) / 36) * TAU;
        k.push([Math.cos(t) * r, Math.sin(t) * r]);
      }
    add(
      'crown',
      [
        alongX(plate(k, [], 21.4, 24.4, 0.28, 0.5)),
        alongX(
          spin(
            [
              [0, 20.4],
              [1.4, 20.4],
              [1.4, 21.4],
              [0, 21.4],
            ],
            30,
          ),
        ),
        alongX(
          spin(
            [
              [2.35, 24.3],
              [2.1, 24.7],
              [1.2, 24.95],
              [0, 25.0],
            ],
            48,
          ),
        ),
      ],
      M.steel(),
      [0, 0, 0],
      0,
      { out: [24, 0], more: { front: false } },
    );
  }
}
export function back(add, S) {
  /* the back, with words cut into it */
  const engraved = printed(S, S, (c, w) => {
      c.fillStyle = '#fff';
      c.fillRect(0, 0, w, w);
      const k = w / 40;
      c.translate(w / 2, w / 2);
      c.scale(-1, 1);
      c.fillStyle = '#1c1e22';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const round_ = (s, r, a0, size, flip, sp) => {
        c.font = font(size * k, 500);
        const long = [...s].reduce((a, q) => a + c.measureText(q).width + sp * k, 0) / (r * k);
        if (long > 1.9) {
          size *= 1.9 / long;
          sp *= 1.9 / long;
          c.font = font(size * k, 500);
        }
        const W = [...s].map((q) => c.measureText(q).width + sp * k),
          tot = W.reduce((a, b) => a + b, 0) / (r * k);
        let a = a0 - (tot / 2) * (flip ? -1 : 1);
        [...s].forEach((q, i) => {
          const h = (W[i] / 2 / (r * k)) * (flip ? -1 : 1);
          a += h;
          c.save();
          c.rotate(a);
          c.translate(0, -r * k);
          if (flip) c.rotate(Math.PI);
          c.fillText(q, 0, 0);
          c.restore();
          a += h;
        });
      };
      round_(words.name, 16.4, 0, 1.75, false, 0.16);
      round_(words.studio.name, 16.4, Math.PI, 1.35, true, 0.14);
      c.strokeStyle = '#3a3d44';
      c.lineWidth = 0.06 * k;
      c.beginPath();
      c.arc(0, 0, 14.75 * k, 0, TAU);
      c.stroke();
    }),
    notch = Array.from({ length: 6 }, (_, i) => round(0.62, 24, ...P2(18.6, i * 60 + 30)));
  add('gasket', at(new T.TorusGeometry(17.2, 0.16, 10, 120)), M.rubber(), [0, 0, -3.5], -88);
  add(
    'back',
    [plate(round(20.0, 160), [round(14.0, 120), ...notch], -4.7, -3.3, 0.22)],
    finish('back', { color: [0.86, 0.865, 0.88], rough: 0.14, fin: 2, map: engraved }),
    [0, 0, 0],
    -96,
  );
  add('window', plate(round(14.0, 110), [], -4.55, -4.05, 0.12), glass(0.45, 14), [0, 0, 0], -103, {
    shadow: false,
    more: { glass: true },
  });
  for (let i = 0; i < 6; i++)
    add('screw', turnover(screw(0.58, 0.34, 0.32, 1.3)), M.steel(), [...P2(18.6, i * 60 + 30), -4.5], -109, {
      more: { backscrew: true },
    });
}
