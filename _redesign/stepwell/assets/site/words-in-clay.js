/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The word the studio’s game is about, in clay letters.
import * as T from './kit/three.min.js';
import { mix, smooth } from './kit/shape.js';
import { box, mesh } from './kit/geo.js';
import { solid } from './kit/letters.js';
import { afloat } from './crew.js';
import { U } from './well.js';
import { before, tiles as letters, spelling } from './speller.js';
import { apps } from './apps.js';
import { garland } from './garland.js';

const clay = document.querySelector('[data-stop="clay"]');
const title = clay?.querySelector('h2'),
  hint = clay?.querySelector('.aside');
const heading = title?.textContent,
  tip = hint?.textContent;
let words;
function cue({ app }) {
  words = !!spelling(app).before;
  if (title) title.textContent = words ? heading : app ? 'A garland for ' + app.name : 'Flowers on the water';
  if (hint)
    hint.textContent = words
      ? tip
      : app
        ? matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'Tap to scatter or gather the flowers.'
          : 'Tap the flowers to scatter them. Watch the current bring them back together.'
        : 'Tap the water to send out ripples.';
}
cue(apps);
apps.on(cue);

export function* clayWord({ w, r, letterMat, water, tiles }) {
  const last = letters.length - 1,
    size = Math.min(1, 5 / Math.max(1, letters.length)), // five blocks at full size, or more of them smaller
    apart = (last - before.length + 1) / 2; // how far the short word sits from its place in the long one
  tiles.push(
    ...letters.map(({ letter: c }) => {
      const g = new T.Group(),
        l = solid(c, { height: 1.55, weight: 0.135, depth: 0.16, bevel: 0.02 }),
        b = mesh(box(2.3, 2.3, 0.8, 0.13, 3), letterMat),
        f = mesh(l.letters[0].g, new T.MeshStandardMaterial({ color: '#7e2a12', roughness: 0.8 }));
      f.position.set(0, 0, 0.42);
      g.add(b, f);
      g.scale.setScalar(0.8 * size);
      return Object.assign(g, { face: f.material, roll: 0, tip: 0, hop: 0, a: 0, b: 0, c: 0, dye: 0 });
    }),
  );
  let flowers;
  const clayRed = new T.Color('#7e2a12'),
    wp = w.part({
      from: 6.5,
      to: 7.45,
      update(dt, u, t) {
        if (!words && !flowers && apps.app) {
          flowers = garland(w, water);
          wp.group.add(flowers.bunch);
        }
        if (flowers) flowers.bunch.visible = !words;
        if (!words) {
          for (const g of tiles) g.visible = false;
          flowers?.tick(apps.app, dt);
          return;
        }
        tiles.forEach((g, i) => {
          g.visible = true;
          for (const [v, q, k] of [
            ['roll', 'a', 9],
            ['tip', 'b', 12],
            ['hop', 'c', 16],
          ]) {
            g[v] += (-g[q] * k - g[v] * 1.3) * dt;
            g[q] += g[v] * dt;
          }
          g.dye = Math.max(0, g.dye - dt * 0.12);
          if (g.dye < 0.4) g.face.color.lerp(clayRed, Math.min(1, dt));
          const { late } = letters[i],
            rise = late ? smooth(-0.25, 0.55, Math.sin(t * 0.42 - (i - before.length) * 0.22 - 0.9)) : 1,
            x =
              (i -
                last / 2 +
                (late ? 0 : (1 - smooth(-0.25, 0.3, Math.sin(t * 0.42 - 0.9))) * apart * 0.66)) *
                1.98 *
                size +
              0.1;
          g.position.set(
            x,
            U.uLevel.value + mix(-1.5, 0.78, rise) + Math.sin(t * 1.1 + i) * 0.07 + g.c * 0.5,
            -8.6,
          );
          g.rotation.set(
            Math.sin(t * 0.8 + i) * 0.04 + g.b * 0.4,
            Math.sin(i * 7) * 0.09,
            Math.sin(t * 0.7 + i * 2) * 0.045 + g.a * 0.5,
          );
          if (late && rise > 0.05 && rise < 0.95) water.drop(x + (r() - 0.5) * 2, -8.2 + r(), 0.5, 0.016);
        });
      },
      tap(ray) {
        if (!words) flowers?.scatter();
        const p = w.floor(ray, U.uLevel.value);
        if (p)
          for (let i = 0; i < 5; i++) water.drop(p.x + (r() - 0.5) * 0.6, p.z + (r() - 0.5) * 0.6, 1.1, 0.02);
        return true;
      },
    });
  if (tiles.length) wp.group.add(...tiles); // there may be no such game yet
  const bowl = afloat({ phone: w.phone, level: U.uLevel, drop: (x, z) => water.drop(x, z, 0.35, 0.02) });
  bowl.part = w.part({ from: 6.5, to: 7.45, update: (dt, u, t) => bowl.tick(dt, t, w.shake) });
  bowl.part.group.add(bowl.group);
  yield 7;
}
