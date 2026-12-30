/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The mail comes by air. The plane passes below us and throws a letter for every post, and each lands beside its own.
import { Build } from './build.js';
import { rows } from './solid.js';
import { clip, ease, mix, sin, cos, PI, TAU } from './paintbox.js';

const PASS = 5.2, // seconds of a flight across the window
  WAIT = 11, // and until it comes back
  FALL = 1.5;

function* model(gl) {
  const RED = 0xe2432b,
    CREAM = 0xfff0c9,
    WOOD = 0x8a5a34,
    b = new Build();
  // it flies along x, and up is y
  b.ink(RED, { gloss: 0.8 }).lathe(
    [-3.3, 0, 0],
    [1, 0, 0],
    [
      [0, 0],
      [0.16, 0.05],
      [0.5, 2.3],
      [0.62, 3.8],
      [0.6, 5.0],
      [0.5, 5.5],
    ],
    14,
  );
  b.ink(0xf2b549, { gloss: 1 }).lathe(
    [2.15, 0, 0],
    [1, 0, 0],
    [
      [0.52, 0],
      [0.56, 0.1],
      [0.4, 0.42],
      [0.16, 0.5],
      [0.14, 0.72],
      [0, 0.82],
    ],
    14,
  );
  b.ink(CREAM, { gloss: 0.5 });
  for (const y of [-0.5, 1.15]) b.box(0.75, y, 0, 1.35, 0.1, 8.6, { cut: 0.045 });
  b.ink(RED, { gloss: 0.7 });
  for (const y of [-0.5, 1.15])
    for (const s of [-1, 1]) b.box(0.75, y, s * 3.5, 1.37, 0.12, 0.7, { cut: 0.045 });
  yield;
  b.ink(WOOD);
  for (const s of [-1, 1])
    for (const z of [1.1, 3.1])
      for (const x of [0.35, 1.15]) b.rod([x, -0.46, s * z], [x, 1.12, s * z], 0.05, 4);
  b.ink(RED, { gloss: 0.7 }).box(-2.95, 0.16, 0, 0.9, 0.08, 2.7, { cut: 0.03 });
  b.box(-3.0, 0.62, 0, 0.8, 1.1, 0.09, { cut: 0.03 });
  b.ink(CREAM).box(-3.0, 0.62, 0, 0.3, 1.11, 0.1);
  // wheels, and two sacks of mail under it
  b.ink(0x1b2b38);
  for (const s of [-1, 1]) {
    b.lathe(
      [1.2, -1.18, s * 0.72 - 0.06],
      [0, 0, 1],
      [
        [0, 0],
        [0.34, 0],
        [0.34, 0.12],
        [0, 0.12],
      ],
      12,
    );
    b.rod([1.0, -0.4, s * 0.4], [1.2, -1.18, s * 0.72], 0.045, 4);
  }
  b.ink(0xd9b27a).egg(-0.2, -0.72, 0, 0.7, 0.34, 0.36, 9);
  // who flies it: goggles, a scarf in the wind
  b.ink(0x7a4a2c).egg(-0.35, 0.86, 0, 0.27, 0.3, 0.27, 10);
  b.ink(0xf0b48a).egg(-0.24, 0.8, 0, 0.21, 0.2, 0.2, 8);
  b.ink(0x9fe3ef, { gloss: 1 }).box(-0.07, 0.88, 0, 0.1, 0.13, 0.34, { cut: 0.03 });
  b.ink(CREAM).box(-1.15, 0.7, 0.05, 1.3, 0.14, 0.05);
  yield;
  const turn = new Build();
  turn.ink(WOOD, { gloss: 0.6 });
  turn.box(0, 0.8, 0, 0.06, 1.5, 0.2, { cut: 0.02 });
  turn.box(0, -0.8, 0, 0.06, 1.5, 0.2, { cut: 0.02 });
  return { body: b.done(gl), screw: turn.done(gl) };
}

function envelope(c) {
  c.fillStyle = 'rgb(40 60 90 / .35)';
  c.beginPath();
  c.roundRect(-20, -12, 41, 28, 3);
  c.fill();
  c.fillStyle = '#fffaf0';
  c.beginPath();
  c.roundRect(-20, -14, 40, 27, 2.5);
  c.fill();
  c.save();
  c.clip();
  for (let i = -6; i < 14; i++) {
    c.fillStyle = i % 2 ? '#d3402a' : '#24608f';
    c.beginPath();
    c.moveTo(i * 6 - 22, -14);
    c.lineTo(i * 6 - 18, -14);
    c.lineTo(i * 6 - 22, 13);
    c.lineTo(i * 6 - 26, 13);
    c.fill();
  }
  c.fillStyle = '#fffaf0';
  c.fillRect(-17.4, -11.4, 34.8, 21.8);
  c.restore();
  c.strokeStyle = '#b9ad94';
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(-16.5, -10.6);
  c.lineTo(0, 2);
  c.lineTo(16.5, -10.6);
  c.stroke();
  c.fillStyle = '#d3402a';
  c.beginPath();
  c.arc(0, 1.4, 3.4, 0, 7);
  c.fill();
}

