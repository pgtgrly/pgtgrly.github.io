// What happens in the panels. Every scene is a small stage with its own light and camera, moved on twos.
import * as T from './kit/three.min.js';
import { V, at, ball, box, can, ring, blob, sheet } from './kit/geo.js';
import { ball as B, clamp, mix, smooth, rng, TAU } from './kit/shape.js';
import { solid as letters } from './kit/letters.js';
import { P, pen, merge, tint } from './ink.js';
import { Hero, Bomb, Fizz, Limb, solid, INKS as I } from './cast.js';

const cam = (fov, p, l) => {
    const c = new T.PerspectiveCamera(fov, 1, 0.1, 80);
    c.position.set(...p);
    c.lookAt(...l);
    return c;
  },
  still = (m) => {
    m.userData.noCast = true;
    return m;
  };
const spring = (o, k, d, dt) => {
    o.v += (o.to - o.x) * k * dt;
    o.v *= Math.exp(-d * dt);
    o.x += o.v * dt;
    return o.x;
  },
  sp = (x = 0) => ({ x, v: 0, to: x }),
  back = (t) => {
    const c = 1.9;
    return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
  },
  blink = (t, n) => (t % n < 0.13 ? 0.05 : 1);
/* a flat sheet at the back with something printed on it: q is where on the sheet, c the inks */
const flat = (w, h, frag, z = -3, y = 0, u = {}, head = '') =>
  still(
    solid(
      P(at(new T.PlaneGeometry(w, h), 0, y, z), [0, 0, 0], { flat: 1, line: 0.6 }),
      pen({ uniforms: u, head, frag: `vec2 q=vP.xy;${frag}` }),
    ),
  );
const F3 = (a) => `vec3(${a.map((v) => v.toFixed(3)).join(',')})`,
  rays = (x, y, n, a, b, z, w = 40) =>
    flat(
      w,
      w,
      `vec2 r=q-vec2(${x.toFixed(2)},${y.toFixed(2)});float an=atan(r.y,r.x);float s=step(.5,fract(an*${(n / 6.2832).toFixed(5)}));c=mix(${F3(a)},${F3(b)},s);c*=smoothstep(0.,7.,length(r))*.75+.35;`,
      z,
    );
/* lettering with a body: one colour running into another in front, a third down the sides */
export function word(
  text,
  {
    height = 1,
    weight = 0.17,
    depth = 0.3,
    a = tint(0, 5, 100),
    b = tint(0, 70, 100),
    side = tint(0, 100, 90),
    bevel = 0.02,
    each = false,
    gap = 0.16,
    out = 1,
    id = 120,
  } = {},
) {
  const w = letters([].concat(text), {
      height,
      weight,
      depth,
      bevel,
      square: true,
      gap,
      lead: 1.32,
      each,
      steps: 1,
    }),
    g = new T.Group();
  g.L = w.letters.map((l, i) => {
    l.g.computeBoundingBox();
    const q = l.g.boundingBox,
      o = new T.Group();
    o.add(
      solid(
        P(l.g, a, { id: id + i, line: 1.5 }),
        pen({
          out,
          uniforms: {
            uA: { value: V(...b) },
            uC: { value: V(...side) },
            uHY: { value: new T.Vector2(q.min.y, q.max.y) },
          },
          head: 'uniform vec3 uA,uC;uniform vec2 uHY;in vec3 vNl;',
          vhead: 'out vec3 vNl;',
          vert: 'vNl=normal;',
          frag: 'float fr=smoothstep(.6,.8,vNl.z),gy=clamp((vP.y-uHY.x)/(uHY.y-uHY.x),0.,1.);c=mix(uC,mix(uA,vC,smoothstep(.15,.75,gy)),fr);flt=max(flt,fr*.9);',
        }),
      ),
    );
    if (each) o.position.set(l.x, l.y, 0);
    o.L = l;
    g.add(o);
    return o;
  });
  g.box = w.box;
  return g;
}
const pops = (g, t, d = 0.9) => {
  g.visible = t > 0 && t < d;
  if (g.visible)
    g.scale.setScalar(Math.max(0.01, back(clamp(t / 0.16)) * (t > d - 0.14 ? (d - t) / 0.14 : 1)));
};
const puffs = (n, c, seed, o = {}) => {
  const r = rng(seed);
  return [...Array(n)].map((_, i) => {
    const m = solid(P(ball(1, 14, 10), c, { id: 100 + (i % 12), ...o }));
    m.r = [r(), r(), r(), r()];
    return m;
  });
};
const pin = () =>
  solid(
    merge([
      P(at(can(0.006, 0.02, 0.5, 8), 0, 0.1, 0), I.steel, { id: 37 }),
      P(at(ring(0.03, 0.009, 14, 6), 0, 0.38, 0), I.steel, { id: 38 }),
    ]),
  );
const tile = (l, i, size, h) => {
  const g = new T.Group(),
    L = word(l, {
      height: h,
      weight: 0.15,
      depth: 0.12,
      a: tint(100, 75, 20),
      b: tint(100, 75, 20),
      side: tint(100, 80, 30),
      out: 0,
      id: 60 + i,
    });
  const bg = box(size, size, size * 0.42, size * 0.12, 4);
  bg.computeBoundingBox();
  L.position.z = bg.boundingBox.max.z + 0.004;
  g.add(solid(P(bg, i < 3 ? tint(0, 20, 95) : [0, 0, 0], { id: 50 + i, line: 1.3 })), L);
  return g;
};

