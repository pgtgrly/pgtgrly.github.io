/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands, lies and lands in the garden: stones, moss, a tree for all seasons, two rakes, paper, boards, and what falls from above.
import * as T from './kit/three.min.js';
import { clamp, mix, smooth, rng, noise, fbm, TAU } from './kit/shape.js';
import {
  V,
  paint,
  painted,
  at,
  join,
  box,
  ball,
  can,
  ring,
  pipe,
  geo,
  sheet,
  rock,
  Many,
  mesh,
  drawn,
} from './kit/geo.js';
import { stuff } from './kit/look.js';
import { tree, leaves, thinStuff, blade } from './kit/nature.js';
import { bomb } from './kit/studio.js';
import { GLYPH } from './kit/strokes.js';

const r = rng(41);
export function surfaces(w) {
  const { look } = w,
    S = w.sand.u;
  const granite = look.tile({
    size: 1024,
    bump: 1,
    dark: 0.9,
    height:
      'vec3 k=cells(p,9.);h=.006*tf(p,5.)+.0022*tf(p+.3,40.)+.0012*tn(p*200.,200.)-.0016*smoothstep(.02,.0,k.x)*step(.55,k.z);id=vec3(tn(p*150.,150.),tf(p+.6,7.),tn(p*90.+3.,90.));',
    colour:
      'c=mix(vec3(.17,.165,.16),vec3(.40,.385,.36),smoothstep(.25,.75,id.y));c=mix(c,vec3(.60,.585,.55),step(.74,id.x)*.55);c=mix(c,vec3(.05,.05,.052),step(.77,id.z)*.65);rough=.86;',
  });
  const slate = look.tile({
    size: 1024,
    bump: 0.8,
    height:
      'h=.004*tf(p*vec2(1.,1.),4.)+.0016*tf(p+.3,24.)+.0007*tn(p*180.,180.);id=vec3(tf(p+.7,6.),tn(p*160.,160.),0.);',
    colour:
      'c=mix(vec3(.040,.044,.048),vec3(.115,.118,.116),smoothstep(.3,.7,id.x));c+=.05*step(.86,id.y);rough=.80+.15*id.y;',
  });
  const wood = look.tile({
    size: 1024,
    bump: 0.9,
    height:
      'float g=tf(vec2(p.x*1.,p.y*.0)+vec2(tf(p*vec2(1.,1.),2.)*.05,0.),40.);h=.0016*g+.0012*tf(vec2(p.x,p.y*.03),128.);id=vec3(g,tf(vec2(p.x,p.y*.02),90.),tf(p,3.));',
    colour:
      'c=mix(vec3(.42,.285,.165),vec3(.72,.54,.345),smoothstep(.25,.75,id.x));c*=.80+.40*id.y;c=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.06,1.,.92),.42);rough=.72+.2*id.y;',
  });
  const top = (moss, snow = 1) =>
      `{float up=G.y,q=wn(W*5.)*.6+wn(W*13.)*.4,m=${moss.toFixed(2)}*smoothstep(.42,.70,up*.55+q*.55-W.y*.25)*smoothstep(1.7,.2,W.y);vec3 g=mix(vec3(.05,.08,.016),vec3(.17,.22,.04),wn(W*21.));c=mix(c,g*(.6+.7*wn(W*60.)),m);n=normalize(n+(vec3(wn(W*70.),wn(W*70.+9.),wn(W*70.+17.))-.5)*.9*m);rough=mix(rough,.95,m);float s=${snow.toFixed(2)}*smoothstep(.0,.16,uSnow*1.25-.45+(up-.62)*.9+(q-.5)*.3)*smoothstep(.25,.6,up);c=mix(c,vec3(.80,.86,.94),s);n=normalize(mix(n,G,s*.7));}`,
    head = 'uniform float uSnow;',
    uniforms = { uSnow: S.uSnow };
  return {
    granite: stuff(granite, { map: 'tri', scale: 0.55, vary: 0.3, extra: top(1), head, uniforms, key: 'gr' }),
    pale: stuff(granite, {
      map: 'tri',
      scale: 0.7,
      tint: [3.1, 3.0, 2.8],
      vary: 0.12,
      extra: top(0, 0.5),
      head,
      uniforms,
      key: 'pale',
    }),
    slate: stuff(granite, {
      map: 'tri',
      scale: 0.62,
      vary: 0.22,
      tint: [0.3, 0.295, 0.285],
      bump: 0.8,
      extra: `{float e=smoothstep(.50,.85,wn(W*2.3)*.6+wn(W*7.)*.4)*(1.-smoothstep(.86,.985,G.y));c=mix(c,vec3(.07,.10,.02)*(.6+.8*wn(W*60.)),e);float s=smoothstep(.62,.8,wn(W*3.1+5.)*.6+wn(W*11.)*.4)*.5*smoothstep(.9,1.,G.y);c=mix(c,vec3(.13,.135,.11),s);${''}}`,
      key: 'sl',
    }),
    boulder: stuff(slate, {
      map: 'tri',
      scale: 0.7,
      tint: [0.34, 0.34, 0.37],
      rough: 0.75,
      vary: 0.2,
      wet: 0.3,
      local: true,
      key: 'bo',
    }),
    wood: stuff(wood, { map: 'tri', scale: 0.42, vary: 0.18, key: 'wd' }),
    bush: stuff(granite, {
      map: 'tri',
      scale: 0.8,
      tint: [0.3, 0.55, 0.12],
      bump: 1.8,
      vary: 0.5,
      extra: `c*=.35+1.3*pow(wn(W*17.)*.5+wn(W*41.)*.5,1.6);n=normalize(n+(vec3(wn(W*23.),wn(W*23.+9.),wn(W*23.+17.))-.5)*1.5);${top(0, 1)}`,
      head,
      uniforms,
      key: 'bush',
    }),
    bar: stuff(wood, { map: 'tri', scale: 0.5, tint: [0.78, 0.66, 0.52], vary: 0.15, key: 'bar' }),
    bark: stuff(granite, {
      map: 'tri',
      scale: 0.9,
      tint: [0.42, 0.3, 0.24],
      bump: 1.6,
      extra: top(0.0, 1),
      head,
      uniforms,
      key: 'bk',
    }),
    plain: painted({ coat: 0.25 }),
    dull: painted({}),
  };
}

