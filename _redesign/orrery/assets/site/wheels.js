/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Involute gear profiles and connected trains of brass and copper wheels.
import { TAU, PI, cos, sin, max, min, place, line, oval, wash } from './paintbox.js';
import {
  shade,
  shadow,
  gold,
  sphere,
  rim,
  marks,
  bolt,
  lens,
  turn,
  sheet,
  striation,
  garnet,
} from './forge.js';

const pressure = (20 * PI) / 180;
const inv = (a) => Math.tan(a) - a;
const dot = (p, r, a) => p.lineTo(r * cos(a), r * sin(a));
// Involute flanks measured out from the base circle. The cut at the
// root leaves room for the addendum of the neighbouring wheel.
function blank(n, m, arms, sections = 1) {
  const pitch = n * m * 0.5,
    outer = pitch + m;
  const root = pitch - 1.23 * m;
  const base = pitch * cos(pressure);
  const start = max(root, base);
  const step = TAU / n;
  const width = step * 0.238 + inv(pressure);
  const flank = Array.from({ length: 6 }, (_, i) => {
    const r = start + ((outer - start) * i) / 5;
    const angle = width - inv(Math.acos(min(1, base / r)));
    return [r, angle];
  });
  const p = new Path2D();
  const count = n / sections;
  for (let i = 0; i < count; i++) {
    const a = (i - (sections === 1 ? 0 : (count - 1) * 0.5)) * step;
    dot(p, root, a - step * (sections === 1 || i ? 0.5 : 0.58));
    dot(p, root, a - flank[0][1] - 0.043 * step);
    for (const [r, b] of flank) dot(p, r, a - b);
    for (let j = flank.length - 1; j >= 0; j--) dot(p, flank[j][0], a + flank[j][1]);
    dot(p, root, a + flank[0][1] + 0.043 * step);
  }
  if (sections > 1) {
    const a = PI / sections + step * 0.08;
    dot(p, root, a);
    dot(p, root - 16, a);
    p.arc(0, 0, root - 16, a, -a, true);
    p.closePath();
    return { p, root, pitch };
  }
  p.closePath();
  const near = root * 0.298;
  const far = root * 0.819;
  const gap = TAU / arms;
  for (let i = 0; i < arms; i++) {
    const a = i * gap;
    p.moveTo(near * cos(a + gap * 0.142), near * sin(a + gap * 0.142));
    dot(p, far, a + 0.069 * gap);
    p.arc(0, 0, far, a + 0.069 * gap, a + 0.931 * gap);
    dot(p, near, a + 0.858 * gap);
    p.arc(0, 0, near, a + 0.858 * gap, a + 0.142 * gap, true);
    p.closePath();
  }
  return { p, outer, root, pitch };
}
function face(c, n, p, root, arms, palette) {
  // The holes between the spokes and the axle are out of the same blank.
  c.save();
  c.translate(0, 5);
  c.fillStyle = palette[0];
  c.fill(p, 'evenodd');
  line(c, p, shadow, 3.8);
  c.translate(0, -2);
  c.fillStyle = palette[5];
  c.fill(p, 'evenodd');
  line(c, p, shade, 2.1);
  c.restore();
  c.fillStyle = turn(c, 0, 0, palette);
  c.fill(p, 'evenodd');
  line(c, p, palette[0], 2.4);
  c.save();
  c.clip(p, 'evenodd');
  c.translate(-1.4, -1.38);
  line(c, p, palette[3], 2.32);
  c.translate(1.4, 1.38);
  striation(c, root * 1.12, n * 183, Math.min(204, n * 3.8));
  c.restore();
  rim(c, 0, 0, root * 0.894, root * 0.094, palette);
  const fine = min(1.33, root * 0.014);
  marks(c, root * 0.894, root * 0.051, 2 * n, 6, palette[0], fine);
  sphere(c, 0, 0, root * 0.857, null, palette[0], fine);
  sphere(c, 0, 0, root * 0.88, null, palette[3], fine);
  rim(c, 0, 0, root * 0.238, root * 0.111, palette);
  for (let i = 0; i < arms; i++) {
    place(c, 0, 0, (i * TAU) / arms, 1, () => {
      const x = root * 0.819;
      const y = root * 0.48;
      const h = 2 * root * 0.119 * Math.sin(PI / arms);
      oval(c, y + root * 0.105, 0, root * 0.195, h * 0.36, palette[0], 0, palette[3], fine);
      bolt(c, x, 0, root * 0.038, 0.42, palette);
    });
  }
}
// For positive rotation the driven wheel recedes at the same linear speed.
const mesh =
  (teeth) =>
  (angle, other, bearing = 0) =>
    bearing + PI + PI / other.teeth - ((angle - bearing) * teeth) / other.teeth;

