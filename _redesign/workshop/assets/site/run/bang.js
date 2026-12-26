/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bomb. Botch lights it and throws it off the edge; Fetch, being Fetch, brings it back. Then nothing weighs anything for a while.
import { blast } from '../place/blast.js';
import { P } from '../art/paints.js';
import { clamp, ease, mix } from '../art/sheet.js';
import { noise } from './page.js';

const KEY = {
  k: [P.ink, 1.5],
  K: [P.ink, 3.4],
  w: [P.metal, 6],
  e: [P.glow, 6],
  t: [P.tile, 5],
  r: [P.wood, 6],
  g: [P.metal, 3.6],
};
const BOMB = [
  '....rr...',
  '...r.....',
  '..ggg....',
  '.kkkkkk..',
  'kKwkkkkk.',
  'kwkkkkkkk',
  'kkekkekkk',
  'kkekkekkk',
  'kkkkkkkkk',
  '.kkkkkkk.',
  '..kkkkk..',
];
export const TIMES = { thrown: 0.55, gone: 1.35, back: 2.15, over: 3, loose: 6.6, done: 8.4 };

const IN_FRONT = TIMES.over + 0.22;

export function bomb(sheet, x, y, { spark = 0, by = 0, look = 0 } = {}) {
  const [u, v] = [Math.round(x) - 4, Math.round(y) - 10];
  sheet.stamp(u, v, look ? BOMB.map((r) => r.replace(/e/g, 'k')) : BOMB, KEY, { by });
  if (!spark) return;
  for (let k = 0; k < 7; k++) {
    const a = k * 0.9 + spark * 21;
    const r = 1.5 + ((k * 7 + Math.floor(spark * 24)) % 4);
    sheet.put(u + 7 + Math.cos(a) * r, v - 1 + Math.sin(a) * r, k % 2 ? P.lamp : P.glow, 6.6);
  }
  sheet.box(u + 6, v - 1, 2, 2, P.lamp, 7);
}

export class Bang {
  constructor(scene) {
    this.scene = scene;
    this.t = 0;
    this.loose = false;
    this.said = new Set();
    noise('fuse');
  }

  once(name, at, fn) {
    if (this.t < at || this.said.has(name)) return;
    this.said.add(name);
    fn();
  }

  // where the bomb is, and what the two are doing about it
  step(dt) {
    this.t += dt;
    const { t, scene } = this;
    const { w, botch, fetch } = scene;
    const edge = w.x[1] + (w.tall ? 6 : Math.round(w.W * 0.42) + 2);
    const ground = w.ground + 9;
    if (!this.home) [this.home, this.sat] = [botch.x, fetch.x];
    const throwT = clamp((t - TIMES.thrown) / (TIMES.gone - TIMES.thrown));
    const hand = [botch.x - 9, botch.y - 26];
    const far = [edge - 34, ground + 90];
    if (t < TIMES.thrown) this.at = hand;
    else if (t < TIMES.gone)
      this.at = [
        mix(hand[0], far[0], throwT),
        mix(hand[1], far[1], throwT) - Math.sin(throwT * Math.PI) * 58,
      ];
    // over the edge after it, and up again
    const go = clamp((t - 0.7) / 0.85);
    const back = clamp((t - 1.65) / (TIMES.back - 1.65));
    if (t > 0.7 && t < TIMES.back) {
      fetch.step = (t * 3) % 1;
      if (!back)
        [fetch.x, fetch.y, fetch.way] = [
          mix(this.sat, far[0], go),
          ground + (go > 0.5 ? ((go - 0.5) * 2) ** 2 * 80 - Math.sin((go - 0.5) * 2 * Math.PI) * 14 : 0),
          -1,
        ];
      else
        [fetch.x, fetch.y, fetch.way] = [
          mix(far[0], this.home - 28, back),
          mix(ground + 80, ground, ease(back)) - Math.sin(back * Math.PI) * 74,
          1,
        ];
      if (t > 1.55) this.at = [fetch.x + fetch.way * 13, fetch.y - 7];
    } else if (t >= TIMES.back && t < TIMES.over) {
      [fetch.step, fetch.y] = [null, ground];
      this.at = [fetch.x + 14, fetch.y - 6];
    }
    this.once('throw', TIMES.thrown, () => noise('throw'));
    this.once('leap', 0.7, () => noise('bark'));
    this.once('back', TIMES.back, () => noise('bark'));
    this.once('bang', TIMES.over, () => {
      noise('bang');
      this.loose = true;
      this.at = null;
      this.fire = [Math.round(fetch.x + 14), ground - 8];
      scene.wave = { x: fetch.x + 14, y: ground - 8, t: 0 };
    });
    this.once('settle', TIMES.loose, () => {
      noise('settle');
      this.loose = false;
      scene.s.long = true;
    });
    // up they go, and down again
    const up =
      t < TIMES.over
        ? 0
        : t < TIMES.loose
          ? ease(clamp((t - TIMES.over) / 1.4))
          : 1 - ease(clamp((t - TIMES.loose) / 1.3));
    this.up = up;
    if (t >= TIMES.over) {
      [botch.x, fetch.x] = [mix(this.home, this.home - 14, up), mix(this.home - 28, this.home + 34, up)];
      [botch.y, fetch.y] = [
        ground - up * (44 + Math.sin(t * 1.4) * 7),
        ground - up * (62 + Math.sin(t * 1.1 + 2) * 9),
      ];
      botch.step = fetch.step = null;
      [botch.way, fetch.way] = [-1, t < TIMES.loose ? 1 : -1];
    }
    scene.lift = up * (4 + Math.sin(t * 1.2) * 2);
    return t < TIMES.done;
  }

  poses() {
    const { t, up } = this;
    if (t < TIMES.thrown)
      return {
        botch: { left: [-8, -14], right: [6, -13], eyes: 'wide', bob: 1 },
        fetch: { sit: true, eyes: 'wide', wagging: true, wag: t * 3 },
      };
    if (t < TIMES.back)
      return {
        botch: { left: [-10, -3], right: [8, 2], eyes: t < 1.2 ? 'happy' : 'open', sway: -1 },
        fetch: { eyes: 'happy', bow: 0 },
      };
    if (t < TIMES.over)
      return {
        botch: { left: [-6, -12], right: [6, -12], eyes: 'wide', sway: Math.sin(t * 40) },
        fetch: { eyes: 'happy', wagging: true, wag: t * 3.2 },
      };
    if (up > 0.05) {
      const a = Math.sin(t * 2.2) * 4;
      return {
        botch: {
          left: [-10, -6 + a],
          right: [10, -6 - a],
          eyes: t < TIMES.over + 1 ? 'tight' : 'wide',
          sway: Math.sin(t * 1.7) * 2,
          step: (t * 0.4) % 1,
        },
        fetch: { eyes: 'happy', wagging: true, wag: t * 1.6, step: (t * 0.7) % 1, tongue: true },
      };
    }
    return {
      botch: { eyes: 'happy', right: [8, -10] },
      fetch: { sit: true, wagging: true, wag: t * 2, eyes: 'happy' },
    };
  }

  draw(sheet, t) {
    if (this.at) bomb(sheet, ...this.at, { spark: t });
    if (this.fire && this.t < IN_FRONT) blast(sheet, ...this.fire, this.t - TIMES.over);
  }

  // once the worst is over the two of them are thrown clear of the smoke
  behind(sheet) {
    if (this.fire && this.t >= IN_FRONT) blast(sheet, ...this.fire, this.t - TIMES.over);
  }
}
