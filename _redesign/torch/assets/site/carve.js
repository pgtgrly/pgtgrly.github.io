/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The carver's and the painter's work: drawings in, a stone wall out. A wall is drawn on two canvases in metres (what is cut, what is painted), then turned once into a height, a slope and a colour for every few millimetres.
import * as T from './kit/three.min.js';
import { GLSL } from './kit/look.js';

/* how far every cut pixel is from the edge of its cut, in metres (exact, two sweeps of parabolas) */
function depths(wall, most) {
  // half the size is plenty for a slope this wide, and four times as quick
  const f0 = wall.k > 200 ? 2 : 1;
  const [W, H, k] = [Math.round(wall.W / f0), Math.round(wall.H / f0), wall.k / f0];
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x0 = c.getContext('2d', { willReadFrequently: true });
  x0.drawImage(wall.cut.canvas, 0, 0, W, H);
  const px = x0.getImageData(0, 0, W, H).data;
  const f = new Float32Array(W * H);
  for (let i = 0; i < f.length; i++) f[i] = px[i * 4] > 127 ? 1e9 : 0;
  const n = Math.max(W, H);
  const v = new Int32Array(n);
  const z = new Float32Array(n + 1);
  const g = new Float32Array(n);
  const sweep = (at, step, len) => {
    let any = false;
    for (let q = 0; q < len; q++) {
      g[q] = f[at + q * step];
      if (g[q]) any = true;
    }
    if (!any) return;
    let j = 0;
    v[0] = 0;
    z[0] = -1e9;
    z[1] = 1e9;
    for (let q = 1; q < len; q++) {
      let s = (g[q] + q * q - (g[v[j]] + v[j] * v[j])) / (2 * q - 2 * v[j]);
      while (s <= z[j]) {
        j--;
        s = (g[q] + q * q - (g[v[j]] + v[j] * v[j])) / (2 * q - 2 * v[j]);
      }
      j++;
      v[j] = q;
      z[j] = s;
      z[j + 1] = 1e9;
    }
    j = 0;
    for (let q = 0; q < len; q++) {
      while (z[j + 1] < q) j++;
      f[at + q * step] = (q - v[j]) ** 2 + g[v[j]];
    }
  };
  for (let x = 0; x < W; x++) sweep(x, W, H);
  for (let y = 0; y < H; y++) sweep(y * W, 1, W);
  const out = new Uint8Array(W * H);
  for (let i = 0; i < f.length; i++) out[i] = Math.min(255, (Math.sqrt(f[i]) / k / most) * 255);
  return { data: out, W, H };
}