// a flat stone with a worn edge; its outline is a soft box that was never quite straight
export function slab(w, d, h, seed) {
  const n = 72,
    P = [],
    I = [],
    prof = [
      [0, 1.02],
      [0.5, 1.0],
      [0.78, 0.985],
      [0.9, 0.94],
      [0.965, 0.83],
      [1.0, 0.62],
      [1.015, 0.3],
      [1.02, -0.2],
    ],
    rim = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * TAU,
        c = Math.cos(a),
        s = Math.sin(a),
        e = 3.6 + 1.6 * Math.abs(Math.sin(seed * 2.1)),
        k = Math.pow(Math.pow(Math.abs(c), e) + Math.pow(Math.abs(s), e), -1 / e),
        X = (c * k * w) / 2,
        Z = (s * k * d) / 2,
        q = 1.02 + 0.055 * noise(X * 0.9 + seed * 9, Z * 0.9, seed) + 0.02 * noise(X * 3 + seed, Z * 3, 3),
        qz = q + 0.05 * noise(X * 1.3 + seed * 4, 2, seed);
      return [X * (1 + (q - 1) * Math.min(1, (d / w) * 1.4)), Z * qz];
    });
  prof.forEach(([f, y], j) => {
    for (let i = 0; i < n; i++) {
      const [x, z] = rim[i],
        m = Math.min(w, d) / 2,
        L = Math.hypot(x, z),
        g = f > 0.5 ? (L - (1 - f) * m * 1.0) / L : f,
        px = x * g,
        pz = z * g;
      P.push(
        px,
        h * y +
          (f < 0.95
            ? 0.012 * noise(px * 1.3 + seed * 5, pz * 1.3, 1)
            : 0.03 * h * noise(px * 5, y * 9, pz * 5)),
        pz,
      );
    }
  });
  for (let j = 0; j < prof.length - 1; j++)
    for (let i = 0; i < n; i++) {
      const a = j * n + i,
        b = j * n + ((i + 1) % n),
        c = a + n,
        e = b + n;
      I.push(a, b, c, b, e, c);
    }
  return geo(P, null, I);
}
export const boulderish = (seed, w, h, d, y = 0) => {
  const g = rock(seed, 5, 0.42, 1);
  at(g, 0, 0, 0, 0, seed * 1.7, 0, [w, h, d]);
  g.translate(0, y, 0);
  return g;
};

