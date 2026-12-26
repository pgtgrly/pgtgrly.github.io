/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A sheet of handmade paper on the sand, held down by a pebble. Its free end lifts a little in the wind.
import * as T from '../kit/three.min.js';
import { noise } from '../kit/shape.js';
import { mesh, sheet } from '../kit/geo.js';
import { thinStuff } from '../kit/nature.js';
import { boulderish } from './stones.js';

export function paper(w, S, W, D, tint, seed) {
  const nx = 14,
    ny = 10,
    g = sheet(nx, ny, (a, b) => {
      const e = 0.012 * noise(a * 9 + seed * 5, b * 9, 2),
        x = (a - 0.5) * W + (a < 0.01 || a > 0.99 ? e : 0),
        z = (b - 0.5) * D + (b < 0.01 || b > 0.99 ? e : 0);
      return [x, 0.028 + 0.01 * noise(x * 1.1 + seed * 3, z * 1.4, seed), z];
    });
  {
    const i = g.index.array;
    for (let k = 0; k < i.length; k += 3) {
      const t = i[k + 1];
      i[k + 1] = i[k + 2];
      i[k + 2] = t;
    }
    g.computeVertexNormals();
  }
  const u = { uPowder: { value: 1 }, uSnow: w.sand.u.uSnow, uSize: { value: new T.Vector2(W, D) } },
    m = thinStuff(w.wind, {
      color: tint,
      rough: 0.86,
      vary: 0,
      back: 0.5,
      side: T.DoubleSide,
      uniforms: u,
      vhead: 'uniform vec2 uSize;',
      head: 'uniform float uPowder,uSnow;',
      vert: 'float c=max(0.,(uv.x-.72)/.28)*.6+max(0.,(uv.y-.62)/.38)*.5,cc=c*c;transformed.y+=cc*(.16+.05*sin(uWind*2.3+position.x));transformed.x-=cc*.05;',
      cut: 'float fi=ln2(vL*vec2(210.,60.)+7.)*.5+ln2(vL*vec2(40.,170.))*.5;diffuseColor.rgb*=.93+.12*fi;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.80,.72,.55),smoothstep(.90,.95,ln2(vL*vec2(34.,16.)+3.))*.5);{vec2 e=abs(vL-.5)*2.;float s=smoothstep(.62,.78,max(e.x,e.y)*.55+ln2(vL*vec2(9.,6.))*.3+ln2(vL*vec2(40.,26.))*.14+uPowder*.12)*smoothstep(.1,.35,uSnow)*uPowder;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.90,.97),s);}',
      key: 'paper',
    });
  const G = new T.Group(),
    sh = mesh(g, m);
  G.add(sh);
  const peb = mesh(boulderish(seed + 3, 0.15, 0.1, 0.12, 0.09, 3), S.boulder);
  peb.position.set(-W / 2 + 0.16, 0, -D / 2 + 0.13);
  G.add(peb);
  G.userData.powder = u.uPowder; // how much snow lies on it
  return G;
}
