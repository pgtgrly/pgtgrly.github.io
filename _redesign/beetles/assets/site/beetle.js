/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A jewel scarab in dorsal view. The elytra swing forward first, uncovering the living wing below.
import { wash, bloom, brush, line, oval, sin, cos, place } from './paintbox.js';
import { inlay } from './inlay.js';
import { piece, cases, sheen, flecks, enamel, dark, gold, light, gilt, metals } from './chitin.js';
import { legs, antenna } from './limbs.js';
import { membraneAt } from './wing.js';
const sides = [-1, 1];

function body(c) {
  const shell = 'M0 -104Q86 -90 87 31C89 104 50 153 0 154C-50 153 -89 104 -87 31Q-86 -90 0 -104Z';
  brush(c, shell, wash(c, 0, -100, 0, 153, '#341830', '#110e1e', '#562d33'), dark, 5);
  c.save();
  c.clip(new Path2D(shell));
  for (let i = 0; i < 9; i++) {
    const y = i * 23 - 48;
    const band =
      'M-96 ' +
      (y - 30) +
      ' Q-7 ' +
      (y - 4) +
      ' 96 ' +
      (y - 30) +
      'L96 ' +
      y +
      ' Q0 ' +
      (y + 38) +
      ' -96 ' +
      y +
      'Z';
    brush(
      c,
      band,
      wash(
        c,
        -89,
        y - 26,
        90,
        y + 20,
        '#13182b',
        '#514032',
        '#27625a',
        '#131633',
        '#622d4e',
        '#131833',
        '#882c26',
      ),
      dark,
      3,
    );
    line(c, band, gold(c, -90, y, 70, y + 18), 1.05);
    for (const side of sides) {
      const x = (74 - i * i * 0.48) * side;
      oval(c, x, y + 2, 3, 4.7, '#131128', side * 0.3, gilt, 0.85);
    }
  }
  c.fillStyle = bloom(c, -15, -6, 97, '#82bbbe47', '#25113315', '#150d22ae');
  c.fillRect(-93, -77, 186, 255);
  flecks(c, -90, -76, 182, 229, 8220, 720);
  c.restore();
}
const abdomen = piece(-94, -115, 188, 278, body, 1.73);
const eyes = piece(-15, -24, 30, 52, (c) => {
  oval(c, 0, 0, 12, 18, bloom(c, -3, -8, 22, '#94ddfb', '#14273d', '#050a19', '#472a46'), 0, '#10091c', 3);
  c.save();
  c.clip();
  for (let j = -9; j <= 10; j++)
    for (let i = -6; i <= 6; i++) {
      const x = (i + (j % 2) * 0.5) * 2.4,
        y = j * 2.2;
      oval(c, x, y, 1.1, 1.1, null, 0, '#e7fcff4f', 0.44);
    }
  c.restore();
  oval(c, -3.6, -8.3, 2.6, 6, '#e2fffccc', 0.45);
  oval(c, 1.3, -10.4, 1.3, 1.5, '#f6fffba6');
});
function breast(c, name) {
  const plates = [
    [
      'M-46 -144Q-54 -157 -37 -166Q-32 -165 -30 -170L-16 -172Q0 -165 16 -172L30 -170Q32 -165 37 -166Q54 -157 46 -144L52 -123Q49 -96 0 -97Q-49 -96 -52 -123Z',
      -136,
      49,
    ],
    [
      'M-84 -58Q-74 -111 -57 -128Q-44 -117 -22 -120Q0 -125 22 -120Q44 -117 57 -128Q74 -111 84 -58Q50 -62 32 -54Q0 -47 -32 -54Q-50 -62 -84 -58Z',
      -80,
      73,
    ],
  ];
  for (const side of sides) {
    c.save();
    c.scale(side, 1);
    brush(
      c,
      'M6 -160Q9 -181 20 -179L14 -174Q20 -176 30 -175Q45 -172 38 -161Z',
      gold(c, 20, -181, 11, -160),
      dark,
      2.2,
    );
    c.restore();
  }
  for (const [path, y, r] of plates) enamel(c, path, name, 0, y, r);
  for (const side of sides) {
    c.save();
    c.scale(side, 1);
    line(c, 'M1 -169C24 -158 38 -173 39 -147Q40 -130 31 -128', '#dcda98', 1.25);
    line(c, 'M6 -166Q15 -144 40 -138M20 -126Q12 -131 9 -142', '#0f1d328c', 1.76);
    place(c, 46, -138, 0.31, 1, () => eyes(c));
    line(c, 'M10 -58Q40 -67 77 -64Q76 -83 58 -116', '#f3d577bd', 1.53);
    line(c, 'M14 -113Q48 -97 66 -100', '#fcffd9ba', 1.25);
    line(c, 'M14 -111Q48 -95 66 -98', '#0e132881', 1.25);
    for (let i = 0; i < 7; i++)
      oval(c, 60 + i * 2.1, -110 + i * 6.54, 1.5, 2.4, i % 2 ? light : '#562641', -0.46);
    c.restore();
  }
  line(c, 'M-37 -91C-31 -114 10 -117 40 -97', '#fcffeba6', 2);
  oval(c, -16, -101, 14, 5, '#fbffe582', -0.135);
  oval(c, -20, -102, 5.4, 2.1, '#f8ffeffa', -0.18);
  line(c, 'M-42 -57Q1 -47 42 -57', '#231221', 3.5);
}
function head(name) {
  return piece(-91, -186, 182, 147, (c) => breast(c, name));
}
const heads = {},
  reflections = {};