/* Moss is painted on the ground as cushions; these are the shoots that stand up from it */
export function tufts(w, isles, size) {
  const n = Math.min(w.phone ? 5000 : 15000, isles.reduce((a, s) => a + s[2] * s[3] * 1500, 0) | 0),
    g = blade(0.01, 0.5, 2),
    m = new Many(
      g,
      thinStuff(w.wind, {
        color: '#8da23a',
        rough: 0.8,
        sway: 0,
        vary: 0.5,
        back: 1.3,
        vhead: 'uniform float uSnow;',
        uniforms: { uSnow: w.sand.u.uSnow },
        vert: 'transformed*=1.-smoothstep(.45,.8,uSnow);',
        key: 'tuft',
        cut: 'diffuseColor.rgb*=.4+.8*vL.y;',
      }),
      n,
      { shadow: false },
    );
  const area = isles.reduce((a, s) => a + s[2] * s[3], 0);
  for (const [x, z, a, b] of isles) {
    const k = ((n * a * b) / area) | 0;
    for (let i = 0; i < k; i++) {
      const q = r() * TAU,
        f = Math.sqrt(r()) * 0.97,
        px = x + Math.cos(q) * f * a,
        pz = z + Math.sin(q) * f * b;
      if (w.pond?.F && w.pond.d(px, pz) < 0.06) continue;
      const up = 1 - Math.exp((f - 1) * Math.min(a, b) * 2.2),
        h = mix(0.05, 0.1, r());
      m.put(px, 0.03 + 0.3 * up + 0.03, pz, (r() - 0.5) * 1.2, r() * TAU, (r() - 0.5) * 1.2, h * 0.9, h, h);
    }
  }
  return m.done().mesh;
}

/* One tree, in leaf and in flower. The season decides what it wears */
const maple = () => {
  const P = [[0, 0, 0]],
    I = [];
  const tips = [
      [-2.5, 0.42],
      [-1.75, 0.72],
      [-0.88, 0.95],
      [0, 1.08],
      [0.88, 0.95],
      [1.75, 0.72],
      [2.5, 0.42],
    ],
    pts = [];
  tips.forEach(([a, l], i) => {
    pts.push([a, l]);
    if (i < 6) pts.push([(a + tips[i + 1][0]) / 2, 0.34]);
  });
  pts.unshift([-3.0, 0.12]);
  pts.push([3.0, 0.12]);
  for (const [a, l] of pts)
    P.push([Math.sin(a) * l * 0.5, l > 0.4 ? -0.05 * l : 0.03, Math.cos(a) * l * 0.5]);
  for (let i = 1; i < P.length - 1; i++) I.push(0, i, i + 1);
  return geo(
    P.flat(),
    null,
    I,
    P.flatMap((p) => [p[0] + 0.5, Math.hypot(p[0], p[2]) * 1.8]),
  );
};
export const flower = () => {
  const P = [],
    I = [],
    U = [];
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * TAU,
      o = P.length / 3;
    for (const [x, z, y] of [
      [0, 0, 0],
      [-0.2, 0.26, 0.05],
      [-0.15, 0.46, 0.11],
      [0, 0.42, 0.1],
      [0.15, 0.46, 0.11],
      [0.2, 0.26, 0.05],
    ]) {
      P.push(x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a));
      U.push(x + 0.5, z * 2);
    }
    for (let i = 1; i < 5; i++) I.push(o, o + i, o + i + 1);
  }
  return geo(P, null, I, U);
};
const petal = () => {
  const o = [
      [0, 0],
      [-0.055, 0.045],
      [-0.105, 0.11],
      [-0.122, 0.18],
      [-0.095, 0.245],
      [-0.04, 0.272],
      [0, 0.238],
    ],
    P = [0, 0.01, 0.14],
    U = [0.5, 0.5],
    I = [],
    all = [
      ...o,
      ...o
        .slice(1, -1)
        .reverse()
        .map(([x, z]) => [-x, z]),
    ];
  for (const [x, z] of all) {
    P.push(x, 0.012 + 2.6 * x * x + 1.1 * (z - 0.13) * (z - 0.13), z);
    U.push(x * 4 + 0.5, z / 0.272);
  }
  for (let i = 0; i < all.length; i++) I.push(0, 1 + i, 1 + ((i + 1) % all.length));
  return geo(P, null, I, U);
};
export function wear(w) {
  const u = w.sand.u;
  return {
    // materials that appear and leave with the year
    leaf: (k) =>
      thinStuff(w.wind, {
        rough: 0.55,
        sway: 0.0,
        vary: 0.15,
        back: 1.5,
        uniforms: { uSeas: u.uSeas, uLeaf: w.uLeaf },
        vhead: 'uniform float uLeaf;',
        vert: `transformed*=smoothstep(vK-.02,vK+.10,uLeaf*1.12);`,
        head: 'uniform float uSeas;',
        cut: `{float a=smoothstep(1.75,2.35,uSeas+(vK-.5)*.35),q=fract(vK*7.3);vec3 g=mix(vec3(.12,.26,.035),vec3(.26,.38,.06),q),m=mix(vec3(.72,.085,.018),vec3(.95,.34,.035),q*q);diffuseColor.rgb=mix(g,m,a)*(.75+.4*vL.y);}`,
        key: 'leaf' + k,
      }),
    blossom: (k) =>
      thinStuff(w.wind, {
        rough: 0.6,
        vary: 0.06,
        back: 1.4,
        uniforms: { uBloom: w.uBloom },
        vhead: 'uniform float uBloom;',
        vert: 'transformed*=smoothstep(vK-.02,vK+.10,uBloom*1.12);',
        cut: 'diffuseColor.rgb=mix(vec3(.95,.38,.52),vec3(1.,.76,.83),smoothstep(.0,.8,vL.y));',
        key: 'bloom' + k,
      }),
  };
}
// a tree that stands outside the picture and only throws its shade into it
const ghostly = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
export function trees(w, S, places) {
  const W = wear(w),
    t = tree({
      seed: 5,
      height: 9,
      girth: 0.26,
      levels: w.phone ? 5 : 6,
      split: [2, 3],
      spread: 0.62,
      lean: 0.5,
      up: 0.02,
      twist: 0.85,
      taper: 0.7,
      bare: 0.27,
    }),
    lg = maple(),
    fg = flower(),
    g = new T.Group();
  const lm = W.leaf('t'),
    fm = W.blossom('t'),
    A = leaves(t.tips, lg, lm, {
      each: w.phone ? 3 : 5,
      size: [0.3, 0.52],
      loose: 0.7,
      seed: 3,
      max: w.phone ? 3500 : 9000,
    }),
    B = leaves(t.tips, fg, fm, {
      each: w.phone ? 5 : 8,
      size: [0.26, 0.4],
      loose: 0.42,
      seed: 8,
      max: w.phone ? 5000 : 14000,
    });
  const lone = geo([0, 0, -0.42, 0.34, 0.05, 0, 0, 0, 0.42, -0.34, 0.05, 0], null, [0, 2, 1, 0, 3, 2]),
    of = (m, g, mat) => {
      const o = new T.InstancedMesh(g, mat, m.count);
      o.instanceMatrix = m.instanceMatrix;
      o.count = m.count;
      o.frustumCulled = false;
      return o;
    };
  g.userData.all = places.map(([x, y, z, ry, s, ghost]) => {
    const one = new T.Group(),
      wd = mesh(t.wood, ghost ? ghostly : S.bark),
      a = of(A, ghost ? lone : lg, ghost ? ghostly : lm),
      b = of(B, ghost ? lone : fg, ghost ? ghostly : fm);
    if (ghost) one.userData.n = [(A.count * ghost) | 0, (B.count * ghost) | 0];
    for (const o of [wd, a, b]) {
      o.castShadow = !!ghost;
      o.receiveShadow = false;
      o.frustumCulled = false;
    }
    one.add(wd, a, b);
    one.position.set(x, y, z);
    one.rotation.set(0, ry, 0);
    one.scale.setScalar(s);
    g.add(one);
    return one;
  });
  return g;
}

