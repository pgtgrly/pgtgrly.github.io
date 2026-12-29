/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A voyage over five seas of spores. The page scrolls the ship on; a tap lets a drop of water fall.
import { dwell } from './dwell.js';
import * as T from './kit/three.min.js';
import { start } from './kit/world.js';
import { clamp, mix, smooth, TAU } from './kit/shape.js';
import { V, mesh, sheet } from './kit/geo.js';
import { motes } from './kit/nature.js';
import { Sea, GAP, lin } from './sea.js';
import { Sky } from './sky.js';
import { light as lighter } from './lite.js';
import { Sprout, living, word } from './vines.js';
import { Ship, cloth } from './ship.js';
import { anchor } from './signal.js';
import { Answers, Runs, pod } from './grow.js';
import { Sound } from './sound/sound.js';
import { plan as tune } from './tune.js';
import { apps } from './apps.js';
import { speller, tiles } from './speller.js';

const F = Math.floor,
  $ = (s) => document.querySelector(s),
  pinned = /[?&]u=/.test(location.search),
  tall = innerWidth < innerHeight * 0.9;
// each sea: where its moon hangs [degrees across, up, half as wide as], what the moon is lit by, and what it draws up out of the sea. The camera goes with the ship
const wide = {
  moon: [
    [11.2, 4.5, 5.1],
    [18.5, 13.2, 6.2],
    [20, 12, 6.4],
    [-14, 20, 6.5],
    [15, 11.5, 8.4],
  ],
  yaw: [0.42, 0.22, 0, 0, 0],
  ox: [1.5, 19, 0, 0, -8],
  oz: [15, -46, 0, 0, -17],
  big: [1.3, 1.2, 1.45, 0.8, 0.95],
  ride: [0, 0.3, 1, 1, 0.5],
  win: [240, 230, 200, 200, 230],
  ahead: [101, 90, 74, 60, 90],
  P: { y: 15.7, z: -26, h: 16.2 },
  G: { x: 10.4, y: 2.9 },
  hill: [0, -27, 17.4, 23, 26, 74],
  cull: [150, 190],
  keys: [
    [0, [27, 20, 104], [27, 15.4, 0], 30, 0.08, 1.0, 50],
    [0.5, [4, 17, 58], [6, 6, 0], 34, 0.25, 1, 40],
    [1, [16.5, 9, 44], [16.5, 10.4, 0], 32, 0.25, 1, 34],
    [1.5, [0, 22, 46], [4, 3, 0], 36, 0.25, 1, 34],
    [2, [2.3, 8.2, 24], [2.3, 8.3, 0], 31, 0.13, 1, 17],
    [2.5, [-8, 17, 38], [0, 5, 0], 36, 0.25, 1, 26],
    [3, [-6.5, 8.2, 1.58], [-6.5, 3.84, 0], 31, 0.12, 1, 9],
    [3.5, [-15, 16, 40], [0, 6, 0], 36, 0.25, 1, 34],
    [4, [10, 6.4, 44], [10, 8.9, 0], 32, 0.1, 1, 34],
  ],
  lamps: [
    [5.0, 6.3, 1.5],
    [16.4, 14.6, 0],
    [28.0, 7.0, 1.5],
  ],
  lampS: 5.2,
  flags: [
    [11.6, 9.3],
    [20.2, 10.2],
    [12.6, 4.6],
    [21.2, 5.4],
  ],
  flag: [6.6, 2.9],
};
const high = {
  ...wide,
  moon: [
    [2.4, 6.5, 3.5],
    [-6, 17, 5.2],
    [9, 20, 5],
    [-8, 20, 5],
    [5, 15, 6],
  ],
  ox: [20.8, 4, 0, 0, 0],
  oz: [122, -60, 0, 0, -20],
  big: [1.3, 1.2, 1.45, 0.8, 0.5],
  win: [350, 230, 200, 200, 230],
  ahead: [285, 90, 74, 60, 90],
  P: { y: 29.2, z: -26, h: 13.6 },
  G: { x: 0, y: 5.4 },
  hill: [0, -27, 30, 25, 28, 90],
  cull: [150, 330],
  keys: [
    [0, [27, 26, 104], [27, 21.5, 0], 30, 0.03, 1.0, 50],
    [0.5, [4, 17, 58], [6, 6, 0], 34, 0.25, 1, 40],
    [1, [8, 11, 28], [8, 17.2, 0], 32, 0.25, 1, 26],
    [1.5, [0, 22, 46], [4, 3, 0], 36, 0.25, 1, 34],
    [2, [-0.5, 7.75, 16.5], [-0.5, 7.75, 1], 32, 0.2, 1, 13],
    [2.5, [-8, 17, 38], [0, 5, 0], 36, 0.25, 1, 26],
    [3, [-6.5, 10.0, 1.38], [-6.5, 3.84, 0], 22, 0.25, 1, 8],
    [3.5, [-15, 16, 40], [0, 6, 0], 36, 0.25, 1, 34],
    [4, [0, 9, 30], [0, 12, 0], 32, 0.25, 1, 30],
  ],
  lamps: [
    [6.6, 15.9, 0],
    [9.4, 10.1, 0],
    [6.1, 4.5, 0],
  ],
  lampS: 3.7,
  flags: [
    [-5.6, 5.0],
    [0.3, 5.5],
    [-5.4, 1.9],
    [0.5, 2.3],
  ],
  flag: [4.9, 2.3],
};
const LAY = tall ? high : wide,
  BODY = [
    [2.3, 2.1, 1.75],
    [2.7, 2.0, 1.2],
    [2.2, 1.95, 1.9],
    [1.25, 1.4, 1.9],
    [2.1, 2.05, 2.0],
  ],
  UP = [
    [0.1, 0.52, 0.32],
    [0.75, 0.36, 0.06],
    [0.6, 0.26, 0.3],
    [0.14, 0.15, 0.55],
    [0.42, 0.52, 0.6],
  ],
  PULL = [
    [0.3, 1.0, 0.58, 1],
    [1.5, 0.85, 0.26, 0.9],
    [1.25, 0.62, 0.62, 0.85],
    [0.3, 0.34, 0.95, 0.8],
    [1.0, 1.08, 1.1, 0.85],
  ],
  RAD = Math.PI / 180;

