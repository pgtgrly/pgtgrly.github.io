/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch, the studio's dog: ivory and dark teal, a small screen, one floppy ear, an orange collar, a tail of bent wire. He faces right.
//
//   fetch(c, { x, y, size, pose: 'run' | 'leap' | 'sit' | 'lie' | 'stand', time, turn, flip, glad, glass })
//
// x, y is the ground under his middle, `size` how long he is from nose to tail. `glass` puts a bubble round his head.
import { TAU, bend, disc, figure, line, oval, slab, thin } from './draw.js';
import { FETCH as K } from './colours.js';
import { halo, linear, radial } from './finish.js';

// his coat, lit from above, and his dark parts
const fur = (c, y0, y1) =>
  linear(c, 0, y0, 0, y1, [0, '#fffdf2'], [0.4, K.coat], [0.78, K.shade], [1, '#bd93a8']);
const deep = (c, y0, y1) => linear(c, 0, y0, 0, y1, [0, '#3aa39c'], [0.45, K.dark], [1, '#123a5c']);

const POSES = { run: 8, leap: 4, stand: 2, sit: 2, lie: 2 }; // how many of each a pen paints

export function fetch(
  c,
  {
    x,
    y,
    size,
    pose = 'stand',
    time = 0,
    turn = 0,
    flip = false,
    glad = false,
    glass = false,
    boots = false,
  },
) {
  if (c.stamp) {
    const n = POSES[pose],
      i = n > 2 ? Math.floor((time * 13 * n) / TAU) % n : +(time % 3.9 > 3.77);
    return figure(
      c,
      ['fetch', pose, glad, glass, boots].join(' '),
      [1.5, 1.24, 0.06, pose === 'sit' ? -0.42 : -0.4],
      (q, i) =>
        fetch(q, {
          x: 0,
          y: 0,
          size: 1,
          pose,
          time: n > 2 ? ((i + 0.3) / n / 13) * TAU : i * 3.8,
          glad,
          glass,
          boots,
        }),
      x,
      y,
      size,
      { turn, flip, pose: i, poses: n, like: 'fetch' },
    );
  }
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.scale(flip ? -size : size, size);
  const run = pose === 'run' ? time * 13 : 0,
    up = pose === 'run' ? Math.abs(Math.sin(run)) * 0.05 : 0;
  c.translate(0, -up);
  if (pose === 'sit') sitting(c, time, glad, glass, boots);
  else if (pose === 'lie') lying(c, time, glad, glass);
  else {
    const lean = pose === 'leap' ? -0.16 : pose === 'run' ? Math.sin(run) * 0.07 : 0;
    c.translate(0, -0.3);
    c.rotate(lean);
    tail(c, -0.27, -0.06, time, glad || pose !== 'stand');
    for (const far of [true, false]) {
      const shift = far ? 0.05 : 0,
        swing = (k) =>
          pose === 'run'
            ? Math.sin(run + k + (far ? 0.7 : 0)) * 0.85
            : pose === 'leap'
              ? k
                ? 0.95
                : -1.05
              : 0;
      leg(c, -0.19 + shift, 0.08, swing(0), far, boots);
      leg(c, 0.15 + shift, 0.08, swing(Math.PI), far, boots);
      if (far) trunk(c);
    }
    head(c, 0.31, -0.2, time, glad, glass, pose === 'leap' ? -0.1 : 0);
  }
  c.restore();
}

function trunk(c) {
  slab(c, -0.3, -0.13, 0.55, 0.27, 0.13, fur(c, -0.13, 0.15));
  c.save();
  c.beginPath();
  c.roundRect(-0.3, -0.13, 0.55, 0.27, 0.13);
  c.clip();
  oval(c, -0.12, -0.12, 0.13, 0.1, deep(c, -0.16, -0.02), -0.1); // a patch on his back
  slab(c, -0.2, -0.122, 0.36, 0.022, 0.011, thin('#ffffff', 0.6));
  c.restore();
}

function leg(c, x, y, swing, far, boots) {
  const colour = far ? '#134260' : K.dark,
    fx = x + Math.sin(swing) * 0.17,
    fy = y + 0.05 + Math.cos(swing) * 0.13;
  bend(c, [x, y], [x + Math.sin(swing) * 0.03, y + 0.09], [fx, fy], 0.075, colour);
  if (!far)
    bend(
      c,
      [x - 0.012, y],
      [x + Math.sin(swing) * 0.03 - 0.014, y + 0.09],
      [fx - 0.012, fy],
      0.02,
      thin('#5fd0c0', 0.7),
    );
  const paw = boots ? ['#ff8a7a', '#d93a5a'] : far ? [K.shade, '#a5809a'] : ['#fffdf2', K.shade];
  slab(
    c,
    fx - 0.035,
    fy - 0.01,
    0.105,
    0.055,
    0.027,
    linear(c, 0, fy - 0.01, 0, fy + 0.045, [0, paw[0]], [1, paw[1]]),
  );
}

