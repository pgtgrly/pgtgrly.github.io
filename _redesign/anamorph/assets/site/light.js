// The light in the hall. A low sun comes through six tall windows; what it lands on lights the rest of the room, worked out patch by patch, the way a room really does it.
import { HALL, sunAt } from './picture.js';

const X = HALL.x, Y = HALL.y, Z0 = HALL.z0, Z1 = HALL.z1, C = 1.5;
export const ALBEDO = { floor: [.43, .395, .345], wall: [.80, .775, .73], top: [.76, .75, .72] };
export const sunColour = i => { const k = Math.min(1, i / 5); return [6.6 - k * .5, 4.75 - k * .75, 3.05 - k * .8]; }, SKY = [3.5, 3.8, 4.25];

/* the parts of the shaders that everything in the room shares */
export const LIGHT = `
#define PI 3.14159265
const vec3 LO=vec3(${-X}.,0.,${Z0}.),HI=vec3(${X}.,${Y}.,${Z1}.);
uniform vec3 uSunV,uSunC;uniform sampler2D uRadA,uRadB;uniform float uRadT;uniform highp sampler2D uShD;uniform mat4 uShM;uniform vec3 uShK;uniform vec4 uBlast;
float nz(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float slab(float d,float h,float b){return smoothstep(-b,b,h-abs(d));}
float bar(float d,float w,float b){return smoothstep(-b,b,d+w)-smoothstep(-b,b,d-w);}
float open(vec2 q,float b){float c=mod(q.y-${HALL.first}.+${HALL.pitch / 2}.,${HALL.pitch}.)-${HALL.pitch / 2}.;return slab(c,${(HALL.open / 2).toFixed(3)},b)*slab(q.x-${((HALL.sill + HALL.head) / 2).toFixed(3)},${((HALL.head - HALL.sill) / 2).toFixed(3)},b)*step(LO.z,q.y)*step(q.y,HI.z);}
float bars(vec2 q,float b){float c=mod(q.y-${HALL.first}.+${HALL.pitch / 2}.,${HALL.pitch}.)-${HALL.pitch / 2}.,h=(${HALL.head}.-${HALL.sill})/5.,y=mod(q.x-${HALL.sill}+h*.5,h)-h*.5;return clamp(1.-bar(abs(c)-.7833,.028,b)-bar(y,.028,b)-bar(abs(c)-2.35,.05,b),0.,1.);}
// how much of the sun a place in the room can see through the windows
float sunWin(vec3 P){float t=(LO.x-P.x)/min(uSunV.x,-.05);if(t<0.)return 0.;vec3 q=P+uSunV*t,o=q+uSunV*(.42/-uSunV.x);float b=.0058*t+.012;return open(q.yz,b)*open(o.yz,b)*bars(o.yz,b);}
float shD(vec2 u){return texture2D(uShD,u).x;}
float shade(vec3 P,vec3 N,float r,float n){vec3 q=(uShM*vec4(P+N*.03,1.)).xyz*.5+.5;float z=q.z-.012/uShK.z,m=0.,k=0.;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 1.;for(int i=0;i<8;i++){float a=(float(i)+n)*2.39996,s=sqrt((float(i)+.5)/8.)*.13;float d=shD(q.xy+vec2(cos(a),sin(a))*s*uShK.xy);if(d<z){m+=d;k++;}}if(k<.5)return 1.;float w=clamp((z-m/k)*uShK.z*.0062,.008,.16),l=0.;for(int i=0;i<TAPS;i++){float a=(float(i)+n)*2.39996+1.3,s=sqrt((float(i)+.5)/float(TAPS))*w;l+=step(z,shD(q.xy+vec2(cos(a),sin(a))*s*uShK.xy));}return l/float(TAPS);}
vec3 rad(vec2 o,vec2 n,vec2 u,float low){vec2 q=(o+clamp(u*n,vec2(.5),n-.5)+vec2(0.,low*32.))/vec2(48.,64.);return mix(texture2D(uRadA,q).rgb,texture2D(uRadB,q).rgb,uRadT);}
// light that has been round the room and lands at q, on the side that faces n. low 1: what that side sends back, blurred
vec3 around(vec3 q,vec3 n,float low){vec3 u=(q-LO)/(HI-LO);if(n.y>.5)return rad(vec2(0.),vec2(16.,24.),u.xz,low);if(n.y<-.5)return rad(vec2(16.,0.),vec2(16.,24.),u.xz,low);if(n.x>.5)return rad(vec2(32.,0.),vec2(8.,24.),u.yz,low);if(n.x<-.5)return rad(vec2(40.,0.),vec2(8.,24.),u.yz,low);return rad(vec2(n.z>.5?0.:16.,24.),vec2(16.,8.),u.xy,low);}
vec3 soft(vec3 p,vec3 n){vec3 w=n*n,s=sign(n+1e-6);return around(p,vec3(-s.x,0.,0.),1.)*w.x+around(p,vec3(0.,-s.y,0.),1.)*w.y+around(p,vec3(0.,0.,-s.z),1.)*w.z;}
vec3 white(vec3 n){return n.y>.5?vec3(${ALBEDO.floor}):n.y<-.5?vec3(${ALBEDO.top}):vec3(${ALBEDO.wall});}
float h1(float p){return fract(sin(p*127.1)*43758.5);}
// what is outside
vec3 out_(vec3 d,float b){float y=d.y,s=max(dot(d,uSunV),0.);vec3 c=mix(vec3(2.5,1.95,1.42),vec3(1.05,1.42,2.05),smoothstep(-.02,.42,y))+vec3(3.2,1.9,.8)*pow(s,14.)+vec3(9.,6.,3.)*pow(s,300.);float a=atan(d.z,-d.x)*26.,i=floor(a),f=fract(a),h=mix(h1(i),h1(i+1.),smoothstep(.45,.55,f))*.055+.012,h2=.02+.018*sin(a*.7)+.012*sin(a*2.3+1.);float e=.006+b*.03;c=mix(c,vec3(1.5,1.25,1.08),smoothstep(e,-e,y-h));c=mix(c,vec3(.62,.6,.5),smoothstep(e,-e,y-h2));return mix(c,vec3(.72,.62,.5),smoothstep(0.,-.12,y));}
vec3 hit(vec3 p,vec3 r,out vec3 n,out float t){vec3 k=mix(LO,HI,step(0.,r)),a=max((k-p)/(abs(r)+1e-5)*sign(r+1e-9),0.);t=min(a.x,min(a.y,a.z));n=a.x<=t?vec3(-sign(r.x),0.,0.):a.y<=t?vec3(0.,-sign(r.y),0.):vec3(0.,0.,-sign(r.z));return clamp(p+r*t,LO,HI);}
// the room as something shiny sees it
vec3 seen(vec3 p,vec3 r,float b){vec3 n;float t;vec3 q=hit(p,r,n,t);b=b*t+.02;vec3 c=white(n)*(around(q,n,0.)+uSunC*max(dot(n,uSunV),0.)*sunWin(q));if(n.x>.5){float w=open(q.yz,b);c=mix(c,out_(r,b)*bars(q.yz,b),w);}return c;}
vec3 flash(vec3 p,vec3 n){vec3 d=uBlast.xyz-p;float l=dot(d,d)+.3;return vec3(1.,.45,.12)*uBlast.w*max(dot(n,d)/sqrt(l)*.7+.3,0.)/l;}
`;

