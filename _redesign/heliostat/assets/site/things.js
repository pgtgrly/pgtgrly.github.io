/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands in the valley: the tower with its white-hot head, the signal lamp, the cradle that carries the studio's lamp
// and its two mechanics, and the mirror that needs a wipe. Drawn in hundredths of a metre.
import { sin, cos, PI, TAU, clip } from './paintbox.js';
import { mount, place, stay } from './rig.js';
import { bronze, shadow, steel, ceramic, ember, flare, under } from './solids.js';
import { mechanic, hound } from './crew.js';

const TEAL = 0x0d5265;

// A lattice of three legs with a round receiver on top. `hot`: 0 to 1. Its head is at [x, high, z]
export function tower(d, { x, z, high }, hot, t) {
  const root = mount(null, x, 0, z, 0.01),
    top = high * 100;
  const leg = (i, y) => {
    const a = (TAU * i) / 3 + 0.5,
      r = 330 - (190 * y) / top;
    return [r * cos(a), y, r * sin(a)];
  };
  const floors = 7;
  for (let j = 0; j < floors; j++) {
    const a = ((top - 260) * j) / floors,
      b = ((top - 260) * (j + 1)) / floors;
    for (let i = 0; i < 3; i++) {
      stay(d.peg, root, steel, ...leg(i, a), ...leg(i, b), 26);
      stay(d.cross, root, shadow, ...leg(i, a), ...leg(i + 1, b), 11);
      stay(d.cross, root, shadow, ...leg(i, b), ...leg(i + 1, b), 14);
    }
  }
  under(d, x, 0, z, 11, 9, 0.55);
  place(d.hub, root, shadow, 0, top - 250, 0, 420, 420, 40, PI / 2);
  place(d.hub, root, ceramic, 0, top - 205, 0, 330, 330, 46, PI / 2);
  // the receiver: tubes that go from steel to white heat
  const glow = clip(hot);
  const c = (k) => Math.round(255 * clip(k));
  const colour =
    (c(0.2 + glow * 1.1) << 16) | (c(0.16 + glow * 0.95 - 0.1) << 8) | c(0.18 + glow * glow * 0.8);
  for (let i = 0; i < 12; i++) {
    const a = (TAU * i) / 12;
    place(
      d.peg,
      root,
      colour,
      118 * cos(a),
      top,
      118 * sin(a),
      60,
      60,
      300,
      PI / 2,
      0,
      0,
      hot > 0.02 ? 2 : 0,
      0.55 + 0.6 * glow,
    );
  }
  place(d.hub, root, colour, 0, top, 0, 230, 230, 296, PI / 2, 0, 0, hot > 0.02 ? 2 : 0, 0.5 + 0.6 * glow);
  place(d.hub, root, ceramic, 0, top + 175, 0, 320, 320, 40, PI / 2);
  place(d.hub, root, ember, 0, top + 200, 0, 280, 280, 14, PI / 2);
  stay(d.peg, root, steel, 0, top + 200, 0, 0, top + 420, 0, 10);
  place(d.ball, root, ember, 0, top + 425, 0, 26, 26, 26, 0, 0, 0, 2, 0.6 + 0.4 * (sin(t * 2) > 0));
  if (hot > 0.01) {
    flare(d, root, 0, top, 170, 1500 + 700 * glow, 0xfff1cf, 1.25 * glow, 0.02);
    flare(d, root, 0, top, 170, 2700, 0xffa94c, 0.55 * glow, 0, true);
  }
}

// A round lamp with shutters on a mast. `open`: 0 to 1, how much of its light comes out
export function lamp(d, { x, y, z, size }, to, open, t) {
  const root = mount(null, x, y, z, size / 700);
  stay(d.peg, root, steel, 0, -300, -30, 0, (-y * 700) / size, -30, 44);
  for (const s of [-1, 1]) {
    stay(d.hub, root, shadow, s * 330, 0, 0, s * 330, -330, -10, 46);
    place(d.ball, root, ember, s * 330, 0, 0, 92);
    place(d.hub, root, bronze, s * 372, 0, 0, 62, 62, 40, 0, PI / 2, 0, 4);
  }
  place(d.cube, root, TEAL, 0, -330, -10, 740, 70, 100);
  place(d.hub, root, bronze, 0, -376, -10, 200, 200, 60, PI / 2, 0, 0, 4);
  // it looks at the rock, so we see it from behind and from the side
  const yaw = Math.atan2(to[0] - x, -(to[2] - z)),
    pitch = Math.atan2(to[1] - y, Math.hypot(to[0] - x, to[2] - z));
  const head = mount(root, 0, 0, 0, 1, 0.5 - pitch * 0.2, -yaw * 0.5 + 0.5 + 0.03 * sin(t * 0.7));
  place(d.lens, head, shadow, 0, 0, 0, 560, 560, 150);
  place(d.dial, head, bronze, 0, 0, 60, 610, 610, 70, 0, 0, 0, 4);
  place(d.dial, head, ceramic, 0, 0, 92, 566, 566, 26);
  place(d.lens, head, 0x2b1f18, 0, 0, 76, 500, 500, 20, 0, 0, 0, 5);
  place(d.lens, head, 0xffe0a0, 0, 0, 84, 440, 440, 12, 0, 0, 0, 2, 0.12 + 1 * open);
  const tilt = 0.12 + 1.25 * open;
  for (let i = 0; i < 7; i++) {
    const h = (i - 3) * 64,
      wide = 2 * Math.sqrt(Math.max(0, 250 * 250 - h * h));
    place(d.bar, head, i % 2 ? TEAL : 0xf0b25c, 0, h, 112, wide, 62, 7, tilt, 0, 0, i % 2 ? 0 : 4);
  }
  flare(d, head, 0, 0, 170, 900, 0xffd68a, 0.9 * open, 0.05);
  flare(d, head, 0, 0, 170, 1500, 0xffab4d, 0.45 * open, 0, true);
}

