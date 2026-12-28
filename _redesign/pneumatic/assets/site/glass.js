/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Rolled copper collars grip transparent pipes. The lower wall is
// painted behind the mail and the reflection of the sky over it.
import { paper, line, wash, oval, sin, cos, place, PI, max, min } from './paintbox.js';
import { copper, brass, enamel, night, petrol, amber, bolt, plate, letter } from './metal.js';

export function collar(c, x, y, a, r) {
  place(c, x, y, a, r / 50, () => {
    plate(c, -12, -30, 24, 60, night, 4);
    plate(c, -9, -31, 18, 60, copper(c, 0, -31, 0, 60), 3, '#421d1c');
    plate(c, -5, -29, 10, 56, enamel(c, 0, -29, 0, 56), 1);
    for (const i of [-1, 1]) {
      plate(c, i * 10 - 2.5, -32, 5, 63, brass(c, 0, -31, 0, 64), 1.8, '#602c1c');
      bolt(c, 0, i * 18, 2.32);
    }
    plate(c, -7, -14, 14, 3, '#ffdb8da3', 1.5);
  });
}

export function tube(c, duct) {
  const path = duct.path(),
    d = duct.d;
  c.save();
  c.lineCap = 'butt';
  c.lineJoin = 'round';
  c.translate(5, 9);
  line(c, path, '#0e26365c', d + 8);
  c.translate(-5, -9);
  line(c, path, '#0c3545b8', d + 2);
  line(c, path, '#4ba6a67c', d - 3);
  line(c, path, '#85cef475', d * 0.83);
  line(c, path, '#c8eec65c', d * 0.7);
  line(c, path, '#caf2ce37', d * 0.48);
  line(c, duct.path(-d * 0.35), '#0d556858', d * 0.14);
  line(c, duct.path(d * 0.346), '#21586fc7', d * 0.129);
  line(c, duct.path(0.228 * d), '#224f634f', d * 0.086);
  c.restore();
}

export function shine(c, duct, rings = []) {
  const d = duct.d;
  c.save();
  c.lineCap = 'butt';
  for (const [offset, n, hue] of [
    [-0.469, 0.034, '#c4fff2cf'],
    [-0.389, 0.123, '#c2ffeec0'],
    [-0.24, 0.048, '#e2fff387'],
    [-0.083, 0.11, '#ecfbdb36'],
    [0.15, 0.17, '#3b6f9145'],
    [0.352, 0.026, '#fff7bc6c'],
    [0.423, 0.064, '#8cf0cb6b'],
  ])
    line(c, duct.path(offset * d), hue, d * n);
  c.lineCap = 'round';
  for (let j = 0, s = d * 0.41; s < duct.length - d * 0.24; j++) {
    const end = min(duct.length, s + d * (1.6 + 0.47 * sin(j * 3.25)));
    line(c, duct.path(-d * 0.357, s, end), '#f1fff8df', d * 0.062);
    line(c, duct.path(-d * 0.234, s + 0.52 * d, end), '#fbfde679', d * 0.021);
    line(c, duct.path(d * 0.412, end + 0.23 * d, end + 0.64 * d), '#ffeeb89c', d * 0.026);
    s = end + d * (0.27 + (j % 3) * 0.87);
  }
  c.restore();
  for (const f of rings) {
    const { x, y, a } = duct.at(f * duct.length);
    collar(c, x, y, a, d);
  }
}

function mail(c, tint) {
  c.translate(73, 42);
  const green = tint === 1;
  plate(c, -49, -30, 98, 60, green ? enamel(c, 0, -30, 0, 60) : copper(c, 0, -30, 0, 60), 4, night, 2.15);
  plate(c, -35, -26, 70, 52, green ? petrol : '#b1312b', 5);
  plate(c, -31, -21, 62, 42, green ? '#0e6767' : '#c5452c', 4, amber, 1.4);
  letter(c, 49);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    plate(c, 45, -30, 21, 60, copper(c, 0, -30, 0, 60), 9, night, 2);
    for (let i = 0; i < 4; i++) {
      const x = 35 + i * 6;
      plate(c, x, -34, 5.5, 68, i === 2 ? enamel(c, 0, -34, 0, 68) : brass(c, 0, -34, 0, 68), 2, night, 1.15);
    }
    c.restore();
  }
  plate(c, -32, -19, 64, 7, '#ffefa238', 3);
  plate(c, -32, 15, 64, 7, '#0f3c5452', 3);
}
export function carriers(sharp) {
  const d = min(1, sharp * 0.91);
  return [paper(146, 84, (c) => mail(c, 0), d), paper(146, 84, (c) => mail(c, 1), d)];
}

const spot = {};
export function slide(c, duct, distance, parcel, flip = false, charged = false) {
  const w = duct.d * 1.48;
  if (distance < -w * 0.7 || distance > duct.length + w * 0.7) return;
  const p = duct.at(distance, spot);
  const rem = distance - max(0, min(duct.length, distance));
  c.save();
  c.translate(p.x + rem * cos(p.a), p.y + rem * sin(p.a));
  c.rotate(p.a + (flip ? PI : 0));
  c.scale(w / 146, w / 146);
  oval(c, 4, 20, 68, 19, '#092a4654');
  if (charged) {
    c.fillStyle = wash(c, -185, 0, -34, 0, '#fbf29400', '#fffaaebf');
    for (const y of [-19, 6, 13]) c.fillRect(-171 + 2 * y, y, 118 - 2 * y, 4);
  }
  c.drawImage(parcel, -73, -42, 146, 84);
  c.restore();
}
