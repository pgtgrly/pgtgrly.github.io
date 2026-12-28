/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// An app illuminates the cut glass in the back of the carriage. The
// little sockets on the front can hold letters, rings or drops of colour.
import { sin, cos, min, PI, TAU, abs, oval, place, brush, wash, bloom } from './paintbox.js';
import { draw } from './marks.js';
import { bar, brass, ink, ivory, oak, gold, velvet, jewel, bulb, flare } from './gilt.js';

const colours = {
  pop: ['#941543', '#db3160', '#fca140'],
  attract: ['#163b75', '#116991', '#69cdc7'],
  orbit: ['#311b6b', '#7654ca', '#c96fc1'],
  pour: ['#164d76', '#00acbb', '#8bfbda'],
};
const unknown = ['#6e2445', '#af2359', '#fa7f64'];
const dye = (app) => colours[app?.motion] || unknown;
const spoke = new Path2D('M0 0L-15 -150L15 -150Z');
function rays(c, app, t) {
  const [dark, middle, top] = dye(app);
  oval(c, 0, 0, 149, 149, bloom(c, 0, -42, 199, top, middle, dark, ink));
  c.save();
  c.rotate(0.19 * t);
  c.fillStyle = '#fff09127';
  for (let i = 0; i < 15; i++) {
    c.fill(spoke);
    c.rotate(TAU / 15);
  }
  c.restore();
  oval(c, 0, 0, 135, 135, null, 0, ivory, 1.4);
}
function field(c, kind, t) {
  if (kind === 'attract') {
    for (let j = 0; j < 3; j++) {
      const phase = t * 3.6 + j * 2.1;
      c.beginPath();
      for (let i = 0; i <= 8; i++) {
        const x = (i - 4) * 10,
          y = -64 + j * 8;
        c.lineTo(x, y + 8 * sin(i * 2.8 + phase) * sin((PI * i) / 8));
      }
      c.strokeStyle = j ? '#6af2ffbd' : ivory;
      c.lineWidth = j ? 1.6 : 2.45;
      c.stroke();
      flare(c, 27 * sin(phase), -64 + j * 8, 5.2, ivory);
    }
  } else if (kind === 'orbit') {
    c.save();
    c.rotate(-0.44);
    oval(c, 0, 0, 121, 32, null, 0, '#fbce58', 1.9);
    for (let i = 0; i < 4; i++) {
      const a = i * PI * 0.5 + 1.6 * t,
        x = 121 * cos(a),
        y = 32 * sin(a);
      bulb(c, x, y, 4.5);
      flare(c, x, y, 8);
    }
    c.restore();
  } else if (kind === 'pour') {
    for (let i = 0; i < 10; i++) {
      const x = (i % 2 ? -1 : 1) * (63 + 37 * sin(2.3 * i) ** 2);
      const q = (i * 0.289 + t * (0.46 + 0.025 * i)) % 1,
        y = -92 + 147 * q;
      const r = sin(q * PI);
      oval(c, x, y, 4 * r, 8 * r, '#73fbffd9');
      oval(c, x - 1.5 * r, y - 3 * r, 1.56 * r, 3.1 * r, 'white');
    }
  }
}
function crest(c, app, t, flash) {
  const kind = app?.motion;
  c.save();
  c.translate(0, -89);
  rays(c, app, t);
  const strength = 1 + flash * 0.068;
  const turn =
    kind === 'attract' ? 0.18 * sin(3 * t) : kind === 'orbit' ? 0.35 * sin(t * 1.6) : 0.035 * cos(2.82 * t);
  c.save();
  c.rotate(turn);
  if (kind === 'pour') c.translate(0, 6 * sin(t * 3.7));
  c.scale(strength, strength);
  field(c, kind, t);
  if (app) {
    c.fillStyle = ink;
    for (const x of [-2, 2]) draw(c, app, x, 7, 233);
    c.fillStyle = gold(c, -106, 210);
    draw(c, app, 0, 1, 233);
    c.fillStyle = wash(c, -72, -73, 48, 109, '#fff3cb', '#fffcee', '#fffac4', '#ffdc79');
    draw(c, app, 0, -3, 226);
  } else {
    flare(c, 0, -3, 93, ivory);
    jewel(c, 0, 0, 21);
  }
  c.restore();
  for (let i = 0; i < 32; i++) {
    const a = (i * TAU) / 32;
    const pulse = 0.5 + 0.5 * sin((i * PI) / 4 - t * 5);
    bulb(c, 176 * cos(a), 176 * sin(a), 7.6 + flash * 1.3, 0.48 + 0.49 * pulse);
  }
  const a = t * 1.2;
  flare(c, 135 * cos(a), 135 * sin(a), 9 + 11 * flash);
  c.restore();
}

