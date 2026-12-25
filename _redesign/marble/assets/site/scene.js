// The machine, the workshop it hangs in, and the marble you travel with.
import * as T from './kit/three.min.js';
import { start } from './kit/world.js';
import { stuff } from './kit/look.js';
import { clamp, mix, smooth, rng, TAU } from './kit/shape.js';
import {
  V,
  at,
  box,
  can,
  ball,
  ring,
  turn,
  join,
  mesh,
  Many,
  geo,
  pipe,
  paint,
  painted,
  drawn,
} from './kit/geo.js';
import { bomb, BRAND } from './kit/studio.js';
import { plan as lay, mini, R, GAUGE, SEAT, GAP, STEP, WALL, BACK, cross } from './track.js';
import { glass, ROOM, kinds } from './glass.js';
import { Loose } from './loose.js';
import { Sound } from './sound.js';
import { font, loaded } from './faces.js';
import { before, tiles } from './words.js';
await loaded;

const S = { uDay: { value: 1 }, uLamp: { value: 0.2 }, uL: { value: V() }, uLC: { value: V(3, 2.6, 2) } },
  NAVY = '#10243f',
  ICE = '#bfe3f2',
  GOLD = '#f3b82e';
const X = V(),
  Y = V(),
  Z = V(),
  B = new T.Matrix4(),
  Q = new T.Quaternion(),
  O = {},
  O2 = {},
  M4 = new T.Matrix4();
const HOURS = [
  // the light over one visit: a late morning, an afternoon, an evening with the lamp on
  [
    0,
    {
      sun: [322, 36],
      sunC: [1, 0.86, 0.66],
      sunI: 5.2,
      moon: [1, 0.25, 0],
      env: 0.95,
      ao: [0.9, 1.2, 80],
      bloom: 1,
      vignette: 1.15,
      sat: 1.1,
      fog: [0, 0, 0, 0],
    },
  ],
  [1, { sun: [318, 40], sunC: [1, 0.88, 0.7] }],
  [2, { sun: [318, 38], sunC: [1, 0.84, 0.62], moon: [0.95, 0.3, 0] }],
  [3, { sun: [308, 24], sunC: [1, 0.66, 0.36], sunI: 5, moon: [0.75, 0.6, 0] }],
  [4, { sun: [302, 16], sunC: [1, 0.5, 0.22], sunI: 4, moon: [0.4, 1, 0] }],
  [5, { sun: [300, 12], sunC: [0.45, 0.55, 1], sunI: 1.1, moon: [0.06, 1.5, 0], env: 1.05 }],
];