/* ---------------------------------------------------------------- the cover */
export function splash(v0 = {}) {
  const s = new T.Scene(),
    c = cam(26, [0, 1.7, 12], [0, 1.6, 0]),
    W = word(['PRANAV', 'GARG'], { weight: 0.118, depth: 0.5, bevel: 0.02, each: true, out: 0, gap: 0.2 }),
    hero = new Hero(),
    bomb = new Bomb(),
    fizz = new Fizz();
  s.add(
    W,
    hero,
    bomb,
    fizz,
    solid(P(at(box(40, 0.2, 14), 0, -0.1, 0), tint(0, 55, 70))),
    rays(0, 1.9, 26, tint(72, 6, 0), tint(26, 0, 4), -7, 50),
  );
  const clang = word('CLANG', {
    height: 0.5,
    depth: 0.12,
    a: [0, 0, 0],
    b: tint(0, 0, 60),
    side: tint(80, 60, 0),
  });
  clang.visible = false;
  s.add(clang);
  const sw = W.L.map(() => ({ y: sp(), r: sp(), tw: sp() })),
    bits = [0, 1, 2, 3, 4].map(() => {
      const m = solid(P(can(0.05, 0.05, 0.05, 6), I.steel, { id: 118 }));
      m.visible = false;
      s.add(m);
      return m;
    }),
    wrench = solid(
      merge([
        P(at(box(0.05, 0.5, 0.035, 0.015), 0, 0.12, 0), I.steel, { id: 116 }),
        P(
          blob(
            (x, y, z) =>
              Math.max(
                B(x, y, z * 1.6, 0, 0.42, 0, 0.1),
                -Math.max(Math.abs(x) - 0.042, 0.39 - y),
                Math.abs(z) - 0.028,
              ),
            [-0.13, 0.28, -0.06],
            [0.13, 0.56, 0.06],
            0.014,
          ),
          I.steel,
          { id: 116 },
        ),
      ]),
    );
  hero.add(wrench);
  let hit = -9;
  const hx = V();
  const v = Object.assign(v0, {
    scene: s,
    cam: c,
    sun: [-0.55, 0.95, 0.8],
    span: 6.2,
    at: [0, 1.6, 0],
    line: 2.5,
    blacks: [0.25, 0.46],
  });
  v.fit = (w, h) => {
    const A = w / h,
      tall = (v.tall = A < 1.05),
      k = 2 * Math.tan((13 * Math.PI) / 180),
      need = tall ? 5.4 : 5.95,
      H = Math.max(need / A, tall ? 8 : 3.2),
      d = H / k,
      lift = tall ? 2.35 : 0,
      sy = tall ? clamp((H - lift - 2.3) / 2.72, 1.2, 2.7) : A < 1.5 ? 1.25 : 1;
    W.L.forEach((o, i) => {
      const top = i < 6,
        u = o.L.x / 2.7,
        grow = tall ? 1 : 1 + 0.1 * u * u;
      o.scale.set(1, sy * grow, 1);
      o.base = [o.L.x, (top ? 1.36 * sy + 0.06 : 0) + 0.57 * sy * grow, top ? -0.55 : 0];
    });
    const my = H / 2 - (tall ? 1.72 : 0.14);
    W.position.set(tall ? 0 : -0.2, lift, 0);
    c.position.set(0, my + (tall ? 0.1 : -0.5), d);
    c.lookAt(0, my, 0);
    hero.position.set(tall ? 1.15 : 2.34, 0, tall ? 1.6 : 0.55);
    hero.scale.setScalar(tall ? 1.72 : 1.04);
    bomb.position.set(tall ? -1.35 : -2.4, 0, tall ? 1.4 : 0.55);
    bomb.scale.setScalar(tall ? 1.6 : 1);
    fizz.position.set(tall ? -0.2 : -1.88, 0, tall ? 0.7 : 0.2);
    fizz.scale.setScalar(tall ? 1.35 : 0.62);
  };
  v.anchor = { hero: () => hero.mouth() };
  v.tap = (r, S) => {
    const h = r.intersectObjects(W.children, true)[0],
      o = h ? h.object.parent : W.L[7],
      q = sw[W.L.indexOf(o)];
    q.y.v = 5.4;
    q.tw.v = (Math.random() - 0.5) * 22;
    hit = v.t;
    hx.copy(o.getWorldPosition(V())).add(V(0, 0.3, 0.8));
    bits.forEach((m, k) => {
      m.p = hx.clone();
      m.v = V((k - 2) * 0.9, 2.6 + (k % 2), 1.4);
    });
    S.sound('clang');
    return true;
  };
  v.step = (dt, S, t) => {
    const m = S.point(v),
      talk = t < 4;
    W.L.forEach((o, i) => {
      const q = sw[i],
        d = m ? Math.hypot(m.x - o.base[0] - W.position.x, (m.y - o.base[1] - W.position.y) * 0.8) : 9;
      q.r.to = d < 1.1 ? (o.base[0] + W.position.x - m.x) * 0.16 * (1.1 - d) : 0;
      spring(q.r, 130, 9, dt);
      q.y.v -= 22 * dt;
      q.y.x += q.y.v * dt;
      if (q.y.x < 0) {
        q.y.x = 0;
        q.y.v = q.y.v < -2 ? -q.y.v * 0.35 : 0;
      }
      spring(q.tw, 90, 5, dt);
      o.position.set(o.base[0], o.base[1] + q.y.x, o.base[2] + (d < 1.1 ? -0.25 * (1.1 - d) : 0));
      o.rotation.set(
        0,
        q.tw.x * 0.12 - o.base[0] * 0.028,
        q.r.x +
          0.006 * Math.sin(t * 2.2 + i * 1.3) +
          (i === 9 ? -0.05 + 0.035 * Math.sin(t * 5) * (t % 6 < 2.4) : 0),
      );
    });
    const g = S.gaze(v, hero, 1),
      work = !m && t % 6 < 2.4,
      sut = S.boom ? 0.85 : 0;
    hero.rotation.y = v.tall ? -0.18 : -0.32;
    hero.pose({
      hip: [0.02, 0.5 + 0.008 * Math.sin(t * 3), 0],
      lean: [0, 0, 0.05],
      head: [clamp(-g.y * 0.35, -0.3, 0.3), clamp(g.x * 0.7 + 0.25, -0.6, 0.8), 0.08],
      hands: [
        v.tall ? [-0.38, 0.92, 0.28] : [-0.42, 0.82 + (work ? 0.06 * Math.sin(t * 10) : 0), 0.16],
        m ? [0.4, 0.86 + 0.05 * Math.sin(t * 9), 0.24] : [0.36, 0.5, 0.15],
      ],
      turn: [
        [0, 0.4, 0],
        [0, 0, m ? -0.25 + 0.25 * Math.sin(t * 9) : 0],
      ],
      hold: ['grip', m ? 'open' : 'grip'],
      feet: [
        [-0.16, 0.1, 0.05],
        [0.17, 0.1, 0],
      ],
      face: {
        look: [g.x, g.y],
        lid: blink(t, 3.7),
        open: talk ? 0.18 + 0.22 * Math.abs(Math.sin(t * 7)) : m ? 0.35 : 0.05,
        smile: 0.8,
        brow: [m ? 0.03 : 0, 0.12],
        soot: sut,
      },
      wind: [0.55, 0.18, -0.2],
      wave: t * 3,
    });
    wrench.position.copy(hero.hands[0].position);
    wrench.quaternion.copy(hero.hands[0].quaternion);
    const nap = Math.sin(t * 1.6),
      pk = smooth(0.2, 0.8, Math.sin(t * 0.7) * 0.5 + 0.5);
    bomb.rotation.y = 0.3;
    bomb.run(0, {
      walk: 0,
      lit: S.woke && S.fuse !== 'out' && !S.boom ? 1 : 0,
      spin: t * 6,
      tilt: 0.05 * nap,
    });
    bomb.core.scale.set(1 + 0.012 * nap, 1 - 0.012 * nap, 1);
    fizz.rotation.y = 0.1;
    fizz.pose({
      y: 0.4 + 0.02 * pk,
      tilt: [0, 0, 0.05 * Math.sin(t * 2)],
      wings: [0.4, 0.4],
      face: { look: m ? [g.x, g.y] : [Math.sin(t), -0.2], lid: blink(t, 4.3), brow: [0, 0.1], soot: sut },
    });
    pops(clang, t - hit, 0.8);
    clang.position.copy(hx).add(V(0.2, 0.5, 1.3));
    clang.rotation.z = 0.16;
    bits.forEach((b) => {
      if (!b.p) return;
      b.v.y -= 9 * dt;
      b.p.addScaledVector(b.v, dt);
      b.position.copy(b.p);
      b.rotation.x += dt * 9;
      b.rotation.y += dt * 7;
      b.visible = b.p.y > -0.5 && t - hit < 1.6;
    });
  };
  return v;
}

