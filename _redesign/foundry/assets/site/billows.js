/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A hot billet on the dipping hook. Two faces on one reusable sheet,
// before and after quenching. The app mould and its letter slugs are
// the only things that need to be redrawn when a fresh job arrives.
import { draw } from './marks.js';
import { tilesFor } from './words.js';
import { min, max, abs, sin, cos, PI, ease, random, place, brush, line, oval, wash } from './paintbox.js';
import {
  coal,
  slab,
  steel,
  cold,
  arc,
  brass,
  orange,
  coals,
  flame,
  nickel,
  copper,
  iron,
  band,
  returnLip,
  plate,
  bolt,
  studs,
  strip,
  halo,
  grime,
  spoke,
  teeth,
  joint,
  scribes,
  sparker,
} from './shop.js';
import { crew } from './smiths.js';

const glazes = {
  pop: ['#fff6af', orange, '#9b170a', '#61120d'],
  attract: ['#ffd39b', '#f52f2c', '#9e0939', '#530832'],
  orbit: ['#e3d8ff', '#a955e5', '#501996', '#1a195c'],
  pour: ['#88eabb', '#15a2af', '#155777', '#142e46'],
};
function slag(c, app, cooled) {
  const colors = glazes[app?.motion] || glazes.pop;
  plate(c, -188, -181, 375, 369, iron(c, -138, -161, 274, 184), coal, 7, 31);
  plate(
    c,
    -188,
    -187,
    375,
    364,
    cooled ? nickel(c, -182, -160, 304, 313) : copper(c, -172, -142, 306, 255),
    coal,
    6,
    32,
  );
  const ground = cooled
    ? wash(c, -134, -166, 79, 132, steel, slab, '#212d3f', '#172536', '#16565f')
    : wash(c, -156, -162, 109, 165, ...colors);
  plate(c, -168, -173, 336, 336, ground, coal, 6, 21);
  grime(c, -169, -161, 338, 311, 55);
  const strike = (x, y, r, ink) => {
    c.fillStyle = ink;
    draw(c, app, x, y, r);
  };
  strike(4, 11, 321, coal);
  strike(1, 8, 317, cooled ? steel : colors[3]);
  strike(0, 1, 321, cooled ? cold : colors[1]);
  strike(0, -5, 319, coal);
  strike(0, -9, 317, cooled ? arc : '#fff096');
  strike(
    0,
    -14,
    306,
    wash(
      c,
      -72,
      -139,
      32,
      147,
      ...(cooled ? [arc, cold, arc, '#88a6b0', '#bdfff4'] : [flame, '#fffed4', '#ffcf54', flame, '#ffbc37']),
    ),
  );
  for (const j of [-1, 1]) studs(c, -144, 143 * j - 5, 288, 0, 2, 11);
}
function block(c, tile) {
  const hot = tile.late;
  plate(c, -71, -61, 142, 130, iron(c, -66, -58, 124, 130), coal, 6, 13);
  plate(c, -68, -69, 136, 125, hot ? copper(c, -55, -47, 99, 81) : nickel(c, -42, -48, 84, 78), coal, 6, 12);
  plate(
    c,
    -57,
    -57,
    114,
    102,
    hot ? wash(c, 0, -59, 0, 102, flame, brass) : '#fcf3d2',
    hot ? coals : steel,
    3,
    9,
  );
  c.font = '400 106px "Black Ops One"';
  c.textBaseline = 'alphabetic';
  c.textAlign = 'center';
  c.fillStyle = hot ? brass : steel;
  c.fillText(tile.letter, 1, 34, 99);
  c.fillStyle = hot ? coals : coal;
  c.fillText(tile.letter, 0, 30, 99);
}
function press(stock, d) {
  const canvas = stock.blank(801, 721);
  const c = canvas.getContext('2d');
  const die = (x, y, w, h, paint) => {
    place(c, x + w * 0.5, y + h * 0.5, 0, 1, () => paint(c));
    return (ctx) => ctx.drawImage(canvas, x * d, y * d, w * d, h * d, -w * 0.5, -h * 0.5, w, h);
  };
  return (app) => {
    c.clearRect(0, 0, 801, 721);
    const hot = die(1, 2, 399, 396, (ctx) => slag(ctx, app, false));
    const cold = die(401, 2, 399, 396, (ctx) => slag(ctx, app, true));
    const slugs = tilesFor(app).map((letter, i) => ({
      ...letter,
      put: die(13 + (i % 4) * 193, 403 + 158 * (i >> 2), 173, 153, (ctx) => block(ctx, letter)),
    }));
    return { app, hot, cold, slugs };
  };
}
function trough(c) {
  plate(c, -557, 49, 1114, 295, iron(c, 0, 44, 0, 297), coal, 9, 27);
  plate(c, -531, 138, 1062, 205, iron(c, -484, 156, 1024, 153), coal, 6, 21);
  grime(c, -524, 145, 1047, 174, 1325);
  returnLip(c, -482, 162, 964, 123, coal);
  for (let j = 0; j < 22; j++) returnLip(c, -482 + j * 44, 162, 39, 128, iron(c, -482 + j * 44, 0, 39, 0));
  for (const x of [-1, 1]) {
    place(c, x * 455, 279, 0, 1, () => {
      plate(c, -108, -100, 218, 204, iron(c, -86, -56, 142, 96), coal, 8, 22);
      plate(c, -87, -74, 175, 128, wash(c, 0, -88, 0, 136, '#0b1c2a', '#3c535a'), coal, 6, 19);
      strip(c, -84, 68, 166, 23, brass, 39);
      studs(c, -84, -85, 167, 0, 2, 14);
    });
  }
  plate(c, -428, 301, 856, 69, nickel(c, 0, 301, 0, 67), coal, 6, 17);
  plate(c, -399, 309, 798, 51, steel, coal, 5, 12);
  studs(c, -356, 335, 50.8, 0, 15, 15);
  for (const x of [-506, -328, 328, 506]) {
    plate(c, x - 62, 69, 124, 103, iron(c, x - 55, 137, 112, 0), coal, 7, 16);
    strip(c, x - 44, 113, 88, 28);
    studs(c, x - 31, 154, 62, 0, 2, 10);
  }
  returnLip(c, -579, 90, 1158, 33, nickel(c, 0, 91, 0, 29));
  band(c, -280, 117, 560, 27, slab);
  scribes(c, -260, 116, 10, 52, cold);
}
function rosette(c) {
  teeth(c, 0, 0, 66, 14, 12, copper(c, -61, -60, 114, 117));
  joint(c, 0, 0, 54);
  spoke(c, 0, 0, 5, (d) => bolt(d, 0, -41, 7));
}

