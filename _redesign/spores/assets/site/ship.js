/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The ship: one mast, one big battened sail along the keel, a line of signal flags out to the bowsprit, a stubby mortar on the foredeck.
import * as T from './kit/three.min.js';
import { clamp, mix, rng, TAU } from './kit/shape.js';
import {
  V,
  at,
  ball,
  box,
  can,
  drawn,
  join,
  mesh,
  paint,
  painted,
  pipe,
  ring,
  sheet,
  turn,
} from './kit/geo.js';
import { Limbs, person } from './kit/life.js';
import { BRAND, bomb } from './kit/studio.js';
import { write, ink } from './kit/strokes.js';
import { before, after, guest } from './speller.js';
import { Signal } from './signal.js';
import { Crew } from './crew.js';

const L = 8.4,
  sheer = (x) => 1.75 + 0.95 * (x / L) ** 2 + (x > 0 ? 0.9 * (x / L) ** 3 : 0.25 * (x / L) ** 2),
  half = (x) => 2.35 * Math.pow(clamp(1 - Math.pow(Math.abs(x < 0 ? x * 0.86 : x) / L, 2.5)), 0.62);
export const DECK = (x) => (x < -4.6 ? 2.75 : sheer(x) - 0.62),
  STERN = -4.6;
const SKIN = [
  ['#f4f0e6', '#111215', 0],
  ['#ff5a1f', '#f4f0e6', 1],
  ['#c0f79e', '#111215', 2],
  ['#10151e', '#f4f0e6', 3],
  ['#ffcf4a', '#111215', 0],
];

// sails and flags let the sun through
export function cloth(
  w,
  { map = null, vert, head = '', uniforms = {}, key, thru = 0.34, tint = [1, 0.86, 0.62], frag = '' },
) {
  const m = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.9, map, color: '#fff' });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms, { uTime: w.time });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;varying vec2 vQ;' + head)
      .replace(
        '#include <beginnormal_vertex>',
        'vQ=uv;vec3 P0,Px,Py;{vec2 q=uv;P0=cloth(q);Px=cloth(q+vec2(.01,0.));Py=cloth(q+vec2(0.,.01));}vec3 objectNormal=normalize(cross(Px-P0,Py-P0));',
      )
      .replace('#include <begin_vertex>', 'vec3 transformed=P0;')
      .replace('void main() {', vert + '\nvoid main() {');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec2 vQ;float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1)),f.x),f.y);}',
      )
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + frag)
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS>0
{float th=saturate(-dot(normal,directionalLights[0].direction)),sh=1.;
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
sh=receiveShadow?getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowIntensity,directionalLightShadows[0].shadowBias*3.,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]):1.;sh=.55+.45*sh;
#endif
reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(${tint.join()})*directionalLights[0].color*th*sh*${thru};}
#endif`,
      );
  };
  m.customProgramCacheKey = () => 'cloth' + key;
  const d = new T.MeshDepthMaterial({
    depthPacking: T.RGBADepthPacking,
    side: T.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: 5,
    polygonOffsetUnits: 8,
  });
  d.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms, { uTime: w.time });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;' + head)
      .replace('void main() {', vert + '\nvoid main() {')
      .replace('#include <begin_vertex>', 'vec3 transformed=cloth(position.xy);');
  };
  d.customProgramCacheKey = () => 'clothD' + key;
  return { m, d };
}

