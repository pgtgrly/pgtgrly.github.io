/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words are HTML. The page lays them on enamel plates that hang in the room, at their own size, wherever the camera goes.
import * as T from '../kit/three.min.js';
import { at, box, can, join, mesh, paint, painted, ring } from '../kit/geo.js';
import { smooth } from '../kit/shape.js';
import { BRAND } from '../kit/studio.js';
import { BACK } from '../run/lay.js';
import { BRASS, ICE, NAVY } from '../shared.js';
import { readingApp } from '../reader.js';
import { frameOf, PAGE } from './camera.js';

// the enamel, and the edge round it
const PLATE = {
  cream: ['#efe6d0', '#b8372a'],
  orange: [BRAND.orange, BRAND.ink],
  ice: [ICE, NAVY],
  black: ['#14181b', '#d9a441'],
};
const brass = (g) => paint(g, ...BRASS);
const corners = [
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
];

function enamel([face, edge], W, H) {
  const lie = Math.PI / 2;
  return join([
    at(paint(box(W + 0.5, H + 0.5, 0.16, 0.07), edge, 0.3), 0, 0, -0.04),
    paint(at(box(W + 0.22, H + 0.22, 0.16, 0.07), 0, 0, 0.02), face, 0.34),
    ...corners.map(([a, b]) =>
      at(brass(can(0.13, 0.15, 0.1, 14)), a * (W / 2 - 0.12), b * (H / 2 - 0.12), 0.12, lie),
    ),
  ]);
}
// the pins that hold a plate off the wall, or the chains that hang it from the one above
const pins = (W, H) =>
  join(
    corners.map(([a, b]) =>
      at(brass(can(0.09, 0.09, 1.4, 8)), a * (W / 2 - 0.3), b * (H / 2 - 0.3), -0.75, Math.PI / 2),
    ),
  );
const chains = (W, H) =>
  join(
    [-1, 1].flatMap((side) =>
      Array.from({ length: 5 }, (_, i) =>
        at(
          brass(ring(0.13, 0.035, 16, 6)),
          side * W * 0.36,
          H / 2 + 0.14 + i * 0.17,
          0.05,
          0,
          ((i % 2) * Math.PI) / 2,
        ),
      ),
    ),
  );

// where a sign goes, by its stop: the middle of it, or an edge if ax or ay says so
function place(w, s, f, z) {
  const { M } = w,
    c = M.C[s.k],
    { k, spot } = s;
  if (spot?.startsWith('bar')) {
    const b = M.bars[+spot.slice(3)],
      front = 0.2 + b.d / 2;
    const scale = Math.min(
      (b.w - (M.narrow ? 2.4 : 3)) / Math.max(1, s.el.offsetWidth),
      (b.h - 0.2) / Math.max(1, s.el.offsetHeight),
      1 / f.ppu(front),
    );
    return { x: b.x, y: b.y, z: front + 0.02, scale };
  }
  if (!k)
    return f.tall
      ? { x: 0, y: M.bottom - 3.2, z, ay: -0.5 }
      : { x: M.left + 0.4, y: M.bottom + M.H - 0.2, z, ax: 0.5, ay: -0.5 };
  if (f.tall) {
    // the title of the posts stands on the first plank. The others hang under what they are about
    if (k === 4) return { x: 1, y: M.bars[0].y + M.bars[0].h / 2 + 1.2, z, ay: 0.5 };
    // On a narrow wall the rail returns behind the hanging signs.
    // Keep the text plane clear of passing marbles as well as the wire.
    if (k === 2) {
      const front = 1.82;
      const y = f.y + ((c[1] - 6.35 - f.y) * f.ppu(0)) / f.ppu(front);
      return { x: f.x, y, z: front, ay: -0.5 };
    }
    const down = k === 1 ? 8.2 : 7.4;
    return { x: 0, y: c[1] - down, z, ay: -0.5 };
  }
  const side = c[0] > 0 ? -1 : 1;
  if (k === 2) {
    const front = 1.82,
      pixels = f.ppu(front),
      left = Math.max(9, (w.W / 2 - s.el.offsetWidth) / 2),
      top = Math.max(62, (w.H - w.studioHeight - 1.05 * pixels) / 2);
    return {
      x: f.x + (left - w.W / 2) / pixels,
      y: f.y + (w.H / 2 - top) / pixels,
      z: front,
      ax: 0.5,
      ay: -0.5,
    };
  }
  return { x: side * (k === 4 ? 8.2 : 7.1), y: c[1] + (k === 4 ? 3.6 : 0), z };
}

