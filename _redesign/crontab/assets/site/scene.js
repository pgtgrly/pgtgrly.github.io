// A clock that is also a crontab. Five dials for the five fields, five doors for the five jobs, one bomb that is never on time.
// It runs on the visitor's own clock; scrolling, dragging the minute hand or pulling a rope turns it forward, and everything follows, the daylight too.
import * as T from './kit/three.min.js';
import { TAU, clamp, mix, smooth, rng } from './kit/shape.js';
import { Look, stuff } from './kit/look.js';
import { V, at, ball, can, join, ring, pipe, paint, mesh, drawn, box, Many } from './kit/geo.js';
import { Sparks } from './kit/nature.js';
import { bomb, BRAND } from './kit/studio.js';
import {
  wheel,
  pinion,
  Train,
  enamel,
  dome,
  dialFace,
  hand,
  small,
  wood,
  doll,
  penguin,
  dove,
  letter,
  bellShape,
  rounded,
  bezel,
  barley,
  lathe as turn,
  slab,
  pillow,
  kiln,
} from './parts.js';
import { sounds } from './sound.js';
import { before, tiles as letters } from './words.js';

const root = document.documentElement,
  canvas = document.querySelector('.clock'),
  band = canvas.dataset.clock === 'band',
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = reduced || q.has('still'),
  pinned = q.has('u'),
  $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)];
const HOUR = 36e5,
  r = rng(11),
  snd = sounds(),
  look = new Look(canvas, { still }),
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(22, 1, 1, 160);
let pin = pinned ? +q.get('u') : null,
  W = 0,
  H = 0,
  tall = !band && innerWidth < innerHeight * 0.95;
const gl = look.r.getContext(),
  card = gl.getExtension('WEBGL_debug_renderer_info'),
  soft = /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  ),
  phone = Math.min(innerWidth, innerHeight) < 560;
if (soft && !still && !pinned) look.scale = 0.42;
look.samples = soft && !still ? 0 : phone ? 2 : 4;
canvas.addEventListener('webglcontextrestored', () => location.reload());
const w = { t: 0, time: { value: 0 } };
if (tall) root.classList.add('tall');

/* where everything goes */
const WIDE = {
  half: 9.8,
  bottom: -0.02,
  top: 11.12,
  name: [
    [9.36, 2.2],
    [6.76, 2.2],
  ],
  win: [0, 8.06, 18.7, 5.6],
  dials: [-7.2, -3.6, 0, 3.6, 7.2].map((x) => [x, 3.92]),
  R: 1.24,
  cells: [
    [-7, 1.42, 2.5, 2.1],
    [-2.8, 1.42, 5.3, 2.1],
    [1.4, 1.42, 2.5, 2.1],
    [4.2, 1.42, 2.5, 2.1],
    [7, 1.42, 2.5, 2.1],
  ],
  leaf: [1.22, 2.06],
  flap: [5.24, 2.06],
  tag: [2.2, 0.46, -0.62],
  bio: [-7.12, 6.28, 3.85, 1.42],
  how: [7.12, 6.28, 3.85, 1.42],
  moon: [-8.02, 9.5, 0.82],
  key: [7.98, 9.55, 0.8],
  bal: [7.02, 7.95, 0.7],
  view: [20.8, 14.15, 6.0],
  ports: [-5.4, -1.8, 1.8, 5.4],
  z: [0.4, 10],
};
const TALL = {
  half: 4.12,
  bottom: -0.36,
  top: 17.85,
  name: [
    [16.86, 1.12],
    [15.02, 1.72],
  ],
  win: [0, 15.68, 7.7, 4.0],
  dials: [-3.2, -1.6, 0, 1.6, 3.2].map((x) => [x, 9.86]),
  R: 0.73,
  cells: [
    [2, 7.72, 3.3, 2.12],
    [-2, 6.58, 3.3, 4.4],
    [2, 4.66, 3.3, 2.12],
    [2, 1.6, 3.3, 2.12],
    [-2, 1.99, 3.3, 2.9],
  ],
  leaf: [3.24, 4.25],
  flap: [3.24, 3.2],
  tag: [3.0, 0.6, -0.4],
  bio: [0, 13.02, 7.6, 1.02],
  how: [0, 11.58, 5.5, 1.62],
  moon: [-3.38, 11.6, 0.46],
  key: [3.38, 11.6, 0.46],
  bal: null,
  view: [8.75, 19.5, 9.2],
  ports: [],
  z: [0.4, 10],
};
const L = tall ? TALL : WIDE;

/* the workshop it stands in: what the brass has to reflect, by day and by night */
const day = { value: 1 },
  warm = { value: 0 };
look.sky({
  uniforms: { uDay: day, uWarm: warm },
  head: 'uniform float uDay,uWarm;',
  extra: `
c=mix(vec3(.05,.035,.025),vec3(.40,.36,.31),uDay)*(.55+.45*d.y);if(d.y<0.)c=mix(vec3(.05,.025,.012),vec3(.26,.16,.09),uDay)*(1.+d.y*.4);
vec3 W=mix(vec3(9.,10.5,12.5),vec3(14.,7.,3.),uWarm)*uDay;
if(d.z>.05){vec2 p=d.xy/d.z;vec2 a=(p-vec2(-2.5,.15))/vec2(1.9,1.9);if(a.x>0.&&a.x<1.&&a.y>0.&&a.y<1.){vec2 f=abs(fract(a*vec2(3.,4.))-.5);c=mix(vec3(.12,.09,.06),W,step(max(f.x,f.y),.455));}
c+=vec3(1.,.95,.88)*uDay*1.5*smoothstep(.5,.3,abs(p.x-2.3))*smoothstep(1.6,1.2,abs(p.y-.7));
vec2 b=p-vec2(.9,1.25);c+=vec3(14.,8.,3.4)*(1.-uDay*.7)*smoothstep(.30,.24,length(b));b=p-vec2(-1.3,1.0);c+=vec3(12.,6.6,2.7)*(1.-uDay*.8)*smoothstep(.24,.18,length(b));}
if(d.y>.1){vec2 p=d.xz/d.y;c+=mix(vec3(2.6,1.5,.75),vec3(2.4,2.5,2.7),uDay)*smoothstep(1.5,1.3,abs(p.x))*smoothstep(.45,.3,abs(p.y-.75));}`,
});
const sun = new T.DirectionalLight('#fff', 4),
  aim = new T.Object3D();
sun.castShadow = true;
const SM = phone ? 1024 : 2048;
sun.shadow.mapSize.set(SM, SM);
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.02;
sun.target = aim;
scene.add(sun, aim);
const lamp = new T.PointLight('#ffc78c', 0, 40, 1.6);
scene.add(lamp);
const stageLight = new T.PointLight('#ffe2b4', 0, 5, 1.4);
scene.add(stageLight);

/* stuffs */
const metal = look.tile({
  size: phone ? 512 : 1024,
  bump: 0.5,
  dark: 0.6,
  height:
    'h=tn(p*vec2(1.,40.)*8.,320.)*.0016+tn(p.yx*vec2(1.,34.)*8.,272.)*.0009+tf(p,6.)*.004-.004*smoothstep(.62,.75,tf(p+.3,9.));id.x=tf(p+.6,5.);id.y=tf(p+.2,14.);',
  colour:
    'c=vec3(.92+.08*id.y);float s=smoothstep(.52,.78,id.x);c*=mix(vec3(1.),vec3(.60,.52,.40),s*.75);rough=.30+.16*id.y+.26*s;',
});
const lacquer = look.tile({
  size: phone ? 512 : 1024,
  bump: 0.35,
  dark: 0.5,
  height:
    'h=tf(p,10.)*.003+tn(p*120.,120.)*.0004;float k=smoothstep(.70,.73,tf(p+.17,12.)*.6+tn(p*46.,46.)*.4);h-=k*.004;id.x=k;id.y=tf(p+.5,4.);',
  colour: 'c=mix(vec3(1.)*(.82+.32*id.y),vec3(.55,.42,.30),id.x);rough=mix(.30,.75,id.x);',
});
const plaster = look.tile({
  size: 512,
  bump: 0.8,
  height: 'h=tf(p,4.)*.02+tf(p+.3,24.)*.004;id.x=tf(p+.5,3.);',
  colour: 'c=vec3(.62,.55,.45)*(.84+.3*id.x);rough=.92;',
});
const M = (tint, rough = 1, o = {}) =>
    stuff(metal, { map: 'tri', scale: 0.42, tint, metal: 1, rough, local: true, vary: 0.12, ...o }),
  BRASS = [0.93, 0.64, 0.27],
  brass = M(BRASS, 0.74),
  gold = M([1.0, 0.72, 0.32], 0.55),
  rose = M([0.93, 0.5, 0.33], 0.76),
  steel = M([0.66, 0.69, 0.73], 0.7),
  blued = new T.MeshPhysicalMaterial({
    color: '#15308f',
    metalness: 0.92,
    roughness: 0.2,
    clearcoat: 0.6,
    clearcoatRoughness: 0.1,
    emissive: '#0a1c66',
    emissiveIntensity: 0.16,
  }),
  dark = stuff(lacquer, { map: 'tri', scale: 0.2, tint: [0.018, 0.04, 0.04], rough: 1.6 }),
  green = stuff(lacquer, {
    map: 'tri',
    scale: 0.16,
    tint: [0.022, 0.115, 0.112],
    rough: 1,
    coat: 0.9,
    vary: 0.2,
  }),
  wall = stuff(plaster, { map: 'tri', scale: 0.08, tint: [1.0, 0.93, 0.82], vary: 0.2 }),
  W0 = wood(),
  ruby = new T.MeshPhysicalMaterial({
    color: '#c0123a',
    roughness: 0.05,
    clearcoat: 1,
    emissive: '#5a0418',
    emissiveIntensity: 0.5,
  }),
  white = enamel(null, { color: '#f3ead6' }),
  plateMat = enamel(null, { color: '#fffaf0', roughness: 0.3 });
const welds = new Map(),
  add = (g, m, x = 0, y = 0, z = 0, o) => {
    g = g.clone();
    g.translate(x, y, z);
    const k = o?.cast === false ? 'n' : 'y';
    let e = welds.get(m);
    if (!e) welds.set(m, (e = { y: [], n: [] }));
    e[k].push(g);
  },
  weld = () => {
    for (const [m, e] of welds)
      for (const k of ['y', 'n']) if (e[k].length) scene.add(mesh(join(e[k]), m, { cast: k === 'y' }));
    welds.clear();
  };

/* the case */
{
  const s = rounded(0, (L.top + L.bottom) / 2, L.half * 2, L.top - L.bottom, 0.28),
    hole = (x, y, a, b, c) => s.holes.push(new T.Path(rounded(x, y, a, b, c).getPoints(10)));
  hole(...L.win, 0.32);
  for (const [x, y, a, b] of L.cells) hole(x, y, a, b, 0.02);
  for (const x of L.ports) hole(x, L.dials[0][1], 0.92, 0.92, 0.459);
  const g = new T.ExtrudeGeometry(s, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
    curveSegments: 10,
  });
  g.translate(0, 0, -0.37);
  add(T.toCreasedNormals(g, 0.5), green);
  const b = [
    bezel(...L.win, 0.32, 0.0, 0.055),
    bezel(L.win[0], L.win[1], L.win[2] + 0.34, L.win[3] + 0.34, 0.46, 0, 0.02),
    bezel(0, (L.top + L.bottom) / 2, L.half * 2 - 0.22, L.top - L.bottom - 0.22, 0.2, 0, 0.035),
    ...L.cells.flatMap(([x, y, a, b]) => [
      bezel(x, y, a + 0.06, b + 0.06, 0.06, 0.0, 0.05),
      bezel(x, y, a + 0.34, b + 0.3, 0.14, 0, 0.014),
    ]),
    ...L.ports.map((x) => at(ring(0.5, 0.06, 48, 12), x, L.dials[0][1], 0)),
    ...L.dials.map(([x, y]) =>
      at(
        turn(
          [
            [L.R * 0.955, 0.16],
            [L.R * 0.985, 0.2],
            [L.R * 1.04, 0.19],
            [L.R * 1.09, 0.1],
            [L.R * 1.12, 0],
            [L.R * 0.9, -0.02],
          ],
          80,
        ),
        x,
        y,
        0,
        Math.PI / 2,
      ),
    ),
    at(box(L.half * 2 + 0.5, 0.26, 0.95, 0.06), 0, L.top + 0.1, -0.2),
    at(box(L.half * 2 + 0.26, 0.12, 0.75, 0.04), 0, L.top - 0.09, -0.15),
    at(box(L.half * 2 + 0.3, 0.16, 0.75, 0.05), 0, L.bottom - 0.03, -0.15),
  ];
  add(join(b), gold);
  const beads = new Many(ball(0.055, 12, 8), gold, 400);
  for (let x = -L.half - 0.1; x < L.half + 0.12; x += 0.19) beads.put(x, L.top - 0.2, 0.26);
  if (!tall)
    for (let x = -L.half + 0.3; x < L.half - 0.2; x += 0.155) beads.put(x, 5.18 - 0.06, 0.02, 0, 0, 0, 0.55);
  beads.done();
  scene.add(beads.mesh);
  // screws, each turned to a different place
  const hd = at(
      turn(
        [
          [0, 0.05],
          [0.07, 0.048],
          [0.092, 0.03],
          [0.1, 0],
        ],
        24,
      ),
      0,
      0,
      0,
      Math.PI / 2,
    ),
    slot = box(0.17, 0.022, 0.02),
    S = new Many(hd, blued, 120),
    Sl = new Many(slot, new T.MeshStandardMaterial({ color: '#05070f', roughness: 0.6 }), 120),
    screw = (x, y, z = 0.0, s = 1) => {
      const a = r() * 3;
      S.put(x, y, z, 0, 0, a, s);
      Sl.put(x, y, z + 0.048 * s, 0, 0, a, s);
    };
  for (const x of [-1, 1])
    for (const y of [L.top - 0.5, L.bottom + 0.28, L.win[1] - L.win[3] / 2 - 0.02])
      screw(x * (L.half - 0.34), y, 0, 1.2);
  for (const [x, y] of L.dials)
    for (const a of [1, 3, 5, 7])
      screw(
        x + Math.cos((a * TAU) / 8) * L.R * 1.3,
        y + Math.sin((a * TAU) / 8) * L.R * 1.3,
        0,
        tall ? 0.5 : 0.85,
      );
  for (const p of band ? [] : [L.bio, L.how])
    for (const a of [-1, 1])
      for (const c of [-1, 1]) screw(p[0] + a * (p[2] / 2 - 0.14), p[1] + c * (p[3] / 2 - 0.14), 0.13, 0.62);
  S.done();
  Sl.done();
  scene.add(S.mesh, Sl.mesh);
  add(new T.PlaneGeometry(L.half * 2 - 0.5, L.win[3] + 0.9), dark, L.win[0], L.win[1], -2.25);
  add(new T.PlaneGeometry(120, 90), wall, 0, 6, -3.4, { cast: false });
  if (!tall) {
    add(new T.PlaneGeometry(L.half * 2, 3), dark, 0, L.dials[0][1], -1.6);
    for (const x of [-1, 1])
      add(
        join([
          at(barley(0.2, L.top - L.bottom - 0.5), 0, 0, 0),
          at(ball(0.24, 20, 14), 0, -0.05, 0),
          at(ball(0.24, 20, 14), 0, L.top - L.bottom - 0.45, 0),
        ]),
        gold,
        x * (L.half + 0.02),
        L.bottom + 0.25,
        0.16,
      );
  }
  for (const p of band ? [] : [L.bio, L.how]) {
    add(box(p[2] + 0.16, p[3] + 0.16, 0.1, 0.05), gold, p[0], p[1], 0.05);
    add(box(p[2], p[3], 0.06, 0.03), plateMat, p[0], p[1], 0.1);
    add(
      pillow(p[2] - 0.03, p[3] - 0.03, 0.012),
      enamel(kiln(p[2], p[3], p === L.bio ? 3 : 8, { size: phone ? 768 : 1024, chips: 5 }), {
        roughness: 0.2,
      }),
      p[0],
      p[1],
      0.1302,
    );
    if (!tall)
      for (const a of [-1, 1])
        add(at(can(0.06, 0.06, 1.1, 14), 0, 0, 0, Math.PI / 2), steel, p[0] + a * p[2] * 0.4, p[1], -0.5);
  }
}