/* words that lie on something: the element is bent to the four corners of a place in the scene */
const pins = {};
function pin(name, em, corners, stop, near = 0.5) {
  const el = $(`[data-pin="${name}"]`);
  if (el) pins[name] = { el, em, corners, stop, near, w: 0 };
}
const slim = (w) => w.narrow && innerWidth < 600; // a phone held upright: the word stands high and the ship sails under it
const fades = [
  ['.bio', 0],
  ['.talks .manifest', 1],
  ['.end .manifest', 4],
].map(([q, n]) => ({ el: $(q), n }));
// Ink walks with the paper. Outside the shot it stays in the keyboard
// path, clipped until focus calls the ship to the corresponding stop.
const P4 = Array.from({ length: 4 }, () => V());
const fold = (p, o) => {
  if (p.o === o) return;
  p.o = o;
  p.el.style.opacity = o;
  p.el.toggleAttribute('data-reef', !o);
};
const wipe = (p) => {
  const s = p.el.style;
  s.removeProperty('transform');
  s.removeProperty('width');
  s.removeProperty('height');
  s.removeProperty('left');
  s.removeProperty('top');
  s.removeProperty('font-size');
  p.w = 0;
};
function rig(w) {
  if (w.band) return;
  const W = w.W,
    H = Math.min(w.H, innerHeight);
  // The ship keeps the hull and sails it was built with, even on rotation.
  // Unroll a log beside it when its paper has become too small to read.
  w.side = W >= H && (H < 665 || W / H < 1.26 || tall);
  w.fold = W < H && (!tall || H < 636 || W < 340 || W / H > 0.68);
  w.level = w.side || w.fold || W <= 1060 || H < 790 || matchMedia('(pointer:coarse)').matches;
  if (w.folded) w.folded.value = w.side || w.fold ? 1 : 0;
  document.body.dataset.rig = w.side ? 'side' : w.fold ? 'roll' : 'full';
  for (const p of Object.values(pins)) wipe(p);
}
function lay(w, u) {
  for (const f of fades) if (f.el) fold(f, smooth(0.4, 0.22, Math.abs(u - f.n)));
  for (const k in pins) {
    const p = pins[k],
      d = Math.abs(u - p.stop),
      lettering = k === 'sail' || k === 'chart';
    if (w.side || w.fold) {
      fold(p, lettering ? smooth(0.38, 0.17, d) : 1);
      continue;
    }
    if (d >= p.near || (d > 0.08 && (k === 'sail' || k.startsWith('lamp')))) {
      fold(p, 0);
      continue;
    }
    const c = p.corners();
    let ok = 1;
    c.forEach((v, i) => {
      P4[i].copy(v).project(w.cam);
      if (P4[i].z > 1) ok = 0;
      P4[i].x = (P4[i].x * 0.5 + 0.5) * w.W;
      P4[i].y = (0.5 - P4[i].y * 0.5) * w.H;
    });
    // Only make the projected links live when their complete paper surface is in view.
    const outside = P4.some((v) => v.x < 1 || v.x > w.W - 1 || v.y < 1 || v.y > w.H - 1);
    if (!ok || (outside && d > 0.005)) {
      fold(p, 0);
      continue;
    }
    fold(p, smooth(p.near, p.near * 0.55, d));
    const [a, b, e, f] = P4,
      tw = (Math.hypot(b.x - a.x, b.y - a.y) + Math.hypot(e.x - f.x, e.y - f.y)) / 2;
    // Keep text as native, untransformed glyphs on compact glass. Fractional
    // 3D scaling and the rocking lanterns otherwise blur on high-DPI phones.
    if (w.level) {
      // Let the text breathe before the lower batten. Projecting the
      // precise cap heights crops the bottom of native-height buttons.
      const width = Math.round(Math.min(w.W - 12, tw * (k === 'sail' ? 0.953 : 1))),
        height = Math.round(((f.y + e.y - a.y - b.y) / 2) * (lettering ? 1.105 : 1)),
        left = Math.round(clamp((a.x + b.x + e.x + f.x) / 4 - width / 2, 6, w.W - width - 6)),
        top = Math.round((a.y + b.y + e.y + f.y) / 4 - height / 2);
      if (p.w !== width || p.h !== height) {
        p.w = width;
        p.h = height;
        p.el.style.width = width + 'px';
        p.el.style.height = Math.max(46, height) + 'px';
        p.el.style.fontSize = Math.max(lettering ? 14 : 0, Math.floor(width / p.em)) + 'px';
      }
      if (left !== p.x || top !== p.y || !p.el.style.left) {
        p.x = left;
        p.y = top;
        p.el.style.left = left + 'px';
        p.el.style.top = top + 'px';
      }
      continue;
    }
    if (!p.w || Math.abs(tw / p.w - 1) > (k === 'sail' ? 0.025 : 0.04)) {
      p.w = tw;
      p.h = (tw * c[1].distanceTo(c[2])) / c[0].distanceTo(c[1]);
      p.el.style.width = p.w + 'px';
      p.el.style.height = p.h + 'px';
      p.el.style.fontSize = Math.max(lettering ? 14 : 0, p.w / p.em) + 'px';
    }
    const W = p.w,
      H = p.h,
      sx = a.x - b.x + e.x - f.x,
      sy = a.y - b.y + e.y - f.y,
      x1 = b.x - e.x,
      x2 = f.x - e.x,
      y1 = b.y - e.y,
      y2 = f.y - e.y,
      q = x1 * y2 - x2 * y1,
      g = (sx * y2 - x2 * sy) / q,
      h = (x1 * sy - sx * y1) / q,
      m = [
        (b.x - a.x + g * b.x) / W,
        (b.y - a.y + g * b.y) / W,
        0,
        g / W,
        (f.x - a.x + h * f.x) / H,
        (f.y - a.y + h * f.y) / H,
        0,
        h / H,
        0,
        0,
        1,
        0,
        a.x,
        a.y,
        0,
        1,
      ];
    p.el.style.transform = `matrix3d(${m.map((v) => +v.toPrecision(7)).join()})`;
  }
}

