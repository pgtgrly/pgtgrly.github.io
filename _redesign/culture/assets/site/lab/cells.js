/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Down the microscope. A crowd of single cells on glass: each one grows longer, pinches in the middle and becomes two, and they all shove each other for room.
import * as T from '../kit/three.min.js';
import { rng, clamp, TAU } from '../kit/shape.js';
import { ROOM, LAMP } from './skin.js';
const R = 0.5,
  FULL = 3.3;
const COL = [
  [0.86, 0.1, 0.24],
  [0.93, 0.5, 0.09],
  [0.06, 0.52, 0.58],
  [0.38, 0.2, 0.78],
];
export class Cells {
  constructor(w, max = 420) {
    this.w = w;
    this.max = max;
    this.r = rng(21);
    this.list = [];
    const g = (this.g = new T.Group());
    g.visible = false;
    w.scene.add(g);
    const N = 26,
      M = 14,
      P = [],
      I = [];
    for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) P.push(i / N, (j / M) * TAU, 0);
    for (let i = 0; i < N; i++)
      for (let j = 0; j < M; j++) {
        const a = i * (M + 1) + j,
          b = a + M + 1;
        I.push(a, a + 1, b, b, a + 1, b + 1);
      }
    const G = new T.InstancedBufferGeometry();
    G.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
    G.setIndex(I);
    this.A = ['aP', 'aD', 'aC'].map((k) => {
      const b = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4);
      b.setUsage(T.DynamicDrawUsage);
      G.setAttribute(k, b);
      return b;
    });
    this.G = G;
    G.instanceCount = 0;
    this.u = { ...LAMP, uAt: { value: new T.Vector3() } };
    // a capsule bent out of a tube: half its length, how far it is pinched, and which way it lies all come with each copy
    const BODY = `attribute vec4 aP,aD,aC;varying vec3 vP,vN,vC,vL;varying vec4 vI;varying float vS;vec3 cap(float t,float a,float H,float k){float s=t*2.-1.,q=abs(s),x,r;float e=${R.toFixed(2)};float c=.62;if(q<c){x=s/c*H;r=e;}else{float b=(q-c)/(1.-c)*1.5708;x=sign(s)*(H+sin(b)*e);r=cos(b)*e;}r*=(1.-k*exp(-x*x*9.))*(1.+.035*sin(x*3.1+aP.w*5.)+.03*sin(x*7.3+aP.w*11.+a));float bend=.07*sin(aP.w*13.);return vec3(x,cos(a)*r,sin(a)*r+bend*(x*x-H*H*.4));}`;
    this.mat = new T.ShaderMaterial({
      uniforms: this.u,
      vertexShader:
        BODY +
        `uniform float uT;void main(){float H=aD.z,k=aD.w;vec3 p=cap(position.x,position.y,H,k);float e=.004;vec3 a=cap(min(position.x+e,1.),position.y,H,k)-cap(max(position.x-e,0.),position.y,H,k),b=vec3(0.,-sin(position.y),cos(position.y));vec3 n=normalize(cross(b,a+vec3(1e-5,0.,0.)));if(dot(n,p-vec3(clamp(p.x,-H,H),0.,0.))<0.)n=-n;
p.y+=.03*sin(uT*2.3+aP.w*9.+p.x*2.);vec2 d=aD.xy;mat3 m=mat3(vec3(d.x,0.,d.y),vec3(0.,1.,0.),vec3(-d.y,0.,d.x));vL=p;vP=m*p+aP.xyz;vN=m*n;vC=aC.rgb;vS=aC.w;vI=vec4(d,H,k);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
      fragmentShader:
        ROOM +
        `varying vec3 vP,vN,vC,vL;varying vec4 vI;varying float vS;
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
// a wrinkled, dried skin: long soft folds, then a fine grain
float skin(vec3 p){float a=n3(p*vec3(2.2,5.,5.)),b=n3(p*vec3(6.,11.,11.)+4.);return .085*(1.-abs(a*2.-1.))+.03*b+.013*n3(p*27.);}
void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP),L0=vL+vS*37.;float h=skin(L0);const float E=.012;vec3 gr=vec3(skin(L0+vec3(E,0.,0.)),skin(L0+vec3(0.,E,0.)),skin(L0+vec3(0.,0.,E)))-h;gr/=E;vec2 d=vI.xy;gr=vec3(gr.x*d.x-gr.z*d.y,gr.y,gr.x*d.y+gr.z*d.x);N=normalize(N-(gr-dot(gr,N)*N)*1.15);
float nv=max(dot(N,V),0.),cav=smoothstep(.03,.1,h);
// lit softly from the left, and brightest where it turns away, the way an electron microscope sees it
vec3 K=normalize(vec3(-.72,.62,.1)),B=normalize(vec3(.8,.25,-.55));float key=max(dot(N,K),0.),wrap=.5+.5*dot(N,K),back=max(dot(N,B),0.),rim=pow(1.-nv,1.8);
float low=smoothstep(-.6,.42,vP.y);vec3 alb=vC*(.72+.4*n3(L0*vec3(1.5,3.,3.)))*mix(.62,1.08,cav);
vec3 c=alb*(.1+.62*key*key+.36*wrap)*mix(.22,1.,low);c+=mix(alb,vec3(1.,.95,.9),.34)*rim*(.42+.55*back)*mix(.35,1.,low);c+=alb*vec3(.5,.75,1.2)*back*.3*low;
// a groove where it is about to become two
c*=1.-.45*vI.w*exp(-vL.x*vL.x*90.);
vec3 H=normalize(K+V);c+=vec3(1.,.97,.92)*pow(max(dot(N,H),0.),26.)*.13*low;
float fog=1.-exp(-max(length(cameraPosition-vP)-15.,0.)*.05);c=mix(c,vec3(.014,.03,.058),fog);gl_FragColor=vec4(c,1.);}`,
    });
    this.mesh = new T.Mesh(G, this.mat);
    this.mesh.frustumCulled = false;
    g.add(this.mesh);
    // short hairs all over each one, thin enough to catch the light at the edge
    const K = w.phone ? 20 : 44,
      h = rng(5),
      hp = [],
      hi = [],
      q3 = [];
    for (let k = 0; k < K; k++) {
      const t = 0.04 + h() * 0.92,
        a = h() * TAU,
        z = h();
      for (let i = 0; i <= 3; i++)
        for (const e of [-1, 1]) {
          hp.push(t, a, i / 3);
          q3.push(e, z, h());
        }
      for (let i = 0; i < 3; i++) {
        const b = k * 8 + i * 2;
        hi.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    const HG = (this.HG = new T.InstancedBufferGeometry());
    HG.setAttribute('position', new T.BufferAttribute(new Float32Array(hp), 3));
    HG.setAttribute('aQ', new T.BufferAttribute(new Float32Array(q3), 3));
    ['aP', 'aD', 'aC'].forEach((k, i) => HG.setAttribute(k, this.A[i]));
    HG.setIndex(hi);
    HG.instanceCount = 0;
    const hair = new T.Mesh(
      HG,
      new T.ShaderMaterial({
        uniforms: this.u,
        side: T.DoubleSide,
        vertexShader:
          BODY +
          `attribute vec3 aQ;uniform float uT;varying float vT;void main(){float H=aD.z,k=aD.w,a=position.y+aP.w*3.;vec3 p=cap(position.x,a,H,k),n=normalize(p-vec3(clamp(p.x,-H,H),0.,0.)+1e-5);float t=position.z,L=.16+.34*aQ.y*aQ.y;vec3 side=normalize(cross(n,vec3(.3,.9,.2)));vec3 b=vec3(0.),q;for(int j=0;j<2;j++){float s=t+float(j)*.05;vec3 e=p+n*L*s*.94+side*L*(.42*s*s*sin(aQ.y*40.)+.12*s*sin(uT*1.7+aQ.y*30.+s*4.));if(j==0)q=e;else b=e-q;}
vec2 d=aD.xy;mat3 m=mat3(vec3(d.x,0.,d.y),vec3(0.,1.,0.),vec3(-d.y,0.,d.x));q=m*q+aP.xyz;b=m*b;vec3 V=normalize(cameraPosition-q);q+=normalize(cross(b,V))*aQ.x*.0085*(1.-t*.6);vP=q;vN=m*n;vL=V;vC=aC.rgb;vS=0.;vI=vec4(0.);vT=t;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
        fragmentShader:
          'varying vec3 vP,vN,vC,vL;varying float vT;void main(){float e=1.-abs(dot(normalize(vN),vL));vec3 c=mix(vC*.45,vec3(1.,.95,.88),.3+.25*vT)*(.12+.7*e)*smoothstep(-.6,.35,vP.y);float fog=1.-exp(-max(length(cameraPosition-vP)-15.,0.)*.05);gl_FragColor=vec4(mix(c,vec3(.014,.03,.058),fog),1.);}',
      }),
    );
    hair.frustumCulled = false;
    g.add(hair);
    const floor = new T.Mesh(
      new T.PlaneGeometry(160, 160),
      new T.ShaderMaterial({
        uniforms: this.u,
        vertexShader:
          'varying vec3 vP;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}',
        fragmentShader:
          ROOM +
          `varying vec3 vP;void main(){vec2 p=vP.xz;float l=length(p);vec3 c=vec3(.034,.062,.1)*(.7+.5*vn(p*1.3)+.25*vn(p*9.));vec2 i=floor(p*.62);float hole=0.,lip=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 k=i+vec2(x,y);vec3 r=h23(k+5.);if(r.z<.45)continue;vec2 d=p*.62-k-r.xy;float q=length(d),R=.17;hole=max(hole,smoothstep(R+.012,R-.012,q));lip=max(lip,smoothstep(.05,0.,abs(q-R-.012))*(.4+.6*dot(d/q,vec2(.7,-.5))));}c=c*(1.-hole*.93)+vec3(.09,.13,.18)*max(lip,0.)*(1.-hole);c=mix(c,vec3(.014,.03,.058),smoothstep(10.,38.,l));gl_FragColor=vec4(c,1.);}`,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.62;
    g.add(floor);
    // the swimmers, each driven by a bundle of turning threads
    const S = 30,
      Q = [];
    const J = [];
    for (let i = 0; i <= S; i++) for (let j = 0; j <= 5; j++) Q.push(i / S, (j / 5) * TAU, 0);
    for (let i = 0; i < S; i++)
      for (let j = 0; j < 5; j++) {
        const a = i * 6 + j;
        J.push(a, a + 6, a + 1, a + 6, a + 7, a + 1);
      }
    const F = new T.InstancedBufferGeometry();
    F.setAttribute('position', new T.BufferAttribute(new Float32Array(Q), 3));
    F.setIndex(J);
    this.swim = [];
    const n = (this.nS = w.phone ? 7 : 14),
      tails = 3;
    this.B = ['aP', 'aD', 'aC'].map((k) => {
      const b = new T.InstancedBufferAttribute(new Float32Array(n * tails * 4), 4);
      b.setUsage(T.DynamicDrawUsage);
      F.setAttribute(k, b);
      return b;
    });
    F.instanceCount = n * tails;
    this.tails = tails;
    const tail = new T.Mesh(
      F,
      new T.ShaderMaterial({
        uniforms: this.u,
        transparent: true,
        depthWrite: false,
        vertexShader: `attribute vec4 aP,aD,aC;uniform float uT;varying vec3 vC,vN,vP;varying float vA;vec3 at(float t){float w=uT*(16.+3.*aD.w)*aC.w-t*11.+aD.w*2.1,A=.3*smoothstep(0.,.25,t)*(.6+.4*t);return vec3(-aD.z-.42-t*4.2,cos(w)*A+(aD.w-1.)*.12*t,sin(w)*A);}void main(){float t=position.x;vec3 p=at(t),n=vec3(0.,cos(position.y),sin(position.y));p+=n*.032*(1.-t*.7);vec2 d=aD.xy;mat3 m=mat3(vec3(d.x,0.,d.y),vec3(0.,1.,0.),vec3(-d.y,0.,d.x));vP=m*p+aP.xyz;vN=m*n;vC=aC.rgb;vA=1.-t*t;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
        fragmentShader:
          'varying vec3 vC,vN,vP;varying float vA;void main(){float nv=abs(dot(normalize(vN),normalize(cameraPosition-vP)));gl_FragColor=vec4(mix(vC,vec3(1.),.45)*(.5+.6*(1.-nv)),vA*.75);}',
      }),
    );
    tail.frustumCulled = false;
    g.add(tail);
    for (let i = 0; i < n; i++)
      this.swim.push({
        x: (this.r() - 0.5) * 26,
        y: 1.5 + this.r() * 3.4,
        z: (this.r() - 0.5) * 20,
        a: this.r() * TAU,
        go: 1,
        t: this.r() * 3,
        H: 0.55 + this.r() * 0.3,
        c: COL[Math.floor(this.r() * 4)],
        s: this.r(),
        v: 1,
      });
    this.room = max - n;
    for (const [x, z, k] of [
      [-3, 1.5, 0],
      [3.6, -2, 1],
      [0.5, 4.6, 2],
      [-6.5, -4.5, 3],
      [7, 4, 0],
      [-1, -7, 2],
    ])
      this.add(
        x,
        z,
        this.r() * TAU,
        0.6,
        COL[k].map((v) => v),
      );
  }
  add(x, z, a, H, c) {
    if (this.list.length >= this.room) {
      let k = -1,
        far = 0;
      this.list.forEach((q, i) => {
        const d = q.x * q.x + q.z * q.z;
        if (d > far) {
          far = d;
          k = i;
        }
      });
      if (far < x * x + z * z) return;
      this.list.splice(k, 1);
    }
    const r = this.r;
    this.list.push({
      x,
      z,
      a,
      H,
      vx: 0,
      vz: 0,
      c: c.map((v) => clamp(v + (r() - 0.5) * 0.07, 0.02, 1)),
      s: r(),
      full: (FULL / 2) * (0.88 + 0.24 * r()),
      rate: 0.8 + 0.4 * r(),
      y: 0,
    });
  }
  shove(x, z, k = 1) {
    for (const q of this.list) {
      const dx = q.x - x,
        dz = q.z - z,
        l = Math.hypot(dx, dz) || 1,
        f = Math.exp(-l * l * 0.09) * 9 * k;
      q.vx += (dx / l) * f;
      q.vz += (dz / l) * f;
      q.a += (this.r() - 0.5) * f * 0.12;
      q.y = Math.max(q.y, f * 0.06);
    }
  }
  update(dt, grow = 1) {
    const L = this.list,
      cell = 4.8,
      G = new Map(),
      key = (i, j) => i * 4099 + j,
      n0 = L.length;
    for (let i = 0; i < n0; i++) {
      const q = L[i];
      q.H += dt * grow * 0.115 * q.rate * (0.5 + q.H * 0.6);
      if (q.H > q.full) {
        const h = (q.H - R) / 2,
          c = Math.cos(q.a),
          s = Math.sin(q.a),
          d = (q.H + R) / 2;
        this.add(q.x + c * d, q.z + s * d, q.a + (this.r() - 0.5) * 0.16, h, q.c);
        q.x -= c * d;
        q.z -= s * d;
        q.H = h;
        q.a += (this.r() - 0.5) * 0.16;
        q.full = (FULL / 2) * (0.88 + 0.24 * this.r());
        q.s = this.r();
      }
      q.x += q.vx * dt;
      q.z += q.vz * dt;
      q.vx *= Math.exp(-dt * 3.5);
      q.vz *= Math.exp(-dt * 3.5);
      q.y *= Math.exp(-dt * 2.5);
    }
    for (let it = 0; it < 3; it++) {
      G.clear();
      for (let i = 0; i < L.length; i++) {
        const q = L[i],
          k = key(Math.floor(q.x / cell), Math.floor(q.z / cell));
        (G.get(k) || G.set(k, []).get(k)).push(i);
        q.cx = Math.cos(q.a);
        q.cz = Math.sin(q.a);
      }
      for (let i = 0; i < L.length; i++) {
        const p = L[i],
          gx = Math.floor(p.x / cell),
          gz = Math.floor(p.z / cell);
        for (let u = -1; u <= 1; u++)
          for (let v = -1; v <= 1; v++) {
            const b = G.get(key(gx + u, gz + v));
            if (b) for (const j of b) if (j > i) this.part(p, L[j]);
          }
      }
    }
    const [A, D, C] = this.A;
    let n = 0;
    const put = (q, y, k) => {
      A.setXYZW(n, q.x, y, q.z, q.s * 7);
      D.setXYZW(n, Math.cos(q.a), Math.sin(q.a), q.H, k);
      C.setXYZW(n, ...q.c, q.s);
      n++;
    };
    for (const q of L)
      put(q, q.y + (q.s - 0.5) * 0.16, 0.86 * Math.pow(clamp((q.H - q.full * 0.74) / (q.full * 0.26)), 1.5));
    const [a, d, c] = this.B;
    let m = 0;
    for (const q of this.swim) {
      q.t -= dt;
      if (q.t < 0) {
        q.go = 1 - q.go;
        q.t = q.go ? 1.5 + this.r() * 3 : 0.25 + this.r() * 0.35;
        q.w = (this.r() - 0.5) * 9;
      }
      q.v += ((q.go ? 1 : 0.15) - q.v) * Math.min(1, dt * 6);
      if (!q.go) q.a += q.w * dt;
      else q.a += Math.sin(this.w.t * 0.7 + q.s * 9) * dt * 0.25;
      const sp = 3.4 * q.v;
      q.x += Math.cos(q.a) * sp * dt;
      q.z += Math.sin(q.a) * sp * dt;
      if (Math.abs(q.x) > 16) q.x = -Math.sign(q.x) * 15.8;
      if (Math.abs(q.z) > 13) q.z = -Math.sign(q.z) * 12.8;
      put(q, q.y, 0);
      for (let k = 0; k < this.tails; k++) {
        a.setXYZW(m, q.x, q.y, q.z, 0);
        d.setXYZW(m, Math.cos(q.a), Math.sin(q.a), q.H, k);
        c.setXYZW(m, ...q.c, 0.4 + 0.6 * q.v);
        m++;
      }
    }
    this.G.instanceCount = this.HG.instanceCount = n;
    for (const b of [...this.A, ...this.B]) b.needsUpdate = true;
  }
  // two capsules that overlap push each other apart and turn
  part(p, q) {
    const dx = q.x - p.x,
      dz = q.z - p.z,
      far = p.H + q.H + 2 * R;
    if (dx * dx + dz * dz > far * far) return;
    const b = p.cx * q.cx + p.cz * q.cz,
      d = p.cx * dx + p.cz * dz,
      e = q.cx * dx + q.cz * dz,
      den = 1 - b * b;
    let s = den > 1e-4 ? clamp((d - b * e) / den, -p.H, p.H) : clamp(d, -p.H, p.H),
      t = clamp(b * s - e, -q.H, q.H);
    s = clamp(b * t + d, -p.H, p.H);
    let nx = dx + q.cx * t - p.cx * s,
      nz = dz + q.cz * t - p.cz * s,
      l = Math.hypot(nx, nz),
      o = 2 * R * 0.97 - l;
    if (o <= 0) return;
    if (l < 1e-4) {
      nx = -p.cz;
      nz = p.cx;
      l = 1;
    }
    nx /= l;
    nz /= l;
    const f = o * 0.32,
      tp = (p.cx * s * nz - p.cz * s * nx) / (0.6 + p.H * p.H),
      tq = (q.cx * t * nz - q.cz * t * nx) / (0.6 + q.H * q.H);
    p.x -= nx * f;
    p.z -= nz * f;
    q.x += nx * f;
    q.z += nz * f;
    p.a -= tp * f * 0.8;
    q.a += tq * f * 0.8;
  }
}
