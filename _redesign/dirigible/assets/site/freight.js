/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A letter on each small box and a bolted enamel seal struck for the current freight.
import { draw } from './marks.js';
import { fittings } from './fittings.js';
import { tilesFor } from './words.js';
import { brush, line, oval, place, wash, random, cos, sin, ease, clip, TAU } from './paintbox.js';
import {
  grain,
  navy,
  shade,
  smoke,
  red,
  ivory,
  gilt,
  stud,
  metal,
  box,
  rod,
  mount,
  swallow,
} from './foundry.js';

const colours = {
  attract: ['#a92d25', '#f0784e'],
  orbit: ['#383069', '#5e6dc6'],
  pour: ['#005565', '#34abae'],
  pop: ['#9d351c', '#e96c27'],
};
function wood(c) {
  const r = random(4289);
  box(c, -176, -125, 352, 251, shade, navy, 7, 4);
  for (let j = -3; j < 3; j++) {
    const y = j * 38;
    box(
      c,
      -174,
      y,
      348,
      37,
      wash(c, -170, y, 166, y + 14, '#a36131', '#d5964c', '#e5b367', '#c48842'),
      shade,
      1,
      1.4,
    );
    for (let i = 0; i < 25; i++) {
      const x = r() * 245 - 170;
      const h = y + 3 + r() * 30;
      line(
        c,
        'M' + x + ' ' + h + 'q16 2 ' + (15 + 85 * r()) + ' 0',
        r() > 0.5 ? '#783b244d' : '#ffdf9c66',
        0.6 + r() * 1.6,
      );
    }
  }
  for (const d of [-1, 1]) {
    rod(c, -150, d * 108, 150, -d * 108, 23);
    rod(c, -177, d * 117, 177, d * 117, 15, true);
    for (const i of [-1, 1]) {
      const x = d * 150;
      box(
        c,
        x - 11,
        -125,
        22,
        251,
        wash(c, x - 12, 0, x + 12, 0, '#264252', smoke, '#395468', navy),
        navy,
        3,
      );
      box(c, x - 22, 103 * i - 19, 43, 38, metal(c, 103 * i - 19, 39), navy, 3, 3);
      for (const y of [36 * i, 79 * i, 104 * i]) stud(c, x, y, 6);
    }
  }
  grain(c, -168, -117, 337, 237, 0.55);
}
// An unspecified mark is a round disc. Turn it into a ship's
// compass with a bearing that belongs to this particular shipment.
function bearing(c, app) {
  let route = 0;
  for (const ch of app.slug || app.name) route = (route * 13 + ch.codePointAt(0)) % 89;
  c.save();
  c.rotate((route * TAU) / 89);
  for (let j = 0; j < 12; j++) {
    c.rotate(TAU / 12);
    box(c, -2, -67, 4, j % 3 ? 6 : 13, navy);
  }
  brush(c, 'M-12 0L0 -59L12 0Z', red, shade, 2);
  brush(c, 'M-12 0L0 59L12 0Z', smoke, navy, 2);
  brush(c, 'M-12 0L0 -59L0 59Z', navy);
  stud(c, 0, 0, 11);
  c.restore();
}
function stamp(c, app, size) {
  const [shadow, ink] = colours[app?.motion] ?? ['#153444', '#2e7693'];
  const r = size * 0.5;
  oval(c, 0, 0, r + 12, r + 12, metal(c, -r - 12, 2 * r + 24), 0, navy, 3.4);
  oval(c, 0, 0, r + 4, r + 4, shade, 0, navy, 1.5);
  oval(c, 0, 0, r, r, wash(c, -22, -r, 24, r, ink, shadow), 0, ivory, 3);
  for (let j = 0; j < 12; j++) {
    const a = (j * TAU) / 12;
    stud(c, (r + 7) * cos(a), (r + 7) * sin(a), 2.2);
  }
  c.save();
  c.setLineDash([3.5, 7.5]);
  oval(c, 0, 0, r - 8, r - 8, null, 0, gilt, 2.9);
  c.restore();
  if (!app) {
    swallow(c, 8, 3, -0.26, 2.1, 0.14, ivory);
    return;
  }
  for (const [dx, dy, paint] of [
    [3, 6, navy],
    [1, 3, gilt],
    [0, 0, wash(c, 0, -r, 0, r, '#ffedb9', '#fffbe9', ivory)],
  ]) {
    c.fillStyle = paint;
    draw(c, app, dx, dy, size * 0.88);
  }
  if (!app.mark) bearing(c, app);
  // Little scratches disappear into the enamel, leaving the silhouette clear.
  c.save();
  c.globalCompositeOperation = 'source-atop';
  grain(c, -r * 0.75, -r * 0.64, r * 1.5, r * 1.28, 0.33);
  c.restore();
}
function crate(c, letter, late) {
  const k = late ? '#eac16d' : ivory;
  box(c, -25, -24, 50, 53, shade, navy, 5, 3);
  box(c, -25, -27, 50, 50, wash(c, 0, -27, 0, 20, k, late ? '#d49638' : '#ffedbe'), navy, 4, 2);
  for (let i = -1; i <= 1; i += 2) {
    rod(c, -23, i * 22 - 2, 23, i * 22 - 2, 4, true);
    stud(c, -19, i * 17 - 2, 1.67);
    stud(c, 19, i * 17 - 2, 1.67);
  }
  if (!letter) {
    brush(c, 'M-12 -3L0 -16L12 -3L0 12Z', red, navy, 2);
    stud(c, 0, -3, 5);
    return;
  }
  c.font = '400 34px Rye,serif';
  c.textAlign = 'center';
  c.fillStyle = '#fff5c2';
  c.fillText(letter, 0, 12, 38);
  c.fillStyle = navy;
  c.fillText(letter, 0, 10, 38);
}