const plan = {
  seed: 4,
  near: 0.5,
  far: 260,
  shift: 0,
  sway: 0.5,
  settle: 20,
  shadow: 2048,
  sunFar: 150,
  light: HOURS,
  lens: { warm: 0.08 },
  sky: {
    head: ROOM.replace('uniform float uDay,uLamp;', '\n#define uDay uMoon.x\n#define uLamp uMoon.y\n'),
    extra: 'c=room(d);',
  },
  routes: [
    {
      keys: [
        [0, [0, 0, 40], [0, 0, 0], 30, 0.5, 1.14, 30],
        [5, [0, 0, 40], [0, 0, 0], 30, 0.5, 1, 30],
      ],
    },
  ],
  *build(w) {
    const { look, scene } = w,
      r = rng(11),
      narrow = w.narrow && !w.band,
      M = (w.M = w.band ? mini(w.word) : lay(narrow)),
      tr = M.track,
      boxes = [];
    w.boxes = boxes;
    const put = (g, m, o) => {
        const k = mesh(g, m, o);
        scene.add(k);
        return k;
      },
      solidBox = (x, y, z, a, b, c) =>
        boxes.push([x - a / 2, y - b / 2, z - c / 2, x + a / 2, y + b / 2, z + c / 2]);
    /* what it is made of */
    const sz = w.phone ? 512 : 1024,
      grain = (flip) =>
        look.tile({
          size: sz,
          bump: 0.5,
          height: `vec2 q=${flip ? 'p.yx' : 'p'};float a=tf(vec2(q.x,q.y*6.),4.);h=.012*tn(vec2(q.x*4.,q.y*150.+a*9.),256.)+.02*a;h-=.008*smoothstep(.75,.9,tn(vec2(q.x*26.,q.y*300.),512.));`,
          colour: `vec2 q=${flip ? 'p.yx' : 'p'};float g=tf(vec2(q.x,q.y*5.),3.),b=sin((q.y*9.+g*3.2)*6.283)*.5+.5;c=mix(vec3(.085,.032,.014),vec3(.30,.135,.058),b*.55+.45*tn(vec2(q.x*3.,q.y*90.),256.));c=mix(c,vec3(.05,.018,.008),.6*smoothstep(.7,.9,tn(vec2(q.x*26.,q.y*300.),512.)));rough=.42+.2*b;`,
        });
    const gx = grain(false),
      gy = grain(true),
      walnut = stuff(gx, { scale: 0.16, vary: 0.35, coat: 0.35 }),
      walnutV = stuff(gy, { scale: 0.16, vary: 0.35, coat: 0.35 }),
      slab = stuff(gx, { scale: 0.16, vary: 0.3, tint: [0.4, 0.33, 0.3], rough: 1.8, key: 'slab' });
    const scr = look.tile({
      size: 512,
      bump: 0.16,
      height: 'h=.01*tn(vec2(p.x*3.,p.y*200.),256.)+.006*tf(p,9.);',
      colour: 'c=vec3(.92)-.10*tf(p,8.);rough=.75+.7*smoothstep(.45,.8,tf(p,5.));',
    });
    const steel = stuff(scr, { scale: 0.5, metal: 1, tint: [0.82, 0.84, 0.86], rough: 0.2, vary: 0.06 }),
      brass = stuff(scr, {
        scale: 0.5,
        metal: 1,
        tint: [0.98, 0.62, 0.22],
        rough: 0.27,
        vary: 0.14,
        key: 'b',
      });
    const wall = stuff(
      look.tile({
        size: sz,
        bump: 0.75,
        height:
          'float b=abs(fract(p.x*3.)-.5);h=-.03*smoothstep(.485,.497,b)+.012*tf(p*vec2(1.,.25),12.)+.004*tn(vec2(p.x*220.,p.y*18.),256.);id.x=smoothstep(.70,.80,tf(p*vec2(2.,1.),16.)+.16*tn(p*90.,90.)+.10*smoothstep(.40,.5,b));h-=.006*id.x;',
        colour:
          'c=mix(vec3(.024,.080,.076),vec3(.036,.105,.098),tf(p,5.));c=mix(c,vec3(.20,.155,.10),id.x*.6);c*=.85+.3*tn(vec2(p.x*220.,p.y*12.),256.);rough=.62;',
      }),
      { scale: 0.075, vary: 0.35, extra: 'c*=mix(.62,1.12,smoothstep(.2,.8,wn(W*.05)));' },
    );
    yield;
    /* the wall, and the window whose bars throw the shadows */
    const top = M.top + 26,
      low = M.low - 26,
      wl = put(new T.PlaneGeometry(130, top - low), wall, { cast: false });
    wl.position.set(0, (top + low) / 2, WALL);
    solidBox(0, 0, WALL - 1, 400, 900, 2);
    const ghost = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
      bars = new Many(new T.BoxGeometry(1, 1, 1), ghost, 120, { receive: false });
    w.win = bars;
    bars.mesh.renderOrder = -5;
    const wx = -34,
      wz = 46;
    for (let y = low; y < top + 60; y += 9) bars.put(wx, y, wz, 0, -0.6, 0, 60, 0.75, 0.6);
    for (let k = -4; k <= 4; k++)
      bars.put(
        wx + k * 7 * Math.cos(0.6),
        (top + low) / 2 + 20,
        wz + k * 7 * Math.sin(0.6),
        0,
        -0.6,
        0,
        0.6,
        top - low + 60,
        0.6,
      );
    scene.add(bars.done().mesh);
    yield;
    /* rails: two wires, ties, hoops in the letters, and brass pins into the wall */
    const ties = new Many(at(can(0.045, 0.045, GAUGE * 2, 6), 0, 0, 0, 0, 0, Math.PI / 2), steel, 2600),
      hoops = new Many(ring(0.47, 0.038, 22, 5), steel, 700),
      pins = new Many(can(0.07, 0.07, 1, 8), brass, 900),
      feet = new Many(at(can(0.2, 0.24, 0.1, 16), 0, 0, 0, Math.PI / 2), brass, 900),
      pts = [];
    const wire = narrow ? 0.1 : 0.085,
      rail = stuff(scr, {
        scale: 0.5,
        metal: 1,
        tint: [0.86, 0.88, 0.9],
        rough: 0.18,
        vary: 0.05,
        colours: true,
        key: 'r',
      }),
      ivory = painted({ coat: 1 }),
      strips = [],
      hw = GAUGE + 0.24;
    const strip = (W) => {
      let run = [];
      const end = () => {
        if (run.length > 6) {
          const P = [],
            N = [],
            I = [];
          run.forEach(([q, t], i) => {
            const bx = t[1],
              by = -t[0],
              L = Math.hypot(bx, by) || 1,
              e = i === 0 ? -0.3 : i === run.length - 1 ? 0.3 : 0;
            for (const [s, z] of [
              [-1, 0],
              [1, 0],
              [-1, -0.16],
              [1, -0.16],
            ]) {
              P.push(
                q[0] + (bx / L) * hw * s + t[0] * e,
                q[1] + (by / L) * hw * s + t[1] * e,
                q[2] - SEAT - 0.16 + z,
              );
              N.push(z ? (bx / L) * s : (bx / L) * s * 0.3, z ? (by / L) * s : (by / L) * s * 0.3, z ? 0 : 1);
            }
          });
          for (let i = 0; i < run.length - 1; i++) {
            const a = i * 4,
              b = a + 4;
            I.push(
              a,
              a + 1,
              b,
              a + 1,
              b + 1,
              b,
              a + 2,
              a,
              b + 2,
              a,
              b,
              b + 2,
              a + 1,
              a + 3,
              b + 1,
              a + 3,
              b + 3,
              b + 1,
            );
          }
          strips.push(paint(geo(P, N, I), '#efe0bd', 0.32));
        }
        run = [];
      };
      for (let i = 0; i < W.q.length; i += 2) {
        if (W.q[i][2] > -0.22 && i < W.q.length - 4 && Math.abs(W.T[i][2]) < 0.5) run.push([W.q[i], W.T[i]]);
        else end();
      }
      end();
    };
    for (const W of tr.wires) {
      const n = W.q.length,
        st = 2;
      for (let c = 0; c < n - 1; c += 240) {
        const P = [],
          Nn = [],
          I = [],
          K = [],
          sides = w.phone ? 5 : 7;
        let row = 0;
        for (let i = c; ; i += st) {
          const j = Math.min(i, n - 1),
            q = W.q[j],
            N = W.N[j],
            b = cross(W.T[j], N);
          for (const e of [-1, 1])
            for (let k = 0; k <= sides; k++) {
              const a = (k / sides) * TAU,
                ca = Math.cos(a),
                sa = Math.sin(a),
                nx = [0, 1, 2].map((m) => b[m] * ca + N[m] * sa);
              P.push(...[0, 1, 2].map((m) => q[m] - N[m] * SEAT + b[m] * GAUGE * e + nx[m] * wire));
              Nn.push(...nx);
              const v = W.face || (q[1] > M.bottom && !w.band) ? smooth(-0.75, -0.35, q[2]) : 1;
              K.push(mix(0.05, 1, v), mix(0.13, 1, v), mix(0.12, 1, v));
            }
          if (row % 1 === 0)
            for (const e of [-1, 1]) pts.push([0, 1, 2].map((m) => q[m] - N[m] * SEAT + b[m] * GAUGE * e));
          row++;
          if (j === n - 1 || i >= c + 240) break;
        }
        const L = (sides + 1) * 2;
        for (let i = 0; i < row - 1; i++)
          for (const o of [0, sides + 1])
            for (let k = 0; k < sides; k++) {
              const a = i * L + o + k,
                d = a + L;
              I.push(a, d, a + 1, a + 1, d, d + 1);
            }
        const gg = geo(P, Nn, I);
        gg.setAttribute('color', new T.BufferAttribute(new Float32Array(K), 3));
        put(gg, rail);
      }
      if (W.face) strip(W);
      for (let i = 4, k = 0; i < n - 3; i += 5, k++) {
        const q = W.q[i],
          N = W.N[i],
          t = W.T[i],
          c = [0, 1, 2].map((m) => q[m] - N[m] * (SEAT + 0.05));
        if (k % 2 === 0) {
          X.set(...cross(t, N));
          Y.set(...t);
          Z.set(...N);
          B.makeBasis(X, Y, Z).setPosition(...c);
          ties.set(ties.mesh.count, B);
        }
        if (W.face && q[2] > -0.9 && k % 4 === 1) hoops.aim(...q, ...t, 1);
        if (k % (W.face ? 5 : 7) === 3 && Math.abs(q[0]) < 60) {
          const L = c[2] - WALL;
          if (L > 0.3 && L < 5.5 && N[2] > -0.3) {
            pins.put(c[0], c[1], WALL + L / 2, Math.PI / 2, 0, 0, 1, L, 1);
            feet.put(c[0], c[1], WALL + 0.05);
          }
        }
      }
    }
    if (strips.length) put(join(strips), ivory);
    for (const m of [ties, hoops, pins, feet]) scene.add(m.done().mesh);
    yield;
    /* the marbles. One set runs on the rails, the other has come off */
    const count = M.count,
      free = w.phone ? 60 : 110,
      sp = new T.SphereGeometry(1, w.phone ? 18 : 24, w.phone ? 12 : 16),
      gm = glass(S),
      seeds = new Float32Array((count + free) * 4);
    for (let i = 0; i < count + free; i++) {
      seeds[i * 4] = kinds(r);
      seeds[i * 4 + 1] = r();
      seeds[i * 4 + 2] = r();
      seeds[i * 4 + 3] = r();
    }
    if (!w.band) {
      seeds[4 * 7] = 4;
      seeds[4 * 120] = 4;
      seeds[4 * 250] = 4;
    }
    sp.setAttribute('aS', new T.InstancedBufferAttribute(seeds, 4));
    const balls = (w.balls = new T.InstancedMesh(sp, gm, count + free));
    balls.frustumCulled = false;
    balls.castShadow = true;
    scene.add(balls);
    w.count = count;
    w.lag = new Float32Array(count);
    w.gone = new Uint8Array(count);
    w.pos = new Float32Array(count * 3);
    w.turn = Array.from({ length: count }, () =>
      new T.Quaternion().setFromEuler(new T.Euler(r() * 6, r() * 6, r() * 6)),
    );
    // light gathered by the glass, thrown on the wall
    const ca = (w.caustic = new T.InstancedMesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        uniforms: S,
        vertexShader:
          'attribute vec4 aS;varying vec2 q;varying float h;void main(){q=position.xy;h=aS.y;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
        fragmentShader: `varying vec2 q;varying float h;uniform vec3 uLC;vec3 hue(float h){return .55+.45*cos(6.283*(h+vec3(0.,.33,.67)));}void main(){float r=length(q*vec2(1.,1.25)),a=exp(-r*r*20.)*1.5+.10*smoothstep(.1,.0,abs(r-.5+.12*q.x));gl_FragColor=vec4(uLC*mix(vec3(1.,.9,.75),hue(h),.55)*a*.075*smoothstep(1.,.6,r),1.);}`,
      }),
      count,
    ));
    ca.geometry.setAttribute('aS', new T.InstancedBufferAttribute(seeds.slice(0, count * 4), 4));
    ca.frustumCulled = false;
    ca.renderOrder = 3;
    scene.add(ca);
    w.loose = new Loose(free, pts, boxes, { wall: WALL, front: 2.4, r: R });
    w.jams = {};
    w.clock = 40;
    w.lamp = new T.PointLight('#ffb060', 0, 60, 1.6);
    scene.add(w.lamp);
    machine(w);
    yield;
    if (w.band) {
      bandOf(w, put, { walnut, brass, steel });
      yield 'open';
      return;
    }
    yield* stations(w, put, solidBox, { walnut, walnutV, slab, brass, steel });
    signs(w);
    w.sound = new Sound(w);
    controls(w);
    yield 'open';
    yield 99;
  },
  camera(w, P, A, u, dt) {
    shoot(w, P, A, u, dt);
  },
  focus: (w, u, d) => w.focus ?? d,
  tick(w, dt, u) {
    S.uDay.value = w.light.moon[0];
    S.uLamp.value = w.light.moon[1];
    S.uL.value.copy(w.dir);
    const c = w.light.sunC,
      k = w.light.sunI * 0.62;
    S.uLC.value.set(c[0] * k, c[1] * k, c[2] * k);
    run(w, dt);
    w.lamp.intensity = w.light.moon[1] * 420;
    w.lamp.position.set(w.A.x + 9, w.A.y + 7, 9);
    for (const f of w.acts || []) f(dt, u);
  },
  tap(w, ray) {
    tap(w, ray);
  },
  band: { u: 0, all: true },
};

/* ---------- the camera ---------- */
const tallFov = (f, u) =>
  Math.min(
    72,
    (2 * Math.atan(Math.tan((f * Math.PI) / 360) * mix(u < 0.5 ? 1 : 1.2, 1.7, smooth(0.55, 0.9, u))) * 180) /
      Math.PI,
  );
const legs = (M) => {
  const m = M.track.marks;
  return [m.named - 6, m.post, m.studio, m.job, m.writing, m.end];
};
const tauOf = (w, u) => {
  const L = (w.legs ||= legs(w.M)),
    i = clamp(Math.floor(u), 0, 4);
  return mix(L[i], L[i + 1], clamp(u - i));
};
export function frameOf(w, k) {
  // where the camera stands at each stop, and how many pixels one unit of the wall is
  const M = w.M,
    tall = w.W / w.H < 0.9 && !w.band,
    a = w.W / w.H,
    f = tall ? tallFov(30, k) : 30,
    t = Math.tan((f * Math.PI) / 360);
  let c, half;
  if (!k) {
    c = [M.left + M.W / 2 + (tall ? 0 : -0.2), (M.H + M.bottom) / 2 + (tall ? -4.6 : -0.6)];
    half = Math.max(M.W / 2 + (tall ? 2 : 2.6), ((M.H * 2 + 6) / 2) * (tall ? 0 : a) * 1.02);
  } else {
    c = [0, M.C[k][1] + (tall ? -5.4 : k === 4 ? 0.6 : 0)];
    half = tall ? 7.9 : Math.max(14.4, 8.7 * a);
    if (tall && k > 3) c[1] = M.C[k][1] - (k === 4 ? 2.4 : 7.6);
  }
  const d = half / t / a;
  return { x: c[0], y: c[1], d, ppu: (z) => w.H / (2 * t * (d - z)), t, tall };
}
function shoot(w, P, A, u, dt) {
  if (w.band) return;
  const M = w.M,
    i = clamp(Math.floor(u), 0, 4),
    f = clamp(u - i),
    a = frameOf(w, i),
    b = frameOf(w, i + 1),
    tall = a.tall,
    tau = w.riding ? w.rideT : tauOf(w, u),
    far = Math.min(f, 1 - f);
  let ride = u >= 5 ? 0 : smooth(0.1, 0.36, far);
  if (w.riding) ride = Math.max(ride, (w.rideK = mix(w.rideK ?? 0, 1, 1 - Math.exp(-dt * 2.5))));
  else w.rideK = 0;
  M.track.at(tau, O);
  const lag = (w.eye ||= V(O.x, O.y, O.z));
  X.set(O.x, O.y, O.z);
  if (w.still || lag.distanceTo(X) > 30) lag.copy(X);
  else lag.lerp(X, 1 - Math.exp(-dt * 9));
  const g = smooth(0.1, 0.9, f),
    sx = mix(a.x, b.x, g),
    sy = mix(a.y, b.y, g),
    sd = mix(a.d, b.d, g),
    D = tall ? 9.5 : 13,
    near = V(lag.x + 1.6, lag.y + 1.4, lag.z + D);
  P.set(sx + (tall ? 0 : u < 1 ? -3.6 * (1 - f) : 0), sy + (tall ? 0 : u < 1 ? -3 * (1 - f) : 0), sd).lerp(
    near,
    ride,
  );
  A.set(sx, sy, 0).lerp(lag, ride);
  w.focus = P.distanceTo(A) * mix(1, 0.99, ride);
  w.close = ride;
  w.at = tau;
  plan.sway = 0.5 * ride;
  const reach = mix(i === 0 && f < 0.5 ? (tall ? 24 : 27) : 20, 12, ride);
  if (Math.abs((w.reach || 0) - reach) > 3) w.reach = Math.round(reach);
}

