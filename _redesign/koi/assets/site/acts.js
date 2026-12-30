/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the robot and his dog do along the river. They are always a little ahead of whoever scrolls: he opens the gate, they
// ride on the raft, hang over the bridge, get wet under the bamboo, let the boats go, and at the end they only watch.
import { at, on, spin } from './solids.js';
import { sin, cos, abs, PI, ease, clip, mix } from './paintbox.js';
import { LEVEL } from './course.js';

export function cast(shop, people) {
  const put = (thing, place, look) => shop.put(thing, place, look);
  let W = 7,
    marks = null;
  const mind = { joy: 0 };
  const { botch, fetch } = people;
  return {
    mind,
    size(s, river, side, edges) {
      if (!side) return;
      W = river.half * 2;
      const box = (i) => river.box(s.frames[i], s.frames[i].board),
        view = (i) => river.box(s.frames[i], s.frames[i].view);
      marks = { gate: side.gate, span: side.span, raft: box(1), slab: box(2), sheet: box(3), end: view(4), shape: river.shape, wide: s.W > s.H }; // prettier-ignore
      void edges;
    },
    step(s, dt) {
      mind.joy = clip(mind.joy - dt * 0.4);
    },
    put(s, { u, t, gate, turned, mid }, near, far) {
      const { x: _, ...m } = marks,
        blink = sin(t * 1.3) > 0.985 ? 0.1 : 1;
      const open = { open: blink };
      if (u < 0.8 && m.gate.z < near + 2 && m.gate.z > far) {
        // he turns the wheel, on a plank at the side of the gate, and the dog pulls
        const w = m.gate.wide,
          z = m.gate.z + 0.95,
          a = turned,
          k = 0.3;
        const reach = (o) => [-(1.6 + 1.5 * cos(a + o)) * 0.8, 6.2 + 1.7 * sin(a + o), 1.5];
        botch(put, on(at(w - 1.0, 1.05, z + 0.45, k), spin(0, -0.35, 0)), { turn: 0.25, nod: -0.25, tip: 0.1 * sin(a), lean: 0.08 * sin(a), left: reach(0).map((v, i) => (i ? v : v - 0.2)), right: [reach(PI)[0] + 3.8, reach(PI)[1], 1.6], ...open, joy: gate > 0.98 ? 1 : 0 }); // prettier-ignore
        fetch(put, on(at(-w + 1.25, 1.05, z + 0.5, 0.34), spin(0, 0.45, 0)), { turn: 0.1, nod: -0.2 + 0.1 * sin(a * 2), howl: gate > 0.98 ? 0.5 + 0.5 * sin(t * 6) : 0.1, wag: sin(t * 11), ...open, joy: gate > 0.98 ? 1 : 0 }); // prettier-ignore
      }
      if (u > 0.55 && u < 1.45) {
        const r = m.raft,
          k = m.wide ? 0.42 : 0.3;
        botch(put, on(at(m.wide ? r.x1 + 0.9 : r.x0 + 1.15, LEVEL, (m.wide ? mix(r.z0, r.z1, 0.7) : r.z0 + 0.5), k), spin(0, 0.25, 0)), { turn: 0.15 * sin(t * 0.6), nod: -0.35, tip: 0.06 * sin(t * 0.9), left: [-2.2, 3 + 0.2 * sin(t * 1.4), 1.6], right: [2.7, 7.6 + 0.6 * sin(t * 2.2), 0.8], ...open, joy: mind.joy > 0.2 ? 1 : 0 }); // prettier-ignore
      }
      if (u > 1.2 && u < 1.9 && m.span.z < near + 2 && m.span.z > far) {
        const y = 2.5 + 1.0,
          z = m.span.z + 0.35;
        const lift = mind.joy;
        botch(put, on(at(-1.25, y, z, 0.34), spin(0.12, 0.2, 0)), { nod: 0.1, turn: 0.2 * sin(t * 0.5), left: [-2.6, 5.2, 2.0], right: [2.4, 7.5 + 1.3 * abs(sin(t * 3)) * (0.3 + lift), 1.6], ...open, joy: 1 }); // prettier-ignore
        fetch(put, on(at(1.35, y + 0.0, z - 0.25, 0.36), spin(0, -0.25, 0)), {
          nod: 0.12,
          howl: 0.3 + 0.3 * sin(t * 5),
          wag: sin(t * 12),
          ...open,
        });
      }
      if (u > 1.6 && u < 2.45) {
        const r = m.slab,
          x = m.wide ? r.x0 - 1.6 : r.x1 - 1.3;
        fetch(put, on(at(x, LEVEL, m.wide ? mix(r.z0, r.z1, 0.55) : r.z0 + 0.85, m.wide ? 0.4 : 0.3), spin(0, -0.3, 0)), { sit: 1, nod: -0.25, turn: 0.15 * sin(t * 0.7), wag: sin(t * 7), ...open }); // prettier-ignore
      }
      if (u > 2.6 && u < 3.4) {
        const r = m.sheet,
          x = m.wide ? r.x1 + 1.1 : r.x0 + 1.25;
        botch(put, on(at(x, 0.1, m.wide ? mix(r.z0, r.z1, 0.62) : r.z0 - 0.75, m.wide ? 0.42 : 0.31), spin(0, 0.3, 0)), { nod: -0.25, left: [-1.4, 3.4, 3], right: [1.4, 3.4 + 0.3 * sin(t * 2), 3], ...open }); // prettier-ignore
      }
      if (u > 3.6) {
        // out of the way of all words, and with the best view of the name
        const z = m.end.z1 + (m.wide ? 0.4 : 0.1),
          x = m.wide ? W * 0.3 : W * 0.2,
          k = m.wide ? 0.3 : 0.19;
        botch(put, on(at(x, 0.06, z, k), spin(0, -0.3, 0)), {
          nod: -0.45,
          turn: -0.2,
          left: [-2.6, 7.4, 0.8],
          right: [2.2, 3, 1.4],
          ...open,
          joy: 1,
        });
        fetch(put, on(at(x + 5.4 * k, 0.06, z + 0.1, k * 1.06), spin(0, -0.5, 0)), {
          sit: 1,
          nod: -0.45,
          wag: sin(t * 9),
          ...open,
        });
      }
      void [mid, ease];
    },
  };
}
