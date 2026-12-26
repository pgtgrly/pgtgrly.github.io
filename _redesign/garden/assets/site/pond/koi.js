/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fish. Each goes its own way until something rings; then every one the ring reaches turns to see who called.
import * as T from '../kit/three.min.js';
import { TAU, clamp, mix, rng, smooth } from '../kit/shape.js';
import { V, at, ball, geo, join, paint, painted, sheet } from '../kit/geo.js';
import { deep } from './bank.js';
import { SPEED, UNDER, WAVE, bent } from './water.js';

const KINDS = [2, 0, 1, 0, 4, 3, 5, 0, 1, 4, 5]; // which coat each one wears. The first is the gold one
const r = rng(23);

// a koi, nose forward along z. Its colours come from its number, its swimming from the card
function koi() {
  const prof = [
      [0, 0.01],
      [0.03, 0.038],
      [0.08, 0.062],
      [0.16, 0.084],
      [0.28, 0.1],
      [0.4, 0.1],
      [0.52, 0.086],
      [0.64, 0.062],
      [0.74, 0.042],
      [0.82, 0.03],
      [0.86, 0.024],
    ],
    L = [],
    n = 12,
    P = [],
    U = [],
    I = [],
    w = (t) => {
      let i = 0;
      while (i < prof.length - 2 && t > prof[i + 1][0]) i++;
      const [a, b] = prof[i],
        [c, d] = prof[i + 1];
      return mix(b, d, (t - a) / (c - a));
    };
  for (let j = 0; j <= 18; j++) {
    const t = 0.86 * Math.pow(j / 18, 1.15),
      R = w(t);
    for (let i = 0; i <= n; i++) {
      const q = (i / n) * TAU;
      P.push(Math.sin(q) * R, Math.cos(q) * R * (1.05 + 0.25 * t), 0.5 - t);
      U.push(t, i / n);
    }
  }
  for (let j = 0; j < 18; j++)
    for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i,
        b = a + n + 1;
      I.push(a, a + 1, b, a + 1, b + 1, b);
    }
  const body = geo(P, null, I, U);
  paint(body, '#000000', 0.34);
  const fin = (f, k = 0.5) => paint(sheet(4, 4, f), new T.Color(1, 1, 1), k);
  for (const s of [-1, 1]) {
    L.push(
      fin((a, b) => {
        const an = mix(0.55, 1.75, a),
          l = b * (0.17 + 0.035 * Math.sin(a * 3.1));
        return [s * (0.07 + Math.sin(an) * l), -0.03 - 0.06 * b * b, 0.235 + Math.cos(an) * l - 0.05];
      }),
    );
    L.push(
      fin((a, b) => {
        const an = mix(0.9, 2.3, a),
          l = b * 0.095;
        return [s * (0.06 + Math.sin(an) * l), -0.045 - 0.02 * b, -0.055 + Math.cos(an) * l];
      }),
    );
    L.push(
      fin((a, b) => {
        const an = (a - 0.3) * 1.5,
          l = b * (0.2 - 0.035 * Math.sin(a * Math.PI));
        return [s * (0.006 + b * b * 0.055), Math.sin(an) * l * 0.75 + 0.01, -0.35 - Math.cos(an) * l];
      }),
    );
  }
  L.push(
    fin((a, b) => [
      b * b * 0.03 * Math.sin(a * 5),
      0.095 - 0.045 * a + b * 0.085 * (1 - 0.55 * a),
      0.12 - a * 0.26 - b * 0.05,
    ]),
  );
  for (const s of [-1, 1])
    L.push(paint(at(ball(0.0105, 8, 6), s * 0.05, 0.03, 0.432), new T.Color(0.5, 0.5, 0.5), 0.12));
  return join([body, ...L]);
}
const SWIM = {
  head: 'attribute vec4 aF;varying vec4 vF;varying float vFin;' + WAVE,
  vert: `
vF=aF;vFin=color.r;{float s=.5-position.z,fl=step(.9,color.r);transformed.x+=sin(aF.x-s*4.2)*pow(s,1.5)*aF.y+aF.z*(s-.32)*(s-.32)*sign(s-.32);transformed.y+=fl*abs(position.x)*sin(aF.x*.8+position.z*9.)*.10;vec3 OFF=vec3(0.);
#ifdef USE_INSTANCING
${bent('(instanceMatrix*vec4(transformed,1.)).xyz')}
transformed+=transpose(mat3(instanceMatrix))*OFF/dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz);
#endif
}`,
};