/* ---------- the machine turning ---------- */
const len = (w, t) => {
  const tr = w.M.track,
    n = Math.floor(t / tr.T),
    x = (t - n * tr.T) / STEP,
    i = Math.min(tr.n - 1, x | 0),
    k = x - i,
    a = tr.a,
    s = a[i * 7 + 6],
    e = i + 1 < tr.n ? a[(i + 1) * 7 + 6] : a[(tr.n - 1) * 7 + 6];
  return n * a[(tr.n - 1) * 7 + 6] + s + (e - s) * k;
};
const when = (w, s) => {
  const tr = w.M.track,
    a = tr.a,
    all = a[(tr.n - 1) * 7 + 6],
    n = Math.floor(s / all);
  s -= n * all;
  let lo = 0,
    hi = tr.n - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (a[m * 7 + 6] <= s) lo = m;
    else hi = m;
  }
  const d = a[hi * 7 + 6] - a[lo * 7 + 6] || 1;
  return n * tr.T + (lo + clamp((s - a[lo * 7 + 6]) / d)) * STEP;
};
function run(w, dt) {
  const T0 = w.M.track.T,
    last = w.lastTau ?? w.at,
    d = w.riding || w.band || w.still ? 0 : w.at - last;
  w.lastTau = w.at;
  let go = dt;
  if (Math.abs(d) < 1.6 && (d > dt || d < -dt * 0.3)) go = d;
  w.rate = mix(w.rate ?? 1, go / Math.max(dt, 1e-3), 0.25);
  w.clock += (w.halt > 0 ? 0 : 1) * (w.still ? dt : w.rate * dt);
  w.halt = Math.max(0, (w.halt || 0) - dt);
  if (w.riding) {
    w.rideT = (w.clock + w.ridden * GAP - w.lag[w.ridden]) % T0;
  }
  // queues: nobody rolls through the marble in front, or through a closed gate
  const n = w.count,
    lag = w.lag,
    stop = Object.values(w.jams).filter((j) => j.on);
  let ahead = Infinity;
  const eased = dt * (w.halt > 0 ? 0 : 1);
  let any = stop.length;
  for (let k = 0; k < n; k++)
    if (lag[k] > 0) {
      any = 1;
      lag[k] = Math.max(0, lag[k] - eased * (0.9 + lag[k] * 0.22));
    }
  if (any) {
    ahead = Infinity;
    for (let k = 2 * n - 1; k >= 0; k--) {
      const m = k % n,
        base = w.clock + k * GAP;
      let t = base - lag[m],
        s = -1;
      for (const j of stop) {
        const b = j.t + Math.floor(base / T0) * T0;
        for (const g of [b, b - T0])
          if (t > g && t < g + 0.5 && (j.passed ? !j.passed[m] : 1)) {
            t = g;
            s = 0;
          }
      }
      s = len(w, t);
      if (s > ahead) {
        s = ahead;
        t = when(w, s);
      }
      if (base - t > lag[m] + 1e-4) lag[m] = Math.min(base - t, 60);
      ahead = s - R * 2.03;
    }
  }
  machine(w);
  w.loose.step(w.still ? Math.min(dt, 0.05) : dt, w);
  let c = w.count;
  w.loose.draw(w.balls, c);
  w.balls.instanceMatrix.needsUpdate = true;
}
function machine(w) {
  const tr = w.M.track,
    L = S.uL.value,
    r2 = Math.sqrt(R * R - GAUGE * GAUGE * 0.55),
    lift = tr.marks.lift,
    cz = WALL + 0.04;

  for (let k = 0; k < w.count; k++) {
    const t = w.clock + k * GAP - w.lag[k];
    tr.at(t, O);
    tr.at(t + 0.02, O2);
    const m = O.i * STEP;
    if (w.gone[k] && m > lift && m < lift + 1) w.gone[k] = 0;
    X.set(O2.x - O.x, O2.y - O.y, O2.z - O.z);
    if (X.lengthSq() < 1e-8) X.set(1, 0, 0);
    X.normalize();
    Z.set(O.nx, O.ny, O.nz);
    Y.copy(Z).cross(X).normalize();
    Z.crossVectors(X, Y);
    B.makeBasis(X, Y, Z);
    Q.setFromRotationMatrix(B)
      .multiply(QR.setFromAxisAngle(AY, (tr.a[O.i * 7 + 6] / r2) % TAU))
      .multiply(w.turn[k]);
    const s = w.gone[k] ? 1e-4 : R;
    M4.compose(V3.set(O.x, O.y, O.z), Q, SC.set(s, s, s));
    w.balls.setMatrixAt(k, M4);
    w.pos[k * 3] = O.x;
    w.pos[k * 3 + 1] = O.y;
    w.pos[k * 3 + 2] = O.z;
    const e = (O.z - cz) / Math.max(0.2, L.z),
      f = w.gone[k] ? 0 : 0.5 + 0.06 * e;
    M4.makeScale(f, f / Math.max(0.5, L.z), 1).setPosition(O.x - L.x * e, O.y - L.y * e, cz);
    w.caustic.setMatrixAt(k, M4);
  }
  w.caustic.instanceMatrix.needsUpdate = true;
  w.balls.instanceMatrix.needsUpdate = true;
}
const QR = new T.Quaternion(),
  AY = V(0, 1, 0),
  V3 = V(),
  SC = V();

