/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One room, one still camera, and a rule: nothing moves while your eyes are open. Scrolling closes them.
import { whenIdle } from './visible.js';
import { effectsButton } from './sound/button.js';
import { measureSheets, readSheet, sheetFocus } from './sheets.js';
import { bookmark } from './reader.js';
import * as T from './kit/three.min.js';
import { Look, stuff } from './kit/look.js';
import { V, painted, mesh, pipe, join, paint } from './kit/geo.js';
import { clamp, mix, smooth, rng } from './kit/shape.js';
import { distance } from './kit/strokes.js';
import { letter } from './hand.js';
import * as P from './props.js';
import { before as shortWord, mixed, tiles, spelling } from './speller.js';
import { apps } from './apps.js';
import { watch } from './watch.js';
const wordsOn = () => !!spelling(apps.app).before;

const root = document.documentElement,
  q = new URLSearchParams(location.search),
  $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  canvas = $('.room');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = q.has('still') || reduced;
let pin = q.has('u') ? +q.get('u') : null;
const look = new Look(canvas, { still }),
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(30, 1, 0.1, 40),
  R = look.r,
  D = 4.7;
canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit'));
const gl = R.getContext(),
  card = gl.getExtension('WEBGL_debug_renderer_info'),
  soft = /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  );
if (soft && !still && pin == null) look.scale = 0.5;
look.samples = soft && !still ? 0 : innerWidth < 700 && devicePixelRatio > 1 ? 2 : 4;
R.shadowMap.autoUpdate = false;
Object.assign(look.lens, {
  blur: 0.16,
  grain: 0.055,
  vignette: 1.15,
  ao: [0.32, 1.1, 14],
  sat: 1.1,
  glow: 1.3,
  fogFall: 0.001,
  fogSun: 0,
});

/* surfaces */
const GRAIN =
  'float gn(vec2 p,vec2 N){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);\n#define G(o) h21(mod(i+o,N)+N.x*1.3)\nreturn mix(mix(G(vec2(0)),G(vec2(1,0)),f.x),mix(G(vec2(0,1)),G(vec2(1)),f.x),f.y);}';
const damask = look.tile({
  size: innerWidth < 700 ? 512 : 1024,
  bump: 0.5,
  dark: 0.5,
  head: `float el(vec2 q,vec2 c,vec2 r,float a){q-=c;q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;return (1.-length(q/r))*min(r.x,r.y);}
float arcs(vec2 q,vec2 c,float r,float w,vec2 dir,float cut){vec2 v=q-c;float a=dot(normalize(v+1e-5),dir);return a<cut?-.1:w*(.35+.65*smoothstep(cut,cut+.5,a))-abs(length(v)-r);}
float motif(vec2 q){q.x=abs(q.x);float d=el(q,vec2(0,.0),vec2(.066,.088),0.);d=max(d,el(q,vec2(0,.118),vec2(.017,.034),0.));d=max(d,el(q,vec2(.03,.105),vec2(.014,.03),-.5));d=max(d,arcs(q,vec2(.0,-.01),.118,.013,normalize(vec2(.75,-.66)),.1));d=max(d,.021-length(q-vec2(.105,.062)));d=max(d,arcs(q,vec2(.13,-.115),.05,.011,normalize(vec2(.6,.8)),-.35));d=max(d,.016-length(q-vec2(.165,-.15)));d=max(d,arcs(q,vec2(.075,.165),.052,.01,normalize(vec2(-.5,.86)),-.3));d=max(d,.015-length(q-vec2(.108,.128)));d=max(d,.017-length(q-vec2(0,.205)));d=max(d,.01-length(q-vec2(0,.24)));d=max(d,el(q,vec2(.03,-.175),vec2(.018,.045),.55));d=max(d,el(q,vec2(0,-.22),vec2(.012,.035),0.));d=max(d,.009-length(q-vec2(.055,-.235)));return d;}`,
  height: `vec2 a=fract(p)-.5,b=fract(p+.5)-.5;float d=max(motif(a),motif(b));float g=cos(6.2832*p.x)*.5+cos(6.2832*p.y)*.5+.18*sin(12.566*p.x)*sin(12.566*p.y);float band=max(smoothstep(.045,.03,abs(abs(g)-.07)),0.);float m=smoothstep(-.0015,.0015,d);float line=smoothstep(.0022,.0008,abs(d-.0055));m=max(m-line*.75,band*.8*(1.-m));h=m*.003+tf(p,9.)*.004+tn(p*300.,300.)*.0006;id=vec3(m,tf(p,5.),0.);`,
  colour: `c=mix(vec3(.013,.058,.044),vec3(.052,.165,.112),id.x);c*=.72+.56*id.y;float w=tf(p*1.,3.);c=mix(c,vec3(.1,.085,.035),smoothstep(.55,.8,w)*.35);rough=mix(.78,.46,id.x);`,
});
const pause = () => new Promise((done) => setTimeout(done, 0));
await pause();
const boards = look.tile({
  size: innerWidth < 700 ? 512 : 1024,
  bump: 1,
  head: GRAIN,
  height: `float n=6.,k=floor(p.x*n),x=fract(p.x*n),y=p.y+h21(vec2(k,3.))*1.;float g=gn(vec2(p.x*n*22.,y*5.),vec2(132.,5.)),s=gn(vec2(p.x*n*7.+g,y*3.),vec2(42.,3.));float e=min(x,1.-x);h=.004*g+.006*s-.03*smoothstep(.02,.0,e);id=vec3(h21(vec2(k,9.)),g*.5+s*.5,smoothstep(.022,.006,e));`,
  colour: `c=mix(vec3(.075,.036,.017),vec3(.2,.105,.05),id.y)*(.65+.6*id.x);c*=1.-.9*id.z;rough=.42+.3*id.y;`,
});
const wood = look.tile({
  size: 512,
  bump: 0.5,
  head: GRAIN,
  height: `float g=gn(vec2(p.x*60.,p.y*4.),vec2(60.,4.)),s=gn(vec2(p.x*18.+g*.8,p.y*2.),vec2(18.,2.));h=.002*g+.003*s;id=vec3(g,s,0.);`,
  colour: `c=mix(vec3(.042,.017,.009),vec3(.135,.055,.026),id.x*.35+id.y*.65);rough=.3+.22*id.x;`,
});
await pause();
const cloth = look.tile({
  size: 512,
  bump: 0.9,
  height: `float a=sin(p.x*6.2832*90.),b=sin(p.y*6.2832*90.);h=.0016*max(a*step(0.,sin((p.x+p.y)*6.2832*45.)),b)+.004*tf(p,11.);id=vec3(tf(p,7.),0.,0.);`,
  colour: `c=vec3(.78+.22*id.x);rough=.93;`,
});
const pile = look.tile({
  size: 512,
  bump: 1.3,
  height: `h=.005*tn(p*120.,120.)+.006*tf(p,14.);id=vec3(tf(p,6.),tn(p*160.,160.),0.);`,
  colour: `c=vec3(.3,.012,.014)*(.5+.6*id.x+.3*id.y);rough=.95;`,
});
const tear = { value: null },
  area = { value: new T.Vector4(0, 0, 1, 1) },
  lampAt = { value: new T.Vector3() };
