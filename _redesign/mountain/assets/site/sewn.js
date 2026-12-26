/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The robot, the dog and their things, cut out of dyed cloth and edged with cord. They are drawn flat, in the colours of the dye;
// the light, the weave and the shade come from the same place as for every other cloth (cloth.js).
// One unit is as high as the robot. Up is up, and the ground is at 0.
export const COLOUR = {
  orange: '#ee6a18',
  rust: '#a83a12',
  gold: '#f7c659',
  ivory: '#ece0bd',
  teal: '#1c5e62',
  deep: '#0f3a42',
  dark: '#080b18',
  mint: '#a6e58c',
  madder: '#a62a18',
  indigo: '#1b2a63',
  night: '#0a1030',
  snow: '#dfe2ea',
  hole: '#ffffff', // the light behind comes straight through
};
const CORD = '#dc9c3e';
const TWIST = '#ffe2a0';
const EDGE = '#2c130c';

export const path = (draw) => {
  const p = new Path2D();
  draw(p);
  return p;
};
export const round = (x, y, w, h, r) =>
  path((p) => p.roundRect(x - w / 2, y - h / 2, w, h, Math.min(r, w / 2, h / 2)));
export const disc = (x, y, r, q = r) => path((p) => p.ellipse(x, y, r, q, 0, 0, Math.PI * 2));
export const line = (...at) => path((p) => at.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))));
export const bow = (a, b, c) => path((p) => (p.moveTo(...a), p.quadraticCurveTo(...b, ...c)));

// a patch: dyed, a little darker at the bottom and round the edge, and a cord sewn along it
export function patch(ctx, shape, dye, { w = 0.02, cord = CORD, box = [0, 1], flat = false } = {}) {
  ctx.fillStyle = dye;
  ctx.fill(shape);
  if (!flat) {
    ctx.save();
    ctx.clip(shape);
    const g = ctx.createLinearGradient(0, box[1], 0, box[0]);
    g.addColorStop(0, '#fff3d02e');
    g.addColorStop(0.45, '#fff3d000');
    g.addColorStop(1, '#1a002a55');
    ctx.fillStyle = g;
    ctx.fillRect(-9, -9, 18, 18);
    ctx.strokeStyle = '#1a00263a';
    ctx.lineWidth = w * 7;
    ctx.stroke(shape);
    ctx.lineWidth = w * 4;
    ctx.stroke(shape);
    ctx.restore();
  }
  if (cord) thread(ctx, shape, w, cord);
}
export function thread(ctx, shape, w = 0.02, colour = CORD, edge = EDGE) {
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.setLineDash([]);
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = w * 1.9;
    ctx.stroke(shape);
  }
  ctx.strokeStyle = colour;
  ctx.lineWidth = w * 1.15;
  ctx.stroke(shape);
  ctx.lineCap = 'butt';
  ctx.setLineDash([w * 0.8, w * 0.8]);
  ctx.strokeStyle = colour === CORD ? TWIST : '#ffffff40';
  ctx.lineWidth = w * 0.42;
  ctx.stroke(shape);
  ctx.setLineDash([]);
}
const at = (ctx, x, y, turn, draw) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  draw();
  ctx.restore();
};
function limb(ctx, from, to, thick, dye, w) {
  const l = Math.hypot(to[0] - from[0], to[1] - from[1]);
  at(ctx, ...from, Math.atan2(to[1] - from[1], to[0] - from[0]), () =>
    patch(ctx, round(l / 2, 0, l + thick, thick, thick / 2), dye, { w, box: [-thick / 2, thick / 2] }),
  );
}

