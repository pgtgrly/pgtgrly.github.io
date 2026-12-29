/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Long shadows of the western face. Values run from the foot of a
// mountain to the tip, so each range can be printed on the folded map too.
import { brush, place, oval, sin, random, max, min, wash } from './paintbox.js';
import { blue, ice, snow, lemon, ink, sun } from './racer.js';
const alpine = '#0583ac',
  powder = '#e4f6f7',
  deep = '#196490';
export function fir(c, x, y, h, base = ink, light = ice) {
  place(c, x, y, 0, h * 0.01, () => {
    brush(
      c,
      'M-3 0V-8L-27-5L-15-24L-25-19L-13-40L-21-36L-11-56L-16-53L-6-77L-10-74L0-101L11-72L7-74L16-51L12-55L21-34L14-37L23-20L17-24L26-8L4-10L3 0Z',
      base,
    );
    if (light)
      brush(
        c,
        'M0-101L-2-75L-8-66L-4-67L-13-50L-4-55L-9-39L-19-33L-5-36L-18-14L-5-21L-25-6L-15-24L-25-19L-13-40L-21-36L-11-56L-16-53L-6-77L-10-74Z',
        light,
      );
  });
}
function rock(c, x, y, k, lit, face, shadow, flip) {
  place(c, x, y, 0, k, () => {
    if (flip) c.scale(-1, 1);
    c.lineJoin = 'miter';
    brush(
      c,
      'M-364 4L-239-58L-214-81L-171-93L-123-125L-115-142L-67-166L-43-202L-23-211L0-242L30-194L46-181L76-138L112-122L130-99L147-98L181-67L207-70L332 4Z',
      lit,
      face,
      0.8,
    );
    brush(
      c,
      'M0-242L30-194L46-181L76-138L112-122L130-99L147-98L181-67L207-70L332 5L-193 4L-100-30L-69-72L-31-86L-26-124L-9-139L-17-151L-6-191L-11-187Z',
      face,
    );
    brush(
      c,
      'M0-242L14-192L9-198L21-157L20-127L43-92L40-103L74-57L52-102L64-91L37-146L28-187ZM18-102L-5-157L-4-148L-13-125L-4-132ZM64-120L91-86L90-92L133-59L89-101Z',
      shadow,
    );
    brush(
      c,
      'M-211-48L-108-110L-102-138L-50-166L-58-148L-95-122L-88-124L-152-61L-123-102ZM-74-83L-47-126L-51-124L-27-171L-36-154L-25-160L-59-99L-49-104ZM-121-25L-93-60L-77-63L-55-107L-91-72Z',
      face,
    );
    brush(
      c,
      'M19-173L59-126L65-125L108-91L91-110L98-108L76-126L63-129L24-174L31-157ZM4-195L-4-183L-5-140L-13-117L0-141L-3-158ZM-41-47L-14-86L-25-61L-10-72L-23-55ZM-68-26L-14-57L7-87L-3-58L-9-53Z',
      lit,
    );
  });
}
// A line of trees disappearing into the distance.
export function treeline(c, w, h, base, slope, colour, n, seed, light) {
  const rand = random(seed);
  for (let i = 0; i <= n; i++) {
    const x = (w * i) / n;
    const y = base + slope * (i / n - 0.5) + h * 0.24 * sin(i * 0.16);
    fir(c, x, y, h * (0.21 + rand() * 0.93), colour, light);
  }
  c.fillStyle = colour;
  c.beginPath();
  c.moveTo(-6, base - slope * 0.5);
  for (let i = 0; i <= n; i++)
    c.lineTo((w * i) / n, base + slope * (i / n - 0.5) + h * (0.24 * sin(i * 0.16) - 0.065));
  const bottom = base + Math.abs(slope) * 0.5 + h;
  c.lineTo(w + 6, bottom);
  c.lineTo(-6, bottom);
  c.fill();
}
export function range(c, w, h, axis, era = 0) {
  const r = random(87153 + era);
  const high = w / h < 0.95;
  const k = min(h * 0.00129, w * 0.00217);
  const db = era === 1;
  const key = era === 2;
  const sky = key
    ? ['#164c79', '#ff9650', '#ffe389']
    : db
      ? ['#0c70a6', '#39bedf', '#ffe7ac']
      : ['#2897c9', '#6ddcef', '#fffec5'];
  c.fillStyle = wash(c, 0, 0, 0, axis, ...sky);
  c.fillRect(0, 0, w, h);
  const a = min(h * (high ? 0.272 : 0.256), w * 0.31);
  const x = w * (key ? 0.269 : 0.739),
    y = axis - h * (high ? 0.173 : 0.226);
  if (era !== 3) {
    oval(c, x, y, a + 3, a + 3, lemon);
    oval(c, x, y, a, a, wash(c, 0, y - a, 0, y + a, db ? snow : lemon, sun, '#ff5e33'));
    c.save();
    c.translate(x, y);
    c.rotate(-0.091);
    for (let i = 1; i < 14; i++) {
      c.fillStyle = i % 2 ? '#ffcb618e' : '#fff5b187';
      c.fillRect(
        -a + (0.1 - r() * 0.57) * a,
        a * (0.13 * i - 0.83),
        a * (1.9 + r() * 0.47),
        max(1, a * 0.017),
      );
    }
    c.restore();
  }
  c.save();
  c.translate(0, axis - h * 0.25);
  c.rotate(-0.106);
  for (let i = 0; i < 38; i++) {
    const X = (r() * 1.2 - 0.24) * w,
      Y = (r() - 0.58) * h * 0.54;
    c.fillStyle = i % 4 ? '#fffadb94' : '#f1fdff58';
    c.fillRect(X, Y, w * (0.039 + r() * 0.234), max(0.58, r() ** 3 * h * 0.015));
  }
  c.restore();
  const light = db ? '#ffeaca' : key ? '#ffdfad' : snow;
  const back = key ? '#b87077' : '#74bcd3';
  for (let i = -1; i <= 5; i++)
    rock(
      c,
      (i - 0.2 + r() * 0.42) * w * 0.28,
      axis - (r() - 0.5) * k * 35,
      k * (0.31 + r() * 0.64),
      light,
      back,
      key ? '#844475' : '#449ec6',
      i % 2,
    );
  const fill = key ? '#654472' : db ? '#2288b2' : alpine;
  const shade = key ? '#3f385d' : deep;
  const L = (high ? 0.202 : 0.224) * w;
  rock(c, L, axis + 55 * k, k * (high ? 1 : 1.37), light, fill, shade, false);
  rock(c, w * 0.928, axis + 57 * k, k * 1.07, light, fill, shade, true);
  rock(c, w * 0.438, axis + 113 * k, k * 0.798, light, fill, shade, true);
  c.fillStyle = key ? '#fed8ad' : powder;
  c.fillRect(-1, axis, w + 2, h - axis + 4);
  treeline(c, w, 33 * k, axis + k * 14, 78 * k, db ? blue : key ? '#413553' : '#4399b9', 88, 948, '');
  treeline(
    c,
    w,
    62 * k,
    axis + 44 * k,
    -145 * k,
    key ? '#292f4e' : deep,
    85,
    17,
    key ? '#4d4968' : '#6abbcc',
  );
  c.fillStyle = key ? '#e6d4d5' : ice;
  c.beginPath();
  c.moveTo(0, axis + 16 * k);
  c.quadraticCurveTo(w * 0.34, axis + k * 75, w, axis - 35 * k);
  c.lineTo(w, h);
  c.lineTo(0, h);
  c.fill();
}
export function grain(c, w, h, n, seed) {
  const r = random(seed);
  c.globalAlpha = 0.118;
  for (let j = 0; j < 2; j++) {
    c.fillStyle = j ? snow : ink;
    for (let i = 0; i < n; i++) {
      c.fillRect(r() * w, r() * h, 1.3 * r() + 0.2, 1.25 * r() + 0.2);
    }
  }
  c.globalAlpha = 1;
}
