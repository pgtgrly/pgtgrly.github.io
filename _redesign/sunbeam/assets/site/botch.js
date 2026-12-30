/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch, the studio's robot: a big round head that is mostly screen, two tall eyes, one bent antenna.
//
//   botch(c, { x, y, size, time, look, mood, hands, legs, turn, wears })
//
// x, y is where he stands or sits, `size` how tall he is. Hands are places in his own measure: 1 is his height, y goes down.
import { bend, clamp, disc, figure, line, oval, slab, thin } from './draw.js';
import { halo, linear, orb, radial } from './finish.js';
import { BOTCH as K } from './colours.js';

const HEAD = 0.31; // half as wide as he is tall
const REST = [
  [-0.27, -0.13],
  [0.27, -0.13],
];

export function botch(
  c,
  {
    x,
    y,
    size,
    time = 0,
    look = [0, 0],
    mood = 'calm',
    hands = REST,
    legs = 'stand',
    turn = 0,
    wears,
    behind,
    before,
    flip = false,
    pose = '', // a name for this one, where a pen should tell it from the others
  },
) {
  if (c.stamp) {
    const blink = mood === 'calm' && time % 4.7 > 4.55,
      key = ['botch', legs, mood, wears?.name, pose].join(' '),
      still = { x: 0, y: 0, size: 1, look, mood, hands, legs, wears, behind, before };
    return figure(
      c,
      key,
      [1.25, 1.35, 0.03, -0.52],
      (q, shut) => botch(q, { ...still, time: shut ? 4.6 : 0.4 }),
      x,
      y,
      size,
      {
        turn: turn + Math.sin(time * 1.6) * 0.008,
        flip,
        pose: +blink,
        poses: mood === 'calm' ? 2 : 1,
        like: `botch ${legs} ${wears?.name}`,
      },
    );
  }
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.scale(flip ? -size : size, size);
  const bob = legs === 'stand' ? Math.sin(time * 2.2) * 0.006 : Math.sin(time * 1.6) * 0.008,
    hip = legs === 'stand' ? -0.11 : -0.03;
  limbs(c, legs, hip);
  behind?.(c);
  arm(c, -1, hands[0], bob);
  slab(c, -0.045, hip - 0.3 + bob, 0.09, 0.12, 0.02, K.joint);
  body(c, hip + bob);
  head(c, hip - 0.49 + bob, time, look, mood);
  wears?.(c, hip - 0.49 + bob);
  arm(c, 1, hands[1], bob);
  before?.(c);
  c.restore();
}

// a hose: its own colour, and a streak of light along the upper side
function hose(c, a, m, b, width) {
  bend(c, a, m, b, width, K.joint);
  const up = ([x, y]) => [x - width * 0.14, y - width * 0.2];
  bend(c, up(a), up(m), up(b), width * 0.3, thin(K.shade, 0.95));
}
function shoe(c, x, y, w, h) {
  slab(c, x, y, w, h, h * 0.55, linear(c, 0, y, 0, y + h, [0, '#b8455a'], [0.5, K.foot], [1, '#4a1540']));
}
function limbs(c, legs, hip) {
  for (const side of [-1, 1]) {
    if (legs === 'stand') {
      hose(c, [side * 0.075, hip], [side * 0.08, hip * 0.6], [side * 0.085, -0.04], 0.07);
      shoe(c, side * 0.09 - 0.07, -0.055, 0.14, 0.055);
    } else if (legs === 'sit') {
      hose(c, [side * 0.07, hip], [side * 0.2, hip - 0.05], [side * 0.23, 0.06], 0.07);
      shoe(c, side * 0.24 - 0.065, 0.05, 0.14, 0.055);
    } else if (legs === 'out') {
      // on a chair, seen from the side: both legs forward
      hose(c, [0.03 + side * 0.03, hip], [0.2, hip - 0.04], [0.3 + side * 0.03, hip + 0.03], 0.065);
      slab(c, 0.3 + side * 0.03, hip - 0.05, 0.05, 0.12, 0.025, K.foot);
    } else {
      hose(c, [side * 0.06, hip], [side * 0.1, hip + 0.08], [side * 0.13, hip + 0.1], 0.065);
      shoe(c, side * 0.14 - 0.05, hip + 0.09, 0.11, 0.05);
    }
  }
}

// his tin, lit from the upper left: from yellow over orange to a shade that is nearly violet
const tin = (c, x, y, w, h) =>
  linear(
    c,
    x + w * 0.12,
    y,
    x + w * 0.88,
    y + h,
    [0, '#ffc268'],
    [0.26, K.shell],
    [0.68, K.shade],
    [1, '#a92f5c'],
  );
