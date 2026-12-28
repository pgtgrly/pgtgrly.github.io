/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A conductor's whistle changes the load. A change of app catches a new car and lets it swing once on its hangers.
import { sin, cos, place, line, brush, ease, wash, max } from './paintbox.js';
import { pen, box, wheel, bolt, badge, circle, gold, navy, ivory, black } from './press.js';
import { freight, inks } from './livery.js';
import { crew } from './crew.js';

function cables(c, t) {
  const y = -269;
  pen(c, navy, 6, -1500, y + 96, 1500, y - 96);
  pen(c, black, 4, -1500, y + 78, 1500, y - 114);
  pen(c, navy, 2, -1500, y + 136, 1500, y - 56);
  c.save();
  c.translate(0, y);
  c.rotate(-0.064);
  for (const d of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const x = d * (18 + 45 * j);
      wheel(c, x, -21, 19, t * -2 + x, 8);
      pen(c, navy, 7, x, -21, x + d * 4, 17);
      bolt(c, x, -21, 6);
    }
    pen(c, black, 16, 10 * d, 12, d * 114, 12);
    pen(c, '#45697c', 5, 10 * d, 10, d * 114, 10);
  }
  box(c, -40, -3, 80, 48, navy, 8);
  badge(c, 0, 16, 19, gold, navy);
  c.restore();
}
function frame(c, shade) {
  // The track and rollers are level. Only the cabin swings.
  for (const d of [1, -1]) {
    const p = new Path2D();
    p.moveTo(5 * d, -245);
    p.lineTo(d * 239, -145);
    p.lineTo(d * 316, 140);
    line(c, p, black, 29);
    line(c, p, '#557478', 16);
    line(c, p, navy, 7);
    pen(c, navy, 11, d * 84, -219, d * 292, 136);
    pen(c, navy, 9, d * 247, -105, d * 140, -129);
    bolt(c, d * 239, -145, 10);
  }
  box(c, -291, -32, 582, 150, shade, 19, navy, 6);
  box(c, -300, -40, 600, 39, navy, 6);
  box(c, -299, -35, 598, 6, ivory, 2);
  for (let i = 0; i < 22; i++) bolt(c, -283 + i * 27, -15, 3.8);
}
function front(c, s, blown, pulse, change) {
  const [paint, shade, trim] = inks(s.app);
  brush(c, 'M-338 79L338 79L322 241Q321 282 255 288L-256 288Q-313 285 -326 245Z', shade, black, 7);
  box(c, -345, 65, 690, 37, ivory, 10, navy, 7);
  box(c, -346, 86, 692, 26, navy, 6);
  pen(c, trim, 6, -337, 93, 339, 93);
  brush(
    c,
    'M-329 110H329L319 224Q314 267 289 267H-295Q-321 261 -321 225Z',
    wash(c, -40, 80, 40, 270, trim, paint, shade),
  );
  for (const d of [-1, 1]) {
    for (let i = 0; i < 5; i++)
      pen(c, i % 2 ? shade : gold, 6, d * 245, 136 + i * 8, d * (313 - 5 * i), 136 + i * 8);
    circle(c, d * 279, 210, 34, navy, gold, 3);
    circle(c, d * 279, 210, 25, blown || pulse > 0.04 ? ivory : '#cf7939', black, 3);
    circle(c, d * 279, 210, 19, blown || pulse > 0.04 ? '#ffeb77' : gold);
    circle(c, d * 279 - 8, 201, 7, ivory);
    for (let j = 0; j < 3; j++) bolt(c, d * (246 + j * 23), 254, 4);
    if (pulse > 0) {
      c.save();
      c.globalAlpha *= pulse;
      for (let j = 0; j < 4; j++) {
        const a = -0.56 + j * 0.37;
        pen(
          c,
          ivory,
          4,
          d * (281 + 43 * cos(a)),
          210 + 43 * sin(a),
          d * (285 + 84 * cos(a)),
          210 + 84 * sin(a),
        );
      }
      c.restore();
    }
  }
  place(c, 0, 186, 0, 1, () => freight(c, s, blown, pulse, change));
  for (let i = -1; i <= 1; i++) box(c, i * 91 - 32, 272, 64, 9, black, 3);
  for (const d of [-1, 1]) {
    box(c, d * 208 - 37, 281, 75, 25, black, 6);
    box(c, d * 208 - 32, 286, 64, 6, '#49616b');
  }
  if (pulse > 0) {
    c.save();
    c.globalAlpha *= pulse;
    for (let k = 0; k < 3; k++) {
      const x = -31 + 16 * k;
      const p = new Path2D();
      p.moveTo(x, -47);
      p.bezierCurveTo(x + 48, -67, x - 17, -93, x + 45, -119);
      line(c, p, ivory, 5 - k * 0.7);
    }
    c.restore();
  }
}
export function coach() {
  let at = -100,
    switched = -100,
    dir = 1,
    blown = false;
  function blow(s) {
    blown = !blown;
    at = s.t;
    document.dispatchEvent(new CustomEvent('noise', { detail: 'whistle' }));
  }
  function change(s, d) {
    dir = d;
    switched = s.t;
    blown = false;
    at = -100;
    document.dispatchEvent(new CustomEvent('noise', { detail: 'latch' }));
  }
  function draw(s) {
    const { c, t, calm } = s;
    const dt = max(0, t - at),
      z = max(0, t - switched);
    const pulse = calm ? Number(blown) : ease(dt / 0.16) * (1 - ease((dt - 0.35) / 1.16));
    const move = calm ? 0 : dir * max(0, 1 - z / 1.65) ** 3 * sin(z * 7.1);
    const a = calm ? 0 : 0.028 * sin(t * 1.26) + move * 0.23;
    cables(c, t);
    place(c, 0, -249, a, 1, () => {
      c.translate(0, 249);
      frame(c, inks(s.app)[1]);
      crew(c, s, pulse, move);
      front(c, s, blown, pulse, move);
    });
  }
  return { draw, change, blow };
}