const wall = stuff(damask, {
  scale: 1.55,
  vary: 0.22,
  rough: 1,
  key: 'tear',
  uniforms: { uTear: tear, uTR: area, uLampP: lampAt },
  head: `uniform sampler2D uTear;uniform vec4 uTR;uniform vec3 uLampP;float torn(vec2 w){vec2 t=(w-uTR.xy)*uTR.zw;if(t.x<0.||t.y<0.||t.x>1.||t.y>1.)return -.2;return (texture2D(uTear,t).r-.5)*.4+(wn(vec3(w*26.,1.))-.5)*.026+(wn(vec3(w*90.,4.))-.5)*.011+(wn(vec3(w*260.,7.))-.5)*.004;}`,
  extra: `float stain=smoothstep(.5,.85,wn(vec3(W.x*1.3,W.y*.5,2.))*.7+wn(W*4.)*.3);c*=1.-.45*stain;c*=mix(1.,.62,smoothstep(.22,0.,W.y-.82));
float d=torn(W.xy);if(d>-.06){vec2 L=normalize(uLampP.xy-W.xy);float e=.004;vec2 gr=vec2(torn(W.xy+vec2(e,0.))-d,torn(W.xy+vec2(0.,e))-d)/e;float in_=smoothstep(-.0012,.0012,d);
float pl=wn(W*7.)*.5+wn(W*23.)*.3+wn(W*80.)*.2;vec3 plaster=mix(vec3(.5,.4,.28),vec3(.86,.78,.63),pl);plaster*=1.-.5*smoothstep(.62,.78,wn(vec3(W.x*3.,W.y*3.,9.)));float crack=smoothstep(.016,.004,abs(wn(W*5.+3.)-.5))*.55;plaster*=1.-crack;
float rim=in_*smoothstep(.013+.014*wn(W*31.),.0,d);plaster=mix(plaster,vec3(.93,.89,.79)*(.8+.3*wn(W*140.)),rim);float sh=smoothstep(.004,-.012,torn(W.xy+L*.022))*in_*(1.-rim*.5);plaster*=1.-.62*sh;
c=mix(c*(1.+.5*smoothstep(-.03,0.,d)),plaster,in_);n=normalize(n+vec3(-gr*.55*(smoothstep(.02,.0,abs(d))),0.));rough=mix(rough,.9,in_);o=mix(o,1.,in_);}`,
});
const M = {
  wood: stuff(wood, { scale: 1.1, vary: 0.3, rough: 1, tint: [0.95, 0.95, 0.95] }),
  floor: stuff(boards, { map: 'tri', scale: 1.05, vary: 0.25, rough: 1.05 }),
  hall: stuff(damask, { scale: 1.55, vary: 0.3, tint: [1.15, 1.1, 0.95] }),
  carpet: stuff(pile, {
    map: 'flat',
    scale: 1.9,
    vary: 0.3,
    key: 'runner',
    extra:
      'float e=min(vT.x,1.-vT.x);c=mix(c,vec3(.34,.2,.06),smoothstep(.004,.0,abs(e-.09)-.016)*.8);c=mix(c,vec3(.02,.012,.012),smoothstep(.004,.0,abs(e-.035)-.02)*.8);',
  }),
  coat: stuff(cloth, { scale: 3.2, tint: [0.034, 0.036, 0.045], side: T.DoubleSide, vary: 0.3 }),
  scarf: stuff(cloth, { scale: 4.5, tint: [0.42, 0.018, 0.022], side: T.DoubleSide, vary: 0.3 }),
  felt: stuff(cloth, { scale: 6, tint: [0.028, 0.027, 0.032], side: T.DoubleSide }),
  linen: stuff(cloth, { scale: 2.6, tint: [0.95, 0.92, 0.85], side: T.DoubleSide, vary: 0.16 }),
  toy: painted({ vary: 0.12, key: 'toy', frag: '' }),
  solid: painted(),
  card: new T.MeshStandardMaterial({
    color: '#d9c7a0',
    emissive: '#d9b983',
    emissiveIntensity: 0.4,
    roughness: 0.95,
    side: T.DoubleSide,
  }),
  dark: new T.MeshStandardMaterial({ color: '#0b100e', roughness: 1 }),
  shade: new T.MeshBasicMaterial({ side: T.DoubleSide }),
  spark: new T.MeshBasicMaterial(),
  pane: new T.MeshBasicMaterial(),
};
{
  const c = document.createElement('canvas');
  c.width = 8;
  c.height = 128;
  const x = c.getContext('2d'),
    g = x.createLinearGradient(0, 128, 0, 0);
  g.addColorStop(0, '#ffb45c');
  g.addColorStop(0.45, '#ffd08a');
  g.addColorStop(1, '#a34d17');
  x.fillStyle = g;
  x.fillRect(0, 0, 8, 128);
  M.shade.map = new T.CanvasTexture(c);
  M.shade.map.colorSpace = T.SRGBColorSpace;
}

/* the lights. Their shadows are only worked out again when something has moved, which is only when your eyes are shut */
const shadow = (l, size, near, far, bias = -0.002) => {
  l.castShadow = true;
  l.shadow.mapSize.set(size, size);
  l.shadow.camera.near = near;
  l.shadow.camera.far = far;
  l.shadow.bias = bias;
  l.shadow.normalBias = 0.02;
  l.shadow.radius = 3;
  scene.add(l, l.target || l);
  return l;
};
const small = innerWidth < 700,
  glowL = shadow(new T.PointLight('#ffb066', 1, 0, 2), small ? 384 : 768, 0.06, 14),
  far_ = shadow(new T.SpotLight('#9fc4ff', 1, 0, 0.5, 0.35, 2), small ? 768 : 1024, 0.3, 20),
  moon = shadow(new T.SpotLight('#8fb6ff', 1, 0, 0.6, 0.25, 2), small ? 768 : 1024, 0.5, 16),
  fill = new T.HemisphereLight('#6f86a8', '#2a1a12', 0.1),
  wash = new T.PointLight('#ffb878', 0, 0, 1.6);
scene.add(fill, wash);

await pause();
/* everything there is */
const things = {
    stand: P.coatStand(M),
    bare: null,
    table: P.table(M),
    lamp: P.lamp(M),
    chair: P.chair(M),
    toy: P.toy(M),
    bomb: null,
  },
  hold = new T.Group();
scene.add(hold);
for (const n of ['stand', 'table', 'lamp', 'chair', 'toy']) hold.add(things[n]);
const seats = [],
  blocks = [];
