/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The robot as a painted character: a big square head with a spray cap for an antenna, a bag of cans, and shoes too large for him.
import { oval, soft, bend, eyes, fade, INK } from './can.js';

export const COAT = '#ff7a1e';
const STEEL = ['#a9b7c4', '#5d6b86', '#2c3052'];
const CREAM = ['#fffdf0', '#f3e2bd', '#cfa982'];
const SHOE = ['#7ff0dc', '#13b3b0', '#0b5f8a'];

// a can in his hand, its cap upwards; `out` is how hard it sprays
function can(p, [hx, hy], a, colour) {
  const { x } = p;
  x.save();
  x.translate(hx, hy);
  x.rotate(a);
  p.shape(
    soft(
      [
        [-2, -13.5],
        [2, -13.5],
        [2.4, -10],
        [-2.4, -10],
      ],
      1,
    ),
    ['#ffffff', '#d9d4c6'],
    [-14, -10],
    { shade: 0, thin: 0.8 },
  );
  p.shape(
    soft(
      [
        [-5, -9.5],
        [5, -9.5],
        [5, 9],
        [-5, 9],
      ],
      2.4,
    ),
    [colour, colour],
    [-10, 9],
    { shade: 2.6, shine: 1, dash: [9, 200] },
  );
  p.touch((c) => {
    c.fillStyle = 'rgba(255,255,255,.85)';
    c.fillRect(-4.2, -1.5, 8.4, 4);
  });
  x.restore();
}
// a cloth, or a flat brush, for the other jobs
function cloth(p, [hx, hy], t) {
  const w = Math.sin(t * 9) * 2;
  p.shape(
    soft(
      [
        [hx - 9, hy - 5 + w],
        [hx + 8, hy - 7 - w],
        [hx + 10, hy + 5],
        [hx + 2, hy + 9 + w],
        [hx - 8, hy + 6],
      ],
      3.5,
    ),
    ['#fff4b8', '#ffd21f', '#f29a12'],
    [hy - 8, hy + 9],
    { shade: 2 },
  );
}
const glove = (p, [hx, hy], a = 0, thumb = 1) => {
  const { x } = p;
  x.save();
  x.translate(hx, hy);
  x.rotate(a);
  p.shape(oval(5 * thumb, -3.4, 2.7, 3.6, 0.5 * thumb), CREAM, [-8, 5], { shade: 0 });
  p.shape(
    soft(
      [
        [-6, -5.6],
        [5.4, -6],
        [7, 1],
        [4.4, 6.4],
        [-4.8, 6.2],
        [-7, 0.5],
      ],
      4.4,
    ),
    CREAM,
    [-7, 7],
    { shade: 2 },
  );
  p.touch((c) => {
    c.strokeStyle = INK;
    c.lineWidth = 1;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-1.8, 1.4);
    c.lineTo(-2, 5);
    c.moveTo(1.8, 1.2);
    c.lineTo(1.8, 4.8);
    c.stroke();
  });
  x.restore();
};
function shoe(p, [fx, fy], a, way) {
  const { x } = p;
  x.save();
  x.translate(fx, fy);
  x.rotate(a);
  x.scale(way, 1);
  p.shape(
    soft(
      [
        [-9, -14],
        [3, -14.5],
        [6, -9.5],
        [17, -7],
        [19, -1],
        [-10, -1],
      ],
      4.6,
    ),
    SHOE,
    [-15, 0],
    { shade: 2.4, shine: 1.1, dash: [8, 300], from: 3 },
  );
  p.shape(
    soft(
      [
        [7.5, -8.4],
        [16.6, -7],
        [19.4, -1.6],
        [8.6, -1.6],
      ],
      4,
    ),
    CREAM,
    [-9, -1],
    { shade: 0, thin: 0.8 },
  );
  p.shape(
    soft(
      [
        [-11, -3],
        [20, -3],
        [20.5, 1.2],
        [-11, 1.2],
      ],
      2.2,
    ),
    ['#ffffff', '#e8dcc4'],
    [-3, 1],
    { shade: 0 },
  );
  p.touch((c) => {
    c.strokeStyle = '#fffdf2';
    c.lineWidth = 1.5;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-1.2, -11.4);
    c.lineTo(4.4, -11);
    c.moveTo(0.6, -8.2);
    c.lineTo(6.6, -8);
    c.stroke();
  });
  x.restore();
}

