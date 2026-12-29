/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* Two field suits and a visiting cold-weather specialist. Copper on the
   pressure seams, double-glazed shields and small hinged manipulators. */
import { sin, cos, place, wash, line, oval, brush } from './paintbox.js';
import {
  brass,
  copper,
  night,
  bone,
  butter,
  ring,
  box,
  lamp,
  bolt,
  steel,
  drum,
  meter,
  beam,
  glass,
  pipe,
} from './workshop.js';

function visor(c, x, y, w, h, r) {
  const tint = wash(
    c,
    x - w / 2,
    y - h / 2,
    x + w / 2,
    y + h / 2,
    '#348598',
    '#16253b',
    '#101e36',
    '#061528',
    '#184565',
  );
  box(c, x - w / 2, y - h / 2, w, h, r, tint, night, 7);
  box(c, x - w / 2 + 6, y - h / 2 + 6, w - 12, h - 12, r - 5, null, '#6797a4', 2);
  c.save();
  box(c, x - w / 2 + 7, y - h / 2 + 6, w - 14, h - 12, r - 6);
  c.clip();
  oval(c, x - w * 0.21, y - h * 0.43, w * 0.61, h * 0.21, '#b3fff51b', -0.08);
  oval(c, x - w * 0.35, y - h * 0.36, w * 0.17, h * 0.06, '#e0ffff70', -0.24);
  c.restore();
}
function eye(c, x, y, tilt, span, blink) {
  const g = wash(c, x, y - span / 2, x, y + span / 2, bone, '#aaffe6');
  const h = span * (1 - 0.89 * blink);
  box(c, x - 10, y - h / 2, 20, h, 10, g, '#44a59f', 2.4);
  if (tilt) ring(c, x - 2, y - h * 0.24, 4, bone);
}
function helmet(c) {
  const cap = wash(c, -118, -103, 92, 89, '#fff8cb', '#ffca4c', '#f4802a', '#ef4d1e', '#b13321');
  for (const side of [-1, 1]) {
    const x = side * 136;
    box(c, x - 21, -34, 42, 82, 19, steel(c, x - 27, 0, x + 21, 0), night, 5);
    box(c, x - 15, -14, 30, 44, 7, copper, night, 4);
    bolt(c, x, 7, 8, -0.57);
  }
  box(c, -137, -114, 274, 229, 98, cap, night, 7);
  box(c, -135, -84, 266, 195, 78, null, '#a13522', 4);
  line(c, 'M-122-57Q-81-130 19-102', '#fff7c8', 6);
  pipe(c, 'M-94-88Q-76-113-51-113H21', 6, butter);
  visor(c, 8, 2, 230, 150, 72);
  for (let i = 0; i < 5; i++) box(c, 30 + 13 * i, 83, 6, 12, 3, night);
  for (const x of [-95, -75]) bolt(c, x, 78, 6, 1.07);
  box(c, -53, -120, 114, 46, 11, '#fac457', night, 5);
  box(c, -44, -111, 95, 27, 5, '#ef7224', night, 4);
  glass(c, 5, -97, 22);
  lamp(c, 42, -96, 6, butter);
  lamp(c, -32, -96, 6);
}
function suit(c) {
  box(c, -104, -93, 210, 188, 34, steel(c, -105, 0, 104, 0), night, 7);
  box(c, -128, -36, 66, 98, 10, copper, night, 5);
  for (let j = 0; j < 4; j++) box(c, -134, -21 + j * 17, 34, 9, 3, steel(c, -130, 0, -101, 0), night, 4);
  box(c, -83, -67, 171, 142, 31, butter, night, 7);
  box(c, -68, -42, 143, 89, 14, '#b83c21', night, 4);
  box(c, -63, -36, 131, 75, 10, '#fd9042', night, 4);
  meter(c, -52, -24, 111, 24, 8);
  box(c, -19, 10, 41, 19, 3, night);
  lamp(c, -42, 19, 6);
  bolt(c, 48, 19, 6);
  for (const side of [-1, 1]) box(c, side * 51 - 29, 72, 63, 34, 9, copper, night, 5);
}
function dog(c) {
  const mint = wash(c, -20, -113, 43, 91, '#fffefa', '#faf0c0', '#ebc28e', '#be8462');
  const pine = wash(c, 6, -110, 31, 105, '#349590', '#1e5b70', '#113752', '#0b2638');
  brush(c, 'M-62-31Q-73-105-109-111Q-146-115-136-63Q-125-31-92-21Z', pine, night, 6);
  box(c, -108, -95, 223, 187, 84, mint, night, 7);
  box(c, -116, -73, 202, 122, 62, pine, night, 4);
  visor(c, -17, -12, 184, 110, 55);
  oval(c, -69, 48, 73, 49, mint, -0.06, night, 6);
  oval(c, -108, 27, 34, 24, night, -0.18, night, 4);
  oval(c, -116, 20, 16, 6, '#8dcfca', -0.37);
  line(c, 'M-108 48Q-108 83-71 71Q-42 72-35 55', night, 4);
  brush(c, 'M-91 75Q-87 105-69 104Q-53 104-54 72Q-66 75-80 67Z', '#f67971', night, 3.6);
  line(c, 'M-72 74L-72 86', '#aa3549', 4.5);
  for (let i = 0; i < 3; i++) ring(c, -58 + i * 8, 36 + 7 * sin(i * 3.9), 3.4, '#7d4a38');
  box(c, -59, -112, 106, 40, 12, pine, night, 5);
  box(c, -47, -102, 82, 22, 6, steel(c, -34, 0, 33, 0), night, 3);
  lamp(c, -9, -92, 12, butter);
}
function flap(c) {
  const pine = wash(c, 0, -12, 30, 132, '#388697', '#1b5767', '#12394c', '#0b2136');
  brush(c, 'M-22-12Q-5-48 29-18C78 22 68 105 39 118C-11 134 4 86-23 62Q-47 26-22-12Z', pine, night, 7);
  line(c, 'M-15 2Q-6-30 17-15Q60 24 49 71', '#77b6ac', 4.8);
  ring(c, 0, 0, 24, steel(c, -20, -30, 16, 19), night, 6);
  ring(c, 0, 0, 15, night);
  lamp(c, 0, 0, 8);
}
function coat(c) {
  const g = wash(c, -58, -58, 83, 82, '#fff6ce', '#f8dcab', '#bb8968');
  box(c, -96, -68, 203, 169, 68, g, night, 6);
  box(c, -86, -62, 199, 99, 34, '#1e6473', night, 5);
  box(c, -70, -39, 178, 92, 28, steel(c, 0, -42, 0, 48), night, 5);
  box(c, -49, -21, 132, 58, 12, '#0c384e', night, 4);
  meter(c, -37, -8, 108, 22, 7);
  box(c, -96, -68, 183, 54, 17, '#ee5f23', night, 5);
  line(c, 'M-77-54H67', '#ffc873', 6);
  drum(c, -47, -24, 24, 6);
}
function glove(c, f, ink) {
  const { x, y, a } = f;
  place(c, x, y, a, 1, () => {
    box(c, -36, -23, 75, 53, 18, ink, night, 5);
    for (let i = 0; i < 3; i++) box(c, -30 + i * 21, -3, 19, 38, 9, bone, night, 4);
  });
}
export function crew(stamp, k) {
  const bot = stamp(330, 277, k, helmet);
  // Only the hand on the scanner moves. The other arm, both of its
  // joints and the glove all belong to the same print as the suit.
  const body = stamp(314, 241, k, (c) => {
    c.translate(0, -8);
    suit(c);
    c.translate(0, -45);
    beam(c, -85, 4, -126, 68, 35);
    drum(c, -119, 73, 22, 7);
    beam(c, -126, 72, -96, 102, 32);
    glove(c, { x: -92, y: 112, a: -0.19 }, brass);
  });
  const aerial = stamp(102, 168, k, (c) => {
    c.translate(0, 72);
    pipe(c, 'M0 0L-27-51L0-109', 6);
    lamp(c, 0, -110, 16, '#ff962b');
  });
  const tail = stamp(140, 172, k, (c) => {
    c.translate(-54, 56);
    pipe(c, 'M0 21Q87 20 73-49Q52-91 91-105', 7);
    lamp(c, 91, -105, 11, brass);
  });
  const mutt = stamp(309, 241, k, dog);
  const ear = stamp(160, 260, k, flap);
  const jacket = stamp(262, 176, k, coat);
  return (c, t, work, still) => {
    const blink = still ? 0 : Math.max(0, 1 - Math.abs(((t + 1.33) % 4.7) - 2.54) * 11);
    const bounce = 5 * sin(t * 2.8);
    const xo = -338;
    place(c, xo, 18, 0, 1, () => {
      body(c, 0, 53);
      const elbow = 73 + sin(t * 2) * 7 - work * 49;
      const hand = { x: 151 + 24 * work, y: 97 - 113 * work + 4 * cos(t * 2.33), a: -0.36 - 0.53 * work };
      beam(c, 69, 17, 132, elbow, 35);
      beam(c, 132, elbow, hand.x, hand.y, 32);
      drum(c, 130, elbow, 20, 7);
      place(c, -15, -128 + bounce + work * 21, 0.068 + 0.036 * sin(t * 2) - 0.079 * work, 1, () => {
        // The antenna is fixed to the helmet, not to the laboratory.
        place(c, -77, -71, -0.44 + 0.08 * sin(4 * t), 1, () => {
          aerial(c, 0, -72);
        });
        bot(c);
        for (const i of [-1, 1]) eye(c, i * 42 + 20 + 17 * work, 5 + 11 * work, 1, 64, blink);
      });
      glove(c, hand, brass);
    });
    place(c, 353, 27, 0, 1, () => {
      place(c, 72, 26, 0.18 * sin(t * 6) - 0.52 * work, 1, () => {
        tail(c, 54, -56);
      });
      jacket(c, 12, 35);
      place(
        c,
        -11,
        -97 + 5 * cos(t * 2.39) + 23 * work,
        -0.11 + 0.084 * cos(t * 2.66) + 0.06 * work,
        1,
        () => {
          mutt(c);
          for (const i of [-1, 1]) eye(c, i * 35 - 32 - 7 * work, -16 + 8 * work, 1, 44, blink);
          place(c, 84, -49, -0.25 + 0.156 * sin(t * 2.71) + 0.34 * work, 1, () => ear(c));
        },
      );
      glove(c, { x: -79, y: 97 - work * 23, a: 0.09 }, bone);
      glove(c, { x: 69, y: 96, a: -0.07 }, bone);
    });
  };
}
export function penguin(c, tilt) {
  place(c, 0, 0, tilt, 1, () => {
    for (const side of [-1, 1]) {
      oval(c, side * 33, 55, 26, 13, brass, 0.1 * side, night, 4);
      oval(c, side * 51, 8, 15, 40, night, side * (-0.47 + tilt * 1.8), night, 2);
    }
    oval(c, 0, 0, 54, 65, '#072642', 0, night, 5);
    oval(c, 0, 12, 39, 47, bone);
    ring(c, -18, -15, 19, bone);
    ring(c, 18, -15, 19, bone);
    for (const side of [-1, 1]) ring(c, side * 16, -16, 6.7, night);
    brush(c, 'M-14-2L0-11L15-2L0 9Z', brass, night, 3);
    box(c, -51, 10, 101, 18, 9, copper, night, 4);
    ring(c, 0, 22, 9, brass, night, 3);
  });
}