const sound = new Sound(tune);
const plan = {
  at: (u) => dwell(Math.min(4, u), 0.3),
  sway: 0,
  offset(w, u, _portrait, shift, lift) {
    if (w.side) {
      const deck = smooth(1.5, 1.91, u) * smooth(2.48, 2.09, u);
      return [mix(0.196, tall ? 0.222 : 0.144, deck), mix(0.035, tall ? -0.055 : 0.025, deck)];
    }
    if (w.fold) {
      const deck = smooth(1.52, 1.93, u) * smooth(2.46, 2.1, u);
      return [tall ? 0 : -0.08 * deck, mix(0, (tall ? 0.052 : 0.296) - lift, deck)];
    }
    // The loft is 6 metres above the centre of the sail and a little
    // closer to the lens. Keep a clear strip of sky over the signal too.
    const loose = tall && !w.band ? smooth(0.43, 0.12, Math.abs(u - 2)) : 0;
    const paper = Math.min((0.84 * w.W) / w.H, 0.51);
    const free = mix(0.056, Math.min(0.056, 0.5 - paper * 1.11), loose);
    return [0, -(lift - free) * smooth(1.45, 1.95, u) * smooth(3.52, 3.05, u)];
  },
  fov(w, base, u) {
    if (w.side) {
      const factor = smooth(0.51, 0.04, Math.abs(u - 2));
      return mix(base, tall ? 49 : 38, factor);
    }
    if (!tall || w.band) return base;
    const onSail = smooth(0.38, 0.05, Math.abs(u - 2)),
      onChart = smooth(0.38, 0.05, Math.abs(u - 3));
    const width = w.fold ? Math.min(0.83 * w.W, 0.393 * w.H) : Math.min(0.84 * w.W, 0.51 * w.H);
    const fit = (metres, distance) => (360 / Math.PI) * Math.atan((metres * w.H) / (2 * width * distance));
    return mix(mix(base, fit(5.9, 15.5), onSail), fit(1.488, 6.3), onChart);
  },
  near: 0.3,
  far: 3400,
  seed: 4,
  shadow: innerWidth < 600 ? 1024 : 2048,
  sky: {},
  shift: 0,
  settle: 34,
  routes: [{ keys: LAY.keys }],
  light: [
    [
      0,
      {
        sun: [222, 11],
        sunC: [1, 0.82, 0.58],
        sunI: 11,
        zen: [0.01, 0.072, 0.25],
        hor: [0.46, 0.64, 0.66],
        low: [0.06, 0.4, 0.24],
        sharp: 9,
        disc: [16, 11, 6],
        glow: [0.55, 0.33, 0.11],
        cloudC: [2.3, 1.85, 1.35],
        cloudD: [0.3, 0.44, 0.6],
        env: 0.8,
        fog: [0.4, 0.6, 0.54, tall ? 0.0006 : 0.001],
        fogBase: 0,
        fogFall: 0.06,
        fogSun: 0.5,
        fogSky: 1,
        sunFog: [1.1, 0.82, 0.46],
        ao: [1.4, 0.8, 160],
        rays: 0,
        sat: 1.12,
        vignette: 0.5,
        bloom: 0.8,
        grain: 0.02,
      },
    ],
    [
      1,
      {
        sun: [205, 9],
        sunC: [1, 0.66, 0.34],
        sunI: 9,
        zen: [0.07, 0.15, 0.34],
        hor: [0.95, 0.54, 0.22],
        low: [0.62, 0.3, 0.06],
        sharp: 5,
        disc: [18, 10, 4],
        glow: [0.75, 0.32, 0.06],
        cloudC: [2.6, 1.5, 0.7],
        cloudD: [0.5, 0.34, 0.4],
        fog: [0.8, 0.46, 0.18, 0.0012],
        sunFog: [1.3, 0.7, 0.25],
      },
    ],
    [
      2,
      {
        sun: [238, 15],
        sunC: [1, 0.84, 0.66],
        sunI: 10,
        zen: [0.022, 0.24, 0.48],
        hor: [0.5, 0.72, 0.76],
        low: [0.5, 0.2, 0.26],
        sharp: 6,
        disc: [16, 12, 8],
        glow: [0.3, 0.24, 0.16],
        cloudC: [2.1, 1.85, 1.65],
        cloudD: [0.36, 0.48, 0.62],
        fog: [0.62, 0.56, 0.6, 0.0011],
        sunFog: [1, 0.85, 0.7],
      },
    ],
    [
      3,
      {
        sun: [196, 22],
        sunC: [0.58, 0.7, 1],
        sunI: 2.4,
        zen: [0.01, 0.015, 0.06],
        hor: [0.05, 0.07, 0.2],
        low: [0.03, 0.03, 0.14],
        sharp: 5,
        disc: [0, 0, 0],
        glow: [0.02, 0.03, 0.08],
        stars: 1,
        cloudC: [0.34, 0.42, 0.72],
        cloudD: [0.03, 0.04, 0.11],
        fog: [0.06, 0.08, 0.22, 0.0012],
        sunFog: [0.14, 0.18, 0.42],
        env: 0.7,
        lamp: 15,
      },
    ],
    [
      4,
      {
        sun: [236, 11],
        sunC: [1, 0.8, 0.62],
        sunI: 8,
        zen: [0.045, 0.2, 0.48],
        hor: [0.66, 0.74, 0.8],
        low: [0.5, 0.6, 0.66],
        sharp: 6,
        disc: [18, 13, 8],
        glow: [0.45, 0.28, 0.14],
        stars: 0,
        cloudC: [2.3, 1.85, 1.5],
        cloudD: [0.42, 0.52, 0.7],
        fog: [0.66, 0.74, 0.82, 0.001],
        sunFog: [1.2, 0.95, 0.72],
        env: 0.85,
        lamp: 0,
      },
    ],
  ],
  title: (w) =>
    w.band
      ? { w: w.word ? 58 : 34, h: w.word && slim(w) ? 46 : 20 }
      : w.side
        ? { w: 130, h: 58 }
        : { w: tall ? 74 : 72, h: tall ? 46 : 34 },
  band: { u: 0, pos: [0, 6.2, 84], look: [0, 8.2, 0], fov: 16 },
  above: (x, z, u) => ((u > 2.6 && u < 3.4) || !SEA ? -99 : SEA.at(x, z) + 3.2),
  *build(w) {
    const few = w.look.low || (w.soft && !pinned) || /[?&]lite/.test(location.search),
      sky = (w.sky = new Sky(w, { tall, few })),
      sunAt = (i) => {
        const [a, e] = this.light[i][1].sun;
        return new T.Vector3(
          Math.sin(a * RAD) * Math.cos(e * RAD),
          Math.sin(e * RAD),
          Math.cos(a * RAD) * Math.cos(e * RAD),
        );
      };
    w.few = few;
    if (few) {
      lighter(w);
      // The boat already starts afloat. Let it sit in the swell without
      // winding through a second of wave simulations on a quiet phone.
      this.settle = 6;
    }
    yield;
    yield* sky.make(0, sunAt(0));
    yield;
    const sea = (SEA = w.sea = new Sea(w, { sky, lite: few })),
      ship = (w.ship = new Ship(w));
    ship.hull.material.envMapIntensity = 2.5;
    w.pre.push(() => sea.prepare());
    yield;
    if (w.band) {
      if (w.word) {
        const s = new Sprout(11),
          U = { value: 0 },
          lv = living(w, { uniforms: { uGrow: U }, sway: 0.5, key: 'name' });
        w.uGrow = U;
        word(s, w.word, {
          y: slim(w) ? 16.5 : 2.6,
          h: 13,
          leaves: w.phone ? 130 : 170,
          wide: slim(w) ? 0.076 : 0.1,
          gap: slim(w) ? 0.3 : 0.24,
          foot: 1,
          t0: 0.1,
          t1: 0.8,
          floor: -2.5,
        });
        const o = mesh(s.geometry(), lv.m);
        o.customDepthMaterial = lv.d;
        o.frustumCulled = false;
        w.scene.add(o);
      } else w.uGrow = { value: 0 };
      yield;
      w.grow = new Answers(w, sea, ship);
      yield 'open';
      yield 9;
      return;
    }
    const s = new Sprout(11),
      h = 13,
      ty = tall ? 1.8 : 1,
      U = (w.uGrow = { value: 0 }),
      n = few ? 84 : w.phone ? 150 : 180,
      fat = tall ? 0.088 : 0.098,
      { P: p1, G: g1 } = LAY,
      A1 = word(s, 'PRANAV', {
        x: 0,
        y: p1.y,
        z: p1.z,
        h: p1.h,
        tall: ty,
        leaves: n,
        wide: fat,
        gap: tall ? 0.27 : 0.24,
        leaf: (few ? 1.4 : 1) * (tall ? 0.86 : 1),
        bloom: 5,
        foot: 0,
        t0: 0.1,
        t1: 0.66,
        floor: p1.y - 4,
      });
    yield;
    const A2 = word(s, 'GARG', {
      ...g1,
      z: 0,
      h: tall ? 15.6 : h,
      tall: tall ? 1.42 : ty,
      leaves: n,
      wide: fat,
      gap: tall ? 0.34 : 0.24,
      leaf: (few ? 1.4 : 1) * (tall ? 0.74 : 1),
      bloom: 17,
      big: tall ? 0.8 : 1.15,
      foot: 0,
      t0: 0.1,
      t1: 0.66,
      floor: -2.5,
    });
    yield;
    sea.u.uHill.value.set(...LAY.hill.slice(0, 4));
    sea.u.uHill2.value.set(...LAY.hill.slice(4));
    {
      const f = A1.feet.map(([x, z]) => [x, z, 2.1, 1.5]),
        g = A2.feet.map(([x, z]) => [x, z, 2.3, 1.7]);
      w.piles = [
        [...f, ...g].filter(
          (q, i, a) => !a.slice(0, i).some((o) => Math.abs(o[0] - q[0]) < 3 && o[1] === q[1]),
        ),
        LAY.lamps.map(([x, , z]) => [GAP + x + 0.2, z, 1.6, 1.1]),
        [],
        [],
        LAY.flags.map(([x], i) => [GAP * 4 + x - 0.1, i > 1 ? 2 : 0, 1.7, 1.5]),
      ];
    }
    const lv = living(w, {
        head: 'uniform float uGrow;uniform vec4 uPoke;',
        uniforms: { uGrow: U, uPoke: (w.poke = { value: new T.Vector4(0, 0, 0, 0) }) },
        sway: 0.5,
        key: 'poke',
        more: 'if(aD.y>.5)k*=1.+uPoke.w*(aD.y>1.5?1.5:.8)*exp(-dot(aC.xy-uPoke.xy,aC.xy-uPoke.xy)*.035);',
      }),
      o = mesh(s.geometry(), lv.m);
    o.customDepthMaterial = lv.d;
    o.frustumCulled = false;
    const G1 = (w.word3 = w.part({ to: 1.05 }).group);
    G1.add(o);
    w.runs = new Runs(w, sea, sky, [...A1.edge, ...A2.edge], { few });
    w.part({ to: 1.05 }).group.add(w.runs.group);
    yield;
    const grow = (w.grow = new Answers(w, sea, ship));
    yield;
    w.dust = motes(w, {
      n: few ? 90 : w.phone ? 220 : 420,
      box: [60, 26, 60],
      size: [0.03, 0.1],
      fall: [-1.4, 0.12, 0],
      drift: 1.2,
      color: [1, 0.82, 0.5],
      alpha: 0.5,
      twinkle: 0.4,
    });
    // the talks, on three big lanterns; the way out, on four stiff flags held up by glass
    const big = w.part({ from: 0.3, to: 1.7 }),
      G = pod();
    w.lamps = LAY.lamps.map(([x, y, z], i) => {
      const g = new T.Group(),
        m = new T.Mesh(G, grow.paper),
        S = LAY.lampS;
      m.scale.set(S, S * 0.8, S);
      g.add(m);
      const v = new Sprout(40 + i),
        pts = [V(0, -S * 0.68, 0), V(0.3, -S - 1, 0.2), V(-0.4, -y - 0.5, 0), V(0.2, -y - 3, 0)];
      for (const [p, , t] of v.stem(pts, 0.09, 0, 0.5, { step: 0.4, sides: 6, col: new T.Color('#7a4a12') }))
        if (v.r() < 0.5)
          v.leaf(p, V(v.r() - 0.5, -0.2, v.r() - 0.3), V(0, 0.4, 1), 0.28 + v.r() * 0.3, t, {
            col: new T.Color('#a87a1c'),
          });
      g.add(
        new T.Mesh(
          v.geometry(),
          (w.stalkM ||= living(w, { life: '1.2', head: '', sway: 0.02, key: 'stalk' }).m),
        ),
      );
      big.group.add(g);
      const a = S * (tall ? 0.65 : 0.72),
        b = S * 0.37,
        L = { g, x, y, z, i };
      pin(
        'lamp' + i,
        tall ? 12.3 : 14,
        () => [V(-a, b, S), V(a, b, S), V(a, -b, S), V(-a, -b, S)].map((q) => g.localToWorld(q)),
        1,
      );
      return L;
    });
    pin('sail', tall ? 18.7 : 18.3, () => ship.page.map((q) => ship.group.localToWorld(q.clone())), 2, 0.42);
    pin('chart', tall ? 19 : 32, () => ship.sheet.map((q) => ship.group.localToWorld(q.clone())), 3, 0.4);
    yield;
    const end = w.part({ from: 3.4 }),
      [fw, fh] = LAY.flag;
    w.ends = end.group;
    w.poles = LAY.flags.map(([x, y], i) => [x, y, i > 1 ? 2 : 0]);
    w.uStiff = { value: 0 };
    w.folded = { value: 0 };
    end.group.position.x = GAP * 4;
    LAY.flags.forEach(([x, y], i) => {
      const c = cloth(w, {
        key: 'end' + i,
        uniforms: {
          uFolded: w.folded,
          uW: w.uStiff,
          uC: { value: lin(['#06573a', '#f2a024', '#e4576f', '#3a37a6'][i]) },
        },
        head: 'uniform float uW;',
        thru: 0.26,
        tint: [1, 0.95, 0.85],
        vert: `vec3 cloth(vec2 q){float a=q.x*4.6-uW*3.2+${i.toFixed(1)}*1.3;return vec3(q.x*${fw.toFixed(2)},(q.y-.5)*${fh.toFixed(2)}+.12*sin(a+1.)*q.x,.42*q.x*sin(a+q.y*.7));}`,
        // With the links on the left the four flags fly a checked hoist,
        // dawn disc, pale saltire and a twin swallowtail signal instead.
        frag: `diffuseColor.rgb=uC*(.92+.12*vn(vQ*vec2(220.,120.)));
        {vec2 q=abs(vQ-.5);float b=min(vQ.y,1.-vQ.y);
          diffuseColor.rgb*=mix(1.,.8,step(b,.045));
          float cloth=${
            [
              'mod(floor(vQ.x*6.)+floor(vQ.y*4.),2.)',
              '1.-smoothstep(.260,.272,length(q*vec2(1.7,1.)))',
              '1.-smoothstep(.072,.08,abs(q.x-q.y))',
              '1.-smoothstep(.11,.12,abs(vQ.x-.17-q.y))',
            ][i]
          };
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.99,.84,.49),cloth*uFolded*.94);}`,
      });
      c.m.onBeforeCompile = ((f) => (q) => {
        f(q);
        q.fragmentShader = q.fragmentShader.replace(
          'varying vec2 vQ;',
          'varying vec2 vQ;uniform vec3 uC;uniform float uFolded;',
        );
      })(c.m.onBeforeCompile);
      const o = new T.Mesh(
        sheet(30, 8, (a, b) => [a, b, 0]),
        c.m,
      );
      o.customDepthMaterial = c.d;
      o.castShadow = o.receiveShadow = true;
      o.frustumCulled = false;
      o.position.set(x, y, i > 1 ? 2 : 0);
      end.group.add(o);
      const pole = mesh(grow.glass.mesh.geometry, grow.glassM);
      pole.position.set(x - 0.1, -1.6, o.position.z);
      pole.scale.set(1.9, y + fh / 2 + 3.2, 1.9);
      end.group.add(pole);
      pin(
        'flag' + i,
        5,
        () =>
          [
            V(0.06 * fw, fh * 0.42, 0.1),
            V(fw * 0.94, fh * 0.42, 0.1),
            V(fw * 0.94, -fh * 0.42, 0.1),
            V(0.06 * fw, -fh * 0.42, 0.1),
          ].map((q) => o.localToWorld(q)),
        4,
        0.5,
      );
    });
    w.shot = new T.Mesh(ship.ball.children[0].geometry, ship.ball.children[0].material);
    w.shot.scale.setScalar(0.82);
    w.shot.visible = false;
    w.scene.add(w.shot);
    // Only project ink once the cloth and the camera are both in place.
    // The intermediate cloth steps during reduced motion never touch DOM.
    w.onSize = () => rig(w);
    rig(w);
    w.pre.push(() => lay(w, w.u));
    controls(w);
    yield 'open';
    for (let i = 1; i < 5; i++) for (const _ of sky.make(i, sunAt(i))) yield pinned || w.still ? null : 'sky';
    yield 9;
  },
  camera(w, P, A, u) {
    const s = w.ship;
    if (!s) return;
    // Derive the mast's longitude before aiming. A one-frame delay can
    // put the ship hundreds of metres away from its captions on a cut.
    const i = clamp(F(u), 0, 3),
      k = smooth(0.12, 0.88, u - i);
    s.home = GAP * (i + k) + (u < 1 ? -27 * (1 - k) : 0);
    if (w.band) {
      P.y = Math.max(P.y, 6);
      return;
    }
    P.x += s.home;
    A.x += s.home;
    if (tall && u < 0.6) P.y = mix(40, P.y, smooth(0.25, 0.6, u));
    const up = s.lift * 0.5 + (w.rode || 0) * mix(LAY.ride[i], LAY.ride[i + 1], k);
    P.y += up;
    A.y += up;
  },
  tap(w, ray, u) {
    const s = w.ship,
      b = (s.signal?.sail.visible ? s.signal.sail : s.ball).getWorldPosition(V());
    if (Math.abs(u - 2) < 0.4 && s.signal?.sail.visible && ray.distanceToPoint(b) < (w.narrow ? 2.1 : 3))
      return w.fire();
    if (Math.abs(u - 2) < 0.4 && ray.distanceToPoint(b) < 1.5) return w.fire();
    if (u < 0.3 && touch(w, ray)) {
      w.swell = 2.6;
      return;
    }
    const who = w.ship.two.poke(ray);
    if (who) return sound.play(who === 'fetch' ? 'bark' : 'hello');
    water(w, ray);
    sound.play('drop', { pitch: 0.8 + w.rand() * 0.5 });
    sound.play('vine', { gain: 0.7, wait: 0.35 });
  },
  tick(w, dt, u) {
    heavens(w, u);
    const s = w.ship,
      sea = w.sea;
    if (!s) return;
    const i = clamp(F(u), 0, 3),
      k = smooth(0.12, 0.88, u - i),
      at = (l) => mix(l[i], l[i + 1], k);
    const rest = 1 - Math.min(1, Math.abs(u - Math.round(u)) * 5);
    s.x = s.home + at(LAY.ox);
    s.z = at(LAY.oz) + (1 - rest) * 5 * Math.sin(u * TAU);
    if (w.band) {
      const m = slim(w);
      s.x = w.word ? (m ? -4 : -36) : m ? -1 : 4;
      s.z = w.word ? (m ? 12 : 8) : m ? -14 : 34;
    }
    {
      const y = w.band ? 0 : at(LAY.yaw);
      s.reading = !w.band && (Math.abs(u - 2) < 0.09 || Math.abs(u - 3) < 0.09);
      s.yaw =
        s.set && !s.reading ? s.yaw + (y + 0.03 * Math.sin(w.t * 0.3) - s.yaw) * Math.min(1, dt * 2) : y;
      s.set = 1;
    }
    // every so often the air stops. At the end of the page it has stopped for good, unless somebody asks
    if (!w.still && !pinned) {
      w.next = (w.next ?? 15) - dt;
      if (w.next < 0) {
        w.hold = 4.4;
        w.next = 38 + w.rand() * 18;
      }
    }
    w.hold = Math.max(0, (w.hold || 0) - dt);
    w.breath = Math.max(0, (w.breath || 0) - dt);
    const dead = (u > 3.72 && !w.breath) || (w.hold > 0 && u < 3.5),
      was = sea.air;
    sea.air = pinned || w.still ? (dead ? 0 : 1) : clamp(sea.air + (dead ? -dt * 1.5 : dt * 0.55));
    if (was > 0.5 && sea.air <= 0.5 && !w.still) w.shake = 0.5;
    s.heel += ((dead ? 0.085 : 0) - s.heel) * Math.min(1, dt * 2);
    if (dead !== w.dead) {
      w.dead = dead;
      document.documentElement.classList.toggle('set', dead);
    }
    if (w.uStiff) w.uStiff.value += dt * sea.air;
    {
      const now = performance.now(),
        d = w.grew == null ? 0 : clamp((now - w.grew) / 1000, 0, 0.4);
      w.grew = now;
      w.uGrow.value =
        w.still || pinned
          ? 1.2
          : Math.min(1.2, Math.max(w.band ? 0.16 : 1.04, w.uGrow.value + Math.max(d, dt) * 0.3));
    }
    if (w.poke) {
      const q = w.poke.value,
        on = u < 0.3 && !w.still && w.pointing() && touch(w, w.ray());
      w.swell = Math.max(0, (w.swell || 0) - dt * 1.6);
      q.w += ((on ? 0.7 : 0) + w.swell * Math.abs(Math.cos(w.swell * 2.4)) - q.w) * Math.min(1, dt * 7);
    }
    if (!w.band) {
      sea.big = at(LAY.big);
      sea.win = at(LAY.win);
      sea.ahead = at(LAY.ahead);
      s.calm = mix(1, 0.3, smooth(1.4, 1.9, u) * smooth(3.9, 3.4, u));
      const near = clamp(Math.round(u), 0, 4);
      if (w.piled !== near) {
        w.piled = near;
        sea.pile(w.piles[near]);
      }
      sea.box.value.set(...LAY.cull);
      if (u > 0.6) sea.box.value.set(130, 150);
    }
    sea.u.uBig.value = sea.big;
    sea.u.uInner.value = [0.34, 0.3, 0.34, 1.15, 0.1][i] * (1 - k) + [0.34, 0.3, 0.34, 1.15, 0.1][i + 1] * k;
    sea.light(w.light);
    if (!w.band && !s.signal.sail.visible) fire(w, dt, u);
    sea.update(dt, s, u);
    s.update(dt, sea, u);
    {
      const y = s.y - s.lift;
      w.rode =
        s.reading || w.rode == null || Math.abs(y - w.rode) > 9
          ? y
          : w.rode + (y - w.rode) * Math.min(1, dt * 1.6);
    }
    w.grow.update(dt, u);
    if (w.word3) {
      const g = w.uGrow.value,
        up = 1 - Math.pow(1 - clamp(g / 0.8), 3),
        y = -(1 - up) * (tall ? 42 : 31);
      w.word3.position.y = y;
      w.runs.u.uRise.value = y;
      w.runs.u.uRun.value = clamp(0.42 + 1.2 * (1 - smooth(0.5, 1.15, g)) + w.poke.value.w * 0.8, 0, 1);
    }
    for (const o of w.lamps || []) {
      const a = smooth(0.35, 0.95, u) * smooth(1.75, 1.2, u),
        t = w.t + o.i * 2.1,
        drift = 1 - smooth(0.55, 1, a);
      {
        const sy = Math.max(0, sea.at(GAP + o.x, o.z) + LAY.lampS * 0.68 + 0.9 - o.y);
        o.up = o.up == null ? sy : o.up + (sy - o.up) * Math.min(1, dt * 2);
      }
      o.g.position.set(
        GAP + o.x + drift * 0.12 * Math.sin(t * 0.7),
        mix(-3, o.y + drift * (o.up + 0.16 * Math.sin(t * 0.9)), a),
        o.z,
      );
      o.g.rotation.z = drift * 0.025 * Math.sin(t * 0.8);
      {
        const c = w.cam.position,
          q = o.g.position,
          dx = c.x - q.x,
          dz = c.z - q.z;
        o.g.rotation.order = 'YXZ';
        o.g.rotation.y = Math.atan2(dx, dz) + drift * 0.04 * Math.sin(t * 0.5);
        o.g.rotation.x = -Math.atan2(c.y - q.y, Math.hypot(dx, dz)) * 0.8;
      }
      o.g.scale.setScalar(0.25 + 0.75 * a);
    }
    if (w.poles && u > 3.4) {
      let up = 0;
      for (const [x, y, z] of w.poles)
        up = Math.max(up, sea.at(GAP * 4 + x, z) + 0.9 - (y - LAY.flag[1] / 2));
      w.poleUp = w.poleUp == null ? up : w.poleUp + (up - w.poleUp) * Math.min(1, dt * 2);
      w.ends.position.y = w.poleUp;
    }
    if (u > 0.5 && u < 1.6 && !w.lit) {
      w.lit = 1;
      for (let j = 0; j < (w.phone ? 14 : 30); j++)
        w.grow.things.push({
          k: 'light',
          x: GAP + (w.rand() - 0.35) * 90,
          z: -20 - w.rand() * 90,
          y: w.rand() * 16,
          t: w.rand(),
          s: 0.6 + w.rand() * 1.1,
          ph: w.rand() * 9,
          end: 60,
        });
    }
    if (u < 0.3 || u > 1.9) w.lit = 0;
    if (u > 2.5 && u < 3.6) {
      if (!w.moth) {
        w.moth = 1;
        w.grow.lure.set(s.x - 5.2, 5.0, s.z - 2.2);
        const n = w.few ? 42 : w.phone ? 60 : 130;
        for (let j = 0; j < n; j++)
          w.grow.mothList.push({
            p: V(s.x - 7 + (w.rand() - 0.5) * 9, 5 + w.rand() * 4, s.z - 3 - w.rand() * 6),
            v: V(),
            s: 0.07 + w.rand() * 0.07,
            r: w.rand(),
          });
      }
      const l = w.grow.lure,
        r = w.ray();
      if (w.pointing()) {
        const d = (s.z - 2.6 - r.origin.z) / r.direction.z;
        l.lerp(r.origin.clone().addScaledVector(r.direction, clamp(d, 3, 14)), Math.min(1, dt * 5));
      } else l.lerp(s.group.localToWorld(s.lamps[1].clone().add(V(0.35, 0.75, -1.35))), Math.min(1, dt * 2));
      w.grow.spread = 0.55;
      w.grow.back = s.z - 1.15;
    } else {
      w.grow.back = null;
    }
    const at_ = String(Math.round(u));
    if (w.at_ !== at_) {
      document.documentElement.dataset.at = w.at_ = at_;
      sound.mood(Number(at_));
    }
  },
};