// The name dial hides everything but the outer teeth of its driver.
// Print the visible rim in twelve curved pieces. No large transparent
// square or duplicate shadow has to be moved under the dial.
export function driveRing(module) {
  const teeth = 132,
    sectors = 12,
    turnBy = TAU / sectors;
  const { p, pitch, root } = blank(teeth, module, 0, sectors);
  const middle = pitch - 16;
  const print = sheet(
    72,
    270,
    (c, j) => {
      c.translate(-middle, 0);
      c.save();
      c.translate(0, 4);
      c.fillStyle = gold[0];
      c.fill(p);
      line(c, p, shadow, 3.8);
      c.translate(0, -2);
      c.fillStyle = gold[5];
      c.fill(p);
      line(c, p, shade, 2.1);
      c.restore();
      c.fillStyle = turn(c, 0, 0, gold, -2.63 - j * turnBy);
      c.fill(p);
      line(c, p, gold[0], 2.4);
      c.clip(p);
      c.translate(-1.4, -1.38);
      line(c, p, gold[3], 2.32);
      c.beginPath();
      c.arc(0, 0, root - 0.86, -turnBy * 0.5, turnBy * 0.5);
      c.strokeStyle = '#fcd795b0';
      c.lineWidth = 1.21;
      c.stroke();
    },
    0.965,
    sectors,
  );
  return {
    pitch,
    teeth,
    driven: mesh(teeth),
    spin(c, angle) {
      c.save();
      c.rotate(angle);
      for (let j = 0; j < sectors; j++) {
        c.translate(middle, 0);
        print(c, j);
        c.translate(-middle, 0);
        c.rotate(turnBy);
      }
      c.restore();
    },
  };
}
export function gear(teeth, module = 6, arms = 7, palette = gold, d = 1) {
  const { p, outer, root, pitch } = blank(teeth, module, arms);
  const span = 2 * outer + 22;
  const print = sheet(span, span, (c) => face(c, teeth, p, root, arms, palette), d);
  const shadePlate = sheet(
    span,
    span,
    (c) => {
      c.fillStyle = '#00021399';
      c.fill(p, 'evenodd');
    },
    Math.min(0.6, d),
  );
  return {
    pitch,
    teeth,
    arms,
    palette,
    driven: mesh(teeth),
    spin(c, x, y, angle, stone = garnet) {
      place(c, x + 3, y + 9, angle, 1, () => shadePlate(c));
      place(c, x, y, angle, 1, () => print(c));
      // A narrow glint crosses the teeth as the light catches the bevel.
      c.save();
      c.translate(x, y);
      c.beginPath();
      c.arc(0, 0, root * 0.876, -2.57, -1.83);
      c.strokeStyle = wash(c, -root, -root, 0, -root, '#ffffff00', '#fff4ccbd', '#fff4bf00');
      c.lineWidth = max(1, root * 0.026);
      c.stroke();
      c.restore();
      if (stone) lens(c, x, y, root * 0.135, stone, palette);
      else bolt(c, x, y, root * 0.17, angle, palette);
    },
  };
}
// Construct a wheel train once. Every meshing pair shares its pitch.
export function transmission(parts, module = 6, density = 1) {
  const wheels = [];
  const partsBySize = new Map();
  for (const spec of parts) {
    const [parent, bearing, n, arms, pigment, stone] = spec;
    // Symmetrical trains share the same cut wheel and offset shadow.
    let item = partsBySize.get(n);
    if (!item || item.arms !== arms || item.palette !== pigment) {
      item = gear(n, module, arms, pigment, density);
      partsBySize.set(n, item);
    }
    const from = wheels[parent];
    const total = from ? from.item.pitch + item.pitch : 0;
    const x = from ? from.x + total * cos(bearing) : 0;
    const y = from ? from.y + total * sin(bearing) : 0;
    wheels.push({ item, x, y, from, bearing, stone, angle: 0 });
  }
  return function move(c, x, y, angle) {
    for (const wheel of wheels) {
      const { from, bearing, item } = wheel;
      wheel.angle = from ? from.item.driven(from.angle, item, bearing) : angle;
      item.spin(c, x + wheel.x, y + wheel.y, wheel.angle, wheel.stone);
    }
  };
}
