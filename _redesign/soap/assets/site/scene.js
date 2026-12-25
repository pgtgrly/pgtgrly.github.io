// Soap films on wire frames, in an old wash house early in the morning. One unit of the world is one millimetre.
import * as T from './kit/three.min.js';
import { V, paint, at, ball, can, join } from './kit/geo.js';
import { clamp, mix, smooth, TAU } from './kit/shape.js';
import { colours, ROOM, FILM, THREAD, solid, Views } from './soap/optics.js';
import { NOISE } from './soap/noise.js';
import { Flow } from './soap/flow.js';
import { sign, shape, loops, wire } from './soap/wire.js';
import { Foam, Drops } from './soap/foam.js';
import { Skin, skinMaterial, cube, tetra, helix, rings } from './soap/frames.js';
import { house, waterAt, TUB, POOL, RIPS } from './soap/house.js';
import { SUN } from './soap/morning.js';
import { Lens } from './soap/lens.js';
import { props } from './soap/props.js';
import { sounds } from './soap/sound.js';
import { tiles as spelt } from './words.js';

const root = document.documentElement,
  $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  q = new URLSearchParams(location.search),
  canvas = $('.world'),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = reduced || q.has('still'),
  pinned = q.has('u'),
  any = Math.random,
  tall = () => innerWidth < innerHeight * 0.9;
const r = new T.WebGLRenderer({
  canvas,
  antialias: false,
  alpha: false,
  powerPreference: 'high-performance',
});
r.setClearColor(0, 0);
r.autoClear = false;
r.outputColorSpace = T.LinearSRGBColorSpace;
r.toneMapping = T.NoToneMapping;
r.setPixelRatio(1);
const gl = r.getContext(),
  card = gl.getExtension('WEBGL_debug_renderer_info'),
  soft =
    /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '',
    ) && !q.has('fine');
canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit'));
canvas.addEventListener('webglcontextrestored', () => location.reload());
const val = (v) => ({ value: v }),
  rip = Array.from({ length: RIPS }, () => new T.Vector4(0, 0, 9, 0)),
  blank = new T.DataTexture(new Uint8Array(4), 1, 1);
blank.needsUpdate = true;
// what everything in the room shares
const u = {
  uLut: val(colours()),
  uGain: val(4.2),
  uHue: val(0.94),
  uTime: val(3),
  uOpen: val(0),
  uCast: val(0),
  uThread: val(4.6),
  uFloor: val(-1e5),
  uClip: val(-1e5),
  uMirror: val(null),
  uMirOn: val(0),
  uMirY: val(0),
  uMVP: val(new T.Matrix4()),
  uLight: val(blank),
  uLV: val(new T.Matrix4()),
  uFocus: val(V()),
  uNear: val(-20),
  uGarden: val(blank),
  uGard: val(0),
  uRip: val(rip),
};
const HANG = { name: tall() ? 1700 : 1590 },
  SPOT = [
    [0, HANG.name, -1000],
    [-2450, 1310, 3450],
    [1180, 1400, -900],
    [3590, 1330, -1300],
    [7050, 1720, 2950],
    [8700, 1350, -1000],
  ];
const V0 = new Views(r, u, soft ? 1024 : 2048),
  views = SPOT.map((p, i) => V0.at(p, i !== 1)),
  sheet = new Flow(r, 192, 192, null, { rounds: 8, bulge: false }),
  uSoap = val(sheet.thick),
  steels = views.map((v) => solid({ ...u, ...v }));
const back = new T.Scene(),
  front = new T.Scene(),
  cam = new T.PerspectiveCamera(30, 1, 60, 60000),
  H0 = house(u, { cells: soft ? 200 : 300, layers: soft ? 2 : 3, leaves: soft ? 0.7 : 1 }),
  env = { uEnv: val(null), uEnvP: val(V()), uEnvS: val(new T.Vector2()) },
  foam = new Foam({ ...u, ...env, uGain: val(3), uHue: val(0.86) }, uSoap),
  suds = new Foam({ ...u, ...views[0], uGain: val(1.9), uThread: val(2.2) }, uSoap),
  drops = new Drops(u),
  P = props({ ...u, ...views[2] }),
  say = sounds(),
  lens = new Lens(r, u, { soft });
back.add(H0.F, H0.G, H0.B, H0.tw, H0.pool, H0.fan, ...H0.doors);
front.add(foam.mesh, suds.mesh, drops.mesh);
suds.up = 0;
suds.mesh.renderOrder = 2;
let W = 0,
  H = 0,
  scale = soft && !still && !pinned ? 0.5 : 1,
  t = 0,
  ready = false,
  down = 1,
  turned = false,
  shown = 0;
const metal = (g) => paint(g, '#c3ccd2', 0.16, 0.86);