function lane(c, app, t, flash) {
  const kind = app?.motion,
    [dark, middle, top] = dye(app);
  for (let i = -6; i <= 6; i++) {
    const side = i < 0 ? -1 : 1;
    const x = i * 41,
      y = 183 - x * x * 0.00033;
    const q = t * 4 + i * 0.69;
    const phase = 0.5 + 0.5 * cos(q);
    if (kind === 'attract') {
      const drift = sin(4.6 * t + abs(i));
      const d = x - 11 * side * drift;
      place(c, d, y + 0.45 * drift, drift * 0.43, 1, () => {
        bar(c, -9, -18, 18, 36, phase > 0.5 ? top : middle, brass, 2, 5);
        bar(c, -9, -18, 18, 10, ivory, oak, 0.8, 2);
      });
    } else if (kind === 'pour') {
      place(c, x, y + 10 * sin(q), 0, 0.68 + 0.27 * phase, () => {
        brush(
          c,
          'M0 -28Q21 -2 17 10A18 18 0 0 1 -17 10Q-21 -2 0 -28Z',
          wash(c, -10, -24, 11, 17, ivory, top, middle, dark),
          brass,
          1.65,
        );
        oval(c, -6, 3, 3.1, 5, ivory, 0.46);
      });
    } else if (kind === 'orbit') {
      oval(c, x, y, 18, 11, null, t * 0.6 + i * 0.31, '#fad87a', 1.4);
      const a = t * 0.6 + i * 0.31;
      oval(c, x + 18 * cos(a), y + 18 * sin(a), 4, 4, ivory);
      flare(c, x, y, 11 + phase * 3, top);
    } else {
      flare(c, x, y, 18 + 3.5 * cos(q), top);
      jewel(c, x, y, 7, middle);
    }
    bulb(c, x, y, 2 + phase * 3, flash * 0.67);
  }
}
function spell(c, app, t, more, flash) {
  const [before, after] = app.spell,
    text = more && after ? after : before;
  const wid = min(68, 522 / text.length);
  const h = min(62, wid * 0.97);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '900 ' + h * 0.78 + 'px Fraunces, serif';
  for (let i = 0; i < text.length; i++) {
    const x = (i - (text.length - 1) / 2) * wid;
    const y = 183 - x * x * 0.00031;
    const late = i >= before.length;
    c.save();
    c.translate(x, y - 4 * sin(3 * t + 0.8 * i));
    c.rotate(-0.00057 * x);
    bar(c, -wid * 0.43, -h * 0.5 + 4, wid * 0.86, h, oak, ink, 2, 7);
    bar(
      c,
      -wid * 0.43,
      -h * 0.5,
      wid * 0.86,
      h,
      late ? velvet(c, -h * 0.5, h) : gold(c, -h * 0.5, h),
      ivory,
      1.8,
      7,
    );
    bar(c, -wid * 0.38, -h * 0.44, wid * 0.76, h * 0.88, late ? '#b8214b' : '#ffe8a4', oak, 0.95, 5);
    c.fillStyle = late ? ivory : ink;
    c.fillText(text[i].toUpperCase(), 0, 2, wid * 0.74);
    if (flash > 0.2) bulb(c, 0, -h * 0.43, 4.2, flash);
    c.restore();
  }
}
export function mirror(c, b, app, t, flash) {
  c.drawImage(b.seat, -415, -333, 830, 537);
  crest(c, app, t, flash);
}
export function fascia(c, b, app, t, more, flash) {
  c.drawImage(b.car, -445, 25, 890, 302);
  if (app?.spell?.[0]) spell(c, app, t, more, flash);
  else lane(c, app, t, flash);
}
