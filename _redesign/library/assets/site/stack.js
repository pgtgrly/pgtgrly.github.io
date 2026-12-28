/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Every book that stands still. The spines carry my own blog: one word to a book, in the order I wrote them, left to right and down the shelves.
import * as T from './kit/three.min.js';
import { rng, clamp } from './kit/shape.js';
import { hall, U, BAY, WIDE, ROWS, RH, Y0, UP0, UPROWS, TALL, TROWS } from './light.js';
import { WALLS } from './pics.js';
import { body, loaded } from './faces.js';
await loaded;

const CW = 170,
  COLS = 12,
  AH = 4096,
  AW = 2048,
  lin = (h) => new T.Color(h),
  LEATHER = [
    '#4a1c12',
    '#5c2a1a',
    '#2e1c14',
    '#1d2f26',
    '#20303f',
    '#5a3416',
    '#713c18',
    '#3a1418',
    '#57431f',
    '#222830',
    '#3b2a1c',
    '#13241d',
    '#6b2016',
    '#2b1a2a',
  ].map(lin),
  CLOTH = ['#7a2a1c', '#2c4a3c', '#28405a', '#8a5a24', '#5b5030', '#4b2032', '#303438'].map(lin);
// the tower is shelved by colour, from embers at the foot to the blue hour at the top
const HUES = [
  '#7c1420',
  '#a8231c',
  '#cf4318',
  '#e0701a',
  '#e29a22',
  '#b9a02e',
  '#5f8a3a',
  '#1f7a5c',
  '#12697a',
  '#1b4f8f',
  '#2d3f8e',
  '#3b2f78',
].map(lin);
export const hueAt = (r, out) => {
  const v = clamp(r / 62) * (HUES.length - 1),
    i = Math.min(HUES.length - 2, Math.floor(v));
  return out.copy(HUES[i]).lerp(HUES[i + 1], v - i);
};
export const pick = { uPick: { value: new T.Vector4(-1, 0, -1, 0) } },
  words = { tW: { value: null }, uCell: { value: 1 }, uInk: { value: 0 } };