/* ---- the robot ---- */
// step: how far through a stride; sit: 0 to 1; look: where the eyes go; lids: 1 open, 0 shut; mood: 'happy', 'wide' or ''
// arms: two angles, 0 hanging down and growing outwards; talk: how bright the tip of the antenna is
export function robot(
  ctx,
  {
    step = 0,
    walk = 0,
    sit = 0,
    look = [0, 0],
    lids = 1,
    mood = '',
    arms = [0.35, 0.35],
    tilt = 0,
    talk = 0,
    w = 0.02,
    hold = null,
  },
) {
  const { orange, rust, gold, dark, mint, teal, hole } = COLOUR;
  const bob = Math.abs(Math.sin(step)) * 0.025 * walk - sit * 0.13;
  for (const [side, phase] of [
    [-1, 0],
    [1, Math.PI],
  ]) {
    const swing = Math.sin(step + phase) * 0.1 * walk;
    const up = Math.max(0, Math.cos(step + phase)) * 0.06 * walk;
    const foot = [side * (0.1 + sit * 0.09) + swing + sit * 0.02, 0.045 + up];
    limb(ctx, [side * 0.09, 0.24 + bob], [foot[0], foot[1] + 0.03], 0.085, rust, w);
    patch(
      ctx,
      sit > 0.5 ? disc(foot[0], 0.075, 0.075, 0.08) : round(foot[0] + 0.015, foot[1], 0.17, 0.09, 0.045),
      orange,
      {
        w,
        box: [0, 0.12],
      },
    );
  }
  const arm = (side, angle) => {
    const from = [side * 0.16, 0.405 + bob];
    const to = [from[0] + side * Math.sin(angle) * 0.23, from[1] - Math.cos(angle) * 0.23];
    limb(ctx, from, to, 0.08, side < 0 ? rust : orange, w);
    patch(ctx, disc(...to, 0.055), gold, { w, box: [to[1] - 0.06, to[1] + 0.06] });
    return to;
  };
  const left = arm(-1, arms[0]);
  patch(ctx, round(0, 0.33 + bob, 0.36, 0.31, 0.13), orange, { w, box: [0.16 + bob, 0.5 + bob] });
  patch(ctx, disc(0.01, 0.32 + bob, 0.105, 0.105), gold, { w: w * 0.7, box: [0.2 + bob, 0.44 + bob] });
  ctx.fillStyle = talk > 0.4 ? hole : mint;
  ctx.fill(round(0.01, 0.325 + bob, 0.035, 0.065, 0.012));
  at(ctx, 0, 0.72 + bob, tilt, () => {
    patch(ctx, round(0, -0.22, 0.13, 0.08, 0.02), teal, { w: w * 0.7, box: [-0.26, -0.18] });
    const tip = [-0.2, 0.41];
    thread(ctx, line([-0.12, 0.2], [-0.13, 0.31], tip), w * 1.5, '#7fa39a');
    for (const s of [-1, 1]) {
      patch(ctx, disc(s * 0.335, -0.02, 0.1), s < 0 ? rust : orange, { w, box: [-0.12, 0.09] });
      patch(ctx, disc(s * 0.35, -0.02, 0.05), gold, { w: w * 0.6, box: [-0.07, 0.03] });
    }
    patch(ctx, round(0, 0, 0.66, 0.47, 0.17), orange, { w, box: [-0.24, 0.24] });
    patch(ctx, round(0.02 + look[0] * 0.015, -0.005, 0.47, 0.31, 0.075), dark, {
      w: w * 0.8,
      cord: '#2f7378',
      flat: true,
    });
    at(ctx, ...tip, 0.2, () =>
      patch(ctx, round(0, 0.03, 0.085, 0.085, 0.014), talk > 0.4 ? hole : gold, {
        w: w * 0.8,
        box: [-0.02, 0.08],
      }),
    );
    const [x, y] = [0.02 + look[0] * 0.06, look[1] * 0.035];
    ctx.fillStyle = ctx.strokeStyle = hole;
    for (const s of [-1, 1]) {
      const ex = x + s * 0.095;
      if (mood === 'happy') {
        ctx.lineWidth = 0.032;
        ctx.lineCap = ctx.lineJoin = 'round';
        ctx.stroke(line([ex - 0.045, y - 0.03], [ex, y + 0.035], [ex + 0.045, y - 0.03]));
      } else {
        const big = mood === 'wide' ? 1.25 : 1;
        ctx.fill(round(ex, y, 0.056 * big, Math.max(0.02, 0.15 * lids * big), 0.018));
      }
    }
  });
  const right = arm(1, arms[1]);
  if (hold) hold(ctx, { left, right, w });
}

