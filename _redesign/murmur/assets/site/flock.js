// The birds. 32,768 starlings, every one steered on the graphics card.
// Each bird only knows the birds close to it: how crowded it is, which way they are heading, and whether they have just had a fright.
// The flock's shapes and the dark bands that run through it come out of that. Nothing here draws a wave.
import { rng, TAU, clamp } from './kit/shape.js';
import { write } from './kit/strokes.js';

export const W = 256,
  H = 128,
  N = W * H,
  ROWS = 96,
  COLS = 64;
const GX = 64,
  GY = 32,
  GZ = 32; // the air, cut into boxes, laid out flat as 8 by 4 tiles

export const COMMON = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
float sm(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
#define smoothstep sm
float hash(float n){return fract(sin(n*12.9898)*43758.5453);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
`;
export const QUAD = `#version 300 es
layout(location=0)in vec2 q;out vec2 uv;void main(){uv=q*.5+.5;gl_Position=vec4(q,0.,1.);}`;
export const GRID = `uniform vec3 uLo,uSize;const vec3 DIM=vec3(${GX}.,${GY}.,${GZ}.);
vec3 cell(vec3 p){return (p-uLo)/uSize*DIM;}
vec4 look(sampler2D s,vec3 g){g=clamp(g,vec3(.5),DIM-.5);float z=min(g.z-.5,DIM.z-1.001),a=floor(z),f=z-a;vec2 A=vec2(mod(a,8.),floor(a/8.))*DIM.xy,B=vec2(mod(a+1.,8.),floor((a+1.)/8.))*DIM.xy;return mix(texture(s,(A+g.xy)/vec2(512.,128.)),texture(s,(B+g.xy)/vec2(512.,128.)),f);}
`;
// where a bird should be if it is part of a drawing. It flies along the line, round the end and back down the other side.
const PLACE = `uniform sampler2D uJob,uLine;uniform float uTime,uStream;uniform vec4 uHole[10];uniform int uHoles;uniform float uGap;
vec2 on(int row,float q){float x=clamp(q,0.,1.)*${COLS - 1}.;int i=min(int(x),${COLS - 2});return mix(texelFetch(uLine,ivec2(i,row),0).xy,texelFetch(uLine,ivec2(i+1,row),0).xy,x-float(i));}
vec3 place(vec4 j,float seed){int row=int(j.x);float ph=fract(j.x),len=texelFetch(uLine,ivec2(0,row),0).z,shut=texelFetch(uLine,ivec2(0,row),0).w;float s=fract(ph/.999+uTime*uStream*(.8+.4*hash(seed+3.1))/(max(len,1.)*(shut>.5?1.:2.))),q=s,side=1.;if(shut<.5){side=s<.5?1.:-1.;q=s<.5?s*2.:2.-2.*s;}
float e=1.4/float(${COLS});vec2 a=on(row,shut>.5?fract(q+1.-e):q-e),b=on(row,shut>.5?fract(q+e):q+e),d=b-a;vec2 n=length(d)>1e-5?normalize(vec2(-d.y,d.x)):vec2(0,1);vec2 p=on(row,q)+n*side*j.y;
for(int i=0;i<uHoles;i++){vec4 h=uHole[i];vec2 v=h.zw-h.xy,w=p-h.xy;vec2 c=w-v*clamp(dot(w,v)/max(dot(v,v),1e-5),0.,1.);float l=length(c);if(l<uGap)p+=(l>1e-4?c/l:vec2(1,0))*(uGap-l);}
return vec3(p,j.z);}
`;
const STEER =
  COMMON +
  GRID +
  PLACE +
  `
uniform sampler2D uP,uV,uAir,uCalm,uFear;uniform float uDt,uForm,uRoost,uLoose,uWild,uCruise;uniform vec4 uHawk,uBang,uStart;uniform vec3 uHome[3];uniform vec3 uFunnel;uniform vec4 uKeep,uWord;uniform float uCeil;uniform vec3 uEye;
out vec4 o;
void main(){ivec2 id=ivec2(gl_FragCoord.xy);vec4 P=texelFetch(uP,id,0),V=texelFetch(uV,id,0),J=texelFetch(uJob,id,0);float n=float(id.x+id.y*${W}),r1=hash(n+.7),r2=hash(n*1.7+4.),r3=hash(n*.37+9.);vec3 p=P.xyz,v=V.xyz,a=vec3(0);float fear=V.w;
bool perch=J.w>1.5,drawn=J.w>.5&&!perch;
vec3 g=cell(p);vec4 A=look(uAir,g),F=look(uFear,g);float rho=A.w;vec3 mean=rho>.05?A.xyz/rho:v;
// a fright runs from bird to bird: caught, then unable to be caught again for a while, so it travels as a band
if(fear>0.){fear-=uDt/.34;if(fear<=0.)fear=-1.;}else if(fear<0.){fear=min(0.,fear+uDt/2.1);}else if(rho>.6){float near=F.x/max(rho,.5);if(hash(n+uTime*61.)<near*uDt*30.)fear=1.;}
vec3 h=p-uHawk.xyz;float hd=length(h);if(uStart.w>0.&&fear==0.&&!perch&&distance(p,uStart.xyz)<uStart.w)fear=1.;float scare=uHawk.w*smoothstep(17.,3.,hd);if(scare>.12&&fear==0.&&!(perch&&hd>9.))fear=1.;
float joined=drawn?smoothstep(r1*.7,r1*.7+.3,uForm):0.;
if(perch||uRoost>r2*.86+.04){vec3 T=perch?vec3(J.x,J.y,J.z):J.xyz;
 // coming in to roost: gather over the reeds, turn round each other, drop
 vec3 to=T-p;float d=length(to);if(!perch){vec2 c=p.xz-uFunnel.xz;float cr=length(c)+.01,neck=mix(2.2,13.,smoothstep(8.,uFunnel.y,p.y))*(.5+r3);if(p.y>8.5){vec2 cn=c/cr,hv=-cn*clamp((cr-neck)*1.5,-14.,30.)+vec2(-cn.y,cn.x)*mix(5.,20.,smoothstep(10.,34.,p.y));float fall=smoothstep(neck+20.,neck+5.,cr);vec3 want=vec3(hv.x,mix((uFunnel.y+6.*sin(n)-p.y)*.9,-20.,fall),hv.y);a=(want-v)*4.5+(mean-v)*1.5;vec2 k=uEye.xy+(p.xy-uEye.xy)*uEye.z/max(uEye.z-p.z,1.)-uKeep.xy,m=uKeep.zw-abs(k);if(uKeep.z>0.&&m.x>0.&&m.y>0.)a.xy+=(m.x<m.y?vec2(sign(k.x),0):vec2(0,-1.))*140.;a.y-=smoothstep(uCeil-8.,uCeil,k.y+uKeep.y)*140.;v+=a*uDt;float s=length(v);if(s>34.)v*=34./s;o=vec4(v,fear);return;}}
 vec3 want=normalize(to+1e-4)*min(26.,d*2.6);a=(want-v)*5.;if(d<.5&&scare<.12){o=vec4(v*.6,fear);if(length(v)<.7)o.xyz=vec3(0);return;}
 a+=normalize(h+1e-3)*scare*160.+vec3(0,scare*60.,0);v+=a*uDt;float s=length(v);if(s>30.)v*=30./s;o=vec4(v,fear);return;}
if(joined>0.){vec3 T=place(J,n),T2=place(vec4(J.x,J.y,J.z,J.w),n);float w=uTime*(1.3+r2)+r3*6.283;T+=vec3(cos(w),sin(w*1.3),sin(w))*vec3(uLoose,uLoose,1.);vec3 to=T-p;float d=length(to);vec3 want=to*3.4;float m=length(want),top=34.+18.*r3;if(m>top)want*=top/m;a+=(want-v)*7.*joined;
 a-=vec3(0,0,0);if(fear>0.)a+=vec3(sin(n),cos(n*1.3),sin(n*.7))*22.*uWild;}
float free=1.-joined;if(free>0.){
 vec4 C=look(uCalm,g);const float e=1.1;vec3 gr=vec3(look(uAir,g+vec3(e,0,0)).w-look(uAir,g-vec3(e,0,0)).w,look(uAir,g+vec3(0,e,0)).w-look(uAir,g-vec3(0,e,0)).w,look(uAir,g+vec3(0,0,e)).w-look(uAir,g-vec3(0,0,e)).w);
 vec3 gc=vec3(look(uCalm,g+vec3(2.,0,0)).w-look(uCalm,g-vec3(2.,0,0)).w,look(uCalm,g+vec3(0,2.,0)).w-look(uCalm,g-vec3(0,2.,0)).w,look(uCalm,g+vec3(0,0,2.)).w-look(uCalm,g-vec3(0,0,2.)).w);
 vec3 f=vec3(0);f+=(mean-v)*3.4*smoothstep(.2,2.,rho);f-=gr*(.25+.075*rho);{gc/=uSize/DIM/3.;float gl=length(gc);f+=gc/(gl+1e-4)*min(gl/(C.w+.2)*46.,44.);}
 vec3 home=uHome[r2<.62?0:r2<.86?1:2]-p;float hl=length(home);f+=home/max(hl,1.)*smoothstep(6.,44.,hl)*40.;for(int q=0;q<2;q++){vec4 K=q==0?uKeep:uWord;vec2 k=uEye.xy+(p.xy-uEye.xy)*uEye.z/max(uEye.z-p.z,1.)-K.xy,m=K.zw-abs(k);if(K.z>0.&&m.x>0.&&m.y>0.)f.xy+=(m.x<m.y?vec2(sign(k.x),0):vec2(0,sign(k.y)+.001))*(q==0?75.:95.)*smoothstep(0.,7.,min(m.x,m.y))+vec2(0,q==0?8.:0.);}
 {float ky=uEye.y+(p.y-uEye.y)*uEye.z/max(uEye.z-p.z,1.);f.y-=smoothstep(uCeil-9.,uCeil,ky)*130.;}
 vec3 w=p*.032;float T=uTime*.16;f+=vec3(sin(w.y*2.1+T*3.+sin(w.z*2.)*1.4),sin(w.x*1.7-T*2.3+w.z)*.8,cos(w.x*1.9+w.y*1.3+T*2.7))*14.;f+=(vec3(hash(n+uTime),hash(n*2.+uTime),hash(n*3.+uTime))-.5)*34.;
 float s=length(v);f+=v/max(s,.1)*(uCruise*(.85+.3*r3)-s)*2.4;f.y+=smoothstep(uLo.y+16.,uLo.y+6.,p.y)*70.-smoothstep(uLo.y+uSize.y-16.,uLo.y+uSize.y-3.,p.y)*60.;f.x-=sign(p.x)*smoothstep(uSize.x*.42,uSize.x*.5,abs(p.x))*60.;f.z-=sign(p.z)*smoothstep(uSize.z*.38,uSize.z*.5,abs(p.z))*50.;
 if(fear>0.)f+=normalize(cross(v,vec3(0,1,0))+1e-3)*26.*(sin(p.x*.05+uTime*.3)>0.?1.:-1.);
 float fl=length(f);if(fl>95.)f*=95./fl;a+=f*free;}
a+=normalize(h+vec3(0,.2,0))*scare*(drawn?330.:260.);
vec3 b=p-uBang.xyz;float bl=length(b);if(uBang.w>0.)a+=normalize(b+vec3(r1-.5,r2-.3,r3-.5)*6.)*uBang.w*(500.+900.*r3)*smoothstep(46.,2.,bl);
v+=a*uDt;float s=length(v),mx=uBang.w>0.?90.:56.;if(s>mx)v*=mx/s;o=vec4(v,fear);}`;
const MOVE =
  COMMON +
  `uniform sampler2D uP,uV;uniform float uDt;out vec4 o;void main(){ivec2 id=ivec2(gl_FragCoord.xy);vec4 p=texelFetch(uP,id,0),v=texelFetch(uV,id,0);float n=float(id.x+id.y*${W}),s=length(v.xyz);p.xyz+=v.xyz*uDt;p.w=mod(p.w+uDt*(s<.7?0.:(30.+14.*hash(n))*(v.w>0.?1.5:.6+.4*step(.35,fract(hash(n+2.)+p.w*.013)))),6283.185);o=p;}`;
const SPLAT =
  COMMON +
  GRID +
  `uniform sampler2D uP,uV;out vec4 v;flat out float f;void main(){ivec2 id=ivec2(gl_VertexID%${W},gl_VertexID/${W});vec3 p=texelFetch(uP,id,0).xyz;v=texelFetch(uV,id,0);f=max(v.w,0.)>0.?1.:0.;float n=float(gl_VertexID);vec3 g=floor(clamp(cell(p)+vec3(hash(n+uLo.x*7.),hash(n*1.3+uLo.y*9.),hash(n*1.7+uLo.z*5.))-.5,vec3(0),DIM-.01));vec2 q=vec2(mod(g.z,8.),floor(g.z/8.))*DIM.xy+g.xy+.5;gl_Position=vec4(q/vec2(512.,128.)*2.-1.,0.,1.);gl_PointSize=1.;}`;
const SPLATF = `#version 300 es
precision highp float;in vec4 v;flat in float f;layout(location=0)out vec4 a;layout(location=1)out vec4 b;void main(){a=vec4(v.xyz,1.);b=vec4(f);}`;
const CALM =
  COMMON +
  GRID +
  `uniform sampler2D uAir;out vec4 o;void main(){vec2 f=gl_FragCoord.xy;vec2 t=floor(f/DIM.xy);vec3 g=vec3(mod(f,DIM.xy),t.x+t.y*8.+.5);vec4 s=look(uAir,g)*2.;for(int i=0;i<18;i++){float k=float(i),z=1.-(2.*k+1.)/18.,a=k*2.39996,r=sqrt(1.-z*z);s+=look(uAir,g+vec3(cos(a)*r,sin(a)*r,z)*(i%2==0?2.2:4.2));}o=s/20.;}`;

export function flock(gl, make) {
  const tex = (w, h, inner, data = null, filter = gl.NEAREST) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      inner,
      w,
      h,
      0,
      gl.RGBA,
      inner === gl.RGBA32F ? gl.FLOAT : gl.HALF_FLOAT,
      data,
    );
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, filter],
      [gl.TEXTURE_MAG_FILTER, filter],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  const room = (...ts) => {
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    ts.forEach((t, i) =>
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0),
    );
    gl.drawBuffers(ts.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    return f;
  };
  const quad = gl.createVertexArray();
  gl.bindVertexArray(quad);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  const steer = make(QUAD, STEER),
    move = make(QUAD, MOVE),
    splat = make(SPLAT, SPLATF),
    calm = make(QUAD, CALM);
  const pos = [0, 1].map(() => tex(W, H, gl.RGBA32F)),
    vel = [0, 1].map(() => tex(W, H, gl.RGBA32F)),
    fp = pos.map((t) => room(t)),
    fv = vel.map((t) => room(t)),
    air = tex(512, 128, gl.RGBA16F, null, gl.LINEAR),
    fear = tex(512, 128, gl.RGBA16F, null, gl.LINEAR),
    still = tex(512, 128, gl.RGBA16F, null, gl.LINEAR),
    fa = room(air, fear),
    fs = room(still),
    job = tex(W, H, gl.RGBA32F),
    line = tex(COLS, ROWS, gl.RGBA32F);
  const b = { pos, vel, i: 0, lo: [-110, -4, -46], size: [220, 92, 92], holes: [], gap: 1, count: N, t: 0 },
    jobs = new Float32Array(N * 4),
    lines = new Float32Array(ROWS * COLS * 4),
    bind = (u, t, at) => {
      gl.activeTexture(gl.TEXTURE0 + at);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.uniform1i(u, at);
    };
  // give every bird its place in a drawing. parts: [{ pts, w (half width), shut, white, k (how densely) }]
  b.draw = (
    parts,
    {
      holes = [],
      gap = 1,
      per = 0.3,
      max = 0.88,
      seed = 1,
      depth = 3,
      perches = [],
      box = false,
      eye = [0, 0, 100],
    } = {},
  ) => {
    parts = parts.map((p) =>
      p.z
        ? {
            ...p,
            pts: p.pts.map(([x, y]) => [
              eye[0] + (x - eye[0]) * (1 - p.z / eye[2]),
              eye[1] + (y - eye[1]) * (1 - p.z / eye[2]),
            ]),
          }
        : p,
    ); // nearer birds look further out, so bring them in
    const all = box ? (box.length ? box : parts).flatMap((p) => p.pts) : [],
      X = all.map((p) => p[0]),
      Y = all.map((p) => p[1]),
      x0 = Math.min(...X),
      x1 = Math.max(...X),
      y0 = Math.min(...Y),
      y1 = Math.max(...Y);
    b.box = all.length ? [(x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2 + 7, (y1 - y0) / 2 + 7] : null; // the loose birds keep off the words
    const r = rng(seed);
    lines.fill(0);
    let area = 0;
    const list = parts.slice(0, ROWS).map((p, row) => {
      const L = [0];
      for (let i = 1; i < p.pts.length; i++)
        L.push(L[i - 1] + Math.hypot(p.pts[i][0] - p.pts[i - 1][0], p.pts[i][1] - p.pts[i - 1][1]));
      const len = L.at(-1) || 0.01;
      let j = 1;
      for (let i = 0; i < COLS; i++) {
        const d = (len * i) / (COLS - 1);
        while (j < L.length - 1 && L[j] < d) j++;
        const a = p.pts[j - 1],
          c = p.pts[j],
          f = clamp((d - L[j - 1]) / (L[j] - L[j - 1] || 1));
        lines.set(
          [a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f, len, p.shut ? 1 : 0],
          (row * COLS + i) * 4,
        );
      }
      const A = len * p.w * 2 * (p.k || 1);
      area += A;
      return { ...p, A, row };
    });
    const use = Math.min(Math.floor(N * max), Math.floor(area / per));
    let n = 0,
      sum = 0;
    const order = (b.order ||= Array.from({ length: N }, (_, i) => i).sort(
      (x, y) => (Math.imul(x, 2654435761) >>> 0) - (Math.imul(y, 2654435761) >>> 0),
    ));
    jobs.fill(0);
    for (const p of list) {
      sum += p.A;
      const upto = Math.round((use * sum) / (area || 1));
      for (; n < upto; n++) {
        const i = order[n] * 4,
          side = Math.pow(r(), 0.8) * (r() < 0.5 && p.shut ? -1 : 1);
        jobs[i] = p.row + r() * 0.998;
        jobs[i + 1] = side * p.w;
        jobs[i + 2] = (r() - 0.5) * (p.deep ?? depth) * 2 + (p.z || 0);
        jobs[i + 3] = p.white ? 1.25 : 1;
      }
    }
    b.used = n;
    for (let k = 0; k < perches.length; k++) {
      const i = order[N - 1 - k] * 4;
      jobs.set([...perches[k], 2], i);
    }
    b.holes = holes;
    b.gap = gap;
    up();
  };
  const up = () => {
    gl.bindTexture(gl.TEXTURE_2D, job);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, H, gl.RGBA, gl.FLOAT, jobs);
    gl.bindTexture(gl.TEXTURE_2D, line);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, COLS, ROWS, gl.RGBA, gl.FLOAT, lines);
  };
  b.roost = (spots, perches = []) => {
    for (let n = 0; n < N; n++) {
      const s = spots[n % spots.length];
      jobs.set([s[0], s[1], s[2], 0], b.order[n] * 4);
    }
    for (let k = 0; k < perches.length; k++) jobs.set([...perches[k], 2], b.order[N - 1 - k] * 4);
    up();
  };
  // put them there at once, for the first picture
  b.settle = (wild = 0, home = [0, 40, 0], wide = 1) => {
    const P = new Float32Array(N * 4),
      V = new Float32Array(N * 4),
      r = rng(5);
    for (let i = 0; i < N * 4; i += 4) {
      const k = jobs[i + 3];
      let x,
        y,
        z = jobs[i + 2];
      if (k === 2) {
        x = jobs[i];
        y = jobs[i + 1];
      } else if (k && !wild) {
        const row = Math.floor(jobs[i]),
          c = Math.floor((jobs[i] - row) * (COLS - 1)),
          o = (row * COLS + c) * 4,
          dx = lines[o + 4] - lines[o],
          dy = lines[o + 5] - lines[o + 1],
          l = Math.hypot(dx, dy) || 1,
          s = r() < 0.5 ? 1 : -1;
        x = lines[o] - (dy / l) * jobs[i + 1] * s;
        y = lines[o + 1] + (dx / l) * jobs[i + 1] * s;
      } else {
        const t = Math.pow(r(), 1.25),
          a = r() * TAU,
          q = r() * 2 - 1,
          k2 = wild ? 1 : 0.55,
          m =
            Math.pow(r(), 0.45) *
            k2 *
            (2.4 +
              13 *
                Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.08)), 1.6) *
                (0.72 + 0.28 * Math.sin(t * 9 + 1))),
          e = Math.sqrt(1 - q * q);
        x = home[0] + ((t - 0.42) * 78 + 5 * Math.sin(t * 5)) * k2 * wide + Math.cos(a) * e * m;
        y = home[1] + (9 * Math.sin(t * 4.4 - 0.4) - 3) * k2 + q * m * 0.8;
        z = home[2] + 9 * Math.cos(t * 3) * k2 + Math.sin(a) * e * m;
      }
      P.set([x, y, z, r() * 600], i);
      V.set(k === 2 ? [0, 0, 0, 0] : [9 + r() * 3, r() * 2, r() * 2, 0], i);
    }
    for (const [t, d] of [
      [pos[0], P],
      [pos[1], P],
      [vel[0], V],
      [vel[1], V],
    ]) {
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, H, gl.RGBA, gl.FLOAT, d);
    }
  };
  b.step = (dt, s) => {
    b.t += dt;
    const J = b.lo.slice();
    b.lo = J.map(
      (v, k) => v + (Math.sin((b.n = (b.n || 0) + 1.7 * k + 2.31)) * 0.5 * b.size[k]) / [GX, GY, GZ][k],
    ); // the boxes shift a little every step, so their walls never show
    const rows = Math.ceil(b.count / W),
      i = b.i,
      j = 1 - i;
    gl.bindVertexArray(quad);
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fa);
    gl.viewport(0, 0, 512, 128);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(splat.p);
    gl.uniform3f(splat.u.uLo, ...b.lo);
    gl.uniform3f(splat.u.uSize, ...b.size);
    bind(splat.u.uP, pos[i], 0);
    bind(splat.u.uV, vel[i], 1);
    gl.drawArrays(gl.POINTS, 0, rows * W);
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fs);
    gl.useProgram(calm.p);
    gl.uniform3f(calm.u.uLo, ...b.lo);
    gl.uniform3f(calm.u.uSize, ...b.size);
    bind(calm.u.uAir, air, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const u = steer.u;
    gl.useProgram(steer.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fv[j]);
    gl.viewport(0, 0, W, rows);
    [
      [u.uP, pos[i]],
      [u.uV, vel[i]],
      [u.uJob, job],
      [u.uLine, line],
      [u.uAir, air],
      [u.uFear, fear],
      [u.uCalm, still],
    ].forEach(([l, t], k) => bind(l, t, k));
    gl.uniform3f(u.uLo, ...b.lo);
    gl.uniform3f(u.uSize, ...b.size);
    gl.uniform1f(u.uTime, b.t);
    gl.uniform1f(u.uDt, dt);
    gl.uniform1f(u.uStream, s.stream ?? 5);
    gl.uniform1f(u.uForm, s.form);
    gl.uniform1f(u.uRoost, s.roost || 0);
    gl.uniform1f(u.uLoose, s.loose ?? 0.35);
    gl.uniform1f(u.uWild, 1);
    gl.uniform1f(u.uCruise, s.cruise ?? 17);
    gl.uniform4f(u.uHawk, ...s.hawk);
    gl.uniform4f(u.uBang, ...s.bang);
    gl.uniform4f(u.uStart, ...(s.start || [0, 0, 0, 0]));
    gl.uniform3fv(u.uHome, s.homes.flat());
    gl.uniform3f(u.uFunnel, ...(s.funnel || [0, 30, 0]));
    gl.uniform4f(u.uKeep, ...(s.keep || [0, 0, 0, 0]));
    gl.uniform4f(u.uWord, ...((s.form > 0.3 && b.box) || [0, 0, 0, 0]));
    gl.uniform3f(u.uEye, ...s.eye);
    gl.uniform1f(u.uCeil, s.ceil ?? 1e4);
    gl.uniform1i(u.uHoles, b.holes.length);
    if (b.holes.length) gl.uniform4fv(u.uHole, b.holes.flat());
    gl.uniform1f(u.uGap, b.gap);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.useProgram(move.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fp[j]);
    bind(move.u.uP, pos[i], 0);
    bind(move.u.uV, vel[j], 1);
    gl.uniform1f(move.u.uDt, dt);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    b.i = j;
    b.lo = J;
  };
  b.job = job;
  b.air = air;
  return b;
}

/* what they can draw */
export const words = (
  lines,
  { x = 0, y = 40, width = 100, height = 17, weight = 0.2, gap = 0.3, lead = 1.32 } = {},
) => {
  let t = write(lines, { height: 1, gap, lead });
  const h = Math.min(height, width / t.box.w);
  t = write(lines, { height: h, gap, lead });
  const parts = t.strokes.map((s) => {
    const shut = Math.hypot(s[0][0] - s.at(-1)[0], s[0][1] - s.at(-1)[1]) < h * 0.01;
    return { pts: s.map(([a, b]) => [a + x, b + y]), w: h * weight * 0.5, shut };
  });
  return { parts, h, w: t.box.w, tall: t.box.h };
};
const ring = (x, y, r, n = 40) =>
  Array.from({ length: n + 1 }, (_, i) => [x + Math.cos((i / n) * TAU) * r, y + Math.sin((i / n) * TAU) * r]);
// the studio's bomb. R is the size of the orange disc behind it, which here is the sun
export function bombShape(x, y, R) {
  const cx = x - R * 0.135,
    cy = y - R * 0.154,
    r = R * 0.635,
    parts = [],
    n = 7,
    d = r / n;
  for (let i = 0; i < n; i++)
    parts.push({ pts: ring(cx, cy, d * (i + 0.5)), w: d * 0.95, shut: true, k: 1.5 });
  const a = (48 * Math.PI) / 180,
    at = (m, o = 0) => [
      cx + Math.cos(a) * r * m - Math.sin(a) * r * o,
      cy + Math.sin(a) * r * m + Math.cos(a) * r * o,
    ];
  parts.push({ pts: [at(1.0), at(1.24)], w: r * 0.27, k: 1.3 });
  const S = [x + R * 0.577, y + R * 0.635];
  const f0 = at(1.22),
    f1 = [f0[0] + R * 0.1, f0[1] + R * 0.16];
  parts.push({
    pts: Array.from({ length: 12 }, (_, i) => {
      const t = i / 11,
        u = 1 - t;
      return [
        u * u * f0[0] + 2 * u * t * f1[0] + t * t * S[0],
        u * u * f0[1] + 2 * u * t * f1[1] + t * t * S[1],
      ];
    }),
    w: R * 0.042,
    k: 1.6,
  });
  for (const [s, wd, white, z, k] of [
    [R * 0.33, R * 0.125, false, -4, 2.6],
    [R * 0.25, R * 0.03, true, 6, 5],
  ])
    for (let i = 0; i < 3; i++) {
      const q = (i * Math.PI) / 3 + 0.52;
      parts.push({
        pts: [
          [S[0] - Math.cos(q) * s, S[1] - Math.sin(q) * s],
          [S[0] + Math.cos(q) * s, S[1] + Math.sin(q) * s],
        ],
        w: wd,
        white,
        k,
        z,
      });
    }
  const c = [
      [0.74, 0.22],
      [0.48, 0.24],
      [0.52, -0.04],
      [0.22, -0.06],
      [0.12, -0.34],
    ].map(([u, v]) => [cx + u * r, cy + v * r]),
    holes = c.slice(1).map((q, i) => [...c[i], ...q]),
    g = [
      [-0.7, 0.24],
      [-0.6, 0.46],
      [-0.36, 0.66],
    ].map(([u, v]) => [cx + u * r, cy + v * r]);
  holes.push([...g[0], ...g[1]], [...g[1], ...g[2]]);
  return { parts, holes, gap: R * 0.095, spark: S };
}
// letters on tiles, as in Word Game Pop. "up" lifts the ones that are still falling
export function tiles(word, { x = 0, y = 40, size = 20, tight = false, up = [] } = {}) {
  const parts = [],
    n = word.length,
    step = size * 1.14;
  [...word].forEach((c, i) => {
    const X = x + (i - (n - 1) / 2) * step,
      Y = y + (up[i] || 0),
      t = write(c, { height: size * (tight ? 0.62 : 0.5) }),
      h = size / 2,
      k = h * 0.34,
      P = [];
    for (let q = 0; q < 4; q++) {
      const sx = [1, -1, -1, 1][q],
        sy = [1, 1, -1, -1][q];
      for (let j = 0; j <= 5; j++) {
        const a = ((q + j / 5) * Math.PI) / 2;
        P.push([X + sx * (h - k) + Math.cos(a) * k, Y + sy * (h - k) + Math.sin(a) * k]);
      }
    }
    P.push(P[0]);
    parts.push({ pts: P, w: size * (tight ? 0.024 : 0.035), shut: true, k: 1.1 });
    for (const s of t.strokes)
      parts.push({
        pts: s.map(([a, b]) => [a + X, b + Y]),
        w: size * (tight ? 0.042 : 0.058),
        shut: Math.hypot(s[0][0] - s.at(-1)[0], s[0][1] - s.at(-1)[1]) < 0.1,
        k: 2.3,
      });
  });
  return { parts };
}