// The hall and lamp are visible immediately. The covered seats and the toy letters
// can wait until the room is open. A direct link may need either set sooner.
function furniture(k) {
  if (k === 1 && !seats.length) {
    for (let i = 0; i < 4; i++) {
      const g = new T.Group();
      g.a = P.covered(M);
      g.b = P.occupied(M);
      g.add(g.a, g.b);
      g.visible = false;
      scene.add(g);
      seats.push(g);
    }
  }
  if (k === 2 && !things.bomb) {
    furniture(1);
    const b = (things.bomb = P.theBomb(M));
    b.visible = b.plate.visible = false;
    hold.add(b);
    scene.add(b.plate);
    for (const { letter, i } of tiles) {
      const tile = P.block(M, letter, i % 2 === 1);
      tile.visible = false;
      blocks.push(tile);
      scene.add(tile);
    }
  }
}
let chest = new T.Group();
const house = new T.Group(),
  pictures = new T.Group();
scene.add(house, pictures);
let halls, leaf, windowBars;
{
  const L = [],
    b = (x, y, w, h) => L.push(paint(new T.BoxGeometry(w, h, 0.05).translate(x, y, 0), '#000'));
  b(0, 0, 0.09, 2.4);
  b(0, 0.25, 1.6, 0.07);
  b(-1.6, 0, 1.6, 6);
  b(1.6, 0, 1.6, 6);
  b(0, 2.2, 6, 2);
  b(0, -2.2, 6, 2);
  windowBars = mesh(join(L), M.solid, { receive: false });
  scene.add(windowBars);
}
const floorM = mesh(new T.PlaneGeometry(16, 7).rotateX(-Math.PI / 2).translate(0, 0, 3.4), M.floor, {
  cast: false,
});
scene.add(floorM);

/* the plan of the room: metres on the wall, laid out to suit the window. The camera looks through a fixed frame on the wall, so words in the page stay exactly where they are on the paper */
const parts = $$('.part'),
  plots = $$('.plot'),
  N = parts.length;
let W = 0,
  H = 0,
  tall = false,
  F,
  X,
  made = new Map(),
  shown = -1;
const frameOf = (k) => (tall && k === 1 ? { ...F, x: F.x - 5 } : F),
  px = (f, x, y) => [f.x + (x / W) * f.w, f.y + f.h - (y / H) * f.h];
function plan() {
  W = canvas.clientWidth;
  H = canvas.clientHeight;
  if (!W || !H) return false;
  const a = W / H;
  tall = a < 1.12;
  const w = tall ? Math.max(2.5, 4 * a) : 3.3 * a,
    h = w / a;
  F = { x: -w / 2, y: tall ? -0.62 : -0.44, w, h };
  X = tall
    ? { door: w / 2 - 0.72, dw: 0.92, dh: clamp(h * 0.4, 1.6, 2.05), top: 0.8, lamp: -w / 2 + 0.5, mid: -0.2 }
    : { door: w / 2 - 0.98, dw: 1.02, dh: 2.2, top: 0.86, lamp: 0, mid: -0.9 };
  root.style.setProperty('--m', W / w + 'px');
  root.style.setProperty('--lintel', X.dh + 0.27);
  root.style.setProperty('--floor', H * (1 + F.y / h) + 'px');
  root.classList.toggle('tall', tall);
  look.size(W, H, Math.min(devicePixelRatio, small ? 2 : 1.75));
  for (const c of [...house.children]) {
    house.remove(c);
    c.traverse?.((o) => o.geometry?.dispose());
  }
  const l = X.door - X.dw / 2,
    r = X.door + X.dw / 2,
    slab = (x0, y0, x1, y1) =>
      mesh(new T.PlaneGeometry(x1 - x0, y1 - y0).translate((x0 + x1) / 2, (y0 + y1) / 2, 0), wall);
  house.add(
    slab(-9, 0, l, 6.4),
    slab(r, 0, 9, 6.4),
    slab(l, X.dh, r, 6.4),
    P.panels(M, -9, l - 0.1, X.top),
    P.panels(M, r + 0.1, 9, X.top),
  );
  const cs = P.casing(M, X.dw, X.dh);
  cs.position.x = X.door;
  halls = P.corridor(M, 1.36, 8.6, 2.7);
  halls.position.x = X.door;
  leaf = P.door(M, X.dw - 0.02, X.dh - 0.01);
  chest = P.chest(M, tall ? w * 0.9 : X.door - X.dw / 2 - 0.5 + w / 2, tall ? 0.62 : 0.5, 0.52);
  chest.wide = tall ? w * 0.9 : X.door - X.dw / 2 - 0.5 + w / 2;
  house.add(cs, halls, leaf, chest);
  pictures.userData.stop = -1;
  sheets = measureSheets(parts, H);
  tops = parts.map((p) => p.getBoundingClientRect().top + scrollY);
  for (const { tx } of made.values()) tx.dispose();
  made.clear();
  return true;
}
let tops = [],
  sheets = new Map();
// the torn words of one stop, as a map of how far each point is from the edge of the tear
function torn(k) {
  let t = made.get(k);
  if (t) return t;
  const el = plots[k].querySelector('[data-tear]'),
    b = el.getBoundingClientRect(),
    f = frameOf(k),
    [x0, y1] = px(f, b.left, b.top),
    [x1, y0] = px(f, b.right, b.bottom),
    L = letter(el.dataset.tear.split('|'), { gap: k ? 0.26 : 0.21, lead: k === 2 ? 1.3 : 1.17 });
  let sx = (x1 - x0) / (L.w + 0.16),
    sy = (y1 - y0) / (L.h + L.low + 0.16);
  sx = Math.min(sx, sy * (tall ? 1.2 : 0.92));
  sy = Math.min(sy, sx * (tall ? 1.9 : 1.42));
  const half = Math.min(sx * 0.125, sy * 0.098, 0.1),
    ox = x0 + 0.08 * sx,
    oy = y1 - 0.08 * sy,
    D2 = distance(L.strokes.map((s) => s.map(([x, y]) => [ox + x * sx, oy - y * sy]))),
    pad = 0.16,
    r = {
      x: ox - pad,
      y: oy - (L.h + L.low) * sy - pad,
      w: L.w * sx + pad * 2,
      h: (L.h + L.low) * sy + pad * 2,
    },
    cell = Math.max(0.0105, r.w / 420),
    nx = Math.ceil(r.w / cell),
    ny = Math.ceil(r.h / cell),
    d = new Uint8Array(nx * ny * 4);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const v =
        clamp((half - D2(r.x + ((i + 0.5) / nx) * r.w, r.y + ((j + 0.5) / ny) * r.h)) / 0.4 + 0.5) * 255;
      d[(j * nx + i) * 4] = v;
      d[(j * nx + i) * 4 + 3] = 255;
    }
  const tx = new T.DataTexture(d, nx, ny);
  tx.minFilter = tx.magFilter = T.LinearFilter;
  tx.needsUpdate = true;
  t = { tx, r, wide: L.wide.map((w) => ox + w * sx), base: oy - L.h * sy, sy };
  made.set(k, t);
  return t;
}

