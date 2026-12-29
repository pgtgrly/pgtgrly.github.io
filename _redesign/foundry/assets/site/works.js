/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Raking light through the saw-tooth roof, coolant mist at the rolling
// line, and the little blast stacks behind the branch line.
import { random, min, sin, spray, wash, brush, line, oval, place } from './paintbox.js';
import { coal, slab, steel, brass, orange, coals, flame, iron, band, strip, lamp, halo } from './shop.js';

const shifts = [
  ['#111722', '#572923', '#ea4614', '#ffc150', '#9d1704', '#0e1522'],
  ['#20252e', '#447b7c', '#91b5a5', '#bee3bf', '#d57937', '#13232e'],
  ['#172431', '#1a394a', '#215c7a', '#54ccd7', '#113b54', '#1a2639'],
  ['#393037', '#81312b', '#ffbe58', '#ffe5a4', '#d28739', '#412324'],
  ['#232341', '#474b8e', '#f87c5c', '#ffab54', '#653458', '#182038'],
];
function gantry(c, w, y, ink, glow, h = 89) {
  band(c, -w, y - h, w * 2, 11, ink);
  band(c, -w, y, w * 2, 14, ink);
  c.strokeStyle = ink;
  c.lineWidth = 9;
  c.beginPath();
  for (let x = -w; x < w; x += 2 * h) {
    c.moveTo(x, y);
    c.lineTo(x + h, y - h + 5);
    c.lineTo(x + h * 2, y);
    c.moveTo(x + h, y);
    c.lineTo(x + h, y - h);
  }
  c.stroke();
  band(c, -w, y + 14, w * 2, 3, glow);
}
function helmet(c) {
  // A spotter looking over one shoulder on the far gallery.
  brush(
    c,
    'M-21-79Q-15-85-15-94L-22-115Q-12-136 9-130L18-109L24-102L15-99L14-91L6-88L9-80L27-72L42-45L69-38L67-26L33-27L24-42L26-16L38 58H16L3-10L-4-5L-19 58H-42L-27-21L-29-53L-38-28L-36-9L-49-5L-55-37L-38-72Z',
    coal,
  );
  brush(c, 'M-25-117Q-19-144 5-134Q19-131 20-114L33-111L29-106L-23-109Z', coals, coal, 4);
  line(c, 'M-7-131Q17-134 20-114L33-111', brass, 3);
  line(c, 'M11-104L18-105M12-78L27-68L42-45M14-66L20-56L21-37', orange, 4);
  line(c, 'M-36-63L-14-34H25M-10-66L-17-39M18-64L3-34', coals, 6);
  line(c, 'M-27-23H25M36-39L55-36', brass, 3);
}
function watch(c, w, y) {
  for (let j = 0; j < 2; j++) {
    const x = j === 0 ? -w * 0.76 : w * 0.8;
    place(c, x, y - 42, 0, j === 0 ? 0.91 : 0.8, () => {
      if (j) c.scale(-1, 1);
      helmet(c);
    });
  }
  for (let i = 0; i < 3; i++) band(c, -w, y - 86 + i * 39, w * 2, 5, coal);
  for (let x = -w; x < w; x += 106) band(c, x, y - 92, 7, 104, coal);
  band(c, -w, y + 4, w * 2, 29, '#181821');
  band(c, -w, y + 31, w * 2, 6, orange);
  band(c, -w, y + 39, w * 2, 31, coal);
}
function building(c, w, n, low) {
  const theme = shifts[n],
    r = random(n * 98 + 7);
  band(c, -w, 0, w * 2, 1080, wash(c, 0, 0, 0, 1121, ...theme));
  const haze = n === 0 ? '#ff431c' : n === 2 ? '#609db7' : '#ffd788';
  // The walls break at a long clerestory. Keep it visible on the phone
  // by choosing the supports from the width, not clipping a wide drawing.
  for (let j = 0; j < 2; j++) {
    const x = (j === 0 ? -1 : 1) * w * 0.83;
    halo(c, x, 613, 408, haze + 'ab');
  }
  const dark = n === 0 ? '#331c1d' : n === 1 ? '#122c34' : n === 2 ? '#142531' : '#432529';
  for (let x = -w - 55; x < w; x += 137) {
    const h = 79 + r() * 79;
    band(c, x, -7, 137, h, coal);
    band(c, x, h, 23, 869 - h, dark);
    band(c, x + 13, h, 4, 825 - h, haze);
    for (let j = 0; j < 5; j++) band(c, x, 150 + j * 137, 137, 18, dark);
    if (n === 2 || n === 1) {
      band(c, x + 28, 158, 95, 129, '#e2fded91');
      brush(c, `M${x + 36} 173l86 0-112 472-41 9Z`, '#e7fff91d');
    }
    for (let j = 0; j < 8; j++) {
      const yy = 317 + Math.floor(r() * 307);
      band(c, x + r() * 47, yy, 45 + 12 * r(), 850 - yy, dark + '9a');
    }
  }
  gantry(c, w, 206, dark, theme[2], 103);
  gantry(c, w, 508, dark, haze, 76);
  for (let i = 0; i < 5; i++) {
    const x = (i / 2 - 1) * w * 0.91;
    brush(c, `M${x} 16v222h9V16Z`, coal);
    brush(c, `M${x - 15} 227h36l23 23H${x - 37}Z`, coal, steel, 2);
    const light = n === 2 ? '#7afaff' : '#fff694';
    band(c, x - 26, 250, 58, 8, light);
    halo(c, x + 3, 261, 54, light + '7c');
    brush(c, `M${x - 24} 255h55l138 446h-306Z`, wash(c, 0, 250, 0, 697, light + '32', light + '00'));
  }
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    const edge = w * 0.97;
    c.translate(edge, 0);
    for (const x of [-329, -310, -88]) {
      line(c, `M${x}-22V174Q${x} 276-53 269H22`, coal, 10);
    }
    band(c, -43, 0, 67, 922, coal);
    band(c, -39, 0, 14, 922, slab);
    band(c, -46, 127, 4, 745, haze);
    strip(c, -44, 483, 53, 86);
    for (let j = 0; j < 6; j++) {
      const y = 345 + j * 31;
      line(c, `M-77 ${y}V${y + 172}Q-77 ${y + 191}-25 ${y + 191}H77`, iron(c, -90, 0, 19, 0), 13);
    }
    c.restore();
  }
  if (n === 0) watch(c, w, 665);
  const floor = n === 0 ? 760 : 776;
  band(c, -w, floor, w * 2, 1074 - floor, wash(c, 0, floor, 0, 1060, dark, theme[4], theme[5]));
  const limit = low ? 22 : 48;
  for (let j = 0; j < limit; j++) {
    const y = floor + 302 * r() ** 1.54;
    band(c, -w, y, w * 2 * (0.5 + r()), r() * 3, dark);
  }
  c.strokeStyle = dark;
  c.lineWidth = 5;
  c.beginPath();
  for (let j = -15; j <= 15; j++) {
    c.moveTo(j * 34, floor);
    c.lineTo(j * 248, 1080);
  }
  c.stroke();
  if (!n) {
    for (const sign of [-1, 1]) {
      c.save();
      c.scale(sign, 1);
      brush(
        c,
        `M${w * 0.26} 750H${w * 0.51}L${w * 1.72} 1056L${w * 1.23} 1056Z`,
        wash(c, 0, 759, 0, 925, flame, orange, '#f53610', '#fa481200'),
        coals,
        6,
      );
      for (let j = 0; j < 24; j++) {
        const y = floor + 5 * r() * 17;
        line(c, `M${w * (0.28 + r() * 0.18) + w * (y - floor) * 0.00315} ${y}h${w * r() * 0.043}`, brass, 3);
      }
      c.restore();
    }
  }
  spray(c, r, low ? 490 : 1770, -w, 3, w * 2, 1067, '#fcdaa975', 1.91);
}
function city(c, w, low) {
  const r = random(782);
  band(c, -w, 0, w * 2, 1080, wash(c, 0, 0, 0, 1070, ...shifts[4]));
  spray(c, r, low ? 61 : 171, -w, 0, w * 2, 318, '#fff2d5', 1.61);
  const moon = w * 0.68;
  halo(c, moon, 164, 135, '#f7eab379');
  oval(c, moon, 164, 61, 61, '#ffe6bd');
  for (let j = 0; j < 2; j++) {
    const ink = j ? '#1f2341' : '#5f3754';
    for (let x = -w - 68; x < w; x += 82) {
      const y = 474 + 245 * r() - (1 - j) * 125,
        h = 887 - y;
      band(c, x, y, 99, h, ink);
      brush(c, `M${x} ${y}l82-43v45Z`, ink);
      if (r() > 0.74) {
        const Y = y - 168 - r() * 142;
        const width = 22 + j * 23;
        brush(c, `M${x} ${y}L${x + 9} ${Y}h${width}l10 ${y - Y}Z`, ink);
        band(c, x + 9, Y + 11, width + 1, 10, '#ac564a');
        band(c, x + 10, Y + 32, width + 1, 10, '#ac564a');
        band(c, x + 11, Y - 6, 7, 9, orange);
        // One continuous trail, narrow at the lip and diffuse at its tip.
        place(c, x + width * 0.5 + 7, Y, 0, 1, () => {
          brush(
            c,
            'M-9-8C-46-74 5-70 3-105Q-9-154 26-197Q102-259 138-243Q158-194 86-171C27-155 71-88 35-75Q5-47 14-5Z',
            wash(c, 0, -8, 0, -208, ink + 'a8', ink + '5b', ink + '00'),
          );
        });
      }
      for (let a = 0; a < 4; a++)
        for (let l = 0; l < 8; l++) {
          if (r() < 0.54) band(c, x + 13 + a * 18, y + 14 + l * 19, 11, 9, r() > 0.8 ? flame : '#f2804d');
        }
    }
  }
  gantry(c, w, 683, '#241e36', orange);
  for (let x = -w * 0.91; x < w; x += 297) {
    band(c, x, 394, 13, 427, coal);
    line(c, `M${x - 16} 422h115M${x + 2} 463l76-39`, coal, 10);
    line(c, `M${x - 196} 431q150 58 291 0`, coal, 5);
    lamp(c, x + 102, 421, 12);
    halo(c, x + 101, 418, 86, '#ffcc568e');
  }
  band(c, -w, 842, w * 2, 238, wash(c, 0, 848, 0, 1080, '#201831', '#2a2041', '#171829'));
  for (let j = 0; j < 21; j++) band(c, -w, r() * 245 + 841, w * 2, 4, '#4c3249');
}
export function room(stock, s, n) {
  const { W, H, low } = s;
  const ratio = H / 1068;
  const half = (W * 0.5) / ratio + 2;
  const d = min(s.sharp * ratio, Math.sqrt((low ? 368000 : 881000) / (2160 * half)));
  const sheet = stock(
    2 * half,
    1078,
    (c) => (n === 4 ? city(c, half, low) : building(c, half, n, low)),
    half,
    0,
    d,
  );
  const r = random(n * 181 + 99);
  const dust = Array.from({ length: low ? 13 : 38 }, () => [r(), r(), r() * 0.72 + 0.18]);
  return (c, t) => {
    sheet(c, W * 0.5, 0, 0, ratio);
    if (n !== 4) {
      c.fillStyle = n === 0 ? '#ffc737d8' : '#e1fbef7c';
      c.beginPath();
      for (const p of dust) {
        const x = W * p[0] + sin(t * 0.85 + p[1] * 17) * 16;
        const y = H * (1 - ((p[1] + t * p[2] * 0.079) % 1));
        c.moveTo(x, y);
        c.lineTo(x + 1 + p[2] * 3, y - 1);
        c.lineTo(x + 1 + p[2], y + p[2] * 7);
        c.closePath();
      }
      c.fill();
    }
  };
}
