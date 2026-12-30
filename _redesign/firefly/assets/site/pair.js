/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two robots, put together from their pieces and moved. Whoever uses them says where they are, where they look, and
// what the arms do. `m` is metres for one px of the painting.
import * as P from './paint/pair.js';
import { sin, max, min, clip, TAU } from './paintbox.js';

export function pair({ S, T }) {
  const q = {};
  let ready = false;
  // a piece at x, y of the painting, from the feet at p
  const put = (name, p, x, y, up, how) =>
    T.put(q[name], p.x + (p.flip ? -x : x) * p.m, p.y + y * p.m, p.z + up, p.m * (how?.k ?? 1), {
      ...p.how,
      ...how,
      flip: how?.back ? !p.flip : p.flip,
    });
  const arm = (p, x, y, to, up) => {
    const s = p.flip ? -1 : 1;
    if (to.x === undefined)
      return put('arm', p, x, y, up, {
        turn: p.flip ? Math.PI - to[0] : to[0],
        bend: s * to[1],
        flip: false,
      });
    const dx = to.x - (p.x + s * x * p.m),
      dy = to.y - (p.y + y * p.m),
      k = Math.hypot(dx, dy) / p.m / 74,
      bow = to.bow ?? 0.5;
    put('arm', p, x, y, up, {
      turn: Math.atan2(dy, dx) - bow / 2,
      bend: bow,
      flip: false,
      k: k * (1 + (bow * bow) / 24),
      tall: 1 / k,
    });
  };
  const o = {
    q,
    get ready() {
      return ready;
    },
    *paint(fine = S.fine) {
      if (ready) return;
      const f = { fine };
      q.botch = S.paint(68, 76, P.botch, { ...f, ay: 0.98 });
      q.head = S.paint(118, 96, P.head, f);
      q.eyes = S.paint(48, 34, P.eyes, f);
      q.shut = S.paint(48, 34, (c) => P.eyes(c, { shut: true }), f);
      q.antenna = S.paint(30, 54, P.antenna, { ...f, ay: 0.96 });
      q.arm = S.paint(84, 34, P.arm, { ...f, ax: 0.02 });
      yield;
      q.fetch = S.paint(84, 90, P.fetch, { ...f, ax: 0.46, ay: 0.98 });
      q.muzzle = S.paint(92, 56, P.muzzle, { ...f, ax: 0.6, ay: 0.6 });
      q.small = S.paint(40, 26, (c) => P.eyes(c, { gap: 9, w: 4.6, h: 7 }), f);
      q.smallshut = S.paint(40, 26, (c) => P.eyes(c, { gap: 9, w: 4.6, shut: true }), f);
      q.floppy = S.paint(56, 32, P.floppy, { ...f, ax: 0.08 });
      q.pricked = S.paint(28, 46, P.pricked, { ...f, ay: 0.9 });
      q.wire = S.paint(64, 18, P.wire, { ...f, ax: 0.02 });
      yield;
      q.trot = S.paint(108, 54, P.trot, { ...f, ay: 1.44 });
      q.leg = S.paint(30, 48, P.leg, { ...f, ay: 0.14 });
      q.lantern = S.paint(36, 56, P.lantern, { ...f, ay: 0.06 });
      q.net = S.paint(118, 104, P.net, { ...f, ax: 0.03, ay: 0.32 });
      q.botchBack = S.paint(118, 156, P.botchBack, { ...f, ax: 0.5, ay: 0.97 });
      q.fetchBack = S.paint(88, 116, P.fetchBack, { ...f, ax: 0.5, ay: 0.97 });
      ready = true;
    },
    // look: where to, -1 to 1 each. left and right: [turn, bend] of the arms, or { x, y } in the valley that the hand is
    // to be at: they are hoses, so they are as long as it takes. nod: his head tips
    botch(
      p,
      t,
      {
        look = [0, 0],
        left = [2.2, 0.5],
        right = [0.9, -0.5],
        nod = 0,
        lift = 0,
        blink = false,
        bend = 0,
      } = {},
    ) {
      const y = -lift - 1.2 * sin(t * 1.9);
      arm(p, 20, -52 + y, right, -0.01);
      put('botch', p, 0, 0, 0, {});
      const hx = look[0] * 3,
        hy = -108 + y * 1.4 + look[1] * 3;
      put('antenna', p, hx + 10, hy - 40, 0.005, { turn: nod * 0.5, lean: bend + 0.06 * sin(t * 2.3) });
      put('head', p, hx, hy, 0.01, { turn: nod });
      put(blink ? 'shut' : 'eyes', p, hx + look[0] * 9, hy + 5 + look[1] * 8, 0.02, { glow: 1, turn: nod });
      arm(p, -20, -50 + y, left, 0.03);
      const s = p.flip ? -1 : 1;
      return { x: p.x + s * (hx + 8) * p.m, y: p.y + (hy - 84) * p.m, z: p.z + 0.02 }; // the knob on his antenna
    },
    // up: how far she has jumped, in px. wag: 0 to 1. ear: how it flies
    fetch(p, t, { look = [0, 0], up = 0, wag = 0.4, ear = 0, blink = false, tip = 0 } = {}) {
      const at = { ...p, y: p.y - up * p.m },
        s = p.flip ? -1 : 1;
      put('wire', at, 34, -26, -0.02, {
        turn: p.flip ? Math.PI + 0.9 : -0.9,
        bend: s * (0.3 + wag * 0.7 * sin(t * 13)),
        flip: false,
      });
      put('fetch', at, 0, 0, 0, {});
      const x = -10 + look[0] * 3,
        y = -92 + look[1] * 3 + 1.2 * sin(t * 2.6),
        turn = s * tip;
      put('pricked', at, x - 14, y - 26, 0.004, { turn });
      put('muzzle', at, x, y, 0.01, { turn });
      put(blink ? 'smallshut' : 'small', at, x - 7 + look[0] * 6, y - 11 + look[1] * 4, 0.02, {
        glow: 1,
        turn,
      });
      const drop = clip(1 - ear);
      put('floppy', at, x + 20, y - 24, 0.03, {
        turn: p.flip ? Math.PI - 1.3 * drop + 0.4 * ear : 1.3 * drop - 0.4 * ear,
        bend: s * (0.5 * drop + 0.08 * sin(t * 2.1)),
        flip: false,
      });
    },
    // Fetch on her way. `pace`: how far through a step, in turns. `going`: 0 when she stands. Gives where the jar's light is
    trot(p, t, { pace = 0, going = 1, look = [0, 0], blink = false } = {}) {
      const s = p.flip ? -1 : 1,
        up = -Math.abs(sin(pace * TAU)) * 5 * going,
        swing = (k) => sin((pace + k) * TAU) * 0.62 * going;
      for (const [x, k] of [[-22, 0.5], [32, 0]]) put('leg', p, x, -36 + up, -0.03, { turn: s * swing(k), tint: [0.62, 0.62, 0.72] }); // prettier-ignore
      put('wire', p, 44, -58 + up, -0.02, {
        turn: p.flip ? Math.PI + 1 : -1,
        bend: s * (0.4 + 0.6 * sin(t * 12)),
        flip: false,
      });
      put('trot', p, 0, up, 0, {});
      for (const [x, k] of [[-30, 0], [24, 0.5]]) put('leg', p, x, -34 + up, 0.01, { turn: s * swing(k) }); // prettier-ignore
      const x = -44 + look[0] * 2,
        y = -88 + up * 1.5 + look[1] * 2,
        swaying = 0.16 * sin(pace * TAU * 2 + 1) * going + 0.05 * sin(t * 1.7);
      put('pricked', p, x - 14, y - 26, 0.014, { turn: s * 0.1 });
      put('muzzle', p, x, y, 0.02, {});
      put(blink ? 'smallshut' : 'small', p, x - 7 + look[0] * 6, y - 11 + look[1] * 4, 0.03, { glow: 1 });
      put('floppy', p, x + 20, y - 24, 0.04, {
        turn: p.flip ? Math.PI - 1.1 + 0.2 * going : 1.1 - 0.2 * going * (1 + sin(pace * TAU * 2)),
        bend: s * 0.4,
        flip: false,
      });
      put('lantern', p, x - 40, y + 9, 0.05, { turn: swaying, glow: 0.7 });
      return { x: p.x + s * (x - 40 - swaying * 30) * p.m, y: p.y + (y + 40) * p.m, z: p.z + 0.06 };
    },
    // both of them from behind, looking at what we look at
    back(him, her, t, { nod = 0, wag = 0.5 } = {}) {
      const set = (s, p, dx, dy, up, how) => T.put(q[s], p.x + dx * p.m, p.y + dy * p.m, p.z + up, p.m, { ...p.how, ...how }); // prettier-ignore
      set('wire', her, 0, -6, -0.02, { turn: -2.5 + 0.2 * sin(t * 2), bend: 0.8 * wag * sin(t * 11) });
      set('fetchBack', her, 0, 0, 0, {});
      set('pricked', her, 17, -102, -0.01, { turn: 0.12 });
      set('floppy', her, -20, -100, 0.02, { turn: 2.1 + 0.1 * sin(t * 1.9), bend: -0.5 });
      set('botchBack', him, 0, 0, 0.01, { turn: nod * 0.4 });
      set('antenna', him, 9, -144, 0.005, { lean: nod });
    },
    // the way from p to something, for eyes
    towards(p, x, y, high = 100) {
      const dx = (x - p.x) / p.m,
        dy = (y - p.y) / p.m + high,
        far = Math.hypot(dx, dy) + 60;
      return [(p.flip ? -dx : dx) / far, max(-1, min(1, dy / far))];
    },
  };
  return o;
}
