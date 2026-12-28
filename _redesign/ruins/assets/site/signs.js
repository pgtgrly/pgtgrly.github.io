/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The black stones the words are let into, and where each one stands.
import { V, at, ball } from './kit/geo.js';
import { box } from './lean.js';
import { rect, mould, plate, eave, arch } from './shapes.js';

// a place on the screen, turned into a place in the city: d metres in front of the camera, sx and sy from -1 to 1
export function spot([, P, A, fov], d, sx, sy, w, h, o = {}) {
  const p = V(...P),
    f = V(...A)
      .sub(p)
      .normalize(),
    r = f
      .clone()
      .cross(V(0, 1, 0))
      .normalize(),
    u = r.clone().cross(f),
    t = Math.tan((fov * Math.PI) / 360),
    asp = o.aspect ?? innerWidth / innerHeight,
    tall = asp < 0.9,
    k = tall ? 1.7 : 1;
  const hh = d * t * k,
    hw = hh * Math.max(asp, tall ? 0 : 1.5),
    c = p
      .clone()
      .addScaledVector(f, d)
      .addScaledVector(r, sx * hw)
      .addScaledVector(u, sy * hh),
    toMe = p.clone().sub(c);
  return {
    at: [c.x, c.y, c.z],
    ry: Math.atan2(toMe.x, toMe.z) + (o.turn || 0),
    rx: o.rx || 0,
    w,
    h,
    px: tall ? 100 : 90,
    ...o,
  };
}
// the stone itself, with a carved frame. foot is the height of the ground under it
export function stone(bag, s, foot = 0, kind = 'step') {
  const b = bag.in(...s.at, s.ry, 1, s.rx),
    { w, h } = s,
    t = 0.3;
  b.put('slab', at(box(w, h, 0.5, 0.03, 1), 0, 0, -0.25));
  const F = 'carve';
  b.put(
    F,
    at(box(w + t * 2, t, 0.72, 0.05, 1), 0, h / 2 + t / 2, -0.22),
    at(box(w + t * 2, t, 0.72, 0.05, 1), 0, -h / 2 - t / 2, -0.22),
    at(box(t, h, 0.72, 0.05, 1), -w / 2 - t / 2, 0, -0.22),
    at(box(t, h, 0.72, 0.05, 1), w / 2 + t / 2, 0, -0.22),
  );
  b.put(
    'gold',
    at(box(w - 0.02, 0.045, 0.05), 0, h / 2 - 0.02, 0.0),
    at(box(w - 0.02, 0.045, 0.05), 0, -h / 2 + 0.02, 0.0),
    at(box(0.045, h, 0.05), -w / 2 + 0.02, 0, 0.0),
    at(box(0.045, h, 0.05), w / 2 - 0.02, 0, 0.0),
  );
  for (const x of [-1, 1])
    for (const y of [-1, 1])
      b.put('gold', at(ball(0.12, 10, 6), x * (w / 2 + t / 2), y * (h / 2 + t / 2), 0.15));
  const top = h / 2 + t;
  if (kind === 'step')
    for (let i = 0; i < 3; i++)
      b.put(
        'pale',
        at(box((w + t * 2) * [1, 0.62, 0.28][i], 0.32, 0.7, 0.05, 1), 0, top + 0.16 + i * 0.32, -0.22),
      );
  if (kind === 'roof') {
    const e = eave(w + t * 2, 0.8, {
        over: 0.55,
        rise: 0.85,
        curl: 0.3,
        topw: 0.6,
        nu: 10,
        nv: 4,
        thick: 0.08,
      }),
      q = b.in(0, top, -0.22);
    q.put('roof', e.roof);
    q.put('wood', e.under);
    q.put('verd', e.hips);
  }
  if (kind === 'arch') {
    const p = arch('foil', w * 0.62, 1.0, { foils: 5 }),
      q = b.in(0, top, 0.1);
    q.put(
      'pale',
      plate(
        [
          [-w * 0.5, 0],
          [w * 0.5, 0],
          [w * 0.34, 0.75],
          [0, 1.35],
          [-w * 0.34, 0.75],
        ],
        0.62,
      ),
      at(ball(0.24, 12, 8), 0, 1.45, -0.3),
    );
    q.put('zell', plate([...p].reverse(), 0.06).translate(0, 0, 0.03));
  }
  if (kind === 'low') {
    b.put('pale', at(box((w + t * 2) * 1.04, 0.16, 0.8, 0.04, 1), 0, top + 0.06, -0.22));
    for (let i = 0; i < 9; i++)
      b.put('pale', at(box(0.24, 0.26, 0.5, 0.04, 1), ((i - 4) * (w + t)) / 9, top + 0.24, -0.22));
  }
  const low = s.at[1] - h / 2 - t - foot;
  if (low > 0.05 && !s.hung) {
    const q = bag.in(s.at[0], foot, s.at[2], s.ry);
    q.put(
      'pale',
      mould(rect(w + t * 2 + 0.2, 1.1), [
        [0.35, -1.5],
        [0.35, low * 0.45],
        [0.1, low * 0.6],
        [0.1, low * 0.9],
        [0.2, low],
      ]).translate(0, 0, -0.25),
    );
  }
}