/* where everything is, for each stop and each time you've blinked there. This is the only place that moves anything */
const put = (o, x, y, z, ry = 0, rz = 0, rx = 0) => {
    o.visible = true;
    o.position.set(x, y, z);
    o.rotation.set(rx, ry, rz);
    return o;
  },
  times = new Array(8).fill(0);
let bright = 0,
  brightTo = 0,
  boomed = null, // after a bang: the order the letters landed in
  bangs = 0,
  caught = 0,
  mood = {};
const swing = (a) => {
  leaf.position.set(X.door - X.dw / 2 + 0.01, 0.005, -0.03);
  leaf.rotation.y = a;
};
function set(k) {
  furniture(k);
  const n = times[k],
    f = frameOf(k),
    t = torn(k),
    m = things,
    rnd = rng(k * 31 + n * 7 + 3),
    lit = brightTo > 0,
    L = f.x,
    Rr = f.x + f.w;
  shown = k;
  tear.value = t.tx;
  area.value.set(t.r.x, t.r.y, 1 / t.r.w, 1 / t.r.h);
  m.toy.scale.setScalar(1);
  m.lamp.scale.setScalar(1);
  for (const o of [...hold.children, ...seats, ...blocks]) o.visible = false;
  if (m.bomb) m.bomb.plate.visible = false;
  hold.scale.set(1, 1, 1);
  hold.position.set(0, 0, 0);
  hold.rotation.set(0, 0, 0);
  m.stand.coat.visible = true;
  m.stand.scale.setScalar(1.06);
  windowBars.visible = false;
  halls.visible = true;
  if (things.watch) things.watch.visible = false;
  if (pictures.userData.stop !== k) {
    pictures.traverse((o) => o.geometry?.dispose());
    pictures.clear();
    pictures.userData.stop = k;
  }
  const lampOn = (x, z = 0.42, c = '#ffad63', I = 5.2) => {
      put(m.table, x, 0, z);
      put(m.lamp, x, 0.74, z);
      mood.lamp = [x, 1.13, z, c, I];
      mood.wash = [tall ? 0 : x - 1.5, tall ? 2.6 : 1.75, 2.3, c, tall ? 11 : 9.5];
    },
    base = {
      lamp: null,
      far: 26,
      farC: '#a9c8ff',
      moon: 0,
      moonC: '#8fb6ff',
      fill: 0.16,
      fillC: '#7f97b8',
      pane: [0.62, 0.86, 1.25],
      wash: null,
      fog: [0.012, 0.022, 0.032, 0.05],
      spark: false,
      low: [0.92, 1, 1.02],
      exposure: 1.1,
    };
  mood = { ...base };
  const seen = (z, dx = 0, ry = 0) => put(m.stand, X.door + dx, 0, z, ry);
  swing(1.75);
  chest.visible = false;
  if (k === 0) {
    const s = tall ? X.lamp : Math.min(t.wide[1] + 0.52, X.door - X.dw / 2 - 0.42);
    lampOn(s, 0.42, '#ffad63', tall ? 7 : 6.2);
    if (tall) mood.lamp[1] = 1.3;
    seen(
      [-6.9, -6.0, -5.0, -3.9, -2.8, -1.8][Math.min(n, 5)],
      [0, -0.06, 0.08, 0, 0.05, 0][Math.min(n, 5)],
      [0, 0.2, -0.2, 0, 0.1, 0][Math.min(n, 5)],
    );
    if (!tall) put(m.chair, L + 1.02, 0, 0.55, [0.35, 0.35, Math.PI + 0.2, -0.5][n % 4]);
    const where = tall
      ? [
          [X.lamp + 0.52, 0, 0.8, -0.2],
          [X.lamp + 0.5, 0, 0.9, -0.1],
          [X.door - 0.28, 0, 0.35, -0.3],
          [X.lamp + 0.5, 0, 0.8, 2.6],
        ]
      : [
          [L + 1.02, 0.468, 0.56, 0.45],
          [L + 1.7, 0, 1.0, 0.5],
          [X.door - 0.3, 0, 0.42, -0.35],
          [s - 0.62, 0, 0.6, 0.1],
        ];
    const w = where[n % 4];
    put(m.toy, ...w);
  }
  if (k === 1) {
    const c = tall ? f.x + f.w / 2 : (L + X.door - X.dw / 2 - 0.1) / 2,
      wide = tall ? f.w * 0.92 : X.door - X.dw / 2 - 0.25 - L;
    lampOn(tall ? Rr - 0.36 : L + 0.36, 0.3, '#ffb271', tall ? 7 : 6);
    if (tall) mood.lamp[1] = 1.5;
    const s = tall ? 0.8 : 1,
      cnt = tall ? 3 : 4,
      z = tall ? 0.95 : 0.82;
    for (let i = 0; i < cnt; i++) {
      const g = seats[i],
        x = tall ? c + ((i - 1) * wide) / 3.1 : L + 0.98 + (i * (wide - 1.05)) / (cnt - 0.75),
        full = [[1], [1, 2], [0, 1, 2], [0, 1, 2, 3], [0, 2, 3]][Math.min(n, 4)].includes(i);
      put(g, x, 0, z + (i % 2) * 0.06, (rnd() - 0.5) * 0.3 + (n > 1 && full ? (c - x) * -0.1 : 0));
      g.scale.setScalar(s);
      g.a.visible = !full;
      g.b.visible = full;
    }
    if (!tall) {
      if (n >= 4)
        (put(m.stand, seats[1].position.x, 0, 0.5, 0).scale.setScalar(0.98), (seats[1].visible = false));
    }
    put(m.toy, tall ? L + 0.3 : X.door + 0.1, 0, tall ? 1.5 : -1.2 - n * 0.2, tall ? 0.3 : -0.1);
    mood.pane = [0.4, 0.55, 0.8];
    mood.far = 16;
    mood.wash = tall ? [c, 2.9, 2.2, '#ffbd84', 13] : [0.2, 2.0, 2.6, '#ffbd84', 11];
  }
  if (k === 2) {
    const b = m.bomb,
      edge = X.door - X.dw / 2,
      bx = tall ? -0.42 : edge - 0.6,
      z = tall ? 0.5 : 0.66,
      w = boomed ?? mixed(0).slice(0, n % 2 ? tiles.length : shortWord.length),
      long = w.length > shortWord.length;
    // Keep the toys between the torn name and the short account of the studio.
    // These coordinates are on the wall. For a prop in front, project them back to its shelf.
    const roof = t.r.y + 0.125,
      floor = px(f, 0, plots[k].querySelector('.say').getBoundingClientRect().top)[1];
    const depth = (y, z) => EYE + (y - EYE) * (1 - z / D);
    const free = Math.max(0.54, roof - floor);
    const rad = tall ? Math.min(0.86, free * 0.52) : 1;
    const middle = tall ? floor + free * 0.54 : 1.36;
    const by = tall ? depth(middle, z) - rad * 0.31 : 0.74,
      high = tall ? 1.6 : 1; // on a phone the chest is taller, so that the letters stand clear of the words under them
    const words = wordsOn();
    if (words) {
      put(m.table, bx, by - 0.74, z);
      put(b, bx - 0.03, by, z, -0.12);
      b.scale.setScalar(tall ? rad * 1.3 : 1.25);
      put(b.plate, bx, tall ? depth(middle + 0.04, 0.16) : 1.26, 0.16, 0, 0, -0.12).scale.setScalar(
        tall ? rad * 1.3 : 1,
      );
      // the letters are kept on a low chest beside it. The late ones come when nobody is looking, and a bang puts them in another order
      const cz = tall ? 0.82 : 0.46,
        ex = eyeX(2),
        on = (x) => ex + (x - ex) * (1 - (cz + 0.2) / D),
        c0 = on(L + (tall ? 0.07 : 0.16)),
        c1 = tall ? on(Rr - 0.07) : bx - 0.47,
        cw = c1 - c0,
        cx = (c0 + c1) / 2,
        h = tall ? depth(floor + 0.08, cz) : 0.5 * high,
        s = Math.min(
          tall ? Math.max(0.36, Math.min(0.86, free * 0.96)) : 1.5,
          cw / (w.length + (long ? 0.25 : tall ? 1.4 : 2.4)) / 0.33,
        ),
        gap = 0.335 * s,
        from = long ? cx - ((w.length - 1) / 2) * gap : c0 + 0.2 * s;
      put(chest, cx, tall ? h - high * 0.62 : 0, cz);
      chest.scale.set(cw / chest.wide, high, 1);
      w.forEach((k, i) =>
        put(
          blocks[k],
          from + i * gap,
          h + 0.15 * s,
          cz + (rnd() - 0.5) * 0.05,
          (rnd() - 0.5) * 0.26,
        ).scale.setScalar(s),
      );
      if (!long) {
        const next = blocks[w.length];
        if (!tall && next) put(next, X.door + 0.16, 0.15 * 1.3, 0.55, 0.5).scale.setScalar(1.3);
        put(m.toy, from + gap * (w.length + 0.15), h, cz, -0.35).scale.setScalar(tall ? 0.85 : 1.05);
      } else
        put(m.toy, X.door + (tall ? 0.06 : 0.28), 0, tall ? 0.5 : 0.2, -0.35).scale.setScalar(
          tall ? 0.9 : 1.1,
        );
    } else if (apps.app) {
      if (!m.watch) {
        m.watch = watch(M);
        scene.add(m.watch);
      }
      const c = m.watch.turn(apps.app, n),
        s = tall ? Math.min(f.w * 0.4, free * 0.64) : 1.19;
      const p = put(
        m.watch,
        tall ? -0.19 : bx + 0.11,
        depth(middle, 0.5),
        0.5,
        -0.15,
        0.08 * Math.cos(n * 2 + 0.3),
      );
      p.scale.setScalar(s);
      mood.lamp = [p.position.x + 0.11, p.position.y + 0.08, 0.85, c, 4.2];
      mood.wash = [tall ? 0.6 : L + 1.8, 2.45, 1.82, c, 7.4];
      put(m.toy, tall ? X.door : bx + 1.23, tall ? depth(floor + 0.1, 0.4) : 0.66, 0.4, -0.4).scale.setScalar(
        tall ? s * 0.84 : 1.32,
      );
      if (!tall) {
        put(m.table, bx + 1.23, -0.08, 0.43);
      }
    }
    mood = {
      ...mood,
      spark: words,
      far: 9,
      fill: tall ? 0.2 : 0.15,
      fillC: '#7fb2ff',
      moon: tall ? 95 : 105,
      moonC: '#8fc0ff',
      pane: [0.3, 0.42, 0.62],
      low: [0.95, 0.97, 1.06],
      wash: mood.wash ?? [tall ? 0 : L + 1.5, tall ? 2.7 : 1.7, 2.2, '#ff7a30', tall ? 8 : 5.5],
      exposure: 1.16,
    };
    windowBars.visible = true;
    swing(1.1);
    if (n % 2 || n > 2) seen(-1.1, 0.22, -0.2);
    if (words && boomed) {
      const up = tall ? t.base - 0.04 : f.y + f.h + 0.02,
        x = tall ? bx : Math.min(edge - 0.5, t.wide[0] + 0.5);
      hold.rotation.z = Math.PI;
      hold.position.set(0, up, 0);
      m.table.position.x = -x;
      b.position.x = -x + 0.03;
      m.toy.visible = false;
      b.plate.position.set(x, up - (tall ? 1.3 : 1.34), 0.16);
      b.plate.rotation.z = Math.PI;
      m.stand.visible = false;
      put(seats[0], tall ? X.door : bx, 0, tall ? 0.5 : 0.75, 0.2);
      seats[0].a.visible = false;
      seats[0].b.visible = true;
      seats[0].scale.setScalar(tall ? 0.8 : 0.95);
    }
  }
  if (k === 3) {
    const x = tall ? L + 0.42 : X.door - X.dw / 2 - 0.5;
    lampOn(x, 0.46, '#ffb673', tall ? 6 : 6.6);
    if (tall) {
      m.table.visible = false;
      m.lamp.position.y = 0;
      m.lamp.scale.setScalar(0.8);
      mood.lamp[1] = 0.42;
      mood.wash[4] = 11;
    }
    swing([0, 0, 0.1, 0.3, 0.75][Math.min(n, 4)]);
    leaf.position.y = 0.05;
    leaf.knob.rotation.z = n * 0.7;
    n === 0
      ? put(m.chair, X.door - 0.02, 0.035, 0.5, 0.04, 0, -0.34)
      : put(
          m.chair,
          X.door - (tall ? 0.42 : 0.62),
          n % 2 ? 0.21 : 0,
          tall ? 0.95 : 0.8,
          1.2 + n,
          n % 2 ? 1.571 : 0,
        );
    put(
      m.stand,
      X.door + [0, 0.1, -0.12, 0.12, 0.16][Math.min(n, 4)],
      0,
      n > 3 ? -0.42 : -0.6,
      n > 3 ? -0.3 : 0,
    );
    mood = { ...mood, far: 26, under: n < 3, farC: '#c8dcff', pane: [1.2, 1.6, 2.2] };
    put(
      m.toy,
      ...(n % 2
        ? [X.door + 0.12, 0, 0.42, Math.PI]
        : tall
          ? [L + 1.0, 0, 1.5, 0.1]
          : [L + 1.2, 0, 0.7, 0.35]),
    );
  }
  if (k === 4) {
    mood = {
      ...mood,
      moon: tall ? 230 : 190,
      moonC: '#ff3a24',
      behind: true,
      fill: 0.13,
      fillC: '#ff5a4a',
      far: 5,
      pane: [0.22, 0.1, 0.1],
      fog: [0.03, 0.006, 0.006, 0.03],
      low: [1.05, 0.9, 0.9],
      lamp: null,
      exposure: 1.15,
    };
    const l = lit ? (n % 2 ? 0 : 1) : 1;
    put(
      m.stand,
      tall ? L + 0.55 : L + 1.0 + (n % 3) * 0.06,
      0,
      (tall ? 2.05 : 1.6) + Math.min(n, 3) * 0.1,
      2.9 + (n % 2) * 0.3,
    );
    m.stand.coat.visible = !!l;
    if (lit) put(m.stand, tall ? L + 0.6 : L + 1.2, 0, 0.8, 0.15);
    put(m.toy, X.door + (tall ? 0.05 : 0.15), 0, -0.9 - (n % 3) * 0.8, -0.2);
  }
  if (caught && !lit) {
    put(m.stand, tall ? f.x + f.w * 0.5 : f.x + f.w * 0.62, 0, 2.55, -0.1);
    m.stand.scale.setScalar(1.1);
  } // it came closer while you were looking at another tab
  if (!pictures.children.length && (k === 1 || k === 3) && !sheets.has(parts[k])) hang(k, f);
  const S = far_;
  S.position.set(X.door, 1.75, -8.9);
  S.target.position.set(X.door, 0.3, 0.4);
  S.angle = 0.3;
  S.color.set(mood.farC);
  if (mood.under) {
    S.position.set(X.door, 0.3, -2.6);
    S.target.position.set(X.door, 0, 0.5);
    S.angle = 0.42;
  }
  if (mood.behind) {
    moon.position.set(tall ? L + 0.9 : L + 1.5, tall ? 0.5 : 1.12, 5.4);
    moon.target.position.set(tall ? 0.2 : 0.2, 1.75, 0);
    moon.angle = 0.62;
  } else {
    moon.position.set(tall ? 2.6 : 3.4, 5.2, 7.2);
    moon.target.position.set(tall ? 0 : -0.5, tall ? 1.3 : 1.1, 0);
    moon.angle = 0.5;
    windowBars.position.copy(moon.position).lerp(moon.target.position, 0.42);
    windowBars.lookAt(moon.position);
    windowBars.scale.setScalar(tall ? 1.15 : 1.35);
  }
  moon.color.set(mood.moonC);
  moon.updateMatrixWorld();
  moon.target.updateMatrixWorld();
  far_.target.updateMatrixWorld();
  if (mood.spark) {
    hold.updateMatrixWorld(true);
    const p = m.bomb.tip.clone().applyMatrix4(m.bomb.matrixWorld);
    mood.at = p;
    glowL.position.copy(p).add(V(0, 0.03 * (boomed ? -1 : 1), 0.1));
    glowL.color.set('#ff8a3a');
  } else if (mood.lamp) {
    glowL.position.set(...mood.lamp.slice(0, 3));
    glowL.color.set(mood.lamp[3]);
  }
  if (lit) {
    glowL.position.set(f.x + f.w * 0.42, F.h * 0.8, 3.4);
    glowL.color.set('#ffe9c9');
  }
  if (mood.wash) {
    wash.position.set(...mood.wash.slice(0, 3));
    wash.color.set(mood.wash[3]);
  }
  lampAt.value.copy(glowL.position);
  fill.color.set(lit ? '#fff1dc' : mood.fillC);
  for (const [i, p] of plots.entries()) p.classList.toggle('on', i === k);
  root.dataset.stop = k;
  root.classList.toggle('bright', lit);
  R.shadowMap.needsUpdate = true;
  dirty = 3;
  say(k, n, lit);
}
const EYE = 1.42,
  eyeX = (k) => {
    const f = frameOf(k),
      c = f.x + f.w / 2;
    return tall && k === 1 ? c : mix(c, X.door, tall ? 0.8 : 0.82);
  };
