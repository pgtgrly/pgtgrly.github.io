/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The workshop: one long bench, and everything that happens on it from the first tone to the last.
import { clip, ease, mix, max, min, hypot, sin, cos, PI } from './paintbox.js';
import { level } from './stage/levels.js';
import { quads } from './stage/swarm.js';
import words, { nameRows } from './words.js';
import { workshop } from './shop.js';
import { timber } from './timber.js';
import { plate as sheetOf } from './plate.js';
import { sand as sandOn, SHEET } from './sand.js';
import { lettered, strewn } from './letters.js';
import { seen, pose, way } from './view.js';
import { bench, bow, paintWall, BENCH, LAMP_AT } from './bench.js';
import { fiddle, holeSheet, HOLE } from './fiddle.js';
import { crew } from './crew.js';
import { at, on, spin, scaled, unit, moved } from './solids.js';

export function world(kit, next, held) {
  const full = level.now === 'full',
    shop = workshop(kit, full),
    plate = sheetOf(),
    many = full ? 14000 : 6000,
    size = full ? 0.105 : 0.15,
    grains = quads(kit.gl, { most: many, parts: [4] });
  let sand, name, eye, things = {}, who, stick, violin; // prettier-ignore

  return {
    async ready(s) {
      await kit.ready();
      const run = (steps) => { let r; while (!(r = steps.next()).done); return r.value; };
      shop.timber(run(timber()));
      shop.holes(128, 128, run(holeSheet(128, 24)));
      run(plate.make());
      things = bench(shop, full);
      who = crew(shop);
      stick = bow(shop);
      violin = fiddle(shop, full);
      shop.picture(paintWall(shop.wide), 0, 0);
      shop.pictures();
      sand = sandOn(plate, { most: many, size });
      name = sand.share(
        strewn(lettered(nameRows, [{ x: -7, y: -7.2, w: 14, h: 6 }, { x: -7, y: 0.4, w: 14, h: 8 }]), many, 0.7),
      );
      window.debug = { cam: null, set: null };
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
      const { W, H } = s, D = window.debug;
      const box = { x: 0, y: 200, w: W, h: H - 200 };
      const c = D.cam ?? { look: [0, 0, -4], dist: 70, pitch: 0.8, yaw: 0, wide: 21, high: 30 };
      eye = seen(pose(c.look, c.dist, c.pitch, c.yaw, { box: c.box ?? box, W, H, wide: c.wide, high: c.high }), W, H);
      const toLamp = unit([-0.8, 0.46, 0.18]);
      const light = {
        rows: eye.rows,
        eye: eye.at,
        toLamp,
        lampAt: [-24, 15, 5],
        lampHot: [3.1, 1.95, 0.98],
        over: [0.2, 0.25, 0.42],
        under: [0.17, 0.09, 0.07],
        toDusk: unit([0.5, 0.35, -0.8]),
        dusk: [0.3, 0.42, 0.8],
        haze: [0.05, 0.045, 0.09],
        reach: [700, 70, 160, D.set === 'in' ? 1 : 0],
        hole: [8, 0, HOLE.z, 1 / 24],
        dots: [s.gl.canvas.width, s.gl.canvas.height],
        mood: [1.3, 0, 1, 1],
      };
      shop.start();
      shop.put(things.wall, undefined, { glow: 1, dim: false });
      shop.put(things.bench);
      if (!D.set) {
        shop.put(things.sheet);
        const put = (t, m, o) => shop.put(t, m, o);
        const b = on(at(4.6, -2.4, -17.6), spin(0, -0.25, 0));
        who.botch(put, b, { turn: -0.1, nod: 0.2, x: -0.3, y: -0.6, left: [2.4, 2.6, 2.6], right: [-3.2, 3.4, 2.4] });
        shop.put(stick, on(at(0, 1.5, -14.15), spin(0.0, PI, 0.12)));
        who.fetch(put, on(at(-6.6, -2.4, -17.2), spin(0, 0.3, 0)), { howl: 1, turn: 0.1, wag: 0.5 });
      } else {
        const m = D.up ? on(at(0, BENCH + 6.5, -6, 0.45), spin(PI / 2, 0, 0)) : at(0, 0, 0);
        shop.put(violin.body, m);
        if (D.set === 'in') shop.put(violin.inside, m);
      }
      shop.put(things.air, undefined, { air: true });
      shop.dim({ toLamp, at: [0, 2, -4], wide: 50 });
      shop.clear([0.05, 0.045, 0.09]);
      shop.solid(light);
      if (D.set) return;
      const d = grains.data;
      for (let i = 0; i < sand.n; i++) {
        d[i * 4] = sand.x[i];
        d[i * 4 + 1] = sand.y[i];
        d[i * 4 + 2] = sand.z[i];
        d[i * 4 + 3] = ((i * 0.618034) % 1) + 0.0001;
      }
      const dot1 = eye.each / s.sharp;
      const more = { own: [...at(0, 0, 0), 1, 0, 0, 0], lampWay: toLamp, right: eye.right, upright: eye.up, ink: [0.03, 0.06, 0.42], sharp: [56, 0, 0, 0], stay: 1 }; // prettier-ignore
      shop.sand(grains, sand.n, { ...more, look: [size, 1, 0, dot1] });
      shop.sand(grains, sand.n, { ...more, look: [size, 0, 0, dot1] }, true);
    },
    tap() {},
    press() {},
    change() {},
  };
}
void [clip, ease, mix, max, min, hypot, sin, cos, words, SHEET, way, LAMP_AT, scaled, moved];
