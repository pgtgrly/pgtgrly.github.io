/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Things that grow. Every stem, leaf and petal knows when its turn comes, so a whole plant is one mesh that can come up, sway and die back.
import * as T from './kit/three.min.js';
import { clamp, mix, rng, TAU } from './kit/shape.js';
import { V } from './kit/geo.js';
import { write } from './kit/strokes.js';

const cols = (l) => l.map((c) => new T.Color(c)),
  GREEN = cols(['#1c6b2c', '#2f8f38', '#57ab3c', '#83bf45', '#246b3e']),
  BARK = cols(['#5b6b32', '#6f7a3a', '#4c5a2c', '#7f7442']),
  PETAL = cols(['#fff4dc', '#ffe3c2', '#ffd0c8']);
const X = V(),
  Y = V(),
  Z = V(),
  Q = V();
export class Sprout {
  constructor(seed = 1) {
    this.r = rng(seed);
    this.P = [];
    this.C = [];
    this.N = [];
    this.K = [];
    this.D = [];
    this.U = [];
    this.I = [];
  } // offset, root, normal, colour, [when, kind, phase], uv
  v(c, o, n, k, t, kind, ph, a, b) {
    this.C.push(c.x, c.y, c.z);
    this.P.push(o.x, o.y, o.z);
    this.N.push(n.x, n.y, n.z);
    this.K.push(k.r, k.g, k.b);
    this.D.push(t, kind, ph);
    this.U.push(a, b);
  }
  // a stem through points. rad(0..1) is its thickness; it grows from t0 to t1
  stem(pts, rad, t0, t1, { sides = 6, step = 0.5, col = null } = {}) {
    const c = new T.CatmullRomCurve3(pts, false, 'centripetal'),
      n = Math.max(3, Math.ceil(c.getLength() / step)),
      k = col || BARK[Math.floor(this.r() * 4)],
      ph = this.r() * 9,
      S = this.P.length / 3,
      up = V(0, 0.3, 1),
      out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        p = c.getPoint(t),
        d = c.getTangent(t);
      X.crossVectors(up, d);
      if (X.lengthSq() < 1e-4) X.set(1, 0, 0);
      X.normalize();
      Y.crossVectors(d, X);
      up.copy(Y);
      const R = typeof rad === 'function' ? rad(t) : rad;
      for (let j = 0; j <= sides; j++) {
        const a = (j / sides) * TAU;
        Z.set(0, 0, 0).addScaledVector(X, Math.cos(a)).addScaledVector(Y, Math.sin(a));
        this.v(p, Q.copy(Z).multiplyScalar(R), Z, k, mix(t0, t1, t), 0, ph, j / sides, t * n * step);
      }
      out.push([p, d, mix(t0, t1, t)]);
    }
    for (let i = 0; i < n; i++)
      for (let j = 0; j < sides; j++) {
        const a = S + i * (sides + 1) + j,
          b = a + sides + 1;
        this.I.push(a, a + 1, b, a + 1, b + 1, b);
      }
    return out;
  }
  // a leaf that hangs from a point, pointing along d, with its face towards f
  leaf(p, d, f, size, t, { col = null, kind = 1, fold = 0.25, wide = 0.52, curl = 0.3 } = {}) {
    const S = this.P.length / 3,
      k = (col || GREEN[Math.floor(this.r() * 5)]).clone().multiplyScalar(0.75 + this.r() * 0.5),
      ph = this.r() * 9;
    Z.copy(d).normalize();
    X.crossVectors(Z, f).normalize();
    Y.crossVectors(X, Z).normalize();
    const x = X.clone(),
      y = Y.clone(),
      z = Z.clone(),
      n = 4,
      o = V(),
      nn = V();
    for (let i = 0; i <= n; i++) {
      const b = i / n,
        w =
          kind === 2
            ? Math.sin(Math.PI * Math.pow(b * 0.9 + 0.06, 1.2)) * wide
            : i === n
              ? 0
              : Math.pow(Math.sin(Math.PI * Math.pow(b * 0.93 + 0.07, 0.62)), 0.8) * wide;
      for (let j = -1; j <= 1; j++) {
        const e = Math.abs(j) * w;
        o.set(0, 0, 0)
          .addScaledVector(z, b - Math.abs(j) * (i === 0 ? 0.1 : 0.02))
          .addScaledVector(x, j * w)
          .addScaledVector(y, e * fold * 2 - b * b * curl)
          .multiplyScalar(size);
        nn.copy(y)
          .addScaledVector(x, -j * fold * 1.4)
          .addScaledVector(z, b * curl * 1.2)
          .normalize();
        this.v(p, o, nn, k, t, kind, ph, j * 0.5 + 0.5, b);
      }
    }
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 2; j++) {
        const a = S + i * 3 + j,
          b = a + 3;
        this.I.push(a, a + 1, b, a + 1, b + 1, b);
      }
  }
  flower(p, f, size, t, col = PETAL[Math.floor(this.r() * 3)]) {
    const a0 = this.r() * TAU,
      y = f.clone().normalize(),
      a = V(0.3, 1, 0.2).cross(y).normalize(),
      b = y.clone().cross(a),
      d = V();
    for (let i = 0; i < 5; i++) {
      const q = a0 + (i / 5) * TAU;
      d.set(0, 0, 0).addScaledVector(a, Math.cos(q)).addScaledVector(b, Math.sin(q)).addScaledVector(y, 0.35);
      this.leaf(p, d, y, size, t + i * 0.006, { col, kind: 2, wide: 0.42, fold: 0.18, curl: 0.25 });
    }
    this.leaf(p, y, a, size * 0.42, t + 0.03, {
      col: new T.Color('#ffb52e'),
      kind: 2,
      wide: 0.5,
      fold: 0,
      curl: 0,
    });
  }
  geometry(inst = null) {
    const g = inst ? new T.InstancedBufferGeometry() : new T.BufferGeometry(),
      A = (n, a, s) => g.setAttribute(n, new T.BufferAttribute(new Float32Array(a), s));
    A('position', this.P, 3);
    A('aC', this.C, 3);
    A('normal', this.N, 3);
    A('color', this.K, 3);
    A('aD', this.D, 3);
    A('uv', this.U, 2);
    g.setIndex(new T.BufferAttribute(new Uint32Array(this.I), 1));
    return g;
  }
}

