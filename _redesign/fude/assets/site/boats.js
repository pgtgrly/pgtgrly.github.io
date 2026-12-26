/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Paper boats on the river, one for every post on the page. The titles are the page's own words; each boat comes to float beside its title.
import { SWELL, pigment } from './brush.js';
import { clamp, dice } from './chance.js';
import { PAPER, panel } from './farm.js';

const WATER = pigment('#2f6592');
const LAMP = pigment('#f0a43a');

// a folded boat, two long: the corners it has, and which of them each side joins
const CORNERS = {
  bow: [1, 0.52, 0],
  stern: [-1, 0.52, 0],
  keelA: [0.52, 0, 0],
  keelB: [-0.52, 0, 0],
  near: [0, 0.3, 0.42],
  back: [0, 0.3, -0.42],
  peak: [0, 1.02, 0],
  sailA: [0.46, 0.42, 0.04],
  sailB: [-0.46, 0.42, 0.04],
};
const SIDES = [
  ['sailB', 'peak', 'peak', 'sailA', 0.42],
  ['stern', 'near', 'keelB', 'keelB', 0.12],
  ['near', 'bow', 'keelA', 'keelA', 0.02],
  ['near', 'keelA', 'keelB', 'near', 0.07],
  ['stern', 'back', 'keelB', 'keelB', 0.5],
  ['back', 'bow', 'keelA', 'keelA', 0.5],
];
const FOLDS = [
  ['stern', 'near', 0.05],
  ['near', 'bow', 0.05],
  ['stern', 'keelB', 0.06],
  ['bow', 'keelA', 0.075],
  ['keelB', 'keelA', 0.07],
  ['near', 'keelA', 0.026],
  ['near', 'keelB', 0.026],
  ['sailB', 'peak', 0.045],
  ['peak', 'sailA', 0.06],
  ['peak', 'near', 0.022],
];