const REACH = 0.12; // the widest half-stroke that is measured, metres
const BAKE = `${GLSL.NOISE}
uniform sampler2D tCut,tDye,tFar;uniform vec2 uM,uPx;uniform vec4 uCare,uFlat;uniform float uAt,uSeed,uKept,uSoot,uSand,uWild;
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s;}
// the fine net that old plaster gets: mostly along the squares it was laid in, here and there a patch of cells, never two the same size
vec2 h2(vec2 p){return vec2(h21(p),h21(p+17.3));}
float craze(vec2 p){float here=smoothstep(.55,.72,fb(p*.62+uSeed*4.1));if(here<=0.)return 0.;vec2 w=p+.045*vec2(fb(p*5.)-.5,fb(p*5.+9.)-.5);vec2 q=w/.215,i=floor(q+.5),e=abs(q-i);float lx=smoothstep(.012,.004,e.x)*step(.55,h21(vec2(i.x,floor(q.y))+uSeed)),ly=smoothstep(.012,.004,e.y)*step(.62,h21(vec2(floor(q.x),i.y)+uSeed+40.));
float big=mix(5.,13.,smoothstep(.35,.7,fb(p*1.3+uSeed*2.7)));big=floor(big/4.)*4.+3.;vec2 g=w*big,c=floor(g),f=fract(g),mr,mg;float md=8.,d=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),r=o+h2(c+o)*.92+.04-f;float a=dot(r,r);if(a<md){md=a;mr=r;mg=o;}}for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 o=mg+vec2(x,y),r=o+h2(c+o)*.92+.04-f;if(dot(mr-r,mr-r)>1e-5)d=min(d,dot(.5*(mr+r),normalize(r-mr)));}
float net=smoothstep(.0022*big,.0006*big,d)*smoothstep(.60,.70,fb(p*1.7+uSeed*6.))*smoothstep(.40,.55,fb(p*9.+3.));return max(max(lx,ly)*smoothstep(.42,.55,fb(p*3.1+7.)),net*.8)*here;}
// the hill's own stone: uneven beds of it, each worn back differently, split here and there. x: how far back, y: which bed, z: how open the split
vec3 beds(vec2 m){float y=m.y*3.+2.3*(fb(vec2(m.x*.22,m.y*.55)+uSeed)-.5)+.5*(fb(m*1.4+uSeed)-.5)+.10*fb(m*7.);float b=floor(y),f=y-b;if(mod(b,2.)>.5&&h21(vec2(b,uSeed+9.))>.35){b-=1.;f+=1.;}float in0=h21(vec2(b,uSeed)),in1=h21(vec2(b-2.,uSeed+1.));float back=mix(max(in0,in1),in0,smoothstep(0.,.16+.3*in1,f));float x=m.x*(.32+.7*in0)+in1*9.+.7*fb(m*1.9+b);float j=floor(x),e=x-j;back+=.25*(h21(vec2(j,b+uSeed))-.5)*smoothstep(0.,.09,e)*smoothstep(1.,.91,e);float wide=.004+.016*fb(m*2.+b);float gap=max(smoothstep(wide,0.,min(e,1.-e))*step(.55,h21(vec2(j,b+5.))),smoothstep(.07,0.,f)*smoothstep(.42,.55,fb(m*vec2(1.1,3.)+b)));return vec3(back,in0,gap);}
// the parts of the hill that somebody made smooth: round the door, and one more
float wilds(vec2 m){vec2 e=max(uCare.xy-m,m-uCare.xy-uCare.zw),g=max(uFlat.xy-m,m-uFlat.xy-uFlat.zw);float r=.16*(fb(m*4.)-.5);return uWild*smoothstep(-.02,.20,max(e.x,e.y)+r)*(uFlat.z>0.?mix(.16,1.,smoothstep(-.02,.14,max(g.x,g.y)+r*.5)):1.);}
vec4 soft(vec2 u,float r){vec4 s=texture2D(tCut,u)*2.;for(int i=0;i<10;i++){float a=float(i)*2.4,k=sqrt((float(i)+.7)/10.)*r;s+=texture2D(tCut,u+vec2(cos(a),sin(a))*k/uM);}return s/12.;}
vec4 near(sampler2D t,vec2 u){vec4 s=texture2D(t,u)*4.;for(int i=0;i<8;i++){float a=float(i)*.7854;s+=texture2D(t,u+vec2(cos(a),sin(a))*(mod(float(i),2.)<.5?1.4:2.2)*uPx)*(mod(float(i),2.)<.5?2.:1.);}return s/16.;}
// a crack: the thin place between two sides of a slow noise
float crack(vec2 p,float w){float n=fb(p*.55+uSeed)-.5+(fb(p*7.)-.5)*.05;return smoothstep(w,0.,abs(n))*smoothstep(.52,.62,fb(p*.4+uSeed*2.+9.));}
`;
/* The stone itself. care: x, y, width, height of a part that the years have been kind to */
// The same three finishing passes recur on every wall. Retain shaders, never the temporary canvases.
const passes = new WeakMap();
function brush(look, source, u) {
  if (!passes.has(look)) passes.set(look, new Map());
  const saved = passes.get(look);
  if (!saved.has(source)) saved.set(source, look.mat(source, {}));
  const m = saved.get(source);
  // Three holds this uniform table after linking. Point its entries to
  // the new pigment and depth maps, leaving the table itself in place.
  Object.assign(m.uniforms, u);
  m.uniformsNeedUpdate = true;
  return m;
}
export function bake(
  look,
  wall,
  {
    care = [0, 0, 0, 0],
    kept = 0,
    soot = 1,
    sand = 0,
    wild = 0,
    flat = [0, 0, 0, 0],
    at = 0,
    seed = 1,
    deep = 0.045,
    sunk = 0.011,
    gold = 0,
  } = {},
) {
  const { W, H, w, h } = wall;
  const tex = (c, linear) => {
    const t = new T.CanvasTexture(c.canvas);
    t.flipY = true;
    t.generateMipmaps = false;
    t.minFilter = T.LinearFilter;
    t.colorSpace = linear ? T.NoColorSpace : T.NoColorSpace;
    t.premultiplyAlpha = false;
    return t;
  };
  const cut = tex(wall.cut, true);
  const dye = tex(wall.dye);
  const deepest = wall.deep ? depths(wall, REACH) : { data: new Uint8Array(4), W: 2, H: 2 };
  const far = new T.DataTexture(deepest.data, deepest.W, deepest.H, T.RedFormat, T.UnsignedByteType);
  far.flipY = true;
  far.minFilter = far.magFilter = T.LinearFilter;
  far.unpackAlignment = 1;
  far.needsUpdate = true;
  const RT = (type, mips) => {
    const t = new T.WebGLRenderTarget(W, H, {
      type,
      depthBuffer: false,
      minFilter: mips ? T.LinearMipmapLinearFilter : T.LinearFilter,
      magFilter: T.LinearFilter,
      generateMipmaps: mips,
    });
    t.texture.anisotropy = Math.min(8, look.r.capabilities.getMaxAnisotropy());
    return t;
  };
  const rough = RT(T.HalfFloatType, false);
  const shape = RT(T.HalfFloatType, true);
  const colour = RT(T.UnsignedByteType, true);
  const u = {
    tCut: { value: cut },
    tDye: { value: dye },
    tFar: { value: far },
    uM: { value: new T.Vector2(w, h) },
    uPx: { value: new T.Vector2(1 / W, 1 / H) },
    uCare: { value: new T.Vector4(...care) },
    uFlat: { value: new T.Vector4(...flat) },
    uAt: { value: at },
    uSeed: { value: seed },
    uKept: { value: kept },
    uSoot: { value: soot },
    uSand: { value: sand },
    uWild: { value: wild },
    tH: { value: rough.texture },
  };
  const lost = `vec2 m=vUv*uM;vec2 c0=(m-uCare.xy)/max(uCare.zw,.01);float kind=uCare.z>0.?smoothstep(-.06,.06,min(min(c0.x,1.-c0.x)*uCare.z,min(c0.y,1.-c0.y)*uCare.w)):0.;
float gone=smoothstep(.0,.014,fb(m*1.35+uSeed*7.)+.1*(fb(m*11.)-.5)-.665-.12*max(kind,uKept)+.05*smoothstep(.5,0.,m.y));float ck=max(max(crack(m,.0045),crack(m*1.9+31.,.004)*.7),craze(m)*.55);`;
  look.blit(
    brush(
      look,
      `${BAKE}void main(){${lost}vec4 c=near(tCut,vUv),b=soft(vUv,.011);float d=near(tFar,vUv).r*${REACH};
float body=smoothstep(.12,.88,c.g);float h=-${sunk}*body+${sunk}*.8*smoothstep(.45,1.,b.g)*body-.0035*c.b;
float edge=.0035*(vn(m*38.)-.5)+.002*(vn(m*90.)-.5);float dd=max(d-max(edge,0.),0.);float v=min(dd*1.05,${deep}+.004*(fb(m*9.)-.5));v+=.0016*(vn(vec2(m.x*34.+m.y*21.,m.y*30.-m.x*18.))-.5)*smoothstep(0.,.01,dd);h-=v;
float plain=1.-max(body,smoothstep(0.,.004,d));h+=(.0055*(fb(m*2.1+uSeed)-.5)+.0016*(fb(m*17.)-.5))*(.35+.65*plain);
float rockh=-.0065+.007*(fb(m*13.)-.5)+.004*(abs(vn(vec2(m.x*22.,m.y*9.)+fb(m*4.)*3.)-.5));h=mix(h,min(h,rockh-.6*v),gone);h-=.006*ck;
if(uSand>0.){float e=min(m.y,uM.y-m.y),lie=uSand*smoothstep(-.12,.16,fb(m*1.7+uSeed)-.40+.35*exp(-e*3.));float top=.004*(fb(m*5.)-.5)+.0016*(fb(m*vec2(26.,19.))-.5)-.0135*body-.012*smoothstep(0.,.02,d);h=mix(h,max(h,top),lie);ck*=1.-lie;gone*=1.-.5*lie;}if(uWild>0.){float wild=wilds(m);m.x+=uAt;vec3 k=beds(m);h=mix(h,-.055*k.x-.026*k.z-.10*fb(m*.9+uSeed)-.045*fb(m*3.4+uSeed)-.022*fb(m*vec2(8.,17.))-.006*fb(m*46.)+.05,wild);gone*=1.-wild;ck*=1.-wild;}gl_FragColor=vec4(h,gone,ck,d);}`,
      u,
    ),
    rough,
  );
  look.blit(
    brush(
      look,
      `uniform sampler2D tH;uniform vec2 uM,uPx;float H(vec2 o){return texture2D(tH,vUv+o*uPx).x;}
void main(){vec2 s=1./(uM*uPx);float h=H(vec2(0));vec2 g=vec2(H(vec2(1,0))-H(vec2(-1,0)),H(vec2(0,1))-H(vec2(0,-1)))*.5*s;vec3 n=normalize(vec3(-g,1.));float o=0.;for(int i=0;i<20;i++){float a=float(i)*2.4,r=1.5+float(i)*1.3;o+=clamp((H(vec2(cos(a),sin(a))*r)-h)*s.x/r,0.,1.2);}gl_FragColor=vec4(h,n.xy,clamp(1.-o/20.*1.25,0.,1.));}`,
      u,
    ),
    shape,
  );
  look.blit(
    brush(
      look,
      `${BAKE}uniform sampler2D tH;void main(){vec2 m=vUv*uM;float kind=uCare.z>0.?smoothstep(-.06,.06,min(min((m.x-uCare.x)/max(uCare.z,.01),1.-(m.x-uCare.x)/max(uCare.z,.01))*uCare.z,min((m.y-uCare.y)/max(uCare.w,.01),1.-(m.y-uCare.y)/max(uCare.w,.01))*uCare.w)):0.;vec4 t=texture2D(tH,vUv),d=texture2D(tDye,vUv);float dp=t.w,gone=t.y;
float a=fb(m*1.1+uSeed*3.),b=fb(m*6.+uSeed),e=fb(m*31.);vec3 plaster=mix(vec3(.60,.475,.315),vec3(.74,.62,.44),a)*(.82+.36*b)*(.93+.14*e),rock=mix(vec3(.50,.385,.25),vec3(.66,.53,.36),b)*(.8+.4*e);
vec3 c=mix(plaster,plaster*vec3(.62,.5,.4),smoothstep(.55,.8,fb(m*.8+20.))*.55);
vec3 p=d.rgb/max(d.a,.02);p*=p;float worn=smoothstep(.62+.14*max(kind,uKept),.40+.14*max(kind,uKept),fb(m*8.+uSeed*5.)+.35*(fb(m*46.)-.5));float k=d.a*(1.-.72*(1.-worn));k*=.86+.14*vn(vec2(m.x*60.,m.y*240.));p*=.78+.44*fb(vec2(m.x*18.,m.y*70.));c=mix(c,p,clamp(k,0.,1.));
float leaf=${gold}.*smoothstep(${deep}*.8,${deep}*.93,dp)*smoothstep(.34,.42,fb(m*7.+uSeed*9.)+.22*(vn(m*70.)-.5));float flank=smoothstep(.0,.004,dp)*(1.-smoothstep(${deep}*.9,${deep},dp));c=mix(c,vec3(.62,.49,.32)*(.80+.40*b),flank*.8);c=mix(c,vec3(.36,.13,.05),smoothstep(${deep}*.86,${deep},dp)*${gold}.);c=mix(c,vec3(1.,.72,.29),leaf);
c=mix(c,rock,gone*(1.-leaf));c*=1.-.6*t.z;if(uWild>0.){float wild=wilds(m);m.x+=uAt;vec3 k=beds(m);vec3 s=mix(vec3(.58,.41,.26),vec3(.76,.60,.42),k.y*.6+.4*fb(m*.7+4.))*(.78+.34*b)*(.80+.4*fb(m*24.));s=mix(s,s*vec3(.60,.42,.31),smoothstep(.55,.75,fb(vec2(m.x*2.1,m.y*.3)+uSeed*3.))*.4);s*=1.-.6*k.z;c=mix(c,s,min(1.,wild*3.));}if(uSand>0.){float e=min(m.y,uM.y-m.y),lie=uSand*smoothstep(-.12,.16,fb(m*1.7+uSeed)-.40+.35*exp(-e*3.));c=mix(c,vec3(.60,.45,.27)*(.72+.5*fb(m*24.)),lie);}float soot=smoothstep(.45,1.02,vUv.y+.25*(fb(m*vec2(1.6,.5)+3.)-.5));c*=mix(vec3(1.),vec3(.42,.36,.31),soot*.8*uSoot*(1.-leaf));float damp=smoothstep(.55,.0,m.y+.35*(a-.5));c*=mix(vec3(1.),vec3(.7,.62,.54),damp);
gl_FragColor=vec4(sqrt(clamp(c,0.,1.)),leaf);}`,
      u,
    ),
    colour,
  );
  look.r.setRenderTarget(null);
  for (const t of [cut, dye, far, rough]) t.dispose();
  u.tCut.value = u.tDye.value = u.tFar.value = u.tH.value = null;
  wall.cut.canvas.width = wall.dye.canvas.width = 1;
  return { shape, colour, w, h };
}

