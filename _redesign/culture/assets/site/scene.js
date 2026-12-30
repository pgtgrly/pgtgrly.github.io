/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A light box in a lab. The name grows in the first dish, and the rest of the site is further along the bench.

import { start } from './kit/world.js';
import { mix, smooth } from './kit/shape.js';
import { V } from './kit/geo.js';
import { Culture } from './lab/grow.js';
import { LAMP } from './lab/skin.js';
import { Bench, TOP, NEXT, FLOOR } from './lab/bench.js';
import { Boards, labels } from './lab/boards.js';
import { name, word } from './lab/plant.js';
import { Studio, Five, Shine, FIVE } from './lab/events.js';
import { Cells } from './lab/cells.js';
import { Touch } from './lab/touch.js';

const el = document.querySelector('.world'),
  band = el.dataset.world === 'band',
  narrow = () => innerWidth < innerHeight * 0.9,
  FOV = 24;
const OPENING = 2.7, // seconds from the living edge of the first letters to the whole dish
  CLOSE = V(-2.35, TOP, -0.4), // where that edge is
  NEAR = 1.45; // how much nearer, as a power of e
const X = [0, NEXT, NEXT, NEXT * 2, NEXT * 3],
  S = {};
const lens = (w, k) => Math.tan((FOV * Math.PI) / 360) * (w.narrow ? (k < 0.5 ? 1 : 1.7) : 1);
// How much of the opening is still to come: 1 close to the letters, 0 the whole dish. Only at the top of the page, and only once
function opening(w, u) {
  const now = performance.now(),
    left = scrollY > 20 || u > 0.02, // the first stop holds the camera for a while, so u alone would tell too late
    o = (w.opening ??= { t: w.still || w.fixed || w.band || left ? 1 : 0, now });
  if (o.t >= 1) return 0;
  // a slow phone sees fewer pictures of it, not a longer one, and whoever scrolls on is not held up
  o.t += (Math.min(0.5, (now - o.now) / 1000) / OPENING) * (left ? 4 : 1);
  o.now = now;
  return (1 - smooth(0.12, 1, o.t)) * (1 - smooth(0, 0.25, u));
}
// where the camera stands for each stop: what has to fit, how it is laid out, and how far it leans over
function views(w) {
  const { W, H } = w,
    B = w.labels || {},
    small = w.narrow,
    out = [];
  const side = (k, el, px, right) => {
    const b = B[k],
      sn = Math.sin(el),
      high = b ? w.boards.size(b, px) : 0,
      s = Math.min((W * 0.955 - px) / 11.8, (H * 0.9) / (9.7 * sn + 0.5)),
      m = px / s,
      x = X[k],
      cx = right ? x + 0.35 + m / 2 : x - 0.35 - m / 2;
    if (b) {
      b.s = 1 / s;
      b.k = 1 / sn;
      b.o = [right ? x + 5.7 : x - 5.7 - m, FLOOR + 0.03, -high / s / 2 / sn];
    }
    return { c: V(cx, 0, 0), s, el };
  };
  const below = (k, el, px, room, gap, foot, wide) => {
    const b = B[k],
      sn = Math.sin(el),
      cs = Math.cos(el),
      high = b ? w.boards.size(b, px) : 0,
      s = Math.min(
        W / wide,
        Math.max(Math.min(105, H * 0.24), H - high - foot - room) / ((small ? 9.5 : 9.8) * sn),
      ),
      d = H / (2 * s * lens(w, k)),
      out = (Y) => (Y * d) / (sn * s * d + Y * cs),
      end = out(H / 2 - foot),
      top = out(H / 2 - foot - high),
      m = (px / s / (1 + (end * cs) / d)) * 0.985;
    if (b) {
      b.s = m / px;
      b.k = (end - top) / high / b.s;
      b.o = [X[k] - m / 2, FLOOR + 0.03, gap];
    }
    return { c: V(X[k], 0, gap - top), s, el };
  };
  if (w.band)
    return [
      {
        c: V(0, TOP, w.word ? 0.1 : -0.4),
        s: w.word ? Math.min(W / 7.5, H / 3.5) : Math.max(H / 6, Math.min(W / 9.4, H / 3.6)),
        el: 0.95,
      },
    ];
  out[0] = small
    ? below(0, 1.02, Math.min(W - 26, 360), 96, 5.6, 80, 10.7)
    : below(0, 0.86, Math.min(610, W - 48), 78, 5.75, 48, 13.4);
  if (!small && labels.matches) {
    const paper = Math.min(470, Math.round(W * 0.55));
    // The slides sit to the right of the lamp on a short bench. Leave
    // the whole Petri dish visible in the other half of the viewport.
    out[0] = side(0, 1.12, paper, true);
    out[1] = side(1, 1.1, paper, true);
    out[2] = { ...out[1] };
    out[3] = side(3, 1.14, paper, true);
    out[4] = side(4, 1.05, paper, true);
    return out;
  }
  const px = Math.min(470, W * 0.4),
    full = Math.min(W - 24, 420),
    n = (k) => below(k, 1.12, full, -40, 5.6, 66, 10.7);
  out[1] = small ? n(1) : side(1, 1.1, px, true);
  out[2] = { ...out[1] };
  out[3] = small ? n(3) : side(3, 1.14, px, false);
  out[4] = small ? n(4) : side(4, 1.05, Math.min(400, W * 0.36), true);
  return out;
}
await start({
  seed: 4,
  far: 400,
  near: 0.3,
  shadows: false,
  shift: 0,
  sway: 0.12,
  // Give the printed label a pause on either side of the stop.
  at(p) {
    const k = Math.round(p),
      d = p - k;
    return k + Math.sign(d) * 0.5 * smooth(0.26, 0.5, Math.abs(d));
  },
  bounds: () => (narrow() ? { top: 8, bottom: innerHeight - 65 } : { top: 7, bottom: innerHeight - 7 }),
  settle: document.documentElement.hasAttribute('data-low-power') ? 18 : 34,
  lens: { ao: [0.8, 0.55, 60] },
  sky: {
    extra:
      'c=mix(vec3(.42,.43,.45),vec3(.62,.64,.68),clamp(d.y,0.,1.));if(d.y<0.)c=vec3(1.05,1.02,.97);c+=vec3(5.,5.3,5.8)*smoothstep(.86,.93,dot(d,normalize(vec3(-.5,.62,-.6))));',
  },
  routes: [
    { to: 1.5, keys: [[0, [0, 20, 20], [0, 0, 0], FOV, 1.5, 1, 30]] },
    { from: 1.5, to: 2.5, keys: [[2, [0, 20, 20], [0, 0, 0], FOV, 1.7, 1.15, 30]] },
    { from: 2.5, keys: [[3, [0, 20, 20], [0, 0, 0], FOV, 0.3, 1, 30]] },
  ],
  light: [
    [
      0,
      {
        sun: [-140, 48],
        sunC: [0.95, 0.98, 1.05],
        sunI: 1.6,
        env: 0.9,
        vignette: 0.55,
        bloom: 0.5,
        sat: 1.12,
        grain: 0.02,
        fog: [1, 1, 1, 0],
      },
    ],
  ],
  band: band ? { u: 0 } : null,
  offset: (_w, _u, _tall, _shift, lift) => [0, -lift],
  camera(w, P, A, u, dt, pose) {
    if (w.vw !== w.W + 'x' + w.H) {
      w.vw = w.W + 'x' + w.H;
      w.narrow = !w.band && w.W < w.H * 0.9;
      w.views = views(w);
    }
    const a = w.views,
      i = Math.min(a.length - 1, Math.floor(Math.max(0, u))),
      j = Math.min(a.length - 1, i + 1),
      t = smooth(0.2, 0.8, Math.max(0, u) - i),
      p = a[i],
      q = a[j],
      C = p.c.clone().lerp(q.c, t);
    let el = mix(p.el, q.el, t),
      s = Math.exp(mix(Math.log(p.s), Math.log(q.s), t));
    if (i === 0 && j === 1) s *= 1 - 0.23 * Math.sin(Math.PI * t);
    if (i === 3) s *= 1 - 0.25 * Math.sin(Math.PI * t);
    const dive = smooth(1.29, 1.52, u) * (u < 1.5 ? 1 : 0) + smooth(2.71, 2.48, u) * (u > 2.5 ? 1 : 0);
    if (dive > 0) {
      const X0 = u < 2 ? X[1] : X[3];
      C.lerp(V(X0 + (u < 2 ? 2.2 : -2.9), TOP, u < 2 ? 1.2 : 2.9), smooth(0, 0.5, dive));
      s *= Math.exp(dive * 3.4);
    }
    w.dive = dive;
    const open = opening(w, u);
    if (u > 1.5 && u < 2.5) {
      const k = (u - 2) * 2,
        a = -0.35 + k * 0.4,
        D = (w.narrow ? 21 : 17) - 3 * k;
      A.set(w.narrow ? 0 : 2.6, 0, w.narrow ? 2.4 : 0.6);
      P.set(A.x + Math.sin(a) * D * 0.72, D * 0.66, A.z + Math.cos(a) * D * 0.72);
      return;
    }
    const tall = w.W / w.H < 0.9 && !w.band,
      wide = tall ? mix(u < 0.5 ? 1 : 1.2, 1.7, smooth(0.55, 0.9, u)) : 1,
      tan = Math.tan((FOV * Math.PI) / 360) * wide,
      stand = () => {
        const d = w.H / (2 * s * tan);
        A.copy(C);
        P.set(C.x, C.y + d * Math.sin(el), C.z + d * Math.cos(el));
      };
    w.rest = null;
    if (open > 0) {
      // the first line lies still where it will be read, and only the dish comes and goes
      if (!labels.matches) {
        stand();
        w.rest = new w.T.PerspectiveCamera(FOV, w.W / w.H);
        w.rest.position.copy(P);
        w.rest.lookAt(A);
        w.rest.updateMatrixWorld();
      }
      C.lerp(CLOSE, Math.sqrt(open));
      s *= Math.exp(open * NEAR);
      el -= open * 0.38;
    }
    stand();
    w.scale = s;
  },
  focus: (w, u, d) => d,
  tap: (w) => w.touch?.tap(),
  *build(w) {
    w.narrow = !band && narrow();
    S.w = w;
    if (!band) {
      w.veil = document.createElement('div');
      w.veil.className = 'veil';
      w.canvas.after(w.veil);
    }
    w.boards = new Boards(w);
    w.labels = band
      ? {}
      : {
          0: w.boards.add('bio', 0, -1, 0.46),
          1: w.boards.add('studio', 1, 0.54, 1.44),
          3: w.boards.add('writing', 3, 2.56, 3.46),
          4: w.boards.add('end', 4, 3.54, 9),
        };
    const b = (w.bench = new Bench(w)),
      Q = new URLSearchParams(location.search),
      now = (w.fixed = w.still || Q.has('u')),
      weak = (w.weak =
        (w.soft || document.documentElement.hasAttribute('data-low-power')) &&
        !Q.has('u') &&
        !Q.has('still')),
      n = +Q.get('n') || (weak ? 400 : w.phone ? 640 : w.still && !Q.has('still') ? 900 : 1024);
    w.dishes = [];
    yield;
    const A = new Culture(w, { n });
    if (band) {
      word(A, [[w.word || 'PG', w.word ? 6.6 : 4, w.word ? 2.6 : 3, 0.1]], { seed: 5 });
    } else name(A, w.narrow);
    // Whoever arrives at the top sees it younger, and growing twice as fast while the view is close
    A.step(now ? 60 : band || weak || scrollY > 20 ? 24 : 10);
    A.coat();
    b.dish(A, X[0]);
    b.spot(0, 0, 4.75, 0.1);
    w.dishes.push({ c: A, k: 0, from: -9, to: 0.85, need: now ? 270 : 0 });
    w.pre.push(() => A.coat());
    const c = [
      [0.95, 0.1, 0.12],
      [0.98, 0.72, 0.16],
      [0.12, 0.62, 0.42],
      [0.2, 0.34, 0.85],
      [0.62, 0.2, 0.72],
    ];
    if (!band) {
      b.tubes(X[4] + (w.narrow ? 0.6 : 8.8), w.narrow ? -12.2 : -8.4, [c[3], c[2], c[4], c[0]], {
        turn: w.narrow ? 0.3 : -0.3,
      });
    }
    if (w.narrow) {
      b.tubes(1.2, -11.6, c, { turn: 0.32 });
      b.lid(-4.6, FLOOR, -11.8, 3.4);
    } else {
      b.tubes(8.6, -4.2, c, { turn: -0.35 });
      if (!band) {
        b.lid(-9.4, FLOOR, 1.2, 4.6);
        b.lid(-8.8, FLOOR + 0.8, -7.6, 4.6, 0, 0);
      }
    }
    yield 'open';
    if (band) return;
    const m = +Q.get('n') || (weak ? 352 : w.phone ? 512 : w.still && !Q.has('still') ? 720 : 832);
    w.pre0 = 40;
    const L = new Culture(w, { n: m });
    b.dish(L, X[1]);
    b.spot(X[1], 0, 4.75, 0.1);
    w.studio = new Studio(w, L, X[1]);
    b.spot(w.studio.pal.position.x + 0.6, w.studio.pal.position.z, 1.5, 0.5);
    L.coat();
    w.dishes.push({ c: L, k: 1, from: 0.35, to: 1.6, need: now ? 120 : 0 });
    w.every((dt, u) => u > 0.3 && u < 1.6 && w.studio.update(dt));
    yield 1;
    w.cells = new Cells(w, weak ? 174 : w.phone ? 230 : 420);
    for (let i = 0; i < 26; i++) {
      w.cells.update(0.35, 5);
      if (i % 5 === 4) yield;
    }
    w.every((dt, u) => {
      const on = u > 1.5 && u < 2.5;
      w.cells.g.visible = on;
      b.g.visible = !on;
      if (on) w.cells.update(dt);
    });
    yield 2;
    const F = new Culture(w, { n: m, walls: FIVE });
    w.posts = new Five(w, F, X[3]);
    w.five = b.dish(F, X[3], 0, { lift: w.posts.lift });
    F.step(60);
    F.coat();
    w.dishes.push({ c: F, k: 2, from: 2.4, to: 3.6, need: now ? 560 : 0 });
    w.every((dt, u) => u > 2.4 && u < 3.7 && w.posts.update(dt));
    yield 3;
    const E = new Culture(w, { n: m });
    b.dish(E, X[4]);
    b.spot(X[4], 0, 4.75, 0.1);
    w.glow = new Shine(w, E, X[4]);
    E.step(80);
    E.coat();
    w.dishes.push({ c: E, k: 3, from: 3.3, to: 9, need: now ? 640 : 0 });
    w.every((dt, u) => u > 3.3 && w.glow.update(dt));
    w.touch = new Touch(w);
    w.every((dt, u) => w.touch.update(u));
    for (const d of w.dishes.slice(1)) w.pre.push(() => d.c.coat());
    yield 4;
  },
  tick(w, dt, u) {
    LAMP.uT.value = w.t;
    const base = smooth(3.45, 3.85, u),
      want = w.lampOff === undefined ? base : w.lampOff ? 1 : 0;
    if (w.fixed) w.dark = want;
    w.dark = (w.dark ?? want) + (want - (w.dark ?? want)) * Math.min(1, dt * 5);
    LAMP.uDark.value = w.dark;
    LAMP.uFlash.value *= Math.exp(-dt * 3.2);
    w.trip = Math.max(0, (w.trip || 0) - dt / 2.6);
    LAMP.uLamp.value = (1 - w.dark) * (1 - 0.93 * smooth(0, 0.35, w.trip) * smooth(0, 0.9, w.trip + 0.2));
    w.sun.intensity *= 1 - w.dark;
    w.scene.environmentIntensity *= 1 - w.dark * 0.97;
    w.beat = (w.beat || 0) + Math.min(dt, 0.05) * (w.opening?.t < 1 && !w.weak ? 120 : 60);
    const k = Math.min(w.weak ? 2 : 3, Math.floor(w.beat));
    w.beat = Math.min(3, w.beat - k);
    for (const d of w.dishes)
      if (u > d.from && u < d.to) {
        if (d.need) {
          d.c.step(Math.round((d.need * d.c.n) / 1000));
          d.need = 0;
        }
        d.c.step(Math.max(1, k), 1 / 60);
        if (w.dark > 0.3 && d.k === 0 && w.t > (w.nextPoke || 0)) {
          w.nextPoke = w.t + 0.7;
          d.c.poke((w.rand() - 0.5) * 7, (w.rand() - 0.5) * 4, 0.4);
        }
      }
    w.boards?.update(u);
    if (w.veil) {
      const z =
        u < 2
          ? smooth(1.44, 1.502, u) * (1 - smooth(1.502, 1.56, u))
          : smooth(2.44, 2.5, u) * (1 - smooth(2.5, 2.56, u));
      if (z !== w.veiled) {
        w.veiled = z;
        w.veil.style.opacity = z * 0.56;
        w.veil.style.visibility = z ? 'visible' : 'hidden';
      }
    }
    const slide = Math.abs(u - 2) < 0.45;
    if (slide && !labels.matches) w.boards.lift(document.querySelector('.slide'));
    if (slide !== w.slide) {
      w.slide = slide;
      const el = document.querySelector('.slide');
      el?.classList.toggle('near', slide);
    }
  },
}).catch((e) => {
  throw e;
});
