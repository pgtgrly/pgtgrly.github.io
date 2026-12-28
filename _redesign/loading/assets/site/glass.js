/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The picture. Three steps: the little world inside is drawn as surfaces, then lit, then looked at through a glass tube lying on white paper.
import { prepared } from './linking.js';
import { near } from './tube.js';
import { lowPower } from './state.js';

/* small matrices */
export const mul = (a, b) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      o[c * 4 + r] =
        a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
};
// a long lens looking at a point of the name. "tall" is how many units fit in the height, ax and ay where the point sits on the page
export function lens({ x, y, tall, pitch = 0.1, yaw = 0, ax = 0, ay = 0 }, W, H) {
  const fov = 0.36,
    d = tall / 2 / Math.tan(fov / 2),
    cp = Math.cos(pitch),
    sp = Math.sin(pitch),
    cy = Math.cos(yaw),
    sy = Math.sin(yaw),
    f = [sy * cp, -sp, -cy * cp],
    r = [cy, 0, sy],
    u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]],
    e = [x - f[0] * d, y - f[1] * d, -f[2] * d];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    view = new Float32Array([
      r[0],
      u[0],
      -f[0],
      0,
      r[1],
      u[1],
      -f[1],
      0,
      r[2],
      u[2],
      -f[2],
      0,
      -dot(r, e),
      -dot(u, e),
      dot(f, e),
      1,
    ]),
    g = 1 / Math.tan(fov / 2),
    n = d - 6,
    F = d + 6,
    a = W / H;
  const proj = new Float32Array([
    g / a,
    0,
    0,
    0,
    0,
    g,
    0,
    0,
    -ax,
    -ay,
    (F + n) / (n - F),
    -1,
    0,
    0,
    (2 * F * n) / (n - F),
    0,
  ]);
  return { eye: e, f, r, u, d, g, a, ax, ay, vp: mul(proj, view), px: H / tall, x, y, tall };
}
export function onPage(L, sx, sy, z = 0) {
  // from the page (-1 to 1) to the plane of the name
  const kx = ((sx - L.ax) * L.a) / L.g,
    ky = (sy - L.ay) / L.g,
    d = [0, 1, 2].map((i) => L.f[i] + L.r[i] * kx + L.u[i] * ky),
    t = (z - L.eye[2]) / d[2];
  return [L.eye[0] + d[0] * t, L.eye[1] + d[1] * t];
}
export function toPage(L, x, y, z = 0) {
  const m = L.vp,
    w = m[3] * x + m[7] * y + m[11] * z + m[15];
  return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w];
}

/* the shapes everything is built from, standing on the ground, one unit big */
function shapes() {
  const S = [];
  const mk = (f) => {
    const v = [],
      i = [];
    f(
      (x, y, z, a, b, c) => {
        const l = Math.hypot(a, b, c) || 1;
        v.push(x, y, z, a / l, b / l, c / l);
        return v.length / 6 - 1;
      },
      (...t) => i.push(...t),
    );
    S.push({ v: new Float32Array(v), i: new Uint16Array(i) });
  };
  mk((p, t) => {
    for (const [n, u, w] of [
      [
        [1, 0, 0],
        [0, 0, -1],
        [0, 1, 0],
      ],
      [
        [-1, 0, 0],
        [0, 0, 1],
        [0, 1, 0],
      ],
      [
        [0, 1, 0],
        [1, 0, 0],
        [0, 0, -1],
      ],
      [
        [0, -1, 0],
        [1, 0, 0],
        [0, 0, 1],
      ],
      [
        [0, 0, 1],
        [1, 0, 0],
        [0, 1, 0],
      ],
      [
        [0, 0, -1],
        [-1, 0, 0],
        [0, 1, 0],
      ],
    ]) {
      const k = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([a, b]) =>
        p(...[0, 1, 2].map((i) => (n[i] + u[i] * a + w[i] * b) / 2 + (i === 1 ? 0.5 : 0)), ...n),
      );
      t(k[0], k[1], k[2], k[0], k[2], k[3]);
    }
  });
  const spin = (prof, n) =>
    mk((p, t) => {
      for (const [a, b] of prof) {
        const nx = b[1] - a[1],
          ny = a[0] - b[0];
        let o = null;
        for (let i = 0; i <= n; i++) {
          const c = Math.cos((i / n) * 6.2832),
            s = Math.sin((i / n) * 6.2832),
            q = [
              p(a[0] * c, a[1], a[0] * s, nx * c, ny, nx * s),
              p(b[0] * c, b[1], b[0] * s, nx * c, ny, nx * s),
            ];
          if (o) t(o[0], o[1], q[1], o[0], q[1], q[0]);
          o = q;
        }
      }
    });
  spin(
    [
      [
        [0.5, 0],
        [0.5, 1],
      ],
      [
        [0.5, 1],
        [0, 1],
      ],
    ],
    14,
  );
  spin(
    [
      [
        [0.5, 0],
        [0, 1],
      ],
    ],
    14,
  );
  mk((p, t) => {
    const n = 14,
      m = 9;
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        const a = (j / m) * Math.PI,
          b = (i / n) * 6.2832,
          x = Math.sin(a) * Math.cos(b),
          y = -Math.cos(a),
          z = Math.sin(a) * Math.sin(b);
        p(x / 2, y / 2 + 0.5, z / 2, x, y, z);
      }
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const a = j * (n + 1) + i,
          b = a + n + 1;
        t(a, b, b + 1, a, b + 1, a + 1);
      }
  });
  mk((p, t) => {
    for (const s of [1, -1]) {
      const k = [
        p(-0.5, 0, 0.5 * s, 0, 0.5, s),
        p(0.5, 0, 0.5 * s, 0, 0.5, s),
        p(0.5, 1, 0, 0, 0.5, s),
        p(-0.5, 1, 0, 0, 0.5, s),
      ];
      t(k[0], k[1], k[2], k[0], k[2], k[3]);
      t(p(0.5 * s, 0, 0.5, s, 0, 0), p(0.5 * s, 0, -0.5, s, 0, 0), p(0.5 * s, 1, 0, s, 0, 0));
    }
  });
  mk((p, t) => {
    const n = 20,
      m = 6,
      r = 0.09;
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        const a = (j / m) * 6.2832,
          b = (i / n) * 6.2832,
          R = 0.5 - r + r * Math.cos(a);
        p(
          R * Math.cos(b),
          0.5 + R * Math.sin(b),
          r * Math.sin(a),
          Math.cos(a) * Math.cos(b),
          Math.cos(a) * Math.sin(b),
          Math.sin(a),
        );
      }
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const a = j * (n + 1) + i,
          b = a + n + 1;
        t(a, b, b + 1, a, b + 1, a + 1);
      }
  });
  spin(
    [
      [
        [0.5, 0],
        [0.3, 1],
      ],
      [
        [0.3, 1],
        [0, 1],
      ],
    ],
    12,
  );
  mk((p, t) => {
    const n = 16,
      m = 11,
      lump = (x, y, z) =>
        1 +
        0.13 * Math.sin(x * 7 + 1) * Math.sin(y * 6 + 2) * Math.sin(z * 7) +
        0.09 * Math.sin(x * 13 + y * 11) * Math.cos(z * 12 + y * 5);
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        const a = (j / m) * Math.PI,
          b = (i / n) * 6.2832,
          x = Math.sin(a) * Math.cos(b),
          y = -Math.cos(a),
          z = Math.sin(a) * Math.sin(b),
          k = lump(x, y, z) / 2;
        p(x * k, y * k + 0.5, z * k, x, y, z);
      }
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const a = j * (n + 1) + i,
          b = a + n + 1;
        t(a, b, b + 1, a, b + 1, a + 1);
      }
  });
  return S;
}
export const BOX = 0,
  CYL = 1,
  CONE = 2,
  BALL = 3,
  ROOF = 4,
  RING = 5,
  CUT = 6,
  LEAF = 7,
  SHAPES = 8,
  STRIDE = 22;