/* A wall is worked twice: roughly and at once, so there is something to see, then again in full when there is a quiet moment.
   draw(scale) gives a Wall. first, full: pixels to the metre. What comes back stays the same object; the pictures in it get better. */
const lowPower = document.documentElement.hasAttribute('data-low-power');
const waiting = [];
const walls = new Map();
function release(pic) {
  pic.shape.dispose();
  pic.colour.dispose();
}
function put(job, pic) {
  job.out.shape.value = pic.shape.texture;
  job.out.colour.value = pic.colour.texture;
  job.now = pic;
}
// Keep the full carvings here and in the room we just came from.
// The smaller print stays on the wall elsewhere, ready to walk back into.
export function keepRooms(here, previous) {
  for (const job of walls.values()) {
    if (!job.small || job.room === here || job.room === previous) continue;
    release(job.now);
    put(job, job.small);
    job.small = null;
    waiting.push(job);
  }
}
export function releaseSheets() {
  for (let i = waiting.length - 1; i >= 0; i--) if (!waiting[i].shared) waiting.splice(i, 1);
  for (const [out, job] of walls) {
    if (job.shared) continue;
    release(job.now);
    if (job.small) release(job.small);
    walls.delete(out);
  }
}
export function sheet(look, draw, how = {}, { first = 90, full = 260, room = 0, shared = false } = {}) {
  const make = (k) => bake(look, draw(k), how);
  const now = make(first);
  const out = {
    shape: { value: now.shape.texture },
    colour: { value: now.colour.texture },
    w: now.w,
    h: now.h,
  };
  const job = { out, now, room, shared };
  walls.set(out, job);
  // Shape and colour together cost sixteen bytes per pixel including
  // their mipmaps. On small GPUs a finished pair fits within 8 MiB.
  const cap = lowPower ? 5e5 : Math.min(innerWidth, innerHeight) < 600 ? 940000 : 1880000;
  const detail = Math.min(full, Math.floor(Math.sqrt(cap / (out.w * out.h))));
  if (detail <= first || (lowPower && detail < first * 1.21)) return out;
  job.go = () => {
    const better = make(detail);
    // Common stone spans the walk. Don't keep two copies of little
    // panels or of the floor, ceiling and doorways shared by every room.
    if (shared || detail < first * 1.45 || out.w * out.h * detail * detail < 65000) release(job.now);
    else job.small = job.now;
    put(job, better);
    if (!job.small) job.go = null;
  };
  waiting.push(job);
  return out;
}
/* one wall, in full: the ones in this room first. false when there is nothing left to do */
export function sharpen(room, only = false) {
  let i = waiting.findIndex((w) => w.room === room);
  if (i < 0) {
    if (only || !waiting.length) return false;
    i = 0;
  }
  waiting.splice(i, 1)[0].go();
  return true;
}