/* the name: enamel on brass, on rods that a cam lifts now and then */
const nameL = [];
[
  ['PRANAV', L.name[0]],
  ['GARG', L.name[1]],
].forEach(([word, [y, h]]) => {
  for (const l of slab(word, h, gold, white)) {
    const g = l.g;
    g.position.set(l.x, y, 0.14);
    g.userData = { x: l.x, y, i: nameL.length, rz: 0, vz: 0, py: 0, vy: 0 };
    if (!band) scene.add(g);
    nameL.push(g);
    const rod = mesh(can(0.05, 0.05, 1.6, 12), steel);
    rod.position.set(0, 0, -0.9);
    rod.rotation.x = Math.PI / 2;
    g.add(rod);
  }
});
const inner = [];
if (!band)
  for (const x of tall ? [0] : [-6.4, -1.4, 5.2]) {
    const l = new T.PointLight('#ffcf94', 5, 8, 1.3);
    l.position.set(x, L.win[1] + (x === -1.4 || !x ? -2.4 : 0.2), 0.05);
    scene.add(l);
    inner.push(l);
  }

/* the train of wheels: each one is driven by the one before it, at the true ratio */
const tr = new Train(),
  gears = [];
{
  const m = 0.05;
  if (!tall) {
    const s = tr.root(5.05, 8.35, -0.8, 30, m, { mat: brass });
    const a = tr.drives(s, 158, 72, { mat: brass, spokes: 6 }),
      a2 = tr.shares(a, 16, m, -0.34, { mat: steel }),
      b = tr.drives(a2, 196, 88, { mat: rose, spokes: 7 }),
      b2 = tr.shares(b, 34, m, 0.36, { mat: gold }),
      c = tr.drives(b2, 172, 58, { mat: brass, spokes: 5 }),
      c2 = tr.shares(c, 18, m, 0.3, { mat: steel }),
      d = tr.drives(c2, 214, 66, { mat: gold, spokes: 6 }),
      e = tr.drives(d, 158, 44, { mat: brass, spokes: 5 }),
      f = tr.drives(e, 236, 50, { mat: rose, spokes: 5 }),
      f2 = tr.shares(f, 16, m, -0.36, { mat: steel }),
      g = tr.drives(f2, 128, 46, { mat: brass, spokes: 6 });
    tr.drives(g, 48, 22, { mat: gold, spokes: 4 });
    tr.drives(e, 78, 24, { mat: gold, spokes: 4 });
    tr.drives(s, 20, 40, { mat: gold, spokes: 5, z: -0.8 });
    const h = tr.shares(s, 14, m, -0.36, { mat: steel }),
      k = tr.drives(h, -38, 70, { mat: brass, spokes: 7 }),
      k2 = tr.shares(k, 24, m, -0.3, { mat: gold });
    tr.drives(k2, 70, 40, { mat: rose, spokes: 6 });
    tr.drives(b, 262, 28, { mat: gold, spokes: 4 });
    tr.drives(d, 285, 26, { mat: brass, spokes: 4 });
  } else {
    const s = tr.root(2.2, 15.7, -0.8, 26, m, { mat: brass }),
      a = tr.drives(s, 170, 56, { mat: brass, spokes: 6 }),
      a2 = tr.shares(a, 16, m, -0.34, { mat: steel }),
      b = tr.drives(a2, 200, 60, { mat: rose, spokes: 6 }),
      c = tr.drives(b, 95, 30, { mat: gold });
    tr.drives(c, 190, 24, { mat: brass, spokes: 4 });
    tr.drives(s, 60, 30, { mat: gold });
    tr.drives(s, -50, 28, { mat: rose, spokes: 4 });
    tr.drives(a, -80, 24, { mat: gold, spokes: 4 });
  }
  for (const p of L.ports)
    tr.root(p, L.dials[0][1], -0.62, 26, 0.05, {
      mat: gold,
      spokes: 4,
      rate: p > 0 ? -2.3 : 2.3,
      port: true,
    });
  const cap = at(
      turn(
        [
          [0, 0.1],
          [0.05, 0.1],
          [0.075, 0.085],
          [0.085, 0.05],
          [0.085, 0],
        ],
        24,
      ),
      0,
      0,
      0,
      Math.PI / 2,
    ),
    collar = at(
      turn(
        [
          [0.075, 0.03],
          [0.12, 0.035],
          [0.155, 0.02],
          [0.165, 0],
        ],
        28,
      ),
      0,
      0,
      0,
      Math.PI / 2,
    ),
    jew = at(ball(0.05, 14, 10), 0, 0, 0.09, 0, 0, 0, [1, 1, 0.5]);
  for (const g of tr.list) {
    const o = new T.Group(),
      big = g.N > 20;
    o.add(
      mesh(big ? wheel(g.N, g.m, { spokes: g.spokes ?? 5, thick: 0.13 }) : pinion(g.N, g.m, 0.34), g.mat),
    );
    if (big) {
      add(collar, blued, g.x, g.y, g.z + 0.065);
      if (g.port) add(cap, steel, g.x, g.y, g.z + 0.07);
    }
    o.position.set(g.x, g.y, g.z);
    scene.add(o);
    g.o = o;
    gears.push(g);
    if (!g.same) {
      add(at(can(0.045, 0.045, 2.2, 12), 0, 0, 0, Math.PI / 2), steel, g.x, g.y, -1.15);
      const top = Math.max(g.z, ...tr.list.filter((k) => k.x === g.x && k.y === g.y).map((k) => k.z)) + 0.16;
      add(cap, steel, g.x, g.y, top);
      add(jew, ruby, g.x, g.y, top);
    }
  }
}
const loose = gears.filter((g) => g.port)[1] || gears.at(-1),
  looseP = V(loose.x, loose.y, loose.z); // the wheel the bomb always knocks out

/* balance wheel, escape wheel: the heartbeat */
let bal = null,
  balSpring;
if (L.bal) {
  const [x, y, R] = L.bal;
  bal = new T.Group();
  bal.position.set(x, y, -0.32);
  const rim = join([
    ring(R, 0.045, 60, 10),
    at(box(R * 2, 0.075, 0.05, 0.02), 0, 0, 0),
    ...Array.from({ length: 12 }, (_, i) =>
      at(
        can(0.035, 0.035, 0.08, 10),
        Math.cos((i * TAU) / 12) * (R + 0.06),
        Math.sin((i * TAU) / 12) * (R + 0.06),
        0,
        0,
        0,
        (i * TAU) / 12 - Math.PI / 2,
      ),
    ),
  ]);
  bal.add(mesh(rim, gold));
  const sp = [];
  for (let i = 0; i <= 150; i++) {
    const a = (i / 150) * TAU * 5,
      R1 = mix(0.07, R * 0.62, i / 150);
    sp.push(V(Math.cos(a) * R1, Math.sin(a) * R1, 0));
  }
  balSpring = mesh(pipe(sp, 0.011, 5, 320), blued);
  balSpring.position.set(x, y, -0.26);
  scene.add(bal, balSpring);
  const br = mesh(at(box(R * 2.5, 0.17, 0.07, 0.03), 0, 0, 0, 0, 0, 0.5), steel);
  br.position.set(x, y, -0.12);
  scene.add(br);
  add(at(ball(0.075, 16, 12), 0, 0, 0, 0, 0, 0, [1, 1, 0.5]), ruby, x, y, -0.06);
}

/* the five dials */
const D = [
  { n: 60, every: 5, name: 'MINUTE' },
  { n: 24, every: 2, name: 'HOUR' },
  { n: 31, first: 1, every: 2, name: 'DAY' },
  { n: 12, first: 1, name: 'MONTH' },
  { n: 7, name: 'WEEKDAY' },
].map((d, i) => {
  const [x, y] = L.dials[i],
    R = L.R;
  const f = add(
    dome(R * 0.965, 0.05),
    enamel(dialFace({ ...d, minor: i === 1 ? 24 : i ? 0 : 60, size: phone ? 512 : 1024 })),
    x,
    y,
    0.1,
  );
  d.x = x;
  d.y = y;
  d.a = d.v = 0;
  d.hand = new T.Group();
  d.hand.position.set(x, y, 0.19);
  d.hand.add(mesh(hand(R * (i === 1 ? 0.66 : 0.8), R * 0.05), blued));
  scene.add(d.hand);
  add(
    at(
      turn(
        [
          [0, 0.07],
          [0.05, 0.07],
          [0.075, 0.05],
          [0.085, 0],
        ],
        24,
      ),
      0,
      0,
      0,
      Math.PI / 2,
      0,
      0,
      R / 1.24,
    ),
    gold,
    x,
    y,
    0.2,
  );
  d.show = '';
  d.tex = drawn(192, 128, (x) => {
    x.fillStyle = '#fffaf0';
    x.fillRect(0, 0, 192, 128);
  });
  add(
    new T.PlaneGeometry(R * 0.42, R * 0.28),
    new T.MeshPhysicalMaterial({ map: d.tex, roughness: 0.5 }),
    x,
    y - R * 0.37,
    0.158,
  );
  add(bezel(0, 0, R * 0.43, R * 0.29, R * 0.04, 0, R * 0.018), gold, x, y - R * 0.37, 0.16);
  return d;
});
const star = (x, cx, cy, s, c = '#b3261e') => {
  x.strokeStyle = c;
  x.lineCap = 'round';
  x.lineWidth = s * 0.2;
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3 + Math.PI / 6;
    x.beginPath();
    x.moveTo(cx - Math.cos(a) * s * 0.4, cy - Math.sin(a) * s * 0.4);
    x.lineTo(cx + Math.cos(a) * s * 0.4, cy + Math.sin(a) * s * 0.4);
    x.stroke();
  }
};
const say = (d, s) => {
  if (d.show === s) return;
  d.show = s;
  d.flip = 0.35;
  d.tex.repaint((x) => {
    x.fillStyle = '#fffaf0';
    x.fillRect(0, 0, 192, 128);
    if (s === '*') star(x, 96, 64, 92);
    else small(x, s, 96, 64, 76, { width: 13 });
  });
};
const sec = new T.Group();
sec.position.set(D[0].x, D[0].y, 0.225);
sec.add(
  mesh(
    hand(L.R * 0.84, 0.035, false),
    new T.MeshPhysicalMaterial({ color: '#b3261e', roughness: 0.3, clearcoat: 1 }),
  ),
);
scene.add(sec);

/* moon and key */
const moon = new T.Group();
{
  const [x, y, R] = L.moon;
  add(
    at(
      turn(
        [
          [R * 0.93, 0.1],
          [R, 0.16],
          [R * 1.1, 0.12],
          [R * 1.15, 0],
        ],
        60,
      ),
      0,
      0,
      0,
      Math.PI / 2,
    ),
    gold,
    x,
    y,
    0,
  );
  const tx = drawn(512, 512, (x) => {
    x.fillStyle = '#0e1f4d';
    x.fillRect(0, 0, 512, 512);
    const q = rng(3);
    for (let i = 0; i < 90; i++) {
      x.fillStyle = '#e9c46a';
      const s = 2 + q() * 5;
      x.save();
      x.translate(q() * 512, q() * 512);
      x.rotate(q() * 3);
      x.beginPath();
      for (let k = 0; k < 10; k++) {
        const a = (k * TAU) / 10,
          R = k % 2 ? s * 0.4 : s;
        x.lineTo(Math.cos(a) * R, Math.sin(a) * R);
      }
      x.fill();
      x.restore();
    }
  });
  add(dome(R * 0.95, 0.02), enamel(tx), x, y, 0.04);
  const m = mesh(
    ball(R * 0.62, 48, 32),
    new T.ShaderMaterial({
      uniforms: { uP: { value: 0 }, uL: { value: 1 } },
      vertexShader:
        'varying vec3 vN,vO;void main(){vN=normal;vO=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec3 vN,vO;uniform float uP,uL;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1)),f.x),f.y),f.z);}void main(){vec3 N=normalize(vN);float a=uP*6.28318;float l=dot(N,normalize(vec3(sin(a),.05,-cos(a))));vec3 p=vO*6.;float k=n(p)*.6+n(p*2.3)*.3+n(p*6.)*.1;vec3 c=mix(vec3(.62,.60,.55),vec3(1.,.97,.88),smoothstep(.35,.6,k));gl_FragColor=vec4(c*(.02+1.05*smoothstep(-.03,.22,l))*uL,1.);}',
    }),
  );
  m.position.set(x, y, 0.1);
  m.scale.z = 0.5;
  scene.add(m);
  moon.m = m;
}
const key = new T.Group();
{
  const [x, y, R] = L.key;
  key.position.set(x, y, 0.3);
  const wing = (s) => at(ring(R * 0.36, R * 0.1, 40, 12), s * R * 0.52, 0, 0.34);
  key.add(
    mesh(
      join([
        wing(1),
        wing(-1),
        at(can(0.12, 0.12, 0.5, 18), 0, 0, 0.15, Math.PI / 2),
        at(ball(R * 0.2, 18, 12), 0, 0, 0.36),
        at(can(0.17, 0.2, 0.1, 24), 0, 0, -0.02, Math.PI / 2),
      ]),
      gold,
    ),
  );
  scene.add(key);
  add(
    at(
      turn(
        [
          [R * 0.2, 0.06],
          [R * 0.75, 0.06],
          [R * 0.84, 0.1],
          [R * 0.95, 0.06],
          [R, 0],
        ],
        60,
      ),
      0,
      0,
      0,
      Math.PI / 2,
    ),
    brass,
    x,
    y,
    0,
  );
}
let power = 0.55; // how far the spring is wound

