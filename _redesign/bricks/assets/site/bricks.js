// One box of bricks on a table by a window. Scrolling takes a build apart, sorts it in the air and clicks the same bricks together as the next one.
import * as T from './kit/three.min.js';
import { Look, stuff } from './kit/look.js';
import { clamp, mix, smooth, rng, TAU } from './kit/shape.js';
import { boxOfBricks, TYPES, PAINT, T11, print, mulq } from './builds.js';
import { plastic, heap, plate } from './plastic.js';
import { noises } from './sound.js';
import words from './words.js';

const root = document.documentElement,
  q = new URLSearchParams(location.search),
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = q.has('still') || calm,
  pin = q.has('u') ? +q.get('u') : null,
  canvas = document.querySelector('.stage'),
  $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const able = () => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2'),
      ok =
        gl && (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!ok;
  } catch {
    return false;
  }
};
const sized = () =>
  new Promise((go) => {
    const f = () => {
      if (innerWidth && innerHeight) {
        removeEventListener('resize', f);
        go();
      }
    };
    addEventListener('resize', f);
    f();
  });
const plain = (why) => {
  root.classList.remove('js', 'lit');
  if (why) console.info('The bricks could not be put up here, so the page is showing its words alone.', why);
};
if (able()) {
  await sized();
  try {
    start();
  } catch (e) {
    plain(e);
  }
} else plain();

