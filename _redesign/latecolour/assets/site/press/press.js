/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The printing press. A black line and four colour plates, each printed from its own camera and its own moment:
// the line is where things are, the plates are where they were. Ink is see-through and mixes where it overlaps.
import { clamp, mix, rng } from '../kit/shape.js';

const HEAD = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
`,
  PLACE = `uniform sampler2D tT;uniform mat4 uP,uL;uniform int uPass;
vec3 place(vec3 p,int o,int k,float l){if(o==0)return p;vec4 T=texelFetch(tT,ivec2(8,o),0),V=texelFetch(tT,ivec2(9,o),0);float a=T.w;vec3 d=T.xyz;if(k<4){vec4 D=mix(texelFetch(tT,ivec2(k*2,o),0),texelFetch(tT,ivec2(k*2+1,o),0),l);d+=D.xyz;a+=D.w;}p-=V.xyz;float c=cos(a),s=sin(a);return vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z)*V.w+V.xyz+d;}
`;
const FILL_V =
    HEAD +
    PLACE +
    `layout(location=0)in vec3 aP;layout(location=1)in vec4 aC;layout(location=2)in vec4 aM;layout(location=3)in float aO;uniform vec4 uDusk;out float vC;
void main(){int only=int(aM.w*255.+.5);vec3 q=place(aP,int(aO+.5),uPass,aM.y);gl_Position=(aM.z>.9?uL:uP)*vec4(q,1.);vC=uPass<4?(aM.z<.3?1.-(1.-aC[uPass])*(1.-uDusk[uPass]):aC[uPass]):aM.x;if(only<5&&only!=uPass)gl_Position=vec4(2.,2.,2.,1.);}`,
  FILL_F = HEAD + `in float vC;out vec4 o;void main(){o=vec4(vC);}`,
  LINE_V =
    HEAD +
    PLACE +
    `layout(location=0)in vec3 aP;layout(location=1)in vec3 aD;layout(location=2)in float aW;layout(location=3)in vec4 aE;layout(location=4)in float aO;uniform vec2 uRes;uniform vec3 uPen;out vec4 vE;out float vS,vW;
float h(float n){return fract(sin(n*127.1)*43758.5453);}float n1(float x){float i=floor(x),f=fract(x);return mix(h(i),h(i+1.),f*f*(3.-2.*f))*2.-1.;}
void main(){int o=int(aO+.5);vec4 a=uP*vec4(place(aP,o,4,0.),1.),b=uP*vec4(place(aP+aD*.04,o,4,0.),1.);vec2 d=(b.xy/b.w-a.xy/a.w)*uRes;d/=max(length(d),1e-6);vec2 n=vec2(-d.y,d.x);vec4 B=texelFetch(tT,ivec2(10,o),0);float w=clamp(abs(aW)*uPen.x/max(a.w,.1),uPen.y*(.35+.65*min(1.,abs(aW)*26.)),uPen.z);float j=B.x>0.?(n1(aE.x*1.7+aE.z*3.+B.x*13.7)*1.1+n1(aE.x*5.+aE.z+B.x*5.1)*.5)*min(3.,w*.8)*B.y:0.;if(B.x>0.)w*=1.+.35*B.y*n1(aE.x*.9+aE.z+B.x*3.3);
a.xy+=n*(sign(aW)*(w+.7)+j)/uRes*2.*a.w;a.z-=.0009*a.w;gl_Position=a;vE=aE;vS=sign(aW)*(w+.7);vW=w;if(a.w<.2)gl_Position=vec4(2.,2.,2.,1.);}`,
  LINE_F =
    HEAD +
    `in vec4 vE;in float vS,vW;uniform float uDrawn;uniform sampler2D tN;out vec4 o;void main(){if(vE.w+vE.x*.035>uDrawn)discard;float r=(texture(tN,vec2(vE.x*.23+vE.z*.17,vS*.02+vE.z)).g-.5)*min(1.1,vW*.45);float k=clamp(vW-abs(vS)+.5+r,0.,1.);if(k<=0.)discard;o=vec4(k);}`,
  TIE_V =
    HEAD +
    PLACE +
    `layout(location=0)in vec3 aP;layout(location=1)in vec4 aC;layout(location=2)in vec4 aK;uniform vec2 uRes;uniform float uTie;out float vX;out float vA;
