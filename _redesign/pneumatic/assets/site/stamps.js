/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A fresh perforated stamp rides inside the carrier. The same die
// prints a run of smaller stamps on the waiting air mail.
import { draw } from './marks.js';
import { place, oval, line, brush, wash, bloom, PI, TAU, cos, sin, min } from './paintbox.js';
import { brass, copper, plate, letter, red, amber, night, petrol, ivory, sea, rust } from './metal.js';

const palettes = {
  attract: ['#8c2432', '#df5034', '#ffa862'],
  orbit: ['#372951', '#864068', '#e08675'],
  pour: ['#0d4e62', '#007f91', '#64c7a6'],
  pop: ['#0b4e54', '#20735c', '#7ecd8d'],
};
const fallback = ['#3a2542', '#875159', '#f0a263'];
const dye = (app) => palettes[app?.motion] ?? fallback;
const ink = '#391834';
function blank() {
  const p = new Path2D();
  p.moveTo(-115, -115);
  // Die each semicircle inward so that the paper really has teeth.
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2,
      dx = cos(a),
      dy = sin(a);
    for (let j = 0; j < 14; j++) {
      const r = -115 + ((j + 0.5) * 230) / 14;
      p.arc(dx * r + 115 * dy, dy * r - 115 * dx, 4.36, a + PI, a, true);
    }
    p.lineTo(115 * dx + 115 * dy, 115 * dy - 115 * dx);
  }
  p.closePath();
  return p;
}
const die = blank();
function portrait(c, app, t, air) {
  const [deep, mid, bright] = dye(app);
  c.save();
  c.translate(0, 4);
  brush(c, die, night);
  c.translate(0, -5);
  brush(c, die, ivory, rust, 1.25);
  plate(c, -102, -102, 204, 204, bloom(c, 5, -29, 142, mid, deep), 0, deep, 2.51);
  c.save();
  c.beginPath();
  c.rect(-98, -98, 196, 196);
  c.clip();
  c.save();
  c.rotate(t * 0.14);
  for (let j = 0; j < 23; j++) {
    brush(c, ray, '#ffffad12');
    c.rotate(TAU / 23);
  }
  c.restore();
  const motion = app?.motion;
  const spin =
    motion === 'orbit' ? 0.16 * sin(t * 2) : motion === 'attract' ? 0.103 * cos(t * 3) : 0.014 * sin(t * 2.8);
  if (motion === 'pour') {
    for (let n = -4; n <= 4; n++) {
      const x = n * 21;
      const y = 222 * ((n * 0.333 + t * 0.37 + 4) % 1) - 105;
      oval(c, x, y, 4.5, 10, bright, 0.044);
      oval(c, x - 1, y - 5, 2, 3, ivory);
    }
    c.translate(0, 6 * sin(t * 4));
  } else if (motion === 'attract') {
    for (let side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      c.translate(13 * cos(t * 4), 0);
      line(c, 'M91 -73Q64 -33 87 -5Q112 25 81 63', bright, 2.84);
      line(c, 'M82 -73Q55 -33 78 -5Q103 25 72 63', ivory, 1.84);
      c.restore();
    }
  } else if (motion === 'orbit') {
    c.save();
    c.rotate(t * 0.93);
    oval(c, 0, 0, 111, 36, null, 0, bright, 1.5);
    oval(c, -94, -19, 6.5, 6.5, ivory);
    oval(c, 94, 19, 6.5, 6.5, ivory);
    c.restore();
  }
  c.rotate(spin);
  if (app) {
    const w = 189 + air * 4;
    c.fillStyle = ink;
    draw(c, app, 1, 5, w);
    c.fillStyle = wash(c, -34, -85, 11, 110, '#fffbd6', ivory, '#ffd476');
    draw(c, app, 0, -2, w);
  } else letter(c, 150);
  c.restore();
  c.restore();
}
const ray = new Path2D('M0 0L-7 -155L11 -155Z');
function passenger(c, t) {
  for (const side of [-1, 1]) {
    oval(c, side * 17, 25, 16, 7, amber);
    oval(c, side * 26, 5, 12, 23, night, side * (0.41 + 0.38 * sin(4 * t + side)));
  }
  oval(c, 0, -3, 32, 36, night);
  oval(c, 0, 4, 21, 26, ivory);
  for (let side of [-1, 1]) {
    oval(c, side * 12, -11, 13, 15, ivory);
    oval(c, side * 11, -12, 6, 8, night);
    oval(c, side * 11 + 2, -15, 2.2, 2.2, '#fff');
  }
  brush(c, 'M-11 -2L0 -7L11 -2L0 5Z', amber, rust, 1.1);
  plate(c, -33, -35, 66, 8, copper(c, -38, 0, 75, 0), 3.2);
  for (let side of [-1, 1]) {
    oval(c, side * 13, -32, 13, 11, brass(c, 0, -43, 0, 24), 0, rust, 1.83);
    oval(c, side * 13, -32, 9, 8, petrol);
    oval(c, side * 13 + 2, -34, 5.2, 1.71, sea, -0.36);
  }
}
export function postage(c, t, app, air, dir, door) {
  if (app?.guest === 'fizz')
    place(c, 0, -269 - 5 * cos(t * 3) - air * 12, 0.091 * cos(2 * t), 1.47, () => passenger(c, t));
  c.save();
  c.translate(dir * door * 35, -80);
  c.rotate(-dir * door * 0.26 + 0.028 * sin(t * 1.78));
  portrait(c, app, t, air);
  c.restore();
}

function text(c, app, t, long) {
  const [first, last] = app.spell,
    now = long && last ? last : first;
  const n = now.length,
    w = min(94, 687 / n),
    height = w * 0.88;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '700 ' + height * 0.78 + 'px "Josefin Sans",sans-serif';
  for (let j = 0; j < n; j++) {
    const x = (j - (n - 1) * 0.5) * w,
      y = 218 + 3 * sin(t * 3 + j * 0.81);
    const late = j >= first.length;
    c.save();
    c.translate(x, y);
    c.rotate(0.018 * cos(t * 3.41 + j));
    plate(c, -w * 0.46, -height * 0.49, w * 0.92, height, late ? red : ivory, 4, amber, 2.1);
    plate(c, -w * 0.4, height * 0.367, w * 0.8, 3, late ? ivory : rust);
    c.fillStyle = late ? ivory : night;
    c.fillText(now[j].toUpperCase(), 0, -0.5, w * 0.88);
    c.restore();
  }
}
export function sort(c, t, app, act) {
  if (app?.spell?.[0]) {
    text(c, app, t, act.long);
    return;
  }
  const [deep, mid, bright] = dye(app);
  c.save();
  c.beginPath();
  c.rect(-386, 170, 772, 94);
  c.clip();
  const feed = (t * 29 + act.air * 72) % 104;
  for (let i = -5; i <= 5; i++) {
    const x = i * 104 + feed;
    if (x < -440 || x > 440) continue;
    c.save();
    c.translate(x, 219);
    plate(c, -47, -34, 94, 68, ivory, 3, amber, 1.34);
    c.fillStyle = deep;
    for (const y of [-31, 23])
      for (let j = -39; j < 44; j += 15) {
        c.fillStyle = j % 2 ? mid : bright;
        c.fillRect(j, y, 8, 6);
      }
    if (app) {
      c.fillStyle = deep;
      draw(c, app, 0, -1, 51);
    } else letter(c, 65);
    c.restore();
  }
  c.restore();
}