export class Ship {
  constructor(w) {
    this.w = w;
    const g = (this.group = new T.Group());
    w.scene.add(g);
    this.x = 0;
    this.z = 0;
    this.y = 0;
    this.yaw = 0;
    this.go = 1;
    this.fill = 1;
    this.lift = 0;
    this.pitch = 0;
    this.roll = 0;
    this.fuse = 0;
    this.more = 0;
    this.heel = 0;
    this.uFill = { value: 1 };
    this.uMore = { value: 0 };
    this.uGust = { value: 0 };
    const D = '#6b4426',
      M = '#83562f',
      P = '#3d2716',
      K = '#c99a5b',
      X = [],
      add = (o, c, r = 0.8, m = 0, e = 0) => X.push(paint(o, c, r, m, e));
    // hull: outside, inside, then the thick rail, ribs and rubbing strakes
    const side = (s, off, y0) =>
      sheet(64, 14, (a, b) => {
        const x = mix(-L, L, a),
          h = Math.max(0, half(x) - off),
          y = mix(sheer(x), y0, b),
          k = Math.pow(clamp(1 - Math.pow(b, 2.6)), 0.5),
          rake = (x > 0 ? 1.7 : 0.7) * (x / L) ** 3 * (y / 2.6);
        return [x + rake * (1 - b), y, s * (h * mix(k, 1, 0.12) + 0.05)];
      });
    for (const s of [1, -1]) {
      let o = side(s, 0, -1.5);
      if (s > 0) flip(o);
      add(o, D, 0.75);
      o = side(s, 0.16, 1.0);
      if (s < 0) flip(o);
      add(o, M, 0.85);
      for (const [dy, r, c] of [
        [0.02, 0.12, K],
        [-0.55, 0.07, P],
        [-1.05, 0.05, P],
      ])
        add(
          pipe(
            Array.from({ length: 23 }, (_, i) => {
              const x = mix(-L, L, i / 22),
                y = sheer(x) + dy,
                b = clamp((sheer(x) - y) / (sheer(x) + 1.5)),
                rake = (x > 0 ? 1.7 : 0.7) * (x / L) ** 3 * (y / 2.6) * (1 - b);
              return V(x + rake, y, s * (half(x) * mix(Math.sqrt(1 - Math.pow(b, 2.6)), 1, 0.12) + 0.07));
            }),
            r,
            7,
            60,
          ),
          c,
          0.6,
        );
    }
    const deck = (x0, x1, y, n = 30) =>
      sheet(n, 6, (a, b) => {
        const x = mix(x0, x1, a),
          h = Math.max(0.02, half(x) - 0.1);
        return [x, typeof y === 'function' ? y(x) : y, mix(-h, h, b)];
      });
    add(
      deck(STERN, L * 0.97, (x) => sheer(x) - 0.62),
      M,
      0.8,
    );
    add(deck(-L * 0.985, STERN, 2.75), M, 0.8);
    add(
      sheet(8, 4, (a, b) => {
        const h = half(STERN) - 0.1;
        return [STERN, mix(1.2, 2.75, b), mix(h, -h, a)];
      }),
      D,
      0.8,
    );
    {
      const h = half(-L * 0.98);
      add(at(box(0.3, 2.9, h * 2 + 0.3, 0.08), -L - 0.15, 1.7, 0, 0, 0, 0.1), D, 0.75);
      add(at(box(0.18, 0.22, h * 2 + 0.7, 0.06), -L - 0.42, 3.2, 0), K, 0.5);
      add(at(box(0.7, 2.6, 0.16, 0.05), -L - 0.5, 0.2, 0), P);
      for (const z of [-0.75, 0.75])
        add(at(box(0.1, 0.62, 0.8, 0.04), -L - 0.38, 2.25, z), '#ffcf7a', 0.5, 0, 1.4);
    }
    add(
      pipe([V(L * 0.5, 1.1, 0), V(L + 0.6, 3.1, 0), V(L + 5.2, 5.0, 0)], (t) => mix(0.24, 0.1, t), 10, 20),
      K,
      0.55,
    );
    add(
      pipe(
        [V(L * 0.8, -0.8, 0), V(L + 0.55, 1.1, 0), V(L + 1.75, 3.3, 0), V(L + 2.1, 4.1, 0)],
        (t) => mix(0.2, 0.13, t),
        8,
        20,
      ),
      P,
    );
    add(at(ring(0.32, 0.09, 20, 8), L + 2.05, 4.45, 0), K, 0.5); // bowsprit, stem and its curl
    add(can(0.17, 0.27, 15.6, 14).translate(1.5, 9.1, 0), K, 0.6);
    add(at(ball(0.26, 12, 8), 1.5, 17.0, 0), '#c98f2c', 0.3, 0.9);
    add(at(ring(0.34, 0.09, 18, 8), 1.5, 3.0, 0, Math.PI / 2), P);
    for (let i = 0; i < 9; i++)
      for (const s of [1, -1]) {
        const x = mix(-7.6, 7, i / 8);
        add(at(box(0.14, 0.62, 0.12, 0.03), x, sheer(x) - 0.32, s * (half(x) - 0.2)), P);
      }
    // ropes
    const R = [],
      rope = (a, b, sag = 0, r = 0.028) =>
        R.push(
          paint(
            pipe(
              [
                a,
                a
                  .clone()
                  .lerp(b, 0.5)
                  .add(V(0, -sag, 0)),
                b,
              ],
              r,
              5,
              8,
            ),
            '#3a2c1c',
            0.95,
          ),
        );
    const nm = w.narrow;
    this.line = nm
      ? [V(-3.06, 13.74, 1.75), V(1.57, 13.56, 1.75)]
      : [V(3.28, 12.24, 0.61), V(9.8, 11.18, 0.61)];
    this.row = nm ? 1.07 : 1.88;
    this.first = after.length > 5 ? clamp(before.length, 3, after.length - 3) : after.length;
    rope(V(1.5, 16.6, 0), V(L + 5.0, 4.95, 0), 0.35, 0.035);
    // A single yard for the signal sail or a pair of lines of short
    // pennants. Both leave the writing and the controls on deck clear.
    const [yard, tip] = this.line;
    rope(yard, tip, 0.05, 0.03);
    rope(yard, nm ? V(-3.7, 15.6, 0) : V(2.7, 11.7, 0), 0.08, 0.023);
    rope(tip, V(1.5, 16.6, 0), 0.08, 0.023);
    if (!nm) rope(tip, V(L + 5, 4.95, 0), 0.1, 0.023);
    if (this.first < after.length) {
      const lower = this.line.map((p) => p.clone().add(V(0, -this.row, 0)));
      rope(...lower, 0.05, 0.022);
      this.line.forEach((p, i) => rope(p, lower[i], 0, 0.02));
    }
    const mx = nm ? 0.55 : 6.5,
      mz = nm ? 1.0 : 0;
    rope(V(1.5, 16.6, 0), V(-L + 0.2, 2.9, -1.6), 0.1);
    for (const s of [-1]) {
      for (let i = 0; i < 4; i++) {
        const x = 0.1 + i * 0.8;
        rope(V(1.5, 13.4, s * 0.1), V(x, sheer(x) + 0.05, s * half(x)), 0.05);
      }
      for (let j = 0; j < 9; j++) {
        const k = 0.07 + j * 0.085,
          f = (x) => V(mix(x, 1.5, k), mix(sheer(x), 13.4, k), s * mix(half(x), 0.1, k));
        rope(f(0.1), f(2.5), 0.02, 0.018);
      }
    }
    // odds and ends: barrels, crates, coils, a chart table, a stool
    X.push(
      ...[
        [3.6, -1.2, 1],
        [4.4, -0.9, 0.9],
        [-3.6, 1.35, 0.95],
      ].flatMap(([x, z, s]) => {
        const y = DECK(x),
          o = [
            paint(
              at(
                turn(
                  [
                    [0, 0],
                    [0.36, 0],
                    [0.46, 0.3],
                    [0.48, 0.55],
                    [0.46, 0.8],
                    [0.36, 1.1],
                    [0.33, 1.06],
                    [0, 1.04],
                  ],
                  18,
                ),
                x,
                y,
                z,
                0,
                0,
                0,
                s,
              ),
              '#8a5a30',
              0.75,
            ),
          ];
        for (const h of [0.17, 0.42, 0.7, 0.94]) {
          const r = ring((0.385 + 0.1 * Math.sin((h / 1.1) * Math.PI)) * s, 0.024, 20, 6).rotateX(
            Math.PI / 2,
          );
          r.translate(x, y + h * s, z);
          o.push(paint(r, '#4a4d52', 0.45, 0.8));
        }
        return o;
      }),
    );
    add(at(box(1.0, 0.8, 0.9, 0.04), -2.4, DECK(-2.4) + 0.4, 1.2, 0, 0.3), '#94683a');
    add(at(box(0.7, 0.6, 0.7, 0.04), -2.3, DECK(-2.4) + 1.1, 1.15, 0, -0.2), '#7a5530');
    for (let i = 0; i < 4; i++)
      add(
        at(ring(0.34 - i * 0.02, 0.06, 22, 6), -1.2, DECK(-1.2) + 0.06 + i * 0.09, 1.5, Math.PI / 2),
        '#b99a68',
        0.95,
      );
    const tx = -6.5,
      ty = 2.75,
      tw = w.narrow ? 2.1 : 2.8,
      td = w.narrow ? 2.85 : 2.0;
    this.table = { x: tx, y: ty + 1.055, w: tw - 0.24, d: td - 0.24 };
    add(at(box(tw, 0.12, td, 0.05), tx, ty + 0.98, 0), '#7b4f2b', 0.5);
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        add(at(box(0.12, 0.95, 0.12, 0.03), tx + a * (tw / 2 - 0.15), ty + 0.47, b * (td / 2 - 0.15)), P);
    // the stern lantern and the mast lantern
    const lamp = (x, y, z, s = 1) => {
      const p = (o, c, r, m, e) => {
        o.scale(s, s, s);
        o.translate(x, y, z);
        add(o, c, r, m, e);
      };
      p(can(0.045, 0.06, 0.55, 10).translate(0, -0.5, 0), '#3b2a18', 0.4, 0.8);
      p(
        turn(
          [
            [0, -0.28],
            [0.27, -0.28],
            [0.29, -0.22],
            [0.22, -0.17],
            [0.19, -0.16],
            [0, -0.16],
          ],
          20,
        ),
        '#a8742c',
        0.32,
        0.9,
      );
      p(
        turn(
          [
            [0.13, -0.17],
            [0.19, -0.06],
            [0.2, 0.06],
            [0.15, 0.2],
            [0, 0.21],
          ],
          18,
        ),
        '#ffb84f',
        0.95,
        0,
        5.5,
      );
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        p(
          can(0.013, 0.013, 0.42, 6).translate(Math.cos(a) * 0.235, 0.01, Math.sin(a) * 0.235),
          '#a8742c',
          0.35,
          0.9,
        );
      }
      p(
        turn(
          [
            [0.27, 0.2],
            [0.29, 0.24],
            [0.18, 0.33],
            [0.09, 0.38],
            [0.07, 0.46],
            [0.03, 0.5],
            [0, 0.5],
          ],
          20,
        ),
        '#a8742c',
        0.32,
        0.9,
      );
      p(at(ring(0.07, 0.014, 14, 6), 0, 0.56, 0), '#a8742c', 0.35, 0.9);
    };
    lamp(-L - 0.1, 4.4, 0, 1.5);
    const lx = tx + tw / 2 - 0.28,
      lz = -td / 2 + 0.3;
    lamp(lx, ty + 1.24, lz, 0.72);
    this.lamps = [V(-L - 0.1, 4.4, 0), V(lx, ty + 1.24, lz)];
    // the mortar: a short fat pot on a carriage
    add(at(box(1.9, 0.5, 1.3, 0.08), mx, DECK(mx) + 0.28, mz), P);
    this.muzzle = V(mx + 0.72, DECK(mx) + 1.92, mz);
    {
      const pot = turn(
        [
          [0, -0.85],
          [0.55, -0.8],
          [0.72, -0.4],
          [0.7, 0.2],
          [0.66, 0.7],
          [0.78, 0.74],
          [0.8, 0.95],
          [0.62, 0.97],
          [0.58, 0.5],
          [0, 0.3],
        ],
        28,
      );
      at(pot, 0, 0, 0, 0, 0, -0.72);
      pot.translate(mx + 0.22, DECK(mx) + 1.12, mz);
      add(pot, '#5a5148', 0.38, 0.85);
      for (const z of [-0.72, 0.72])
        add(
          at(can(0.42, 0.42, 0.16, 18).rotateX(Math.PI / 2), mx - 0.3, DECK(mx) + 0.35, mz + z),
          '#7b4f2b',
          0.7,
        );
    }
    const wood = painted({
      key: 'ship',
      glow: 1,
      head: 'float h1_(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n1_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1_(i),h1_(i+vec2(1,0)),f.x),mix(h1_(i+vec2(0,1)),h1_(i+vec2(1)),f.x),f.y);}',
      frag: `if(pm<.1&&vM.z<.1){float s=1.75+.95*pow(vO.x/8.4,2.)+(vO.x>0.?.9*pow(vO.x/8.4,3.):.25*pow(vO.x/8.4,2.));bool up=abs(vO.y-(vO.x<-4.6?2.75:s-.62))<.02||abs(vO.y-3.79)<.03;vec2 q=up?vec2(vO.x,vO.z*3.4):vec2(vO.x,(vO.y-s)*3.2);float id=floor(q.y),e=abs(fract(q.y)-.5),cut=abs(fract(q.x*.32+h1_(vec2(id,3.))*7.)-.5);float g=n1_(vec2(q.x*2.2+id*7.,q.y*9.))*.6+n1_(vec2(q.x*9.,q.y*34.))*.4;diffuseColor.rgb*=(.55+.75*g)*(.82+.36*h1_(vec2(id,floor(q.x*.32+h1_(vec2(id,3.))*7.))));diffuseColor.rgb*=mix(.32,1.,smoothstep(.5,.455,e))*mix(.5,1.,smoothstep(.5,.494,cut));float low=smoothstep(.7,-.6,vO.y);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.75,.85,.7),low);pr=mix(pr,.5,g*.5);}`,
    });
    this.hull = mesh(join(X.concat(R)), wood);
    g.add(this.hull);
    this.sail();
    this.flags();
    if (!w.band) this.signal = new Signal(this, cloth);
    this.shot();
    this.crew();
    this.chart();
    this.lamp = new T.PointLight('#ffb765', 0, 16, 1.6);
    this.lamp.position.copy(this.lamps[1]).add(V(-0.05, 0.72, 0.22));
    this.lamp2 = new T.PointLight('#ff9d45', 0, 12, 1.7);
    this.lamp2.position.set(-7.9, 5.0, 1.0);
    g.add(this.lamp, this.lamp2);
  }
  sail() {
    // battens cross it; between them it fills like a row of cushions
    const w = this.w,
      U = { uFill: this.uFill, uGust: this.uGust },
      vert = `vec3 cloth(vec2 q){vec2 lo=mix(vec2(3.4,3.55),vec2(-4.5,3.75),q.x),hi=mix(vec2(2.7,11.7),vec2(-3.7,15.6),q.x);vec2 p=mix(lo,hi,q.y);p.x-=.25*sin(q.y*3.1416)*(1.-q.x)-.35*sin(q.y*3.1416)*q.x;float b=sin(clamp(q.x,0.,1.)*3.1416),pan=abs(sin(q.y*6.*3.1416)),slack=1.-uFill;float z=uFill*(1.05*b+.14*pan*b)+slack*(1.0*b+.09*sin(q.x*9.+q.y*3.)*b+.05*sin(q.y*21.))+.10*uFill*sin(q.x*7.-uTime*5.+q.y*4.)*q.x*q.x*(.3+uGust);p.y-=slack*.35*pan*(.4+.6*b);return vec3(p,z-.1);}`;
    const c = cloth(w, {
      vert,
      head: 'uniform float uFill,uGust;',
      uniforms: U,
      key: 'sail',
      thru: 0.3,
      tint: [1, 0.84, 0.6],
      frag: `{float s=abs(fract(vQ.x*7.)-.5),bt=abs(fract(vQ.y*6.+.5)-.5);diffuseColor.rgb=vec3(.86,.76,.58)*(.90+.10*vn(vQ*vec2(5.,7.)))*(.97+.05*vn(vQ*vec2(300.,340.)));diffuseColor.rgb*=1.-.10*smoothstep(.012,.0,s)-.32*smoothstep(.035,.012,bt);float ed=min(min(vQ.x,1.-vQ.x)*7.,min(vQ.y,1.-vQ.y)*9.);diffuseColor.rgb*=mix(.72,1.,smoothstep(.05,.09,ed));}`,
    });
    const o = (this.canvas = new T.Mesh(
      sheet(36, 48, (a, b) => [a, b, 0]),
      c.m,
    ));
    o.customDepthMaterial = c.d;
    o.castShadow = true;
    o.receiveShadow = true;
    o.frustumCulled = false;
    this.group.add(o);
    const B = [];
    for (let i = 0; i <= 6; i++) {
      const k = i / 6,
        a = [mix(3.4, 2.7, k), mix(3.55, 11.7, k)],
        b = [mix(-4.5, -3.7, k), mix(3.75, 15.6, k)],
        bow = 0.35 * Math.sin(k * Math.PI);
      B.push(
        paint(
          pipe(
            [
              V(a[0] + 0.3 - 0.25 * Math.sin(k * Math.PI), a[1], -0.12),
              V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, i === 0 || i === 6 ? 0.02 : -0.2),
              V(b[0] - 0.25 + bow, b[1], -0.12),
            ],
            i === 0 || i === 6 ? 0.13 : 0.055,
            7,
            10,
          ),
          i === 0 || i === 6 ? '#8a5c31' : '#a77a45',
          0.6,
        ),
      );
    }
    this.group.add(mesh(join(B), painted({ key: 'batten' })));
    {
      const a = w.narrow ? -3.45 : -2.85,
        b = w.narrow ? 2.45 : 2.75;
      this.page = [V(a, 11.1, 1), V(b, 11.1, 1), V(b, 4.3, 1), V(a, 4.3, 1)];
    } // where words can go
  }
  flags() {
    const w = this.w,
      n = after.length;
    if (!n) return; // a game with nothing to spell, or no game
    const tex = drawn(256 * n, 256, (x, W, H) => {
      for (let i = 0; i < n; i++) {
        const [bg, fg, kind] = SKIN[i % 5],
          X = i * 256;
        x.fillStyle = bg;
        x.fillRect(X, 0, 256, H);
        if (kind === 1) {
          x.fillStyle = BRAND.rust;
          x.fillRect(X, 0, 256, 30);
          x.fillRect(X, 226, 256, 30);
        }
        if (kind === 2) {
          x.strokeStyle = fg;
          x.lineWidth = 16;
          x.strokeRect(X + 14, 14, 228, 228);
        }
        if (kind === 3) {
          x.fillStyle = BRAND.orange;
          x.beginPath();
          x.moveTo(X, 0);
          x.lineTo(X + 70, 0);
          x.lineTo(X, 70);
          x.moveTo(X + 256, 256);
          x.lineTo(X + 186, 256);
          x.lineTo(X + 256, 186);
          x.fill();
        }
        x.strokeStyle = fg;
        const t = write([after[i]], { height: 1 });
        ink(x, t, X + 128, 128, 150, 150, 36);
      }
    });
    const P = [],
      U = [],
      I = [],
      N = [],
      [a, b] = this.line,
      nm = w.narrow,
      split = this.first,
      rows = n > split ? 2 : 1,
      span = Math.min(nm ? 0.249 : 0.28, 0.985 / Math.max(split, n - split)),
      height = Math.min(this.row * (rows > 1 ? 0.86 : 1.24), (b.x - a.x) * span * 0.96);
    for (let k = 0; k < n; k++) {
      const lower = k >= split,
        count = lower ? n - split : split,
        start = 0.5 - (count * span) / 2 + (lower ? k - split : k) * span + span * 0.043,
        p = a.clone().lerp(b, start),
        q = a.clone().lerp(b, start + span * 0.916);
      if (lower) {
        p.y -= this.row;
        q.y -= this.row;
      }
      for (let j = 0, o = P.length / 3; j <= 8; j++)
        for (let i = 0; i <= 8; i++) {
          P.push(p.x, p.y, q.y);
          U.push(i / 8, 1 - j / 8);
          N.push(k, q.x - p.x, 0);
          if (i < 8 && j < 8) {
            const c = o + j * 9 + i;
            I.push(c, c + 9, c + 1, c + 1, c + 9, c + 10);
          }
        }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
    g.setAttribute('uv', new T.BufferAttribute(new Float32Array(U), 2));
    g.setAttribute('aF', new T.BufferAttribute(new Float32Array(N), 3));
    g.setAttribute('normal', new T.BufferAttribute(new Float32Array(P.length), 3));
    g.setIndex(I);
    const own = before.length,
      delay = 0.72 / Math.max(1, n - own - 1);
    const vert = `vec3 cloth(vec2 q) {
      float k = aF.x;
      // Even a six-letter extension unfurls all the way to the last letter.
      float on = k < ${own}. ? 1. : smoothstep(0.,.36,uMore * 1.16 - (k-${own}.)*${delay.toFixed(4)});
      float d = (1.-q.y)*on;
      float a = uTime*4.2*uFill+k*1.7;
      float x = position.x+aF.y*q.x;
      float y = mix(position.y,position.z,q.x) - .045 - ${height.toFixed(3)}*d;
      float z = (.03+.26*d)*sin(a+q.x*4.2-d*2.6)*mix(.35,1.,uFill)+uFill*.27*d*d;
      x += d*(uFill*.095-uGust*.24+.048*sin(a));
      return vec3(x,y,z*${nm ? '.35' : '.72'} + ${(nm ? 1.88 : 0.74).toFixed(2)});
    }`;
    const c = cloth(w, {
      map: tex,
      vert,
      head: 'attribute vec3 aF;uniform float uFill,uMore,uGust;',
      uniforms: { uFill: this.uFill, uMore: this.uMore, uGust: this.uGust },
      key: 'flags',
      thru: 0.28,
      tint: [1, 0.92, 0.8],
      frag: 'diffuseColor.rgb*=.93+.1*vn(vQ*vec2(140.,150.));',
    });
    c.m.onBeforeCompile = ((f) => (s) => {
      f(s);
      s.vertexShader = s.vertexShader.replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>\nvMapUv=vec2((aF.x+uv.x)/${n}.,uv.y);`,
      );
    })(c.m.onBeforeCompile);
    const o = (this.bunting = new T.Mesh(g, c.m));
    o.frustumCulled = false;
    o.receiveShadow = true;
    this.group.add(o);
  }
  chart() {
    // five seas on one sheet, with room in the middle for writing
    const { x, y, w: W, d: D } = this.table,
      n = 1100,
      m = Math.round((n * D) / W),
      r = rng(8),
      // The chart is just the parchment and its border. Its
      // lettering is separate HTML at the full display resolution.
      px = this.w.few ? 624 : this.w.phone ? 800 : n,
      tex = drawn(px, Math.round((m * px) / n), (c, xres, yres) => {
        c.scale(xres / n, yres / m);
        c.fillStyle = '#e9d6a8';
        c.fillRect(0, 0, n, m);
        for (let i = 0; i < 900; i++) {
          c.fillStyle = `rgba(${r() < 0.5 ? '120,80,30' : '255,246,214'},${0.02 + r() * 0.05})`;
          const R = 5 + r() * 70;
          c.beginPath();
          c.arc(r() * n, r() * m, R, 0, 7);
          c.fill();
        }
        const g = c.createRadialGradient(
          n / 2,
          m / 2,
          Math.min(n, m) * 0.35,
          n / 2,
          m / 2,
          Math.max(n, m) * 0.66,
        );
        g.addColorStop(0, 'rgba(110,64,20,0)');
        g.addColorStop(1, 'rgba(96,52,14,.55)');
        c.fillStyle = g;
        c.fillRect(0, 0, n, m);
        c.strokeStyle = 'rgba(84,50,20,.75)';
        c.lineWidth = 3;
        c.strokeRect(26, 26, n - 52, m - 52);
        c.lineWidth = 1.4;
        c.strokeRect(36, 36, n - 72, m - 72);
        const cs = ['#1f8f5c', '#d9861a', '#cf5570', '#443fae', '#8fb3b2'];
        // A faded bearing rose and islands sit below the writing. The
        // voyage can still be traced when the chart is read to one side.
        c.save();
        c.translate(n * 0.71, m * 0.53);
        const R = Math.min(m, n) * 0.225;
        c.globalAlpha = 0.21;
        c.strokeStyle = '#78311c';
        for (const size of [0.9, 0.96, 1.09]) {
          c.beginPath();
          c.arc(0, 0, R * size, 0, Math.PI * 2);
          c.stroke();
        }
        for (let i = 0; i < 16; i++) {
          const k = R * (i % 4 === 0 ? 1.3 : i % 2 === 0 ? 0.76 : 0.46);
          c.rotate(Math.PI / 8);
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(-R * 0.081, -R * 0.14);
          c.lineTo(0, -k);
          c.closePath();
          c.fillStyle = i % 2 === 0 ? '#794420' : '#386a5c';
          c.fill();
          c.lineTo(R * 0.081, -R * 0.14);
          c.lineTo(0, -k);
          c.stroke();
        }
        c.restore();
        c.save();
        c.globalAlpha = 0.23;
        c.lineWidth = 3;
        c.strokeStyle = '#5d452d';
        const islands = rng(87);
        for (let i = 0; i < 5; i++) {
          c.save();
          c.translate(n * (0.205 + 0.069 * (i % 3)), m * (0.23 + 0.123 * i));
          c.rotate(-0.94 + i * 0.26);
          c.scale(0.82, 1.1);
          c.beginPath();
          for (let j = 0; j < 28; j++) {
            const a = (j / 28) * Math.PI * 2,
              d = 0.67 + 0.45 * islands();
            c.lineTo(82 * d * Math.cos(a), 36 * d * Math.sin(a));
          }
          c.closePath();
          c.fillStyle = cs[i];
          c.fill();
          c.stroke();
          c.restore();
        }
        c.restore();
        c.lineCap = 'round';
        for (let k = 0; k < 5; k++)
          for (let i = 0; i < 9; i++) {
            const edge = k / 5,
              t = edge + i / 45,
              top = i % 2,
              X = 60 + t * (n - 120),
              Y = top ? 62 + r() * 14 : m - 62 - r() * 14;
            c.strokeStyle = cs[k];
            c.lineWidth = 4;
            c.globalAlpha = 0.75;
            c.beginPath();
            c.moveTo(X, Y);
            c.quadraticCurveTo(X + 9, Y - 11, X + 18, Y);
            c.quadraticCurveTo(X + 25, Y + 6, X + 32, Y);
            c.stroke();
          }
        c.globalAlpha = 1;
        c.setLineDash([13, 11]);
        c.strokeStyle = '#b8360c';
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(70, m - 92);
        c.bezierCurveTo(n * 0.3, m - 60, n * 0.6, m - 130, n - 90, m - 96);
        c.stroke();
        c.setLineDash([]);
        c.translate(n - 86, m - 98);
        for (let i = 0; i < 3; i++) {
          c.rotate(Math.PI / 3);
          c.lineWidth = 9;
          c.beginPath();
          c.moveTo(-17, 0);
          c.lineTo(17, 0);
          c.stroke();
        }
      });
    const g = sheet(30, 20, (a, b) => {
      const e = Math.max(Math.abs(a - 0.5), Math.abs(b - 0.5)) * 2;
      return [
        (a - 0.5) * W,
        0.012 + 0.05 * Math.pow(e, 9) + 0.02 * Math.exp(-Math.pow((a + b * 0.25 - 0.62) / 0.05, 2)) * (1 - e),
        (0.5 - b) * -D,
      ];
    });
    {
      const u = g.attributes.uv;
      for (let i = 0; i < u.count; i++) u.setY(i, 1 - u.getY(i));
    }
    g.computeVertexNormals();
    const o = new T.Mesh(g, new T.MeshStandardMaterial({ map: tex, roughness: 0.95, side: T.DoubleSide }));
    o.receiveShadow = true;
    o.position.set(x, y, 0);
    this.group.add(o);
    const e = 0.8,
      q = 0.74;
    this.sheet = [
      V(x - (W / 2) * e, y + 0.03, (-D / 2) * q),
      V(x + (W / 2) * e, y + 0.03, (-D / 2) * q),
      V(x + (W / 2) * e, y + 0.03, (D / 2) * q),
      V(x - (W / 2) * e, y + 0.03, (D / 2) * q),
    ];
  }
  shot() {
    // the cannonball
    const b = bomb({ fine: 0.8 }),
      g = (this.ball = new T.Group()),
      k = painted({ key: 'ball', coat: 0.7, glow: 1 });
    g.add(
      mesh(
        join([
          paint(b.body, '#15161a', 0.32),
          paint(b.cap, '#26272d', 0.4, 0.3),
          paint(b.crack, BRAND.ivory, 0.5, 0, 0.7),
          paint(b.fuse, '#d9c9a4', 0.9),
        ]),
        k,
      ),
    );
    this.star = mesh(paint(b.star, BRAND.orange, 0.5, 0, 3), painted({ key: 'star', glow: 1 }), {
      cast: false,
    });
    g.add(this.star);
    g.scale.setScalar(0.82);
    g.position.copy(this.muzzle);
    g.rotation.z = -0.35;
    this.group.add(g);
  }
  crew() {
    this.L = new Limbs(this.w, 190, { rough: 0.8, sheen: 0.5 });
    this.L.mesh.frustumCulled = false;
    this.group.add(this.L.mesh);
    const C = (c) => new T.Color(c);
    this.c = {
      ink: C('#16181d'),
      white: C('#f3efe6'),
      beak: C('#ff9a2e'),
      skin: C('#8a5a3c'),
      coat: C('#234a52'),
      scarf: C('#d8432b'),
      boots: C('#3a2a20'),
    };
    this.two = new Crew(this.w, this, { deck: DECK, rail: (x) => V(x, sheer(x) + 0.12, half(x) + 0.05) });
    this.group.add(this.two.group);
  }
  fizz(p, t, flap = 0) {
    // the penguin
    const L = this.L,
      c = this.c,
      s = 1.12,
      f = (x, y, z) => V(p.x + x * s, p.y + y * s, p.z + z * s),
      b = Math.sin(t * 2.4) * 0.03;
    L.add(f(0, 0.34, 0), f(b * 0.6, 0.92, 0), 0.37 * s, 0.3 * s, c.ink);
    L.add(f(0.1, 0.34, 0.1), f(0.1 + b * 0.6, 0.82, 0.09), 0.32 * s, 0.24 * s, c.white, 0.2);
    L.add(f(b, 1.12, 0), f(b, 1.25, 0), 0.29 * s, 0.27 * s, c.ink);
    L.add(f(b + 0.12, 1.12, 0.12), f(b + 0.12, 1.18, 0.12), 0.17 * s, 0.15 * s, c.white, 0.2);
    L.add(f(b + 0.26, 1.14, 0.13), f(b + 0.5, 1.09, 0.17), 0.075 * s, 0.02 * s, c.beak, 0.4);
    L.add(f(b + 0.2, 1.27, 0.2), f(b + 0.215, 1.27, 0.205), 0.045 * s, 0.045 * s, c.ink, 0.9);
    L.add(f(b + 0.235, 1.285, 0.235), f(b + 0.236, 1.285, 0.236), 0.014 * s, 0.014 * s, c.white, 0.9);
    for (const z of [-1, 1]) {
      const a = -0.95 + flap * (1.5 + 0.5 * Math.sin(t * 22)) + 0.12 * Math.sin(t * 2 + z);
      L.add(
        f(b * 0.7, 0.92, z * 0.28),
        f(b * 0.7 - 0.05, 0.92 + Math.sin(a) * 0.5, z * (0.28 + Math.cos(a) * 0.5)),
        0.085 * s,
        0.05 * s,
        c.ink,
      );
      L.add(f(0.12, 0.05, z * 0.15), f(0.34, 0.02, z * 0.18), 0.07 * s, 0.05 * s, c.beak, 0.3);
    }
    L.add(f(b, 0.98, 0), f(b, 1.0, 0), 0.285 * s, 0.28 * s, c.scarf);
    L.add(
      f(b - 0.2, 0.95, 0.1),
      f(b - 0.55 - 0.1 * this.fill, 0.85 + 0.12 * Math.sin(t * 7), 0.2),
      0.09 * s,
      0.06 * s,
      c.scarf,
    );
  }
  update(dt, sea, u) {
    const w = this.w,
      t = w.t,
      g = this.group,
      a = sea.air;
    this.fill += (a - this.fill) * Math.min(1, dt * (a < this.fill ? 3.2 : 1.6));
    this.signal?.tick(dt);
    this.uFill.value = this.fill;
    this.uMore.value += (this.more - this.uMore.value) * Math.min(1, dt * 2.4);
    this.uGust.value *= Math.exp(-dt * 1.8);
    const c = Math.cos(this.yaw),
      s = -Math.sin(this.yaw),
      h = (d) => sea.at(this.x + c * d, this.z + s * d),
      f = h(5.5),
      b = h(-5.5),
      m = h(0),
      [gx, gz] = sea.slope(this.x, this.z, 2.4),
      y = (f + b + m) / 3 + 0.12 + this.lift,
      k = Math.min(1, dt * (a > 0.5 ? 3.5 : 1.2));
    this.y += (y - this.y) * (this.fresh ? k : 1);
    const p = Math.atan2(f - b, 11) * 0.8 * (this.calm ?? 1) + (this.lift > 0 ? 0.05 * Math.sin(t * 0.9) : 0),
      r = (gx * -s + gz * c) * 0.28 * (this.calm ?? 1) - 0.07 * this.fill + this.heel;
    this.pitch += (p - this.pitch) * (this.fresh ? k : 1);
    this.roll += (r - this.roll) * (this.fresh ? k : 1);
    this.fresh = 1;
    g.position.set(this.x, this.y, this.z);
    g.rotation.set(0, 0, 0);
    g.rotation.order = 'YZX';
    g.rotation.y = this.yaw;
    g.rotation.z = this.reading ? 0 : this.pitch;
    g.rotation.x = this.reading ? 0 : this.roll;
    g.updateMatrixWorld(true);
    // the crew
    const L = this.L,
      C = this.c;
    L.begin();
    const tick = Math.sin(t * 0.6);
    if (u < 2.45 || u > 3.55) {
      const p0 = V(-7.45, 2.75, 0.1);
      person(L, p0, 1, 0.15 + 0.2 * tick, {
        size: 1.05,
        skin: C.skin,
        top: C.coat,
        legs: C.boots,
        dress: 'coat',
        hat: null,
        turban: C.scarf,
        look: 0.4 * tick,
        arms: [V(-7.1, 3.85, -0.35), V(-7.05, 3.85, 0.45)],
      });
    }
    if (!this.signal?.sail.visible && guest === 'fizz')
      this.fizz(
        V(2.35, 11.95, 0.1), // on the yard, hoisting his flags
        t,
        clamp(this.uGust.value * 1.4 + (this.lift > 0.5 ? 0.8 : 0)),
      );
    this.two.update(dt, u, { shot: this.shotAt });
    L.end();
    this.lamp.intensity = (w.light.lamp ?? 0) * (1 + 0.06 * Math.sin(t * 9) + 0.05 * Math.sin(t * 13.7));
    this.lamp2.intensity = this.lamp.intensity * 0.7;
  }
}
function flip(g) {
  const i = g.index.array;
  for (let k = 0; k < i.length; k += 3) {
    const a = i[k];
    i[k] = i[k + 2];
    i[k + 2] = a;
  }
  g.computeVertexNormals();
  return g;
}
