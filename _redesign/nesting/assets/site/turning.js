/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The seam is an ellipse, the top of the turned lower cup. The two
// parts have separate surfaces. Bringing them together closes the joint.
import words from './words.js';
import { min, max, cos, sin, PI, place, paper, wash, bloom, brush, line, oval, ease } from './paintbox.js';
import { deep, chalk, gold, brass, gilt, grain, twig } from './petals.js';
import { portrait, braid } from './portraits.js';
import { blossom, beads, parcel, scarves } from './stems.js';
const top =
  'M-332 123 C-332 27-201-41-195-95 C-319-244-217-458 0-458C217-458 319-244 195-95 C201-41 332 27 332 123Q0 217-332 123Z';
const base =
  'M-332 123Q0 34 332 123C344 229 302 316 218 382L218 412Q0 511-218 412V382C-302 316-344 229-332 123Z';
const rim = 'M-332 123Q0 217 332 123';
const title = words.name.trim().split(/\s+/);
const first = title.shift();
const family = title.join(' ');
function titleline(c, txt, y, size, width, ink) {
  c.save();
  c.font = size + 'px "Yeseva One"';
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  const m = c.measureText(txt);
  const rise = m.actualBoundingBoxAscent || size * 0.74;
  const fall = m.actualBoundingBoxDescent || size * 0.15;
  c.translate(0, y + (rise - fall) * 0.5);
  c.scale(min(1.18, width / max(1, m.width)), 1);
  c.strokeStyle = '#4d0818';
  c.lineWidth = 10;
  c.strokeText(txt, 0, 4);
  c.fillStyle = brass;
  c.fillText(txt, 0, 5);
  c.strokeStyle = deep;
  c.lineWidth = 3.6;
  c.strokeText(txt, 0, 0);
  c.fillStyle = ink;
  c.fillText(txt, 0, 0);
  c.restore();
}
// The figure on the belly is broad enough for a long name. The curved
// gold leaf disappears under the arms and returns at the base.
function apron(c, p) {
  const bib =
    'M-274 0Q-202-55 0-61Q187-58 275-6Q361 81 289 294Q202 399 0 410Q-213 395-291 290Q-344 132-274 0Z';
  brush(c, bib, p.lap, deep, 22);
  line(c, bib, gilt(c, -306, -66, 268, 271), 13);
  line(c, bib, '#ffec98', 2.4);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    const seam = 'M-292 67Q-304 134-271 211Q-235 283-150 328';
    line(c, seam, p.shade, 7);
    for (let i = 0; i < 18; i++) {
      const a = PI * 0.12 + i * 0.065;
      const x = -289 * cos(a - 0.36),
        y = 72 + 258 * sin(a - 0.36);
      oval(c, x, y, 4, 5, gold, -a);
    }
    c.restore();
  }
}
function scarf(c, p, i, eyes) {
  const edge = 'M-201-133Q-164-46 2-52Q156-49 215-133L233-61Q170-4 19-13Q-140-11-237-69Z';
  brush(c, edge, p.shade, deep, 6);
  braid(c, 0, -98, 218, 60);
  for (const flip of [-1, 1]) {
    c.save();
    c.scale(flip, 1);
    c.save();
    c.translate(168, -117);
    c.rotate(-1.35);
    twig(c, 0, 0, 0.75, -0.02);
    c.restore();
    blossom(c, 200, -263, 0.63, -0.43, (i + 1) % 5);
    blossom(c, 175, -143, 0.58, -0.63, i);
    c.restore();
  }
  c.save();
  c.translate(0, -229);
  c.scale(1.04, 1.005);
  portrait(c, i, eyes);
  c.restore();
  for (let j = -4; j <= 4; j++) {
    const a = j * 0.237;
    const x = 212 * sin(a),
      y = -241 - 180 * cos(a);
    blossom(c, x, y, j % 2 === 0 ? 0.462 : 0.239, a, (i + Math.abs(j)) % 5);
  }
  place(c, -116, -70, -0.2, 0.74, () => {
    const knot = 'M-6 3Q-102-78-117-27Q-139 54-63 35L6 11Q75 83 96 16Q119-62 8-3Z';
    const silk = wash(c, -101, -11, 86, 37, p.shade, p.lit, p.ground, p.shade, p.lit, p.ground);
    brush(c, knot, silk, deep, 7);
    line(c, 'M-87 8Q-38-9-1 4Q24 22 68 1', gold, 4);
    oval(c, -2, 4, 28, 24, p.lit, 0, gold, 6);
    blossom(c, -4, 4, 0.34, 0.04, (i + 3) % 5);
  });
}
function bottom(c, p, i) {
  const pedal = 'M-250 357Q0 462 250 357L230 423Q0 520-230 423Z';
  brush(c, pedal, p.shade, deep, 5);
  braid(c, 0, 364, 236, 55);
  braid(c, 0, 388, 237, 56);
  beads(c, 387, 224, 7, 52, (i + 1) % 5);
  const foot = 'M-219 410Q0 504 216 410';
  line(c, foot, deep, 19);
  line(c, foot, gilt(c, -201, 414, 194, 435), 11);
}
function paintFace(c, i, p, name, eyes) {
  apron(c, p);
  scarf(c, p, i, eyes);
  if (name) {
    titleline(c, first, 66, 131, 544, chalk);
  } else {
    braid(c, 0, 16, 294, 31);
    beads(c, 58, 277, 8, 26, i);
    for (const flip of [-1, 1]) {
      c.save();
      c.scale(flip, 1);
      blossom(c, 228, 69, 0.66, 0.3, i);
      c.restore();
    }
  }
  braid(c, 0, 112, 328, 47);
}
function paintCup(c, i, p, name) {
  apron(c, p);
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    twig(c, 147, 341, 0.78, -0.61);
    blossom(c, 236, 239, 0.81, 0.51, i);
    blossom(c, 173, 314, 0.47, 0.21, (i + 2) % 5);
    c.restore();
  }
  if (name) {
    titleline(c, family, 237, 126, 389, chalk);
    c.save();
    c.translate(0, 348);
    parcel(c, 0.57, i);
    c.restore();
  } else {
    c.save();
    c.translate(0, 279);
    parcel(c, 1.18, i);
    c.restore();
  }
  bottom(c, p, i);
}
// The same radial paint, two varnish coats and a narrow brush reflection
// wrap both halves. Keep their clipping paths flush at the join.
function volume(c, i, upper, name, eyes) {
  const p = scarves[i],
    face = upper ? top : base,
    path = new Path2D(face);
  c.save();
  c.clip(path);
  c.fillStyle = wash(c, -230, -378, 194, 268, p.ground, p.lit, p.ground, p.shade);
  c.fillRect(-360, -475, 720, 954);
  if (upper) paintFace(c, i, p, name, eyes);
  else paintCup(c, i, p, name);
  grain(c, -345, -468, 690, 943);
  if (upper) {
    c.fillStyle = wash(c, -248, 0, 248, 0, '#390c22bf', '#31042517', '#fff6ae11', '#fc9b7821', '#4901238a');
    c.fillRect(-350, -473, 700, 365);
    c.fillStyle = bloom(c, -62, -232, 322, '#fff9ce11', '#ffb14800', '#49022389');
    c.fillRect(-350, -476, 700, 361);
  }
  c.save();
  c.clip(new Path2D('M-352-76Q0-147 352-76V482H-352Z'));
  c.fillStyle = wash(
    c,
    -333,
    0,
    333,
    0,
    '#2f00289d',
    '#69204337',
    '#ffb68411',
    '#ff803900',
    '#66294517',
    '#43012158',
    '#38041ec8',
  );
  c.fillRect(-345, -168, 690, 648);
  c.restore();
  if (upper) {
    brush(c, 'M-220-277Q-193-415-51-447Q-137-413-191-305Q-218-261-220-277Z', '#fff6be91');
    oval(c, -188, -318, 9, 36, '#fffdf390', 0.51);
    oval(c, 185, -343, 6, 23, '#fff8e94a', -0.59);
    brush(c, 'M-310 91Q-300 44-241-4Q-257 27-268 67Q-294 122-310 91Z', '#ffd99161');
  } else {
    brush(c, 'M-310 169C-295 262-237 318-216 323C-262 256-260 205-285 177Z', '#ffe8a354');
    oval(c, 282, 225, 11, 47, '#ffceb04d', 0.23);
    oval(c, -264, 242, 6, 31, '#fff9be83', -0.38);
  }
  c.restore();
  line(c, path, deep, 6.4);
}
export function upper(c, i, name = false, eyes = false) {
  c.translate(350, 472);
  volume(c, i, true, name, eyes);
}
export function lower(c, i, name = false) {
  c.translate(350, -67);
  volume(c, i, false, name);
  oval(c, 0, 123, 332, 46, gilt(c, 0, 65, 11, 168), 0, deep, 7);
  oval(c, 0, 122, 307, 35, wash(c, -314, 97, 311, 111, '#592123', '#1e1424', '#512021'), 0, brass, 6);
}
export function joint(c) {
  c.translate(350, -115);
  brush(c, 'M-327 122Q0 199 327 122L332 133Q0 221-332 133Z', gold, deep, 3);
  line(c, rim, deep, 5);
}
export function complete(c, i, eyes = false) {
  c.translate(350, 472);
  volume(c, i, false, false);
  volume(c, i, true, false, eyes);
  line(c, rim, deep, 5);
}
// Each of the five figures has two expressions. A figure can reappear
// on the shelf, in the theatre and in another shell. They share the
// sharpest portrait painted so far, even after a turn of the phone.
const portraits = [];
export function small(i, d = 0.35, eyes = false) {
  const figure = (portraits[2 * i + Number(eyes)] ??= { density: 0 });
  if (figure.density < d) {
    if (figure.image) figure.image.width = figure.image.height = 1;
    figure.image = paper(700, 947, (c) => complete(c, i, eyes), d);
    figure.density = d;
  }
  return (c, x, y, k, a = 0) => {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(k, k);
    c.drawImage(figure.image, -350, -934, 700, 947);
    c.restore();
  };
}
export function action(duration = 0.74) {
  let start = -2,
    target = 0,
    from = 0;
  const at = (s) => (s.calm ? target : from + (target - from) * ease((s.t - start) / duration));
  return {
    at,
    get open() {
      return target;
    },
    turn(s) {
      from = at(s);
      start = s.t;
      target = 1 - target;
    },
  };
}
