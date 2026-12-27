/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The brush. A stroke is up to eight places in the valley with a pressure at each; the card turns it into a ribbon of hairs that swells, dries, breaks and pools.
import { HEAD } from './gpu.js';
import { onMap } from './wake.js';

export const LINE = 0; // pressed at both ends, lean between them
export const TAPER = 1; // laid down fat, lifted to a point
export const SWELL = 2; // pointed, full, pointed
export const BROAD = 3; // the side of a big brush
export const DAB = 4; // one touch
export const DISC = 5; // round
export const TRAIL = 6; // a piece of a longer stroke: `load` where it begins, `dip` where it ends, `shift` how much of the stroke came before it

export const FLAT = 1; // lies on the ground instead of facing us
export const BODY = 2; // hides what is behind it
export const GROWS = 4; // is not there while the land sleeps
export const SLEEPS = 8; // is only there while the land sleeps
export const HUSH = 16; // no ink, only the body
export const FLOWS = 32; // slides along its own path, as water does
export const SWAYS = 64; // bends in the wind, from its root
export const FACES = 128; // its places are measured from `pivot`: to our right, up, and towards us
export const SOAKS = 256; // wakes bit by bit along its way, not all at once
export const BEGINS = 512; // a TRAIL whose hairs land here
export const ENDS = 1024; // a TRAIL whose hairs leave the paper here
export const OVER = 2048; // lies on top of the whole picture, as the visitor's own ink does

const POINTS = 8;
const SIZE = (POINTS + 5) * 4;
const LONG = 28;
const SHORT = 9;
const FAR = 42; // from here on, half as many will do

// ink from colour: how much of each part of the light a full stroke takes away
export const pigment = (hex, strength = 1) =>
  [16, 8, 0].map(
    (s) => -Math.log(Math.max(0.02, ((parseInt(hex.slice(1), 16) >> s) & 255) / 255)) * strength,
  );
export const SUMI = pigment('#1b1a1c');

const VERTEX = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
layout(location=0) in vec4 p0; layout(location=1) in vec4 p1; layout(location=2) in vec4 p2; layout(location=3) in vec4 p3;
layout(location=4) in vec4 p4; layout(location=5) in vec4 p5; layout(location=6) in vec4 p6; layout(location=7) in vec4 p7;
layout(location=8) in vec4 A; layout(location=9) in vec4 B; layout(location=10) in vec4 C; layout(location=11) in vec4 D; layout(location=12) in vec4 E;
uniform mat4 view; uniform vec3 eye, right, up, back; uniform vec2 size; uniform float focal, unit, seg, body, beat, squash, time; uniform vec4 land, gust; uniform sampler2D wakes;
out vec2 uv, spot; out float half_, run, dry; flat out vec3 cold, warm; flat out vec4 K; flat out vec3 M; out float faint;
vec4 P[8]; int flags;
vec4 on(float u){ float t=clamp(u,0.,1.)*7.; int i=min(int(t),6); t-=float(i);
  vec4 a=P[max(i-1,0)], b=P[i], c=P[i+1], d=P[min(i+2,7)];
  vec4 r=.5*((2.*b)+(c-a)*t+(2.*a-5.*b+4.*c-d)*t*t+(3.*b-a-3.*c+d)*t*t*t); r.w=mix(b.w,c.w,t);
  if((flags&128)!=0) r.xyz=E.xyz+right*r.x+up*r.y+back*r.z; return r; }
vec4 lens(vec3 p){ return view*vec4(p,1.); }
float hash(float n){ return fract(sin(n*12.9898)*43758.5453); }
float wave(float x,float s){ float i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(hash(i+s*57.),hash(i+1.+s*57.),f)*2.-1.; }
float press(float u,float k){
  if(k<.5) return (.62+.5*exp(-u*16.)+.38*exp(-(1.-u)*15.))*smoothstep(-.02,.03,u)*(1.-smoothstep(.985,1.02,u)*.7);
  if(k<1.5) return pow(max(1.-u,0.),.75)*(.5+.5*smoothstep(0.,.14,u))*1.05+.02;
  if(k<2.5) return pow(max(sin(3.14159*pow(u,.85)),0.),.8)+.02;
  if(k<3.5||k>5.5) return 1.;
  if(k<4.5) return sqrt(max(sin(3.14159*pow(u,.72)),0.));
  return sqrt(max(1.-(2.*u-1.)*(2.*u-1.),0.)); }