/* ---- the dog ---- */
// It looks to the right. run: how wide the stride is; sit: true on its hind legs; low: nose to the ground; open: mouth, 0 to 1
export function dog(
  ctx,
  {
    step = 0,
    run = 0,
    sit = false,
    low = 0,
    wag = 0,
    lids = 1,
    mood = '',
    open = 0,
    look = [0, 0],
    ear = 0,
    w = 0.02,
    hold = null,
  },
) {
  const { ivory, teal, deep, orange, dark, mint, hole, gold } = COLOUR;
  const bob = Math.abs(Math.sin(step)) * 0.03 * run;
  const tail = (x, y) =>
    at(ctx, x, y, wag * 0.5, () => {
      thread(ctx, line([0, 0], [-0.1, 0.05], [-0.13, 0.2]), w * 1.7, '#2f7d78');
      patch(ctx, disc(-0.132, 0.22, 0.036), mint, { w: w * 0.6, box: [0.18, 0.26] });
    });
  let neck;
  if (sit) {
    tail(-0.24, 0.09);
    limb(ctx, [0.06, 0.34], [0.045, 0.05], 0.075, teal, w);
    limb(ctx, [-0.09, 0.17], [0.09, 0.38], 0.27, ivory, w);
    patch(ctx, disc(-0.12, 0.15, 0.155, 0.145), teal, { w, box: [0, 0.3] });
    patch(ctx, round(-0.03, 0.035, 0.2, 0.07, 0.035), ivory, { w, box: [0, 0.07] });
    plus(ctx, -0.13, 0.17, w);
    limb(ctx, [0.13, 0.34], [0.135, 0.05], 0.08, ivory, w);
    patch(ctx, round(0.155, 0.032, 0.13, 0.064, 0.032), ivory, { w, box: [0, 0.07] });
    neck = [0.16, 0.45];
  } else {
    const leg = (x, phase, dye) => {
      const swing = Math.sin(step + phase) * 0.13 * run;
      const up = Math.max(0, Math.cos(step + phase)) * 0.09 * run;
      limb(ctx, [x, 0.24 + bob], [x + swing, 0.05 + up], 0.075, dye, w);
      patch(ctx, round(x + swing + 0.02, 0.032 + up, 0.12, 0.062, 0.03), dye === deep ? teal : ivory, {
        w,
        box: [0, 0.1],
      });
    };
    leg(-0.2, Math.PI, deep);
    leg(0.13, 0, deep);
    tail(-0.29, 0.37 + bob);
    patch(ctx, round(-0.05, 0.31 + bob, 0.54, 0.24, 0.12), teal, { w, box: [0.18, 0.44] });
    patch(
      ctx,
      path((p) => {
        p.moveTo(-0.29, 0.36 + bob);
        p.quadraticCurveTo(-0.28, 0.45 + bob, -0.12, 0.45 + bob);
        p.lineTo(0.1, 0.45 + bob);
        p.quadraticCurveTo(0.22, 0.44 + bob, 0.2, 0.33 + bob);
        p.quadraticCurveTo(0.02, 0.39 + bob, -0.12, 0.33 + bob);
        p.quadraticCurveTo(-0.24, 0.3 + bob, -0.29, 0.36 + bob);
      }),
      ivory,
      { w: w * 0.8, box: [0.3, 0.46] },
    );
    plus(ctx, -0.2, 0.27 + bob, w);
    leg(-0.14, 0, teal);
    leg(0.19, Math.PI, ivory);
    neck = [0.24, 0.42 + bob - low * 0.12];
  }
  at(ctx, ...neck, -low * 0.5, () => {
    patch(ctx, round(-0.02, 0.0, 0.17, 0.065, 0.03), orange, { w: w * 0.8, box: [-0.03, 0.04] });
    // the lower jaw, then the head over it
    at(ctx, 0.14, 0.06, -open * 0.42, () =>
      patch(ctx, round(0.09, 0, 0.2, 0.055, 0.027), teal, { w: w * 0.8, box: [-0.03, 0.03] }),
    );
    if (hold) hold(ctx, [0.27, 0.05], w);
    thread(ctx, line([0.07, 0.27], [0.09, 0.35]), w * 1.4, '#7fa39a');
    patch(ctx, round(0.095, 0.375, 0.065, 0.065, 0.012), orange, { w: w * 0.7, box: [0.34, 0.41] });
    patch(
      ctx,
      path((p) => {
        p.moveTo(-0.08, 0.07);
        p.quadraticCurveTo(-0.11, 0.28, 0.02, 0.29);
        p.lineTo(0.16, 0.285);
        p.quadraticCurveTo(0.22, 0.27, 0.23, 0.185);
        p.lineTo(0.32, 0.165);
        p.quadraticCurveTo(0.37, 0.15, 0.36, 0.1);
        p.quadraticCurveTo(0.35, 0.065, 0.3, 0.065);
        p.lineTo(-0.02, 0.045);
        p.quadraticCurveTo(-0.07, 0.045, -0.08, 0.07);
      }),
      ivory,
      { w, box: [0.04, 0.3] },
    );
    ctx.fillStyle = dark;
    ctx.fill(disc(0.355, 0.155, 0.032));
    patch(ctx, round(0.09, 0.18, 0.2, 0.145, 0.045), dark, { w: w * 0.7, cord: '#2f7378', flat: true });
    ctx.fillStyle = ctx.strokeStyle = hole;
    for (const s of [-1, 1]) {
      const [x, y] = [0.095 + look[0] * 0.02 + s * 0.042, 0.18 + look[1] * 0.012];
      if (mood === 'happy') {
        ctx.lineWidth = 0.018;
        ctx.lineCap = ctx.lineJoin = 'round';
        ctx.stroke(line([x - 0.022, y - 0.016], [x, y + 0.018], [x + 0.022, y - 0.016]));
      } else
        ctx.fill(
          round(
            x,
            y,
            mood === 'wide' ? 0.036 : 0.028,
            Math.max(0.012, (mood === 'wide' ? 0.085 : 0.07) * lids),
            0.009,
          ),
        );
    }
    at(ctx, -0.04, 0.265, -0.15 + ear, () =>
      patch(
        ctx,
        path((p) => {
          p.moveTo(-0.035, 0.02);
          p.quadraticCurveTo(-0.13, -0.05, -0.115, -0.17);
          p.quadraticCurveTo(-0.08, -0.24, -0.02, -0.17);
          p.quadraticCurveTo(0.03, -0.08, 0.04, 0.01);
          p.quadraticCurveTo(0.01, 0.04, -0.035, 0.02);
        }),
        teal,
        { w: w * 0.9, box: [-0.22, 0.03] },
      ),
    );
    ctx.fillStyle = gold;
    ctx.fill(disc(-0.03, 0.262, 0.016));
  });
}
function plus(ctx, x, y, w) {
  const [a, b] = [0.085, 0.032];
  patch(
    ctx,
    path((p) => {
      p.roundRect(x - a / 2, y - b / 2, a, b, 0.008);
      p.roundRect(x - b / 2, y - a / 2, b, a, 0.008);
    }),
    COLOUR.gold,
    { w: w * 0.4, flat: true, cord: null },
  );
}