function skins(u) {
  const noiseF =
    'float fh(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.5);}float fn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(fh(i),fh(i+vec3(1,0,0)),f.x),mix(fh(i+vec3(0,1,0)),fh(i+vec3(1,1,0)),f.x),f.y),mix(mix(fh(i+vec3(0,0,1)),fh(i+vec3(1,0,1)),f.x),mix(fh(i+vec3(0,1,1)),fh(i+vec3(1)),f.x),f.y),f.z);}';
  const fish = painted({
    key: 'koi',
    uniforms: u,
    vhead: SWIM.head,
    vert: SWIM.vert,
    head: `varying vec4 vF;varying float vFin;uniform float uT,uIce;${UNDER}${noiseF}`,
    frag: `{vec3 o=vO;float kd=floor(vF.w),sd=fract(vF.w)*40.,a1=fn(vec3(o.x*9.,o.z*6.5,sd))*.7+fn(vec3(o.x*24.,o.z*18.,sd+4.))*.3,a2=fn(vec3(o.x*11.+7.,o.z*9.,sd+9.))*.72+fn(vec3(o.x*30.,o.z*26.,sd))*.28,up=smoothstep(-.035,.02,o.y);
vec3 wh=vec3(.93,.89,.82),red=vec3(.90,.115,.014),bk=vec3(.018,.02,.028),gold=vec3(1.,.50,.035),c=wh;float A=smoothstep(.47,.52,a1)*up*smoothstep(-.36,-.30,o.z),K=smoothstep(.55,.59,a2)*up;
if(kd<.5)c=mix(wh,red,max(A,smoothstep(.05,.03,length(vec2(o.x,o.z-.40)))*step(.5,fract(sd))));else if(kd<1.5){c=mix(bk,red,A);c=mix(c,wh,smoothstep(.56,.60,a2)*up);}else if(kd<2.5)c=mix(gold,vec3(1.,.70,.16),smoothstep(.3,.8,a1)*.7);else if(kd<3.5){c=mix(vec3(.20,.30,.42),vec3(.42,.52,.62),smoothstep(.25,.75,a1));c=mix(vec3(.88,.30,.05),c,smoothstep(-.01,.045,o.y));}else if(kd<4.5){c=mix(wh,red,A);c=mix(c,bk,smoothstep(.62,.65,a2)*up);}else c=vec3(.95,.93,.88);
float body=1.-step(.25,vFin);vec2 sc=vec2(o.x*62.,o.z*46.);sc.x+=.5*mod(floor(sc.y),2.);float net_=smoothstep(.30,.52,length(fract(sc)-vec2(.5,.35)));c*=1.-.15*net_*body*smoothstep(.36,.28,o.z)*smoothstep(-.34,-.26,o.z)*(kd>2.5&&kd<3.5?1.8:1.);
if(vFin>.9){vec3 f=mix(c,wh,.45);if(kd>1.5&&kd<2.5)f=mix(gold,wh,.25);float ray=.75+.25*sin((o.x*sign(o.x)*2.+o.z*3.)*70.);c=f*ray;diffuseColor.a=.62;}else if(vFin>.4)c=vec3(.01);if(kd>1.5&&kd<2.5&&body>.5)glowC+=gold*.10;diffuseColor.rgb=sunk(c,vWp);}`,
  });
  fish.transparent = true;
  fish.side = T.DoubleSide;
  const shade = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
  shade.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 color;' + SWIM.head)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + SWIM.vert);
  };
  shade.customProgramCacheKey = () => 'koishade';
  return { fish, shade };
}

const M = new T.Matrix4(),
  Q = new T.Quaternion(),
  P = V(),
  SIZE = V(),
  UP = V(0, 1, 0);

