/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One complete carousel horse on a transparent sheet. The horse is wood,
// with a bright edge on every cut. The pole moves the whole carving.
import { brush, line, oval, paper, wash, bloom, TAU, sin, cos } from './paintbox.js';

const COATS = [
  // light on the flank, belly, edge in shadow, mane, ridge, silk, velvet
  ['#fffbdf', '#eec798', '#ae624a', '#612634', '#ea7146', '#ff4c5a', '#701842'],
  ['#706698', '#302c5d', '#241537', '#141328', '#6576b5', '#28c1ca', '#194174'],
  ['#ffd993', '#c55c36', '#6e2331', '#713334', '#ffa648', '#1494b7', '#302262'],
  ['#f4f8ec', '#809cc2', '#35496f', '#183160', '#80d8e0', '#c63a60', '#641740'],
];
const INK = '#34152d',
  GILT = '#ffc851',
  FLASH = '#fff1af',
  COPPER = '#9a482d';
const W = 410,
  H = 286;
export const HORSE = { w: W, h: H, cx: 228, cy: 145 };

function pens(c, kind) {
  const [top, body, belly, hair, crest, silk, velvet] = COATS[kind % COATS.length];
  const b = (path, fill, edge = INK, n = 1.8) => brush(c, path, fill, edge, n);
  const edge = (path, ink = FLASH, n = 1) => line(c, path, ink, n);
  const gem = (x, y, r, colour = silk) => {
    oval(c, x, y, r, r, bloom(c, x - r * 0.4, y - r * 0.6, r * 1.7, FLASH, GILT, COPPER), 0, INK, 0.85);
    oval(c, x, y, 0.58 * r, 0.58 * r, colour, 0, velvet, 0.9);
    oval(c, x - 0.17 * r, y - 0.23 * r, 0.19 * r, 0.19 * r, FLASH);
  };
  const gilt = (a, z) => wash(c, 0, a, 0, z, FLASH, GILT, '#d96626', '#ffdc6a', COPPER);
  return { c, top, body, belly, hair, crest, silk, velvet, b, edge, gem, gilt };
}

// The two far legs, in the shadow of the saddle cloth. Hooves have brass shoes.
function farLegs({ body, belly, b, edge }) {
  b(
    'M-55 2Q-79 23 -52 52L-71 86Q-73 91 -57 102L-47 99L-34 111L-38 122L-58 113Q-66 107 -83 99C-98 91 -94 88 -88 72L-80 56Q-112 28 -99 6Z',
    belly,
  );
  b('M-51 97L-47 94L-37 101L-29 116L-36 124L-56 110Z', INK);
  edge('M-34 107L-29 116L-36 124L-40 122', GILT, 2.8);
  b('M32 17Q33 32 44 46L65 61Q75 66 69 71L45 88L51 103L60 104L88 79Q97 70 91 59Q80 48 75 13Z', belly);
  b('M46 87L40 90L40 106L50 117L65 112L57 91Z', INK);
  edge('M42 108L50 117L65 112', GILT, 2.8);
  edge('M67 87L86 68L83 59', body, 2);
}

// The tail streams out behind the croup, painted in nested curls.
function tail({ c, hair, crest, b, edge }) {
  b(
    'M-93 -23C-145 -57 -140 10 -183 19C-163 23 -151 21 -141 7C-157 49 -190 23 -218 65Q-194 56 -179 64Q-183 73 -200 72C-169 85 -144 57 -131 50C-107 31 -125 18 -88 4Z',
    wash(c, -126, -30, -160, 98, hair, crest, hair),
  );
  b(
    'M-98 -14C-134 -27 -116 18 -152 41C-166 51 -194 43 -210 61C-183 53 -166 72 -141 51C-113 31 -127 -6 -94 1Z',
    hair,
    hair,
  );
  edge('M-105 -19C-134 -28 -135 5 -155 13M-116 26Q-148 53 -167 65M-135 39Q-149 52 -175 54', crest, 3);
  edge('M-120 -26C-143 -24 -138 16 -184 19M-129 12Q-137 36 -160 41M-191 52L-202 55', FLASH, 1.4);
}

