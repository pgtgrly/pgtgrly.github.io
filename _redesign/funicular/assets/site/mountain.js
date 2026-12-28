/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A plate of the sunlit face and the blue face, both cut from the same ridge.
import { random, line, brush, wash, paper, min, max } from './paintbox.js';
import { bank, dry, polygon, pen } from './press.js';

const SNOW = '#fff1cb',
  ICE = '#a0d7cb',
  SLATE = '#236481',
  BLUE = '#134566',
  LIP = '#609faf';
const LEFT =
  'M0 0L-11 8L-25 10L-48 37L-54 60L-73 64L-95 106L-132 134L-143 158L-173 161L-185 196L-209 204L-214 215L-257 232L-270 251L-289 254L-333 294L-352 296L-373 289L-402 316L-414 311L-467 354L-523 364L-556 398L-657 444';
const RIGHT =
  'L652 445L563 399L529 395L488 347L471 354L427 316L398 313L374 285L363 293L326 247L313 245L305 231L280 241L265 222L247 215L204 169L182 177L171 151L145 143L132 107L110 94L83 50L66 47L55 25L36 23L19 4Z';
const SPINE = 'L14 19L23 52L12 64L56 140L61 170L87 201L104 257L151 305L175 391L262 450';
function cut(c) {
  const shape = new Path2D(LEFT + RIGHT);
  brush(c, shape, SNOW);
  c.save();
  c.clip(shape);
  const shade = new Path2D('M0 0' + SPINE + 'L750 485L640 -20Z');
  brush(c, shade, wash(c, 0, 0, 0, 440, SLATE, BLUE, '#144b61'));
  // Inset snowfields step down the sunward buttresses.
  const light = [
    [
      '#488b9f',
      'M-19 17L-44 83L-36 68L-90 155L-103 151L-117 179L-191 219L-170 212L-273 269L-225 232L-251 238L-200 201L-156 191L-143 162L-87 129L-86 106Z',
    ],
    [
      ICE,
      'M-5 12L-5 30L-17 55L-12 59L-53 143L-116 209L-68 184L-176 283L-147 268L-258 346L-360 353L-233 281L-204 257L-179 255L-66 142Z',
    ],
    [SLATE, 'M-7 43L-29 118L-46 155L-55 147L-101 210L-113 207L-129 222L-71 151L-58 131L-34 112L-31 94Z'],
    [
      BLUE,
      'M-77 85L-110 151L-126 144L-162 188L-137 171L-161 215L-210 224L-263 266L-324 290L-278 251L-207 201L-174 155L-109 119Z',
    ],
    [
      LIP,
      'M4 39L14 65L9 85L57 150L56 191L115 267L128 309L76 275L41 212L40 225L-26 157L-32 125L-15 133L-17 113Z',
    ],
    [SLATE, 'M-3 104L9 124L4 148L34 204L28 201L48 256L9 218L-9 181L-21 161Z'],
    [LIP, 'M-37 178L-91 291L-109 280L-135 307L-154 305L-216 352L-319 382L-241 336L-159 290Z'],
    [BLUE, 'M-35 192L-55 260L-83 277L-71 249L-96 274L-57 217Z'],
    [SLATE, 'M-355 281L-312 331L-344 310L-389 352L-506 388L-424 335L-380 287Z'],
    [LIP, 'M-242 227L-296 302L-276 293L-301 319L-322 312L-362 360L-463 403L-365 328L-354 314L-325 297Z'],
  ];
  for (const [ink, path] of light) brush(c, path, ink);
  // Deep chimneys on the north face and the knife edges between them.
  for (const p of [
    'M5 3L38 33L53 78L44 74L94 155L111 236L72 176L72 149L34 93Z',
    'M53 48L85 67L142 150L154 192L215 274L139 223L96 141Z',
    'M96 160L166 250L166 274L249 367L130 285Z',
    'M183 168L249 206L330 370L280 309L265 315L242 256Z',
    'M58 218L129 315L101 271L159 299L213 412L114 349Z',
  ])
    brush(c, p, '#0d3859');
  for (const p of [
    'M0 0L39 23L48 47L88 71L119 121L130 122L195 200L173 155L127 84L89 34L28 0Z',
    'M23 27L30 58L18 68L64 127L45 84L40 54Z',
    'M72 79L165 219L154 181L208 255L200 224L131 144L101 111L101 117Z',
    'M184 166L224 240L222 214L282 274L265 245L318 290L290 240L226 176Z',
    'M277 213L339 304L325 265L427 369L407 333L452 352L423 277Z',
    'M13 150L45 185L51 214L74 252L101 282L76 235L69 201Z',
    'M87 196L132 250L118 211L142 235L165 278L124 252Z',
    'M-379 270L-335 299L-318 288L-353 326L-353 302L-432 367L-418 330Z',
  ])
    brush(c, p, ICE);
  brush(
    c,
    'M-124 329L-70 305L-22 233L-5 270L13 251L78 316L66 281L112 346L82 334L112 388L10 347L-50 324L-118 360L-191 356Z',
    SLATE,
  );
  brush(c, 'M-48 306L-21 239L-19 264L-2 272L-2 259L26 308L8 299L-29 280Z', LIP);
  brush(c, 'M-134 161L-179 198L-157 170L-111 134Z', SNOW);
  chisels(c);
  dry(c, shape, [-523, 0, 1100, 396], 6173, 6100, '#183c621c', -8, 12);
  dry(c, shade, [0, 15, 460, 410], 457, 2850, '#9dcdd632', 8, 15);
  c.restore();
}