void main(){int o=int(aK.y+.5);vec2 g=vec2(float(gl_VertexID>>1)/7.,float(gl_VertexID&1)*2.-1.);vec4 a=uL*vec4(place(aP,o,4,0.),1.),b=uP*vec4(place(aP,o,uPass,aK.x),1.);vec2 A=a.xy/a.w*uRes*.5,B=b.xy/b.w*uRes*.5,d=B-A;float l=length(d),m=uTie*(.55+.9*aK.z);d/=max(l,1e-4);float t=g.x,w=(1.-l/m)*uTie*.030*(.35+.65*pow(abs(2.*t-1.),1.6))*(.5+aK.z);vec2 p=mix(A,B,t)+vec2(-d.y,d.x)*g.y*w;p.y-=4.*t*(1.-t)*l*.10;gl_Position=vec4(p/uRes*2.,mix(a.z/a.w,b.z/b.w,t)-.0006,1.);vX=g.y;vA=aC[uPass];if(l<uTie*.03||l>m||a.w<.2||b.w<.2||aC[uPass]<.3)gl_Position=vec4(2.,2.,2.,1.);}`,
  TIE_F = HEAD + `in float vX,vA;out vec4 o;void main(){o=vec4(vA);}`,
  FULL_V =
    HEAD + `void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`,
  PULL_F =
    HEAD +
    `uniform sampler2D tC,tL,tN;uniform vec2 uRes;uniform vec4 uBox;uniform vec4 uS[4];uniform vec4 uGo[4];uniform vec4 uSlap[3];uniform vec3 uInk[4];uniform vec3 uKey,uSheet;uniform float uPx,uMark;out vec4 o;