/* ---- the name ---- */
let N = null;
const MAXL = 12;
function name() {
  if (N) {
    front.remove(N.g);
    N.g.traverse((o) => o.geometry?.dispose());
  }
  const small = tall(),
    wide = small ? 330 : 900,
    S = small
      ? sign(['PRANAV', 'GARG'], wide, [0.41, 0.42], 26)
      : sign(['PRANAV', 'GARG'], wide, [0.98, 1], Math.max(20, wide * 0.026)),
    pad = 16,
    fw = S.width + pad * 2,
    fh = S.height + pad * 2,
    gw = small ? 300 : soft ? 400 : 560,
    gh = Math.round((gw * fh) / fw),
    g = new T.Group(),
    tex = shape(S, gw, gh, pad),
    flow = new Flow(r, gw, gh, tex, { rounds: soft ? 9 : 14 }),
    rad = small ? 1.55 : clamp(wide / 520, 1.7, 2.6),
    parts = [],
    top = S.height / 2,
    L = S.letters;
  L.forEach((l, i) => {
    for (const p of loops(l, small ? 2 : 3)) parts.push(metal(wire(p, rad, true, 8)));
    l.on = 1;
    l.life = 46 + ((i * 7) % 40) + 12;
    l.t = l.life * (0.42 + ((i * 0.37) % 1) * 0.5);
    l.hole = [0, 0, -1];
    l.front = -1e5;
    l.wait = 0;
    l.tilt = [0, 0];
  });
  // everything hangs from a rail on two threads
  const hang = (x, y0, y1) =>
      parts.push(
        metal(
          wire(
            [
              [x, y0, 0],
              [x, y1, 0],
            ],
            rad * 0.62,
            false,
            6,
          ),
        ),
      ),
    tops = (l) => {
      let x = (l.x0 + l.x1) / 2,
        best = 1e9;
      for (let k = l.x0 + l.hw * 0.4; k < l.x1; k += 2) {
        let yy = l.y1 + 4;
        while (yy > l.y0 && l.d(k, yy) > 0) yy -= 1;
        const e = l.y1 - yy + Math.abs(k - (l.x0 + l.x1) / 2) * 0.12;
        if (e < best) {
          best = e;
          x = k;
        }
      }
      let yy = l.y1 + 4;
      while (yy > l.y0 && l.d(x, yy) > 0) yy -= 1;
      return [x, yy];
    },
    lows = (x, l) => {
      let yy = l.y0 - 4;
      while (yy < l.y1 && l.d(x, yy) > 0) yy += 1;
      return yy;
    },
    r1 = top + (small ? 13 : 17),
    r2 = S.letters.find((l) => l.row).y1 + (small ? 11 : S.rows[1] && Math.max(20, wide * 0.026) / 2),
    half = S.width / 2;
  for (const [yy, a] of [
    [r1, half + 14],
    [r2, half - 4],
  ])
    parts.push(
      metal(
        wire(
          [
            [-a - 7, yy + 6, 0],
            [-a - 3, yy + 1, 0],
            [-a, yy, 0],
            [0, yy, 0],
            [a, yy, 0],
            [a + 3, yy + 1, 0],
            [a + 7, yy + 6, 0],
          ],
          rad * 0.9,
          false,
          8,
        ),
      ),
    );
  for (const l of L) {
    const [x, yy] = tops(l),
      R = l.row ? r2 : r1;
    hang(x, R, yy);
    if (!l.row) {
      let bx = null;
      for (let k = l.x0 + 3; k < l.x1 - 2; k += 3) {
        const e = lows(k, l);
        if (e < l.y0 + 3) {
          bx = k;
          break;
        }
      }
      if (bx != null) hang(bx, r2, l.y0);
    }
  }
  for (const s of [-1, 1])
    parts.push(
      paint(
        wire(
          [
            [s * half * 0.64, r1, 0],
            [s * half * 0.64, r1 + 1400, 0],
          ],
          0.9,
          false,
          5,
        ),
        '#7d8890',
        0.7,
      ),
    );
  const wires = new T.Mesh(join(parts), steels[0]);
  wires.renderOrder = 1;
  g.add(wires);
  const m = new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: T.CustomBlending,
    blendSrc: T.OneFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
    uniforms: {
      ...u,
      ...views[0],
      uGain: { value: 7.2 },
      uHue: { value: 0.86 },
      S: { value: tex },
      uH: { value: null },
      uM: { value: null },
      uCell: { value: fw / gw },
      uPx2: { value: new T.Vector2(1 / gw, 1 / gh) },
      uSize: { value: new T.Vector2(fw, fh) },
      uHole: { value: Array.from({ length: MAXL }, () => new T.Vector4(0, 0, -1, -1e5)) },
      uTilt: { value: Array.from({ length: MAXL }, () => new T.Vector4()) },
      uMid: {
        value: Array.from({ length: MAXL }, (_, i) => {
          const l = L[i];
          return l
            ? new T.Vector4((l.x0 + l.x1) / 2, (l.y0 + l.y1) / 2, (l.y1 - l.y0) / 2, 0)
            : new T.Vector4(0, 0, 1, 0);
        }),
      },
    },
    vertexShader:
      'uniform sampler2D uM;varying vec2 v;varying vec3 vW,vP;varying mat3 vR;void main(){v=uv;vec3 p=position;p.z+=texture2D(uM,uv).x;vP=p;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vR=mat3(modelMatrix);gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform sampler2D S,uH,uM;uniform float uCell;uniform vec2 uPx2;uniform vec4 uHole[${MAXL}];uniform vec4 uTilt[${MAXL}];uniform vec4 uMid[${MAXL}];varying vec2 v;varying vec3 vW,vP;varying mat3 vR;${NOISE}${ROOM}${FILM}${THREAD}
void main(){vec4 s=texture2D(S,v);float d=s.r*uCell;if(d>.5)discard;int k=int(s.g*16.+.5);vec4 o=uHole[k],a=uTilt[k];float hd=o.z<0.?1e5:distance(vP.xy,o.xy)-o.z,fd=vP.y-o.w;if(hd<0.||fd<0.||a.z<.5)discard;vec2 g=vec2(texture2D(uM,v+vec2(uPx2.x,0.)).x-texture2D(uM,v-vec2(uPx2.x,0.)).x,texture2D(uM,v+vec2(0.,uPx2.y)).x-texture2D(uM,v-vec2(0.,uPx2.y)).x)/(2.*uCell);float ed=smoothstep(-11.,0.,d);vec2 mid=(vP.xy-uMid[k].xy)/uMid[k].z;float wr=vn(vP.xy*.021+float(k)*5.+uTime*.22),wq=vn(vP.xy*.018+float(k)*9.-uTime*.19);vec3 n=normalize(vec3(-g*.8+a.xy+vec2(0.,.06)+mid*vec2(.19,.2)+(vec2(wr,wq)-.5)*.045,1.));float h=texture2D(uH,v).r;h*=mix(.05,1.,smoothstep(1.04,.50,mid.y+(h-.6)*.35+(wr-.5)*.16));h+=.35*ed*ed;if(uCast>.5&&s.r*uCell>-3.)discard;vec4 c=film(vW,normalize(vR*n),normalize(cameraPosition-vW),640.*h,.008);float e=min(-d-.4,min(hd,fd))/2.6-1.;if(e<1.)c=over(thread(e,n),c);gl_FragColor=c;}`,
  });
  const f = new T.Mesh(new T.PlaneGeometry(fw, fh, small ? 90 : 190, small ? 70 : 96), m);
  f.renderOrder = 3;
  f.frustumCulled = false;
  g.add(f);
  front.add(g);
  const hh = Math.tan((31 * Math.PI) / 360) * 3280 * Math.max(1, 1.5 / cam.aspect),
    k =
      (small ? 1130 : Math.min(1.82 * hh * cam.aspect, ((H < 560 ? 1.14 : 1.36) * hh * S.width) / S.height)) /
      S.width;
  g.scale.setScalar(k);
  N = {
    asp: cam.aspect,
    S,
    L,
    g,
    k,
    flow,
    m,
    f,
    inv: new T.Matrix4(),
    fw,
    fh,
    gw,
    gh,
    pad,
    swing: 0,
    vs: 0,
    small,
  };
}
const inLetter = (x, y) =>
  N.L.findIndex(
    (l) => l.on && l.hole[2] < 0 && x > l.x0 && x < l.x1 && y > l.y0 && y < l.y1 && l.d(x, y) < -1,
  );
const near = (l) => {
  let i = inLetter(l.x, l.y);
  if (i >= 0) return i;
  for (let R = 8; R < 62; R += 9)
    for (let k = 0; k < 14; k++) {
      const x = l.x + Math.cos(k * 0.449) * R,
        yy = l.y + Math.sin(k * 0.449) * R;
      i = inLetter(x, yy);
      if (i >= 0) {
        l.set(x, yy, 0);
        l.moved = true;
        return i;
      }
    }
  return -1;
};
function popLetter(i, x, y) {
  const l = N.L[i];
  if (!l || !l.on || l.hole[2] >= 0) return;
  if (x == null) {
    for (let k = 0; k < 60; k++) {
      x = mix(l.x0, l.x1, any());
      y = mix(l.y0, l.y1, 0.5 + any() * 0.5);
      if (l.d(x, y) < -4) break;
    }
  }
  l.hole = [x, y, 0];
  l.seen = 0;
  say.pop(0.5);
}
function letters(dt) {
  const { L, m, flow } = N,
    H0 = m.uniforms.uHole.value,
    A = m.uniforms.uTilt.value,
    g = N.g;
  for (const [i, l] of L.entries()) {
    const fr = flow.u.fresh.value;
    fr[i] = 0;
    if (l.on) {
      l.t += dt;
      if (!still && l.t > l.life && l.hole[2] < 0) popLetter(i);
    }
    if (l.hole[2] >= 0) {
      const was = l.hole[2];
      l.hole[2] += dt * 1150;
      const span = Math.hypot(l.x1 - l.x0, l.y1 - l.y0);
      for (let k = 0; k < 22 * dt * 60 && drops.n; k++) {
        const a = any() * TAU,
          R = mix(was, l.hole[2], any()),
          x = l.hole[0] + Math.cos(a) * R,
          yy = l.hole[1] + Math.sin(a) * R;
        if (l.d(x, yy) < -2) {
          const p = V(x, yy, 0).applyMatrix4(g.matrixWorld);
          drops.add(
            p.x,
            p.y,
            p.z,
            Math.cos(a) * 460 + (any() - 0.5) * 260,
            Math.sin(a) * 460 + (any() - 0.5) * 260,
            (any() - 0.3) * 560,
            1.6 + any() * any() * 7,
            0.7 + any() * 1.2,
          );
        }
      }
      if (l.hole[2] > span) {
        l.on = 0;
        l.hole[2] = -1;
        l.wait = 1.2 + any() * 2.2;
      }
    } else if (!l.on) {
      l.wait -= dt;
      if (l.wait < 0) {
        l.on = 1;
        l.front = l.y1 + 4;
        l.t = 0;
        l.life = 50 + any() * 50;
        fr[i] = 1;
      }
    }
    if (l.front > -1e4) {
      l.front -= (dt * (l.y1 - l.y0)) / 0.85;
      if (l.front < l.y0 - 6) l.front = -1e5;
    }
    const w = still ? 0 : 1;
    l.tilt[0] = 0.045 * Math.sin(t * 0.37 + i * 1.7) * w + 0.05 * Math.sin(i * 2.9);
    l.tilt[1] = 0.035 * Math.sin(t * 0.29 + i * 2.3) * w + 0.04 * Math.cos(i * 1.7);
    H0[i].set(l.hole[0], l.hole[1], l.hole[2], l.front);
    A[i].set(l.tilt[0], l.tilt[1], l.on, 0);
    flow.u.age.value[i] = clamp(l.t / l.life);
  }
}

/* ---- the other frames, each in its own place along the room ---- */
const frames = [],
  PLACE = {
    rings: { stop: 1, s: 560 },
    cube: { stop: 3, s: 800 },
    helix: { stop: 4, s: 1120 },
    tetra: { stop: 5, s: 520, at: [9300, 2350, 100] },
  },
  SILL = 1052;
function build() {
  for (const [id, o] of Object.entries(PLACE)) {
    const s = o.s,
      steel = steels[o.stop],
      g = new T.Group(),
      f = { id, g, s, stop: o.stop, on: 1, hole: -1, wait: 0, age: 0.3, spin: 0, vs: 0, skins: [] };
    g.position.set(...(o.at || SPOT[o.stop]));
    const M = () => {
        const m = skinMaterial({ ...u, ...views[o.stop], uGain: val(5.2), uHue: val(0.88) }, uSoap);
        m.uniforms.uBack.value = o.stop === 4 ? 1 : 0;
        m.uniforms.uVeil.value = [0, 0, 0, 0.34, 0.12, 0.2][o.stop];
        m.uniforms.uSize.value = f.size;
        m.uniforms.uSeed.value = frames.length * 1.7;
        return m;
      },
      bars = (W, r) => {
        const m = new T.Mesh(
          join(
            W.flatMap((w) => [
              metal(wire(w, r, false, 10)),
              ...[w[0], w[w.length - 1]].map((q) => metal(at(ball(r * 1.6, 12, 10), ...q))),
            ]),
          ),
          steel,
        );
        g.add(m);
        return m;
      },
      rad = s / 210;
    const skin = (d) => {
      const k = new Skin(d.patches, d.held, M());
      for (let i = 0; i < 90; i++) k.step(0.2, 0.9, 1);
      k.home.set(k.p);
      k.v.fill(0);
      k.write();
      f.skins.push(k);
      g.add(k.mesh);
      return k;
    };
    if (id === 'rings') {
      f.size = s * 0.42;
      f.R = s * 0.36;
      f.gap = f.R * 0.74;
      const d = rings(f.R, f.gap);
      f.neck = skin(d);
      f.rim = [1, -1].map((k) => {
        const m = new T.Mesh(
          join([
            metal(wire(d.ring(0), rad, true, 10)),
            ...[0, 1, 2].map((i) => {
              const a = (i / 3) * TAU + 0.5,
                p = [Math.cos(a) * f.R, 0, Math.sin(a) * f.R];
              return metal(
                wire(
                  [p, [p[0] * 0.5, k * f.R * 0.36, p[2] * 0.5], [0, k * f.R * 0.52, 0]],
                  rad * 0.62,
                  false,
                  7,
                ),
              );
            }),
            k > 0
              ? metal(
                  wire(
                    [
                      [0, f.R * 0.52, 0],
                      [0, f.R * 0.8, 0],
                    ],
                    rad * 0.7,
                    false,
                    7,
                  ),
                )
              : null,
          ]),
          steel,
        );
        g.add(m);
        return m;
      });
      f.discs = [1, -1].map((k) => {
        const D = new Skin(d.discs(0), (p) => Math.hypot(p[0], p[2]) > f.R - 0.5, M());
        D.mesh.visible = false;
        f.skins.push(D);
        g.add(D.mesh);
        return D;
      });
      f.low = SILL + 40 + f.R * 0.52;
      const st = new T.Mesh(
        join([metal(at(can(5, 5, 44, 12), 0, SILL + 22, 0)), metal(at(can(46, 52, 9, 36), 0, SILL + 4, 0))]),
        steel,
      );
      st.position.set(g.position.x, 0, g.position.z);
      front.add(st);
      f.foot = st;
    }
    if (id === 'cube') {
      f.size = s * 0.3;
      const d = cube(s * 0.3, soft ? 8 : 10);
      skin(d);
      bars(d.wires, rad);
      f.hook = V(-s * 0.3, s * 0.3, -s * 0.3);
      f.tilt = [0.42, 0.62];
      f.turn = 0.16;
    }
    if (id === 'tetra') {
      f.size = s * 0.46;
      const d = tetra(s * 0.46);
      skin(d);
      bars(d.wires, rad);
      f.hook = V(0, s * 0.46, 0);
      f.tilt = [0.16, 0.3];
      f.turn = 0.2;
    }
    if (id === 'helix') {
      f.size = s * 0.47;
      const turns = $$('.posts-list li').length || 5,
        d = helix(s * 0.27, s * 0.9, turns);
      skin(d);
      bars(d.wires, rad);
      f.tilt = [0.1, 0];
      f.turn = 0.12;
      f.hook = V(0, s * 0.45 + 26, 0);
    }
    f.thread = new T.Mesh(
      paint(
        wire(
          [
            [0, 0, 0],
            [0, 1, 0],
          ],
          0.9,
          false,
          5,
        ),
        '#7d8890',
        0.7,
      ),
      steel,
    );
    front.add(f.thread, g);
    frames.push(f);
  }
}
function popFrame(f, p) {
  if (!f.on || f.hole >= 0) return;
  f.hole = 0;
  f.at = p || V((any() - 0.5) * f.size, f.size * 0.3, 0);
  say.pop(0.8);
}
function frame(f, dt) {
  const seen = Math.abs(shown - f.stop) < (f.id === 'tetra' ? 0.75 : 0.8) || (f.stop === 5 && shown > 4.4);
  f.g.visible = f.thread.visible = seen;
  if (f.foot) f.foot.visible = seen;
  if (!seen) return;
  f.age = Math.min(1, f.age + dt / 80);
  f.vs += -f.vs * dt * 0.8;
  f.spin += (f.vs + (f.turn || 0) * (still ? 0 : 1)) * dt;
  const [a, b] = f.tilt || [0, 0];
  if (f.id === 'rings') {
    f.want = f.R * (0.62 + (f.stretch || 0) * 0.95 + 0.05 * Math.sin(t * 0.7));
    f.gap += (f.want - f.gap) * Math.min(1, dt * 2.6);
    f.g.position.y = f.low + f.gap / 2;
    f.rim[0].position.y = f.gap / 2;
    f.rim[1].position.y = -f.gap / 2;
    const k = f.neck;
    for (let i = 0; i < k.n; i++) if (k.held[i]) k.p[i * 3 + 1] = (Math.sign(k.home[i * 3 + 1]) * f.gap) / 2;
    let lo = 1e9;
    if (k.mesh.visible) {
      for (let i = 0; i < k.n; i++) lo = Math.min(lo, k.p[i * 3] ** 2 + k.p[i * 3 + 2] ** 2);
      if (Math.sqrt(lo) < f.R * 0.2 && f.on && f.hole < 0) snap(f);
    }
    f.discs.forEach((D, i) => {
      D.mesh.position.y = ((i ? -1 : 1) * f.gap) / 2;
    });
    if (!k.mesh.visible && !(f.stretch >= 0.06) && f.gap < f.R * 0.8) {
      k.reset();
      k.mesh.visible = true;
      f.discs.forEach((D) => (D.mesh.visible = false));
    }
    f.hook ??= V();
    f.hook.set(0, f.gap / 2 + f.R * 0.8, 0);
  }
  f.g.rotation.set(
    f.id === 'rings' ? 0 : a + Math.sin(t * 0.4 + f.s) * 0.02,
    b + f.spin,
    f.id === 'rings' ? 0 : Math.sin(t * 0.33 + f.s) * 0.012,
  );
  f.g.updateMatrixWorld();
  f.thread.position.copy(f.hook).applyMatrix4(f.g.matrixWorld);
  f.thread.scale.set(1, 3600, 1);
  for (const k of f.skins)
    if (k.mesh.visible) {
      const b = blow && blow.f === f ? blow : null;
      if (b) {
        const m = V().copy(b.o).applyMatrix4(f.inv.copy(f.g.matrixWorld).invert()),
          d = V().copy(b.d).transformDirection(f.inv);
        k.poke = {
          x: m.x,
          y: m.y - k.mesh.position.y,
          z: m.z,
          dx: d.x,
          dy: d.y,
          dz: d.z,
          r: Math.max(16, b.r * 0.8),
          f: 0.5 * Math.min(1, b.t * 2),
        };
      } else k.poke = null;
      if (!still) {
        const w = 0.03 * Math.sin(t * 0.9) + 0.02 * Math.sin(t * 2.3 + 1),
          q = 3.2 / f.s;
        for (let o = 0; o < k.n; o++)
          if (!k.held[o]) {
            const X = k.p[o * 3] * q,
              Y = k.p[o * 3 + 1] * q,
              Z = k.p[o * 3 + 2] * q;
            k.v[o * 3 + 2] += w * Math.sin(X * 2.1 + t * 0.8) * Math.cos(Y * 1.7 - t * 0.6);
            k.v[o * 3] += w * 0.8 * Math.sin(Y * 2.3 - t * 0.7 + Z);
            k.v[o * 3 + 1] += w * 0.6 * Math.cos(X * 1.9 + Z * 2 + t);
          }
      }
      k.step(0.13, 0.972, soft && !still ? 1 : 2);
      k.write();
      const U = k.mesh.material.uniforms;
      U.uAge.value = f.age;
      U.uTop.value = down;
      if (f.hole >= 0) U.uHole.value.set(f.at.x, f.at.y - k.mesh.position.y, f.at.z, f.hole);
      else U.uHole.value.w = f.on ? -1 : 1e5;
    }
  if (f.hole >= 0) {
    const was = f.hole;
    f.hole += dt * 1100;
    for (const k of f.skins)
      if (k.mesh.visible)
        for (let i = 0; i < 40; i++) {
          const o = Math.floor(any() * k.n) * 3,
            d = Math.hypot(k.p[o] - f.at.x, k.p[o + 1] - f.at.y, k.p[o + 2] - f.at.z);
          if (d > was && d < f.hole) {
            const p = V(k.p[o], k.p[o + 1] + k.mesh.position.y, k.p[o + 2]).applyMatrix4(f.g.matrixWorld),
              a = any() * TAU,
              c = Math.cos(a) * 260;
            drops.add(
              p.x,
              p.y,
              p.z,
              right.x * c,
              Math.sin(a) * 260 + 60,
              right.z * c,
              1 + any() * any() * 4,
              1 + any(),
            );
          }
        }
    if (f.hole > f.size * 4) {
      f.hole = -1;
      f.on = 0;
      f.wait = 2.4;
    }
  } else if (!f.on) {
    f.wait -= dt;
    if (f.wait < 0) {
      f.on = 1;
      f.age = 0;
      for (const k of f.skins) k.reset();
    }
  }
}
function snap(f) {
  f.neck.mesh.visible = false;
  f.discs.forEach((D, i) => {
    D.reset();
    D.mesh.visible = true;
    for (let k = 0; k < D.n; k++)
      if (!D.held[k]) D.v[k * 3 + 1] = (i ? -1 : 1) * -3 * (1 - Math.hypot(D.p[k * 3], D.p[k * 3 + 2]) / f.R);
  });
  const p = V(0, 0, 0).applyMatrix4(f.g.matrixWorld),
    b = foam.add(p.x, p.y, p.z, f.R * 0.2, { life: 12 });
  foam.kick(b, 0.3, 0, 1);
  say.pop(1);
}

/* ---- blowing ---- */
// the camera's own axes, and a ray through any point of the page
const fwd = V(0, 0, -1),
  right = V(1, 0, 0),
  over = V(0, 1, 0),
  A = V(),
  ray = (x, yy) =>
    V((x / W) * 2 - 1, 1 - (yy / H) * 2, 0.5)
      .unproject(cam)
      .sub(cam.position)
      .normalize(),
  reach = (x, yy, far) => {
    const d = ray(x, yy);
    return d.multiplyScalar(far / d.dot(fwd)).add(cam.position);
  };
const mouse = { x: -1e4, y: -1e4, v: V(), d: V(0, 0, -1), on: 0, s: 0 };
let blow = null,
  focus = 3000;
function onName(d) {
  if (!N?.g.visible) return null;
  N.inv.copy(N.g.matrixWorld).invert();
  const o = V().copy(cam.position).applyMatrix4(N.inv),
    e = V().copy(d).add(cam.position).applyMatrix4(N.inv).sub(o),
    k = -o.z / e.z;
  return k > 0 ? o.addScaledVector(e, k) : null;
}
function target(x, yy) {
  const D = cam.position,
    d = ray(x, yy),
    l = onName(d),
    i = l && shown < 0.7 ? near(l) : -1;
  if (i >= 0)
    return {
      p: V().copy(l).setZ(0).applyMatrix4(N.g.matrixWorld),
      i,
      l,
      o: D.clone(),
      d,
      max: N.L[i].hw * N.k * (N.small ? 2.5 : 2.2),
    };
  let best = null,
    bd = 40;
  for (const f of frames) {
    if (!f.g.visible || !f.on) continue;
    for (const k of f.skins)
      if (k.mesh.visible)
        for (let j = 0; j < k.n; j++) {
          if (k.held[j]) continue;
          A.set(k.p[j * 3], k.p[j * 3 + 1] + k.mesh.position.y, k.p[j * 3 + 2]).applyMatrix4(f.g.matrixWorld);
          const s = A.clone().sub(D),
            z = s.dot(d),
            e = s.addScaledVector(d, -z).length();
          if (e < bd) {
            bd = e;
            best = { p: A.clone(), f, o: D.clone(), d, max: f.s * 0.17 };
          }
        }
  }
  if (best) return best;
  for (const wy of [TUB.water, POOL.water])
    if (d.y < -0.02) {
      const k = (wy - D.y) / d.y,
        p = d.clone().multiplyScalar(k).add(D);
      if (waterAt(p.x, p.z) === wy) return { p, o: D.clone(), d: V(0, -1, 0), max: 100, wet: 1 };
    }
  return null;
}
function begin(x, yy, auto) {
  const g = target(x, yy);
  if (!g) return false;
  g.r = 6;
  g.t = 0;
  g.auto = auto || 0;
  if (g.f) g.f.inv ??= new T.Matrix4();
  g.b = foam.add(g.p.x, g.p.y, g.p.z, 6, { held: true, alone: true, life: 20 + any() * 12 });
  blow = g;
  say.blow(true);
  return true;
}
function end() {
  if (!blow) return;
  const g = blow,
    b = g.b;
  blow = null;
  say.blow(false);
  N.flow.u.push.value.z = 0;
  if (!b || foam.list.indexOf(b) < 0) return;
  b.held = false;
  b.R = b.r;
  if (b.r < 18) {
    foam.list.splice(foam.list.indexOf(b), 1);
    return;
  }
  b.v
    .copy(fwd)
    .multiplyScalar(-190)
    .addScaledVector(right, (any() - 0.5) * 80);
  b.v.y += 50 + any() * 50;
  setTimeout(() => {
    b.alone = false;
  }, 900);
  foam.kick(b, 0.24, any() - 0.5, 1);
  say.free(b.r / 2);
  town(b);
}
function town(b) {
  if (turned) b.square = true;
  if (minis > 0) {
    b.bomb = 1;
  }
}
function blowing(dt) {
  const g = blow;
  if (!g) return;
  g.t += dt;
  const b = g.b;
  if (foam.list.indexOf(b) < 0) {
    blow = null;
    return;
  }
  const k = 1 - Math.exp(-g.t * 1.15);
  g.r = Math.max(6, g.max * (g.auto || 1) * k * 1.12);
  b.r = b.R = g.r;
  b.p.copy(g.p).addScaledVector(g.d, -g.r * 0.5 * k);
  b.age = 0;
  b.amp = Math.sin(g.t * 11) * 0.05;
  if (g.i != null) {
    if (!N.L[g.i].on || N.L[g.i].hole[2] >= 0) {
      end();
      return;
    }
    const l = g.l,
      f = N.flow;
    f.u.push.value.set((l.x + N.fw / 2) / N.fw, (l.y + N.fh / 2) / N.fh, 2600 * Math.min(1, g.t * 2));
    f.u.reach.value = (N.L[g.i].hw / N.fw) * N.gw;
  }
  if (g.t > 2.3 || (g.auto && g.t > 0.9)) end();
}

/* ---- the water, and real bubbles on the edge of the foam ---- */
let ri = 0;
const ripple = (x, z, a) => {
  rip[(ri = (ri + 1) % RIPS)].set(x, z, 0, a);
};
function foamUp() {
  const n = soft ? 26 : 64;
  for (let i = 0; i < n; i++) {
    const g = i % 9,
      cx = [-1250, -820, -1480, 560, 1010, 1400, 1460, 1160, 860][g],
      cz = [-900, -1330, -1240, -1440, -1340, -1220, -1010, -860, -1060][g],
      R = 16 + any() ** 2 * 52,
      x = cx + (any() - 0.5) * 300,
      z = cz + (any() - 0.5) * 200,
      o = R * (0.1 + any() * 0.5);
    suds.add(x, TUB.water + o, z, R, { pin: { x, y: TUB.water + o, z, k: 7 }, seed: any() * 9 });
  }
}
let drip = 1;
function water(dt) {
  for (const w of rip) w.z += dt;
  drip -= dt;
  if (drip < 0 && !still) {
    drip = 1.1 + any() * 1.6;
    const [x, y, z] = H0.lip;
    drops.add(x, y - 14, z, 0, -10, 0, 7, 2);
  }
}

/* ---- the studio's bubble, the word game's bubbles, the links ---- */
let bom = null,
  word = null,
  raft = null,
  minis = 0;
const pin = (p, k = 9) => ({ x: p[0], y: p[1], z: p[2], k, home: p });
const BOMB = [1160, 1480, -900],
  WORD = [1250, 990, -690],
  FIZZ = [915, 911, -548];
function guests() {
  {
    const R = 236,
      g = new T.Group();
    g.add(P.badge, P.body);
    P.badge.scale.setScalar(R * 0.52);
    P.badge.position.z = -R * 0.34;
    {
      const k = tall() ? 0.41 : 0.47;
      P.body.scale.setScalar(R * k);
      P.body.position.set(-R * 0.1, -R * 0.13, tall() ? R * 0.2 : 0);
    }
    front.add(g);
    bom = { g, R, list: [], t: -1, n: 0, up: 0 };
    bubbleBomb();
  }
  {
    const n = spelt.length,
      g = new T.Group(),
      R = Math.min(86, 640 / (2 + (n - 1) * 1.02));
    P.fizz.visible = n > 0;
    P.tiles.forEach((o) => {
      o.scale.setScalar(R * 0.95);
      g.add(o);
    });
    g.add(P.fizz);
    P.fizz.scale.setScalar(57);
    front.add(g);
    word = {
      g,
      R,
      list: [],
      full: false,
      order: spelt.map((l) => l.i),
      wait: 0,
      tiles: P.tiles,
      t: 0,
      loose: 0,
    };
    for (let i = 0; i < n; i++) wordBubble(i);
  }
  {
    const ls = $$('.raft a');
    raft = { list: [], els: ls };
    ls.forEach((el, i) => raftBubble(i));
  }
}
function bubbleBomb() {
  const b = foam.add(...BOMB, bom.R, { pin: pin(BOMB, 10), keep: true, seed: 2.2, apart: 1 });
  bom.list = [b];
  bom.b = b;
}
function wordBubble(i) {
  const b = foam.add(...WORD, word.R, { pin: pin(WORD, 12), keep: true, seed: 1 + i * 1.3 });
  b.tile = i;
  b.square = turned;
  b.done = () => later(1.6, () => catchTile(i));
  word.list[i] = b;
  return b;
}
// a bubble blows itself round a loose letter and carries it to its place
function catchTile(i) {
  if (!word || foam.list.includes(word.list[i])) return;
  const o = P.tiles[i],
    b = wordBubble(i);
  b.fresh = false;
  b.r = 4;
  b.p.copy(o.position);
  b.p.y = Math.max(b.p.y, TUB.water + 40);
  foam.kick(b, 0.3, any() - 0.5, 1);
  say.free(word.R);
}
function raftBubble(i) {
  const b = foam.add(...SPOT[5], 100, {
    pin: { x: 0, y: 0, z: 0, k: 30, el: raft.els[i] },
    keep: true,
    seed: i * 1.9,
  });
  b.done = () => setTimeout(() => raftBubble(i), 1500);
  raft.list[i] = b;
}
const RAFT = 2300;
// a name stays in the middle of its bubble, wherever the others push it
function label(b, e, el) {
  A.copy(b.p).sub(cam.position);
  const px = H / 2 / Math.tan((cam.fov * Math.PI) / 360) / Math.max(200, A.dot(fwd)),
    x = clamp(W / 2 + A.dot(right) * px - e.x, -60, 60),
    y = clamp(H / 2 - A.dot(over) * px - e.y, -60, 60),
    o = (el.off ??= [0, 0]);
  if (Math.abs(o[0] - x) + Math.abs(o[1] - y) < 0.4) return;
  o[0] = x;
  o[1] = y;
  el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
}
function guest(dt) {
  const px = (2 * RAFT * Math.tan((cam.fov * Math.PI) / 360)) / H,
    on2 = shown > 1.2 && shown < 2.8,
    rise = smooth(1.2, 1.75, shown),
    away = smooth(2.75, 2.4, shown);
  for (const b of foam.list) {
    if (b.pin?.el) {
      const e = b.pin.el.rect;
      if (!e) continue;
      const p = reach(e.x, e.y, RAFT);
      p.y += Math.sin(t * 0.6 + b.seed * 3) * 9;
      if (b.pin.was) b.p.add(A.copy(p).sub(b.pin.was));
      b.pin.was = p.clone();
      Object.assign(b.pin, { x: p.x, y: p.y, z: p.z });
      b.R = e.r * px;
      if (b.fresh !== false) {
        b.fresh = false;
        b.p.copy(p);
      }
      label(b, e, b.pin.el);
    }
    if (b.tile != null) {
      const w = word,
        m = spelt.length,
        all = w.full,
        late = spelt[b.tile].late,
        j = spelt.filter((l) => l.late && l.i < b.tile).length,
        k = (all ? w.order[b.tile] : b.tile) - (m - 1) / 2,
        gap = w.R * (b.square ? 1.7 : 1.02);
      let x = WORD[0],
        yy = WORD[1] + Math.sin(t * 0.8 + b.tile) * 7;
      b.pin.k = b.square ? 26 : 12;
      if (all) x += k * Math.min(gap, 660 / m);
      else if (!late) x += (k - 0.1) * w.R - (m > 5 ? 24 : 0);
      else {
        x += (k * 1.02 + (m > 5 ? 0.5 + j * 0.08 : 1 + j * 0.3)) * w.R - (m > 5 ? 24 : 0);
        yy += w.R * (j % 2 ? -0.32 : 0.3);
      }
      yy -= (1 - rise * away) * 420;
      b.apart = Math.hypot(b.p.x - x, b.p.y - yy) > w.R * 0.45 ? 10 + b.tile : 2;
      if (b.fresh === false && !all && b.pin.x === x) b.p.y += yy - b.pin.y;
      b.pin.x = x;
      b.pin.y = yy;
      if (b.fresh !== false) {
        b.fresh = false;
        b.p.set(x, yy, WORD[2]);
      }
    }
    if (b === bom.b) {
      const was = b.pin.y;
      b.pin.y = BOMB[1] + Math.sin(t * 0.5) * 12 - (1 - rise * away) * 1000;
      if (b.fresh !== false) {
        b.fresh = false;
        b.p.y = b.pin.y;
      } else b.p.y += b.pin.y - was;
    }
    b.hide = b.pin?.el ? shown < 4.45 : b.tile != null || b === bom.b ? !on2 : false;
  }
  bom.g.visible = on2 && !bom.gone;
  const alive = foam.list.includes(bom.b),
    c = V(...BOMB);
  bom.g.position.copy(alive ? bom.b.p : c);
  if (alive) bom.b.R = bom.R * (1 + (bom.t > 0 ? 0.16 * bom.t : 0));
  if (on2) {
    const s = P.body.end;
    s.rotation.z = -t * 0.6 - (bom.t > 0 ? bom.t * 7 : 0);
    s.scale.setScalar(1 + 0.12 * Math.sin(t * 5) + (bom.t > 0 ? 0.4 * any() : 0));
    P.body.rotation.set(
      0,
      Math.sin(t * 0.5) * 0.16,
      bom.t > 0 ? Math.sin(t * 50) * 0.04 * bom.t : Math.sin(t * 0.8) * 0.03,
    );
    if (alive && !still && any() < dt * (bom.t > 0 ? 40 : 2.4)) {
      s.getWorldPosition(A);
      drops.add(A.x, A.y, A.z + 6, (any() - 0.5) * 300, any() * 340, any() * 160, 1.2 + any() * 2.6, 0.7);
    }
  }
  if (bom.t >= 0) {
    bom.t += dt;
    bom.g.scale.setScalar(1 + Math.max(0, bom.t - 1) * 0.1);
    if (bom.t > 1.9) bang(c);
  } else if (bom.g.scale.x !== 1) bom.g.scale.setScalar(mix(bom.g.scale.x, 1, Math.min(1, dt * 4)));
  word.g.visible = on2;
  if (on2) {
    letterTiles(dt);
    fizz(dt);
  }
  if (word.t > 0 && !still) {
    word.t -= dt;
    if (word.t <= 0) word.full = false;
  }
  mm.length = 0;
  for (const b of foam.list) if (b.bomb) mm.push(b);
  for (let i = 0; i < mini.length; i++) {
    const o = mini[i],
      b = mm[i];
    o.visible = !!b;
    if (b) {
      o.position.copy(b.p);
      o.scale.setScalar(b.r * 0.36);
      o.rotation.set(t, t * 1.3 + i, 0);
    }
  }
  if (minis > 0) minis -= dt;
}
const mm = [],
  mini = Array.from({ length: 24 }, () => {
    const o = new T.Mesh(P.mini.geometry, P.plain);
    o.visible = false;
    front.add(o);
    return o;
  });
// small games, strange consequences: a different one each time. The letters come back in the wrong places first, then sort themselves out
let nth = 0;
const muddle = () => {
  const m = spelt.length;
  if (m < 2) return;
  const by = 1 + (nth++ % (m - 1));
  word.order = spelt.map((l) => (l.i + by) % m);
  later(7.2 + m * 0.28, () => {
    word.order = spelt.map((l) => l.i);
    word.hop = 2;
    for (const b of word.list) foam.kick(b, 0.18, any() - 0.5, 1);
    say.win();
  });
};
function letterTiles(dt) {
  const fl = TUB.water + word.R * 0.3;
  P.tiles.forEach((o, i) => {
    const b = word.list[i],
      q = o.userData;
    if (foam.list.includes(b)) {
      o.position.copy(b.p);
      q.v = null;
      q.spin = (q.spin || 0) * Math.exp(-dt * 3);
      o.rotation.set(
        Math.sin(t * 0.9 + i) * 0.12 + q.spin,
        Math.sin(t * 0.7 + i * 1.4) * 0.3 + q.spin * 0.7,
        Math.sin(t * 0.8 + i * 2) * 0.07,
      );
      return;
    }
    // without its bubble a letter is a brick: it flies, falls, and floats on the soap
    const v = (q.v ??= { x: (any() - 0.5) * 100, y: 80, w: any() * 4 }),
      p = o.position;
    v.y -= 2100 * dt * down;
    p.x += v.x * dt;
    p.y += v.y * dt;
    if (p.x > 1620 || p.x < 500) {
      p.x = clamp(p.x, 500, 1620);
      v.x *= -0.6;
    }
    if (p.y < fl) {
      if (v.y < -260) {
        ripple(p.x, p.z, clamp(-v.y * 0.0004, 0.1, 0.6));
        say.pop(0.3);
        for (let k = 0; k < 12; k++)
          drops.add(
            p.x + (any() - 0.5) * 70,
            fl + 6,
            p.z,
            (any() - 0.5) * 420,
            260 + any() * 560,
            (any() - 0.5) * 200,
            1.4 + any() * 4,
            1,
          );
      }
      p.y = mix(p.y, fl, 0.3);
      v.y *= -0.28;
      v.x *= 0.8;
      v.w *= 0.7;
    }
    if (p.y > 2300 && down < 0) {
      p.y = 2300;
      v.y *= -0.3;
    }
    q.spin = (q.spin || 0) + v.w * dt;
    o.rotation.set(q.spin, q.spin * 0.7, Math.sin(q.spin) * 0.4);
  });
  if (
    !still &&
    Math.abs(shown - 2) < 0.3 &&
    spelt.length &&
    !word.full &&
    bom.t < 0 &&
    !bom.gone &&
    P.tiles.every((o) => !o.userData.v)
  ) {
    word.wait += dt;
    if (word.wait > 5) finish();
  } else word.wait = 0;
} // the longer word comes if you wait for it
function fizz(dt) {
  const f = P.fizz,
    h = (word.hop = Math.max(0, (word.hop || 0) - dt)),
    [x, yy, z] = FIZZ,
    b = word.ride;
  if (b && foam.list.includes(b)) {
    f.position.set(b.p.x, b.p.y - word.R * 0.66, b.p.z);
    f.rotation.set(0, t * 1.7, Math.sin(t * 2) * 0.5);
    word.fall = [b.p.x - x, b.p.y - word.R * 0.66 - yy, 0];
    return;
  }
  word.ride = null;
  const q = word.fall;
  if (q) {
    q[2] -= 2200 * dt;
    q[1] += q[2] * dt;
    q[0] *= Math.exp(-dt * 3);
    if (q[1] <= 0) {
      word.fall = null;
      word.hop = 1;
    }
  }
  f.position.set(
    x + (word.fall?.[0] || 0),
    yy + (word.fall?.[1] || 0) + Math.abs(Math.sin(t * 7)) * 34 * Math.min(1, h),
    z,
  );
  f.rotation.set(
    0,
    0.5 + Math.sin(t * 0.8) * 0.2,
    (word.fall ? Math.sin(t * 22) * 0.4 : 0) + Math.sin(t * 9) * 0.1 * Math.min(1, h),
  );
}
function setOff() {
  if (still) {
    word.full = true;
    word.t = 1;
    wake();
    return;
  }
  if (bom.t >= 0 || !foam.list.includes(bom.b)) return;
  bom.t = 0;
  say.fizz();
}
function bang(c) {
  bom.t = -1;
  const n = bom.n++ % 4;
  foam.pop(bom.b);
  if (n === 1) turned = true; // the letters are blown out of their bubbles, and new ones bring them back as another word
  word.full = true;
  word.t = 24;
  muddle();
  word.list.forEach((b, i) => {
    if (foam.list.includes(b)) {
      b.done = null;
      foam.pop(b, true);
    }
    const o = P.tiles[i],
      d = Math.hypot(o.position.x - c.x, o.position.y - c.y) || 1;
    o.userData.v = {
      x: ((o.position.x - c.x) / d) * 640 + (any() - 0.5) * 420,
      y: 900 + any() * 760,
      w: (any() - 0.5) * 26,
    };
    later(2.7 + i * 0.28, () => catchTile(i));
  });
  if (spelt.length) {
    const f = P.fizz.position,
      b = (word.ride = foam.add(f.x, f.y + word.R * 0.66, f.z, word.R * 1.2, {
        life: 5.2,
        lift: 90,
        alone: true,
      }));
    b.v.set(40, 480, 0);
    foam.kick(b, 0.3, 0, 1);
  }
  say.boom();
  for (let i = 0; i < 130; i++) {
    const a = any() * TAU,
      s = 500 + any() * 1200;
    drops.add(
      c.x + Math.cos(a) * bom.R * 0.7,
      c.y + Math.sin(a) * bom.R * 0.7,
      c.z + any() * 140,
      Math.cos(a) * s,
      Math.sin(a) * s,
      (any() - 0.2) * 900,
      2 + any() * any() * 9,
      1.2 + any(),
    );
  }
  const many = tall() ? 14 : 24;
  if (n === 3) minis = 14;
  for (let i = 0; i < many; i++) {
    const a = (i / many) * TAU + any() * 0.3,
      s = 240 + any() * 760,
      b = foam.add(
        c.x + Math.cos(a) * 90,
        c.y + Math.sin(a) * 90,
        c.z + any() * 140 - 40,
        26 + any() ** 2 * 84,
        { life: 9 + any() * 14 },
      );
    b.v.set(Math.cos(a) * s, Math.sin(a) * s, (any() - 0.3) * 300);
    foam.kick(b, 0.3, Math.cos(a), Math.sin(a));
    town(b);
    b.alone = true;
    if (n !== 3)
      later(1.4, () => {
        b.alone = false;
      });
  }
  bom.gone = 1;
  if (n === 1) {
    for (const b of foam.list) if (!b.pin || b.tile != null) b.square = true;
    later(16, () => {
      turned = false;
      for (const b of foam.list)
        if (b.square) {
          b.square = false;
          foam.kick(b, 0.3);
        }
    });
  }
  if (n === 2) {
    down = -1;
    later(13, () => {
      down = 1;
    });
  }
  if (n === 3) for (const b of foam.list) if (!b.pin && b.r > 30) b.bomb = 1;
  for (let i = 0; i < 9; i++) ripple(300 + any() * 1300, -1600 + any() * 900, 0.3 * any());
  later(4.2, () => {
    bubbleBomb();
    bom.b.fresh = false;
    bom.b.p.y = TUB.water;
    bom.b.r = 5;
    bom.gone = 0;
    bom.g.scale.setScalar(0.02);
  });
}
const todo = [],
  later = (s, f) => todo.push([s, f]);
foam.onPop = (b, quiet) => {
  const n = Math.min(46, (8 + b.r * 0.2) | 0);
  for (let i = 0; i < n; i++) {
    const a = any() * TAU,
      e = Math.acos(any() * 2 - 1),
      x = Math.sin(e) * Math.cos(a),
      yy = Math.sin(e) * Math.sin(a),
      z = Math.cos(e),
      s = 80 + any() * 260;
    drops.add(
      b.p.x + x * b.r,
      b.p.y + yy * b.r,
      b.p.z + z * b.r,
      x * s,
      yy * s + 60,
      z * s,
      1.1 + any() * any() * (2.4 + b.r * 0.03),
      0.6 + any() * 0.9,
    );
  }
  if (!quiet) say.pop(clamp(b.r / 180, 0.15, 1));
  if (b.bomb && b.r > 24)
    later(0.02, () => {
      for (let i = 0; i < 4; i++) {
        const a = any() * TAU,
          c = foam.add(b.p.x, b.p.y, b.p.z, b.r * 0.48, { life: 3 + any() * 6 });
        c.v.set(Math.cos(a) * 350, Math.sin(a) * 350, 0);
        c.alone = true;
        if (c.r > 24) c.bomb = 1;
        foam.kick(c, 0.3);
      }
    });
};
foam.onJoin = (a, b) => say.join(Math.min(a.r, b.r) / 2);

/* ---- the walk: one place for each part of the page, and the way between them ---- */
// where the camera stands, which way it looks (degrees, turning left counts up), how wide it sees, and what is sharp
const WIDE = [
  [-40, 1530, 2280, 0, -1.6, 31],
  [-1500, 1700, 2500, 124, -16, 35],
  [1520, 1420, 940, 0, -5, 36],
  [3385, 1400, 1150, 0, -6, 36],
  [5800, 1620, 1200, -129, -1, 40],
  [4600, 1330, -1700, -90, 1, 41],
  [6000, 1480, -1100, -92, 4, 42],
];
const TALL = [
  [0, 1560, 2380, 0, -4, 44],
  [-768, 1643, 2878, 109, -22, 44],
  [1250, 1046, 2271, 0, -8, 44],
  [3850, 1072, 2523, 0, -8, 44],
  [4297, 1172, 703, -129, -6, 46],
  [4571, 1081, 300, -90, -5, 56],
  [5190, 1266, 300, -90, -5, 56],
];
const parts = $$('.stop').map((el) => ({ el, copy: el.querySelector('.copy'), here: false })),
  LAST = parts.length;
let marks = [],
  hush = [],
  flowing = false;
function measure() {
  const y = scrollY,
    max = root.scrollHeight - H;
  flowing = root.classList.contains('low');
  marks = parts.map((p, i) => {
    const b = p.el.getBoundingClientRect(),
      c = p.copy.getBoundingClientRect(),
      last = i === LAST - 1;
    if (!i) return [0, 0];
    if (!flowing) {
      const m = Math.min(max, b.top + y + (last ? H * 0.35 : (b.height - H) / 2));
      return [m, m];
    }
    return last
      ? [b.top + y + H * 0.1, b.top + y + H * 0.35]
      : [c.top + y - H * 0.7, Math.max(c.top + y - H * 0.5, c.bottom + y - H * 0.62)];
  });
  marks.push([max, max]);
  where();
  desk = $('.desk').getBoundingClientRect();
  const v = $('.top').getBoundingClientRect();
  nav = { left: v.left, right: v.right, top: v.top + y, bottom: v.bottom + y };
}
function where() {
  hush = parts.map((p, i) => {
    p.rect = p.copy.getBoundingClientRect();
    const b = i === LAST - 1 ? p.copy.querySelector('h2').getBoundingClientRect() : p.rect;
    return [
      (b.left + b.width / 2) / W,
      1 - (b.top + b.height / 2) / H,
      b.width / W / 2 + 0.005,
      b.height / H / 2 + 0.005,
    ];
  });
  for (const a of $$('.raft a')) {
    const b = a.getBoundingClientRect();
    const o = a.off || [0, 0];
    a.rect = { x: b.left + b.width / 2 - o[0], y: b.top + b.height / 2 - o[1], r: b.width / 2 };
  }
}
const toU = (y) => {
    for (let i = 0; i < LAST; i++)
      if (y <= marks[i + 1][0] || i === LAST - 1)
        return i + clamp((y - marks[i][1]) / Math.max(1, marks[i + 1][0] - marks[i][1]));
    return LAST;
  },
  toY = (v) => {
    const i = clamp(Math.floor(v), 0, LAST - 1),
      k = clamp(v - i);
    return k ? mix(marks[i][1], marks[i + 1][0], k) : flowing ? mix(...marks[i], 0.3) : marks[i][0];
  };
function put(v) {
  if (flowing) where();
  const S = tall() ? TALL : WIDE,
    i = clamp(Math.floor(v), 0, S.length - 2),
    k = i === 5 ? smooth(0, 1, v - i) : smooth(0.1, 0.9, v - i),
    a = S[i],
    b = S[i + 1],
    p = a.map((x, j) => mix(x, b[j], k)),
    lift = Math.sin(k * Math.PI);
  cam.position.set(p[0], p[1] + lift * 60, p[2]);
  const sway = still ? 0 : 1;
  cam.position.x += Math.sin(t * 0.21) * 9 * sway;
  cam.position.y += Math.sin(t * 0.27) * 6 * sway;
  cam.rotation.set((p[4] * Math.PI) / 180, (p[3] * Math.PI) / 180, 0, 'YXZ');
  cam.fov =
    (2 * Math.atan(Math.tan((p[5] * Math.PI) / 360) * (tall() ? 1 : Math.max(1, 1.5 / cam.aspect))) * 180) /
    Math.PI;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  fwd.set(0, 0, -1).applyQuaternion(cam.quaternion);
  right.set(1, 0, 0).applyQuaternion(cam.quaternion);
  over.set(0, 1, 0).applyQuaternion(cam.quaternion);
  const f = SPOT[Math.min(i, 5)],
    g = SPOT[Math.min(i + 1, 5)],
    d = (q) =>
      A.set(...q)
        .sub(cam.position)
        .dot(fwd);
  focus = Math.max(700, mix(d(f), d(g), k));
  if (v >= 5) focus = RAFT;
  u.uOpen.value = smooth(5.2, 5.85, v);
  H0.open(u.uOpen.value);
  parts.forEach((p, i) => {
    const here = Math.abs(v - i) < 0.3 || (i === LAST - 1 && v > i);
    if (here !== p.here) {
      p.here = here;
      p.copy.classList.toggle('here', here);
    }
  });
  const j = clamp(Math.round(v), 0, LAST - 1),
    h = hush[j];
  if (h) {
    lens.u.uHush.value.set(...h);
    lens.u.uLoose.value = j < LAST - 1 ? 1 : 0;
    if (nav)
      lens.u.uNav.value.set(0.9 * smooth(0.6, 0.2, v), 1 - (nav.bottom + 16) / H, 1 - (nav.bottom - 12) / H);
    lens.u.uHushW.value =
      (flowing && j && j < LAST - 1 ? 0 : 1) *
      smooth(0.42, 0.18, j === LAST - 1 && v > j ? 0 : Math.abs(v - j));
  }
}

/* ---- size, frame ---- */
function size() {
  W = innerWidth;
  H = innerHeight;
  if (!W || !H) return false;
  let k = Math.min(devicePixelRatio || 1, W < 720 ? 2 : 1.6);
  if (W * H * k * k > 2.6e6) k = Math.sqrt(2.6e6 / W / H);
  k *= scale;
  const w = Math.round(W * k),
    h = Math.round(H * k);
  r.setSize(w, h, false);
  cam.aspect = W / H;
  lens.size(w, h);
  measure();
  return true;
}
function layout() {
  const w = innerWidth,
    h = innerHeight;
  root.classList.toggle('low', tall() ? h < 780 || w < 372 : h < 560 || (h < 624 && w < 1120));
  if (!size()) return;
  if (!N || N.small !== tall() || Math.abs(N.asp - cam.aspect) > 0.02) name();
}
function opening() {
  const F = (x, y, z, R, o) => foam.add(x, y, z, R, { life: 16 + any() * 26, ...o });
  F(-930, 930, -430, 100);
  F(-800, 975, -430, 72);
  F(-900, 1066, -430, 50);
  F(330, 1010, -480, 44);
  F(-1230, 1500, -700, 58);
  F(-560, 960, -480, 30);
  F(260, 940, -460, 26);
}
let n = 0,
  own = 4,
  stream = 0;
function tick(dt) {
  t += dt;
  u.uTime.value = t;
  for (let i = todo.length - 1; i >= 0; i--) {
    todo[i][0] -= dt;
    if (todo[i][0] < 0) todo.splice(i, 1)[0][1]();
  }
  if (!pinned) {
    const g = still ? Math.round(toU(scrollY)) : toU(scrollY);
    shown = still ? g : shown + (g - shown) * (1 - Math.exp(-dt * 6));
  }
  put(shown);
  const gust = mouse.v.length();
  if (gust > 60)
    for (const b of foam.list) {
      if (b.hide) continue;
      A.copy(b.p).sub(cam.position);
      const d = A.addScaledVector(mouse.d, -A.dot(mouse.d)).length();
      if (d < b.r + 170) {
        const k = (Math.exp(-((d / (b.r + 110)) ** 2)) * dt * (b.pin ? 1.4 : 3.4) * 110) / (b.r + 55);
        b.v.addScaledVector(mouse.v, k);
        if (gust > 900) foam.kick(b, 0.014, mouse.v.dot(right), mouse.v.y);
      }
    }
  mouse.v.multiplyScalar(Math.exp(-dt * 9));
  const g = N.g,
    up = smooth(0.35, 1, shown);
  g.visible = shown < 0.95;
  if (g.visible) {
    N.vs += (-N.swing * 5 - N.vs * 0.7) * dt;
    N.swing += N.vs * dt;
    g.position.set(0, HANG.name - (H < 560 && !N.small ? 120 : 0) + up * 1900, -1000);
    g.rotation.set(
      N.swing + 0.018 * Math.sin(t * 0.43) * (still ? 0 : 1),
      0.03 * Math.sin(t * 0.27) * (still ? 0 : 1),
      0,
    );
    g.updateMatrixWorld();
    letters(dt);
    const l = mouse.on ? onName(mouse.d) : null,
      f = N.flow,
      vx = mouse.v.x / N.k,
      vy = mouse.v.y / N.k;
    if (l)
      f.u.hand.value.set(
        (l.x + N.fw / 2) / N.fw,
        (l.y + N.fh / 2) / N.fh,
        (clamp(vx, -1400, 1400) / N.fw) * N.gw * 0.5,
        (clamp(vy, -1400, 1400) / N.fw) * N.gw * 0.5,
      );
    f.u.up.value = down;
    blowing(dt);
    if (!blow) f.u.reach.value = (26 / N.fw) * N.gw * (N.small ? 0.7 : 1.3);
    f.go(dt);
    N.m.uniforms.uH.value = f.thick;
    N.m.uniforms.uM.value = f.skin;
  } else blowing(dt);
  if (soft && !still ? n % 2 : 1) {
    sheet.u.up.value = down;
    sheet.go(dt);
    uSoap.value = sheet.thick;
  }
  for (const f of frames) frame(f, dt);
  foam.up = down * 2.2;
  foam.m.uniforms.uTop.value = down;
  guest(dt);
  clear(dt);
  foam.step(dt, t);
  water(dt);
  suds.mesh.visible = shown < 2.7;
  if (suds.mesh.visible) suds.step(dt, t);
  drops.step(
    dt,
    down,
    (x, z) => (z > 3100 ? SILL : waterAt(x, z)),
    (x, z, R, v) => {
      if (waterAt(x, z)) {
        ripple(x, z, clamp(-v * R * 0.00003, 0.03, 0.4));
      }
    },
  );
  // when the shutters are open the bubbles leave
  const open = u.uOpen.value;
  if (open > 0.02) {
    for (const b of foam.list)
      if (!b.pin && !b.held && b.p.x > 6000) {
        b.v.x += open * 420 * dt;
        b.v.z += (300 - b.p.z) * 0.25 * dt * open;
        b.v.y += open * 60 * dt;
        if (b.p.x > 13500) ((b.age = 1e3), (b.gone = 1));
      }
    stream -= dt * open;
    if (stream < 0 && !still) {
      stream = 0.42 + any() * 0.4;
      const b = foam.add(
        7700 + any() * 1700,
        POOL.water + 30,
        tall() ? -300 + any() * 1300 : -480 + any() * 520,
        34 + any() ** 2 * 130,
        { life: 24 },
      );
      b.v.set(100, 420 + any() * 260, 0);
      b.alone = true;
      foam.kick(b, 0.25);
      ripple(b.p.x, b.p.z, 0.15);
    }
  }
  if (!still && !document.hidden) {
    own -= dt;
    if (own < 0) {
      own = 5 + any() * 5;
      const free = foam.list.filter((b) => !b.pin).length;
      if (free < (tall() ? 7 : 12) && !blow)
        for (let k = 0; k < 14; k++)
          if (begin((0.08 + any() * 0.84) * W, (0.1 + any() * 0.8) * H, 0.5 + any() * 0.5)) break;
    }
  }
}
// loose bubbles keep off the words: any that drifts over them is blown to the nearer side
function clear(dt) {
  const p = parts[clamp(Math.round(shown), 0, LAST - 1)],
    px = H / 2 / Math.tan((cam.fov * Math.PI) / 360);
  spare.length = 0;
  if (p.here) spare.push(p.rect);
  if (desk) spare.push(desk);
  if (nav && nav.bottom > scrollY)
    spare.push({ left: nav.left, right: nav.right, top: nav.top - scrollY, bottom: nav.bottom - scrollY });
  for (const b of foam.list) {
    if (b.pin || b.held || b.r < 10) continue;
    A.copy(b.p).sub(cam.position);
    const z = A.dot(fwd);
    if (z < 200) continue;
    const x = W / 2 + (A.dot(right) / z) * px,
      y = H / 2 - (A.dot(over) / z) * px,
      R = (b.r / z) * px + 12;
    for (const c of spare) {
      const l = x + R - c.left,
        k = c.right + R - x,
        hi = y + R - c.top,
        lo = c.bottom + R - y,
        m = Math.min(l, k, hi, lo);
      if (m <= 0) continue;
      const s = Math.min(1500, 260 + m * 14) * dt * (c === desk ? 2 : 1);
      if (m === l) b.v.addScaledVector(right, -s);
      else if (m === k) b.v.addScaledVector(right, s);
      else if (m === hi || c === desk) b.v.addScaledVector(over, s);
      else b.v.addScaledVector(over, -s);
    }
  }
}
const spare = [];
let desk = null,
  nav = null;

// the garden, once, as a picture the bubbles can carry
function grow() {
  const t = new T.WebGLRenderTarget(512, 512, {
      type: T.HalfFloatType,
      format: T.RGBAFormat,
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
      magFilter: T.LinearFilter,
    }),
    c = new T.PerspectiveCamera(110, 1, 20, 60000);
  c.position.set(10600, 1500, 300);
  c.rotation.set(0, -Math.PI / 2, 0, 'YXZ');
  c.updateMatrixWorld();
  const on = back.children.map((o) => o.visible);
  back.children.forEach((o) => (o.visible = o === H0.G));
  r.setRenderTarget(t);
  r.clear();
  r.render(back, c);
  r.setRenderTarget(null);
  back.children.forEach((o, i) => (o.visible = on[i]));
  u.uGarden.value = t.texture;
  views[5].done = 0;
}
const mc = new T.PerspectiveCamera(),
  flip = new T.Matrix4(),
  lc = new T.OrthographicCamera(-1, 1, 1, -1, 100, 12000);
mc.matrixAutoUpdate = mc.matrixWorldAutoUpdate = false;
let envAt = -1;
const LEVEL = [TUB.water, null, TUB.water, 0, 0, POOL.water],
  EXT = [1500, 330, 700, 420, 760, 900];
function shine(at) {
  const s = SPOT[at],
    e = EXT[at];
  u.uFocus.value.set(...s);
  lc.left = lc.bottom = -e;
  lc.right = lc.top = e;
  lc.position.set(s[0] + SUN[0] * 6000, s[1] + SUN[1] * 6000, s[2] + SUN[2] * 6000);
  lc.lookAt(...s);
  lc.updateProjectionMatrix();
  lc.updateMatrixWorld();
  u.uLV.value.multiplyMatrices(lc.projectionMatrix, lc.matrixWorldInverse);
  u.uCast.value = 1;
  foam.look
    .copy(lc.position)
    .sub(A.set(...s))
    .normalize();
  foam.draw();
  foam.m.uniforms.uPx.value = (2 * e) / lens.L.width / 6000;
  const was = [drops.mesh.visible, suds.mesh.visible];
  drops.mesh.visible = suds.mesh.visible = false;
  r.setRenderTarget(lens.L);
  r.clear();
  r.render(front, lc);
  [drops.mesh.visible, suds.mesh.visible] = was;
  u.uCast.value = 0;
  u.uLight.value = lens.L.texture;
}
function mirror(y) {
  flip.set(1, 0, 0, 0, 0, -1, 0, 2 * y, 0, 0, 1, 0, 0, 0, 0, 1);
  mc.matrixWorld.multiplyMatrices(flip, cam.matrixWorld);
  mc.matrixWorldInverse.multiplyMatrices(cam.matrixWorldInverse, flip);
  mc.projectionMatrix.copy(cam.projectionMatrix);
  mc.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
  u.uMirror.value = null;
  r.setRenderTarget(lens.M);
  r.clear();
  foam.m.uniforms.uPx.value = suds.m.uniforms.uPx.value =
    (2 * Math.tan((cam.fov * Math.PI) / 360)) / lens.M.height;
  r.render(front, mc);
  u.uMirror.value = lens.M.texture;
  u.uMVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  u.uMirOn.value = 1;
  u.uMirY.value = y;
}
let lastU = -1,
  rest = 0;
function draw() {
  if (!W) return;
  const at = clamp(Math.round(shown), 0, 5);
  if (shown > 3.4 && u.uGarden.value === blank) grow();
  H0.G.visible = shown > 3.2;
  u.uGard.value = u.uOpen.value;
  V0.take(views[at], at === 5 ? u.uOpen.value : 0);
  if (shown < 1.5) V0.take(views[0], 0);
  if (Math.abs(shown - 5) < 0.8) V0.take(views[5], u.uOpen.value);
  if (envAt !== at) {
    envAt = at;
    for (const k of ['uEnv', 'uEnvP', 'uEnvS']) foam.m.uniforms[k].value = views[at][k].value;
  }
  rest = Math.abs(shown - lastU) < 1e-4 ? rest + 1 : 0;
  lastU = shown;
  const calm = soft && !still && !pinned && rest > 2,
    fresh = !calm || n % 4 === 0;
  foam.list.forEach((b) => {
    if (b.hide) {
      b.rr = b.r;
      b.r = 0;
    }
  });
  if (fresh) {
    if (EXT[at]) shine(at);
    else u.uFocus.value.set(0, -1e6, 0);
  }
  foam.look.copy(fwd).negate();
  suds.look.copy(foam.look);
  foam.draw();
  if (suds.mesh.visible) suds.draw();
  const y = LEVEL[at];
  if (y !== null) {
    if (fresh) mirror(y);
  } else u.uMirOn.value = 0;
  const px = (2 * Math.tan((cam.fov * Math.PI) / 360)) / lens.h;
  foam.m.uniforms.uPx.value = suds.m.uniforms.uPx.value = px;
  lens.render(back, front, cam, {
    focus,
    blur: (tall() ? 0.012 : 0.014) * mix(1, 0.3, smooth(4.5, 5.2, shown)),
    fresh,
  });
  foam.list.forEach((b) => {
    if (b.hide) b.r = b.rr;
  });
  n++;
  if (still || pinned || soft) gl.finish();
}

/* ---- hands ---- */
let hold = 0,
  held = null,
  ring = null;
const free = (e) => !e.target.closest?.('a, button, input, label, .copy *'),
  hits = (d) => {
    let best = null,
      bz = 1e9;
    for (const b of foam.list) {
      if (b.held || b.hide) continue;
      A.copy(b.p).sub(cam.position);
      const z = A.dot(d);
      if (z > 0 && z < bz && A.addScaledVector(d, -z).length() < b.r) {
        best = b;
        bz = z;
      }
    }
    return best;
  };
addEventListener(
  'pointermove',
  (e) => {
    if (!W) return;
    const d = Math.max(0.008, (e.timeStamp - mouse.s) / 1000 || 0.016),
      k = (2 * Math.tan((cam.fov * Math.PI) / 360) * focus) / H;
    mouse.s = e.timeStamp;
    if (mouse.on && d < 0.3)
      mouse.v.lerp(
        A.copy(right)
          .multiplyScalar(((e.clientX - mouse.x) / d) * k)
          .addScaledVector(over, (-(e.clientY - mouse.y) / d) * k),
        0.5,
      );
    mouse.on = 1;
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.d.copy(ray(e.clientX, e.clientY));
    if (held && Math.hypot(e.clientX - held.x, e.clientY - held.y) > 14 && e.pointerType !== 'mouse') {
      clearTimeout(hold);
      if (!blow) held = null;
    }
    if (ring && ring.id === e.pointerId)
      ring.f.stretch = clamp(ring.s - ((e.clientY - ring.y) * k) / (ring.f.R * 1.1), 0, 1);
  },
  { passive: true },
);
addEventListener('pointerdown', (e) => {
  if (e.button || !free(e)) return;
  const d = ray(e.clientX, e.clientY);
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  mouse.d.copy(d);
  mouse.v.set(0, 0, 0);
  const b = hits(d);
  if (b) {
    if (b === bom.b) setOff();
    else if (b.tile != null) {
      foam.kick(b, 0.2, any() - 0.5, 1);
      finish();
    } else if (!b.pin) foam.pop(b);
    else foam.kick(b, 0.2);
    wake();
    return;
  }
  const f = frames.find((f) => f.id === 'rings');
  if (f && f.g.visible) {
    const p = reach(e.clientX, e.clientY, A.copy(f.g.position).sub(cam.position).dot(fwd)).sub(f.g.position);
    if (Math.abs(p.dot(right)) < f.R * 1.2 && Math.abs(p.y - f.gap / 2) < f.R * 0.6) {
      ring = { f, y: e.clientY, s: f.stretch || 0, id: e.pointerId };
      return;
    }
  }
  held = { x: e.clientX, y: e.clientY };
  clearTimeout(hold);
  hold = setTimeout(
    () => {
      if (held && begin(held.x, held.y)) wake();
    },
    e.pointerType === 'mouse' ? 40 : 190,
  );
});
for (const k of ['pointerup', 'pointercancel'])
  addEventListener(k, (e) => {
    if (ring?.id === e.pointerId) ring = null;
    clearTimeout(hold);
    held = null;
    if (blow && !blow.auto) end();
  });
addEventListener('contextmenu', (e) => {
  if (e.pointerType === 'touch' && !e.target.closest?.('a')) e.preventDefault();
});
const press = (k, on) => $$(`[data-do="${k}"]`).forEach((b) => b.setAttribute('aria-pressed', on));
function finish() {
  if (!word.full && bom.t < 0) {
    word.full = true;
    word.t = still ? 1 : 14;
    word.wait = 0;
    word.hop = 2;
    say.win();
  }
}
const DO = {
  bomb: setOff,
  sound: () => press('sound', say.toggle()),
  blow: () => {
    end();
    for (let k = 0; k < 60; k++) if (begin((0.1 + any() * 0.8) * W, (0.12 + any() * 0.72) * H, 1)) break;
  },
  dip: () => {
    if (N.g.visible)
      N.L.forEach((l, i) => {
        if (l.on && l.hole[2] < 0) later(i * 0.07, () => popLetter(i));
      });
    for (const f of frames) if (f.g.visible) popFrame(f);
  },
  pull: () => {
    const f = frames.find((f) => f.id === 'rings');
    f.stretch = f.stretch > 0.5 ? 0 : 1;
    press('pull', f.stretch > 0.5);
  },
};
for (const b of $$('[data-do]'))
  b.addEventListener('click', () => {
    DO[b.dataset.do]?.();
    wake();
  });
for (const a of $$('.raft a'))
  for (const k of ['pointerenter', 'focus'])
    a.addEventListener(k, () => {
      const b = raft.list[raft.els.indexOf(a)];
      if (b) foam.kick(b, 0.16, any() - 0.5, 1);
      wake();
    });
document.addEventListener('focusin', (e) => {
  const i = parts.findIndex((p) => p.copy.contains(e.target));
  if (i >= 0 && !flowing && Math.abs(shown - i) > 0.25) scrollTo({ top: toY(i), behavior: 'instant' });
});

/* ---- running ---- */
let last = 0,
  slow = 0,
  fast = 0,
  asleep = true;
function loop(now) {
  if (document.hidden) {
    asleep = true;
    return;
  }
  requestAnimationFrame(loop);
  const gap = Math.max(0, now - last);
  last = now;
  const dt = clamp(gap / 1000, 0.001, 0.034);
  if (gap < 1500 && ready) {
    if (gap > 40) {
      slow++;
      fast = 0;
    } else {
      fast++;
      if (fast > 90) slow = Math.max(0, slow - 1);
    }
    if (slow > 24 && scale > 0.42) {
      scale *= 0.84;
      slow = 0;
      size();
    }
  }
  tick(dt);
  draw();
  done();
}
function wake() {
  if (still) {
    for (let i = 0; i < 3; i++) tick(0.03);
    draw();
    return;
  }
  if (asleep && !pinned) {
    asleep = false;
    last = performance.now();
    requestAnimationFrame(loop);
  }
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) wake();
  else say.hush();
});
addEventListener('resize', () => {
  if (innerWidth === W && Math.abs(innerHeight - H) < 90 && W < 720) return;
  layout();
  if (still || pinned) for (let i = 0; i < 4; i++) tick(0.03);
  draw();
});
addEventListener(
  'scroll',
  () => {
    if (still) wake();
  },
  { passive: true },
);
const done = () => {
  if (!ready) {
    ready = true;
    if (pinned) document.title += ' ready';
  }
};
window.world = {
  foam,
  frames,
  get N() {
    return N;
  },
  get bom() {
    return bom;
  },
  T,
  r,
  u,
  cam,
  lens,
  WIDE,
  TALL,
  run(k) {
    for (let i = 0; i < k; i++) tick(0.034);
    draw();
  },
  DO,
  begin,
  end,
  later,
  say,
  bang,
  marks: () => marks.map((m, i) => toY(i)),
  count() {
    r.info.autoReset = false;
    r.info.reset();
    draw();
    const k = r.info.render.triangles;
    r.info.autoReset = true;
    return k;
  },
  state: () => ({ shown, down, turned, scale }),
};
window.photograph = (v, warm = 30) => {
  shown = v;
  scrollTo({ top: toY(v), behavior: 'instant' });
  world.run(warm);
  return world.count() + ' tris';
};
root.classList.add('lit');
root.classList.toggle('posed', still || pinned);
layout();
build();
foamUp();
guests();
measure();
shown = pinned ? +q.get('u') : still ? Math.round(toU(scrollY)) : toU(scrollY);
opening();
for (let i = 0; i < (still ? 90 : soft ? 14 : 34); i++) N.flow.go(0.03);
for (let i = 0; i < 24; i++) sheet.go(0.034);
tick(0.016);
draw();
if (pinned) {
  document.fonts?.ready.then(() => {
    measure();
    photograph(+q.get('u'), +(q.get('warm') || 20));
    done();
  });
} else if (still) {
  for (let i = 0; i < 30; i++) tick(0.03);
  draw();
  done();
} else wake();
document.fonts?.ready.then(measure);
addEventListener('load', measure);
