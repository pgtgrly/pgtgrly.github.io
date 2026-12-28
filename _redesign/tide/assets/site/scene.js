/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One valley in every year at once. The page is a tide of time: scrolling brings the next age in, and a tap drops a stone into it.

import { apps } from './apps.js';
import { bookmark, readingApp } from './reader.js';
import { windows } from './windows.js';
import { speller, tiles } from './speller.js';
import { start } from './kit/world.js';
import { smooth, rng, TAU } from './kit/shape.js';

import { Time } from './time.js';
import { build, SPOT } from './land.js';

// Both camera paths are small. Switch paths, not scenery, when the screen turns.
const keys = (tall) =>
  [
    [-0.2, [0, 74, 52], [0, 0, 3], 32, 0.12, 1.02, 58],
    [0, [0, 72, 50], [0, 0, 3], 32, 0.12, 1.02, 58],
    [0.45, [-20, 40, 50], [-8, 0, 0], 33, 0.2, 1.02, 50],
    [1, [-46, 21, 42], [-17, 4, -4], 34, 0.3, 1.02, 44],
    [1.4, [-10, 17, 46], [12, 5, -4], 34, 0.3, 1.02, 44],
    [2, [39, 19, 56], [52.6, 3.6, 11.5], 34, 0.35, 1.12, 36],
    [2.35, [58, 16.5, 53], [53, 3.6, 11.5], 34, 0.35, 1.12, 36],
    [3, [34, 34, 45], [4, 0, -3], 35, 0.2, 0.96, 56],
    [3.45, [14, 24, 47], [2, 2, 0], 35, 0.25, 0.96, 50],
    [4, [-27, 16, 43], [-6, 5, -2], 35, 0.32, 1.06, 42],
    [4.45, [-12, 34, 50], [0, 1, 0], 34, 0.2, 1.06, 54],
    [5, tall ? [0, 72, 47] : [0, 89, 58], [0, 0, 3], 32, 0.12, 1.1, 58],
  ].map((k) => {
    if (!tall) return k;
    const f = { 1: 1.2, 2: 1.36, 3: 1.15, 4: 1.35, 5: 2.12 }[Math.round(k[0])] || 1;
    k[1] = k[1].map((v, i) => k[2][i] + (v - k[2][i]) * f);
    return k;
  });
const routes = [{ keys: keys(true) }, { keys: keys(false) }];
function frame() {
  routes[0].to = innerWidth < innerHeight * 0.9 ? Infinity : -Infinity;
}
frame();
addEventListener('resize', frame);
const WAYS = [
    [-0.5, 1],
    [1, 0.3],
    [-1, -0.35],
    [0.3, 1],
    [0.1, -1],
  ],
  r = rng(5),
  labels = [...document.querySelectorAll('.label')],
  intro = document.querySelector('.intro');
let time,
  land,
  odd = [0, 0, 0],
  fuse = 9,
  next = 2.4,
  kind = 0,
  boomAt = -9;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearTimeout(echo);
});
const drop = (x, z, a, rad) => time.drop(x, z, a, rad);
const note = document.querySelector('[data-square]');
const hint = note?.textContent;
// A pair of crests for an empty app list.
const crests = {
  motion: 'pour',
  mark: 'M5 36Q21 14 50 30T95 28V43Q77 61 50 46T5 54ZM5 66Q21 44 50 60T95 58V73Q77 91 50 76T5 84Z',
};
const late = tiles.filter((tile) => tile.late).length;
let echo,
  delivery,
  allHere = false;
