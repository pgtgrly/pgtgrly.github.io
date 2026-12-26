/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The coffee under the bridge.
import * as T from './kit/three.min.js';
import { TAU, mix } from './kit/shape.js';
import { join, sheet, mesh } from './kit/geo.js';
import { U } from './pen.js';

const { sin, cos, max, min, hypot, floor } = Math;

export function coffee({ scene, P, cx }) {
  // the coffee, and the cup it came out of
  const R = P(0.86, 0.82),
    ox = P(cx - 0.6, cx - 0.2),
    oy = P(-5.0, -8.3);
  const liquid = new T.MeshPhysicalMaterial({
    color: '#2a1006',
    roughness: 0.05,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
  });
  liquid.onBeforeCompile = (q) => {
    q.uniforms.uTime = U.uTime;
    q.vertexShader = q.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vQ;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=position;');
    q.fragmentShader = q.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vQ;uniform float uTime;`)
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>\n{vec2 p=vQ.xy-vec2(${(ox - 1.6 * R).toFixed(2)},${(oy + 0.7 * R).toFixed(2)});p+=.10*vec2(sin(p.y*3.+uTime*1.1),cos(p.x*2.6+uTime*.9));p+=normal.xy*2.2;p=mat2(.93,.36,-.36,.93)*p;p.x+=p.y*.35;vec2 a=abs(p);float k=smoothstep(2.9,2.7,a.x)*smoothstep(.98,.84,a.y)*smoothstep(.05,.12,abs(fract(p.x/1.9+.5)-.5)*1.9)*smoothstep(.04,.10,abs(p.y+.22));float lf=sin(p.x*3.1+sin(p.y*4.+uTime*.4)*1.3)*sin(p.y*3.7+sin(p.x*2.3-uTime*.3)*1.4)+sin(p.x*7.+p.y*5.+uTime*.7)*.35;k*=mix(1.,smoothstep(.55,-.25,lf),smoothstep(-2.4,2.2,p.x));totalEmissiveRadiance+=vec3(.62,.72,.84)*k*.50;totalEmissiveRadiance+=vec3(.20,.085,.02)*smoothstep(.35,.95,1.-normal.z)*.9;}`,
      );
  };
  {
    const n = 160,
      m = 14,
      sm = Array.from({ length: n + 1 }, (_, i) => {
        const a = (i / n) * TAU,
          A = P(6.6, 4.3) * R,
          B = P(2.9, 3.1) * R,
          q = (A * B) / hypot(B * cos(a), A * sin(a));
        return (
          q *
          (1 + 0.11 * sin(a * 3 + 1.1) + 0.085 * sin(a * 5 + 2.2) + 0.05 * sin(a * 8 + 0.4)) *
          mix(1, 0.9, sin(a) ** 2)
        );
      });
    const pool = (cx0, cy0, rad) => {
      const g = sheet(n, m, (u, v) => {
        const a = -u * TAU,
          d = rad((n - floor(u * n + 0.5)) % n) * v;
        return [
          cx0 + cos(a) * d,
          cy0 + sin(a) * d,
          0.012 + min(0.11, ((d * 0.16) / max(v, 0.01)) * 0.3) * Math.pow(1 - Math.pow(v, 14), 0.5),
        ];
      });
      g.computeVertexNormals();
      return g;
    };
    const g = join([
      pool(ox, oy, (i) => sm[i]),
      ...P(
        [
          [-8.6, 0.9, 0.42],
          [-9.5, -0.1, 0.2],
          [8.3, 1.4, 0.26],
          [2.4, -3.6, 0.34],
          [3.2, -3.9, 0.16],
        ],
        [
          [-4.6, 1.9, 0.3],
          [4.9, 1.6, 0.22],
          [1.4, 2.6, 0.18],
        ],
      ).map(([a, b, c]) => pool(ox + a, oy + b, () => c)),
    ]);
    scene.add(mesh(g, liquid, { cast: false }));
  }
}