/* a person: head, body, two arms, two legs, each on its own joint */
function person() {
  const v = [],
    idx = [],
    part = (j, prof, n, x, z, sx = 1, sz = 1) => {
      for (let k = 0; k < prof.length - 1; k++) {
        const a = prof[k],
          b = prof[k + 1],
          nx = b[1] - a[1],
          ny = a[0] - b[0];
        let o = null;
        for (let i = 0; i <= n; i++) {
          const c = Math.cos((i / n) * 6.2832),
            s = Math.sin((i / n) * 6.2832),
            q = [a, b].map((e) => {
              v.push(x + e[0] * c * sx, e[1], z + e[0] * s * sz, nx * c, ny, nx * s, j);
              return v.length / 7 - 1;
            });
          if (o) idx.push(o[0], o[1], q[1], o[0], q[1], q[0]);
          o = q;
        }
      }
    };
  const limb = (r, a, b, e) =>
    [
      [0, b],
      [r * 0.8, b + r * 0.4],
      [r * e, b + 0.06],
      [r, a],
      [0, a + r],
    ].reverse();
  part(
    0,
    [
      [0.0, 0.74],
      [0.1, 0.735],
      [0.155, 0.67],
      [0.155, 0.55],
      [0.13, 0.42],
      [0.145, 0.34],
      [0, 0.33],
    ],
    9,
    0,
    0,
    1,
    0.72,
  );
  part(
    1,
    [
      [0, 1.0],
      [0.085, 0.985],
      [0.125, 0.92],
      [0.125, 0.84],
      [0.09, 0.765],
      [0, 0.745],
    ],
    9,
    0,
    0,
  );
  part(2, limb(0.05, 0.7, 0.38, 0.85), 6, 0.175, 0);
  part(3, limb(0.05, 0.7, 0.38, 0.85), 6, -0.175, 0);
  part(4, limb(0.066, 0.36, 0, 0.9), 6, 0.075, 0);
  part(5, limb(0.066, 0.36, 0, 0.9), 6, -0.075, 0);
  return { v: new Float32Array(v), i: new Uint16Array(idx) };
}

const TUBE = `uniform sampler2D uTube; uniform vec4 uBox; vec4 tube(vec2 p){ return texture(uTube,(p-uBox.xy)*uBox.zw); }`;
const NOISE = `float h1(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*13.7); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); } float fbm(vec2 p){ return .5*vn(p)+.27*vn(p*2.1+7.)+.15*vn(p*4.3+3.)+.08*vn(p*8.7+1.); }`;
const FULL = `#version 300 es
out vec2 uv; void main(){ vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.; uv=p; gl_Position=vec4(p*2.-1.,0.,1.); }`,
  HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; `;

// where the glass is: rg how far out from the middle of the tube and which way, b the time, a the width
const BAKE =
  HEAD +
  `in vec2 wp; layout(location=0) out vec4 o; layout(location=1) out float Oq; uniform vec4 S[64],I[64]; uniform int N; void main(){ float W=0.,R=0.,W2=0.,TT=0.,bq=9.,mq=9.,mt=0.,mr=1.,bt=0.,br=1.,cur=-1.; vec2 V=vec2(0.),bv=vec2(0.); const float K=.085;
  for(int i=0;i<=N;i++){ if(i==N||I[i].w!=cur){ if(cur>=0.){ float w=exp(-bq/K); W+=w; V+=w*bv; R+=w*br; float w2=exp(-bq/.05); W2+=w2; TT+=w2*bt; if(bq<mq){ mq=bq; mt=bt; mr=br; } } if(i==N) break; cur=I[i].w; bq=99.; }
    vec2 a=S[i].xy,ab=S[i].zw-a; float l=dot(ab,ab),k=dot(wp-a,ab)/l,h=clamp(k,0.,1.),r=abs(I[i].z); vec2 v=wp-a-ab*h; float d=length(v),q=d<r?d/r:1.+d-r; vec2 n=v/max(d,1e-5);
    if(I[i].z<0.&&k>1.){ float L=sqrt(l),al=(k-1.)*L; vec2 u=ab/L; float pe=length(v-u*al); q=pe<r?1.+al:1.+length(vec2(al,pe-r)); n=u; } if(q<bq){ bq=q; bv=n; bt=mix(I[i].x,I[i].y,h); br=r; } }
  float m=W>0.?length(V)/W:1.; float q=W>0.?clamp(mix(mq,-K*log(W),clamp((1.-m)*2.4,0.,1.)),0.,mq):mq; vec2 n=W>0.?normalize(V+1e-9):vec2(1.,0.); Oq=q; o=vec4(n*q,W2>1e-9&&mq<1.05?TT/W2:mt,W>0.?R/W:mr); gl_FragDepth=clamp(mq/40.,0.,.999); }`;

/* one thing of the little world */
const GEOV =
  HEAD +
  `layout(location=0) in vec3 P; layout(location=1) in vec3 Nn; layout(location=2) in vec4 M0; layout(location=3) in vec4 M1; layout(location=4) in vec4 M2; layout(location=5) in vec4 C; layout(location=6) in vec4 X; layout(location=7) in vec2 Y;
uniform mat4 uVP; uniform float uP,uT; uniform vec3 uF; out vec3 wp,vn_,vq; out vec4 vc; flat out vec4 vx; out vec3 ln; out float dz;
void main(){ float g=clamp((uP-X.z)/max(X.w-X.z,1e-5),0.,1.); if(g<=0.){ gl_Position=vec4(2.,2.,2.,1.); return; } float e=1.-pow(1.-g,3.)*(1.-1.9*g*g*(1.-g)*2.); vec3 s=vec3(length(vec3(M0.x,M1.x,M2.x)),length(vec3(M0.y,M1.y,M2.y)),length(vec3(M0.z,M1.z,M2.z)));
  vec4 q=vec4(P*vec3(mix(.55,1.,e),e,mix(.55,1.,e)),1.); wp=vec3(dot(M0,q),dot(M1,q),dot(M2,q)); vec3 m=Nn/(s*s); vn_=normalize(vec3(dot(M0.xyz,m),dot(M1.xyz,m),dot(M2.xyz,m))); float w=P.y*Y.x; wp.x+=w*(sin(uT*1.6+Y.y*6.3+wp.x*1.7)+.5*sin(uT*2.7+Y.y*17.))*.6; wp.z+=w*.4*sin(uT*1.3+Y.y*9.);
  vq=P*s; ln=Nn; vc=C; vx=vec4(X.xy,Y.y,s.y); dz=dot(wp,uF); gl_Position=uVP*vec4(wp,1.); }`;
const CUTAWAY = `if(uIn>.5){ vec4 g=tube(wp.xy); if(dot(g.xy,g.xy)+wp.z*wp.z/(g.w*g.w)>.865||g.z>uP) discard; }`;
const GEOF =
  HEAD +
  TUBE +
  NOISE +
  `in vec3 wp,vn_,vq,ln; in vec4 vc; flat in vec4 vx; in float dz; layout(location=0) out vec4 A; layout(location=1) out vec4 B; layout(location=2) out float D; uniform float uP,uT,uIn,uD0;