function heavens(w, u) {
  const S = w.sky;
  if (!S) return;
  S.U.uSharp.value = w.light.sharp ?? 5;
  const i = clamp(F(u), 0, 3),
    k = smooth(0.2, 0.8, u - i),
    m = (l, j) => mix(l[i][j], l[i + 1][j], k),
    U = S.U,
    az = m(LAY.moon, 0) * RAD,
    el = m(LAY.moon, 1) * RAD,
    V3 = (l) => [0, 1, 2].map((j) => m(l, j));
  U.uMn.value.set(
    Math.sin(az) * Math.cos(el),
    Math.sin(el),
    -Math.cos(az) * Math.cos(el),
    m(LAY.moon, 2) * RAD,
  );
  U.uMnC.value.set(...V3(BODY));
  U.uUp.value.set(...V3(UP));
  U.uPull.value.set(...V3(PULL), m(PULL, 3));
  const M = U.uMn.value;
  U.uMnL.value
    .set(w.dir.x * 0.95 - M.x * 0.62, w.dir.y * 0.95 - M.y * 0.62 + 0.12, w.dir.z * 0.95 - M.z * 0.62)
    .normalize();
  if (u > 2.5 && u < 3.5) U.uMnL.value.set(-0.35 - M.x, 0.3 - M.y, -M.z).normalize();
  S.show(i, i + 1, w.band ? 0 : k);
}
let SEA = null;
const touch = (w, ray) => {
    const p = ray.intersectPlane(FACE, HIT);
    if (!p || p.y < 2.5 || p.y > (tall ? 46 : 34) || Math.abs(p.x) > 36) return false;
    if (p.x < -14 && p.y < 17 && !tall) return false;
    const q = w.poke.value;
    q.w < 0.05 ? q.set(p.x, p.y, 0, q.w) : ((q.x += (p.x - q.x) * 0.16), (q.y += (p.y - q.y) * 0.16));
    return true;
  },
  FACE = new T.Plane(new T.Vector3(0, 0, 1), 0),
  HIT = V();
