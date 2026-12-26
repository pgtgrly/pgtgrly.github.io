/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light in the hall. A low sun comes through three tall windows; what it lands on lights the rest of the room, worked out patch by patch, the way a room really does it.
import { HALL, sunAt } from './picture.js';

const { x0: X0, x1: X1, y: Y, z0: Z0, z1: Z1, great: A, side: B } = HALL,
  C = 1.5,
  NX = (X1 - X0) / C,
  NY = Y / C,
  NZ = (Z1 - Z0) / C,
  AW = 64,
  AH = 36,
  REACH = 0.6;
export const ALBEDO = { floor: [0.42, 0.27, 0.145], wall: [0.87, 0.8, 0.68], top: [0.6, 0.53, 0.43] };
export const sunColour = (i) => {
    const k = Math.min(1, i / 5);
    return [9.4 - k * 0.4, 6.5 - k * 1.4, 3.8 - k * 1.5];
  },
  sky = (i) => {
    const k = 1 - (0.42 * Math.max(0, i - 3)) / 2;
    return [5.4 * k, 5.4 * k, 5.6 * k];
  };
const round = (w) => {
    const r = (w.a * w.a + w.rise * w.rise) / (2 * w.rise);
    return { ...w, r, c: w.spring + w.rise - r };
  },
  G = round(A),
  S = round(B),
  f = (v) => v.toFixed(4),
  v4 = (a) => `vec4(${a.map(f)})`;
// how far a place in the west wall is from the edge of its window; less than nothing is inside
export const edge = (y, z) => {
  const w = Math.abs(z) < 8.8 ? G : S,
    q = Math.abs(z) < 8.8 ? z : Math.abs(z) - S.z;
  return y > w.spring ? Math.hypot(q, y - w.c) - w.r : Math.max(Math.abs(q) - w.a, w.sill - y);
};