// Waves are sampled at individual blocks. Keep a whole word together
// even while the water below advances one side of the square first.
function arrive(k) {
  if (k === delivery) return;
  delivery = k;
  // The line of blocks stands nearer the camera than the bomb.
  // Leave room for the last letter at the right edge of a tall screen.
  const shift = (1 - k) * land.apart * late * 0.5 - 1.72;
  for (let i = 0; i < tiles.length; i++) {
    const block = land.blocks[i];
    const extra = tiles[i].late;
    block.visible = land.bomb.visible && (!extra || k > 0.01);
    block.position.x = block.userData.anchor + shift;
    if (extra) {
      block.scale.setScalar((Math.max(0.0001, k) * land.apart) / 5);
      block.position.y = (2.2 * land.apart) / 5 + Math.sin(k * Math.PI) * 1.3;
    }
  }
  // Jump over the sliding line and come down on a pair of blocks near
  // the middle. The two passengers stay in focus as the word grows.
  if (land.bomb.visible) {
    const across = shift + land.apart * Math.round(late / 2) * k;
    const lift = land.apart * 2.2 * k * (1 - k);
    for (const { m, high } of land.crew) {
      m.position.x = high.x + across;
      m.position.y = high.y + lift;
    }
  }
}
function choose(d = 1) {
  const show = !apps.app || apps.app !== speller;
  if (note)
    note.textContent = show ? 'Tap the windows to send a second wave of light through the city.' : hint;
  clearTimeout(echo);
  land.bomb.visible = !show;
  allHere = false;
  delivery = null;
  boomAt = -20;
  for (const { m, high, size, raft } of land.crew) {
    raft.visible = !!show;
    if (show) {
      m.position.copy(raft.position);
      m.position.y += 0.38;
    } else m.position.copy(high);
    m.scale.setScalar(size * (show ? 1.28 : 1.12));
  }
  arrive(0);
  fuse = 3.6;
  land.windows.call(show ? (apps.app ?? crests) : null, apps.at, d);
}
function boom(w) {
  if (!land.bomb.visible) return;
  boomAt = w.t;
  allHere = !allHere;
  clearTimeout(echo);
  fuse = 16;
  drop(SPOT.bomb[0], SPOT.bomb[1], 1.9, 9);
  w.shake = Math.min(1, w.shake + 0.7);
  odd = [0, 0, 0];
  const k = kind++ % 3;
  if (w.still) return;
  if (k === 0)
    echo = setTimeout(() => {
      for (let i = 0; i < 9; i++)
        drop(
          SPOT.bomb[0] + Math.cos((i / 9) * TAU) * 24,
          SPOT.bomb[1] + Math.sin((i / 9) * TAU) * 24,
          1.2,
          5,
        );
    }, 700);
  else odd[k === 1 ? 0 : 2] = 1;
}

// A stop holds while its wave is up. The port at the very end returns to water.
// The last page is 230 svh. Take away the viewport and the kit's .3 stop approach.
let shortcut,
  column = 0;