export class Boats {
  constructor(items) {
    this.items = items;
    this.ferry = { at: null, size: 1, push: 0, lit: 0, seed: 40 };
    this.boats = items.map((el, i) => ({ el, at: null, size: 1, push: 0, lit: 0, seed: 3 + i * 7, yaw: 0 }));
    for (const b of this.boats) {
      const lit = (on) => () => ((b.want = on), on && (b.push = 1), this.touched?.());
      b.el.addEventListener('pointerenter', lit(1));
      b.el.addEventListener('pointerleave', lit(0));
      b.el.addEventListener('focusin', lit(1));
      b.el.addEventListener('focusout', lit(0));
    }
  }
  // where every boat has to float so that, seen from this stop, it lies beside its title. river: how high the water stands.
  // hold: the box that fills the window while the visitor is here; loose: it is longer than the window and scrolls. wet: whether there is water at x, z. Botch and Fetch have a boat of their own, in the corner that is left over
  place(view, unit, river, hold, loose, wet) {
    const box = hold.getBoundingClientRect();
    const from = { left: 0, top: loose ? 0 : box.top, width: innerWidth, height: innerHeight };
    const small = from.width < 700;
    const float = (b, x, y, wide) => {
      const ray = view.ray(x * unit, y * unit);
      b.at = null;
      if (ray[1] > -0.01) return;
      const k = (river - view.at[1]) / ray[1];
      b.at = [view.at[0] + ray[0] * k, river, view.at[2] + ray[2] * k];
      // a title at the edge of the river: the boat stays on the water
      const shore = [0, 1, -1, 2, -2, 3, -3, 4, 5, 6].find((dx) => wet(b.at[0] + dx, b.at[2]));
      if (shore === undefined) return void (b.at = null);
      b.at[0] += shore;
      // seen from here every boat is nearly the same size; the ones further off are a little smaller
      b.size = ((k * unit) / view.focal) * wide * clamp((38 / k) ** 0.3, 0.75, 1.15);
    };
    for (const b of this.boats) {
      const box = b.el.getBoundingClientRect();
      if (box.width)
        float(
          b,
          box.left - from.left - (small ? 34 : 66),
          box.top - from.top + Math.min(box.height * 0.5, 34) + (small ? 12 : 20),
          small ? 27 : 47,
        );
      else b.at = null;
    }
    float(
      this.ferry,
      from.width * (small ? 0.72 : 0.74),
      from.height * (small ? 0.95 : 0.9),
      small ? 74 : 142,
    );
  }
  tick(dt, gust) {
    for (const b of [...this.boats, this.ferry]) {
      b.lit += ((b.want ?? 0) - b.lit) * (1 - Math.exp(-dt * 5));
      b.push = Math.max(b.push * Math.exp(-dt * 1.1), Math.min(1.5, gust * 4));
    }
  }
  draw(pad, solid, t) {
    for (const [i, b] of [...this.boats, this.ferry].entries()) {
      if (!b.at) continue;
      const roll = dice(b.seed);
      const s = b.size;
      const swing = t * 0.9 + b.seed;
      const yaw = 0.5 + Math.sin(b.seed * 2.3) * 0.35 + Math.sin(swing * 0.4) * 0.12;
      const lean = Math.sin(swing) * (0.06 + 0.2 * b.push);
      const [cy, sy, cl, sl] = [Math.cos(yaw), Math.sin(yaw), Math.cos(lean), Math.sin(lean)];
      const up = Math.sin(swing * 1.3) * 0.05 * s;
      const drift = Math.sin(swing * 0.33) * 0.18 * s;
      b.deck = [b.at[0] + drift, b.at[1] + up + 0.26 * s, b.at[2]];
      const P = ([x, y, z], press = 1) => {
        const [a, c] = [x * cl - y * sl, x * sl + y * cl];
        return [
          b.at[0] + drift + (a * cy + z * sy) * s,
          b.at[1] + up + c * s,
          b.at[2] + (-a * sy + z * cy) * s,
          press,
        ];
      };
      const at = [b.at[0], b.at[2]];
      const crewed = b === this.ferry; // no sail there: they would sit behind it
      for (const [k, [p, q, r, u, shade]] of SIDES.entries())
        if (!crewed || k)
          panel(
            solid,
            [p, q, r, u].map((n) => P(CORNERS[n]).slice(0, 3)),
            PAPER,
            (i * 7 + k + 90) / 255,
            shade,
            b.at,
          );
      for (const [p, q, w] of FOLDS)
        if (!crewed || !`${p}${q}`.match(/sail|peak/))
          pad.put([P(CORNERS[p]), P(CORNERS[q], 0.8)], {
            at,
            w: w * s,
            tone: 1.5,
            load: 1.2,
            asleep: 1,
            short: true,
            seed: roll(),
          });
      // rings on the water round it, and a small lamp that is lit for whoever points at it
      for (let n = 0; n < 5; n++) {
        const k = (n / 5 + t * 0.12) % 1;
        const side = n % 2 ? 1 : -1;
        const r = s * (0.9 + k * 1.1);
        const arc = [-0.7, -0.35, 0, 0.35, 0.7].map((a) => [
          b.at[0] + drift + Math.cos(a) * r * side,
          b.at[1] + 0.04,
          b.at[2] + Math.sin(a) * r * 0.75 + s * 0.1,
        ]);
        pad.put(arc, {
          at,
          w: 0.03 * s * (1 - k * 0.6),
          kind: SWELL,
          dye: WATER,
          tone: 1.2 * (1 - k),
          load: 0.95,
          short: true,
          seed: roll(),
        });
      }
      if (b.lit > 0.03) {
        const lamp = P([0.72, 0.62, 0]);
        pad.put([lamp, [lamp[0], lamp[1] + 0.3 * s, lamp[2]]], {
          at,
          w: 0.17 * s * b.lit,
          kind: SWELL,
          dye: LAMP,
          tone: 1.3,
          load: 1.5,
          asleep: 1,
          short: true,
          seed: 0.4,
        });
        pad.put(
          [
            [lamp[0] - 0.13 * s, lamp[1], lamp[2]],
            [lamp[0], lamp[1] + 0.34 * s, lamp[2]],
            [lamp[0] + 0.13 * s, lamp[1], lamp[2]],
          ],
          { at, w: 0.03 * s * b.lit, tone: 1.4, asleep: 1, short: true, seed: 0.7 },
        );
      }
    }
  }
}