void main(){ ${CUTAWAY}
  vec3 c=vc.rgb,n=normalize(vn_); float em=vc.a,gl=vx.y; int k=int(vx.x+.5); vec2 q=abs(ln.y)>.6?vq.xz:abs(ln.x)>abs(ln.z)?vq.zy:vq.xy; float s=vx.z*37.; float g=fbm(q*14.+s); c*=.86+.28*g;
  if(k==1){ float r=floor(q.y*16.); c*=.80+.28*h1(vec2(r,floor(q.x*3.+r*.37)+s)); c*=1.-.45*smoothstep(.42,.5,abs(fract(q.y*16.)-.5)); }
  else if(k==2){ vec2 b=q*vec2(11.,22.); b.x+=.5*mod(floor(b.y),2.); vec2 f=abs(fract(b)-.5); c*=.78+.4*h1(floor(b)+s); c=mix(c,c*1.35+.04,smoothstep(.40,.47,max(f.x,f.y))*.5); }
  else if(k==3&&abs(ln.y)<.5){ vec2 b=q*vec2(9.,7.5)+vec2(.5,.1); vec2 f=fract(b)-.5,i=floor(b); float w=step(abs(f.x),.27)*step(abs(f.y),.32),r=h1(i+s*3.1+abs(ln.x)*7.); if(w>.5&&vq.y<vx.w-.03){ float on=step(r,.62)*step(.02,fract(r*7.+floor(uT*.07+r*9.)*.37)-.06); c=mix(c*.32,mix(vec3(1.,.62,.22),vec3(1.,.86,.55),r),on); em=max(em,on*(.42+.3*r)); gl=max(gl,.5*(1.-on)); } }
  else if(k==4){ c*=.62+.6*vn(vec2(q.x*46.+s,q.y*5.)); }
  else if(k==5){ float w=vn(wp.xz*vec2(5.,9.)+vec2(uT*.35,uT*.2))+vn(wp.xz*vec2(9.,14.)-uT*.4); if(ln.y>.5) n=normalize(vec3((w-1.)*.22,1.,(vn(wp.xz*8.+uT*.5)-.5)*.2)); gl=1.; c=mix(c,c*1.5+.06,smoothstep(1.25,1.6,w)); }
  else if(k==6){ vec2 b=q*vec2(7.,11.)+vec2(.3*sin(floor(q.y*11.)*3.),0.); vec2 i=floor(b); b.x+=h1(vec2(i.y,3.)); i=floor(b); vec2 f=abs(fract(b)-.5); c*=.72+.5*h1(i+s); c*=1.-.5*smoothstep(.38,.5,max(f.x,f.y)); }
  else if(k==7){ vec2 e=wp.xy*26.+wp.z*13.; float l=vn(e+s),l2=vn(e*2.3); if(l*.6+l2*.4<.34&&abs(n.z)<.55) discard; n=normalize(n+vec3(l-.5,l2-.4,vn(e+9.)-.5)*1.5); c*=.55+.9*l2; }
  else if(k==8){ c=fract(q.x*7.+vx.z)<.5?c:vec3(.93,.90,.84); }
  else if(k==9){ vec2 b=q*vec2(16.,15.); b.x+=.5*mod(floor(b.y),2.); c*=.74+.45*h1(floor(b)+s); c*=1.-.45*smoothstep(.6,1.,fract(b.y)); }
  else if(k==10&&abs(ln.y)<.5){ vec2 b=fract(q*vec2(4.2,3.6)); float t=step(b.x,.14)+step(b.y,.14)+step(abs(b.x-b.y),.08)*step(.5,h1(floor(q*vec2(4.2,3.6))+s)); vec2 f=fract(q*vec2(4.2,3.6)+vec2(.93,.93))-.5; if(t>.5) c=vec3(.16,.09,.05)*(.8+.5*g); else if(abs(f.x)<.17&&abs(f.y)<.2){ c=vec3(1.,.72,.34); em=max(em,.32*step(.45,h1(floor(q*vec2(4.2,3.6))+s+4.))); } }
  else if(k==11&&ln.y<.5){ float y=wp.y*9.+fbm(wp.xz*3.)*2.; c*=.62+.5*vn(vec2(wp.x*2.,floor(y)))-.1*step(.8,fract(y)); }
  else if(k==11){ c*=.8+.45*fbm(wp.xz*6.); }
  else if(k==12){ c*=.7+.5*step(.5,fract(q.x*5.)); }
  A=vec4(clamp(c,0.,1.),clamp(em,0.,1.)); B=vec4(n*.5+.5,gl); D=dz-uD0; }`;

const MANV =
  HEAD +
  `layout(location=0) in vec3 P; layout(location=1) in vec3 Nn; layout(location=2) in float J; layout(location=3) in vec4 A; layout(location=4) in vec4 B; layout(location=5) in vec4 L; layout(location=6) in vec4 C1; layout(location=7) in vec4 C2; layout(location=8) in vec4 E;