// Bent hind leg. The stifle and hock lead the viewer to the lower curl of the tail.
function hindLeg({ c, top, body, belly, hair, velvet, b, edge, gilt }) {
  b(
    'M-104 -7Q-129 11 -139 44Q-143 52 -152 57L-180 82L-177 92L-166 95L-138 73Q-125 70 -122 60L-99 47Q-67 57 -49 25Z',
    wash(c, -111, 20, -135, 89, belly, body, top, body, belly),
  );
  b('M-167 91L-170 83L-181 78L-194 85L-192 101L-177 103Z', wash(c, -195, 80, -174, 105, velvet, INK, hair));
  edge('M-193 86L-192 101L-182 103', GILT, 3);
  edge('M-158 81L-135 63Q-127 59 -124 49', top, 3.3);
  b('M-163 68L-151 81L-158 89L-172 76Z', gilt(65, 87), COPPER, 1);
}

// The barrel, neck, head and far ear are one carving.
function neck({ c, top, body, belly, b, edge }) {
  b('M76 -98Q72 -113 84 -128L87 -111L95 -102Z', wash(c, 71, -124, 88, -103, body, belly));
  b(
    'M-105 27C-130 10 -112 -33 -79 -35Q-51 -39 -27 -29C15 -17 23 -70 61 -97C74 -107 87 -106 100 -105L116 -131Q118 -116 111 -103Q127 -94 130 -84L156 -61Q165 -57 158 -42L152 -35Q144 -32 139 -37L118 -45Q101 -42 93 -54C78 -38 106 3 72 30Q51 53 19 42C-2 40 -31 54 -56 41Q-68 37 -79 27Q-100 40 -105 27Z',
    wash(c, 26, -68, 30, 45, top, body, top, body, belly),
  );
  b(
    'M-102 7C-110 -17 -94 -36 -64 -26Q-99 -26 -102 7M21 -2C27 -41 55 -95 88 -98Q52 -85 21 -2M108 -100L125 -85L133 -68Q120 -89 108 -90Z',
    top,
    null,
  );
  b(
    'M-67 10Q-90 47 -108 22Q-113 17 -110 1Q-96 35 -67 10M90 -50C65 -39 91 -13 69 11C80 -18 56 -47 90 -50M-32 30Q-15 46 42 31Q1 49 -32 30',
    belly,
    null,
  );
  edge('M-100 -18Q-88 -29 -66 -28M97 -91L105 -104L115 -121', FLASH, 2);
}

// Ribbons of mane lift in the direction of the music.
function mane({ c, belly, hair, crest, b, edge }) {
  b(
    'M105 -101Q94 -115 80 -109C49 -126 39 -98 13 -101Q23 -89 39 -91C23 -74 7 -97 -10 -73Q4 -72 9 -68Q-14 -58 -27 -65Q-25 -53 -9 -52Q-19 -42 -36 -44C-20 -31 8 -31 23 -45Q26 -34 16 -27C39 -25 47 -39 47 -52Q55 -40 54 -26C70 -37 67 -56 63 -66Q75 -56 75 -49C76 -54 82 -62 81 -72Q91 -58 101 -56Q86 -84 105 -101Z',
    wash(c, 0, -102, 18, -28, hair, crest, hair),
  );
  edge(
    'M85 -105C53 -113 55 -89 31 -82Q63 -84 71 -95M50 -78Q30 -66 0 -75M32 -64Q14 -43 -16 -43M57 -68Q58 -38 37 -32',
    hair,
    4,
  );
  edge(
    'M101 -102Q92 -108 81 -104M68 -106Q57 -106 45 -93M60 -87Q38 -69 19 -69M69 -75Q53 -71 38 -50M32 -58Q20 -48 10 -46',
    FLASH,
    1.3,
  );
  b('M102 -102Q108 -112 110 -117Q112 -110 107 -99', belly, null);
}

// Muzzle, eye, leather cheekpiece and bridle.
function face({ c, belly, hair, velvet, b, edge, gem }) {
  b('M138 -66Q160 -51 153 -43Q149 -35 141 -39Q131 -45 132 -50Z', belly, null);
  oval(c, 148, -53, 5.4, 2.9, INK, 0.31);
  edge('M154 -43Q142 -43 139 -48', INK, 1.65);
  b('M105 -84Q114 -96 122 -82Q114 -75 105 -84Z', '#fff8e7', hair, 1.3);
  oval(c, 114, -84, 4.5, 4.9, INK);
  oval(c, 115, -86, 1.65, 1.65, '#ffffff');
  edge('M103 -87Q109 -99 121 -90', belly, 1.8);
  for (const path of ['M121 -45L135 -75', 'M98 -91L128 -48', 'M77 -96Q99 -97 106 -77']) {
    edge(path, INK, 6.2);
    edge(path, velvet, 4.7);
    edge(path, GILT, 1.2);
  }
  gem(97, -91, 6.8);
  gem(128, -51, 5.5);
}