/* the parts of the shaders that everything in the room shares */
export const LIGHT = `
#define PI 3.14159265
const vec3 LO=vec3(${f(X0)},0.,${f(Z0)}),HI=vec3(${f(X1)},${f(Y)},${f(Z1)});
uniform vec3 uSunV,uSunC;uniform sampler2D uRadA,uRadB;uniform float uRadT;uniform highp sampler2D uShD;uniform mat4 uShM;uniform vec3 uShK;uniform vec4 uBlast;
const vec4 WG=${v4([G.a, G.spring, G.c, G.r])},WS=${v4([S.a, S.spring, S.c, S.r])};
float nz(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float slab(float d,float h,float b){return smoothstep(-b,b,h-abs(d));}
float bar(float d,float w,float b){return smoothstep(-b,b,d+w)-smoothstep(-b,b,d-w);}
bool big(float z){return abs(z)<8.8;}
// signed distance to the edge of the window a place in the wall belongs to. q: height, z
float wsd(vec2 q){bool g=big(q.y);vec4 w=g?WG:WS;float z=g?q.y:abs(q.y)-${f(S.z)};return q.x>w.y?length(vec2(z,q.x-w.z))-w.w:max(abs(z)-w.x,${f(G.sill)}-q.x);}
float open(vec2 q,float b){return smoothstep(b,-b,wsd(q))*step(LO.z,q.y)*step(q.y,HI.z);}
float bars(vec2 q,float b){bool g=big(q.y);float z=g?q.y:abs(q.y)-${f(S.z)},p=g?1.15:.6667,y=mod(q.x-${f(G.sill)}+.8,1.6)-.8,a=mod(z+(g?0.:p*.5)+p*.5,p)-p*.5,h=g?min(abs(z-2.3),abs(z+2.3)):9.,t=q.x-${f(G.spring)};return clamp(1.-bar(a,.022,b)-bar(y,.022,b)-bar(h,.075,b)-(g?bar(t,.09,b):0.),0.,1.);}
// how much of the sun a place in the room can see through the windows
float sunWin(vec3 P){float t=(LO.x-P.x)/min(uSunV.x,-.05);if(t<0.)return 0.;vec3 q=P+uSunV*t,o=q+uSunV*(${f(REACH)}/-uSunV.x);float b=.0052*t+.012;return open(q.yz,b)*open(o.yz,b)*bars(o.yz,b);}
float shD(vec2 u){return texture2D(uShD,u).x;}
float shade(vec3 P,vec3 N,float r,float n){vec3 q=(uShM*vec4(P+N*.03,1.)).xyz*.5+.5;float z=q.z-.012/uShK.z,m=0.,k=0.;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 1.;for(int i=0;i<8;i++){float a=(float(i)+n)*2.39996,s=sqrt((float(i)+.5)/8.)*.13;float d=shD(q.xy+vec2(cos(a),sin(a))*s*uShK.xy);if(d<z){m+=d;k++;}}if(k<.5)return 1.;float w=clamp((z-m/k)*uShK.z*.0032,.008,.12),l=0.;for(int i=0;i<TAPS;i++){float a=(float(i)+n)*2.39996+1.3,s=sqrt((float(i)+.5)/float(TAPS))*w;l+=step(z,shD(q.xy+vec2(cos(a),sin(a))*s*uShK.xy));}return l/float(TAPS);}
vec3 rad(vec2 o,vec2 n,vec2 u,float low){vec2 q=(o+clamp(u*n,vec2(.5),n-.5)+vec2(0.,low*${f(AH)}))/vec2(${f(AW)},${f(AH * 2)});return mix(texture2D(uRadA,q).rgb,texture2D(uRadB,q).rgb,uRadT);}
// light that has been round the room and lands at q, on the side that faces n. low 1: what that side sends back, blurred
vec3 around(vec3 q,vec3 n,float low){vec3 u=(q-LO)/(HI-LO);if(n.y>.5)return rad(vec2(0.),vec2(${f(NX)},${f(NZ)}),u.xz,low);if(n.y<-.5)return rad(vec2(16.,0.),vec2(${f(NX)},${f(NZ)}),u.xz,low);if(n.x>.5)return rad(vec2(32.,0.),vec2(${f(NY)},${f(NZ)}),u.yz,low);if(n.x<-.5)return rad(vec2(42.,0.),vec2(${f(NY)},${f(NZ)}),u.yz,low);return rad(vec2(n.z>.5?0.:16.,24.),vec2(${f(NX)},${f(NY)}),u.xy,low);}
vec3 soft(vec3 p,vec3 n){vec3 w=n*n,s=sign(n+1e-6);return around(p,vec3(-s.x,0.,0.),1.)*w.x+around(p,vec3(0.,-s.y,0.),1.)*w.y+around(p,vec3(0.,0.,-s.z),1.)*w.z;}
vec3 white(vec3 n){return n.y>.5?vec3(${ALBEDO.floor}):n.y<-.5?vec3(${ALBEDO.top}):vec3(${ALBEDO.wall});}
float h1(float p){return fract(sin(p*127.1)*43758.5);}
// what is outside: an evening over low roofs and trees
vec3 out_(vec3 d,float b){float y=d.y,s=max(dot(d,uSunV),0.);vec3 c=mix(vec3(3.,1.95,1.15),vec3(.72,1.12,1.85),smoothstep(-.02,.46,y))+vec3(3.4,1.8,.65)*pow(s,10.)+vec3(10.,6.,2.6)*pow(s,260.);float cl=sin(y*46.+sin(atan(d.z,-d.x)*5.)*2.3)*.5+.5;c=mix(c,vec3(3.4,2.1,1.3),smoothstep(.55,1.,cl)*smoothstep(.34,.1,y)*smoothstep(.02,.1,y)*.55);float a=atan(d.z,-d.x)*26.,i=floor(a),q=fract(a),h=mix(h1(i),h1(i+1.),smoothstep(.45,.55,q))*.05+.02,h2=.035+.02*sin(a*.7)+.014*sin(a*2.3+1.)+.007*sin(a*9.1)+.004*sin(a*23.);float e=.005+b*.03;c=mix(c,vec3(1.25,.92,.78),smoothstep(e,-e,y-h));c=mix(c,vec3(.3,.29,.2),smoothstep(e,-e,y-h2));return mix(c,vec3(.36,.3,.2),smoothstep(0.,-.12,y));}
vec3 hit(vec3 p,vec3 r,out vec3 n,out float t){vec3 k=mix(LO,HI,step(0.,r)),a=max((k-p)/(abs(r)+1e-5)*sign(r+1e-9),0.);t=min(a.x,min(a.y,a.z));n=a.x<=t?vec3(-sign(r.x),0.,0.):a.y<=t?vec3(0.,-sign(r.y),0.):vec3(0.,0.,-sign(r.z));return clamp(p+r*t,LO,HI);}
// the room as something shiny sees it
vec3 seen(vec3 p,vec3 r,float b){vec3 n;float t;vec3 q=hit(p,r,n,t);b=b*t+.02;vec3 c=white(n)*(around(q,n,0.)+uSunC*max(dot(n,uSunV),0.)*sunWin(q));if(abs(n.y)<.5)c*=mix(.16,1.,smoothstep(1.1-b,1.1+b,q.y));if(n.x>.5){float w=open(q.yz,b);c=mix(c,out_(r,b)*bars(q.yz,b),w);}return c;}
vec3 flash(vec3 p,vec3 n){vec3 d=uBlast.xyz-p;float l=dot(d,d)+.3;return vec3(1.,.45,.12)*uBlast.w*max(dot(n,d)/sqrt(l)*.7+.3,0.)/l;}
`;