/* one material for all of it. "life" is GLSL for how far a plant has grown: 0 nothing, 1 all of it */
export function living(
  w,
  {
    life = 'uGrow',
    head = 'uniform float uGrow;',
    uniforms = {},
    sway = 0.05,
    key = '',
    turn = '',
    put = '',
    more = '',
  } = {},
) {
  const grow = `{float g=${life},k=smoothstep(0.,.055,g-aD.x);if(aD.y>.5){float q=clamp((g-aD.x)/.10,0.,1.);k=smoothstep(.12,.85,q)*q*(1.+.55*sin(q*3.1416)*(1.-q));}${more}vL=vec4(aD.y,uv,aD.z);vec3 c=aC;float a=uWind*1.3+c.x*.21+c.y*.17+aD.z;c.x+=sin(a)*${sway.toFixed(3)}*min(c.y,9.)*.12;c.z+=cos(a*.8)*${sway.toFixed(3)}*min(c.y,9.)*.10;vec3 o=position;if(aD.y>.5)o+=normal*(uv.y*uv.y)*(sin(uWind*2.6+aD.z*7.+c.x*.4)*.16+.04)*length(position);transformed=c+o*k;${put}}`;
  const vh = `attribute vec3 aC,aD;varying vec4 vL;uniform float uWind;${head}`,
    U = { uWind: w.wind, ...uniforms };
  const m = new T.MeshPhysicalMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.55,
    clearcoat: 0.25,
    clearcoatRoughness: 0.35,
  });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\n' + vh)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + turn)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + grow);
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec4 vL;float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}',
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
float lf=step(.5,vL.x),pt=step(1.5,vL.x),thin=lf;
 // Diffuse light through the leaf keeps its underside green even when the sun is behind it.
 totalEmissiveRadiance+=lf*diffuseColor.rgb*vec3(.18,.29,.13);if(lf>.5){float m=abs(vL.y-.5)*2.,rib=smoothstep(.10,.02,m),side=smoothstep(.35,.0,abs(fract(vL.z*5.5-m*1.3)-.5)*2.)*(1.-pt);diffuseColor.rgb*=1.-.16*side;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.5+vec3(.05,.07,.0),rib*.6*(1.-pt));diffuseColor.rgb*=.72+.38*vL.z;thin*=1.-.5*side*(1.-pt);}else{float b=hh(floor(vec2(vL.y*9.,vL.z*3.)));diffuseColor.rgb*=.6+.6*b;}`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.85,mix(.42,.7,pt),lf);')
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS>0
{vec3 L=directionalLights[0].direction;float th=saturate(-dot(normal,L)),sh=1.;vec3 c=mix(pow(diffuseColor.rgb,vec3(.7))*vec3(1.25,1.2,.45),diffuseColor.rgb*vec3(1.1,1.,.9),pt);
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
sh=receiveShadow?getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowIntensity,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]):1.;sh=.22+.78*sh;
#endif
reflectedLight.directDiffuse+=c*directionalLights[0].color*(th*.21+.08*pow(saturate(dot(-geometryViewDir,L)),4.))*sh*thin;}
#endif`,
      );
  };
  m.customProgramCacheKey = () => 'living' + life.length + sway + key;
  const d = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide });
  d.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aNor;\n#define normal aNor\n' + vh)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + grow);
  };
  d.customProgramCacheKey = () => 'livingD' + life.length + sway + key;
  return { m, d };
}