/* ---------------------------------------------------------------- a needle in a haystack */
export function hay(v0 = {}) {
  const s = new T.Scene(),
    c = cam(26, [0, 1.35, 5.4], [0, 1.12, 0]),
    hero = new Hero(),
    r = rng(5),
    M = new T.Matrix4(),
    hill = (x, z) => 1.02 * Math.exp(-(x * x * 0.32 + z * z * 0.8)) + 0.05 * Math.sin(x * 5) - 0.1;
  s.add(
    solid(
      P(
        sheet(60, 30, (u, w) => {
          const x = (u - 0.5) * 9,
            z = 1.6 - w * 4;
          return [x, hill(x, z), z];
        }),
        tint(0, 22, 90),
        { id: 31, freq: 0.6 },
      ),
    ),
  );
  const straw = new T.InstancedMesh(
    P(box(0.018, 0.34, 0.018), tint(0, 14, 88), { id: 32, line: 0.7 }),
    pen(),
    620,
  );
  straw.frustumCulled = false;
  for (let i = 0; i < 620; i++) {
    const x = (r() - 0.5) * 6.4,
      z = r() * 2.2 - 0.7,
      e = new T.Euler(r() * 1.9 - 0.5, r() * 3, (r() - 0.5) * 2.4);
    straw.setMatrixAt(
      i,
      M.compose(V(x, hill(x, z) + 0.035, z), new T.Quaternion().setFromEuler(e), V(1, 0.6 + r() * 0.9, 1)),
    );
  }
  s.add(
    straw,
    flat(
      30,
      14,
      'float g=clamp((q.y+1.)/6.,0.,1.);c=mix(vec3(.02,.02,.10),vec3(.62,.05,0.),g);vec2 k=q-vec2(-3.6,2.3);float d=length(k),a=atan(k.y,k.x);if(d<.8)c=vec3(0.,.12,1.);else if(d<1.25+.35*step(.5,fract(a*2.5465))&&fract(a*5.093)>.5)c=vec3(0.,.35,1.);',
      -6,
      1.5,
    ),
  );
  const lensG = new T.Group(),
    u = { uLk: { value: new T.Vector4(0, 0, 1, 0) } };
  lensG.add(
    solid(
      merge([
        P(ring(0.36, 0.045, 44, 10), I.brass, { id: 33 }),
        P(at(can(0.045, 0.055, 0.5, 12), 0, -0.63, 0), tint(20, 70, 90), { id: 34, dark: 0.3 }),
        P(at(can(0.06, 0.06, 0.06, 12), 0, -0.41, 0), I.steel, { id: 35 }),
      ]),
    ),
    solid(
      P(new T.CircleGeometry(0.345, 48), I.skin, { id: 36, flat: 0.9 }),
      pen({
        uniforms: u,
        head: 'uniform vec4 uLk;',
        frag: 'vec2 q=vP.xy;float aw=fwidth(q.x);vec2 e=q/vec2(.255,.235);float d=(length(e)-1.)*.235,top=mix(-.24,.26,uLk.z);K=max(K,smoothstep(.013+aw,.013-aw,abs(d)));if(d<0.){if(q.y<top){vec2 g=q-uLk.xy*vec2(.12,.1);float p=length(g);c=p<.135?mix(vec3(.6,.35,.1),vec3(.75,.55,.9),smoothstep(.07,.13,p)):vec3(0.);K=max(K,smoothstep(.074+aw,.074-aw,p)*smoothstep(-aw,aw,length(g-vec2(-.035,.04))-.024));K=max(K,smoothstep(.009+aw,.009-aw,abs(p-.135)));if(p<.13&&p>.07)K=max(K,step(.62,fract(atan(g.y,g.x)*5.1)));if(abs(q.x)>.17)K=max(K,step(.8,vn(q*vec2(16.,70.))));}K=max(K,smoothstep(.014+aw,.014-aw,abs(q.y-top)));}else{for(int i=0;i<4;i++){float a=1.+float(i)*.32;vec2 n=vec2(cos(a),sin(a)),w=q-n*vec2(.255,.235);float f=dot(w,n);if(f>0.&&f<.07&&abs(dot(w,vec2(-n.y,n.x)))<.012*(1.-f/.07))K=1.;}}float gl=q.x*.7+q.y*.7;if(gl>.23&&gl<.27)c=vec3(.25,0.,0.);',
      }),
    ),
  );
  s.add(hero, lensG);
  const needle = pin(),
    glint = solid(P(new T.OctahedronGeometry(0.07).scale(0.35, 1, 0.35), [0, 0, 0], { flat: 1, id: 39 })),
    g2 = glint.clone();
  g2.rotation.z = Math.PI / 2;
  glint.add(g2);
  s.add(needle, glint);
  needle.rotation.z = -0.5;
  const v = Object.assign(v0, {
    scene: s,
    cam: c,
    sun: [-0.7, 0.8, 0.55],
    span: 3,
    at: [0, 0.8, 0],
    line: 2.4,
  });
  let got = -1;
  v.fit = (w, h) => {
    const A = w / h,
      n = A < 1.1;
    v.x0 = n ? -0.08 : 0.3;
    c.fov = n ? 30 : 25;
    c.position.set(0, 1.4, n ? 6 : 5.4);
    c.lookAt(A > 1.5 ? 0.38 : 0, n ? 1.3 : 1.12, 0);
    needle.position.set(n ? 0.72 : 1.02, 0.62, 1.05);
  };
  v.anchor = { hero: () => hero.mouth().add(V(0.34, 0.05, 0)) };
  v.tap = (r, S) => {
    if (S.needle) {
      got = v.t;
      return false;
    }
    S.needle = true;
    got = v.t;
    S.sound('ting');
    S.tell();
    return true;
  };
  v.step = (dt, S, t) => {
    const m = S.point(v),
      look = m ? S.gaze(v, hero, 0.9) : { x: Math.sin(t * 0.9) * 0.8, y: -0.35 + 0.25 * Math.sin(t * 1.7) },
      k = S.needle ? smooth(0, 0.5, t - got) : 0;
    hero.position.set(v.x0 || -0.08, 0.4, -0.25);
    hero.pose({
      hip: [0, 0.5, 0],
      lean: [0.1, 0, 0],
      head: [
        clamp(-look.y * 0.3, -0.3, 0.3) + 0.05,
        clamp(look.x * 0.35, -0.5, 0.5),
        0.06 * Math.sin(t * 0.9),
      ],
      hands: [
        [mix(-0.12, -0.42, k), 0.52 + 0.02 * Math.sin(t * 1.3), 0.42],
        S.needle ? [0.4, 1.12 + 0.03 * Math.sin(t * 8), 0.3] : [0.38, 0.5, 0.3],
      ],
      hold: ['grip', S.needle ? 'grip' : 'open'],
      face: {
        look: [look.x, look.y],
        lid: blink(t, 4.1),
        open: S.needle ? 0.6 : 0.12 + 0.05 * Math.sin(t * 3),
        smile: S.needle ? 0.95 : 0.2,
        brow: S.needle ? [0.04, 0.1] : [-0.005, -0.25],
        soot: S.boom ? 0.85 : 0,
      },
      wind: [-0.6, 0.1, -0.2],
      wave: t * 2.4,
    });
    const a = hero.hands[0].getWorldPosition(V());
    lensG.position.set(a.x + 0.03, a.y + 0.62, a.z + 0.12);
    lensG.rotation.set(-0.05, 0.05, 0.08 + 0.03 * Math.sin(t * 1.3));
    u.uLk.value.set(clamp(look.x, -1, 1), clamp(look.y, -1, 1), blink(t, 4.1), 0);
    if (S.needle) {
      const h = hero.hands[1].getWorldPosition(V());
      needle.position.lerp(V(h.x, h.y + 0.14, h.z + 0.12), 0.5);
      needle.rotation.z = 0.25;
    }
    glint.position.copy(needle.position).add(V(0, 0.36, 0.04));
    glint.scale.setScalar(0.01 + Math.max(0, Math.sin(t * 2.4)) ** 4 * 1.5);
  };
  return v;
}

/* ---------------------------------------------------------------- the sun finds the fuse */
export function lens(v0 = {}) {
  const s = new T.Scene(),
    c = cam(24, [0, 1, 4.4], [0, 1, 0]),
    bomb = new Bomb(),
    fs = word('FSSS', {
      height: 0.36,
      depth: 0.08,
      a: [0, 0, 0],
      b: tint(0, 10, 60),
      weight: 0.125,
      gap: 0.22,
    });
  bomb.position.set(-0.15, -0.05, 0);
  bomb.scale.setScalar(1.55);
  const glass = solid(
      merge([
        P(at(ring(0.44, 0.05, 40, 10), 0, 0, 0, 1.15, 0, -0.5), I.brass, { id: 41 }),
        P(at(can(0.42, 0.42, 0.02, 36), 0, 0, 0, -0.42, 0, -0.5), tint(35, 0, 5), { id: 42, flat: 0.8 }),
      ]),
    ),
    beam = still(solid(P(can(0.36, 0.02, 1, 20, true), tint(0, 0, 90), { flat: 1, id: 43 }))),
    sm = puffs(9, [0, 0, 0], 4);
  glass.position.set(-0.62, 2.28, 0.2);
  s.add(bomb, fs, glass, beam, ...sm, rays(0.6, 1.75, 30, tint(0, 62, 96), tint(0, 18, 90), -3, 24));
  const v = Object.assign(v0, { scene: s, cam: c, sun: [-0.6, 1, 0.8], span: 2.6, at: [0, 1, 0], line: 2.6 });
  v.fit = (w, h) => {
    const A = w / h;
    const d = Math.max(6, 5 / A);
    c.position.set(0, 1.25, d);
    c.lookAt(0.16, 1.3, 0);
  };
  v.tap = (r, S) => {
    S.sound('fuse');
    v.go = 1;
    return true;
  };
  v.step = (dt, S, t) => {
    S.woke = true;
    const out = S.fuse === 'out';
    v.go = Math.max(0, (v.go || 0) - dt);
    bomb.rotation.y = -0.25;
    bomb.run(0, {
      walk: 0,
      burn: 0.95,
      lit: out ? 0 : 1 + v.go * 0.5,
      spin: t * 7,
      grin: out ? 0 : 0.5 + 0.3 * Math.sin(t * 9),
      hop: v.go * 0.12 * Math.abs(Math.sin(t * 12)),
      tilt: 0.04 * Math.sin(t * (out ? 1.5 : 21)),
    });
    const e = bomb.star.getWorldPosition(V()),
      a = glass.position;
    beam.position.copy(a).add(e).multiplyScalar(0.5);
    beam.scale.set(1, a.distanceTo(e), 1);
    beam.quaternion.setFromUnitVectors(V(0, 1, 0), a.clone().sub(e).normalize());
    beam.visible = fs.visible = !out;
    fs.position.set(0.52, 0.5, 0.75);
    fs.rotation.z = 0.3 + 0.05 * Math.sin(t * 13);
    fs.scale.setScalar(1 + 0.08 * Math.sin(t * 17));
    sm.forEach((m, i) => {
      const k = (t * 0.5 + i / 9) % 1;
      m.position.set(e.x + 0.16 * k + 0.13 * Math.sin(k * 7 + i), e.y + 0.1 + k * 1.25, e.z + 0.05);
      m.scale.setScalar((0.03 + 0.15 * k) * smooth(1, 0.75, k) + 0.001);
      m.visible = k > 0.04;
    });
  };
  return v;
}

