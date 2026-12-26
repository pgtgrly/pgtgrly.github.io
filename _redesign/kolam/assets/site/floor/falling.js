/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Flour on its way down, dust in the light, and smoke. Nobody is seen holding it.
import { sound } from '../voice.js';
import { T, TAU } from './things.js';
import { time, scene, view, air, puff } from '../stage.js';
import { now } from '../hours.js';
import { live } from '../live.js';
import { LAMPS } from './floor.js';
import { line } from '../line/line.js';
import { hand } from '../stops/hand.js';
import { clamp, still } from '../page.js';
import { tipOf } from './lamps.js';

/* flour falling to where the line has got to. Nobody is seen holding it */
export const fall = (() => {
  const g = new T.PlaneGeometry(1, 1).translate(0, 0.46, 0),
    m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: T.DoubleSide,
      premultipliedAlpha: true,
      uniforms: {
        uT: time,
        uK: { value: 0 },
        uL: { value: new T.Vector3(1, 0.8, 0.6) },
        uSize: { value: new T.Vector4(0.2, 0.5, 0, 1) },
        uAt: { value: new T.Vector3() },
      },
      vertexShader:
        'varying vec2 vM;uniform vec4 uSize;uniform vec3 uAt;void main(){vM=position.xy*uSize.xy;vec3 r=vec3(cos(uSize.z),0.,-sin(uSize.z));gl_Position=projectionMatrix*viewMatrix*vec4(uAt+vec3(0.,vM.y,0.)+r*vM.x,1.);}',
      fragmentShader: `varying vec2 vM;uniform float uT,uK;uniform vec3 uL;uniform vec4 uSize;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1)),f.x),f.y);}
void main(){float S=uSize.w,y=vM.y/S,x=vM.x/S+(sin(uT*2.3+y*7.)*.4+sin(uT*5.7+y*19.)*.2)*.012*y;float drop=sqrt(max(.62-y,0.)),v=drop*3.2-uT*2.6;
/* the thread itself, in clots and streaks, breaking up as it falls and spreading where it lands */
float hw=.0036+.0030*n(vec2(1.,v*9.))+.0045*smoothstep(.10,.0,y)+.012*exp(-max(y,0.)*95.),e=abs(x)/hw,st=n(vec2(x*520.,v*11.))*.55+n(vec2(x*1300.,v*31.))*.45;float a=smoothstep(1.,.25,e)*(.35+.9*smoothstep(.25,.7,st+.25*(1.-e)));
/* grains that left it, each a spark while it is in the light */
float g=0.;for(int i=0;i<2;i++){float s=.0034+float(i)*.0023;vec2 q=vec2(x/s,v*(.115/s)+float(i)*7.),c=floor(q);float r=h(c+float(i)*31.),far=exp(-abs(x)/(.009+.028*exp(-y*16.)));if(r<far*.62){vec2 o=fract(q)-.2-.6*vec2(h(c+3.),h(c+9.));g+=smoothstep(.26,.05,length(o*vec2(1.,.55)))*(.4+.6*h(c+17.));}}
/* and the dust, that hangs where the light is */
float w=.020+.050*exp(-max(y,0.)*13.),d=exp(-x*x/(w*w))*(.30+.95*n(vec2(x*26.+uT*.21,y*19.-uT*.35))*n(vec2(x*61.-uT*.3,y*47.-uT*.6)+5.)*2.)*(.18+.82*exp(-y*7.));
/* where it meets the stone it is a small heap seen from above, not an edge */
float up=smoothstep(.56,.12,y)*exp(-y*2.2),foot=smoothstep(1.,.35,length(vec2(x/(.018+w*.8),min(y,0.)/.030)));a*=smoothstep(-.004,.002,y);g*=smoothstep(-.014,.004,y);gl_FragColor=vec4(uL*(a*.62+g*.72+d*foot*.30)*up,min(1.,a*.70+g*.4+d*foot*.10)*up)*uK;}`,
    }),
    o = new T.Mesh(g, m);
  o.frustumCulled = false;
  o.renderOrder = 6;
  scene.add(o);
  o.u = m.uniforms;
  return o;
})();
const glowAt = (x, y, z) => {
  const c = [
    now.amb[0] * 1.6 + now.sun[0] * 0.5,
    now.amb[1] * 1.6 + now.sun[1] * 0.5,
    now.amb[2] * 1.6 + now.sun[2] * 0.5,
  ];
  for (const l of (live.lights || []).slice(0, LAMPS)) {
    const k = (l[3] / ((l[0] - x) ** 2 + (l[1] - y) ** 2 + (l[2] - z) ** 2 + 0.018)) * 0.8;
    c[0] += k;
    c[1] += k * 0.56;
    c[2] += k * 0.2;
  }
  return c;
};
export function pouring(dt) {
  const u = fall.u,
    on = line.pouring || hand.on;
  u.uK.value += ((on ? 1 : 0) - u.uK.value) * Math.min(1, dt * (on ? 9 : 5));
  fall.visible = u.uK.value > 0.01;
  if (!fall.visible) return;
  const [x, z] = hand.on ? [hand.x, hand.z] : line.tip,
    s = clamp(view.w / 0.9, 0.7, 2.6);
  u.uAt.value.set(x, 0.003, z);
  u.uSize.value.set(0.26 * s, 0.6 * s, view.turn, s);
  u.uL.value.set(...glowAt(x, 0.06, z).map((v, i) => v * 0.55 + [0.5, 0.4, 0.26][i] * view.low));
  const n = still ? 0 : 5;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU,
      v = 0.04 + Math.random() * 0.16;
    air.add(
      time.value,
      0.1 + Math.random() * 0.12,
      x,
      0.003,
      z,
      Math.cos(a) * v,
      0.15 + Math.random() * 0.35,
      Math.sin(a) * v,
      1,
      0.97,
      0.9,
    );
  }
  if (Math.random() < dt * 14)
    puff.add(
      time.value,
      0.9 + Math.random() * 0.6,
      x,
      0.012,
      z,
      (Math.random() - 0.5) * 0.08,
      0.05 + Math.random() * 0.05,
      (Math.random() - 0.5) * 0.08 - 0.02,
      0.8,
      0.76,
      0.7,
      0,
    );
}
// flour dust that hangs in the light of the lamps
export function dust(dt) {
  if (still || live.morning > 0.8) return;
  const L = live.lights || [];
  if (!L.length || Math.random() > dt * (26 + 60 * view.low)) return;
  const l = L[(Math.random() * Math.min(4, L.length)) | 0],
    a = Math.random() * TAU,
    d = 0.03 + Math.random() * 0.16;
  if (l[3] < 0.02) return;
  const k = Math.min(2.4, 0.05 / (d * d + 0.012));
  air.add(
    time.value,
    1.6 + Math.random() * 1.6,
    l[0] + Math.cos(a) * d,
    0.02 + Math.random() * 0.13,
    l[2] + Math.sin(a) * d,
    (Math.random() - 0.5) * 0.03,
    0.012 + Math.random() * 0.03,
    (Math.random() - 0.5) * 0.03,
    k,
    k * 0.66,
    k * 0.34,
    0,
  );
}
// water thrown on the floor
export function splash(x, z, r) {
  const t = time.value;
  for (let i = 0; i < 260; i++) {
    const a = Math.random() * TAU;
    const q = Math.sqrt(Math.random()) * r;
    const v = 0.25 + Math.random() * 0.6;
    air.add(
      t,
      0.5,
      x + Math.cos(a) * q,
      0.01,
      z + Math.sin(a) * q,
      Math.cos(a) * v * 0.5,
      0.6 + Math.random() * 0.8,
      Math.sin(a) * v * 0.5,
      0.55,
      0.65,
      0.75,
    );
  }
  sound.play('splash');
}
export function smoke(l) {
  const t = tipOf(l);
  for (let i = 0; i < 14; i++)
    puff.add(
      time.value + i * 0.05,
      1.5,
      t[0],
      t[1] + 0.02,
      t[2],
      (Math.random() - 0.5) * 0.05,
      0.16 + Math.random() * 0.08,
      (Math.random() - 0.5) * 0.04 - 0.02,
      0.5,
      0.5,
      0.55,
      0,
    );
}
