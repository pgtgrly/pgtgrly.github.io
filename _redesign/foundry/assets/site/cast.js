/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The cheeks of the mould are sand. The rounded spot left by the runner
// heats a strip of each letter in turn as the bridge travels across it.
import { min, max, sin, cos, PI, ease, clip, place, oval, wash, line, brush } from './paintbox.js';
import words from './words.js';
import {
  coal,
  slab,
  steel,
  arc,
  brass,
  orange,
  coals,
  flame,
  nickel,
  copper,
  iron,
  brasswork,
  band,
  returnLip,
  plate,
  bolt,
  studs,
  strip,
  lamp,
  halo,
  grime,
  joint,
  scribes,
  sparker,
} from './shop.js';

function flasks(c, side) {
  c.save();
  c.scale(side, 1);
  brush(c, 'M471-122H541L587-72V381L549 427H449V348H510V-51H471Z', iron(c, 471, -122, 94, 378), coal, 8);
  line(c, 'M516-37V359L479 390', orange, 5);
  for (const y of [-30, 205]) {
    const body = iron(c, 513, 0, 92, 0);
    plate(c, 513, y, 92, 166, body, coal, 5, 23);
    band(c, 535, y + 26, 45, 104, coal);
    for (let j = 0; j < 6; j++) returnLip(c, 537, y + 35 + 16 * j, 41, 11, steel);
    band(c, 514, y + 150, 90, 6, coals);
    studs(c, 534, y + 15, 47, 0, 2, 9);
  }
  for (const y of [-78, 396]) {
    plate(c, 405, y - 36, 165, 64, copper(c, 0, y - 36, 0, 62), coal, 6, 22);
    plate(c, 440, y - 19, 106, 32, slab, coal, 6, 10);
    studs(c, 460, y - 2, 64, 0, 2, 14);
    bolt(c, 418, y - 2, 8);
    band(c, 410, y + 17, 131, 4, orange);
  }
  strip(c, 524, 148, 70, 31);
  lamp(c, 561, 191, 9);
  c.restore();
}
const rows = (() => {
  const [first, ...rest] = String(words.name || '')
    .trim()
    .split(/\s+/);
  return rest.length ? [first, rest.join(' ')] : [first];
})();
function title(c, hot) {
  const one = rows.length === 1;
  c.font = '400 ' + (one ? 298 : 252) + 'px "Black Ops One"';
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  c.lineJoin = 'round';
  rows.forEach((row, i) => {
    const y = one ? 238 : i ? 334 : 119;
    const limit = i ? 789 : 985;
    const text = row.toLocaleUpperCase();
    const width = c.measureText(text).width;
    place(c, 0, y, 0, min(1, limit / max(1, width)), () => {
      const h = one ? 205 : 173;
      if (!hot) {
        c.strokeStyle = '#0a0b10';
        c.lineWidth = 29;
        c.strokeText(text, 0, 9);
        c.strokeStyle = '#c65524';
        c.lineWidth = 18;
        c.strokeText(text, 0, 5);
        c.strokeStyle = '#5e1d13';
        c.lineWidth = 13;
        c.strokeText(text, 0, 2);
        c.strokeStyle = '#ffe78a';
        c.lineWidth = 6;
        c.strokeText(text, 0, -4);
        c.strokeStyle = '#ff6618';
        c.lineWidth = 5;
        c.strokeText(text, 0, 3);
        c.fillStyle = wash(c, 0, -h, 0, 6, '#ff7123', '#ffbb45', '#ffed8b', '#ffb237', '#ff6914', '#e23a09');
      } else {
        c.strokeStyle = '#ff9c28';
        c.lineWidth = 7;
        c.strokeText(text, 0, 2);
        c.fillStyle = wash(c, 0, -h, 0, 6, '#ffb42f', '#fff278', '#fffdeb', '#fff796', '#ffc145', '#ff6718');
      }
      c.fillText(text, 0, 0);
      c.strokeStyle = hot ? '#fff2a8' : '#ffb235';
      c.lineWidth = 2.7;
      c.strokeText(text, 0, 0);
    });
  });
}
function sand(c) {
  plate(c, -552, -90, 1104, 531, iron(c, -547, -80, 330, 389), coal, 12, 33);
  plate(c, -554, -113, 1108, 530, iron(c, 0, -112, 0, 520), coal, 6, 36);
  plate(c, -526, -96, 1052, 485, '#16171b', steel, 5, 31);
  grime(c, -510, -84, 1020, 448, 495);
  for (const y of [96, 309]) halo(c, 0, y, 478, '#ff541534');
  for (const x of [-1, 1]) {
    place(c, x * 463, 274, 0, 1, () => {
      plate(c, -40, -65, 80, 129, iron(c, 6, -74, 12, 142), coal, 5, 7);
      for (let j = 0; j < 5; j++) {
        const y = -48 + 20 * j;
        returnLip(c, -29, y, 58, 15, j === 1 ? orange : '#0d141a');
      }
      studs(c, -24, 53, 48, 0, 2, 6);
    });
  }
  band(c, -393, 146, 786, 3, '#000000');
  band(c, -393, 149, 786, 2, '#948e8577');
  for (const y of [153, 356]) {
    plate(c, -457, y, 914, 16, '#1e1f25', '#101217', 3, 6);
    band(c, -402, y + 6, 804, 6, '#a83710');
    studs(c, -442, y + 8, 884, 0, 2, 6);
  }
  title(c, false);
  plate(c, -491, -138, 982, 69, iron(c, 0, -137, 0, 64), coal, 6, 24);
  plate(c, -436, -127, 872, 41, coals, coal, 6, 11);
  band(c, -421, -121, 842, 29, wash(c, 0, -121, 0, -90, brass, orange, coals));
  line(c, 'M-415-112H416', flame, 6);
  line(c, 'M-425-87H421', orange, 4);
  studs(c, -466, -108, 932, 0, 2, 14);
  for (const x of [-388, -193, 0, 193, 388]) {
    brush(c, `M${x - 19}-85l9 15h20l9-15Z`, orange, coal, 3);
  }
  plate(c, -483, 380, 966, 56, iron(c, 0, 377, 0, 64), coal, 7, 16);
  strip(c, -378, 389, 756, 25, brass, 51);
  studs(c, -365, 426, 73, 0, 11, 6);
  flasks(c, -1);
  flasks(c, 1);
}
function footing(c) {
  for (const s of [-1, 1]) {
    place(c, 420 * s, 417, 0, 1, () => {
      plate(c, -138, 8, 270, 51, '#1e232b', coal, 6, 6);
      plate(c, -147, 12, 294, 27, nickel(c, 0, 8, 0, 39), coal, 4, 6);
      strip(c, -141, 43, 282, 13);
      studs(c, -105, 26, 42, 0, 6, 9);
    });
  }
}
function bridge(c) {
  returnLip(c, -651, -490, 1302, 69, iron(c, 0, -492, 0, 81));
  band(c, -644, -482, 1288, 34, coal);
  scribes(c, -641, -480, 13, 97, '#49525b');
  returnLip(c, -646, -446, 1292, 13, nickel(c, 0, -446, 0, 13));
  for (const x of [-526, -259, 0, 259, 526]) {
    plate(c, x - 58, -488, 116, 55, iron(c, 0, -484, 0, 44), coal, 4, 15);
    strip(c, x - 43, -486, 86, 17);
    studs(c, x - 25, -452, 50, 0, 2, 10);
  }
}
function carriage(c) {
  for (const s of [-1, 1]) {
    place(c, s * 145, -11, 0, s, () => {
      // Both short cheek plates are reflected around the trunnion.
      c.scale(1, s);
      plate(c, -5, -124, 83, 168, iron(c, 0, 0, 73, 0), coal, 7, 18);
      studs(c, 49, -91, 0, 53, 3, 13);
      band(c, 19, -105, 6, 128, brass);
    });
  }
  plate(c, -213, -193, 425, 97, nickel(c, -201, -184, 0, 91), coal, 6, 17);
  for (const x of [-143, 143]) {
    joint(c, x, -147, 45);
    plate(c, x - 13, -122, 26, 33, slab, coal, 3, 5);
  }
  plate(c, -78, -182, 156, 71, brasswork(c, 0, -181, 0, 71), coal, 6, 16);
  strip(c, -69, -155, 138, 28);
  lamp(c, -52, -169, 9);
  lamp(c, -23, -169, 9);
}
function vat(c) {
  brush(
    c,
    'M-175-91L-103 68Q-89 116-38 121H68Q113 115 124 76L167-88Z',
    copper(c, -125, -39, 269, 0),
    coal,
    8,
  );
  brush(c, 'M-155-83L-86 77Q-72 104-43 105H70Q96 104 108 71L151-91Z', iron(c, -125, -39, 249, 0), coal, 4);
  const contours = ['M-143-45Q8 10 153-50', 'M-109 38Q6 81 129 36', 'M-92 77Q19 111 114 70'];
  for (const shape of contours) {
    line(c, shape, coal, 23);
    line(c, shape, copper(c, -140, 0, 287, 0), 15);
  }
  line(c, 'M-102-50L-53 79M123-72L80 77', arc, 4);
  for (let j = 0; j < 7; j++) {
    const x = -109 + j * 38;
    bolt(c, x, -29 + 12 * (1 - (x / 118) ** 2), 8);
  }
  brush(
    c,
    'M-201-87L-152-125Q13-161 156-123Q203-93 151-64Q19-22-151-63Z',
    nickel(c, -99, -147, 15, 99),
    coal,
    7,
  );
  brush(
    c,
    'M-201-87L-142-111Q8-138 149-108Q174-92 138-81Q-8-47-148-76Z',
    wash(c, 0, -123, 0, -71, coals, orange, brass, flame, orange),
    '#713027',
    4,
  );
  line(c, 'M-194-86L-127-90Q21-81 129-98', flame, 8);
  line(c, 'M-168-94L-203-86L-153-77', brass, 6);
  halo(c, -41, -100, 172, '#ff8a234c');
  plate(c, -59, 21, 137, 39, coal, steel, 3, 8);
  strip(c, -51, 26, 122, 29);
}
function bail(c) {
  brush(c, 'M-45-162H45L53-13L29 26H-29L-53-13Z', brasswork(c, -48, -101, 94, 0), coal, 6);
  strip(c, -40, -115, 80, 37);
  studs(c, -24, -135, 48, 0, 2, 12);
  joint(c, 0, -8, 47);
  plate(c, -62, -46, 125, 34, nickel(c, -37, -31, 93, 0), coal, 4, 11);
  lamp(c, 0, -29, 11);
}
function stream(c, x, y, t, w) {
  const dst = -106,
    h = dst - y;
  c.save();
  c.lineCap = 'round';
  const flow = w * sin(t * 13) * 0.1;
  c.beginPath();
  c.moveTo(x + 9, y - 2);
  c.bezierCurveTo(x - 16, y + 6, x - 17 + flow, dst - h * 0.45, x - 15, dst);
  for (const [extra, shade] of [
    [1.9, '#ff45174a'],
    [1.38, '#ff6c11'],
    [1, '#ffcd19'],
    [0.52, '#fffdb2'],
  ]) {
    c.lineWidth = w * extra;
    c.strokeStyle = shade;
    c.stroke();
  }
  const j = x - 15;
  halo(c, j, dst, 122, '#ff5814a7');
  oval(c, j, dst, 80, 11, '#ffe93a');
  oval(c, j, dst, 38, 10, '#fffdd3');
  for (let i = 0; i < 6; i++) {
    const f = (i * 0.1667 + t * 2.7) % 1;
    oval(c, j + sin((i + 11) * 3.51 - t * 5) * w * 0.91, y + h * f, 2.3, 7.8, i % 2 ? flame : orange);
  }
  c.restore();
}
export function pour(stock, low) {
  const mould = stock(
    1236,
    646,
    (c) => {
      footing(c);
      sand(c);
    },
    618,
    155,
  );
  const liquid = stock(1056, 444, (c) => title(c, true), 528, 88);
  const rails = stock(1305, 82, bridge, 653, 497);
  const hoist = stock(486, 264, carriage, 243, 208);
  const pot = stock(446, 310, vat, 230, 167);
  const arm = stock(160, 227, bail, 80, 175);
  const spray = sparker(low, 719, 58);
  let prior = 0,
    from = -65,
    parked = from;
  return (c, t, age, count, calm) => {
    const live = age >= 0 && !calm;
    const u = live ? ease(age / 2.37) : 1;
    if (count !== prior) {
      from = parked;
      prior = count;
    }
    const destination = count % 2 ? 402 : -65;
    parked = from + (destination - from) * u;
    const j = live ? sin(PI * u) : 0;
    const swing = calm ? 0 : sin(0.69 * t) * 45;
    const x = parked + swing,
      y = -279 + sin(t * 0.97) * 6;
    const a = -0.637 - 0.24 * j + 0.049 * sin(t * 1.41);
    const xx = x - 201 * cos(a) + 87 * sin(a);
    const yy = y - 201 * sin(a) - 87 * cos(a);
    const k = clip((xx + 419) / 838);
    const aim = -423 + k * 846;
    c.save();
    c.transform(1, -0.036, 0.01, 1, 0, 0);
    rails(c);
    hoist(c, x, -278);
    mould(c);
    c.save();
    c.beginPath();
    const reach = 243 + 193 * j;
    c.rect(aim - reach, -80, reach * 2, 429);
    c.clip();
    c.globalAlpha = 0.58 + 0.39 * j;
    liquid(c);
    c.restore();
    pot(c, x, y, a);
    arm(c, x, y);
    stream(c, xx, yy, t, 21 + 17 * j + 2 * sin(12 * t));
    spray(c, xx - 14, -105, t, 0.88 + 0.29 * j, 125);
    c.restore();
  };
}