/* ---------------------------------------------------------------- the studio: its own mark, on the loose */
export function studio(v0 = {}) {
  const sky = { value: new T.Vector2(0, 9) },
    s = new T.Scene(),
    c = cam(24, [0, 1.15, 7.4], [0, 1.05, 0]),
    bomb = new Bomb(),
    hero = new Hero(),
    g = new T.Group(),
    disc = still(solid(P(new T.CircleGeometry(1.52, 96), I.orange, { flat: 1, id: 45 }))),
    rim = still(solid(P(new T.RingGeometry(1.5, 1.72, 96), [0, 0, 0], { flat: 1, id: 46, line: 1.4 })));
  disc.position.set(0, 1.12, -1.4);
  rim.position.set(0, 1.12, -1.38);
  g.add(bomb, disc, rim);
  const pf = word('PFF', {
    height: 0.36,
    depth: 0.08,
    a: [0, 0, 0],
    b: tint(20, 0, 0),
    side: tint(70, 20, 0),
    weight: 0.15,
  });
  s.add(
    g,
    hero,
    pf,
    flat(
      40,
      20,
      'K=1.;vec2 i=floor(q*5.),f=fract(q*5.)-.5;if(!(q.x>uSky.x&&q.y<uSky.y)&&h2(i)>.965&&length(f)<.10+.1*h2(i+3.))K=0.;',
      -5,
      2,
      { uSky: sky },
      'uniform vec2 uSky;',
    ),
    solid(P(at(box(40, 0.2, 5), 0, -0.1, 0.5), tint(80, 55, 10), { dark: 0.5 })),
  );
  const v = Object.assign(v0, {
    scene: s,
    cam: c,
    sun: [-0.6, 0.85, 0.8],
    span: 3.2,
    at: [0, 1, 0],
    line: 2.6,
    blacks: [0.25, 0.46],
    anchor: {},
  });
  let off = -9;
  v.pinch = () => {
    off = v.t ?? 0;
  };
  v.fit = (w, h) => {
    const A = w / h;
    v.tall = A < 1;
    g.position.x = v.tall ? 0 : Math.min(0, 1.86 - 7.4 * Math.tan((12 * Math.PI) / 180) * A);
    const d = v.tall ? 20.4 : 7.4,
      H = d * Math.tan((12 * Math.PI) / 180);
    c.position.set(0, 1.15, d);
    const Y = v.tall ? 3.08 - H : 1.06,
      k = (d + 5) / d;
    c.lookAt(0, Y, 0);
    sky.value.set(v.tall ? -99 : -0.04 * H * A * k, 1.15 + (Y - 1.15) * k + H * k * (v.tall ? 0.06 : 0.74));
  };
  v.tap = (r, S) => {
    S.choose(S.fuse === 'out' ? 'lit' : 'out');
    return true;
  };
  v.step = (dt, S, t) => {
    const out = S.fuse === 'out',
      k = t - off,
      m = S.gaze(v, bomb, 0.7),
      lit = !out || k < 0.45;
    bomb.position.y = 0.1;
    bomb.scale.setScalar(1.75);
    bomb.rotation.y = clamp(m.x * 0.5, -0.5, 0.5);
    bomb.run(lit ? t * 2.6 : 0, {
      walk: lit ? 0.9 : 0,
      burn: 0.8,
      lit: lit ? 1 : 0,
      spin: t * 6,
      grin: lit ? 0.6 + 0.3 * Math.sin(t * 8) : 0,
      tilt: lit ? 0 : 0.06 * Math.sin(t * 1.5),
    });
    const e = bomb.star.getWorldPosition(V()),
      inn = out ? smooth(0, 0.35, k) * (1 - smooth(1, 1.7, k)) : 0;
    hero.visible = inn > 0.01;
    if (hero.visible) {
      hero.scale.setScalar(v.tall ? 1.2 : 1.05);
      hero.rotation.y = -0.7;
      hero.position.set(e.x + (v.tall ? 0.82 : 0.66) + (1 - inn) * 3, v.tall ? 1.05 : 0.9, 0.55);
      hero.updateMatrixWorld(true);
      const l = hero.worldToLocal(e.clone());
      hero.pose({
        hands: [
          [l.x + 0.04, l.y - 0.05, l.z],
          [0.3, 0.5, 0.2],
        ],
        hold: ['point', 'grip'],
        head: [0.1, -0.3, 0],
        face: { look: [-0.8, -0.2], open: 0.05, smile: -0.2, brow: [0, -0.3], soot: S.boom ? 0.85 : 0 },
        wave: t * 3,
      });
    }
    pops(pf, k - 0.42, 1.1);
    pf.position.set(e.x - 0.72, e.y + 0.1, 1);
    pf.rotation.z = 0.2;
  };
  return v;
}

/* how the bomb runs and the boy runs after it; calm, they walk */
function dash(bomb, hero, bx, near, calm, S, t) {
  const sq = smooth(0.34, 0.05, near);
  bomb.position.set(bx, 0, 1.3);
  bomb.rotation.y = calm ? 0.9 : 1.05;
  bomb.scale.set(1 - 0.5 * sq, 1 + 0.3 * sq, 1 - 0.4 * sq);
  bomb.run(bx * (calm ? 3.4 : 2.1), {
    walk: calm ? 0.45 : 1,
    burn: S.burn,
    lit: calm ? 0 : 1,
    spin: t * 6,
    grin: calm ? 0 : 0.8,
  });
  const hx = bx - (calm ? 0.82 : 1.15),
    a = hx * (calm ? 3.4 : 2.3) * Math.PI,
    st = calm ? 0.16 : 0.34,
    ft = (q) => [Math.max(0, Math.sin(a + q)) * st * 0.7 + 0.1, Math.cos(a + q) * st],
    f0 = ft(0),
    f1 = ft(Math.PI);
  hero.position.set(hx, 0, 1.2);
  hero.rotation.y = calm ? 0.9 : 1.25;
  hero.pose({
    hip: [0, 0.47 + Math.abs(Math.cos(a)) * (calm ? 0.02 : 0.07), 0],
    lean: [calm ? 0.03 : 0.32, 0, 0.05 * Math.sin(a)],
    head: [calm ? 0 : -0.25, calm ? -0.3 : -0.45, 0],
    hands: calm
      ? [
          [-0.3, 0.45, 0.1 + 0.12 * Math.cos(a)],
          [0.36, 0.62, 0.3],
        ]
      : [
          [-0.2, 0.85 + 0.05 * Math.sin(a), 0.52],
          [0.22, 0.78 - 0.05 * Math.sin(a), 0.5],
        ],
    hold: calm ? ['grip', 'open'] : ['open', 'open'],
    feet: [
      [-0.11, ...f0],
      [0.11, ...f1],
    ],
    toe: [
      [Math.sin(a) * 1.2 * st, 0, 0],
      [-Math.sin(a) * 1.2 * st, 0, 0],
    ],
    face: {
      look: [calm ? -0.3 : 0.5, calm ? 0.1 : -0.1],
      open: calm ? 0.05 : 0.65,
      smile: calm ? 0.7 : -0.3,
      brow: calm ? [0, 0.05] : [0.04, 0.35],
      soot: S.boom ? 0.85 : 0,
    },
    wind: [0, 0.1, calm ? -0.4 : -0.75],
    wave: t * 5,
  });
}