/* what a book looks like up close: leather, cloth or vellum, raised bands, gilt, a word. "ink" is the slice of a picture it was bound to match */
export const BOOK = {
  head: `varying vec4 vB,vK;varying vec3 vL,vNl;varying float vOut;uniform sampler2D tW;uniform float uInk,uCell;`,
  frag: (paint = '', part = '') => `
float w=vB.x,h=vB.y,sd=fract(vK.w)*61.7,st=floor(vK.w),u=vL.x/w*2.,v=vL.y/h,nm=0.,cut=0.,glow=0.;c=vK.rgb;bool front=vNl.z>.5;${paint}
float fy=max(fwidth(vL.y),1e-5),fa1=min(1.,.0016/fy);lip=vec2(max(.0,.03-vOut),${RH.toFixed(3)}-.022-vL.y);sp=mix(.12,.9,fa1);float gr=mix(.5,vn(vec3(vL.x*260.,vL.y*240.,sd)),fa1)*.55+mix(.5,vn(vec3(vL.x*70.,vL.y*60.,sd+5.)),min(1.,.006/fy))*.45;
if(vNl.y>.6){float ln=vn(vec3(vL.x*900.,vL.z*9.,sd));c=mix(vec3(.5,.38,.22),vec3(.66,.53,.33),ln)*(abs(u)>.86?.35:1.);r=.9;lip=vec2(0.);}
${part}else{float px=fy;if(st<1.5){c*=.62+.7*gr;r=.42+.2*gr;}else if(st<2.5){float th=sin(vL.x*3600.)*sin(vL.y*3600.);c*=.86+.12*gr+.05*th*smoothstep(.0006,.0002,px);r=.8;}else{c*=.86+.22*gr;c=mix(c,c*vec3(.62,.46,.34),smoothstep(.62,.95,vn(vec3(vL.x*40.,vL.y*16.,sd)))*.35);r=.55;}
float ed=smoothstep(.86,1.,abs(u))+smoothstep(.03,.0,v)+smoothstep(.965,1.,v);c=mix(c,c*2.2+.006,ed*smoothstep(.4,.7,gr)*.55*step(st,1.5));c*=mix(1.,.45,smoothstep(.9,1.,abs(u)));
if(front){float g=0.,fa=min(1.,.0016/px);if(st<1.5){float k=v*5.,q=abs(fract(k-.5)-.5)*h/5.,hb=smoothstep(.0042,.0018,q)*step(.12,v)*step(v,.9)*fa;c*=1.+hb*.5;N.y+=clamp((fract(k-.5)-.5)*30.,-1.,1.)*hb*.5;g=max(g,smoothstep(.0012+px,.0004,abs(q-.0062))*step(.1,v)*step(v,.92)*step(.35,fract(sd)));}g=max(g,smoothstep(.0012+px,.0004,min(abs(vL.y-.009),abs(h-vL.y-.009))));
bool lab=fract(sd*3.1)>.55||st>2.5;vec2 t=vec2((.88-v)*h/.158,.5+vL.x/.0222);float in1=step(0.,t.x)*step(t.x,1.)*step(abs(u),.9);if(lab&&st<2.5){vec3 lc=fract(sd*7.7)>.5?vec3(.17,.012,.01):vec3(.015,.018,.022);float b=in1*smoothstep(.96,.9,abs(u));c=mix(c,lc*(.7+.5*gr),b);g=max(g,b*smoothstep(.0011+px,.0003,min(min(t.x,1.-t.x)*.158,1.)));}
g=max(g,cut*.9);float id=vB.w;float a=0.;if(id>=0.&&t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.){float cx=mod(id,12.),cy=floor(id/12.);a=texture2D(tW,vec2((cx+t.x)*${(CW / AW).toFixed(6)},1.-(cy+1.-t.y)*uCell)).r*uInk;a*=smoothstep(.0085,.013,w);}if(st>2.5){float lu=dot(c,vec3(.3,.6,.1));c=mix(c,lu>.12?vec3(.06,.016,.008):vec3(.4,.33,.22)*mix(.2,1.,smoothstep(.2,.95,.0032/fy)),a);g=nm>.02&&nm<.98?g:0.;}else g=max(g,a*mix(.05,1.,smoothstep(.2,.95,.0032/fy)));
vec3 au=vec3(.95,.6,.2);g*=(.86+.14*gr)*max(fa*mix(.25,1.,fa),a);c=mix(c,au,g);m=g*.85*mix(.35,1.,fa);r=mix(r,mix(.62,.3,fa),g);}
rf=fa1*.6;}if(vOut>.02)e+=c*vec3(1.,.62,.3)*.3*smoothstep(.02,.1,vOut);e+=c*glow;`,
};