/* six rooms and their doors */
const leafScrew = new T.Group();
leafScrew.add(
  mesh(
    at(
      turn(
        [
          [0, 0.022],
          [0.022, 0.02],
          [0.031, 0.012],
          [0.034, 0],
        ],
        20,
      ),
      0,
      0,
      0,
      -Math.PI / 2,
    ),
    gold,
    { cast: false },
  ),
  mesh(
    at(box(0.05, 0.007, 0.006, 0.001), 0, 0, -0.0215, 0, 0, 0.7),
    new T.MeshStandardMaterial({ color: '#1a0f04' }),
    { cast: false },
  ),
);
// the studio's stage: where the penguin, his letters and the bomb stand. Wide, they share a floor; tall, the bomb runs on a trestle above
const STAGE = tall
  ? { fx: -1.1, rx: 0.5, k: 1.2, fs: 1.04, ty: 2.32, bx: 0.72, from: -1.95, S: 0.42 }
  : { fx: -2.06, rx: -0.58, k: 1.24, fs: 1.06, ty: 0, bx: 1.8, from: 2.95, S: 0.43 };
const BACK = [
  ['#e0a43a', '#c07f22'],
  ['#8fd3f2', '#def5fe'],
  ['#8f1d2c', '#5e0f1f'],
  ['#7fae8c', '#a9cbb0'],
  ['#7db7ea', '#dff0fb'],
];
const rooms = L.cells.map(([x, y, cw, ch], i) => {
  const flap = tall || i === 1,
    R = {
      x,
      y,
      i,
      w: cw,
      h: ch,
      flap,
      leaf: i === 1 ? L.flap : L.leaf,
      open: 0,
      v: 0,
      g: new T.Group(),
      since: 0,
      want: 0,
    },
    dp = 1.55,
    big = i === 1 && !tall;
  R.g.position.set(x, y - ch / 2, 0);
  scene.add(R.g);
  const paper = drawn(
    big ? 1280 : 512,
    Math.round(ch < 2.2 && !big ? 430 : ((big ? 1280 : 512) * ch) / cw),
    (c, W, H) => {
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, BACK[i][0]);
      g.addColorStop(1, BACK[i][1]);
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
      const q = rng(i + 5);
      if (i === 0) {
        c.strokeStyle = '#8a5a17';
        c.lineWidth = 5;
        for (const [a, b, s] of [
          [90, 90, 1],
          [170, 80, 0.8],
          [250, 95, 1.1],
          [420, 90, 1],
        ]) {
          c.beginPath();
          c.moveTo(a, b - 40 * s);
          c.lineTo(a, b + 60 * s);
          c.moveTo(a - 16 * s, b - 40 * s);
          c.lineTo(a + 16 * s, b - 40 * s);
          c.stroke();
        }
        c.beginPath();
        c.arc(340, 90, 34, 0, TAU);
        c.stroke();
        c.beginPath();
        c.moveTo(340, 90);
        c.lineTo(340, 66);
        c.moveTo(340, 90);
        c.lineTo(358, 96);
        c.stroke();
        c.fillStyle = '#8a5a17';
        c.fillRect(40, 36, 432, 7);
      }
      if (i === 1) {
        // over the ice, the studio's orange disc in its ivory ring, for a sun
        const k = W / cw,
          X = W / 2 + STAGE.bx * k,
          Y = H - (STAGE.ty + (tall ? 0.96 : 1.02)) * k,
          rad = (tall ? 0.8 : 0.8) * k,
          g3 = c.createRadialGradient(X, Y, rad, X, Y, rad * 2.3);
        g3.addColorStop(0, '#fff3d0');
        g3.addColorStop(1, '#fff3d000');
        c.fillStyle = g3;
        c.fillRect(0, 0, W, H);
        c.fillStyle = BRAND.ivory;
        c.beginPath();
        c.arc(X, Y, rad * 1.18, 0, TAU);
        c.fill();
        c.fillStyle = '#ff5a1f';
        c.beginPath();
        c.arc(X, Y, rad, 0, TAU);
        c.fill();
        for (const [y0, a1, col] of [
          [0.52, 0.16, '#b9e4f8'],
          [0.34, 0.12, '#ffffff'],
        ]) {
          c.fillStyle = col;
          c.beginPath();
          c.moveTo(0, H);
          for (let a = 0; a <= W + 16; a += 16)
            c.lineTo(a, H - (y0 + a1 * Math.sin((a / k) * 1.5 + y0 * 9) + 0.04 * Math.sin((a / k) * 5)) * k);
          c.lineTo(W + 16, H);
          c.fill();
        }
        c.fillStyle = '#ffffffdd';
        for (let a = 0; a < (W * H) / 3600; a++) {
          c.beginPath();
          c.arc(q() * W, q() * H, k * (0.006 + q() * 0.013), 0, TAU);
          c.fill();
        }
      }
      if (i === 2) {
        const g2 = c.createRadialGradient(256, 60, 10, 256, 200, 300);
        g2.addColorStop(0, '#ffd9a0aa');
        g2.addColorStop(1, '#ffd9a000');
        c.fillStyle = g2;
        c.fillRect(0, 0, W, H);
        for (let a = 0; a < W; a += 26) {
          c.fillStyle = a % 52 ? '#00000022' : '#ffffff12';
          c.fillRect(a, 0, 13, H);
        }
      }
      if (i === 3) {
        for (let a = 0; a < W; a += 40)
          for (let b = 0; b < H; b += 40) {
            c.strokeStyle = '#5f8f6d';
            c.lineWidth = 3;
            c.beginPath();
            c.arc(a + 20 + ((b / 40) % 2) * 20, b + 26, 9, Math.PI, TAU);
            c.stroke();
          }
        c.fillStyle = '#5a3b1c';
        for (const b of [70, 150]) c.fillRect(40, b + 40, 170, 7);
        const C = ['#a3231a', '#14233a', '#e0a43a', '#f4ead2', '#2d6f6a'];
        for (const b of [70, 150])
          for (let a = 46; a < 196; a += 15 + q() * 8) {
            const h = 24 + q() * 15;
            c.fillStyle = C[(q() * 5) | 0];
            c.fillRect(a, b + 40 - h, 11, h);
          }
      }
      if (i === 4) {
        c.fillStyle = '#ffffffee';
        for (const [a, b, s] of [
          [90, 120, 1],
          [400, 90, 1.1],
          ...(H > 435
            ? [
                [210, 430, 1.4],
                [460, 445, 1.3],
              ]
            : []),
          [270, 330, 1.7],
          [80, 380, 1.5],
          [450, 350, 1.4],
        ])
          for (const [u, v, k] of [
            [0, 0, 34],
            [-34, 10, 24],
            [36, 8, 27],
            [14, -14, 26],
          ]) {
            c.beginPath();
            c.arc(a + u * s, b + v * s, k * s, 0, TAU);
            c.fill();
          }
      }
    },
  );
  const flat = (tx, o = {}) => new T.MeshStandardMaterial({ map: tx, roughness: 0.8, ...o }),
    side = new T.MeshStandardMaterial({ color: BACK[i][0], roughness: 0.75 }),
    put = (g, m, X, Y, Z, a = 0, b = 0) => {
      const k = mesh(g, m);
      k.position.set(X, Y, Z);
      k.rotation.set(a, b, 0);
      R.g.add(k);
      return k;
    };
  put(new T.PlaneGeometry(cw, ch), flat(paper), 0, ch / 2, -dp);
  put(new T.PlaneGeometry(dp, ch), side, -cw / 2, ch / 2, -dp / 2, 0, Math.PI / 2);
  put(new T.PlaneGeometry(dp, ch), side, cw / 2, ch / 2, -dp / 2, 0, -Math.PI / 2);
  put(
    new T.PlaneGeometry(cw, dp),
    new T.MeshStandardMaterial({ color: '#5b3a20', roughness: 0.55 }),
    0,
    0.001,
    -dp / 2,
    -Math.PI / 2,
  );
  put(new T.PlaneGeometry(cw, dp), side, 0, ch, -dp / 2, Math.PI / 2);
  // doors: painted green outside with a gold emblem, white enamel inside for the words
  const emblem = (c) => {
    c.strokeStyle = c.fillStyle = '#e2b45a';
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.lineWidth = 13;
    const P = (...p) => {
      c.beginPath();
      p.forEach(([a, b], k) => c[k ? 'lineTo' : 'moveTo'](a, b));
      c.stroke();
    };
    if (i === 0) {
      P([-60, 70], [30, -30]);
      c.save();
      c.translate(42, -42);
      c.rotate(-Math.PI / 4);
      c.fillRect(-52, -24, 104, 48);
      c.restore();
    }
    if (i === 1) {
      c.beginPath();
      c.arc(-10, 24, 62, 0, TAU);
      c.fill();
      P([34, -22], [56, -48]);
      star(c, 70, -66, 62, '#e2b45a');
    }
    if (i === 2) {
      c.beginPath();
      c.roundRect(-32, -82, 64, 100, 32);
      c.fill();
      c.beginPath();
      c.arc(0, -14, 56, 0, Math.PI);
      c.stroke();
      P([0, 42], [0, 80]);
      P([-36, 82], [36, 82]);
    }
    if (i === 3) {
      c.beginPath();
      c.moveTo(-64, 78);
      c.quadraticCurveTo(-30, -60, 72, -84);
      c.quadraticCurveTo(62, 20, -34, 44);
      c.fill();
    }
    if (i === 4) {
      c.lineWidth = 11;
      c.strokeRect(-78, -52, 156, 104);
      P([-76, -50], [0, 12], [76, -50]);
    }
  };
  const panel = (w, h, off) =>
    drawn(
      big ? 1024 : phone ? 256 : 384,
      Math.round(((big ? 1024 : phone ? 256 : 384) * h) / w),
      (c, W, H) => {
        const k = W / w;
        c.fillStyle = '#1c4b4c';
        c.fillRect(0, 0, W, H);
        const q = rng(i * 3 + 1);
        for (let a = 0; a < 500; a++) {
          c.fillStyle = q() < 0.5 ? '#ffffff08' : '#0000000c';
          c.fillRect(q() * W, q() * H, 1 + q() * 60, 1 + q() * 2);
        }
        c.strokeStyle = '#d8a548';
        c.lineWidth = k * 0.018;
        c.strokeRect(k * 0.1, k * 0.1, W - k * 0.2, H - k * 0.2);
        c.lineWidth = k * 0.006;
        c.strokeRect(k * 0.145, k * 0.145, W - k * 0.29, H - k * 0.29);
        for (const n of big ? [-1, 0, 1] : [0]) {
          c.save();
          c.translate(W / 2 + (off + n * 1.62) * k, H * 0.47);
          c.scale((k / 210) * (tall ? 1.3 : 1), (k / 210) * (tall ? 1.3 : 1));
          if (n) {
            c.lineWidth = 11;
            c.strokeStyle = '#e2b45a';
            c.strokeRect(-68, -68, 136, 136);
            small(c, n < 0 ? 'C' : 'T', 0, 2, 82, { width: 15, color: '#e2b45a' });
          } else emblem(c);
          c.restore();
        }
      },
    );
  const leafOf = (a, b, f, [lw, lh], n) => {
      const o = new T.Group();
      o.add(mesh(new T.BoxGeometry(a, b, 0.046), gold));
      const p = mesh(new T.PlaneGeometry(a, b), f, { cast: false }),
        q = mesh(
          pillow(a - 0.02, b - (flap ? 0 : 0.02)),
          enamel(
            kiln(lw, lh, i * 7 + n, {
              size: big ? 1280 : phone ? 512 : 640,
              line: ['#8a5a17', '#d2461c', '#8f1d2c', '#2f6b4a', '#2f5f9e'][i],
              chips: 6,
            }),
            { roughness: 0.2 },
          ),
          { cast: false },
        );
      p.position.z = 0.025;
      q.position.z = -0.0255;
      q.rotation.y = Math.PI;
      o.add(p, q);
      return o;
    },
    lac = (tx) =>
      new T.MeshPhysicalMaterial({ map: tx, roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.15 });
  R.doors = [];
  if (!flap)
    for (const s of [-1, 1]) {
      const [lw, lh] = L.leaf,
        d = new T.Group();
      d.position.set((s * cw) / 2, ch / 2, 0.05);
      const hw = cw / 2 - 0.008,
        b = leafOf(hw, ch - 0.02, lac(panel(hw, ch - 0.02, 0)), L.leaf, s + 2);
      b.position.x = (-s * hw) / 2;
      d.add(b);
      const e = mesh(join([bezel(0, 0, hw - 0.03, ch - 0.05, 0.02, -0.028, 0.014)]), gold);
      e.position.x = (-s * hw) / 2;
      d.add(e);
      for (const a of [-1, 1])
        for (const c of [-1, 1]) {
          const k = leafScrew.clone();
          k.position.set((-s * hw) / 2 + a * (hw / 2 - 0.062), c * (ch / 2 - 0.072), -0.05);
          d.add(k);
        }
      for (const yy of [-0.72, 0, 0.72]) {
        const hng = mesh(can(0.035, 0.035, 0.22, 12), gold);
        hng.position.y = yy;
        d.add(hng);
      }
      R.g.add(d);
      R.doors.push({ d, s, lw, lh, hw });
    }
  else {
    const d = new T.Group();
    d.position.set(0, 0, tall ? 0.15 : 0.02);
    const b = leafOf(cw - 0.02, 1, lac(panel(cw, ch, 0)), R.leaf, 1);
    b.position.y = 0.5;
    d.add(b);
    if (big)
      for (const a of [-1, 0, 1])
        for (const c of [0, 1]) {
          const k = leafScrew.clone();
          k.scale.setScalar(1.3);
          k.position.set(a * (cw / 2 - 0.12), 0.1 + c * (R.leaf[1] - 0.2), -0.05);
          d.add(k);
        }
    R.g.add(d);
    R.doors.push({ d, b, s: 0 });
  }
  // bell rope and its tag
  const [tw, th, ty] = L.tag;
  R.tag = new T.Group();
  R.tagY = tall ? y - ch / 2 + ty : ty;
  R.tag.position.set(x, R.tagY, tall ? 0.06 : 0.05);
  R.tag.add(mesh(box(tw + 0.07, th + 0.07, 0.07, 0.035), gold));
  const pl = mesh(box(tw, th, 0.06, 0.03), plateMat);
  pl.position.z = 0.03;
  R.tag.add(pl);
  const pf = mesh(
    pillow(tw - 0.03, th - 0.03, 0.008),
    enamel(kiln(tw, th, i + 31, { size: 512, chips: 3 }), { roughness: 0.2 }),
    { cast: false },
  );
  pf.position.z = 0.0605;
  R.tag.add(pf);
  if (!tall)
    for (const s of [-1, 1]) {
      const rp = mesh(
        pipe([V(0, 0, 0), V(0, 0.25, 0), V(0, 0.6, 0)], (t) => 0.032 + 0.006 * Math.sin(t * 90), 8, 60),
        new T.MeshStandardMaterial({ color: '#b3261e', roughness: 0.85 }),
      );
      rp.position.set(s * tw * 0.4, th / 2, -0.02);
      R.tag.add(rp);
    }
  R.tag.visible = !band;
  scene.add(R.tag);
  R.pull = R.pv = 0;
  return R;
});

