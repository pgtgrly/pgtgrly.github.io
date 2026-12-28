/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Coils. Each one is a strip of paper standing on its edge, with a length, an inner and an outer radius, a pinch and a colour;
// where its paper runs is worked out on the graphics card, so all of them can move at once.
import { gl, Program, buffer, layout, numbers } from '../gpu.js';
import { LIGHT } from './light.js';
import { PAPER } from './paper.js';
import { clamp } from '../kit/shape.js';

export const REST = 6; // numbers a coil keeps, in fours
const NOW = 2; // and the ones that change while it moves
const ROW = 84; // coils in a line of the textures
export const SIZES = [20, 40, 72, 120, 200, 320, 700, 1500, 3200]; // how finely a strip can be cut

/* Where the paper runs. s: 0 at the inner end, 1 at the outer end, more than 1 along a tail */
export const RUN = `
uniform highp sampler2D uRest,uNow; uniform int uFirst,uCuts; uniform float uThick;
struct Coil { vec4 a,b,c,d,e,f,m,q; };
Coil coil(int i){ ivec2 r=ivec2((i%${ROW})*${REST},i/${ROW}),n=ivec2((i%${ROW})*${NOW},i/${ROW}); Coil k; k.a=texelFetch(uRest,r,0); k.b=texelFetch(uRest,r+ivec2(1,0),0); k.c=texelFetch(uRest,r+ivec2(2,0),0); k.d=texelFetch(uRest,r+ivec2(3,0),0); k.e=texelFetch(uRest,r+ivec2(4,0),0); k.f=texelFetch(uRest,r+ivec2(5,0),0); k.m=texelFetch(uNow,n,0); k.q=texelFetch(uNow,n+ivec2(1,0),0); return k; }
float high(Coil k,float f){ return k.a.z+k.m.w+k.q.z*(1.-f)*(1.-.35*f); }
// a: place, height. b: length, outer and inner radius, turn. c: how sharp at both ends, width, bend. e: tail, its curve, off centre, which way round. m: wind, moved by. q: spin, let go, how far the middle stands out
struct Way { float big,small,turns,open; };
Way way(Coil k){ Way w; float tight=sqrt(k.b.x*uThick*1.15/3.1416+4.); float v=k.m.x; w.big=v<1.?mix(min(tight,k.b.y),k.b.y,max(v,0.)):k.b.y*v; w.small=v<1.?mix(1.6,k.b.z,max(v,0.)):k.b.z*v; w.turns=max(k.b.x/(3.1416*(w.big+w.small)),.05); w.open=clamp(k.q.y,0.,1.); return w; }
vec2 round_(Coil k,Way w,float s,out float f){ float t=s*w.turns; float shut=1.-w.open; f=mix(s,min(1.,t/max(w.turns-1.,.35)),shut); float a=-6.2831853*(w.turns-t),p=mix(w.small,w.big,pow(f,1.+.35*shut)); float pin=smoothstep(k.f.z,1.,f)*shut*smoothstep(-.2,.9,k.m.x); vec2 q=vec2(cos(a),sin(a));
  float h=abs(sin(a*.5)),j=abs(cos(a*.5)); q.y*=mix(1.,k.c.z,pin)*pow(max(h,1e-4),k.c.x*pin)*pow(max(j,1e-4),k.c.y*pin); q*=(p+min(p*.035,(w.big-w.small)/max(w.turns-1.,.6)*.2)*sin(a*.7+k.d.w*40.)*(1.-f)*f*4.); q.x-=k.e.z*w.big*(1.-f)*shut; q.y+=k.c.w*pin*(q.x*q.x/max(w.big,1.)-w.big*.4); return q; }
vec2 run(Coil k,Way w,float s,out float f){ vec2 q; if(s<=1.)q=round_(k,w,s,f); else { float g; vec2 e=round_(k,w,1.,g),d=normalize(e-round_(k,w,.99,g)); float l=(s-1.)*k.e.x,c=k.e.y+(k.m.x-1.)*.02; vec2 n=vec2(-d.y,d.x); q=abs(c)<1e-4?e+d*l:e+d*sin(c*l)/c+n*(1.-cos(c*l))/c; f=1.; }
  if(w.open>0.){ float g; q-=round_(k,w,.5,g)*w.open; } q.y*=k.e.w; float a=k.b.w+k.q.x,c=cos(a),z=sin(a); return vec2(q.x*c-q.y*z,q.x*z+q.y*c); }
`;
const STAND = `
uniform mat4 uAll;
void main(){ int cut=gl_VertexID/6,c=gl_VertexID%6; Coil k=coil(gl_InstanceID+uFirst); if(k.m.x<-.5){ gl_Position=vec4(2.,2.,2.,1.); return; } Way w=way(k); float whole=k.e.x>0.?1.+k.f.x:1.,s=float(cut)/float(uCuts)*whole; if(s>1.)s=1.+(s-1.)/k.f.x;
  float f,g; vec2 p=run(k,w,s,f),p2=run(k,w,s+.004,g); vec2 t=normalize(p2-p+vec2(1e-6,0.)),n=vec2(-t.y,t.x)*k.e.w; int face=c/2; float up=face==1?1.:float(c%2),side=face==0?1.:face==2?-1.:float(c%2)*2.-1.; if(face==2)up=1.-up;
  vP=vec3(k.a.xy+k.m.yz+p+n*side*uThick*.5,high(k,f)+up*k.a.w); vN=vec3(n*side,0.); vAcross=float(c%2)*2.-1.; vFace=face==1?1.:0.; vHigh=vec3(up*k.a.w,k.a.w,high(k,f)); float d=(w.big-w.small)/max(w.turns-1.,.6)*mix(1.,k.c.z,.35)+k.q.z*.12;
  vGap=side>0.?(f>=.999?d*k.f.w:d):(s<.12?w.small*1.6:d); vAlong=vec2(s*k.b.x,f); float dye=smoothstep(k.d.z-.02,k.d.z+.02,f); vC=mix(ink(k.d.y),ink(k.d.x),dye); vSeed=k.d.w; gl_Position=uAll*vec4(vP,1.); }`;