/* ---------------------------------------------------------------- on a stage */
export function stage(v0 = {}) {
  const s = new T.Scene(),
    c = cam(24, [0, 1.5, 9], [0, 1.5, 0]),
    hero = new Hero(),
    bomb = new Bomb(),
    r = rng(3),
    fold = (x0, x1, z, amp, n, y0, y1, sw) =>
      sheet(90, 10, (u, w) => {
        const x = mix(x0, x1, u),
          k = 1 - w;
        return [
          x + sw * k * k,
          mix(y1, y0, k),
          z + amp * Math.sin(u * n * TAU + 0.7 * Math.sin(u * 9)) * (0.75 + 0.3 * k),
        ];
      }),
    red = tint(0, 100, 85);
  s.add(
    flat(
      30,
      14,
      'float d=length((q-vec2(-1.35,1.45))*vec2(1.,.82));c=d<1.75?vec3(0.,.02,.35):vec3(.55,.75,.15);',
      -2.4,
      1.6,
    ),
    solid(
      P(at(box(30, 0.3, 6), 0, -0.15, -0.3), tint(0, 40, 65), { id: 12 }),
      pen({
        frag: 'if(Nn.y>.7){if(fract(vP.x*1.6)<.035)K=1.;if(length((vP.xz-vec2(-1.35,.25))*vec2(1.,1.5))<1.3)c=vec3(0.,.04,.55);}',
      }),
    ),
    solid(P(at(box(30, 0.9, 0.2), 0, -0.6, 2.72), tint(20, 80, 70), { id: 13, dark: 0.35 })),
  );
  const cur = [
      solid(P(fold(-5.6, -2.95, -0.2, 0.13, 9, 0, 4, -0.3), red, { id: 14 })),
      solid(P(fold(2.95, 5.6, -0.2, 0.13, 9, 0, 4, 0.3), red, { id: 15 })),
      solid(
        P(
          sheet(320, 8, (u, w) => [
            mix(-6, 6, u),
            3.9 - w * 1.5 * (0.42 + 0.2 * Math.abs(Math.sin(u * 7 * Math.PI))),
            0.12 + (0.05 + 0.08 * w) * Math.sin(u * 190 + 1.5 * Math.sin(u * 44)),
          ]),
          red,
          { id: 16 },
        ),
      ),
    ],
    lec = solid(
      merge([
        P(at(box(0.8, 0.95, 0.42, 0.03), 0, 0.47, 0), tint(15, 60, 85), { id: 17 }),
        P(at(box(0.95, 0.06, 0.55, 0.02), 0, 1, 0, 0.2), tint(20, 70, 90), { id: 18 }),
        P(at(can(0.012, 0.012, 0.42, 8), 0.22, 1.18, 0.05, 0.5), I.black, { id: 19, dark: 1 }),
        P(at(ball(0.05, 12, 9), 0.22, 1.37, 0.16), I.black, { id: 19, dark: 1 }),
      ]),
    );
  s.add(...cur, lec, hero, bomb);
  const crowd = [...Array(15)].map((_, i) => {
    const g = new T.Group(),
      k = i % 5,
      o = { dark: 1, id: 101 + i },
      bl = I.black,
      L = [
        P(ball(0.27, 20, 14).scale(0.94, 1.08, 1), bl, o),
        P(at(ball(0.4, 20, 12).scale(1.25, 0.85, 0.7), 0, -0.62, 0), bl, o),
      ],
      hat = { dark: 0.6, id: 116 };
    if (k === 0) L.push(P(at(ball(0.17, 14, 10), 0, 0.34, 0), bl, o));
    if (k === 1)
      for (let q = 0; q < 9; q++)
        L.push(P(at(ball(0.12, 10, 8), Math.cos(q * 0.4) * 0.3, Math.sin(q * 0.4) * 0.3 + 0.02, 0), bl, o));
    if (k === 2)
      L.push(
        P(at(can(0.2, 0.25, 0.2, 18), 0, 0.28, 0), tint(80, 30, 0), hat),
        P(at(can(0.4, 0.4, 0.03, 24), 0, 0.19, 0), tint(80, 30, 0), hat),
      );
    if (k === 3) for (const q of [-1, 1]) L.push(P(at(ball(0.1, 12, 9), q * 0.29, 0.18, 0), bl, o));
    g.add(solid(merge(L)));
    g.h = [0, 1].map(() => {
      const l = new Limb(bl, o, 6, 7),
        b = solid(P(ball(0.085, 12, 9), bl, o));
      g.add(l.mesh, b);
      return [l, b];
    });
    g.position.set(
      (i - 7) * 0.74 + (r() - 0.5) * 0.2,
      -0.12 + r() * 0.14 + (i % 2) * -0.12,
      3.3 + (i % 2) * 0.4,
    );
    g.y0 = g.position.y;
    g.k = r() * 9;
    s.add(g);
    return g;
  });
  const clap = word('CLAP CLAP', {
    height: 0.34,
    depth: 0.08,
    b: tint(0, 60, 100),
    side: tint(70, 60, 0),
    weight: 0.15,
  });
  s.add(clap);
  const v = Object.assign(v0, {
    scene: s,
    cam: c,
    sun: [-0.35, 0.9, 0.85],
    span: 4.6,
    at: [0, 1, 0.6],
    line: 2.4,
  });
  let cl = -9;
  v.fit = (w, h) => {
    v.tall = w / h < 1;
    const X = v.tall ? -1.35 : 0;
    const d = v.tall ? Math.max(9.5, 7.2 / (w / h)) : 9,
      H = d * Math.tan((12 * Math.PI) / 180);
    c.position.set(X, 1.5, d);
    c.lookAt(X, v.tall ? H - 0.75 : 1.42, 0);
  };
  v.anchor = { hero: () => hero.mouth() };
  v.tap = (r, S) => {
    cl = v.t;
    S.sound('clap');
    return true;
  };
  v.step = (dt, S, t) => {
    const k = t - cl,
      on = k < 2.6,
      m = S.gaze(v, hero, 0.8),
      th = t * 5.5,
      bow = on ? smooth(0, 0.4, k) * smooth(2.6, 2.1, k) : 0,
      g = Math.sin(t * 1.9);
    lec.position.set(-1.35, 0, 0.55);
    hero.position.set(-1.35, 0.3, 0);
    hero.scale.setScalar(1.18);
    hero.rotation.y = 0.12;
    hero.pose({
      hip: [0, 0.52, 0],
      lean: [0.05 + bow * 0.65, 0, 0.04 * g],
      head: [clamp(-m.y * 0.25, -0.25, 0.25) + bow * 0.3, clamp(m.x * 0.5 + 0.15, -0.6, 0.6), 0.05 * g],
      hands: [
        [-0.42, 0.72 + 0.16 * Math.max(0, g), 0.28],
        [0.42, 0.74 + 0.2 * Math.max(0, -g), 0.28],
      ],
      hold: ['open', g < -0.2 ? 'point' : 'open'],
      turn: [
        [-0.3, 0.3, 0.2],
        [-0.2, -0.3, -0.2],
      ],
      face: {
        look: [m.x, m.y],
        lid: on && k > 0.3 && k < 2.2 ? 0.05 : blink(t, 3.9),
        open: on ? 0.1 : 0.2 + 0.35 * Math.abs(Math.sin(th) * Math.sin(th * 0.37)),
        smile: 0.75,
        brow: [0.012 + 0.012 * g, 0.1],
        soot: S.boom ? 0.85 : 0,
      },
      wind: [-0.5, 0.02, -0.3],
      wave: t * 2,
    });
    if (S.fuse === 'out') {
      bomb.position.set(1.05, 0, 1.55);
      bomb.rotation.y = -0.75;
      bomb.scale.setScalar(0.9);
      bomb.run(0, {
        walk: 0,
        burn: S.burn,
        lit: 0,
        tilt: 0.06 * Math.sin(t * 2),
        hop: on ? 0.16 * Math.abs(Math.sin(t * 8)) : 0,
      });
    } else {
      const q = t % 9,
        pk = smooth(0.6, 1.2, q) * smooth(5.2, 4.7, q);
      bomb.position.set(v.tall ? mix(1.2, 0.05, pk) : mix(3.6, 2.35, pk), 0, -0.5);
      bomb.rotation.y = -0.5;
      bomb.scale.setScalar(1);
      bomb.run(t * 3, {
        walk: (q > 0.6 && q < 1.2) || (q > 4.7 && q < 5.4) ? 1 : 0,
        burn: S.burn,
        spin: t * 6,
        grin: 0.6,
      });
    }
    crowd.forEach((g) => {
      const j = on ? Math.abs(Math.sin(t * 11 + g.k)) : 0;
      g.position.y = g.y0 + (on ? 0.09 * j : 0.012 * Math.sin(t * 1.4 + g.k));
      g.rotation.z = 0.05 * Math.sin(t * 0.9 + g.k);
      g.h.forEach(([l, b], q) => {
        const e = q ? 1 : -1;
        l.mesh.visible = b.visible = on;
        if (!on) return;
        b.position.set(e * (0.06 + 0.2 * j), 0.52, -0.12);
        l.set(V(e * 0.3, -0.4, 0), V(e * 0.55, 0.1, 0), b.position, 0.09, 0.07, 0.06, 0);
      });
    });
    pops(clap, on ? (k % 0.9) + 0.01 : 0, 0.88);
    clap.position.set(v.tall ? -1.35 : 0.9, v.tall ? 0.95 : 0.72, 2.6);
    clap.rotation.z = -0.06 + 0.05 * Math.floor(k / 0.9);
    cur[0].rotation.y = 0.012 * Math.sin(t * 1.1);
    cur[1].rotation.y = 0.012 * Math.sin(t * 1.3);
  };
  return v;
}

