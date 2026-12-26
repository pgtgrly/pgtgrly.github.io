/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything in the hall that is not a domino, a wall or the floor: the furniture, the balloons, the big stones, and the two who set it all up.
// A thing is a list of triangles from a Pen, and one matrix that says where it is.
import { gl, Program, buffer, layout, place, halls } from './gpu.js';
import { LIGHT, GLEAM } from './hall/room.js';
import { Pen } from './hall/pen.js';
import { SHADE } from './tiles.js';

const WHERE = `layout(location=0) in vec3 aP; uniform mat4 uAll,uModel;`;
const HERE = place([0, 0, 0]);
let [seen, dark, hall] = [null, null, -1];

function programs() {
  hall = halls;
  seen = new Program(
    WHERE +
      `layout(location=1) in vec3 aN; layout(location=2) in vec4 aC; out vec3 vP,vN; out vec4 vC;
void main(){ vec4 p=uModel*vec4(aP,1.); vP=p.xyz; vN=mat3(uModel)*aN; vC=aC; gl_Position=uAll*p; }`,
    `in vec3 vP,vN; in vec4 vC; out vec4 o; uniform vec3 uEye; uniform float uPlain,uLamp;` +
      LIGHT +
      GLEAM +
      SHADE +
      `
void main(){ vec3 n=normalize(vN),v=vP-uEye; float far=length(v); v/=far; if(dot(n,v)>0.)n=-n; float a=.45+.55*smoothstep(0.,.5,vP.y); if(n.y<-.5)a*=.6;
  if(vC.w>=2.){ o=vec4(vC.rgb*(vC.w-1.9)*uLamp,uPlain>.5?1.:far); return; }
  float thin=max(vC.w-1.,0.),w=min(vC.w,1.),face=dot(n,SUN),open=sunny(vP); if(open>0.)open*=shade(vP,face>0.||thin==0.?n:-n,0.); float sun=max(face,0.)*open;
  vec3 d=vC.rgb*(daylight(vP,n)*a+SUNRAD*sun)/3.1416; d+=thin*vC.rgb*vC.rgb*(SUNRAD*open*(max(-face,0.)+.25)*.34+daylight(vP,-n)*.2);
  vec3 r=reflect(v,n); float F=.04+.96*pow(1.-clamp(dot(-v,n),0.,1.),5.); F*=w; float rough=.42-.33*w; vec3 h=normalize(SUN-v); float nh=max(dot(n,h),0.),q=rough*rough*.5+.0004;
  o=vec4(d*(1.-F)+(gleam(vP,r,rough)*a+SUNRAD*sun*q/(3.1416*pow(nh*nh*(q-1.)+1.,2.))*.25)*F,uPlain>.5?1.:far); }`,
  );
  dark = new Program(WHERE + `void main(){ gl_Position=uAll*uModel*vec4(aP,1.); }`, `void main(){}`);
}

export class Thing {
  /* draw(pen) makes it, or it is a finished pen */
  constructor(make) {
    if (hall !== halls) programs();
    const pen = make instanceof Pen ? make : new Pen();
    if (pen !== make) make(pen);
    this.n = pen.data.length / 10;
    const b = buffer(new Float32Array(pen.data));
    this.shape = layout([
      [0, b, 3, gl.FLOAT, false, 40, 0],
      [1, b, 3, gl.FLOAT, false, 40, 12],
      [2, b, 4, gl.FLOAT, false, 40, 24],
    ]);
    this.model = HERE;
  }
}
/* draw a list of them, with one set of values for all */
export function draw(list, values, shadow = false) {
  if (!list.length) return;
  const p = (shadow ? dark : seen).use({ uLamp: 1, ...values });
  for (const t of list) {
    gl.uniformMatrix4fv(p.places.uModel.at, false, t.model);
    gl.bindVertexArray(t.shape);
    gl.drawArrays(gl.TRIANGLES, 0, t.n);
  }
}
