/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands on the floor: clay lamps, a brass lamp, flames, marigolds, bowls of powder, plates and leaves.
import {
  V,
  paint,
  at,
  join,
  painted,
  ball,
  can,
  ring,
  turn,
  pipe,
  sheet,
  mesh,
  Many,
  geo,
} from '../kit/geo.js';
import { rng, TAU } from '../line/knot.js';
import * as T from '../kit/three.min.js';

const BRASS = '#d9a441',
  CLAY = '#9c4a26',
  mixc = (a, b, k) => a + (b - a) * k;
/* a clay lamp: a saucer pinched into a spout, oil in it, a cotton wick lying in the spout */
export function diya() {
  const pull = (g) => {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i),
        y = p.getY(i),
        r = Math.hypot(x, z),
        a = Math.atan2(x, z),
        k = Math.exp(-a * a * 3.2),
        f = 1 + k * 0.42 * Math.min(1, r / 0.7);
      p.setXYZ(i, x * f * (1 - k * 0.14), y + k * r * 0.1, z * f);
    }
    g.computeVertexNormals();
    return g;
  };
  const bowl = pull(
      turn(
        [
          [0, 0],
          [0.42, 0],
          [0.62, 0.05],
          [0.86, 0.22],
          [1, 0.42],
          [1.03, 0.47],
          [0.99, 0.5],
          [0.94, 0.46],
          [0.8, 0.28],
          [0.56, 0.14],
          [0, 0.1],
        ],
        44,
      ),
    ),
    band = pull(
      turn(
        [
          [0.93, 0.285],
          [0.99, 0.33],
          [0.985, 0.36],
          [0.95, 0.36],
        ],
        44,
      ),
    ),
    oil = pull(
      turn(
        [
          [0.835, 0.335],
          [0, 0.335],
        ],
        40,
      ),
    );
  oil.scale(1, 1, 1);
  const wick = pipe(
      [V(0, 0.33, 0.1), V(0.05, 0.37, 0.5), V(-0.02, 0.42, 0.9), V(0, 0.52, 1.22)],
      (t) => 0.07 - t * 0.015,
      8,
      14,
    ),
    ash = at(ball(0.062, 8, 6), 0, 0.53, 1.23);
  return join([
    paint(bowl, CLAY, 0.82),
    paint(band, '#c9743c', 0.8),
    paint(oil, '#5a3206', 0.04),
    paint(wick, '#d9c9a4', 0.9),
    paint(ash, '#160d08', 0.95, 0, 0),
  ]);
}
/* a standing brass lamp, 1 unit tall, five wicks */
export function tall() {
  const stem = turn(
      [
        [0, 0],
        [0.3, 0],
        [0.315, 0.012],
        [0.3, 0.03],
        [0.235, 0.05],
        [0.13, 0.068],
        [0.08, 0.09],
        [0.055, 0.12],
        [0.09, 0.14],
        [0.055, 0.16],
        [0.034, 0.19],
        [0.03, 0.28],
        [0.05, 0.3],
        [0.075, 0.32],
        [0.05, 0.34],
        [0.03, 0.36],
        [0.027, 0.47],
        [0.045, 0.49],
        [0.066, 0.505],
        [0.045, 0.52],
        [0.027, 0.54],
        [0.026, 0.66],
        [0.05, 0.685],
        [0.06, 0.7],
        [0.12, 0.705],
        [0.2, 0.72],
        [0.245, 0.75],
        [0.25, 0.762],
        [0.238, 0.762],
        [0.19, 0.74],
        [0.1, 0.73],
        [0.04, 0.735],
        [0.03, 0.77],
        [0.05, 0.8],
        [0.062, 0.83],
        [0.045, 0.86],
        [0.024, 0.885],
        [0.035, 0.9],
        [0.03, 0.925],
        [0.008, 0.97],
        [0, 1],
      ],
      56,
    ),
    oil = turn(
      [
        [0.222, 0.7535],
        [0, 0.7535],
      ],
      48,
    ),
    P = [paint(stem, BRASS, 0.24, 1), paint(oil, '#6b3d08', 0.04)];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU,
      s = Math.sin(a),
      c = Math.cos(a);
    P.push(
      paint(
        pipe(
          [V(s * 0.14, 0.756, c * 0.14), V(s * 0.22, 0.765, c * 0.22), V(s * 0.275, 0.79, c * 0.275)],
          0.012,
          6,
          6,
        ),
        '#e6d7b2',
        0.9,
      ),
      paint(at(ball(0.013, 8, 6), s * 0.277, 0.792, c * 0.277), '#160d08', 0.9),
    );
  }
  P.push(paint(at(can(0.004, 0.004, 0.02), 0, 0.5, 0), BRASS, 0.3, 1));
  const g = join(P);
  return g;
}
export const WICKS = Array.from({ length: 5 }, (_, i) => [
  Math.sin((i / 5) * TAU) * 0.277,
  0.8,
  Math.cos((i / 5) * TAU) * 0.277,
]);
/* flames */
export class Flames {
  constructor(n, time) {
    this.n = n;
    const g = new T.InstancedBufferGeometry(),
      q = new T.PlaneGeometry(1, 1, 1, 8);
    g.index = q.index;
    g.setAttribute('position', q.attributes.position);
    g.setAttribute('uv', q.attributes.uv);
    this.a = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(T.DynamicDrawUsage);
    this.b = new T.InstancedBufferAttribute(new Float32Array(n * 2), 2).setUsage(T.DynamicDrawUsage);
    g.setAttribute('iA', this.a);
    g.setAttribute('iB', this.b);
    g.instanceCount = 0;
    this.g = g;
    const m = new T.ShaderMaterial({
      uniforms: { uT: time, uWind: { value: new T.Vector2() } },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader:
        'attribute vec4 iA;attribute vec2 iB;varying vec2 vU;varying float vK,vS;uniform float uT;uniform vec2 uWind;void main(){vU=uv;vK=iB.x;vS=iB.y;float t=uT*(6.+iB.y)+iB.y*40.,y=uv.y;vec2 w=uWind+vec2(sin(t*.31+iB.y*9.)*.22+sin(t*.83)*.10,0.);float h=.92+.12*sin(t*1.7)+.06*sin(t*3.1);vec3 p=iA.xyz+vec3(position.x*1.0*iA.w+w.x*y*y*iA.w*.5,(y-.14)*iA.w*2.3*h,w.y*y*y*iA.w*.5);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
      fragmentShader:
        'varying vec2 vU;varying float vK,vS;void main(){vec2 p=vec2(vU.x-.5,vU.y);float y=p.y,w=.40*pow(max(y,0.),.42)*pow(max(1.-y,0.),.82)*1.25;float d=abs(p.x)/max(w,.001);float a=smoothstep(1.,.35,d);float core=smoothstep(.75,.0,length(vec2(p.x*3.6,(y-.36)*1.75)));vec3 c=mix(vec3(1.,.30,.04),vec3(1.,.66,.22),core);c=mix(c,vec3(1.,.90,.62),core*core);float base=smoothstep(.26,.06,y);c=mix(c,vec3(.10,.22,.9),base*.75);float hot=mix(3.,15.,core)*(1.-.82*base);float halo=exp(-dot(vec2(p.x*2.4,(y-.36)*1.5),vec2(p.x*2.4,(y-.36)*1.5))*9.)*.55*smoothstep(.5,.3,abs(p.x))*smoothstep(0.,.1,y)*smoothstep(1.,.85,y);gl_FragColor=vec4((c*hot*a+vec3(1.,.45,.12)*halo)*vK,1.);}',
    });
    this.mesh = new T.Mesh(g, m);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 5;
    this.wind = m.uniforms.uWind.value;
  }
  begin() {
    this.i = 0;
  }
  add(x, y, z, size, k, seed) {
    const i = this.i;
    if (i >= this.n || k <= 0.003) return;
    this.i++;
    this.a.array.set([x, y, z, size * (0.45 + 0.55 * k)], i * 4);
    this.b.array.set([k, seed], i * 2);
  }
  end() {
    this.g.instanceCount = this.i;
    this.a.needsUpdate = this.b.needsUpdate = true;
  }
}
/* a marigold head, radius 1, and one loose petal */
export function marigold(seed = 1) {
  const r = rng(seed),
    P = [],
    rows = [
      [0.98, 17, 0.1, 0.34],
      [0.84, 16, 0.42, 0.38],
      [0.66, 14, 0.74, 0.38],
      [0.46, 11, 1.02, 0.34],
      [0.25, 7, 1.25, 0.28],
    ],
    c = new T.Color();
  rows.forEach(([rad, n, tilt, size], k) => {
    for (let i = 0; i < n; i++) {
      const a = ((i + (k % 2) * 0.5 + (r() - 0.5) * 0.35) / n) * TAU,
        w = size * (0.9 + r() * 0.3),
        l = size * (1.15 + r() * 0.35),
        g = sheet(2, 2, (u, v) => {
          const x = (u - 0.5) * w * Math.sin(Math.PI * Math.min(0.94, 0.22 + v * 0.7)) * 1.35,
            ruff = Math.sin(u * 9 + i) * 0.05 * v;
          return [x, Math.abs(u - 0.5) * -0.1 + ruff + v * v * 0.16, v * l];
        });
      g.rotateX(-tilt - (r() - 0.5) * 0.2);
      g.translate(0, k * 0.1, rad - l * 0.75);
      g.rotateY(a);
      c.setHSL(0.085 + r() * 0.035 - k * 0.006, 1, 0.47 + r() * 0.08);
      P.push(paint(g, c, 0.62));
    }
  });
  P.push(paint(at(ball(0.6, 9, 5), 0, 0.12, 0, 0, 0, 0, [1, 0.55, 1]), '#c25a00', 0.8));
  return join(P);
}
export const petal = () =>
  sheet(4, 5, (u, v) => {
    const x = (u - 0.5) * Math.sin(Math.PI * Math.min(0.95, 0.14 + v * 0.74));
    return [
      x * 0.8,
      0.12 - Math.pow(Math.abs(u - 0.5) * 2, 2) * 0.1 + (v - 0.5) * (v - 0.5) * 0.5,
      (v - 0.5) * 1.2,
    ];
  });
