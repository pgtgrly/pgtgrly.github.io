/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Workshop light. Windows at the back of the bench make four pools of
// gold. The dust and the strings stay still when movement is reduced.
import { min, max, TAU, random, cos, place, line, brush, bloom, wash, spray } from './paintbox.js';
import { wood, ray, reed, fill, highlight, wine, ebony } from './tonewood.js';
const cloths = [
  ['#1d1715', '#563224', '#45231a', '#251415'],
  ['#143436', '#215956', '#0d3532', '#082426'],
  ['#6c321d', '#b36832', '#874624', '#49221b'],
  ['#143633', '#396458', '#1d3e3f', '#0a2421'],
  ['#1c121b', '#481722', '#351220', '#160e19'],
];
function drape(c, i) {
  const dye = cloths[i];
  fill(c, -996, 0, 1992, 1330, wash(c, -890, 172, 812, 961, ...dye));
  const bright = i === 4;
  for (let j = 0; j < 9; j++) {
    const x = j * 266 - 1249;
    const fold = `M${x} 0q176 517 89 1321h163Q${x + 292} 739 ${x + 109} 0Z`;
    brush(
      c,
      fold,
      wash(
        c,
        x + 37,
        0,
        x + 200,
        -21,
        '#10151711',
        '#0b080f62',
        bright ? '#ff935827' : '#abe6c118',
        '#21131336',
      ),
    );
  }
  if (i === 3)
    for (let j = 0; j < 31; j++) {
      const y = j * 44 - 121;
      line(c, `M-992 ${y}L1031 ${y + 342}`, '#feefb721', 2);
    }
}
function desk(c, warm) {
  const r = random(719);
  c.save();
  c.rotate(-0.044);
  for (let j = 0; j < 5; j++) {
    const y = 326 * j - 75;
    const shape = `M-1194 ${y}h2330v325h-2330Z`;
    wood(c, shape, -1194, y, 2330, 325, warm ? 'maple' : 'nut', 0.47);
    fill(c, -1190, y, 2320, 6, ebony);
    fill(c, -1190, y + 7, 2320, 3, '#fed7889e');
  }
  c.strokeStyle = '#ffe6a432';
  c.lineWidth = 1.83;
  c.beginPath();
  for (let j = 0; j < 191; j++) {
    const x = r() * 2001 - 1023,
      y = r() * 1293;
    c.moveTo(x, y);
    c.lineTo(x + r() * 261, y + 3 * r());
  }
  c.stroke();
  c.restore();
}
function sheaf(c) {
  const bound = 'M-432-364H445V371H-432Z';
  brush(c, bound, '#4d2b1cd8', ebony, 5);
  c.save();
  c.translate(0, -13);
  brush(c, bound, wash(c, -432, 0, 413, 0, '#dfa974', '#ffdfa2', '#fff7d0', '#ffce83'), wine, 5);
  line(c, 'M-422-316V358H361', '#b76747', 3);
  for (let j = 0; j < 9; j++)
    for (let k = 0; k < 5; k++) {
      const y = -333 + 81 * j + k * 11;
      fill(c, -413, y, 827, 1.8, '#631a165a');
    }
  c.restore();
}
function sash(c) {
  c.save();
  c.rotate(0.23);
  const glare = wash(c, -29, 0, 1721, 0, '#fce4a301', '#ffda9163', '#ffebba33', '#ffe69d08');
  for (const x of [-714, -138, 494]) {
    for (const y of [-600, 41, 690]) {
      fill(c, x, y, 487, 578, glare);
      fill(c, x + 492, y, 7, 578, '#ffe0862a');
      fill(c, x - 7, y, 3, 578, '#ffd88d61');
    }
  }
  c.restore();
}
function afternoon(c, i) {
  const r = random(289 * i + 419);
  if (i === 2 || i === 0) desk(c, i === 2);
  else drape(c, i);
  if (i === 3) {
    place(c, -729, 641, -0.45, 0.932, () => sheaf(c));
    place(c, 743, 1045, 0.31, 0.79, () => sheaf(c));
  }
  if (i !== 4) sash(c);
  else highlight(c, -81, 621, 857, '#ffa46369');
  c.save();
  c.translate(0, 559);
  c.scale(1.3, 1.03);
  reed(c, 0, 0, 1149, bloom(c, 0, 0, 999, '#0c131400', '#120d0900', '#0906107d'));
  c.restore();
  spray(c, r, 1910, -980, 0, 1966, 1300, '#efd8b035', 2.5);
  if (i === 0 || i === 1) ray(c, 347, 651, 286, 1812, 0.677, 0.27);
}
export function room(make, s, i) {
  const { low, W, H } = s;
  const k = max(W / 1950, H / 1292);
  // The grain and window light extend across the whole table, but at
  // portrait sizes the left and right wings can stay on the cutting floor.
  const width = W / k + 9,
    height = H / k + 9;
  const paper = make(
    width,
    height,
    (c) => afternoon(c, i),
    width / 2,
    height / 2 - 648,
    min(low ? 0.346 : 0.69, k * 1.23),
  );
  const r = random(i + 871);
  const motes = Array.from({ length: low ? 13 : 46 }, () => [r(), r(), 1 + r()]);
  return (c, t) => {
    paper(c, W / 2, H / 2 - 648 * k, 0, k);
    c.fillStyle = '#fff1bb78';
    c.beginPath();
    for (const [x, y, z] of motes) {
      const xx = W * (x + 0.01 * cos(t * 0.39 + 31 * x)),
        yy = H * (1 - ((y + t * z * 0.008) % 1));
      c.moveTo(xx, yy);
      c.arc(xx, yy, z * 0.71, 0, TAU);
    }
    c.fill();
  };
}
