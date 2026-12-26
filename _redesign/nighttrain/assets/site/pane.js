/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Wet window glass for the carriages seen in the round: what little of the room it gives back, and fine rain on the outside that takes light from whatever is behind it.
import * as T from './kit/three.min.js';
import { GLSL } from './kit/look.js';

/* lamps: up to four [x, y, z] on the inside that the glass shows a soft picture of. wet: how much rain there is on it */
export function pane({
  lamps = [],
  tint = [1, 0.62, 0.3],
  wet = 0.6,
  cold = [0.02, 0.026, 0.036],
  normal = [0, 0, 1],
} = {}) {
  const list = Array.from(
    { length: 4 },
    (_, i) => new T.Vector4(...(lamps[i] ?? [0, 0, 0]), lamps[i] ? 1 : 0),
  );
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: {
      uLamps: { value: list },
      uTint: { value: new T.Vector3(...tint) },
      uCold: { value: new T.Vector3(...cold) },
      uFace: { value: new T.Vector3(...normal) },
      uWet: { value: wet },
      uOn: { value: 1 },
    },
    vertexShader:
      'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `${GLSL.NOISE}varying vec3 vW;uniform vec4 uLamps[4];uniform vec3 uTint,uCold,uFace;uniform float uWet,uOn;
vec4 drops(vec2 p,float n){vec2 q=p*n,c=floor(q);vec4 o=vec4(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=c+vec2(i,j);vec3 r=h23(g+n);if(r.z>uWet)continue;vec2 d=(q-g-.2-.6*r.xy)*vec2(.8+.4*r.x,1.);float R=.12+.26*r.z*r.z/(uWet*uWet);float l=length(d)/R;if(l<1.)o=vec4(d/R,1.-l*l,1.);}return o;}
void main(){vec3 V=normalize(vW-cameraPosition);vec2 m=abs(uFace.z)>.5?vW.xy:vW.zy;vec3 c=vec3(0.);float a=0.;
vec3 R=reflect(V,uFace);float f=.05+.95*pow(1.-abs(dot(V,uFace)),5.);
for(int i=0;i<4;i++){vec3 l=uLamps[i].xyz-vW;float k=max(dot(R,normalize(l)),0.);c+=uLamps[i].w*uTint*(pow(k,2600.)*9.+pow(k,240.)*.35+pow(k,20.)*.05)*f*uOn;}
c+=uTint*.010*uOn*f*4.;a+=f*.35;
float px=length(fwidth(m));for(int s=0;s<2;s++){float n=s==0?95.:210.;vec4 d=drops(m*vec2(1.,1.)+float(s)*3.7,n);float see=d.w*smoothstep(1.1,.35,px*n);
vec3 light=uCold*(.5+1.9*smoothstep(-.6,.9,-d.y))+uTint*uOn*.05*smoothstep(.3,.95,d.y);c+=light*see*(.35+.65*d.z);a=mix(a,.62,see*.75);}
gl_FragColor=vec4(c,a);}`,
    blending: T.CustomBlending,
    blendEquation: T.AddEquation,
    blendSrc: T.OneFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
  });
}
