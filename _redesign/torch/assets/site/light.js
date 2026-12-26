/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The only light there is. Everything in the tomb asks this file how bright a point is: one flame in a hand, the party's lantern behind, lamps that somebody lit, and at the very end the sun.
import * as T from './kit/three.min.js';

export const LAMPS = 3;
export const PARTY = 4;
const V = (...a) => new T.Vector3(...a);
export const light = {
  uTorch: { value: V(1, 1, 0.5) },
  uFire: { value: V(1, 0.5, 0.2) }, // its colour times its strength
  uLantern: { value: V(-4, 1.2, 2) },
  uGlim: { value: V(0, 0, 0) },
  uLamp: { value: Array.from({ length: LAMPS }, () => new T.Vector4(0, 0, 0, 0)) },
  uWho: { value: null }, // four people seen from behind, one in each channel
  uStand: { value: Array.from({ length: PARTY }, () => new T.Vector4(0, 0, 1, 0)) }, // x, z, how tall, how much there
  uEye: { value: V() },
  uAir: { value: 0.0068 },
  uSky: { value: V(0, 0, 0) }, // light from an open sky, outside only
  uTime: { value: 0 },
  uGrainC: { value: null },
  uGrainN: { value: null },
  // what stands between the flame and the walls: see shade.js
  uShade: { value: null },
  uShadeM: { value: new T.Matrix4() },
  uShadeK: { value: new T.Vector4(0, 0.08, 14, 1) }, // on, near, far, width of one metre at one metre
};

export const LIGHT = `
uniform vec3 uTorch,uFire,uLantern,uGlim,uEye,uSky;uniform vec4 uLamp[${LAMPS}];uniform vec4 uStand[${PARTY}];uniform sampler2D uWho,uShade;uniform mat4 uShadeM;uniform vec4 uShadeK;uniform float uAir,uTime;
const float FLAME=.045;
float fall(float d2){return 1./(d2+.72);}
// what the lantern far behind throws on the wall: people, standing between it and here
float party(vec3 P){float s=1.;vec2 L=uLantern.xz,D=P.xz-L;for(int i=0;i<${PARTY};i++){vec4 f=uStand[i];if(f.w<=0.)continue;vec2 c=f.xy-L;float cc=dot(c,c),t=dot(c,D);if(t<=cc*.2)continue;t=cc/t;if(t>=1.)continue;vec2 hit=D*t-c;float x=dot(hit,normalize(vec2(-c.y,c.x))),y=mix(uLantern.y,P.y,t);vec2 u=vec2(x/f.z*.5+.5,y/(f.z*2.));if(u.x<0.||u.x>1.||u.y>1.||u.y<0.)continue;float blur=(1.-t)*.35+.015;float a=dot(textureLod(uWho,u,blur*5.),vec4(i==0,i==1,i==2,i==3));s*=1.-f.w*smoothstep(.5-blur*.75,.5+blur*.75,a);}return s;}
// statues, boxes and people cut out of the flame's light. The farther the shadow has come, the softer its edge
float shadeAt(vec2 u){float d=textureLod(uShade,u,0.).x;return uShadeK.y*uShadeK.z/(uShadeK.z-d*(uShadeK.z-uShadeK.y));}
float clear(vec3 P){if(uShadeK.x<.5)return 1.;vec4 q=uShadeM*vec4(P,1.);if(q.w<.05)return 1.;vec2 u=q.xy/q.w*.5+.5;if(min(u.x,u.y)<.01||max(u.x,u.y)>.99)return 1.;float d=q.w-.03,b=0.,n=0.,a0=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283;for(int i=0;i<6;i++){float a=a0+float(i)*2.4;float z=shadeAt(u+vec2(cos(a),sin(a))*sqrt(float(i)+.5)*.007);if(z<d){b+=z;n++;}}if(n<.5)return 1.;b/=n;float r=max(FLAME*(d-b)/b/d*uShadeK.w,.0012),s=0.;for(int i=0;i<10;i++){float a=a0+float(i)*2.4;s+=step(d,shadeAt(u+vec2(cos(a),sin(a))*sqrt((float(i)+.5)/10.)*r));}return s/10.;}
// smoke and dust between the eye and P, lit by the flame: worked out exactly for thin air
vec3 air(vec3 P){vec3 d=P-uEye;float t=length(d);d/=t;vec3 q=uTorch-uEye;float b=dot(d,q),k=sqrt(max(dot(q,q)-b*b,.012));vec3 c=uFire*(atan((t-b)/k)+atan(b/k))/k;for(int i=0;i<${LAMPS};i++){if(uLamp[i].w<=0.)continue;q=uLamp[i].xyz-uEye;b=dot(d,q);k=sqrt(max(dot(q,q)-b*b,.002));c+=vec3(1.,.42,.12)*uLamp[i].w*(atan((t-b)/k)+atan(b/k))/k;}return c*vec3(1.,.66,.38)*uAir;}
// light that has already been on a wall once: warmer, softer, from everywhere near the flame
vec3 bounce(vec3 P,vec3 N){vec3 d=uTorch-P;float r2=dot(d,d);vec3 c=uFire*vec3(1.,.68,.42)*.07*(.65+.35*dot(N,d/sqrt(r2+.0001)))/(1.+r2*.34);c+=uGlim*.00004+uSky*(.6+.4*N.y);for(int i=0;i<${LAMPS};i++)c+=vec3(1.,.36,.09)*uLamp[i].w*.035/(1.+.5*dot(uLamp[i].xyz-P,uLamp[i].xyz-P));return c;}
// the two weaker lights, on a point that faces N
vec3 others(vec3 P,vec3 N){vec3 o=vec3(0.),g=uLantern-P;float d2=dot(g,g);if(uGlim.x>0.){float l=max(dot(N,g)/sqrt(d2),0.)*fall(d2);if(l>1e-5)o+=uGlim*l*party(P);}for(int i=0;i<${LAMPS};i++){if(uLamp[i].w<=0.)continue;vec3 a=uLamp[i].xyz-P;float t=dot(a,a);o+=vec3(1.,.42,.12)*uLamp[i].w*max(dot(N,a)/sqrt(t),0.)*fall(t);}return o;}
`;