// the edge of a rounded box that faces the light
function edge(c, x, y, w, h, r, width = 0.014) {
  c.strokeStyle = linear(
    c,
    x,
    y,
    x + w * 0.62,
    y + h * 0.75,
    [0, '#fff0b8', 0.95],
    [0.55, '#ffd58a', 0.3],
    [1, '#ffd58a', 0],
  );
  c.lineWidth = width;
  c.beginPath();
  c.roundRect(x + width / 2, y + width / 2, w - width, h - width, Math.max(0.001, r - width / 2));
  c.stroke();
}

function body(c, y) {
  slab(c, -0.135, y - 0.23, 0.27, 0.255, 0.11, tin(c, -0.135, y - 0.23, 0.27, 0.255));
  edge(c, -0.135, y - 0.23, 0.27, 0.255, 0.11);
  slab(c, -0.08, y - 0.16, 0.16, 0.14, 0.055, '#c9462f');
  slab(
    c,
    -0.075,
    y - 0.155,
    0.15,
    0.13,
    0.05,
    linear(c, 0, y - 0.155, 0, y - 0.025, [0, '#ffe39a'], [1, '#ffac4a']),
  );
  disc(c, 0, y - 0.09, 0.034, '#7a2734');
  disc(c, 0, y - 0.09, 0.024, '#ff5f5a');
  disc(c, -0.007, y - 0.097, 0.008, '#ffd0c0');
}

function arm(c, side, [hx, hy], bob) {
  const sx = side * 0.13,
    sy = -0.28 + bob,
    far = Math.hypot(hx - sx, hy - sy),
    droop = clamp(0.3 - far) * 0.9 + 0.03;
  hose(c, [sx, sy], [(sx + hx) / 2 + side * droop, (sy + hy) / 2 + droop * 0.6], [hx, hy], 0.062);
  orb(c, hx, hy, 0.054, [K.shell, K.shade, '#ffe0a0'], { back: '#a92f5c', shine: 0, rim: 0 });
  disc(c, hx - 0.017, hy - 0.02, 0.014, '#ffe9b8');
}

function head(c, y, time, [lx, ly], mood) {
  // the antenna is bent, and nobody has mended it
  const sway = Math.sin(time * 1.9) * 0.012,
    [ax, ay] = [-0.06 + sway * 1.6, y - 0.485];
  c.strokeStyle = K.joint;
  c.lineWidth = 0.026;
  c.lineCap = c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(-0.08, y - 0.24);
  c.lineTo(-0.1, y - 0.35);
  c.lineTo(-0.03 + sway, y - 0.39);
  c.lineTo(-0.06 + sway * 1.6, y - 0.47);
  c.stroke();
  halo(c, ax, ay, 0.03, 0.13, '#ffe58a', 0.6, '#ff9d3c');
  orb(c, ax, ay, 0.036, [K.lamp, '#ffc24a', '#ffffff'], { back: '#ff9d3c', rim: 0, shine: 0.9 });
  // ears
  for (const side of [-1, 1]) {
    slab(
      c,
      side * 0.315 - 0.04,
      y - 0.085,
      0.08,
      0.17,
      0.04,
      linear(
        c,
        0,
        y - 0.085,
        0,
        y + 0.085,
        [0, side < 0 ? '#ffb45e' : K.shell],
        [1, side < 0 ? K.shade : '#a92f5c'],
      ),
    );
    slab(c, side * 0.34 - 0.014, y - 0.05, 0.028, 0.1, 0.014, K.joint);
    slab(c, side * 0.34 - 0.009, y - 0.042, 0.008, 0.06, 0.004, thin('#ffb48a', 0.6));
  }
  // the head
  slab(c, -HEAD, y - 0.265, HEAD * 2, 0.53, 0.25, tin(c, -HEAD, y - 0.265, HEAD * 2, 0.53));
  c.save();
  c.beginPath();
  c.roundRect(-HEAD, y - 0.265, HEAD * 2, 0.53, 0.25);
  c.clip();
  c.fillStyle = thin('#b5305c', 0.4);
  c.beginPath();
  c.rect(-1, y - 1, 2, 2);
  c.roundRect(-HEAD - 0.045, y - 0.325, HEAD * 2 + 0.005, 0.545, 0.26);
  c.fill('evenodd');
  c.restore();
  edge(c, -HEAD, y - 0.265, HEAD * 2, 0.53, 0.25, 0.018);
  bend(c, [-0.232, y - 0.13], [-0.205, y - 0.205], [-0.12, y - 0.228], 0.024, '#ffeec0');
  disc(c, -0.075, y - 0.234, 0.012, '#ffeec0');
  for (const side of [-1, 1]) disc(c, side * 0.262, y + 0.115, 0.011, thin('#7a2734', 0.7)); // two rivets
  // the screen, set into it
  slab(
    c,
    -0.249,
    y - 0.179,
    0.498,
    0.373,
    0.142,
    linear(c, 0, y - 0.18, 0, y + 0.19, [0, '#8f2a4c'], [1, '#ffab5a']),
  );
  slab(
    c,
    -0.235,
    y - 0.165,
    0.47,
    0.345,
    0.13,
    radial(c, -0.02, y + 0.02, 0, 0.34, [0, '#33268a'], [0.55, '#1f1755'], [1, '#120d38']),
  );
  c.save();
  c.beginPath();
  c.roundRect(-0.235, y - 0.165, 0.47, 0.345, 0.13);
  c.clip();
  c.fillStyle = linear(c, 0.28, y - 0.17, 0, y + 0.17, [0, '#9fa8ff', 0.42], [1, '#7a6bff', 0.02]);
  c.beginPath();
  c.moveTo(0.08, y - 0.2);
  c.lineTo(0.17, y - 0.2);
  c.lineTo(-0.06, y + 0.2);
  c.lineTo(-0.15, y + 0.2);
  c.fill();
  c.beginPath();
  c.moveTo(0.2, y - 0.2);
  c.lineTo(0.235, y - 0.2);
  c.lineTo(0.005, y + 0.2);
  c.lineTo(-0.03, y + 0.2);
  c.fill();
  c.restore();
  face(c, lx * 0.035, y + 0.005 + ly * 0.03, time, mood);
}

