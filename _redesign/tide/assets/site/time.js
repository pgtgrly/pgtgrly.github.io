/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Time, as a liquid. Each spot on the ground has an age. The tide sets it, and ripples push it on or pull it back.
// Ages: 0 ice, 1 meadow (now), 2 city by day, 3 city by night, 4 glass, 5 sea.
import * as T from './kit/three.min.js';
export const REST = [1, 2, 3, 0, 4, 5],
  MAP = { x: -84, z: -100, s: 168 };
// what grows when: every material reads these
export const WHEN = `uniform sampler2D uAge;uniform vec4 uMap;uniform float uT;uniform vec4 uOdd;vec4 when(vec2 p){return texture2D(uAge,clamp((p-uMap.xy)*uMap.zw,.003,.997));}
float eIce(float a){return smoothstep(.72,.3,a);}float eMead(float a){return smoothstep(.32,.72,a)*smoothstep(1.75,1.3,a);}float eCity(float a){return smoothstep(1.3,1.8,a)*smoothstep(3.72,3.35,a);}float eNight(float a){return smoothstep(2.3,2.7,a)*smoothstep(3.78,3.42,a);}float eGlass(float a){return smoothstep(3.35,3.75,a)*smoothstep(4.65,4.28,a);}float eSea(float a){return smoothstep(4.28,4.68,a);}
float day(float a){return mix(mix(mix(1.,.05,smoothstep(2.25,2.7,a)),.8,smoothstep(3.42,3.78,a)),.16,smoothstep(4.25,4.6,a));}
float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
// the river. It has run here in every age: a stream in the meadow, a canal in the city, a crack in the ice
float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}float bank(vec2 p){p+=vec2(sin(p.y*.11),cos(p.x*.09))*3.;return abs(p.y-20.-9.*sin(p.x*.045+1.2)-5.*sin(p.x*.11)-3.*rn(p*.07));}float river(vec2 p){return smoothstep(2.7,2.1,bank(p));}
`;
export class Time {
  constructor(look, n = 256, m = 512) {
    this.look = look;
    const RT = (s, o = {}) =>
      new T.WebGLRenderTarget(s, s, {
        type: T.HalfFloatType,
        depthBuffer: false,
        minFilter: T.LinearFilter,
        magFilter: T.LinearFilter,
        ...o,
      });
    this.a = RT(n);
    this.b = RT(n);
    this.out = RT(m);
    this.n = n;
    this.acc = 0;
    this.queue = [];
    this.uni = {
      uAge: { value: this.out.texture },
      uMap: { value: new T.Vector4(MAP.x, MAP.z, 1 / MAP.s, 1 / MAP.s) },
      uT: { value: 0 },
      uOdd: { value: new T.Vector4() },
    };
    // a wave on a pond, worked out properly: x is the height, y the height a moment ago
    this.wave = look.mat(
      `uniform sampler2D t;uniform vec4 uDrop;uniform float uPx,uKeep;void main(){vec2 p=vUv;vec2 a=texture2D(t,p).xy;float l=texture2D(t,p+vec2(uPx,0.)).x+texture2D(t,p-vec2(uPx,0.)).x+texture2D(t,p+vec2(0.,uPx)).x+texture2D(t,p-vec2(0.,uPx)).x-4.*a.x;vec2 e=min(p,1.-p);float shore=smoothstep(0.,.07,min(e.x,e.y));float h=(2.*a.x-a.y+.105*l)*mix(.93,uKeep,shore);vec2 d=p-uDrop.xy;float g=uDrop.w*exp(-dot(d,d)/(uDrop.z*uDrop.z));gl_FragColor=vec4(clamp(h+g,-2.,2.),clamp(a.x+g,-2.,2.),0.,1.);}`,
      {
        t: { value: null },
        uDrop: { value: new T.Vector4(0, 0, 1, 0) },
        uPx: { value: 1 / n },
        uKeep: { value: 0.9975 },
      },
    );
    // the tide comes in across the land; its edge is ragged, and foams
    this.mix = look.mat(
      `float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1)),f.x),f.y);}
uniform sampler2D t;uniform vec4 uTide,uOdd;uniform vec2 uWay;uniform float uT,uPx;void main(){vec2 p=vUv-.5;vec3 q=vec3(texture2D(t,vUv).x,texture2D(t,vUv+vec2(uPx,0.)).x,texture2D(t,vUv+vec2(0.,uPx)).x);float h=q.x,age=mix(uTide.x,uTide.y,step(1.,uTide.z)),foam=0.,lip=0.;
if(uTide.z>0.&&uTide.z<1.){float s=dot(p,uWay)*.86+.5+(n2(p*7.)-.5)*.13+(n2(p*19.+uT*.12)-.5)*.045+(n2(p*50.-uT*.2)-.5)*.014,f=uTide.z*1.36-.18,d=(f-s);float k=smoothstep(-.03,.03,d);age=mix(uTide.x,uTide.y,k);foam=exp(-pow(d/.006,2.))+.5*exp(-pow((d-.022)/.008,2.))*n2(p*90.+uT*.4);lip=exp(-pow(d/.03,2.));}
float r=sign(h)*pow(abs(h),.62)*2.75;age+=r*(1.-.6*lip);if(uOdd.x>0.){vec2 c=floor(vUv*26.);age=mix(age,floor(hh(c+floor(uT*.4)*7.)*6.),uOdd.x*step(hh(c+3.),uOdd.x));}
float g=length(q.yz-q.x)/uPx;foam=max(foam,smoothstep(4.5,13.,g)*.55);gl_FragColor=vec4(clamp(age,0.,5.),foam,h+lip*.5,lip);}`,
      {
        t: { value: null },
        uTide: { value: new T.Vector4(1, 1, 0, 0) },
        uWay: { value: new T.Vector2(0, 1) },
        uT: this.uni.uT,
        uOdd: this.uni.uOdd,
        uPx: { value: 1 / n },
      },
    );
    for (const r of [this.a, this.b]) {
      look.r.setRenderTarget(r);
      look.r.setClearColor(0, 1);
      look.r.clear();
    }
    look.r.setRenderTarget(null);
    this.buf = new Uint16Array(4);
  }
  uv(x, z) {
    return [(x - MAP.x) / MAP.s, (z - MAP.z) / MAP.s];
  }
  drop(x, z, amp = 0.95, r = 6.5) {
    this.queue.push([...this.uv(x, z), r / MAP.s, amp]);
    if (this.queue.length > 24) this.queue.shift();
  }
  step(dt) {
    this.acc = Math.min(this.acc + dt, 0.07);
    const U = this.wave.uniforms;
    while (this.acc > 1 / 62) {
      this.acc -= 1 / 60;
      const d = this.queue.shift();
      d ? U.uDrop.value.set(...d) : U.uDrop.value.setW(0);
      U.t.value = this.a.texture;
      this.look.blit(this.wave, this.b);
      [this.a, this.b] = [this.b, this.a];
    }
  }
  // u is where the page is: between two stops the tide is part of the way in
  set(u, ways) {
    const k = Math.max(0, Math.min(REST.length - 1, Math.floor(u))),
      n = Math.min(k + 1, REST.length - 1),
      f = Math.max(0, Math.min(1, (u - k - 0.16) / 0.68)),
      M = this.mix.uniforms,
      w = ways[Math.min(k, ways.length - 1)];
    M.uTide.value.set(REST[k], REST[n], f, 0);
    M.uWay.value.set(w[0], w[1]);
    M.t.value = this.a.texture;
    this.look.blit(this.mix, this.out);
    this.look.r.setRenderTarget(null);
  }
  // the age at one place, a moment late
  async read(x, z) {
    const [u, v] = this.uv(x, z);
    if (u < 0 || v < 0 || u > 1 || v > 1 || this.busy) return null;
    this.busy = true;
    try {
      await this.look.r.readRenderTargetPixelsAsync(
        this.out,
        Math.floor(u * 512),
        Math.floor(v * 512),
        1,
        1,
        this.buf,
      );
      return half(this.buf[0]);
    } catch {
      return null;
    } finally {
      this.busy = false;
    }
  }
}
const half = (h) => {
  const e = (h >> 10) & 31,
    m = h & 1023;
  return (h & 32768 ? -1 : 1) * (e ? 2 ** (e - 15) * (1 + m / 1024) : (2 ** -14 * m) / 1024);
};
// an age as a year. Now is this year; the rest is a story
const YEARS = [-21000, 0, 2600, 9400, 162000, 3100000];
export function year(a) {
  const now = new Date().getFullYear(),
    Y = [...YEARS];
  Y[1] = now;
  const i = Math.min(4, Math.max(0, Math.floor(a))),
    f = a - i,
    y = i === 0 ? Y[0] + (Y[1] - Y[0]) * f : Y[i] * (Y[i + 1] / Y[i]) ** f;
  const r = Math.abs(y) > 12000 ? Math.round(y / 100) * 100 : Math.round(y);
  return r < 0
    ? `${(-r).toLocaleString('en-GB')} BC`
    : Math.abs(r) < 10000
      ? String(r)
      : r.toLocaleString('en-GB');
}