/* What lies on the sand and what comes down on it. It keeps to a window that walks with you */
export class Litter {
  constructor(w, kind, n) {
    const W = wear(w);
    this.w = w;
    this.kind = kind;
    this.n = n;
    const g = kind === 'petal' ? petal() : maple();
    const mat =
      kind === 'petal'
        ? thinStuff(w.wind, {
            rough: 0.6,
            vary: 0.06,
            back: 0.9,
            cut: 'diffuseColor.rgb=mix(vec3(.90,.42,.53),vec3(1.,.83,.86),smoothstep(.0,.8,vL.y));',
            key: 'lp',
          })
        : thinStuff(w.wind, {
            rough: 0.5,
            vary: 0.1,
            back: 0.9,
            uniforms: { uSeas: w.sand.u.uSeas },
            head: 'uniform float uSeas;',
            cut: '{float q=fract(vK*7.3);diffuseColor.rgb=mix(vec3(.66,.05,.015),vec3(.98,.40,.035),q*q)*(.72+.45*vL.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.13,.05),step(.86,fract(vK*3.7)));}',
            key: 'lm',
          });
    this.m = new Many(g, mat, n, { shadow: true });
    this.size = kind === 'petal' ? [0.5, 0.8] : [0.34, 0.62];
    this.a = Array.from({ length: n }, () => ({
      x: r(),
      z: r(),
      y: 0,
      on: 0,
      k: r(),
      ry: r() * TAU,
      s: mix(...this.size, r()),
      tilt: (r() - 0.5) * 0.7,
      ph: r() * 9,
      dx: 0,
      dz: 0,
      seen: false,
    }));
    this.placed = false;
  }
  fresh(o, sky) {
    const { w } = this,
      W = w.span;
    o.x = (r() - 0.5) * W;
    if (sky) {
      o.z = w.zc + (r() - 0.62) * w.sand.deep * 0.8;
      o.y = 3 + r() * 6;
    }
  }
  step(dt, amount) {
    const { w, m } = this,
      X = w.span,
      Z = w.sand.deep,
      lo = w.sand.z0,
      t = w.t,
      still = w.still;
    m.clear();
    if (!this.placed) {
      for (const o of this.a) {
        o.x = (o.x - 0.5) * X;
        o.z = lo + o.z * Z;
      }
      this.placed = true;
    }
    if (amount <= 0.001 && !this.live) return m.done();
    this.live = 0;
    for (const o of this.a) {
      const want = o.k < amount;
      if (o.z < lo) {
        o.z += Z * Math.ceil((lo - o.z) / Z);
        o.y = 0;
        o.dx = o.dz = 0;
      } else if (o.z > lo + Z) {
        o.z -= Z * Math.ceil((o.z - lo - Z) / Z);
        o.y = 0;
        o.dx = o.dz = 0;
      }
      if (want && !o.on) {
        if (this.begun && !still) this.fresh(o, true);
        o.on = 0.01;
      }
      o.on = clamp(o.on + (want ? dt * 2 : -dt * 0.5));
      if (o.on <= 0) continue;
      this.live++;
      if (o.y > 0) {
        const q = this.kind === 'petal' ? 0.9 : 1.15;
        o.y -= dt * q * (0.8 + 0.3 * Math.sin(t * 1.7 + o.ph));
        o.x += dt * (0.42 + 0.75 * Math.sin(t * 1.3 + o.ph));
        o.z += dt * (0.18 + 0.5 * Math.cos(t * 1.1 + o.ph * 2));
        o.ry += dt * (1 + Math.sin(o.ph));
        if (o.y <= 0) {
          o.y = 0;
          if (Math.abs(o.x) > X / 2) o.x = (r() - 0.5) * X;
        }
      } else if (o.dx || o.dz) {
        o.x += o.dx * dt;
        o.z += o.dz * dt;
        o.ry += (o.dx + o.dz) * dt * 1.4;
        const f = Math.exp(-dt * 3.2);
        o.dx *= f;
        o.dz *= f;
        if (Math.abs(o.dx) + Math.abs(o.dz) < 0.02) o.dx = o.dz = 0;
      }
      const hide = o.y <= 0 && w.quiet(o.x, o.z) ? 0 : 1;
      if (!hide) continue;
      const air = o.y > 0;
      const s = o.s * smooth(0, 1, o.on),
        y = 0.055 + w.lift(o.x, o.z) + o.y;
      m.put(
        o.x,
        y,
        o.z,
        air ? Math.sin(t * 2.2 + o.ph) * 1.1 : o.tilt * 0.5,
        o.ry,
        air ? Math.cos(t * 1.9 + o.ph) * 0.9 : o.tilt * 0.4,
        s,
      );
    }
    this.begun = true;
    return m.done();
  }
  // the rake takes them along
  push(x, z, dx, dz, R, k = 1) {
    for (const o of this.a) {
      if (o.y > 0.2 || !o.on) continue;
      const a = o.x - x,
        b = o.z - z;
      if (a * a + b * b < R * R) {
        o.dx += (dx * k + a * 0.8) * (0.6 + r() * 0.7);
        o.dz += (dz * k + b * 0.8) * (0.6 + r() * 0.7);
      }
    }
  }
  sweep(z0, z1) {
    for (const o of this.a)
      if (o.on && o.y < 0.3 && o.z >= z0 - 0.1 && o.z < z1 && (o.k * 97) % 1 < 0.8) {
        o.z = z1 + 0.08 + r() * 0.22;
        o.ry += r() * 0.8;
      }
  }
}

