/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A round shield of black leather with an app's picture in it: the shields that heroes of these plays are carried in on.
import { TAU } from '../kit/shape.js';
import { DYE, piece, circle } from '../hide.js';
import { Puppet } from '../puppet.js';
import { loops } from '../marks.js';

const { black: K, red, green, blue, gold, leaf, orange } = DYE,
  R = 230, // the shield, across half
  MARK = 326, // the picture on it, across
  RINGS = [red, green, orange, blue];

const inside = (P, x, y) => {
  let odd = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [a, b] = P[i],
      [c, d] = P[j];
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) odd = !odd;
  }
  return odd;
};

const cutShield = (app, n) =>
  piece([-R - 16, -R - 16, R + 16, R + 16], (H) => {
    const petals = 28,
      edge = [];
    for (let i = 0; i < petals * 10; i++) {
      const a = (i / (petals * 10)) * TAU,
        r = R - 4 + Math.abs(Math.sin((a * petals) / 2)) * 14;
      edge.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    H.cut(edge, K, 4).row(circle(0, 0, R - 9), 10, 'dot', 2.6, true);
    H.ribbon(circle(0, 0, R - 32, 90), 24, RINGS[n % RINGS.length], {
      closed: true,
      kind: 'flower',
      step: 27,
      r: 5,
    });
    H.row(circle(0, 0, R - 52), 9, 'dot', 2, true);
    H.line(circle(0, 0, R - 60, 80), 5, true, leaf);
    // the picture: pale hide let into the black, with the edge of every shape stitched
    const shapes = loops(app, 2.4).map((P) => P.map(([x, y]) => [x * MARK, -y * MARK])),
      filled = (x, y) => {
        let odd = false;
        for (const p of shapes) if (inside(p, x, y)) odd = !odd;
        return odd;
      },
      c = H.c;
    c.beginPath();
    for (const P of shapes) {
      P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
    }
    c.fillStyle = { attract: '#ffb468', orbit: '#ffe2c8', pour: '#bdfcde' }[app.motion] ?? '#ffdf9c';
    c.fill('evenodd');
    for (const P of shapes)
      H.line(P, 7, true, gold).line(P, 2.4, true, '#7a2408').row(P, 9.5, 'dot', 1.7, true);
    // the ground is a night sky of holes, and the pale hide is worked with dyed ones
    const gap = 12.5;
    let j = 0;
    for (let y = -R; y < R; y += gap * 0.866, j++)
      for (let x = -R + ((j % 2) * gap) / 2; x < R; x += gap) {
        if (Math.hypot(x, y) > R - 68) continue;
        const here = filled(x, y);
        if (
          here !== filled(x + 8, y) ||
          here !== filled(x - 8, y) ||
          here !== filled(x, y + 8) ||
          here !== filled(x, y - 8)
        )
          continue;
        if (here)
          H.punch(
            x,
            y,
            0,
            j % 2 ? 'dot' : 'petal',
            j % 2 ? 1.7 : 2.5,
            j % 2 ? '#d9812e' : RINGS[n % RINGS.length],
          );
        else H.punch(x, y, 0, 'dot', 1.8);
      }
    for (const s of [-1, 1]) H.rosette(s * 70, -R + 4, 13, 7, gold);
  });

/** One shield for one app. n is its place in the list, and picks the dye of the ring. */
export function shield(app, n) {
  const p = new Puppet({ d: 0.16, tilt: 0.0006 });
  p.add('a', cutShield(app, n));
  p.rod('a', [-70, -R + 6], 900, 0.04).rod('a', [70, -R + 6], 900, -0.04);
  p.grab = false;
  return p;
}
export const SHIELD = R / 100;