function reflected(name) {
  return piece(
    -135,
    -193,
    270,
    393,
    (c) => {
      const p = '#' + metals[name][5];
      c.fillStyle = bloom(c, 0, 2, 134, p + '50', p + '00');
      c.fillRect(-134, -144, 268, 288);
      c.scale(1, 1.5);
      c.fillStyle = bloom(c, 0, 2, 124, '#07030bb5', '#08040bca', '#13020a00');
      c.fillRect(-128, -120, 256, 256);
    },
    0.7,
  );
}
const scutellum = piece(-23, -58, 46, 41, (c) => {
  brush(c, 'M-19 -52Q0 -50 19 -52Q14 -35 0 -24Q-14 -35 -19 -52Z', gold(c, -16, -38, 20, -46), dark, 1.55);
  brush(
    c,
    'M-14 -48Q1 -46 14 -48Q8 -38 0 -30Q-9 -38 -14 -48Z',
    bloom(c, -3, -45, 23, '#c0d876', '#146253', '#301b38'),
  );
});
export const prepare = (name) => {
  cases(name);
  heads[name] ??= head(name);
  reflections[name] ??= reflected(name);
};
function shadow(c, name, fly) {
  c.save();
  c.translate(9 + fly * 14, 17 + 18 * fly);
  c.globalAlpha *= 1 - fly * 0.42;
  reflections[name](c);
  c.restore();
}
function back(c, name, t, d, open, flight, reduced, foil) {
  const side = d === -1;
  c.save();
  c.scale(d, 1);
  membraneAt(c, open, t * 2.31, flight);
  c.translate(38, -46);
  c.rotate(-open * (1.46 + 0.015 * sin(t * 1.31)));
  c.scale(1 - open * 0.125, 1);
  c.translate(-38, 46);
  cases(name)(c);
  if (foil) {
    c.save();
    c.globalAlpha *= foil;
    cases('ruby')(c);
    c.restore();
  }
  if (!reduced) sheen(c, t + (side ? 0.5 : -0.3), 0.69);
  c.restore();
}
// Each side turns about an independent hinge. Small specimens use a resting portrait.
export function insect(
  c,
  name,
  t,
  {
    open = 0,
    flight = 0,
    gait = 0.18,
    stag = false,
    bite = 0,
    app = null,
    swell = 0,
    small = false,
    foil = 0,
  } = {},
) {
  prepare(name);
  if (!small) shadow(c, name, flight);
  for (const d of sides) {
    c.save();
    c.scale(d, 1);
    legs(c, t * 1.48 + d * 0.19, d, gait, open);
    antenna(c, t * 1.4, d, stag, bite);
    c.restore();
  }
  abdomen(c);
  for (const d of sides) back(c, name, t, d, open, flight, small, foil);
  heads[name](c);
  if (foil) {
    c.save();
    c.globalAlpha *= foil;
    (heads.ruby ??= head('ruby'))(c);
    c.restore();
  }
  scutellum(c);
  if (app) inlay(c, app, 59, t, swell, open);
  if (!small) {
    const a = t * 0.87;
    oval(c, -27 + 12 * cos(a), -98 + 1.4 * sin(a), 4.8, 1.52, '#fffcd8be', -0.28);
  }
}
const stills = {};
export function portrait(name) {
  return (stills[name] ??= piece(-221, -236, 442, 455, (c) => insect(c, name, 2.21, { small: true }), 0.72));
}
export function pin(c, name) {
  portrait(name)(c);
}
