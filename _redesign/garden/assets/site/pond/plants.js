/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What grows at the water: irises, lilies with their leaves, and ferns. They come up in spring and turn in autumn.
import { TAU, mix } from '../kit/shape.js';
import { Many, at, can, geo, join, sheet } from '../kit/geo.js';
import { blade, thinStuff } from '../kit/nature.js';
import { deep } from './bank.js';
import { LEVEL, WAVE } from './water.js';

const tag = (g, f) => {
  const u = g.attributes.uv;
  for (let i = 0; i < u.count; i++) u.setXY(i, ...f(u.getX(i), u.getY(i)));
  return g;
};
// a water iris: three broad falls, three small petals that stand, one stem
function iris() {
  const L = [];
  for (let k = 0; k < 3; k++) {
    L.push(
      at(
        sheet(5, 6, (a, b) => {
          const w = 0.018 + 0.165 * Math.sin(Math.PI * Math.pow(b, 0.66)) * (1 - 0.18 * b),
            x = (a - 0.5) * 2;
          return [
            x * w,
            0.075 * Math.sin(b * 2.4) - 0.17 * b * b + 0.02 * Math.sin(a * 11 + b * 8 + k) * b - 0.03 * x * x,
            0.31 * b,
          ];
        }),
        0,
        0,
        0,
        0,
        (k * TAU) / 3 + 0.3,
        0,
      ),
    );
    L.push(
      tag(
        at(
          sheet(3, 3, (a, b) => {
            const w = 0.012 + 0.055 * Math.sin(Math.PI * Math.pow(b, 0.7)),
              x = (a - 0.5) * 2;
            return [x * w, 0.02 + 0.12 * b, 0.11 * b + 0.02 * x * x];
          }),
          0,
          0,
          0,
          0,
          ((k + 0.5) * TAU) / 3 + 0.3,
          0,
        ),
        (a, b) => [a, b + 2],
      ),
    );
  }
  L.push(tag(at(can(0.011, 0.016, 0.95, 6, true), 0, -0.475, 0), () => [0, -1]));
  return join(L);
}
// a water lily, three rounds of petals and a yellow heart
function lily() {
  const L = [];
  [
    [9, 0.25, 0.1, 0.07],
    [8, 0.19, 0.16, 0.06],
    [6, 0.12, 0.17, 0.045],
  ].forEach(([n, l, up, w], q) => {
    for (let i = 0; i < n; i++)
      L.push(
        at(
          sheet(2, 3, (a, b) => {
            const x = (a - 0.5) * 2,
              k = w * Math.sin(Math.PI * Math.pow(b, 0.62));
            return [x * k, 0.02 + up * b * (0.4 + 0.6 * b) + 0.35 * k * x * x, l * b];
          }),
          0,
          0,
          0,
          0,
          (i / n) * TAU + q * 0.37,
          0,
        ),
      );
  });
  L.push(tag(at(can(0.055, 0.035, 0.07, 9), 0, 0.06, 0), () => [0, 3]));
  return join(L);
}
// a round leaf with a cut in it
export function pad() {
  const n = 26,
    P = [0, 0, 0],
    U = [0, 0],
    I = [];
  for (let j = 1; j <= 3; j++)
    for (let i = 0; i <= n; i++) {
      const a = 0.13 + (i / n) * (TAU - 0.26),
        f = [0, 0.5, 0.9, 1][j],
        e = 1 + 0.025 * Math.sin(a * 7);
      P.push(
        Math.sin(a) * f * e,
        [0, 0.012, 0.01, 0.05][j] + (j > 1 ? 0.012 * Math.sin(a * 5) : 0),
        Math.cos(a) * f * e,
      );
      U.push(a / TAU, f);
    }
  for (let i = 0; i < n; i++) I.push(0, 1 + i, 2 + i);
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < n; i++) {
      const a = 1 + j * (n + 1) + i,
        b = a + n + 1;
      I.push(a, b, a + 1, a + 1, b, b + 1);
    }
  return geo(P, null, I, U);
}
// one frond of fern, bent over by its own weight
function frond() {
  const P = [],
    U = [],
    I = [],
    n = 15,
    y = (t) => 0.42 * Math.sin(t * 2.1),
    z = (t) => 0.92 * t;
  const put = (...v) => {
    P.push(v[0], v[1], v[2]);
    U.push(v[3], v[4]);
    return P.length / 3 - 1;
  };
  for (let i = 0; i < n; i++) {
    const t = 0.1 + (0.9 * i) / n,
      l = 0.24 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75)), 0.8) + 0.015,
      w = 0.03;
    for (const s of [-1, 1]) {
      const a = put(s * 0.006, y(t), z(t), 0.5, t),
        b = put(s * l * 0.5, y(t) + 0.012, z(t) + w + l * 0.1, 0.2, t),
        c = put(s * l, y(t) - 0.1 * l * 1.6, z(t) + l * 0.3, 0, t),
        d = put(s * l * 0.5, y(t) - 0.01, z(t) - w + l * 0.14, 0.2, t);
      I.push(a, b, c, a, c, d);
    }
  }
  for (let i = 0; i < 8; i++) {
    const t = i / 8,
      e = (i + 1) / 8,
      a = put(-0.01, y(t), z(t), 0.9, t),
      b = put(0.01, y(t), z(t), 0.9, t),
      c = put(-0.007, y(e), z(e), 0.9, e),
      d = put(0.007, y(e), z(e), 0.9, e);
    I.push(a, b, c, b, d, c);
  }
  return geo(P, null, I, U);
}