/* who lives behind the doors */
const pt = (g, c, a = 0.5, b = 0) => paint(g, c, a, b),
  prop = (R, g, m = W0) => {
    const k = mesh(g, m);
    R.g.add(k);
    return k;
  },
  S0 = (t, a, b) => smooth(a, b, t);
const spark = new Sparks(w, 700, { gravity: -9, drag: 0.8, soft: 0.7 }),
  puff = new Sparks(w, 260, { glow: false, gravity: 0.5, drag: 2.6, soft: 0.95 });
scene.add(spark.mesh, puff.mesh);
{
  // 1, a tinkerer at the bench
  const R = rooms[0];
  prop(
    R,
    join([
      pt(at(box(1.9, 0.09, 0.6, 0.02), 0, 0.62, -0.52), '#7a4a22'),
      ...[-1, 1].flatMap((s) => [
        pt(at(box(0.1, 0.6, 0.1, 0.02), s * 0.82, 0.3, -0.3), '#5d3617'),
        pt(at(box(0.1, 0.6, 0.1, 0.02), s * 0.82, 0.3, -0.72), '#5d3617'),
      ]),
      pt(at(box(0.26, 0.14, 0.22, 0.03), 0.28, 0.73, -0.42), '#3a3f47', 0.35, 0.8),
      pt(at(can(0.09, 0.08, 0.16, 18), -0.72, 0.75, -0.5), '#a3231a'),
      ...[0, 1, 2].map((i) =>
        pt(
          at(can(0.012, 0.012, 0.3, 8), -0.74 + i * 0.03, 0.9, -0.5, 0, 0, 0.16 - i * 0.14),
          '#d8a548',
          0.4,
          0.3,
        ),
      ),
      pt(at(ring(0.1, 0.012, 24, 6), 0.72, 0.72, -0.42, 0, 0.5), '#d8a548', 0.3, 1),
      pt(at(box(0.34, 0.03, 0.24), -0.4, 0.68, -0.36, 0, 0.3), '#f4ead2'),
    ]),
  );
  const d = doll(W0, { coat: '#2d6f6a', hat: ['cap', '#c8472a'], specs: true, armLen: 0.46 });
  d.g.position.set(0.02, 0.1, -0.98);
  R.g.add(d.g);
  const ham = mesh(
    join([
      pt(at(can(0.022, 0.026, 0.42, 10), 0, 0, 0), '#c8955a'),
      pt(at(box(0.24, 0.1, 0.1, 0.015), 0, 0.2, 0), '#4a4f57', 0.3, 0.9),
    ]),
    W0,
  );
  ham.position.set(0, -0.5, 0.03);
  ham.rotation.set(Math.PI / 2, Math.PI / 2, 0);
  d.R.add(ham);
  const gw = mesh(wheel(18, 0.034, { thick: 0.06, spokes: 4 }), gold);
  gw.position.set(0.28, 0.83, -0.42);
  gw.rotation.x = -Math.PI / 2 + 0.25;
  R.g.add(gw);
  R.act = (t, dt) => {
    const c = (t * 1.15) % 1,
      up = c < 0.62 ? S0(c, 0, 0.55) : 1 - S0(c, 0.62, 0.72);
    d.R.rotation.x = -0.75 - up * 1.45;
    d.R.rotation.z = -0.12;
    d.L.rotation.x = -1.05;
    d.L.rotation.z = 0.2;
    d.head.rotation.x = 0.3 - up * 0.16;
    d.head.rotation.y = 0.16 + Math.sin(t * 0.6) * 0.12;
    d.g.position.y = 0.1 + up * 0.02;
    gw.position.y = 0.83 + (c > 0.71 && c < 0.8 ? 0.012 : 0);
    if (R.lastC < 0.71 && c >= 0.71) {
      snd.tap();
      for (let i = 0; i < 12; i++) {
        const a = r() * TAU;
        spark.add(
          R.x + 0.28,
          R.y - R.h / 2 + 0.9,
          -0.4,
          Math.cos(a) * (0.4 + r()),
          1 + r() * 1.6,
          Math.sin(a) * 0.8 + 0.5,
          0.35 + r() * 0.3,
          0.014,
          7,
          3.4,
          0.9,
        );
      }
    }
    R.lastC = c;
  };
}
const BM = {};
{
  // 2, the damaged job. It brings the penguin his letters, and it cannot wait
  const R = rooms[1],
    G = STAGE,
    k = G.k,
    S = G.S,
    b = bomb({ fine: 0.9 }),
    Z = -0.74,
    floor = R.y - R.h / 2;
  BM.g = new T.Group();
  BM.g.scale.setScalar(S);
  const blk = new T.MeshPhysicalMaterial({
    color: '#0b0b0e',
    roughness: 0.28,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  });
  BM.body = new T.Group();
  BM.body.add(
    mesh(b.body, blk),
    mesh(b.cap, new T.MeshPhysicalMaterial({ color: '#1a1b20', roughness: 0.4, metalness: 0.5 })),
    mesh(b.fuse, new T.MeshStandardMaterial({ color: '#c9a477', roughness: 0.95 })),
    mesh(b.crack, new T.MeshStandardMaterial({ color: BRAND.ivory, roughness: 0.5 })),
  );
  BM.star = mesh(
    b.star,
    new T.MeshStandardMaterial({ color: BRAND.ivory, emissive: '#ffe2b0', emissiveIntensity: 1.6 }),
  );
  BM.body.add(BM.star);
  for (const s of [-1, 1]) {
    const e = mesh(ball(0.13, 18, 12), new T.MeshStandardMaterial({ color: BRAND.ivory, roughness: 0.3 }));
    e.position.set(s * 0.27 - 0.1, 0.18, 0.92);
    e.scale.set(0.8, 1.15, 0.5);
    BM.body.add(e);
    const p = mesh(ball(0.055, 12, 8), new T.MeshStandardMaterial({ color: '#111215', roughness: 0.2 }));
    p.position.set(s * 0.27 - 0.08, 0.17, 0.985);
    BM.body.add(p);
  }
  BM.g.add(BM.body);
  R.g.add(BM.g);
  BM.end = b.end;
  BM.S = S;
  // the railway: along the floor, or on a trestle over the penguin's head
  const x0 = tall ? -R.w / 2 : G.bx - 1.6,
    x1 = tall ? R.w / 2 : R.w / 2,
    mid = (x0 + x1) / 2,
    len = x1 - x0,
    n = Math.round(len / 0.27);
  prop(
    R,
    join([
      ...[-0.2, 0.2].map((z) =>
        pt(at(box(len, 0.05, 0.06, 0.015), mid, G.ty + 0.12, Z + z), '#d8a548', 0.3, 1),
      ),
      ...Array.from({ length: n }, (_, i) =>
        pt(at(box(0.1, 0.05, 0.62, 0.015), x0 + ((i + 0.5) * len) / n, G.ty + 0.07, Z), '#5d3617'),
      ),
      ...(tall
        ? [
            pt(at(box(len, 0.12, 0.7, 0.02), mid, G.ty - 0.02, Z), '#7a4a22'),
            pt(at(box(len, 0.05, 0.05, 0.01), mid, G.ty + 0.02, Z + 0.36), '#a3231a', 0.4),
            ...[-1, 1].flatMap((s) => [
              pt(at(box(0.12, G.ty, 0.12, 0.02), s * 1.52, G.ty / 2, Z - 0.2), '#5d3617'),
              pt(at(box(0.09, 0.8, 0.09, 0.02), s * 1.32, G.ty - 0.3, Z - 0.2, 0, 0, s * 0.75), '#5d3617'),
            ]),
          ]
        : []),
    ]),
  );
  const truck = (w, c, h = 0.1) =>
    mesh(
      join([
        pt(at(box(w, h, 0.5, 0.03), 0, 0.27, 0), c, 0.4),
        ...[-1, 1].flatMap((s) =>
          [-1, 1].map((z) =>
            pt(at(can(0.1, 0.1, 0.05, 20), s * w * 0.32, 0.2, z * 0.2, Math.PI / 2), BRAND.rust, 0.4),
          ),
        ),
      ]),
      W0,
    );
  BM.cart = truck(0.62, BRAND.ivory);
  const side = -1,
    load = truck(0.86, '#1f4fa8'),
    hook = mesh(pt(at(can(0.025, 0.025, 0.3, 8), 0, 0.26, 0, 0, 0, Math.PI / 2), '#3a3f47', 0.4, 0.8), W0);
  R.g.add(BM.cart, load, hook);
  // Fizz, his lever and his rack
  const P = penguin(W0);
  P.g.position.set(G.fx, 0, -0.72);
  P.g.scale.setScalar(G.fs);
  P.g.rotation.y = 0.35;
  R.g.add(P.g);
  const rw = 1.62 * k,
    lx = G.rx - rw / 2 + 0.06,
    few = Math.min(1, 5 / Math.max(1, letters.length)), // five tiles at full size, or more of them smaller
    q = 0.285 * k * few,
    gap = 0.305 * k * few;
  prop(
    R,
    join([
      pt(at(box(rw, 0.1 * k, 0.46 * k, 0.03), G.rx, 0.3 * k, -0.72), '#fff'),
      pt(at(box(rw - 0.12, 0.26 * k, 0.36 * k, 0.03), G.rx, 0.13 * k, -0.72), '#5aa7d8'),
      pt(at(can(0.022, 0.022, 0.5 * k, 10), lx, 0.48 * k, -0.42, 0, 0, 0.12), '#d8a548', 0.3, 1),
    ]),
  );
  const lev = mesh(pt(ball(0.065, 16, 12), '#a3231a', 0.3), W0);
  lev.position.set(lx - 0.03, 0.74 * k, -0.42);
  R.g.add(lev);
  const tex = (c, blue) =>
      drawn(phone ? 128 : 256, phone ? 128 : 256, (x, W) => {
        x.fillStyle = blue;
        x.fillRect(0, 0, W, W);
        small(x, c, W / 2, W * 0.515, W * 0.56, { width: W * 0.117, color: '#17305f' });
      }),
    tiles = letters.map(({ letter: c, i, late }) => {
      const col = late ? '#ffcf4d' : '#fffdf6',
        o = { roughness: 0.3, clearcoat: 0.8 },
        g = new T.Group();
      g.add(mesh(box(q, q, 0.12 * k, 0.035 * k), new T.MeshPhysicalMaterial({ color: col, ...o })));
      const pl = mesh(
        new T.PlaneGeometry(q * 0.86, q * 0.86),
        new T.MeshPhysicalMaterial({ map: tex(c, col), ...o }),
      );
      pl.position.z = 0.0615 * k;
      g.add(pl);
      R.g.add(g);
      return {
        g,
        i,
        late,
        on: 'rack',
        slot: i,
        t: 9,
        d: 1,
        up: 0,
        turn: 0,
        a: V(),
        b: V(),
        v: V(),
        rz: 0,
        w: 0,
      };
    });
  BM.tiles = tiles;
  const slotAt = (s, five, o) => o.set(G.rx + (s - mix(before.length - 1, letters.length - 1, five) / 2) * gap, 0.35 * k + q / 2, -0.66),
    fly = (e, slot, wait, d, up, turn) => {
      e.a.copy(e.g.position);
      e.ra = e.g.rotation.z;
      e.on = 'fly';
      e.slot = slot;
      e.t = -wait;
      e.d = d;
      e.up = up;
      e.turn = turn;
    };
  let five = 0,
    joy = 0,
    pull = 0,
    mess = -1,
    ask = 0;
  const sh = [];
  for (let i = 0; i < 9; i++) {
    const g = new T.SphereGeometry(
        S,
        6,
        5,
        ((i % 3) * TAU) / 3,
        TAU / 3,
        (((i / 3) | 0) * Math.PI) / 3,
        Math.PI / 3,
      ),
      k = mesh(
        g,
        new T.MeshPhysicalMaterial({ color: '#0b0b0e', roughness: 0.3, side: T.DoubleSide, clearcoat: 1 }),
      );
    k.visible = false;
    scene.add(k);
    sh.push({ k, p: V(), v: V(), w: V() });
  }
  BM.sh = sh;
  BM.phase = 'in';
  BM.t = 0;
  BM.gear = { off: 0, p: looseP.clone(), v: V(), a: 0 };
  BM.chaos = 0;
  const full = () => tiles.every((e) => e.on === 'rack');
  BM.bang = (quiet) => {
    if (BM.phase === 'gone') return;
    BM.phase = 'gone';
    BM.t = 0;
    const c = V(R.x + BM.g.position.x, floor + BM.g.position.y, BM.g.position.z);
    for (const s of sh) {
      const a = r() * TAU;
      s.p.copy(c);
      s.v.set(Math.cos(a) * (1.5 + r() * 2.5), 2 + r() * 3.4, 2.4 + r() * 3.2);
      s.w.set(r() * 9 - 4, r() * 9 - 4, r() * 9 - 4);
      s.k.visible = true;
    }
    for (let i = 0; i < 70; i++) {
      const a = r() * TAU,
        z = r() * 2 - 1,
        k = Math.sqrt(1 - z * z),
        v = 1.2 + r() * 5;
      puff.add(
        c.x,
        c.y,
        c.z + 0.2,
        Math.cos(a) * k * v,
        z * v + 0.6,
        Math.abs(Math.sin(a)) * k * v * 1.1,
        1.1 + r() * 1.7,
        0.16 + r() * 0.34,
        ...(i % 3 ? [0.9 + r() * 0.2, 0.85, 0.76] : [1.25, 0.3, 0.05]),
      );
    }
    for (let i = 0; i < 150; i++) {
      const a = r() * TAU,
        z = r() * 2 - 1,
        k = Math.sqrt(1 - z * z),
        v = 3 + r() * 9;
      spark.add(
        c.x,
        c.y,
        c.z,
        Math.cos(a) * k * v,
        z * v + 2,
        Math.abs(Math.sin(a) * k * v),
        0.5 + r() * 0.9,
        0.02,
        9,
        4,
        1,
      );
    }
    flash = 1;
    shake = 1;
    BM.chaos = 1;
    const g = BM.gear;
    if (!g.off) {
      g.off = 1;
      g.t = 0;
      g.p.copy(looseP).setZ(0.3);
      g.v.set(1 + r(), 3.4, 2.2);
    }
    for (const l of nameL) ((l.userData.vz += (r() - 0.5) * 3.2), (l.userData.vy += (r() - 0.5) * 3));
    if (!quiet) snd.bang();
    dueNow();
    // what it does to the letters: the two on the truck are delivered, a finished word is blown to bits
    if (tiles.some((e) => e.on === 'truck')) {
      for (const e of tiles) if (e.late) fly(e, e.i, (e.i - before.length) * 0.14, 1.25, tall ? 0.7 : 1.0, 2);
    } else if (full()) {
      mess = 0;
      for (const e of tiles) {
        e.on = 'loose';
        e.v.set((r() - 0.5) * 3.4 - (tall ? 0 : 0.8), 3.2 + r() * 2.2, 0.5 + r() * 0.9);
        e.w = (r() - 0.5) * 22;
      }
    }
  };
  R.act = (t, dt) => {
    BM.t += dt;
    const b0 = BM.t,
      calm = still || pinned;
    let x = G.bx;
    if (BM.phase === 'in') {
      const p = S0(b0, 0, 1.7),
        hot = S0(b0, 1.6, BM.fuse || 3.4);
      x = mix(G.from, G.bx, 1 - Math.pow(1 - p, 3));
      BM.g.position.set(x + (hot > 0 ? Math.sin(b0 * 60) * 0.012 * hot : 0), G.ty + 0.32 + S * 0.98, Z);
      BM.body.scale.setScalar(1 + hot * 0.09 * (1 + Math.sin(b0 * 23)));
      BM.body.rotation.z = Math.sin(b0 * 7) * 0.05;
      BM.star.rotation.z = 0;
      BM.star.material.emissiveIntensity = 1.4 + hot * 4 + Math.sin(b0 * 40) * 0.6;
      const e = BM.end;
      for (let i = 0; i < 2; i++)
        spark.add(
          R.x + x + e.x * S,
          floor + BM.g.position.y + e.y * S,
          Z + 0.03,
          (r() - 0.5) * 1.8,
          r() * 1.8,
          r() * 1.2,
          0.2 + r() * 0.25,
          0.014,
          8,
          4,
          1.2,
        );
      if (b0 > (BM.fuse || 3.4)) BM.bang();
    } else {
      x = G.bx;
      if (b0 > 4.6 && mess < 0) {
        BM.phase = 'in';
        BM.t = 0;
        BM.fuse = 3.4 + r() * 7;
      }
    }
    const back = BM.phase === 'gone' ? S0(b0, 0.9, 2.3) * 3 * (tall ? -1 : 1) : 0,
      lim0 = R.w / 2 + 0.32;
    BM.g.visible = BM.phase === 'in' && Math.abs(x) < lim0;
    BM.cart.position.set(x + back, G.ty, Z);
    BM.cart.visible = (BM.phase === 'in' || b0 < 2.4) && Math.abs(x + back) < lim0;
    const cargo = tiles.some((e) => e.on === 'truck') || BM.withLoad;
    load.position.set(BM.cart.position.x + side * 0.92, G.ty, Z);
    load.visible = cargo && Math.abs(load.position.x) < lim0;
    hook.visible = load.visible && BM.cart.visible;
    hook.position.set(BM.cart.position.x + side * 0.4, G.ty, Z);
    five += ((tiles.some((e) => e.on === 'truck') ? 0 : 1) - five) * Math.min(1, dt * 4);
    if (calm) five = 1;
    if (mess >= 0) {
      mess += dt;
      if (mess > 1.9 && !ask) {
        ask = 1;
        const n = tiles.length,
          half = Math.ceil(n / 2); // a muddle: every other tile goes to the front
        tiles.forEach((e, i) => fly(e, i % 2 ? i >> 1 : n - half + (i >> 1), i * 0.12, 0.6, 0.5, 0));
      }
      if (mess > 3.7 && ask === 1) {
        ask = 2;
        pull = 1;
        snd.latch();
        tiles.forEach((e, i) => fly(e, i, 0.25 + i * 0.05, 0.55, 0.42, i % 2 ? 1 : 0));
      }
      if (mess > 4.6) {
        mess = -1;
        ask = 0;
        joy = 1.5;
      }
    }
    for (const e of tiles) {
      const g = e.g;
      if (e.on === 'truck') {
        g.position.set(load.position.x + (e.i - 3.5) * q * 1.04, G.ty + 0.32 + q / 2, Z + 0.04);
        g.rotation.z = 0;
        g.visible = load.visible;
      } else if (e.on === 'loose') {
        e.v.y -= 9 * dt;
        g.position.addScaledVector(e.v, dt);
        g.rotation.z += e.w * dt;
        const lim = R.w / 2 - q * 0.6;
        if (Math.abs(g.position.x) > lim) {
          g.position.x = clamp(g.position.x, -lim, lim);
          e.v.x *= -0.5;
        }
        if (g.position.y < q / 2 + 0.02 && e.v.y < 0) {
          g.position.y = q / 2 + 0.02;
          if (e.v.y < -1) snd.tap();
          e.v.y *= -0.42;
          e.v.x *= 0.6;
          e.w *= 0.45;
          if (Math.abs(e.v.y) < 0.7) {
            e.v.y = 0;
            e.w = 0;
          }
        }
        g.position.z = Math.min(g.position.z, 0.0);
        if (g.position.z >= 0) e.v.z *= -0.3;
      } else {
        slotAt(e.slot, five, e.b);
        if (e.on === 'fly') {
          e.t += dt;
          const f = clamp(e.t / e.d),
            s = f * f * (3 - 2 * f);
          g.position.lerpVectors(e.a, e.b, s);
          g.position.y += Math.sin(f * Math.PI) * e.up;
          g.position.z += Math.sin(f * Math.PI) * 0.5;
          const aim = Math.round((e.ra || 0) / TAU) * TAU + e.turn * TAU;
          g.rotation.z = mix(e.ra || 0, aim, s);
          if (f >= 1) {
            e.on = 'rack';
            e.land = 0;
            g.rotation.z = 0;
            snd.tap();
            if (full() && mess < 0) joy = 1.6;
          }
        } else {
          e.land = (e.land || 0) + dt;
          g.position.copy(e.b);
          g.position.y +=
            Math.abs(Math.sin(e.land * 11)) * Math.exp(-e.land * 6) * 0.1 +
            (joy > 0 ? Math.max(0, Math.sin((1.6 - joy) * 9 - e.slot * 0.7)) * 0.1 : 0);
        }
      }
    }
    joy = Math.max(0, joy - dt);
    pull = Math.max(0, pull - dt * 1.4);
    const oh = (mess >= 0 && mess < 3.6) || (BM.phase === 'gone' && b0 < 0.8),
      T1 = R.since;
    P.R.rotation.z = 0.5 + S0(pull, 0, 0.5) * 1.2 + (joy > 0 ? Math.sin(T1 * 16) * 0.5 : 0) + (oh ? 1.5 : 0);
    P.L.rotation.z = -0.35 - (joy > 0 ? 0.7 + Math.sin(T1 * 16) * 0.5 : 0) - (oh ? 1.6 : 0);
    P.g.position.y = joy > 0 ? Math.abs(Math.sin(T1 * 8)) * 0.12 : 0;
    P.g.rotation.z = Math.sin(T1 * 1.7) * 0.03 + (ask === 1 ? 0.22 * S0(mess, 2.6, 3) : 0);
    P.g.rotation.y = 0.35 + (BM.phase === 'in' && b0 < 2.6 ? 0.35 : 0);
    lev.position.y = 0.74 * k - S0(pull, 0, 0.6) * 0.14;
  };
  // each time the front comes down it starts over: CAT in the rack, E and R on their way
  R.enter = () => {
    const calm = still || pinned;
    BM.phase = 'in';
    BM.t = 0;
    BM.fuse = calm ? 1e9 : 3.6;
    mess = -1;
    ask = joy = 0;
    five = calm ? 1 : 0;
    for (const e of tiles) {
      e.slot = e.i;
      e.on = e.late && !calm ? 'truck' : 'rack';
      e.land = 9;
      e.g.rotation.z = 0;
    }
    BM.withLoad = calm;
  };
  R.tap = (x, y) => {
    if (still) {
      for (const e of tiles) if (e.late) e.on = e.on === 'truck' ? 'rack' : 'truck';
      five = 0;
    } else if (tall ? y < G.ty : x < G.rx + rw / 2) {
      pull = 1;
      joy = Math.max(joy, 0.9);
      snd.latch();
    } else BM.bang();
  };
}
{
  // 3, a talk
  const R = rooms[2];
  prop(
    R,
    join([
      pt(at(box(1.9, 0.16, 0.8, 0.03), 0, 0.08, -0.95), '#6b3f1f'),
      pt(at(box(0.5, 0.62, 0.3, 0.03), 0.42, 0.47, -0.72), '#8a5427', 0.4),
      pt(at(box(0.6, 0.06, 0.4, 0.02), 0.42, 0.81, -0.7, 0.25), '#5d3617'),
      pt(at(can(0.012, 0.012, 0.3, 8), 0.3, 0.95, -0.66, 0.2, 0, 0.3), '#222', 0.3, 0.8),
      pt(at(ball(0.035, 10, 8), 0.25, 1.09, -0.63), '#222', 0.4, 0.3),
    ]),
  );
  const board = drawn(256, 160, (x) => {
    x.fillStyle = '#f7f2e6';
    x.fillRect(0, 0, 256, 160);
    x.strokeStyle = '#14233a';
    x.lineWidth = 6;
    x.beginPath();
    x.arc(104, 70, 34, 0, TAU);
    x.stroke();
    x.beginPath();
    x.moveTo(130, 94);
    x.lineTo(166, 128);
    x.lineWidth = 12;
    x.stroke();
  });
  const scr = mesh(
    new T.PlaneGeometry(0.92, 0.58),
    new T.MeshStandardMaterial({
      map: board,
      roughness: 0.7,
      emissive: '#fff',
      emissiveMap: board,
      emissiveIntensity: 0.35,
    }),
  );
  scr.position.set(-0.55, 1.42, -1.48);
  R.g.add(scr);
  const d = doll(W0, { coat: '#14233a', trim: '#d8a548', armLen: 0.44 });
  d.g.position.set(0.42, 0.2, -1.05);
  R.g.add(d.g);
  const heads = [-0.75, -0.25, 0.25, 0.75].map((x, i) => {
    const h = doll(W0, {
      bust: true,
      base: false,
      coat: ['#2d6f6a', '#c8472a', '#e0a43a', '#4c5f9a'][i],
      arms: 0,
      hair: ['#17120f', '#3a2416', '#17120f', '#6b6b6b'][i],
    });
    h.g.position.set(x, -0.62, -0.22);
    h.g.rotation.y = Math.PI;
    R.g.add(h.g);
    return h;
  });
  R.act = (t) => {
    d.R.rotation.x = -1.3 - 0.7 * Math.max(0, Math.sin(t * 1.3));
    d.R.rotation.z = 0.3 * Math.sin(t * 1.3);
    d.L.rotation.x = -0.9 - 0.5 * Math.max(0, Math.sin(t * 0.9 + 2));
    d.head.rotation.y = Math.sin(t * 0.7) * 0.5;
    d.head.rotation.x = Math.sin(t * 5.2) * 0.03;
    const clap = t % 9 > 6.8;
    heads.forEach((h, i) => {
      h.head.rotation.x = clap
        ? Math.sin(t * 14 + i) * 0.12
        : Math.max(0, Math.sin(t * 1.9 + i * 1.7)) * 0.22;
      h.g.position.y = -0.62 + (clap ? Math.abs(Math.sin(t * 9 + i * 1.3)) * 0.07 : 0);
      h.head.rotation.y = Math.sin(t * 0.5 + i * 2) * 0.25;
    });
  };
}
{
  // 4, the writer. The pen really does write what appears
  const R = rooms[3];
  prop(
    R,
    join([
      pt(at(box(1.7, 0.07, 0.62, 0.02), 0.02, 0.56, -0.55), '#6b3f1f', 0.4),
      ...[-1, 1].map((s) => pt(at(box(0.09, 0.55, 0.5, 0.02), s * 0.74 + 0.02, 0.28, -0.56), '#4e2c12')),
      pt(
        at(
          turn(
            [
              [0, 0],
              [0.08, 0],
              [0.09, 0.05],
              [0.05, 0.09],
              [0.05, 0.12],
              [0, 0.12],
            ],
            20,
          ),
          0.66,
          0.6,
          -0.42,
        ),
        '#14233a',
        0.15,
      ),
      pt(at(box(0.3, 0.05, 0.22, 0.01), -0.58, 0.62, -0.5, 0, 0.3), '#a3231a'),
      pt(at(box(0.28, 0.045, 0.2, 0.01), -0.57, 0.665, -0.5, 0, 0.1), '#14233a'),
    ]),
  );
  const line = 'HELLO';
  const page = drawn(320, 200, (x) => {
      x.fillStyle = '#fffaf0';
      x.fillRect(0, 0, 320, 200);
    }),
    pm = mesh(
      new T.PlaneGeometry(0.72, 0.45),
      new T.MeshStandardMaterial({ map: page, roughness: 0.8, side: T.DoubleSide }),
    );
  pm.position.set(0.05, 0.74, -0.3);
  pm.rotation.x = -0.85;
  R.g.add(pm);
  prop(R, pt(at(box(0.8, 0.025, 0.52, 0.01), 0.05, 0.725, -0.315, Math.PI / 2 - 0.85), '#8a5427'));
  const d = doll(W0, { coat: '#a3231a', trim: '#f4ead2', hair: '#3a2416', armLen: 0.46 });
  d.g.position.set(0.02, 0.08, -1.02);
  R.g.add(d.g);
  const quill = mesh(
    join([
      pt(at(can(0.008, 0.004, 0.34, 8), 0, 0.16, 0), '#f4ead2'),
      pt(at(ball(0.05, 14, 10), 0.012, 0.3, 0, 0, 0, -0.1, [0.75, 2.6, 0.12]), '#fdfaf0', 0.8),
    ]),
    W0,
  );
  R.g.add(quill);
  const pts = penPath(line);
  let drawnTo = 0;
  R.act = (t) => {
    const c = (t * 0.16) % 1,
      k = Math.min(1, c / 0.72),
      n = Math.floor(k * (pts.length - 1));
    if (n < drawnTo) {
      drawnTo = 0;
      page.repaint((x) => {
        x.fillStyle = '#fffaf0';
        x.fillRect(0, 0, 320, 200);
      });
    }
    if (n > drawnTo) {
      page.repaint((x) => {
        x.strokeStyle = '#14233a';
        x.lineWidth = 9;
        x.lineCap = x.lineJoin = 'round';
        x.beginPath();
        for (let i = drawnTo; i <= n; i++) {
          const [a, b, up] = pts[i];
          x[up || i === drawnTo ? 'moveTo' : 'lineTo'](160 + a * 250, 100 - b * 250);
        }
        x.stroke();
      });
      drawnTo = n;
    }
    const p = pts[n],
      lift = c > 0.72 ? 1 : p[2] ? 0.4 : 0,
      X = 0.05 + p[0] * 0.56,
      y = p[1] * 0.56,
      up = lift * 0.12;
    quill.position.set(X, 0.745 + y * Math.sin(0.85) * 1 + up, -0.285 - y * Math.cos(0.85) * -1 * -1 + 0);
    quill.rotation.set(-0.3, 0, -0.5 + Math.sin(t * 20) * (c < 0.72 ? 0.03 : 0));
    d.R.rotation.x = -1.12;
    d.R.rotation.z = -0.35 + p[0] * 0.5;
    d.L.rotation.x = -1.05;
    d.L.rotation.z = 0.12;
    d.head.rotation.x = 0.38 - (c > 0.74 ? 0.4 * S0(c, 0.74, 0.8) : 0);
    d.head.rotation.y = p[0] * 0.35;
  };
}
{
  // 5, the post
  const R = rooms[4],
    hi = R.h / 2.1,
    B = [-0.72, 0, 0.72].map((x, i) => {
      const b = dove(W0, ['#fbf7ec', '#f7d9a8', '#dfe9f6'][i]);
      b.g.scale.setScalar(1.15);
      const l = mesh(letter(), W0);
      l.position.set(0.37, 0.0, 0);
      l.rotation.z = -0.2;
      b.g.add(l);
      const rod = mesh(can(0.013, 0.013, 2.1, 8), gold);
      rod.position.y = -1.15;
      b.g.add(rod);
      R.g.add(b.g);
      return b;
    });
  prop(
    R,
    join([
      ...[-0.9, -0.45, 0, 0.45, 0.9].map((x, i) =>
        pt(
          at(ball(0.3, 22, 16), x, 0.02 + (i % 2) * 0.05, -0.25 - (i % 2) * 0.2, 0, 0, 0, [1, 0.72, 0.6]),
          '#ffffff',
          0.7,
        ),
      ),
    ]),
  );
  R.act = (t) =>
    B.forEach((b, i) => {
      const k = S0(t, 0.1 + i * 0.25, 0.8 + i * 0.25),
        o = k * (1 + 0.12 * Math.sin((t - i * 0.25) * 9) * Math.exp(-Math.max(0, t - 0.6 - i * 0.25) * 3));
      b.g.position.set(
        [-0.72, 0, 0.72][i] + Math.sin(t * 0.9 + i * 2) * 0.06,
        mix(-0.3, [0.98, 1.42, 0.92][i] * hi, o) + Math.sin(t * 1.7 + i) * 0.05,
        -0.75 - (i % 2) * 0.15,
      );
      b.g.rotation.y = i === 2 ? Math.PI - 0.35 : 0.35;
      const f = Math.sin(t * 13 + i * 2);
      b.R.rotation.x = -0.35 - f * 0.65;
      b.L.rotation.x = 0.35 + f * 0.65;
    });
}
function penPath(s) {
  const G = {
      H: [
        [
          [0, 1],
          [0, 0],
        ],
        [
          [0, 0.5],
          [0.5, 0.5],
        ],
        [
          [0.5, 1],
          [0.5, 0],
        ],
      ],
      E: [
        [
          [0.5, 1],
          [0, 1],
          [0, 0],
          [0.5, 0],
        ],
        [
          [0, 0.52],
          [0.42, 0.52],
        ],
      ],
      L: [
        [
          [0, 1],
          [0, 0],
          [0.46, 0],
        ],
      ],
      O: [
        Array.from({ length: 17 }, (_, i) => [
          0.28 + 0.28 * Math.sin((i * TAU) / 16),
          0.5 + 0.5 * Math.cos((i * TAU) / 16),
        ]),
      ],
    },
    out = [];
  let x = -1.72;
  for (const c of s) {
    for (const st of G[c])
      st.forEach(([a, b], i) => {
        if (!i) return out.push([(x + a) * 0.27, (b - 0.5) * 0.27, 1]);
        const [p, q] = st[i - 1];
        for (let k = 1; k <= 7; k++)
          out.push([(x + mix(p, a, k / 7)) * 0.27, (mix(q, b, k / 7) - 0.5) * 0.27, 0]);
      });
    x += 0.74;
  }
  return out;
}

