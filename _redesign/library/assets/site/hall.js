// The building: walnut, brass, glass and a floor polished by a hundred years of slippers.
import * as T from './kit/three.min.js';
import { V, at, join, paint, box, ball, can, ring, turn, pipe, blob, geo } from './kit/geo.js';
import { rng, smin, egg, TAU } from './kit/shape.js';
import {
  hall,
  U,
  BAY,
  WIDE,
  ROWS,
  RH,
  Y0,
  Y1,
  UP0,
  UPROWS,
  UP1,
  TOP,
  TALL,
  YT,
  XE,
  TX,
  TZ,
  TR,
  TROWS,
  TTOP,
  NOISE,
} from './light.js';
import { WALLS } from './pics.js';

export const FIRST = -7,
  DOOR = 9; // bays of the north wall

const WOOD = '#4b2412',
  DARK = '#2c140a',
  BRASS = '#d79a45',
  p = (g, c, rough = 0.5, metal = 0, kind = 0) => paint(g, c, rough, metal, kind); // kind: 0 grain runs across, 1 grain runs up, 2 it glows, 3 plain
const slab = (w, h, d, x, y, z, c = WOOD, r = 0.42, k = 0, m = 0, e = 0.012) =>
  p(at(box(w, h, d, e, 1), x + w / 2, y + h / 2, z + d / 2), c, r, m, k);
export const solid = (o = {}) =>
  hall({
    colours: true,
    mode: o.mode,
    key: 'solid' + (o.key || ''),
    vhead: 'attribute vec3 aM;varying vec3 vM;' + (o.vhead || ''),
    vert: 'vM=aM;' + (o.vert || ''),
    uniforms: o.uniforms,
    side: o.side,
    fhead: 'varying vec3 vM;' + (o.fhead || ''),
    frag: `r=vM.x;m=vM.y;float k=vM.z;if(m<.5&&k<1.5){vec3 q=k<.5?vec3(W.x*1.6,W.y*30.,W.z*30.):vec3(W.x*30.,W.y*1.6,W.z*30.);float g=vn(q)*.6+vn(q*vec3(2.3))*.4;c*=.62+.72*g;r=clamp(r+.18*(g-.5),.2,.9);}else if(m>.5){float g=vn(W*vec3(30.,30.,30.));c*=.75+.35*g;r=clamp(r+.2*(g-.5),.12,.7);}if(k>1.5&&k<2.5){e=c*9.*uDim;}${o.frag || ''}`,
  });