uniform mat4 uVP; uniform vec3 uF; out vec3 wp,vn_; out vec3 vc; out float dz,em;
void rx(inout vec3 p,inout vec3 n,vec3 o,float a){ float c=cos(a),s=sin(a); p-=o; p=vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z)+o; n=vec3(n.x,c*n.y-s*n.z,s*n.y+c*n.z); } void rz(inout vec3 p,inout vec3 n,vec3 o,float a){ float c=cos(a),s=sin(a); p-=o; p=vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z)+o; n=vec3(c*n.x-s*n.y,s*n.x+c*n.y,n.z); } void ry(inout vec3 p,inout vec3 n,float a){ float c=cos(a),s=sin(a); p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z); n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z); }
void main(){ vec3 p=P,n=Nn; int j=int(J+.5); vc=C1.rgb; float r=E.x;
  if(j==0){ if(P.y<.46) vc=mix(C1.rgb,C2.rgb,C1.a); if(E.z>.5&&P.y<.5){ p.xz*=1.55+.5*(.5-P.y); p.y-=.17*step(P.y,.4); } }
  if(j==1){ vc=r>.0&&(P.y>.90||(Nn.z<-.25&&P.y>.80))?vec3(E.y)*vec3(1.,.72,.5):vec3(C2.a,C2.a*.66,C2.a*.46)*1.02; ry(p,n,B.y); rx(p,n,vec3(0.,.76,0.),B.z); }
  if(j==2||j==3){ float s=j==2?1.:-1.; if(P.y<.45) vc=vec3(C2.a,C2.a*.66,C2.a*.46); rz(p,n,vec3(s*.175,.70,0.),s*E.w); rx(p,n,vec3(s*.175,.70,0.),j==2?L.x:L.y); }
  if(j<4) rx(p,n,vec3(0.,.36,0.),B.x); if(j==4||j==5){ vc=C2.rgb; rx(p,n,vec3(0.,.36,0.),j==4?L.z:L.w); }
  rx(p,n,vec3(0.,.12,0.),B.w); ry(p,n,A.w); float S=abs(E.x); wp=A.xyz+p*S; if(E.x<0.) wp.y=A.y-p.y*S; vn_=n; if(E.x<0.) vn_.y=-n.y; dz=dot(wp,uF); em=0.; gl_Position=uVP*vec4(wp,1.); }`;
const MANF =
  HEAD +
  TUBE +
  `in vec3 wp,vn_,vc; in float dz,em; layout(location=0) out vec4 A; layout(location=1) out vec4 B; layout(location=2) out float D; uniform float uP,uIn,uD0; void main(){ ${CUTAWAY} A=vec4(min(vec3(1.),vc*1.22+.03),.06); B=vec4(normalize(vn_)*.5+.5,.0); D=dz-uD0; }`;
// the ones who got out: no glass in front of them, daylight on paper
const OUTF =
  HEAD +
  `in vec3 wp,vn_,vc; in float dz,em; out vec4 o; void main(){ vec3 n=normalize(vn_); float l=.62+.5*max(0.,dot(n,normalize(vec3(-.45,.75,.55))))+.12*n.y; o=vec4(pow(min(vc*vc*1.25+.012,vec3(1.))*l*1.15,vec3(1./2.2)),1.); }`;
const OUTG =
  HEAD +
  NOISE +
  `in vec3 wp,vn_,vq,ln; in vec4 vc; flat in vec4 vx; in float dz; out vec4 o; void main(){ vec3 n=normalize(vn_); float l=.62+.5*max(0.,dot(n,normalize(vec3(-.45,.75,.55))))+.12*n.y; vec3 c=vc.rgb; if(int(vx.x+.5)==8&&fract((atan(ln.z,ln.x)/6.2832+.5)*4.)<.5) c=vec3(.95,.93,.88); c*=c; if(int(vx.x+.5)==11){ vec2 e=vec2(atan(ln.z,ln.x)*1.3,vq.y)*7.; if(abs(ln.y)>.6) e=vq.xz*7.; float a=vn(e+3.),b=vn(e*vec2(2.3,3.1)+9.); c*=.80+.34*fbm(e*.8); c*=1.-.45*smoothstep(.68,.80,a)-.35*smoothstep(.72,.84,b); } o=vec4(pow(c*l*1.15+vc.a*c,vec3(1./2.2)),1.); }`;

/* lamps and fires: a soft pool of light on everything around */
const LAMPV =
  HEAD +
  `layout(location=0) in vec4 A; layout(location=1) in vec4 C; layout(location=2) in vec4 Z; uniform mat4 uVP; uniform float uP,uT; out vec2 q; out vec3 c; out float wy; flat out vec2 lim; void main(){ vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; float g=smoothstep(Z.x,Z.x+.004,uP); q=k; float f=1.-C.a*(.5+.5*sin(uT*9.+A.x*31.)*sin(uT*13.7+A.y*17.)); c=C.rgb*g*f; vec2 p=A.xy+k*A.w; wy=p.y; lim=Z.yz; gl_Position=g<=0.?vec4(2.,2.,2.,1.):uVP*vec4(p,A.z,1.); }`;
const LAMPF =
  HEAD +
  `in vec2 q; in vec3 c; in float wy; flat in vec2 lim; out vec4 o; void main(){ float d=dot(q,q),f=max(0.,1.-d); f=f*f*(.25+.75/(1.+d*9.)); o=vec4(c*f*smoothstep(lim.x-.12,lim.x+.05,wy)*smoothstep(lim.y+.05,lim.y-.12,wy),1.); }`;

const RAY = `uniform vec3 uEye,uF,uR,uU; uniform vec4 uL; vec3 ray(vec2 uv){ vec2 k=(uv*2.-1.-uL.xy)*uL.zw; return uF+uR*k.x+uU*k.y; }`;
// which letter a time belongs to, and the four colours of its air: high, middle, low, sun
const AGE = `uniform vec3 pal[40]; uniform float uK[10]; uniform float uRow; int age(float t){ int k=0; for(int i=1;i<10;i++) if(t>=uK[i]) k=i; return k; } // near the middle of a joint two ages meet: how much of the next one there is
float turn(float t,int k,out int o){ o=k; if(k>0&&t-uK[k]<.004){ o=k-1; return .5-.5*smoothstep(0.,.004,t-uK[k]); } if(k<9&&uK[k+1]-t<.004){ o=k+1; return .5-.5*smoothstep(0.,.004,uK[k+1]-t); } return 0.; } float up(vec2 p,int k){ return p.y-(k>5?uRow:0.); }`;
/* light: a sun from the upper left in front, the glow of the liquid behind, lamps, and shadows found in the picture itself */
const LIGHT =
  HEAD +
  TUBE +
  NOISE +
  RAY +
  AGE +
  `in vec2 uv; out vec4 o; uniform sampler2D uA,uB,uD,uS; uniform float uP,uT,uD0,uFine; uniform vec2 uUn;
vec3 heaven(vec2 q,int k){ vec3 a=pal[k*4],b=pal[k*4+1],c=pal[k*4+2]; float y=up(q,k)/9.+.06; vec3 s=mix(c,b,smoothstep(-.10,.45,y)); s=mix(s,a,smoothstep(.40,1.02,y));
  if(k==0){ float r=vn(vec2(q.x*2.3+q.y*.55+uT*.05,uT*.08))*vn(vec2(q.x*5.1+q.y*1.2-uT*.07,3.)); return s*(.80+1.0*r*smoothstep(-.1,1.,y)); }
  float cl=fbm(vec2(q.x*.42+uT*.006+float(k)*3.,q.y*.95)); if(k==5){ vec2 g=floor(q*11.); float st=step(.965,h1(g+7.)); vec2 f=fract(q*11.)-.5; return s+st*exp(-dot(f,f)*22.)*(.55+.45*sin(uT*2.+g.x*3.))*vec3(1.3,1.2,.95); }
  return mix(s,mix(s,vec3(1.),.55)*1.10,smoothstep(.48,.80,cl)*.6); }