// frames and sheets of paper go behind the words that are already on the page
function hang(k, f) {
  const els = [...plots[k].querySelectorAll('li[data-on]')].filter((el) => el.offsetWidth),
    at = [];
  els.forEach((el, i) => {
    const b = el.getBoundingClientRect(),
      a = (el._a ||= [-1.1, 0.7, 1.3, -0.6, 0.9, -1.4][i % 6]),
      w = (el.offsetWidth / W) * f.w,
      h = (el.offsetHeight / H) * f.h,
      [x, y] = px(f, (b.left + b.right) / 2, (b.top + b.bottom) / 2),
      pap = el.dataset.on === 'paper',
      g = pap ? P.paper(M, w, h, i) : P.frame(M, w, h),
      z = pap ? (tall ? 0.1 : 0.074) : 0,
      s = 1 - z / D,
      ex = eyeX(k);
    g.position.set(ex + (x - ex) * s, EYE + (y - EYE) * s, z);
    g.scale.setScalar(s);
    if (pap) {
      g.rotation.z = (-a * Math.PI) / 180;
      at.push(
        V(
          ex + (x + Math.sin((a * Math.PI) / 180) * (h / 2 - 0.035) - ex) * s,
          EYE + (y + h / 2 - 0.035 - EYE) * s,
          tall ? 0.13 : 0.108,
        ),
      );
    }
    pictures.add(g);
  });
  if (at.length > 1) {
    const L = [];
    for (const [a, b] of [
      [0, 1],
      [1, 2],
      [0, 3],
      [3, 4],
      [4, 2],
      [1, 4],
      [4, 5],
      [2, 3],
      [0, 4],
    ])
      if (at[a] && at[b]) {
        const row = Math.abs(at[a].y - at[b].y) < 0.12,
          p = at[a].clone(),
          q = at[b].clone();
        if (!row) p.z = q.z = tall ? 0.096 : 0.07;
        const m = p.clone().lerp(q, 0.5);
        if (row) m.y -= 0.01;
        L.push(pipe([p, m, q], 0.0032, 5, 8));
      }
    pictures.add(mesh(paint(join(L), '#c0141a', 0.8), M.solid));
  }
}

