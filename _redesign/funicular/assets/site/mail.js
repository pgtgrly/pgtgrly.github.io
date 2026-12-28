/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// An alpine postal round. A tap opens the hatch, and a handful of airmail falls in the slipstream.
import { paper, random, place, TAU, sin, cos, max, min, line, ease } from './paintbox.js';
import { circle, box, pen, badge, polygon, red, navy, ivory } from './press.js';
import { aircraft } from './aeroplane.js';

function letter(c) {
  box(c, -73, -46, 149, 96, '#693b34', 4);
  box(c, -74, -49, 148, 94, ivory, 4, navy, 3);
  for (const d of [-1, 1]) {
    for (let i = -4; i < 5; i++) {
      const x = i * 15,
        y = d * 41;
      pen(c, i % 2 ? navy : red, 4, x - 3, y + 2, x + 2, y - 2);
    }
    for (let i = -2; i < 3; i++) {
      const x = d * 68,
        y = i * 14;
      pen(c, i % 2 ? navy : red, 4, x - 2, y - 3, x + 2, y + 2);
    }
  }
  polygon(c, '#edcc96', [-64, 36, -12, -11, 21, -8, 63, 37]);
  polygon(c, ivory, [-61, 35, 8, 1, 57, 34]);
  polygon(c, '#d8b081', [-62, -36, 65, -36, 1, 18]);
  polygon(c, ivory, [-64, -38, 63, -39, 0, 13]);
  circle(c, 0, 8, 14, '#bd3926');
  badge(c, 0, 6, 11, ivory, red);
}
function postmark(c, t) {
  place(c, 209, 171, -0.2, 1, () => {
    const ink = '#ffdd977d';
    circle(c, 0, 0, 99, null, ink, 3.2);
    circle(c, 0, 0, 80, null, ink, 2.6);
    for (let j = 0; j < 42; j++) {
      const x = cos((j * TAU) / 42),
        y = sin((j * TAU) / 42);
      pen(c, ink, 2.4, 87 * x, 87 * y, 92 * x, 92 * y);
    }
    polygon(c, ink, [-56, 11, -4, -48, 50, 11, 36, 18, -4, -26, -41, 18]);
    for (let j = 0; j < 4; j++) {
      const p = new Path2D();
      for (let k = 0; k < 60; k++) p.lineTo(-97 + 4.76 * k, 11 + 14 * j + 10 * cos(k * 0.21 + t));
      line(c, p, ink, 3.5);
    }
  });
}
export function mail() {
  const plane = aircraft();
  const envelope = paper(
    170,
    123,
    (c) => {
      c.translate(85, 61);
      letter(c);
    },
    1.36,
  );
  const r = random(218);
  const pieces = Array.from({ length: 12 }, (_, j) => ({
    speed: 1.48 + r() * 1.83,
    delay: j * 0.17,
    tilt: r() - 0.5,
    phase: TAU * r(),
    k: 0.4 + r() * 0.4,
  }));
  let delivery = 0,
    at = -20;
  function launch(s) {
    at = s.t;
    delivery++;
    document.dispatchEvent(new CustomEvent('noise', { detail: 'mail' }));
  }
  function draw(s) {
    const { c, t, calm } = s;
    const dt = t - at;
    const dip = calm ? 0 : ease(dt / 1.06) * (1 - ease((dt - 1.15) / 2.3));
    const wave = sin(t * 0.67);
    const x = -32 + 23 * sin(t * 0.49) - dip * 44,
      y = -39 + 34 * wave - 49 * dip;
    postmark(c, t);
    const ripple = calm ? delivery % 2 : 0;
    const burst = calm ? 0 : max(0, 1 - dt / 4.5);
    place(c, x, y, 0.095 + 0.05 * wave - 0.16 * dip, 1, () => {
      // Slender wakes echo the cancellations on the letters.
      for (let j = 0; j < 6; j++) {
        const u = 319 + sin(t * 3 + j * 0.96) * 6,
          v = j * 22 - 83;
        const trail = new Path2D();
        trail.moveTo(u, v);
        trail.quadraticCurveTo(u + 144, v + cos(t * 2 + j) * 31, u + 441, v - 36);
        line(c, trail, j % 3 ? '#fff2c879' : '#fff3ccbc', j % 3 ? 1.3 : 4);
      }
      plane(c, t);
    });
    for (let j = 0; j < 12; j++) {
      const m = pieces[j];
      const q = (j + 1) / 3;
      if (j >= 3 && burst <= 0) break;
      if (j < 3) {
        const drift = q * 4 + t * 1.4;
        const xx = -299 + j * 183 + 23 * sin(drift) + ripple * 74;
        const yy = 180 + 53 * sin(drift * 0.6 + q) + ripple * 44 * cos(j);
        place(c, xx, yy, 0.22 * sin(drift) - 0.18 + j * 0.155, 0.91 - 0.15 * j, () =>
          c.drawImage(envelope, -85, -61, 170, 123),
        );
      } else {
        const a = (dt - m.delay + 0.46) / m.speed;
        if (a <= 0 || a >= 1) continue;
        const xx = x + 147 + 104 * cos(m.phase + a * 3) + a * (575 * m.tilt - 35);
        const yy = y + 37 + 354 * a ** 1.87;
        const turn = sin(a * 14 + m.phase);
        const k = min(1, a * 6, (1 - a) * 4);
        place(c, xx, yy, m.tilt + turn * 0.86, m.k * k, () => c.drawImage(envelope, -85, -61, 170, 123));
      }
    }
  }
  return { draw, launch };
}