const water = (w, ray) => {
  const p = w.floor(ray, 0.4, V()),
    c = w.cam.position;
  if (!p || p.distanceTo(c) > 120) {
    const d = ray.direction.clone().setY(0).normalize();
    w.grow.drop(c.x + d.x * 80, c.z + d.z * 80, 40);
    w.grow.drops.at(-1).big = 1.8;
    return;
  }
  const far = p.distanceTo(c);
  w.grow.drop(p.x, p.z, Math.min(26, 8 + far * 0.3));
  w.grow.drops.at(-1).big = clamp(far / 45, 0.7, w.u < 0.5 ? 1.1 : 1.8);
};
function rain(w) {
  const c = w.cam.position,
    dir = w.cam.getWorldDirection(V()).setY(0).normalize(),
    sd = V(-dir.z, 0, dir.x),
    n = w.few ? 14 : w.phone ? 22 : 40,
    u = w.u;
  for (let i = 0; i < n; i++) {
    const d = u < 0.5 ? (tall ? 200 + w.rand() * 160 : 84 + w.rand() * 60) : 16 + w.rand() * 50,
      k = (w.rand() - 0.5) * (tall ? 0.5 : 1.05) * d;
    const x = c.x + dir.x * d + sd.x * k,
      z = c.z + dir.z * d + sd.z * k;
    w.grow.drop(x, z, w.still ? w.sea.at(x, z) + 1.2 : 30, w.still ? i * 0.004 : i * 0.075);
    w.grow.drops.at(-1).big = u < 0.5 ? (tall ? 1.5 : 0.8) : clamp(d / 45, 0.7, 1.4);
  }
  const x = w.ship.x + 2,
    z = w.ship.z + 3;
  w.grow.drop(x, z, w.still ? w.sea.at(x, z) + 1 : 30, w.still ? 0 : 0.4);
  sound.play('rain');
  sound.play('vine', { gain: 0.6, wait: 1.1 });
}

