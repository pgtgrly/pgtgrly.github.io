/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The workshop: one long bench, and everything that happens on it from the first tone to the last.
import { clip, ease, mix, max, min, hypot } from './paintbox.js';
import { level } from './stage/levels.js';
import { quads } from './stage/swarm.js';
import words, { nameRows } from './words.js';
import { workshop } from './shop.js';
import { timber } from './timber.js';
import { plate as sheetOf } from './plate.js';
import { sand as sandOn, SHEET } from './sand.js';
import { lettered, strewn } from './letters.js';
import { seen, pose, way } from './view.js';
import { gather, box, at, WOOD, Z, unit } from './solids.js';

export function world(kit, next, held) {
  const full = level.now === 'full',
    shop = workshop(kit, full),
    plate = sheetOf(),
    many = full ? 14000 : 6000,
    size = full ? 0.105 : 0.15,
    grains = quads(kit.gl, { most: many, parts: [4] });
  let sand, name, eye, things = {}, path; // prettier-ignore

  function build() {
    const g = gather();
    g.put(box(SHEET.w, SHEET.thick, SHEET.l, 0.05), at(0, -SHEET.thick / 2, 0), {
      dye: [0.97, 0.86, 0.64],
      grain: 1,
      gloss: 0.25,
      along: Z,
      fine: 1.4,
    });
    g.put(box(140, 2, 60, 0.3), at(0, -4, -2), { dye: [0.4, 0.22, 0.15], grain: 0.9, gloss: 0.55, along: [1, 0, 0], fine: 0.4 });
    things.bench = shop.make(g);
  }
  return {
    async ready(s) {
      await kit.ready();
      let dots;
      const steps = timber();
      for (let r; !(r = steps.next()).done || ((dots = r.value), false); );
      shop.timber(dots);
      for (const _ of plate.make());
      build();
      sand = sandOn(plate, { most: many, size });
      name = sand.share(
        strewn(lettered(nameRows, [{ x: -7, y: -7.2, w: 14, h: 6 }, { x: -7, y: 0.4, w: 14, h: 8 }]), many, 0.7),
      );
    },
    begin() {},
    size(s) {},
    level() {},
    jump() {
      sand.lay(name);
    },
    step(s, dt) {
      sand.step(dt);
    },
    draw(s) {
      const { W, H } = s;
      eye = seen(pose([0, 0, -8.9], 56, 0.84, 0, 0.21), W, H);
      const toLamp = unit([-0.78, 0.46, 0.3]);
      const light = {
        rows: eye.rows,
        eye: eye.at,
        toLamp,
        lampAt: [-24, 15, 9],
        lampHot: [3.1, 1.95, 0.98],
        over: [0.2, 0.25, 0.42],
        under: [0.17, 0.09, 0.07],
        toDusk: unit([0.5, 0.35, -0.8]),
        dusk: [0.3, 0.42, 0.8],
        haze: [0.05, 0.045, 0.09],
        reach: [700, 60, 120, 0],
        hole: [0, 0, 0, 1],
        dots: [s.gl.canvas.width, s.gl.canvas.height],
        mood: [1.3, 0, 1, 1],
      };
      shop.start();
      shop.put(things.bench);
      shop.dim({ toLamp, at: [0, 0, 0], wide: 44 });
      shop.clear([0.05, 0.045, 0.09]);
      shop.solid(light);
      const d = grains.data;
      for (let i = 0; i < sand.n; i++) {
        d[i * 4] = sand.x[i];
        d[i * 4 + 1] = sand.y[i];
        d[i * 4 + 2] = sand.z[i];
        d[i * 4 + 3] = ((i * 0.618034) % 1) + 0.0001;
      }
      const dot1 = eye.each / s.sharp;
      const more = { right: eye.right, upright: eye.up, ink: [0.03, 0.06, 0.42], sharp: [56, 0, 0, 0], stay: 1 };
      shop.sand(grains, sand.n, { ...more, look: [size, 1, 0, dot1] });
      shop.sand(grains, sand.n, { ...more, look: [size, 0, 0, dot1] }, true);
    },
    tap() {},
    press() {},
    change() {},
  };
}