const sideways = matchMedia('(min-width:520px) and (max-height:540px) and (orientation:landscape)');
const end = () => Math.max(0.01, 0.7 - innerHeight / document.querySelector('.end').offsetHeight);
const tide = (p) => {
  if (p >= 4) return 4 + Math.min(1, (p - 4) / end());
  const i = Math.round(p),
    d = p - i;
  return i + Math.sign(d) * 0.5 * Math.max(0, (Math.abs(d) - 0.22) / 0.28) ** 2;
};
// Work out the rise before the camera moves. With reduced motion a single
// frame has to place both the sign and the valley on the new shore.
function rise(w, u, i) {
  const v = Math.min(4, u);
  if (Math.round(v) !== i) return 0;
  const k = smooth(0.5, 0.21, Math.abs(v - i));
  return w.still ? +(k > 0.4) : k;
}
start({
  seed: 3,
  far: 1500,
  shift: 0,
  settle: 24,
  sway: 0.7,
  at: tide,
  page: (u) => (u <= 4 ? u : 4 + (u - 4) * end()),
  routes,
  light: [
    [
      0,
      {
        sun: [300, 40],
        sunC: [1, 0.86, 0.66],
        sunI: 4.6,
        zen: [0.12, 0.3, 0.56],
        hor: [0.98, 0.84, 0.66],
        low: [0.12, 0.15, 0.06],
        glow: [0.6, 0.35, 0.18],
        cloud: [0.5, 0.8, 0.004, 1],
        cloudC: [1.2, 1.02, 0.9],
        cloudD: [0.55, 0.45, 0.5],
        fog: [0.88, 0.8, 0.64, 0.0015],
        fogFall: 0.03,
        sunFog: [1.3, 0.9, 0.55],
        env: 0.8,
        ao: [0.8, 1.1, 90],
        sat: 1.12,
      },
    ],
    [1, { sun: [290, 34], sunC: [1, 0.82, 0.6], hor: [1, 0.8, 0.6] }],
    [
      2,
      {
        sun: [250, 24],
        sunC: [0.5, 0.62, 1],
        sunI: 1.5,
        zen: [0.02, 0.04, 0.12],
        hor: [0.2, 0.14, 0.24],
        low: [0.03, 0.03, 0.05],
        glow: [0.2, 0.1, 0.1],
        cloudC: [0.2, 0.16, 0.26],
        cloudD: [0.03, 0.04, 0.09],
        stars: 0.7,
        disc: [0.6, 0.6, 0.8],
        fog: [0.1, 0.08, 0.16, 0.002],
        fogSun: 0.15,
        env: 0.6,
        bloom: 1.5,
        sat: 1.12,
      },
    ],
    [
      3,
      {
        sun: [70, 30],
        sunC: [1, 0.9, 0.82],
        sunI: 4.4,
        zen: [0.18, 0.42, 0.72],
        hor: [0.82, 0.9, 0.98],
        low: [0.3, 0.42, 0.5],
        glow: [0.4, 0.4, 0.4],
        stars: 0,
        disc: [12, 11, 9],
        cloudC: [1.2, 1.2, 1.2],
        cloudD: [0.5, 0.6, 0.72],
        fog: [0.78, 0.87, 0.95, 0.0024],
        fogSun: 0.5,
        env: 0.85,
        bloom: 1,
        sat: 1.04,
      },
    ],
    [
      4,
      {
        sun: [40, 26],
        sunC: [1, 0.7, 0.74],
        sunI: 3.8,
        zen: [0.2, 0.22, 0.5],
        hor: [0.95, 0.66, 0.72],
        low: [0.26, 0.14, 0.3],
        glow: [0.8, 0.4, 0.4],
        cloudC: [1.2, 0.8, 0.9],
        cloudD: [0.4, 0.3, 0.5],
        fog: [0.78, 0.55, 0.7, 0.0024],
        env: 0.9,
        bloom: 1.25,
        sat: 1.12,
      },
    ],
    [
      5,
      {
        sun: [200, 34],
        sunC: [0.5, 0.75, 1],
        sunI: 1.2,
        zen: [0.01, 0.04, 0.08],
        hor: [0.06, 0.16, 0.2],
        low: [0.01, 0.03, 0.04],
        glow: [0.1, 0.2, 0.2],
        disc: [0.8, 0.9, 1],
        stars: 1,
        cloudC: [0.1, 0.16, 0.2],
        cloudD: [0.02, 0.04, 0.06],
        fog: [0.03, 0.09, 0.12, 0.002],
        env: 0.8,
        bloom: 1.6,
        sat: 1.15,
      },
    ],
  ],
  unfold(w) {
    const restore = bookmark();
    return () => {
      fit(w);
      w.onSize = (reading) => {
        fit(w);
        const label = labels[1];
        if (Math.round(reading) === 2 && readingApp(false, label)) return 2;
      };
      restore((i, section, control) => {
        const jump = labels[i - 1];
        if (!i) return scrollTo({ top: 0, behavior: 'instant' });
        const base = w.scrollFor(i);
        scrollTo({ top: control ? base : base - jump._anchor, behavior: 'instant' });
      });
    };
  },
  title: (w) => ({ w: land.box.w / (sideways.matches ? 1 - column : 1), h: land.box.h * 0.82 }),
  fov(w, lens, u) {
    // Pull back just enough to keep even the top windows inside short,
    // broad frames. Sideways phones have a whole column of night sky.
    if (sideways.matches || w.W < w.H * 0.9) return lens;
    const fraction = ((labels[1]._h || labels[1].offsetHeight) + 46) / innerHeight;
    const night = rise(w, u, 2);
    return lens * (1 + night * 0.29 * smooth(0.29, 0.56, fraction));
  },
  offset(w, u, tall) {
    if (sideways.matches) return [column * 0.5, -0.045];
    let k = 0;
    for (let i = 0; i < labels.length; ++i) {
      const l = labels[i];
      k = Math.max(k, rise(w, u, i + 1) * ((l._h || l.offsetHeight) + 46));
    }
    const reserve = tall ? 0.17 * Math.min(1, u) : 0;
    const margin = rise(w, u, 2) * (tall ? 0.038 : 0.012);
    return [0, Math.max(0, Math.min(0.27, k / (innerHeight * 2)) - reserve) - margin];
  },

  *build(w) {
    w.spare = document.documentElement.hasAttribute('data-low-power');
    time = new Time(w.look, w.spare ? 160 : 256, w.spare ? 352 : w.phone ? 512 : 768);
    land = build(w, time);
    w.time_ = time;
    w.land = land;
    land.windows = windows(w, SPOT.bomb);
    choose();
    apps.onFrame(({ d }) => {
      choose(d);
      if (!document.documentElement.classList.contains('lit')) return;
      if (w.still) w.run(0);
      else drop(SPOT.blocks[0] + (d < 0 ? -16 : 16), SPOT.blocks[1], 0.35, 6);
    });
    w.boom = () => boom(w);
    // A settling step advances the ripples but doesn't need a new
    // full-size map. Mix the eras once, just before they are drawn.
    w.pre.push(() => time.set(w.u, WAYS));
    yield;
    for (const [x, z, a, s] of w.narrow
      ? [
          [14, -34, 1.35, 7],
          [-13, 34, 1.3, 7],
          [31, 0, -1, 6],
        ]
      : [
          [31, -12, 1.3, 7],
          [-34, 17, 1.15, 7],
          [2, -2, 1.7, 6],
        ])
      drop(x, z, a, s);
    yield 'open';
  },
  tick(w, dt, u) {
    const t = w.t;
    time.uni.uT.value = t;
    if (dt) time.step(dt);
    land.size.value = w.H * w.look.scale * 1.5;
    const fade = Math.exp(-dt * (t - boomAt > 9 ? 2.16 : 0.16));
    for (let i = 0; i < 3; i++) odd[i] *= fade;
    time.uni.uOdd.value.set(odd[0], odd[1], odd[2], 0);
    // stones that nobody threw
    next -= dt;
    if (next < 0) {
      next = 3.4 + r() * 4;
      const a = r() * TAU;
      drop(
        w.A.x + Math.cos(a) * 26,
        w.A.z + Math.sin(a) * 15,
        (r() < 0.3 ? -1 : 1) * (0.7 + r() * 0.5),
        5.5 + r() * 2.5,
      );
    }
    land.claim.value = smooth(1.68, 1.97, u) * smooth(2.44, 2.1, u);
    if (land.bomb.visible && late) {
      const age = t - boomAt;
      arrive(w.still ? +allHere : smooth(0.32, 1.07, age) * smooth(14.32, 13.61, age));
    }
    land.windows.step(u, t);
    if (!w.still && land.bomb.visible && Math.abs(u - 2) < 0.4) {
      fuse -= dt;
      if (fuse < 0) boom(w);
    }
    // they are above all this
    land.mantas.forEach((m, i) => {
      const a = t * (0.05 + i * 0.008) + i * 2.1,
        R = 40 + i * 13;
      m.position.set(
        Math.cos(a) * R * 1.25,
        17 + i * 3 + Math.sin(t * 0.3 + i) * 1.6,
        Math.sin(a * 1.3) * R * 0.62 - 8,
      );
      const b = a + 0.02;
      m.rotation.set(
        0,
        Math.atan2(m.position.x - Math.cos(b) * R * 1.25, m.position.z - (Math.sin(b * 1.3) * R * 0.62 - 8)),
        Math.sin(a * 1.3) * 0.3,
      );
    });
    // the words come and go like water
    // A keyboard jump moves the print at once. Let the lens catch up
    // without taking the focused link back under the water.
    if (shortcut && (Math.abs(scrollY - shortcut.y) > 1 || Math.abs(Math.min(4, u) - shortcut.at) < 0.2))
      shortcut = null;
    printShore(w, shortcut?.at ?? u);
  },
  tap(w, ray, u) {
    if (land.windows.hit(ray)) {
      if (!w.still) drop(SPOT.bomb[0], SPOT.bomb[1], 0.58, 6);
      return;
    }
    // A ray through the fuse meets the water far behind the bomb.
    // Test its actual sphere and the letters, even at a shallow angle.
    if (land.bomb.visible && Math.abs(u - 2) < 0.5) {
      if (
        ray.distanceToPoint(land.bomb.position) < land.bomb.scale.x * 1.24 ||
        land.blocks.some((b) => b.visible && ray.distanceToPoint(b.position) < land.apart * 0.85)
      )
        return boom(w);
    }
    const p = w.floor(ray, 0);
    if (!p) return;
    drop(p.x, p.z, 1.45, 7.5);
    w.shake = Math.min(1, w.shake + 0.12);
  },
});
function printShore(w, u) {
  const title = smooth(0.48, 0.16, u);
  if (intro && title !== intro._up) {
    intro._up = title;
    intro.style.setProperty('--up', title.toFixed(3));
  }
  labels.forEach((l, i) => {
    // The camera already eases into place. The water must be level as soon as it stops.
    const up = rise(w, u, i + 1);
    if (up !== l._up) {
      l._up = up;
      l.style.setProperty('--up', up.toFixed(3));
      l.classList.toggle('in', up > 0.02);
    }
    if (up > 0.02) lift(l, w, i);
  });
}
// Measure once on layout. Long labels rise through a single opening with
// the page, so even a stationary camera can read every line. At the studio
// the link and the arrows arrive together at the camera's normal stop.
function lift(l, w, i) {
  const amount = Math.min(l._travel, Math.max(0, scrollY - w.scrollFor(i + 1) + l._anchor));
  if (amount === l._lift) return;
  l._lift = amount;
  l.style.setProperty('--lift', -amount + 'px');
}
function fit(w) {
  if (!document.documentElement.classList.contains('lit')) return;
  const reserve = sideways.matches ? 85 : Math.round(innerHeight * 0.42);
  const sizes = labels.map((l) => {
    const page = l.querySelector('.cols'),
      height = page.offsetHeight;
    let cut = Math.min(height, Math.max(170, innerHeight - reserve));
    const apps = page.querySelector('.apps');
    let anchor = (height - cut) / 2;
    if (apps && height > cut) {
      const box = apps.getBoundingClientRect(),
        top = page.getBoundingClientRect().top;
      const start = Math.max(0, Math.floor(box.top - top) - 6);
      const end = Math.ceil(box.bottom - top) + 8;
      // Avoid shearing a line of the studio bio across the top edge.
      // If the note needs more room it follows on the next scroll.
      cut = Math.min(cut, height - start <= cut ? height - start : end - start);
      anchor = Math.min(height - cut, Math.max(start, end - cut));
    }
    return { cut, travel: height - cut, anchor };
  });
  column = labels[0].offsetWidth / innerWidth;
  labels.forEach((l, i) => {
    const { cut, travel, anchor } = sizes[i];
    l._h = cut;
    l._travel = travel;
    l._anchor = anchor;
    l.style.setProperty('--cut', cut + 'px');
    const more = Math.max(travel * 2, Math.max(anchor, travel - anchor) / 0.23 - innerHeight * 1.68);
    l.parentElement.style.setProperty('--more', Math.ceil(more) + 'px');
  });
  w.measure();
  labels.forEach((l, i) => lift(l, w, i));
}
const size = new ResizeObserver(() => fit(window.world));
for (const l of labels) size.observe(l.querySelector('.cols'));
addEventListener(
  'scroll',
  () => {
    labels.forEach((l, i) => {
      if (l._up > 0 && l._travel) lift(l, window.world, i);
    });
  },
  { passive: true },
);
document.addEventListener('focusin', ({ target }) => {
  const label = target.closest?.('.label');
  if (!label || !target.matches(':focus-visible') || !document.documentElement.classList.contains('lit'))
    return;
  const link = target.getBoundingClientRect(),
    page = label.querySelector('.cols').getBoundingClientRect();
  const centre = (link.top + link.bottom) * 0.5 - page.top - label._h / 2;
  const top =
    world.scrollFor(1 + labels.indexOf(label)) - label._anchor + Math.min(label._travel, Math.max(0, centre));
  scrollTo({ top, behavior: 'instant' });
  shortcut = { at: labels.indexOf(label) + 1, y: scrollY };
  printShore(world, shortcut.at);
});
