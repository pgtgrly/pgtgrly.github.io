/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Wire frames pulled out of soap. The film between the wires is a mesh that keeps shrinking its own area, so it settles into the real minimal surface.
import * as T from '../kit/three.min.js';
import { TAU } from '../kit/shape.js';
import { ROOM, FILM, THREAD } from './optics.js';
import { NOISE } from './noise.js';

export function skinMaterial(u, soap) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: T.CustomBlending,
    blendSrc: T.OneFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
    uniforms: {
      ...u,
      uSoap: soap,
      uSize: { value: 100 },
      uAge: { value: 0 },
      uHole: { value: new T.Vector4(0, 0, 0, -1) },
      uFloor: u.uFloor,
      uSeed: { value: 0 },
      uTop: { value: 1 },
      uBack: { value: 0 },
      uVeil: { value: 0 },
    },
    vertexShader:
      'attribute float aE;varying float vE;varying vec3 vP,vN,vW;void main(){vE=aE;vP=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform sampler2D uSoap;uniform float uSize,uAge,uFloor,uSeed,uTop,uBack,uVeil;uniform vec4 uHole;varying float vE;varying vec3 vP,vN,vW;${NOISE}${ROOM}${FILM}${THREAD}
void main(){if(vW.y<uFloor)discard;gV=uVeil;float hd=uHole.w<0.?1e5:distance(vP,uHole.xyz)-uHole.w;if(hd<0.)discard;vec3 V=normalize(cameraPosition-vW),N=normalize(vN);float y=clamp(vP.y/uSize*.5*uTop+.5,0.,1.);vec2 q=vec2(vP.x+vP.z*.6,vP.y)/uSize*.3+.5+vec2(sin(uSeed)*.12,0.);float h=texture2D(uSoap,q).r;vec3 e=vec3(fb(vP.xy*.011+uTime*.16),fb(vP.yz*.011-uTime*.13+4.),fb(vP.zx*.011+9.))-.47;float nm=720.*(h*.5+.12)*mix(1.55,.12+.4*(1.-uAge),pow(y,.8))+12.;vec4 c=film(vW,normalize(N+e*.03),V,nm,.03);if(uBack>0.&&uCast<.5){float ct=abs(dot(N,V));vec3 I=texture2D(uLut,vec2(2.66*nm*sqrt(1.-(1.-ct*ct)/1.77)/4200.,.5)).rgb;I/=max(max(I.r,max(I.g,I.b)),.05);float k=(1.-c.a)*.62*uBack;c+=vec4(room(vW,-V,.02)*mix(vec3(1.),1.08-.86*I.gbr,.9)*k,k);}float w=fwidth(vE);float g=vE/max(w*2.6,.0001);if(g<1.)c=over(thread(g,N),c);if(hd<7.)c=over(thread(hd/3.5-1.,N),c);gl_FragColor=c;}`,
  });
}

export class Skin {
  // patches: each a grid of points [nx, ny, f(a, b)], held(p) says whether a point sits on wire
  constructor(patches, held, mat, { open = () => false } = {}) {
    const P = [],
      map = new Map(),
      rv = [],
      E = [],
      I = [],
      key = (p) => p.map((v) => Math.round(v * 20)).join();
    this.patch = [];
    for (const [nx, ny, f, edge] of patches) {
      const id = [],
        base = rv.length;
      for (let j = 0; j <= ny; j++)
        for (let i = 0; i <= nx; i++) {
          const p = f(i / nx, j / ny),
            k = key(p);
          if (!map.has(k)) {
            map.set(k, P.length);
            P.push(p);
          }
          id.push(map.get(k));
          rv.push(map.get(k));
          E.push(
            edge ? edge(i / nx, j / ny) : Math.min(i / nx, 1 - i / nx, j / ny, 1 - j / ny) * Math.min(nx, ny),
          );
        }
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) {
          const a = base + j * (nx + 1) + i,
            b = a + 1,
            c = a + nx + 1,
            d = c + 1,
            add = (p, q, r) => {
              if (rv[p] !== rv[q] && rv[q] !== rv[r] && rv[p] !== rv[r]) I.push(p, q, r);
            };
          const end = i === 0 || i === nx - 1,
            top = j === 0 || j === ny - 1;
          if (end && top ? (i === 0) === (j === 0) : (i + j) % 2) {
            add(a, b, d);
            add(a, d, c);
          } else {
            add(a, b, c);
            add(b, d, c);
          }
        }
    }
    const n = P.length;
    Object.assign(this, {
      n,
      rv,
      I,
      p: new Float32Array(n * 3),
      v: new Float32Array(n * 3),
      f: new Float32Array(n * 3),
      w: new Float32Array(n),
      held: new Uint8Array(n),
      home: new Float32Array(n * 3),
    });
    P.forEach((p, i) => {
      this.p.set(p, i * 3);
      this.held[i] = held(p) ? 1 : 0;
    });
    this.home.set(this.p);
    this.S = new Uint32Array(I.map((i) => rv[i]));
    const g = (this.g = new T.BufferGeometry());
    this.gp = new Float32Array(rv.length * 3);
    this.gn = new Float32Array(rv.length * 3);
    for (const [k, a, s] of [
      ['position', this.gp, 3],
      ['normal', this.gn, 3],
      ['aE', new Float32Array(E), 1],
    ]) {
      const b = new T.BufferAttribute(a, s);
      if (s === 3) b.setUsage(T.DynamicDrawUsage);
      g.setAttribute(k, b);
    }
    g.setIndex(I);
    this.mesh = new T.Mesh(g, mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 4;
    this.poke = null;
    this.write();
  }
  // the pull on each corner is how fast the area of its triangles would grow if it moved
  step(k = 0.16, damp = 0.965, rounds = 2) {
    const { p, v, f, w, S, n, held } = this;
    let area = 0;
    for (let r = 0; r < rounds; r++) {
      f.fill(0);
      w.fill(1e-6);
      area = 0;
      for (let i = 0; i < S.length; i += 3) {
        const a = S[i] * 3,
          b = S[i + 1] * 3,
          c = S[i + 2] * 3,
          ux = p[b] - p[a],
          uy = p[b + 1] - p[a + 1],
          uz = p[b + 2] - p[a + 2],
          vx = p[c] - p[a],
          vy = p[c + 1] - p[a + 1],
          vz = p[c + 2] - p[a + 2];
        let nx = uy * vz - uz * vy,
          ny = uz * vx - ux * vz,
          nz = ux * vy - uy * vx;
        const l = Math.hypot(nx, ny, nz) + 1e-9;
        nx /= l;
        ny /= l;
        nz /= l;
        area += l * 0.5;
        const ex = vx - ux,
          ey = vy - uy,
          ez = vz - uz,
          E2 = ex * ex + ey * ey + ez * ez,
          U2 = ux * ux + uy * uy + uz * uz,
          V2 = vx * vx + vy * vy + vz * vz,
          q = 1 / l;
        f[a] -= ny * ez - nz * ey;
        f[a + 1] -= nz * ex - nx * ez;
        f[a + 2] -= nx * ey - ny * ex;
        f[b] += ny * vz - nz * vy;
        f[b + 1] += nz * vx - nx * vz;
        f[b + 2] += nx * vy - ny * vx;
        f[c] -= ny * uz - nz * uy;
        f[c + 1] -= nz * ux - nx * uz;
        f[c + 2] -= nx * uy - ny * ux;
        w[S[i]] += E2 * q;
        w[S[i + 1]] += V2 * q;
        w[S[i + 2]] += U2 * q;
      }
      const e = this.poke;
      for (let i = 0; i < n; i++) {
        if (held[i]) continue;
        const o = i * 3,
          s = (k * 2) / w[i];
        v[o] = v[o] * damp + f[o] * s;
        v[o + 1] = v[o + 1] * damp + f[o + 1] * s;
        v[o + 2] = v[o + 2] * damp + f[o + 2] * s;
        if (e) {
          const dx = p[o] - e.x,
            dy = p[o + 1] - e.y,
            dz = p[o + 2] - e.z,
            t = dx * e.dx + dy * e.dy + dz * e.dz,
            d2 = dx * dx + dy * dy + dz * dz - t * t,
            g = Math.exp(-d2 / (e.r * e.r)) * e.f;
          v[o] += e.dx * g;
          v[o + 1] += e.dy * g;
          v[o + 2] += e.dz * g;
        }
        p[o] += v[o];
        p[o + 1] += v[o + 1];
        p[o + 2] += v[o + 2];
      }
    }
    return area;
  }
  write() {
    const { gp, gn, p, rv, I, S } = this;
    for (let i = 0; i < rv.length; i++) {
      const o = rv[i] * 3;
      gp[i * 3] = p[o];
      gp[i * 3 + 1] = p[o + 1];
      gp[i * 3 + 2] = p[o + 2];
    }
    gn.fill(0);
    for (let i = 0; i < I.length; i += 3) {
      const a = S[i] * 3,
        b = S[i + 1] * 3,
        c = S[i + 2] * 3,
        ux = p[b] - p[a],
        uy = p[b + 1] - p[a + 1],
        uz = p[b + 2] - p[a + 2],
        vx = p[c] - p[a],
        vy = p[c + 1] - p[a + 1],
        vz = p[c + 2] - p[a + 2],
        nx = uy * vz - uz * vy,
        ny = uz * vx - ux * vz,
        nz = ux * vy - uy * vx;
      for (let j = 0; j < 3; j++) {
        const o = I[i + j] * 3;
        gn[o] += nx;
        gn[o + 1] += ny;
        gn[o + 2] += nz;
      }
    }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
  }
  reset() {
    this.p.set(this.home);
    this.v.fill(0);
  }
}

const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t),
  quad = (a, b, c, d, n) => [n, n, (s, t) => lerp(lerp(a, b, s), lerp(d, c, s), t)];
// a cube of side 2s: twelve films from the edges to one small square in the middle
export function cube(s, n = 9) {
  const q = 0.16 * s,
    C = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ],
    f = C.map(([x, y]) => [x * s, y * s, s]),
    b = C.map(([x, y]) => [x * s, y * s, -s]),
    m = C.map(([x, y]) => [x * q, y * q, 0]),
    P = [];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    P.push(quad(f[i], f[j], m[j], m[i], n), quad(b[i], b[j], m[j], m[i], n), quad(f[i], b[i], m[i], m[i], n));
  }
  P.push(quad(m[0], m[1], m[2], m[3], n));
  const on = (v) => Math.abs(Math.abs(v) - s) < 0.01,
    W = [];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    W.push([f[i], f[j]], [b[i], b[j]], [f[i], b[i]]);
  }
  return { patches: P, held: (p) => on(p[0]) + on(p[1]) + on(p[2]) >= 2, wires: W };
}
// four corners, six films, one point in the middle
export function tetra(s, n = 11) {
  const c = [
      [0, 1, 0],
      [-0.943, -0.333, 0],
      [0.471, -0.333, 0.816],
      [0.471, -0.333, -0.816],
    ].map((p) => p.map((v) => v * s)),
    P = [],
    W = [],
    O = [0, 0, 0];
  for (let i = 0; i < 4; i++)
    for (let j = i + 1; j < 4; j++) {
      P.push(quad(c[i], c[j], O, O, n));
      W.push([c[i], c[j]]);
    }
  const near = (p) =>
    W.some(([a, b]) => {
      const u = b.map((v, i) => v - a[i]),
        w = p.map((v, i) => v - a[i]),
        L = Math.hypot(...u),
        t = (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / L;
      return Math.hypot(w[0] - (u[0] * t) / L, w[1] - (u[1] * t) / L, w[2] - (u[2] * t) / L) < 0.5;
    });
  return { patches: P, held: near, wires: W };
}
// a spiral staircase of film between a coil and the rod up its middle
export function helix(r, h, turns, n = 30) {
  const at = (a, t) => {
    const q = t * turns * TAU + 0.4;
    return [Math.cos(q) * a, (0.5 - t) * h, Math.sin(q) * a];
  };
  const m = Math.round(turns * n),
    W = [[], []];
  for (let i = 0; i <= m * 2; i++) W[0].push(at(r, i / m / 2));
  W[1].push([0, h * 0.5 + 26, 0], [0, -h * 0.5 - 14, 0]);
  return {
    patches: [[9, m, (s, t) => at(r * s ** 1.6, t), (s) => (1 - s) * 9]],
    held: (p) => {
      const d = Math.hypot(p[0], p[2]);
      return d < 0.2 || d > r - 0.2 || Math.abs(Math.abs(p[1]) - h / 2) < 0.01;
    },
    wires: W,
  };
}
// two rings and the waist between them. Pull them too far apart and it snaps into two flat discs
export function rings(r, h, n = 48, m = 16) {
  const c = (a, y, k = 1) => [Math.cos(a * TAU) * r * k, y, Math.sin(a * TAU) * r * k];
  return {
    patches: [[n, m, (s, t) => c(s, (t - 0.5) * h, 1 - 0.22 * Math.sin(t * Math.PI))]],
    discs: (y) => [[n, 7, (s, t) => c(s, y, Math.max(0.002, t))]],
    held: (p) => Math.abs(Math.abs(p[1]) - h / 2) < 0.01,
    ring: (y) => Array.from({ length: 72 }, (_, i) => c(i / 72, y)),
  };
}