/* the bell on the roof, the two who strike it, and a mouse */
const roof = { y: L.top + 0.23, hit: 9, n: 0 };
{
  const s = tall ? 0.72 : 1;
  roof.bell = new T.Group();
  roof.bell.position.set(0, roof.y + 0.3 * s, 0.05);
  roof.bell.add(mesh(bellShape(0.52 * s), rose));
  scene.add(roof.bell);
  add(
    join([
      at(can(0.035, 0.035, 1.3, 12), -0.72 * s, 0.5, 0),
      at(can(0.035, 0.035, 1.3, 12), 0.72 * s, 0.5, 0),
      at(ring(0.72 * s, 0.035, 40, 10), 0, 1.1, 0),
      at(ball(0.1, 16, 12), 0, 1.92, 0),
    ]).scale(1, s, 1),
    gold,
    0,
    roof.y - 0.15,
    -0.1,
  );
  roof.men = [-1, 1].map((k) => {
    const d = doll(W0, { coat: k < 0 ? '#a3231a' : '#1f4fa8', hat: ['top', '#17120f'], armLen: 0.4 });
    d.g.scale.setScalar(0.82 * s);
    d.g.position.set(k * 1.38 * s, roof.y, 0.1);
    d.g.rotation.y = -k * 0.85;
    const h = mesh(
      join([
        pt(at(can(0.02, 0.024, 0.44, 10), 0, 0, 0), '#c8955a'),
        pt(at(can(0.075, 0.075, 0.2, 16), 0, 0.22, 0, 0, 0, Math.PI / 2), '#d8a548', 0.3, 1),
      ]),
      W0,
    );
    const a = k < 0 ? d.R : d.L;
    h.position.set(0, -0.46, 0.06);
    h.rotation.x = Math.PI / 2;
    a.add(h);
    d.arm = a;
    scene.add(d.g);
    return d;
  });
  roof.mouse = new T.Group();
  roof.mouse.add(
    mesh(
      join([
        pt(at(ball(0.12, 20, 14), 0, 0.1, 0, 0, 0, 0, [1.5, 0.9, 0.85]), '#8c8f98', 0.5),
        pt(at(ball(0.08, 16, 12), 0.17, 0.12, 0, 0, 0, 0, [1.25, 0.9, 0.85]), '#8c8f98', 0.5),
        ...[1, -1].map((k) =>
          pt(at(ball(0.045, 12, 10), 0.13, 0.2, k * 0.055, 0, 0, 0, [0.4, 1, 1]), '#d99b9b', 0.6),
        ),
        pt(at(ball(0.013, 8, 6), 0.24, 0.15, 0.045), '#111', 0.2),
        pt(at(ball(0.013, 8, 6), 0.24, 0.15, -0.045), '#111', 0.2),
        pt(at(ball(0.016, 8, 6), 0.272, 0.115, 0), '#d99b9b', 0.4),
        pt(
          pipe(
            [V(-0.16, 0.08, 0), V(-0.3, 0.06, 0.03), V(-0.42, 0.12, 0), V(-0.54, 0.1, 0.03)],
            (t) => 0.014 * (1 - t * 0.7),
            6,
            16,
          ),
          '#d99b9b',
          0.5,
        ),
      ]),
      W0,
    ),
  );
  roof.mouse.scale.setScalar(tall ? 1.1 : 1.3);
  roof.mouse.visible = false;
  scene.add(roof.mouse);
  roof.m = -1;
}
const strike = (n = 1) => {
  roof.n = Math.min(12, n);
  roof.hit = 0;
};