/* captions for what you would hear, and the one line that changes */
const heard = $('.heard'),
  last = $('[data-last]'),
  told = last?.textContent,
  NOISES = [
    ['a floorboard creaks', 'footsteps, a long way off', 'footsteps', 'footsteps, close', 'breathing'],
    ['cloth moves', 'a chair scrapes', 'someone sits down', 'cloth moves'],
    ['fuse hissing', 'small feet on wood', 'a block falls over', 'something laughs, quietly'],
    ['three knocks', 'the handle turns', 'the handle turns', 'the door opens'],
    ['breathing', 'a coat brushes the wall'],
  ];
let hush = 0,
  hears = null;
function say(k, n, lit) {
  if (last)
    last.textContent = lit
      ? n % 2
        ? 'It was a coat stand. The coat has gone.'
        : 'It was only a coat stand.'
      : told;
  const l =
      k === 2 && !wordsOn()
        ? ['a clock ticks', 'glass chimes', 'a clock ticks', 'the chime comes closer']
        : NOISES[k],
    s = l[Math.min(n, l.length - 1)];
  if (heard && !lit && seenBlink) {
    heard.textContent = `[${s}]`;
    heard.classList.add('on');
    clearTimeout(hush);
    hush = setTimeout(() => heard.classList.remove('on'), 2600);
  }
  hears?.(k, n, k === 2 && !wordsOn() ? 'watch' : s);
}