export const REST = {
  bob: 0,
  lean: 0,
  tilt: 0,
  nod: [0, 0],
  eyes: 'open',
  look: [0, 0],
  left: [-23, -36], // where his hands are
  right: [23, -36],
  feet: [
    [-10, 0, 0],
    [10, 0, 0],
  ],
  hold: null, // { hand: 'right', what: 'can', a, colour }
};
export function botch(p, pose, { coat = COAT, t = 0 } = {}) {
  const o = { ...REST, ...pose },
    { x } = p,
    paint = fade(coat),
    hip = [0, -27 - o.bob],
    away = o.hold?.hand === 'left' ? 'right' : 'left',
    arm = (side) => {
      const s = side === 'left' ? -1 : 1,
        from = [s * 14 + o.lean * 6, -50 - o.bob],
        to = o[side],
        { d, end } = bend(from, to, 17, 17, s * (to[1] < -58 ? -1 : 1));
      p.tube(d, 7, STEEL, [-70, -26]);
      if (o.hold?.hand === side && o.hold.what === 'can') can(p, end, o.hold.a ?? 0, o.hold.colour);
      if (o.hold?.hand === side && o.hold.what === 'cloth') cloth(p, end, t);
      glove(p, end, o.grip ?? 0, -s);
    };
  // legs and shoes
  o.feet.forEach(([fx, fy, a], i) => {
    const s = i ? 1 : -1;
    p.tube(bend([hip[0] + s * 7, hip[1]], [fx, fy - 11], 10.5, 10.5, -s * 0.8).d, 8, STEEL, [-34, -6]);
  });
  o.feet.forEach(([fx, fy, a], i) => shoe(p, [fx, fy], a, i ? 1 : -1));
  if (!o.over) arm(away);
  // the body, with the strap and its bag of cans
  x.save();
  x.translate(0, -o.bob);
  x.transform(1, 0, -o.lean * 0.18, 1, 0, 0);
  const B = soft(
    [
      [-16, -57],
      [16, -57],
      [18.5, -27],
      [-18.5, -27],
    ],
    7,
  );
  p.shape(B, paint, [-58, -26], { shine: 1.6, dash: [15, 5, 2, 400], from: 2, specks: 8 });
  p.shape(
    soft(
      [
        [-9.5, -45],
        [9.5, -45],
        [10.5, -31],
        [-10.5, -31],
      ],
      4,
    ),
    CREAM,
    [-46, -30],
    { shade: 1.8, thin: 0.7 },
  );
  p.tube(new Path2D('M12.5 -56L-15 -33'), 3.4, ['#ffd21f', '#f29a12'], [-56, -32], { shine: 0 });
  for (const [u, c] of [
    [-19, '#ff2f86'],
    [-13.4, '#1a49c8'],
  ])
    p.shape(
      soft(
        [
          [u - 2.5, -41],
          [u + 2.5, -41],
          [u + 2.5, -30],
          [u - 2.5, -30],
        ],
        1.3,
      ),
      ['#ffffff', c, c],
      [-41, -34],
      { shade: 0, thin: 0.7 },
    );
  p.shape(
    soft(
      [
        [-25, -35],
        [-9, -35],
        [-10, -22],
        [-24, -22],
      ],
      3.6,
    ),
    ['#5b4bb8', '#33246e'],
    [-35, -22],
    { shade: 2 },
  );
  x.restore();
  // the head
  x.save();
  x.translate(o.lean * 9 + o.nod[0], -56 - o.bob + o.nod[1]);
  x.rotate(o.tilt);
  p.tube(new Path2D('M0 2L0 -4'), 9, STEEL, [-6, 3], { shine: 0 });
  // the antenna is the cap of a can
  p.tube(new Path2D('M7 -40Q8 -46 11 -49'), 2.6, STEEL, [-50, -40], { shine: 0 });
  p.shape(
    soft(
      [
        [8, -57.5],
        [15.6, -56],
        [14.6, -48.6],
        [7, -50],
      ],
      1.6,
    ),
    ['#ffffff', '#ddd5c2'],
    [-58, -49],
    { shade: 1.4 },
  );
  p.shape(oval(12, -54.2, 1.7, 1.5), [o.hold?.colour ?? '#ff2f86'], [-56, -52], { shade: 0, bare: 1 });
  for (const s of [-1, 1]) p.shape(oval(s * 26, -21, 5, 7.4), STEEL, [-29, -13], { shade: 2 });
  p.shape(
    soft(
      [
        [-28, -42],
        [27, -43],
        [25, -2],
        [-25, -1],
      ],
      11,
    ),
    paint,
    [-44, 0],
    { shine: 2.2, dash: [22, 6, 3, 400], from: 4, shade: 4, specks: 5 },
  );
  p.shape(
    soft(
      [
        [-21.5, -34],
        [21, -34.6],
        [19.5, -9],
        [-20, -8.4],
      ],
      7.5,
    ),
    ['#23303f', '#0e131d', '#0a0d15'],
    [-35, -8],
    { shade: 0, first: -21 },
  );
  p.touch((c) => {
    c.fillStyle = 'rgba(190,230,255,.20)';
    c.beginPath();
    c.moveTo(-17, -31);
    c.lineTo(-6, -31.4);
    c.lineTo(-13.5, -12);
    c.lineTo(-18.6, -12);
    c.fill();
  });
  p.touch((c) => eyes(c, [0, -21.6], 9, 5.4, { how: o.eyes, look: o.look }), { first: -21 });
  p.touch((c) => {
    c.fillStyle = 'rgba(80,10,30,.55)';
    for (const [u, v] of [
      [-23.4, -5.4],
      [21.6, -6],
    ])
      c.fill(oval(u, v, 1.2));
  });
  x.restore();
  if (o.over) arm(away);
  if (o.hold || !o.over) arm(away === 'left' ? 'right' : 'left');
}