export class Shoal {
  /* bank: where the water is. water: whoever makes the rings. n: how many */
  constructor(w, bank, water, n) {
    Object.assign(this, { w, bank, water });
    const skin = skins(water.u),
      g = koi(),
      m = (this.mesh = new T.InstancedMesh(g, skin.fish, n));
    this.how = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); // where in its stroke, how wide, how bent, which coat
    this.how.setUsage(T.DynamicDrawUsage);
    g.setAttribute('aF', this.how);
    m.customDepthMaterial = skin.shade;
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    m.renderOrder = 1;
    this.call = null; // where something rang: { x, z, t }
    this.near = null; // where your pointer is over the water: { x, z, t }
    this.fish = Array.from({ length: n }, (_, i) => this.one(i));
  }
  one(i) {
    const { bank } = this,
      [mx, mz] = bank.mid,
      gold = i === 0,
      { k } = bank;
    let x = mx + 0.55 * k,
      z = mz + 0.15 * k;
    for (let j = 0; !gold && (j === 0 || (bank.d(x, z) > -0.5 && j < 60)); j++) {
      const a = r() * TAU,
        f = Math.sqrt(r()) * 1.7 * k;
      x = mx + Math.cos(a) * f + (bank.arm && i > 6 ? 3 + (i - 6) * 1.1 : 0);
      z = mz + Math.sin(a) * f * 0.8;
    }
    return {
      i,
      x,
      z,
      y: -0.3 - 0.16 * r(),
      face: r() * TAU,
      turn: 0,
      v: 0.2,
      stroke: r() * 9,
      whim: 0,
      slow: mix(0.14, 0.3, r()),
      quick: gold ? 1.5 : mix(0.75, 1.1, r()),
      low: gold ? -0.19 : mix(-0.22, -0.42, r()),
      size: (gold ? 0.98 : mix(0.66, 1.02, r())) * mix(0.9, 1.05, clamp(k)),
      coat: KINDS[i % KINDS.length] + 0.02 + 0.96 * r(),
      fear: 0,
      fx: 0,
      fz: 0,
      heard: 0,
      kissed: false,
    };
  }
  get gold() {
    return this.fish[0];
  }
  // something rang here: come and look
  ring(x, z) {
    this.call = { x, z, t: this.w.t };
    for (const f of this.fish) Object.assign(f, { heard: 0, kissed: false, fear: 0 });
  }
  // something fell in here: away
  scare(x, z, far = 1.3) {
    this.call = null;
    for (const f of this.fish) {
      const a = f.x - x,
        b = f.z - z,
        l = Math.hypot(a, b) || 1;
      if (l < far) Object.assign(f, { fear: 1, fx: a / l, fz: b / l });
    }
  }

  /* what a fish has in mind: a way [x, z] to go, how fast, how sharp it may turn, how deep. Each reason adds to it */
  mind(f, dt) {
    const s = Math.sin(f.face),
      c = Math.cos(f.face);
    f.whim = (f.whim + (r() - 0.5) * dt * 5) * Math.exp(-dt * 0.5);
    const m = {
      x: s + c * f.whim * 0.8,
      z: c - s * f.whim * 0.8,
      pace: f.slow * (1 - 0.75 * this.water.u.uIce.value),
      turn: 1.5,
      deep: f.low,
    };
    for (const o of this.fish) {
      const a = f.x - o.x,
        b = f.z - o.z,
        l = Math.hypot(a, b);
      if (o === f || l > 0.55 || l < 0.001) continue;
      m.x += (a / l) * (1 - l / 0.55) * 1.1;
      m.z += (b / l) * (1 - l / 0.55) * 1.1;
    }
    if (this.call) this.come(f, m, s, c);
    else if (this.close?.includes(f)) this.follow(f, m);
    if (f.fear > 0.02) {
      m.x = f.fx * 3 + m.x * 0.3;
      m.z = f.fz * 3 + m.z * 0.3;
      m.pace = 0.3 + 2.8 * f.fear;
      m.turn = 7;
      m.deep = -0.5;
      f.fear *= Math.exp(-dt * 1.5);
    }
    const d = this.bank.d(f.x + s * 0.45, f.z + c * 0.45);
    if (d > -0.55) {
      const [gx, gz] = this.bank.slope(f.x, f.z),
        q = 3.4 * smooth(-0.55, -0.12, d);
      m.x -= gx * q;
      m.z -= gz * q;
      m.turn = Math.max(m.turn, 2.6);
    }
    for (const [x, z] of this.legs ?? []) {
      const a = f.x - x,
        b = f.z - z,
        l = Math.hypot(a, b) || 1;
      if (l > 0.45) continue;
      m.x += (a / l) * 1.5;
      m.z += (b / l) * 1.5;
    }
    return m;
  }
  // to where it rang, but not before the ring has come by
  come(f, m, s, c) {
    const { call, w, water, bank } = this,
      a = call.x - f.x,
      b = call.z - f.z,
      l = Math.hypot(a, b) || 1;
    if (!f.heard && w.t - call.t > l / SPEED + 0.05) f.heard = w.t;
    if (!f.heard || l > (bank.arm ? 5.5 : 6)) return;
    const room = f.i ? 0.3 + 0.05 * (f.i % 4) : 0;
    m.deep = -0.13 - 0.05 * (f.i % 3);
    if (l > room + 0.22) {
      m.x = (a / l) * 2.4 + m.x * 0.3;
      m.z = (b / l) * 2.4 + m.z * 0.3;
      m.pace = Math.min(1.9 * f.quick, 0.35 + (l - room) * 1.5);
      m.turn = 4.2;
      return;
    }
    if (f.i) {
      m.x -= (b / l) * 1.8;
      m.z += (a / l) * 1.8;
    }
    m.pace = f.i ? 0.3 : 0.05;
    m.turn = 2.6;
    if (f.kissed || f.i > 2) return;
    f.kissed = true;
    water.ring(f.x + s * 0.3, f.z + c * 0.3, f.i ? 0.006 : 0.013, f.i * 0.3);
    if (!f.i) w.sound.play('plop', { pitch: 1.4, gain: 0.5, pan: f.x / w.span });
  }
  follow(f, m) {
    const a = this.near.x - f.x,
      b = this.near.z - f.z,
      l = Math.hypot(a, b) || 1;
    if (l > 3.4) return;
    m.deep = -0.19;
    if (l > 0.5) {
      m.x += (a / l) * 1.3;
      m.z += (b / l) * 1.3;
      m.pace = 0.55;
      m.turn = 2.2;
    } else {
      m.x -= b * 1.2;
      m.z += a * 1.2;
    }
  }

  /* one moment */
  step(dt) {
    const { w, fish, near, how, mesh } = this;
    if (this.call && w.t - this.call.t > 9) this.call = null;
    this.close = null;
    if (near && w.t - near.t < 3 && !this.call) {
      const far = (f) => Math.hypot(f.x - near.x, f.z - near.z);
      this.close = [...fish].sort((a, b) => far(a) - far(b)).slice(0, 4);
    }
    for (const f of fish) {
      this.swim(f, this.mind(f, dt), dt);
      how.setXYZW(
        f.i,
        f.stroke,
        0.045 + Math.min(0.075, f.v * 0.055),
        clamp(-f.turn * 0.16, -0.5, 0.5),
        f.coat,
      );
      M.compose(P.set(f.x, f.y, f.z), Q.setFromAxisAngle(UP, f.face), SIZE.setScalar(f.size));
      mesh.setMatrixAt(f.i, M);
    }
    how.needsUpdate = true;
    mesh.instanceMatrix.needsUpdate = true;
  }
  swim(f, m, dt) {
    const { bank } = this,
      aim = Math.atan2(m.x, m.z),
      off = Math.atan2(Math.sin(aim - f.face), Math.cos(aim - f.face)),
      slower = 1 - 0.35 * clamp(Math.abs(off));
    f.turn += (clamp(off * 3, -m.turn, m.turn) - f.turn) * Math.min(1, dt * 5);
    f.face += f.turn * dt;
    f.v += (m.pace * slower - f.v) * Math.min(1, dt * (m.pace > f.v ? 2.6 : 1.4));
    f.x += Math.sin(f.face) * f.v * dt;
    f.z += Math.cos(f.face) * f.v * dt;
    const d = bank.d(f.x, f.z);
    if (d > 8) f.x -= Math.sign(f.x) * 0.1;
    else if (d > -0.26) {
      const [gx, gz] = bank.slope(f.x, f.z);
      f.x -= gx * (d + 0.26);
      f.z -= gz * (d + 0.26);
    }
    const y = Math.max(m.deep, deep(Math.min(0, d)) + 0.1);
    f.y += (y - f.y) * Math.min(1, dt * 1.8);
    f.stroke += dt * (1.7 + f.v * 7.5);
  }
}
