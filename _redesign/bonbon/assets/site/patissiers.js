/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* A pair of marzipan cooks. A bent toffee wire, a folded mint ear and
   a starched paper toque. Keep the pouring hands free to reach the tin. */
import { sin, cos, line, brush, wash, bloom, oval, place } from './paintbox.js';
import {
  plum,
  vanilla,
  milk,
  pink,
  candy,
  mint,
  pool,
  silk,
  satin,
  gold,
  drop,
  pearl,
  glint,
  print,
  boiled,
} from './glaze.js';
const dark = '#162937',
  teal = '#125459';
const orange = (c, x, y, X, Y) => wash(c, x, y, X, Y, '#fff2ad', '#ffc43d', '#ff892c', '#f1591e', '#a1261e');
const pressed = (c, x, y, X, Y) => wash(c, x, y, X, Y, '#f2ffd1', '#74d9be', '#228687', '#0d4a59', '#102d43');
function piping(c, path, ink, w) {
  line(c, path, plum, w + 6);
  line(c, path, ink, w);
  line(c, path, '#ffffc290', w * 0.22);
}
function toque(c) {
  const cap = 'M-69 56L-77-8C-134-17-115-100-44-83C-22-143 70-118 59-70C125-94 127-5 79-5L67 53Z';
  brush(c, cap, silk(c, -112, -112, 118, 46), plum, 7);
  brush(c, 'M-58-24Q-51-8-17-8L-3 38H-54ZM9-7Q36-12 49-32L27 32H14Z', '#f7cc87');
  line(c, 'M-73-3Q-49 3-44 35M-17-39Q-4-2-2 34M74-4L48 29', '#ba6957', 4);
  line(c, 'M-89-48Q-78-80-42-76M-23-85Q-4-112 25-94', milk, 8);
  brush(c, 'M-71 18Q-24 7 71 23L68 56Q-3 43-69 57Z', satin(c, -73, 0, 72, 0), plum, 6);
  line(c, 'M-68 28Q0 17 64 32', vanilla, 3);
  boiled(c, 2, 29, 13, candy);
}
function helmet(c) {
  // The antenna passes outside the hat, even when the cook is looking down.
  piping(c, 'M-74-95L-126-137L-99-206', gold(c, -124, -122, -85, -204), 7);
  boiled(c, -98, -211, 20, pink);
  for (const side of [-1, 1]) {
    oval(c, side * 125, -23, 25, 48, orange(c, 0, -66, 0, 24), 0, plum, 6);
    pearl(c, side * 132, -29, 13);
  }
  brush(
    c,
    'M-140 16C-153-94-96-142-2-142C92-142 148-88 139 27C133 105 70 123 0 121C-73 120-134 96-140 16Z',
    bloom(c, -43, -83, 219, '#fff6ac', '#ffae27', '#ff711d', '#ae2a25'),
    plum,
    7,
  );
  line(c, 'M-123-49Q-104-118-27-124', milk, 6);
  line(c, 'M129 4Q126 74 70 87', '#ffca52', 5);
  brush(
    c,
    'M-102-47C-84-90 85-95 111-58C140-19 121 48 93 59C55 78-63 76-94 49C-119 28-118-16-102-47Z',
    wash(c, -102, -68, 84, 52, '#438991', '#16404b', '#0f2639', '#121e33'),
    plum,
    7,
  );
  line(c, 'M-107-29Q-91-74-39-72', '#ceffdd', 6);
  line(c, 'M113 2Q113 56 49 58', '#50b3a5', 6);
  oval(c, 0, 99, 29, 7, '#812337', 0.03);
  line(c, 'M-29 95H22', '#fff476', 3);
  for (let sign = -1; sign <= 1; sign += 2)
    for (let j = 0; j < 3; j++) {
      const x = sign * (49 + j * 11);
      drop(c, x, 87 - j * 4, 3.6, '#8a2920');
    }
  place(c, 25, -153, 0.16, 0.76, () => toque(c));
}
function fondantHound(c) {
  brush(
    c,
    'M-104-64C-106-156 36-171 96-101C153-31 102 87 30 93C-41 106-135 58-104-64Z',
    silk(c, -99, -132, 90, 99),
    plum,
    7,
  );
  brush(
    c,
    'M60-118C116-105 145-18 85 53C64 8 35 4 15-6Q-17-48 60-118Z',
    pressed(c, 4, -107, 82, 74),
    teal,
    4,
  );
  oval(c, -30, -38, 92, 69, wash(c, -60, -101, 7, 8, '#318483', '#145362', '#102335'), -0.16, plum, 6);
  line(c, 'M-116-33Q-110-74-66-82', '#cbffff', 5);
  // Soft almond muzzle and split pink tongue.
  brush(c, 'M-58 42C-73 132-13 127-6 37Z', satin(c, -67, 0, -4, 0), plum, 5);
  line(c, 'M-40 57L-42 92', '#a01d39', 4);
  brush(
    c,
    'M-146 16C-161-12-130-31-87-25C-45-19-32 6 3 19C29 30 20 65-17 60C-56 54-67 63-103 61Q-146 61-146 16Z',
    bloom(c, -101, -14, 122, milk, vanilla, '#d9926e'),
    plum,
    6,
  );
  oval(c, -125, -8, 36, 21, bloom(c, -134, -19, 39, '#58a59f', teal, dark), -0.16, plum, 5);
  oval(c, -139, -13, 10, 4, milk, -0.53);
  line(c, 'M-117 12Q-120 52-54 39Q-34 33-29 20', plum, 5);
  for (let j = 0; j < 3; j++) drop(c, -111 + j * 11, 24 - (j % 2) * 5, 3, '#c96f47');
  line(c, 'M-9-123Q17-130 45-118', milk, 7);
  place(c, 8, -134, -0.154, 0.56, () => toque(c));
}
function ear(c) {
  const edge = 'M-35-35C25-62 110 12 99 91Q92 143 51 135C-15 120-52 5-35-35Z';
  brush(c, edge, pressed(c, -26, -52, 54, 137), plum, 6);
  line(c, 'M-9-22Q57 5 69 59', '#c1f3db', 6);
  line(c, 'M6 53Q42 125 74 113', '#97d7c0', 4);
  drop(c, -12, -10, 31, gold(c, -32, -52, 28, 18), plum, 6);
  drop(c, -12, -10, 21, teal, plum, 3);
  pearl(c, -14, -11, 14, mint);
}
function apron(c, dog) {
  const coat = dog ? silk(c, -71, -74, 63, 73) : orange(c, -61, -57, 37, 79);
  oval(c, 0, 21, 97, 107, coat, 0, plum, 7);
  brush(
    c,
    'M-55-40L57-40Q25-4 91 54L88 108Q-20 148-91 94L-98 52Q-32-12-55-40Z',
    silk(c, -57, -43, 64, 94),
    plum,
    5,
  );
  const collar = 'M-84-63Q-39-26 84-58L78-18Q6 19-86-24Z';
  brush(c, collar, dog ? orange(c, -68, -43, 81, -40) : pressed(c, -68, -43, 81, -40), plum, 6);
  line(c, 'M-71-39Q5-10 65-36', vanilla, 3);
  pearl(c, -9, -21, 19, dog ? '#ffbc4a' : pink);
  brush(c, 'M-58 47Q-21 56 53 44V79Q12 107-58 86Z', satin(c, -58, 47, 58, 90), plum, 4);
  for (let i = -1; i <= 1; i++) drop(c, i * 24, 71, 5, milk);
}
function eyes(c, x, y, w, h, clock, pulse, still) {
  const wink = still ? 1 : 0.085 + 0.915 * Math.min(1, Math.abs(22 * sin(clock * 0.85 + 1.42)));
  for (let sign = -1; sign <= 1; sign += 2) {
    const a = x + sign * w * 0.51;
    oval(c, a, y, h * 0.42, h * wink, '#fcffda');
    if (pulse > 0.5) glint(c, a, y, h * 0.73, '#72ffe3', 0.52);
  }
}
export function assistants(d) {
  const cook = print(331, 538, d, helmet);
  const hound = print(353, 485, d, fondantHound);
  const flap = print(242, 323, d, ear);
  const dog = print(237, 295, d, (c) => apron(c, true)),
    robot = print(241, 288, d, (c) => apron(c, false));
  return (c, t, pulse, still) => {
    const nod = sin(t * 2.1);
    const grin = cos(t * 1.96);
    // A little wire tail visible beside the dog's parchment collar.
    place(c, 353, -61, -0.2 - 0.132 * grin, 0.97, () => {
      piping(c, 'M32 9C85 40 106 8 121-26Q175 11 180-57', pool, 11);
      boiled(c, 182, -58, 17, candy);
    });
    dog(c, 310, -42);
    robot(c, -313, -49);
    place(c, -310, -176 + nod * 6 - pulse * 22, 0.046 + nod * 0.046 + 0.153 * pulse, 1, () => {
      cook(c);
      eyes(c, 18 + 8 * sin(t * 1.19) + 19 * pulse, -6 + 13 * pulse, 74, 38, t, pulse, still);
      pearl(c, -83, 31, 11, pink);
      pearl(c, 99, 19, 11, pink);
    });
    place(c, 309, -158 + grin * 7 - pulse * 27, -0.029 + grin * 0.048 - 0.122 * pulse, 1, () => {
      hound(c);
      eyes(c, -43 - pulse * 13, -48 + pulse * 4, 53, 26, t * 0.96 + 0.71, pulse, still);
      place(c, 84, -77, -0.08 + 0.133 * grin - 0.293 * pulse, 0.98, () => flap(c));
    });
  };
}
