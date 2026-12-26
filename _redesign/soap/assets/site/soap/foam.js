/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Bubbles. When two touch they share a wall. The wall bends into the larger one, and three films always meet at 120 degrees.
import * as T from '../kit/three.min.js';
import { V } from '../kit/geo.js';
import { clamp, mix } from '../kit/shape.js';
import { ROOM, FILM, THREAD } from './optics.js';
import { NOISE } from './noise.js';
const MAX = 80,
  any = Math.random;

export class Foam {
  constructor(u, soap) {
    this.list = [];
    this.data = new Float32Array(MAX * 12);
    this.tex = new T.DataTexture(this.data, MAX, 3, T.RGBAFormat, T.FloatType);
    this.tex.minFilter = this.tex.magFilter = T.NearestFilter;
    this.wind = V();
    this.up = 1;
    this.joins = true;
    this.onPop = null;
    this.onJoin = null;
    const g = new T.InstancedBufferGeometry();
    g.setAttribute(
      'position',
      new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3),
    );
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.a = [new Float32Array(MAX * 4), new Float32Array(MAX * 4)];
    this.at = this.a.map((a, i) => {
      const b = new T.InstancedBufferAttribute(a, 4);
      b.setUsage(T.DynamicDrawUsage);
      g.setAttribute(i ? 'aB' : 'aA', b);
      return b;
    });
    this.g = g;
    g.instanceCount = 0;
    this.look = V(0, 0, 1);
    this.m = new T.ShaderMaterial({
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      premultipliedAlpha: true,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
      uniforms: { ...u, uB: { value: this.tex }, uSoap: soap, uThread: u.uThread },
      vertexShader: `attribute vec4 aA,aB;uniform sampler2D uB;flat varying vec4 vA,vB;varying vec3 vW;void main(){vA=aA;vB=aB;vec4 b=texelFetch(uB,ivec2(int(aA.x),0),0);vec3 z=normalize(cameraPosition-b.xyz),x=normalize(cross(vec3(0.,1.,0.),z)),y=cross(z,x);vec3 p=b.xyz+(x*position.x+y*position.y)*b.w*1.36;vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:
        `uniform sampler2D uB,uSoap;uniform float uThread;flat varying vec4 vA,vB;varying vec3 vW;${NOISE}${ROOM}${FILM}${THREAD}
vec4 G(int i){return texelFetch(uB,ivec2(i,0),0);}
// how far past the wall between i and j a point is; above zero belongs to j
float past(vec3 P,vec4 i,vec4 j){vec3 a=j.xyz-i.xyz;float d=length(a);a/=d;float x=(d*d+i.w*i.w-j.w*j.w)/(2.*d);if(abs(i.w-j.w)<.02*i.w)return dot(P-i.xyz,a)-x;float w=i.w*j.w/abs(j.w-i.w),q=sqrt(max(0.,w*w-i.w*i.w+x*x));if(i.w<j.w)return length(P-i.xyz-a*(x-q))-w;return w-length(P-j.xyz+a*(d-x-q));}
int near(int k){return int(k==0?vA.y:k==1?vA.z:k==2?vA.w:k==3?vB.x:k==4?vB.y:vB.z);}
float cube(vec3 p,float r){vec3 q=abs(p)-r*.62;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r*.16;}
vec4 skin(vec3 N,vec3 P,vec3 Vw,vec4 b,vec4 s,float back,float soft){vec2 q=N.xy*.31+vec2(.5+.17*sin(s.w*7.),.5+.17*cos(s.w*11.))+back*.07;float h=texture2D(uSoap,q).r;vec3 e=vec3(fb(N.xy*2.3+s.w+uTime*.25),fb(N.yz*2.3+s.w*2.-uTime*.2),fb(N.zx*2.3+3.))-.47;float nm=700.*h*mix(1.25,.22,smoothstep(-1.,1.05,N.y*uTop))*s.z+22.;gIn=back*uGard;vec4 c=film(P,normalize(N+e*.022),Vw,nm,soft);gIn=0.;if(back*uGard>.01){vec3 rd=reflect(-Vw,N);vec2 g=rd.zy/max(abs(rd.x),.05)/1.428;float k=.62*uGard*(1.-c.a)*smoothstep(1.,.75,max(abs(g.x),abs(g.y)));c+=vec4(textureLod(uGarden,g*.5+.5,0.).rgb*1.1*k,k);}return c;}
uniform float uFade;
void main(){int id=int(vA.x);vec4 b=G(id),s=texelFetch(uB,ivec2(id,1),0),w=texelFetch(uB,ivec2(id,2),0);vec3 ro=cameraPosition,rd=normalize(vW-ro);vec4 o=vec4(0.);
if(w.w>.5){float c=cos(w.x),e=sin(w.x);mat3 R=mat3(c,0.,-e,0.,1.,0.,e,0.,c)*mat3(1.,0.,0.,0.,cos(w.y),-sin(w.y),0.,sin(w.y),cos(w.y));vec3 l=(ro-b.xyz)*R,d=rd*R;float m=-dot(l,d),t=m-b.w*1.5,D=1.;for(int i=0;i<30;i++){D=cube(l+d*t,b.w);if(D<.3)break;t+=D;}if(D>1.2)discard;float t2=m+b.w*1.5;for(int i=0;i<30;i++){float E=cube(l+d*t2,b.w);if(E<.3)break;t2-=E;}vec2 k=vec2(.8,0.);vec3 p=l+d*t2,n;for(int j=0;j<2;j++){n=normalize(vec3(cube(p+k.xyy,b.w)-cube(p-k.xyy,b.w),cube(p+k.yxy,b.w)-cube(p-k.yxy,b.w),cube(p+k.yyx,b.w)-cube(p-k.yyx,b.w)));n=R*n;o=over(skin(n,b.xyz,-rd,b,s,1.-float(j),.05),o);p=l+d*t;}gl_FragColor=o*smoothstep(1.2,.3,D);return;}
// a wobbling bubble is a ball in a squeezed room
vec3 ax=vec3(s.xy,sqrt(max(0.,1.-dot(s.xy,s.xy))));float am=w.z;vec3 l=ro-b.xyz;float k1=1./(1.+am),k2=1./(1.-am*.5);
#define SQ(v) (v*k2+ax*dot(v,ax)*(k1-k2))
vec3 L=SQ(l),D=SQ(rd);float A=dot(D,D),B=dot(L,D),C=dot(L,L)-b.w*b.w,q=B*B-A*C;float px=length(l)*uPx;float rim=sqrt(max(0.,dot(L,L)-B*B/A));float aa=clamp((b.w-rim)/px+.5,0.,1.);if(aa<=0.)discard;q=sqrt(max(q,0.));float t0=(-B-q)/A,t1=(-B+q)/A;
for(int f=0;f<2;f++){float t=f==0?t1:t0;vec3 P=ro+rd*t;float e=-1e5;for(int i=0;i<6;i++){int j=near(i);if(j<0)break;e=max(e,past(P,b,G(j)));}
 if(e<0.){vec3 n=SQ((L+D*t));n=normalize(n);vec4 c=skin(n,P,-rd,b,s,f==0?1.:0.,f==0?.03:.02);float g=e/uThread;if(g>-1.)c=over(thread(g,n),c);o=over(c,o);}
 if(f==0)for(int i=0;i<6;i++){int j=near(i);if(j<0)break;if(j<id)continue;vec4 J=G(j);vec3 a=J.xyz-b.xyz;float d=length(a);a/=d;float x=(d*d+b.w*b.w-J.w*J.w)/(2.*d);bool pl=abs(b.w-J.w)<.02*b.w;vec3 cw=vec3(0.);float W=0.;vec2 T2;if(pl)T2=vec2(dot(b.xyz+a*x-ro,a)/dot(rd,a),-1.);else{W=b.w*J.w/abs(J.w-b.w);float z=sqrt(max(0.,W*W-b.w*b.w+x*x));cw=b.w<J.w?b.xyz+a*(x-z):J.xyz-a*(d-x-z);vec3 lw=ro-cw;float bb=dot(lw,rd),cc=dot(lw,lw)-W*W,dd=bb*bb-cc;if(dd<0.)continue;dd=sqrt(dd);T2=vec2(-bb+dd,-bb-dd);}
  for(int r=0;r<2;r++){float t=r==0?T2.x:T2.y;if(t<=0.)continue;vec3 P=ro+rd*t;float e=max(length(P-b.xyz)-b.w,length(P-J.xyz)-J.w);for(int m=0;m<6;m++){int h=near(m);if(h<0)break;if(h!=j)e=max(e,past(P,b,G(h)));}if(e<0.){vec3 n=pl?a:normalize(P-cw);vec4 c=film(P,n,-rd,1000.*texture2D(uSoap,(P.xy-b.xy)/b.w*.3+.5).r*mix(1.1,.3,clamp((P.y-b.y)/b.w*uTop*.5+.5,0.,1.))+30.,.03);float g=e/uThread;if(g>-1.)c=over(thread(g,n),c);o=over(c,o);}}}
}
gl_FragColor=o*aa*uFade;}`.replace(
          'uniform float uThread;',
          'uniform float uThread,uPx,uTop,uGard;uniform sampler2D uGarden;',
        ),
    });
    this.m.uniforms.uTop = { value: 1 };
    this.m.uniforms.uPx = { value: 0.001 };
    this.m.uniforms.uFade = { value: 1 };
    this.mesh = new T.Mesh(g, this.m);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 5;
  }
  add(x, y, z, r, o = {}) {
    if (this.list.length >= MAX) this.list.shift();
    const b = {
      p: V(x, y, z),
      v: V(),
      r,
      R: r,
      age: 0,
      life: 14 + any() * 16,
      amp: 0,
      va: 0,
      axis: V(any() - 0.5, any() - 0.5, 0.4).normalize(),
      seed: any() * 9,
      thin: 1,
      near: [],
      spin: any() * 6,
      ...o,
    };
    this.list.push(b);
    return b;
  }
  kick(b, a, x = 0, y = 1) {
    b.va += a * 9;
    const l = Math.hypot(x, y) || 1;
    b.axis.set(x / l, y / l, 0.1).normalize();
  }
  pop(b, quiet) {
    const i = this.list.indexOf(b);
    if (i < 0) return;
    this.list.splice(i, 1);
    for (const o of b.near) this.kick(o, 0.16, o.p.x - b.p.x, o.p.y - b.p.y);
    this.onPop?.(b, quiet);
    b.done?.();
  }
  step(dt, t) {
    const L = this.list,
      d = V();
    for (const b of L) {
      b.age += dt;
      if (!b.pin && !b.keep && b.age > b.life) {
        this.pop(b);
        continue;
      }
      b.near.length = 0;
    }
    for (const b of L) {
      const x = b.p.x * 0.004,
        y = b.p.y * 0.004,
        s = 26,
        wx = Math.sin(y * 2.1 + t * 0.23) * s + Math.sin(y * 4.3 - t * 0.31 + b.seed) * s * 0.5,
        wy = Math.sin(x * 1.7 - t * 0.19 + 2) * s * 0.7 + (b.lift ?? 9) * this.up;
      const k = b.pin ? 0.8 : 1.15;
      if (!b.held) {
        b.v.x += (wx * (b.pin ? 0.25 : 1) + this.wind.x - b.v.x) * dt * k;
        b.v.y += (wy * (b.pin ? 0.25 : 1) + this.wind.y - b.v.y) * dt * k;
        b.v.z += -b.v.z * dt * 1.1;
      }
      if (b.pin) {
        b.v.x += (b.pin.x - b.p.x) * dt * b.pin.k;
        b.v.y += (b.pin.y - b.p.y) * dt * b.pin.k;
        b.v.z += (b.pin.z - b.p.z) * dt * b.pin.k;
        b.v.multiplyScalar(Math.exp(-dt * 2.2));
      }
    }
    if (this.joins)
      for (let i = 0; i < L.length; i++)
        for (let j = i + 1; j < L.length; j++) {
          const a = L[i],
            b = L[j];
          if (a.alone || b.alone || a.square || b.square) continue;
          if (a.apart && b.apart && a.apart !== b.apart) {
            a.with?.delete(b);
            continue;
          }
          d.copy(b.p).sub(a.p);
          const D = d.length() || 1,
            R = a.r + b.r;
          if (!a.pin !== !b.pin) {
            if (D < R) {
              const m = a.pin ? b : a,
                s = ((a.pin ? 1 : -1) * (R - D) * dt * 5) / D;
              m.v.addScaledVector(d, s);
            }
            continue;
          }
          a.with ??= new Set();
          if (D < R * 0.985 && !a.with.has(b)) {
            a.with.add(b);
            this.kick(a, 0.1, d.x, d.y);
            this.kick(b, 0.1, d.x, d.y);
            this.onJoin?.(a, b);
          }
          if (D > R * 1.0) {
            a.with.delete(b);
            continue;
          }
          if (!a.with.has(b)) continue;
          if (a.near.length < 6 && b.near.length < 6) {
            a.near.push(b);
            b.near.push(a);
          }
          const eq = Math.sqrt(a.r * a.r + b.r * b.r - a.r * b.r),
            f = (D - eq) * 26 * dt,
            ma = b.r ** 3 / (a.r ** 3 + b.r ** 3);
          d.multiplyScalar(1 / D);
          a.v.addScaledVector(d, f * ma);
          b.v.addScaledVector(d, -f * (1 - ma));
          const rv = (b.v.x - a.v.x) * d.x + (b.v.y - a.v.y) * d.y + (b.v.z - a.v.z) * d.z,
            c = rv * Math.min(1, dt * 7);
          a.v.addScaledVector(d, c * ma);
          b.v.addScaledVector(d, -c * (1 - ma));
          const zf = (b.p.z - a.p.z) * dt * 5;
          a.v.z += zf * ma;
          b.v.z -= zf * (1 - ma);
        }
    for (const b of L) {
      b.p.addScaledVector(b.v, dt);
      b.va += ((-b.amp * 170) / Math.max(0.5, Math.sqrt(b.R / 60)) - b.va * 2.1) * dt;
      b.amp = clamp(b.amp + b.va * dt, -0.3, 0.3);
      let k = 0;
      for (const o of b.near) k += 0.058 * clamp(o.r / b.r, 0.3, 1.6);
      b.r += (b.R * (1 + k) * (b.grow ?? 1) - b.r) * Math.min(1, dt * 6);
      b.thin = b.pin ? 0.92 : mix(1, 0.34, clamp(b.age / b.life) ** 2);
      b.spin += dt * 0.5;
    }
  }
  draw() {
    const L = this.list;
    for (const b of L) b.far = b.p.dot(this.look);
    L.sort((a, b) => a.far - b.far);
    L.forEach((b, i) => {
      b.i = i;
    });
    const D = this.data,
      [A, B] = this.a;
    L.forEach((b, i) => {
      D.set([b.p.x, b.p.y, b.p.z, Math.max(0.01, b.r)], i * 4);
      D.set([b.axis.x, b.axis.y, b.thin, b.seed], (MAX + i) * 4);
      D.set(
        [b.spin, b.spin * 0.7, b.near.length ? b.amp * 0.35 : b.amp, b.square ? 1 : 0],
        (MAX * 2 + i) * 4,
      );
      const n = b.near;
      A.set([i, n[0]?.i ?? -1, n[1]?.i ?? -1, n[2]?.i ?? -1], i * 4);
      B.set([n[3]?.i ?? -1, n[4]?.i ?? -1, n[5]?.i ?? -1, 0], i * 4);
    });
    this.tex.needsUpdate = true;
    this.at.forEach((a) => (a.needsUpdate = true));
    this.g.instanceCount = L.length;
    this.mesh.visible = !!L.length;
  }
}

// what is left of a film when it goes: a spray of drops, each one a tiny lens
export class Drops {
  constructor(u, n = 700) {
    this.n = n;
    this.i = 0;
    this.P = new Float32Array(n * 6);
    this.S = new Float32Array(n * 4);
    this.v = new Float32Array(n * 3);
    this.life = new Float32Array(n);
    const g = new T.InstancedBufferGeometry();
    g.setAttribute(
      'position',
      new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3),
    );
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.at = new T.InstancedBufferAttribute(this.S, 4);
    this.at.setUsage(T.DynamicDrawUsage);
    g.setAttribute('aP', this.at);
    this.av = new T.InstancedBufferAttribute(this.v, 3);
    this.av.setUsage(T.DynamicDrawUsage);
    g.setAttribute('aV', this.av);
    g.instanceCount = n;
    this.pull = 2600;
    this.mesh = new T.Mesh(
      g,
      new T.ShaderMaterial({
        side: T.DoubleSide,
        transparent: true,
        depthWrite: false,
        blending: T.CustomBlending,
        blendSrc: T.OneFactor,
        blendDst: T.OneMinusSrcAlphaFactor,
        uniforms: {},
        vertexShader:
          'attribute vec4 aP;attribute vec3 aV;varying vec2 v;varying float r;void main(){v=position.xy;r=aP.w;vec3 X=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),Y=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vec2 d=vec2(dot(aV,X),dot(aV,Y));float s=length(d);d=s>1.?d/s:vec2(0.,1.);float k=1.+min(2.2,s*.0009);vec2 q=d*position.y*k+vec2(d.y,-d.x)*position.x/sqrt(k);gl_Position=projectionMatrix*viewMatrix*vec4(aP.xyz+(X*q.x+Y*q.y)*aP.w,1.);}',
        fragmentShader:
          'varying vec2 v;varying float r;void main(){float d=dot(v,v);if(d>1.||r<.05)discard;float e=smoothstep(1.,.75,d);float rim=smoothstep(.15,1.,d);float hi=smoothstep(.34,.1,length(v-vec2(-.34,.42)));float lo=smoothstep(.55,.2,length(v-vec2(.2,-.5)))*.55;vec3 c=vec3(.03,.05,.07)*rim*.62+vec3(1.25)*hi+vec3(.85,.93,1.)*lo;gl_FragColor=vec4(c*e,clamp(rim*.62+hi+lo*.6,0.,1.)*e);}',
      }),
    );
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 7;
  }
  add(x, y, z, vx, vy, vz, r, life = 1.4) {
    const i = (this.i = (this.i + 1) % this.n);
    this.S.set([x, y, z, r], i * 4);
    this.v.set([vx, vy, vz], i * 3);
    this.life[i] = life;
  }
  step(dt, down, floor, splash) {
    const S = this.S,
      v = this.v,
      k = Math.exp(-dt * 1.1);
    let on = false;
    for (let i = 0; i < this.n; i++) {
      const o = i * 4;
      if (S[o + 3] <= 0) continue;
      on = true;
      const q = i * 3;
      v[q] *= k;
      v[q + 1] = v[q + 1] * k - this.pull * down * dt;
      v[q + 2] *= k;
      S[o] += v[q] * dt;
      S[o + 1] += v[q + 1] * dt;
      S[o + 2] += v[q + 2] * dt;
      this.life[i] -= dt;
      if (this.life[i] < 0.3) S[o + 3] *= Math.exp(-dt * 6);
      if (S[o + 1] < 1100 && down > 0 && S[o + 1] < floor(S[o], S[o + 2])) {
        splash?.(S[o], S[o + 2], S[o + 3], v[q + 1]);
        S[o + 3] = 0;
      }
      if (this.life[i] <= 0) S[o + 3] = 0;
    }
    this.mesh.visible = on;
    if (on) {
      this.at.needsUpdate = true;
      this.av.needsUpdate = true;
    }
  }
}