/* the wide rake that comes down the garden, and the one you hold */
export function wideRake(S, width) {
  const g = new T.Group(),
    n = Math.floor(width / 0.26),
    teeth = new Many(at(can(0.03, 0.016, 0.3, 8), 0, -0.12, 0), S.bar, n);
  for (let i = 0; i < n; i++) teeth.put((i - n / 2) * 0.26, 0.04, 0, -0.18, 0, 0);
  g.add(teeth.done().mesh);
  g.add(mesh(at(box(width, 0.17, 0.24, 0.03), 0, 0.24, 0), S.bar));
  for (const x of [-1, 1]) {
    g.add(
      mesh(
        join([
          pipe(
            [V(x * width * 0.3, 0.34, 0.05), V(x * width * 0.27, 0.62, 1.7), V(x * width * 0.22, 1.35, 5.2)],
            0.055,
            10,
            12,
          ),
        ]),
        S.bar,
      ),
    );
    g.add(mesh(at(ring(0.105, 0.03, 14, 8), x * width * 0.3, 0.28, 0.03, 0, Math.PI / 2, 0), S.bar));
  }
  return g;
}
export const HALF = 0.455; // half the width of the hand rake: seven tines
export function handRake(S) {
  const g = new T.Group(),
    k = 7;
  const parts = [at(box(HALF * 2 + 0.14, 0.085, 0.12, 0.025), 0, 0.2, 0)];
  for (let i = 0; i < k; i++)
    parts.push(at(can(0.022, 0.01, 0.25, 8), (i - 3) * 0.13, 0.07, 0.0, 0.12, 0, 0));
  parts.push(
    pipe(
      [V(0, 0.22, 0.02), V(0, 0.47, 0.7), V(0.02, 1.15, 3.0), V(0.03, 2.0, 5.8)],
      (t) => mix(0.045, 0.055, t),
      12,
      24,
    ),
  );
  parts.push(
    pipe([V(-0.3, 0.24, 0), V(-0.12, 0.33, 0.28), V(0, 0.42, 0.55)], 0.018, 8, 8),
    pipe([V(0.3, 0.24, 0), V(0.12, 0.33, 0.28), V(0, 0.42, 0.55)], 0.018, 8, 8),
  );
  const m = mesh(join(parts), S.bar);
  g.add(m);
  for (const [y, z] of [
    [0.4, 0.5],
    [0.425, 0.58],
  ])
    g.add(mesh(at(ring(0.052, 0.014, 16, 6), 0, y, z, 0.35, 0, 0), S.dull));
  return g;
}

