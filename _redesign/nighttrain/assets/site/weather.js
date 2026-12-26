/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Five kinds of weather, each small enough to stand under one hole in a station roof: rain, snow, fog, leaves on the wind, and the moon.
import * as T from './kit/three.min.js';
import { GLSL } from './kit/look.js';
import { rng } from './kit/shape.js';

const KINDS = ['rain', 'snow', 'fog', 'leaves', 'moon'];
export const kindOf = (i) => KINDS[i % KINDS.length];
const HIGH = 4.1;

/* a column of falling things: every one is a small flat piece that turns towards you */
function falling(kind, { count, wide, seed }) {
  const r = rng(seed);
  const a = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) a.set([(r() - 0.5) * wide[0], r(), (r() - 0.5) * wide[1], r()], i * 4);
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('a', new T.InstancedBufferAttribute(a, 4));
  g.instanceCount = count;
  const way = {
    rain: 'float y=1.-fract(a.y+uT*(1.55+.3*a.w));p=vec3(a.x+.05*y,y*HIGH,a.z);s=vec2(max(.0013,.0009*-(viewMatrix*modelMatrix*vec4(p,1.)).z),.14+.08*a.w);turn=.02;',
    snow: 'float t=uT*(.10+.05*a.w),y=1.-fract(a.y+t);p=vec3(a.x+.16*sin(t*9.+a.w*30.)+.05*sin(t*31.+a.w*9.),y*HIGH,a.z+.14*cos(t*8.+a.w*50.));s=vec2(.006+.009*a.w*a.w);turn=a.w*6.;',
    leaves:
      'float t=uT*(.09+.04*a.w),y=1.-fract(a.y+t);float w=t*17.+a.w*30.;p=vec3(a.x*.8+.45*sin(w*.7),y*HIGH,a.z+.35*cos(w*.6));s=vec2(.035,.021*(.3+.7*abs(sin(w*2.3))));turn=w*1.3;',
  }[kind];
  const look = {
    rain: 'float e=clamp(1.-abs(vQ.x),0.,1.),f=smoothstep(1.,-.3,vQ.y);gl_FragColor=vec4(uC*e*f*.34,1.);',
    snow: 'float d=length(vQ);gl_FragColor=vec4(uC*smoothstep(1.,.2,d)*(.55+.6*vK),1.);',
    leaves:
      'vec2 q=vQ;float d=abs(q.y)-.9*(1.-q.x*q.x);if(d>0.)discard;gl_FragColor=vec4(uC*mix(vec3(.75,.20,.04),vec3(.72,.42,.06),vK)*(.5+.5*vK),1.);',
  }[kind];
  return new T.Mesh(
    g,
    new T.ShaderMaterial({
      transparent: kind !== 'leaves',
      depthWrite: kind === 'leaves',
      side: T.DoubleSide,
      blending: kind === 'leaves' ? T.NormalBlending : T.AdditiveBlending,
      uniforms: { uT: { value: 0 }, uC: { value: new T.Vector3(1, 0.86, 0.64) } },
      vertexShader: `attribute vec4 a;uniform float uT;varying vec2 vQ;varying float vK;const float HIGH=${HIGH.toFixed(1)};void main(){vQ=position.xy;vK=a.w;vec3 p;vec2 s;float turn;${way}float c=cos(turn),n=sin(turn);vec4 e=viewMatrix*modelMatrix*vec4(p,1.);e.xy+=mat2(c,n,-n,c)*(position.xy*s);gl_Position=projectionMatrix*e;}`,
      fragmentShader: `uniform vec3 uC;varying vec2 vQ;varying float vK;void main(){${look}}`,
    }),
  );
}
/* air you can see: mist that hangs, or the moon coming through the hole. Soft sheets, one behind the other */
function air(kind, wide) {
  const group = new T.Group();
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    uniforms: {
      uT: { value: 0 },
      uC: { value: new T.Vector3(...(kind === 'moon' ? [0.5, 0.68, 1] : [0.86, 0.8, 0.7])) },
    },
    vertexShader:
      'varying vec2 vQ;varying float vZ;void main(){vQ=uv;vZ=modelMatrix[3].z;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',
    fragmentShader: `${GLSL.NOISE}uniform vec3 uC;uniform float uT;varying vec2 vQ;varying float vZ;float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}float sf(vec2 p){return sn(p)*.55+sn(p*2.1+3.)*.3+sn(p*4.3)*.15;}
void main(){vec2 q=vQ;float a;${
      kind === 'moon'
        ? 'float x=q.x-.5+(1.-q.y)*.16;a=smoothstep(.30,.16,abs(x))*(.55+.45*q.y)*(.75+.25*sf(vec2(q.x*9.+vZ,q.y*2.-uT*.05)));a*=smoothstep(0.,.05,q.y)*.055;'
        : 'float n=sf(vec2(q.x*3.+vZ*3.+uT*.05,q.y*4.-uT*.02));float side=smoothstep(.5,.0,abs(q.x-.5));a=smoothstep(.25,.95,n)*side*side*smoothstep(0.,.30,q.y)*(1.-q.y)*.20;'
    }gl_FragColor=vec4(uC*a,1.);}`,
  });
  for (let i = 0; i < 4; i++) {
    const s = new T.Mesh(new T.PlaneGeometry(wide[0] * (kind === 'moon' ? 1.5 : 1.7), HIGH), m);
    s.position.set(0, HIGH / 2, (i / 3 - 0.5) * wide[1]);
    group.add(s);
  }
  group.material = m;
  return group;
}