export function mail(gl, sheet) {
  let plane,
    letter,
    q = -1, // of the pass
    wait = 0.2,
    roll = 9,
    from = [0, 0];
  const post = [], // for each letter: seconds in the air, or -1 when it is still on board
    stale = [], // it has been there since before the tap
    thrown = [];
  return {
    *build() {
      plane = yield* model(gl);
      letter = sheet.paint(46, 36, envelope, { fine: 2 });
    },
    // everything has been delivered, for a picture at rest
    jump(near) {
      q = near ? 0.5 : -1;
      wait = near ? WAIT : 0.2;
      post.fill(near ? 9 : -1);
    },
    // the plane does a loop and throws out more, or it comes at once. What lies there stays until the next one is on its way
    again() {
      if (q < 0 || q > 0.8) {
        q = 0.14;
        document.dispatchEvent(new CustomEvent('noise', { detail: 'plane' }));
      } else roll = 0;
      post.forEach((_, i) => (stale[i] = true));
    },
    step(dt, near, many) {
      while (post.length < many) post.push(-1);
      post.length = many;
      roll += dt;
      if (q >= 0) {
        q += dt / PASS;
        if (q > 1) {
          q = -1;
          wait = WAIT;
        }
      } else if (near && (wait -= dt) < 0) {
        q = 0;
        document.dispatchEvent(new CustomEvent('noise', { detail: 'plane' }));
      }
      if (!near && q < 0) {
        wait = 0.2;
        post.fill(-1);
      }
      post.forEach((t, i) => {
        if (q > 0.34 + 0.055 * i && q < 0.95 && (t < 0 || stale[i])) {
          post[i] = 0;
          stale[i] = false;
          thrown[i] = from;
        } else if (t >= 0) post[i] = t + dt;
      });
    },
    // the plane, in the world: it goes with the window, so that it is seen in every shape of window
    draw(solid, eye, W, H, t, tall) {
      if (q < 0) return;
      const deep = mix(30, 34, tall),
        s = ease(clip(q * 0.94 + 0.03)) * 0.35 + q * 0.65,
        x = mix(-1.35, 1.5, s) * eye.across * deep,
        y = (mix(-0.42, 0.14, tall) + mix(0.0, 0.62, s ** 1.5) + 0.03 * sin(t * 1.3)) * eye.high * deep;
      const p = [0, 1, 2].map((i) => eye.at[i] + eye.front[i] * deep + eye.right[i] * x + eye.up[i] * y);
      const loop = roll < 1.2 ? ease(roll / 1.2) * TAU : 0;
      const climb = 0.16 + 0.24 * s,
        bank = 0.5 - 0.9 * s + 0.08 * sin(t * 1.9) + loop;
      // its own three directions, from those of the window
      const mixed = (a, b, c) => [0, 1, 2].map((i) => eye.right[i] * a + eye.up[i] * b - eye.front[i] * c);
      const f = mixed(cos(climb) * 0.94, sin(climb), 0.3),
        n = Math.hypot(...f),
        X = f.map((v) => v / n),
        side = mixed(-0.26, 0, 0.96),
        d = side[0] * X[0] + side[1] * X[1] + side[2] * X[2],
        z0 = side.map((v, i) => v - d * X[i]),
        zn = Math.hypot(...z0),
        Z0 = z0.map((v) => v / zn),
        Y0 = [Z0[1] * X[2] - Z0[2] * X[1], Z0[2] * X[0] - Z0[0] * X[2], Z0[0] * X[1] - Z0[1] * X[0]];
      const c = cos(bank),
        m = sin(bank),
        Y = Y0.map((v, i) => v * c + Z0[i] * m),
        Z = Z0.map((v, i) => v * c - Y0[i] * m);
      const k = mix(1.4, 1.45, tall);
      solid.draw(plane.body, rows(p, X, Y, Z, k), { shade: 0 });
      const w = t * 38,
        nose = p.map((v, i) => v + X[i] * 2.75 * k);
      for (const a of [0, 0.5, 1])
        solid.draw(
          plane.screw,
          rows(
            nose,
            X,
            Y.map((v, i) => v * cos(w + a) + Z[i] * sin(w + a)),
            Z.map((v, i) => v * cos(w + a) - Y[i] * sin(w + a)),
            k,
          ),
          { shade: 0 },
        );
      const e = eye.dot(p.map((v, i) => v - Y[i] * 0.8));
      from = [e[0], e[1]];
    },
    // the letters, on the window: `slots` are the places beside the posts
    letters(slots) {
      slots.forEach(([x, y], i) => {
        const t = post[i];
        if (!(t >= 0)) return;
        const k = clip(t / FALL),
          s = ease(k),
          high = Math.sin(k * PI) * 90 * (1 - 0.4 * k);
        const here = thrown[i] ?? from;
        const land = t > FALL ? 0.12 * Math.exp(-(t - FALL) * 6) * cos((t - FALL) * 22) : 0;
        sheet.put(letter, mix(here[0], x, s), mix(here[1], y, s) - high, {
          turn: (1 - s) * (3 + i) + (i % 2 ? 0.06 : -0.07) + land,
          tilt: k < 1 ? sin(t * 9 + i) * 1.1 * (1 - k * k) : 0,
          size: mix(0.55, 1, k),
        });
      });
    },
  };
}