/* ---- what they have with them ---- */
export function mug(ctx, x, y, w, k = 1) {
  at(ctx, x, y, 0, () => {
    ctx.scale(k, k);
    thread(ctx, bow([0.05, 0.05], [0.13, 0.03], [0.05, -0.04]), w * 1.3, '#c9c2ae');
    patch(ctx, round(0, 0, 0.13, 0.15, 0.025), COLOUR.snow, { w: w * 0.8, box: [-0.08, 0.08] });
    ctx.fillStyle = '#4a1f12';
    ctx.fill(round(0, 0.055, 0.1, 0.03, 0.012));
  });
}
// a lamp on the end of a stick. Its light is a real one (figures.js puts it there), this is only what holds it
export function pole(ctx, from, to, w) {
  thread(
    ctx,
    line([from[0] - (to[0] - from[0]) * 0.35, from[1] - (to[1] - from[1]) * 0.35], to),
    w * 1.4,
    '#8a5a2a',
  );
  thread(ctx, line(to, [to[0], to[1] - 0.07]), w * 0.7);
}
// the studio's bomb: cracked once, and mended with gold
export function bomb(ctx, x, y, r, w, turn = 0) {
  at(ctx, x, y, turn, () => {
    patch(ctx, round(0, r * 1.02, r * 0.62, r * 0.34, r * 0.08), COLOUR.indigo, {
      w,
      box: [r * 0.8, r * 1.2],
    });
    patch(ctx, disc(0, 0, r), COLOUR.night, { w, box: [-r, r] });
    thread(
      ctx,
      line(
        [-r * 0.1, r * 0.93],
        [r * 0.12, r * 0.5],
        [-r * 0.12, r * 0.22],
        [r * 0.16, -r * 0.12],
        [r * 0.02, -r * 0.4],
      ),
      w * 0.8,
    );
    ctx.lineCap = 'round';
    ctx.strokeStyle = TWIST;
    ctx.lineWidth = w * 0.5;
    for (const [a, b] of [
      [0.02, 0.7],
      [0, 0.36],
      [0.02, 0.06],
      [0.08, -0.26],
    ])
      ctx.stroke(line([(a - 0.11) * r, (b + 0.05) * r], [(a + 0.13) * r, (b - 0.05) * r]));
    ctx.fillStyle = '#ffffff30';
    ctx.fill(path((p) => p.ellipse(-r * 0.42, r * 0.42, r * 0.2, r * 0.1, 0.8, 0, Math.PI * 2)));
  });
}
// the spark is an asterisk, as in a timetable for machines
export function spark(ctx, x, y, r, t) {
  ctx.lineCap = 'round';
  for (const [colour, wide, k] of [
    ['#ff9a2e', 0.42, 1],
    ['#ffffff', 0.2, 0.92],
  ]) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = r * wide;
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI + Math.PI / 2 + Math.sin(t * 3) * 0.12;
      const l = r * k * (1 + 0.16 * Math.sin(t * 23 + i * 2.1));
      ctx.stroke(
        line([x - Math.cos(a) * l, y - Math.sin(a) * l], [x + Math.cos(a) * l, y + Math.sin(a) * l]),
      );
    }
  }
}
export function kettle(ctx, x, y, w, turn = 0) {
  at(ctx, x, y, turn, () => {
    thread(ctx, bow([-0.12, 0.06], [0, 0.3], [0.12, 0.06]), w * 1.2, '#7d4a22');
    patch(
      ctx,
      path((p) => {
        p.moveTo(0.1, -0.02);
        p.quadraticCurveTo(0.2, 0, 0.22, 0.12);
        p.lineTo(0.27, 0.1);
        p.quadraticCurveTo(0.24, -0.07, 0.11, -0.09);
        p.closePath();
      }),
      COLOUR.madder,
      { w: w * 0.9, box: [-0.1, 0.12] },
    );
    patch(
      ctx,
      path((p) => {
        p.moveTo(-0.09, 0.075);
        p.quadraticCurveTo(-0.17, -0.02, -0.13, -0.1);
        p.lineTo(0.13, -0.1);
        p.quadraticCurveTo(0.17, -0.02, 0.09, 0.075);
        p.closePath();
      }),
      COLOUR.madder,
      { w, box: [-0.12, 0.09] },
    );
    patch(ctx, round(0, 0.085, 0.15, 0.035, 0.017), COLOUR.gold, { w: w * 0.7, box: [0.06, 0.1] });
    patch(ctx, disc(0, 0.12, 0.022), COLOUR.gold, { w: w * 0.6, box: [0.1, 0.14] });
  });
}
// the penguin of the featured game, when it has one
export function penguin(ctx, x, y, k, w, { flap = 0, look = 0 } = {}) {
  at(ctx, x, y, 0, () => {
    ctx.scale(k, k);
    for (const s of [-1, 1]) {
      patch(ctx, round(s * 0.09, 0.02, 0.13, 0.05, 0.025), COLOUR.orange, { w, box: [0, 0.05] });
      at(ctx, s * 0.17, 0.36, s * (0.25 + flap), () =>
        patch(ctx, round(0, -0.1, 0.075, 0.24, 0.037), COLOUR.night, { w, box: [-0.2, 0.02] }),
      );
    }
    patch(ctx, round(0, 0.3, 0.4, 0.56, 0.19), COLOUR.indigo, { w, box: [0.02, 0.58] });
    patch(ctx, round(0, 0.24, 0.27, 0.38, 0.13), COLOUR.snow, { w: w * 0.7, box: [0.05, 0.43] });
    ctx.fillStyle = COLOUR.hole;
    for (const s of [-1, 1]) ctx.fill(disc(s * 0.075 + look * 0.015, 0.475, 0.032));
    ctx.fillStyle = COLOUR.dark;
    for (const s of [-1, 1]) ctx.fill(disc(s * 0.075 + look * 0.03, 0.475, 0.014));
    ctx.fillStyle = COLOUR.orange;
    ctx.fill(
      path((p) => (p.moveTo(-0.04, 0.43), p.lineTo(0.04, 0.43), p.lineTo(look * 0.02, 0.38), p.closePath())),
    );
  });
}