void main(){ vec3 rd=ray(uv); vec3 pp=uEye-rd*uEye.z/rd.z; vec4 g=tube(pp.xy); if(dot(g.xy,g.xy)>1.6||g.z>uP+.02){ o=vec4(0.); return; } int k=age(g.z),k2; float tw=turn(g.z,k,k2);
  float d=texture(uD,uv).r; if(d>50.){ vec3 p=uEye-rd*(uEye.z+.8)/rd.z; vec3 h=heaven(p.xy,k); if(tw>0.) h=mix(h,heaven(p.xy,k2),tw); o=vec4(h+texture(uS,uv).rgb*.10,1.); return; }
  float t=(uD0+d-dot(uEye,uF))/dot(rd,uF); vec3 p=uEye+rd*t; vec4 a=texture(uA,uv),b=texture(uB,uv); vec3 n=normalize(b.xyz*2.-1.),al=a.rgb*a.rgb,hi=pal[k*4],md=pal[k*4+1],lo=pal[k*4+2],sn=pal[k*4+3],v=-normalize(rd);
  float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),oc=0.; for(int i=0;i<9;i++){ float an=(float(i)+j)*2.4,r=.30*sqrt((float(i)+.6)/9.); vec2 e=vec2(cos(an),sin(an))*r; float di=texture(uD,uv+e*uUn).r-d; if(di>50.) continue; vec3 w=uR*e.x+uU*e.y+uF*di; float l=length(w); oc+=max(0.,dot(w,n)/l-.12)*max(0.,1.-l/.55); } float ao=clamp(1.-oc*.30,.12,1.),who=step(.04,a.a)*step(a.a,.08); ao=mix(ao,1.,.55*who); a.a*=1.-who;
  vec3 L=normalize(vec3(-.48,.70,.55)); float nl=dot(n,L),sh=1.; if(nl>0.){ vec3 l=vec3(dot(L,uR),dot(L,uU),dot(L,uF)); for(int i=0;i<14;i++){ float s=(float(i)+.3+j)/14.; s=s*s*1.15+.012; float df=d+s*l.z-texture(uD,uv+l.xy*s*uUn).r; if(df>.014+s*.03&&df<.55){ sh=mix(.0,.65,s/1.2); break; } } } nl=max(nl,0.);
  vec3 hem=mix(lo*.50+md*.12,mix(hi,md,.45)*.95+.10,.5+.5*n.y),lamp=texture(uS,uv).rgb; hem=mix(hem,vec3(dot(hem,vec3(.3,.55,.15))),k==5?.1:.32); vec3 c=al*(hem*ao*1.08+sn*nl*sh*1.55+lamp*(.62+.38*n.z)*(.35+.65*ao)); float nv=max(dot(n,v),0.); c+=mix(md,hi,.5)*pow(1.-nv,3.)*(.22-.12*who)*ao;
  if(b.a>.02){ vec3 r=reflect(-v,n); vec3 h=mix(md,hi,clamp(r.y*.6+.5,0.,1.))*1.15; c=mix(c,h,b.a*(.10+.75*pow(1.-nv,4.)))+sn*pow(max(dot(r,L),0.),70.)*sh*b.a*2.2+lamp*.16*b.a; }
  c+=al*a.a*a.a*9.; float f=smoothstep(.75,-1.05,p.z); if(k==0){ float w=vn(p.xy*4.+uT*.4)-vn(p.xz*5.-uT*.3); c*=1.+1.1*max(0.,n.y)*pow(max(0.,1.-abs(w)*2.2),4.); f=.10+.55*f; } else f*=k==5?.10:.15; c=mix(c,heaven(p.xy,k),f*(1.-.7*a.a)); o=vec4(c,1.); }`;
const DOWN =
  HEAD +
  `in vec2 uv; out vec4 o; uniform sampler2D a; uniform vec2 px; uniform float cut; void main(){ vec3 c=(texture(a,uv).rgb*4.+texture(a,uv+px).rgb+texture(a,uv-px).rgb+texture(a,uv+vec2(px.x,-px.y)).rgb+texture(a,uv+vec2(-px.x,px.y)).rgb)/8.; float m=max(c.r,max(c.g,c.b)); o=vec4(c*max(0.,m-cut)/max(m,1e-4),1.); }`;
const UP =
  HEAD +
  `in vec2 uv; out vec4 o; uniform sampler2D a; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 e=vec2(i&1,i>>1)*2.-1.; c+=texture(a,uv+e*px).rgb*2.+texture(a,uv+vec2(e.x,0.)*px*2.*float(1-(i>>1))+vec2(0.,e.y)*px*2.*float(i&1)*0.).rgb; } o=vec4(c/12.,1.); }`;
const FINE =
  HEAD +
  `in vec2 uv; out vec4 o; uniform sampler2D a; uniform vec2 px; float L(vec3 c){ c=c/(1.+c); return dot(c,vec3(.3,.59,.11)); } void main(){ vec3 m=texture(a,uv).rgb; float l=L(m),n=L(texture(a,uv+vec2(0.,px.y)).rgb),s=L(texture(a,uv-vec2(0.,px.y)).rgb),e=L(texture(a,uv+vec2(px.x,0.)).rgb),w=L(texture(a,uv-vec2(px.x,0.)).rgb); float hi=max(l,max(max(n,s),max(e,w))),lo=min(l,min(min(n,s),min(e,w))),r=hi-lo; if(r<max(.02,hi*.07)){ o=vec4(m,1.); return; }
  float nw=L(texture(a,uv+vec2(-px.x,px.y)).rgb),ne=L(texture(a,uv+px).rgb),sw=L(texture(a,uv-px).rgb),se=L(texture(a,uv+vec2(px.x,-px.y)).rgb); vec2 d=vec2(-((nw+ne)-(sw+se)),((nw+sw)-(ne+se))); d=vec2(-(n-s)*2.+d.x,(w-e)*2.+d.y); float q=1./(min(abs(d.x),abs(d.y))+max((nw+ne+sw+se)*.03,.008)); d=clamp(d*q,-6.,6.)*px; vec3 A=.5*(texture(a,uv+d*(1./3.-.5)).rgb+texture(a,uv+d*(2./3.-.5)).rgb),B=A*.5+.25*(texture(a,uv-d*.5).rgb+texture(a,uv+d*.5).rgb); float b=L(B); o=vec4(b<lo||b>hi?A:B,1.); }`;
/* and the glass, on white paper in a bright room */
const SEE =
  HEAD +
  TUBE +
  NOISE +
  RAY +
  AGE +
  `in vec2 uv; out vec4 o; uniform sampler2D uC,uG,uTubeQ,uSp; uniform float uLodK; float far_(vec2 p){ return texture(uTubeQ,(p-uBox.xy)*uBox.zw).r; } uniform mat4 uVP; uniform float uP,uT,uPxl,uGlow; uniform float uRate[10]; uniform vec3 uPage; uniform vec4 uTap[6]; uniform vec2 uRes,uSway; uniform vec4 uHand; uniform float uCut;
