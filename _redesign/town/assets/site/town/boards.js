/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The frames that his words hang in. Each is cut to fit its words.
import { K, Heap, lampLit, place, V, ball, can, pipe, mix, T } from './make.js';
import { stuff } from '../kit/look.js';
import { painted } from '../kit/geo.js';
import { WORDS } from './plan.js';
import { bead, lean, plain, shadowInSight } from './spare.js';

export const say = (w) => WORDS.indexOf(w);

export function boards(town, site) {
  const { L, H, home, plant, washing, board, pole, lamps, scene, r, spots: sp } = town,
    cyl = plain(can(1, 1, 1, 14), can(1.05, 1.05, 1, 7), 0.45),
    dome = plain(lean(ball(1, 18, 12)), lean(ball(1, 8, 5)), 0.4),
    bulb = plain(bead(80), bead(8)),
    wood = '#7a4b2a';
  const tile = town.look.tile({
    size: 256,
    height: 'h=tf(p,24.)*.03+tf(p,60.)*.012;',
    colour: 'c=mix(vec3(.13,.095,.06),vec3(.34,.27,.2),tf(p,16.));rough=.95;',
    bump: 1,
  });
  town.bark = lampLit(stuff(tile, { map: 'tri', scale: 0.8 }), 'bark');
  const glossy = (town.glossy = lampLit(
      painted({ frag: 'glowC*=uNight*2.4+.35;', key: 'gloss', coat: 0.6 }),
      'gl',
    )),
    show = (town.show = (g, m = glossy, cast = true) => {
      const o = shadowInSight(new T.Mesh(g, m));
      o.castShadow = cast;
      o.receiveShadow = true;
      scene.add(o);
      return o;
    });
  /* every board stands on something. The frame is cut to fit its words */
  const look = {
    about: ['#2a2a2c', '#59605f'],
    studio: ['#111215', '#7d2f12'],
    work: ['#e8e4d8', '#8d9498'],
    books: ['#0d3326', '#3d2a18'],
    gantry: ['#d9dfe0', '#9aa3a5'],
  };
  const frame = (id, spec) => {
    let m, width, height, yaw, high;
    town.spotsAt[id] = { ...spec, id };
    town.fits[id] = (w, h, b) => {
      if (m && w === width && h === height && yaw === b.yaw && high === b.base) return;
      high = b.base;
      width = w;
      height = h;
      yaw = b.yaw;
      if (m) {
        scene.remove(m);
        m.geometry.dispose();
      }
      const p = new Heap(),
        [rim, leg] = look[id],
        base = b.base,
        foot = (spec.foot ?? 0.17) - base,
        n = w > 13 ? 4 : 3;
      p.box(0, -0.3, -0.2, w + 0.62, h + 0.6, 0.3, rim, K.shine);
      for (let i = 0; i < n; i++) {
        const x = mix(-w / 2 + 0.5, w / 2 - 0.5, i / (n - 1)),
          top = h * 0.9;
        if (id === 'gantry' && i && i < n - 1) continue;
        p.box(x, foot, -0.55, 0.24, top - foot, 0.24, leg, K.shine);
        if (id !== 'gantry') {
          p.add(pipe([V(x, foot, -2.6), V(x, top * 0.75, -0.6)], 0.07, 6, 1), place(0, 0, 0), leg, K.shine);
          if (i < n - 1) {
            const x2 = mix(-w / 2 + 0.5, w / 2 - 0.5, (i + 1) / (n - 1));
            p.add(
              pipe([V(x, foot, -0.6), V(x2, Math.min(top, foot + (x2 - x)), -0.6)], 0.045, 5, 1),
              place(0, 0, 0),
              leg,
              K.shine,
            );
          }
        }
      }
      p.box(0, -0.42, 0.25, w + 0.7, 0.08, 0.9, leg, K.tin);
      p.box(0, 0.1, 0.66, w + 0.7, 0.04, 0.04, leg, K.shine);
      const k = Math.max(2, Math.round(w / 4));
      for (let i = 0; i < k; i++) {
        const x = mix(-w / 2 + w / k / 2, w / 2 - w / k / 2, i / (k - 1 || 1));
        p.add(
          pipe([V(x, h + 0.25, -0.1), V(x, h + 0.85, 0.35), V(x, h + 0.8, 1.15)], 0.04, 5, 6),
          place(0, 0, 0),
          leg,
          K.shine,
        );
        p.box(x, h + 0.62, 1.2, 0.5, 0.16, 0.4, '#ffe2b0', K.lamp, { foot: true, seed: 0.4 });
      }
      const y = (b.yaw * Math.PI) / 180,
        q = place(spec.at[0], base, spec.at[2], y);
      m = p.mesh(town.skin.mat, town.skin.depth);
      m.geometry.applyMatrix4(q);
      m.geometry.computeBoundingSphere();
      scene.add(m);
    };
  };
  town.spotsAt = {};
  town.fits = {};
  const glow = (x, z, rad, c = '#ffb765', k = 0.8) => lamps.push([x, z, rad, c, k]);
  Object.assign(site, {
    L,
    H,
    home,
    plant,
    washing,
    board,
    pole,
    scene,
    r,
    sp,
    cyl,
    dome,
    bulb,
    wood,
    glossy,
    show,
    frame,
    glow,
  });
}