/* ---------------------------------------------------------------- the studio's next game, in five narrow panels, with the bomb running through them */
export function cater(v0 = {}) {
  const s = new T.Scene(),
    c = cam(22, [0, 1.6, 9], [0, 1.6, 0]),
    fizz = new Fizz(),
    bomb = new Bomb(),
    hero = new Hero(),
    r = rng(8),
    top = solid(
      P(
        sheet(240, 12, (u, w) => {
          const x = (u - 0.5) * 14,
            a = w * TAU,
            dr =
              0.1 +
              0.32 * Math.max(0, Math.sin(x * 9 + Math.sin(x * 3) * 2)) ** 3 * (Math.sin(a) < -0.5 ? 1 : 0);
          return [x, 2.5 + Math.sin(a) * (0.12 + dr), 0.05 + Math.cos(a) * 0.42];
        }),
        tint(16, 0, 0),
        { id: 12 },
      ),
    ),
    tiles = [...'CATER'].map((l, i) => {
      const g = tile(l, i, 0.8, 0.46);
      s.add(g);
      g.f = { y: 9, v: 0, r: 0, w: 0, on: 0, x: 0 };
      return g;
    }),
    pop = word('POP', {
      height: 0.34,
      depth: 0.08,
      a: [0, 0, 0],
      b: tint(20, 0, 0),
      side: tint(90, 60, 0),
      weight: 0.2,
    });
  s.add(
    top,
    fizz,
    pop,
    bomb,
    hero,
    solid(P(at(box(40, 0.5, 4), 0, -0.25, 0), tint(10, 0, 0), { id: 11 })),
    flat(
      40,
      18,
      'float g=clamp((q.y+1.5)/6.,0.,1.),h=.55*abs(fract(q.x*.23)-.5)+.3*abs(fract(q.x*.61+.3)-.5)+.1*vn(q*3.),e=h*2.2-.35;c=mix(vec3(.10,0.,.02),vec3(.62,.04,0.),g);if(q.y<e){c=vn(q*vec2(1.6,5.))>.62?vec3(.5,.1,0.):vec3(.22,0.,0.);if(e-q.y<.04)K=1.;}',
      -5,
      1.6,
    ),
  );
  const v = Object.assign(v0, {
    scene: s,
    cam: c,
    sun: [-0.5, 0.95, 0.75],
    span: 4.2,
    at: [0, 1.3, 0],
    line: 2.3,
    anchor: {},
    base: [1, 1, 1, 1, 1],
  });
  bomb.traverse((m) => {
    if (m.material) {
      m.material = m.material.clone();
      m.material.uniforms.uOut = { value: 1 };
    }
  });
  let pk = -9,
    idx = 0,
    wait = 0.5,
    fx = null,
    bx = null,
    rest = 1.4;
  const need = (S) => (S.word === 'CATER' ? 5 : 3);
  v.fit = (w, h) => {
    const A = w / h,
      k = Math.tan((11 * Math.PI) / 180),
      d = (4.15 / 2 / k) * Math.max(1, (1 / A) * 0.8),
      H = d * k;
    v.half = H * A;
    c.position.set(0, H - 0.35, d);
    c.lookAt(0, H - 0.35, 0);
    top.position.y = 2 * H - 4.15;
    v.top = 2 * H - 4.15 + 2.6;
    v.cx = (v.mids || [0.1, 0.3, 0.5, 0.7, 0.9]).map((k) => (k - 0.5) * 2 * v.half);
    v.cuts = (v.gut || []).map((k) => (k - 0.5) * 2 * v.half);
    v.sz = Math.min(1, (v.half * 0.4) / 1.02);
    tiles.forEach((t) => t.scale.setScalar(v.sz));
    fx ??= v.cx[0] - 0.5;
  };
  v.again = () => {
    tiles.forEach((t) => {
      t.f.on = 0;
      t.f.y = 9;
    });
    idx = 0;
    wait = 0.3;
  };
  v.tap = (r, S) => {
    let g = r.intersectObjects(tiles, true)[0]?.object;
    while (g && !g.f) g = g.parent;
    if (g) {
      g.f.v = 4.6;
      g.f.w = 5 * (Math.random() < 0.5 ? -1 : 1);
    } else
      tiles.forEach((t, i) => {
        if (t.f.on) t.f.v = 3 + i * 0.5;
      });
    S.sound('pop');
    return true;
  };
  v.skip = (S) => {
    S.spell(S.fuse === 'out' ? 'CAT' : 'CATER');
    bx = v.cuts[2] ?? 0;
    const n = need(S);
    tiles.forEach((t, i) => {
      Object.assign(t.f, { on: i < n ? 1 : 0, y: 0, v: 0, w: 0, r: 0, land: 1 });
    });
    idx = n;
    fx = v.cx[n - 1];
    S.since = 2;
  };
  v.step = (dt, S, t) => {
    const n = need(S),
      m = S.point(v);
    tiles.forEach((g, i) => {
      if (i >= n) {
        g.f.on = 0;
        g.f.y = 9;
      }
    });
    idx = Math.min(idx, n);
    const goal = v.cx[Math.min(idx, n - 1)],
      mv = Math.abs(goal - fx) > 0.04,
      dir = Math.sign(goal - fx);
    if (mv) fx += dir * Math.min(Math.abs(goal - fx), 1.7 * dt);
    let kick = 0;
    if (!mv && idx < n) {
      wait -= dt;
      kick = clamp(1 - wait / 0.35);
      if (wait <= 0) {
        Object.assign(tiles[idx].f, {
          on: 1,
          y: v.top - 0.95 * v.sz,
          v: 0,
          r: 0,
          w: (r() - 0.5) * 5,
          land: 0,
          x: 0,
        });
        idx++;
        wait = 0.55;
      }
    }
    tiles.forEach((g, i) => {
      const f = g.f;
      g.visible = !!f.on;
      if (!f.on) return;
      if (m && !f.land && Math.abs(m.x - v.cx[i]) < v.half / 5)
        f.x = mix(f.x, clamp(m.x - v.cx[i], -0.12, 0.12), 0.3);
      f.v -= 7.5 * dt;
      f.y += f.v * dt;
      f.r += f.w * dt;
      if (f.y < 0) {
        f.y = 0;
        if (f.v < -1.4) {
          f.v = -f.v * 0.32;
          f.w *= 0.4;
          if (!f.land) {
            pk = t;
            pop.position.set(v.cx[i], 1.3 * v.sz + 0.1, 1);
            S.sound('pop');
          }
        } else f.v = 0;
        f.land = 1;
      }
      if (f.land) f.r = mix(f.r, Math.round(f.r / TAU) * TAU, 0.35);
      const hop = idx >= n && f.land && f.y === 0 ? 0.16 * Math.max(0, Math.sin(t * 3 - i * 0.7)) ** 6 : 0;
      g.position.set(v.cx[i] + f.x, 0.42 * v.sz + f.y + hop + 0.01, 0.35);
      g.rotation.set(0, -0.12 + 0.05 * Math.sin(t + i), f.r);
    });
    const R = v.half + 1.3,
      calm = S.fuse === 'out';
    if (bx === null) {
      if (idx > 2 && (rest -= dt) < 0) bx = -R;
    } else if (!S.still) {
      const was = bx;
      bx += (calm ? 0.7 : 2.3) * dt;
      tiles.forEach((g, i) => {
        if (g.f.on && g.f.land && was < v.cx[i] && bx >= v.cx[i] && !calm) {
          g.f.v = 3.4;
          g.f.w = 6 * (i % 2 ? 1 : -1);
          S.sound('tap');
        }
      });
      if (!calm && bx > v.cx[2] + 0.3) S.spell('CATER');
      if (bx > R + 1.5) {
        bx = null;
        rest = 3;
      }
    }
    bomb.visible = hero.visible = bx !== null;
    if (bx !== null) {
      const q = 0.92 * Math.min(1, v.sz + 0.1);
      dash(
        bomb,
        hero,
        bx,
        v.cuts.reduce((a, g) => Math.min(a, Math.abs(bx - g)), 9),
        calm,
        S,
        t,
      );
      bomb.scale.multiplyScalar(q);
      hero.scale.setScalar(q);
    }
    const w = t * 10,
      idle = !mv && idx >= n,
      L = S.gaze(v, fizz, 0.5);
    fizz.scale.setScalar(0.92 * Math.min(1, v.sz + 0.12));
    fizz.position.set(fx, v.top, 0.1);
    fizz.rotation.y = mv ? dir : 0;
    fizz.pose({
      y: 0.4 + (mv ? 0.03 * Math.abs(Math.sin(w)) : 0.01 * Math.sin(t * 3)) - 0.05 * kick,
      tilt: [0.25 * kick, 0, mv ? 0.15 * Math.sin(w) : 0],
      wings: mv
        ? [0.8 + 0.4 * Math.sin(w), 0.8 - 0.4 * Math.sin(w)]
        : idle
          ? [0.3, 0.35 + 0.9 * Math.max(0, Math.sin(t * 2.2)) * Math.abs(Math.sin(t * 12))]
          : [1.1 * kick + 0.3, 1.1 * kick + 0.3],
      talk: idle ? 0.4 * Math.max(0, Math.sin(t * 6)) : kick,
      feet: mv
        ? [
            [-0.12, 0.035 + 0.06 * Math.max(0, Math.sin(w)), 0.06],
            [0.12, 0.035 + 0.06 * Math.max(0, -Math.sin(w)), 0.06],
          ]
        : undefined,
      face: { look: idle ? [L.x, L.y] : [0, -0.8], brow: [0.01, idle ? 0.1 : 0], lid: blink(t, 3.3) },
    });
    pops(pop, t - pk, 0.55);
    pop.rotation.z = 0.12;
    S.since = n === 5 ? (S.since || 0) + dt : 0;
    v.stages = v.base.map((q, i) =>
      i < 3 ? q : n === 5 ? Math.min(q, clamp(0.19 + S.since / 1.1)) : Math.min(q, 0.19),
    );
  };
  return v;
}