/* a brass bowl, radius 1; the powder in it is a separate heap */
export const bowl = () =>
  paint(
    turn(
      [
        [0, 0],
        [0.5, 0],
        [0.54, 0.04],
        [0.52, 0.08],
        [0.74, 0.2],
        [0.93, 0.45],
        [1, 0.74],
        [1.05, 0.78],
        [1.03, 0.82],
        [0.96, 0.8],
        [0.88, 0.5],
        [0.68, 0.24],
        [0.4, 0.14],
        [0, 0.12],
      ],
      48,
    ),
    BRASS,
    0.22,
    1,
  );
export const heap = () => {
  const g = turn(
      [
        [0.93, 0.6],
        [0.8, 0.7],
        [0.55, 0.86],
        [0.3, 1.0],
        [0.12, 1.08],
        [0, 1.1],
      ],
      40,
    ),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i);
    p.setY(
      i,
      p.getY(i) +
        0.025 * Math.sin(x * 9 + 1) * Math.sin(z * 11) +
        0.012 * Math.sin(x * 31) * Math.sin(z * 27),
    );
  }
  g.computeVertexNormals();
  return g;
};
/* loose grains in the air: thrown from somewhere, they fall, and fade as they land */
export class Air {
  constructor(n, time, soft = false) {
    this.n = n;
    this.i = 0;
    this.dirty = false;
    const g = (this.g = new T.BufferGeometry()),
      f = (k, s) => {
        const a = new T.BufferAttribute(new Float32Array(n * s), s).setUsage(T.DynamicDrawUsage);
        g.setAttribute(k, a);
        return a;
      };
    this.p = f('position', 3);
    this.v = f('aV', 3);
    this.c = f('aC', 4);
    this.o = f('aO', 2);
    for (let i = 0; i < n; i++) this.o.array[i * 2] = -99;
    this.u = { uT: time, uPx: { value: 1 }, uL: { value: new T.Vector3(1, 0.9, 0.8) } };
    this.pts = new T.Points(
      g,
      new T.ShaderMaterial({
        uniforms: this.u,
        transparent: true,
        depthWrite: false,
        vertexShader:
          'attribute vec3 aV;attribute vec4 aC;attribute vec2 aO;uniform float uT,uPx;varying vec4 vC;void main(){float t=uT-aO.x;vec3 p=position+aV*t+vec3(0.,-4.9*aC.w*t*t,0.);float k=t<0.||t>aO.y||p.y<0.?0.:1.;vC=vec4(aC.rgb,k*smoothstep(aO.y,aO.y*.6,t));vec4 q=projectionMatrix*viewMatrix*vec4(p,1.);gl_Position=k>0.?q:vec4(9.);gl_PointSize=uPx*(1.+.5*p.y);}',
        fragmentShader: `uniform vec3 uL;varying vec4 vC;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4(vC.rgb*uL,vC.a*${soft ? '.07*pow(1.-r*r,3.)' : '(1.-r*.5)'});}`,
      }),
    );
    this.pts.frustumCulled = false;
    this.pts.renderOrder = 4;
  }
  add(t, life, x, y, z, vx, vy, vz, r, g, b, heavy = 1) {
    const i = (this.i = (this.i + 1) % this.n);
    this.p.setXYZ(i, x, y, z);
    this.v.setXYZ(i, vx, vy, vz);
    this.c.setXYZW(i, r, g, b, heavy);
    this.o.setXY(i, t, life);
    this.dirty = true;
  }
  send() {
    if (!this.dirty) return;
    this.dirty = false;
    for (const a of [this.p, this.v, this.c, this.o]) a.needsUpdate = true;
  }
}
/* a brass plate, radius 1, turned up at the edge. Words lie on it, so the middle is brushed and evenly lit */
export const plate = () =>
  turn(
    [
      [0, 0.012],
      [0.5, 0.012],
      [0.8, 0.013],
      [0.835, 0.017],
      [0.86, 0.034],
      [0.885, 0.072],
      [0.905, 0.088],
      [0.93, 0.088],
      [0.965, 0.08],
      [1, 0.082],
      [1.012, 0.088],
      [1.004, 0.096],
      [0.965, 0.096],
      [0.93, 0.1],
      [0.9, 0.1],
      [0.87, 0.084],
    ].reverse(),
    96,
  );