float box(vec2 p,vec4 b){vec2 a=min(p-b.xy,b.zw-p);return min(a.x,a.y);}
float cross_(vec2 p,float w){float r=length(p),a=max(abs(r-5.5*uPx)-w,0.),l=min(max(abs(p.x)-w,abs(p.y)-10.*uPx),max(abs(p.y)-w,abs(p.x)-10.*uPx));return clamp(1.-min(a,l),0.,1.);}
float marks(vec2 p){vec2 c=.5*(uBox.xy+uBox.zw),g=vec2(uBox.x,uRes.y-uBox.w)*.5;float w=.5*uPx,t=cross_(p-vec2(c.x,uRes.y-g.y),w);return uBox.x<15.*uPx?t:max(cross_(p-vec2(g.x,c.y),w),max(cross_(p-vec2(uRes.x-g.x,c.y),w),t));}
float bars(vec2 p,int k){if(uBox.x<24.*uPx)return 0.;float s=11.*uPx;vec2 a=p-vec2(uBox.x*.5-s*.5,uBox.y+(uBox.w-uBox.y)*.14);if(a.x<0.||a.x>s||a.y<0.)return 0.;int i=int(a.y/(s*1.28));if(i>8||mod(a.y,s*1.28)>s)return 0.;int m=i==0?1:i==1?2:i==2?4:i==3?8:i==4?3:i==5?5:i==6?6:i==7?7:15;return float((m>>k)&1);}
void main(){vec2 f=gl_FragCoord.xy,q=f/uPx;vec4 g=texture(tN,q/256.),g2=texture(tN,q/1031.+.37),g3=texture(tN,q/71.);vec2 mid=.5*(uBox.xy+uBox.zw);
vec3 col=uSheet*(1.+.035*(g.r-.5)+.028*(g2.r-.5)+.03*(g3.b-.5));
for(int k=0;k<4;k++){vec4 S=uS[k];vec2 r=f-mid;float c=cos(-S.z),s=sin(-S.z);vec2 x=vec2(r.x*c-r.y*s,r.x*s+r.y*c)+mid-S.xy;
for(int i=0;i<3;i++){vec4 b=uSlap[i];if(b.w>0.){vec2 d=f-b.xy;float l=length(d),R=b.z-float(k)*34.*uPx,e=exp(-pow((l-R)/(60.*uPx),2.));x-=d/max(l,1.)*e*b.w*(.5+.3*float(k));}}
x+=(vec2(g.b,g2.g)-.5)*S.w;vec2 uv=x/uRes;float v=texture(tC,uv)[k];vec4 G=uGo[k];float sp=length(G.xy);if(sp>2.){vec2 d=G.xy/sp;float st=texture(tN,vec2(dot(q,vec2(-d.y,d.x))*.016+.13*float(k),dot(q,d)*.0011)).r;float a=0.;for(int i=1;i<4;i++)a=max(a,texture(tC,(x+G.xy*float(i)*.36*st)/uRes)[k]*step(float(i)*.17+.30,st));v=max(v,a*.72);}
float rim=box(x,uBox)+(g2.b-.5)*5.*uPx+(g.g-.5)*2.2*uPx;v*=clamp(rim/uPx+.5,0.,1.);float m=textureLod(tC,uv,3.2)[k],pool=clamp(v-m,0.,1.);float D=v*(.86+.42*pool+.16*(g2.r-.5)+.10*(g.b-.5));D*=1.-.30*smoothstep(.74,.96,g.g+.16*(g2.r-.4))*(1.-.45*v);v=max(D,max(marks(x),bars(x,k))*uMark*.9);col*=exp(log(uInk[k])*v);}
float L=texture(tL,f/uRes).r*clamp((box(f,uBox)+(g2.b-.5)*3.*uPx)/uPx,0.,1.),e=abs(box(f,uBox)+(g2.r-.5)*3.2*uPx);L=max(L,clamp((1.05+.7*(g2.g-.3))*uPx-e+.5,0.,1.));L=max(L,marks(f)*uMark);L*=1.-.28*smoothstep(.80,.95,g.g);col=mix(col,uKey,L*.96);o=vec4(col,1.);}`;

import { linked } from '../linking.js';
export class Press {
  constructor(canvas, { soft = false } = {}) {
    const gl = (this.gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      depth: false,
      powerPreference: 'high-performance',
    }));
    if (!gl) throw Error('no WebGL 2');
    this.cv = canvas;
    this.soft = soft;
    this.samples = soft ? 0 : 4;
    this.scale = 1;
    this.W = this.H = 0;
    this.tris = 0;
    this.calls = 0;
    const prog = (v, f) => {
      const p = gl.createProgram();
      for (const [t, s] of [
        [gl.VERTEX_SHADER, v],
        [gl.FRAGMENT_SHADER, f],
      ]) {
        const h = gl.createShader(t);
        gl.shaderSource(h, s);
        gl.compileShader(h);
        gl.attachShader(p, h);
      }
      gl.linkProgram(p);
      const u = {};
      linked(gl, p, () => {
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
        for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) {
          const a = gl.getActiveUniform(p, i),
            n = a.name.replace('[0]', '');
          u[n] = gl.getUniformLocation(p, a.name);
        }
      });
      return { p, u };
    };
    this.P = {
      fill: prog(FILL_V, FILL_F),
      line: prog(LINE_V, LINE_F),
      tie: prog(TIE_V, TIE_F),
      pull: prog(FULL_V, PULL_F),
    };
    this.none = gl.createVertexArray();
    this.noise();
    this.tT = gl.createTexture();
    this.sets = [];
    this.ink = [
      [1, 0.8, 0.1],
      [1, 0.23, 0.43],
      [0.1, 0.6, 0.84],
      [0.47, 0.42, 0.86],
    ].map((c) => c.map((v) => Math.max(0.02, v)));
    this.key = [0.075, 0.065, 0.16];
    this.sheet = [0.962, 0.93, 0.862];
    this.dusk = [0, 0, 0, 0];
  }
  noise() {
    const gl = this.gl,
      n = 256,
      d = new Uint8Array(n * n * 4),
      r = rng(5),
      lay = (c) => {
        const g = Float32Array.from({ length: c * c }, r);
        return (x, y) => {
          x *= c / n;
          y *= c / n;
          const i = Math.floor(x),
            j = Math.floor(y),
            u = x - i,
            v = y - j,
            a = u * u * (3 - 2 * u),
            b = v * v * (3 - 2 * v),
            q = (p, o) => g[(o % c) * c + (p % c)];
          return mix(mix(q(i, j), q(i + 1, j), a), mix(q(i, j + 1), q(i + 1, j + 1), a), b);
        };
      },
      A = [8, 17, 37, 90].map(lay),
      B = [64, 128, 200].map(lay),
      C = [11, 29, 70].map(lay),
      F = lay(120);
    for (let y = 0, k = 0; y < n; y++)
      for (let x = 0; x < n; x++, k += 4) {
        d[k] =
          255 *
          clamp(
            (A[0](x, y) * 0.4 + A[1](x, y) * 0.3 + A[2](x, y) * 0.2 + A[3](x, y) * 0.1 - 0.5) * 2.1 + 0.5,
          );
        d[k + 1] = 255 * clamp((B[0](x, y) * 0.4 + B[1](x, y) * 0.35 + B[2](x, y) * 0.25 - 0.5) * 1.7 + 0.5);
        d[k + 2] = 255 * clamp((C[0](x, y) * 0.5 + C[1](x, y) * 0.3 + C[2](x, y) * 0.2 - 0.5) * 2 + 0.5);
        d[k + 3] = 255 * F(x, y);
      }
    this.tN = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.tN);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, d);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  }
  size(W, H, dpr) {
    const gl = this.gl,
      w = Math.max(2, Math.round(W * dpr * this.scale)),
      h = Math.max(2, Math.round(H * dpr * this.scale));
    this.px = dpr * this.scale;
    if (w === this.w && h === this.h && this.samples === this.had) return;
    this.w = w;
    this.h = h;
    this.had = this.samples;
    this.cv.width = w;
    this.cv.height = h;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.clearColor(0.957, 0.925, 0.859, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    /* bare paper until the first print, not black */ for (const k of ['fM', 'fC', 'fL'])
      this[k] && gl.deleteFramebuffer(this[k]);
    for (const k of ['rC', 'rD', 'rE']) this[k] && gl.deleteRenderbuffer(this[k]);
    for (const k of ['tC', 'tL']) this[k] && gl.deleteTexture(this[k]);
    const tex = (f, lod) => {
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texStorage2D(gl.TEXTURE_2D, lod, f, w, h);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, lod > 1 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
        return t;
      },
      S = Math.min(this.samples, gl.getParameter(gl.MAX_SAMPLES)),
      rb = (f) => {
        const r = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, r);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, S, f, w, h);
        return r;
      },
      fb = () => {
        const f = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, f);
        return f;
      };
    this.tC = tex(gl.RGBA8, Math.min(5, Math.floor(Math.log2(Math.min(w, h))) + 1));
    this.tL = tex(gl.R8, 1);
    this.rD = rb(gl.DEPTH_COMPONENT24);
    this.fC = fb();
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tC, 0);
    if (S) {
      this.fM = fb();
      this.rC = rb(gl.RGBA8);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, this.rC);
    } else {
      this.fM = null;
      this.rC = null;
    }
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.rD);
    this.fL = fb();
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tL, 0);
    this.rE = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, this.rE);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.rE);
  }
  // what the pen made, sent to the card. "live" sets are sent again whenever they are redrawn
  load(pen, set = {}, cut = false) {
    const gl = this.gl,
      live = set.fv != null,
      use = live ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW;
    if (!live) {
      set.fv = gl.createBuffer();
      set.fi = gl.createBuffer();
      set.sv = gl.createBuffer();
      set.si = gl.createBuffer();
      set.tv = gl.createBuffer();
      set.F = gl.createVertexArray();
      set.S = gl.createVertexArray();
      set.T = gl.createVertexArray();
      this.sets.push(set);
    }
    if (cut) {
      const M = new Map(),
        at = (v, w = [v]) => {
          const k = (v[2] > -10 ? 0 : v[2] > -50 ? 1 : 2) * 64 + Math.floor((v[0] + 80) / 24);
          let c = M.get(k);
          if (!c) M.set(k, (c = { f: [], s: [], t: [], lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] }));
          for (const q of w)
            for (let i = 0; i < 3; i++) {
              if (q[i] < c.lo[i]) c.lo[i] = q[i];
              if (q[i] > c.hi[i]) c.hi[i] = q[i];
            }
          return c;
        }; // the town in pieces, so that only what is in the picture is printed
      for (const [n, v, ix] of [
        ['f', pen.f, pen.fi],
        ['s', pen.s, pen.si],
      ])
        for (let i = 0; i < ix.length; i += 3)
          at(v[ix[i]], [v[ix[i]], v[ix[i + 1]], v[ix[i + 2]]])[n].push(ix[i], ix[i + 1], ix[i + 2]);
      for (const v of pen.t) at(v).t.push(v);
      pen.fi = [];
      pen.si = [];
      pen.t = [];
      set.cuts = [...M.values()].map((c) => {
        const r = {
          lo: c.lo.map((v) => v - 4),
          hi: c.hi.map((v) => v + 4),
          f0: pen.fi.length,
          fn: c.f.length,
          s0: pen.si.length,
          sn: c.s.length,
          t0: pen.t.length,
          tn: c.t.length,
        };
        for (const i of c.f) pen.fi.push(i);
        for (const i of c.s) pen.si.push(i);
        for (const i of c.t) pen.t.push(i);
        return r;
      });
    }
    const F = new DataView(new ArrayBuffer(pen.f.length * 24));
    pen.f.forEach((v, i) => {
      const k = i * 24;
      F.setFloat32(k, v[0], true);
      F.setFloat32(k + 4, v[1], true);
      F.setFloat32(k + 8, v[2], true);
      for (let j = 0; j < 4; j++) F.setUint8(k + 12 + j, clamp(v[3 + j]) * 255);
      F.setUint8(k + 16, clamp(v[7]) * 255);
      F.setUint8(k + 17, v[8] * 255);
      F.setUint8(k + 18, v[9]);
      F.setUint8(k + 19, v[10]);
      F.setFloat32(k + 20, v[11], true);
    });
    const S = new Float32Array(pen.s.length * 12);
    pen.s.forEach((v, i) => S.set(v, i * 12));
    const T = new DataView(new ArrayBuffer(pen.t.length * 28));
    pen.t.forEach((v, i) => {
      const k = i * 28;
      T.setFloat32(k, v[0], true);
      T.setFloat32(k + 4, v[1], true);
      T.setFloat32(k + 8, v[2], true);
      for (let j = 0; j < 4; j++) T.setUint8(k + 12 + j, clamp(v[3 + j]) * 255);
      T.setFloat32(k + 16, v[7], true);
      T.setFloat32(k + 20, v[8], true);
      T.setFloat32(k + 24, v[9], true);
    });
    gl.bindVertexArray(set.F);
    gl.bindBuffer(gl.ARRAY_BUFFER, set.fv);
    gl.bufferData(gl.ARRAY_BUFFER, F, use);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, set.fi);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(pen.fi), use);
    if (!live) {
      [
        [0, 3, gl.FLOAT, false, 0],
        [1, 4, gl.UNSIGNED_BYTE, true, 12],
        [2, 4, gl.UNSIGNED_BYTE, true, 16],
        [3, 1, gl.FLOAT, false, 20],
      ].forEach(([l, n, t, m, o]) => {
        gl.enableVertexAttribArray(l);
        gl.vertexAttribPointer(l, n, t, m, 24, o);
      });
    }
    gl.bindVertexArray(set.S);
    gl.bindBuffer(gl.ARRAY_BUFFER, set.sv);
    gl.bufferData(gl.ARRAY_BUFFER, S, use);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, set.si);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(pen.si), use);
    if (!live) {
      [
        [0, 3, 0],
        [1, 3, 12],
        [2, 1, 24],
        [3, 4, 28],
        [4, 1, 44],
      ].forEach(([l, n, o]) => {
        gl.enableVertexAttribArray(l);
        gl.vertexAttribPointer(l, n, gl.FLOAT, false, 48, o);
      });
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, set.tv);
    gl.bufferData(gl.ARRAY_BUFFER, T, use);
    if (!live) {
      const all = set.cuts || [{ t0: 0 }];
      for (const c of all) {
        c.T = set.cuts ? gl.createVertexArray() : set.T;
        gl.bindVertexArray(c.T);
        [
          [0, 3, gl.FLOAT, false, 0],
          [1, 4, gl.UNSIGNED_BYTE, true, 12],
          [2, 3, gl.FLOAT, false, 16],
        ].forEach(([l, n, t, m, o]) => {
          gl.enableVertexAttribArray(l);
          gl.vertexAttribPointer(l, n, t, m, 28, o + c.t0 * 28);
          gl.vertexAttribDivisor(l, 1);
        });
      }
    }
    gl.bindVertexArray(null);
    set.nf = pen.fi.length;
    set.ns = pen.si.length;
    set.nt = pen.t.length;
    return set;
  }
  // eye: { line: matrix, plate: [4 matrices], pen: [px per metre at 1 m, thinnest, thickest] }
  draw(things, eye, page) {
    const gl = this.gl,
      { fill, line, tie, pull } = this.P,
      { w, h } = this,
      S = !!this.fM;
    let tris = 0,
      calls = 0;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tT);
    if (!this.tReady) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 12, things.max, 0, gl.RGBA, gl.FLOAT, things.data);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      this.tReady = 1;
    } else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 12, things.max, gl.RGBA, gl.FLOAT, things.data);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.tN);
    gl.viewport(0, 0, w, h);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    const seen = (c) => {
        const m = eye.line;
        let l = 0,
          r = 0,
          t = 0,
          b = 0,
          z = 0;
        for (let i = 0; i < 8; i++) {
          const x = i & 1 ? c.lo[0] : c.hi[0],
            y = i & 2 ? c.lo[1] : c.hi[1],
            q = i & 4 ? c.lo[2] : c.hi[2],
            w = m[3] * x + m[7] * y + m[11] * q + m[15],
            X = m[0] * x + m[4] * y + m[8] * q + m[12],
            Y = m[1] * x + m[5] * y + m[9] * q + m[13],
            e = Math.max(w, 0) * 0.12;
          l += X < -w - e;
          r += X > w + e;
          b += Y < -w - e;
          t += Y > w + e;
          z += w < 0;
        }
        return l < 8 && r < 8 && t < 8 && b < 8 && z < 8;
      },
      live = [];
    for (const s of this.sets)
      if (s.cuts) {
        gl.bindVertexArray(null);
        for (const c of s.cuts)
          if (seen(c))
            live.push({ F: s.F, S: s.S, T: c.T, nf: c.fn, ns: c.sn, nt: c.tn, f0: c.f0 * 4, s0: c.s0 * 4 });
      } else live.push(s);
    const go = (p) => {
        gl.useProgram(p.p);
        gl.uniform1i(p.u.tT, 0);
        if (p.u.uRes) gl.uniform2f(p.u.uRes, w, h);
        gl.uniformMatrix4fv(p.u.uL, false, eye.line);
      },
      shapes = (k) => {
        gl.uniform1i(fill.u.uPass, k);
        gl.uniformMatrix4fv(fill.u.uP, false, k < 4 ? eye.plate[k] : eye.line);
        for (const s of live)
          if (s.nf) {
            gl.bindVertexArray(s.F);
            gl.drawElements(gl.TRIANGLES, s.nf, gl.UNSIGNED_INT, s.f0 || 0);
            tris += s.nf / 3;
            calls++;
          }
      };
    // the plates, one after another, each into its own channel
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fM || this.fC);
    gl.disable(gl.BLEND);
    gl.colorMask(true, true, true, true);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    for (let k = 0; k < 4; k++) {
      gl.colorMask(k === 0, k === 1, k === 2, k === 3);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      go(fill);
      gl.uniform4fv(fill.u.uDusk, this.dusk);
      shapes(k);
      go(tie);
      gl.uniform1i(tie.u.uPass, k);
      gl.uniformMatrix4fv(tie.u.uP, false, eye.plate[k]);
      gl.uniform1f(tie.u.uTie, page.tie * this.px);
      for (const s of live)
        if (s.nt) {
          gl.bindVertexArray(s.T);
          gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 16, s.nt);
          calls++;
        }
    }
    gl.colorMask(true, true, true, true);
    if (S) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.fM);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.fC);
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    }
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.tC);
    gl.generateMipmap(gl.TEXTURE_2D);
    // the line: solid blacks first, which also hide what is behind them, then every stroke
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fL);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    go(fill);
    gl.uniform4f(fill.u.uDusk, 0, 0, 0, 0);
    shapes(4);
    gl.depthMask(false);
    gl.enable(gl.BLEND);
    gl.blendEquation(gl.MAX);
    go(line);
    gl.uniform1i(line.u.uPass, 4);
    gl.uniform1i(line.u.tN, 1);
    gl.uniformMatrix4fv(line.u.uP, false, eye.line);
    gl.uniform3f(line.u.uPen, eye.pen * h, 0.55 * this.px, 7 * this.px);
    gl.uniform1f(line.u.uDrawn, page.drawn);
    for (const s of live)
      if (s.ns) {
        gl.bindVertexArray(s.S);
        gl.drawElements(gl.TRIANGLES, s.ns, gl.UNSIGNED_INT, s.s0 || 0);
        tris += s.ns / 3;
        calls++;
      }
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.blendEquation(gl.FUNC_ADD);
    // pull the print
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(pull.p);
    gl.bindVertexArray(this.none);
    const u = pull.u,
      k = this.px;
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, this.tL);
    gl.uniform1i(u.tC, 2);
    gl.uniform1i(u.tL, 3);
    gl.uniform1i(u.tN, 1);
    gl.uniform2f(u.uRes, w, h);
    gl.uniform1f(u.uPx, k);
    gl.uniform1f(u.uMark, page.marks);
    const [l, t, r, b] = page.box;
    gl.uniform4f(u.uBox, l * k, h - b * k, r * k, h - t * k);
    gl.uniform4fv(
      u.uS,
      page.shift.flatMap((s) => [s[0] * k, -s[1] * k, s[2], s[3] * k]),
    );
    gl.uniform4fv(
      u.uGo,
      page.go.flatMap((s) => [s[0] * k, -s[1] * k, 0, 0]),
    );
    gl.uniform4fv(
      u.uSlap,
      page.slaps.flatMap((s) => [s.x * k, h - s.y * k, s.r * k, s.k * k]),
    );
    gl.uniform3fv(u.uInk, this.ink.flat());
    gl.uniform3fv(u.uKey, this.key);
    gl.uniform3fv(u.uSheet, this.sheet);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.tris = tris;
    this.calls = calls + 1;
  }
}

// everything that can be knocked about. The line of a thing is where it is; each of its four colours hangs from it on two springs, a tight one and a loose one
const HZ = [2.1, 1.55, 1.12, 0.82],
  DAMP = [0.3, 0.26, 0.24, 0.3];
export class Things {
  constructor(max = 128) {
    this.max = max;
    this.data = new Float32Array(12 * 4 * max);
    this.n = 1;
    this.list = [null];
    for (let i = 0; i < max; i++) this.data[(i * 12 + 9) * 4 + 3] = 1;
  }
  add(x, y, z, extra = {}) {
    const id = this.n++,
      t = {
        id,
        x,
        y,
        z,
        dx: 0,
        dy: 0,
        dz: 0,
        a: 0,
        k: 1,
        px: 0,
        py: 0,
        pz: 0,
        pa: 0,
        o: new Float64Array(32),
        v: new Float64Array(32),
        boil: 0,
        shake: 0,
        awake: false,
        soft: 1,
        ...extra,
      };
    this.list.push(t);
    const d = this.data,
      k = (id * 12 + 9) * 4;
    d[k] = x;
    d[k + 1] = y;
    d[k + 2] = z;
    d[k + 3] = 1;
    return t;
  }
  kick(t, vx, vy, va = 0, rand = Math.random) {
    for (let i = 0; i < 8; i++) {
      const p = i >> 1,
        l = i & 1 ? 1.45 : 0.8,
        j = 0.7 + 0.6 * rand();
      t.v[i * 4] += vx * l * j;
      t.v[i * 4 + 1] += vy * l * j;
      t.v[i * 4 + 3] += va * l * j * (1 + 0.2 * p);
    }
    t.awake = true;
    t.shake = Math.min(1, t.shake + 0.5);
  }
  update(dt, beat, onHome) {
    let busy = 0;
    const n = Math.max(1, Math.ceil(dt / 0.009)),
      h = dt / n,
      D = this.data;
    for (let q = 1; q < this.n; q++) {
      const t = this.list[q],
        mx = t.dx - t.px,
        my = t.dy - t.py,
        mz = t.dz - t.pz,
        ma = t.a - t.pa;
      t.px = t.dx;
      t.py = t.dy;
      t.pz = t.dz;
      t.pa = t.a;
      if (mx || my || mz || ma) {
        for (let i = 0; i < 32; i += 4) {
          t.o[i] -= mx;
          t.o[i + 1] -= my;
          t.o[i + 2] -= mz;
          t.o[i + 3] -= ma;
        }
        t.awake = true;
        t.shake = Math.max(
          t.shake,
          Math.min(1, ((Math.abs(mx) + Math.abs(my) + Math.abs(ma) * 2) / Math.max(dt, 0.001)) * 0.12),
        );
      }
      const k = q * 48;
      if (t.awake) {
        let big = 0;
        for (let i = 0; i < 8; i++) {
          const p = i >> 1,
            w = 6.283 * HZ[p] * (i & 1 ? 0.66 : 1) * t.soft,
            c = 2 * DAMP[p] * w,
            e = i * 4;
          for (let s = 0; s < n; s++)
            for (let j = 0; j < 4; j++) {
              t.v[e + j] += (-w * w * t.o[e + j] - c * t.v[e + j]) * h;
              t.o[e + j] += t.v[e + j] * h;
            }
          for (let j = 0; j < 4; j++) big = Math.max(big, Math.abs(t.o[e + j]) + Math.abs(t.v[e + j]) * 0.08);
        }
        if (big < 0.012 && !(mx || my || ma)) {
          t.o.fill(0);
          t.v.fill(0);
          t.awake = false;
          onHome?.(t);
        }
        for (let i = 0; i < 8; i++) {
          const e = i * 4,
            l = Math.hypot(t.o[e], t.o[e + 1], t.o[e + 2]),
            cap = t.cap || 2.6,
            f = l > 1e-6 ? (Math.tanh(l / cap) * cap) / l : 1;
          D[k + e] = t.o[e] * f;
          D[k + e + 1] = t.o[e + 1] * f;
          D[k + e + 2] = t.o[e + 2] * f;
          D[k + e + 3] = Math.tanh(t.o[e + 3]);
        }
      }
      D[k + 32] = t.dx;
      D[k + 33] = t.dy;
      D[k + 34] = t.dz;
      D[k + 35] = t.a;
      D[k + 39] = t.k;
      if (t.shake > 0.02) {
        if (beat) t.boil = 1 + Math.floor(Math.random() * 900);
        t.shake *= Math.exp(-dt * 3.2);
      } else t.shake = 0;
      D[k + 40] = t.boil;
      D[k + 41] = t.boil ? 0.55 + 0.6 * t.shake : 0;
      if (t.kind !== 'sky' && (t.awake || t.shake)) busy++;
    }
    return busy;
  }
  // the wrong register, held: for pictures that do not move
  hold(t, x, y, a = 0) {
    for (let i = 0; i < 8; i++) {
      const p = i >> 1,
        l = [0.35, 0.8, 1.35, 1.0][p] * (i & 1 ? 1.35 : 0.85);
      t.o[i * 4] = x * l;
      t.o[i * 4 + 1] = y * l * (p === 2 ? -0.6 : 1);
      t.o[i * 4 + 3] = a * l;
    }
    const k = t.id * 48;
    for (let i = 0; i < 32; i++) this.data[k + i] = t.o[i];
  }
}
export const spring = (s, dt, hz, damp, to = 0) => {
  const n = Math.max(1, Math.ceil(dt / 0.009)),
    h = dt / n,
    w = 6.283 * hz;
  for (let i = 0; i < n; i++) {
    s.v += (-w * w * (s.x - to) - 2 * damp * w * s.v) * h;
    s.x += s.v * h;
  }
  if (Math.abs(s.x - to) + Math.abs(s.v) * 0.05 < (s.e || 1e-4)) {
    s.x = to;
    s.v = 0;
  }
  return s.x;
};
export { HZ, DAMP };
export function look(P, A, roll, fov, asp, near = 3, far = 420) {
  // camera to matrix, column by column
  let zx = P[0] - A[0],
    zy = P[1] - A[1],
    zz = P[2] - A[2],
    l = Math.hypot(zx, zy, zz) || 1;
  zx /= l;
  zy /= l;
  zz /= l;
  const ux = Math.sin(roll),
    uy = Math.cos(roll);
  let xx = uy * zz,
    xy = -ux * zz,
    xz = ux * zy - uy * zx;
  l = Math.hypot(xx, xy, xz) || 1;
  xx /= l;
  xy /= l;
  xz /= l;
  const yx = zy * xz - zz * xy,
    yy = zz * xx - zx * xz,
    yz = zx * xy - zy * xx,
    f = 1 / Math.tan(fov / 2),
    a = f / asp,
    c = (far + near) / (near - far),
    d = (2 * far * near) / (near - far),
    tx = -(xx * P[0] + xy * P[1] + xz * P[2]),
    ty = -(yx * P[0] + yy * P[1] + yz * P[2]),
    tz = -(zx * P[0] + zy * P[1] + zz * P[2]);
  return new Float32Array([
    a * xx,
    f * yx,
    c * zx,
    -zx,
    a * xy,
    f * yy,
    c * zy,
    -zy,
    a * xz,
    f * yz,
    c * zz,
    -zz,
    a * tx,
    f * ty,
    c * tz + d,
    -tz,
  ]);
}
export const project = (m, x, y, z) => {
  const w = m[3] * x + m[7] * y + m[11] * z + m[15];
  return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, w];
};