vec3 film(vec3 x){ x*=.80; float l=dot(x,vec3(.25,.6,.15)); x=max(mix(vec3(l),x,1.16),0.); return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
vec2 to(vec2 p){ vec4 c=uVP*vec4(p,0.,1.); return c.xy/c.w*.5+.5; }
vec4 soft(vec2 p,float r){ vec2 c=to(p),e=(to(p+vec2(r,r))-c)/1.24; c=(c+.12)/1.24; float l=max(0.,log2(r*uLodK*.55)); vec4 s=textureLod(uSp,c,l)*1.4; float w=1.4; for(int i=0;i<12;i++){ float a=float(i)*2.4,d=sqrt((float(i)+.5)/12.); s+=textureLod(uSp,c+e*vec2(cos(a),sin(a))*d*1.25,l); w+=1.; } return s/w; }
void main(){ vec3 rd=ray(uv); vec2 p=(uEye-rd*uEye.z/rd.z).xy; vec2 rip=vec2(0.); float ring=0.; for(int i=0;i<6;i++) if(uTap[i].w>0.){ vec2 e=p-uTap[i].xy; float l=length(e),a=uTap[i].z,w=exp(-pow((l-a*7.)/(.25+a*.5),2.))*exp(-a*2.1)*uTap[i].w; ring+=w; rip+=e/max(l,.1)*w; }
  vec4 g=tube(p); float q=far_(p); int k=age(g.z); float s=(uP+.0005*sin(uT*2.1+p.x*3.)-g.z)*uRate[k]; float full=smoothstep(0.,.02+uPxl,s),near_=exp(-max(s,0.)*1.5)*full; vec3 lo=pal[k*4+2],md=pal[k*4+1],hi=pal[k*4];
  // the paper: what the tube keeps back and what it lets through, spread softly. Down to the right lies its shadow, with the bright line glass always makes
  vec4 sh=soft(p+vec2(-.50,.70),.46),gw=soft(p+vec2(-.12,.2),1.7); float cv=sh.a,hq=far_(p+vec2(-.50,.70)); vec3 pg=uPage*(1.-.020*dot(uv-.5,uv-.5)*4.); vec3 lit=cv>.004?sh.rgb/cv:vec3(1.); pg*=mix(vec3(1.),lit*(1.-.30*cv),min(1.,cv*1.25)); pg*=1.+(.20+.10*smoothstep(.98,.6,min(lit.r,min(lit.g,lit.b))))*exp(-hq*hq*7.)*smoothstep(.35,.8,cv); if(gw.a>.004){ vec3 gl=gw.rgb/gw.a; pg*=mix(vec3(1.),gl,min(.40,gw.a*.62)); } pg*=1.-.20*exp(-max(q-1.,0.)*9.);
  float aa=uPxl/g.w*1.1; float in_=q>1.5?0.:1.-smoothstep(1.-aa,1.+aa*.4,q); // far from the glass, halfway between two tubes, g.w means nothing
  vec3 c=pg; if(in_>0.){ float Q=min(q,1.),nz=sqrt(max(0.,1.-Q*Q)); vec3 n=vec3(g.xy/max(length(g.xy),1e-4)*Q,nz); n=normalize(n+vec3(rip*.35,0.)); vec2 dir=n.xy/max(length(n.xy),1e-4); float ww=clamp(uPxl/g.w,0.,.5);
    // empty: white seen through a clear wall, dark where the wall turns away
    float wall=smoothstep(.80-ww,.86+ww*.5,Q),side=dot(dir,vec2(.58,-.81)); float e=1.-.035-.075*Q*Q; e*=mix(1.,.84,wall); e*=1.-.86*smoothstep(.905-ww,.985,Q); e*=1.-.62*exp(-pow((Q-.835)/(.020+ww*.6),2.)); e*=1.-.13*smoothstep(.05,.8,side*Q)*(1.-wall); e+=.16*exp(-pow((Q-.74)/(.05+ww),2.))*smoothstep(.0,1.,side); e+=.12*exp(-pow((Q-.89)/(.02+ww*.5),2.)); vec3 emp=mix(uPage,pg,.22)*e*mix(vec3(1.),vec3(.84,.95,.94),wall*.75+.25*Q)*(1.02+.07*(1.-Q*Q));
    // full: the world, magnified by its own round window
    vec2 off=g.xy*g.w*(1.-.875*(1.-.055*(1.-Q*Q))); vec2 at=to(p-off+rip*.12); vec2 px=.35/uRes; vec3 w=(texture(uC,at+px).rgb+texture(uC,at-px).rgb+texture(uC,at+vec2(px.x,-px.y)).rgb+texture(uC,at+vec2(-px.x,px.y)).rgb)*.25+texture(uG,at).rgb*uGlow; vec3 tip=mix(hi,vec3(1.,.93,.78),.75); w=mix(w,tip*2.2,.85*exp(-max(s,0.)*4.2)); w+=tip*near_*.42; w*=1.-.10*Q*Q; w*=mix(vec3(1.),md*.55+lo*.25,smoothstep(.80,1.,Q)*.62); w+=(md*.4+.04)*exp(-pow((Q-.86)/.05,2.))*.22;
    float hand=uHand.z*exp(-dot(p-uHand.xy,p-uHand.xy)*.35); w*=1.+.28*hand; vec3 ful=film(w); ful*=1.-.35*smoothstep(.95-ww,1.,Q); c=mix(emp,ful,full); c=mix(c,vec3(1.),.55*exp(-pow(s/(.035+uPxl),2.))*(1.-.5*wall));
    // the room in the glass: a big window up to the left, a thin light far right
    vec3 r=vec3(2.*n.z*n.xy,2.*n.z*n.z-1.); vec2 rr=r.xy+uSway*.12; float R=length(rr),an=atan(rr.y,-rr.x); float win=smoothstep(.37,.47,R)*smoothstep(.62,.55,R)*smoothstep(-.45,.0,an)*smoothstep(2.1,1.5,an)*step(Q,.72)*(.62+.38*smoothstep(.3,.7,fract(dot(p,vec2(.13,.07))+.2)));float thin=exp(-pow((Q-.90)/(.022+ww*.5),2.))*smoothstep(.2,.9,dot(dir,normalize(vec2(-.6,.8)))); float kick=exp(-pow((Q-.80)/(.05+ww),2.))*smoothstep(.55,1.,dot(dir,normalize(vec2(.75,-.6)))); float fr=.04+.55*pow(1.-nz,4.);
    c=mix(c,vec3(1.),win*mix(.80,.30,full)); c=mix(c,vec3(1.),thin*mix(.85,.42,full)); c+=kick*mix(.20,.10,full)*mix(vec3(1.),md+.3,.5*full); c=mix(c,uPage*mix(1.,.86,step(.92,Q)),fr*.10*full); c+=ring*.55*(.4+Q)*mix(vec3(.2),vec3(1.),full); c=mix(pg,c,in_); }
  c=mix(uPage,c,smoothstep(uCut-.7,uCut,p.y)); c+=(h1(gl_FragCoord.xy)-.5)*.006; o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.); }`;

// what falls through the tube on to the paper: white through empty glass, coloured through the liquid
const SPILL =
  HEAD +
  TUBE +
  RAY +
  AGE +
  `in vec2 uv; out vec4 o; uniform float uP; uniform sampler2D uTubeQ; uniform float uRate[10]; void main(){ vec3 rd=ray(uv*1.24-.12); vec2 p=(uEye-rd*uEye.z/rd.z).xy; vec4 g=tube(p); float q=texture(uTubeQ,(p-uBox.xy)*uBox.zw).r; float c=1.-smoothstep(.93,1.03,q); int k=age(g.z),k2; float tw=turn(g.z,k,k2),f=smoothstep(-.1,.25,(uP-g.z)*uRate[k]); vec3 m=mix(mix(pal[k*4+1],pal[k*4],.35),mix(pal[k2*4+1],pal[k2*4],.35),tw); m=sqrt(m/max(m.r,max(m.g,m.b))); m=mix(vec3(1.),m,.80); o=vec4(mix(vec3(.985),m,f)*c,c); }`;

/* the machine that draws it */
export class Glass {
  constructor(canvas) {
    const gl = (this.gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    }));
    if (!gl) throw Error('no WebGL 2');
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float'))
      throw Error('no deep colour');
    gl.getExtension('OES_texture_float_linear');
    this.canvas = canvas;
    this.scale = 1;
    this.T = {};
    this.none = gl.createVertexArray();
    const sh = (t, s) => {
        const x = gl.createShader(t);
        gl.shaderSource(x, s);
        gl.compileShader(x);
        return x;
      },
      prog = (v, f) => {
        const p = gl.createProgram(),
          a = sh(gl.VERTEX_SHADER, v),
          b = sh(gl.FRAGMENT_SHADER, f);
        gl.attachShader(p, a);
        gl.attachShader(p, b);
        gl.linkProgram(p);
        return { p, a, b, u: {} };
      };
    this.P = {
      bake: prog(
        HEAD +
          `uniform vec4 uBox,uQ; out vec2 wp; void main(){ vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1); wp=mix(uQ.xy,uQ.zw,k); gl_Position=vec4((wp-uBox.xy)*uBox.zw*2.-1.,0.,1.); }`,
        BAKE,
      ),
      geo: prog(GEOV, GEOF),
      man: prog(MANV, MANF),
      outm: prog(MANV, OUTF),
      outg: prog(GEOV, OUTG),
      lamp: prog(LAMPV, LAMPF),
      light: prog(FULL, LIGHT),
      down: prog(FULL, DOWN),
      up: prog(FULL, UP),
      spill: prog(FULL, SPILL),
      fine: prog(FULL, FINE),
      see: prog(FULL, SEE),
    };
    this.meshes();
    this.dyn = { buf: Array.from({ length: SHAPES }, () => []), list: null };
  }
  async ready() {
    const gl = this.gl;
    await prepared(
      gl,
      Object.values(this.P).map(({ p }) => p),
    );
    for (const k in this.P) {
      const P = this.P[k];
      if (!gl.getProgramParameter(P.p, gl.LINK_STATUS))
        throw Error(
          k +
            ': ' +
            (gl.getShaderInfoLog(P.a) || '') +
            (gl.getShaderInfoLog(P.b) || '') +
            gl.getProgramInfoLog(P.p),
        );
      for (const shader of [P.a, P.b]) {
        gl.detachShader(P.p, shader);
        gl.deleteShader(shader);
      }
      P.a = P.b = null;
      const n = gl.getProgramParameter(P.p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) {
        const a = gl.getActiveUniform(P.p, i),
          name = a.name.replace('[0]', '');
        P.u[name] = { at: gl.getUniformLocation(P.p, a.name), type: a.type, size: a.size };
      }
    }
  }
  use(P, U, tex = {}) {
    const gl = this.gl;
    gl.useProgram(P.p);
    let n = 0;
    for (const k in tex)
      if (P.u[k]) {
        gl.activeTexture(gl.TEXTURE0 + n);
        gl.bindTexture(gl.TEXTURE_2D, tex[k]);
        gl.uniform1i(P.u[k].at, n++);
      }
    for (const k in U) {
      const u = P.u[k],
        v = U[k];
      if (!u) continue;
      if (u.type === gl.FLOAT) u.size > 1 ? gl.uniform1fv(u.at, v) : gl.uniform1f(u.at, v);
      else if (u.type === gl.FLOAT_VEC2) gl.uniform2fv(u.at, v);
      else if (u.type === gl.FLOAT_VEC3) gl.uniform3fv(u.at, v);
      else if (u.type === gl.FLOAT_VEC4) gl.uniform4fv(u.at, v);
      else if (u.type === gl.FLOAT_MAT4) gl.uniformMatrix4fv(u.at, false, v);
      else gl.uniform1i(u.at, v);
    }
  }
  tex(w, h, f, filter) {
    const gl = this.gl,
      x = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, x);
    gl.texStorage2D(gl.TEXTURE_2D, 1, f, w, h);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, k, filter ?? gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    return x;
  }
  target(xs, w, h, deep) {
    const gl = this.gl,
      f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    xs.forEach((x, i) =>
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, x, 0),
    );
    gl.drawBuffers(xs.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    let z = null;
    if (deep) {
      z = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, z);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z);
    }
    return { f, xs, w, h, z };
  }
  free(t) {
    if (!t) return;
    const gl = this.gl;
    gl.deleteFramebuffer(t.f);
    t.xs.forEach((x) => gl.deleteTexture(x));
    if (t.z) gl.deleteRenderbuffer(t.z);
  }
  size(w, h, dpr) {
    const gl = this.gl;
    w = Math.max(2, Math.round(w * dpr * this.scale));
    h = Math.max(2, Math.round(h * dpr * this.scale));
    if (this.W === w && this.H === h) return;
    this.W = this.canvas.width = w;
    this.H = this.canvas.height = h;
    for (const k of ['geo', 'lit', 'fine', 'lamp', 'sp']) this.free(this.T[k]);
    (this.T.lo || []).forEach((t) => this.free(t));
    (this.T.hi || []).forEach((t) => this.free(t));
    const T = this.T,
      n = gl.NEAREST;
    T.geo = this.target(
      [this.tex(w, h, gl.RGBA8, n), this.tex(w, h, gl.RGBA8, n), this.tex(w, h, gl.R16F, n)],
      w,
      h,
      true,
    );
    T.lit = this.target([this.tex(w, h, gl.RGBA16F)], w, h);
    T.fine = this.target([this.tex(w, h, gl.RGBA16F)], w, h);
    const a = Math.max(1, w >> 2),
      b = Math.max(1, h >> 2);
    T.lamp = this.target([this.tex(a, b, gl.RGBA16F)], a, b);
    {
      const L = Math.floor(Math.log2(Math.max(a, b))) + 1,
        x = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, x);
      gl.texStorage2D(gl.TEXTURE_2D, L, gl.RGBA16F, a, b);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
      T.sp = this.target([x], a, b);
    }
    T.lo = [];
    T.hi = [];
    let x = w,
      y = h;
    for (let i = 0; i < 6 && Math.min(x, y) > 12; i++) {
      x = Math.max(1, x >> 1);
      y = Math.max(1, y >> 1);
      T.lo.push(this.target([this.tex(x, y, gl.RGBA16F)], x, y));
      T.hi.push(this.target([this.tex(x, y, gl.RGBA16F)], x, y));
    }
  }
  // measure the whole tube once
  bake(pl) {
    const gl = this.gl,
      B = pl.box,
      k = lowPower ? 16 : 22,
      w = Math.min(4096, Math.round((B[2] - B[0]) * k)),
      h = Math.round(((B[3] - B[1]) * w) / (B[2] - B[0]));
    this.free(this.tube);
    this.tube = this.target([this.tex(w, h, gl.RGBA16F), this.tex(w, h, gl.R16F)], w, h, true);
    this.box = [B[0], B[1], 1 / (B[2] - B[0]), 1 / (B[3] - B[1])];
    gl.viewport(0, 0, w, h);
    gl.depthMask(true);
    gl.clearBufferfv(gl.COLOR, 0, [9, 0, 2, 1]);
    gl.clearBufferfv(gl.COLOR, 1, [9, 0, 0, 0]);
    gl.clearBufferfv(gl.DEPTH, 0, [1]);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LESS);
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);
    gl.bindVertexArray(this.none);
    for (const L of pl.L) {
      const S = [],
        I = [];
      near(pl, L.k).forEach((s, n) => {
        for (let i = 0; i < s.P.length - 1; i++) {
          S.push(...s.P[i], ...s.P[i + 1]);
          const last = L.k === 9 && s === L.strokes[1] && i === s.P.length - 2;
          I.push(s.T[i], s.T[i + 1], last ? -s.r : s.r, n);
        }
      });
      const all = S.length / 4;
      if (all > 64) throw Error('letter ' + L.k + ' has ' + all + ' pieces');
      while (S.length < 256) {
        S.push(0, 0, 1, 1);
        I.push(0, 0, 1, 99);
      }
      this.use(this.P.bake, {
        uBox: this.box,
        // the tube on the left of the first letter and the one between two lines reach further than the letters do
        uQ: [L.k ? L.x - 7 : B[0], L.y - 5, pl.two && L.k === 6 ? B[2] : L.x + L.w + 7, L.y + 13.5],
        S,
        I,
        N: all,
      });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  }
  meshes() {
    const gl = this.gl;
    this.geo = shapes().map((s) => ({
      v: this.data(s.v),
      i: this.data(s.i, gl.ELEMENT_ARRAY_BUFFER),
      n: s.i.length,
    }));
    const m = person();
    this.man = {
      v: this.data(m.v),
      i: this.data(m.i, gl.ELEMENT_ARRAY_BUFFER),
      n: m.i.length,
      buf: gl.createBuffer(),
      cap: 0,
    };
    this.man.vao = gl.createVertexArray();
    gl.bindVertexArray(this.man.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.man.v);
    [
      [0, 3, 0],
      [1, 3, 12],
      [2, 1, 24],
    ].forEach(([l, n, o]) => {
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, n, gl.FLOAT, false, 28, o);
    });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.man.i);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.man.buf);
    for (let i = 0; i < 6; i++) {
      gl.enableVertexAttribArray(3 + i);
      gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, 96, i * 16);
      gl.vertexAttribDivisor(3 + i, 1);
    }
    this.lampVao = gl.createVertexArray();
    this.lampBuf = gl.createBuffer();
    gl.bindVertexArray(this.lampVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.lampBuf);
    for (let i = 0; i < 3; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bindVertexArray(null);
  }
  data(a, t) {
    const gl = this.gl;
    t ||= gl.ARRAY_BUFFER;
    const b = gl.createBuffer();
    gl.bindVertexArray(null);
    gl.bindBuffer(t, b);
    gl.bufferData(t, a, gl.STATIC_DRAW);
    return b;
  }
  crowd(shape, a) {
    const gl = this.gl,
      G = this.geo[shape],
      vao = gl.createVertexArray(),
      b = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, G.v);
    for (let i = 0; i < 2; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G.i);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    if (a) gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW);
    for (let i = 0; i < 6; i++) {
      gl.enableVertexAttribArray(2 + i);
      gl.vertexAttribPointer(2 + i, i === 5 ? 2 : 4, gl.FLOAT, false, STRIDE * 4, i * 16);
      gl.vertexAttribDivisor(2 + i, 1);
    }
    gl.bindVertexArray(null);
    return { vao, b, n: a ? a.length / STRIDE : 0, count: G.n, shape };
  }
  // things that never move are stored once, letter by letter; the big ones first, so that from far away the small ones can be left out
  store(letters) {
    this.still = letters.map((L) =>
      L.map((a, shape) => (a.length ? this.crowd(shape, new Float32Array(a)) : null)),
    );
    this.moving = this.geo.map((_, s) => this.crowd(s));
    this.away = this.geo.map((_, s) => this.crowd(s));
  }
  pour(list, arrays) {
    const gl = this.gl;
    arrays.forEach((a, s) => {
      const c = list[s];
      c.n = a.length / STRIDE;
      if (c.n) {
        gl.bindBuffer(gl.ARRAY_BUFFER, c.b);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.DYNAMIC_DRAW);
      }
    });
  }
  fill(c, part = 1) {
    const n = Math.ceil(c.n * part);
    if (!n) return;
    const gl = this.gl;
    gl.bindVertexArray(c.vao);
    gl.drawElementsInstanced(gl.TRIANGLES, c.count, gl.UNSIGNED_SHORT, 0, n);
    this.tris += (c.count / 3) * n;
    this.calls++;
  }
  draw(f) {
    const gl = this.gl,
      { P, T, W, H } = this,
      { cam, p, t } = f;
    this.tris = this.calls = 0;
    const D0 = cam.x * cam.f[0] + cam.y * cam.f[1],
      ray = {
        uEye: cam.eye,
        uF: cam.f,
        uR: cam.r,
        uU: cam.u,
        uL: [cam.ax, cam.ay, cam.a / cam.g, 1 / cam.g],
      },
      com = { uVP: cam.vp, uP: p, uT: t, uF: cam.f, uD0: D0, uIn: 1, uBox: this.box, ...ray },
      tube = this.tube.xs[0];
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.depthFunc(gl.LESS);
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.geo.f);
    gl.viewport(0, 0, W, H);
    gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]);
    gl.clearBufferfv(gl.COLOR, 1, [0.5, 0.5, 1, 0]);
    gl.clearBufferfv(gl.COLOR, 2, [100, 0, 0, 0]);
    gl.clearBufferfv(gl.DEPTH, 0, [1]);
    this.use(P.geo, com, { uTube: tube });
    for (const { k, part } of f.show)
      if (this.still[k]) for (const c of this.still[k]) if (c) this.fill(c, part);
    this.pour(this.moving, f.moving);
    for (const c of this.moving) this.fill(c);
    if (f.folkN) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.man.buf);
      gl.bufferData(gl.ARRAY_BUFFER, f.folk.subarray(0, f.folkN * 24), gl.DYNAMIC_DRAW);
      this.use(P.man, com, { uTube: tube });
      gl.bindVertexArray(this.man.vao);
      gl.drawElementsInstanced(gl.TRIANGLES, this.man.n, gl.UNSIGNED_SHORT, 0, f.folkN);
      this.tris += (this.man.n / 3) * f.folkN;
      this.calls++;
    }
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.lamp.f);
    gl.viewport(0, 0, T.lamp.w, T.lamp.h);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (f.lamps.length) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.lampBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(f.lamps), gl.DYNAMIC_DRAW);
      this.use(P.lamp, com);
      gl.bindVertexArray(this.lampVao);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, f.lamps.length / 12);
      gl.disable(gl.BLEND);
    }
    gl.bindVertexArray(this.none);
    const full = (t, P, U, x) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.f : null);
      gl.viewport(0, 0, t ? t.w : W, t ? t.h : H);
      this.use(P, U, x);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const look = {
      ...com,
      pal: f.pal,
      uK: f.K,
      uRow: f.row,
      uRate: f.rate,
      uUn: [(cam.px * H) / f.h / W, (cam.px * H) / f.h / H],
    };
    full(T.lit, P.light, look, {
      uTube: tube,
      uA: T.geo.xs[0],
      uB: T.geo.xs[1],
      uD: T.geo.xs[2],
      uS: T.lamp.xs[0],
    });
    full(T.fine, P.fine, { px: [1 / W, 1 / H] }, { a: T.lit.xs[0] });
    let from = T.lit;
    T.lo.forEach((t, i) => {
      full(t, P.down, { px: [(0.5 / from.w) * 2, (0.5 / from.h) * 2], cut: i ? 0 : 0.95 }, { a: from.xs[0] });
      from = t;
    });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = T.lo.length - 2; i >= 0; i--) {
      full(T.lo[i], P.up, { px: [1 / T.lo[i + 1].w, 1 / T.lo[i + 1].h] }, { a: T.lo[i + 1].xs[0] });
    }
    gl.disable(gl.BLEND);
    full(T.sp, P.spill, look, { uTube: tube, uTubeQ: this.tube.xs[1] });
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, T.sp.xs[0]);
    gl.generateMipmap(gl.TEXTURE_2D);
    full(
      null,
      P.see,
      {
        ...look,
        uPage: f.page,
        uTap: f.taps,
        uRes: [W, H],
        uSway: f.sway,
        uHand: f.hand,
        uPxl: f.h / H / cam.px,
        uGlow: 0.16,
        uLodK: (cam.px * T.sp.h) / f.h / 1.24,
        uCut: f.cut,
      },
      { uTube: tube, uTubeQ: this.tube.xs[1], uSp: T.sp.xs[0], uC: T.fine.xs[0], uG: T.lo[0].xs[0] },
    );
    if (f.outN || f.away) {
      gl.clearBufferfv(gl.DEPTH, 0, [1]);
      gl.enable(gl.DEPTH_TEST);
      if (f.away) {
        this.pour(this.away, f.away);
        this.use(P.outg, { ...com, uIn: 0 });
        for (const c of this.away) this.fill(c);
      }
      if (f.outN) {
        gl.bindBuffer(gl.ARRAY_BUFFER, this.man.buf);
        gl.bufferData(gl.ARRAY_BUFFER, f.out.subarray(0, f.outN * 24), gl.DYNAMIC_DRAW);
        this.use(P.outm, com);
        gl.bindVertexArray(this.man.vao);
        gl.drawElementsInstanced(gl.TRIANGLES, this.man.n, gl.UNSIGNED_SHORT, 0, f.outN);
      }
      gl.disable(gl.DEPTH_TEST);
    }
    gl.bindVertexArray(null);
  }
}
