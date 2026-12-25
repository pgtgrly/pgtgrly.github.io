// Casting the plaster: every wall, roof, apple and letter is a simple form, laid on the one before it,
// until there is one long relief with a height, a name for each thing that can hold colour, and how far its edge is.
import { write, ink } from './kit/strokes.js';

export const QUAD = '#version 300 es\nin vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
export const CASTV = `#version 300 es
in vec2 p;in vec4 iP,iQ,iA,iB,iC,iD,iR;out vec2 w;flat out vec4 P,Q,A,B,C,D;uniform vec2 uSize;
void main(){P=iP;Q=iQ;A=iA;B=iB;C=iC;D=iD;w=mix(iR.xy,iR.zw,p*.5+.5);gl_Position=vec4(w/uSize*2.-1.,0.,1.);}`;
export const CASTIN = ['p', 'iP', 'iQ', 'iA', 'iB', 'iC', 'iD', 'iR'];
export const CAST = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 w;flat in vec4 P,Q,A,B,C,D;out vec4 o;uniform sampler2D tG;uniform vec4 uGa;uniform float uPlain;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float side(vec2 p,vec2 a,vec2 b){vec2 e=b-a;float l=length(e);return l<1e-5?1e3:(e.x*(p.y-a.y)-e.y*(p.x-a.x))/l;}
void main(){int T=int(A.x+.5),pat=int(B.w+.5);
 // nothing made by hand is quite straight
 vec2 q=w+(vec2(vn(w*9.),vn(w*9.+40.))-.5)*.0034*step(.5,D.w)+(vec2(vn(w*31.+9.),vn(w*31.+70.))-.5)*.0010*step(.5,D.w);
 float d,pr,id=B.z;vec2 lo=vec2(0);
 if(T==0){d=min(min(side(q,P.xy,P.zw),side(q,P.zw,Q.xy)),min(side(q,Q.xy,Q.zw),side(q,Q.zw,P.xy)));if(D.z>0.){vec4 s=exp(-vec4(side(q,P.xy,P.zw),side(q,P.zw,Q.xy),side(q,Q.xy,Q.zw),side(q,Q.zw,P.xy))/D.z);d=min(d,-D.z*log(s.x+s.y+s.z+s.w));}vec2 e=P.zw-P.xy;if(length(e)<1e-5)e=Q.xy-Q.zw;e=normalize(e);lo=vec2(dot(q-P.xy,e),dot(q-P.xy,vec2(-e.y,e.x)));}
 else if(T==1){vec2 v=q-C.xy;float c=cos(D.x),s=sin(D.x);v=mat2(c,-s,s,c)*v;lo=v;float r=length(v/C.zw);d=(1.-r)*min(C.z,C.w);pr=sqrt(max(0.,1.-r*r));if(A.w>0.)pr=mix(pr,smoothstep(0.,1.,min(1.,d/A.w)),D.z);}
 else if(T==2){vec2 a=P.xy,b=P.zw-a;float t=clamp(dot(q-a,b)/max(dot(b,b),1e-9),0.,1.),l=length(q-a-b*t);d=mix(C.z,C.w,t)-l;lo=vec2(t*length(b),l);float x=l/mix(C.z,C.w,t);pr=sqrt(max(0.,1.-x*x));}
 else if(T==3){vec2 u=(w-uGa.xy)/uGa.zw;d=textureLod(tG,u,0.).r;if(any(greaterThan(abs(u-.5),vec2(.5))))d=-9.;}
 else if(T==4){vec2 v=q-C.xy;d=min(C.z-(v.y<0.?length(v):abs(v.x)),C.w-v.y);lo=v;}
 else if(T==6){vec2 v=(q-C.xy)/C.z,l=v;float f=0.,s=0.;
#define B(a,b,r) l=(v-vec2(a,b))/(r);f+=max(0.,1.-dot(l,l));s=max(s,1.-dot(l,l));
  B(-1.55,.20,.60)B(1.52,.22,.62)B(-.86,-.16,.78)B(.78,-.24,.84)B(-.06,-.46,.92)B(.0,.26,1.02)B(-.8,.36,.62)B(.86,.36,.62)
  d=(sqrt(max(f*.45+s*.55,0.))-.30)*C.z*.62;lo=v;pr=sqrt(clamp(s*.7+f*.16-.05,0.,1.3));}
 else{vec2 v=q-C.xy;float r=length(v);d=C.w-abs(r-C.z);lo=vec2(atan(v.y,v.x),r);pr=sqrt(max(0.,1.-pow(abs(r-C.z)/C.w,2.)));}
 float rim=T==3||D.y<0.?.0075:0.;if(d<-rim)discard;
 if(T==0||T==3||T==4||T==5&&A.w>0.){float t=clamp(d/A.w,0.,1.);pr=sqrt(max(0.,1.-(1.-t)*(1.-t)));}
 float z=A.y+A.z*pr+B.x*(w.x-C.x)*step(T==0?0.:9.,0.)+B.y*(w.y-C.y)*step(T==0?0.:9.,0.);
 if(d<0.){float t=1.+d/rim;z=A.y+.0065*sin(min(1.,t*1.25)*1.5708);id=0.;}
 float k=D.y;
 if(pat==1){vec2 v=lo/k;float r=floor(v.y),f=fract(v.y),c=fract(v.x+.5*mod(r,2.)+.08*h1(vec2(r,1.)))-.5;float cut=f+.34-1.1*c*c;z+=k*(.42*fract(cut)-.12*pow(abs(c)*2.,4.)+.10*h1(vec2(r+floor(cut),floor(v.x+.5*mod(r,2.)))));}
 if(pat==2){float r=floor(lo.y/k*1.7),f=fract(lo.y/k*1.7),c=fract(lo.x/k+.5*mod(r,2.)+h1(vec2(r,3.))*.3);z-=k*.10*uPlain*(1.-smoothstep(0.,.12,min(min(f,1.-f),min(c,1.-c)*1.7)))*step(.35,vn(lo/k*.9+r));}
 if(pat==3){z+=k*.55*(fract(lo.y/k)-.5);}
 if(pat==4){z+=k*(vn(w/k*1.1)*1.0+vn(w/k*2.6)*.55-.6);}
 if(pat==5){float c=abs(fract(lo.x/k)-.5)*2.;z+=k*.42*(1.-c*c);}
 if(pat==6){z+=k*.5*sin((lo.x*.9+lo.y*1.6*sign(C.x))/k*6.283);}
 if(pat==7){float c=abs(fract((lo.y+.12*lo.x*lo.x/max(C.w,.01)+.006*vn(w*20.))/k)-.5)*2.;z+=k*.30*(1.-c*c);}
 if(pat==8){vec2 v=vec2(lo.x*6./6.2832*4.,lo.y);z+=k*.35*(1.-pow(abs(fract(v.x)-.5)*2.,2.));}
 o=vec4(z,id,max(d,0.),D.w);}`;
// soften it the way wet plaster softens a mould; the names and edges stay sharp
export const SOFTEN = `#version 300 es
precision highp float;precision highp sampler2D;out vec4 o;uniform sampler2D tA;
void main(){ivec2 c=ivec2(gl_FragCoord.xy),m=textureSize(tA,0)-1;vec4 a=texelFetch(tA,c,0);float z=0.,w=0.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){float k=exp(-float(i*i+j*j)*.62);z+=k*texelFetch(tA,clamp(c+ivec2(i,j),ivec2(0),m),0).r;w+=k;}o=vec4(z/w,a.gba);}`;
export const NAMES = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 uv;out vec4 o;uniform sampler2D tA;void main(){float i=floor(texelFetch(tA,ivec2(uv*vec2(textureSize(tA,0))),0).g+.5);o=vec4(mod(i,256.)/255.,floor(i/256.)/255.,0.,1.);}`;