/* ---------------------------------------------------------------- the letters page */
export function mail(v0 = {}) {
  const s = new T.Scene(),
    c = cam(22, [0, 1.3, 7], [0, 1, 0]),
    hero = new Hero(),
    bomb = new Bomb(),
    r = rng(21),
    E = pen({
      frag: 'vec2 q=vP.xy;float d=abs(q.y-.155+(.25-abs(q.x))*.62);if(d<.007&&vP.z<-.008)K=1.;if(vP.z>.008)for(int i=0;i<3;i++)if(abs(q.y+float(i)*.045)<.006&&q.x>-.16&&q.x<.08-float(i)*.05)K=1.;',
    }),
    env = () => {
      const m = solid(
        merge([
          P(box(0.5, 0.32, 0.02, 0.004, 1), [0, 0, 0], { id: 70 + ((r() * 20) | 0) }),
          P(at(box(0.06, 0.075, 0.025), 0.19, 0.1, 0), tint(0, 90, 60), { id: 95, line: 0.6 }),
        ]),
        E,
      );
      m.r = [r(), r(), r()];
      s.add(m);
      return m;
    };
  s.add(
    flat(
      30,
      14,
      'c=vec3(0.,.52,.16);vec2 k=fract(q*1.7+vec2(step(.5,fract(q.y*.85))*.5,0.))-.5;if(length(k)<.13)c=vec3(0.,.2,.04);',
      -3,
      1.6,
    ),
    solid(P(at(box(30, 0.2, 9), 0, -0.1, 0), tint(45, 0, 60), { id: 9 })),
    solid(
      merge([
        P(at(box(2.6, 0.09, 0.95, 0.02), 0, 0.86, 0.35), tint(10, 50, 85), { id: 10 }),
        ...[-1.15, 1.15].map((x) =>
          P(at(box(0.12, 0.84, 0.7, 0.01), x, 0.42, 0.35), tint(20, 60, 90), { id: 11 }),
        ),
      ]),
    ),
  );
  const pile = [...Array(64)].map(() => {
      const m = env(),
        a = r() < 0.5 ? -1 : 1,
        d = Math.abs(r() + r() - 1);
      m.position.set(a * (1.75 + d * 2.6), 0.04 + (1 - d) * r() * 0.95, 0.1 + r() * 1.1);
      m.rotation.set(-1.2 + r() * 0.9, r() * 3, (r() - 0.5) * 0.6);
      m.y0 = m.position.y;
      return m;
    }),
    fly = [...Array(9)].map(env);
  for (let i = 0; i < 6; i++) {
    const m = env();
    m.position.set(0.72 + r() * 0.12, 0.92 + i * 0.024, 0.4);
    m.rotation.set(-Math.PI / 2, 0, r() - 0.5);
  }
  const read = env();
  s.add(hero, bomb);
  const v = Object.assign(v0, {
    scene: s,
    cam: c,
    sun: [-0.6, 0.9, 0.7],
    span: 4,
    at: [0, 0.8, 0.3],
    line: 2.3,
  });
  let up = -9;
  v.fit = (w, h) => {
    const n = w / h < 1.4;
    c.position.set(0, 1.35, n ? 8.2 : 6.6);
    c.lookAt(0, n ? 1.12 : 0.98, 0);
  };
  v.anchor = { hero: () => hero.mouth() };
  v.tap = (q, S) => {
    up = v.t;
    pile.forEach((m) => {
      m.v = 2 + m.r[0] * 3.4;
    });
    S.sound('paper');
    return true;
  };
  v.step = (dt, S, t) => {
    const m = S.gaze(v, hero, 0.8),
      q = t % 5,
      on = !!S.point(v),
      wow = t - up < 1.2,
      tos = smooth(3.9, 4.3, q);
    hero.position.set(0, 0.28, -0.25);
    hero.scale.setScalar(1.15);
    hero.pose({
      hip: [0, 0.5, 0],
      lean: [0.06, 0, 0],
      head: [
        wow ? -0.35 : on ? -m.y * 0.2 : 0.22,
        on ? clamp(m.x * 0.5, -0.5, 0.5) : -0.1 + 0.16 * Math.sin(t * 1.9),
        0,
      ],
      hands: wow
        ? [
            [-0.5, 1.05, 0.1],
            [0.5, 1.05, 0.1],
          ]
        : [
            [-0.22, 0.74, 0.42],
            [mix(0.2, 0.5, tos), mix(0.74, 1.02, tos), mix(0.42, 0.1, tos)],
          ],
      hold: wow ? ['open', 'open'] : ['grip', tos > 0.5 ? 'open' : 'grip'],
      face: {
        look: wow ? [0, 0.7] : on ? [m.x, m.y] : [Math.sin(t * 1.9) * 0.6, -0.7],
        open: wow ? 0.7 : 0.1,
        smile: wow ? 0.3 : 0.6,
        brow: [wow ? 0.05 : 0, 0.1],
        lid: blink(t, 3.1),
        soot: S.boom ? 0.85 : 0,
      },
      wave: t * 2,
    });
    const a = hero.hands[0].getWorldPosition(V()),
      b = hero.hands[1].getWorldPosition(V());
    read.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.1, a.z + 0.02);
    read.rotation.set(0.5, Math.PI, 0);
    read.scale.setScalar(1.25);
    if (tos > 0) {
      read.position.set(mix(read.position.x, 2.4, tos), 1.4 + Math.sin(tos * 3) * 0.7, 0.3);
      read.rotation.z = tos * 5;
    }
    read.visible = !wow;
    fly.forEach((f, i) => {
      const k = (t * (0.16 + 0.08 * f.r[0]) + f.r[1]) % 1;
      f.position.set((f.r[2] - 0.5) * 7.6 + Math.sin(k * 9 + i) * 0.35, 3.1 - k * 3.2, -0.6 + f.r[0] * 1.5);
      f.rotation.set(Math.sin(k * 11 + i), k * 6 + i, Math.cos(k * 9 + i) * 0.8);
    });
    pile.forEach((p) => {
      if (!p.v) return;
      p.v -= 7 * dt;
      p.position.y += p.v * dt;
      p.rotation.z += dt * 4 * (p.r[1] - 0.5);
      if (p.position.y < p.y0) {
        p.position.y = p.y0;
        p.v = 0;
      }
    });
    const calm = S.fuse === 'out';
    bomb.position.set(calm ? -0.86 : -4.6 + ((t * 1.2) % 9.4), calm ? 0.9 : 0, calm ? 0.42 : -1.05);
    bomb.scale.setScalar(calm ? 0.72 : 0.95);
    bomb.rotation.y = calm ? 0.3 : 1;
    bomb.run(calm ? 0 : t * 2.4, {
      walk: calm ? 0 : 1,
      burn: S.burn,
      lit: calm ? 0 : 1,
      spin: t * 6,
      grin: calm ? 0 : 0.6,
      legs: !calm,
      tilt: calm ? 0.04 * Math.sin(t * 2) : 0,
    });
  };
  return v;
}