weld();
/* the sun comes through a window with bars in it */
const bars = new T.Group();
{
  const m = new T.MeshBasicMaterial();
  for (let i = -2; i <= 2; i++) {
    bars.add(mesh(new T.BoxGeometry(0.42, 26, 0.1), m));
    const b = mesh(new T.BoxGeometry(26, 0.36, 0.1), m);
    b.position.y = i * 5;
    bars.add(b);
    bars.children.at(-2).position.x = i * 5.4;
  }
  for (const s of [-1, 1]) {
    const b = mesh(new T.BoxGeometry(14, 60, 0.1), m);
    b.position.x = s * 17.6;
    bars.add(b);
    const c = mesh(new T.BoxGeometry(60, 14, 0.1), m);
    c.position.y = s * 16.6;
    bars.add(c);
  }
  bars.traverse((o) => {
    o.castShadow = true;
    o.layers.set(1);
  });
  scene.add(bars);
}
sun.shadow.camera.layers.enableAll?.();

/* ------------------------------------------------ running */
let u = 0,
  seen = -9,
  vu = 0,
  offset = 0,
  flash = 0,
  shake = 0,
  struck = 0,
  base = Date.now(),
  cue = -1,
  cueT = 0,
  parade = 0,
  mx = 0,
  my = 0,
  sx = 0,
  sy = 0,
  tops = [],
  lastMin = -1,
  tickA = 0,
  extra = 0,
  sY = 0,
  idle = 0;
if (q.has('t')) {
  const [h, m] = q.get('t').split(':').map(Number),
    d = new Date();
  d.setHours(h, m || 0, 20, 0);
  offset = d - Date.now();
}
const now0 = Date.now(),
  clock = () => (pinned || still ? now0 + w.t * 1000 : Date.now()) + offset;
const local = (ms) => ms - new Date(ms).getTimezoneOffset() * 6e4,
  jobs = $$('.job'),
  first = () => Math.ceil((clock() + 6e4) / HOUR) * HOUR,
  two = (n) => String(n).padStart(2, '0'),
  hm = (ms) => {
    const d = new Date(ms);
    return two(d.getHours()) + ':' + two(d.getMinutes());
  };
const jobAt = (k) => first() + (k - 1) * HOUR,
  dues = $$('[data-due]');
const cron = (ms) => {
  const d = new Date(ms);
  return `${d.getMinutes()} ${d.getHours()} * * *`;
};
function dueNow() {
  const e = dues.find((e) => e.dataset.due === '2');
  if (e) e.innerHTML = `Due at ${hm(jobAt(2))}. It went off at ${hm(jobAt(2) - ((3 + r() * 40) | 0) * 6e4)}.`;
}
const words = () => {
  for (const e of dues) {
    const k = +e.dataset.due;
    if (k !== 2)
      e.innerHTML = `<code>${cron(jobAt(k))}</code> runs at ${hm(jobAt(k))} your time, and whenever you pull the rope.`;
    else e.innerHTML = `Due at ${hm(jobAt(2))}. It has never once been on time.`;
  }
};
const measure = () => {
    tops = jobs.map((j) => j.getBoundingClientRect().top + scrollY);
  },
  place = () => {
    if (band) return 0;
    if (pin != null) return pin;
    const y = scrollY;
    if (y < 2) return 0;
    let i = 0;
    while (i < jobs.length - 1 && y >= tops[i + 1] - 1) i++;
    const f = i < jobs.length - 1 ? clamp((y - tops[i]) / (tops[i + 1] - tops[i])) : 0;
    return reduced ? i + (f > 0.7 ? 1 : 0) : i + smooth(i ? 0.42 : 0.06, 1, f);
  };
const go = (k) => scrollTo({ top: tops[k] + (k ? 2 : 0), behavior: reduced ? 'instant' : 'smooth' });

/* daylight */
let envKey = '',
  night = null;
const dir = V();
function light(ms) {
  const d = new Date(ms),
    h = d.getHours() + d.getMinutes() / 60,
    dy = smooth(5.3, 8, h) * (1 - smooth(16.8, 19.6, h)),
    gold = Math.max(1 - Math.abs(h - 6.8) / 2, 1 - Math.abs(h - 17.6) / 2.4, 0),
    kq = Math.round(dy * 4) / 4,
    kg = Math.round(clamp(gold) * 3) / 3;
  day.value = kq;
  warm.value = kg;
  const key = kq + ':' + kg;
  if (key !== envKey) {
    envKey = key;
    scene.environment = look.envFor(key);
  }
  const p = clamp((h - 6) / 12),
    az = mix(-0.95, 0.75, dy > 0.02 ? p : 0.15);
  dir.set(Math.sin(az), dy > 0.02 ? mix(0.42, 1.0, Math.sin(p * Math.PI)) : 0.85, 1.25).normalize();
  dy > 0.02
    ? sun.color.setRGB(1, mix(0.62, 0.93, dy * (1 - gold * 0.75)), mix(0.36, 0.8, dy * (1 - gold)))
    : sun.color.setRGB(0.5, 0.66, 1);
  sun.intensity = dy > 0.02 ? mix(1.1, 4.4, dy) : 1.5;
  scene.environmentIntensity = mix(0.62, 0.86, dy);
  lamp.intensity = (tall ? 120 : 46) * (1 - dy);
  look.lens.exposure = mix(1.08, 0.84, dy);
  moon.m.material.uniforms.uL.value = mix(0.8, 1.15, dy);
  const nt = dy < 0.35;
  if (nt !== night) {
    night = nt;
    root.classList.toggle('night', nt);
  }
}