// how far every point is from the edge of a drawing (inside is positive)
function edges(a, w, h) {
  const far = 1e9, run = (f, n, v, z, d) => { let k = 0; v[0] = 0; z[0] = -far; z[1] = far; for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = far; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + f[v[k]]; } };
  const go = inside => { const g = new Float32Array(w * h), N = Math.max(w, h), f = new Float32Array(N), d = new Float32Array(N), v = new Int32Array(N), z = new Float32Array(N + 1); for (let i = 0; i < w * h; i++) { const c = a[i] / 255, m = inside ? 1 - c : c; g[i] = m >= 1 ? 0 : m <= 0 ? far : Math.max(0, .5 - m) ** 2; } for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = g[y * w + x]; run(f, h, v, z, d); for (let y = 0; y < h; y++) g[y * w + x] = d[y]; } for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = g[y * w + x]; run(f, w, v, z, d); for (let x = 0; x < w; x++) g[y * w + x] = d[x]; } return g; };
  const i = go(true), o = go(false), r = new Float32Array(w * h); for (let k = 0; k < w * h; k++) r[k] = Math.sqrt(i[k]) - Math.sqrt(o[k]); return r;
}

// a small blur, or the steps of the drawing show in the shine
function calm(a, w, h) { const b = new Float32Array(a.length), K = [.06, .24, .40, .24, .06]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let i = -2; i <= 2; i++) s += K[i + 2] * a[y * w + Math.min(w - 1, Math.max(0, x + i))]; b[y * w + x] = s; } const c = new Float32Array(a.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let i = -2; i <= 2; i++) s += K[i + 2] * b[Math.min(h - 1, Math.max(0, y + i)) * w + x]; c[y * w + x] = s; } return c; }

