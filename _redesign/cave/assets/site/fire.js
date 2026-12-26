/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A fire on the ground in front of the wall: burning wood, flames, sparks. Its light is in stone/light.js.
import * as T from './kit/three.min.js';
import { NOISE } from './stone/noise.js';
import { HEAD } from './stone/bake.js';

const own = { t: { value: 0 }, much: { value: 1 } };
const V =
  'out vec3 n,p;out vec2 q;void main(){n=mat3(modelMatrix)*normal;p=(modelMatrix*vec4(position,1.)).xyz-vec3(modelMatrix[3].xy*0.,0.);q=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}';
const stuff = (body, more = {}) =>
  new T.ShaderMaterial({
    glslVersion: '300 es',
    uniforms: own,
    vertexShader: V,
    fragmentShader: `${HEAD}in vec3 n,p;in vec2 q;out vec4 o;uniform float t,much;${NOISE}${body}`,
    ...more,
  });
// a split log, black where it has burnt, with embers in the cracks
const log = stuff(`void main(){
  float bark=fbm(q*vec2(9.,26.),0,81,3),crack=1.-smoothstep(.0,.07,abs(noise(q*vec2(12.,20.),0,82)));
  float hot=smoothstep(.9,.2,abs(q.y-.45)*2.4+bark*.6);
  float breath=.8+.2*sin(t*1.3+q.y*9.+bark*6.);
  vec3 c=vec3(.030,.022,.018)*(1.+bark);
  c+=vec3(1.,.27,.05)*(crack*.9+.12)*hot*breath*1.1;
  c+=vec3(1.,.5,.2)*max(n.y,0.)*.05;
  o=vec4(c*much,1.);}`);
const wood = new T.CylinderGeometry(0.016, 0.021, 0.3, 11, 6);
const flames = new T.Mesh(
  new T.PlaneGeometry(0.62, 0.62).translate(0, 0.25, 0),
  stuff(
    `void main(){
  vec2 a=vec2((q.x-.5)*2.,q.y*1.12-.06);float up=max(a.y,0.);
  // the air is drawn in at the foot and swings as it climbs
  a.x=a.x*(1.+up*.55)+noise(vec2(a.x*1.4+3.,up*1.5-t*1.2),0,83)*.40*up+noise(vec2(a.x*4.,up*3.4-t*2.4),0,84)*.16*up;
  float side=max(1.-pow(abs(a.x)*1.25,2.),0.);
  // several tongues, each of its own height, coming and going
  float tall=side*(.50+.62*noise(vec2(a.x*3.1,t*.75),0,85)+.34*noise(vec2(a.x*7.,t*1.7),0,87));
  float lick=noise(vec2(a.x*5.,up*2.6-t*2.3),0,86)*.42+noise(vec2(a.x*11.,up*6.-t*4.),0,88)*.16;
  float f=(tall-up)/max(tall,.06)+lick*(.25+up*.9);f*=smoothstep(.0,.16,tall);
  float heat=smoothstep(.0,.95,f);
  vec3 c=vec3(1.,.17,.02)*smoothstep(.0,.30,heat)*.75+vec3(1.,.42,.07)*smoothstep(.18,.62,heat)*1.35+vec3(1.,.74,.32)*smoothstep(.55,1.,heat)*(1.6-.7*smoothstep(.12,.0,up));
  c*=smoothstep(-.02,.10,a.y-.10*(1.-side)-.03*noise(vec2(a.x*9.,t),0,89))*(1.-smoothstep(.75,1.02,q.y));
  o=vec4(c*much,1.);}`,
    { transparent: true, depthWrite: false, blending: T.AdditiveBlending },
  ),
);
const SPARKS = 26;
const at = new Float32Array(SPARKS * 3).map((_, i) => (i * 0.618) % 1);
const dots = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(at, 3));
const sparks = new T.Points(
  dots,
  new T.ShaderMaterial({
    glslVersion: '300 es',
    uniforms: own,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `uniform float t;out float a;void main(){float k=fract(position.x*7.+t*(.14+.16*position.y)),s=position.z*6.28;
    vec3 v=vec3((position.y-.5)*.22+sin(k*5.+s)*.07*k+(position.z-.5)*k*.35,.05+k*1.05,(position.z-.5)*.1);
    a=smoothstep(0.,.05,k)*pow(1.-k,1.4);gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);gl_PointSize=(2.2+2.6*position.y)*(1.-k*.5);}`,
    fragmentShader: `${HEAD}in float a;out vec4 o;uniform float much;void main(){float d=length(gl_PointCoord-.5)*2.;o=vec4(vec3(1.,.45,.12)*smoothstep(1.,.2,d)*a*3.*much,1.);}`,
  }),
);
// ash and small coals in a ring of stones
const ash = new T.Mesh(
  new T.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2),
  stuff(`void main(){
  float g=noise(p.xz*190.,0,107)*.5+noise(p.xz*70.,0,108)*.6;
  float coal=smoothstep(.18,.5,noise(p.xz*120.,0,109))*smoothstep(.6,.95,q.y);
  vec3 c=vec3(.15,.125,.105)*(.55+.5*g)*max(n.y,.15)*vec3(1.,.6,.34)*1.5;
  c+=vec3(1.,.26,.05)*coal*(.7+.3*sin(t*1.7+q.x*40.))*1.3;
  o=vec4(c*much,1.);}`),
);
ash.scale.set(0.2, 0.035, 0.12);
const stones = [-1, -0.62, -0.2, 0.24, 0.66, 1].map((k, i) => {
  const m = new T.Mesh(
    new T.IcosahedronGeometry(0.036, 3),
    stuff(`void main(){vec3 b=vec3(noise(p.xy*60.,0,110),noise(p.yz*60.,0,111),noise(p.zx*60.,0,112));
    vec3 m=normalize(n+b*.6);float hot=max(-m.z*.6+m.y*.7,0.);vec3 c=vec3(.40,.31,.22)*(.7+.5*b.x);
    o=vec4(c*(vec3(1.,.5,.2)*hot*1.1+vec3(.03,.018,.01))*much,1.);}`),
  );
  m.scale.set(1.1 + (i % 3) * 0.22, 0.72 + (i % 2) * 0.2, 0.9);
  m.position.set(Math.sin(k * 1.35) * 0.215, 0.002, Math.cos(k * 1.35) * 0.13);
  m.rotation.set(i, i * 2, 0.2);
  return m;
});
export const fire = new T.Group().add(ash, ...stones);
for (const [x, z, turn, tilt, lift] of [
  [-0.05, 0.02, 0.4, 1.35, 0.012],
  [0.06, 0, -0.5, 1.75, 0.02],
  [0, -0.02, 1.5, 1.42, 0.045],
  [0.02, 0.05, -1.2, 1.7, 0.01],
]) {
  const m = new T.Mesh(wood, log);
  m.rotation.set(0, turn, tilt);
  m.position.set(x, lift, z);
  fire.add(m);
}
fire.add(flames, sparks);
fire.traverse((m) => (m.frustumCulled = false));
flames.renderOrder = sparks.renderOrder = 8;
export function burn(t, much) {
  own.t.value = t;
  own.much.value = much;
  fire.visible = much > 0.01;
}
