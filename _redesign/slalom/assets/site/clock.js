/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two windblown flags and one mechanical chronograph. The crown
// sinks as the hands catch. The next tap releases the escapement.
import { place, oval, brush, line, wash, paper, min, PI, TAU, sin, cos, ease } from './paintbox.js';
import { body, font } from './faces.js';
import { ink, snow, blue, aqua, fire, wine, lemon, sun, ice } from './racer.js';
import { crystal } from './card.js';
function cloth(c, t, d) {
  c.save();
  c.scale(d, 1);
  c.translate(0, 17);
  c.scale(0.95, 0.942);
  c.rotate(0.54);
  line(c, 'M0 202V-311', ink, 14);
  line(c, 'M0 202V-311', lemon, 7);
  oval(c, 0, -313, 10, 10, fire, 0, ink, 4);
  const x = (i, j) => i * 22.2 + 1.6 * j;
  const y = (i, j) => -303 + j * 21 + 16 * sin(0.676 * i + t * 2) * i * 0.157 - 1.8 * i;
  for (let j = 0; j < 6; j++) {
    for (let i = 0; i < 8; i++) {
      const a = (i + j) % 2;
      const col = a ? snow : ink;
      c.beginPath();
      c.moveTo(x(i, j), y(i, j));
      c.lineTo(x(i + 1, j), y(i + 1, j));
      c.lineTo(x(i + 1, j + 1), y(i + 1, j + 1));
      c.lineTo(x(i, j + 1), y(i, j + 1));
      c.closePath();
      c.lineWidth = 1;
      c.strokeStyle = col;
      c.stroke();
      c.fillStyle = col;
      c.fill();
    }
  }
  c.beginPath();
  for (let j = 0; j < 9; j++) c.lineTo(x(j, 0), y(j, 0));
  for (let j = 8; j >= 0; j--) c.lineTo(x(j, 6), y(j, 6));
  c.closePath();
  c.strokeStyle = ink;
  c.lineWidth = 3;
  c.stroke();
  c.restore();
}
function casework(c) {
  oval(c, 0, -209, 48, 48, null, 0, ink, 18);
  oval(c, 0, -209, 48, 48, null, 0, lemon, 9);
  brush(c, 'M-18-205H18V-161H-18Z', ice, ink, 6);
  place(c, 0, 0, -0.72, 1, () => {
    brush(c, 'M-13-192H15V-149H-13Z', snow, ink, 5);
    brush(c, 'M-23-205H22V-185H-23Z', aqua, ink, 5);
    line(c, 'M-14-199H7', ice, 4);
  });
  oval(c, 0, 7, 181, 181, ink);
  oval(c, 0, 0, 178, 178, wash(c, -144, -150, 157, 129, sun, lemon, snow, sun, wine), 0, ink, 7);
  oval(c, 0, 0, 163, 163, null, 0, ink, 2);
  oval(c, 0, 0, 151, 151, snow, 0, ink, 8);
  for (let n = 0; n < 60; n++) {
    const major = n % 5 === 0;
    line(c, major ? 'M0-125V-143' : 'M0-137V-144', major ? ink : blue, major ? 6 : 2.5);
    c.rotate(TAU / 60);
  }
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = ink;
  c.font = font(31, 800, body);
  for (let j = 1; j <= 12; j++) {
    const a = (j * PI) / 6;
    c.fillText(String(j * 5), 105 * sin(a), -105 * cos(a) + 2);
  }
  crystal(c, 0, -51, 1.19, blue);
  oval(c, 0, 51, 36, 36, ice, 0, ink, 4.5);
  place(c, 0, 51, 0, 1, () => {
    for (let i = 0; i < 12; i++) {
      line(c, 'M0-24V-31', blue, 3);
      c.rotate(PI / 6);
    }
  });
}
function crown(c, lift) {
  place(c, 0, -206 + lift * 11, 0, 1, () => {
    brush(c, 'M-35-11L-28-22H29L36-11V8L31 13H-30L-35 9Z', fire, ink, 7);
    line(c, 'M-26-11H22', lemon, 5);
    line(c, 'M-15 0V9M-3 0V9M10 0V9M21 0V9', wine, 4);
  });
}
export function clock(c, t, age, s, count) {
  const pause = count % 2;
  const at = (pause ? t - age : t) - (s.lostTime || 0);
  const drop = ease(age * 10) * (1 - ease((age - 0.16) * 5));
  const inked = 1.18 + (Math.floor(at * 8) * PI) / 240;
  oval(c, 0, 203, 152, 15, '#07346563');
  for (const i of [-1, 1]) cloth(c, t + i * 0.21, i);
  place(c, 0, 19 + 5 * drop, -0.19 + 0.022 * cos(1.76 * t), 1.04, () => {
    s.dial ??= paper(
      374,
      475,
      (ctx) => {
        ctx.translate(187, 276);
        casework(ctx);
      },
      min(s.low ? 0.86 : 1.48, s.sharp),
    );
    c.drawImage(s.dial, -187, -276, 374, 475);
    crown(c, drop);
    place(c, 0, 51, at * 0.081, 1, () => {
      line(c, 'M-3 9L6-28', ink, 4.8);
      oval(c, 0, 0, 6, 6, fire, 0, ink, 2);
    });
    place(c, 0, 0, inked, 1, () => {
      brush(c, 'M-5 36L-4-73L-11-77L0-144L12-77L4-73L6 43Z', fire, ink, 2.7);
      oval(c, 0, 41, 12, 12, fire, 0, ink, 2.2);
      oval(c, 0, 41, 6, 6, snow);
    });
    oval(c, 0, 0, 13, 13, sun, 0, ink, 5);
    oval(c, -3, -3, 4, 4, snow);
  });
  if (pause)
    for (let i = 0; i < 6; i++) {
      const high = i % 3;
      const x = (197 + high * 24) * (i > 2 ? 1 : -1);
      const y = -31 + high * 63;
      crystal(c, x, y, 0.47 + 0.23 * cos(4 * t + i), high === 2 ? fire : snow);
    }
}
