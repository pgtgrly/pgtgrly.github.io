/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The observers find a new constellation for each app. Light gathers
// inside its outline and then follows the character of the orbit.
import { draw, dots } from './marks.js';
import { oval, line, brush, wash, bloom, sin, cos, min, PI, TAU, random } from './paintbox.js';
import { pillow, navy, mist, orange, floe, drift } from './ice.js';
import { kit, team } from './wintergear.js';

const tint = {
  pop: ['#7bfdf3', '#68acf2', '#74ffca'],
  attract: ['#ffd28a', '#fa6a79', '#ffb5dd'],
  orbit: ['#deaaef', '#955be7', '#b0caff'],
  pour: ['#bcfeff', '#52cbdd', '#afffd6'],
};
const dye = (app) => tint[app?.motion] ?? tint.pop;
const seed = random(492);
const paths = Array.from({ length: 28 }, (_, j) => ({
  a: (j / 28) * TAU,
  d: seed(),
  arm: 132 + 61 * seed(),
  k: 4 + 9 * seed() ** 2,
}));
function satellite(c, b, app, t, burst) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (const p of paths) {
    const q = (t * 0.36 + p.d) % 1;
    const a = p.a + t * 0.13,
      rad = p.arm + 10 * sin(a * 5) + burst * 33;
    let x = rad * cos(a),
      y = rad * sin(a);
    if (app.motion === 'attract') {
      x *= 1.36 - 0.71 * q;
      y *= 0.89 - 0.31 * q;
    }
    if (app.motion === 'orbit') {
      const phi = p.a + t * 0.97;
      x = cos(phi) * rad * 1.12;
      y = sin(phi) * rad * 0.61 + x * 0.29;
    }
    if (app.motion === 'pour') {
      y = (q - 0.5) * 328;
      x = cos(p.a) * 168 + sin(y * 0.048) * 5;
    }
    const k = p.k * (1 + burst * 0.51);
    c.globalAlpha = (0.39 + 0.46 * burst) * (0.24 + 0.76 * sin(q * PI));
    c.drawImage(b.star, x - k, y - k, k * 2, k * 2);
  }
  c.restore();
}
function trace(c, b, app, t, act) {
  const { flash, dir } = act;
  const [bright, heart, edge] = dye(app);
  const pulse = flash * 0.12 + 0.028 * sin(t * 1.36);
  c.save();
  c.translate(0, -238 + 6 * sin(t * 1.32));
  oval(c, 0, 0, 267, 244, bloom(c, 0, 0, 269, '#06122cec', '#091740b0', '#06173d00'));
  c.rotate(flash * 0.24 * dir + 0.047 * sin(t * 1.12));
  c.scale(1 + pulse, 1 + pulse);
  if (app) {
    satellite(c, b, app, t, flash);
    const w = 283;
    if (b.current !== app) {
      b.current = app;
      b.stars = dots(app, 178);
      b.path = app.mark ? new Path2D(app.mark) : null;
    }
    c.fillStyle = wash(c, 0, -120, 0, 126, bright, heart, edge);
    draw(c, app, 0, 0, w);
    if (b.path) {
      c.save();
      c.translate(-0.5 * w, -0.5 * w);
      c.scale(w / 100, w / 100);
      line(c, b.path, '#061837bb', 4.13);
      line(c, b.path, mist, 1.74);
      c.restore();
    }
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < b.stars.length; i++) {
      const p = b.stars[i];
      const k = (i % 11 === 1 ? 16 : 5.3) + 1.6 * sin(i * 51.6 + t * 2.36);
      c.drawImage(b.star, p[0] * w - k, -p[1] * w - k, k * 2, k * 2);
    }
    c.restore();
  } else {
    for (const p of paths) c.drawImage(b.star, 119 * cos(p.a) - 18, 110 * sin(p.a) - 18, 36, 36);
    c.drawImage(b.star, -88, -88, 176, 176);
  }
  c.restore();
}

function guest(c, t, hop) {
  c.save();
  c.translate(0, -49 - hop * 28);
  c.rotate(0.071 * cos(t * 1.46));
  for (const s of [-1, 1]) {
    oval(c, s * 18, 45, 19, 9, '#f79054', 0, navy, 2);
    oval(c, s * 36, -6, 12, 28, navy, s * (0.25 + 0.6 * hop));
  }
  oval(c, 0, 0, 39, 48, navy);
  oval(c, 0, 7, 32, 37, mist);
  for (const j of [-1, 1]) {
    oval(c, j * 13, -13, 14, 16, mist);
    oval(c, j * 11, -15, 6, 8, navy);
    oval(c, j * 11 + 2, -17, 2, 2, mist);
  }
  brush(c, 'M-11 -5L0 -11L11 -5L0 3Z', '#f7ba68');
  pillow(c, -37, 4, 74, 13, orange(c, 0, 4, 0, 17), 7, 1);
  c.restore();
}
function spelling(c, app, t, act) {
  const [short, long] = app.spell;
  const word = act.long && long ? long : short;
  const n = word.length,
    step = min(91, 669 / n);
  c.save();
  c.translate((-step * (n - 1)) / 2, 115);
  c.font = '700 ' + step * 0.89 + 'px Manrope,sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  for (let i = 0; i < n; i++) {
    const late = i >= short.length;
    const y = -13 + sin(t * 1.76 + i * 0.8) * 2 - act.flash * 21;
    const x = i * step;
    const ink = late ? '#ffca82' : mist;
    const pad = late ? '#db6643' : '#307da2';
    pillow(c, x - 0.48 * step, y - 0.44 * step, step * 0.96, step * 0.97, pad, 7, 2.2);
    pillow(
      c,
      x - 0.47 * step,
      y - 0.52 * step,
      step * 0.93,
      step * 0.94,
      wash(c, x - 21, y - 33, x + 13, y + 36, mist, ink, late ? '#ffb25d' : '#9ae5ec'),
      6,
      1.8,
    );
    line(c, 'M' + (x - 0.39 * step) + ' ' + (y + 0.34 * step) + 'h' + step * 0.76, pad, 2.3);
    c.fillStyle = navy;
    c.fillText(word[i].toUpperCase(), x, y - step * 0.081, step * 0.84);
  }
  c.restore();
}

export function icebound(d, star) {
  return { star, crew: kit(d), shelf: floe(d), current: null };
}
export function observe(c, b, t, app, act) {
  const alpha = c.globalAlpha;
  const rise = sin(t * 0.92) * 4;
  c.save();
  c.translate(0, rise);
  c.rotate(0.012 * cos(t));
  drift(c, b.shelf, t);
  trace(c, b, app, t, act);
  team(c, b.crew, t, act);
  if (app?.guest === 'fizz') guest(c, t, act.flash);
  if (app?.spell?.[0]) spelling(c, app, t, act);
  else {
    const [a, bias] = dye(app);
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      c.globalAlpha = alpha * 0.43;
      oval(
        c,
        -73 + 76 * i,
        84 + 13 * sin(t + i),
        143,
        41,
        bloom(c, -73 + 76 * i, 78, 118, bias + '8f', a + '00'),
      );
    }
  }
  c.restore();
}
