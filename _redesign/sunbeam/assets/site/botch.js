/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch, the studio's robot: a big round head that is mostly screen, two tall eyes, one bent antenna.
//
//   botch(c, { x, y, size, time, look, mood, hands, legs, turn, wears })
//
// x, y is where he stands or sits, `size` how tall he is. Hands are places in his own measure: 1 is his height, y goes down.
import { bend, clamp, disc, down, figure, glow, line, oval, slab, thin } from './draw.js';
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

function limbs(c, legs, hip) {
  for (const side of [-1, 1]) {
    if (legs === 'stand') {
      line(
        c,
        [
          [side * 0.075, hip],
          [side * 0.085, -0.04],
        ],
        0.07,
        K.joint,
      );
      slab(c, side * 0.09 - 0.07, -0.055, 0.14, 0.055, 0.03, K.foot);
    } else if (legs === 'sit') {
      bend(c, [side * 0.07, hip], [side * 0.2, hip - 0.05], [side * 0.23, 0.06], 0.07, K.joint);
      slab(c, side * 0.24 - 0.065, 0.05, 0.14, 0.055, 0.03, K.foot);
    } else if (legs === 'out') {
      // on a chair, seen from the side: both legs forward
      bend(c, [0.03 + side * 0.03, hip], [0.2, hip - 0.04], [0.3 + side * 0.03, hip + 0.03], 0.065, K.joint);
      slab(c, 0.3 + side * 0.03, hip - 0.05, 0.05, 0.12, 0.025, K.foot);
    } else {
      bend(c, [side * 0.06, hip], [side * 0.1, hip + 0.08], [side * 0.13, hip + 0.1], 0.065, K.joint);
      slab(c, side * 0.14 - 0.05, hip + 0.09, 0.11, 0.05, 0.025, K.foot);
    }
  }
}

function body(c, y) {
  slab(c, -0.135, y - 0.23, 0.27, 0.255, 0.11, down(c, y - 0.23, y + 0.02, K.shell, K.shade));
  slab(c, -0.075, y - 0.155, 0.15, 0.13, 0.05, K.bright);
  disc(c, 0, y - 0.09, 0.024, K.joint);
}

function arm(c, side, [hx, hy], bob) {
  const sx = side * 0.13,
    sy = -0.28 + bob,
    far = Math.hypot(hx - sx, hy - sy),
    droop = clamp(0.3 - far) * 0.9 + 0.03;
  bend(c, [sx, sy], [(sx + hx) / 2 + side * droop, (sy + hy) / 2 + droop * 0.6], [hx, hy], 0.062, K.joint);
  disc(c, hx, hy, 0.052, K.shell);
  disc(c, hx - 0.012, hy - 0.016, 0.02, K.bright);
}

function head(c, y, time, [lx, ly], mood) {
  // the antenna is bent, and nobody has mended it
  const sway = Math.sin(time * 1.9) * 0.012;
  c.strokeStyle = K.joint;
  c.lineWidth = 0.026;
  c.lineCap = c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(-0.08, y - 0.24);
  c.lineTo(-0.1, y - 0.35);
  c.lineTo(-0.03 + sway, y - 0.39);
  c.lineTo(-0.06 + sway * 1.6, y - 0.47);
  c.stroke();
  glow(c, -0.06 + sway * 1.6, y - 0.485, 0.032, '#fff3a6', { steps: 3, strength: 0.2, far: 2.6 });
  disc(c, -0.06 + sway * 1.6, y - 0.485, 0.034, K.lamp);
  // ears
  for (const side of [-1, 1]) {
    slab(c, side * 0.315 - 0.04, y - 0.085, 0.08, 0.17, 0.04, side < 0 ? K.shell : K.shade);
    slab(c, side * 0.34 - 0.014, y - 0.05, 0.028, 0.1, 0.014, K.joint);
  }
  // the head, with its far side in the shade
  slab(c, -HEAD, y - 0.265, HEAD * 2, 0.53, 0.25, K.shell);
  c.save();
  c.beginPath();
  c.roundRect(-HEAD, y - 0.265, HEAD * 2, 0.53, 0.25);
  c.clip();
  c.fillStyle = K.shade;
  c.beginPath();
  c.rect(-1, y - 1, 2, 2);
  c.roundRect(-HEAD - 0.045, y - 0.325, HEAD * 2 + 0.005, 0.545, 0.26);
  c.fill('evenodd');
  c.restore();
  bend(c, [-0.235, y - 0.12], [-0.215, y - 0.2], [-0.13, y - 0.222], 0.022, K.bright);
  // the screen
  slab(c, -0.235, y - 0.165, 0.47, 0.345, 0.13, K.screen);
  c.save();
  c.beginPath();
  c.roundRect(-0.235, y - 0.165, 0.47, 0.345, 0.13);
  c.clip();
  c.fillStyle = thin(K.pane, 0.75);
  c.beginPath();
  c.moveTo(0.06, y - 0.2);
  c.lineTo(0.3, y - 0.2);
  c.lineTo(0.3, y + 0.02);
  c.lineTo(-0.1, y + 0.2);
  c.lineTo(-0.16, y + 0.2);
  c.fill();
  c.restore();
  face(c, lx * 0.035, y + 0.005 + ly * 0.03, time, mood);
}

function face(c, x, y, time, mood) {
  const blink = mood === 'shut' || (mood === 'calm' && time % 4.7 > 4.55);
  for (const side of [-1, 1]) {
    const ex = x + side * 0.092;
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
  c.fillStyle = colour;
  c.beginPath();
  c.arc(0.03, y - 0.215, 0.185, Math.PI, 0);
  c.fill();
  c.fillStyle = '#f2a92c';
  c.beginPath();
  c.arc(0.03, y - 0.215, 0.185, Math.PI * 1.62, 0);
  c.lineTo(0.09, y - 0.215);
  c.fill();
  slab(c, -0.2, y - 0.235, 0.46, 0.04, 0.02, '#f2a92c');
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
