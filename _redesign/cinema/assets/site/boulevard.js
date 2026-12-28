/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A night on the avenue. The reflected tubes wash across the wet asphalt.
import { cos, sin, max, min, mix, ease, oval, wash, random } from './paintbox.js';
import { rod, sheen, stamp, dust, cut } from './prop.js';
import { hot, cold, sign, neon } from './electric.js';
import { motor, drive } from './roadster.js';

function skyline(c) {
  const r = random(7401);
  for (let i = 0; i < 254; i++) {
    const x = r() * 1840,
      y = -650 + r() * 490,
      l = 1 + r() * 2.7;
    c.fillStyle = i % 3 ? '#ffd99c66' : '#8ce7ff77';
    c.fillRect(x, y, l, l);
  }
  for (let j = 0; j < 3; j++) {
    const c1 = ['#5a285f', '#28153f', '#120d27'][j],
      c2 = ['#b53072', '#5b1d4e', '#370e2c'][j];
    let x = 0;
    while (x < 1840) {
      const w = min(1840 - x, 57 + r() * (73 + 29 * j));
      const y = 126 - (193 - j * 24 + r() * (338 - j * 44));
      c.fillStyle = wash(c, x, y, x, 158, c1, c2);
      c.fillRect(x, y, w, 186 - y);
      c.fillRect(x + w * 0.14, y - 21, w * 0.77, 42);
      c.fillRect(x + w * 0.26, y - 36, w * 0.45, 25);
      c.fillStyle = '#0d092258';
      c.fillRect(x + w * 0.74, y, w * 0.26, 186 - y);
      if (r() < 0.32 && w > 30) {
        const u = x + w * 0.45;
        rod(c, u, y - 78, u, y - 29, c1, 4);
        oval(c, u, y - 77, 3.8, 3.8, '#fc9780');
      }
      c.fillStyle = '#e78e5066';
      c.fillRect(x + 1, y + 2, w - 1, 2);
      for (let u = x + 10; u < x + w - 9; u += 14) {
        for (let v = y + 14; v < 166; v += 19) {
          const a = r();
          if (a < 0.5) continue;
          c.fillStyle = a > 0.91 ? '#ffc6699e' : a > 0.75 ? '#f0826774' : '#6bc6ec42';
          c.fillRect(u, v, 6.2, 10);
        }
      }
      x += w;
    }
  }
  c.fillStyle = '#09061b';
  c.fillRect(0, 156, 1840, 91);
  for (let i = 0; i < 11; i++) {
    const u = i * 168 + 45;
    c.fillStyle = '#361331';
    c.fillRect(u - 41, 145, 168, 83);
    c.fillStyle = '#1e0c29';
    c.fillRect(u - 33, 191, 148, 51);
    for (let j = 0; j < 7; j++) {
      const x = u - 26 + j * 20;
      c.fillStyle = j % 3 ? '#421435' : '#6a1b4a';
      c.fillRect(x, 195, 13, 39);
      c.fillStyle = '#ef437d88';
      c.fillRect(x, 195, 13, 3);
    }
    rod(c, u - 35, 176, u + 116, 176, i % 2 ? hot : cold, 3);
    rod(c, u - 35, 164, u + 116, 164, i % 2 ? hot : cold, 2);
  }
  dust(c, 505, 0, -384, 1840, 600, 9100, '#0c021a3c');
}
export function avenue(rate) {
  return { b: sign(rate), car: motor(rate), city: cut(0, -670, 1840, 922, min(0.62, rate * 0.83), skyline) };
}
function arc(c, x, a) {
  c.save();
  c.translate(x, 144);
  c.rotate(a);
  c.fillStyle = wash(c, 0, 0, 0, -1240, '#ffefb4bb', '#ffddbd6f', '#9be4ff38', '#98bcff00');
  c.beginPath();
  c.moveTo(-11, 0);
  c.lineTo(-144, -1520);
  c.lineTo(144, -1520);
  c.lineTo(11, 0);
  c.fill();
  c.restore();
}
function street(c, b, x0, x1, y1, t) {
  const y = 228;
  c.fillStyle = wash(c, 0, y, 0, 702, '#66234c', '#27102d', '#170f2c', '#0a0816');
  c.fillRect(x0, y, x1 - x0, max(y1, 702));
  rod(c, x0, 231, x1, 231, '#d27794', 4);
  c.save();
  c.translate(0, 480);
  c.scale(1, -1);
  c.globalAlpha = 0.24;
  stamp(c, b);
  c.restore();
  const rand = random(21);
  for (let j = 0; j < 115; j++) {
    const u = y + j * 4.2;
    const l = rand() * 68 + 24;
    const x = 1048 * rand() - 521;
    c.fillStyle = j % 4 === 0 ? '#d2487838' : j % 5 === 0 ? '#5293ed41' : '#1f0e28bb';
    c.fillRect(x + 12 * sin(t + u), u, l, 2.6);
  }
  c.fillStyle = wash(c, 0, y, 0, 600, '#1e012200', '#19061e44', '#120e23f0');
  c.fillRect(x0, y, x1 - x0, max(y1, 702));
}
export function midnight(c, b, W, H, x, y, k, t, d) {
  if (!(k > 0)) return;
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  const x0 = -x / k,
    x1 = (W - x) / k,
    y0 = -y / k,
    y1 = (H - y) / k;
  c.fillStyle = wash(c, 0, -626, 0, 140, '#090920', '#29114c', '#a72071', '#ff513e');
  c.fillRect(x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2);
  const start = -937 + 1840 * Math.floor((x0 + 937) / 1840);
  for (let p = start; p < x1; p += 1840) stamp(c, b.city, p);
  street(c, b.b, x0 - 1, x1 + 1, y1 + 1, t);
  for (const s of [-1, 1]) {
    const a = t * 0.39 + s * 0.69;
    arc(c, s * 273, s * (0.29 + 0.61 * sin(a + d.wave * 0.72)));
    arc(c, s * 182, s * (-0.77 - 0.32 * cos(a * 1.24 + d.wave * 0.68)));
  }
  c.save();
  c.translate(0, -82);
  c.scale(1.62, 1);
  sheen(c, 0, 0, 385, '#fe196b');
  c.restore();
  neon(c, b.b, t, d);
  c.save();
  c.translate(0, 291);
  c.scale(0.92, 0.92);
  const out = max(1168, x1 + 589),
    enter = min(-1140, x0 - 736);
  const travel = d.ride;
  const car = travel < 0.5 ? mix(d.park, out, ease(travel * 2)) : mix(enter, d.stop, ease(travel * 2 - 1));
  drive(c, b.car, car, car - (travel < 0.5 ? 0 : enter - out), t, d.hop);
  c.restore();
  c.restore();
}
