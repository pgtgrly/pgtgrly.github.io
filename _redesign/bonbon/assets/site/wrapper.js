/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* A twist at each end of the wrapper gathers the same pleats around
   two narrow necks. The eyelet ribbon is tied around the middle. */
import words from './words.js';
import {
  min,
  max,
  sin,
  cos,
  ease,
  TAU,
  random,
  place,
  wash,
  bloom,
  line,
  brush,
  oval,
  spray,
} from './paintbox.js';
import {
  plum,
  candy,
  pink,
  peach,
  vanilla,
  milk,
  mint,
  gold,
  satin,
  boiled,
  glint,
  blossom,
  print,
} from './glaze.js';

function froth(c) {
  // A rounded pillow of candy with a warm, laminated sugar shell.
  const pillow =
    'M-405-22C-444-214-274-321-87-327C104-367 351-273 382-142C489 63 317 302 96 314C-166 367-388 238-405-22Z';
  brush(c, pillow, bloom(c, -116, -181, 548, '#fff5bd', '#faa873', '#ff628c', '#e9274b', '#962047'), plum, 9);
  c.save();
  c.clip(new Path2D(pillow));
  for (let i = -6; i <= 6; i++) {
    const x = i * 110;
    const broad = `M${x}-394q-143 280 140 804l47 6q-241-559-125-824Z`;
    brush(c, broad, i % 2 ? milk : vanilla);
    const pin = `M${x + 72}-395q-131 301 132 825`;
    line(c, pin, '#aa1145', 6);
    line(c, pin, '#eb7a89', 3);
    line(c, `M${x + 89}-395q-134 301 132 825`, ifMint(i), 6);
  }
  c.fillStyle = wash(c, 0, -344, 0, 345, '#710f3938', '#fff3d625', '#fffbd1aa', '#cf224569', '#92123636');
  c.fillRect(-490, -345, 980, 720);
  spray(c, random(831), 1150, -430, -311, 864, 665, '#b32a431c', 2.2);
  c.restore();
  line(c, 'M-343-204Q-203-351 54-314Q193-302 266-243', '#fffbe2ae', 14);
  line(c, 'M-324-222Q-188-352 52-316', '#fffde6af', 5);
  line(c, pillow, plum, 8);
}
const ifMint = (i) => (i % 2 ? '#227978' : '#589a96');