const THIN = `
uniform mat4 uAll; uniform float uFlat; flat out vec3 vC;
vec3 ink(float v){ return pow(vec3(mod(floor(v/65536.),256.),mod(floor(v/256.),256.),mod(v,256.))/255.,vec3(2.2)); }
void main(){ int cut=gl_VertexID/2,c=gl_VertexID%2; Coil k=coil(gl_InstanceID+uFirst); vC=ink(k.d.x); if(k.m.x<-.5){ gl_Position=vec4(2.,2.,2.,1.); return; } Way w=way(k); float whole=k.e.x>0.?1.+k.f.x:1.,s=float(cut)/float(uCuts)*whole; if(s>1.)s=1.+(s-1.)/k.f.x;
  float f,g; vec2 p=run(k,w,s,f); if(uFlat>0.){ vec2 t=normalize(run(k,w,s+.004,g)-p+vec2(1e-6,0.)); p+=vec2(-t.y,t.x)*(float(c)-.5)*uFlat; } gl_Position=uAll*vec4(k.a.xy+k.m.yz+p,uFlat>0.?0.:high(k,f)+float(c)*k.a.w,1.); }`;

const cuts = new Map();
/* the walls and the edge of a strip cut into n pieces, as triangles between numbered corners */
function mesh(n) {
  // corners are numbered with 16 bits: six for every cut
  const [full, thin] = [[], []];
  for (let i = 0; i < n; i++) {
    const [a, b] = [i * 6, i * 6 + 6];
    for (const f of [0, 2, 4]) full.push(a + f, b + f, a + f + 1, a + f + 1, b + f, b + f + 1);
    thin.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
  }
  const make = (list) => ({
    n: list.length,
    shape: layout([], buffer(new Uint16Array(list), gl.ELEMENT_ARRAY_BUFFER)),
  });
  return { full: make(full), thin: make(thin) };
}

