/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The brass spindles travel around a shallow ellipse. Each crank carries
// a rigid carving through one full stride, together with its saddle cloth.
import { oval, sin, cos, PI, TAU, abs, min, max, ease, paper, wash } from './paintbox.js';
import { bulb, jewel } from './gilt.js';
import { tent, marquee } from './tent.js';
import { deck, organ, upright, revolve } from './planks.js';
import { horse, HORSE, endView } from './horse.js';

const SLOTS = 6;
const COATS = [0, 1, 2, 3, 0, 2];
const TRACK = 349,
  BOTTOM = 207,
  DEPTH = 47,
  TOP = -98;
function canter(p, a, i) {
  const z = (p.z = cos(a)),
    k = (p.k = 0.81 + 0.135 * z);
  p.x = TRACK * sin(a);
  p.foot = BOTTOM + DEPTH * z;
  p.hang = TOP + z * 23;
  p.y = p.foot - k * 151 + 17 * sin(a * 4 + i * PI) + 6 * cos(9 * a + i);
  p.pitch = -0.018 + 0.052 * cos(a * 4 + i * PI);
}
// Looking across the track the horse has a wide carved profile. As it
// turns towards us the breast, face and hooves come in front of the body.
function mount(c, p, b) {
  const { x, y, k, z, hang, foot, pitch } = p;
  const d = abs(z),
    edge = 1 - ease(d / 0.37);
  const spread = k * (d + 0.124 * (1 - d) * ease(d / 0.45)),
    w = HORSE.w * spread,
    h = HORSE.h * k;
  oval(c, x, foot - 2, w * 0.42 + 11, 6 * k, '#220b287f');
  c.drawImage(b.pole, x - 24 * k, hang - 12, 48 * k, foot - hang + 19);
  c.save();
  c.translate(x, y);
  c.rotate(pitch * z);
  const dy = -HORSE.cy * k;
  const cast = (cut, shade, at, width, start = 0, end = 1) => {
    const draw = (sheet) =>
      c.drawImage(
        sheet,
        0,
        start * sheet.height,
        sheet.width,
        (end - start) * sheet.height,
        at,
        dy + h * start,
        width,
        h * (end - start),
      );
    const light = ease((0.33 - z) / 0.66);
    if (light < 1) draw(cut);
    if (light > 0) {
      const prior = c.globalAlpha;
      c.globalAlpha = light * prior;
      draw(shade);
      c.globalAlpha = prior;
    }
  };
  if (d > 0.018) {
    c.save();
    if (z < 0) c.scale(-1, 1);
    cast(p.cut, p.low, -(HORSE.cx - 8) * spread, w);
    c.restore();
  }
  if (edge > 0) {
    const front = x < 0;
    const shift = z * (front ? 126 : -54) * k;
    const width = 120 * k * (0.6 + edge * 0.4);
    if (front) cast(p.front, p.dimFront, shift - width * 0.5, width);
    else {
      const split = (HORSE.cy - 33) / HORSE.h;
      c.save();
      c.translate(0, -33 * k);
      c.transform(1, 0, -z * 2.1, 1, 0, 0);
      c.translate(0, 33 * k);
      cast(p.back, p.dimBack, shift - width * 0.5, width, 0, split + 0.009);
      c.restore();
      cast(p.back, p.dimBack, shift - width * 0.5, width, split, 1);
    }
  }
  c.restore();
  if (z >= 0) {
    if (d > 0.3) jewel(c, x, y + 5, 5 * k, '#198299');
    bulb(c, x, foot - 6, 2.8 * k, 0.8);
  }
}

function light(c, points, phase, drive) {
  for (const [x, y, r, i] of points) {
    const strength = 0.67 + 0.3 * sin(phase + i * 1.03);
    bulb(c, x, y, r * (1 + drive * 0.34), strength + (1 - strength) * drive);
  }
  for (let i = 1; i < 36; i++) {
    const a = (PI * i) / 36;
    if (i % 3 !== 0) bulb(c, 437 * cos(a), 230 + 60 * sin(a), 4, 0.75 + 0.25 * cos(phase - i * 1.04));
  }
}

export function pavilion(sharp, name) {
  const dim = (sheet) =>
    paper(sheet.width * 0.65, sheet.height * 0.65, (g) => {
      g.drawImage(sheet, 0, 0, sheet.width * 0.65, sheet.height * 0.65);
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = wash(g, 0, 0, 0, sheet.height * 0.65, '#20103777', '#29124298', '#3415336b');
      g.fillRect(0, 0, sheet.width * 0.65, sheet.height * 0.65);
    });
  const horses = Array.from({ length: 4 }, (_, i) => {
    const cut = horse(i, sharp),
      front = endView(i, true, sharp),
      back = endView(i, false, sharp);
    return { cut, front, back, low: dim(cut), dimFront: dim(front), dimBack: dim(back) };
  });
  return {
    roof: tent(sharp, name),
    lights: marquee(),
    stage: deck(sharp),
    drum: organ(sharp),
    pole: upright(sharp),
    team: COATS.map((tone, i) => ({ ...horses[tone], i })),
  };
}

const byDepth = (a, b) => a.z - b.z;
export function carousel(c, b, angle, phase, speed) {
  const { team } = b;
  for (const m of team) canter(m, angle + (TAU * m.i) / SLOTS, m.i);
  team.sort(byDepth);
  oval(c, 0, 293, 478, 46, '#170c2b6e');
  c.drawImage(b.stage, -471, 126, 942, 202);
  revolve(c, angle);
  for (const m of team) if (m.z < 0) mount(c, m, b);
  c.drawImage(b.drum, -185, -121, 370, 362);
  for (const m of team) if (m.z >= 0) mount(c, m, b);
  c.drawImage(b.roof, -483, -382, 966, 386);
  light(c, b.lights, phase, max(0, min(1, speed * 0.5)));
}
