/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* Light passes through the specimen. Each app is cut in the same stone,
   including marks with holes, several paths or a name but no artwork. */
import { draw } from './marks.js';
import { tilesFor } from './words.js';
import { PI, TAU, sin, cos, min, ease, place, wash, bloom, line, oval, brush } from './paintbox.js';
import {
  aqua,
  bone,
  butter,
  night,
  stripe,
  lamp,
  meter,
  steel,
  rust,
  bolt,
  box,
  drum,
  ring,
  star,
} from './workshop.js';
import { crew, penguin } from './explorers.js';

const inks = {
  attract: ['#f87456', '#bf2824', '#802529', '#ffc15a'],
  orbit: ['#fcac65', '#da5294', '#634d94', '#bcffc5'],
  pour: ['#97ffdd', '#26bcde', '#244485', '#95f5fd'],
  pop: ['#fff0a9', '#ef9d23', '#9f3d1f', '#fff6c8'],
};
function stage(c) {
  oval(c, 8, 287, 536, 76, '#08162671');
  box(c, -490, 121, 980, 170, 38, steel(c, 0, 105, 0, 295), night, 9);
  box(c, -509, 144, 1018, 98, 17, rust(c, 0, 141, 0, 242), night, 7);
  box(c, -508, 111, 1016, 57, 14, steel(c, 0, 110, 0, 169), night, 6);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    box(c, 292, 242, 119, 78, 12, '#104051', night, 6);
    stripe(c, 317, 281, 73, 26);
    bolt(c, 395, 136, 9, -0.3);
    meter(c, 320, 191, 160, 25, 12);
    for (let i = 0; i < 3; i++) lamp(c, 460 - i * 31, 137, 8, butter);
    c.restore();
  }
  box(c, -313, 105, 626, 221, 20, steel(c, 0, 126, 0, 321), night, 7);
  box(c, -291, 134, 582, 167, 27, '#172337', night, 7);
  box(c, -283, 143, 566, 149, 20, null, '#76d7d5', 3.3);
  for (let i = -5; i <= 5; i++) bolt(c, i * 51, 316, 5, 0.44);
}
function chamber(c) {
  // The light source sits on a double-walled pressure vessel.
  box(c, -219, -194, 438, 390, 64, steel(c, 0, -193, 131, 171), night, 7);
  box(c, -198, -170, 396, 345, 43, '#48252a', night, 5);
  box(c, -183, -160, 366, 319, 37, wash(c, 0, -160, 0, 152, '#0a1525', '#102843', '#133c49'), night, 5);
  for (let i = -3; i <= 3; i++) {
    line(c, `M${i * 42}-144v288M-167 ${i * 41}h334`, '#2ea2a561', 1.6);
  }
  for (let i = 0; i < 12; i++) {
    for (const x of [-156, 156]) box(c, x - 6, -130 + i * 23, 12, 3, 1, aqua);
  }
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    box(c, 181, -133, 45, 247, 12, rust(c, 188, 0, 229, 0), night, 5);
    for (const y of [-161, 139]) {
      bolt(c, 175, y, 8, 0.34);
      box(c, 94, y - 1, 46, 10, 4, night);
    }
    c.restore();
  }
  box(c, -117, -220, 234, 45, 10, steel(c, -112, 0, 116, 0), night, 6);
  stripe(c, -97, -210, 194, 22);
}
function gemstone(c, app) {
  const shade = inks[app?.motion] || inks.pour;
  const layer = (x, y, size, ink) => {
    c.fillStyle = ink;
    draw(c, app, x, y, size);
  };
  // A deep undercut, two offset glints and a stepped refractive surface.
  layer(0, 11, 337, '#030c18');
  layer(0, 8, 326, shade[2]);
  layer(-2, 1, 329, shade[1]);
  layer(1, -4, 324, bone);
  layer(-1, -2, 321, wash(c, -111, -138, 90, 143, shade[0], shade[3], shade[1], shade[1], shade[2]));
  c.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 9; i++) {
    const x = i * 41 - 181;
    brush(c, `M${x}-177l74 177L${x - 18} 169Z`, i % 2 ? '#fff9ad4d' : '#180e4229');
    brush(c, `M${x - 18} 169L${x + 74} 0L${x + 111} 21Z`, i % 2 ? '#fcfeff36' : '#060d412f');
    line(c, `M${x} -177L${x + 74} 0L${x - 18} 162`, '#fff7b958', 1.5);
  }
  c.globalCompositeOperation = 'source-over';
}
function tile(c, letter, late) {
  const gradient = late
    ? wash(c, 0, -49, 0, 63, '#fff5bf', '#ffb33d', '#da5722')
    : wash(c, 0, -64, 0, 49, '#feffda', '#abffde', '#4fc9cb');
  brush(c, 'M-55-45L-38-62H43L56-43V49L33 65H-39L-56 47Z', late ? '#ac3422' : '#134761', night, 5);
  brush(c, 'M-55-43L-43-56H42L55-44L53 38L37 51H-41L-53 33Z', gradient, night, 3);
  line(c, 'M-49 23V-38L-41-50H32', '#ffffec', 5);
  line(c, 'M44-22V25L30 40L-29 44', '#15324970', 6);
  c.font = '800 114px "Anek Latin",sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#fff5ba';
  c.fillText(letter, 0, 9, 81);
  c.fillStyle = night;
  c.fillText(letter, 0, 6, 81);
}
function shine(c, t, scan, lampHead) {
  const beam = 125 * sin(1.7 * t + scan * 3.5);
  const r = 12 + 23 * scan;
  c.fillStyle = wash(c, 0, beam - r, 0, beam + r, '#8affef00', '#c5ffda7a', '#8affef00');
  c.fillRect(-164, beam - r, 328, r * 2);
  c.fillStyle = '#ecffcebd';
  c.fillRect(-170, beam - 1.25, 340, 2.5);
  for (const side of [-1, 1]) {
    place(c, side * 208, beam, 0, 1, () => lampHead(c));
  }
}
function shimmer(c, t, style) {
  // Visible even at rest. The sample type changes the stream of particles.
  for (let i = 0; i < 10; i++) {
    let x, y;
    const angle = (i * TAU) / 10 + t * 0.47;
    const u = (i * 0.675 + t * 0.55) % 1;
    if (style === 'attract') {
      const p = i % 2 ? -1 : 1;
      x = p * (44 + 91 * cos(u * PI));
      y = -129 + 46 * sin(PI * u) + (i % 3) * 10;
    } else if (style === 'pour') {
      x = cos(i * 3.556) * 116;
      y = (u * u - 0.5) * 244;
    } else if (style === 'orbit') {
      x = 139 * sin(angle);
      y = 76 * cos(angle) + x * 0.284;
    } else {
      x = 137 * cos(angle);
      y = 129 * sin(angle);
    }
    star(c, x, y, 6 + 3.8 * sin(t * 2.44 + i), i % 2 ? bone : butter);
  }
}
function cartridge(c, mark, colours) {
  ring(c, 0, 0, 57, bloom(c, 0, -8, 73, colours[3], colours[1], colours[2]), night, 4);
  ring(c, 0, 0, 48, null, butter, 2.1);
  c.fillStyle = night;
  draw(c, mark, 0, 0, 85);
}
export function assay({ stamp, layer }, k) {
  const table = stamp(1080, 726, k, stage);
  const vault = stamp(479, 457, k, chamber);
  const explorers = crew(stamp, k);
  // One pane, one specimen and eight recesses. Swapping a sample always
  // wipes the entire pane, so even rapid changes keep a constant footprint.
  const sheet = layer(528, 670, () => {}, k);
  const ink = sheet.getContext('2d');
  let owner,
    tiles,
    changed = -10;
  function slot(x, y, w, h, paint) {
    place(ink, x + w / 2, y + h / 2, 0, 1, () => paint(ink));
    return (c) => c.drawImage(sheet, x * k, y * k, w * k, h * k, -w / 2, -h / 2, w, h);
  }
  const sample = (c) => c.drawImage(sheet, 81 * k, 0, 366 * k, 364 * k, -183, -182, 366, 364);
  // Neither refractor overlaps the gemstone. They stay in the two
  // margins of its sheet when a new sample goes under the lens.
  const heads = [aqua, butter].map((colour, i) =>
    slot(12 + 448 * i, 26, 56, 56, (c) => {
      box(c, -19, -19, 38, 38, 9, steel(c, 0, -19, 0, 19), night, 4);
      lamp(c, 0, 0, 8, colour);
    }),
  );
  let seal;
  function cut(app, t) {
    owner = app;
    changed = t;
    ink.clearRect(76, 0, 376, 366);
    ink.clearRect(0, 365, 529, 306);
    place(ink, 264, 182, 0, 1, () => gemstone(ink, app));
    tiles = tilesFor(app).map((item, i) => ({
      ...item,
      image: slot(4 + (i % 4) * 130, 367 + Math.floor(i / 4) * 150, 124, 148, (c) =>
        tile(c, item.letter, item.late),
      ),
    }));
    if (!tiles.length) {
      const shade = inks[app?.motion] || inks.pour;
      seal = slot(4, 367, 124, 148, (c) => cartridge(c, app, shade));
    }
  }
  return function analyse(c, t, app, stampTime, expanded, d, still) {
    if (!tiles || owner !== app) cut(app, tiles ? t : -10);
    const elapsed = t - stampTime;
    const scan =
      stampTime < 0
        ? 0
        : still
          ? Number(expanded)
          : ease(elapsed / 0.41) * (1 - ease((elapsed - 1.18) / 0.66));
    const arrive = still ? 1 : ease((t - changed) / 0.4);
    const bob = still ? 0 : sin(1.3 * t);
    const jig = still ? 0 : sin(2.2 * t + 0.21);
    oval(c, 20, 69, 489, 261, bloom(c, -3, 13, 490, '#99f4ec82', '#c1ebf000'));
    place(c, 0, -103, 0, 1, () => {
      vault(c);
      const lean = app?.motion === 'attract' ? 0.043 : app?.motion === 'pour' ? 0.022 : 0.017;
      place(
        c,
        32 * d * (1 - arrive),
        bob * 6 - 0.8,
        -d * 0.21 * (1 - arrive) + jig * lean,
        0.827 + 0.106 * arrive + 0.055 * scan,
        () => sample(c),
      );
      shimmer(c, t, app?.motion);
      shine(c, t, scan, heads[scan > 0.5 ? 1 : 0]);
    });
    explorers(c, t, scan, still);
    table(c);
    if (app?.guest === 'fizz') place(c, 135, 57, 0.1 + 0.068 * jig, 0.88, () => penguin(c, jig * 0.12));
    if (tiles.length) {
      const visible = expanded ? tiles.length : tiles.findIndex(({ late }) => late);
      const n = visible < 0 ? tiles.length : visible;
      const size = min(1, 523 / (131 * n));
      const first = -(n - 1) * 65 * size;
      for (let i = 0; i < n; i++) {
        const entry = tiles[i];
        const lag = still ? 1 : entry.late ? ease(elapsed / 0.36) : arrive;
        const jump = still ? 0 : (5 + 18 * scan) * sin(3.7 * t + i * 0.85);
        place(
          c,
          first + i * 130 * size,
          217 + jump + 18 * (1 - lag),
          0.022 * sin(i * 1.2 + t),
          size * (0.7 + 0.3 * lag),
          () => entry.image(c),
        );
      }
    } else {
      const shades = inks[app?.motion] || inks.pour;
      place(c, 0, 215, 0, 0.92, () => seal(c));
      for (const side of [-1, 1]) {
        c.save();
        c.scale(side, 1);
        for (let j = 0; j < 16; j++) {
          const h = 19 + Math.abs(sin(t * 2.83 + j * 0.48)) * 43 + scan * 28;
          box(c, 82 + j * 11, 214 - h * 0.5, 5, h, 2, j < 8 ? shades[3] : shades[0]);
        }
        drum(c, 262, 213, 23, 7, t);
        c.restore();
      }
    }
  };
}
