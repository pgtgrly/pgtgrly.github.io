/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two cars on opposite sides of the loop. They roll in opposite
// directions but ride the same rope, downhill on the back sheave.
import { place, oval, brush, line, wash, PI, TAU, cos, sin, ease } from './paintbox.js';
import { snow, ink, blue, ice, fire, wine, aqua, sun, lemon } from './racer.js';
import { crystal } from './card.js';
function rack(c) {
  place(c, 125, 63, 0.154, 1, () => {
    for (let j = 0; j < 2; j++) {
      brush(c, 'M-7-9V-158Q-2-197 6-159L7 42H-8Z', j ? fire : lemon, ink, 4);
      line(c, 'M-5-145L5-151M-5-135L5-141', snow, 5);
      brush(c, 'M-8-119L7-129V-87H-8Z', blue);
      c.translate(17, 14);
    }
  });
  line(c, 'M104 83L146 97L165 49L136 37L111 39', ink, 6);
  line(c, 'M99 69L150 86M133 43L123 88M144 47L133 90', ink, 4);
}
const pane = new Path2D('M-112-29L-92-87L32-94L51-28L51 0L-113 9Z');
function glass(c, back) {
  const tint = back ? '#104475' : ink;
  brush(c, 'M-116-33L-94-90L34-97L55-29L53 4L-118 12Z', tint, snow, 4);
  brush(c, 'M-111-29L-94-87L35-94L51-28L51-13L-112-3Z', wash(c, -38, -87, -29, -6, blue, aqua, ice));
  c.save();
  c.clip(pane);
  brush(c, 'M-115-8L-62-55L-37-32L-4-49L13-25L30-38L60-12V2L-129 19Z', '#1077a8');
  brush(c, 'M-115 3L-74-22L-60-19L-46-34L-30-29L-9-35L9-15L38-21L54-13V4L-113 14Z', ink);
  brush(c, 'M-48-121L-124 9H-104L-20-117ZM-2-125L-88 13H-81L7-119ZM54-108L-13 6L15 3L61-80Z', '#ffffff99');
  c.restore();
  line(c, 'M-39-92V5', ink, 7);
  line(c, 'M-44-88V7', snow, 3);
  brush(c, 'M51-95L92-83L111-29V20L72 5L69-32Z', ink, snow, 3);
  brush(c, 'M58-88L86-78L105-27L104 4L80-2L76-36Z', blue);
  brush(c, 'M64-85L87-78L94-61L81-46ZM79-35L97-51L99-44L80-23Z', aqua);
}
const hull = 'M-129 7V-32L-105-106L43-115L101-95L123-26L117 74L94 92L-91 98L-121 79Z';
function cabin(c, back) {
  brush(c, 'M-105 62L108 52L103 96L71 109L-70 116L-103 88Z', ink, ink, 5);
  brush(c, hull, back ? sun : fire, ink, 7);
  brush(c, 'M44-110L96-94L120-28L115 76L92 89L34 92L63 67L65-29Z', back ? '#ed6c19' : wine);
  brush(c, 'M-125 13L59 5L118 23L117 66L57 49L-122 58Z', snow);
  brush(c, 'M58 5L118 23L117 66L56 49Z', ice);
  line(c, 'M-120 78L60 69L109 81', ink, 3.8);
  line(c, 'M-116 84L51 76', back ? snow : lemon, 3.7);
  line(c, 'M-87 104L89 98', blue, 8);
  glass(c, back);
  brush(c, 'M-111-115L48-122L105-101L100-90L44-107L-108-98Z', ink, ink, 5);
  brush(c, 'M-112-116L47-123L105-101L103-94L46-114L-110-106Z', snow);
  oval(c, -29, 33, 30, 30, ink, 0, back ? fire : sun, 4.7);
  crystal(c, -29, 33, 0.83, snow);
  line(c, 'M75 17L93 23M74 25L92 31M74 33L92 39', ink, 4);
  for (let i = 0; i < 2; i++) oval(c, i ? 33 : -96, 31 + 4 * (1 - i), 7, 7, lemon, 0, ink, 3);
  if (!back) rack(c);
}
function car(c, x, y, k, angle, back, t) {
  place(c, x, y, 0, k, () => {
    place(c, 0, -3, -0.228, 1, () => {
      for (const j of [-1, 1]) {
        oval(c, j * 33, 0, 14, 14, ink);
        place(c, j * 33, 0, t * j, 1, () => line(c, 'M-7 0H7M0-7V7', snow, 2));
      }
      brush(c, 'M-54 9H54L31 23H-39Z', blue, ink, 5);
    });
    place(c, 0, 14, angle, 1, () => {
      line(c, 'M1-1L24 31V84L2 91', ink, 15);
      line(c, 'M3 3L24 31V84L2 91', ice, 4);
      brush(c, 'M-27 83H30V116H-27Z', ink, snow, 2);
      place(c, 0, 211, 0.006, 1, () => cabin(c, back));
    });
  });
}
export function lift(c, t, age, s, count) {
  const climb = ease(age * 0.49);
  const pass = count % 2 ? climb : 1 - climb;
  const swing = sin(PI * climb);
  const sway = 0.015 * sin(t * 1.13) + 0.105 * swing * cos(climb * TAU * 1.5);
  const x = -67 + 193 * pass;
  const dx = 239 - 318 * pass;
  line(c, 'M-403 28L410-161', ink, 4);
  line(c, 'M-403 18L410-171', blue, 2);
  car(c, dx, -67 - 0.232 * dx, 0.389, -sway, true, t);
  line(c, 'M-412-91L414-283', ink, 7);
  line(c, 'M-412-102L414-294', ink, 3);
  car(c, x, -187 - 0.232 * x, 1.093, sway, false, t + climb * 6);
}
