/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Helmeted mechanics with a quick release, spanner and a little steward.
// The visor is printed separately from its white eye lights.
import { sin, cos, max, place, oval, line, brush, wash } from './paintbox.js';
import {
  dot,
  ring,
  chevron,
  graphic,
  banner,
  foil,
  navy,
  night,
  ink,
  blue,
  white,
  chalk,
  butter,
  gold,
  rose,
  flag,
  wine,
  tour,
  sky,
  steel,
  dust,
} from './paint.js';

function headset(c) {
  // Canted aerial on a soft rubber mount.
  line(c, 'M-64-87L-123-185L-108-209', night, 19);
  line(c, 'M-64-87L-123-185L-108-209', chalk, 8);
  dot(c, -108, -209, 25, night);
  dot(c, -108, -209, 19, flag);
  dot(c, -113, -216, 7, white);
  for (const x of [-142, 146]) {
    oval(c, x, 4, 31, 55, navy, -0.1, night, 7);
    oval(c, x, 4, 21, 47, steel, 0.11, night, 3.6);
    ring(c, x, 3, 13, 5, white);
  }
  const face = 'M-147 0C-145-83-69-127 9-126Q140-127 154 4C160 97 92 130 9 133Q-152 143-147 0Z';
  graphic(c, face, wash(c, -7, -113, 12, 123, butter, gold, rose, flag), 6.7);
  line(c, 'M-137 31Q-106 131 41 118', gold, 9.8);
  const visor = 'M-108-26Q-76-77 39-74C97-75 129-55 129-1Q130 67 35 77C-71 84-145 45-108-26Z';
  graphic(c, visor, wash(c, 0, -63, 42, 104, blue, navy, night), 8);
  line(c, 'M-86-32Q-54-66 39-65', sky, 7.1);
  for (let j = 0; j < 6; j++) {
    const x = j * 16 - 34;
    oval(c, x, 101, 5.4, 9.2, night, 0.01);
  }
}
function helmet(c, k = 0) {
  const cap = 'M-154-12Q-158-134-27-145Q55-156 101-119Q158-78 154-22C122-46 82-58-4-55Q-103-55-154-12Z';
  graphic(c, cap, k ? white : butter, 8.5);
  brush(c, 'M-129-103Q-87-151-38-133Q-74-118-65-60L-140-36Q-143-86-129-103Z', k ? dust : gold);
  brush(c, 'M-58-131Q-23-156 14-137L4-65L-38-61Z', flag);
  line(c, 'M-43-126Q-54-81-48-68M5-132L1-83', white, 5.8);
  brush(c, 'M-37-115Q-20-131-10-117L-18-79L-37-77Z', navy);
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    brush(c, 'M40-73L50-122Q75-117 74-98L69-72Z', night);
    brush(c, 'M85-70L91-103Q110-90 115-58Z', night);
    c.restore();
  }
  const trim = 'M-142-21Q0-82 136-33L122-15Q6-50-117 0Z';
  graphic(c, trim, k ? flag : tour, 5.2);
}
function retriever(c) {
  const head = 'M-137 0Q-150-115-33-137Q103-159 128-38C156 108 57 122-47 110Q-130 102-137 0Z';
  graphic(c, head, wash(c, -113, -66, 131, 64, white, dust, sky), 7);
  const lens = 'M-126-9Q-126-61-52-73Q42-86 77-32C95 27 22 44-51 44Q-132 45-126-9Z';
  graphic(c, lens, wash(c, -11, -65, -32, 45, blue, ink, night), 7);
  const mouth = 'M-171 51Q-187 3-104 13Q-5-2 31 48C54 96-18 124-71 124Q-135 125-171 72Z';
  graphic(c, mouth, chalk, 6.5);
  brush(c, 'M-144 64Q-97 122-14 84Q-41 144-123 107Z', dust);
  graphic(c, 'M-169 24Q-134 1-108 26C-91 51-142 75-166 43Z', night);
  oval(c, -142, 26, 13, 7, white, 0.16);
  line(c, 'M-139 58Q-121 94-86 66Q-59 85-39 59', night, 5.4);
  for (const [x, y] of [
    [-88, 44],
    [-57, 34],
    [-34, 43],
  ])
    dot(c, x, y, 5, wine);
}
function flap(c) {
  const flap = 'M-41 3Q-8-51 49-9Q124 63 83 137C38 197-46 105-41 3Z';
  graphic(c, flap, wash(c, -31, 3, 82, 94, blue, night, steel), 7);
  line(c, 'M-23 33C-11 91 16 117 54 120', sky, 6);
  line(c, 'M-19-1Q22-11 59 25', dust, 5);
  dot(c, -8, 11, 22, night);
  ring(c, -8, 11, 17, 6, chalk);
}
function jersey(c, robot) {
  const top = 'M-115-82Q-104-117-41-129L77-104Q138-41 103 40L117 151H-120L-95 44Z';
  graphic(c, top, robot ? flag : tour, 8);
  brush(c, 'M-113-69Q-21-39 119-76L121 31Q6 57-96 42Z', robot ? wine : blue);
  banner(c, -94, 42, 192, 31, 12);
  for (let i = 0; i < 3; i++) chevron(c, -22 + i * 25, -11, 21, 14, white);
  line(c, 'M-96 120L103 91', navy, 9);
  line(c, 'M-96 132L103 105', butter, 5);
  line(c, 'M-98-74Q-1 5 107-62', butter, 14);
  line(c, 'M-98-77Q-33-16 95-57', chalk, 5);
}
function glove(c) {
  graphic(c, 'M-45-21Q-43-54-8-45L22-41Q65-36 54 8L39 32Q22 51-42 27Z', chalk, 7.7);
  line(c, 'M-13-40Q-26-23-18 6M11-37Q-4-3 2 16M31-31Q22 1 28 9', blue, 6.7);
  brush(c, 'M-39 1Q-7 8 46 7Q29 55-37 22Z', dust);
}
function wrench(c) {
  const head =
    'M-111-5Q-141 6-151-31L-118-23L-92-42L-104-73Q-62-63-71-21L85 9Q133-9 143 27Q150 62 109 63Q85 62 81 41L-74 12Q-87 36-111-5Z';
  graphic(c, head, foil(c, -13, -31, 12, 82), 7);
  line(c, 'M-64-7L75 18', white, 6);
  dot(c, 115, 34, 17, night);
}
function steward(c) {
  // The third seat is in use only while the word game is on the stand.
  oval(c, 0, 0, 72, 80, navy, 0, night, 6);
  oval(c, -18, 8, 34, 52, white, -0.27);
  oval(c, 19, 8, 34, 52, white, 0.27);
  for (const q of [-1, 1]) {
    oval(c, 18 * q, -5, 7, 14, night);
    oval(c, 38 * q, 64, 25, 13, gold, -q * 0.15, navy, 4.2);
  }
  graphic(c, 'M-23 15H23L0 37Z', gold, 5);
  graphic(c, 'M-76-45Q-21-128 68-56L36-40Q0-64-64-24Z', flag, 6.7);
  line(c, 'M-57-47Q-16-90 43-59', white, 5);
}
export function service(stock) {
  const bot = stock(
    387,
    411,
    (c) => {
      headset(c);
      place(c, 7, -44, 0.059, 0.973, () => helmet(c));
    },
    192,
    249,
  );
  const dog = stock(
    362,
    366,
    (c) => {
      retriever(c);
      place(c, 0, -42, 0.079, 0.98, () => helmet(c, 1));
    },
    191,
    207,
  );
  const ear = stock(172, 225, flap, 57, 47);
  const orange = stock(291, 314, (c) => jersey(c, true));
  const blue = stock(291, 314, (c) => jersey(c, false));
  const tool = stock(334, 167, wrench, 168, 91);
  const little = stock(169, 201, steward);
  const paw = stock(137, 128, glove);
  return (c, t, pulse, guest, spin) => {
    orange(c, -435, 92, -0.05, 1.03);
    blue(c, 442, 94, 0.05, 1.04);
    const wink = 1 - 0.91 * Math.pow(max(0, cos(1.73 * t - 0.92)), 116);
    const x = -427,
      y = -123 + 12 * cos(2.53 * t) - 17 * pulse;
    const a = 0.096 + 0.23 * sin(3.16 * t) * pulse;
    place(c, x, y, a, 0.894, () => {
      bot(c);
      oval(c, -31, 10, 14.9, 37 * wink, chalk, -0.03);
      oval(c, 58, 5, 14, 37 * wink, chalk, -0.03);
    });
    const sway = 0.018 + 0.094 * sin(2.78 * t) - 0.27 * pulse;
    place(c, 445, -128 + 14 * cos(3.58 * t), sway, 0.942, () => {
      dog(c);
      oval(c, -83, -3, 11, 25 * wink, white, -0.14);
      oval(c, -4, -4, 11, 26 * wink, white, -0.14);
      ear(c, 83, -37, 0.12 + 0.33 * sin(2.33 * t + spin));
      tool(c, -128, 85, -0.24 + 0.06 * sin(t * 2.37), 0.78);
    });
    place(c, -323, 85, 0.13 + 0.98 * pulse, 1, () => {
      line(c, 'M-111 55Q-87-3 0-2', night, 36);
      line(c, 'M-111 55Q-87-3 0-2', gold, 22);
      paw(c);
    });
    paw(c, 333, 114, 0.27, 0.88);
    if (guest === 'fizz') little(c, -8, -349 - 24 * pulse, 0.05 * sin(t * 2.8), 1);
  };
}
