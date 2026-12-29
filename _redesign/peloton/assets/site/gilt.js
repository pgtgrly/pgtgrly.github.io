/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Obverse of the winner's medal. The portrait and each ring are
// separately struck, then given opaque enamels between the raised ribs.
import { TAU, sin, cos, place, brush, line, wash } from './paintbox.js';
import {
  rect,
  dot,
  ring,
  label,
  medal,
  night,
  navy,
  ink,
  white,
  chalk,
  straw,
  butter,
  gold,
  flag,
  scarlet,
  rose,
  wine,
  sky,
  tour,
} from './paint.js';

const copper = '#7d3118',
  bronze = '#aa4c12',
  yellow = '#ffe672',
  honey = '#ffb82b';
function die(c, outline, metal, d = 6) {
  c.save();
  c.translate(4, 6);
  brush(c, outline, '#592919', copper, d + 2);
  c.restore();
  brush(c, outline, metal, copper, d);
}
function cameo(c) {
  const neck = 'M-74-29Q-77 28-131 60L-207 98V211H141Q104 146 28 124L25 37Z';
  die(c, neck, medal(c, -89, -46, 130, 185));
  brush(c, 'M-75 24Q-41 78 10 104L-4 82L28 94L35 19Z', '#ad5012');
  const cheek =
    'M74-81Q94-21 87-8Q93 1 114 19Q121 29 96 32L93 46L86 54L92 60Q95 67 82 71Q84 101 66 104C36 104-60 64-78 17L-98-72Q-59-152 74-81Z';
  die(c, cheek, wash(c, -71, -16, 71, 42, bronze, honey, '#fff992', '#ffde71', '#f3961b'));
  brush(c, 'M88-27Q83 1 111 23L94 22L77 9L74-26ZM12 3L62 22L88 10Q69 29 27 29Z', bronze);
  line(c, 'M66 6L94 22M40 69L69 84M65 28L78 21', chalk, 6.2);
  line(c, 'M89 51L73 49L56 53', copper, 5.7);
  const cap = 'M-131-81L65-80L29-31L-31-14L-55 20L-74 17Q-97 7-98-12L-111-8Q-108-21-126-25Q-143-40-131-81Z';
  die(c, cap, wash(c, -45, -70, -82, 6, honey, copper, wine));
  line(c, 'M-110-47L-91-16M-88-44L-76-18', gold, 4.6);
  const chin = 'M-23-16L-13-42L19-27L26 6L-3 67L60 104L47 112L-6 93L-43 14Z';
  die(c, chin, ink, 4);
  line(c, 'M10-18L14 5L-16 64M-13 81L33 102', honey, 4.5);
  // Ear, bracket and a gilded edge along the visor.
  die(c, 'M-69 2Q-75-36-48-43C-20-48-10-23-18 1Q-23 37-39 35Q-60 29-69 2Z', honey, 4.5);
  line(c, 'M-53-2Q-56-27-42-21Q-31-19-41-2L-33 9', bronze, 5.2);
  line(c, 'M-57-19Q-46-41-28-22', chalk, 4);
  const mask = 'M-35-39L35-63L97-47L96-22L81 7H55L23-15L-22-23Z';
  die(c, mask, wash(c, 27, -54, 89, -8, tour, ink, night), 5.6);
  brush(c, 'M35-20L53-51L77-45L49-12Z', sky);
  line(c, 'M19-41L62-52L92-44', white, 5);
  line(c, 'M87-33L76-14', sky, 3.5);
  const capShell =
    'M-157-79Q-151-136-55-165Q64-183 116-95Q131-58 113-48L63-64L-35-51L-74-21L-140-42L-133-57Z';
  die(c, capShell, wash(c, -126, -144, 105, -42, bronze, gold, '#ffec82', chalk, honey, yellow));
  brush(c, 'M-131-106Q-68-137 58-121L-11-118M-128-106L-118-93L49-77Q-91-98-116-100Z', copper);
  brush(c, 'M-149-79Q-63-84 110-64Q-47-61-102-30L-135-44L-103-57Z', bronze);
  const vent = 'M-101-97Q-39-103 23-85Q-50-72-101-97ZM-83-125L-9-127Q30-126 53-110L-47-119Z';
  brush(c, vent, copper);
  brush(c, 'M-23-146Q58-155 94-90Q50-143-23-146Z', bronze);
  line(c, 'M-113-115L-50-123M-45-79L-12-77M59-139Q102-119 109-88', chalk, 5);
  line(c, 'M-117-46L-85-39L-51-59L42-72', straw, 4.1);
  const kit = 'M-182 101L-122 54Q-108 33-99 36Q-3 104 46 118L68 152L128 171L137 214H-211Z';
  die(c, kit, wash(c, -151, 77, 26, 177, honey, gold, honey, straw, honey, bronze));
  brush(c, 'M-123 66L-107 48Q-32 98 34 124L53 141Q-17 134-123 66Z', flag);
  line(c, 'M-111 80L-27 137M-18 141L42 157', ink, 6);
  line(c, 'M-143 85Q-75 119-71 143', chalk, 7.2);
}
function laurel(c, side) {
  c.save();
  c.scale(side, 1);
  line(c, 'M7 229Q157 220 205 96Q237-8 209-76', copper, 5.2);
  for (let j = 0; j < 14; j++) {
    const a = 0.107 * j - 0.14;
    const u = sin(a),
      v = cos(a);
    place(c, 214 * u, 214 * v, -a - 0.47, 1, () => {
      const piece = 'M0 0Q-17-41 9-52Q23-21 0 0Z';
      place(c, -3, 1, 0.28, 0.57, () => die(c, piece, yellow, 4.5));
      place(c, 3, 1, 1.69, 0.62, () => die(c, piece, honey, 4.5));
    });
  }
  c.restore();
}
function star(c, x, y, k) {
  place(c, x, y, -0.051, k, () => {
    const shape = 'M0-34L9-11L34-11L15 5L21 29L0 16L-21 29L-15 5L-34-11L-9-11Z';
    die(c, shape, yellow, 5);
    brush(c, 'M0 0V-30L9-11ZM0 0L15 5L21 26ZM0 0L-33-10L-10-10Z', bronze);
  });
}
function rim(c) {
  const radius = 282;
  dot(c, 0, 11, radius + 9, night);
  ring(c, 0, 10, radius, 11, copper);
  dot(c, 0, 4, radius, medal(c, -277, -214, 512, 353));
  for (let j = 0; j < 176; j++) {
    const a = (TAU * j) / 176;
    place(c, 0, 1, a, 1, () => rect(c, -2, -281, 3.7, 33, j % 2 ? bronze : '#fff2a5'));
  }
  ring(c, 0, -4, 279, 5, straw);
  ring(c, 0, 0, 258, 9, copper);
  ring(c, 0, -3, 256, 5, chalk);
  dot(c, 0, -4, 250, medal(c, -153, -192, 321, 422));
  dot(c, 0, -4, 233, ink);
  ring(c, 0, -2, 237, 5, bronze);
  ring(c, 0, -3, 227, 4, honey);
  dot(c, 0, -5, 216, wash(c, 196, -187, -128, 218, '#2babb4', ink, night));
  const n = 32;
  for (let j = 0; j < n; j++) {
    c.save();
    c.rotate((TAU * j) / n);
    brush(c, 'M0-209L20-208L0 0Z', '#fff0a224');
    c.restore();
  }
  ring(c, 0, -5, 197, 7, honey);
}
export function goldMedal(c) {
  rim(c);
  c.save();
  c.beginPath();
  c.arc(0, -7, 194, 0, TAU);
  c.clip();
  place(c, 13, -2, 0, 1.013, () => cameo(c));
  c.restore();
  ring(c, 0, -7, 194, 4, straw);
  for (const sign of [-1, 1]) laurel(c, sign);
  for (let j = -2; j <= 2; j++) {
    const a = j * 0.314;
    star(c, sin(a) * 215, -6 - cos(a) * 215, j === 0 ? 1.05 : 0.69);
  }
  const shield = 'M-62 154Q0 144 62 154L48 215Q0 257-48 215Z';
  die(c, shield, ink, 5.4);
  label(c, '17', 0, 217, 82, butter, 87);
}
export function braid(c) {
  // Twill hangs from the top of the picture. Its cut edge is folded
  // back through a slotted shackle behind the pendant.
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    const shape = 'M-48-260L365-871L516-829L83-215Z';
    const g = wash(c, 20, -312, 389, -792, wine, flag, rose, scarlet, flag, wine);
    brush(c, shape, g, night, 8);
    c.save();
    c.clip(new Path2D(shape));
    line(c, 'M28-243L452-853', white, 73);
    line(c, 'M41-252L462-870', tour, 34);
    line(c, 'M61-247L489-858', navy, 17);
    line(c, 'M-21-263L410-874', straw, 4);
    for (let j = 0; j < 64; j++) line(c, `M${j * 8 - 62}-${253 + 12 * j}l150 62`, '#9a0d344a', 2.1);
    c.restore();
    c.restore();
  }
  ring(c, 0, -272, 53, 29, night);
  ring(c, 0, -272, 53, 18, medal(c, -63, -311, 117, 68));
  ring(c, 0, -273, 42, 3, chalk);
  die(c, 'M-58-318H58V-286H-58Z', medal(c, -73, -301, 149, 11), 4);
  line(c, 'M-51-312H36', chalk, 4.5);
}