// Foreleg at the top of its stride, with a faceted knee and gold cuff.
function foreLeg({ c, top, body, belly, b, edge, gilt }) {
  b(
    'M61 0Q72 22 112 -3Q128 -14 137 8L157 39Q162 52 151 54L137 48L116 19Q77 48 57 40Q35 32 40 9',
    wash(c, 92, 2, 96, 43, top, body, belly),
    INK,
    1.7,
  );
  b('M149 44L159 41L173 51L173 70L160 72L144 53Z', wash(c, 147, 42, 161, 69, belly, INK));
  edge('M172 52L173 69L164 71', GILT, 3);
  edge('M80 18Q104 14 117 4Q122 1 126 7L144 30', top, 3.1);
  b('M135 39L150 30L156 40L142 48Z', gilt(31, 49), COPPER, 1);
}

// Silk barding, collar, saddle and stirrup.
function silkCloth({ c, hair, crest, silk, velvet, b, edge, gem }) {
  const cloth = wash(c, -41, -32, -40, 35, silk, velvet, silk, velvet);
  b('M-79 -30Q-36 -20 25 -34L18 17L2 31L-17 20L-33 39L-55 22L-65 25Z', cloth, COPPER, 4);
  edge('M-76 -30L-64 24L-55 20L-33 37L-17 18L2 29L18 17L24 -33', GILT, 2.6);
  b('M-66 -19L12 -22L7 11L-30 25L-58 4Z', velvet, FLASH, 1.6);
  for (const x of [-52, -32, -12]) gem(x, 1 - Math.abs(x + 32) * 0.24, x === -32 ? 12 : 7, crest);
  b(
    'M-71 -46Q-64 -40 -63 -35C-35 -30 -18 -28 1 -37Q4 -46 12 -47Q24 -50 27 -37C15 -31 26 -16 7 -15L-68 -13Q-88 -27 -71 -46Z',
    wash(c, -46, -48, -42, -13, hair, silk, velvet, INK),
    INK,
    1.7,
  );
  edge('M-69 -40Q-59 -25 -8 -31Q7 -32 9 -41M-69 -18L2 -20', GILT, 2.1);
  edge('M-18 -23L-13 31', hair, 5);
  edge('M-18 -23L-13 31', GILT, 1.2);
  edge('M-13 24Q-4 32 -3 43H-23Q-24 37 -13 24Z', COPPER, 4.5);
  edge('M-13 24Q-4 32 -3 42H-23Q-24 37 -13 24Z', FLASH, 2.1);
  const collar = 'M27 -32Q45 0 88 0';
  edge(collar, INK, 16);
  edge(collar, GILT, 14);
  edge(collar, velvet, 10);
  for (const [x, y] of [
    [33, -24],
    [43, -14],
    [55, -7],
    [70, -3],
    [84, 0],
  ])
    gem(x, y, 5);
  edge('M21 -38C50 -24 109 -15 128 -49', INK, 3.9);
  edge('M21 -38C50 -24 109 -15 128 -49', GILT, 1.3);
}

// Brass rosette with a different coloured enamel eye on each horse.
function brooch({ c, velvet, gem }) {
  for (let i = 0; i < 8; i++) {
    const a = (TAU * i) / 8;
    oval(c, -88 + 8 * cos(a), -6 + 8 * sin(a), 4, 2.6, GILT, a, COPPER, 0.7);
  }
  gem(-88, -6, 7, velvet);
}

export function horse(kind, sharp) {
  return paper(
    W,
    H,
    (c) => {
      c.translate(HORSE.cx, HORSE.cy);
      const p = pens(c, kind);
      farLegs(p);
      tail(p);
      hindLeg(p);
      neck(p);
      mane(p);
      face(p);
      foreLeg(p);
      silkCloth(p);
      brooch(p);
    },
    sharp,
  );
}

// The edge of a carousel is almost head-on. These short views complete
// the round profile of the wood as a horse comes to meet the viewer.
function legs({ c, b, edge, belly, body, top, gilt }) {
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    b('M15 4Q41 14 29 56L26 68L33 110L18 112L9 65L4 31Z', wash(c, 1, 45, 35, 45, belly, body, top, belly));
    b('M17 106L35 104L39 121L17 122Z', INK);
    edge('M18 121L39 121', GILT, 3.3);
    b('M14 95L32 92L34 105L16 107Z', gilt(94, 107), COPPER, 1);
    c.restore();
  }
}