/* ---------- signs: the words are HTML, and the page lays them on boards in the room ---------- */
const PLATE = {
  cream: ['#efe6d0', '#b8372a'],
  orange: [BRAND.orange, BRAND.ink],
  ice: [ICE, NAVY],
  black: ['#14181b', '#d9a441'],
  wood: null,
};
function signs(w) {
  const m = painted({ coat: 1, frag: '' }),
    list = (w.signs = [...document.querySelectorAll('.sign')].map((el) => ({
      el,
      k: +el.dataset.at,
      kind: el.dataset.plate,
      spot: el.dataset.spot,
    })));
  w.board = m;
  const brassy = (w.brassy = painted({}));
  w.fitSigns = () => {
    for (const s of list) {
      const f = frameOf(w, s.k),
        z = BACK - 0.75,
        p = place(w, s, f, z);
      s.off = false;
      s.el.style.transform = 'none';
      s.w = s.el.offsetWidth;
      s.h = s.el.offsetHeight;
      const k = p.scale || 1 / f.ppu(p.z);
      s.W = s.w * k;
      s.H = s.h * k;
      if (p.fitH) {
        s.pad = (p.fitH - s.H) / 2;
      }
      s.p = p;
      const up = s.spot === 'hung' && list[list.indexOf(s) - 1];
      if (up) p.y = up.y - up.H / 2 - (f.tall ? 0.75 : 1.05);
      s.x = p.x + (p.ax ?? 0) * s.W;
      s.y = p.y + (p.ay ?? 0) * s.H;
      s.z = p.z;
      s.s = k;
      if (s.kind === 'none') continue;
      if (s.mesh) {
        s.mesh.geometry.dispose();
        w.scene.remove(s.mesh);
      }
      const c = PLATE[s.kind],
        W = s.W,
        H = s.H,
        g = [
          at(paint(box(W + 0.5, H + 0.5, 0.16, 0.07), c[1], 0.3), 0, 0, -0.04),
          paint(at(box(W + 0.22, H + 0.22, 0.16, 0.07), 0, 0, 0.02), c[0], 0.34),
        ];
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ]) {
        g.push(
          at(
            paint(can(0.13, 0.15, 0.1, 14), '#e0a043', 0.25, 1),
            a * (W / 2 - 0.12),
            b * (H / 2 - 0.12),
            0.12,
            Math.PI / 2,
          ),
          at(
            paint(can(0.09, 0.09, 1.4, 8), '#e0a043', 0.25, 1),
            a * (W / 2 - 0.3),
            b * (H / 2 - 0.3),
            -0.75,
            Math.PI / 2,
          ),
        );
      }
      if (up)
        for (const e of [-1, 1])
          for (let i = 0; i < 5; i++)
            g.push(
              at(
                paint(ring(0.13, 0.035, 16, 6), '#e0a043', 0.25, 1),
                e * W * 0.36,
                H / 2 + 0.14 + i * 0.17,
                0.05,
                0,
                ((i % 2) * Math.PI) / 2,
              ),
            );
      s.mesh = mesh(join(g), m);
      s.mesh.position.set(s.x, s.y, s.z - 0.1);
      w.scene.add(s.mesh);
      s.box ||= (() => {
        const b = [];
        w.boxes.push(b);
        return b;
      })();
      s.box.splice(
        0,
        6,
        s.x - W / 2 - 0.3,
        s.y - H / 2 - 0.3,
        s.z - 0.3,
        s.x + W / 2 + 0.3,
        s.y + H / 2 + 0.3,
        s.z + 0.08,
      );
    }
  };
  w.fitSigns();
  let ww = 0,
    hh = 0;
  const clip = new T.Matrix4();
  w.pre.push(() => {
    const cam = w.cam;
    cam.clearViewOffset();
    cam.updateMatrixWorld();
    if (ww !== w.W || hh !== w.H) {
      ww = w.W;
      hh = w.H;
      w.fitSigns();
    }
    clip.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    const e = clip.elements,
      W = w.W / 2,
      H = w.H / 2;
    for (const s of list) {
      const x0 = s.x - s.W / 2,
        y0 = s.y + s.H / 2,
        z = s.z,
        k = s.s,
        row = (i) => [e[i] * k, -e[i + 4] * k, e[i] * x0 + e[i + 4] * y0 + e[i + 8] * z + e[i + 12]],
        r0 = row(0),
        r1 = row(1),
        r3 = row(3),
        rx = r3.map((v, i) => (r0[i] + v) * W),
        ry = r3.map((v, i) => (v - r1[i]) * H),
        d = r3[2],
        cy = ry[2] / d;
      if (d < 0.5 || cy > w.H * 1.4 || (ry[2] + ry[1] * s.h) / (d + r3[1] * s.h) < -w.H * 0.4) {
        if (!s.off) {
          s.off = true;
          s.el.style.transform = 'translate(-200vw,0)';
        }
        continue;
      }
      s.off = false;
      const f = (v) => +(v / d).toFixed(7);
      s.el.style.transform = `matrix3d(${f(rx[0])},${f(ry[0])},0,${f(r3[0])},${f(rx[1])},${f(ry[1])},0,${f(r3[1])},0,0,1,0,${f(rx[2])},${f(ry[2])},0,1)`;
    }
  });
}
function place(w, s, f, z) {
  const M = w.M,
    k = s.k,
    c = M.C[k],
    tall = f.tall;
  if (s.spot?.startsWith('bar')) {
    const b = M.bars[+s.spot.slice(3)];
    return {
      x: b.x,
      y: b.y,
      z: 0.2 + b.d / 2 + 0.02,
      scale: Math.min(
        (b.w - (M.narrow ? 2.4 : 3)) / Math.max(1, s.el.offsetWidth),
        (b.h - 0.2) / Math.max(1, s.el.offsetHeight),
        1 / f.ppu(0.2 + b.d / 2),
      ),
    };
  }
  if (!k)
    return tall
      ? { x: 0, y: M.bottom - 3.2, z, ay: -0.5 }
      : { x: M.left + 0.4, y: M.bottom + M.H - 0.2, z, ax: 0.5, ay: -0.5 };
  if (tall)
    return {
      x: k === 2 ? 0.55 : 0,
      y: k === 2 ? c[1] - 6.5 : k === 4 ? c[1] - 11.4 : c[1] - 7.4 - (k === 1 ? 0.8 : 0),
      z,
      ay: -0.5,
    };
  const side = c[0] > 0 ? -1 : 1;
  return k === 2
    ? { x: side * 7.1, y: c[1] + 6.3, z, ay: -0.5 }
    : { x: side * (k === 4 ? 8.2 : 7.1), y: c[1] + (k === 4 ? 3.6 : 0), z };
}

/* ---------- the stations ---------- */
const letter = (c, bg, ink) =>
  drawn(256, 256, (x, w) => {
    x.fillStyle = bg;
    x.fillRect(0, 0, w, w);
    x.fillStyle = ink;
    x.font = font(196);
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.lineJoin = 'round';
    x.strokeStyle = ink;
    x.lineWidth = 7;
    x.fillText(c, w / 2, w * 0.54);
    x.strokeText(c, w / 2, w * 0.54);
  });