// one stretch of wall, y counted downwards from its top
export class Place {
  constructor(A, H) { this.A = A; this.H = H; this.list = []; this.holds = []; this.lines = []; this.gutters = []; this.wick = A - .035; }
  hold(name, cap, o = {}) { this.holds.push({ name, cap, deep: 0, ...o }); return this.holds.length; }
  put(t, box, { P = [0, 0, 0, 0], Q = [0, 0, 0, 0], z = 0, h = .01, bevel = .006, gx = 0, gy = 0, id = 0, pat = 0, C = [0, 0, 0, 0], rot = 0, k = .01, flat = 0, hand = 1 } = {}) { this.list.push([...P, ...Q, t, z, h, bevel, gx, gy, id, pat, ...C, rot, k, flat, hand, ...box]); return this; }
  quad(p, o = {}) { const X = [p[0], p[2], p[4], p[6]], Y = [p[1], p[3], p[5], p[7]], x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), e = .004; return this.put(0, [x0 - e, y0 - e, x1 + e, y1 + e], { P: p.slice(0, 4), Q: p.slice(4), C: [(x0 + x1) / 2, (y0 + y1) / 2, 0, 0], ...o }); }
  box(x, y, w, h, o = {}) { return this.quad([x, y, x + w, y, x + w, y + h, x, y + h], o); }
  dome(x, y, rx, ry, o = {}) { const r = Math.max(rx, ry) + .004; return this.put(1, o.rot ? [x - r, y - r, x + r, y + r] : [x - rx - .004, y - ry - .004, x + rx + .004, y + ry + .004], { C: [x, y, rx, ry], ...o }); }
  rod(x0, y0, x1, y1, r, o = {}) { const s = o.r1 ?? r, m = Math.max(r, s) + .004; return this.put(2, [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m], { P: [x0, y0, x1, y1], C: [0, 0, r, s], ...o }); }
  arch(x, y, r, down, o = {}) { return this.put(4, [x - r - .004, y - r - .004, x + r + .004, y + down + .004], { C: [x, y, r, down], ...o }); }
  cloud(x, y, s, o = {}) { return this.put(6, [x - s * 2.3, y - s * 1.5, x + s * 2.3, y + s * 1.4], { C: [x, y, s, 0], ...o }); }
  ring(x, y, R, r, o = {}) { const m = R + r + .004; return this.put(5, [x - m, y - m, x + m, y + m], { C: [x, y, R, r], bevel: 0, ...o }); }
  // a line of letters cut into the wall. ids(letter number) says what each one can hold
  letters(s, x0, x1, y0, y1, { pen = .2, gap = .34, z = 0, h = -.034, hold, bevel = .012, align = 0 } = {}) { const t = write(s, { height: 1, gap }), H = y1 - y0, W = H * pen; let sx = (x1 - x0 - W) / t.box.w; sx = Math.min(sx, H * 1.06); const cx = align < 0 ? x0 + (t.box.w * sx + W) / 2 : align > 0 ? x1 - (t.box.w * sx + W) / 2 : (x0 + x1) / 2, cy = (y0 + y1) / 2; this.lines.push({ t, cx, cy, sx, sy: H - W, W, box: [cx - t.box.w * sx / 2 - W, y0 - .02, cx + t.box.w * sx / 2 + W, y1 + .02] }); const out = [];
    t.letters.forEach((l, i) => { const id = hold ? hold(l.c, i, t.letters.length) : 0, X = cx + l.x * sx, m = l.w * sx / 2 + W * .5 + .012; out.push({ id, x: X, w: l.w * sx + W, c: l.c }); this.put(3, [X - m, y0 - .016, X + m, y1 + .016], { z, h, bevel, id, hand: 1 }); }); return out; }
  // the letters as distances, on one picture
  drawing(res) { if (!this.lines.length) return null; const b = [1e9, 1e9, -1e9, -1e9]; for (const l of this.lines) { b[0] = Math.min(b[0], l.box[0]); b[1] = Math.min(b[1], l.box[1]); b[2] = Math.max(b[2], l.box[2]); b[3] = Math.max(b[3], l.box[3]); } const w = Math.ceil((b[2] - b[0]) * res), h = Math.ceil((b[3] - b[1]) * res), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.strokeStyle = '#fff'; for (const l of this.lines) ink(x, l.t, (l.cx - b[0]) * res, (l.cy - b[1]) * res, l.sx * res, l.sy * res, l.W * res); const px = x.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) a[i] = px[i * 4 + 3]; const d = calm(calm(edges(a, w, h), w, h), w, h), o = new Float32Array(w * h * 4); for (let i = 0; i < w * h; i++) o[i * 4] = d[i] / res; return { w, h, data: o, box: [b[0], b[1], w / res, h / res] }; }
  get data() { return new Float32Array(this.list.flat()); }
}
