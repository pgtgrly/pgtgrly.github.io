/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The night behind the city and the wet black floor under it, with the streets drawn on it like the copper on a circuit.
import { HEAD } from './gpu.js';
import { AIR, LENS } from './air.js';
import { AVENUE, BLOCK, PLAZA, STREET } from './city.js';

const GROUND =
  HEAD +
  LENS +
  AIR +
  `
in vec2 at; layout(location=0) out vec4 o; layout(location=1) out vec4 oFar; uniform sampler2D uMirror; uniform vec4 uPool[4]; uniform vec3 uPoolHue[4]; uniform float uBusy;
const float A=${AVENUE.toFixed(1)}, B=${BLOCK.toFixed(1)}, S=${STREET.toFixed(1)}, P=B+S;
float value(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
// traffic on one track: long streaks, because the shutter is slow
vec3 track(float across, float along, float id, float g, vec3 hue){ float l=cut(across,.17,g), sp=(26.+40.*hash1(id))*(hash1(id+2.)>.5?1.:-1.), k=fract(along/(90.+120.*hash1(id+1.))-uTime*sp/150.+hash1(id+3.)); float head=exp(-(1.-k)*9.)*2.6+exp(-(1.-k)*70.)*7.; return hue*l*(.22+head*(.75+.7*uBusy)); }
// the smoke hangs in slow banks
float drift(vec3 V){ vec2 p=vec2(atan(V.x,-V.z)*3.,V.y*9.); p.x+=uTime*.006; float n=0., a=.55; for(int i=0;i<4;i++){ n+=a*value(p); p=p*2.1+vec2(3.7,uTime*.01); a*=.5; } return .45+1.15*n; }
void main(){ vec2 q=at*2.-1.; vec3 V=normalize(uAxes*vec3((q.x-uLens.z)/uLens.x,(q.y-uLens.w)/uLens.y,1.));
  vec3 sky=smoke(V); oFar=vec4(depth(8e3)); if(V.y>0.){ o=vec4(sky*drift(V),1.); return; }
  float d=uEye.y/max(1e-4,-V.y); vec2 p=uEye.xz+V.xz*d; oFar=vec4(depth(d)); float g=grain(d)/max(.12,-V.y), gx=grain(d), T=reach(d); vec3 col=vec3(0.);
  float ax=abs(p.x), az=abs(p.y)-${PLAZA.toFixed(1)}; float ix=floor((ax-A+S*.5)/P), iz=floor((az+S*.5)/P); vec2 c=vec2(ax-A-B*.5-ix*P,az-B*.5-iz*P); if(az<-S*.5) c.y=0.; vec2 e=abs(c)-B*.5; float side=sign(p.x);
  if(d<2600.){
    if(ax<A&&min(abs(p.y-uRows[0]),abs(p.y-uRows[1]))>10.){ float lane=floor(ax/2.6+.5); if(lane>0.&&lane<7.) col+=track(ax-lane*2.6,p.y*side,lane*3.+side*17.,gx,side>0.?mix(uHue[0],uHue[5],hash1(lane)):mix(uHue[2],vec3(.5,.9,1.),.3*hash1(lane+4.)))*1.6; col+=vec3(.25,.12,.6)*cut(ax-A+1.,.2,gx)*.9; }
    else if(e.x>0.&&ix>=0.){ float u=c.x>0.?c.x-B*.5-S*.5:c.x+B*.5+S*.5; for(float k=-1.;k<2.;k+=1.) col+=track(u-k*3.,p.y,ix*7.+k*3.+side,gx,hue(floor(hash1(ix*3.+k+side*2.)*4.99),p))*.75; }
    if(e.y>0.||az<0.){ float u=az<0.?az+8.:(c.y>0.?c.y-B*.5-S*.5:c.y+B*.5+S*.5); for(float k=-1.;k<2.;k+=1.) col+=track(u-k*3.,p.x,iz*5.+k+40.+sign(p.y),g,hue(floor(hash1(iz*3.+k+7.)*4.99),p))*.75; }
    // the legs of every block, soldered to the street
    float m=max(e.x,e.y); if(ax>A-3.){ float along=e.x>e.y?c.y:c.x, leg=abs(fract(along/2.4)-.5)*2.4; if(m>-1.&&m<3.&&min(e.x,e.y)<-1.) col+=vec3(.55,.32,1.)*cut(max(leg-.18,0.),.16,g)*.35*step(m,2.2+.8*hash(floor(vec2(along/2.4,ix+iz*9.))));
      if(m<0.) col+=vec3(.010,.004,.024)*(.4+.6*value(p*.3))+vec3(.2,.08,.45)*cut(m+.4,.12,g)*.8; }
  }
  for(int i=0;i<4;i++){ vec2 m=p-uPool[i].xy; col+=uPoolHue[i]*exp(-dot(m,m)/(uPool[i].z*uPool[i].z))*(.5+.7*value(p*.8+3.)); } col+=mix(uHueNew[5],vec3(1.),.3)*crest(p)*.9;
  // it has rained: the floor gives the city back, drawn out towards us
  float rough=value(p*.10)*.6+value(p*.34+9.)*.4, wet=smoothstep(.62,.30,rough); vec2 wave=(vec2(value(p*1.3+uTime*.2),value(p*1.3+40.-uTime*.2))-.5)*(1.-.6*wet);
  float grazing=1.-min(1.,-V.y), F=.08+.72*pow(grazing,4.); vec2 uv=at; vec4 back=vec4(0.); float ws=0.;
  for(int i=0;i<7;i++){ float k=(float(i)-1.5)/7.; float w=exp(-k*k*5.); vec2 off=vec2(wave.x*.010,(k*(.075-.05*wet)+wave.y*.018))*min(1.,30./d+.35); back+=textureLod(uMirror,uv+off,1.2+3.*(1.-wet)+abs(k)*1.5)*w; ws+=w; } back/=ws; back.rgb+=smoke(normalize(vec3(V.x+wave.x*.03,abs(V.y)+wave.y*.05,V.z)))*(1.-back.a);
  col=(col+back.rgb*F*(.55+.65*wet)+vec3(.0008,.0004,.002))*T;
  o=vec4(col+sky*(1.-T),1.); }`;

export function ground({ program, use, cover }) {
  const floor = program('ground', GROUND);
  return (view, mirror) => {
    use(floor, { ...view, uFlip: 1, uMirror: mirror });
    cover();
  };
}