function start() {
  const phone = Math.min(innerWidth, innerHeight) < 560,
    look = new Look(canvas, { still }),
    scene = new T.Scene(),
    cam = new T.PerspectiveCamera(22, 1, 4, 900),
    V = (x, y, z) => new T.Vector3(x, y, z),
    time = { value: 0 };
  const gl = look.r.getContext(),
    card = gl.getExtension('WEBGL_debug_renderer_info'),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    );
  if (soft && !still && pin == null) look.scale = 0.42;
  look.samples = soft && !still ? 0 : phone ? 2 : 4;
  canvas.addEventListener('webglcontextlost', () => canvas.classList.add('wait'));
  canvas.addEventListener('webglcontextrestored', () => location.reload());

  const EDGE = phone ? 59 : 68;
  /* the room: a tall window on the left, a painted wall a long way behind, a wooden table */
  {
    const s = new T.Scene(),
      M = (c, i) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide }),
      add = (w, h, c, i, p) => {
        const m = new T.Mesh(new T.PlaneGeometry(w, h), M(c, i));
        m.position.set(...p);
        m.lookAt(0, 0, 0);
        s.add(m);
        return m;
      };
    s.add(new T.Mesh(new T.SphereGeometry(30, 24, 16), M('#f4ead9', 0.42)));
    for (const [a, b] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ])
      add(4.6, 5.6, '#ffffff', 11, [-15 + a * 2.6, 6.4 + b * 6.2, 5 + a * 4.6]);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) add(1.9, 2.3, '#ffffff', 5.5, [-9.5 + i * 2.25, -5.2 + j * 2.75, 15.5]);
    for (let j = 0; j < 2; j++) add(1.5, 3.4, '#e6f2ff', 5, [6.4, -4.6 + j * 3.9, 15.5]);
    add(8, 5, '#dcecff', 1.6, [16, 7, 8]);
    add(26, 9, '#ffe9cf', 1.2, [0, 15, 4]);
    add(16, 10, '#7fb3c8', 0.7, [0, 5, -20]);
    const f = new T.Mesh(new T.CircleGeometry(28, 24), M('#c99a62', 0.5));
    f.rotation.x = Math.PI / 2;
    f.position.y = -5;
    s.add(f);
    const pm = new T.PMREMGenerator(look.r);
    scene.environment = pm.fromScene(s, 0.012, 0.1, 100).texture;
    scene.environmentIntensity = 0.72;
    pm.dispose();
  }
  const sun = new T.DirectionalLight('#fff1da', 3.5),
    aim = new T.Object3D();
  sun.castShadow = true;
  sun.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.09;
  sun.shadow.radius = 2.4;
  sun.target = aim;
  scene.add(sun, aim);
  look.r.shadowMap.autoUpdate = false;
  const wall = new T.Mesh(
    new T.PlaneGeometry(900, 420),
    new T.ShaderMaterial({
      uniforms: { uT: time },
      vertexShader:
        'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 vP;uniform float uT;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1)),f.x),f.y);}
float pane(vec2 p,vec2 a,vec2 b){vec2 q=smoothstep(a-3.,a+3.,p)*(1.-smoothstep(b-3.,b+3.,p));return q.x*q.y;}
void main(){vec2 p=vP;vec3 c=mix(vec3(.17,.40,.50),vec3(.29,.55,.63),smoothstep(-120.,140.,p.y-p.x*.35));vec2 w=vec2(p.x+(p.y)*.42,p.y);float s=0.;for(int i=0;i<2;i++)for(int j=0;j<2;j++){vec2 o=vec2(28.+float(i)*50.,-20.+float(j)*52.);s+=pane(w,o,o+vec2(44.,46.));}
vec2 l1=vec2(w.x*.8+w.y*.6,(w.y*.8-w.x*.6)*2.6),l2=vec2(w.x*.7-w.y*.7,(w.y*.7+w.x*.7)*2.9);float leaf=smoothstep(.46,.68,n(l1*.062+vec2(sin(uT*.35)*.22,uT*.015)))*.8+smoothstep(.52,.74,n(l2*.075+vec2(sin(uT*.5+1.)*.25,3.)))*.7;s*=1.-.78*clamp(leaf*smoothstep(110.,-10.,w.x-w.y*.5),0.,1.);c+=vec3(.62,.50,.30)*s*.95;gl_FragColor=vec4(c,1.);}`,
    }),
  );
  wall.position.set(0, 40, -150);
  scene.add(wall);
  const wood = look.tile({
    size: phone ? 512 : 1024,
    height:
      'float k=floor(p.y*5.),v=fract(p.y*5.),j=smoothstep(0.,.012,min(v,1.-v)),g=tf(vec2(p.x*1.+k*.37,p.y*9.),4.);h=.5*j+.012*tf(vec2(p.x*3.,p.y*90.),2.);id=vec3(g,j,h21(vec2(k,3.)));',
    colour:
      'float l=abs(fract(tf(vec2(p.x+id.z,p.y*3.),2.)*6.+id.z)-.5)*2.,f=tf(vec2(p.x*5.,p.y*150.),2.);c=mix(vec3(.70,.46,.25),vec3(.82,.59,.36),l*.6+f*.28);c*=(.90+.14*id.z+.08*id.x)*mix(.45,1.,id.y);rough=.40+.10*f;',
  });
  const table = new T.Mesh(
    new T.PlaneGeometry(620, 560),
    stuff(wood, { map: 'flat', scale: 0.011, vary: 0.08 }),
  );
  table.rotation.x = -Math.PI / 2;
  table.position.set(0, -0.36, 176);
  table.receiveShadow = true;
  scene.add(table);
  const mat = plastic(time, !phone),
    green = new T.Color('#2f9446');
  plate(scene, mat, -EDGE, -17, EDGE * 2, 42, [green.r, green.g, green.b], phone);

  /* the bricks themselves */
  let tall,
    box,
    N,
    P,
    Q,
    C,
    heaps = [],
    sets,
    wrongSet,
    firstSet,
    slotIn;
  const palette = PAINT.map((c) => new T.Color(c));
  function unpack() {
    tall = innerWidth / innerHeight < 0.9;
    for (const h of heaps) {
      scene.remove(h.mesh, h.cast);
      h.mesh.geometry.dispose();
      h.cast.geometry.dispose();
    }
    heaps = [];
    box = boxOfBricks({ tall });
    N = box.N;
    sets = box.built.slice(0, 6);
    firstSet = sets[4];
    wrongSet = box.wrong;
    P = new Float32Array(N * 4).fill(1);
    Q = new Float32Array(N * 4);
    C = new Float32Array(N * 4);
    const r = rng(3);
    slotIn = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      slotIn[i] = r() * 0.97 + 0.01;
      const c = palette[box.C[i]];
      C.set([c.r, c.g, c.b, slotIn[i]], i * 4);
    }
    box.range.forEach(([a, b], t) => {
      if (b > a)
        heaps.push(
          heap(
            scene,
            mat,
            t,
            P.subarray(a * 4, b * 4),
            Q.subarray(a * 4, b * 4),
            C.subarray(a * 4, b * 4),
            phone,
          ),
        );
    });
    rings();
    trips.clear();
    kinds(0, true);
    tp = new Float32Array(N * 3);
    tq = new Float32Array(N * 4);
    p0 = new Float32Array(N * 3);
    q0 = new Float32Array(N * 4);
    vel = new Float32Array(N * 3);
    spin = new Float32Array(N * 3);
    rest = new Uint8Array(N);
    here = new Uint8Array(N);
    alt = null;
    trip = null;
    fall = null;
    held = null;
  }
  let tp,
    tq,
    p0,
    q0,
    vel,
    spin,
    rest,
    here,
    alt = null,
    trip = null,
    fall = null,
    held = null,
    kindOf = -1;
  const trips = new Map();
  // a printed face, a lamp or a clear piece keeps its look wherever it goes; only what is printed on it is told by the build it is in
  function kinds(i, force) {
    if (kindOf === i && !force) return;
    kindOf = i;
    const K = (i === 4 ? sets[4] : sets[i]).K;
    for (let b = 0; b < N; b++) C[b * 4 + 3] = K[b] + slotIn[b];
    for (const h of heaps) h.colour();
  }

  /* sorting in the air: every colour has its own ring, one above the other */
  let ringA, ringY, ringR;
  function rings() {
    ringA = new Float32Array(N);
    ringY = new Float32Array(N);
    ringR = new Float32Array(N);
    const n = new Array(32).fill(0),
      at = new Array(32).fill(0);
    for (const c of box.C) n[c]++;
    const cs = n
        .map((v, c) => [v, c])
        .filter((v) => v[0])
        .sort((a, b) => HUE[a[1]] - HUE[b[1]])
        .map((v) => v[1]),
      r = rng(8);
    for (let i = 0; i < N; i++) {
      const c = box.C[i],
        k = cs.indexOf(c),
        m = at[c]++,
        lane = Math.ceil(n[c] / 150);
      ringA[i] = (Math.floor(m / lane) / Math.ceil(n[c] / lane)) * TAU + k * 0.7;
      ringR[i] = 25 + (m % lane) * 2.6 + 6 * Math.sin((k / cs.length) * Math.PI) + r();
      ringY[i] = 5 + k * 2.5 + (r() - 0.5) * 0.8;
    }
  }
  const turnTo = (A, i, q) => {
      q[0] = A[i * 4];
      q[1] = A[i * 4 + 1];
      q[2] = A[i * 4 + 2];
      q[3] = A[i * 4 + 3];
      return q;
    },
    qa = [0, 0, 0, 1],
    qb = [0, 0, 0, 1],
    out = { p: [0, 0, 0], q: [0, 0, 0, 1] };
  // when each brick leaves one build and when it's in the next: the top comes off first, the bottom goes in first
  function plan(A, B) {
    let m = trips.get(A)?.get(B);
    if (m) return m;
    m = { a: new Float32Array(N), b: new Float32Array(N) };
    const ta = Math.max(4, A.box[3]),
      tb = Math.max(4, B.box[3]),
      r = rng(5);
    for (let i = 0; i < N; i++) {
      const same = A.spare[i] && B.spare[i],
        x = clamp(A.up[i] / ta),
        y = clamp(B.up[i] / tb);
      m.a[i] = same ? 0.2 + r() * 0.1 : 0.02 + (1 - x) * 0.26 + r() * 0.07;
      m.b[i] = same ? 0.7 + r() * 0.1 : 0.58 + y * 0.33 + r() * 0.08;
    }
    if (!trips.has(A)) trips.set(A, new Map());
    trips.get(A).set(B, m);
    return m;
  }
  // where a brick of a build is right now: some of them belong to something that moves
  const G = [];
  function groups(S) {
    const g = S.groups,
      L = (G[S.id] ||= []);
    for (let i = 1; i < g.length; i++) {
      const o = (L[i] ||= { q: [0, 0, 0, 1] });
      o.x = o.y = o.z = o.rx = o.ry = o.rz = 0;
      if (!still || state.pose) g[i].move(time.value, state, o);
      const a = Math.cos(o.rx / 2),
        b = Math.sin(o.rx / 2),
        c = Math.cos(o.ry / 2),
        d = Math.sin(o.ry / 2),
        e = Math.cos(o.rz / 2),
        f = Math.sin(o.rz / 2);
      o.q[0] = b * c * e + a * d * f;
      o.q[1] = a * d * e - b * c * f;
      o.q[2] = a * c * f + b * d * e;
      o.q[3] = a * c * e - b * d * f;
    }
    return L;
  }
  function stand(S, L, i, p, q) {
    const g = S.G[i],
      x = S.P[i * 3],
      y = S.P[i * 3 + 1],
      z = S.P[i * 3 + 2];
    turnTo(S.Q, i, q);
    if (!g) {
      p[0] = x;
      p[1] = y;
      p[2] = z;
    } else {
      const o = L[g],
        at = S.groups[g].at,
        [a, b, c, w] = o.q,
        vx = x - at[0],
        vy = y - at[1],
        vz = z - at[2],
        tx = 2 * (b * vz - c * vy),
        ty = 2 * (c * vx - a * vz),
        tz = 2 * (a * vy - b * vx);
      p[0] = at[0] + o.x + vx + w * tx + b * tz - c * ty;
      p[1] = at[1] + o.y + vy + w * ty + c * tx - a * tz;
      p[2] = at[2] + o.z + vz + w * tz + a * ty - b * tx;
      const m = mulq(o.q, q);
      q[0] = m[0];
      q[1] = m[1];
      q[2] = m[2];
      q[3] = m[3];
    }
  }
  const pa = [0, 0, 0],
    pb = [0, 0, 0];
  // from pa, qa to pb, qb: unclick, up into its colour's ring, across, and straight down onto its place
  function fly(i, t, ring, o, oq) {
    const e = smooth(0.05, 0.95, t),
      m = mix(e, 0.5 + (e - 0.5) * Math.abs(e - 0.5) * 2, ring ? 0.55 : 0),
      up =
        2.6 * smooth(0, 0.12, t) * (1 - smooth(0.5, 0.52, t)) +
        3.2 * smooth(0.48, 0.5, t) * (1 - smooth(0.86, 1, t));
    let cx, cy, cz;
    if (ring) {
      const a = ringA[i] + time.value * 0.22 + (m - 0.5) * 2.4,
        r = ringR[i];
      cx = 2 * (r * Math.cos(a)) - (pa[0] + pb[0]) / 2;
      cy = 2 * ringY[i] - (pa[1] + pb[1]) / 2;
      cz = 2 * (r * Math.sin(a) * 0.8 + 2) - (pa[2] + pb[2]) / 2;
    } else {
      cx = (pa[0] + pb[0]) / 2;
      cy = Math.max(pa[1], pb[1]) + 9 + slotIn[i] * 14;
      cz = (pa[2] + pb[2]) / 2 + 6 + slotIn[i] * 10;
    }
    const u = 1 - m,
      A = u * u,
      B = 2 * u * m,
      D = m * m;
    o[0] = pa[0] * A + cx * B + pb[0] * D;
    o[1] = pa[1] * A + cy * B + pb[1] * D + up * (ring ? 1 : 0.5);
    o[2] = pa[2] * A + cz * B + pb[2] * D;
    let d = qa[0] * qb[0] + qa[1] * qb[1] + qa[2] * qb[2] + qa[3] * qb[3],
      s = d < 0 ? -1 : 1,
      k = smooth(0.1, 0.86, t),
      x = qa[0] * (1 - k) + qb[0] * k * s,
      y = qa[1] * (1 - k) + qb[1] * k * s,
      z = qa[2] * (1 - k) + qb[2] * k * s,
      w = qa[3] * (1 - k) + qb[3] * k * s,
      l = Math.hypot(x, y, z, w) || 1;
    x /= l;
    y /= l;
    z /= l;
    w /= l;
    const f = slotIn[i],
      n = (1 + Math.floor(f * 3)) * (f > 0.5 ? 1 : -1),
      h = Math.PI * n * smooth(0.12, 0.84, t),
      sh = Math.sin(h),
      ax = Math.sin(f * 40),
      ay = Math.sin(f * 70),
      az = Math.cos(f * 40),
      al = Math.hypot(ax, ay, az),
      bx = (ax / al) * sh,
      by = (ay / al) * sh,
      bz = (az / al) * sh,
      bw = Math.cos(h);
    oq[0] = bw * x + bx * w + by * z - bz * y;
    oq[1] = bw * y - bx * z + by * w + bz * x;
    oq[2] = bw * z + bx * y - by * x + bz * w;
    oq[3] = bw * w - bx * x - by * y - bz * z;
  }
  const op = [0, 0, 0],
    oq = [0, 0, 0, 1];
  function pose(quiet) {
    // every brick's place for this moment
    let clicks = 0;
    const S = alt;
    let A,
      B,
      f = 0;
    if (S) A = S;
    else {
      const i = Math.min(4, Math.floor(u));
      f = u - i;
      A = sets[i];
      B = sets[i + 1];
      if (f < 5e-4) B = null;
      else if (f > 1 - 5e-4) {
        A = B;
        B = null;
      }
    }
    const ids =
        quiet &&
        !B &&
        (A.movers ||= Array.from({ length: N }, (_, i) => i).filter((i) => A.G[i] || box.T[i] === T11)),
      LA = groups(A),
      LB = B && groups(B),
      m = B && plan(A, B);
    for (let n = 0, M = ids ? ids.length : N; n < M; n++) {
      const i = ids ? ids[n] : n,
        j = i * 3,
        k = i * 4;
      if (B) {
        const t = clamp((f - m.a[i]) / (m.b[i] - m.a[i]));
        const was = here[i],
          now = t >= 1 ? 2 : t <= 0 ? 0 : 1;
        if ((now === 2 && was === 1) || (now === 0 && was === 1)) clicks++;
        here[i] = now;
        if (t <= 0) stand(A, LA, i, op, oq);
        else if (t >= 1) stand(B, LB, i, op, oq);
        else {
          stand(A, LA, i, pa, qa);
          stand(B, LB, i, pb, qb);
          fly(i, t, true, op, oq);
        }
      } else stand(A, LA, i, op, oq);
      if (trip) {
        const t = clamp((trip.t - trip.a[i]) / (trip.b[i] - trip.a[i]));
        if (t < 1) {
          pb[0] = op[0];
          pb[1] = op[1];
          pb[2] = op[2];
          qb[0] = oq[0];
          qb[1] = oq[1];
          qb[2] = oq[2];
          qb[3] = oq[3];
          pa[0] = p0[j];
          pa[1] = p0[j + 1];
          pa[2] = p0[j + 2];
          turnTo(q0, i, qa);
          if (t <= 0) {
            op[0] = pa[0];
            op[1] = pa[1];
            op[2] = pa[2];
            oq[0] = qa[0];
            oq[1] = qa[1];
            oq[2] = qa[2];
            oq[3] = qa[3];
          } else fly(i, t, false, op, oq);
          here[i] = 1;
        } else if (here[i] === 1) {
          here[i] = 2;
          clicks++;
        }
      }
      P[k] = op[0];
      P[k + 1] = op[1];
      P[k + 2] = op[2];
      Q[k] = oq[0];
      Q[k + 1] = oq[1];
      Q[k + 2] = oq[2];
      Q[k + 3] = oq[3];
    }
    return clicks;
  }
  // send everything from where it is to wherever it now belongs
  function send(dur, order = 1) {
    for (let i = 0; i < N; i++) {
      p0[i * 3] = P[i * 4];
      p0[i * 3 + 1] = P[i * 4 + 1];
      p0[i * 3 + 2] = P[i * 4 + 2];
    }
    q0.set(Q);
    const S = alt || sets[Math.round(u)],
      a = new Float32Array(N),
      b = new Float32Array(N),
      top = Math.max(4, S.box[3]),
      r = rng(11);
    for (let i = 0; i < N; i++) {
      const h = clamp(S.up[i] / top),
        far =
          Math.hypot(P[i * 4] - S.P[i * 3], P[i * 4 + 1] - S.P[i * 3 + 1], P[i * 4 + 2] - S.P[i * 3 + 2]) +
            (S.G[i] ? 0 : 0) >
          0.3;
      if (!far) {
        a[i] = 0;
        b[i] = 1e-3;
        continue;
      }
      b[i] = 0.3 + h * 0.62 * order + r() * 0.08;
      a[i] = Math.max(0, b[i] - 0.3 - r() * 0.08);
    }
    trip = { t: 0, dur, a, b };
  }

  /* letting go: each brick falls by itself, bounces, and lies where there's room */
  const PITCH = 2,
    GW = 150,
    GD = 110;
  let pile;
  function drop(kick) {
    if (fall || !live) return;
    pile = new Float32Array(GW * GD);
    fall = { t: 0, kick };
    rest.fill(0);
    const S = alt || sets[Math.round(u)];
    for (let i = 0; i < N; i++) {
      if (S.spare[i]) {
        rest[i] = 2;
        continue;
      }
      kick(i, P[i * 4], P[i * 4 + 1], P[i * 4 + 2]);
    }
    trip = null;
  }
  function tumble(dt) {
    fall.t += dt;
    if (fall.lean && fall.t < 1.05) {
      const a = 1.12 * (fall.t / 1.05) ** 3,
        da = a - (fall.a || 0);
      fall.a = a;
      const pz = fall.lean,
        c = Math.cos(da),
        s = Math.sin(da),
        h = [Math.sin(da / 2), 0, 0, Math.cos(da / 2)];
      for (let i = 0; i < N; i++) {
        if (rest[i]) continue;
        const k = i * 4,
          y = P[k + 1],
          z = P[k + 2] - pz;
        P[k + 1] = Math.max(0.2, y * c - z * s);
        P[k + 2] = pz + y * s + z * c;
        turnTo(Q, i, qa);
        Q.set(mulq(h, qa), k);
        vel[i * 3] = (slotIn[i] - 0.5) * 16;
        vel[i * 3 + 1] = ((-(P[k + 2] - pz) * da) / dt) * 0.5;
        vel[i * 3 + 2] = ((y * da) / dt) * 0.42;
      }
      return;
    }
    let hits = 0;
    const g = 62;
    for (let i = 0; i < N; i++) {
      if (rest[i]) continue;
      const j = i * 3,
        k = i * 4,
        [w, d, h] = TYPES[box.T[i]],
        r = h / 2;
      vel[j + 1] -= g * dt;
      let x = (P[k] += vel[j] * dt),
        y = (P[k + 1] += vel[j + 1] * dt),
        z = (P[k + 2] += vel[j + 2] * dt);
      const sx = spin[j],
        sy = spin[j + 1],
        sz = spin[j + 2],
        sl = Math.hypot(sx, sy, sz);
      if (sl > 0.01) {
        const a = (sl * dt) / 2,
          s = Math.sin(a) / sl;
        turnTo(Q, i, qa);
        Q.set(mulq([sx * s, sy * s, sz * s, Math.cos(a)], qa), k);
      }
      const edge = z > 118 || z < -100 || Math.abs(x) > 140,
        gx = clamp(Math.floor((x + (GW * PITCH) / 2) / PITCH), 0, GW - 1),
        gz = clamp(Math.floor((z + 100) / PITCH), 0, GD - 1),
        floor = edge ? -90 : (Math.abs(x) < EDGE && z > -17 && z < 25 ? 0.2 : -0.34) + pile[gz * GW + gx];
      if (y - r < floor) {
        if (edge) {
          rest[i] = 1;
          continue;
        }
        P[k + 1] = floor + r;
        if (vel[j + 1] < -9) {
          hits++;
          vel[j + 1] *= -0.28 - slotIn[i] * 0.16;
          vel[j] *= 0.62;
          vel[j + 2] *= 0.62;
          spin[j] *= 0.6;
          spin[j + 1] *= 0.5;
          spin[j + 2] *= 0.6;
        } else {
          rest[i] = 1;
          hits += 0.3;
          pile[gz * GW + gx] += (h * w * d) / 6; // lie flat on whichever side is nearest
          turnTo(Q, i, qa);
          const [a, b, c, e] = qa,
            ups = [2 * (a * b + c * e), 1 - 2 * (a * a + c * c), 2 * (b * c - a * e)];
          let ax = 0;
          for (let n = 1; n < 3; n++) if (Math.abs(ups[n]) > Math.abs(ups[ax])) ax = n;
          const sg = Math.sign(ups[ax]) || 1,
            col =
              ax === 0
                ? [1 - 2 * (b * b + c * c), 2 * (a * b + c * e), 2 * (a * c - b * e)]
                : ax === 1
                  ? [2 * (a * b - c * e), 1 - 2 * (a * a + c * c), 2 * (b * c + a * e)]
                  : [2 * (a * c + b * e), 2 * (b * c - a * e), 1 - 2 * (a * a + b * b)],
            X = col.map((v) => v * sg),
            cr = [-X[2], 0, X[0]],
            l = Math.hypot(cr[0], cr[2]),
            an = Math.acos(clamp(X[1], -1, 1));
          if (l > 1e-4)
            Q.set(
              mulq(
                [(cr[0] / l) * Math.sin(an / 2) * 1, 0, (cr[2] / l) * Math.sin(an / 2), Math.cos(an / 2)],
                qa,
              ),
              k,
            );
          P[k + 1] = floor + [w, h, d][ax] / 2;
        }
      }
    }
    if (hits) sound.rattle(hits);
    if (fall.t > (fall.lean ? 3.5 : 3.9)) {
      const f = fall;
      fall = null;
      f.after?.();
    }
  }
  const tip = () => {
    if (fall || trip || !live) return;
    const S = alt || sets[Math.round(u)];
    if (Math.abs(u - Math.round(u)) > 0.02) return;
    const r = rng((Math.random() * 1e6) | 0);
    drop((i) => {
      spin[i * 3] = 1 + r() * 5;
      spin[i * 3 + 1] = (r() - 0.5) * 6;
      spin[i * 3 + 2] = (r() - 0.5) * 6;
      vel[i * 3] = vel[i * 3 + 1] = vel[i * 3 + 2] = 0;
    });
    fall.lean = S.box[5];
    fall.after = () => send(3.6);
    sound.creak();
  };
  let mended = false;
  function bang() {
    const at = [-7, 17, 0];
    if (fall || trip) return;
    if (!live) {
      alt = null;
      sorting(false);
      mended = !mended;
      swap();
      draw1();
      return;
    }
    state.lit = 1;
    sound.fuse();
    setTimeout(() => {
      state.lit = 0;
      if (Math.round(u) !== 4 || fall) return;
      mended = !mended;
      sound.bang();
      state.shock = 1;
      const r = rng((Math.random() * 1e6) | 0);
      trip = null;
      drop((i, x, y, z) => {
        const dx = x - at[0],
          dy = y - at[1] + 5,
          dz = z - at[2] + 3,
          d = Math.hypot(dx, dy, dz) + 0.1,
          k = (95 * (0.45 + r())) / (1 + d * 0.045);
        vel[i * 3] = (dx / d) * k + (r() - 0.5) * 18;
        vel[i * 3 + 1] = Math.abs(dy / d) * k * 0.8 + 12 + r() * 26;
        vel[i * 3 + 2] = (dz / d) * k * 0.9 + r() * 16;
        for (let n = 0; n < 3; n++) spin[i * 3 + n] = (r() - 0.5) * 26;
      });
      alt = null;
      sorting(false);
      fall.after = () => {
        swap();
        send(4.2);
      };
    }, 1150);
  }
  const swap = () => {
    sets[4] = mended ? wrongSet : firstSet;
    kinds(4, true);
    const b = $('[data-bang]');
    if (b) b.textContent = mended ? 'Build it again' : 'Set it off';
    moved = true;
  };
  let heapSet = null;
  function sortOut() {
    if (fall || trip || Math.abs(u - Math.round(u)) > 0.02) return;
    if (alt) {
      alt = null;
      sorting(false);
    } else {
      const i = Math.round(u),
        S = sets[i],
        Z = sets[5];
      if (i === 5) return;
      alt = { ...Z, groups: [null], G: new Uint8Array(N), box: Z.box };
      far = { i, v: frameUp(VIEW[i], Z) };
      sorting(true);
    }
    live ? send(3.4, 0.8) : (moved = true);
  }
  const sorting = (on) => {
    const b = $('[data-sort]');
    if (b) {
      b.setAttribute('aria-pressed', on);
      b.textContent = on ? 'Put it back' : 'Sort by colour';
    }
  };

  /* the mosaic of little tiles: white on one side, black on the other */
  let flip = new Float32Array(576),
    want = new Uint8Array(576),
    touch = new Float32Array(576),
    asked = -1,
    drawn = new Uint8Array(576),
    typed = [],
    talk = -1;
  const TALKS = [
    // a plug, a pair of braces, a chart
    (x, y) => {
      x -= 18;
      const a = Math.abs(y - 7.5);
      return x < -5
        ? a < 1
        : x < 1
          ? a < 4.6 - (x < -3 ? 1.6 : 0)
          : x < 5
            ? a > 1.4 && a < 3.4
            : x > 7 && x < 13
              ? a < 5.6 && !(x < 9 && a > 1.4 && a < 3.4)
              : x >= 13 && a < 1;
    },
    (x, y) => {
      const f = (X) => {
        const a = Math.abs(y - 7.5);
        return y > 0.5 && y < 15 && (a > 5.6 ? X > 2 && X < 6 : a > 1 ? X > 1 && X < 4 : X > -1.5 && X < 3);
      };
      return (
        f(x - 6) ||
        f(29.5 - x) ||
        (Math.abs(y - 7.5) < 1 && (Math.abs(x - 14) < 1 || Math.abs(x - 18) < 1 || Math.abs(x - 22) < 1))
      );
    },
    (x, y) => {
      const k = ((x - 5) / 5) | 0,
        b = [3, 6, 5, 9, 12][k];
      return (
        (y === 15 && x > 2 && x < 33) ||
        x === 3 ||
        (x > 4 && k < 5 && (x - 5) % 5 < 4 && 14 - y < b && y < 15)
      );
    },
  ];
  const ring = (x, y, cx, cy, sp, w) => {
      const d = Math.hypot(x - cx, y - cy) - ((time.value * sp) % 40);
      return Math.abs(d) < w;
    },
    PATTERN = [
      (x, y, S) => {
        const s = Math.floor(time.value * 7),
          m = (S.rows - 1) / 2;
        return (((x - Math.round(Math.abs(y - m)) - s) % 12) + 12) % 12 < 4;
      },
      () => 0,
      () => 0,
      () => 0,
      (x, y) =>
        state.shock > 0.02
          ? ring(x, y, 24, 0, 34, 2.4)
          : ring(x, y, 54, 0, 9, 0.8) || ring(x, y, 24, 0, 7, 0.7),
      (x, y) => drawn[y * 36 + x],
    ],
    INVITE = print(['DRAW', 'HERE']);
  for (let j = 0; j < 576; j++) drawn[j] = INVITE(j % 36, Math.floor(j / 36)) ? 1 : 0;
  let blank = false;
  function tiles(dt) {
    const i = Math.round(u),
      S = alt || sets[i],
      M = S.mos;
    if (!M) return 0;
    if (time.value - asked > 0.07 || asked > time.value || still) {
      asked = time.value;
      const f =
          i === 1
            ? print([state.board])
            : i === 2
              ? TALKS[Math.max(0, talk < 0 ? Math.floor(time.value / 3.4) % 3 : talk)]
              : i === 3
                ? print([typed.at(-2) || '', typed.at(-1) || ''])
                : PATTERN[i],
        drop = i === 1 ? 4 : 0;
      for (let j = 0; j < 576; j++) {
        const x = j % M.cols,
          y = Math.floor(j / M.cols);
        want[j] = (alt ? drawn[j] : f(x, y - drop, M)) ? 1 : 0;
      }
    }
    let moving = 0;
    for (let j = 0; j < 576; j++) {
      const a = touch[j] > 0 ? 1 - want[j] : want[j],
        d = a - flip[j];
      if (touch[j] > 0) touch[j] -= dt;
      if (d) {
        flip[j] = still ? a : flip[j] + clamp(d, -dt * 5, dt * 5);
        moving++;
      }
    }
    return moving;
  }
  function turnTiles() {
    const f = u - Math.floor(u),
      i = Math.round(u);
    if (fall || Math.abs(u - i) > 0.12) return;
    const S = alt || sets[i],
      M = S.mos;
    if (!M) return;
    for (let j = 0; j < 576; j++) {
      const b = M.id[j],
        v = flip[j];
      if (b == null || !v || held?.b === b) continue;
      const k = b * 4,
        h = (Math.PI * v) / 2,
        s = Math.sin(h),
        c = Math.cos(h);
      turnTo(Q, b, qa);
      const n = [
          2 * (qa[0] * qa[1] - qa[2] * qa[3]),
          1 - 2 * (qa[0] ** 2 + qa[2] ** 2),
          2 * (qa[1] * qa[2] + qa[0] * qa[3]),
        ],
        l = 0.55 * Math.sin(Math.PI * v);
      P[k] += n[0] * l;
      P[k + 1] += n[1] * l;
      P[k + 2] += n[2] * l;
      Q.set(mulq(qa, [s, 0, 0, c]), k);
    }
  }

  /* what is going on in the builds */
  const state = {
    rise: 0,
    shake: 0,
    jump: 0,
    lit: 0,
    shock: 0,
    key: new Float32Array(32),
    board: 'READY',
    pose: false,
  };
  let launch = null,
    claps = 0;
  function act(dt) {
    state.jump = Math.max(0, state.jump - dt * 1.6);
    state.shock = Math.max(0, state.shock - dt * 0.5);
    for (let i = 0; i < 28; i++) state.key[i] = Math.max(0, state.key[i] - dt * 7);
    if (launch != null) {
      const t = (launch += dt);
      state.board =
        t < 0.9
          ? '3'
          : t < 1.8
            ? '2'
            : t < 2.7
              ? '1'
              : t < 4.4
                ? 'GO'
                : t < 7.4
                  ? 'BYE'
                  : t < 10.6
                    ? 'HELLO'
                    : 'READY';
      state.shake = t > 1.8 && t < 5 ? smooth(1.8, 3, t) : t > 8 && t < 10.4 ? 0.5 : 0;
      state.rise =
        t < 2.7
          ? 0
          : t < 7.2
            ? 5.2 * (t - 2.7) ** 2.1
            : t < 10.6
              ? 78 * (1 - smooth(7.2, 10.6, t)) ** 1.6
              : 0.8 * Math.abs(Math.sin((t - 10.6) * 6)) * Math.exp(-(t - 10.6) * 4);
      if (t > 12) {
        launch = null;
        state.rise = state.shake = 0;
      }
    } else if (Math.round(u) !== 1) state.board = 'READY';
    if (Math.round(u) === 3 && Math.abs(u - 3) < 0.03 && !alt && !fall) {
      auto -= dt;
      if (auto < 0 && !mine) {
        const s = story[at % story.length] || '';
        if (s) {
          typeKey(s[letter++]);
          auto = 0.2 + Math.random() * 0.16;
          if (letter >= s.length) {
            letter = 0;
            at++;
            auto = 1.5;
            typed.push('');
            sound.ding();
          }
        } else at++;
      }
    }
  }
  let auto = 1,
    at = 0,
    letter = 0,
    mine = false;
  const story = $$('.leaf .posts a').flatMap((a) =>
    a.textContent
      .toUpperCase()
      .replace(/[^A-Z0-9 .!?:&'-]/g, '')
      .split(/\s+/)
      .reduce((L, w) => {
        const s = L.at(-1);
        s != null && (s + ' ' + w).length <= 6
          ? (L[L.length - 1] = s + ' ' + w)
          : L.push(...(w.match(/.{1,6}/g) || []));
        return L;
      }, []),
  );
  function typeKey(c) {
    if (!c) return;
    c = c.toUpperCase();
    if (!typed.length) typed.push('');
    let l = typed.length - 1;
    if (typed[l].length >= 6) {
      typed.push('');
      l++;
    }
    if (c === '\n') typed.push('');
    else if (c === '\b') typed[l] = typed[l].slice(0, -1);
    else typed[l] += c;
    if (typed.length > 6) typed = typed.slice(-3);
    const n = 'QWERTYUIOPASDFGHJKLZXCVBNM.'.indexOf(c);
    state.key[c === ' ' || n < 0 ? 27 : n] = 1;
    sound.key();
    asked = -1;
  }

  /* the camera, one stand for each stop, and the paper the words are printed on */
  const VIEW = [
      {
        pitch: 12,
        d: [0.055, 0.125, 0.945, 0.765],
        p: [0.045, 0.125, 0.955, 0.555],
        sd: [0.055, 0.845, 0.945, 0.972],
        sp: [0.045, 0.6, 0.955, 0.95],
      },
      ...[15, 17, 23, 12].map((pitch) => ({
        pitch,
        d: [0.425, 0.12, 0.965, 0.9],
        p: [0.03, 0.115, 0.97, 0.455],
        sd: [0.045, 0.13, 0.385, 0.945],
        sp: [0.045, 0.495, 0.955, 0.975],
      })),
      {
        pitch: 14,
        d: [0.4, 0.13, 0.975, 0.92],
        p: [0.04, 0.115, 0.96, 0.455],
        sd: [0.045, 0.13, 0.36, 0.945],
        sp: [0.045, 0.495, 0.955, 0.975],
      },
    ],
    LAST = 5;
  let W = 0,
    H = 0,
    views = [],
    tops = [],
    u = 0,
    fresh = true,
    moved = true;
  const acts = $$('.act'),
    leaves = $$('.leaf'),
    v = V(0, 0, 0),
    sway = { x: 0, y: 0, tx: 0, ty: 0 };
  function aimCam(s) {
    const b = (s.pitch * Math.PI) / 180,
      x = s.x || 0;
    cam.fov = 22;
    cam.aspect = W / H;
    cam.position.set(
      s.c[0] + x * s.d,
      s.c[1] + s.d * Math.sin(b) + (s.y || 0) * s.d,
      s.c[2] + s.d * Math.cos(b),
    );
    cam.lookAt(s.c[0], s.c[1], s.c[2]);
    cam.updateMatrixWorld();
    cam.updateProjectionMatrix();
    const e = cam.projectionMatrix.elements;
    e[8] -= s.sx;
    e[9] -= s.sy;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  }
  const ray = (x, y) => {
      const a = V(x * 2 - 1, 1 - y * 2, 0.5)
        .unproject(cam)
        .sub(cam.position)
        .normalize();
      return a;
    },
    onto = (d, y) => cam.position.clone().addScaledVector(d, (y - cam.position.y) / d.y);
  function frameUp(s, S) {
    const short = tall && H < 740,
      [l, t, r, b] = short && s !== VIEW[0] ? [0.04, 0.135, 0.96, 0.395] : tall ? s.p : s.d,
      B = S.box,
      o = {
        pitch: s.pitch,
        c: [(B[0] + B[1]) / 2, (B[2] + B[3]) / 2, (B[4] + B[5]) / 2],
        sx: 0,
        sy: 0,
        d: 100,
      };
    let lo = 20,
      hi = 900,
      m;
    for (let n = 0; n < 26; n++) {
      o.d = (lo + hi) / 2;
      aimCam(o);
      m = [9, -9, 9, -9];
      for (let k = 0; k < 8; k++) {
        v.set(B[k & 1], B[2 + ((k >> 1) & 1)], B[4 + (k >> 2)]).project(cam);
        m[0] = Math.min(m[0], v.x);
        m[1] = Math.max(m[1], v.x);
        m[2] = Math.min(m[2], v.y);
        m[3] = Math.max(m[3], v.y);
      }
      (m[1] - m[0]) / 2 > r - l || (m[3] - m[2]) / 2 > b - t ? (lo = o.d) : (hi = o.d);
    }
    o.sx = l + r - 1 - (m[0] + m[1]) / 2;
    o.sy = 1 - 2 * b - m[2] + ((b - t) * 2 - (m[3] - m[2])) * 0.5 * (tall ? 0.5 : 0.4);
    aimCam(o);
    const R = short && s !== VIEW[0] ? [0.04, 0.425, 0.96, 0.985] : tall ? s.sp : s.sd,
      A = onto(ray(R[0], R[3]), -0.34),
      E = onto(ray(R[2], R[3]), -0.34),
      lean = s === VIEW[0] ? 0.5 : 0.24,
      U = V(0, Math.cos(lean), -Math.sin(lean)),
      nrm = V(0, Math.sin(lean), Math.cos(lean)),
      up = ray((R[0] + R[2]) / 2, R[1]),
      k = A.clone().sub(cam.position).dot(nrm) / up.dot(nrm),
      top = cam.position.clone().addScaledVector(up, k);
    o.board = { at: A, w: E.x - A.x, h: top.sub(A).dot(U), lean, rect: R };
    return o;
  }
  const slab = new T.Mesh(
      new T.BoxGeometry(1, 1, 1),
      new T.MeshPhysicalMaterial({ color: '#f6f3ea', roughness: 0.3 }),
    ),
    paper = [],
    BLUEP = ['#dfeaf0', '#e4ecf2', '#f0ecdf', '#dff0f6', '#eceae2'],
    sheetGeo = () => {
      const g = new T.PlaneGeometry(1, 1, 24, 1);
      return g;
    };
  slab.castShadow = slab.receiveShadow = true;
  scene.add(slab);
  // each page shows the build half made, drawn from the bricks themselves, and the pieces it takes, counted from the real thing
  function drawStep(x, S, part, X, Y, w, h) {
    const top = S.box[3] * part,
      cs = Math.cos(-0.5),
      sn = Math.sin(-0.5),
      cp = Math.cos(0.42),
      sp = Math.sin(0.42),
      pr = (a, b, c) => {
        const p = a * cs + c * sn,
          q = -a * sn + c * cs;
        return [p, b * cp - q * sp, q * cp + b * sp];
      },
      L = [];
    let x0 = 1e9,
      x1 = -1e9,
      y0 = 1e9,
      y1 = -1e9;
    for (let i = 0; i < N; i++) {
      if (S.spare[i] || S.up[i] > top || Math.abs(S.P[i * 3]) > 60) continue;
      const p = pr(S.P[i * 3], S.P[i * 3 + 1], S.P[i * 3 + 2]);
      L.push([p[2], i, p]);
      x0 = Math.min(x0, p[0]);
      x1 = Math.max(x1, p[0]);
    }
    for (let i = 0; i < N; i++)
      if (!S.spare[i]) {
        const p = pr(S.P[i * 3], S.P[i * 3 + 1], S.P[i * 3 + 2]);
        if (S.up[i] <= top) {
          y0 = Math.min(y0, p[1]);
          y1 = Math.max(y1, p[1]);
        }
      }
    const k = Math.min(w / (x1 - x0 + 6), h / (y1 - y0 + 6)),
      ox = X + w / 2 - (k * (x0 + x1)) / 2,
      oy = Y + h / 2 + (k * (y0 + y1)) / 2;
    L.sort((a, b) => a[0] - b[0]);
    x.lineWidth = Math.max(0.5, k * 0.09);
    x.strokeStyle = 'rgba(10,20,30,.62)';
    x.lineJoin = 'round';
    const see = [-sn * cp, sp, cs * cp],
      q = [0, 0, 0, 1],
      turnV = (q, v) => {
        const tx = 2 * (q[1] * v[2] - q[2] * v[1]),
          ty = 2 * (q[2] * v[0] - q[0] * v[2]),
          tz = 2 * (q[0] * v[1] - q[1] * v[0]);
        return [
          v[0] + q[3] * tx + q[1] * tz - q[2] * ty,
          v[1] + q[3] * ty + q[2] * tx - q[0] * tz,
          v[2] + q[3] * tz + q[0] * ty - q[1] * tx,
        ];
      };
    for (const [, i] of L) {
      const [bw, bd, bh] = TYPES[box.T[i]],
        c = [S.P[i * 3], S.P[i * 3 + 1], S.P[i * 3 + 2]];
      q[0] = S.Q[i * 4];
      q[1] = S.Q[i * 4 + 1];
      q[2] = S.Q[i * 4 + 2];
      q[3] = S.Q[i * 4 + 3];
      const A = [
        [bw / 2, 0, 0],
        [0, bh / 2, 0],
        [0, 0, bd / 2],
      ].map((v) => turnV(q, v));
      for (let a = 0; a < 3; a++) {
        let n = A[a];
        const s = n[0] * see[0] + n[1] * see[1] + n[2] * see[2] < 0 ? -1 : 1,
          u = A[(a + 1) % 3],
          v = A[(a + 2) % 3],
          l = Math.hypot(...n),
          up = (s * n[1]) / l,
          sd = (s * n[0]) / l;
        x.fillStyle = tint(box.C[i], up > 0.6 ? 1.06 : sd > 0.4 || sd < -0.4 ? 0.62 : 0.84);
        x.beginPath();
        [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].forEach(([e, f], m) => {
          const p = pr(
            c[0] + s * n[0] + e * u[0] + f * v[0],
            c[1] + s * n[1] + e * u[1] + f * v[1],
            c[2] + s * n[2] + e * u[2] + f * v[2],
          );
          m ? x.lineTo(ox + p[0] * k, oy - p[1] * k) : x.moveTo(ox + p[0] * k, oy - p[1] * k);
        });
        x.closePath();
        x.fill();
        x.stroke();
      }
    }
  }
  const tints = new Map(),
    tint = (c, m) => {
      const k = c + ':' + m;
      if (!tints.has(k))
        tints.set(
          k,
          '#' +
            new T.Color(PAINT[c])
              .lerp(new T.Color('#ffffff'), m > 1 ? 0.14 : 0.03)
              .multiplyScalar(Math.min(1, m))
              .getHexString(),
        );
      return tints.get(k);
    };
  function pageArt(i) {
    const e = leaves[i],
      R = Math.min(2, Math.max(1.5, devicePixelRatio)) * (phone ? 0.9 : 1),
      w = Math.round(e.w * R),
      h = Math.round(e.h * R),
      S = sets[i],
      ink = document.createElement('canvas'),
      x = ink.getContext('2d');
    ink.width = w;
    ink.height = h;
    ink.className = 'art';
    ink.setAttribute('aria-hidden', 'true');
    x.scale(R, R);
    const W1 = e.w,
      H1 = e.h;
    let low = 0;
    for (const c of e.children) if (c.className !== 'art') low = Math.max(low, c.offsetTop + c.offsetHeight);
    const tally = new Map();
    for (let b = 0; b < N; b++)
      if (!S.spare[b] && box.T[b] !== T11) {
        const k = box.T[b] * 32 + box.C[b];
        tally.set(k, (tally.get(k) || 0) + 1);
      }
    const X = W1 * 0.055,
      bw = W1 * 0.89,
      bh = tall ? 50 : 58,
      Y = H1 - 16 - bh,
      n = Math.floor(bw / 62),
      L = [...tally].sort((a, b) => b[1] - a[1]).slice(0, n);
    if (Y > low + 8) {
      x.fillStyle = 'rgba(255,255,255,.6)';
      x.strokeStyle = '#3f6478';
      x.lineWidth = 1.5;
      x.beginPath();
      x.roundRect(X, Y, bw, bh, 7);
      x.fill();
      x.stroke();
      L.forEach(([k, m], j) => {
        const cx = X + (bw * (j + 0.5)) / n,
          [a, d, hh] = TYPES[k >> 5],
          s = 7.4,
          col = k & 31,
          iso = (px, py, pz) => [
            cx + (px - pz) * s * 0.87,
            Y + bh * 0.42 + (px + pz) * s * 0.5 - (py - 0.4) * s,
          ],
          poly = (P, f) => {
            x.fillStyle = f;
            x.beginPath();
            P.forEach((p, i) => (i ? x.lineTo(...iso(...p)) : x.moveTo(...iso(...p))));
            x.closePath();
            x.fill();
            x.strokeStyle = 'rgba(0,0,0,.5)';
            x.lineWidth = 0.7;
            x.stroke();
          },
          A = a / 2,
          D = d / 2;
        poly(
          [
            [-A, 0, D],
            [A, 0, D],
            [A, hh, D],
            [-A, hh, D],
          ],
          tint(col, 0.84),
        );
        poly(
          [
            [A, 0, D],
            [A, 0, -D],
            [A, hh, -D],
            [A, hh, D],
          ],
          tint(col, 0.62),
        );
        poly(
          [
            [-A, hh, D],
            [A, hh, D],
            [A, hh, -D],
            [-A, hh, -D],
          ],
          tint(col, 1.06),
        );
        for (let q = 0; q < d; q++)
          for (let p = 0; p < a; p++) {
            const [ex, ey] = iso(p + 0.5 - A, hh, q + 0.5 - D);
            x.strokeStyle = 'rgba(0,0,0,.45)';
            x.fillStyle = tint(col, 0.84);
            x.beginPath();
            x.ellipse(ex, ey, s * 0.32, s * 0.19, 0, 0, 7);
            x.fill();
            x.stroke();
            x.fillStyle = tint(col, 1.06);
            x.beginPath();
            x.ellipse(ex, ey - s * 0.2, s * 0.32, s * 0.19, 0, 0, 7);
            x.fill();
            x.stroke();
          }
        x.fillStyle = '#17212b';
        x.font = `700 11px ${getComputedStyle(document.body).fontFamily}`;
        x.textAlign = 'center';
        x.fillText(m + '×', cx, Y + bh - 7);
      });
      const free = Y - low - 20;
      if (free > 84 && true) {
        const two = free > bw * 0.56,
          hh = two ? (free - 14) / 2 : free,
          parts = two ? [0.34, 0.72] : [0.42];
        parts.forEach((p, m) => {
          const y = low + 10 + m * (hh + 14);
          drawStep(x, S, p, X, y, bw * (two ? 0.92 : 1), hh);
          if (m) {
            x.strokeStyle = x.fillStyle = '#ff6a1c';
            x.lineWidth = 4;
            x.lineCap = 'round';
            const ax = X + bw - 12,
              ay = y - 30;
            x.beginPath();
            x.moveTo(ax - 16, ay);
            x.quadraticCurveTo(ax + 4, ay + 4, ax, ay + 32);
            x.stroke();
            x.beginPath();
            x.moveTo(ax - 9, ay + 27);
            x.lineTo(ax + 8, ay + 29);
            x.lineTo(ax - 2, ay + 44);
            x.fill();
          }
        });
      }
    }
    e.querySelector('.art')?.remove();
    e.prepend(ink);
    const c = document.createElement('canvas'),
      y = c.getContext('2d');
    c.width = w;
    c.height = h;
    y.fillStyle = BLUEP[i - 1];
    y.fillRect(0, 0, w, h);
    const g = y.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(20,40,60,.30)');
    g.addColorStop(0.035, 'rgba(20,40,60,.04)');
    g.addColorStop(0.12, 'rgba(255,255,255,.25)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    y.fillStyle = g;
    y.fillRect(0, 0, w, h);
    y.fillStyle = ['', '#0c5bc4', '#2f9c44', '#cf1f14', '#ff6a1c', '#0c5bc4'][i];
    y.fillRect(0, h - 6 * R, w, 6 * R);
    y.drawImage(ink, 0, 0);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
  function pages() {
    for (const p of paper) {
      scene.remove(p);
      p.material.map.dispose();
      p.material.dispose();
      p.geometry.dispose();
    }
    paper.length = 0;
    for (let i = 1; i <= LAST; i++) {
      const m = new T.Mesh(
        sheetGeo(),
        new T.MeshStandardMaterial({ map: pageArt(i), roughness: 0.42, side: T.DoubleSide }),
      );
      m.receiveShadow = m.castShadow = true;
      m.frustumCulled = false;
      paper.push(m);
      scene.add(m);
    }
  }
  // the board for a moment: the slab for the first stop, the booklet for the others
  const boardAt = (u) => {
    const i = clamp(Math.floor(u), 1, LAST - 1),
      k = clamp(u - i),
      e = smooth(0.2, 0.8, k),
      a = viewOf(i).board,
      b = viewOf(i + 1).board;
    return { at: a.at.clone().lerp(b.at, e), w: mix(a.w, b.w, e), h: mix(a.h, b.h, e), lean: a.lean };
  };
  const turned = (i, u) => smooth(0.06, 0.52, u - i); // how far page i has been turned over
  function layPages() {
    const off = 1 - smooth(0.42, 0.86, u);
    {
      const b = viewOf(0).board,
        d = smooth(0.02, 0.3, u),
        U = V(0, Math.cos(b.lean), -Math.sin(b.lean)),
        n = V(0, Math.sin(b.lean), Math.cos(b.lean)),
        pad = b.w * 0.012;
      slab.visible = d < 1;
      slab.scale.set(b.w + pad * 2, b.h + pad * 2, 1.1);
      slab.rotation.x = -b.lean;
      slab.position
        .copy(b.at)
        .addScaledVector(V(1, 0, 0), b.w / 2)
        .addScaledVector(U, b.h / 2)
        .addScaledVector(n, -0.58);
      slab.position.y -= d * d * 22;
      slab.position.z += d * 16;
      slab.updateMatrixWorld();
    }
    const b = boardAt(Math.max(1, u));
    b.at.x -= off * off * (b.w + 70);
    b.at.y += Math.sin(off * Math.PI) * 1.5;
    paper.forEach((m, n) => {
      const i = n + 1,
        t = i === LAST ? 0 : turned(i, u);
      m.visible = off < 0.999 && t < 1 && i <= Math.ceil(u + 0.05) + 1;
      if (!m.visible) return;
      const pos = m.geometry.attributes.position,
        nor = m.geometry.attributes.normal,
        S = 24,
        U = [0, Math.cos(b.lean), -Math.sin(b.lean)],
        Nn = [0, Math.sin(b.lean), Math.cos(b.lean)],
        th = Math.PI * 1.04 * t,
        curl = 1.5 * Math.sin(Math.PI * t);
      let x = 0,
        z = 0.12 * (LAST - i);
      for (let s = 0; s <= S; s++) {
        const f = th + curl * (0.5 - s / S) - 0.03 * Math.sin((s / S) * Math.PI) * (1 - t);
        if (s) {
          x += (Math.cos(f) * b.w) / S;
          z += (Math.sin(f) * b.w) / S;
        }
        for (let r = 0; r < 2; r++) {
          const h = r ? 0 : b.h,
            k = r * (S + 1) + s;
          pos.setXYZ(k, b.at.x + x, b.at.y + U[1] * h + Nn[1] * z, b.at.z + U[2] * h + Nn[2] * z);
          nor.setXYZ(k, -Math.sin(f), Nn[1] * Math.cos(f), Nn[2] * Math.cos(f));
        }
      }
      pos.needsUpdate = nor.needsUpdate = true;
    });
    leaves.forEach((e, i) => {
      const show =
          i === 0
            ? 1 - smooth(0.02, 0.14, u)
            : u < i
              ? smooth(0.58, 0.8, u - i + 1)
              : 1 - smooth(0.04, 0.13, u - i),
        on = show > 0.01;
      if (on !== e.on) {
        e.on = on;
        e.classList.toggle('on', on);
      }
      if (!on) return;
      e.style.opacity = i === 0 || tall ? show * (1 - hush) : show;
      let c;
      if (i === 0) {
        const s = viewOf(0).board,
          d = smooth(0.02, 0.3, u),
          U = V(0, Math.cos(s.lean), -Math.sin(s.lean)),
          a = s.at.clone();
        a.y -= d * d * 22;
        a.z += d * 16;
        c = [
          a.clone().addScaledVector(U, s.h),
          a
            .clone()
            .addScaledVector(U, s.h)
            .add(V(s.w, 0, 0)),
          a.clone().add(V(s.w, 0, 0)),
          a,
        ];
      } else {
        const g = paper[i - 1].geometry.attributes.position,
          S = 24;
        c = u > i ? null : [[0], [S], [S + S + 1], [S + 1]].map(([k]) => V(g.getX(k), g.getY(k), g.getZ(k)));
        if (!c) c = e.last;
        else e.last = c;
        if (u > i) {
          const U = V(0, Math.cos(b.lean), -Math.sin(b.lean));
          c = [
            b.at.clone().addScaledVector(U, b.h),
            b.at
              .clone()
              .addScaledVector(U, b.h)
              .add(V(b.w, 0, 0)),
            b.at.clone().add(V(b.w, 0, 0)),
            b.at.clone(),
          ];
        }
      }
      const R = c.map((p) => {
          p.project(cam);
          return [(p.x * 0.5 + 0.5) * W, (0.5 - p.y * 0.5) * H];
        }),
        w = e.w,
        h = e.h,
        [A, B, D, E] = R,
        dx1 = B[0] - D[0],
        dx2 = E[0] - D[0],
        dy1 = B[1] - D[1],
        dy2 = E[1] - D[1],
        sx = A[0] - B[0] + D[0] - E[0],
        sy = A[1] - B[1] + D[1] - E[1],
        det = dx1 * dy2 - dx2 * dy1,
        g = (sx * dy2 - dx2 * sy) / det,
        k = (dx1 * sy - sx * dy1) / det;
      const M3 = `matrix3d(${[(B[0] - A[0] + g * B[0]) / w, (B[1] - A[1] + g * B[1]) / w, 0, g / w, (E[0] - A[0] + k * E[0]) / h, (E[1] - A[1] + k * E[1]) / h, 0, k / h, 0, 0, 1, 0, A[0], A[1], 0, 1].map((x) => +x.toFixed(7)).join()})`;
      if (M3 !== e.was) e.style.transform = e.was = M3;
    });
  }
  function fit() {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    if (!W || !H) return;
    if (innerWidth / innerHeight < 0.9 !== tall) unpack();
    look.size(W, H, Math.min(devicePixelRatio, phone ? 2 : 1.75));
    const y = scrollY;
    tops = acts.map((a) => a.getBoundingClientRect().top + y);
    views = VIEW.map((s, i) => frameUp(s, sets[i]));
    leaves.forEach((e, i) => {
      const R = views[i].board.rect;
      for (let k = tall ? 1 : clamp(Math.min(W / 1280, H / 800), 1, 2); k > 0.74; k -= 0.03) {
        e.w = ((R[2] - R[0]) * W) / k;
        e.h = ((R[3] - R[1]) * H) / k;
        e.style.width = e.w + 'px';
        e.style.height = e.h + 'px';
        let low = 0;
        for (const c of e.children)
          if (c.className !== 'art') low = Math.max(low, c.offsetTop + c.offsetHeight);
        if (low < e.h - 14) break;
      }
    });
    pages();
    if (far) {
      if (alt) far.v = frameUp(VIEW[far.i], sets[5]);
      else {
        far = null;
        farK = 0;
      }
    }
    fresh = moved = true;
  }

  /* where the reader is */
  let pinned = pin || 0;
  const where = () => {
    if (pin != null) return pinned;
    const y = scrollY;
    let i = 0;
    while (i < acts.length - 1 && y >= tops[i + 1] - 1) i++;
    if (i >= LAST) return LAST;
    const k = clamp((y - tops[i]) / Math.max(1, tops[i + 1] - tops[i]));
    return calm ? Math.round(i + k) : i + smooth(0.3, 1, k);
  };
  const S1 = { c: [0, 0, 0] },
    mixV = (a, b, k) => ({
      ...a,
      ...Object.fromEntries(['pitch', 'sx', 'sy'].map((n) => [n, mix(a[n], b[n], k)])),
      d: Math.exp(mix(Math.log(a.d), Math.log(b.d), k)),
      c: a.c.map((v, n) => mix(v, b.c[n], k)),
      board: {
        ...a.board,
        at: a.board.at.clone().lerp(b.board.at, k),
        w: mix(a.board.w, b.board.w, k),
        h: mix(a.board.h, b.board.h, k),
      },
    });
  let far = null,
    farK = 0,
    hush = 0;
  const viewOf = (i) => (far?.i === i && farK > 0 ? mixV(views[i], far.v, smooth(0, 1, farK)) : views[i]);
  function shoot(u) {
    const i = Math.min(LAST - 1, Math.floor(u)),
      k = u - i,
      a = viewOf(i),
      b = viewOf(i + 1),
      e = smooth(0.1, 0.9, k),
      far = 1 + 0.1 * Math.sin(k * Math.PI);
    for (const n of ['pitch', 'sx', 'sy']) S1[n] = mix(a[n], b[n], e);
    S1.d = Math.exp(mix(Math.log(a.d), Math.log(b.d), e)) * far;
    for (let n = 0; n < 3; n++) S1.c[n] = mix(a.c[n], b.c[n], e);
    S1.x = sway.x * 0.05;
    S1.y =
      -sway.y * 0.025 +
      (state.shock > 0.5 && !still ? 0.004 * Math.sin(time.value * 80) * (state.shock - 0.5) * 2 : 0);
    aimCam(S1);
    look.lens.focus = S1.d - 6;
    const w = Math.max(...[a, b].map((s, n) => (n ? e : 1 - e) * 1)),
      B = sets[Math.round(u)].box,
      r = Math.max(mix(rad(i), rad(i + 1), e), farK > 0 ? rad(5) : 0, fall ? 78 : 0),
      sc = sun.shadow.camera;
    aim.position.set(S1.c[0], S1.c[1] * 0.8, 2);
    sun.position.set(-62, 84, 78).add(aim.position);
    if (Math.abs(sc.right - r) > 0.01) {
      Object.assign(sc, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 300 });
      sc.updateProjectionMatrix();
      moved = true;
    }
  }
  const rad = (i) => {
    const B = sets[i].box;
    return Math.hypot(B[1] - B[0], B[3] - B[2]) * 0.56 + 7;
  };
  look.lens = {
    ...look.lens,
    blur: phone ? 0.3 : 0.55,
    exposure: 1.0,
    vignette: 0.45,
    sat: 1.1,
    glow: 0.55,
    grain: 0.018,
    ao: [1.3, 1.25, 700],
    fog: [0, 0, 0, 0],
  };

  /* taking a brick out, and putting it somewhere */
  const inv = (q, a) => {
    const [x, y, z, w] = [-q[0], -q[1], -q[2], q[3]],
      tx = 2 * (y * a[2] - z * a[1]),
      ty = 2 * (z * a[0] - x * a[2]),
      tz = 2 * (x * a[1] - y * a[0]);
    return [
      a[0] + w * tx + y * tz - z * ty,
      a[1] + w * ty + z * tx - x * tz,
      a[2] + w * tz + x * ty - y * tx,
    ];
  };
  function pick(cx, cy, not = -1) {
    aimCam(S1);
    const d = ray(cx / W, cy / H),
      o = cam.position,
      qv = [0, 0, 0, 1];
    let best = 1e9,
      id = -1,
      side = 1;
    for (let i = 0; i < N; i++) {
      if (i === not) continue;
      const k = i * 4,
        x = P[k] - o.x,
        y = P[k + 1] - o.y,
        z = P[k + 2] - o.z,
        t = x * d.x + y * d.y + z * d.z;
      if (t < 0) continue;
      const e = x * x + y * y + z * z - t * t;
      if (e > 6) continue;
      turnTo(Q, i, qv);
      const a = inv(qv, [-x, -y, -z]),
        b = inv(qv, [d.x, d.y, d.z]),
        [w, dd, h] = TYPES[box.T[i]],
        S = [w / 2, h / 2, dd / 2];
      let n = -1e9,
        f = 1e9,
        ax = 1;
      for (let m = 0; m < 3; m++) {
        const p = (-S[m] - a[m]) / b[m],
          r = (S[m] - a[m]) / b[m],
          lo = Math.min(p, r),
          hi = Math.max(p, r);
        if (lo > n) {
          n = lo;
          ax = m;
        }
        f = Math.min(f, hi);
      }
      if (n < f && n > 0 && n < best) {
        best = n;
        id = i;
      }
    }
    const g = (-0.0 - o.y) / d.y;
    if (g > 0 && g < best) {
      best = g;
      id = -1;
    }
    return { id, at: o.clone().addScaledVector(d, best) };
  }
  function spot(b, at, r) {
    const [w, d, h] = TYPES[box.T[b]],
      a = r % 2 ? d : w,
      e = r % 2 ? w : d,
      on = Math.abs(at.x) < EDGE && at.z > -17 && at.z < 25,
      x = on ? Math.round(at.x - a / 2) + a / 2 : at.x,
      z = on ? Math.round(at.z - e / 2) + e / 2 : at.z;
    let y = on ? 0 : -0.34;
    for (let i = 0; i < N; i++) {
      if (i === b) continue;
      const [w2, d2, h2] = TYPES[box.T[i]],
        k = i * 4;
      if (P[k + 1] < y - 1) continue;
      const s = 2 * (Q[k] * Q[k + 2] + Q[k + 1] * Q[k + 3]),
        up = Math.abs(1 - 2 * (Q[k] ** 2 + Q[k + 2] ** 2)) > 0.9,
        c = Math.abs(s) > 0.7,
        A = up ? (c ? d2 : w2) : 1,
        E = up ? (c ? w2 : d2) : 1;
      if (Math.abs(P[k] - x) < (A + a) / 2 - 0.06 && Math.abs(P[k + 2] - z) < (E + e) / 2 - 0.06) {
        const t = P[k + 1] + (up ? h2 : 1) / 2;
        if (t > y) y = t;
      }
    }
    return [x, y + h / 2, z];
  }
  const quarter = (r) => [0, Math.sin((r * Math.PI) / 4), 0, Math.cos((r * Math.PI) / 4)];
  function grab(b) {
    const S = alt || sets[Math.round(u)],
      q = [Q[b * 4], Q[b * 4 + 1], Q[b * 4 + 2], Q[b * 4 + 3]],
      yaw = Math.round((2 * Math.atan2(q[1], q[3])) / (Math.PI / 2));
    held = {
      b,
      S,
      r: ((yaw % 4) + 4) % 4,
      p: [P[b * 4], P[b * 4 + 1], P[b * 4 + 2]],
      to: null,
      q,
      was: [S.P.slice(b * 3, b * 3 + 3), S.Q.slice(b * 4, b * 4 + 4), S.G[b]],
    };
    S.G[b] = 0;
    S.movers = null;
    moved = true;
    sound.pull();
    canvas.classList.add('grab');
  }
  function let_go() {
    const h = held;
    if (!h) return;
    held = null;
    canvas.classList.remove('grab');
    const p = h.to || h.p;
    h.S.P.set(p, h.b * 3);
    h.S.Q.set(quarter(h.r), h.b * 4);
    h.S.up[h.b] = p[1];
    h.S.spare[h.b] = 0;
    h.S.movers = null;
    moved = true;
    if (live) {
      land = { b: h.b, y: 1.3, v: 0 };
    } else moved = true;
    sound.click(1);
  }
  const put_back = () => {
    const { S, b, was } = held;
    S.P.set(was[0], b * 3);
    S.Q.set(was[1], b * 4);
    S.G[b] = was[2];
    S.movers = null;
    moved = true;
    held = null;
    canvas.classList.remove('grab');
  };
  let land = null,
    down = null;
  const settled = () => !fall && !trip && Math.abs(u - Math.round(u)) < 0.02 && launch == null;
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button || !settled()) return;
    down = {
      x: e.clientX,
      y: e.clientY,
      id: e.pointerId,
      hit: pick(e.clientX, e.clientY, held?.b ?? -1),
      touch: e.pointerType !== 'mouse',
      drag: false,
    };
    if (!down.touch) e.preventDefault();
  });
  addEventListener(
    'pointermove',
    (e) => {
      sway.tx = (e.clientX / W) * 2 - 1;
      sway.ty = clamp((e.clientY / H) * 2 - 1, -1, 1);
      if (e.pointerType === 'mouse') point = [e.clientX, e.clientY, e.target === canvas];
      if (
        down &&
        e.pointerId === down.id &&
        !down.drag &&
        Math.hypot(e.clientX - down.x, e.clientY - down.y) > 7
      ) {
        down.drag = true;
        if (
          !held &&
          down.hit.id >= 0 &&
          settled() &&
          !(down.touch && Math.abs(e.clientY - down.y) > Math.abs(e.clientX - down.x))
        ) {
          const j = tileAt(down.hit.id);
          if (j >= 0) down.paint = 1 - want[j];
          else grab(down.hit.id);
        }
      }
      if (down?.paint != null) {
        const j = tileAt(pick(e.clientX, e.clientY).id);
        if (j >= 0) dab(j, down.paint);
      } else if (held) follow(e.clientX, e.clientY);
    },
    { passive: true },
  );
  const drop1 = (e) => {
    if (!down || e.pointerId !== down.id) return;
    const d = down;
    down = null;
    if (e.type === 'pointercancel') {
      if (held && d.drag) put_back();
      return;
    }
    if (d.paint != null) return;
    if (d.drag) {
      if (held) let_go();
      return;
    }
    if (held) {
      follow(e.clientX, e.clientY);
      let_go();
      return;
    }
    if (d.hit.id < 0) {
      ripple(d.hit.at);
      return;
    }
    tap(d.hit.id, e);
  };
  addEventListener('pointerup', drop1);
  addEventListener('pointercancel', drop1);
  const follow = (x, y) => {
    const h = pick(x, y, held.b);
    held.to = spot(held.b, h.at, held.r);
    held.xy = [x, y];
    if (!live) {
      moved = true;
      draw1();
    }
  };
  const tileAt = (b) => {
      if (b < 0 || box.T[b] !== T11) return -1;
      const M = (alt || sets[Math.round(u)]).mos;
      return M ? M.id.indexOf(b) : -1;
    },
    dab = (j, on) => {
      const i = Math.round(u);
      if (i === 5 || alt) {
        if (!blank) {
          blank = true;
          drawn.fill(0);
          on = 1;
          if (down?.paint != null) down.paint = 1;
        }
        if (drawn[j] !== on) {
          drawn[j] = on;
          asked = -1;
          sound.click(0.35);
        }
      } else if (touch[j] <= 0) {
        touch[j] = 1.4;
        sound.click(0.35);
      }
      if (!live) draw1();
    };
  function tap(b, e) {
    const i = Math.round(u),
      S = alt || sets[i],
      j = tileAt(b);
    if (j >= 0) return dab(j, i === 5 || alt ? 1 - drawn[j] : 1);
    const g = S.G[b];
    if (i === 3 && g && S.keys?.includes(g)) {
      mine = true;
      clearTimeout(rested);
      rested = setTimeout(() => (mine = false), 6000);
      return typeKey('QWERTYUIOPASDFGHJKLZXCVBNM. '[S.keys.indexOf(g)]);
    }
    if (g) {
      state.jump = 1;
      sound.squeak();
      return;
    }
    grab(b);
    follow(e.clientX, e.clientY);
  }
  const ripple = (at) => {
    const M = (alt || sets[Math.round(u)]).mos;
    if (!M?.flat) return;
    for (let j = 0; j < 576; j++) {
      const b = M.id[j] * 4,
        d = Math.hypot(P[b] - at.x, P[b + 2] - at.z);
      if (d < 5) touch[j] = 0.6 + d * 0.15;
    }
  };
  let point = null,
    rested = 0,
    hover = -1,
    looked = 0;
  addEventListener('keydown', (e) => {
    if (held) {
      if (e.key === 'Escape') {
        put_back();
        if (!live) draw1();
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        held.r = (held.r + 1) % 4;
        if (held.xy) follow(...held.xy);
        return;
      }
    }
    if (
      Math.round(u) !== 3 ||
      Math.abs(u - 3) > 0.1 ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      (e.target.matches?.('input, a, button') && e.key.length > 1) ||
      e.target.matches?.('input')
    )
      return;
    if (e.key.length === 1 && (e.key !== ' ' || typed.at(-1))) {
      if (!mine) {
        typed = [''];
        mine = true;
      }
      if (e.key === ' ') e.preventDefault();
      typeKey(e.key);
    } else if (e.key === 'Enter' && e.target === document.body) typeKey('\n');
    else if (e.key === 'Backspace') typeKey('\b');
    else return;
    clearTimeout(rested);
    rested = setTimeout(() => (mine = false), 6000);
  });
  canvas.addEventListener('contextmenu', (e) => {
    if (held) {
      e.preventDefault();
      held.r = (held.r + 1) % 4;
      follow(e.clientX, e.clientY);
    }
  });

  /* one moment */
  let live = !still,
    uWas = -1,
    clicking = 0,
    hot = -1,
    turn = 0;
  function tick(dt, show = true) {
    time.value += dt;
    const go = where(),
      before = u;
    u =
      still || pin != null
        ? go
        : u +
          clamp(
            (go - u) * (1 - Math.exp(-dt * 7)),
            -dt * Math.max(0.62, Math.abs(go - u) * 0.9),
            dt * Math.max(0.62, Math.abs(go - u) * 0.9),
          );
    if (Math.abs(go - u) < 3e-4) u = go;
    if (u !== before) moved = true;
    if (alt && Math.abs(u - far.i) > 0.5) {
      alt = null;
      sorting(false);
      moved = true;
    }
    if (Math.abs(u - Math.round(u)) > 0.04) {
      if (alt || fall) {
        const was = !!fall;
        fall = null;
        if (alt) {
          alt = null;
          sorting(false);
        }
        if (was) state.lit = 0;
        send(1.4, 0.5);
      }
      if (held) let_go();
      if (launch != null) {
        launch = null;
        state.rise = state.shake = 0;
      }
    }
    kinds(u - Math.floor(u) > 0.5 ? Math.ceil(u) : Math.floor(u));
    hush = clamp(hush + (fall && fall.t > 0.5 ? 5 : -0.7) * dt);
    {
      const k = alt ? 1 : 0;
      if (farK !== k) {
        farK = still ? k : clamp(farK + (Math.sign(k - farK) * dt) / 1.8);
        moved = true;
      }
    }
    for (const a of ['x', 'y']) {
      const d = sway['t' + a] - sway[a];
      sway[a] = Math.abs(d) < 0.004 ? sway['t' + a] : sway[a] + d * (1 - Math.exp(-dt * 3));
    }
    if (live) act(dt);
    const flips = tiles(dt);
    if (trip) {
      trip.t += dt / trip.dur;
      if (trip.t >= 1.05) trip = null;
      moved = true;
    }
    if (live || moved) {
      if (fall) tumble(dt);
      else {
        const c = pose(live && !moved && !trip && !held && !land && u === uWas && hover === hot);
        hot = hover;
        if ((c && u !== uWas) || (c && trip)) clicking += c;
      }
      uWas = u;
      turnTiles();
      if (held) {
        const b = held.b,
          t = held.to || held.p,
          l = 1 - Math.exp(-dt * 16);
        for (let n = 0; n < 3; n++) held.p[n] += (t[n] + (n === 1 ? 0.9 : 0) - held.p[n]) * (live ? l : 1);
        const Qh = mulq([Math.sin(0.06), 0, Math.sin(-0.05), 1], quarter(held.r));
        P.set(held.p, b * 4);
        Q.set(Qh, b * 4);
      }
      if (land) {
        land.v += dt * 60;
        land.y -= land.v * dt;
        if (land.y <= 0) {
          land = null;
        } else P[land.b * 4 + 1] += land.y;
      }
      if (live && point?.[2] && !held && !down && settled() && time.value - looked > 0.09) {
        looked = time.value;
        const h = pick(point[0], point[1]).id,
          j = tileAt(h);
        if (j >= 0 && Math.round(u) !== 5) touch[j] = 0.5;
        if (h !== hover) {
          hover = h;
          canvas.classList.toggle('can', h >= 0);
        }
      }
      if (hover >= 0 && !held && settled() && !(alt || sets[Math.round(u)]).G[hover] && box.T[hover] !== T11)
        P[hover * 4 + 1] = (alt || sets[Math.round(u)]).P[hover * 3 + 1] + 0.22;
      for (const h of heaps) h.touch();
      if (moved || trip || fall || held || land || u !== Math.round(u) || !(turn++ % (phone ? 3 : 2)))
        look.r.shadowMap.needsUpdate = true;
      fresh = true;
    }
    if (clicking) {
      sound.clicks(clicking);
      clicking = 0;
    }
    if (!show || !fresh || !W) return false;
    moved = fresh = false;
    shoot(clamp(u, 0, LAST));
    layPages();
    const s = Math.round(u);
    if (root.dataset.stop !== '' + s) root.dataset.stop = s;
    scene.updateMatrixWorld();
    look.render(scene, cam);
    return true;
  }
  const draw1 = () => {
    moved = true;
    tick(0.016);
  };

  /* the buttons */
  const on = (s, f) => $(s)?.addEventListener('click', f);
  on('[data-bang]', bang);
  on('[data-tip]', tip);
  on('[data-sort]', () => {
    sortOut();
    if (!live) draw1();
  });
  on('[data-launch]', () => {
    if (launch == null && live) {
      launch = 0;
      sound.launch();
    }
  });
  on('[data-clap]', () => {
    state.jump = 1;
    sound.clap();
    if (!live) return;
  });
  $('[data-type]')?.addEventListener('input', (e) => {
    const s = e.target.value.replace(/[^ -~]/g, '');
    mine = true;
    clearTimeout(rested);
    rested = setTimeout(() => (mine = false), 9000);
    typed = [s.slice(0, 6), s.slice(6, 12)];
    if (s) {
      const n = 'QWERTYUIOPASDFGHJKLZXCVBNM.'.indexOf(s.at(-1).toUpperCase());
      state.key[n < 0 ? 27 : n] = 1;
    }
    typed = typed.map((t) => t.toUpperCase());
    sound.key();
    asked = -1;
    if (!live) draw1();
  });
  $$('.talks li').forEach((e, i) => {
    for (const t of ['pointerenter', 'focusin'])
      e.addEventListener(t, () => {
        talk = i;
        asked = -1;
        if (!live) draw1();
      });
    for (const t of ['pointerleave', 'focusout'])
      e.addEventListener(t, () => {
        talk = -1;
      });
  });
  addEventListener('focusin', (e) => {
    const l = e.target.closest?.('.leaf');
    if (!l || pin != null) return;
    const i = leaves.indexOf(l);
    if (i >= 0 && Math.abs(where() - i) > 0.02)
      scrollTo({ top: tops[i] + (i ? 2 : 0), behavior: calm ? 'instant' : 'smooth' });
  });
  for (const a of $$('a[href^="#"]'))
    a.addEventListener('click', (e) => {
      const i =
        a.getAttribute('href') === '#top' ? 0 : acts.findIndex((x) => '#' + x.id === a.getAttribute('href'));
      if (i < 0) return;
      e.preventDefault();
      scrollTo({ top: tops[i] + (i ? 2 : 0), behavior: calm ? 'instant' : 'smooth' });
      if (i) {
        acts[i].tabIndex = -1;
        acts[i].focus({ preventScroll: true });
      }
    });
  const sound = noises($('[data-sound]'));

  /* frames */
  let last = 0,
    slow = 0;
  function frame(now) {
    const raw = Math.max(0, now - last) / 1000;
    last = now;
    if (document.hidden) {
      requestAnimationFrame(frame);
      return;
    }
    let left = Math.min(raw, 0.25),
      drew = false;
    while (left > 0.05) {
      tick(0.05, false);
      left -= 0.05;
    }
    drew = tick(left);
    if (drew && raw < 1.5) {
      if (raw > 1 / 38) slow += Math.min(raw, 0.5);
      else slow = Math.max(0, slow - raw * 0.5);
      if (slow > 1.3 && look.scale > 0.42) {
        slow = -0.8;
        look.scale = Math.max(0.42, look.scale * 0.8);
        if (look.scale < 0.7) look.samples = Math.min(look.samples, 2);
        look.size(W, H, Math.min(devicePixelRatio, phone ? 2 : 1.75));
      }
    }
    requestAnimationFrame(frame);
  }
  const run = (n) => {
      for (let i = 0; i < n; i++) {
        moved = true;
        tick(0.05, n - i < 2);
      }
    },
    HUE = [0, 1, 4, 9, 7, 18, 20, 2, 16, 17, 13, 14, 10, 6, 0, 11, 5, 3, 1.5, 19];
  unpack();
  fit();
  u = where();
  addEventListener('resize', () => {
    fit();
    if (!live) draw1();
  });
  document.fonts?.ready.then(() => {
    if (W) {
      fit();
      if (!live) draw1();
    }
  });
  document.addEventListener('visibilitychange', () => {
    last = performance.now();
  });
  if (calm) {
    typed = [words.name.split(' ')[0]?.slice(0, 6).toUpperCase() || '', ''];
    for (const b of $$('.moves')) b.hidden = true;
  } else if (still) typed = ['HELLO', 'WORLD'];
  if (!live)
    addEventListener(
      'scroll',
      () => {
        cancelAnimationFrame(start.z);
        start.z = requestAnimationFrame(draw1);
      },
      { passive: true },
    );
  if (pin == null) {
    draw1();
    root.classList.add('lit');
    if (live) {
      last = performance.now();
      requestAnimationFrame(frame);
    } else {
      draw1();
    }
    return;
  }
  root.classList.add('lit');
  canvas.style.transition = 'none';
  window.world = {
    run,
    look,
    state,
    bang,
    tip,
    sort: sortOut,
    launch: () => {
      launch = 0;
    },
    type: (s) => {
      typed = s;
      mine = true;
    },
    get n() {
      return N;
    },
    pick,
    grab,
    follow,
    let_go,
    get sets() {
      return sets;
    },
    cam,
    scene,
  };
  window.photograph = (at, n = 20) => {
    pinned = u = at;
    const i = Math.min(LAST, Math.round(at));
    scrollTo({ top: tops[i] + (i ? 2 : 0), behavior: 'instant' });
    run(n);
    return [look.tris, look.calls];
  };
  run(+(q.get('warm') || 24));
  console.info('bricks', N, 'tris', look.tris, 'calls', look.calls, 'made in', Math.round(performance.now()));
  document.title += ' ready';
}
