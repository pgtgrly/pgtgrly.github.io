/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the graphics card runs for the things and for what stands about in the hall: one program for the picture, one for the floor's mirror, one for the shadow.
import * as T from './kit/three.min.js';
import { LIGHT } from './light.js';

const TURN = 'vec3 turn(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}';
const vertex = (
  m,
) => `${TURN}attribute vec3 color,aM;attribute vec4 iP,iQ,iC;attribute vec3 iD;varying vec3 vW,vN,vA,vD;varying vec4 vC;varying vec4 vL;
#ifdef PAINTED
attribute vec4 iT,iTq;uniform vec4 uTE;uniform vec3 uTF;varying vec4 vT;varying float vF;
#endif
void main(){
#ifdef PAINTED
vT=vec4(0.);vF=0.;if(iT.w!=0.){vec3 d=turn(iTq,position*iP.w)+iT.xyz-uTE.xyz;float a=sin(uTE.w),b=cos(uTE.w),e=d.x*a-d.z*b;vT=vec4(uTF.y*e+(d.x*b+d.z*a)*uTF.x,uTF.z*e-d.y*uTF.x,e,iT.w);vF=-dot(turn(iTq,normal),d);}
#endif
vL=vec4(normal,position.z);vD=iD;vec3 w=turn(iQ,position*iP.w)+iP.xyz;vN=turn(iQ,normal);${m === 'mirror' ? 'w.y=-w.y;vN.y=-vN.y;' : ''}vW=w;vC=iC;vA=vec3(color.r,aM.x,aM.y);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const fragment = (m) =>
  LIGHT +
  `uniform vec3 uEye;uniform float uTime;varying vec3 vW,vN,vA,vD;varying vec4 vC;varying vec4 vL;
#ifdef PAINTED
uniform sampler2D uTP,uCoat;uniform vec3 uSign;uniform float uTK;uniform vec4 uTR[4],uTO;uniform vec2 uTS;varying vec4 vT;varying float vF;
#endif
void main(){vec3 P=vW,V=normalize(uEye-P),N=normalize(vN);float sg=1.;${m === 'mirror' ? 'if(P.y>0.)discard;P.y=-P.y;N.y=-N.y;V=normalize(vec3(uEye.x,-uEye.y,uEye.z)-P);' : ''}if(dot(N,V)<0.){N=-N;sg=-1.;}
if(vA.x>1.5){gl_FragColor=vec4(vec3(5.5,3.4,1.5)*(.5+.5*max(dot(N,V),0.)),1.);return;}
#ifdef PLAIN
vec3 al=vD;
#else
float fz=vL.z/length(vL.xyz)*sg+vL.w*.6;vec3 al=mix(vD,vC.rgb,smoothstep(-.7,.7,fz/max(fwidth(fz),1e-3)))*(.35+.65*min(vA.x,1.));
#ifdef PAINTED
if(vT.w>4.5){
vec2 st=clamp((vT.xy/vT.z-uSign.xy)/uSign.z+.5,.003,.997);
vec3 ink=texture2D(uCoat,vec2(st.x,1.-(st.y+vT.w-5.)*.5)).rgb;
al=mix(al,ink*ink,uTK);
}
else if(vT.w!=0.&&vF*sg>0.&&uTS.x>1.){int b=int(vT.w-.5);vec4 k=uTR[b];vec2 q=vT.xy/vT.z-k.xy;if(q.x>0.&&q.y>0.&&q.x<k.z&&q.y<k.w){q.y+=uTO[b];vec4 p=texture2D(uTP,vec2(q.x/uTS.x,1.-q.y/uTS.y));al=mix(al,p.rgb*p.rgb/max(p.a*p.a,.01),p.a*uTK);}}
#endif
#endif
float nl=dot(N,uSunV),S=0.;if(nl>0.||vC.a>0.){S=sunWin(P);if(S>.002)S*=${m === 'mirror' ? '1.' : 'shade(P,N*sign(nl),1.,nz(gl_FragCoord.xy)*6.28)'};}
vec3 c=al*(soft(P,N)+uSunC*(max(nl,0.)+vC.a*max(-nl,0.)*.55)*S+flash(P,N));
${m === 'mirror' ? '' : `float nv=clamp(dot(N,V),0.,1.),ro=clamp(vA.y,.12,.9),F=(.04+.96*pow(1.-nv,5.)*(1.-ro)*(1.-ro))*mix(.3,1.,smoothstep(.0,.05,max(al.r,max(al.g,al.b))));vec3 R=reflect(-V,N);c=mix(c,seen(P,R,ro*ro*.55)*mix(vec3(1.),al*1.6,vA.z),max(F,vA.z*.75));vec3 H=normalize(uSunV+V);float a2=ro*ro*ro*ro,d=max(dot(N,H),0.);d=d*d*(a2-1.)+1.;c+=uSunC*S*max(nl,0.)*F*a2/(PI*d*d)*3.14*.3;`}
gl_FragColor=vec4(max(c,0.),1.);}`;

// taps: how many looks at the shadow
export const program =
  (U, small) =>
  (vs, fs, o = {}) =>
    new T.ShaderMaterial({
      uniforms: U,
      vertexShader: vs,
      fragmentShader: fs,
      ...o,
      defines: { TAPS: small ? 9 : 14, ...o.defines },
    });
/* main, mirror, sun: for the things, which are dipped in two colours. plain, plainMirror: for what has its own colours */
export function materials(U, small) {
  const sh = program(U, small);
  const mats = {
    main: sh(vertex('main'), fragment('main'), {
      side: T.DoubleSide,
      defines: { TAPS: small ? 6 : 9, PAINTED: 1 },
    }),
    mirror: sh(vertex('mirror'), fragment('mirror'), { side: T.DoubleSide, defines: { TAPS: 4 } }),
    sun: sh(
      `${TURN}attribute vec4 iP,iQ;void main(){gl_Position=projectionMatrix*viewMatrix*vec4(turn(iQ,position*iP.w)+iP.xyz,1.);}`,
      'void main(){gl_FragColor=vec4(1.);}',
      { side: T.DoubleSide },
    ),
  };
  const plain = (m) =>
    sh(vertex(m).replace('attribute vec3 iD;', '').replace('vD=iD;', 'vD=color;'), fragment(m), {
      side: T.DoubleSide,
      defines: { TAPS: m === 'mirror' ? 4 : small ? 6 : 9, PLAIN: 1 },
    });
  return { ...mats, plain: plain('main'), plainMirror: plain('mirror') };
}