// One strip of type holds the lock plus the longest shipment. When a
// different app spells a word its crates replace the old ones in place.
const SLOT = 96;
const CAPACITY = 8;
function stencils() {
  const strip = document.createElement('canvas');
  strip.width = SLOT * (CAPACITY + 1);
  strip.height = SLOT;
  const ink = strip.getContext('2d', { willReadFrequently: true });
  function print(i, letter, late) {
    ink.setTransform(1.5, 0, 0, 1.5, (i + 0.5) * SLOT, SLOT / 2);
    ink.lineCap = ink.lineJoin = 'round';
    crate(ink, letter, late);
  }
  print(0, null);
  return {
    set(tiles) {
      ink.resetTransform();
      ink.clearRect(SLOT, 0, SLOT * CAPACITY, SLOT);
      tiles.forEach(({ letter, late }, i) => print(i + 1, letter, late));
    },
    press(c, i) {
      c.drawImage(strip, i * SLOT, 0, SLOT, SLOT, -32, -32, 64, 64);
    },
  };
}

function lading(c, tiles, letters, progress) {
  const n = tiles.length;
  const dx = Math.min(60, 344 / n);
  const width = n * dx * 0.5;
  rod(c, -width - 8, 33, width + 8, 33, 9, true);
  for (const d of [-1, 1]) rod(c, d * 127, -67, d * (width + 8), 31, 4);
  for (let j = 0; j < n; j++) {
    const turn = tiles[j].late ? ease(progress * n - j) : 1;
    place(c, (j - (n - 1) / 2) * dx, -5 * sin(turn * Math.PI), 0, dx / 59, () => {
      c.scale(1, Math.max(0.092, Math.abs(cos(turn * Math.PI))));
      letters.press(c, turn < 0.5 ? 0 : j + 1);
    });
  }
}

// A single painted case for every cargo. Put the current seal on a
// separate plate so no previous stamp lingers when the order changes.
export function freight() {
  const chest = mount(366, 264, wood, 1.26);
  let letters;
  let tiles = [];
  const seal = document.createElement('canvas');
  seal.width = seal.height = 356;
  const ink = seal.getContext('2d', { willReadFrequently: true });
  ink.translate(178, 178);
  ink.scale(1.4, 1.4);
  let manifest, letterOrder;
  return ({ c, t, calm, app }, pull, opened) => {
    if (manifest !== app) {
      manifest = app;
      tiles = tilesFor(app);
      if (tiles.length && letterOrder !== app) {
        letterOrder = app;
        (letters ??= stencils()).set(tiles);
      }
      ink.clearRect(-127, -127, 254, 254);
      stamp(ink, app, 204);
    }
    chest(c);
    const sway = calm ? 0 : sin(t * 2.3) * 0.033;
    const motion = app?.motion;
    const angle =
      motion === 'orbit' ? sway * 3 + 0.83 * pull : motion === 'attract' ? sway * 1.7 - pull * 0.25 : sway;
    const up = motion === 'pour' ? 6 * (pull - 0.5) : 0;
    // A quarter turn on the painted disc brings the lock into place.
    place(c, 0, up, angle, 1, () => {
      c.drawImage(seal, -127, -127, 254, 254);
    });
    fittings(c, motion, calm ? 0 : t, pull);
    if (tiles.length) place(c, 0, 154, 0, 1, () => lading(c, tiles, letters, clip(opened)));
  };
}