function piping(c, text, y, width, h) {
  // Bake a soft rim around the shaped word. It remains a string so the
  // face can join adjacent strokes and honour the name's own accents.
  c.font = '400 195px Shrikhand, Georgia, serif';
  c.textBaseline = 'alphabetic';
  if ('letterSpacing' in c) c.letterSpacing = '4.3px';
  c.textAlign = 'left';
  const m = c.measureText(text);
  const height = max(1, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent);
  const span = max(m.width, m.actualBoundingBoxLeft + m.actualBoundingBoxRight, 1);
  const k = min(1.6, width / span),
    q = min(1.52, h / height, k * 1.3);
  const x0 = (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2;
  c.save();
  c.translate(x0 * k, y + q * (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) * 0.5);
  c.scale(k, q);
  function pipe(d, size, edge, body) {
    c.lineWidth = size;
    c.strokeStyle = edge;
    c.strokeText(text, 0, d);
    c.fillStyle = body;
    c.fillText(text, 0, d);
  }
  pipe(13, 14, '#7a1233', '#8f173b');
  pipe(8, 11, '#9c1534', '#c32c39');
  pipe(6, 7, '#ec6d40', '#efab5e');
  pipe(4, 5, '#ffe591', '#fff0bc');
  pipe(-1, 3, '#ffefbf', milk);
  c.fillStyle = wash(
    c,
    -15,
    -m.actualBoundingBoxAscent,
    -15,
    m.actualBoundingBoxDescent,
    '#fffadd',
    '#fffef2',
    '#fff5cb',
    '#ffe198',
  );
  c.fillText(text, 0, 1.4);
  // The edge is thin enough to keep the apertures open on a phone.
  c.strokeStyle = '#8c133e';
  c.lineWidth = 5.2;
  c.strokeText(text, 0, 1.4);
  c.restore();
}
function streamer(c) {
  const shape =
    'M-430-137Q-429-204-355-200C-132-177 112-177 346-201Q432-211 429-131L420 168Q417 225 342 211Q5 175-333 211Q-418 226-421 153Z';
  place(c, 0, 20, 0, 1, () => brush(c, shape, '#8a1841', plum, 10));
  brush(c, shape, satin(c, -86, -196, 38, 213), plum, 9);
  const pipingTop = 'M-377-180Q0-140 370-180';
  const pipingBottom = 'M-371 193Q0 148 373 193';
  line(c, pipingTop, peach, 6);
  line(c, pipingBottom, '#ff9c94', 5);
  c.save();
  c.setLineDash([8, 11]);
  line(c, 'M-388-164Q0-125 386-163M-390 174Q0 139 387 171', vanilla, 3);
  c.restore();
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    brush(
      c,
      'M404-163C432-79 424 111 407 184L381 159C392 55 391-21 379-145Z',
      wash(c, 368, 0, 431, 0, '#790b3f00', '#99153fab', '#ffb39f', '#f83f6c'),
    );
    line(c, 'M411-85Q428-23 407 119', '#ff9b8d', 4);
    blossom(c, 353, 82, 32, peach);
    glint(c, 316, 65, 18, vanilla);
    glint(c, 321, 115, 11, milk);
    c.restore();
  }
  const [first = '', ...last] = (words.name || '').trim().split(/\s+/);
  if (last.length) {
    piping(c, first, -76, 681, 123);
    piping(c, last.join(' '), 74, 544, 125);
  } else piping(c, first, -1, 676, 216);
}
function tie(c) {
  boxLace(c);
  oval(c, 0, 0, 41, 75, gold(c, -39, 0, 41, 0), 0, plum, 6);
  line(c, 'M-7-69C-28-40-32 32-8 66', vanilla, 5);
  line(c, 'M6-64C-16-31-16 29 7 63', '#9c3d32', 6);
  line(c, 'M15-54Q1-9 21 51', milk, 4);
  boiled(c, 20, 0, 26, candy);
  glint(c, 13, -15, 11, vanilla);
}
function boxLace(c) {
  brush(c, 'M-8 5C40-51 76 19 112 59Q92 111 61 125L-13 43Z', satin(c, -21, 39, 86, 2), plum, 5);
  brush(c, 'M-8 7Q38-47 106-44Q119-68 127-97C51-134-33-49-8 7Z', satin(c, -31, -41, 83, -32), plum, 6);
  line(c, 'M-1-22Q28-84 111-82', '#ffdd9b', 5);
}
function wrapper(c, second) {
  const dye = second ? mint : pink;
  const tint = second ? '#0f5367' : '#a91758';
  const outline =
    'M-16-13C28-171 101-243 185-256Q234-230 226-194Q299-215 320-149Q355-85 307-26Q357-1 335 78Q329 127 284 138Q301 192 250 212Q203 248 156 217Q105 264 52 163C2 117-2 64-18 19Z';
  brush(c, outline, wash(c, 0, -267, 35, 252, tint, dye, vanilla, dye, tint), plum, 7);
  c.save();
  c.clip(new Path2D(outline));
  const pleats = [
    [-257, 154, -61],
    [-192, 245, -122],
    [-67, 309, 41],
    [19, 335, -93],
    [141, 339, 25],
    [221, 297, 54],
    [247, 149, 23],
  ];
  for (let i = 0; i < pleats.length; i++) {
    const [y, x, lean] = pleats[i];
    const y0 = y * 0.26;
    const x0 = x * 0.37;
    const p = `M0 0Q${x0} ${y0 + lean} ${x + 24} ${y - 24}L${x + 33} ${y + 48}Q${x0} ${y0 + lean + 41} 0 23Z`;
    brush(c, p, wash(c, -20, -44, x, y, '#871238', i % 2 ? dye : vanilla, i % 2 ? tint : milk));
    line(c, `M-2 6Q${x0} ${y0 + lean + 23} ${x + 33} ${y + 4}`, i % 2 ? '#fff8d4a1' : tint + '99', 5);
  }
  const trim = 'M113-256C118-181 311-199 266-20Q365 76 235 105Q244 170 140 184Q96 214 53 175';
  line(c, trim, vanilla, 13);
  line(c, trim, tint, 4);
  c.restore();
  line(c, outline, plum, 6);
  for (let j = 0; j < 6; j++)
    glint(c, 169 + 126 * cos(j * 1.37), 145 * sin(j * 1.37), 8 + (j % 3) * 9, j % 2 ? milk : vanilla);
}
export function wrapped(k, low) {
  const centre = print(916, 728, k, (c) => {
    froth(c);
    streamer(c);
  });
  const left = print(734, 555, k, (c) => wrapper(c, false));
  const right = print(734, 555, k, (c) => wrapper(c, true));
  const knot = print(287, 267, k, tie);
  const r = random(72);
  const sparkle = Array.from({ length: low ? 12 : 24 }, () => [r() * TAU, r(), r(), r()]);
  return function twist(c, clock, press, still, on) {
    const turn =
      press < 0 ? 0 : still ? (on ? 0.88 : 0) : ease(press / 0.41) * (1 - ease((press - 1.14) / 1.08));
    const spring = still ? 0 : sin(press * 14.15) * turn * 0.18;
    const slow = sin(clock * 1.119);
    oval(c, 0, 364, 541, 62, '#97395224', -0.044);
    place(c, 0, slow * 10, -0.055 + slow * 0.014 + turn * 0.089 + spring * 0.113, 1, () => {
      for (const side of [-1, 1]) {
        c.save();
        c.scale(side, 1);
        const tilt = side * 0.06 + turn * side * 0.228 + 0.069 * sin(clock * 2.17 + side) + side * spring;
        place(c, 422 + turn * 28, -7 + 5 * slow, tilt, 1, () => {
          const skirt = side < 0 ? left : right;
          c.save();
          c.scale(0.73 + turn * 0.27, 0.93 - 0.23 * turn);
          skirt(c);
          c.restore();
          place(c, 22, 0, -tilt * 0.61, 0.93 + turn * 0.042, () => knot(c));
        });
        c.restore();
      }
      place(c, 0, 0, 0, 1 - 0.055 * turn, () => centre(c));
    });
    for (const [a, b, p, v] of sparkle) {
      const u = still ? 0.55 : (p + clock * 0.24) % 1;
      const pulse = 0.5 + 0.5 * cos((u - 0.5) * TAU);
      const distance = 1 + 0.32 * turn;
      const x = (505 + 148 * b) * distance * cos(a) + slow * 13;
      const y = (246 + 168 * v) * distance * sin(a) + cos(clock * 2 + v * 5) * 14;
      glint(c, x, y, max(1, (9 + 15 * p) * pulse), b > 0.5 ? milk : vanilla);
    }
  };
}