function side(low = true, high = true, cut = 0, foot = Y0) {
  // one bay of the wall, from x = 0 to BAY, facing +z
  const L = [],
    w = BAY; // plinth with its drawers
  if (low && !cut) {
    L.push(
      slab(w, 0.5, 0.5, 0, 0, -0.28, DARK, 0.4),
      slab(w, 0.035, 0.56, 0, 0.5, -0.28, WOOD, 0.3),
      slab(w, 0.07, 0.54, 0, 0, -0.28, DARK),
    );
    for (let i = 0; i < 3; i++) {
      const x = 0.1 + (i * (w - 0.2)) / 3;
      L.push(
        slab((w - 0.2) / 3 - 0.05, 0.33, 0.02, x + 0.025, 0.11, 0.215, WOOD, 0.36),
        slab((w - 0.2) / 3 - 0.13, 0.25, 0.014, x + 0.065, 0.15, 0.23, '#5b2c16', 0.33),
        p(at(ball(0.018, 10, 8), x + (w - 0.2) / 6, 0.24, 0.262), BRASS, 0.24, 1, 3),
        slab(0.13, 0.05, 0.008, x + (w - 0.2) / 6 - 0.065, 0.305, 0.243, BRASS, 0.3, 3, 1, 0),
      );
    }
  }
  for (const [y0, n] of [
    [Y0, ROWS],
    [UP0, UPROWS],
  ]) {
    if (y0 === Y0 ? !low : !high) continue;
    const c0 = y0 === Y0 ? cut : 0,
      f0 = y0 === Y0 ? foot : y0;
    for (let i = c0; i <= n; i++)
      L.push(slab(w, 0.022, 0.25, 0, y0 + i * RH - 0.022, -0.25, '#5a2c16', 0.38, 0, 0, 0));
    L.push(slab(w, (n - c0) * RH, 0.01, 0, y0 + c0 * RH, -0.26, '#120805', 0.8, 1, 0, 0));
    const H = y0 + n * RH - f0;
    L.push(
      slab(0.15, H, 0.3, -0.075, f0, -0.25, WOOD, 0.36, 1),
      slab(0.095, H - 0.1, 0.022, -0.0475, f0 + 0.05, 0.045, '#5e2f18', 0.34, 1),
      slab(0.05, H - 0.2, 0.014, -0.025, f0 + 0.1, 0.064, WOOD, 0.3, 1),
    );
    if (f0 > y0) L.push(slab(0.22, 0.05, 0.33, -0.11, f0 - 0.036, -0.25, '#5e2f18', 0.3, 0));
  }
  const cap = (y, k) => {
    L.push(
      slab(w, 0.07, 0.12, 0, y, -0.05, WOOD, 0.34),
      slab(w, 0.05, 0.2, 0, y + 0.07, -0.05, '#5e2f18', 0.32),
      slab(0.2, 0.16, 0.1, -0.1, y - 0.1, 0.03, '#5e2f18', 0.33, 1),
    );
  };
  if (!high) return L;
  cap(Y1, 0);
  cap(UP1, 1);
  L.push(
    slab(w, 0.12, 0.34, 0, UP1 + 0.12, -0.05, WOOD, 0.3),
    slab(w, 0.16, 0.5, 0, UP1 + 0.24, -0.05, '#5e2f18', 0.32),
  );
  // the gallery floor, on brackets, with a brass rail
  const g = Y1 + 0.2;
  L.push(
    slab(w, 0.06, 1.3, 0, g, -0.1, DARK, 0.4),
    slab(w, 0.16, 0.07, 0, g - 0.03, 1.13, '#5e2f18', 0.3),
    slab(w, 0.03, 0.1, 0, g + 0.13, 1.12, WOOD, 0.28),
    slab(w, 0.02, 0.02, 0, g + 0.02, 1.205, BRASS, 0.25, 3, 1, 0),
  );
  {
    const s = [];
    for (let i = 0; i <= 8; i++) {
      const a = ((i / 8) * Math.PI) / 2;
      s.push([0.1 + Math.sin(a) * 0.9 * 0.0 + (1 - Math.cos(a)) * 0.95, g - 0.62 + Math.sin(a) * 0.6]);
    }
    L.push(
      p(
        pipe(
          s.map((q) => V(0, q[1], q[0])),
          (t) => 0.05 - 0.015 * t,
          6,
          14,
        ),
        '#5e2f18',
        0.35,
        0,
        1,
      ),
    );
  }
  for (let i = 0; i < 12; i++)
    L.push(
      p(
        at(
          turn(
            [
              [0.016, 0],
              [0.016, 0.05],
              [0.007, 0.1],
              [0.012, 0.3],
              [0.017, 0.42],
              [0.012, 0.54],
              [0.007, 0.74],
              [0.016, 0.8],
              [0.016, 0.84],
            ],
            7,
          ),
          ((i + 0.5) * w) / 12,
          g + 0.16,
          1.16,
        ),
        BRASS,
        0.26,
        1,
        3,
      ),
    );
  L.push(p(at(box(w, 0.05, 0.09, 0.02, 1), w / 2, g + 1.03, 1.16), '#5e2f18', 0.22, 0, 0));
  L.push(
    p(at(ball(0.07, 14, 10), 0, g + 1.13, 1.16), BRASS, 0.2, 1, 3),
    slab(0.07, 0.95, 0.07, -0.035, g + 0.1, 1.125, WOOD, 0.3, 1),
  );
  // two lamps on swan necks
  for (const [y, z0] of [
    [Y1 + 0.3, 1.2],
    [TOP - 0.02, 0.45],
  ]) {
    const Y = y < 8 ? Y1 + 0.03 : UP1 + 0.12,
      c = w / 2;
    L.push(
      p(
        pipe(
          [
            V(c, y, z0 - 0.03),
            V(c, y + 0.05, z0 + 0.13),
            V(c, y - 0.06, z0 + 0.2 - (z0 > 1 ? 0.1 : -0.25)),
            V(c, Y + 0.16, 0.97),
          ],
          0.012,
          7,
          22,
        ),
        BRASS,
        0.22,
        1,
        3,
      ),
      p(at(can(0.035, 0.035, 0.06, 12), c, Y + 0.14, 0.96), BRASS, 0.22, 1, 3),
    );
    const s = turn(
      [
        [0.03, 0.13],
        [0.05, 0.11],
        [0.1, 0.05],
        [0.135, -0.03],
        [0.128, -0.03],
        [0.094, 0.04],
        [0.03, 0.1],
      ],
      24,
    );
    L.push(
      p(at(s, c, Y, 0.95, 0.38), BRASS, 0.2, 1, 3),
      p(at(ball(0.045, 14, 10), c, Y + 0.0, 0.94), '#ffb765', 0.5, 0, 2),
    );
  }
  return L;
}
// a shelf board as cheap as it can be and still catch the light along its front edge
function plank(w, x, y, z = 0, d = 0.25, h = 0.022, b = 0.006, c = '#5a2c16') {
  const P = [],
    N = [],
    I = [],
    q = (a, n) => {
      const k = P.length / 3;
      for (const v of a) {
        P.push(...v);
        N.push(...n);
      }
      I.push(k, k + 1, k + 2, k, k + 2, k + 3);
    },
    x1 = x + w,
    y1 = y + h,
    k = Math.SQRT1_2;
  q(
    [
      [x, y + b, z],
      [x1, y + b, z],
      [x1, y1 - b, z],
      [x, y1 - b, z],
    ],
    [0, 0, 1],
  );
  q(
    [
      [x, y1 - b, z],
      [x1, y1 - b, z],
      [x1, y1, z - b],
      [x, y1, z - b],
    ],
    [0, k, k],
  );
  q(
    [
      [x, y, z - b],
      [x1, y, z - b],
      [x1, y + b, z],
      [x, y + b, z],
    ],
    [0, -k, k],
  );
  q(
    [
      [x, y1, z - b],
      [x1, y1, z - b],
      [x1, y1, z - d],
      [x, y1, z - d],
    ],
    [0, 1, 0],
  );
  q(
    [
      [x, y, z - d],
      [x1, y, z - d],
      [x1, y, z - b],
      [x, y, z - b],
    ],
    [0, -1, 0],
  );
  return p(geo(P, N, I), c, 0.36, 0, 0);
}
// one bay of a wall with no gallery: shelves from the plinth to the cornice, or some of them
function tall({
  from = 0,
  to = TALL,
  plinth = from === 0,
  crown = to === TALL,
  lamp = crown,
  post = true,
} = {}) {
  const L = [],
    w = BAY,
    y0 = Y0 + from * RH,
    y1 = Y0 + to * RH,
    H = y1 - y0;
  for (let i = from; i <= to; i++) L.push(plank(w, 0, Y0 + i * RH - 0.022));
  L.push(p(new T.PlaneGeometry(w, H).translate(w / 2, y0 + H / 2, -0.25), '#1a0b05', 0.85, 0, 1));
  if (post) {
    const f = from ? y0 : Y0;
    L.push(
      slab(0.15, H, 0.3, -0.075, f, -0.25, WOOD, 0.36, 1),
      slab(0.095, H - 0.1, 0.022, -0.0475, f + 0.05, 0.045, '#5e2f18', 0.34, 1),
      slab(0.05, H - 0.2, 0.014, -0.025, f + 0.1, 0.064, WOOD, 0.3, 1),
    );
  }
  if (plinth) {
    L.push(
      slab(w, 0.5, 0.5, 0, 0, -0.28, DARK, 0.4),
      slab(w, 0.035, 0.56, 0, 0.5, -0.28, WOOD, 0.3),
      slab(w, 0.07, 0.54, 0, 0, -0.28, DARK),
    );
    for (let i = 0; i < 3; i++) {
      const x = 0.1 + (i * (w - 0.2)) / 3;
      L.push(
        slab((w - 0.2) / 3 - 0.05, 0.33, 0.02, x + 0.025, 0.11, 0.215, WOOD, 0.36),
        slab((w - 0.2) / 3 - 0.13, 0.25, 0.014, x + 0.065, 0.15, 0.23, '#5b2c16', 0.33),
        p(at(ball(0.018, 10, 8), x + (w - 0.2) / 6, 0.24, 0.262), BRASS, 0.24, 1, 3),
      );
    }
  }
  if (crown)
    L.push(
      slab(w, 0.07, 0.12, 0, y1, -0.05, WOOD, 0.34),
      slab(w, 0.05, 0.2, 0, y1 + 0.07, -0.05, '#5e2f18', 0.32),
      slab(0.2, 0.16, 0.1, -0.1, y1 - 0.1, 0.03, '#5e2f18', 0.33, 1),
      slab(w, 0.12, 0.34, 0, y1 + 0.12, -0.05, WOOD, 0.3),
      slab(w, 0.3, 0.5, 0, y1 + 0.24, -0.05, '#5e2f18', 0.32),
    );
  if (lamp) {
    const c = w / 2,
      Y = YT + 0.06;
    L.push(
      p(
        pipe(
          [V(c, y1 + 0.4, 0.42), V(c, y1 + 0.48, 0.6), V(c, y1 + 0.38, 0.86), V(c, Y + 0.16, 0.97)],
          0.012,
          7,
          22,
        ),
        BRASS,
        0.22,
        1,
        3,
      ),
      p(at(can(0.035, 0.035, 0.06, 12), c, Y + 0.14, 0.96), BRASS, 0.22, 1, 3),
    );
    const s = turn(
      [
        [0.03, 0.13],
        [0.05, 0.11],
        [0.1, 0.05],
        [0.135, -0.03],
        [0.128, -0.03],
        [0.094, 0.04],
        [0.03, 0.1],
      ],
      24,
    );
    L.push(
      p(at(s, c, Y, 0.95, 0.38), BRASS, 0.2, 1, 3),
      p(at(ball(0.045, 14, 10), c, Y, 0.94), '#ffb765', 0.5, 0, 2),
    );
  }
  return L;
}
// a ladder as tall as you like, leaning on its rail
function ladder(h, run, rail) {
  const d = [],
    x0 = 0.26,
    a = Math.atan(run / h),
    len = Math.hypot(run, h);
  for (const x of [-x0, x0])
    d.push(
      p(at(box(0.05, len, 0.075, 0.012, 1), x, h / 2 - 0.02, 0.2 + run / 2, -a), '#6a3418', 0.3, 0, 1),
      p(at(can(0.07, 0.07, 0.035, 20), x, 0.07, run + 0.21, 0, 0, Math.PI / 2), '#17100c', 0.5, 0, 3),
      p(at(can(0.02, 0.02, 0.06, 10), x, 0.07, run + 0.21, 0, 0, Math.PI / 2), BRASS, 0.2, 1, 3),
      p(
        pipe(
          [
            V(x, rail + 0.03, 0.2 + run * (1 - rail / h) + 0.04),
            V(x, rail + 0.12, 0.2),
            V(x, rail + 0.02, 0.15),
          ],
          0.012,
          6,
          10,
        ),
        BRASS,
        0.2,
        1,
        3,
      ),
    );
  for (let i = 1; i < h / 0.305; i++) {
    const y = i * 0.305;
    d.push(p(at(box(x0 * 2, 0.03, 0.085, 0.008, 1), 0, y, 0.2 + run * (1 - y / h)), '#5a2b15', 0.28, 0, 0));
  }
  return join(d);
}
/* an archway through the shelves, and the long aisle behind it. The aisle runs straight away from where you first stand, and it is worked out in the glass of the doorway: walls of books, a barrel vault, green lamps, a window at the far end */
function aisle(k, mat) {
  const G = new T.Group(),
    c = BAY / 2,
    H = Y0 + 9 * RH - 0.022,
    R = 0.88,
    S = 2.2,
    yaw = Math.atan2((k + 0.5) * BAY, 11.6),
    L = [];
  G.position.x = k * BAY;
  const arc = [];
  for (let i = 0; i <= 24; i++) {
    const a = Math.PI * (i / 24);
    arc.push(V(c - Math.cos(a) * (R + 0.05), S + Math.sin(a) * (R + 0.05), 0.11));
  }
  L.push(
    p(
      pipe([V(c - R - 0.05, 0.3, 0.11), ...arc, V(c + R + 0.05, 0.3, 0.11)], 0.05, 8, 90),
      '#6b3519',
      0.3,
      0,
      1,
    ),
  );
  for (const s of [-1, 1])
    L.push(
      slab(0.2, 0.34, 0.2, c + s * (R + 0.06) - 0.1, 0, 0.02, '#5e2f18', 0.32, 1),
      slab(0.17, 0.1, 0.17, c + s * (R + 0.05) - 0.085, S - 0.05, 0.03, '#6b3519', 0.3, 0),
    );
  L.push(
    p(at(box(0.17, 0.26, 0.16, 0.02, 1), c, S + R + 0.06, 0.11), '#7a4120', 0.3, 0, 1),
    slab(BAY - 0.15, 0.06, 0.2, 0.075, H - 0.06, 0, '#5e2f18', 0.3),
  );
  G.add(new T.Mesh(join(L), mat));
  const f = (v) => v.toFixed(4),
    g = new T.PlaneGeometry(BAY - 0.15, H).translate(c, H / 2, 0.07);
  G.add(
    new T.Mesh(
      g,
      hall({
        key: 'aisle',
        uniforms: { uAx: { value: new T.Vector4((k + 0.5) * BAY, Math.cos(yaw), Math.sin(yaw), k * 7.3) } },
        fhead: `uniform vec4 uAx;
const vec3 GL=vec3(.02,.34,.12);
vec3 lit(vec3 P,vec3 n,vec3 d,float r){float j=floor((P.z-.4)/3.2+.5);vec3 s=vec3(0.);for(float i=-1.;i<1.5;i++){vec3 l=vec3(0.,2.5,2.0+(j+i-.5)*3.2+.0)-P;if(l.z+P.z<1.)continue;float q=dot(l,l);vec3 u=l/sqrt(q);float dn=smoothstep(-.1,.55,u.y);float nl=max(dot(n,u),0.);vec3 h=normalize(u-d+vec3(1e-3,2e-3,0.));s+=vec3(1.,.6,.27)*(nl*(.1+dn)+pow(max(dot(n,h),0.),60.)*r*3.)/(.35+q*.55);}return s*2.6*uDim+vec3(.02,.013,.01);}
vec3 bookish(float z,float y,float px){float sh=.31,row=floor(y/sh),fy=fract(y/sh)*sh,bw=.043,id=floor(z/bw+h1(row*3.7+uAx.w)*9.),fz=fract(z/bw+h1(row*3.7+uAx.w)*9.),h=h2(vec2(id,row+uAx.w)),k=h2(vec2(id+7.,row));vec3 c=k<.2?vec3(.13,.028,.014):k<.4?vec3(.045,.07,.042):k<.58?vec3(.04,.06,.1):k<.78?vec3(.21,.11,.04):k<.9?vec3(.32,.24,.13):vec3(.09,.03,.035);c*=.7+.7*h;float fa=smoothstep(.9,.25,px/bw);c*=mix(.8,smoothstep(0.,.22,min(fz,1.-fz)),fa);float g=smoothstep(.007+px,.003,abs(fy-.045))+smoothstep(.007+px,.003,abs(fy-.17));c=mix(c,vec3(.5,.3,.09),min(g,1.)*fa*.6);float top=.2+.06*h;c*=mix(.8,1.-smoothstep(top-.004,top+.004+px,fy)*.92,smoothstep(.2,.06,px));c=mix(c,vec3(.12,.05,.022),smoothstep(sh-.026-px,sh-.022,fy));return c;}
`,
        frag: `float x=W.x-uAx.x,y=W.y;vec3 D=-V;D.z=-D.z;float in1=y<${f(S)}?${f(R)}-abs(x):${f(R)}-length(vec2(x,y-${f(S)}));
if(in1<0.){vec2 b=vec2(min(${f(BAY / 2 - 0.075)}-abs(x),1.),${f(H)}-y);float g=vn(vec3(W.x*30.,W.y*1.6,1.))*.6+vn(vec3(W.x*70.,W.y*4.,1.))*.4,ed=min(min(b.x,b.y),-in1);c=vec3(.085,.03,.012)*(.6+.75*g);r=.38;float mo=smoothstep(.012,.0,abs(ed-.07));c*=1.+mo*.8;c*=mix(.55,1.,smoothstep(0.,.06,-in1));}
else{r=1.;rf=0.;float t0=.42/max(D.z,.02),tx=(${f(R)}*sign(D.x)-x)/(abs(D.x)<1e-4?1e-4:D.x),ty=D.y<0.?-y/D.y:1e3;vec3 col;vec3 q=vec3(x,y,0.);float yy=y-${f(S)},A2=dot(D.xy,D.xy),B2=x*D.x+yy*D.y,C2=x*x+yy*yy-${f(R * R)},ta=A2>1e-6?(-B2+sqrt(max(B2*B2-A2*C2,0.)))/A2:1e3;float tr=(y+D.y*tx<${f(S)})?tx:ta;tr=min(tr,ty);
if(tr<t0){vec3 P=q+D*tr;bool fl=ty<=tr+1e-4;float g=vn(vec3(P.x*8.,P.y*3.,P.z*30.));col=(fl?vec3(.16,.07,.03):vec3(.12,.045,.018))*(.6+.7*g)*(vec3(1.,.58,.25)*(.16+P.z*1.1)*uDim+.02);}
else{vec3 P=q+D*t0;P=vec3(P.x*uAx.y,P.y,P.x*uAx.z);vec3 d=vec3(D.x*uAx.y-D.z*uAx.z,D.y,D.x*uAx.z+D.z*uAx.y);const float HW=1.28,VY=2.75,LEN=31.;if(abs(d.x)<4e-4)d.x=d.x<0.?-4e-4:4e-4;float a=(HW*sign(d.x)-P.x)/d.x,fl=d.y<0.?-P.y/d.y:1e3,en=d.z>1e-4?(LEN-P.z)/d.z:1e3;float Y2=P.y-VY,a2=dot(d.xy,d.xy),b2=P.x*d.x+Y2*d.y,c2=P.x*P.x+Y2*Y2-HW*HW,va=a2>1e-8?(-b2+sqrt(max(b2*b2-a2*c2,0.)))/a2:1e3;float wl=(P.y+d.y*a<VY)?a:va,t=min(min(wl,fl),en);vec3 H=P+d*t;float px=t*.0013+length(cameraPosition-W)*.0013;
if(t==en){vec2 w=vec2(H.x,H.y-1.05);float ar=w.y<1.6?.72-abs(w.x):.72-length(vec2(w.x,w.y-1.6));float mu=min(abs(abs(w.x)-.24),abs(fract(w.y*1.6)-.5)/1.6);col=vec3(.03,.014,.007);if(ar>0.&&w.y>0.)col=mix(vec3(.3,.42,.72),vec3(.75,.88,1.2),smoothstep(0.,2.4,w.y))*(1.5+uFlash*8.)*smoothstep(.01,.035,mu)*smoothstep(0.,.05,ar);}
else if(t==fl){float ru=smoothstep(.56,.54,abs(H.x));float g=vn(vec3(H.x*24.,H.z*2.,2.));vec3 b=vec3(.15,.062,.026)*(.6+.7*g);vec2 kk=abs(fract(vec2(H.x*1.8+.5,H.z*.9))-.5);float dm=kk.x+kk.y;vec3 rg=mix(vec3(.2,.016,.012),vec3(.4,.2,.05),smoothstep(.05,.02,abs(dm-.42))+smoothstep(.03,.01,abs(abs(H.x)-.47)));b=mix(b,rg,ru);col=b*lit(H,vec3(0.,1.,0.),d,.22*(1.-ru))*1.35;}
else if(H.y>=VY-.001){vec3 n=-vec3(H.x,H.y-VY,0.)/HW;float rb=smoothstep(.86,.9,abs(fract(H.z/3.2+.1)-.5)*2.);col=mix(vec3(.13,.055,.024),vec3(.24,.1,.04),rb)*(.75+.5*vn(H*vec3(5.,5.,2.)))*(lit(H,n,d,0.)*.75+vec3(.035,.018,.008)*uDim);}
else{vec3 n=vec3(-sign(H.x),0.,0.);float up=abs(fract(H.z/1.6)-.5)*1.6;vec3 b=H.y<.34||H.y>VY-.12?vec3(.13,.052,.022):bookish(H.z,H.y-.34,px);float ps=smoothstep(.72,.74,up);b=mix(b,vec3(.15,.06,.025)*(.8+.4*step(.76,up)),ps);col=b*lit(H,n,d,.12)*1.25;}
col=mix(col,vec3(.05,.025,.011)*uDim,1.-exp(-t*.028));
for(float j=8.;j>-.5;j--){float z=2.+(j+.5)*3.2-1.6,tj=(z-P.z)/d.z;if(tj<=0.||tj>t)continue;vec2 k=(P+d*tj).xy-vec2(0.,2.5);float s=length(k-vec2(0.,-.03));col+=vec3(1.,.55,.22)*uDim*(.028/(s*s+.05)+.006/(s+.2))*exp(-tj*.02);float hw=mix(.3,.1,clamp(k.y/.2,0.,1.)),sm=px*.7+.002;float in2=smoothstep(sm,-sm,abs(k.x)-hw)*smoothstep(-sm,sm,k.y+.0)*smoothstep(sm,-sm,k.y-.2);vec3 gs=GL*(.35+1.1*exp(-k.y*9.))*uDim*(1.+.8*exp(-(k.x+.08)*(k.x+.08)*144.))+vec3(.5,.4,.12)*smoothstep(.03,.0,k.y)*uDim;col=mix(col,gs,in2);col=mix(col,vec3(.12,.07,.02),smoothstep(sm+.006,.006,abs(k.x))*step(.2,k.y)*.8);col=mix(col,vec3(3.4,2.2,1.)*uDim,smoothstep(.13+sm,.13-sm,length(k*vec2(1.,2.6)+vec2(0.,.05)))*step(k.y,0.));}
}
if(!(col.r+col.g+col.b<60.))col=vec3(.3,.25,.2);c=vec3(0.);e=col*(1.+uFlash*.5);}`,
      }),
    ),
  );
  return G;
}
export function build(scene, plan) {
  const name = plan.name,
    out = {},
    mat = solid(),
    E = new T.Euler(),
    q = new T.Quaternion(),
    m = new T.Matrix4(),
    one = V(1, 1, 1),
    first = FIRST,
    n = XE / BAY - first;
  let L2 = null;
  const row = (geom, list, material, wall) => {
      const I = new T.InstancedMesh(geom, material, list.length);
      list.forEach((k, i) => I.setMatrixAt(i, m.makeTranslation(k * BAY, 0, 0).premultiply(WALLS[wall].m)));
      I.frustumCulled = false;
      scene.add(I);
      return I;
    },
    put = (geom, k, wall = 'N', material = mat) => {
      const o = new T.Mesh(geom, material);
      o.matrixAutoUpdate = false;
      o.matrix.makeTranslation(k * BAY, 0, 0).premultiply(WALLS[wall].m);
      scene.add(o);
      return o;
    },
    range = (a, b, not = []) =>
      Array.from({ length: b - a }, (_, i) => a + i).filter((k) => !not.includes(k));
  const odd = name.narrow ? [0, 1] : [-3, 2];
  row(join(side()), range(first, 4, odd), mat, 'N');
  for (const k of odd) {
    put(join(name.narrow ? side(true, true, 0, Y0 + 9 * RH) : side(true, true, 9)), k);
    if (!name.narrow) scene.add(aisle(k, mat));
  }
  /* what is not in the first picture is put up after it */
  out.rest = [
    () => {
      L2 = join(tall());
      row(L2, [4, 5, 6, 7, 8], mat, 'N');
      row(L2, range(-10, 7, [-9, -8]), mat, 'S');
    },
    () => {
      row(join(tall({ from: ROWS })), [-9, -8], mat, 'S');
      arch(scene, mat);
    },
    () => {
      const e = solid({ mode: 1 });
      row(L2, range(0, 6), e, 'E');
      const s = [];
      for (const z of [0, WIDE - 0.3])
        s.push(p(at(box(0.36, YT + 0.5, 0.3), XE + 0.1, (YT + 0.5) / 2, z + 0.15), WOOD, 0.36, 0, 1));
      scene.add(new T.Mesh(join(s), e));
    },
    () => shaft(scene, out),
    () => {
      put(join(tall({ from: ROWS })), DOOR);
      const G = (out.doorG = new T.Group()),
        d = new T.Mesh(join(tall({ to: ROWS, crown: false })), mat);
      G.position.set(DOOR * BAY + 0.02, 0, 0.06);
      d.position.set(-0.02, 0, -0.06);
      G.add(d);
      scene.add(G);
    },
    () => ladders(scene, out, mat),
  ];
  // what the lamps do to the dust
  {
    const n = 4 - first;
    const h = 5.4,
      w = 2.6,
      I = new T.InstancedMesh(
        new T.PlaneGeometry(w, h),
        new T.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
          uniforms: { ...U, uBeam: { value: name.narrow ? 0.05 : 0.12 } },
          vertexShader:
            'varying vec2 vT;varying vec3 vW;varying float vK;void main(){vT=uv;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vW=w.xyz;vK=instanceMatrix[3][2]>7.?1.:0.;gl_Position=projectionMatrix*viewMatrix*w;}',
          fragmentShader: `varying vec2 vT;varying vec3 vW;varying float vK;${NOISE}
uniform float uBeam;void main(){float y=(1.-vT.y)*${h.toFixed(1)},x=(vT.x-.5)*${w.toFixed(1)},hw=.13+.3*y,g=exp(-x*x/(hw*hw)*1.5)*exp(-y*.5)*smoothstep(0.,.12,y)*smoothstep(${h.toFixed(1)},${(h - 1.6).toFixed(1)},y)*smoothstep(1.3,1.,abs(x));g*=.65+.7*vn(vec3(vW.x*1.4+uT*.05,vW.y*1.1-uT*.07,uT*.05+vK*9.));gl_FragColor=vec4(vec3(1.,.58,.25)*g*uBeam*uDim,1.);}`,
        }),
        n,
      );
    for (let i = 0; i < n; i++)
      I.setMatrixAt(i, m.makeTranslation((first + i + 0.5) * BAY, Y1 - h / 2, 0.62));
    I.frustumCulled = false;
    I.renderOrder = 5;
    scene.add(I);
    out.beams = I;
  }
  // the floor
  {
    const G = new T.PlaneGeometry(XE - first * BAY, WIDE + 0.6)
      .rotateX(-Math.PI / 2)
      .translate((XE + first * BAY) / 2, 0, WIDE / 2);
    const f = new T.Mesh(
      G,
      hall({
        key: 'floor',
        frag: `vec2 q=W.xz*1.02;float s=.13;vec2 a=vec2(q.x+q.y,q.x-q.y)*.7071/s;float ix=floor(a.x),iy=floor(a.y),L=6.;float t=mod(ix-iy,L*2.);vec2 g;float id,al;if(t<L){float st=ix-t;g=vec2((a.x-st)/L,fract(a.y));id=h2(vec2(st,iy));al=a.x;}else{float st=iy-(L*2.-1.-t);g=vec2((a.y-st)/L,fract(a.x));id=h2(vec2(ix+91.,st));al=a.y;}
float gr=vn(vec3(al*.5+id*90.,(t<L?a.y:a.x)*9.,id*31.))*.6+vn(vec3(al*1.7+id*50.,(t<L?a.y:a.x)*24.,3.))*.4;c=mix(vec3(.17,.075,.032),vec3(.075,.03,.013),id)*(.55+.8*gr);float px=length(fwidth(a));float jo=min(min(g.x,1.-g.x)*L,min(g.y,1.-g.y));float e2=smoothstep(.0,.05+px*.5,jo);c*=mix(.35,1.,mix(e2,.92,smoothstep(.25,.9,px)));r=.2+.16*vn(W*vec3(1.3,1.,1.3))+.12*gr*(1.-smoothstep(.2,1.,px));N=normalize(N+vec3((id-.5)*.02,0.,(h1(id*9.)-.5)*.02));
float rug=smoothstep(1.62,1.6,abs(W.z-${(WIDE / 2).toFixed(2)}));if(rug>0.){float z=W.z-${(WIDE / 2).toFixed(2)},b=abs(z);vec2 k=vec2(W.x,z);float th=vn(vec3(k*160.,1.));vec2 u=abs(fract(k*vec2(.8333,.8333)+.5)-.5);float dm=u.x+u.y;vec3 cr=vec3(.17,.013,.011);cr=mix(cr,vec3(.026,.03,.075),smoothstep(.02,.0,abs(dm-.33)-.05));cr=mix(cr,vec3(.42,.2,.055),smoothstep(.012,.0,abs(dm-.42)-.008));cr=mix(cr,vec3(.42,.2,.055),smoothstep(.02,.01,length(u)-.05));cr=mix(cr,vec3(.026,.03,.075),step(1.3,b));cr=mix(cr,vec3(.42,.2,.055),smoothstep(.012,.0,abs(b-1.33)-.012)+smoothstep(.012,.0,abs(b-1.56)-.012));cr=mix(cr,vec3(.42,.2,.055),step(1.36,b)*step(b,1.53)*step(.5,fract(k.x*3.+step(1.445,b)*.5))*.5);c=cr*(.6+.7*th);r=.95;N=normalize(vec3((th-.5)*.5,1.,(vn(vec3(k*160.,7.))-.5)*.5));}`,
      }),
    );
    scene.add(f);
    out.floor = f;
    if (!name.narrow)
      f.material.fragmentShader = f.material.fragmentShader.replace(
        'N=normalize(N);vec3 d,s;',
        'float ax=abs(abs(W.x)-6.)-W.z*.12;e+=c*vec3(1.,.55,.23)*2.1*uDim*smoothstep(1.05,.55,ax)*exp(-W.z*.55)*step(0.,W.z);N=normalize(N);vec3 d,s;',
      );
  }
  // glass overhead, with the night and the rain on the far side of it
  {
    const R = WIDE / 2 + 0.02,
      G = new T.CylinderGeometry(R, R, XE - first * BAY, 60, 1, true, 0, Math.PI).rotateZ(Math.PI / 2);
    G.translate((XE + first * BAY) / 2, TOP, WIDE / 2);
    scene.add(
      new T.Mesh(
        G,
        new T.ShaderMaterial({
          side: T.DoubleSide,
          uniforms: U,
          vertexShader:
            'varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
          fragmentShader: `varying vec3 vW;uniform float uT,uFlash,uDim;float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1)),f.x),f.y);}
void main(){float th=atan(vW.y-${TOP.toFixed(3)},vW.z-${(WIDE / 2).toFixed(2)});vec2 q=vec2(vW.x,th*${(WIDE / 2).toFixed(2)});float d=length(vW-cameraPosition);vec3 D=normalize(vW-cameraPosition);float cl=vn(q*.16+uT*.03)*.6+vn(q*.4-uT*.05)*.4;vec3 c=mix(vec3(.012,.02,.045),vec3(.05,.075,.13),cl*cl);c+=vec3(.5,.62,.9)*uFlash*(.15+cl);float mo=max(dot(D,normalize(vec3(.62,.6,-.32))),0.);c+=vec3(.55,.66,.9)*(pow(mo,60.)*.35+pow(mo,9.)*.05);
float w=0.;for(int i=0;i<2;i++){float s=7.+float(i)*9.;vec2 k=q*vec2(s,.9+float(i)*.5);float col=floor(k.x),v=h2(vec2(col,3.+float(i)));k.y+=uT*(.7+v*1.7)*(q.y>${(((WIDE / 2) * Math.PI) / 2).toFixed(2)}?1.:-1.)+v*40.;float r=h2(vec2(col,floor(k.y)));float wig=.5+.2*sin(k.y*7.+v*20.);w+=smoothstep(.2,.02,abs(fract(k.x)-wig))*step(.62,r)*smoothstep(1.,.2,fract(k.y));}c+=vec3(.16,.2,.28)*w*(.22+uFlash)*exp(-d*.045);
vec2 g=abs(fract(q/vec2(.8,.98))-.5)*vec2(.8,.98);float px=length(fwidth(q));float bar=smoothstep(.02+px,.018,min(.4-g.x,.49-g.y));c=mix(c,vec3(.006,.007,.009)+vec3(.09,.045,.018)*.3*uDim,bar*exp(-px*2.));c=mix(c,vec3(.012,.016,.03),1.-exp(-d*.014));gl_FragColor=vec4(c,1.);}`,
        }),
      ),
    );
    const rib = new T.TorusGeometry(R - 0.05, 0.075, 8, 48, Math.PI),
      I = new T.InstancedMesh(p(rib, '#3a1c0e', 0.4, 0, 3), mat, n + 1);
    for (let i = 0; i <= n; i++)
      I.setMatrixAt(
        i,
        m.compose(V((first + i) * BAY, TOP, WIDE / 2), q.setFromEuler(E.set(0, Math.PI / 2, 0)), one),
      );
    I.frustumCulled = false;
    scene.add(I);
  }
  // a half moon of glass over each end
  for (const [X, s] of [
    [XE + 0.05, 1],
    [first * BAY, -1],
  ]) {
    const end = new T.Mesh(
      new T.PlaneGeometry(WIDE + 1, TOP + WIDE / 2 + 2)
        .rotateY((-Math.PI / 2) * s)
        .translate(X, (TOP + WIDE / 2 + 2) / 2 - 1, WIDE / 2),
      hall({
        key: 'end' + s,
        mode: s > 0 ? 1 : 0,
        frag: `vec2 q=vec2(W.z-${(WIDE / 2).toFixed(2)},W.y-${(TOP + 0.1).toFixed(2)});float l=length(q),a=atan(q.y,q.x);c=vec3(.14,.065,.03);r=.6;float sp=abs(fract(a/6.2832*16.)-.5)*l*.52,gl=step(l,6.1)*step(.12,q.y)*smoothstep(.09,.13,sp)*smoothstep(.07,.11,abs(l-3.4))*smoothstep(.06,.1,abs(l-1.5));e=mix(vec3(.16,.22,.36),vec3(.5,.62,.85),smoothstep(5.,0.,length(q-vec2(-1.2,1.4))))*gl*(1.6+uFlash*9.);`,
      }),
    );
    scene.add(end);
  }
  furnish(scene, out, mat, m, q, E, one, name);
  return out;
}
function ladders(scene, out, mat) {
  const rail = (y) =>
      new T.Mesh(join([p(at(can(0.018, 0.018, 1, 10), 0, 0, 0, 0, 0, Math.PI / 2), BRASS, 0.2, 1, 3)]), mat),
    a = rail(),
    b = rail();
  a.scale.x = 40.8;
  a.position.set(3.6, 9.32, WIDE - 0.2);
  b.scale.x = 14.3;
  b.position.set(16.85, 9.32, 0.2);
  const g = ladder(9.55, 1.75, 9.32);
  out.ladS = new T.Mesh(g, mat);
  out.ladS.rotation.y = Math.PI;
  out.ladS.position.z = WIDE;
  out.ladN = new T.Mesh(g, mat);
  scene.add(a, b, out.ladS, out.ladN);
}
// the way through the south wall into the tower
function arch(scene, mat) {
  const x0 = 16.8,
    x1 = 21.6,
    H = Y0 + ROWS * RH - 0.022,
    c = TX,
    R = 2.08,
    S = 3.86,
    sh = new T.Shape();
  sh.moveTo(x0 - 1.2, 0);
  sh.lineTo(x1 + 1.2, 0);
  sh.lineTo(x1 + 1.2, H);
  sh.lineTo(x0 - 1.2, H);
  sh.closePath();
  const h = new T.Path();
  h.moveTo(c - R, 0);
  h.lineTo(c - R, S);
  h.absarc(c, S, R, Math.PI, 0, true);
  h.lineTo(c + R, 0);
  h.closePath();
  sh.holes.push(h);
  const g = new T.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false, curveSegments: 40 }),
    g2 = g.clone().toNonIndexed ? g : g;
  g.translate(0, 0, WIDE + 0.32);
  const front = new T.Shape();
  front.moveTo(x0, 0);
  front.lineTo(x1, 0);
  front.lineTo(x1, H);
  front.lineTo(x0, H);
  front.closePath();
  front.holes.push(h);
  const f = new T.ExtrudeGeometry(front, { depth: 0.4, bevelEnabled: false, curveSegments: 40 });
  f.translate(0, 0, WIDE - 0.05);
  const L = [p(f, WOOD, 0.4, 0, 1)];
  const pts = [V(c - R - 0.06, 0.02, 0)];
  for (let i = 0; i <= 30; i++) {
    const a = (Math.PI * i) / 30;
    pts.push(V(c - Math.cos(a) * (R + 0.06), S + Math.sin(a) * (R + 0.06), 0));
  }
  pts.push(V(c + R + 0.06, 0.02, 0));
  for (const z of [WIDE - 0.07]) L.push(p(at(pipe(pts, 0.075, 8, 90), 0, 0, z), '#6b3519', 0.3, 0, 1));
  L.push(p(at(box(0.34, 0.5, 0.2, 0.03, 1), c, S + R + 0.12, WIDE - 0.1), '#7a4120', 0.3, 0, 1));
  for (const s of [-1, 1])
    L.push(
      p(at(box(0.34, 0.4, 0.22, 0.02, 1), c + s * (R + 0.08), 0.2, WIDE - 0.1), '#5e2f18', 0.32, 0, 1),
      p(at(box(0.3, 0.12, 0.2, 0.02, 1), c + s * (R + 0.06), S, WIDE - 0.1), '#6b3519', 0.3, 0, 0),
    );
  scene.add(new T.Mesh(join(L), mat));
  const b = [
    p(g, WOOD, 0.4, 0, 1),
    p(at(pipe(pts, 0.075, 8, 90), 0, 0, TZ - TR + 0.05), '#6b3519', 0.3, 0, 1),
  ];
  scene.add(new T.Mesh(join(b), solid({ mode: 2 })));
}
// the tower: four walls of shelves going up to a square of night
function shaft(scene, out) {
  const mat = solid({ mode: 2 }),
    m = new T.Matrix4(),
    G = (out.tower = new T.Group());
  scene.add(G);
  const seg = (from, to) => {
      const L = [];
      for (let k = 0; k < 3; k++)
        for (const g of tall({ from, to, plinth: from === 0, crown: false, post: false }))
          L.push(at(g, k * BAY));
      const y0 = from ? Y0 + from * RH : 0,
        H = Y0 + to * RH - y0;
      for (let k = 0; k < 4; k++)
        L.push(
          p(at(box(0.16, H, 0.34), k * BAY, y0 + H / 2, -0.1), WOOD, 0.36, 0, 1),
          p(at(box(0.07, H, 0.03), k * BAY, y0 + H / 2, 0.085), '#6b3519', 0.3, 0, 1),
        );
      return join(L);
    },
    A = seg(0, ROWS),
    B = seg(ROWS, TROWS);
  for (const k of ['T0', 'T1', 'T2', 'T3'])
    for (const g of k === 'T3' ? [B] : [A, B]) {
      const o = new T.Mesh(g, mat);
      o.matrixAutoUpdate = false;
      o.matrix.copy(WALLS[k].m);
      G.add(o);
    }
  {
    const s = [
        p(pipe([V(0, -0.16, 0.08), V(0, -0.2, 0.3), V(0, -0.06, 0.42)], 0.014, 6, 10), BRASS, 0.25, 1, 3),
        p(
          at(
            turn(
              [
                [0.05, -0.04],
                [0.06, -0.02],
                [0.03, 0.0],
              ],
              14,
            ),
            0,
            0,
            0.43,
          ),
          BRASS,
          0.25,
          1,
          3,
        ),
        p(at(ball(0.075, 16, 12), 0, 0.06, 0.43), '#ffc073', 0.5, 0, 2),
        p(at(can(0.05, 0.05, 0.03, 14), 0, -0.16, 0.09, Math.PI / 2), BRASS, 0.3, 1, 3),
      ],
      g = join(s),
      L = [];
    for (const k of ['T0', 'T1', 'T2', 'T3'])
      for (let j = 0; j < 7; j++)
        for (const x of [BAY, BAY * 2])
          if (!(k === 'T3' && j < 1) && !(k === 'T0' && (j === 1 || j === 2))) L.push([k, x, 2.9 + j * 3.6]);
    const I = new T.InstancedMesh(g, mat, L.length);
    L.forEach(([k, x, y], i) => I.setMatrixAt(i, m.makeTranslation(x, y, 0).premultiply(WALLS[k].m)));
    I.frustumCulled = false;
    G.add(I);
  }
  const f = new T.Mesh(
    new T.PlaneGeometry(TR * 2 + 0.4, TR * 2 + 0.4).rotateX(-Math.PI / 2).translate(TX, 0, TZ),
    out.floor.material.clone(),
  );
  f.material.uniforms = out.floor.material.uniforms;
  f.material.fragmentShader = f.material.fragmentShader.replace('#define MODE 0', '#define MODE 2');
  f.material.customProgramCacheKey = () => 'towerfloor';
  G.add(f);
  const top = new T.Mesh(
    new T.PlaneGeometry(TR * 2 + 0.6, TR * 2 + 0.6).rotateX(Math.PI / 2).translate(TX, TTOP + 0.1, TZ),
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: U,
      vertexShader:
        'varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 vW;uniform float uT,uFlash,uDim;float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1)),f.x),f.y);}
void main(){vec2 q=vW.xz-vec2(${TX.toFixed(2)},${TZ.toFixed(2)});float r=length(q),cl=vn(q*.5+uT*.05)*.6+vn(q*1.3-uT*.08)*.4;vec3 c=mix(vec3(.03,.06,.15),vec3(.16,.26,.46),cl*cl)*1.6;c+=vec3(.5,.62,.9)*uFlash*(.3+cl)*1.5;c+=vec3(.7,.85,1.15)*(exp(-dot(q-vec2(-1.1,1.),q-vec2(-1.1,1.))*1.6)*1.5+exp(-dot(q-vec2(-1.1,1.),q-vec2(-1.1,1.))*.25)*.25);vec2 a=abs(q);float bar=min(min(abs(fract(q.x/1.2+.5)-.5),abs(fract(q.y/1.2+.5)-.5))*1.2,abs(a.x-a.y)*.7);bar=min(bar,abs(max(a.x,a.y)-2.4));c=mix(c,vec3(.012,.01,.01),smoothstep(.075,.05,bar));gl_FragColor=vec4(c,1.);}`,
    }),
  );
  G.add(top);
}
function furnish(scene, out, mat, m, q, E, one, name) {
  const Z = WIDE / 2,
    L = [];
  {
    // a reading table, 4.8 metres apart
    L.push(
      p(at(box(3.3, 0.06, 1.35, 0.02, 2), 0, 0.77, 0), '#5a2b15', 0.2, 0, 0),
      p(at(box(3.1, 0.1, 1.15, 0.01, 1), 0, 0.69, 0), DARK, 0.4, 0, 0),
    );
    for (const x of [-1.45, 1.45])
      for (const z of [-0.5, 0.5])
        L.push(
          p(
            at(
              turn(
                [
                  [0.05, 0],
                  [0.055, 0.04],
                  [0.03, 0.08],
                  [0.05, 0.2],
                  [0.035, 0.34],
                  [0.055, 0.5],
                  [0.04, 0.58],
                  [0.05, 0.66],
                ],
                14,
              ),
              x,
              0,
              z,
            ),
            WOOD,
            0.3,
            0,
            1,
          ),
        );
    L.push(
      p(at(box(2.5, 0.006, 0.5, 0.002, 1), 0, 0.803, 0.36), '#123322', 0.7, 0, 3),
      p(at(box(2.5, 0.006, 0.5, 0.002, 1), 0, 0.803, -0.36), '#123322', 0.7, 0, 3),
    );
    L.push(
      p(
        at(
          turn(
            [
              [0.13, 0],
              [0.13, 0.015],
              [0.1, 0.03],
              [0.03, 0.05],
              [0.018, 0.1],
              [0.03, 0.16],
              [0.016, 0.2],
              [0.014, 0.42],
              [0.02, 0.44],
            ],
            20,
          ),
          0,
          0.8,
          0,
        ),
        BRASS,
        0.2,
        1,
        3,
      ),
    );
    const sh = [];
    {
      const n = 12,
        P = [],
        I = [],
        len = 0.46;
      for (let i = 0; i <= n; i++) {
        const a = Math.PI * (i / n),
          r = 0.115;
        for (const x of [-len / 2, len / 2]) P.push(x, 1.2 + Math.sin(a) * r * 0.95, Math.cos(a) * r * 1.15);
        if (i < n) {
          const k = i * 2;
          I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
        }
      }
      const g = geo(P, null, I);
      sh.push(g);
    }
    out.shade = sh[0];
    L.push(
      p(at(can(0.012, 0.012, 0.5, 8), 0, 1.235, 0, 0, 0, Math.PI / 2), BRASS, 0.2, 1, 3),
      p(at(can(0.022, 0.022, 0.3, 10), 0, 1.24, 0, 0, 0, Math.PI / 2), '#ffbd6a', 0.5, 0, 2),
    );
    const R = rng(12);
    for (const [x, z, n] of [
      [-1.1, -0.2, 4],
      [0.95, 0.3, 3],
      [1.2, -0.35, 5],
      [-0.7, 0.42, 2],
    ]) {
      let y = 0.8;
      for (let i = 0; i < n; i++) {
        const h = 0.03 + R() * 0.035,
          w = 0.24 + R() * 0.05,
          d = 0.17 + R() * 0.04,
          a = (R() - 0.5) * 0.8,
          c = ['#5a1e16', '#22362a', '#243246', '#6b4420', '#3a1a14'][(R() * 5) | 0];
        L.push(
          p(at(box(w, h, d, 0.004, 1), x, y + h / 2, z, 0, a), c, 0.55, 0, 3),
          p(
            at(box(w - 0.01, h - 0.008, d, 0.002, 1), x + 0.004, y + h / 2, z + 0.004, 0, a),
            '#d9c597',
            0.9,
            0,
            3,
          ),
        );
        y += h;
      }
    }
    out.bare = L.length;
    const chair = (z, r) => {
      const c = [p(at(box(0.44, 0.05, 0.42, 0.02, 1), 0, 0.45, 0), '#4a1713', 0.7, 0, 3)];
      for (const x of [-0.19, 0.19]) {
        c.push(
          p(at(can(0.02, 0.015, 0.45, 8), x, 0.22, 0.18), WOOD, 0.35, 0, 1),
          p(at(can(0.022, 0.016, 0.98, 8), x, 0.49, -0.19, -0.06), WOOD, 0.35, 0, 1),
        );
      }
      for (const y of [0.62, 0.76, 0.9])
        c.push(p(at(box(0.4, 0.06, 0.018, 0.006, 1), 0, y, -0.21 - (y - 0.6) * 0.06), WOOD, 0.33, 0, 0));
      return c.map((g) => at(g, 0, 0, 0, 0, r).translate(0, 0, z));
    };
    for (const x of [-0.95, 0.95]) {
      L.push(
        ...chair(0.95, Math.PI + 0.1 * x).map((g) => g.translate(x, 0, 0)),
        ...chair(-0.95, 0.12 * x).map((g) => g.translate(x, 0, 0)),
      );
    }
  }
  const desk = name.narrow ? null : join(L.slice(0, out.bare).map((g) => g.clone())),
    n = 6,
    tab = new T.InstancedMesh(join(L), mat, n),
    sh = new T.InstancedMesh(
      out.shade,
      hall({
        key: 'shade',
        side: T.DoubleSide,
        frag: 'float bx=fract(W.x/4.8+.5)-.5,hot=exp(-bx*bx*4.8*4.8*26.);c=vec3(.004,.05,.022);r=.12;e=gl_FrontFacing?(vec3(.004,.05,.02)+vec3(.05,.3,.06)*hot*hot)*uDim*(.35+1.1*smoothstep(1.33,1.2,W.y)):vec3(1.,.72,.34)*(.5+2.*hot)*uDim;',
      }),
      n,
    );
  for (let i = 0; i < n; i++) {
    i < 2 && name.narrow
      ? m.makeScale(0, 0, 0)
      : m.makeTranslation(i < 2 ? i * 4.5 - 2.25 : (i - 0.5) * 4.8, 0, Z);
    sh.setMatrixAt(i, m);
    if (i < 2) m.makeScale(0, 0, 0);
    tab.setMatrixAt(i, m);
  }
  if (desk)
    for (const x of [-2.25, 2.25]) {
      const o = new T.Mesh(desk, mat);
      o.position.set(x, 0, Z);
      scene.add(o);
    }
  tab.frustumCulled = sh.frustumCulled = false;
  scene.add(tab, sh);
  out.tables = tab;
  const G = [];
  G.push(
    p(ball(0.27, 32, 24), '#ffcf96', 0.3, 0, 2),
    p(at(ring(0.28, 0.012, 40, 8), 0, 0, 0, Math.PI / 2), BRASS, 0.2, 1, 3),
    p(at(can(0.07, 0.09, 0.08, 16), 0, 0.29, 0), BRASS, 0.2, 1, 3),
    p(at(can(0.008, 0.008, 9, 6), 0, 4.8, 0), BRASS, 0.4, 1, 3),
    p(at(ball(0.035, 12, 8), 0, -0.3, 0), BRASS, 0.2, 1, 3),
  );
  const pen = new T.InstancedMesh(
    join(G),
    solid({ key: 'pen', frag: 'if(k>1.5&&k<2.5){e=c*vec3(1.,.86,.62)*(2.6+1.6*max(dot(N,V),0.))*uDim;}' }),
    3,
  );
  for (let i = 0; i < 3; i++) pen.setMatrixAt(i, m.makeTranslation((i - 0.5) * 9.6, 8.7, Z));
  pen.frustumCulled = false;
  scene.add(pen);
  // the ladder on its rail
  {
    const l = [],
      h = 5.7,
      x0 = 0.26;
    l.push(p(at(can(0.018, 0.018, 26.4, 10), -3.6, 5.55, 0.2, 0, 0, Math.PI / 2), BRASS, 0.2, 1, 3));
    const rail = new T.Mesh(join(l), mat);
    scene.add(rail);
    const d = [];
    for (const x of [-x0, x0]) {
      d.push(
        p(
          at(box(0.05, h, 0.075, 0.012, 1), x, h / 2 - 0.02, 0.2 + 1.05 / 2 + 0.0, -Math.atan(1.05 / h)),
          '#6a3418',
          0.3,
          0,
          1,
        ),
        p(at(can(0.07, 0.07, 0.035, 20), x, 0.07, 1.26, 0, 0, Math.PI / 2), '#17100c', 0.5, 0, 3),
        p(at(can(0.02, 0.02, 0.06, 10), x, 0.07, 1.26, 0, 0, Math.PI / 2), BRASS, 0.2, 1, 3),
        p(
          pipe([V(x, h - 0.18, 0.24), V(x, h - 0.02, 0.18), V(x, h - 0.1, 0.13)], 0.012, 6, 10),
          BRASS,
          0.2,
          1,
          3,
        ),
      );
    }
    for (let i = 1; i < 18; i++) {
      const y = i * 0.305,
        z = 0.2 + 1.05 * (1 - y / h) + 0.0;
      d.push(p(at(box(x0 * 2, 0.03, 0.085, 0.008, 1), 0, y, z), '#5a2b15', 0.28, 0, 0));
    }
    out.ladder = new T.Mesh(join(d), mat);
    scene.add(out.ladder);
  }
  // someone's lantern
  {
    const g = [p(ball(0.055, 16, 12), '#ffb25a', 0.5, 0, 2)];
    for (let i = 0; i < 6; i++) {
      const t = (i / 6) * TAU;
      g.push(
        p(at(can(0.005, 0.005, 0.22, 5), Math.cos(t) * 0.085, 0, Math.sin(t) * 0.085), BRASS, 0.3, 1, 3),
      );
    }
    g.push(
      p(at(can(0.03, 0.1, 0.07, 12), 0, 0.14, 0), BRASS, 0.25, 1, 3),
      p(at(can(0.1, 0.1, 0.02, 12), 0, -0.12, 0), BRASS, 0.25, 1, 3),
      p(at(ring(0.05, 0.006, 20, 6), 0, 0.22, 0), BRASS, 0.25, 1, 3),
    );
    out.lantern = new T.Mesh(join(g), mat);
    scene.add(out.lantern);
  }
}
/* what is behind the secret door: a green room with a lamp, an armchair and a kettle's worth of quiet */
export function nook() {
  const L = [],
    x0 = -0.7,
    x1 = BAY + 0.7,
    w = x1 - x0,
    H = 5.7,
    D = 3.5,
    c = BAY / 2,
    G = '#0a271d',
    P = (g, k, r = 0.5, m = 0, kd = 3) => p(g, k, r, m, kd);
  L.push(
    P(new T.PlaneGeometry(w, H).translate(c, H / 2, -D), G, 0.8, 0, 5),
    P(new T.PlaneGeometry(D, H).rotateY(Math.PI / 2).translate(x0, H / 2, -D / 2), G, 0.8, 0, 5),
    P(new T.PlaneGeometry(D, H).rotateY(-Math.PI / 2).translate(x1, H / 2, -D / 2), G, 0.8, 0, 5),
    P(new T.PlaneGeometry(w, D).rotateX(-Math.PI / 2).translate(c, 0.015, -D / 2), '#4a2412', 0.4, 0, 0),
    P(new T.PlaneGeometry(w, D).rotateX(Math.PI / 2).translate(c, H, -D / 2), DARK, 0.8, 0, 0),
  );
  L.push(
    P(at(box(w, 0.95, 0.04, 0.005, 1), c, 0.475, -D + 0.02), WOOD, 0.35, 0, 1),
    P(at(box(w, 0.06, 0.08, 0.01, 1), c, 0.98, -D + 0.04), '#6a3418', 0.3, 0, 0),
  );
  for (let i = 0; i < 6; i++)
    L.push(P(at(box(0.48, 0.62, 0.02, 0.01, 1), x0 + 0.36 + i * 0.6, 0.5, -D + 0.05), '#5e2f18', 0.3, 0, 1));
  L.push(P(at(new T.CircleGeometry(1.15, 48).rotateX(-Math.PI / 2), c, 0.025, -1.9), '#6b1713', 0.95, 0, 6)); // an armchair by the wall
  {
    const f = (x, y, z) => {
        const X = Math.abs(x);
        let d = egg(X, y, z, 0, 0.33, 0.06, 0.33, 0.16, 0.36);
        d = smin(d, egg(X, y, z, 0, 0.72, -0.24, 0.36, 0.5, 0.13), 0.08);
        d = smin(d, egg(X, y, z, 0.39, 0.46, 0.02, 0.1, 0.17, 0.36), 0.05);
        return smin(d, egg(X, y, z, 0.3, 0.9, -0.2, 0.13, 0.2, 0.12), 0.08);
      },
      g = blob(f, [-0.56, 0.05, -0.45], [0.56, 1.32, 0.5], 0.032);
    L.push(P(at(g, 0.25, 0, -2.75, 0, 0.55), '#7a2417', 0.75, 0, 7));
  }
  L.push(
    P(at(can(0.16, 0.13, 0.42, 24), 2.05, 0.62 + 0.2, -2.95), '#d79a45', 0.25, 1),
    P(at(can(0.3, 0.3, 0.03, 32), 2.05, 0.6, -2.95), WOOD, 0.3, 0, 0),
    P(at(can(0.03, 0.05, 0.6, 12), 2.05, 0.3, -2.95), WOOD, 0.3, 0, 1),
  );
  {
    const s = turn(
      [
        [0.08, 0.2],
        [0.2, 0.0],
        [0.36, -0.16],
        [0.35, -0.16],
        [0.19, 0.0],
        [0.07, 0.19],
      ],
      32,
    );
    L.push(
      P(at(s, c, 4.95, -1.7), BRASS, 0.22, 1),
      P(at(ball(0.1, 20, 14), c, 4.87, -1.7), '#ffbe70', 0.5, 0, 2),
      P(at(can(0.01, 0.01, 0.7, 6), c, 5.45, -1.7), BRASS, 0.3, 1),
    );
  }
  const m = solid({
    key: 'nook',
    frag: `vec3 l=vec3(${(DOOR * BAY + c).toFixed(3)},4.55,-1.7)-W;float q=dot(l,l),nl=max(dot(N,normalize(l)),0.);if(k>4.5&&k<5.5){vec2 g=(abs(vN.x)>.5?W.zy:W.xy)*vec2(2.1,1.55);g.x+=.5*mod(floor(g.y),2.);vec2 a=fract(g)-.5;float rr=length(a*vec2(1.,.8)),an=atan(a.y,a.x),pe=smoothstep(.02,-.02,rr-.2-.1*cos(an*6.)*step(.0,1.))-smoothstep(.02,-.02,rr-.12-.05*cos(an*6.));float st=smoothstep(.03,.0,abs(abs(a.x)-.42+.06*sin(a.y*12.))-.012);c=mix(c,c*1.9+vec3(.004,.008,.003),max(pe,st)*.6);r=.75;}else if(k>5.5&&k<6.5){float rr=length(W.xz-vec2(${(DOOR * BAY + c).toFixed(3)},-1.9));c=mix(c,vec3(.5,.24,.06),smoothstep(.02,.0,abs(fract(rr*4.3)-.5)-.04));c*=.7+.6*vn(W*170.);}else if(k>6.5){c*=.75+.5*vn(W*140.);r=.8;}e+=c*(1.-m*.6)*vec3(1.,.66,.36)*uDim*(k>1.5&&k<2.5?0.:1.)*(8.5*nl/(1.+q*.6)+.06);`,
  });
  const M = new T.Mesh(join(L), m);
  return M;
}

/* the cat: black, sitting, minding the books */
export function cat() {
  const G = new T.Group(),
    fur = hall({
      key: 'cat',
      vhead: 'uniform float uBreath;',
      vert: 'p+=n*uBreath*.004*smoothstep(.05,.2,p.y);',
      uniforms: { uBreath: { value: 0 } },
      frag: 'vec3 fq=vP*vec3(420.,90.,420.);float g=vn(fq)*.6+vn(fq*2.1)*.4,pf=smoothstep(.006,.0015,fwidth(vP.x)+fwidth(vP.y));c=vec3(.0115,.0088,.0085)*(1.+(g-.5)*pf);N=normalize(N+(vec3(vn(fq*.8),vn(fq*.8+9.),vn(fq*.8+17.))-.5)*.16*pf);r=.86;float rim=pow(1.-max(dot(N,V),0.),2.2);vec3 d0,s0;lamps(W,normalize(mix(N,-V,.55)),V,.6,vec2(0.),d0,s0);e=d0*rim*vec3(.13,.085,.06)*(.7+.6*g);',
    });
  const f = (x, y, z) => {
    const X = Math.abs(x);
    let d = egg(X, y, z, 0, 0.12, -0.045, 0.112, 0.135, 0.15);
    d = smin(d, egg(X, y, z, 0.082, 0.08, 0.0, 0.056, 0.085, 0.115), 0.04);
    d = smin(d, egg(X, y, z, 0, 0.25, 0.03, 0.074, 0.15, 0.075), 0.08);
    d = smin(d, egg(X, y, z, 0.036, 0.12, 0.098, 0.026, 0.16, 0.03), 0.03);
    d = smin(d, egg(X, y, z, 0.038, 0.02, 0.125, 0.029, 0.02, 0.043), 0.02);
    return smin(d, egg(X, y, z, 0.1, 0.025, 0.1, 0.035, 0.025, 0.075), 0.02);
  };
  const head = (x, y, z) => {
    const X = Math.abs(x);
    let d = egg(X, y, z, 0, 0, 0, 0.082, 0.072, 0.078);
    d = smin(d, egg(X, y, z, 0.034, -0.022, 0.04, 0.036, 0.03, 0.035), 0.02);
    d = smin(d, egg(X, y, z, 0, -0.022, 0.066, 0.026, 0.02, 0.025), 0.016);
    const c = X - 0.05,
      e = y - 0.058,
      r = c * 0.94 + e * 0.34,
      u = -c * 0.34 + e * 0.94,
      w = Math.max(0.004, 0.034 * (1 - (u + 0.02) / 0.09));
    let ear = Math.max(egg(r, u, z, 0, 0.012, -0.004, 0.036, 0.062, 0.02), Math.abs(r) - w);
    return smin(d, ear, 0.014);
  };
  const b = new T.Mesh(blob(f, [-0.21, -0.02, -0.22], [0.21, 0.46, 0.24], 0.0085), fur),
    h = new T.Group(),
    hm = new T.Mesh(blob(head, [-0.11, -0.085, -0.1], [0.11, 0.135, 0.115], 0.0052), fur);
  h.position.set(0, 0.4, 0.055);
  h.add(hm);
  G.add(b, h);
  const em = new T.ShaderMaterial({
    uniforms: { uLid: { value: 0 }, uLook: { value: new T.Vector2() } },
    vertexShader:
      'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'varying vec3 vP;uniform float uLid;uniform vec2 uLook;void main(){vec3 d=normalize(vP);vec2 q=d.xy-uLook*.35;float a=length(q),s=length(q*vec2(3.4,1.05));vec3 c=mix(vec3(.62,.72,.12),vec3(.2,.3,.03),smoothstep(.2,.85,a));c=mix(vec3(.004),c,smoothstep(.3,.42,s));c+=vec3(1.)*smoothstep(.16,.08,length(d.xy-vec2(-.25,.35)));float l=abs(d.y)-mix(.8,.02,uLid)*(1.-d.x*d.x*.8);c=mix(c,vec3(.008,.006,.006),smoothstep(-.06,.02,l));gl_FragColor=vec4(c*.75,1.);}',
  });
  for (const s of [-1, 1]) {
    const e = new T.Mesh(new T.SphereGeometry(0.0185, 20, 14), em);
    e.position.set(s * 0.034, 0.008, 0.0645);
    e.rotation.y = s * 0.3;
    h.add(e);
  }
  const nose = new T.Mesh(
    ball(0.007, 10, 8).scale(1.2, 0.8, 0.8),
    hall({ key: 'nose', frag: 'c=vec3(.12,.04,.04);r=.4;' }),
  );
  nose.position.set(0, -0.012, 0.0905);
  h.add(nose);
  const wm = hall({ key: 'whisk', frag: 'c=vec3(.7);r=.4;e=vec3(.03);' });
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++)
      h.add(
        new T.Mesh(
          pipe(
            [
              V(s * 0.02, -0.018 - i * 0.004, 0.078),
              V(s * 0.07, -0.012 - i * 0.012 + 0.006, 0.085),
              V(s * 0.12, -0.02 - i * 0.018, 0.07),
            ],
            (t) => 0.00075 * (1 - t * 0.7),
            4,
            8,
          ),
          wm,
        ),
      );
  const tail = new T.Mesh(new T.BufferGeometry(), fur);
  G.add(tail);
  let last = -1;
  return {
    group: G,
    head: h,
    step(t, look, lid) {
      fur.uniforms.uBreath.value = Math.sin(t * 1.4);
      h.rotation.set(look.y, look.x, Math.sin(t * 0.4) * 0.05, 'YXZ');
      em.uniforms.uLid.value = lid;
      if (Math.abs(t - last) < 0.06) return;
      last = t;
      const w = Math.sin(t * 0.9) * 0.5 + Math.sin(t * 2.3) * 0.2,
        pts = [
          V(0.06, 0.045, -0.12),
          V(0.17, 0.035, -0.14),
          V(0.25, -0.02, -0.08),
          V(0.27, -0.13, -0.05),
          V(0.27 + w * 0.03, -0.24, -0.05),
          V(0.3 + w * 0.1, -0.31, -0.05),
          V(0.36 + w * 0.16, -0.3 + Math.abs(w) * 0.05, -0.05),
        ];
      tail.geometry.dispose();
      tail.geometry = pipe(pts, (q) => 0.021 * (1 - q * 0.35) * (q > 0.96 ? 1 - (q - 0.96) * 18 : 1), 9, 30);
    },
  };
}
