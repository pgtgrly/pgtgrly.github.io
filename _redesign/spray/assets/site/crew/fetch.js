/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The dog as a painted character: mostly head and paws, a scarf, ears that lag behind, and a tail that is a brush full of paint.
import { oval, soft, eyes, fade, INK } from './can.js';

export const TEAL = '#16a39b';
const CREAM = ['#ffffff', '#f6ecd2', '#d2b593'];
const EAR = ['#5fe0cf', '#16a39b', '#0b5a78'];

export const REST = {
  bob: 0,
  tilt: 0,
  nod: [0, 0],
  eyes: 'open',
  look: [0, 0],
  ears: 0, // how far they fly up
  tail: 0, // to and fro
  sit: 0,
  legs: [0, 0, 0, 0], // how far each has gone, front pair first
  up: [0, 0, 0, 0],
  mouth: 0,
  hold: null, // a colour: a can carried across the mouth
  twist: 0,
};
export function fetch(p, pose, { coat = TEAL, brush = '#ff2f86', t = 0 } = {}) {
  const o = { ...REST, ...pose },
    { x } = p,
    paint = fade(coat),
    b = -o.bob,
    s = o.sit;
  // the tail: a handle that bends, and bristles
  const T = [-17 - s * 3, -21 + s * 11 + b],
    tip = [-33 + o.tail * 5 - s * 1, -38 + s * 7 + Math.abs(o.tail) * 2 + b],
    a = Math.atan2(tip[1] - T[1], tip[0] - T[0]) + 0.5 + o.tail * 0.4;
  p.tube(new Path2D(`M${T[0]} ${T[1]}Q${T[0] - 13} ${T[1] + 1} ${tip[0]} ${tip[1]}`), 4.6, EAR, [-40, -14]);
  x.save();
  x.translate(...tip);
  x.rotate(a);
  p.shape(
    soft(
      [
        [-3, -3.6],
        [3, -3.6],
        [3, 3.6],
        [-3, 3.6],
      ],
      1,
    ),
    ['#e9eef2', '#8b98ab'],
    [-4, 4],
    { shade: 0, thin: 0.8 },
  );
  p.shape(
    soft(
      [
        [2.6, -4.2],
        [9, -5.4],
        [16, -1 + o.tail],
        [9, 5],
        [2.6, 4.2],
      ],
      2.6,
    ),
    fade(brush),
    [-5, 5],
    { shade: 1.6 },
  );
  x.restore();
  // legs, the far pair first
  const leg = (u, i, far) => {
    const back = i > 1,
      fx = u + o.legs[i] * 7 + (back ? s * 5 : 0),
      fy = -o.up[i] * 5,
      from = [u + (back ? s * 3 : 0), -15 + b + (back ? s * 7 : 0)];
    p.tube(
      new Path2D(`M${from[0]} ${from[1]}L${fx} ${fy - 6}`),
      7.4,
      far ? ['#0d7f86', '#0a4a68'] : [coat, '#0b6a80'],
      [-18, -4],
      { shine: far ? 0 : 1 },
    );
    p.shape(
      soft(
        [
          [fx - 5.4, fy - 8],
          [fx + 5.6, fy - 8.4],
          [fx + 9.6, fy - 2.6],
          [fx + 8.6, fy + 0.8],
          [fx - 5.6, fy + 0.8],
        ],
        3.6,
      ),
      CREAM,
      [fy - 9, fy + 1],
      { shade: far ? 5 : 1.8 },
    );
    if (!far)
      p.touch((c) => {
        c.strokeStyle = INK;
        c.lineWidth = 0.9;
        c.beginPath();
        c.moveTo(fx + 3.4, fy - 3);
        c.lineTo(fx + 3.6, fy);
        c.moveTo(fx + 6.4, fy - 3);
        c.lineTo(fx + 6.6, fy);
        c.stroke();
      });
  };
  leg(12, 1, true);
  leg(-10, 3, true);
  x.save();
  x.translate(0, b);
  if (o.twist) x.transform(1, 0, o.twist * 0.25, 1, o.twist * 3, 0);
  const body = s
    ? soft(
        [
          [-19, -19 + s * 6],
          [2, -31 - s * 2],
          [17, -30],
          [16, -9],
          [-2, -4 + s * 2],
          [-20, -3 + s * 2],
        ],
        9,
      )
    : soft(
        [
          [-21, -30],
          [16, -31],
          [18, -11],
          [-21, -11],
        ],
        9,
      );
  p.shape(body, paint, [-32, -6], { shine: 1.5, dash: [13, 5, 2, 400], from: 5, specks: 3 });
  x.restore();
  leg(6, 0, false);
  leg(-16, 2, false);
  // the head: ears behind, muzzle in front
  x.save();
  x.translate(17 + o.nod[0], -33 + b + o.nod[1]);
  x.rotate(o.tilt);
  const ear = (u, far) => {
    x.save();
    x.translate(u, -21);
    x.rotate(-o.ears * 1.5 * (far ? 0.8 : 1) - (far ? 0.1 : 0) + 0.25);
    p.shape(
      soft(
        [
          [-4, -3],
          [4, -4],
          [2, 9],
          [-5, 21],
          [-11, 19],
          [-10, 5],
        ],
        4.4,
      ),
      EAR,
      [-5, 20],
      { shade: far ? 6 : 2.4 },
    );
    x.restore();
  };
  ear(9, true);
  p.tube(new Path2D('M-1 -24Q-2 -30 1 -33'), 2, ['#8b98ab'], [-34, -24], { shine: 0 });
  p.shape(
    soft(
      [
        [-2, -38],
        [4.6, -37],
        [4, -31.6],
        [-2.4, -32.4],
      ],
      1.2,
    ),
    ['#ffffff', '#ddd5c2'],
    [-38, -32],
    { shade: 0 },
  );
  p.shape(
    soft(
      [
        [-16, -25],
        [13, -26],
        [15, -2],
        [-14, -1],
      ],
      8.4,
    ),
    CREAM,
    [-27, 0],
    { shine: 0, shade: 3.2 },
  );
  if (o.mouth) {
    p.shape(
      soft(
        [
          [8, -3],
          [22, -4],
          [20, 1 + o.mouth * 4],
          [10, 1 + o.mouth * 3.4],
        ],
        2.6,
      ),
      ['#7a1836', '#4a0d28'],
      [-4, 5],
      { shade: 0 },
    );
    p.shape(
      soft(
        [
          [11, 0],
          [18, -0.6],
          [18.6, 5 + o.mouth * 4],
          [12.4, 5 + o.mouth * 4],
        ],
        3,
      ),
      ['#ff9ab0', '#ff4f7d'],
      [0, 9],
      { shade: 0 },
    );
  }
  if (o.hold) {
    x.save();
    x.translate(20, 1);
    x.rotate(-0.12 + o.twist * 0.3);
    p.shape(
      soft(
        [
          [-10, -4],
          [10, -4],
          [10, 4],
          [-10, 4],
        ],
        2.2,
      ),
      [o.hold],
      [-4, 4],
      { shade: 2, shine: 1, dash: [9, 200] },
    );
    p.shape(
      soft(
        [
          [9.6, -2],
          [14, -1.7],
          [14, 1.7],
          [9.6, 2],
        ],
        0.9,
      ),
      ['#ffffff', '#ddd5c2'],
      [-2, 2],
      { shade: 0 },
    );
    x.restore();
  }
  p.shape(
    soft(
      [
        [4, -13.6],
        [23, -13],
        [27, -7],
        [24.6, -1.6],
        [5, -1.4],
      ],
      5,
    ),
    CREAM,
    [-14, -1],
    { shade: 2.2 },
  );
  p.shape(oval(25, -11.4, 3.9, 3.1, 0.15), ['#44405c', '#17141f'], [-14.5, -8.6], {
    shade: 0,
    shine: 0.9,
    dash: [3, 90],
  });
  p.shape(
    soft(
      [
        [-10, -21.6],
        [16.6, -22.4],
        [18.6, -12.4],
        [-9.6, -11.4],
      ],
      4.8,
    ),
    ['#23303f', '#0e131d', '#0a0d15'],
    [-22, -11],
    { shade: 0, first: -17 },
  );
  p.touch((c) => {
    c.fillStyle = 'rgba(190,230,255,.20)';
    c.beginPath();
    c.moveTo(-8, -20);
    c.lineTo(-1, -20.2);
    c.lineTo(-5, -12.8);
    c.lineTo(-8.4, -12.8);
    c.fill();
  });
  p.touch((c) => eyes(c, [5.4, -16.9], 5.7, 3.1, { how: o.eyes, look: o.look }), { first: -17 });
  ear(-11, false);
  x.restore();
  // the scarf
  x.save();
  x.translate(o.nod[0] * 0.5, b);
  p.shape(
    soft(
      [
        [7, -33],
        [22, -33.4],
        [23.5, -28.6],
        [6.6, -27.6],
      ],
      2.4,
    ),
    ['#ffb52e', '#ff6a1a'],
    [-34, -27],
    { shade: 1.4 },
  );
  p.shape(
    soft(
      [
        [11, -28.6],
        [20, -29],
        [15 + Math.sin(t * 3) * 1.2, -18],
      ],
      1.6,
    ),
    ['#ffb52e', '#ff6a1a'],
    [-29, -18],
    { shade: 1.6 },
  );
  x.restore();
}