/* a sheet of washi, held down by a pebble; its free end lifts a little in the wind */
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
  const u = { uGust: { value: 0 }, uSize: { value: new T.Vector2(W, D) } },
    m = thinStuff(w.wind, {
      color: tint,
      rough: 0.86,
      vary: 0,
      back: 0.5,
      side: T.DoubleSide,
      uniforms: u,
      vhead: 'uniform float uGust;uniform vec2 uSize;',
      vert: 'float c=max(0.,(uv.x-.72)/.28)*.6+max(0.,(uv.y-.62)/.38)*.5,cc=c*c;transformed.y+=cc*(.16+.05*sin(uWind*2.3+position.x)+uGust*(.35+.25*sin(uWind*17.+position.x*3.)));transformed.x-=cc*.05;',
      cut: 'float fi=ln2(vL*vec2(210.,60.)+7.)*.5+ln2(vL*vec2(40.,170.))*.5;diffuseColor.rgb*=.93+.12*fi;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.80,.72,.55),smoothstep(.90,.95,ln2(vL*vec2(34.,16.)+3.))*.5);',
      key: 'paper',
    });
  const G = new T.Group(),
    sh = mesh(g, m);
  G.add(sh);
  const peb = mesh(boulderish(seed + 3, 0.15, 0.1, 0.12, 0.09), S.boulder);
  peb.position.set(-W / 2 + 0.16, 0, -D / 2 + 0.13);
  G.add(peb);
  G.userData.u = u;
  return G;
}

/* tiles of the word game: rounded, one bold letter each */
const face = (ch, gold) =>
  drawn(256, 256, (x, w) => {
    x.fillStyle = gold ? '#f9b81f' : '#f3f6fb';
    x.fillRect(0, 0, w, w);
    const q = x.createRadialGradient(100, 80, 20, 128, 128, 190);
    q.addColorStop(0, gold ? '#ffd45a' : '#ffffff');
    q.addColorStop(1, gold ? '#f0a30c' : '#dfe8f4');
    x.fillStyle = q;
    x.fillRect(0, 0, w, w);
    const [gw, st] =
        ch === 'C'
          ? [
              0.72,
              [
                Array.from({ length: 25 }, (_, i) => {
                  const a = ((56 + (248 * i) / 24) * Math.PI) / 180;
                  return [0.42 + 0.42 * Math.cos(a), 0.5 + 0.5 * Math.sin(a)];
                }),
              ],
            ]
          : GLYPH[ch],
      h = 160;
    x.strokeStyle = '#142a63';
    x.lineWidth = 37;
    x.lineCap = x.lineJoin = 'round';
    for (const s of st) {
      x.beginPath();
      s.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](128 + (p[0] - gw / 2) * h, 128 - (p[1] - 0.5) * h));
      x.stroke();
    }
  });
