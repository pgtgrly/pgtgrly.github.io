/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is not wax: paper, brass and iron, and flat coloured things. All of it lit by the same flames.
import * as T from './kit/three.min.js';
import { material } from './light.js';

const PAPER = `uniform vec3 uTint;uniform vec4 uSeal;uniform float uInk;
void main(){vec3 p=vP,v=normalize(cameraPosition-p),n=normalize(vN);if(!gl_FrontFacing)n=-n;
 vec3 e=vec3(lump2(p*38.),lump2(p*38.+9.),lump2(p*38.+21.))-.5;float lay=sin(p.x*150.+lump(p*3.)*2.);n=normalize(n+e*.16+vec3(lay*.012,0.,0.));
 float old=lump2(p*1.7+3.),spot=smoothstep(.70,.86,lump2(p*5.3+40.));
 vec3 c=uTint*(.80+.28*old)*mix(vec3(1.),vec3(.80,.66,.45),spot*.35);c*=.94+.12*lump(p*vec3(60.,60.,9.));
 vec3 o=c*(lit(p,n,.22)*1.25+day(n,.3)*1.4);
 // what lies on it throws a little shade
 float d=length(p.xz-uSeal.xy);o*=1.-.55*uSeal.w*smoothstep(uSeal.z*1.5,uSeal.z*.9,d);
 gl_FragColor=vec4(o,1.);}`;
export const paper = (tint = [0.86, 0.72, 0.5]) =>
  material(PAPER, {
    uniforms: {
      uTint: { value: new T.Vector3(...tint) },
      uSeal: { value: new T.Vector4(0, 0, 0.1, 0) },
      uInk: { value: 0 },
    },
    side: T.DoubleSide,
  });

const METAL = `uniform vec3 uTint;uniform float uRough;
void main(){vec3 p=vP,v=normalize(cameraPosition-p),n=normalize(vN);if(!gl_FrontFacing)n=-n;
 vec3 e=vec3(lump(p*24.),lump(p*24.+9.),lump(p*24.+21.))-.5;n=normalize(n+e*.05);float worn=lump2(p*9.);
 vec3 r=reflect(-v,n);float room=.03+.10*smoothstep(-.4,.8,r.y)+.16*pow(max(dot(r,normalize(uDayAt)),0.),6.);
 vec3 o=uTint*(gleam(p,n,v,uRough+.18*worn,.75)*1.5+gleam(p,n,v,.55,.7)*.7+lit(p,n,.1)*.20+FIRE*room*.5+uDay*(.5+.5*r.y)*1.6);
 o*=.55+.45*worn;gl_FragColor=vec4(o,1.);}`;
export const metal = (tint = [0.86, 0.55, 0.2], rough = 0.24) =>
  material(METAL, { uniforms: { uTint: { value: new T.Vector3(...tint) }, uRough: { value: rough } } });

const PLAIN = `uniform vec3 uTint;uniform float uRough;
void main(){vec3 p=vP,v=normalize(cameraPosition-p),n=normalize(vN);if(!gl_FrontFacing)n=-n;float g=lump2(p*vec3(14.,3.,14.));vec3 c=uTint*(.7+.6*g);
 gl_FragColor=vec4(c*(lit(p,n,.12)+day(n,.2)*1.5)+gleam(p,n,v,uRough,.04)*.7,1.);}`;
export const plain = (tint, rough = 0.5) =>
  material(PLAIN, { uniforms: { uTint: { value: new T.Vector3(...tint) }, uRough: { value: rough } } });

// turned on a lathe: [[radius, height], …]
export const turned = (list, n = 40) =>
  new T.LatheGeometry(
    list.map(([x, y]) => new T.Vector2(x, y)),
    n,
  );
// a dish with a ring to hold it by, for a candle
export function dish(r) {
  const g = new T.Group();
  const m = metal();
  const plate = new T.Mesh(
    turned([
      [0, 0.02],
      [r * 0.95, 0.02],
      [r * 1.3, 0.05],
      [r * 1.62, 0.15],
      [r * 1.7, 0.155],
      [r * 1.72, 0.13],
      [r * 1.4, 0.015],
      [r * 1.2, 0],
      [0, 0],
    ]),
    m,
  );
  const ring = new T.Mesh(new T.TorusGeometry(r * 0.42, r * 0.09, 10, 28), m);
  ring.position.set(r * 1.98, 0.12, 0);
  ring.rotation.x = 1.2;
  g.add(plate, ring);
  return g;
}