void main(){
  flags=int(B.w+.5); gl_Position=vec4(2.,2.,2.,1.);
  vec4 w=texture(wakes,(D.xy-land.xy)/land.zw);
  float turn=D.z*.6, wet=smoothstep(turn,turn+.4,w.g), grown=smoothstep(turn,turn+.4,w.b); // each stroke has its turn as the colour comes through, and what moves comes last
  float there=(flags&4)!=0?grown:1.;
  if(there<.01) return;
  P=vec4[8](p0,p1,p2,p3,p4,p5,p6,p7);
  float u=floor(float(gl_VertexID)*.5)/seg, side=float(gl_VertexID&1)*2.-1.;
  float k=A.w, seed=B.x, s0=0., s1=there;
  if((flags&32)!=0){ float t=fract(seed*7.3+time*2.6/(B.y*1.5+1.)); s0=clamp(t*1.6-.6,0.,1.); s1=clamp(t*1.6,0.,1.); } // water: the stroke is a window that runs along the path
  float s=mix(s0,s1,u);
  vec4 c=on(s); vec3 q=c.xyz, lean=vec3(0.);
  if((flags&64)!=0){ float h=max(q.y-E.y,0.), gd=length(E.xz-gust.xy)-gust.z;
    float wind=.05*sin(time*1.6+E.x*.35+E.z*.22+seed*1.5)+.035*sin(time*3.1+E.x*.9+seed*5.)+gust.w*exp(-gd*gd*.02);
    lean=right*wind*h*w.b*min(h*1.4+.25,2.); lean.y-=abs(wind)*h*.35*w.b; q+=lean; }
  vec4 at=lens(q); float far=at.w, scale=focal/max(far,.1);
  if(far<.4) return;
  float hw=A.x*max(c.w,0.)*press(u,k);
  hw*=1.+.34*wave(u*B.y*.9/max(A.x*6.,.2)+seed*9.,seed)*(k>5.5?.0:k>3.5?.3:1.);
  float px=hw*scale, least=.62*unit; faint=min(1.,px/least+.12)*smoothstep(.0,.3,c.w);
  float pw=max(px,least)*(k>3.5||(flags&2)!=0?there:1.);
  vec4 clip; float pad=(pw+1.5*unit)/max(pw,.01), e=.012;
  vec4 a4=on(max(s-e,0.)), b4=on(min(s+e,1.));
  if((flags&1)!=0){
    vec2 t=normalize((b4.xz-a4.xz)/vec2(1.,squash)+1e-5); q+=vec3(-t.y,0.,t.x*squash)*hw*pad*side; clip=lens(q);
  } else {
    vec4 sa=lens(a4.xyz+lean), sb=lens(b4.xyz+lean);
    vec2 dir=(sb.xy/sb.w-sa.xy/sa.w)*size; dir=length(dir)>1e-4?normalize(dir):vec2(1.,0.); vec2 n=vec2(-dir.y,dir.x);
    // the hand is never quite steady, and never the same twice
    float shake=wave(u*B.y*1.7/max(A.x*10.,.4)+seed*31.+beat*3.1,seed+beat)*min(pw*.35,1.1*unit)*(k>2.5?0.:1.);
    float beside=k>5.5?0.:E.w*c.w*scale; // a line that keeps to one side of its path, whichever side we look from
    clip=at; clip.xy+=(n*(side*pw*pad+shake-beside))*2./size*at.w;
  }
  // lines sit just in front of what they describe
  vec4 near=lens(q+normalize(eye-q)*(min(A.x*2.+.12+far*.006,far*.3)*(1.-body)+body*A.x*.3));
  clip.z=(flags&2048)!=0?-.98*clip.w:near.z/near.w*clip.w;
  uv=vec2(u,side*pad); half_=pw; run=B.y*scale*(s1-s0);
  spot=D.xy; if((flags&256)!=0) spot=q.z<-105.?vec2(q.x,-106.-q.y):q.xz;                    // the far mountains stand up in the map: their foot is where the valley ends
  float awake=(flags&4)!=0?1.:wet;
  dry=1.-A.z; warm=C.rgb*A.y*mix(1.,.62,smoothstep(60.,230.,far)); cold=vec3(dot(warm,vec3(.333)))*C.a;
  K=vec4(k,seed,awake,B.z); M=vec3(D.w,E.w*scale,B.w);
  gl_Position=clip;
}`;

const SHAPE = `
in vec2 uv, spot; in float half_, run, dry; flat in vec3 cold, warm; flat in vec4 K; flat in vec3 M; in float faint; out vec4 o;
uniform sampler2D paper, brush, wakes; uniform float unit; uniform vec4 land;
// how far inside the stroke we are, in pixels, with the blunt round ends of a real brush
float inside(float rag){ float u=uv.x, v=abs(uv.y), h=half_;
  if(K.x>2.5&&K.x<3.5){ float e=min(u,1.-u)*run/max(h,1.); if(e<.8) h*=mix(1.,sqrt(max(1.-(1.-e/.8)*(1.-e/.8),0.)),.75); }
  return h*(1.-rag)-v*half_; }
