/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The only light there is: a hollowed stone full of fat, with a wick of twisted moss in it.
import * as T from './kit/three.min.js';
import { NOISE } from './stone/noise.js';
import { HEAD } from './stone/bake.js';

const V = `out vec3 n,p;out vec2 q;void main(){n=normal;p=position;q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const F = `${HEAD}in vec3 n,p;in vec2 q;out vec4 o;uniform float t,sway,fire;${NOISE}`;
const own = { t: { value: 0 }, sway: { value: 0 }, fire: { value: 1 } };
const stuff = (body, more = {}) =>
  new T.ShaderMaterial({
    glslVersion: '300 es',
    uniforms: own,
    vertexShader: V,
    fragmentShader: F + body,
    ...more,
  });
const lathe = (pts, n = 56) =>
  new T.LatheGeometry(
    pts.map((p) => new T.Vector2(...p)),
    n,
  );

// a pebble someone hollowed out: no two sides of it are the same
const bowlShape = lathe([
  [0, -0.034],
  [0.022, -0.034],
  [0.042, -0.026],
  [0.056, -0.01],
  [0.0605, 0.004],
  [0.058, 0.0105],
  [0.052, 0.012],
  [0.047, 0.008],
  [0.044, 0.001],
  [0.03, -0.006],
]);
const bowl = new T.Mesh(
  bowlShape,
  stuff(`void main(){
  vec3 l=vec3(0.,.052,0.)-p;float d=length(l);l/=d;
  vec3 b=vec3(noise(p.xy*120.+p.z*70.,0,1),noise(p.zy*120.,0,2),noise(p.xz*120.,0,5));
  vec3 m=normalize(n+.55*b);
  float rim=smoothstep(.002,.011,p.y),inside=smoothstep(.0535,.050,length(p.xz))*smoothstep(-.002,.004,p.y);
  float up=max(dot(m,l),0.)*mix(.35,1.,rim);
  vec3 c=vec3(.47,.36,.255)*(.62+.6*noise(p.xz*90.+p.y*40.,0,4)+.35*noise(p.xy*400.,0,6));
  // years of soot on the rim, and fat that ran over it
  float soot=smoothstep(.0,.35,noise(vec2(atan(p.z,p.x)*2.4,p.y*30.),0,8)+rim*.55-.25);
  c=mix(c,vec3(.035,.028,.024),soot*.9*smoothstep(-.012,.008,p.y));
  float ran=smoothstep(.22,.3,noise(vec2(atan(p.z,p.x)*3.2,1.),0,9)-max(-p.y-.004,0.)*7.);
  c=mix(c,vec3(.74,.55,.30),ran*.75);
  float back=.075+.10*max(-m.z,0.)+.05*max(m.y,0.);
  vec3 h=normalize(l+vec3(0.,.25,1.));float sp=pow(max(dot(m,h),0.),mix(18.,90.,ran))*mix(.12,1.,ran);
  o=vec4(fire*(c*vec3(1.,.56,.25)*(up*.0125/(d*d)+back)+vec3(1.,.6,.28)*sp*.0035/(d*d)),1.);}`),
);
bowl.scale.set(1.04, 1, 0.92);
// the fat: melted to oil round the wick, with a skin where it is still cool
const fat = new T.Mesh(
  new T.CircleGeometry(0.0475, 48).rotateX(-Math.PI / 2),
  stuff(`void main(){
  float r=length(p.xz)/.0475,a=atan(p.z,p.x);
  float edge=.62+.10*noise(vec2(a*1.6,2.),0,11)+.04*noise(vec2(a*5.,3.),0,12);
  float melt=smoothstep(edge+.05,edge-.05,r),skin=smoothstep(.0,.35,noise(p.xz*260.,0,13)+.18);
  vec3 l=vec3(0.,.044,0.)-p;float d=length(l);
  // light goes into it and comes out again further off
  vec3 deep=vec3(1.,.52,.14)*exp(-r*2.3)*1.5+vec3(.9,.42,.12)*.32;
  vec3 oil=deep*vec3(.95,.62,.30)*.95,cool=vec3(.86,.68,.42)*(deep*.75+.16)*(.8+.25*skin);
  vec3 c=mix(cool,oil,melt);
  float line=smoothstep(.05,.0,abs(r-edge));c+=vec3(1.,.72,.4)*line*.22;
  float lean=noise(p.xz*70.+t*.7,0,14)*.02*melt;
  float mirror=smoothstep(.020,.0,length(p.xz*vec2(1.,.55)-vec2(sway*.004+lean*.15,.012)));
  c+=vec3(1.,.74,.36)*mirror*melt*2.6;
  for(int k=0;k<3;k++){vec2 at=vec2(rnd(ivec2(k,1),5).x-.5,rnd(ivec2(k,2),5).x-.5)*.05;c*=1.-.7*smoothstep(.0022,.0010,length(p.xz-at));}
  o=vec4(fire*c*smoothstep(1.03,.93,r),1.);}`),
);
fat.position.y = 0.0045;
const wick = new T.Mesh(
  new T.CylinderGeometry(0.0021, 0.0032, 0.017, 7, 5).translate(0, 0.009, 0),
  stuff(`void main(){
  float hot=smoothstep(.009,.0175,p.y);vec3 c=vec3(.03,.022,.018)*(1.+noise(p.xy*900.,0,3));
  o=vec4(fire*(c+vec3(1.,.34,.06)*hot*(1.2+.8*noise(p.xy*700.+t*3.,0,4))),1.);}`),
);
wick.position.y = 0.004;
wick.rotation.z = -0.18;
const flame = new T.Mesh(
  new T.PlaneGeometry(0.17, 0.17),
  stuff(
    `void main(){vec2 p=vec2((q.x-.5)*2.2,q.y*2.2-.55);
  p.x-=sway*p.y*p.y*.3+noise(vec2(p.y*2.-t*2.4,1.),0,3)*.12*p.y;
  float w=.38*sqrt(max(p.y+.06,0.))*pow(max(1.-p.y/1.15,0.),.8),d=abs(p.x)/max(w,1e-3);
  float f=smoothstep(1.,.35,d)*smoothstep(-.05,.06,p.y),core=smoothstep(.75,.0,d)*smoothstep(1.,.1,p.y);
  // dark just over the wick, blue at the foot
  float seed=smoothstep(.16,.0,length((p-vec2(0.,.09))*vec2(1.6,.8)));
  vec3 c=vec3(1.,.42,.09)*f*3.+vec3(1.,.78,.38)*core*9.*(1.-seed*.75);
  c+=vec3(.10,.2,.55)*smoothstep(.14,.0,abs(p.y-.02))*smoothstep(.12,.0,abs(p.x))*.9;
  float r=length((q-vec2(.5,.45))*2.);c+=vec3(1.,.5,.17)*exp(-r*r*5.)*.35;
  o=vec4(fire*c*smoothstep(1.,.7,r)*smoothstep(0.,.1,q.y)*smoothstep(1.,.8,q.y),1.);}`,
    { transparent: true, depthWrite: false, blending: T.AdditiveBlending },
  ),
);
flame.renderOrder = 9;

export const lamp = new T.Group().add(bowl, fat, wick, flame);
lamp.traverse((m) => (m.frustumCulled = false));
export const light = new T.Vector3(); // where the light comes from
export const flicker = (t) => Math.sin(t * 7.1) * 0.5 + Math.sin(t * 11.7) * 0.3;
// x, y, z: where the lamp is held. strength: 1 when it is full, 0 when it has gone out
export function hold(x, y, z, t, strength, cam) {
  const sway = flicker(t);
  lamp.position.set(x, y, z);
  lamp.rotation.set(0.3, 0, sway * 0.02);
  flame.position.set(-0.003, 0.0835 - 0.02 * (1 - strength), 0);
  flame.scale.setScalar(0.35 + 0.65 * Math.sqrt(strength));
  flame.quaternion.copy(lamp.quaternion).invert().multiply(cam.quaternion);
  own.t.value = t;
  own.sway.value = sway;
  own.fire.value = Math.min(1, strength * 1.2) * (1 + 0.025 * Math.sin(t * 13));
  light.set(x + sway * 0.006, y + 0.085 + Math.sin(t * 9.3) * 0.003, z);
  lamp.visible = strength > 0.01;
}