/* the mortar. Four shots, four different regrets */
const SHOTS = [0, 2, 1, 4];
function fire(w, dt, u) {
  const s = w.ship,
    g = w.grow,
    R = w.sea.u.uRing.value,
    c = (w.cannon ||= { t: -1, n: 0, idle: 0 }),
    tgt = V(s.home + (tall ? 3.4 : 13), 0, s.z - (tall ? 15 : 17)),
    col = C_.set('#ff8a3c');
  if (!w.still && !pinned && c.n === 0 && c.t < 0) {
    c.idle = Math.abs(u - 2) < 0.12 ? c.idle + dt : 0;
    if (c.idle > 3.6) w.fire();
  }
  if (c.t >= 0 && Math.abs(u - 2) > 0.75) {
    c.t = -1;
    c.wait = null;
    R.set(0, 0, 0, 0);
    s.up = 0;
    s.more = 0;
    w.shot.visible = false;
    s.ball.visible = true;
  }
  if (c.t >= 0) {
    const a = c.t;
    c.t += dt;
    const b = c.t,
      past = (x) => a < x && b >= x;
    if (b < 1.1) {
      const p = s.ball.localToWorld(V(1.42, 1.78, 0));
      for (let i = 0; i < 2; i++)
        g.dust.add(
          p.x,
          p.y,
          p.z,
          (w.rand() - 0.5) * 5,
          w.rand() * 5,
          (w.rand() - 0.5) * 5,
          0.05,
          0.35 + w.rand() * 0.3,
          col,
          true,
        );
      s.ball.scale.setScalar(0.82 * (1 + 0.05 * Math.sin(b * 40) * b));
    }
    w.ship.shotAt = b > 1.1 && b < 2.35 ? w.shot.position : null;
    if (past(1.1)) {
      s.two.bang();
      sound.play('bang');
      c.from = s.ball.getWorldPosition(V());
      s.ball.visible = false;
      w.shot.visible = true;
      w.shake = 1;
      s.uGust.value = 1;
      g.dust.puff(c.from.x, c.from.y, c.from.z, 34, 7, C_.set('#d8cbb8'), 1.5);
    }
    if (b >= 1.1 && b < 2.35) {
      const k = (b - 1.1) / 1.25;
      w.shot.position.lerpVectors(c.from, tgt, k);
      w.shot.position.y += 8.5 * 4 * k * (1 - k);
      w.shot.rotation.z = -b * 7;
      if (w.rand() < 0.8)
        g.dust.add(
          w.shot.position.x,
          w.shot.position.y,
          w.shot.position.z,
          0,
          0.4,
          0,
          0.3,
          0.9,
          C_.set('#cfc3b4'),
        );
    }
    if (past(2.35)) {
      sound.play('vine', { gain: 1.3 });
      tiles
        .filter((q) => q.late)
        .forEach((q, i) => sound.play('letter', { i: i * 2, gap: 0, wait: 0.5 + i * 0.16 }));
      w.shot.visible = false;
      const K = (c.kind = SHOTS[c.n++ % 4]);
      w.shake = 1.6;
      s.uGust.value = 1;
      R.set(tgt.x, tgt.z, 0, 0.1);
      w.sea.u.uRingK.value = K;
      w.sea.splash(tgt.x, tgt.z, 4.5, 1.3);
      g.dust.puff(tgt.x, 0, tgt.z, 150, 13, g.col[K], 2.6);
      s.more = 1;
      for (let i = 0; i < (w.phone ? 9 : 18); i++) {
        const q = i * 2.4,
          r = 2 + i * (tall ? 0.7 : 1.0);
        c.wait = [
          ...(c.wait || []),
          [b + r / 24, tgt.x + Math.cos(q) * r * 1.3, tgt.z + Math.sin(q) * r * 0.8],
        ];
      }
      if (K === 0) g.climb = 1.3;
      if (K === 2) s.up = 9;
      if (K === 1)
        for (let i = 0; i < 26; i++)
          g.things.push({
            k: 'light',
            x: s.x + (w.rand() - 0.5) * 26,
            z: s.z - 4 - w.rand() * 16,
            y: -0.5,
            t: -i * 0.12,
            s: 0.5 + w.rand() * 0.8,
            ph: i,
            end: 15,
          });
      if (K === 4) w.hold = 6;
      document.documentElement.dataset.shot = K;
    }
    if (c.wait) c.wait = c.wait.filter(([t, x, z]) => b < t || (g.erupt(x, z, 1.25, c.kind), false));
    if (b > 2.35) R.w = Math.min(900, (b - 2.35) * 30 + 1);
    if (b > 12) R.z = (b - 12) * 30;
    if (past(5)) {
      s.ball.visible = true;
      s.ball.scale.setScalar(0.82);
    }
    if (b > 24) {
      c.t = -1;
      R.set(0, 0, 0, 0);
    }
  }
}
const C_ = new T.Color();
function controls(w) {
  const ship = w.ship,
    button = $('.fire');
  const hoist = ({ app }, starting = false) => {
    const signal = !app ? anchor : app !== speller ? app : null;
    if (ship.bunting) ship.bunting.visible = !signal;
    // Stop a launched round at once, even halfway through a fuse.
    if (w.cannon) {
      w.cannon.t = -1;
      w.cannon.idle = 0;
      w.cannon.wait = null;
    }
    w.hold = 0;
    w.shake = 0;
    ship.up = 0;
    ship.shotAt = null;
    ship.more = ship.uMore.value = 0;
    w.sea.u.uRing.value.set(0, 0, 0, 0);
    w.shot.visible = false;
    ship.ball.visible = !signal;
    ship.ball.scale.setScalar(0.82);
    ship.signal.raise(signal);
    ship.uGust.value = 0.76;
    if (signal) ship.two.bang();
    if (button) button.textContent = signal ? 'Catch a gust' : 'Light the fuse';
    if (!starting && w.still) w.run(0);
  };
  const { signal } = w,
    stopEls = [...document.querySelectorAll('.stop')];
  const release = apps.onFrame(hoist);
  signal?.addEventListener(
    'abort',
    () => {
      release();
      clearTimeout($('.air')?.back);
      delete document.body.dataset.rig;
      delete document.documentElement.dataset.at;
      document.documentElement.classList.remove('set');
      for (const p of [...fades, ...Object.values(pins)])
        if (p.el) {
          wipe(p);
          p.el.style.removeProperty('opacity');
          p.el.removeAttribute('data-reef');
        }
    },
    { once: true },
  );
  document.addEventListener(
    'focusin',
    (e) => {
      if (!e.target.matches(':focus-visible')) return;
      const stop = e.target.closest('.stop'),
        i = stopEls.indexOf(stop);
      if (i < 0 || !document.documentElement.classList.contains('lit')) return;
      if (Math.abs(w.u - i) > 0.025 || e.target.closest('[data-reef]')) w.jump(i);
    },
    { signal },
  );
  if (!apps.app || apps.app !== speller) hoist({ app: apps.app }, true);

  w.fire = () => {
    if (ship.signal.sail.visible) {
      ship.uGust.value = 1;
      ship.signal.catchWind(w.still);
      ship.two.bang();
      sound.play('vine', { gain: 0.92 });
      if (w.still) requestAnimationFrame(() => w.run(1));
      return;
    }
    const c = (w.cannon ||= { t: -1, n: 0, idle: 0 });
    if (c.t >= 0 && c.t < 5) return;
    const still = w.still;
    w.ship.more = 0;
    c.t = 0;
    w.ship.two.light();
    sound.play('fuse');
    w.ship.ball.visible = true;
    w.sea.u.uRing.value.set(0, 0, 0, 0);
    if (still)
      requestAnimationFrame(() => {
        if (!signal?.aborted && !ship.signal.sail.visible) {
          // Skip the waiting at the fuse and the long fall in a still view.
          c.t = 1.09;
          w.run(1);
          c.t = 2.34;
          w.run(1);
          c.t = 4.99;
          ship.uMore.value = ship.more;
          w.run(1);
        }
      });
  };
  $('.rain')?.addEventListener(
    'click',
    () => {
      rain(w);
      if (w.still) w.run(13);
    },
    { signal },
  );
  $('.fire')?.addEventListener('click', () => w.fire(), { signal });
  $('.breathe')?.addEventListener(
    'click',
    () => {
      w.breath = 16;
      const p = $('.air'),
        t = p?.firstChild;
      if (t) {
        t.textContent = 'The air is back for a moment. ';
        clearTimeout(p.back);
        p.back = setTimeout(() => (t.textContent = 'The air has stopped, so the sea has set. '), 16500);
      }
      if (w.still) w.run(7);
    },
    { signal },
  );
  w.rain = () => rain(w);
}
start(plan);