/* ---------------------------------------------------------------- the back cover */
export function finale(v0 = {}) {
  const s = new T.Scene(),
    c = cam(24, [0, 1.6, 9.5], [0, 1.6, 0]),
    hero = new Hero(),
    bomb = new Bomb(),
    fizz = new Fizz(),
    u = { uBoom: { value: 0 }, uSunY: { value: 1.5 } },
    seats = [...'CATER'].map((l, i) => {
      const g = tile(l, i, 0.56, 0.32);
      s.add(g);
      return g;
    }),
    big = word('BOOM', {
      height: 1.25,
      weight: 0.23,
      depth: 0.4,
      bevel: 0.03,
      a: tint(0, 0, 90),
      b: tint(0, 55, 100),
      side: tint(0, 100, 100),
      gap: 0.1,
      each: true,
    }),
    smoke = puffs(26, [0, 0, 0], 9, { line: 1.2 }),
    needle = pin();
  needle.position.set(-0.3, 0.34, 0.02);
  needle.rotation.z = 0.7;
  needle.scale.setScalar(0.9);
  hero.head.add(needle);
  s.add(
    flat(
      60,
      30,
      'vec2 k=q-vec2(0.,uSunY);float d=length(k),a=atan(k.y,k.x),g=clamp((q.y+1.)/7.,0.,1.);c=mix(vec3(0.,.50,.85),vec3(.72,.45,0.),g);if(d<2.55)c=vec3(0.,.16,.98);for(int i=0;i<3;i++){float y=uSunY-1.2+float(i)*.5;if(d<2.55&&abs(q.y-y)<.07+.05*vn(q*vec2(1.2,1.)+float(i))-.03*float(i))c=vec3(0.,.55,.9);}if(abs(d-2.55)<.03)K=1.;if(uBoom>.01){float s=step(.5,fract(a*3.5+vn(vec2(a*3.,1.))*.4));vec3 b=s>.5?vec3(0.,.05,.95):vec3(0.,.85,1.);if(d<1.6)b=vec3(0.);c=mix(c,b,uBoom);if(uBoom>.5)K=0.;}',
      -7,
      1.6,
      u,
      'uniform float uBoom,uSunY;',
    ),
    solid(
      merge([
        P(at(box(40, 1.2, 3), 0, -0.62, -0.2), tint(25, 55, 50), { id: 8 }),
        P(at(box(40, 0.16, 3.2), 0, 0.02, -0.2), tint(10, 40, 40), { id: 9 }),
      ]),
      pen({
        frag: 'if(vP.y<-.08){vec2 q=vP.xy*vec2(2.2,5.);q.x+=step(.5,fract(q.y*.5))*.5;vec2 f=fract(q);if(f.y<.1||f.x<.045)K=step(.3,vn(vP.xy*3.));}',
      }),
    ),
    big,
    hero,
    bomb,
    fizz,
    ...smoke,
  );
  const v = Object.assign(v0, {
    scene: s,
    cam: c,
    sun: [0.35, 0.85, 0.9],
    span: 4.4,
    at: [0, 1, 0],
    line: 2.6,
  });
  let arm = null;
  v.fit = (w, h) => {
    v.tall = w / h < 1;
    const k = Math.tan((12 * Math.PI) / 180),
      d = v.tall ? Math.max(11.5, 4.9 / (w / h) / 2 / k) : 9,
      H = d * k;
    c.position.set(0, 1.5, d);
    c.lookAt(0, v.tall ? H - 1.15 : 1.62, 0);
    u.uSunY.value = v.tall ? 3 : 2.4;
    v.k = v.tall ? 1.02 : 1.12;
  };
  v.anchor = { hero: () => hero.mouth() };
  v.tap = (r, S) => {
    if (S.boom) {
      S.boom = false;
      S.choose('lit');
    } else S.choose(S.fuse === 'out' ? 'lit' : 'out');
    arm = null;
    return true;
  };
  v.step = (dt, S, t) => {
    const lit = S.fuse !== 'out' && !S.boom;
    arm = lit ? (arm ?? t) : null;
    const left = lit ? 3.2 - (t - arm) : 9;
    if (left <= 0) {
      S.boom = true;
      v.hit = t;
      S.sound('boom');
      S.quake();
      S.tell();
    }
    const bm = S.boom,
      scare = lit && !bm,
      k = bm ? (v.hit !== undefined ? t - v.hit : 9) : -1,
      n = S.word === 'CATER' ? 5 : 3,
      K = v.k,
      m = S.gaze(v, hero, 1),
      soot = bm ? 0.95 : 0;
    u.uBoom.value = bm ? smooth(1.6, 0.5, k) : 0;
    seats.forEach((g, i) => {
      g.visible = i < n;
      g.scale.setScalar(K);
      g.position.set(
        (i - (n - 1) / 2) * 0.6 * K,
        0.1 + 0.28 * K + (bm && k < 1.2 ? Math.sin(clamp(k / 1.2) * Math.PI) * (1 + ((i * 7) % 3) * 0.4) : 0),
        0.3,
      );
      g.rotation.z = bm ? (k < 1.2 ? k * 6 * (i % 2 ? 1 : -1) : [0.12, -0.2, 0.08, 0.22, -0.1][i]) : 0;
    });
    const wv = Math.sin(t * 8),
      top = 0.1 + 0.56 * K,
      fl = bm && k < 1.4 ? Math.sin(clamp(k / 1.3) * Math.PI) * 1.1 : 0;
    hero.scale.setScalar(K * 1.15);
    hero.position.set(-0.06, top + fl, 0.22);
    hero.rotation.z = bm && k < 1.3 ? (k / 1.3) * TAU : 0;
    hero.pose({
      hip: [0, 0.16, 0],
      feet: [
        [-0.14, -0.02, 0.36],
        [0.14, 0, 0.36],
      ],
      knee: [
        [-0.3, 0.6, 1],
        [0.3, 0.6, 1],
      ],
      lean: [scare ? 0.1 : -0.04, 0, 0.02 * Math.sin(t)],
      head: [clamp(-m.y * 0.25, -0.3, 0.3), clamp(m.x * 0.5, -0.6, 0.6), 0.05 * Math.sin(t * 1.1)],
      hands: scare
        ? [
            [-0.3, 0.86, 0.12],
            [0.3, 0.86, 0.12],
          ]
        : bm
          ? [
              [-0.42, 0.3, 0.2],
              [0.42, 0.3, 0.2],
            ]
          : [
              [-0.36, 0.28, 0.2],
              [0.46, 0.98 + 0.03 * wv, 0.16],
            ],
      hold: ['open', 'open'],
      turn: [
        [0, 0, scare ? -0.6 : 0],
        [0, 0, scare ? 0.6 : bm ? 0 : -0.1 + 0.3 * wv],
      ],
      face: scare
        ? { look: [0.8, -0.3], open: 0.4, smile: -0.7, brow: [0.05, 0.4], pupil: 0.46 }
        : bm
          ? {
              look: [m.x, m.y],
              lid: blink(t, 2.6),
              pupil: 0.3,
              open: k < 1.6 ? 0.8 : 0,
              smile: k < 1.6 ? -0.5 : 0.1,
              brow: [0.05, 0.2],
              soot,
            }
          : { look: [m.x, m.y], lid: blink(t, 3.7), open: 0.3, smile: 0.9, brow: [0.02, 0.1], pupil: 0.46 },
      wind: bm ? [0.3, -0.3, -0.1] : [0.6, 0.15, -0.1],
      wave: t * 2.4,
    });
    hero.hair.rotation.x = bm ? -0.35 : 0;
    hero.hair.scale.y = bm ? 1.22 : 1;
    needle.visible = !!S.needle;
    const bx = (n * 0.3 + 0.55) * K,
      sw = scare ? 1 + 0.22 * smooth(1.3, 0, left) + (left < 1.3 ? 0.03 * Math.sin(t * 50) : 0) : 1;
    bomb.visible = !(bm && k < 0.5);
    bomb.scale.setScalar(K * 1.05);
    bomb.position.set(bx, 0.1, 0.25);
    bomb.rotation.y = -0.45;
    bomb.run(scare ? t * 3 : 0, {
      walk: scare ? 0.35 : 0,
      burn: bm ? 0.06 : lit ? clamp(left / 3.2, 0.05, 1) * 0.8 : 0.7,
      lit: scare ? 1.2 : 0,
      spin: t * 8,
      grin: scare ? 1 : 0,
      hot: scare ? smooth(1.1, 0, left) : 0,
      tilt: bm ? 0.3 : 0.04 * Math.sin(t * 1.7),
    });
    bomb.core.scale.setScalar(sw);
    fizz.scale.setScalar(K);
    fizz.position.set(
      -(n * 0.3 + 0.5) * K,
      0.1 + (bm && k < 1.2 ? Math.sin(clamp(k / 1.1) * Math.PI) * 0.9 : 0),
      0.25,
    );
    fizz.rotation.y = 0.35;
    fizz.pose({
      wings: scare ? [2.4, 2.4] : [0.3 + 0.1 * Math.sin(t * 2), 0.3],
      fwd: scare ? [0.4, 0.4] : [0, 0],
      talk: scare ? 0.7 : 0,
      face: {
        look: scare ? [0.8, 0] : [m.x, m.y],
        lid: blink(t, 4.7),
        brow: scare ? [0.03, 0.4] : [0, 0.1],
        soot,
      },
    });
    big.visible = bm && k < 2.6;
    if (big.visible) {
      big.position.set(0, v.tall ? 3.9 : 2.45, 1.7);
      big.scale.setScalar((v.tall ? 0.72 : 0.7) * back(clamp(k / 0.22)) * smooth(2.6, 2.1, k) + 0.001);
      big.L.forEach((l, i) => {
        l.position.y = [0, 0.18, 0.1, -0.08][i] + 0.03 * Math.sin(k * 40 + i);
        l.rotation.z = [0.14, -0.06, 0.08, -0.12][i];
      });
    }
    smoke.forEach((p, i) => {
      const q = bm ? k * 0.55 - p.r[3] * 0.15 : -1;
      p.visible = q > 0 && q < 1.6;
      if (!p.visible) return;
      const a = (i / 26) * TAU,
        R = 2.7 * (1 - Math.exp(-q * 4)) * (0.4 + p.r[0]);
      p.position.set(Math.cos(a) * R + bx * 0.2, 0.6 + Math.sin(a) * R * 0.6 + q * 1.1, -0.6 - p.r[1]);
      p.scale.setScalar((0.35 + 0.5 * p.r[2]) * smooth(0, 0.12, q) * smooth(1.6, 0.7, q) + 0.001);
    });
  };
  return v;
}
export const SCENES = { splash, hay, lens, studio, stage, cater, mail, finale };
