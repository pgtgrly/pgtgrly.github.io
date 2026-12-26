/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The ground, road and all: one sheet that always lies under you.
import * as T from '../kit/three.min.js';
import { MIDDLE, HALF, G, GLSL, NOISE } from './shape.js';

/* the ground, road and all: one sheet that always lies under you */
export function ground(U) {
  const cols = [],
    rows = [];
  for (const e of [
    -300, -230, -170, -125, -92, -70, -54, -42, -33, -26, -20, -15.5, -12, -9.4, -7.4, -5.9, -4.8, -4, -3.4,
    -2.9, -2.5, 1, 4.2, 8, 10.9, 11.3, 11.8, 12.4, 13.2, 14.3, 15.8, 17.8, 20.5, 24, 29, 36, 45, 57, 73, 94,
    122, 160, 210, 270, 330,
  ])
    cols.push(e);
  let v = -16;
  while (v < 760) {
    rows.push(v);
    v += Math.max(1.1, Math.abs(v) * 0.035);
  }
  const P = [],
    I = [],
    nx = cols.length;
  for (const b of rows) for (const a of cols) P.push(a, 0, b);
  for (let j = 0; j < rows.length - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i;
      I.push(a, a + 1, a + nx + 1, a, a + nx + 1, a + nx);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
  g.setAttribute(
    'normal',
    new T.BufferAttribute(
      new Float32Array(P.length).map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  g.setIndex(I);
  const m = new T.MeshStandardMaterial({ roughness: 0.9 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec2 vG;varying vec3 vNw;' +
          GLSL +
          'vec3 lie(float s,float l){return vec3(roadX(s)+l,roadY(s)+rise(s,l),-s);}',
      )
      .replace(
        '#include <beginnormal_vertex>',
        'float gs=uS+position.z,gla=position.x;vec3 gp=lie(gs,gla),ga=lie(gs+.6,gla)-gp,gb=lie(gs,gla+.6)-gp;vec3 objectNormal=normalize(cross(gb,ga));vNw=objectNormal;vG=vec2(gla,gs);',
      )
      .replace('#include <begin_vertex>', 'vec3 transformed=gp;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec2 vG;varying vec3 vNw;uniform float uWet,uFast,uT;${GLSL}${NOISE}float gR;vec3 gN;float ow(float a){return smoothstep(.8,.2,a);}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
float l=vG.x,s=vG.y,p=phase(s),d=abs(l-${G(MIDDLE)})-${G(HALF)},o=max(d,0.),w0=share(0.,p),w1=share(1.,p),w2=share(2.,p),w3=share(3.,p),w4=share(4.,p),w5=share(5.,p);vec2 q=vec2(l,s);float fw=max(fwidth(l),fwidth(s)*.35),fs=fwidth(s);gN=vec3(0.);
float a1=gf(q*.11),a2=gf(q*.6+9.),a3=mix(.5,gn(q*5.),ow(fw*5.)),a4=mix(.5,gn(vec2(l*26.,s*mix(26.,.7,uFast))),ow(fw*20.));
// each stretch has its own earth
vec3 sand=mix(vec3(.62,.29,.10),vec3(.84,.50,.21),a1)*(.82+.3*a2);float rp=sin(l*3.1+s*1.2+a2*7.);sand*=1.+.10*rp*ow(fw*2.);
float row=.5+.5*sin(l*4.2+a2*1.5);vec3 mus=mix(vec3(.16,.24,.03),mix(vec3(.86,.55,.02),vec3(.96,.72,.05),a2),smoothstep(.25,.62,a3*.35+a2*.55+.15*row+smoothstep(20.,90.,o)*.3));mus=mix(mus,vec3(.13,.24,.04),smoothstep(.62,.70,a1)*.8);
vec3 pad=mix(vec3(.06,.20,.03),vec3(.20,.42,.06),a2);float bund=smoothstep(.06,.0,min(abs(fract(l/17.)-.5),abs(fract(s/23.)-.5)));pad=mix(pad,vec3(.12,.09,.04),bund*.8);
float hedge=sin(l*1.5+3.*sin(s*.045)+a1*4.);vec3 tea=mix(vec3(.03,.10,.018),vec3(.13,.33,.05),smoothstep(-.7,.5,hedge+a3*.5-.2))*(.8+.4*a2);tea=mix(tea,vec3(.32,.17,.08),smoothstep(-.88,-.98,hedge)*.5);
vec3 red=mix(vec3(.36,.11,.045),vec3(.55,.22,.09),a1)*(.8+.4*a2);red=mix(red,vec3(.52,.34,.10),smoothstep(.45,.75,a2)*.55);vec3 tow=mix(vec3(.17,.13,.09),vec3(.26,.20,.14),a2);
vec3 e=sand*w0+mus*w1+pad*w2+tea*w3+red*w4+tow*w5;e/=max(w0+w1+w2+w3+w4+w5,.01);vec3 dirt=mix(vec3(.42,.27,.15),sand,w0);dirt=mix(dirt,vec3(.40,.16,.07),w4)*(.75+.5*a3)*mix(1.,.55,uWet);e=mix(dirt,e,smoothstep(2.2,5.2,o+a2*2.));float steep=smoothstep(.80,.60,vNw.y);e=mix(e,mix(vec3(.30,.22,.16),vec3(.42,.16,.08),w4)*(.6+.7*a2),steep);gR=mix(.93,mix(.25,.9,bund),w2*smoothstep(4.,8.,o)*.8);
// the road: tar, tyre marks, patches, paint worn thin
if(d<2.4){float tr=0.;for(int i=0;i<3;i++){float c=l-float(i)*4.2;tr+=exp(-pow((abs(c)-.95)*2.4,2.));}vec3 tar=vec3(.062,.060,.062)*(.72+.35*a4+.45*a2);tar*=1.-.28*tr*(.6+.4*a3);float pt=smoothstep(.70,.72,gn(vec2(l*.45,s*.09)+31.));tar=mix(tar,vec3(.030,.030,.033)*(.8+.4*a4),pt*.8);float ck=abs(gn(vec2(l*.9,s*.32)+a2*2.)-.5);tar*=mix(1.,.45,smoothstep(.018,.0,ck)*ow(fw*6.));
float wear=smoothstep(.22,.5,a3*.6+a2*.5),ln=0.,yl=0.;float dash=smoothstep(3.4,3.3,mod(s,9.))*smoothstep(0.,.1,mod(s,9.));dash=mix(dash,.37,smoothstep(1.5,6.,fs));ln+=smoothstep(.075+fw,.075-fw*.2,abs(l-2.1))*dash;for(int i=0;i<2;i++)yl+=smoothstep(.055+fw,.055,abs(abs(l-6.3)-.13));ln+=smoothstep(.07+fw,.07-fw*.2,abs(l+2.25));ln+=smoothstep(.07+fw,.07-fw*.2,abs(l-10.65));tar=mix(tar,vec3(.62,.60,.54),clamp(ln,0.,1.)*wear*.9);tar=mix(tar,vec3(.70,.42,.03),clamp(yl,0.,1.)*wear*.9);
float drift=smoothstep(-2.6,.35,d+(a2-.5)*2.6);tar=mix(tar,dirt*1.05,drift*mix(.75,.95,w0)+w0*.14*a2);float puddle=smoothstep(.46,.60,gf(q*vec2(.5,.16)+4.)+.10*exp(-pow((d+.3)*1.2,2.)))*uWet;tar*=mix(1.,.55,uWet);float rr=mix(mix(.62,.26,uWet),.035,puddle);rr=mix(rr,.93,drift*(1.-uWet));if(puddle>.02){vec2 rq=q*3.;vec2 ic=floor(rq);float an=g1(ic),tt=fract(uT*1.3+an);float rd=length(fract(rq)-.5)*2.;gN+=vec3(1.,0.,1.)*sin((rd-tt)*26.)*exp(-abs(rd-tt)*9.)*(1.-tt)*.10*puddle*ow(fw*4.);}else gN+=vec3(a4-.5,0.,gn(q*21.)-.5)*.35*ow(fw*20.)*(1.-uFast*.7);
float k=smoothstep(.15,-.15,d+(a2-.5)*.5);e=mix(e,tar,k);gR=mix(gR,rr,k);}diffuseColor.rgb=e;`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
      .replace('#include <normal_fragment_maps>', 'normal=normalize(normal+(viewMatrix*vec4(gN,0.)).xyz);');
  };
  m.customProgramCacheKey = () => 'ground';
  const o = new T.Mesh(g, m);
  o.frustumCulled = false;
  o.receiveShadow = true;
  return o;
}