/* patch by patch */
const half = v => { if (v < 6.1e-5) return 0; const e = Math.floor(Math.log2(v)), m = v / 2 ** e - 1; return Math.min(30, e + 15) << 10 | Math.min(1023, m * 1024 | 0); };
const open = (y, z) => { const c = ((z - HALL.first + HALL.pitch / 2) % HALL.pitch + HALL.pitch) % HALL.pitch - HALL.pitch / 2; return Math.abs(c) < HALL.open / 2 && y > HALL.sill && y < HALL.head && z > Z0 && z < Z1; };
let geo; const patches = () => { if (geo) return geo; const P = [], add = (n, w, h, ox, oy, at, a) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P.push({ p: at((i + .5) * C, (j + .5) * C), n, a, k: (oy + j) * 48 + ox + i }); };
  add([0, 1, 0], 16, 24, 0, 0, (u, v) => [-X + u, 0, Z0 + v], ALBEDO.floor); add([0, -1, 0], 16, 24, 16, 0, (u, v) => [-X + u, Y, Z0 + v], ALBEDO.top); add([1, 0, 0], 8, 24, 32, 0, (u, v) => [-X, u, Z0 + v], ALBEDO.wall); add([-1, 0, 0], 8, 24, 40, 0, (u, v) => [X, u, Z0 + v], ALBEDO.wall); add([0, 0, 1], 16, 8, 0, 24, (u, v) => [-X + u, v, Z0], ALBEDO.wall); add([0, 0, -1], 16, 8, 16, 24, (u, v) => [-X + u, v, Z1], ALBEDO.wall);
  const n = P.length, F = new Float32Array(n * n); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = P[i], b = P[j], dx = b.p[0] - a.p[0], dy = b.p[1] - a.p[1], dz = b.p[2] - a.p[2], d = dx * dx + dy * dy + dz * dz, ca = dx * a.n[0] + dy * a.n[1] + dz * a.n[2], cb = -(dx * b.n[0] + dy * b.n[1] + dz * b.n[2]); if (ca <= 0 || cb <= 0) continue; F[i * n + j] = F[j * n + i] = ca * cb / (d * (Math.PI * d + C * C)) * C * C; }
  for (const q of P) { q.w = 0; if (q.n[0] === 1) for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) q.w += open(q.p[1] + (a - 2) * .3, q.p[2] + (b - 2) * .3) / 25; } return geo = { P, F, n }; };