vec3 dye(out float awake){ awake=K.z; int flags=int(M.z+.5); if((flags&256)!=0) awake=smoothstep(.3,.62,texture(wakes,(spot-land.xy)/land.zw).g);
  vec3 d=mix(cold,warm,awake);
  if((flags&8)!=0) d=warm*(1.-smoothstep(.62,.97,texture(wakes,(spot-land.xy)/land.zw).g));  // the black of the sleeping land stays until the colour is there
  return d; }`;

const INK = `${HEAD}${SHAPE}
void main(){
  bool broad=K.x>2.5&&K.x<3.5, trail=K.x>5.5; float awake; vec3 D=dye(awake);
  float along=(uv.x*run+(trail?M.y:0.))/unit, v=uv.y;
  vec4 g=texture(paper,gl_FragCoord.xy/unit/1024.);
  float rows=clamp(half_/unit*1.15,3.,64.);
  float hair=texture(brush,vec2(along/1300.+K.y*7.3,(v*.5*rows)/256.+K.y*3.7)).r;
  float big=smoothstep(2.,7.,half_/unit);
  float thirst=trail?mix(dry,1.-M.x,uv.x):1.-mix((1.-dry)*.62,1.-dry,awake)+(broad?.42*uv.x*uv.x:.16*uv.x);        // the brush runs out
  float slowly=texture(brush,vec2(along/2200.+K.y*5.1,K.y*11.)).r;           // a lean line runs dry in long stretches, not in crumbs
  float d=thirst+(slowly-.5)*(trail?.12:.3)*big;
  float catches=mix(slowly*.74+g.r*.26,mix(hair,g.r,.12),big);
  float cover=smoothstep(d-.16,d+.1,catches);
  float rag=big*(.06*hair+.16*max(d,0.)*hair+.075*g.r+.05*texture(paper,vec2(along/300.,K.y*5.+sign(v))).a)+(1.-big)*.12*g.a;
  float edge=clamp(inside(rag)/unit+.5,0.,1.);
  // hairs do not all leave the paper at once, nor land on it at once
  int ends=int(M.z+.5); if(broad||(ends&1024)!=0) edge*=smoothstep(0.,2.,((1.-uv.x)*run-hair*half_*1.1)/unit); if(broad||(ends&512)!=0) edge*=smoothstep(0.,2.,(uv.x*run-(1.-hair)*half_*.3)/unit);
  float wet=clamp(1.-d*1.8,0.,1.);
  float rim=smoothstep(.5,1.,abs(v))*wet*smoothstep(1.5,5.,half_/unit);
  float body=mix(1.,.72+.35*hair,big)*(1.+.5*rim)*mix(1.,.86,big*wet);
  if(!trail) body*=max(.12,1.+big*v*M.x);                                            // one side of the brush was dipped deeper
  body*=.78+.44*texture(paper,vec2(along/900.+K.y,K.y*3.)).b;
  o=vec4(exp(-D*body*cover*edge*faint),1.);
}`;

const BODY_INK = `${HEAD}${SHAPE}
void main(){ if(inside(.06)<0.) discard; float awake; vec3 D=dye(awake)*awake;
  float hair=texture(brush,vec2(uv.x*run/unit/620.+K.y*7.3,uv.y*.12+K.y*3.7)).r;
  o=vec4(exp(-D*(.75+.5*hair)*mix(1.15,.8,smoothstep(1.,-.6,uv.y))),K.w); }`;

// A list of strokes in one long row of numbers that grows when it has to, so that a list written again many times a second leaves no rubbish.
class List {
  constructor(room) {
    this.data = new Float32Array(room * SIZE);
    this.n = 0;
  }
  next(rows = 1) {
    const at = this.n * SIZE;
    this.n += rows;
    if (this.n * SIZE > this.data.length) {
      const more = new Float32Array(Math.max(this.data.length * 2, this.n * SIZE));
      more.set(this.data);
      this.data = more;
    }
    return at;
  }
}

// Strokes, waiting to be sent to the card. The ones with a body are in two lists: the body hides what is behind it, the ink lies on top.
export class Strokes {
  constructor(room = 64) {
    this.lists = [0, 1, 2, 3].map(() => new List(room)); // ink long, ink short, body long, body short
    this.clear();
  }
  clear() {
    for (const l of this.lists) l.n = 0;
    this.count = 0;
    this.low = [1e9, 1e9, 1e9];
    this.high = [-1e9, -1e9, -1e9];
  }
  // A finished painting is a run of rows. Copy them as a unit while the
  // figures move in front of it, without reconstructing its paths every frame.
  append(other) {
    for (let i = 0; i < this.lists.length; i++) {
      const list = this.lists[i],
        source = other.lists[i];
      if (!source.n) continue;
      const at = list.next(source.n);
      list.data.set(source.data.subarray(0, source.n * SIZE), at);
    }
    this.count += other.count;
    for (let i = 0; i < 3; i++) {
      this.low[i] = Math.min(this.low[i], other.low[i]);
      this.high[i] = Math.max(this.high[i], other.high[i]);
    }
  }
  // places: [[x, y, z, pressure], …], two to eight of them
  put(places, o) {
    const flags = o.flags ?? 0;
    const short = o.short ? 1 : 0;
    if (flags & BODY) this.write(this.lists[2 + short], places, o, flags);
    if (!(flags & HUSH)) this.write(this.lists[short], places, o, flags);
    this.count++;
  }
  write(list, places, o, flags) {
    let k = list.next();
    const d = list.data;
    const n = places.length;
    const { pivot } = o;
    let length = 0;
    for (let i = 0; i < n; i++) {
      const p = places[i];
      if (i) {
        const q = places[i - 1];
        length += Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
      }
      for (let c = 0; c < 3; c++) {
        const v = p[c] + (flags & FACES ? pivot[c] : 0);
        if (v < this.low[c]) this.low[c] = v;
        if (v > this.high[c]) this.high[c] = v;
      }
    }
    for (let i = 0; i < POINTS; i++) {
      const t = (i / (POINTS - 1)) * (n - 1);
      const a = places[Math.min(t | 0, n - 1)];
      const b = places[Math.min((t | 0) + 1, n - 1)];
      const f = t - (t | 0);
      for (let c = 0; c < 4; c++) {
        const va = a[c] ?? 1;
        d[k++] = va + ((b[c] ?? 1) - va) * f;
      }
    }
    const dye = o.dye ?? SUMI;
    const root = pivot ?? places[0];
    d[k++] = o.w;
    d[k++] = o.tone ?? 1;
    d[k++] = o.load ?? 1;
    d[k++] = o.kind ?? LINE;
    d[k++] = o.seed ?? 0.5;
    d[k++] = length;
    d[k++] = (o.id ?? 9) / 255;
    d[k++] = flags;
    d[k++] = dye[0];
    d[k++] = dye[1];
    d[k++] = dye[2];
    d[k++] = o.asleep ?? 0.5;
    const at = o.at ?? onMap(root);
    d[k++] = at[0];
    d[k++] = at[1];
    d[k++] = o.turn ?? 0;
    d[k++] = o.dip ?? (this.count % 2 ? 0.3 : -0.3);
    d[k++] = root[0];
    d[k++] = root[1];
    d[k++] = root[2];
    d[k++] = o.shift ?? 0;
  }
}

export function makeBrush(g) {
  const { gl, program, use } = g;
  const ink = program('ink', INK, VERTEX);
  const body = program('body', BODY_INK, VERTEX);

  function load(list, how) {
    const vao = gl.createVertexArray();
    const buffer = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (let i = 0; i < SIZE / 4; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, SIZE * 4, i * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    const it = { vao, n: 0 };
    it.fill = () => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, list.data, how, 0, list.n * SIZE);
      it.n = list.n;
    };
    it.fill();
    return it;
  }
  // a pad ready to draw. Long strokes have more joints than short ones. fill(): send the strokes again
  function pad(strokes, moves = false) {
    const parts = strokes.lists.map((l) => load(l, moves ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW));
    return { strokes, parts, fill: () => parts.forEach((p) => p.fill()) };
  }
  function draw(pads, shared, bodies) {
    const p = bodies ? body : ink;
    use(p, { ...shared, body: bodies ? 1 : 0 });
    const first = bodies ? 2 : 0;
    for (const { strokes, parts } of pads) {
      // from the eye to the nearest side of the box that holds these strokes
      const off = shared.eye.map((v, k) => Math.max(strokes.low[k] - v, 0, v - strokes.high[k]));
      const far = Math.hypot(...off) > FAR;
      for (let i = 0; i < 2; i++) {
        const it = parts[first + i];
        if (!it.n) continue;
        const seg = Math.ceil((i ? SHORT : LONG) * (far ? 0.5 : 1));
        gl.uniform1f(p.at.seg, seg);
        gl.bindVertexArray(it.vao);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 2 * (seg + 1), it.n);
      }
    }
  }
  return { pad, draw };
}