/* eyes */
const lids = $('.lids'),
  up = $('.lids .up'),
  dn = $('.lids .dn'),
  ghost = $('.ghost'),
  gx = ghost.getContext('2d');
let lid = 0,
  wink = null,
  seenBlink = false;
const LEN = [0.1, 0.13, 0.2],
  blink = (act, stay = 0.13) => {
    if (wink) {
      if (act) wink.acts.push(act);
      wink.stay = Math.max(wink.stay, stay);
      return;
    }
    wink = { t: 0, acts: act ? [act] : [], stay, did: false };
  },
  again = (by = 1) => {
    times[shown] += by;
    set(shown);
  };
function eyes(dt) {
  let l = 0;
  if (wink) {
    wink.t += dt;
    const a = LEN[0],
      b = a + wink.stay;

    l = wink.t < a ? wink.t / a : wink.t < b ? 1 : 1 - (wink.t - b) / LEN[2];
    if (!wink.did && wink.t >= a) {
      wink.did = true;
      seenBlink = true;
      after();
      for (const f of wink.acts.splice(0)) f();
    } else if (wink.did && wink.acts.length) for (const f of wink.acts.splice(0)) f();
    if (l <= 0) {
      wink = null;
      l = 0;
    }
    l = clamp(l);
  }
  return smooth(0, 1, l);
}
// what stays on the inside of your eyelids: the last thing you saw, the wrong way round
function after() {
  try {
    gx.filter = 'none';
    gx.drawImage(canvas, 0, 0, 96, 64);
    ghost.style.transition = 'none';
    ghost.style.opacity = 0.5;
    requestAnimationFrame(() => {
      ghost.style.transition = 'opacity 1.4s';
      ghost.style.opacity = 0;
    });
  } catch {}
}
const draw_ = (v) => {
  if ((lid === v && lids.style.visibility) || (Math.abs(v - lid) < 0.0005 && v !== 0 && v !== 1)) return;
  lid = v;
  const o = 1 - v;
  up.style.transform = `translate3d(0,${-o * 100}%,0)`;
  dn.style.transform = `translate3d(0,${o * 100}%,0)`;
  lids.style.visibility = v > 0.002 ? 'visible' : 'hidden';
};

/* scrolling: each stop is a stretch of page, and your eyes close as you come to the end of it */
const where = () => {
  if (pin != null) return Math.floor(pin) + 0.4;
  const y = scrollY;
  let i = 0;
  while (i < N - 1 && y >= tops[i + 1]) i++;
  const len = (tops[i + 1] ?? tops[i] + innerHeight * 1.4) - tops[i];
  return i + clamp((y - tops[i]) / len, 0, 0.999);
};
function scrolled() {
  const want = Math.min(N - 1, Math.floor(where() + 0.045));
  readSheet(sheets.get(parts[want]), scrollY - tops[want]);
  if (want !== shown) {
    if (still) {
      set(want);
      return;
    }
    const go = () => {
      const k = Math.min(N - 1, Math.floor(where() + 0.045));
      if (k === shown) return;
      if (k === 2) calm_();
      if (visited.has(k)) times[k]++;
      visited.add(k);
      caught = 0;
      seenBlink = true;
      set(k);
    };
    if (!wink || (wink.did && !wink.acts.length)) blink(go, 0.055);
  }
}
const visited = new Set([0]);

let dirty = 3;

/* buttons */
const act = (fn, stay) => {
  if (still || pin != null) {
    fn();
    if (still) paintOnce();
  } else blink(fn, stay);
};
for (const b of $$('[data-blink]')) b.addEventListener('click', () => act(() => again()));
for (const b of $$('[data-lights]'))
  b.addEventListener('click', () => {
    const to = brightTo ? 0 : 1;
    for (const c of $$('[data-lights]')) {
      c.setAttribute('aria-pressed', !!to);
      c.textContent = to ? 'Lights off' : 'Lights on';
    }
    brightTo = to;
    if (!to) times[shown]++;
    caught = 0;
    set(shown);
    if (to) seenBlink = true;
    if (still) paintOnce();
  });
const boom = $('[data-boom]') ?? document.createElement('button'), // without an app there is none on the page
  calm_ = () => {
    boomed = null;
    boom.textContent = 'Let it go off';
  };
boom.addEventListener('click', () =>
  act(() => {
    if (!wordsOn() || shown !== 2) return;
    boomed ? calm_() : ((boomed = mixed((bangs++ % 3) + 1)), (boom.textContent = 'Put it all back'));
    times[2]++;
    set(2);
    flash = boomed ? 1 : 0;
    if (boomed) {
      hears?.(2, 99, 'boom');
      if (heard) heard.textContent = '[a bang]';
    }
  }, 0.5),
);
let flash = 0;
apps.onFrame(() => {
  calm_();
  times[2] = 0;
  if (shown !== 2) return;
  act(() => {
    if (shown !== 2) return;
    set(2);
  }, 0.05);
});
effectsButton(
  $('[data-sound]'),
  () => import('./sound.js'),
  (s) => (on) => {
    s.set(on);
    hears = on ? s.hear : null;
    if (on) s.hear(shown, times[shown], '');
  },
  true,
);
// Each label has fixed coordinates. Restore its stretch of scroll space
// even when the same button would fit at the old scroll offset.
function readPart(i, target) {
  const span = tops[i + 1] - tops[i] || 0;
  const sheet = sheets.get(parts[i]);
  const offset = sheet ? sheetFocus(sheet, target) : span * 0.3;
  scrollTo({ top: tops[i] + offset, behavior: 'instant' });
  readSheet(sheet, offset);
}
addEventListener('focusin', (e) => {
  const p = e.target.closest?.('.part');
  if (!p || pin != null) return;
  const i = parts.indexOf(p);
  if (i >= 0 && (i !== shown || sheets.has(p))) readPart(i, e.target);
});
addEventListener('hashchange', () => jump());
const jump = () => {
  const i = parts.findIndex((p) => p.id && '#' + p.id === location.hash);
  if (i > 0) readPart(i);
};
const name = document.title;
document.addEventListener('visibilitychange', () => {
  before = performance.now();
  if (still || pin != null || !running) return;
  if (document.hidden) {
    cancelAnimationFrame(raf);
    document.title = 'Come back';
    if (!brightTo) {
      caught = 1;
      times[shown]++;
      set(shown);
    }
  } else {
    document.title = name;
    raf = requestAnimationFrame(frame);
    if (caught)
      setTimeout(
        () =>
          blink(() => {
            caught = 0;
            set(shown);
          }),
        1500,
      );
  }
});

/* every frame */
let t = 0,
  before = 0,
  slow = 0,
  dip = 0,
  nextDip = 5;