export const colour = (hex) => parseInt(hex.slice(1), 16);
const DEFAULT = {
  z: 0,
  h: 16,
  inner: 3,
  turn: 0,
  sharp: 0,
  sharp2: 0,
  width: 1,
  bend: 0,
  a: '#c22',
  b: null,
  split: 0,
  tail: 0,
  curve: 0,
  off: 0,
  way: 1,
  pin: 0.4,
  room: 1.6,
};
/* A list of coils: { x, y, r, turns, …DEFAULT }. Every coil can be wound and moved through `now` */
export class Coils {
  constructor(list) {
    const all = list.map((c) => ({ ...DEFAULT, ...c }));
    for (const c of all) {
      c.long = c.turns * Math.PI * (c.r + c.inner);
      const need = c.turns * clamp(17 + (c.r + c.inner) * 0.4, 20, 64) + (c.tail ? c.tail / 7 : 0);
      c.size = SIZES.findIndex((n, i) => n >= need || i === SIZES.length - 1);
    }
    all.sort((a, b) => a.size - b.size);
    this.list = all;
    const rows = Math.max(1, Math.ceil(all.length / ROW));
    const rest = new Float32Array(ROW * REST * rows * 4);
    this.now = new Float32Array(ROW * NOW * rows * 4);
    this.rows = rows;
    this.rest = rest;
    this.groups = [];
    all.forEach((c, i) => {
      const a = c.a ?? '#cc2222';
      rest.set(
        [
          c.x, c.y, c.z, c.h,
          c.long, c.r, c.inner, c.turn,
          c.sharp, c.sharp2, c.width, c.bend,
          colour(a), colour(c.b ?? a), c.split, (i * 0.6180339) % 1,
          c.tail, c.curve, c.off, c.way,
          c.tail ? (c.tail / c.long) * 1.3 : 0, 0, c.pin, c.room,
        ],
        i * REST * 4,
      ); // prettier-ignore
      this.now[i * NOW * 4] = 1;
      const g = this.groups.at(-1);
      if (g?.size === c.size) g.n++;
      else this.groups.push({ size: c.size, from: i, n: 1 });
    });
    this.maps = {
      uRest: numbers(rest, ROW * REST, rows),
      uNow: numbers(this.now, ROW * NOW, rows),
    };
    this.box = all.reduce(
      (b, c) => [
        Math.min(b[0], c.x - c.r * 1.3),
        Math.min(b[1], c.y - c.r * 1.3),
        Math.max(b[2], c.x + c.r * 1.3),
        Math.max(b[3], c.y + c.r * 1.3),
      ],
      [9e9, 9e9, -9e9, -9e9],
    );
  }
  set(i, wind, dx = 0, dy = 0, dz = 0, spin = 0, open = 0, out = 0) {
    const k = i * NOW * 4,
      a = this.now;
    a[k] = wind;
    a[k + 1] = dx;
    a[k + 2] = dy;
    a[k + 3] = dz;
    a[k + 4] = spin;
    a[k + 5] = open;
    a[k + 6] = out;
  }
  /* another sheet of paper for one of them, all of it or only the inner part; sendRest() afterwards */
  dye(i, a, b = a) {
    const at = i * REST * 4 + 12;
    [this.rest[at], this.rest[at + 1]] = [a, b];
  }
  sendRest() {
    gl.bindTexture(gl.TEXTURE_2D, this.maps.uRest);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, ROW * REST, this.rows, gl.RGBA, gl.FLOAT, this.rest);
  }
  send() {
    gl.bindTexture(gl.TEXTURE_2D, this.maps.uNow);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, ROW * NOW, this.rows, gl.RGBA, gl.FLOAT, this.now);
  }
}

let [seen, thin] = [null, null];
export function programs(looks) {
  seen = new Program(RUN + PAPER.out + STAND, `#define LOOKS ${looks}\n` + LIGHT + PAPER.seen);
  thin = new Program(RUN + THIN, `flat in vec3 vC; out vec4 o; void main(){ o=vec4(vC,1.); }`);
}
/* kind: 'full' as the eye sees them, 'thin' for shadows, or flat on the card, uFlat wide */
export function drawCoils(list, values, kind = 'full') {
  const p = kind === 'full' ? seen : thin;
  p.use(values);
  for (const c of list) {
    p.use(c.maps);
    for (const { size, from, n } of c.groups) {
      const cut = SIZES[Math.max(0, size - (kind === 'full' ? 0 : 1))];
      if (!cuts.has(cut)) cuts.set(cut, mesh(cut));
      const m = cuts.get(cut)[kind];
      gl.uniform1i(p.places.uFirst.at, from);
      gl.uniform1i(p.places.uCuts.at, cut);
      gl.bindVertexArray(m.shape);
      gl.drawElementsInstanced(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0, n);
    }
  }
}
export const forget = () => cuts.clear();