function* stations(w, put, solid, { walnut, walnutV, slab, brass, steel }) {
  const M = w.M,
    tr = M.track,
    scene = w.scene,
    acts = (w.acts = []),
    hear = [];
  w.hear = hear;
  const glossy = painted({ coat: 1 }),
    rod = (a, b, r = 0.07, m = brass) => {
      X.set(...b).sub(V3.set(...a));
      const L = X.length(),
        g = can(r, r, L, 8);
      g.translate(0, L / 2, 0);
      const k = put(g, m);
      k.position.set(...a);
      k.quaternion.setFromUnitVectors(AY, X.normalize());
      return k;
    };
  /* the gate by the first letter: a brass lever */
  {
    const g = (w.gate = new T.Group()),
      q = tr.wires[0].q,
      i = q.findIndex((p) => p[1] < M.H * 0.82 && p[0] > M.left - 0.3),
      p = q[Math.max(i, 1)];
    g.position.set(p[0], p[1], 0.1);
    const arm = (w.gateArm = new T.Group());
    arm.add(
      mesh(at(can(0.09, 0.09, 2.4, 10), -1.2, 0, 0.3, 0, 0, Math.PI / 2), brass),
      mesh(
        at(ball(0.3, 20, 14), -2.5, 0, 0.3),
        new T.MeshPhysicalMaterial({ color: '#b01e14', roughness: 0.2, clearcoat: 1 }),
      ),
      mesh(at(box(0.16, 0.7, 0.6, 0.05), 0.02, 0, 0.1), brass),
    );
    g.add(arm, mesh(at(can(0.2, 0.2, 0.5, 16), -0.75, 0, 0.1, Math.PI / 2), steel));
    scene.add(g);
    const t =
      tr.P.findIndex((a, k) => k > 60 && a[1] < p[1] + 0.1 && a[0] > M.left - 0.4 && a[2] > -0.6) * STEP;
    w.jams.gate = { t: t - 0.05, on: false };
    let a = 0;
    acts.push((dt) => {
      a += ((w.jams.gate.on ? 0 : 0.9) - a) * Math.min(1, dt * 14);
      arm.rotation.z = -a;
    });
  }
  /* 1: the post */
  {
    const { x, y, z, rad } = M.post,
      g = turn(
        [
          [0, -7.6],
          [1.5, -7.6],
          [1.6, -7.2],
          [1.15, -6.9],
          [0.85, -6.2],
          [1.05, -5.7],
          [1.05, -5.4],
          [0.72, -5],
          [0.66, 0],
          [0.72, 5],
          [1, 5.6],
          [1, 5.9],
          [0.7, 6.2],
          [0.9, 6.8],
          [0.55, 7.4],
          [0.62, 7.8],
          [0.3, 8.2],
          [0, 8.3],
        ],
        48,
      );
    put(at(g, x, y, z), walnutV);
    for (const [h, s] of [
      [-5.55, 1.1],
      [5.75, 1.05],
      [-2.6, 0.75],
      [2.6, 0.75],
    ])
      put(at(ring(s, 0.08, 40, 8), x, y + h, z, Math.PI / 2), brass);
    for (let i = 0; i < 20; i++) {
      const t = (i / 4) * TAU + Math.PI + 0.4,
        k = i / 20,
        h = y + 6.2 - 11.2 * (k + 0.4 / TAU / 5) - 0.34;
      rod([x, h, z], [x + Math.cos(t) * (rad - 0.1), h, z + Math.sin(t) * (rad - 0.1)], 0.055);
    }
    put(at(ball(0.55, 32, 20), x, y + 8.7, z), brass);
    for (const h of [-7.2, 7.1]) put(at(box(2.6, 0.5, 3.6, 0.08), x, y + h, WALL + 1.8), walnut);
    solid(x, y, z, 1.4, 15, 1.4);
  }
  yield;
  /* 2: the loop, and the bomb */
  yield* bombAt(w, put, rod, { walnut, brass, steel }, acts, hear);
  /* and in the same workshop: bells under the slope, and the word the bomb changes */
  {
    const wide = !M.narrow,
      s = M.tiles.s,
      C = [M.tiles.x, M.tiles.y],
      n = 13,
      bells = [],
      t0 = tr.marks.bells,
      w0 = tr.wires[3];
    const run = w0.q
      .map((p, i) => [p, i])
      .filter(([p]) => p[1] > M.tiles.yb - 1 && Math.abs(p[0] - M.C[2][0]) < 5.1);
    const scale = [523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349.3, 2637];
    const tubes = new Many(can(0.24, 0.24, 1, 18, false), brass, n),
      caps = new Many(ball(0.245, 16, 10), brass, n * 2);
    for (let i = 0; i < n; i++) {
      const p = run[Math.round(((i + 0.5) / n) * (run.length - 1))];
      const L = (wide ? 2.5 : 2.1) - i * 0.1;
      bells.push({ x: p[0][0], y: p[0][1] - 0.62, L, a: 0, f: scale[i] });
      const time =
        tr.P.findIndex(
          (a, k) => k > t0 / STEP && Math.abs(a[0] - p[0][0]) < 0.12 && Math.abs(a[1] - p[0][1]) < 0.1,
        ) * STEP;
      hear.push({
        t: time,
        f: () => {
          bells[i].a = 1;
          w.sound?.ring(scale[i], 0.13, 1.6, undefined, p[0][0] / 14);
        },
      });
    }
    scene.add(tubes.mesh, caps.mesh);
    const bar = [bells[0], bells[n - 1]];
    rod([bar[0].x, bar[0].y + 0.15, -1.1], [bar[1].x, bar[1].y + 0.15, -1.1], 0.08);
    rod([bar[0].x, bar[0].y + 0.15, -0.1], [bar[1].x, bar[1].y + 0.15, -0.1], 0.05);
    const set = () =>
      bells.forEach((b, i) => {
        const q = Math.sin(w.t * 23 + i) * 0.05 * b.a;
        tubes.put(b.x + q * b.L, b.y - b.L / 2, -0.6, 0, 0, q, 1, b.L, 1, i);
        caps.put(b.x, b.y, -0.6, 0, 0, 0, 1, 0.4, 1, i * 2);
        caps.put(b.x + q * b.L * 2, b.y - b.L, -0.6, 0, 0, 0, 1, 0.3, 1, i * 2 + 1);
      });
    acts.push((dt) => {
      for (const b of bells) b.a *= Math.exp(-dt * 2.2);
      set();
      tubes.done();
      caps.done();
    });
    set();
    yield;
    const ts = [],
      yT = C[1],
      g = box(2.05, 2.05, 0.62, 0.3, 4),
      uv = g.attributes.uv,
      ps = g.attributes.position;
    for (let i = 0; i < ps.count; i++) uv.setXY(i, ps.getX(i) / 2.05 + 0.5, ps.getY(i) / 2.05 + 0.5);
    const mid = (tiles.length - 1) / 2,
      room = Math.min(2.3, 11.5 / Math.max(1, tiles.length)); // five of them at full size, or more of them smaller
    tiles.forEach(({ letter: c, i, late }) => {
      const m = new T.MeshPhysicalMaterial({
          map: letter(c, late ? GOLD : '#fbf8f0', NAVY),
          roughness: 0.32,
          clearcoat: 1,
          clearcoatRoughness: 0.08,
        }),
        k = new T.Group(),
        o = mesh(g, m);
      o.position.y = -1.2;
      k.position.set(C[0] + (i - mid) * room, yT + 1.2, -0.75);
      k.scale.setScalar(room / 2.3);
      k.add(o, mesh(at(can(0.07, 0.07, 1, 8), 0, 0, 0, 0, 0, Math.PI / 2), brass));
      scene.add(k);
      ts.push({ k, a: 0, v: 0, i, late, wait: 0.12 + (i - before.length) * 0.4, x: i - mid });
    });
    rod([C[0] - 6, yT + 1.2, -0.75], [C[0] + 6, yT + 1.2, -0.75], 0.06);
    rod([C[0] - 6, yT + 1.2, -0.75], [C[0] - 6, yT + 1.2, WALL], 0.08);
    rod([C[0] + 6, yT + 1.2, -0.75], [C[0] + 6, yT + 1.2, WALL], 0.08);
    // the bang shakes every letter and knocks two more down off their hooks. The next bomb landing on the rail flips them up again
    const fz = fizz();
    fz.g.position.set(C[0] - s * 4.95, yT + 1.27, -0.9);
    fz.g.scale.setScalar(0.5);
    scene.add(fz.g);
    let left = 0,
      gone = 9;
    w.knock = () => {
      left = 9;
      gone = 0;
      for (const t of ts) t.v += 9 + 5 * Math.random();
    };
    w.unhook = () => {
      if (left < 7) left = 0;
    };
    w.serve = () => {
      if (left > 0) left = 0;
      else {
        left = 6;
        gone = 0;
      }
    };
    acts.push((dt) => {
      left -= dt;
      gone += dt;
      const back = w.back > 0,
        fl = w.float > 0;
      for (const t of ts) {
        const on = !t.late || (left > 0 && gone > t.wait) || (w.still && !w.pinned),
          want = on ? (fl ? 0.5 + 0.2 * Math.sin(w.t * 2 + t.i) : 0) : 1.56;
        if (on && t.was === false) w.sound?.wood(300 + t.i * 40, 0.3);
        t.was = on;
        t.v += (-(t.a - want) * 60 - t.v * (want ? 9 : 4.6)) * dt;
        t.a += t.v * dt;
        t.k.rotation.x = t.a;
        t.x += ((back ? mid - t.i : t.i - mid) - t.x) * Math.min(1, dt * 5);
        t.k.position.x = C[0] + t.x * room;
        t.k.position.z = -0.75 + (back && Math.abs(t.x % 1) > 0.02 ? 0.3 * (t.i % 2) : 0);
      }
      fz.move(w.t, left > 0 && gone > 0.7 && gone < 5 ? 1 : 0, dt);
    });
    acts.at(-1)(0.05);
    w.fizz = fz;
  }
  yield;
  /* 3: the wheel */
  {
    const { x, y, rad, cups, w: om, a0, t0 } = M.wheel,
      g = new T.Group();
    g.position.set(x, y, 0);
    const rim = [];
    for (const z of [-0.42, 0.9]) rim.push(at(ring(rad - 0.55, 0.11, 90, 10), 0, 0, z));
    g.add(mesh(join(rim), brass));
    const sp = new Many(at(box(0.34, rad * 2 - 1.1, 0.22, 0.06), 0, 0, 0), walnutV, 9);
    for (let i = 0; i < 9; i++) sp.put(0, 0, i % 2 ? 0.1 : 0.3, 0, 0, (i / 9) * Math.PI);
    g.add(
      sp.done().mesh,
      mesh(
        at(
          turn(
            [
              [0, -0.9],
              [1.1, -0.9],
              [1.2, -0.7],
              [1.05, 0.3],
              [0.7, 0.8],
              [0.5, 1.3],
              [0.2, 1.45],
              [0, 1.45],
            ],
            36,
          ),
          0,
          0,
          0.1,
          Math.PI / 2,
        ),
        brass,
      ),
    );
    const cup = new Many(
        turn(
          [
            [0.0, -0.44],
            [0.24, -0.4],
            [0.4, -0.22],
            [0.46, 0.02],
            [0.42, 0.02],
            [0.36, -0.2],
            [0.2, -0.36],
            [0, -0.38],
          ],
          22,
        ),
        brass,
        cups,
      ),
      arms = new Many(can(0.05, 0.05, 0.9, 8), steel, cups);
    g.add(cup.mesh, arms.mesh);
    scene.add(g);
    rod([x, y, 0], [x, y, WALL], 0.22, steel);
    acts.push(() => {
      const ph = a0 - om * ((w.clock - t0) % GAP),
        roll = -om * w.clock;
      for (const o of g.children) if (o !== cup.mesh && o !== arms.mesh) o.rotation.z = roll;
      for (let i = 0; i < cups; i++) {
        const a = ph + (i / cups) * TAU,
          cx = Math.cos(a) * rad,
          cy = Math.sin(a) * rad,
          tip = Math.cos(a) > 0 && Math.sin(a) < -0.85 ? -0.9 : 0;
        cup.put(cx, cy - 0.02, 0.25, 0, 0, tip, 1, 1, 1, i);
        arms.put(
          Math.cos(a) * (rad - 0.45),
          Math.sin(a) * (rad - 0.45),
          0.25,
          0,
          0,
          a + Math.PI / 2,
          1,
          1,
          1,
          i,
        );
      }
      cup.done();
      arms.done();
    });
    acts.at(-1)();
    hear.push({ t: t0, f: () => w.sound?.wood(180 + Math.random() * 40, 0.16) });
  }
  yield;
  /* 4: five beams */
  {
    for (const [i, b] of M.bars.entries()) {
      put(at(box(b.w, b.h, b.d, 0.1, 3), b.x, b.y, 0.2), slab);
      solid(b.x, b.y, 0.2, b.w, b.h, b.d);
      for (const s of [-1, 1]) {
        put(at(box(0.5, b.h + 0.3, b.d + 0.16, 0.05), b.x + s * (b.w / 2 - 0.9), b.y, 0.2), brass);
        rod([b.x + s * (b.w / 2 - 0.9), b.y, -0.7], [b.x + s * (b.w / 2 - 0.9), b.y, WALL], 0.16, steel);
      }
      hear.push({ t: M.hits[i], f: () => w.sound?.wood([262, 294, 330, 392, 440][i], 0.3) });
    }
  }
  yield;
  /* 5: a funnel of bent wire, the bench, and the lift */
  {
    const { x, y, z, R0, R1, prof } = M.funnel,
      rings = [],
      ribs = [];
    for (let i = 0; i <= 12; i++) {
      const q = mix(R0 + 0.25, R1, Math.pow(i / 12, 0.7));
      rings.push(at(ring(q, i ? 0.045 : 0.13, 80, 7), x, y + prof(q) - 0.06, z, Math.PI / 2));
    }
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * TAU,
        p = [];
      for (let j = 0; j <= 14; j++) {
        const q = mix(R0 + 0.25, R1, Math.pow(j / 14, 0.7));
        p.push(V(x + Math.cos(a) * q, y + prof(q) - 0.1, z + Math.sin(a) * q));
      }
      ribs.push(pipe(p, 0.035, 5, 18));
    }
    put(join(rings), brass);
    put(join(ribs), steel);
    const by = narrowBench(M);
    w.bench = by;
    put(at(box(64, 1, 9, 0.12), 0, by, WALL + 4.4), walnut);
    solid(0, by, WALL + 4.4, 64, 1, 9);
    for (const s of [-1, 1])
      rod(
        [x + s * (R0 + 0.2), y + prof(R0) - 0.1, z],
        [x + s * (R0 + 0.2), y + prof(R0) - 0.1, WALL],
        0.14,
        brass,
      );
  }
  {
    const L = M.lift,
      H = L.y1 - L.y0,
      sp = L.v * GAP,
      n = Math.ceil(H / sp) + 1;
    put(at(box(2.4, H + 5, 0.5, 0.1), L.x, (L.y0 + L.y1) / 2, WALL + 0.4), walnutV);
    const belt = [];
    for (const s of [-1, 1])
      belt.push(at(box(0.12, H + 2, 0.3, 0.03), L.x + s * 0.75, (L.y0 + L.y1) / 2, L.z - 0.5));
    put(join(belt), brass);
    const cup = new Many(
      join([
        at(
          turn(
            [
              [0, -0.42],
              [0.3, -0.38],
              [0.47, -0.1],
              [0.5, 0.06],
              [0.44, 0.06],
              [0.4, -0.1],
              [0.25, -0.32],
              [0, -0.34],
            ],
            20,
          ),
        ),
        at(box(1.4, 0.14, 0.2, 0.03), 0, -0.2, -0.5),
      ]),
      brass,
      n,
    );
    scene.add(cup.mesh);
    const pul = [];
    for (const h of [L.y0 - 1.2, L.y1 + 1]) {
      const p = put(
        at(
          turn(
            [
              [0, -0.3],
              [1, -0.3],
              [1.05, -0.2],
              [0.9, 0],
              [1.05, 0.2],
              [1, 0.3],
              [0, 0.3],
            ],
            36,
          ),
          0,
          0,
          0,
          Math.PI / 2,
        ),
        brass,
      );
      p.position.set(L.x, h, L.z - 0.6);
      pul.push(p);
    }
    acts.push(() => {
      const ph = (((w.clock - L.t0) % GAP) + GAP) % GAP;
      for (let i = 0; i < n; i++)
        cup.put(L.x, Math.min(L.y1 + 0.6, L.y0 + (i * GAP + ph) * L.v), L.z, 0, 0, 0, 1, 1, 1, i);
      cup.done();
      for (const p of pul) p.rotation.z = -w.clock * 5;
    });
    acts.at(-1)();
  }
  yield;
  workshop(w, put, solid, { walnut, walnutV, brass, steel, glossy });
  let last = w.clock;
  acts.push(() => {
    const a = last,
      b = w.clock;
    last = b;
    if (b <= a || b - a > 1) return;
    for (const h of hear) {
      const p = (a - h.t) / GAP,
        q = (b - h.t) / GAP;
      if (
        Math.floor(p) !== Math.floor(q) &&
        Math.abs((h.y ?? tr.P[Math.min(tr.n - 1, Math.max(0, (h.t / STEP) | 0))][1]) - w.A.y) < 14
      ) {
        const k = ((-Math.floor(q) % w.count) + w.count) % w.count;
        if (!w.gone[k] && w.lag[k] < 0.05) h.f();
      }
    }
  });
}
const smoke = () =>
  new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: S,
    vertexShader:
      'varying vec2 q;varying vec3 k;void main(){q=position.xy/1.3;mat3 m=mat3(instanceMatrix);k=vec3(length(m[2]),instanceMatrix[3].xy);float c=m[0].x/length(m[0]),s=m[0].y/length(m[0]);q=mat2(c,s,-s,c)*q;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 q;varying vec3 k;uniform vec3 uL,uLC;uniform float uLamp;float h(vec2 p){return fract(sin(dot(floor(p),vec2(12.99,78.23)))*43758.5);}float n(vec2 p){vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(p),h(p+vec2(1,0)),f.x),mix(h(p+vec2(0,1)),h(p+1.),f.x),f.y);}float b(vec2 p){return n(p)*.5+n(p*2.1+7.)*.27+n(p*4.3+3.)*.15+n(p*9.)*.08;}