export function tiles(size) {
  const g = box(size, size * 0.42, size, size * 0.16, 4),
    side = new T.MeshPhysicalMaterial({
      color: '#e8eef7',
      roughness: 0.35,
      clearcoat: 0.8,
      clearcoatRoughness: 0.2,
    }),
    gold = new T.MeshPhysicalMaterial({
      color: '#f2a713',
      roughness: 0.35,
      clearcoat: 0.8,
      clearcoatRoughness: 0.2,
    });
  return [...'CATER'].map((c, i) => {
    const G = new T.Group(),
      late = i > 2;
    G.add(mesh(g, late ? gold : side));
    const f = new T.Mesh(
      at(new T.PlaneGeometry(size * 0.78, size * 0.78), 0, 0, 0, -Math.PI / 2),
      new T.MeshPhysicalMaterial({
        map: face(c, late),
        roughness: 0.35,
        clearcoat: 0.8,
        clearcoatRoughness: 0.2,
      }),
    );
    f.position.y = size * 0.2105;
    f.receiveShadow = true;
    G.add(f);
    return G;
  });
}

/* The studio's mark, laid out by a gardener: a ring of white pebbles, a disc of fallen maple leaves, a round black stone bound with rope, and six white pebbles for the spark */
export function mark(w, S, R) {
  const g = new T.Group(),
    q = rng(77),
    peb = new Many(boulderish(3, 0.5, 0.34, 0.42), S.pale, w.phone ? 420 : 760, { shadow: true });
  for (let i = 0; i < peb.n; i++) {
    const a = q() * TAU,
      d = R * (0.905 + 0.085 * (q() + q() - 1)),
      s = R * mix(0.04, 0.072, q());
    peb.put(Math.cos(a) * d, s * 0.16, Math.sin(a) * d, q() * 6, q() * 6, q() * 6, s);
  }
  g.add(peb.done().mesh);
  const n = w.phone ? 700 : 1300,
    lm = thinStuff(w.wind, {
      rough: 0.5,
      vary: 0.12,
      back: 0.7,
      cut: '{float q=fract(vK*7.3);diffuseColor.rgb=mix(vec3(.80,.10,.012),vec3(1.,.34,.02),q)*(.78+.4*vL.y);}',
      key: 'md',
    }),
    lv = new Many(maple(), lm, n),
    L = Array.from({ length: n }, (_, i) => {
      const a = i * 2.39996,
        d = R * 0.835 * Math.sqrt((i + 0.5) / n);
      return {
        hx: Math.cos(a) * d + (q() - 0.5) * 0.08,
        hz: Math.sin(a) * d + (q() - 0.5) * 0.08,
        hy: 0.04 + q() * 0.07,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        ry: q() * TAU,
        rx: (q() - 0.5) * 0.7,
        rz: (q() - 0.5) * 0.7,
        s: R * mix(0.115, 0.18, q()),
        free: 0,
        ph: q() * 9,
      };
    });
  for (const l of L) {
    l.x = l.hx;
    l.y = l.hy;
    l.z = l.hz;
  }
  g.add(lv.mesh);
  const b = bomb({ fine: 1.2 }),
    B = new T.Group(),
    k = R * 0.52,
    stone = boulderishRound(b.body);
  B.add(mesh(stone, S.boulder));
  const rope = paint(
    join([
      // bound the way a stone is that means: not this way
      pipe(
        Array.from({ length: 40 }, (_, i) => {
          const a = (i / 39) * TAU;
          return [Math.cos(a) * 1.035, Math.sin(a) * 1.035, 0.06 * Math.sin(a * 2)];
        }),
        0.062,
        8,
        80,
      ),
      pipe(
        Array.from({ length: 40 }, (_, i) => {
          const a = (i / 39) * TAU;
          return [0.05 * Math.sin(a * 2), Math.sin(a) * 1.035, Math.cos(a) * 1.035];
        }),
        0.062,
        8,
        80,
      ),
      at(ball(0.17, 16, 12), 0, 1.06, 0, 0, 0, 0, [1.2, 0.7, 1.2]),
      pipe(
        [
          [0, 1.08, 0],
          [0.22, 1.3, -0.16],
          [0.62, 1.2, -0.42],
          [0.98, 0.82, -0.7],
          [1.24, 0.32, -0.94],
          [1.42, 0.02, -1.12],
        ],
        (t) => 0.058 - 0.012 * t,
        8,
        40,
      ),
    ]),
    '#a5814f',
    0.92,
  );
  const rm = painted({
    vary: 0,
    frag: 'float a=atan(vO.y,vO.x)+atan(vO.z,vO.x);diffuseColor.rgb*=.28+1.05*pow(.5+.5*sin((vO.x+vO.y*1.3+vO.z*.7)*46.),1.2);',
    key: 'rope',
  });
  const RO = mesh(rope, rm);
  B.add(RO);
  const cm = new T.MeshStandardMaterial({
      color: '#f1e6cf',
      emissive: '#ff5a12',
      emissiveIntensity: 0.1,
      roughness: 0.5,
    }),
    crack = mesh(at(b.crack, 0, 0, 0, -0.62, 0.25, 0), cm);
  crack.scale.setScalar(1.012);
  B.add(crack);
  B.scale.setScalar(k);
  B.position.set(-R * 0.1, k * 0.86, R * 0.1);
  g.add(B);
  const star = new T.Group(),
    sm = new T.MeshStandardMaterial({
      color: '#f4f0e6',
      roughness: 0.55,
      emissive: '#ffb45a',
      emissiveIntensity: 0,
    }),
    s1 = boulderish(6, 0.075, 0.055, 0.2);
  for (let i = 0; i < 6; i++) {
    const m = mesh(s1, sm);
    m.position.set(Math.sin((i / 6) * TAU) * 0.2, 0.06, Math.cos((i / 6) * TAU) * 0.2);
    m.rotation.y = (i / 6) * TAU;
    star.add(m);
  }
  star.scale.setScalar(R * 0.62);
  star.position.set(-R * 0.1 + 1.42 * k + 0.16 * R, 0.02, R * 0.1 - 1.12 * k - 0.14 * R);
  g.add(star);
  const lay = () => {
    lv.clear();
    for (const l of L) lv.put(l.x, l.y, l.z, l.rx + l.free * Math.sin(l.ph + w.t * 9), l.ry, l.rz, l.s);
    lv.done();
  };
  lay();
  return { g, B, star, sm, cm, L, lay, R, k, rest: B.position.clone() };
}
const boulderishRound = (g) => {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      k = 1 + 0.035 * fbm(x * 1.4 + 3, y * 1.4, z * 1.4, 3) + 0.012 * noise(x * 6, y * 6, z * 6);
    p.setXYZ(i, x * k, y * k * 0.97, z * k);
  }
  g.computeVertexNormals();
  return g;
};

