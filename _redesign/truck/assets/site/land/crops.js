// What grows close to the road: mustard, rice and dry grass.
import * as T from '../kit/three.min.js';
import { rng, TAU } from '../kit/shape.js';
import { LOOP, MIDDLE, HALF, G, GLSL } from './shape.js';

/* everything that grows by the road, placed on the card: one plant that is dry grass, mustard, rice, tea, gold grass or scrub by turns */
export function crops(U, n) {
  const P = [],
    N = [],
    K = [],
    I = [],
    r = rng(8);
  const tri = (a, b, c, k, nn) => {
    const o = P.length / 3;
    for (const q of [a, b, c]) {
      P.push(...q);
      N.push(...nn);
      K.push(q[1], k);
    }
    I.push(o, o + 1, o + 2);
  };
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + r() * 0.6,
      ln = 0.1 + r() * 0.28,
      h = 0.62 + r() * 0.38,
      w = 0.022 + r() * 0.012,
      dx = Math.cos(a),
      dz = Math.sin(a),
      px = -dz * w,
      pz = dx * w,
      b = [dx * 0.03, 0, dz * 0.03],
      m = [dx * ln * 0.35, h * 0.6, dz * ln * 0.35],
      t = [dx * ln, h, dz * ln],
      nn = [dx * 0.4, 0.8, dz * 0.4];
    tri(
      [b[0] - px, 0, b[2] - pz],
      [b[0] + px, 0, b[2] + pz],
      [m[0] + px * 0.8, m[1], m[2] + pz * 0.8],
      0,
      nn,
    );
    tri(
      [b[0] - px, 0, b[2] - pz],
      [m[0] + px * 0.8, m[1], m[2] + pz * 0.8],
      [m[0] - px * 0.8, m[1], m[2] - pz * 0.8],
      0,
      nn,
    );
    tri([m[0] - px * 0.8, m[1], m[2] - pz * 0.8], [m[0] + px * 0.8, m[1], m[2] + pz * 0.8], t, 0, nn);
    for (let j = 0; j < 5; j++) {
      const s = 0.034 + r() * 0.02,
        X = t[0] + (r() - 0.5) * 0.13,
        Y = t[1] - r() * 0.22,
        Z = t[2] + (r() - 0.5) * 0.13,
        q = r() * TAU;
      tri(
        [X + Math.cos(q) * s, Y, Z + Math.sin(q) * s],
        [X - Math.cos(q) * s, Y + s * 0.7, Z - Math.sin(q) * s],
        [X + Math.sin(q) * s, Y + s * 0.9, Z - Math.cos(q) * s],
        1,
        [0, 1, 0],
      );
    }
  }
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
  g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N), 3));
  g.setAttribute('aK', new T.BufferAttribute(new Float32Array(K), 2));
  g.setIndex(I);
  const ids = new Float32Array(n);
  for (let i = 0; i < n; i++) ids[i] = i;
  g.setAttribute('aI', new T.InstancedBufferAttribute(ids, 1));
  g.instanceCount = n;
  const m = new T.MeshStandardMaterial({ roughness: 0.65, side: T.DoubleSide });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        `#include <common>\nattribute float aI;attribute vec2 aK;varying vec3 vC;uniform float uT,uAway;${GLSL}float hs(float n){n=fract(n*.1031);n*=n+33.33;n*=n+n;return fract(n);}`,
      )
      .replace(
        '#include <begin_vertex>',
        `float per=uAway/${n}.,j=floor(uS/per)+aI-${Math.round(n * 0.04)}.,jj=mod(j,floor(${G(LOOP)}/per)),h1=hs(jj+.5),h2=hs(jj*1.7+3.1),h3=hs(jj*2.3+7.7),ss=j*per,p=phase(ss),w0=share(0.,p),w1=share(1.,p),w2=share(2.,p),w3=share(3.,p),w4=share(4.,p),w5=share(5.,p);
float side=h2<.58?-1.:1.,o=.9+pow(h1,1.75)*46.;float close=smoothstep(3.2,5.,o);float l=${G(MIDDLE)}+side*(${G(HALF)}+o);float tall=(w0*.42*step(.72,h3)+w1*mix(.35,1.28,close)+w2*mix(.4,.86,close)+w3*mix(.4,.78,close)+w4*mix(.55,1.05,h3)+w5*.5*step(.6,h3))*(.7+.6*h3);float wide=(w0*1.2+w1*1.3+w2*1.0+w3*2.2+w4*1.2+w5*1.2)*(.8+.5*h2);
float an=h3*40.,ca=cos(an),sa=sin(an);vec3 t=position;t.xz=mat2(ca,-sa,sa,ca)*t.xz*wide;t*=vec3(1.,tall,1.);if(aK.y>.5)t*=smoothstep(.3,.7,w1+w4*.6);float bw=aK.x*aK.x*tall;t.x+=bw*(.16*sin(uT*2.2+ss*.35+l*.3)+.10*sin(uT*5.+ss)+.35*exp(-o*.5)*side);t.z+=bw*.14*sin(uT*1.7+l*.5);vec3 transformed=vec3(roadX(ss)+l,roadY(ss)+rise(ss,l)-.02,-ss)+t;
vec3 lo=w0*vec3(.32,.22,.09)+w1*vec3(.07,.17,.02)+w2*vec3(.06,.22,.02)+w3*vec3(.02,.09,.012)+w4*vec3(.30,.17,.05)+w5*vec3(.05,.08,.03),hi=w0*vec3(.72,.55,.28)+w1*vec3(.30,.46,.06)+w2*vec3(.34,.62,.09)+w3*vec3(.20,.46,.06)+w4*vec3(.95,.66,.22)+w5*vec3(.16,.22,.08);vC=mix(lo,hi,aK.x)*(.75+.5*h2);vC=mix(vC,w1*vec3(1.,.72,.02)+w4*vec3(.98,.80,.45)+w0*vec3(.8,.6,.3),aK.y);`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vC;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=vC;')
      .replace(
        '#include <lights_fragment_end>',
        '#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\nreflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*(.05+.20*pow(saturate(dot(-geometryViewDir,directionalLights[0].direction)),3.));\n#endif',
      );
  };
  m.customProgramCacheKey = () => 'crops' + n;
  const o = new T.Mesh(g, m);
  o.frustumCulled = false;
  o.receiveShadow = true;
  return o;
}