function skins(w, u) {
  const season = 'uniform float uSeas,uLeaf;',
    grow = 'transformed*=smoothstep(vK-.02,vK+.10,uLeaf*1.12);',
    autumn = (a, b) =>
      `diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(${a}),vec3(${b}),fract(vK*7.3))*(.6+.5*vL.y),smoothstep(1.75,2.4,uSeas+(vK-.5)*.4));`;
  return {
    blade: thinStuff(w.wind, {
      rough: 0.5,
      sway: 0.13,
      vary: 0.22,
      back: 1.3,
      uniforms: u,
      vhead: 'uniform float uLeaf;',
      vert: grow,
      head: season,
      cut: `diffuseColor.rgb=mix(vec3(.045,.13,.05),vec3(.20,.37,.09),vL.y)*(.75+.5*abs(vL.x-.5)*2.);${autumn('.62,.42,.10', '.44,.25,.09')}`,
      key: 'irisleaf',
    }),
    iris: thinStuff(w.wind, {
      rough: 0.55,
      sway: 0,
      vary: 0.1,
      back: 1.2,
      uniforms: u,
      vhead: 'uniform float uSeas;',
      vert: 'transformed.x+=.03*sin(uWind*1.1+o.x*.31+o.z*.17)*(1.+position.y);transformed*=smoothstep(.40+vK*.1,.60+vK*.1,uSeas)*(1.-smoothstep(1.15+vK*.2,1.45+vK*.2,uSeas));',
      cut: `if(vL.y<-.5)diffuseColor.rgb=vec3(.13,.26,.06);else{float up=step(1.5,vL.y),b=vL.y-2.*up,x=abs(vL.x-.5)*2.,k=fract(vK*5.7),pale=step(.84,fract(vK*9.1));vec3 v=mix(vec3(.17,.055,.60),vec3(.42,.09,.66),k);v=mix(v,vec3(.90,.88,.97),pale);v*=1.-(.42-.3*pale)*smoothstep(.55,.95,abs(sin((vL.x-.5)*(26.-b*8.))))*(1.-b*.6);v=mix(v,v*1.5+.05,smoothstep(.75,1.,x)*.5+up*.15);v=mix(v,vec3(1.,.96,.80),(1.-up)*smoothstep(.55,.25,x)*smoothstep(.55,.20,b)*.8);v=mix(v,vec3(1.,.66,.03),(1.-up)*smoothstep(.36,.12,x)*smoothstep(.46,.10,b));diffuseColor.rgb=v;}`,
      key: 'iris',
    }),
    pad: thinStuff(w.wind, {
      rough: 0.36,
      sway: 0,
      vary: 0.18,
      back: 0.5,
      coat: 0.35,
      uniforms: u,
      vhead: 'uniform float uLeaf;' + WAVE,
      vert: `${grow}\n#ifdef USE_INSTANCING\n{vec3 h=wave(o.xz);vec3 l=mat3(instanceMatrix)*transformed;transformed.y+=(h.x*1.6+dot(l.xz,h.yz)*.8)/length(instanceMatrix[1].xyz);}\n#endif\n`,
      head: season,
      cut: `{float a=vL.x*6.2832,ve=smoothstep(.55,.0,abs(fract(vL.x*13.)-.5)*2.*(.35+vL.y))*step(.05,vL.y);vec3 g=mix(vec3(.050,.155,.040),vec3(.155,.30,.050),fract(vK*3.3));g=mix(g,g*1.6,ve*.35);g=mix(g,vec3(.34,.12,.035),smoothstep(.90,1.,vL.y)*.7);g=mix(g,vec3(.42,.30,.05),step(.86,fract(vK*5.1))*.7*smoothstep(.2,.9,ln2(vL*vec2(9.,3.)+vK*9.)));diffuseColor.rgb=g;}${autumn('.55,.30,.05', '.33,.14,.05')}`,
      key: 'pad',
    }),
    lily: thinStuff(w.wind, {
      rough: 0.5,
      sway: 0,
      vary: 0.04,
      back: 1.2,
      uniforms: u,
      vhead: 'uniform float uSeas;' + WAVE,
      vert: 'transformed*=smoothstep(.45+vK*.15,.70+vK*.15,uSeas)*(1.-smoothstep(1.7,2.,uSeas+vK*.2));\n#ifdef USE_INSTANCING\ntransformed.y+=wave(o.xz).x*1.6/length(instanceMatrix[1].xyz);\n#endif\n',
      cut: 'if(vL.y>2.5)diffuseColor.rgb=vec3(1.,.58,.03);else{vec3 p=mix(vec3(.97,.36,.52),vec3(.98,.78,.84),step(.45,fract(vK*4.1)));diffuseColor.rgb=mix(p,vec3(.99,.95,.93),smoothstep(.95,.15,vL.y));}',
      key: 'lily',
    }),
    fern: thinStuff(w.wind, {
      rough: 0.7,
      sway: 0.05,
      vary: 0.25,
      back: 1.3,
      uniforms: u,
      vhead: 'uniform float uLeaf;',
      vert: 'transformed*=mix(.55,1.,uLeaf);',
      head: season,
      cut: `diffuseColor.rgb=mix(vec3(.075,.17,.028),vec3(.24,.38,.065),vL.y)*(.55+1.0*(.6-vL.x*.5));${autumn('.55,.33,.08', '.36,.20,.06')}`,
      key: 'fern',
    }),
  };
}

