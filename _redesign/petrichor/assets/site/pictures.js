/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the drops draw in the sand and what is cut in the turning stones. Each is picked by the words in a title, so a new post or talk brings its own.
import { mix } from './kit/shape.js';

const TAU = Math.PI * 2;
const ring = (x, y, r, from = 0, to = TAU, n = 40, tall = 1) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = mix(from, to, i / n);
    return [x + Math.cos(a) * r, y + Math.sin(a) * r * tall];
  });
const wave = (f, from, to, n = 60) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const x = mix(from, to, i / n);
    return [x, f(x)];
  });
const turned = (lines, k) =>
  lines.map((l) => l.map(([x, y]) => [x * Math.cos(k) - y * Math.sin(k), x * Math.sin(k) + y * Math.cos(k)]));
const mirror = (l) => l.map(([x, y]) => [-x, y]);
const page = [
    [0, 0.5],
    [0.3, 0.64],
    [0.62, 0.62],
    [0.92, 0.5],
    [0.92, -0.55],
    [0.62, -0.43],
    [0.3, -0.41],
    [0, -0.55],
  ],
  brace = [
    [-0.4, 0.75],
    [-0.6, 0.62],
    [-0.6, 0.18],
    [-0.82, 0],
    [-0.6, -0.18],
    [-0.6, -0.62],
    [-0.4, -0.75],
  ];

// lines in a square from -1 to 1
export const PICTURES = {
  snake: [
    [
      ...Array.from({ length: 90 }, (_, i) => {
        const a = -1.2 - (i / 89) * 14.6,
          r = 0.14 + (i / 89) * 0.68;
        return [Math.cos(a) * r, Math.sin(a) * r - 0.08];
      }),
      [-0.62, 0.74],
      [-0.3, 0.9],
    ],
    ring(-0.12, 0.92, 0.14),
    [
      [0.12, 0.94],
      [0.3, 0.94],
      [0.42, 1.04],
    ],
    [
      [0.3, 0.94],
      [0.42, 0.84],
    ],
  ],
  gem: [
    [
      [-0.5, 0.6],
      [0.5, 0.6],
      [0.92, 0.15],
      [0, -0.85],
      [-0.92, 0.15],
      [-0.5, 0.6],
    ],
    [
      [-0.92, 0.15],
      [0.92, 0.15],
    ],
    [
      [-0.36, 0.15],
      [0, -0.85],
      [0.36, 0.15],
      [0.0, 0.6],
      [-0.36, 0.15],
    ],
  ],
  book: [
    [
      [0, -0.55],
      [0, 0.5],
    ],
    page,
    mirror(page),
    ...[0.28, 0].flatMap((y) => [
      [
        [-0.66, y],
        [-0.26, y],
      ],
      [
        [0.26, y],
        [0.66, y],
      ],
    ]),
  ],
  sun: [
    ring(0, 0, 0.42),
    ...Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * TAU,
        c = Math.cos(a),
        s = Math.sin(a);
      return [
        [c * 0.62, s * 0.62],
        [c * 0.92, s * 0.92],
      ];
    }),
  ],
  braces: [
    brace,
    mirror(brace),
    [
      [-0.2, -0.32],
      [0.2, 0.32],
    ],
  ],
  curve: [
    [
      [-0.85, 0.85],
      [-0.85, -0.8],
      [0.9, -0.8],
    ],
    wave((x) => -0.35 + 0.95 * Math.exp(-((x - 0.1) ** 2) * 7) + x * 0.22, -0.7, 0.85),
  ],
  key: turned(
    [
      ring(-0.48, 0, 0.36),
      [
        [-0.12, 0],
        [0.9, 0],
      ],
      [
        [0.62, 0],
        [0.62, -0.28],
      ],
      [
        [0.86, 0],
        [0.86, -0.28],
      ],
    ],
    0.6,
  ),
  star: [
    Array.from({ length: 11 }, (_, i) => {
      const a = Math.PI / 2 + (i / 10) * TAU,
        r = i % 2 ? 0.4 : 0.95;
      return [Math.cos(a) * r, Math.sin(a) * r];
    }),
  ],
  boat: [
    [
      [-0.8, -0.3],
      [-0.5, -0.7],
      [0.5, -0.7],
      [0.8, -0.3],
      [-0.8, -0.3],
    ],
    [
      [0, -0.3],
      [0, 0.85],
      [0.62, -0.1],
      [0, -0.1],
    ],
    [
      [-0.1, 0.6],
      [-0.5, -0.1],
      [-0.1, -0.1],
    ],
  ],
  cup: [
    [
      [-0.62, 0.35],
      [-0.5, -0.6],
      [0.3, -0.6],
      [0.42, 0.35],
      [-0.62, 0.35],
    ],
    ring(0.5, -0.05, 0.28, -1.6, 1.5, 20),
    ...[-0.32, 0.1].map((x) =>
      wave((q) => q, 0.52, 0.95, 12).map(([, y]) => [x + Math.sin(y * 14) * 0.06, y]),
    ),
  ],
  leaf: turned(
    [
      ring(0, 0, 0.85, 0, TAU, 44, 0.45),
      [
        [-1.0, 0],
        [0.7, 0],
      ],
      ...[-0.4, 0, 0.4].flatMap((x) => [
        [
          [x, 0],
          [x + 0.2, 0.24],
        ],
        [
          [x, 0],
          [x + 0.2, -0.24],
        ],
      ]),
    ],
    0.7,
  ),
  fish: [
    ring(-0.1, 0, 0.66, 0, TAU, 40, 0.55),
    [
      [0.54, 0],
      [0.92, 0.34],
      [0.92, -0.34],
      [0.54, 0],
    ],
    ring(-0.42, 0.08, 0.06, 0, TAU, 5),
  ],
};
// which words ask for which picture; the first one that is still free wins
const FOR_POSTS = [
  [/python/i, 'snake'],
  [/ruby|gem\b/i, 'gem'],
  [/summer|sun|morning|day\b/i, 'sun'],
  [/librar|book|read|docs?\b|chapter|writ/i, 'book'],
  [/plot|chart|graph|data|\bsearch|fast|speed|perform|metric/i, 'curve'],
  [/code|api|java|rust|script|program|bug/i, 'braces'],
  [/secur|\bauth\b|login|encrypt|secret/i, 'key'],
  [/game|play|star|launch/i, 'star'],
  [/ship|travel|deploy|release|move|docker/i, 'boat'],
  [/coffee|tea|food|cook|home/i, 'cup'],
  [/grow|tree|green|nature|plant/i, 'leaf'],
];
const FOR_TALKS = [
  [/plugin|reload|architect|engine|module/i, 'socket'],
  [/api|defin|spec|schema|generat|tree/i, 'tree'],
  [/plot|chart|graph|metric|data|\bsearch/i, 'plot'],
];
function choose(titles, rules, all) {
  const free = new Set(all);
  return titles.map((title) => {
    const asked = rules
        .filter(([word]) => word.test(title))
        .sort((a, b) => title.search(a[0]) - title.search(b[0]))
        .map((r) => r[1]),
      spare = [...free],
      sum = [...title].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7),
      it = asked.find((k) => free.has(k)) ?? spare[sum % spare.length] ?? all[sum % all.length];
    free.delete(it);
    return it;
  });
}
export const forPosts = (titles) => choose(titles, FOR_POSTS, Object.keys(PICTURES));
export const forTalks = (titles) => choose(titles, FOR_TALKS, ['socket', 'tree', 'plot']);