function chisels(c) {
  const r = random(611);
  for (let i = 0; i < 178; i++) {
    const y = 24 + r() * 352,
      v = i % 2 ? 1 : -1,
      x = y * (0.05 + r() * 1.36) * v;
    const z = 1.8 + r() ** 2 * 24;
    const ink = v > 0 ? (r() < 0.5 ? '#0334507c' : '#8cbfc97a') : r() < 0.63 ? '#23537255' : '#fff9d6d2';
    for (let j = 0, n = r() * 7; j < n; j++) {
      const xx = x + j * 2.6,
        yy = y + r() * z * 0.42;
      polygon(c, ink, [
        xx,
        yy,
        xx + v * z * 0.38,
        yy + z * 0.73,
        xx + v * z,
        yy + z * 1.35,
        xx + v * z * 0.65,
        yy + z * 0.65,
      ]);
    }
  }
  const h = new Path2D();
  for (let i = 0; i < 55; i++) {
    const y = 14 + r() * 280,
      x = y * (0.16 + r() * 0.92);
    const w = 9 + r() * 14;
    for (let j = 0; j < r() * 9; j++) {
      h.moveTo(x + j * 3, y + j * 0.7);
      h.lineTo(x + j * 3 + w, y + j * 0.7 + w * 1.9);
    }
  }
  line(c, h, '#b5d5ca55', 0.78);
}

function pass(c, r, base, n, span, shadow) {
  const start = -930;
  let x = start,
    y = base;
  for (let i = 1; i <= n; i++) {
    const next = start + (1860 * i) / n,
      top = base - r() * span;
    const peak = (x + next) / 2 + (next - x) * 0.21 * (r() - 0.5);
    const rise = peak - x;
    polygon(c, shadow, [x - 20, y + 15, peak, top, next + 39, base + 13, next + 39, 450, x - 20, 450]);
    polygon(c, ICE, [
      x - 12,
      y + 8,
      peak,
      top,
      peak - rise * 0.24,
      top + 22,
      peak + 6,
      top + 17,
      peak - rise * 0.18,
      top + 39,
      x + 24,
      base,
    ]);
    polygon(c, SNOW, [
      x - 13,
      y + 8,
      peak - 12,
      top + 5,
      peak,
      top,
      peak + 23,
      top + 13,
      peak + 10,
      top + 11,
      peak + 14,
      top + 20,
      peak - 7,
      top + 12,
      peak - 14,
      top + 19,
      peak - 12,
      top + 13,
    ]);
    pen(c, shadow, 0.85, x, y, peak - 13, top + 16);
    x = next;
  }
}
export function mountains() {
  const w = 1840,
    h = 454;
  const steel = paper(
    w,
    h,
    (c) => {
      c.translate(920, 2);
      pass(c, random(955), 291, 19, 138, '#7eb4b6');
      pass(c, random(998), 347, 14, 161, '#48909c');
      cut(c);
      pass(c, random(498), 428, 15, 87, '#327283');
      c.fillStyle = wash(c, 0, 315, 0, 453, '#38879600', '#469296c1');
      c.fillRect(-921, 315, 1842, 144);
    },
    1.25 * bank,
  );
  return (c, x, y, w0, h0, mirror) => {
    const wide = max(min(w0 * 3, 4.15 * h0), w0 * 2.05);
    c.save();
    c.translate(x, y);
    if (mirror) c.scale(-1, 1);
    c.drawImage(steel, -wide / 2, 0, wide, h0);
    c.restore();
  };
}
