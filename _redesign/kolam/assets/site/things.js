// What stands on the floor: clay lamps, a brass lamp, flames, marigolds, bowls of powder, plates and leaves.
import * as T from './kit/three.min.js';
import { V, paint, at, join, painted, ball, can, ring, turn, pipe, sheet, mesh, Many, geo } from './kit/geo.js';
import { rng, TAU } from './knot.js';

const BRASS = '#d9a441', CLAY = '#9c4a26', mixc = (a, b, k) => a + (b - a) * k;
/* a clay lamp: a saucer pinched into a spout, oil in it, a cotton wick lying in the spout */
export function diya() {
  const pull = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), r = Math.hypot(x, z), a = Math.atan2(x, z), k = Math.exp(-a * a * 3.2), f = 1 + k * .42 * Math.min(1, r / .7); p.setXYZ(i, x * f * (1 - k * .14), y + k * r * .10, z * f); } g.computeVertexNormals(); return g; };
  const bowl = pull(turn([[0, 0], [.42, 0], [.62, .05], [.86, .22], [1, .42], [1.03, .47], [.99, .5], [.94, .46], [.8, .28], [.56, .14], [0, .1]], 44)), band = pull(turn([[.93, .285], [.99, .33], [.985, .36], [.95, .36]], 44)), oil = pull(turn([[.835, .335], [0, .335]], 40)); oil.scale(1, 1, 1);
  const wick = pipe([V(0, .33, .1), V(.05, .37, .5), V(-.02, .42, .9), V(0, .52, 1.22)], t => .07 - t * .015, 8, 14), ash = at(ball(.062, 8, 6), 0, .53, 1.23);
  return join([paint(bowl, CLAY, .82), paint(band, '#c9743c', .8), paint(oil, '#5a3206', .04), paint(wick, '#d9c9a4', .9), paint(ash, '#160d08', .95, 0, 0)]);
}
/* a standing brass lamp, 1 unit tall, five wicks */
export function tall() {
  const stem = turn([[0, 0], [.30, 0], [.315, .012], [.30, .03], [.235, .05], [.13, .068], [.08, .09], [.055, .12], [.09, .14], [.055, .16], [.034, .19], [.03, .28], [.05, .30], [.075, .32], [.05, .34], [.03, .36], [.027, .47], [.045, .49], [.066, .505], [.045, .52], [.027, .54], [.026, .66], [.05, .685], [.06, .70], [.12, .705], [.20, .72], [.245, .75], [.25, .762], [.238, .762], [.19, .74], [.1, .73], [.04, .735], [.03, .77], [.05, .80], [.062, .83], [.045, .86], [.024, .885], [.035, .90], [.03, .925], [.008, .97], [0, 1]], 56), oil = turn([[.222, .7535], [0, .7535]], 48), P = [paint(stem, BRASS, .24, 1), paint(oil, '#6b3d08', .04)];
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, s = Math.sin(a), c = Math.cos(a); P.push(paint(pipe([V(s * .14, .756, c * .14), V(s * .22, .765, c * .22), V(s * .275, .79, c * .275)], .012, 6, 6), '#e6d7b2', .9), paint(at(ball(.013, 8, 6), s * .277, .792, c * .277), '#160d08', .9)); }
  P.push(paint(at(can(.004, .004, .02), 0, .5, 0), BRASS, .3, 1)); const g = join(P); return g;
}
export const WICKS = Array.from({ length: 5 }, (_, i) => [Math.sin(i / 5 * TAU) * .277, .80, Math.cos(i / 5 * TAU) * .277]);
/* flames */
export class Flames {
  constructor(n, time) {
    this.n = n; const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1, 1, 8); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); this.a = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(T.DynamicDrawUsage); this.b = new T.InstancedBufferAttribute(new Float32Array(n * 2), 2).setUsage(T.DynamicDrawUsage); g.setAttribute('iA', this.a); g.setAttribute('iB', this.b); g.instanceCount = 0; this.g = g;
    const m = new T.ShaderMaterial({ uniforms: { uT: time, uWind: { value: new T.Vector2() } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute vec4 iA;attribute vec2 iB;varying vec2 vU;varying float vK,vS;uniform float uT;uniform vec2 uWind;void main(){vU=uv;vK=iB.x;vS=iB.y;float t=uT*(6.+iB.y)+iB.y*40.,y=uv.y;vec2 w=uWind+vec2(sin(t*.31+iB.y*9.)*.22+sin(t*.83)*.10,0.);float h=.92+.12*sin(t*1.7)+.06*sin(t*3.1);vec3 p=iA.xyz+vec3(position.x*1.0*iA.w+w.x*y*y*iA.w*.5,(y-.14)*iA.w*2.3*h,w.y*y*y*iA.w*.5);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
      fragmentShader: 'varying vec2 vU;varying float vK,vS;void main(){vec2 p=vec2(vU.x-.5,vU.y);float y=p.y,w=.40*pow(max(y,0.),.42)*pow(max(1.-y,0.),.82)*1.25;float d=abs(p.x)/max(w,.001);float a=smoothstep(1.,.35,d);float core=smoothstep(.75,.0,length(vec2(p.x*3.6,(y-.36)*1.75)));vec3 c=mix(vec3(1.,.30,.04),vec3(1.,.66,.22),core);c=mix(c,vec3(1.,.90,.62),core*core);float base=smoothstep(.26,.06,y);c=mix(c,vec3(.10,.22,.9),base*.75);float hot=mix(3.,15.,core)*(1.-.82*base);float halo=exp(-dot(vec2(p.x*2.4,(y-.36)*1.5),vec2(p.x*2.4,(y-.36)*1.5))*9.)*.55*smoothstep(.5,.3,abs(p.x))*smoothstep(0.,.1,y)*smoothstep(1.,.85,y);gl_FragColor=vec4((c*hot*a+vec3(1.,.45,.12)*halo)*vK,1.);}' });
    this.mesh = new T.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 5; this.wind = m.uniforms.uWind.value;
  }
  begin() { this.i = 0; } add(x, y, z, size, k, seed) { const i = this.i; if (i >= this.n || k <= .003) return; this.i++; this.a.array.set([x, y, z, size * (.45 + .55 * k)], i * 4); this.b.array.set([k, seed], i * 2); } end() { this.g.instanceCount = this.i; this.a.needsUpdate = this.b.needsUpdate = true; }
}
/* a marigold head, radius 1, and one loose petal */
export function marigold(seed = 1) {
  const r = rng(seed), P = [], rows = [[.98, 17, .10, .34], [.84, 16, .42, .38], [.66, 14, .74, .38], [.46, 11, 1.02, .34], [.25, 7, 1.25, .28]], c = new T.Color(); rows.forEach(([rad, n, tilt, size], k) => { for (let i = 0; i < n; i++) { const a = (i + (k % 2) * .5 + (r() - .5) * .35) / n * TAU, w = size * (.9 + r() * .3), l = size * (1.15 + r() * .35), g = sheet(3, 3, (u, v) => { const x = (u - .5) * w * Math.sin(Math.PI * Math.min(.94, .22 + v * .7)) * 1.35, ruff = Math.sin(u * 9 + i) * .05 * v; return [x, Math.abs(u - .5) * -.10 + ruff + v * v * .16, v * l]; }); g.rotateX(-tilt - (r() - .5) * .2); g.translate(0, k * .10, rad - l * .75); g.rotateY(a); c.setHSL(.085 + r() * .035 - k * .006, 1, .47 + r() * .08); P.push(paint(g, c, .62)); } });
  P.push(paint(at(ball(.6, 14, 8), 0, .12, 0, 0, 0, 0, [1, .55, 1]), '#c25a00', .8)); return join(P);
}
export const petal = () => sheet(4, 5, (u, v) => { const x = (u - .5) * Math.sin(Math.PI * Math.min(.95, .14 + v * .74)); return [x * .8, .12 - Math.pow(Math.abs(u - .5) * 2, 2) * .1 + (v - .5) * (v - .5) * .5, (v - .5) * 1.2]; });
/* a brass bowl, radius 1; the powder in it is a separate heap */
export const bowl = () => paint(turn([[0, 0], [.5, 0], [.54, .04], [.52, .08], [.74, .2], [.93, .45], [1, .74], [1.05, .78], [1.03, .82], [.96, .8], [.88, .5], [.68, .24], [.4, .14], [0, .12]], 48), BRASS, .22, 1);
export const heap = () => { const g = turn([[.93, .60], [.8, .70], [.55, .86], [.3, 1.0], [.12, 1.08], [0, 1.1]], 40), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, p.getY(i) + .025 * Math.sin(x * 9 + 1) * Math.sin(z * 11) + .012 * Math.sin(x * 31) * Math.sin(z * 27)); } g.computeVertexNormals(); return g; };
/* loose grains in the air: thrown from somewhere, they fall, and fade as they land */
export class Air {
  constructor(n, time, soft = false) {
    this.n = n; this.i = 0; this.dirty = false; const g = this.g = new T.BufferGeometry(), f = (k, s) => { const a = new T.BufferAttribute(new Float32Array(n * s), s).setUsage(T.DynamicDrawUsage); g.setAttribute(k, a); return a; }; this.p = f('position', 3); this.v = f('aV', 3); this.c = f('aC', 4); this.o = f('aO', 2); for (let i = 0; i < n; i++) this.o.array[i * 2] = -99;
    this.u = { uT: time, uPx: { value: 1 }, uL: { value: new T.Vector3(1, .9, .8) } }; this.pts = new T.Points(g, new T.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, vertexShader: 'attribute vec3 aV;attribute vec4 aC;attribute vec2 aO;uniform float uT,uPx;varying vec4 vC;void main(){float t=uT-aO.x;vec3 p=position+aV*t+vec3(0.,-4.9*aC.w*t*t,0.);float k=t<0.||t>aO.y||p.y<0.?0.:1.;vC=vec4(aC.rgb,k*smoothstep(aO.y,aO.y*.6,t));vec4 q=projectionMatrix*viewMatrix*vec4(p,1.);gl_Position=k>0.?q:vec4(9.);gl_PointSize=uPx*(1.+.5*p.y);}', fragmentShader: `uniform vec3 uL;varying vec4 vC;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4(vC.rgb*uL,vC.a*${soft ? '.10*(1.-r*r)' : '(1.-r*.5)'});}` })); this.pts.frustumCulled = false; this.pts.renderOrder = 4;
  }
  add(t, life, x, y, z, vx, vy, vz, r, g, b, heavy = 1) { const i = this.i = (this.i + 1) % this.n; this.p.setXYZ(i, x, y, z); this.v.setXYZ(i, vx, vy, vz); this.c.setXYZW(i, r, g, b, heavy); this.o.setXY(i, t, life); this.dirty = true; }
  send() { if (!this.dirty) return; this.dirty = false; for (const a of [this.p, this.v, this.c, this.o]) a.needsUpdate = true; }
}
/* a brass plate, radius 1, turned up at the edge. Words lie on it, so the middle is brushed and evenly lit */
export const plate = () => turn([[0, .012], [.5, .012], [.80, .013], [.835, .017], [.86, .034], [.885, .072], [.905, .088], [.93, .088], [.965, .080], [1, .082], [1.012, .088], [1.004, .096], [.965, .096], [.93, .1], [.9, .1], [.87, .084]].reverse(), 96);
export function plateStuff(glow) { const m = painted({ uniforms: { uGlowP: glow }, head: 'uniform float uGlowP;float hb(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float nb(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hb(i),hb(i+vec2(1,0)),f.x),mix(hb(i+vec2(0,1)),hb(i+vec2(1)),f.x),f.y);}', frag: 'float rr=length(vO.xz),aa=atan(vO.z,vO.x);float br=nb(vec2(rr*190.,aa*5.))*.6+nb(vec2(rr*420.,aa*9.+3.))*.4;float mid=smoothstep(.84,.80,rr);diffuseColor.rgb*=.86+.24*br-.10*smoothstep(.5,.9,nb(vO.xz*4.))*mid;pr=mix(.26,.5,mid)+.12*br;pm=mix(1.,.55,mid);glowC=vec3(.62,.40,.13)*(uGlowP*mid*(.9+.16*br)*(.86+.14*cos(aa*2.+.6)));' }); return m; }
/* a plantain leaf laid flat, tip to the left. w and h are its size; the middle stays even, because words lie on it */
export function leaf(w, h, cut) {
  const nx = 90, ny = 26, g = sheet(nx, ny, (u, v) => { const x = u - .5, s = (v - .5) * 2, wide = cut ? Math.min(1, Math.pow(Math.min(1, (1 - u) * 9 + .0001), .34)) * Math.min(1, .93 + .07 * Math.sin(u * 9)) : Math.pow(Math.min(1, u * 2.4 + .0001), .55) * Math.pow(Math.min(1, (1 - u) * 14 + .0001), .3), e = Math.abs(s), y = .006 + (.010 * Math.sin(u * 21 + s * 2) * e * e + .012 * e * e * e + .007 * Math.sin(u * 47 + s * 5) * e * e * e) * Math.min(1, h * h * 2.2); return [x * w, y, s * h * .5 * wide * (1 + .012 * Math.sin(u * 63 + (s > 0 ? 2 : 0)))]; }); return paint(g, '#ffffff', .4);
}
export function leafStuff(cut) { return painted({ side: T.DoubleSide, key: 'leaf' + cut, vhead: 'varying vec2 vLf;', vert: 'vLf=uv;', head: 'varying vec2 vLf;float hb(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float nb(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hb(i),hb(i+vec2(1,0)),f.x),mix(hb(i+vec2(0,1)),hb(i+vec2(1)),f.x),f.y);}', frag: `vec2 q=vO.xz;float s=abs(vLf.y-.5)*2.,lean=q.x*1.-s*s*.02;float vein=nb(vec2(lean*260.,s*2.+7.)),vein2=nb(vec2(lean*70.,s*1.5));vec3 g0=mix(vec3(.020,.075,.018),vec3(.036,.115,.026),vein*.5+vein2*.5);g0=mix(g0,vec3(.060,.125,.022),smoothstep(.55,.95,nb(q*7.))*.35);float rib=smoothstep(.030,.012,s);g0=mix(g0,vec3(.13,.20,.055),rib*.8);g0=mix(g0,vec3(.11,.075,.025),smoothstep(.965,1.,s)*.7);diffuseColor.rgb=g0;pr=.46+.16*vein;pm=0.;` }); }
export { T, V, paint, at, join, painted, mesh, Many, ball, can, ring, turn, pipe, sheet, geo, rng, TAU, mixc };