/* words in vines: several strands wound round each stroke, leaves so close that the letters are solid, flowers here and there */
export function word(
  s,
  text,
  {
    x = 0,
    y = 0,
    z = 0,
    h = 12,
    leaves = 60,
    t0 = 0.1,
    t1 = 0.8,
    foot = 0,
    gap = 0.24,
    floor = -2,
    wide = 0.085,
    tall = 1,
    bloom = 4,
    big = 1,
    leaf = 1,
  } = {},
) {
  const w = write([text], { height: h, gap }),
    feet = (w.feet = []),
    edge = (w.edge = []),
    r = s.r,
    y0 = y + (h * tall) / 2,
    time = (yy) => mix(t0, t1, clamp((yy - y) / h / tall)),
    front = V(0, 0, 1),
    S = V(),
    R = h * wide;
  w.strokes.forEach((q) => {
    const st = q.map((p) => V(p[0] + x, p[1] * tall + y0, z));
    if (st[0].y > st.at(-1).y + 0.01) st.reverse();
    let len = 0;
    const L = [0];
    for (let j = 1; j < st.length; j++) L.push((len += st[j].distanceTo(st[j - 1])));
    const at = (d) => {
        let j = 1;
        while (j < st.length - 1 && L[j] < d) j++;
        return st[j - 1].clone().lerp(st[j], clamp((d - L[j - 1]) / (L[j] - L[j - 1] || 1)));
      },
      dir = (d) =>
        at(Math.min(len, d + 0.05))
          .sub(at(Math.max(0, d - 0.05)))
          .normalize(),
      a0 = time(st[0].y) + r() * 0.04,
      a1 = Math.max(a0 + 0.1, time(st.at(-1).y) + 0.06),
      sideOf = (d) => S.crossVectors(front, dir(d)).normalize();
    for (let k = 0; k < 6; k++) {
      const ph = (k / 6) * TAU + r(),
        tw = (0.9 + r() * 0.5) * (k % 2 ? 1 : -1),
        pts = [],
        n = Math.max(3, Math.round(len / (h * 0.1))),
        rr = R * mix(0.35, 0.95, k / 5);
      for (let j = 0; j <= n; j++) {
        const d = (len * j) / n,
          a = ph + ((tw * d) / h) * 5.2,
          p = at(d);
        sideOf(d);
        p.addScaledVector(S, Math.cos(a) * rr).addScaledVector(front, Math.sin(a) * rr * 0.9);
        p.x += (r() - 0.5) * R * 0.3;
        p.y += (r() - 0.5) * R * 0.3;
        pts.push(p);
      }
      const th = h * mix(0.02, 0.01, k / 5);
      s.stem(pts, (t) => th * (1 - 0.55 * t), a0 + k * 0.012, a1 + k * 0.02, {
        step: h * 0.045,
        sides: k < 3 ? 6 : 4,
      });
    }
    const m = Math.round((len / h) * leaves);
    for (let j = 0; j < m; j++) {
      const d = (len * (j + r())) / m,
        p = at(d);
      sideOf(d);
      const a = r() * 2 - 1,
        b = r() * 2 - 1,
        e = Math.sign(a) * Math.pow(Math.abs(a), 0.75) * R * 0.98;
      p.addScaledVector(S, e).addScaledVector(
        front,
        (0.25 + 0.75 * r()) * R * (b > -0.45 ? 1 : -1) * Math.sqrt(1 - a * a * 0.8),
      );
      const out = V(S.x * a, S.y * a, 0).add(V((r() - 0.5) * 0.9, (r() - 0.5) * 0.8 - 0.28, b * 0.35));
      s.leaf(
        p,
        out,
        V((r() - 0.5) * 0.9, 0.25 + (r() - 0.5) * 0.8, 1),
        h * leaf * mix(0.05, 0.105, r() * r()),
        mix(a0, a1, d / len) + 0.03 + r() * 0.07,
      );
    }
    for (let d = 0; d < len; d += 0.45) {
      const p = at(d);
      sideOf(d);
      for (const e of [-1, 1])
        if (S.y * e < 0.35)
          edge.push([p.x + S.x * e * R * 0.9, p.y + S.y * e * R * 0.9, p.z + (r() - 0.3) * R, -S.y * e]);
    } // where loose spores run off
    const fl = Math.round((len / h) * bloom);
    for (let j = 0; j < fl; j++) {
      const d = len * r(),
        p = at(d);
      sideOf(d);
      p.addScaledVector(S, (r() - 0.5) * R * 1.7).addScaledVector(front, R * 1.12);
      s.flower(
        p,
        V((r() - 0.5) * 0.8, (r() - 0.3) * 0.8, 1),
        h * big * mix(0.036, 0.068, r()),
        mix(a0, a1, d / len) + 0.16 + r() * 0.1,
      );
    }
    // it stands on stems that go down into the spores
    const legs = new Set();
    for (const e of [st[0], st.at(-1)])
      if (e.y < y + h * 0.06 && !legs.has(Math.round(e.x))) {
        legs.add(Math.round(e.x));
        feet.push([e.x, z + foot]);
        const down = typeof floor === 'function' ? floor(e.x) : floor;
        for (let k = 0; k < 3; k++) {
          const bx = e.x + (r() - 0.5) * h * 0.16,
            bz = z + foot + (r() - 0.5) * h * 0.16,
            pts = [
              V(bx + (r() - 0.5) * h * 0.22, down, bz + (r() - 0.5) * h * 0.1),
              V(bx, mix(down, e.y, 0.35), bz),
              V(e.x + (r() - 0.5) * h * 0.1, mix(down, e.y, 0.72), mix(bz, z, 0.6)),
              V(e.x + (r() - 0.5) * R, e.y + h * 0.06, z),
            ],
            o = s.stem(pts, (t) => h * mix(0.021, 0.012, t) * (k ? 0.75 : 1), 0, t0, { step: h * 0.06 });
          for (const [p, , t] of o)
            if (r() < (foot ? 0.5 : 0.8) && p.y > 0.2)
              for (let c = 0; c < 2; c++)
                s.leaf(
                  p,
                  V(r() - 0.5, r() * 0.3 - 0.25, r() - 0.2),
                  V(r() - 0.5, 0.6, 1),
                  h * mix(0.035, 0.07, r()),
                  t + 0.04 + r() * 0.05,
                );
        }
      }
  });
  return w;
}