void main(){vec2 u=q*1.7+k.yz*.7+k.x*2.;float d=b(u),e=b(u+uL.xy*.35),r=length(q),a=smoothstep(.95,.25,r+(d-.5)*1.1)*pow(k.x,.7);vec3 c=uLC*(.16+.5*clamp(.45+(d-e)*2.6+dot(q,uL.xy)*.35,0.,1.))+vec3(.12,.08,.05);c+=vec3(9.,3.,.6)*pow(k.x,7.)*(1.-r);gl_FragColor=vec4(c*.62,a*.8);}`,
  });
function* bombAt(w, put, rod, { walnut, brass, steel }, acts, hear) {
  const M = w.M,
    tr = M.track,
    L = M.loop,
    b = bomb({ fine: 1.2 }),
    g = new T.Group(),
    black = new T.MeshPhysicalMaterial({
      color: '#0c0d10',
      roughness: 0.16,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
    }),
    ivory = new T.MeshPhysicalMaterial({
      color: BRAND.ivory,
      roughness: 0.4,
      emissive: BRAND.ivory,
      emissiveIntensity: 0.15,
    }),
    star = mesh(b.star.translate(-b.end.x, -b.end.y, 0), ivory),
    spin = new T.Group();
  spin.position.copy(b.end);
  spin.add(star);
  g.add(
    mesh(b.body, black),
    mesh(b.cap, black),
    mesh(b.fuse, new T.MeshPhysicalMaterial({ color: '#b98a4e', roughness: 0.8 })),
    mesh(b.crack, ivory),
    spin,
  );
  const body = new T.Group();
  body.add(g);
  w.scene.add(body);
  w.bomb = body;
  // the mark, big, behind the loop: an orange disc in an ivory ring
  const disc = painted({ coat: 1 });
  put(
    at(paint(can(L.r - 0.75, L.r - 0.75, 0.2, 72), BRAND.orange, 0.3), L.x, L.y, WALL + 1.2, Math.PI / 2),
    disc,
  );
  put(at(paint(ring(L.r - 0.72, 0.16, 90, 12), BRAND.ivory, 0.3), L.x, L.y, WALL + 1.3), disc);
  rod([L.x, L.y, WALL], [L.x, L.y, WALL + 1.2], 0.3, steel);
  yield;
  const n = 90,
    sm = (w.puffs = new Many(new T.PlaneGeometry(2.6, 2.6), smoke(), n, { shadow: false })),
    ps = [];
  w.scene.add(sm.mesh);
  const sk = new Many(
      at(box(0.05, 0.05, 0.5), 0, 0, 0),
      new T.MeshBasicMaterial({ color: new T.Color(9, 4.2, 1) }),
      80,
      { shadow: false },
    ),
    sps = [];
  w.scene.add(sk.mesh);
  const fire = new T.PointLight('#ff9040', 0, 26, 1.8);
  w.scene.add(fire);
  const i0 = tr.P.findIndex(
      (p, i) => i > tr.marks.loop0 / STEP && p[1] < L.y - L.r + 1.1 && Math.abs(p[0] - L.x) > 2.4,
    ),
    T0 = i0 * STEP,
    jam = (w.jams.bomb = { t: T0 - 0.06, on: false }),
    seat = tr.P[i0],
    home = V(L.x, L.y + 0.1, -0.6),
    J = V(...seat).add(V(0, 0.5, 0.1)),
    rr = w.rand;
  const r0 = 1.05;
  let c = w.still ? 3 : 0,
    turnN = 0,
    lit = false,
    end = V();
  w.light1 = fire;
  w.bombClock = () => c;
  w.spark = () => {
    if (c < 5) c = 5;
  };
  const burst = (p, k) => {
    for (let i = 0; i < 46; i++) {
      const a = rr() * TAU,
        e = rr() * 2 - 0.7,
        v = 3 + rr() * 9;
      ps.push({
        x: p.x,
        y: p.y,
        z: p.z,
        vx: Math.cos(a) * v,
        vy: e * v * 0.6,
        vz: Math.sin(a) * v * 0.3,
        a: 0,
        l: 1.4 + rr() * 2,
        r: 0.7 + rr() * 1.1,
      });
    }
    for (let i = 0; i < 40; i++) spark(p, 18);
  };
  const spark = (p, v) =>
    sps.push({
      x: p.x,
      y: p.y,
      z: p.z,
      vx: (rr() - 0.5) * v,
      vy: (rr() - 0.3) * v,
      vz: (rr() - 0.4) * v * 0.6,
      a: 0,
      l: 0.25 + rr() * 0.5,
    });
  const blow = () => {
    const p = body.position;
    burst(p);
    w.shake = 1.2;
    w.sound?.bang();
    w.flash = 1;
    w.knock?.();
    const kind = turnN++ % 3;
    let k = 0;
    for (let i = 0; i < w.count; i++) {
      X.set(w.pos[i * 3], w.pos[i * 3 + 1], w.pos[i * 3 + 2]);
      const d = X.distanceTo(p);
      if (d < 5.2 && !w.gone[i] && k < 40) {
        k++;
        w.gone[i] = 1;
        X.sub(p).normalize();
        w.loose.add(
          w.pos[i * 3],
          w.pos[i * 3 + 1],
          w.pos[i * 3 + 2],
          X.x * 15 + rr() * 3,
          X.y * 13 + 7,
          X.z * 5 + 2,
        );
      }
    }
    if (kind === 1) {
      w.loose.pull = 9;
      w.float = 5;
    }
    if (kind === 2) w.back = 4;
  };
  // it waits in the middle of the loop, drops on the rail, holds everybody up, and goes off. Then another one arrives
  acts.push((dt) => {
    const near = Math.abs(w.A.y - L.y) < 26;
    if (near || c > 5) c += dt;
    if (w.float > 0 && (w.float -= dt) <= 0) w.loose.pull = -26;
    if (w.back > 0) {
      w.back -= dt;
      w.clock -= dt * 2.4;
    }
    const p = body.position;
    let s = r0;
    if (c < 4.6) {
      p.copy(home);
      s = r0 * smooth(0, 0.5, c);
      body.rotation.set(0, Math.sin(w.t * 1.3) * 0.25, Math.sin(w.t * 1.7) * 0.08);
    } else if (c < 5.4) {
      const k = clamp((c - 4.6) / 0.8);
      p.lerpVectors(home, J, k);
      p.y += Math.sin(k * Math.PI) * 1.6;
      body.rotation.z = -k * TAU;
      if (k > 0.9 && !jam.on) {
        jam.on = true;
        w.sound?.wood(120, 0.5);
        w.unhook?.();
      }
    } else if (c < 12) {
      p.copy(J);
      const q = clamp((c - 7) / 5);
      p.x += Math.sin(w.t * 40) * 0.035 * q;
      s = r0 * (1 + 0.05 * q * Math.sin(w.t * 18));
      body.rotation.z = Math.sin(w.t * 2) * 0.06;
    } else if (!lit) {
      lit = true;
      blow();
      jam.on = false;
    } else {
      s = 1e-3;
      if (c > 14.5) {
        c = 0;
        lit = false;
      }
    }
    body.scale.setScalar(s);
    const burning = c > 5.4 && c < 12;
    spin.rotation.z += dt * (burning ? 9 : 0.5);
    spin.scale.setScalar(burning ? 1.25 + 0.3 * Math.sin(w.t * 31) : 1);
    ivory.emissiveIntensity = burning ? 3.4 : 0.12;
    spin.getWorldPosition(end);
    if (burning && s > 0.5) {
      if (rr() < 0.8) spark(end, 6);
      fire.position.copy(end);
      fire.intensity = 50 + 20 * Math.sin(w.t * 37);
    } else fire.intensity = Math.max(0, fire.intensity * Math.exp(-dt * 6));
    if (w.flash > 0) {
      fire.position.copy(p);
      fire.intensity = 2600 * w.flash;
      w.flash = Math.max(0, w.flash - dt * 5);
    }
    sm.clear();
    for (let i = ps.length - 1; i >= 0; i--) {
      const q = ps[i];
      q.a += dt;
      if (q.a > q.l) {
        ps.splice(i, 1);
        continue;
      }
      const d = Math.exp(-dt * 2.4);
      q.vx *= d;
      q.vy = q.vy * d + dt * 1.2;
      q.vz *= d;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.z = Math.max(WALL + 0.4, q.z + q.vz * dt);
      const k = q.a / q.l;
      const e = q.r * (0.5 + 1.9 * Math.pow(k, 0.5));
      sm.put(q.x, q.y, q.z + 1, 0, 0, q.l * 9 + k, e, e, Math.max(0.001, smooth(0, 0.06, k) * (1 - k)));
    }
    sm.done();
    sk.clear();
    for (let i = sps.length - 1; i >= 0; i--) {
      const q = sps[i];
      q.a += dt;
      if (q.a > q.l) {
        sps.splice(i, 1);
        continue;
      }
      q.vy -= 16 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.z += q.vz * dt;
      sk.aim(q.x, q.y, q.z, q.vx, q.vy, q.vz + 0.01, 1 - q.a / q.l);
    }
    sk.done();
  });
  acts.at(-1)(0.001);
  w.bombHit = (ray) => ray.distanceToPoint(body.position) < 1.6 && c < 12;
}
function fizz() {
  // Fizz, in painted wood
  const m = painted({ coat: 1 }),
    g = new T.Group(),
    blue = '#2c79c4',
    part = (...a) => {
      const k = mesh(join(a), m);
      g.add(k);
      return k;
    },
    egg = (c, x, y, z, a, b, d, rough = 0.35) =>
      at(paint(ball(1, 28, 20), c, rough), x, y, z, 0, 0, 0, [a, b, d]);
  part(
    egg(blue, 0, 1.25, 0, 1, 1.3, 0.9),
    egg('#f7f6ef', 0, 1.1, 0.22, 0.78, 1.05, 0.74),
    egg('#f7f6ef', -0.33, 1.95, 0.52, 0.33, 0.36, 0.3),
    egg('#f7f6ef', 0.33, 1.95, 0.52, 0.33, 0.36, 0.3),
    egg('#10243f', -0.28, 1.98, 0.78, 0.12, 0.15, 0.07, 0.1),
    egg('#10243f', 0.28, 1.98, 0.78, 0.12, 0.15, 0.07, 0.1),
    at(paint(new T.ConeGeometry(0.2, 0.5, 16), '#f0932b', 0.35), 0, 1.68, 0.95, Math.PI / 2),
    egg('#f0932b', -0.4, 0.05, 0.3, 0.36, 0.1, 0.5),
    egg('#f0932b', 0.4, 0.05, 0.3, 0.36, 0.1, 0.5),
  );
  const wing = (s) => {
      const k = new T.Group();
      k.position.set(s * 0.92, 1.65, 0);
      k.add(mesh(egg('#1f5d9e', s * 0.1, -0.5, 0, 0.16, 0.62, 0.38), m));
      g.add(k);
      return k;
    },
    L = wing(-1),
    Rr = wing(1),
    y0 = { v: null };
  return {
    g,
    move(t, joy) {
      y0.v ??= g.position.y;
      const f = joy ? 1.5 + Math.sin(t * 26) * 0.7 : 0.15 + 0.08 * Math.sin(t * 2);
      L.rotation.z = -f;
      Rr.rotation.z = f;
      g.position.y = y0.v + (joy ? Math.abs(Math.sin(t * 8)) * 0.55 : 0);
      g.rotation.y = Math.sin(t * 0.8) * 0.3 * (1 - joy);
      g.rotation.z = joy ? Math.sin(t * 8) * 0.08 : 0;
    },
  };
}
const narrowBench = (M) => (M.narrow ? M.C[5][1] - 24.5 : M.low - 4.4);
function workshop(w, put, solid, { walnut, walnutV, brass, steel, glossy }) {
  // things that live on the wall
  const M = w.M,
    tall = M.narrow,
    red = '#8e1f16';
  // a clock that is right
  {
    const y = tall ? M.H + 9 : M.C[4][1] - 3.6,
      x = tall ? 0 : -8.2,
      s = tall ? 2 : 2.9;
    {
      const g = new T.Group();
      g.position.set(x, y, WALL + 0.3);
      g.scale.setScalar(s);
      const face = drawn(512, 512, (c, W) => {
        c.fillStyle = '#f3ead3';
        c.fillRect(0, 0, W, W);
        c.translate(W / 2, W / 2);
        c.fillStyle = '#1b1712';
        for (let i = 0; i < 60; i++) {
          c.save();
          c.rotate((i / 60) * TAU);
          c.fillRect(i % 5 ? -2 : -6, -238, i % 5 ? 4 : 12, i % 5 ? 14 : 34);
          c.restore();
        }
      });
      g.add(
        mesh(
          at(new T.CircleGeometry(0.98, 64), 0, 0, 0.1),
          new T.MeshStandardMaterial({ map: face, roughness: 0.6 }),
        ),
        mesh(at(ring(1, 0.1, 72, 12), 0, 0, 0.1), brass),
      );
      const hand = (l, t) => {
          const k = new T.Group();
          k.add(mesh(paint(at(box(t, l, 0.03, 0.01), 0, l * 0.4, 0.16), '#1b1712', 0.5), glossy));
          g.add(k);
          return k;
        },
        h = hand(0.55, 0.07),
        m = hand(0.8, 0.045),
        sec = hand(0.85, 0.015);
      w.scene.add(g);
      w.acts.push(() => {
        const d = new Date(),
          S0 = w.still ? 0 : d.getSeconds(),
          mi = d.getMinutes() + S0 / 60;
        sec.rotation.z = (-S0 / 60) * TAU;
        m.rotation.z = (-mi / 60) * TAU;
        h.rotation.z = (-((d.getHours() % 12) + mi / 60) / 12) * TAU;
      });
    }
  }
  const by = w.bench,
    top = by + 0.5,
    put2 = (g, c, rough, metal) => paint(g, c, rough, metal); // on the bench: a lamp, a jar, a mallet, shavings
  {
    const x = tall ? 5 : 11,
      g = new T.Group();
    g.position.set(x, top, 1.4);
    g.add(
      mesh(
        join([
          put2(at(can(1.1, 1.2, 0.3, 40), 0, 0.15, 0), red, 0.3),
          put2(at(can(0.1, 0.1, 4.2, 10), -0.5, 2.2, 0, 0, 0, 0.24), '#d9a441', 0.25, 1),
          put2(at(can(0.1, 0.1, 3.2, 10), -2.43, 4.97, 0, 0, 0, 1.1), '#d9a441', 0.25, 1),
          put2(at(ball(0.2, 16, 12), -1, 4.24, 0), '#d9a441', 0.25, 1),
          put2(at(ball(0.2, 16, 12), -3.85, 5.69, 0), '#d9a441', 0.25, 1),
          at(
            put2(
              turn(
                [
                  [0.35, 1.1],
                  [0.5, 1.05],
                  [0.62, 0.5],
                  [1.35, -0.45],
                  [1.4, -0.5],
                  [1.3, -0.45],
                  [0.56, 0.45],
                  [0.3, 0.9],
                ],
                40,
              ),
              red,
              0.3,
            ),
            -4.1,
            4.62,
            0,
            0,
            0,
            -0.25,
          ),
        ]),
        glossy,
      ),
    );
    const bulb = mesh(
      at(ball(0.42, 20, 14), -4.2, 4.3, 0),
      new T.MeshBasicMaterial({ color: new T.Color(12, 7.5, 3.4) }),
      { cast: false },
    );
    g.add(bulb);
    w.scene.add(g);
    w.acts.push(() => {
      const k = w.light.moon[1];
      bulb.material.color.setRGB(12 * k, 7.5 * k, 3.4 * k);
      if (Math.abs(w.A.y - by) < 24) {
        w.lamp.position.set(x - 4.3, top + 3.5, 1.8);
        w.lamp.intensity = k * 330;
      }
    });
  }
  {
    const x = tall ? -5.6 : -10,
      g = [
        put2(at(box(2.2, 1.15, 1.3, 0.1), x, top + 0.6, 1.6, 0, 0.5), '#b98350', 0.5),
        put2(at(can(0.17, 0.2, 3.6, 12), x + 0.7, top + 1.35, 3, 0, 0, 1.2), '#c99b62', 0.5),
      ];
    put(join(g), glossy);
    const c = rng(5),
      curls = [];
    for (let i = 0; i < 26; i++) {
      const cx = (c() - 0.5) * (tall ? 14 : 30),
        cz = 1 + c() * 3.5;
      curls.push(
        at(
          paint(
            pipe(
              Array.from({ length: 12 }, (_, k) =>
                V(Math.cos(k * 0.8) * (0.28 - k * 0.012), k * 0.05, Math.sin(k * 0.8) * (0.28 - k * 0.012)),
              ),
              0.035,
              4,
              30,
            ),
            i % 2 ? '#d2a268' : '#8a5630',
            0.7,
          ),
          cx,
          top + 0.12,
          cz,
          c() * 3,
          c() * 6,
          0,
        ),
      );
    }
    put(join(curls), glossy);
  }
  if (!tall)
    for (const [x, y, k] of [
      [-11.5, M.C[2][1] + 8.6, 0],
      [10.6, M.C[3][1] - 6.6, 1],
      [-12.2, M.C[4][1] - 8, 2],
    ]) {
      const g =
        k === 0
          ? [
              paint(at(can(0.16, 0.2, 4.4, 12), x, y, WALL + 0.5, 0, 0, 0.1), '#b98350', 0.5),
              paint(at(box(2.2, 0.7, 0.7, 0.1), x - 0.2, y + 2.2, WALL + 0.5, 0, 0, 0.1), '#6d7378', 0.3, 1),
            ]
          : k === 1
            ? [
                paint(at(box(0.55, 4.6, 0.12, 0.02), x, y, WALL + 0.3), '#a9aeb2', 0.3, 1),
                paint(at(box(3.4, 0.55, 0.12, 0.02), x + 1.45, y - 2.05, WALL + 0.3), '#7a4a24', 0.4),
              ]
            : [
                paint(at(ring(1.1, 0.16, 48, 10), x, y, WALL + 0.4), '#c9a05a', 0.8),
                paint(at(ring(1.2, 0.16, 48, 10), x + 0.1, y - 0.15, WALL + 0.6), '#c9a05a', 0.8),
                paint(at(ring(1.05, 0.16, 48, 10), x - 0.05, y - 0.1, WALL + 0.75), '#c9a05a', 0.8),
              ];
      put(join(g), glossy);
      put(at(can(0.07, 0.07, 1, 8), x, y + (k === 2 ? 1.1 : 2.6), WALL + 0.5, Math.PI / 2), brass);
    }
}

/* ---------- things to do ---------- */
function near(w, ray, far = 0.85) {
  let best = -1,
    bd = far;
  for (let k = 0; k < w.count; k++) {
    if (w.gone[k]) continue;
    X.set(w.pos[k * 3], w.pos[k * 3 + 1], w.pos[k * 3 + 2]);
    const d = ray.distanceToPoint(X);
    if (d < bd) {
      bd = d;
      best = k;
    }
  }
  return best;
}
function drop(w, x, y, n = 7) {
  for (let i = 0; i < n; i++)
    w.loose.add(
      x + (w.rand() - 0.5) * 1.6,
      y + i * 0.75,
      (w.rand() - 0.5) * 1.2,
      (w.rand() - 0.5) * 3,
      -2,
      0,
    );
  w.sound?.glass(8);
}
function off(w) {
  if (!w.riding) return;
  w.riding = false;
  w.rideBtn && ((w.rideBtn.textContent = 'Ride a marble'), w.rideBtn.setAttribute('aria-pressed', 'false'));
}
function on(w, k) {
  w.riding = true;
  w.ridden = k;
  w.rideT = (w.clock + k * GAP - w.lag[k]) % w.M.track.T;
  w.rideK = w.close || 0;
  w.rideBtn && ((w.rideBtn.textContent = 'Get off'), w.rideBtn.setAttribute('aria-pressed', 'true'));
}
function toggleGate(w) {
  const g = w.jams.gate;
  g.on = !g.on;
  w.sound?.wood(g.on ? 150 : 210, 0.4);
  w.gateBtn && (w.gateBtn.textContent = g.on ? 'Open the gate' : 'Shut the gate');
}
function tap(w, ray) {
  if (w.band) {
    const p = w.floorAt(ray);
    if (p) drop(w, p.x, p.y + 2);
    return;
  }
  if (w.gate && ray.distanceToPoint(X.copy(w.gate.position).add(V3.set(-1.4, 0.6, 0.3))) < 1.9) {
    toggleGate(w);
    return;
  }
  if (w.bombHit?.(ray)) {
    w.spark();
    return;
  }
  const C = w.M.tiles;
  if (w.serve && Math.abs(w.A.y - C.y) < 16) {
    const p = w.floorAt(ray);
    if (p && Math.abs(p.x - C.x) < 6 && Math.abs(p.y - C.y) < 1.5) {
      w.serve();
      return;
    }
  }
  const k = near(w, ray);
  if (k >= 0 && !w.still) {
    on(w, k);
    w.sound?.glass(14);
    return;
  }
  const p = w.floorAt(ray);
  if (p) drop(w, p.x, p.y + 0.5, w.still ? 12 : 7);
}
const flat = new T.Plane(new T.Vector3(0, 0, 1), 0);
function controls(w) {
  w.floorAt = (ray) => ray.intersectPlane(flat, V());
  w.loose.hit = (x, y, v) => {
    if (Math.abs(y - w.A.y) < 14) w.sound?.glass(v);
  };
  const q = (s) => document.querySelector(s);
  w.rideBtn = q('[data-do="ride"]');
  w.gateBtn = q('[data-do="gate"]');
  const snd = q('[data-do="sound"]');
  snd?.addEventListener('click', () => {
    const o = w.sound.toggle();
    snd.textContent = o ? 'Sound off' : 'Sound on';
    snd.setAttribute('aria-pressed', o);
  });
  w.gateBtn?.addEventListener('click', () => {
    toggleGate(w);
    if (w.still) w.run(20);
  });
  w.rideBtn?.addEventListener('click', () => {
    if (w.riding) return off(w);
    let best = 0,
      bd = 1e9;
    const T0 = w.M.track.T;
    for (let k = 0; k < w.count; k++) {
      if (w.gone[k]) continue;
      const d = Math.abs(((w.clock + k * GAP - w.lag[k]) % T0) - (w.at + 0.5));
      if (d < bd) {
        bd = d;
        best = k;
      }
    }
    on(w, best);
  });
  for (const e of ['wheel', 'touchmove']) addEventListener(e, () => off(w), { passive: true });
  addEventListener('keydown', (e) => {
    if (/Escape|Arrow|Page|Home|End| /.test(e.key) && e.target.tagName !== 'BUTTON') off(w);
  });
  document.addEventListener('focusin', (e) => {
    const s = e.target.closest?.('.sign');
    if (s && !w.still && e.target.matches(':focus-visible')) {
      off(w);
      scrollTo({ top: w.scrollFor(+s.dataset.at), behavior: 'smooth' });
    } else if (s && w.still) scrollTo({ top: w.scrollFor(+s.dataset.at) });
  });
  // riding turns the page: the scroll follows the marble, and goes back to the start with it
  let was = 0;
  w.pre.push(() => {
    if (!w.riding) return;
    const L = (w.legs ||= legs(w.M)),
      t = w.rideT;
    let u = 5;
    if (t < L[0]) u = 0;
    else for (let i = 0; i < 5; i++) if (t >= L[i] && t < L[i + 1]) u = i + (t - L[i]) / (L[i + 1] - L[i]);
    if (Math.abs(u - was) > 0.002) {
      was = u;
      scrollTo({ top: w.scrollFor(u), behavior: 'instant' });
    }
    if (w.gone[w.ridden]) off(w);
  });
  // the pointer stirs loose marbles
  w.acts.push((dt) => {
    if (!w.pointing() || w.still) return;
    const p = w.floorAt(w.ray());
    if (!p) return;
    const l = w.loose;
    for (let i = 0; i < l.n; i++)
      if (l.on[i]) {
        const dx = l.p[i * 3] - p.x,
          dy = l.p[i * 3 + 1] - p.y,
          d = Math.hypot(dx, dy);
        if (d < 2.2 && d > 0.01) {
          l.v[i * 3] += (dx / d) * 40 * dt;
          l.v[i * 3 + 1] += (dy / d) * 40 * dt;
        }
      }
  });
  // a spill to begin with, so the first screen has a few that got away
  if (w.still) return;
  let next = 5;
  w.acts.push((dt) => {
    if ((next -= dt) < 0 && w.u < 0.4) {
      next = 9 + w.rand() * 6;
      const a = w.M;
      drop(w, mix(a.left + 3, a.left + a.W - 3, w.rand()), a.H + 4, 4);
    }
  });
}
function bandOf(w) {
  // the other pages get one word, or two slopes
  const M = w.M,
    a = w.W / w.H,
    h = Math.max(w.word ? 13.5 : 13, (M.W + 3) / a),
    d = h / 2 / Math.tan(Math.PI / 12),
    y = w.word ? M.H / 2 + 0.4 : 3.4;
  plan.band.pos = [-2.4, y - 1.6, d];
  plan.band.look = [0, y, 0];
  plan.band.fov = 30;
  w.focus = Math.hypot(2.4, 1.6, d);
  w.floorAt = (ray) => ray.intersectPlane(flat, V());
}
start(plan);