/* the camera leans toward whatever is running */
const P = V(),
  A = V(),
  X = V(),
  pose = (k, o) => {
    const t = Math.tan((cam.fov * Math.PI) / 360),
      a = W / H;
    if (band) {
      o.set(0, 8.06, 0, Math.min(2.55 / t, 8.3 / (t * a)));
      return o;
    }
    if (k <= 0) {
      const [vw, vh, cy] = L.view;
      o.set(0, cy, 0, Math.max(vw / 2 / (t * a), vh / 2 / t));
    } else {
      const R = rooms[k - 1];
      if (R.flap)
        o.set(
          R.x,
          R.y - R.leaf[1] / 2,
          0,
          Math.max(
            (R.w + (tall ? 0.22 : 0.5)) / 2 / (t * a),
            (R.h + R.leaf[1] + (tall ? 0.5 : 0.42)) / 2 / t,
          ),
        );
      else o.set(R.x, R.y + 0.02, 0, Math.max(5.7 / 2 / (t * a), 2.9 / 2 / t));
    }
    return o;
  },
  a4 = new T.Vector4(),
  b4 = new T.Vector4();
function shoot(dt) {
  const i = Math.floor(u),
    f = u - i;
  pose(i, a4);
  pose(Math.min(5, i + 1), b4);
  const k = smooth(0, 1, f);
  a4.lerp(b4, k);
  const pull = Math.sin(Math.PI * k) * (i ? 1 : 0) * (tall ? 9 : 11);
  P.set(a4.x, a4.y + pull * 0.13, a4.w + pull);
  A.set(a4.x, a4.y + pull * 0.13, 0);
  const e = still ? 1 : Math.min(1, dt * 3);
  sx += (mx - sx) * e;
  sy += (my - sy) * e;
  const lean = a4.w * 0.07;
  P.x += sx * lean + (still ? 0 : Math.sin(w.t * 0.23) * lean * 0.16) + (band ? -1 : 0);
  P.y += -sy * lean * 0.6 + lean * 0.3;
  if (shake > 0.001 && !reduced) {
    P.x += Math.sin(w.t * 71) * shake * 0.1;
    P.y += Math.sin(w.t * 83 + 1) * shake * 0.1;
  }
  shake *= Math.exp(-dt * 4);
  cam.position.copy(P);
  cam.lookAt(A);
  cam.updateMatrixWorld();
  const d = P.distanceTo(A);
  const near = band ? 0.6 : smooth(0.4, 1, u);
  look.lens.focus = d + mix(-0.1, 0.35, near);
  look.lens.blur = band ? 1.6 : mix(1.5, 1.15, near);
  const R = band ? 9 : Math.max(5, Math.min(tall ? 13 : 14, d * 0.5)),
    c = sun.shadow.camera;
  aim.position.set(clamp(A.x, -9, 9) * 0.9, A.y, 0);
  sun.position.copy(dir).multiplyScalar(30).add(aim.position);
  if (Math.abs(c.right - R) > 0.2) {
    Object.assign(c, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 60 });
    c.updateProjectionMatrix();
  }
  bars.position
    .copy(dir)
    .multiplyScalar(22)
    .add(V(1.2, tall ? 9 : 5.2, 0));
  bars.lookAt(bars.position.clone().add(dir));
  lamp.position.set(-3, tall ? 11 : L.top - 1, tall ? 12 : 8);
}

/* real HTML, laid exactly over the enamel */
const plates = $$('.plate').map((e) => ({ e, p: e.dataset.plate === 'bio' ? L.bio : L.how })),
  tags = $$('[data-rope]').map((e) => ({ e, k: +e.dataset.rope - 1 })),
  leaves = jobs.slice(1).map((j, i) => (rooms[i].flap ? [$('.leaves', j)] : $$('.leaf', j))),
  Q = [V(), V(), V(), V()];
const m3 = (e, q, w0, h0) => {
  // the one flat map that takes a w0 by h0 rectangle to these four corners
  const [a, b, c, d] = q.map((p) => {
      X.copy(p).project(cam);
      return [(X.x * 0.5 + 0.5) * W, (0.5 - X.y * 0.5) * H];
    }),
    dx1 = b[0] - c[0],
    dx2 = d[0] - c[0],
    sx1 = a[0] - b[0] + c[0] - d[0],
    dy1 = b[1] - c[1],
    dy2 = d[1] - c[1],
    sy1 = a[1] - b[1] + c[1] - d[1],
    den = dx1 * dy2 - dx2 * dy1 || 1e-9,
    g = (sx1 * dy2 - dx2 * sy1) / den,
    h = (dx1 * sy1 - sx1 * dy1) / den;
  e.style.transform = `matrix3d(${[(b[0] - a[0] + g * b[0]) / w0, (b[1] - a[1] + g * b[1]) / w0, 0, g / w0, (d[0] - a[0] + h * d[0]) / h0, (d[1] - a[1] + h * d[1]) / h0, 0, h / h0, 0, 0, 1, 0, a[0], a[1], 0, 1].map((v) => v.toFixed(7)).join()})`;
};
const rect = (m, x, y, a, b, z) => {
  Q[0].set(x - a / 2, y + b / 2, z);
  Q[1].set(x + a / 2, y + b / 2, z);
  Q[2].set(x + a / 2, y - b / 2, z);
  Q[3].set(x - a / 2, y - b / 2, z);
  if (m) for (const p of Q) p.applyMatrix4(m);
  return Q;
};
let unit = 60,
  unitL = 200;
function sizes() {
  const t = Math.tan((cam.fov * Math.PI) / 360);
  pose(0, a4);
  unit = H / 2 / (a4.w * t);
  const set = (e, a, b, k) => {
    e.style.setProperty('--w', (a * k).toFixed(1) + 'px');
    e.style.setProperty('--h', (b * k).toFixed(1) + 'px');
    e._w = a * k;
    e._h = b * k;
  };
  for (const p of plates) set(p.e, p.p[2], p.p[3], unit);
  for (const t of tags) set(t.e, L.tag[0], L.tag[1], unit);
  for (const [n, l] of leaves.entries()) {
    pose(n + 1, a4);
    unitL = H / 2 / (a4.w * t);
    const R = rooms[n];
    for (const e of l) set(e, ...R.leaf, unitL);
    let fs = tall ? 0.056 : R.flap ? 0.0255 : 0.088;
    for (const e of l)
      for (let i = 0; i < 16; i++) {
        for (const o of l) o.style.setProperty('--fs', fs);
        const low = Math.max(...[...e.children].map((z) => z.offsetTop + z.offsetHeight));
        if (low + parseFloat(getComputedStyle(e).paddingBottom) <= e._h + 1 && e.scrollWidth <= e._w + 1)
          break;
        fs *= 0.955;
      }
  }
  for (const p of plates) {
    let k = tall ? (p.e.dataset.plate === 'bio' ? 0.046 : 0.056) : 0.069;
    for (let i = 0; i < 14; i++) {
      p.e.style.fontSize = `${p.p[2] * unit * k}px`;
      if (p.e.scrollHeight <= p.e._h + 1) break;
      k *= 0.95;
    }
  }
}
function lay() {
  if (band) return;
  const o = 1 - smooth(0.12, 0.4, u);
  root.classList.toggle('away', o < 0.8);
  for (const { e, p } of plates) {
    e.style.setProperty('--o', o);
    e.style.visibility = o < 0.02 ? 'hidden' : '';
    if (o > 0.01) m3(e, rect(null, p[0], p[1], p[2], p[3], 0.142), e._w, e._h);
  }
  for (const { e, k } of tags) {
    const R = rooms[k];
    e.style.setProperty('--o', o);
    if (o > 0.01)
      m3(e, rect(null, R.x, R.tag.position.y, L.tag[0], L.tag[1], R.tag.position.z + 0.062), e._w, e._h);
  }
  leaves.forEach((l, i) => {
    const R = rooms[i],
      near = 1 - smooth(0.1, 0.3, Math.abs(u - i - 1)),
      a = near * smooth(0.45, 0.8, R.open);
    l.forEach((e, j) => {
      const on = a > 0.5;
      if (e._on !== on) {
        e._on = on;
        e.classList.toggle('on', on);
      }
      e.style.opacity = a.toFixed(3);
      if (a > 0.01) {
        const D = R.doors[j];
        if (R.flap)
          m3(
            e,
            rect(D.d.matrixWorld, 0, D.b.scale.y / 2, R.leaf[0], R.leaf[1], -0.028)
              .slice()
              .map((p, n, q) => q[[3, 2, 1, 0][n]]),
            e._w,
            e._h,
          );
        else
          m3(
            e,
            [
              [1, 1],
              [0, 1],
              [0, -1],
              [1, -1],
            ].map(([a, b], n) =>
              Q[n]
                .set(-D.s * D.hw * 0.5 + (a - 0.5) * L.leaf[0], (b * L.leaf[1]) / 2, -0.028)
                .applyMatrix4(D.d.matrixWorld),
            ),
            e._w,
            e._h,
          );
      }
    });
  });
}

/* one step of the works */
const goal = (d, to, dt, k = 90, c = 9) => {
  const near = to - Math.round((to - d.a) / TAU) * TAU;
  d.v += ((near - d.a) * k - d.v * c) * dt;
  d.a += d.v * dt;
};
function step(dt, blind) {
  let target = place();
  if (scrollY !== sY) {
    sY = scrollY;
    idle = 0;
  } else idle += dt;
  if (idle > 0.4 && pin == null) target = Math.round(target);
  w.t += dt; // left between two jobs, it drops into the nearest, like a detent
  w.time.value = w.t;
  look.time += dt;
  const du = target - u,
    was = u;
  if (seen < -1 || still) u = target;
  else
    u += clamp(
      du * Math.min(1, dt * 5),
      -Math.max(1.5, Math.abs(du) * 1.6) * dt,
      Math.max(1.5, Math.abs(du) * 1.6) * dt,
    );
  vu = (u - was) / Math.max(dt, 0.001);
  const fresh = seen < -1;
  seen = u;
  const T0 = clock(),
    J = first(),
    ms = u < 1 ? mix(T0, J, smooth(0, 1, u)) : J + (u - 1) * HOUR,
    now = new Date(ms),
    lt = local(ms),
    chaos = BM.chaos;
  BM.chaos = Math.max(0, BM.chaos - dt * 0.34);
  // hands
  const mA = ((lt / HOUR) % 24) * TAU,
    hA = ((lt / (24 * HOUR)) % 1) * TAU,
    wild = chaos * chaos * 26;
  const tg = [
    mA,
    hA,
    ((now.getDate() - 1) / 31) * TAU,
    (now.getMonth() / 12) * TAU,
    (now.getDay() / 7) * TAU,
  ];
  D.forEach((d, i) => {
    if (fresh || (pinned && blind === undefined && Math.abs(d.a) < 1e-6)) {
      d.a = tg[i];
      d.v = 0;
    }
    if (chaos > 0.25) {
      d.a += (i % 2 ? -1 : 1) * wild * dt * (1 + i * 0.3);
      d.v = 0;
    } else if (i < 2 && (drag || Math.abs(vu) > 0.05)) {
      d.a = tg[i];
      d.v = 0;
    } else goal(d, tg[i], dt, i < 2 ? 140 : 70, i < 2 ? 12 : 7);
    d.hand.rotation.z = -d.a;
  });
  const s1 = (T0 / 1000) % 60,
    fl = Math.floor(s1),
    tick =
      fl +
      Math.min(1, (s1 - fl) * 9) * 1 +
      (s1 - fl < 0.22 ? 0.12 * Math.sin((s1 - fl) * 40) * (1 - (s1 - fl) / 0.22) : 0) -
      1;
  sec.rotation.z = -(tick / 60) * TAU - chaos * w.t * 9;
  if (fl !== tickA) {
    tickA = fl;
    snd.tick();
  }
  extra += dt * clamp(Math.abs(vu) * 40 + chaos * 60 + (parade > 0 ? 8 : 0), 0, 46);
  const turnA = (((Math.floor(T0 / 1000) % 3600) + Math.min(1, (s1 - fl) * 9)) / 60) * TAU + extra * 0.16;
  for (const g of gears) if (g !== loose || !BM.gear.off) g.o.rotation.z = g.phase + turnA * g.rate;
  if (bal) {
    const b = Math.sin(w.t * Math.PI * 2.5) * 2.3;
    bal.rotation.z = b;
    balSpring.scale.setScalar(1 + Math.sin(w.t * Math.PI * 2.5) * 0.06);
    balSpring.rotation.z = b * 0.5;
  }
  const k = Math.round(u),
    at0 = u > 0.5 && Math.abs(u - k) < 0.06;
  const want = at0 ? cron(jobAt(k)).split(' ') : null;
  D.forEach((d, i) => say(d, want && i < 2 ? want[i] : '*'));
  if (at0 && k !== struck) {
    struck = k;
    strike(((new Date(jobAt(k)).getHours() + 11) % 12) + 1);
  }
  if (!at0 && Math.abs(u - struck) > 0.4) struck = 0;
  const mn = Math.floor(T0 / 6e4);
  if (mn !== lastMin) {
    if (lastMin > 0 && !pinned) {
      strike(1);
      if (u < 0.3) {
        cue = (cue + 1) % 5;
        cueT = 0;
      }
    }
    lastMin = mn;
  }
  light(ms);
  moon.m.material.uniforms.uP.value = ((((ms / 864e5 - 10962.76) / 29.530588) % 1) + 1) % 1;
  // doors
  cueT += dt;
  if (u < 0.3 && !still && !pinned && cueT > (cue < 0 ? 1.2 : 6.2)) {
    cue = (cue + 1 + ((r() * 2) | 0)) % 5;
    cueT = 0;
  }
  parade = Math.max(0, parade - dt);
  power = Math.max(0.04, power - dt * 0.003);
  const showing = still || pinned;
  for (const R of rooms) {
    const i = R.i,
      me = Math.abs(u - i - 1),
      foc = me < 0.28 && Math.abs(vu) < 1.2;
    let to = foc ? 1 : 0;
    if (u < 0.3)
      to = showing
        ? [0.56, 0.55, 0.55, 0.62, 0.58][i]
        : parade > 0 || (i === cue && cueT < (i === 1 ? 6 : 5)) || (i === (cue + 3) % 5 && cueT < 4.2)
          ? 0.6
          : 0;
    if (band) to = 0.6;
    const wasOpen = R.open;
    R.v += ((to - R.open) * 42 - R.v * 9.5) * dt;
    R.open = fresh || (still && blind === undefined) ? to : clamp(R.open + R.v * dt, 0, 1.03);
    if (still) R.open = to;
    if (wasOpen < 0.04 && R.open >= 0.04) {
      R.since = 0;
      R.enter?.();
      if (!still) snd.latch();
    }
    R.since += dt;
    const live = R.open > 0.01;
    R.g.children.forEach((c, n) => {
      if (n > 4 && !R.doors.some((d) => d.d === c)) c.visible = live;
    });
    if (live) R.act?.(R.since + (showing ? 2.6 + i : 0), dt);
    const ang = R.open * (R.flap ? Math.PI - 0.06 : Math.PI * 0.955);
    for (const d of R.doors)
      if (d.s) d.d.rotation.y = d.s * ang;
      else {
        d.d.rotation.x = ang;
        d.b.scale.y = mix(R.h - 0.02, R.leaf[1], smooth(0.3, 1, R.open));
        d.b.position.y = d.b.scale.y / 2;
        if (!tall) d.d.position.z = mix(0.02, 0.36, smooth(0, 0.5, R.open));
      }
    R.pv += (-R.pull * 160 - R.pv * 7) * dt;
    R.pull += R.pv * dt;
    R.tag.position.y = R.tagY + R.pull;
  }
  if (rooms[1].open <= 0.01 && !still && !pinned && u < 0.25 && w.t > 16 && !BM.crash) {
    BM.crash = 1;
    cue = 1;
    cueT = -2;
  } // it goes off by itself once, unasked
  const F = u > 0.5 ? rooms[clamp(k - 1, 0, 4)] : rooms[clamp(cue, 0, 4)];
  stageLight.position.set(F.x, F.y + F.h * 0.36, F.i === 1 ? 0.9 : 0.5);
  stageLight.intensity = mix(stageLight.intensity, (F.i === 1 ? 9 : 5.5) * F.open, Math.min(1, dt * 6));
  if (still || pinned) stageLight.intensity = u > 0.5 ? (F.i === 1 ? 9 : 5.5) : 0;
  // pieces of bomb, the loose wheel
  for (const s of BM.sh)
    if (s.k.visible) {
      s.v.y -= 9 * dt;
      s.p.addScaledVector(s.v, dt);
      s.k.position.copy(s.p);
      s.k.rotation.x += s.w.x * dt;
      s.k.rotation.y += s.w.y * dt;
      if (s.p.y < -8) s.k.visible = false;
    }
  const G = BM.gear;
  if (G.off) {
    G.t += dt;
    if (G.t < 3.2) {
      G.v.y -= 9 * dt;
      G.p.addScaledVector(G.v, dt);
      const fy = tall ? (G.fy ?? (G.fy = rooms[1].y + rooms[1].h / 2 + 0.7)) : 2.95;
      if (G.p.y < fy && G.v.y < 0) {
        G.p.y = fy;
        G.v.y *= -0.52;
        G.v.x *= 0.8;
        G.v.z = 0;
        if (Math.abs(G.v.y) > 0.5) snd.tick(1);
      }
      G.p.z = Math.min(G.p.z, 0.62);
      G.a -= G.v.x * dt * 1.6;
      loose.o.position.copy(G.p);
      loose.o.rotation.z = G.a;
    } else {
      const e = smooth(3.2, 4.1, G.t);
      loose.o.position.lerpVectors(G.p, looseP, e);
      loose.o.position.z = mix(G.p.z, looseP.z, smooth(3.8, 4.2, G.t));
      loose.o.position.y += Math.sin(e * Math.PI) * 0.5;
      loose.o.rotation.z += dt * 5;
      if (G.t > 4.25) {
        G.off = 0;
        loose.o.position.copy(looseP);
        snd.latch();
      }
    }
  }
  // the letters ride on their rods
  for (const l of nameL) {
    const d = l.userData,
      wave = still
        ? 0
        : Math.max(0, Math.sin(w.t * 0.8 - d.i * 0.42)) ** 8 * 0.07 +
          (parade > 0 ? Math.sin(w.t * 6 - d.i * 0.7) * 0.07 : 0);
    d.vz += (-d.rz * 46 - d.vz * 3.2) * dt;
    d.rz += d.vz * dt;
    d.vy += (-d.py * 60 - d.vy * 5) * dt;
    d.py += d.vy * dt;
    l.rotation.z = d.rz * 0.3;
    l.position.y = d.y + d.py * 0.3 + wave;
  }
  // roof
  roof.hit += dt;
  const per = 0.95,
    hk = roof.hit / per,
    on = hk < roof.n,
    side = Math.floor(hk) % 2,
    f = hk % 1;
  roof.men.forEach((d, i) => {
    const mine = on && i === side,
      sw = mine ? (f < 0.5 ? S0(f, 0, 0.42) : 1 - S0(f, 0.5, 0.6)) : 0;
    d.arm.rotation.x = -0.95 - sw * 1.2;
    d.g.rotation.y = (i ? -1 : 1) * (0.85 + (mine ? 0.12 * sw : 0));
    d.head.rotation.y = Math.sin(w.t * 0.5 + i * 3) * 0.2;
  });
  if (on && roof.lf < 0.6 && f >= 0.6) {
    roof.ring = 1;
    snd.bell();
  }
  roof.lf = on ? f : 0;
  roof.ring = (roof.ring || 0) * Math.exp(-dt * 1.6);
  roof.bell.rotation.z = Math.sin(w.t * 11) * 0.05 * roof.ring;
  if (roof.m >= 0) {
    roof.m += dt;
    const m = roof.mouse,
      half = L.half,
      t = roof.m,
      x =
        t < 3
          ? mix(-half - 0.3, -0.95 * (tall ? 0.72 : 1), S0(t, 0, 2.6))
          : mix(-0.95 * (tall ? 0.72 : 1), -half - 0.5, S0(t, 3.3, 5));
    m.visible = t < 5;
    m.position.set(x, roof.y + Math.abs(Math.sin(t * 22)) * 0.03, 0.32);
    m.rotation.y = t > 3.1 ? Math.PI : 0;
    if (t > 5) roof.m = -1;
  } else if (!still && !pinned && roof.hit > 9 && r() < dt * 0.03) roof.m = 0;
  key.rotation.z += (keyTo - key.rotation.z) * Math.min(1, dt * 7);
  flash *= Math.exp(-dt * 7);
  look.lens.haze = flash * 0.55;
  shoot(dt);
  if (!blind) {
    scene.updateMatrixWorld();
    lay();
    look.render(scene, cam);
  }
}