function light(dt) {
  // brightness only: nothing here moves anything
  bright += (brightTo - bright) * (still ? 1 : Math.min(1, dt * 7));
  nextDip -= dt;
  if (nextDip < 0 && !still) {
    dip = 1;
    nextDip = 6 + Math.random() * 11;
  }
  dip = Math.max(0, dip - dt * 1.6);
  const wob = still
      ? 1
      : 1 -
        0.05 * (0.5 + 0.5 * Math.sin(t * 7.3) * Math.sin(t * 3.1)) -
        0.32 * smooth(0, 0.5, dip) * smooth(1, 0.5, dip),
    sp = still ? 1 : 0.82 + 0.1 * Math.sin(t * 13) + 0.08 * Math.sin(t * 21 + 1);
  const b = bright,
    off = 1 - b;
  glowL.intensity = mix(mood.spark ? 5.4 * sp : mood.lamp ? mood.lamp[4] * wob : 0, tall ? 62 : 52, b);
  wash.intensity = mood.wash ? mood.wash[4] * (mood.spark ? sp : wob) * off : 0;
  far_.intensity = mood.far * mix(1, 0.6, b);
  moon.intensity = mood.moon * off;
  fill.intensity = mix(mood.fill, 1.15, b);
  const g = mood.lamp ? wob * mix(3.4, 1.5, b) : 0.02;
  M.shade.color.setRGB(g, g * 0.92, g * 0.85);
  M.spark.color.setRGB(14 * sp, 9 * sp, 4.6 * sp);
  M.pane.color.setRGB(...mood.pane.map((v) => v * mix(1, 0.8, b)));
  const l = look.lens;
  l.fog = [...mood.fog.slice(0, 3).map((v) => mix(v, 0.3, b)), mix(mood.fog[3], 0.004, b)];
  l.low = mood.low.map((v) => mix(v, 1, b));
  l.exposure = mix(mood.exposure, 1, b);
  l.vignette = mix(1.15, 0.45, b);
  l.sat = mix(1.1, 1, b);
  l.haze = still ? 0 : flash * 0.32;
  l.focus = D - 0.2;
}
function shoot() {
  const f = frameOf(shown),
    calm = still ? 0 : 1,
    ex = eyeX(shown) + 0.012 * calm * Math.sin(t * 0.7),
    ey = EYE + 0.014 * calm * Math.sin(t * 1.15),
    n = 0.1 / D;
  cam.position.set(ex, ey, D);
  cam.rotation.set(0, 0, 0);
  cam.updateMatrixWorld();
  cam.projectionMatrix.makePerspective(
    (f.x - ex) * n,
    (f.x + f.w - ex) * n,
    (f.y + f.h - ey) * n,
    (f.y - ey) * n,
    0.1,
    40,
  );
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
}
function tick(dt, blind) {
  t += dt;
  look.time = t;
  flash = Math.max(0, flash - dt * 1.6);
  scrolled();
  draw_(eyes(dt));
  if (blind) return;
  light(dt);
  shoot(dt);
  if (lid > 0.995 && !dirty) return;
  if (soft && !still && !dirty && Math.abs(bright - brightTo) < 0.01 && t - drawn < 0.12) return;
  drawn = t;
  scene.updateMatrixWorld();
  look.render(scene, cam);
  if (dirty) dirty--;
}
let drawn = -1;
const paintOnce = () => {
  dirty = 2;
  tick(0.016);
};
function adapt(raw) {
  if (still || document.hidden || raw > 1.5 || window.loading?.walking || (soft && !dirty)) return;
  raw > 1 / 38 ? (slow += Math.min(raw, 0.4)) : (slow = Math.max(0, slow - raw * 0.5));
  if (slow > 1.6 && look.scale > 0.4) {
    slow = -1;
    look.scale = Math.max(0.4, look.scale * 0.8);
    if (look.scale < 0.7) look.samples = Math.min(2, look.samples);
    look.size(W, H, Math.min(devicePixelRatio, small ? 2 : 1.75));
    dirty = 2;
  }
}
let running = false,
  raf = 0;
function frame(now) {
  const raw = Math.max(0, now - before) / 1000;
  before = now;
  if (!document.hidden) {
    adapt(raw); // before the picture: a new size empties the canvas
    tick(Math.min(0.05, Math.max(0, raw)));
  }
  if (!document.hidden) raf = requestAnimationFrame(frame);
}

const warm = async () => {
  shoot();
  light(0);
  scene.updateMatrixWorld();
  if (gl.getExtension('KHR_parallel_shader_compile')) await look.warm(scene, cam);
};
const reveal = () => {
  root.classList.remove('developing');
  root.classList.add('drawn');
  if (pin == null) {
    const later = (fn) => whenIdle(fn, { timeout: 1200, fallback: 90 });
    later(() => {
      furniture(1);
      later(() => furniture(2));
    });
  }
};
const restoreReading = bookmark('.part');
root.classList.add('lit', 'developing');
await document.fonts?.ready;
plan();
restoreReading((i) => readPart(i));
const at = (v) => {
  const k = clamp(Math.floor(v), 0, N - 1);
  caught = 0;
  times[k] = Math.round((v - Math.floor(v)) * 10);
  set(k);
};

addEventListener('resize', () => {
  if (canvas.clientWidth === W && canvas.clientHeight === H) return;
  if (!plan()) return;
  set(Math.max(0, shown));
  shoot(0);
  light(0);
  scene.updateMatrixWorld();
  look.render(scene, cam);
});
window.world = {
  run(n) {
    for (let i = 0; i < n; i++) tick(0.05, true);
    dirty = 2;
    tick(0.016);
  },
  get k() {
    return shown;
  },
  times,
  blink,
  set,
  get lid() {
    return lid;
  },
  catch() {
    caught = 1;
    set(shown);
  },
  look,
  things,
};
if (pin != null) {
  at(pin);
  await warm();
  const go = (v) => {
    pin = v;
    at(v);
    scrollTo({ top: tops[Math.floor(v)] + 4, behavior: 'instant' });
    if (q.has('lights')) {
      brightTo = 1;
      set(shown);
      bright = 1;
    }
    for (let i = 0; i < 6; i++) tick(0.05, true);

    dirty = 2;
    tick(0.016);
    reveal();
    return [look.tris, look.calls];
  };
  window.photograph = go;
  console.info('tris', ...go(pin));
  document.title += ' ready';
} else {
  shown = -1;
  const k = reduced ? Math.floor(where() + 0.045) : Math.floor(where());
  visited.add(k);
  set(k);
  if (location.hash) jump();
  await warm();
  tick(0.016);
  reveal();
  if (still) {
    let raf = 0;
    const later = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        dirty = 2;
        tick(0.016);
      });
    };
    addEventListener('scroll', later, { passive: true });
    addEventListener('resize', later);
  } else {
    before = performance.now();
    running = true;
    if (!document.hidden) raf = requestAnimationFrame(frame);
    let next = 1;
    function rip() {
      if (next >= N) return;
      torn(next++);
      if (next < N) setTimeout(() => whenIdle(rip), 350);
    }
    setTimeout(() => whenIdle(rip), 350);
  }
}