export function signs(w) {
  const coat = painted({ coat: 1 }),
    list = [...document.querySelectorAll('.sign')].map((el) => ({
      el,
      k: +el.dataset.at,
      kind: el.dataset.plate,
      spot: el.dataset.spot,
      box: [], // what loose marbles bounce off
      tilt: 0,
      group: new T.Group(),
    })),
    keys = document.querySelector('.keys');
  // A sign parked beside the rails must rejoin the printed page.
  w.signal.addEventListener(
    'abort',
    () => {
      for (const { el } of list) el.style.transform = el.style.opacity = '';
    },
    { once: true },
  );
  for (const s of list) {
    if (s.kind === 'none') continue;
    w.boxes.push(s.box);
    w.scene.add(s.group);
  }

  const build = (s, up) => {
    const { W, H, group } = s;
    for (const old of group.children) old.geometry.dispose();
    group.clear();
    s.plate = mesh(enamel(PLATE[s.kind], W, H), coat);
    group.add(s.plate, mesh(up ? chains(W, H) : pins(W, H), coat));
    group.position.set(s.x, s.y, s.z - 0.1);
    const [a, b] = [W / 2 + 0.3, H / 2 + 0.3];
    s.box.splice(0, 6, s.x - a, s.y - b, s.z - 0.3, s.x + a, s.y + b, s.z + 0.08);
  };
  // every plate is as big as its words. A plate that hangs from another starts where that one ends
  const fit = () => {
    const top = [],
      lower = (w.lower = []),
      over = (w.over = []); // for each stop, how far the plates go on below the window
    w.studioHeight = list.reduce((v, s) => (s.k === 2 ? v + s.el.offsetHeight : v), 0);
    list.forEach((s, i) => {
      const f = frameOf(w, s.k),
        p = place(w, s, f, BACK - 0.75),
        up = s.spot === 'hung' ? list[i - 1] : null;
      s.off = false;
      s.el.style.transform = 'none';
      s.w = s.el.offsetWidth;
      s.h = s.el.offsetHeight;
      s.s = p.scale || 1 / f.ppu(p.z);
      s.W = s.w * s.s;
      s.H = s.h * s.s;
      if (up) p.y = up.y - up.H / 2 - (f.tall ? 0.75 : 1.05);
      s.x = s.origin = p.x + (p.ax ?? 0) * s.W;
      s.slide = s.k === 2 ? (f.tall ? 1 : -1) : 0;
      s.y = s.rest = p.y + (p.ay ?? 0) * s.H;
      s.z = p.z;
      if (s.kind !== 'none') build(s, up);
      // On a short, wide phone the sole button is on the opposite side.
      const clear = keys && (s.slide !== -1 || keys.getBoundingClientRect().left < w.W * 0.55);
      const free = (w.H - (clear ? innerHeight - keys.getBoundingClientRect().top : 6)) / f.ppu(p.z),
        foot = f.y + w.H / f.ppu(p.z) / 2 - (s.y - s.H / 2 - 0.35);
      const head = f.y - s.y - s.H / 2 + (w.H / 2 - 116) / f.ppu(p.z);
      if (f.tall && s.k > 0) top[s.k] = Math.min(top[s.k] ?? Infinity, head);
      over[s.k] = Math.max(over[s.k] ?? 0, foot - free, 0);
    });
    // A tall sign can use the space above it. Only pan to read what still will not fit.
    for (let i = 1; i < over.length; i++) {
      const safe = i === 2 && w.W / w.H < 0.9 ? 1 : Infinity;
      lower[i] = Math.max(0, Math.min(top[i] || 0, over[i], safe));
      over[i] -= lower[i];
    }
  };
  fit();
  w.onSize = (at) => {
    fit();
    // A lower sign can fit in portrait and still need its chain raised
    // when the same visitor is reading an app on the landscape wall.
    if (Math.abs(at - 2) < 0.18 && w.over[2] && readingApp(false)) return 2 + PAGE;
  };

  /* every frame: the same matrix for the words as the camera has for the plate */
  const clip = new T.Matrix4();
  const lay = (s) => {
    // The words are for those who stand in front of the plate. From beside the rails they would be cut off, and lie on top of the marbles.
    const shows = (1 - smooth(0.2, 0.55, w.close ?? 0)).toFixed(2);
    if (shows !== s.shows) s.el.style.opacity = s.shows = shows;
    const e = clip.elements,
      k = s.s,
      up = s.y + s.H / 2, // it turns on its top edge
      c = Math.cos(s.tilt) * k,
      n = Math.sin(s.tilt) * k,
      row = (i) => [
        e[i] * k,
        e[i + 8] * n - e[i + 4] * c,
        e[i] * (s.x - s.W / 2) + e[i + 4] * up + e[i + 8] * s.z + e[i + 12],
      ],
      [r0, r1, r3] = [row(0), row(1), row(3)],
      rx = r3.map((v, i) => ((r0[i] + v) * w.W) / 2),
      ry = r3.map((v, i) => ((v - r1[i]) * w.H) / 2),
      d = r3[2],
      top = ry[2] / d,
      foot = (ry[2] + ry[1] * s.h) / (d + r3[1] * s.h);
    if (Math.abs(Math.min(w.u, 5) - s.k) > 0.78 || d < 0.5 || top > w.H * 1.4 || foot < -w.H * 0.4) {
      if (!s.off) s.el.style.transform = 'translate(-200vw,0)';
      s.off = true;
      return;
    }
    s.off = false;
    const f = (v) => +(v / d).toFixed(7);
    s.el.style.transform = `matrix3d(${f(rx[0])},${f(ry[0])},0,${f(r3[0])},${f(rx[1])},${f(ry[1])},0,${f(r3[1])},0,0,1,0,${f(rx[2])},${f(ry[2])},0,1)`;
  };
  // the plate itself turns with its words. A spring brings it back, so it swings a little
  const swing = (s, dt) => {
    if (!s.want && !s.tilt) return;
    s.v = (s.v ?? 0) + ((s.want - s.tilt) * (s.want ? 260 : 120) - s.v * (s.want ? 26 : 8)) * dt;
    s.tilt += s.v * dt;
    if (!s.want && Math.abs(s.tilt) + Math.abs(s.v) < 0.004) s.tilt = s.v = 0;
    const h = s.H / 2;
    s.plate.rotation.x = -s.tilt;
    s.plate.position.set(0, h - Math.cos(s.tilt) * h, Math.sin(s.tilt) * h);
  };
  w.flip = (el, want, ms = 0) => {
    const s = list.find((q) => q.el === el);
    if (s) s.want = want;
    return new Promise((done) => setTimeout(done, ms));
  };
  w.pre.push((dt = 0) => {
    const { cam } = w;
    cam.clearViewOffset();
    cam.updateMatrixWorld();
    clip.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    for (const s of list) {
      // Slide the linked enamel plates out of the way as the camera
      // passes behind them to follow a ball down the return wire.
      if (s.slide) {
        const was = s.x;
        const out = Math.abs(w.u - 2) < 0.5 ? w.close : 1;
        s.x = s.origin + s.slide * out * (s.W / 2 + 22);
        const y = s.rest + (s.slide < 0 ? w.lift : 0);
        if (y !== s.y) {
          s.box[1] += y - s.y;
          s.box[4] += y - s.y;
          s.y = s.group.position.y = y;
        }
        if (was !== s.x) {
          s.group.position.x = s.x;
          s.box[0] += s.x - was;
          s.box[3] += s.x - was;
        }
      }
      swing(s, Math.min(dt, 0.03));
      lay(s);
    }
  });
}