export function plateStuff(glow) {
  const m = painted({
    uniforms: { uGlowP: glow },
    head: 'uniform float uGlowP;float hb(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float nb(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hb(i),hb(i+vec2(1,0)),f.x),mix(hb(i+vec2(0,1)),hb(i+vec2(1)),f.x),f.y);}',
    frag: 'float rr=length(vO.xz),aa=atan(vO.z,vO.x);float br=nb(vec2(rr*190.,aa*5.))*.6+nb(vec2(rr*420.,aa*9.+3.))*.4;float mid=smoothstep(.84,.80,rr);diffuseColor.rgb*=.86+.24*br-.10*smoothstep(.5,.9,nb(vO.xz*4.))*mid;pr=mix(.26,.5,mid)+.12*br;pm=mix(1.,.55,mid);glowC=vec3(.62,.40,.13)*(uGlowP*mid*(.9+.16*br)*(.86+.14*cos(aa*2.+.6)));',
  });
  return m;
}
/* a plantain leaf laid flat, tip to the left. w and h are its size; the middle stays even, because words lie on it */
export function leaf(w, h, cut) {
  const nx = 90,
    ny = 26,
    g = sheet(nx, ny, (u, v) => {
      const x = u - 0.5,
        s = (v - 0.5) * 2,
        wide = cut
          ? Math.min(1, Math.pow(Math.min(1, (1 - u) * 9 + 0.0001), 0.34)) *
            Math.min(1, 0.93 + 0.07 * Math.sin(u * 9))
          : Math.pow(Math.min(1, u * 2.4 + 0.0001), 0.55) * Math.pow(Math.min(1, (1 - u) * 14 + 0.0001), 0.3),
        e = Math.abs(s),
        y =
          0.006 +
          (0.01 * Math.sin(u * 21 + s * 2) * e * e +
            0.012 * e * e * e +
            0.007 * Math.sin(u * 47 + s * 5) * e * e * e) *
            Math.min(1, h * h * 2.2);
      return [x * w, y, s * h * 0.5 * wide * (1 + 0.012 * Math.sin(u * 63 + (s > 0 ? 2 : 0)))];
    });
  return paint(g, '#ffffff', 0.4);
}
export function leafStuff(cut) {
  return painted({
    side: T.DoubleSide,
    key: 'leaf' + cut,
    vhead: 'varying vec2 vLf;',
    vert: 'vLf=uv;',
    head: 'varying vec2 vLf;float hb(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float nb(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hb(i),hb(i+vec2(1,0)),f.x),mix(hb(i+vec2(0,1)),hb(i+vec2(1)),f.x),f.y);}',
    frag: `vec2 q=vO.xz;float s=abs(vLf.y-.5)*2.,lean=q.x*1.-s*s*.02;float vein=nb(vec2(lean*260.,s*2.+7.)),vein2=nb(vec2(lean*70.,s*1.5));vec3 g0=mix(vec3(.020,.075,.018),vec3(.036,.115,.026),vein*.5+vein2*.5);g0=mix(g0,vec3(.060,.125,.022),smoothstep(.55,.95,nb(q*7.))*.35);float rib=smoothstep(.030,.012,s);g0=mix(g0,vec3(.13,.20,.055),rib*.8);g0=mix(g0,vec3(.11,.075,.025),smoothstep(.965,1.,s)*.7);diffuseColor.rgb=g0;pr=.46+.16*vein;pm=0.;`,
  });
}
export {
  T,
  V,
  paint,
  at,
  join,
  painted,
  mesh,
  Many,
  ball,
  can,
  ring,
  turn,
  pipe,
  sheet,
  geo,
  rng,
  TAU,
  mixc,
};