function beam(c) {
  plate(c, -164, -405, 328, 42, nickel(c, -84, -405, 0, 38), coal, 6, 7);
  strip(c, -140, -395, 280, 18);
  for (const j of [-1, 1]) {
    const x = j * 85;
    plate(c, x - 28, -384, 56, 64, nickel(c, x - 26, 0, 54, 0), coal, 4, 9);
    strip(c, x - 26, -349, 52, 29, brass, 43);
    plate(c, x - 33, -396, 66, 38, iron(c, x - 31, 0, 62, 0), coal, 6, 12);
    bolt(c, x, -377, 13);
  }
}
function hook(c) {
  for (const j of [-1, 1]) {
    const x = j * 85;
    plate(c, x - 19, -284, 38, 95, nickel(c, x - 19, 0, 38, 0), coal, 4, 5);
    plate(c, x - 31, -219, 62, 46, iron(c, x - 31, 0, 62, 0), coal, 6, 12);
  }
  plate(c, -153, -212, 306, 53, iron(c, 0, -216, 0, 51), coal, 6, 11);
  strip(c, -119, -195, 238, 21);
  studs(c, -137, -184, 274, 0, 2, 14);
}
function rivets(c, t, app, solid) {
  const mode = app?.motion;
  const inks = glazes[mode] || glazes.orbit;
  for (let j = 0; j < 7; j++) {
    const u = t * 1.76 + j * 0.7;
    const x0 = (j - 3) * 89;
    const x =
      mode === 'orbit'
        ? x0 + 21 * cos(u)
        : mode === 'attract'
          ? x0 - (0.061 + 0.049 * cos(1.6 * t)) * x0
          : x0;
    const z =
      mode === 'pour' ? ((j * 0.29 + t * 0.63) % 1) ** 2 * 43 - 14 : mode === 'orbit' ? 21 * sin(u) : 0;
    place(c, x, 225 + z, mode === 'orbit' ? t * 0.72 : sin(u) * 0.17, 1, () => {
      const ink = solid ? cold : inks[0];
      oval(c, 0, 3, 38, 38, inks[2], 0, coal, 5);
      oval(c, -2, 0, 30, 30, solid ? steel : inks[1], 0, ink, 4);
      if (mode === 'orbit') {
        oval(c, 0, 0, 44, 12, null, -0.61, arc, 4);
        oval(c, -5, -3, 16, 16, flame);
      } else if (mode === 'attract') {
        brush(c, 'M-20-20H-7V4Q0 18 7 4V-20H20V4Q17 28 0 28Q-19 28-20 5Z', arc);
      } else if (mode === 'pour') {
        brush(c, 'M0-23Q-34 13 0 20Q34 13 0-23Z', arc);
      } else {
        line(c, 'M0-21V21M-21 0H21', arc, 5);
      }
    });
  }
}
function spell(c, slugs, active, age, calm, t) {
  const cut = slugs.findIndex((t) => t.late),
    n = active || cut < 0 ? slugs.length : cut;
  const k = min(0.99, 713 / (152 * n));
  for (let j = 0; j < n; j++) {
    const q = slugs[j];
    const u = q.late && !calm ? ease((age - 0.12 - 0.043 * (j - cut)) / 0.41) : 1;
    const x = (j - (n - 1) * 0.5) * 152 * k + 193 * (1 - u);
    const y = 227 + 3 * sin(3 * t + 0.86 * j);
    if (u > 0) place(c, x, y + (1 - u) * 25, -0.036 * (1 - u), k * u, () => q.put(c));
  }
}
function water(c, t, swell) {
  c.fillStyle = wash(c, 0, 51, 0, 98, '#a7f9fdde', '#1f879eef', '#15556aef');
  c.beginPath();
  c.moveTo(-501, 96);
  for (let j = 0; j < 81; j++) {
    const u = t * 6 + j * 0.57;
    const y = 33 - (9 + swell * 18) * (cos(u) * 0.55 + 0.81 * sin(j * 0.24 - 3 * t));
    c.lineTo(-500 + j * 12.5, y);
  }
  c.lineTo(501, 96);
  c.closePath();
  c.fill();
  c.lineWidth = 3;
  c.strokeStyle = '#a9f8ee';
  c.stroke();
}
function vapour(stock, low) {
  const mist = stock(169, 157, (c) => {
    for (let j = 0; j < 5; j++) {
      const x = sin(j * 1.16) * 29;
      halo(c, x, -28 + 10 * j, 49, '#c8edec7d');
    }
  });
  const r = random(815);
  const steam = Array.from({ length: low ? 10 : 24 }, () => [r(), (r() - 0.5) * 514, 0.75 + r() * 0.46]);
  return (c, t, quantity) => {
    c.save();
    for (const [a, x, b] of steam) {
      const f = (a + t * 0.51 * b) % 1;
      const k = 0.61 + b * f;
      const dx = x < 0 ? -1 : 1;
      const x0 = x + dx * f * 113 + 18 * sin(f * 4 + x);
      c.globalAlpha = quantity * (1 - f) * 0.85;
      mist(c, x0, 60 - 203 * b * f, f * 2, k);
    }
    c.restore();
  };
}
export function quench(stock, low, d) {
  const smiths = crew(stock);
  const bank = stock(1205, 369, trough, 603, -30);
  const lintel = stock(346, 131, beam, 173, 417);
  const roll = stock(174, 174, rosette);
  const lift = stock(333, 156, hook, 166, 298);
  const feed = press(stock, d);
  const mist = vapour(stock, low);
  const sparks = sparker(low, 487, 34);
  let state,
    switchAt = 0;
  return (c, t, age, count, calm, app, direction) => {
    if (!state || state.app !== app) {
      switchAt = state ? t : -2;
      state = feed(app);
    }
    const active = count % 2 === 1;
    const u = calm || age < 0 ? 1 : ease(age / 0.54);
    const k = active ? u : 1 - u;
    const burst = calm || age < 0 ? 0 : max(0, 1 - abs(0.56 - age) * 1.57);
    const arrive = calm ? 0 : 1 - ease((t - switchAt) / 0.327);
    const y = -151 + k * 94 + 5 * sin(t * 1.7) - arrive * 31;
    const r = app?.motion === 'orbit' ? sin(t * 1.2) * 0.055 : 0;
    const x = app?.motion === 'attract' ? sin(t * 1.73) * 14 : 0;
    band(c, -520, 14, 1040, 131, iron(c, 0, 14, 0, 131));
    band(c, -503, 45, 1006, 56, '#185b69');
    smiths(c, t, k, app?.guest, burst);
    c.save();
    c.beginPath();
    c.rect(-524, -388, 1048, 618);
    c.clip();
    lift(c, x, y);
    c.restore();
    place(c, x + direction * 65 * arrive, y, r + direction * arrive * 0.14, 1, () => {
      if (k < 1) state.hot(c);
      if (k > 0) {
        c.globalAlpha = k;
        state.cold(c);
      }
    });
    lintel(c, x, 0);
    if (k < 0.85) sparks(c, 144, 39, t, (1 - k) * 0.74, 102);
    water(c, t, burst);
    bank(c);
    for (const j of [-1, 1]) roll(c, 451 * j, 269, j * (t * 0.59 + PI * k));
    if (state.slugs.length) spell(c, state.slugs, active, age, calm, t);
    else rivets(c, t, app, active);
    mist(c, t, 0.16 + 0.14 * (1 - k) + burst * 0.81);
  };
}