/* patch by patch */
const half = (v) => {
  if (v < 6.1e-5) return 0;
  const e = Math.floor(Math.log2(v)),
    m = v / 2 ** e - 1;
  return (Math.min(30, e + 15) << 10) | Math.min(1023, (m * 1024) | 0);
};
const FACES = [
    [0, 0, NX, NZ],
    [16, 0, NX, NZ],
    [32, 0, NY, NZ],
    [42, 0, NY, NZ],
    [0, 24, NX, NY],
    [16, 24, NX, NY],
  ],
  open = (y, z) => z > Z0 && z < Z1 && edge(y, z) < 0;
let geo;
const patches = () => {
  if (geo) return geo;
  const P = [],
    add = (i, n, at, a) => {
      const [ox, oy, w, h] = FACES[i];
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++)
          P.push({ p: at((i + 0.5) * C, (j + 0.5) * C), n, a, k: (oy + j) * AW + ox + i });
    };
  add(0, [0, 1, 0], (u, v) => [X0 + u, 0, Z0 + v], ALBEDO.floor);
  add(1, [0, -1, 0], (u, v) => [X0 + u, Y, Z0 + v], ALBEDO.top);
  add(2, [1, 0, 0], (u, v) => [X0, u, Z0 + v], ALBEDO.wall);
  add(3, [-1, 0, 0], (u, v) => [X1, u, Z0 + v], ALBEDO.wall);
  add(4, [0, 0, 1], (u, v) => [X0 + u, v, Z0], ALBEDO.wall);
  add(5, [0, 0, -1], (u, v) => [X0 + u, v, Z1], ALBEDO.wall);
  const n = P.length,
    F = new Float32Array(n * n);
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const a = P[i],
        b = P[j],
        dx = b.p[0] - a.p[0],
        dy = b.p[1] - a.p[1],
        dz = b.p[2] - a.p[2],
        d = dx * dx + dy * dy + dz * dz,
        ca = dx * a.n[0] + dy * a.n[1] + dz * a.n[2],
        cb = -(dx * b.n[0] + dy * b.n[1] + dz * b.n[2]);
      if (ca <= 0 || cb <= 0) continue;
      F[i * n + j] = F[j * n + i] = ((ca * cb) / (d * (Math.PI * d + C * C))) * C * C;
    }
  for (const q of P) {
    q.w = 0;
    if (q.n[0] === 1)
      for (let a = 0; a < 5; a++)
        for (let b = 0; b < 5; b++) q.w += open(q.p[1] + (a - 2) * 0.3, q.p[2] + (b - 2) * 0.3) / 25;
  }
  return (geo = { P, F, n });
};
export const SHEET = [AW, AH * 2];
export function bounce(stop) {
  // -> half floats: light that lands, and under it what each side sends back, blurred
  const { P, F, n } = patches(),
    s = sunAt(stop),
    S = sunColour(stop),
    SKY = sky(stop),
    E = new Float32Array(n * 3),
    B = new Float32Array(n * 3),
    out = new Uint16Array(AW * AH * 2 * 4),
    raw = new Float32Array(AW * AH * 3);
  P.forEach((q, i) => {
    let l = 0;
    const c = Math.max(0, q.n[0] * s[0] + q.n[1] * s[1] + q.n[2] * s[2]);
    if (c > 0)
      for (let a = 0; a < 4; a++)
        for (let b = 0; b < 4; b++) {
          const u = (a - 1.5) * 0.37,
            v = (b - 1.5) * 0.37,
            x = q.p[0] + (q.n[0] ? 0 : u),
            y = q.p[1] + (q.n[1] ? 0 : q.n[0] ? u : v),
            z = q.p[2] + (q.n[2] ? 0 : v),
            t = (X0 - x) / s[0];
          if (t > 0 && open(y + s[1] * t, z + s[2] * t)) l += 1 / 16;
        }
    q.s = l * c * 0.5;
    for (let k = 0; k < 3; k++) B[i * 3 + k] = q.a[k] * (1 - q.w) * S[k] * q.s + q.w * SKY[k] * 1.25;
  }); // the cloud stands in half of the sun
  for (let pass = 0; pass < 4; pass++) {
    const G = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      let r = 0,
        g = 0,
        b = 0,
        o = i * n;
      for (let j = 0; j < n; j++) {
        const f = F[o + j];
        if (f) {
          r += f * B[j * 3];
          g += f * B[j * 3 + 1];
          b += f * B[j * 3 + 2];
        }
      }
      G[i * 3] = r;
      G[i * 3 + 1] = g;
      G[i * 3 + 2] = b;
    }
    for (let i = 0; i < n * 3; i++) {
      const q = P[(i / 3) | 0],
        k = i % 3;
      E[i] = G[i] * 0.9;
      B[i] = q.a[k] * (1 - q.w) * (S[k] * q.s + E[i]) + q.w * SKY[k] * 1.25;
    }
  }
  P.forEach((q, i) => {
    for (let k = 0; k < 3; k++) {
      out[q.k * 4 + k] = half(E[i * 3 + k]);
      raw[q.k * 3 + k] = B[i * 3 + k];
    }
    out[q.k * 4 + 3] = 15360;
  });
  for (const [ox, oy, w, h] of FACES)
    for (let k = 0; k < 3; k++) {
      let a = new Float32Array(w * h),
        m = 0;
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) m += a[j * w + i] = raw[((oy + j) * AW + ox + i) * 3 + k];
      m /= w * h;
      for (let p = 0; p < 6; p++) {
        const b = new Float32Array(w * h);
        for (let j = 0; j < h; j++)
          for (let i = 0; i < w; i++) {
            let q = 0;
            for (let y = -1; y < 2; y++)
              for (let x = -1; x < 2; x++)
                q += a[Math.max(0, Math.min(h - 1, j + y)) * w + Math.max(0, Math.min(w - 1, i + x))];
            b[j * w + i] = q / 9;
          }
        a = b;
      }
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const o = ((oy + j + AH) * AW + ox + i) * 4;
          out[o + k] = half(a[j * w + i] * 0.72 + m * 0.28);
          out[o + 3] = 15360;
        }
    }
  return out;
}