/* bank: where the water is. at: { iris, pads, fern }, places. full: is it taken? */
export function plants(w, bank, u, at, full, R) {
  const M = skins(w, u),
    k = bank.k,
    list = { blade: [], iris: [], pad: [], lily: [], fern: [] };
  for (const p of at.iris) irises(w, bank, p, list, full, R);
  for (const [p, wide] of at.pads) pads(w, bank, p, wide * k, list, full, R);
  for (const p of at.fern) {
    if (!bank.free(...p, 0.45)) continue;
    const n = Math.round((w.phone ? 9 : 13) + R() * 4),
      s = mix(0.55, 0.85, R()) * k;
    for (let i = 0; i < n; i++)
      list.fern.push([
        p[0],
        0.02 + w.moss(...p) * 0.6,
        p[1],
        -mix(-0.1, 0.75, R()),
        (i / n) * TAU + (R() - 0.5) * 0.5,
        0,
        s * mix(0.7, 1.1, R()),
      ]);
  }
  const shape = { blade: blade(0.055, 0.42, 4), iris: iris(), pad: pad(), lily: lily(), fern: frond() };
  return Object.keys(list)
    .filter((name) => list[name].length)
    .map((name) => {
      const m = new Many(shape[name], M[name], list[name].length);
      for (const a of list[name]) m.put(...a);
      return m.done().mesh;
    });
}
// a stand of irises along the shore
function irises(w, bank, p, list, full, R) {
  const { k } = bank,
    [nx, nz] = bank.slope(...p),
    along = (a, b) => [p[0] - nz * a + nx * b, p[1] + nx * a + nz * b],
    n = Math.round((w.phone ? 34 : 64) * (0.8 + 0.4 * R())),
    f = Math.max(2, Math.round((w.phone ? 5 : 8) * (0.7 + 0.6 * R())));
  for (let j = 0; j < n; j++) {
    const [x, z] = along((R() + R() - 1) * 0.5 * k, (R() + R() - 1) * 0.22 * k),
      h = mix(0.55, 1.12, R()) * mix(0.8, 1, k);
    if (!bank.free(x, z, 0.25) || full(x, z)) continue;
    list.blade.push([
      x,
      Math.min(0, deep(bank.d(x, z))),
      z,
      (R() - 0.25) * 0.85,
      R() * TAU,
      0,
      h * 0.62,
      h,
      h,
    ]);
  }
  for (let j = 0; j < f; j++) {
    const [x, z] = along((R() + R() - 1) * 0.42 * k + (j - f / 2) * 0.07, (R() - 0.5) * 0.24 * k);
    if (!bank.free(x, z, 0.35) || full(x, z)) continue;
    list.iris.push([
      x,
      mix(0.5, 0.92, R()),
      z,
      0.26 + (R() - 0.5) * 0.4,
      R() * TAU,
      (R() - 0.5) * 0.3,
      mix(0.5, 0.76, R()) * mix(0.9, 1, k),
    ]);
  }
}
// round leaves on the water, side by side, and here and there a flower
function pads(w, bank, p, wide, list, full, R) {
  const { k } = bank,
    clear = (x, z, e) => list.pad.every((b) => Math.hypot(b[0] - x, b[2] - z) > (b[6] + e) * 0.93);
  for (let i = 0; i < (w.phone ? 20 : 60); i++) {
    const a = R() * TAU,
      f = Math.sqrt(R()) * wide,
      x = p[0] + Math.cos(a) * f * 1.25,
      z = p[1] + Math.sin(a) * f,
      e = mix(0.11, 0.27, Math.pow(R(), 0.8)) * mix(0.85, 1, k);
    if (bank.d(x, z) > -e - 0.1 || !clear(x, z, e) || full(x, z, e)) continue;
    const lean = () => (R() - 0.5) * 0.05;
    list.pad.push([x, LEVEL + 0.012 + R() * 0.012, z, lean(), R() * TAU, lean(), e, e, e]);
    if (e < 0.19 || R() > 0.36 || list.lily.length > 7) continue;
    list.lily.push([
      x + e * 0.8,
      LEVEL + 0.02,
      z + e * 0.4,
      lean() * 6,
      R() * TAU,
      lean() * 6,
      mix(0.8, 1.15, R()),
    ]);
  }
}
