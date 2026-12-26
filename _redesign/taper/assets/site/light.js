/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light of a night: many small flames, one far window. Every surface asks here how much of it arrives.
import * as T from './kit/three.min.js';

export const FLAMES = 16; // so many flames give light at once
export const light = {
  uFl: { value: Array.from({ length: FLAMES }, () => new T.Vector4(0, -99, 0, 0)) }, // where, and how strong
  uKey: { value: new T.Vector4(0, 0, 0, 0) }, // more candles stand on the other side of the lens
  uDay: { value: new T.Vector3(0.02, 0.035, 0.06) }, // what comes through the window
  uDayAt: { value: new T.Vector3(0.5, 0.45, -0.75) }, // and from where
  uPanes: { value: new T.Vector4(0, 0, 0, 0) }, // where the window's light lies on a table: x, z, the table's height, how much
  uTime: { value: 0 },
  uUnder: { value: -999 }, // the mirror picture leaves out what is below this height
};

export const LIGHT = `
#define FLAMES ${FLAMES}
uniform vec4 uFl[FLAMES],uKey,uPanes;uniform vec3 uDay,uDayAt;uniform float uTime,uUnder;
const vec3 FIRE=vec3(1.,.50,.185);
float hash1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float hash3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float lump(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float lump2(vec3 p){return lump(p)*.62+lump(p*2.13+7.1)*.38;}
// the shine of a small thing at l, for a surface this rough
float shine(vec3 n,vec3 v,vec3 l,float rough){vec3 h=normalize(v+l);float a=rough*rough,nh=max(dot(n,h),0.),nl=max(dot(n,l),0.),nv=max(dot(n,v),.05),d=nh*nh*(a*a-1.)+1.,k=a*.5;
 return a*a/(3.1416*d*d)*nl/((nv*(1.-k)+k)*(nl*(1.-k)+k)*4.);}
float fres(vec3 n,vec3 v,float f0){return f0+(1.-f0)*pow(1.-clamp(dot(n,v),0.,1.),5.);}
// every flame on a matt surface. soft: how far the light creeps round into the shade
vec3 lit(vec3 p,vec3 n,float soft){float s=0.;for(int i=0;i<FLAMES;i++){if(uFl[i].w<=0.)continue;vec3 l=uFl[i].xyz-p;float d2=dot(l,l);s+=uFl[i].w*max((dot(n,l/sqrt(d2))+soft)/(1.+soft),0.)/(d2+.03);}
 vec3 k=uKey.xyz-p;float d2=dot(k,k);return FIRE*s+FIRE*uKey.w*max((dot(n,k/sqrt(d2))+soft)/(1.+soft),0.)/(d2+.5);}
vec3 gleam(vec3 p,vec3 n,vec3 v,float rough,float f0){vec3 s=vec3(0.);for(int i=0;i<FLAMES;i++){if(uFl[i].w<=0.)continue;vec3 a=uFl[i].xyz-p;a.y+=clamp(dot(reflect(-v,n),a)*reflect(-v,n).y-a.y,-.13,.13);float d2=dot(a,a);s+=uFl[i].w*min(shine(n,v,a/sqrt(d2),rough),60.)/(d2+.02);}
 vec3 k=uKey.xyz-p;s+=uKey.w*shine(n,v,normalize(k),max(rough,.3))/(dot(k,k)+.5);return FIRE*s*fres(n,v,f0)*4.;}
// what comes through the window lies on things as six bright fields, soft at their edges
float field(vec3 p){vec2 q=p.xz-uPanes.xy-p.y*uDayAt.xz/uDayAt.y;q=vec2(q.x+q.y*.62,q.y)/vec2(3.4,4.3);q.x*=1.;float soft=.07;vec2 a=abs(q);float in1=smoothstep(1.+soft,1.-soft,a.x)*smoothstep(1.+soft,1.-soft,a.y);
 float bar=smoothstep(.015,.10,a.x)*smoothstep(.01,.085,abs(a.y-.34));return in1*bar;}
#ifdef ON_THINGS
vec3 day(vec3 n,float soft){float d=max((dot(n,normalize(uDayAt))+soft)/(1.+soft),0.);return uDay*d*(uPanes.w>0.?mix(1.,.62+2.6*field(vP-vec3(0.,uPanes.z,0.)),uPanes.w):1.);}
#else
vec3 day(vec3 n,float soft){return uDay*max((dot(n,normalize(uDayAt))+soft)/(1.+soft),0.);}
#endif
`;

export const VERT = `varying vec3 vP,vN;uniform float uUnder;varying float vUnder;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vN=mat3(modelMatrix)*normal;vUnder=p.y-uUnder;gl_Position=projectionMatrix*viewMatrix*p;}`;

export const material = (frag, { uniforms = {}, vert = VERT, ...more } = {}) =>
  new T.ShaderMaterial({
    uniforms: { ...light, ...uniforms },
    vertexShader: vert,
    fragmentShader: `#define ON_THINGS\nvarying vec3 vP,vN;varying float vUnder;${LIGHT}${frag}`,
    ...more,
  });
