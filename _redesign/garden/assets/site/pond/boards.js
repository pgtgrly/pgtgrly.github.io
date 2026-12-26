/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way over the water: boards laid in a zigzag, so that you look at the flowers and not at your feet, and stepping stones up to them.
import { at, box, can, join, mesh } from '../kit/geo.js';
import { stuff } from '../kit/look.js';
import { slab } from '../things/stones.js';

export const TOP = 0.1775; // how high you stand on them
const PLANKS = 4;

const skin = ({ look, sand }) =>
  stuff(
    look.tile({
      size: 512,
      bump: 1,
      height:
        'float g=tf(vec2(p.x,p.y*.0)+vec2(tf(p,2.)*.05,0.),40.);h=.0022*g+.0012*tf(vec2(p.x,p.y*.03),128.);id=vec3(g,tf(vec2(p.x,p.y*.02),90.),tf(p,3.));',
      colour:
        'c=mix(vec3(.27,.25,.225),vec3(.55,.52,.47),smoothstep(.25,.75,id.x));c*=.75+.45*id.y;rough=.8;',
    }),
    {
      map: 'tri',
      scale: 0.5,
      vary: 0.35,
      head: 'uniform float uSnow;',
      uniforms: { uSnow: sand.u.uSnow },
      extra:
        'c*=mix(.45,1.,smoothstep(-.12,.02,W.y));c=mix(c,vec3(.10,.14,.03),.35*smoothstep(.55,.75,wn(W*2.1))*(1.-smoothstep(.9,.99,G.y)));{float s=smoothstep(.10,.40,uSnow*1.1+(wn(W*5.)-.5)*.25)*smoothstep(.4,.8,G.y);c=mix(c,vec3(.80,.86,.94),s);}',
      key: 'boards',
    },
  );

export class Boards {
  constructor(w, bank) {
    this.w = w;
    const { k, tall, box: size, B } = bank,
      half = w.span * 0.5,
      a = tall ? [Math.max(size[0] + 0.9, -half), B[3][1] - 0.18 * k] : this.foot(bank, -1),
      b = tall ? [half, B[3][1] - 0.3 * k] : this.foot(bank, 1),
      dx = b[0] - a[0],
      dz = b[1] - a[1],
      long = Math.hypot(dx, dz),
      ux = dx / long,
      uz = dz / long,
      lean = (tall ? 0.3 : 0.26) * k;
    this.planks = Array.from({ length: PLANKS }, (_, i) => {
      const s = (i % 2 ? 1 : -1) * lean,
        c = (i + 0.5) * (long / PLANKS);
      return { x: a[0] + ux * c - uz * s, z: a[1] + uz * c + ux * s, ux, uz, long: long / PLANKS + 0.16 };
    });
    this.steps = [
      [a, -0.5, 0.08],
      [a, -1.12, -0.1],
      [b, 0.52, -0.06],
    ]
      .map(([p, s, e]) => [p[0] + ux * s + e, p[1] + uz * s, 0.27, 0.23])
      .filter((p) => !tall && bank.free(p[0], p[1], 0.1));
  }
  // where they meet the shore, as far from it as the words allow
  foot(bank, side) {
    for (let far = 0.3; ; far -= 0.06) {
      const p = bank.side(0.225, side, far);
      if (far < -0.04 || bank.free(...p, 0.2)) return p;
    }
  }
  // is this on them?
  on(x, z) {
    return this.planks.some((p) => {
      const a = x - p.x,
        c = z - p.z;
      return Math.abs(a * p.ux + c * p.uz) < p.long / 2 + 0.05 && Math.abs(a * p.uz - c * p.ux) < 0.34;
    });
  }
  build(S, R) {
    const L = [];
    for (const { x, z, ux, uz, long } of this.planks) {
      const way = Math.atan2(ux, uz);
      for (const s of [-0.152, 0.152])
        L.push(
          at(
            box(0.285, 0.055, long + (R() - 0.5) * 0.12, 0.012),
            x - uz * s,
            0.15 + (R() - 0.5) * 0.012,
            z + ux * s,
            0,
            way + (R() - 0.5) * 0.012,
            0,
          ),
        );
      for (const e of [-1, 1]) {
        const X = x + ux * e * (long / 2 - 0.12),
          Z = z + uz * e * (long / 2 - 0.12);
        L.push(at(box(0.78, 0.06, 0.075, 0.01), X, 0.095, Z, 0, way, 0));
        for (const s of [-0.33, 0.33]) L.push(at(can(0.042, 0.046, 0.95, 9), X - uz * s, -0.26, Z + ux * s));
      }
    }
    const all = [mesh(join(L), skin(this.w))];
    if (this.steps.length)
      all.push(
        mesh(join(this.steps.map(([x, z, a, b]) => at(slab(a * 2, b * 2, 0.1, x * 7), x, 0, z))), S.slate),
      );
    return all;
  }
}