function breast({ c, b, edge, gem, hair, velvet, silk, crest }) {
  edge('M-36 -33Q-53 -14 -36 25M36 -33Q53 -10 36 25', GILT, 3.8);
  b('M-42 -40Q0 -24 42 -40Q46 -2 34 27L0 7L-41 23Z', silk, hair, 1.6);
  b('M-35 -24Q-29 39 0 45Q31 39 35 -24C11 2 -12 2 -35 -24Z', velvet, GILT, 3.4);
  edge('M-29 -10Q0 36 27 -11', GILT, 2.5);
  for (const x of [-22, -12, 0, 12, 22]) gem(x, 31 - 0.051 * x * x, x ? 4 : 7, crest);
}

function forelock({ c, b, edge, gem, hair, crest, top, body, belly, velvet }) {
  b('M-20 -85Q-50 -89 -28 -133L-12 -106L16 -106L32 -131Q42 -93 21 -85Z', body);
  b(
    'M-26 -82Q0 -123 27 -82L14 -41Q0 -26 -16 -41Z',
    wash(c, -24, -70, 22, -70, belly, body, top, body, belly),
  );
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    b('M10 -80Q21 -90 23 -81Q18 -67 10 -80Z', INK, FLASH, 1.3);
    oval(c, 15, -80, 1.8, 1.8, '#fff');
    edge('M23 -69L14 -49', velvet, 7);
    edge('M23 -69L14 -49', GILT, 2);
    gem(21, -68, 5);
    c.restore();
  }
  b('M-15 -51Q0 -57 15 -51Q26 -35 0 -34Q-26 -34 -15 -51Z', belly);
  oval(c, -10, -43, 3.7, 2.5, hair, 0.4);
  oval(c, 10, -43, 3.7, 2.5, hair, -0.4);
  edge('M-16 -53Q0 -51 16 -53', velvet, 7);
  edge('M-14 -53H14', GILT, 2.35);
  b(
    'M-27 -95Q-15 -128 15 -108C20 -103 22 -100 39 -106Q35 -87 13 -88Q8 -72 -10 -71L-6 -88Q-14 -82 -20 -91Z',
    wash(c, 0, -112, 0, -77, crest, hair),
  );
  edge('M-21 -99Q-9 -110 8 -103Q20 -95 28 -100M4 -91L-4 -81', FLASH, 1.55);
}

function back({ c, b, edge, gem, hair, crest, body, velvet }) {
  b('M-15 -90L-25 -130L-8 -111H13L26 -131L18 -90Z', body);
  b('M-18 -86Q-34 -110 -7 -109Q21 -122 24 -90Q17 -57 5 -47L-12 -55Z', hair);
  edge('M-14 -103Q7 -97 -7 -49M2 -105Q20 -98 11 -67', crest, 4);
  edge('M-36 -32Q0 -41 36 -32', velvet, 15);
  edge('M-35 -32Q0 -39 35 -32', GILT, 3);
  b(
    'M-10 -3Q-28 0 -31 39C-20 90 -50 51 -46 100C-35 86 -25 93 -13 75C-18 87 -7 107 -20 115Q21 105 24 68C36 37 29 10 10 -3Z',
    wash(c, -31, 0, 27, 104, hair, crest, hair),
  );
  edge('M-6 4Q-22 12 -20 46T-39 80M7 13Q24 48 7 80', hair, 5);
  edge('M-14 2Q-27 19 -23 33M17 9Q29 34 24 46M5 67Q1 89 -8 98', FLASH, 1.6);
  gem(0, -4, 9, velvet);
}

export function endView(kind, front, sharp) {
  return paper(
    120,
    H,
    (c) => {
      c.translate(60, HORSE.cy);
      const p = pens(c, kind);
      legs(p);
      p.b(
        'M-22 -87Q-10 -114 21 -87C24 -29 54 -17 35 20Q15 53 -15 43Q-54 17 -32 -30Z',
        wash(c, -38, 0, 35, 0, p.belly, p.body, p.top, p.body, p.belly),
      );
      if (front) {
        breast(p);
        forelock(p);
      } else back(p);
    },
    sharp,
  );
}