/* hands on */
let drag = null,
  keyTo = 0;
const ray = new T.Raycaster(),
  nd = new T.Vector2(),
  plane = new T.Plane(V(0, 0, 1), 0),
  hit = V(),
  spot = (x, y, z = 0.2) => {
    nd.set((x / W) * 2 - 1, 1 - (y / H) * 2);
    ray.setFromCamera(nd, cam);
    plane.constant = -z;
    return ray.ray.intersectPlane(plane, hit);
  };
const over = (p, x, y, R) => Math.hypot(p.x - x, p.y - y) < R,
  zone = (p) => {
    if (u > 0.35 || band) {
      const R = u > 0.5 && rooms[Math.round(u) - 1];
      return R && Math.abs(p.x - R.x) < R.w / 2 && Math.abs(p.y - R.y) < R.h / 2
        ? { room: R, x: p.x - R.x, y: p.y - R.y + R.h / 2 }
        : null;
    }
    if (over(p, D[0].x, D[0].y, L.R * 1.1)) return { minute: 1 };
    if (over(p, L.key[0], L.key[1], L.key[2] * 1.15)) return { key: 1 };
    if (over(p, 0, roof.y + 0.6, 1.7)) return { bell: 1 };
    for (const R of rooms)
      if (Math.abs(p.x - R.x) < R.w / 2 && Math.abs(p.y - R.y) < R.h / 2) return { door: R };
    for (const l of nameL)
      if (Math.abs(p.x - l.position.x) < 0.8 && Math.abs(p.y - l.position.y) < 1.2) return { letter: l };
    return null;
  };
if (!band) {
  addEventListener(
    'pointermove',
    (e) => {
      mx = (e.clientX / innerWidth) * 2 - 1;
      my = (e.clientY / innerHeight) * 2 - 1;
      if (drag) {
        const p = spot(e.clientX, e.clientY);
        if (drag.minute) {
          const a = Math.atan2(p.x - D[0].x, p.y - D[0].y);
          let da = a - drag.a;
          da -= Math.round(da / TAU) * TAU;
          drag.a = a;
          offset += (da / TAU) * HOUR;
          root.classList.add('moved');
        } else if (drag.key) {
          const a = Math.atan2(p.x - L.key[0], p.y - L.key[1]);
          let da = a - drag.a;
          da -= Math.round(da / TAU) * TAU;
          drag.a = a;
          if (da > 0) {
            keyTo -= da;
            drag.sum = (drag.sum || 0) + da;
            if (drag.sum > 0.5) {
              drag.sum = 0;
              wind(0.08);
            }
          }
        }
      } else if (e.pointerType === 'mouse' && W) {
        const p = spot(e.clientX, e.clientY),
          z = p && zone(p);
        root.style.cursor = z ? (z.minute || z.key ? 'grab' : 'pointer') : '';
      }
    },
    { passive: true },
  );
  addEventListener('pointerdown', (e) => {
    if (e.target.closest?.('a,button,.on')) return;
    const p = spot(e.clientX, e.clientY),
      z = p && zone(p);
    if (!z) return;
    if (z.minute) drag = { minute: 1, a: Math.atan2(p.x - D[0].x, p.y - D[0].y) };
    if (z.key) {
      drag = { key: 1, a: Math.atan2(p.x - L.key[0], p.y - L.key[1]), x: e.clientX, y: e.clientY };
    }
    if (z.bell) {
      strike(1);
      roof.m = roof.m < 0 ? 0 : roof.m;
    }
    if (z.door) tug(z.door.i + 1);
    if (z.room) z.room.tap?.(z.x, z.y);
    if (z.letter) {
      z.letter.userData.vz += 5 * (r() < 0.5 ? -1 : 1);
      z.letter.userData.vy += 3;
      snd.tick(1);
    }
    if (still) requestAnimationFrame(() => step(0.016));
  });
  addEventListener('pointerup', (e) => {
    if (drag?.key && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) {
      keyTo -= Math.PI;
      wind(0.3);
    }
    if (drag?.minute) {
      words();
      live(`The clock now says ${hm(clock())}.`);
    }
    drag = null;
  });
  addEventListener('pointercancel', () => (drag = null));
  canvas.addEventListener(
    'touchstart',
    (e) => {
      const p = spot(e.touches[0].clientX, e.touches[0].clientY),
        z = p && zone(p);
      if (z?.minute || z?.key) e.preventDefault();
    },
    { passive: false },
  );
  addEventListener('focusin', (e) => {
    const j = e.target.closest?.('.job'),
      k = j ? +j.dataset.job : -1;
    if (k > 0 && e.target.closest('.leaf') && Math.abs(place() - k) > 0.3) go(k);
  });
  for (const a of $$('[data-rope], a[href="#top"], .skip'))
    a.addEventListener('click', (e) => {
      const k = a.dataset.rope ? +a.dataset.rope : a.className === 'skip' ? 1 : 0;
      e.preventDefault();
      if (!k) {
        offset = 0;
        root.classList.remove('moved');
        words();
      }
      if (a.className === 'skip') {
        const h = $('#tinker h2');
        h.tabIndex = -1;
        h.focus({ preventScroll: true });
      }
      tug(k);
    });
  $('[data-now]').addEventListener('click', () => {
    offset = 0;
    root.classList.remove('moved');
    words();
  });
  $('[data-sound]').addEventListener('click', (e) => {
    const on = snd.toggle();
    e.currentTarget.textContent = on ? 'Sound off' : 'Sound on';
    e.currentTarget.setAttribute('aria-pressed', on);
  });
}
const live = (s) => {
    const e = $('[data-live]');
    if (e) e.textContent = s;
  },
  tug = (k) => {
    if (k) {
      const R = rooms[k - 1];
      R.pv = -5;
    }
    go(k);
  },
  wind = (a) => {
    power = Math.min(1, power + a);
    parade = Math.max(parade, 3 + power * 6);
    snd.tune();
  };

/* the frame around it all */
const fit = () => {
  W = canvas.clientWidth;
  H = canvas.clientHeight;
  if (!W || !H) return;
  if (!band && innerWidth < innerHeight * 0.95 !== tall) return location.reload();
  look.size(W, H, Math.min(devicePixelRatio, phone ? 2 : 1.75));
  cam.aspect = W / H;
  cam.updateProjectionMatrix();
  if (!band) {
    measure();
    sizes();
  }
};
let last = 0,
  slow = 0;
const adapt = (raw) => {
  if (document.hidden || raw > 1.5) return;
  if (raw > 1 / 38) slow += Math.min(raw, 0.5);
  else slow = Math.max(0, slow - raw * 0.5);
  if (slow > 1.3 && look.scale > 0.42) {
    slow = -1;
    look.scale = Math.max(0.42, look.scale * 0.8);
    if (look.scale < 0.7) look.samples = Math.min(look.samples, 2);
    fit();
  }
};
const frame = (now) => {
    const raw = Math.max(0, now - last) / 1000;
    last = now;
    if (!(band && scrollY > H + 40)) {
      step(Math.min(0.05, raw));
      adapt(raw);
    }
    requestAnimationFrame(frame);
  },
  run = (n) => {
    for (let i = 1; i < n; i++) step(0.05, true);
    step(0.016);
  };
words();
fit();
addEventListener('resize', () => {
  fit();
  if (still) run(2);
});
document.fonts?.ready.then(() => {
  if (!band) {
    measure();
    sizes();
  }
});
if (soft && !pinned) look.lens.ao = [0.5, 0.8, 60];
else look.lens.ao = [0.55, 1.15, 80];
Object.assign(look.lens, { vignette: 0.85, sat: 1.1, glow: 0.8, grain: 0.02 });
window.world = {
  run,
  get u() {
    return u;
  },
  bang: () => BM.bang(true),
  rooms,
  D,
  look,
  tune: wind,
};
if (pinned || still) canvas.style.transition = 'none';
if (pinned) {
  if (!band) {
    measure();
    scrollTo({ top: tops[Math.round(pin)] || 0, behavior: 'instant' });
  }
  run(+(q.get('warm') || 30));
  root.classList.add('lit');
  if (!band) {
    measure();
    scrollTo({ top: tops[Math.round(pin)] || 0, behavior: 'instant' });
    sizes();
    lay();
  }
  window.photograph = (v, n = 20) => {
    pin = v;
    seen = -9;
    if (!band) {
      measure();
      scrollTo({ top: tops[Math.round(v)] || 0, behavior: 'instant' });
    }
    run(n);
    return [look.tris, look.calls];
  };
  console.info('tris', look.tris, 'calls', look.calls);
  document.title += ' ready';
} else if (still) {
  root.classList.add('lit');
  measure();
  fit();
  run(30);
  let qd = 0;
  addEventListener(
    'scroll',
    () => {
      cancelAnimationFrame(qd);
      qd = requestAnimationFrame(() => run(2));
    },
    { passive: true },
  );
} else {
  step(0.016);
  root.classList.add('lit');
  if (!band) {
    measure();
    sizes();
  }
  last = performance.now();
  requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', () => (last = performance.now()));
}