/* the edge of the veranda: boards with their ends to the garden, a step of stone, a bowl of tea */
export function veranda(w, S, z0, X, deep) {
  const g = new T.Group(),
    bw = 0.92,
    n = Math.ceil(X / bw) + 1;
  for (let i = 0; i < n; i++) {
    const m = mesh(
      at(box(bw - 0.018, 0.2, deep, 0.02), (i - n / 2 + 0.5) * bw, 0.5, z0 + deep / 2 + (r() - 0.5) * 0.02),
      S.wood,
    );
    g.add(m);
  }
  g.add(mesh(at(box(X * 1.2, 0.34, 0.16, 0.02), 0, 0.34, z0 + 0.22), S.bar));
  const under = mesh(
    at(new T.PlaneGeometry(X * 1.2, deep), 0, 0.1, z0 + deep / 2 + 0.2, -Math.PI / 2),
    new T.MeshStandardMaterial({ color: '#070605' }),
  );
  g.add(under);
  return g;
}
export function tea(S) {
  const g = new T.Group(),
    P = [
      [0, 0.05],
      [0.1, 0.05],
      [0.12, 0.0],
      [0.15, 0.0],
      [0.16, 0.06],
      [0.245, 0.16],
      [0.27, 0.3],
      [0.262, 0.335],
      [0.245, 0.33],
      [0.232, 0.18],
      [0.15, 0.1],
      [0, 0.09],
    ],
    cup = new T.LatheGeometry(
      P.map((p) => new T.Vector2(Math.max(p[0], 1e-4), p[1])),
      48,
    );
  cup.computeVertexNormals();
  const m = new T.MeshPhysicalMaterial({
    color: '#2f3d3a',
    roughness: 0.32,
    clearcoat: 0.7,
    clearcoatRoughness: 0.25,
    side: T.DoubleSide,
  });
  g.add(mesh(cup, m));
  const t = new T.Mesh(
    at(new T.CircleGeometry(0.236, 40), 0, 0.235, 0, -Math.PI / 2),
    new T.MeshPhysicalMaterial({ color: '#6d8c1e', roughness: 0.06, clearcoat: 1 }),
  );
  t.receiveShadow = true;
  g.add(t);
  return g;
}