function face(c, x, y, time, mood) {
  const blink = mood === 'shut' || (mood === 'calm' && time % 4.7 > 4.55);
  for (const side of [-1, 1]) {
    const ex = x + side * 0.092;
    if (!blink) halo(c, ex, y, 0.03, 0.12, '#8fffd8', 0.32, '#4f7bff');
    if (mood === 'glad') {
      c.strokeStyle = K.eye;
      c.lineWidth = 0.032;
      c.lineCap = 'round';
      c.beginPath();
      c.arc(ex, y + 0.03, 0.045, Math.PI * 1.12, Math.PI * 1.88);
      c.stroke();
    } else if (blink) slab(c, ex - 0.04, y + 0.015, 0.08, 0.022, 0.011, K.eye);
    else if (mood === 'wow') oval(c, ex, y, 0.045, 0.062, K.eye);
    else slab(c, ex - 0.03, y - 0.072, 0.06, 0.145, 0.03, K.eye);
  }
}

/* ---- what he puts on ---- */
export const hat = (c, y) => {
  // a hard hat, a size too small
  const colour = '#ffd447';
  c.fillStyle = linear(c, -0.1, y - 0.4, 0.2, y - 0.2, [0, '#fff0a0'], [0.4, colour], [1, '#f09a2c']);
  c.beginPath();
  c.arc(0.03, y - 0.215, 0.185, Math.PI, 0);
  c.fill();
  c.fillStyle = thin('#e8842c', 0.7);
  c.beginPath();
  c.arc(0.03, y - 0.215, 0.185, Math.PI * 1.62, 0);
  c.lineTo(0.09, y - 0.215);
  c.fill();
  slab(c, -0.2, y - 0.235, 0.46, 0.04, 0.02, linear(c, -0.2, 0, 0.26, 0, [0, '#ffe07a'], [1, '#e07f2c']));
  slab(c, 0.005, y - 0.415, 0.05, 0.19, 0.025, '#ffe89a');
};
export const shades = (c, y) => {
  c.fillStyle = '#0c0824';
  for (const side of [-1, 1]) {
    c.beginPath();
    c.roundRect(side * 0.1 - 0.088, y - 0.075, 0.176, 0.16, [0.02, 0.02, 0.07, 0.07]);
    c.fill();
  }
  slab(c, -0.24, y - 0.078, 0.48, 0.026, 0.01, '#0c0824');
  for (const side of [-1, 1])
    line(
      c,
      [
        [side * 0.1 - 0.04, y + 0.012],
        [side * 0.1 - 0.005, y - 0.03],
      ],
      0.014,
      '#ff8f5a',
    );
};