// The cradle hangs on two ropes before the cliff. The lamp in the middle throws the apps on the rock
export function cradle(d, { x, y, z, wide, high }, busy, t, on) {
  const k = wide / 900,
    root = mount(null, x, y + 0.04 * sin(t * 0.8), z, k, 0, 0.02 * sin(t * 0.5), 0.006 * sin(t * 0.9));
  place(d.cube, root, shadow, 0, -52, 0, 930, 80, 250);
  place(d.bar, root, bronze, 0, -8, 0, 960, 18, 280, 0, 0, 0, 4);
  place(d.bar, root, ceramic, 0, -52, 128, 860, 46, 8);
  for (let i = 0; i < 9; i++)
    place(d.bar, root, i % 2 ? shadow : ember, (i - 4) * 95, -52, 134, 60, 24, 6, 0, 0, -0.5);
  for (const s of [-1, 1]) {
    stay(d.peg, root, steel, s * 440, -10, 0, s * 440, (high / k) * 1, -60, 9);
    place(d.hub, root, ember, s * 440, 10, 0, 60, 60, 44, PI / 2);
  }
  // the lamp: it looks up at the rock
  const p = mount(root, 0, 0, -20, 0.62);
  place(d.hub, p, steel, 0, 70, 0, 110, 110, 150, PI / 2);
  const head = mount(p, 0, 190 + 4 * sin(t * 2), 0, 1, -0.5 - 0.12 * busy, 0.12 * sin(t * 0.7));
  place(d.hub, head, TEAL, 0, 0, 0, 230, 230, 260);
  place(d.dial, head, bronze, 0, 0, 130, 260, 260, 40, 0, 0, 0, 4);
  place(d.dial, head, ceramic, 0, 0, -130, 280, 280, 60);
  place(d.hub, head, 0xffc765, 0, 0, 134, 170, 170, 10, 0, 0, 0, 2, 0.5 + 0.5 * on);
  const wheel = mount(head, 150, 0, 0, 1, 0, PI / 2, t * 0.8 + busy * 3);
  place(d.dial, wheel, bronze, 0, 0, 0, 190, 190, 30, 0, 0, 0, 4);
  for (let i = 0; i < 4; i++) place(d.bar, wheel, bronze, 0, 0, 0, 170, 16, 16, 0, 0, (i * PI) / 4, 4);
  flare(d, head, 0, 60, -170, 620, 0xffd68a, 0.65 * on + 0.3 * busy, 0.05);
  mechanic(d, root, t, busy);
  hound(d, root, t, busy);
}

// Botch before a mirror nobody has wiped for years. He stands on a crate. `since`: seconds since somebody ran against it
export function wiping(d, { x, z }, go, t, since = 99) {
  const root = mount(null, x + 1.4, 0, z, 0.0062, 0, -0.45);
  const y = 120;
  place(d.cube, root, 0x6d4630, -236, 55, 0, 330, 110, 220);
  for (const s of [-1, 1]) place(d.bar, root, 0xa06a42, -236, 55 + s * 40, 112, 336, 16, 8);
  let busy = go > 0 && go < 1 ? 0.5 + 0.5 * sin(t * 9) : go >= 1 ? 0.75 : 0.1;
  // first he can't believe it, then he pushes with all he has
  const start = clip(since / 0.12) * clip((1.1 - since) * 6),
    push = clip((since - 1.1) * 3) * clip((3.1 - since) * 3);
  busy += (0.05 - busy) * start;
  busy += (0.6 + 0.4 * sin(since * 13) - busy) * push;
  const he = mount(
    root,
    0,
    y - 12 + 26 * start * sin(clip(since / 0.3) * PI),
    0,
    1,
    0,
    -0.5 * start - 0.25 * push,
  );
  mechanic(d, he, t, busy);
  under(d, x + 0.1, 0, z + 0.6, 4.4, 2.6, 0.6);
}