export class Weather {
  constructor(i, { small = false, wide = [2, 1.1] } = {}) {
    this.kind = kindOf(i);
    const k = small ? 0.6 : 1;
    this.group = new T.Group();
    const falls = { rain: 420, snow: 340, leaves: 34 }[this.kind];
    if (falls) this.group.add(falling(this.kind, { count: Math.round(falls * k), wide, seed: 31 + i }));
    else this.group.add(air(this.kind, wide));
    if (this.kind === 'rain') this.group.add(this.splash(wide, small ? 60 : 110));
    this.group.traverse((o) => (o.frustumCulled = o.castShadow = false));
    this.group.traverse((o) => (o.renderOrder = 6));
  }
  /* where the rain lands: rings that open and go */
  splash(wide, count) {
    const r = rng(77);
    const a = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) a.set([(r() - 0.5) * wide[0], 0, (r() - 0.5) * wide[1], r()], i * 4);
    const g = new T.InstancedBufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 1, 1, 0, 1, 1, 0, -1, -1, 0, -1], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('a', new T.InstancedBufferAttribute(a, 4));
    g.instanceCount = count;
    return new T.Mesh(
      g,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        uniforms: { uT: { value: 0 }, uC: { value: new T.Vector3(1, 0.86, 0.64) } },
        vertexShader:
          'attribute vec4 a;uniform float uT;varying vec2 vQ;varying float vL;void main(){vQ=position.xz;vL=fract(uT*1.6+a.w);vec2 j=vec2(sin(floor(uT*1.6+a.w)*12.9+a.w*70.),sin(floor(uT*1.6+a.w)*7.3+a.w*90.))*.12;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(vec3(a.x+j.x,.006,a.z+j.y)+position*(.012+.075*vL),1.);}',
        fragmentShader:
          'uniform vec3 uC;varying vec2 vQ;varying float vL;void main(){float d=length(vQ);float a=smoothstep(.22,.05,abs(d-.78))*(1.-vL)*(1.-vL);gl_FragColor=vec4(uC*a*.42,1.);}',
      }),
    );
  }
  step(dt) {
    this.group.traverse(
      (o) => o.material?.uniforms?.uT && (o.isMesh || o.isGroup) && (this.seen ??= new Set()).add(o.material),
    );
    this.time = (this.time ?? 0) + dt;
    for (const m of this.seen) m.uniforms.uT.value = this.time;
  }
}