export class Stack {
  constructor(scene, plan) {
    this.plan = plan;
    this.scene = scene;
    this.bays = [];
    this.total = 0;
    // Until the catalogue arrives the spines have no titles. Leave
    // the sampler empty instead of sending an 8 megapixel black page.
    this.u = { uAct: { value: new T.Vector2(0, -9) } };
    const mat = (mode) =>
      hall({
        key: 'books',
        mode,
        uniforms: { ...pick, ...words, ...this.u },
        vhead: `attribute vec4 iA,iB,iC;attribute vec2 iN;uniform vec2 uAct;uniform vec4 uPick,uBlast;uniform float uClr[5];varying vec4 vB,vK;varying vec3 vL,vNl;varying float vOut;`,
        vert: `float h=iB.y,id=iN.y,rn=h1(id*.731);if(iN.x>-.5&&(abs(iN.x-uAct.x)<.5||abs(iN.x-uAct.y)<.5))h=0.;float zt=0.;if(iN.x<-1.5)zt=clamp(uClr[int(-iN.x-1.5)]*1.9-rn*.9,0.,1.);float zs=1.-smoothstep(.55,1.,zt);h*=zs;float pk=abs(id-uPick.x)<.5?uPick.y:abs(id-uPick.z)<.5?uPick.w:0.,o=pk*.075;vec3 bp=(modelMatrix*vec4(iA.xyz,1.)).xyz;float bt=uBlast.w-length(bp-uBlast.xyz)*.07,bl=bt>0.&&bt<3.?exp(-bt*2.2)*abs(sin(bt*9.+rn*2.)):0.;o+=bl*(.1+.24*rn);${mode === 2 ? 'o+=.05*pow(max(0.,1.-abs(fract(bp.y*.16-uT*.22)-.5)*7.),2.);' : ''}
vL=vec3(p.x*iB.x*zs,p.y*h,p.z*iB.z*zs);vNl=n;vec3 q=vL;q.z+=o+smoothstep(0.,.3,zt)*.26+zt*zt*1.4;q.y+=zt*zt*(1.2+1.6*fract(rn*7.));float an=iA.w*(1.-step(.001,zt)*0.)+bl*(rn-.5)*.9+(rn-.5)*4.*zt*zt,c1=cos(an),s1=sin(an);q.xy=mat2(c1,s1,-s1,c1)*q.xy;n.xy=mat2(c1,s1,-s1,c1)*n.xy;p=q+iA.xyz;vB=vec4(iB.x,h,0.,iB.w);vK=iC;vOut=o;`,
        fhead: BOOK.head,
        frag: BOOK.frag() + 'float dp=smoothstep(-.03,-.2,vL.z);o=1.-dp*.85;' + (mode === 2 ? 'rf=0.;' : ''),
      });
    this.mats = [mat(0), mat(1), mat(2)];
    const quad = (P, N, I, a, n) => {
        const k = P.length / 3;
        for (const v of a) {
          P.push(...v);
          N.push(...n);
        }
        I.push(k, k + 1, k + 2, k, k + 2, k + 3);
      },
      near = (() => {
        const P = [],
          N = [],
          I = [],
          S = 5;
        for (let i = 0; i <= S; i++) {
          const a = (i / S - 0.5) * 2,
            z = -0.07 * a * a,
            nx = a * 0.62;
          for (const y of [0, 1]) {
            P.push(a / 2, y, z);
            const l = Math.hypot(nx, 1);
            N.push(nx / l, 0, 1 / l);
          }
          if (i < S) {
            const k = i * 2;
            I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
          }
        }
        quad(
          P,
          N,
          I,
          [
            [-0.5, 1, -0.07],
            [0.5, 1, -0.07],
            [0.5, 1, -1],
            [-0.5, 1, -1],
          ],
          [0, 1, 0],
        );
        quad(
          P,
          N,
          I,
          [
            [-0.5, 0, -1],
            [-0.5, 0, -0.07],
            [-0.5, 1, -0.07],
            [-0.5, 1, -1],
          ],
          [-1, 0, 0],
        );
        quad(
          P,
          N,
          I,
          [
            [0.5, 0, -0.07],
            [0.5, 0, -1],
            [0.5, 1, -1],
            [0.5, 1, -0.07],
          ],
          [1, 0, 0],
        );
        return [P, N, I];
      })(),
      far = (() => {
        const P = [],
          N = [],
          I = [];
        quad(
          P,
          N,
          I,
          [
            [-0.5, 0, 0],
            [0.5, 0, 0],
            [0.5, 1, 0],
            [-0.5, 1, 0],
          ],
          [0, 0, 1],
        );
        quad(
          P,
          N,
          I,
          [
            [-0.5, 1, 0],
            [0.5, 1, 0],
            [0.5, 1, -1],
            [-0.5, 1, -1],
          ],
          [0, 1, 0],
        );
        return [P, N, I];
      })(),
      flat = [far[0].slice(0, 12), far[1].slice(0, 12), far[2].slice(0, 6)];
    this.lod = [near, far, flat];
    // the order they are shelved in, the first wall first
    const L = (this.todo = []);
    for (let k = -3; k < 3; k++) L.push(['N', k, 0, ROWS, Y0, 1]);
    for (const k of [-4, 3, -5, -6, -7]) L.push(['N', k, 0, ROWS, Y0, 0]);
    for (let k = -7; k < 4; k++) L.push(['N', k, 0, UPROWS, UP0, 0]);
    this.first = L.length;
    for (let k = -10; k < 7; k++)
      L.push(k === -9 || k === -8 ? ['S', k, ROWS, TALL, Y0, 0] : ['S', k, 0, TALL, Y0, 0]);
    for (let k = 0; k < 6; k++) L.push(['E', k, 0, TALL, Y0, 0, 1]);
    for (let k = 4; k < 9; k++) L.push(['N', k, 0, TALL, Y0, 0]);
    L.push(['N', 9, 0, ROWS, Y0, 0], ['N', 9, ROWS, TALL, Y0, 0]);
    for (const w of ['T0', 'T1', 'T2', 'T3'])
      for (const [a, b] of [
        [0, ROWS],
        [ROWS, 38],
        [38, 58],
        [58, TROWS],
      ])
        for (let k = 0; k < 3; k++) if (w !== 'T3' || a) L.push([w, k, a, b, Y0, 0, 2]);
  }
  // put up a few bays; true when the last is up
  shelve(n = 1e9) {
    while (n-- > 0 && this.todo.length) {
      const b = this.fill(...this.todo.shift());
      this.scene.add(b.group);
    }
    return !this.todo.length;
  }
  fill(wall, k, r0, r1, base, named, mode = 0) {
    const id0 = this.total,
      { name, pics, zones } = this.plan,
      seed =
        wall.charCodeAt(0) * 7919 +
        (wall.charCodeAt(1) || 0) * 6131 +
        r0 * 1047 +
        (base > 3 ? 104729 : 0) +
        (k + 50) * 271,
      R = rng(seed),
      A = [],
      B = [],
      C = [],
      N = [],
      c = new T.Color(),
      xs = [],
      M = name,
      P = pics.filter(
        (p) =>
          p.on.includes(wall) &&
          (wall === 'N' && p.id === 0 ? named && M.has(k) : p.near(k * BAY, k * BAY + BAY)),
      ),
      Z = zones.filter((z) => z.f === wall),
      bay = { wall, k, r0, r1, y0: base, id0, xs, tower: mode === 2 };
    let id = id0;
    named = named && M.has(k);
    for (let r = r1 - 1; r >= r0; r--) {
      const y = base + r * RH,
        row = r1 - 1 - r,
        open = named && M.wide(k, row),
        far = mode === 2 && r > 30,
        jz = Z.map((_, i) => rng(r * 91 + i * 17 + 5)() * 0.34);
      let x = open && k > -1 ? 0.002 : 0.085;
      const end = open && k < 1 ? BAY - 0.002 : BAY - 0.085,
        tall = 0.2 + R() * 0.035;
      xs.push(id);
      if (named && M.gone(k, row)) continue;
      let run = 0,
        rc = null,
        rs = 0,
        rh = 0,
        rw = 0,
        was = false;
      while (x < end - 0.012) {
        const quiet = P.length > 0 || (wall === 'S' && this.plan.ask[0].near(k * BAY, k * BAY + BAY));
        if (run <= 0 && R() < 0.06 && !quiet && end - x > 0.5) x += 0.03 + R() * 0.16;
        if (run <= 0) {
          run = R() < 0.16 ? (3 + R() * 9) | 0 : 1;
          rs = R() < 0.62 ? (R() * 2) | 0 : R() < 0.8 ? 2 : 1;
          rc = rs < 2 ? LEATHER[(R() * LEATHER.length) | 0] : CLOTH[(R() * CLOTH.length) | 0];
          rh = tall + (R() - 0.3) * 0.055;
          rw = (0.02 + 0.032 * R() ** 1.5 + (R() < 0.05 ? 0.025 : 0)) * (far ? 1.7 : 1);
        }
        run--;
        let w = rw * (0.92 + R() * 0.16),
          h = clamp(rh, 0.15, RH - 0.032),
          a = 0;
        if (x + w > end) w = end - x;
        if (w < 0.01) break;
        const X = k * BAY + x + w / 2;
        const zi = Z.findIndex((z, i) => z.has(X, y, jz[i])),
          gone = zi >= 0;
        if (was && !gone && R() < 0.5 && x + w + 0.06 < end) {
          a = 0.13;
          x += 0.03;
        }
        was = gone;
        if (!gone && !quiet && x + w > end - 0.1 && R() < 0.2) a = (R() < 0.5 ? 1 : -1) * 0.1;
        let pid = gone ? -2 - zones.indexOf(Z[zi]) : -1,
          on = 0;
        if (!gone)
          for (const p of P) {
            on = p.cover(X, y, 0.262);
            if (on > 0.04) {
              pid = p.id;
              break;
            }
          }
        if (pid !== -1) a = 0;
        if (mode === 2) {
          hueAt(r + (R() - 0.5) * 5, c).multiplyScalar(0.55 + R() * 0.55);
          if (rs === 1 && R() < 0.5) rs = 2;
        } else c.copy(rc).multiplyScalar(0.75 + R() * 0.5);
        if (named) {
          if (pid < 0) h = Math.min(h, 0.2 + R() * 0.05);
          c.multiplyScalar((0.24 + 0.15 * R()) * (row < 4 ? 0.72 + row * 0.07 : 1) * (M.narrow ? 0.7 : 1));
        } else if (wall === 'N' && base < 3 && k < 4) c.multiplyScalar(0.42);
        else if (mode !== 2 && (wall !== 'N' || k > 3)) c.multiplyScalar(0.3 + 0.2 * R());
        A.push(x + w / 2, y, -0.012 - R() * 0.024, a);
        B.push(w - 0.0008, h, 0.165 + R() * 0.04, -1);
        C.push(c.r, c.g, c.b, rs + R() * 0.98);
        N.push(pid, id);
        if (pid >= 0) {
          const p = pics[pid];
          p.slots.push([bay, id - id0]);
        }
        id++;
        x += w + Math.abs(a) * 0.16;
      }
    }
    const n = (bay.n = id - id0);
    this.total = id;
    bay.A = new Float32Array(A);
    bay.B = new Float32Array(B);
    bay.C = new Float32Array(C);
    bay.N = new Float32Array(N);
    const inst = (bay.inst = [
        [bay.A, 4],
        [bay.B, 4],
        [bay.C, 4],
        [bay.N, 2],
      ].map(([a, s]) => new T.InstancedBufferAttribute(a, s))),
      H = (r1 - r0) * RH;
    const group = (bay.group = new T.Group()),
      g = (bay.g = this.lod.map(([P, Q, I]) => {
        const q = new T.InstancedBufferGeometry();
        q.setAttribute('position', new T.Float32BufferAttribute(P, 3));
        q.setAttribute('normal', new T.Float32BufferAttribute(Q, 3));
        q.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2));
        q.setIndex(I);
        ['iA', 'iB', 'iC', 'iN'].forEach((m, i) => q.setAttribute(m, inst[i]));
        q.instanceCount = n;
        q.boundingSphere = new T.Sphere(
          new T.Vector3(BAY / 2, base + r0 * RH + H / 2, 0),
          Math.hypot(BAY / 2, H / 2) + 0.3,
        );
        return q;
      })),
      mesh = (bay.mesh = new T.Mesh(g[1], this.mats[mode]));
    group.add(mesh);
    group.matrixAutoUpdate = false;
    group.matrix.makeTranslation(k * BAY, 0, 0).premultiply(WALLS[wall].m);
    group.updateMatrixWorld(true);
    bay.mid = new T.Vector3(BAY / 2, base + r0 * RH + H / 2, 0).applyMatrix4(group.matrixWorld);
    this.bays.push(bay);
    if (this.tokens) this.title(bay);
    return bay;
  }
  // the words arrive after the first picture
  speak(tokens) {
    const ids = new Map(),
      many = new Set(tokens.map((t) => t.k)).size,
      rows = Math.max(1, Math.ceil(many / COLS)),
      CH = Math.max(1, Math.min(24, Math.floor(AH / rows))),
      height = Math.min(AH, rows * CH),
      canvas = document.createElement('canvas');
    if (!tokens.length) return;
    canvas.width = AW;
    canvas.height = height;
    const x = canvas.getContext('2d', { alpha: false });
    words.uCell.value = CH / height;
    x.fillStyle = '#fff';
    x.textBaseline = 'middle';
    const F = body;
    this.tokens = tokens;
    for (const t of tokens) {
      let i = ids.get(t.k);
      if (i === undefined) {
        i = ids.size;
        ids.set(t.k, i);
        const s = t.w.slice(0, 18),
          X = (i % COLS) * CW,
          Y = Math.floor(i / COLS) * CH;
        let z = Math.round(CH * 0.9);
        x.font = `600 ${z}px ${F}`;
        const w = x.measureText(s).width;
        if (w > CW - 10) {
          z = Math.max(10, (z * (CW - 10)) / w);
          x.font = `600 ${z}px ${F}`;
        }
        x.save();
        x.beginPath();
        x.rect(X, Y, CW, CH);
        x.clip();
        x.fillText(s, X + 5, Y + CH / 2 + 1);
        x.restore();
      }
      t.a = i;
    }
    this.ids = ids;
    const t = new T.CanvasTexture(canvas);
    t.format = T.RedFormat;
    t.colorSpace = T.NoColorSpace;
    t.generateMipmaps = true;
    t.minFilter = T.LinearMipmapLinearFilter;
    // One upload serves all the spines and the reading glass. No later
    // search modifies the lettering, only which book carries which word.
    t.onUpdate = () => {
      canvas.width = canvas.height = 1;
      t.onUpdate = null;
    };
    words.tW.value?.dispose();
    words.tW.value = t;
    for (const b of this.bays) this.title(b);
    words.uInk.value = 1;
  }
  title(b) {
    for (let i = 0; i < b.n; i++) b.B[i * 4 + 3] = this.tokens[(b.id0 + i) % this.tokens.length].a;
    b.inst[1].needsUpdate = true;
  }
  word(id) {
    return this.tokens ? this.tokens[id % this.tokens.length] : null;
  }
  // the books of one bay stand on a door, so their place can change
  // which book is at a place on a wall
  at(wall, x, y) {
    const b = this.bays.find(
      (b) => b.wall === wall && b.k === Math.floor(x / BAY) && y >= b.y0 + b.r0 * RH && y < b.y0 + b.r1 * RH,
    );
    if (!b) return null;
    const row = b.r1 - 1 - Math.floor((y - b.y0) / RH),
      lx = x - b.k * BAY,
      from = b.xs[row] - b.id0,
      to = (b.xs[row + 1] ?? b.id0 + b.n) - b.id0;
    for (let i = from; i < to; i++)
      if (b.N[i * 2] < -1.5 && U.uClr.value[-2 - b.N[i * 2]] > 0.02) continue;
      else if (Math.abs(b.A[i * 4] - lx) <= b.B[i * 4] / 2 && y - b.A[i * 4 + 1] < 0.27) return b.id0 + i;
    return null;
  }
  // the slots a new word needs
  slots(pic) {
    const out = [];
    for (const b of this.bays)
      if (pic.on.includes(b.wall) && pic.near(b.k * BAY, b.k * BAY + BAY)) {
        let ch = false;
        for (let i = 0; i < b.n; i++) {
          const X = b.k * BAY + b.A[i * 4],
            Y = b.A[i * 4 + 1],
            on = b.N[i * 2] > -1.5 && X > pic.x && X < pic.x + pic.w && pic.cover(X, Y, 0.262) > 0.04;
          if ((b.N[i * 2] === pic.id) !== on && (on || b.N[i * 2] === pic.id)) {
            b.N[i * 2] = on ? pic.id : -1;
            ch = true;
          }
          if (on) out.push([b, i]);
        }
        if (ch) b.inst[3].needsUpdate = true;
      }
    return (pic.slots = out);
  }
  see(cam, tower) {
    for (const b of this.bays) {
      const d = b.mid.distanceTo(cam);
      b.group.visible = b.tower
        ? tower
        : cam.z < WIDE + 0.4 || (b.wall === 'N' && Math.abs(b.mid.x - 19.2) < 7);
      b.mesh.geometry = b.g[d < 7.5 ? 0 : d < (b.tower ? 9 : 40) ? 1 : 2];
    }
  }
}