function tail(c, x, y, time, quick) {
  const wag = Math.sin(time * (quick ? 15 : 5)) * (quick ? 0.06 : 0.03);
  c.strokeStyle = K.wire;
  c.lineWidth = 0.028;
  c.lineCap = c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x - 0.07, y - 0.06);
  c.lineTo(x - 0.045 + wag * 0.4, y - 0.13);
  c.lineTo(x - 0.12 + wag, y - 0.2);
  c.stroke();
  disc(c, x - 0.12 + wag, y - 0.21, 0.03, K.collar);
}

function head(c, x, y, time, glad, glass, turn = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  // neck and collar
  line(
    c,
    [
      [-0.07, 0.17],
      [-0.02, 0.05],
    ],
    0.15,
    K.coat,
  );
  line(
    c,
    [
      [-0.12, 0.09],
      [0.05, 0.135],
    ],
    0.045,
    K.collar,
  );
  disc(c, 0.05, 0.165, 0.026, '#ffe08a');
  face(c, time, glad);
  if (glass) bubble(c, 0.045, -0.035, 0.3);
  c.restore();
}

// his head alone, around 0, 0
export function face(c, time, glad) {
  slab(c, 0.05, -0.04, 0.23, 0.135, 0.065, fur(c, -0.06, 0.1));
  slab(c, -0.16, -0.17, 0.34, 0.27, 0.12, fur(c, -0.17, 0.13));
  slab(c, -0.08, -0.16, 0.2, 0.02, 0.01, thin('#ffffff', 0.8));
  oval(c, 0.262, -0.02, 0.035, 0.03, '#123a5c');
  oval(c, 0.255, -0.03, 0.012, 0.008, thin('#ffffff', 0.7));
  if (glad) {
    // tongue out
    slab(c, 0.12, 0.075, 0.065, 0.1 + Math.sin(time * 14) * 0.012, 0.03, '#ff7a86');
  }
  // the screen with his eyes
  slab(c, -0.063, -0.136, 0.231, 0.156, 0.062, '#a88496');
  slab(
    c,
    -0.055,
    -0.128,
    0.215,
    0.14,
    0.055,
    radial(c, 0.05, -0.05, 0, 0.16, [0, '#28408f'], [0.6, '#162a5e'], [1, '#0e1a42']),
  );
  const blink = time % 3.9 > 3.77;
  for (const ex of [0.015, 0.1]) {
    if (!blink) halo(c, ex, -0.058, 0.012, 0.055, '#9ffff0', 0.34, '#4f9bff');
    if (glad) {
      c.strokeStyle = K.eye;
      c.lineWidth = 0.02;
      c.lineCap = 'round';
      c.beginPath();
      c.arc(ex, -0.045, 0.024, Math.PI * 1.1, Math.PI * 1.9);
      c.stroke();
    } else if (blink) slab(c, ex - 0.02, -0.062, 0.04, 0.012, 0.006, K.eye);
    else slab(c, ex - 0.015, -0.094, 0.03, 0.07, 0.015, K.eye);
  }
  // one ear flops
  const flop = Math.sin(time * 6) * 0.04;
  c.save();
  c.translate(-0.12, -0.14);
  c.rotate(0.35 + flop);
  slab(c, -0.065, -0.02, 0.12, 0.23, 0.055, deep(c, -0.02, 0.21));
  slab(c, -0.048, 0, 0.016, 0.13, 0.008, thin('#8fe8d8', 0.6));
  c.restore();
}

export function bubble(c, x, y, r) {
  disc(c, x, y, r, radial(c, x, y, 0, r, [0, '#bfeaff', 0.05], [0.7, '#bfeaff', 0.14], [1, '#dff6ff', 0.42]));
  c.strokeStyle = 'rgba(235,250,255,.75)';
  c.lineWidth = r * 0.055;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.stroke();
  c.lineCap = 'round';
  c.lineWidth = r * 0.1;
  c.strokeStyle = thin('#ffffff', 0.85);
  c.beginPath();
  c.arc(x, y, r * 0.8, Math.PI * 1.1, Math.PI * 1.38);
  c.stroke();
}

function sitting(c, time, glad, glass, boots) {
  tail(c, -0.2, -0.09, time, glad);
  leg(c, 0.09, -0.18, 0.05, true, boots);
  // back leg, folded
  oval(c, -0.1, -0.12, 0.15, 0.12, fur(c, -0.3, 0.02));
  c.save();
  c.translate(-0.02, -0.24);
  c.rotate(-0.85);
  trunk(c);
  c.restore();
  oval(c, -0.11, -0.1, 0.13, 0.1, deep(c, -0.2, 0));
  slab(c, -0.08, -0.05, 0.16, 0.055, 0.027, K.coat);
  leg(c, 0.12, -0.17, 0.02, false, boots);
  head(c, 0.17, -0.55, time, glad, glass);
}

function lying(c, time, glad, glass) {
  tail(c, -0.27, -0.12, time, glad);
  c.save();
  c.translate(0, -0.13);
  trunk(c);
  c.restore();
  slab(c, -0.25, -0.055, 0.2, 0.06, 0.03, K.dark);
  slab(c, 0.12, -0.055, 0.24, 0.06, 0.03, K.dark);
  head(c, 0.29, -0.24, time, glad, glass, 0.06);
}