export function bounce(stop) { // -> 48 x 64 half floats: light that lands, and under it what each side sends back, blurred
  const { P, F, n } = patches(), s = sunAt(stop), S = sunColour(stop), E = new Float32Array(n * 3), B = new Float32Array(n * 3), out = new Uint16Array(48 * 64 * 4), raw = new Float32Array(48 * 32 * 3);
  P.forEach((q, i) => { let l = 0; const c = Math.max(0, q.n[0] * s[0] + q.n[1] * s[1] + q.n[2] * s[2]); if (c > 0) for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { const u = (a - 1.5) * .37, v = (b - 1.5) * .37, x = q.p[0] + (q.n[0] ? 0 : u), y = q.p[1] + (q.n[1] ? 0 : q.n[0] ? u : v), z = q.p[2] + (q.n[2] ? 0 : v), t = (-X - x) / s[0]; if (t > 0 && open(y + s[1] * t, z + s[2] * t)) l += 1 / 16; } q.s = l * c * .62; for (let k = 0; k < 3; k++) B[i * 3 + k] = q.a[k] * (1 - q.w) * S[k] * q.s + q.w * SKY[k] * 1.25; });
  for (let pass = 0; pass < 4; pass++) { const G = new Float32Array(n * 3); for (let i = 0; i < n; i++) { let r = 0, g = 0, b = 0, o = i * n; for (let j = 0; j < n; j++) { const f = F[o + j]; if (f) { r += f * B[j * 3]; g += f * B[j * 3 + 1]; b += f * B[j * 3 + 2]; } } G[i * 3] = r; G[i * 3 + 1] = g; G[i * 3 + 2] = b; } for (let i = 0; i < n * 3; i++) { const q = P[i / 3 | 0], k = i % 3; E[i] = G[i] * .9; B[i] = q.a[k] * (1 - q.w) * (S[k] * q.s + E[i]) + q.w * SKY[k] * 1.25; } }
  P.forEach((q, i) => { for (let k = 0; k < 3; k++) { out[q.k * 4 + k] = half(E[i * 3 + k]); raw[q.k * 3 + k] = B[i * 3 + k]; } out[q.k * 4 + 3] = 15360; });
  for (const [ox, oy, w, h] of [[0, 0, 16, 24], [16, 0, 16, 24], [32, 0, 8, 24], [40, 0, 8, 24], [0, 24, 16, 8], [16, 24, 16, 8]]) for (let k = 0; k < 3; k++) { let a = new Float32Array(w * h), m = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m += a[j * w + i] = raw[((oy + j) * 48 + ox + i) * 3 + k]; m /= w * h; for (let p = 0; p < 6; p++) { const b = new Float32Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let q = 0; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) q += a[Math.max(0, Math.min(h - 1, j + y)) * w + Math.max(0, Math.min(w - 1, i + x))]; b[j * w + i] = q / 9; } a = b; } for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = ((oy + j + 32) * 48 + ox + i) * 4; out[o + k] = half(a[j * w + i] * .72 + m * .28); out[o + 3] = 15360; } }
  return out;
}
