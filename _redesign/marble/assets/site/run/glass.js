/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Glass marbles. Each one is worked out per pixel: light bends in, passes the coloured glass inside, and bends out again.
import * as T from '../kit/three.min.js';

// the workshop as light sees it: a tall window up on the left behind the camera, a lamp on the right, a dark green wall ahead. The metal and the glass both look into this room.
export const ROOM = `uniform float uDay,uLamp;
vec3 room(vec3 d){vec3 sky=mix(vec3(.35,.5,1.25),vec3(9.5,8.1,6.2),uDay);vec3 c=mix(vec3(.022,.014,.009),vec3(.075,.05,.032),smoothstep(-.6,.8,d.y))*(.35+.65*uDay);
if(d.z<.0){float f=smoothstep(0.,-.35,d.z);c=mix(c,mix(vec3(.012,.035,.034),vec3(.03,.085,.078),smoothstep(-.7,.6,d.y-d.x*.4))*(.3+1.*uDay),f);}
if(d.x<-.02){vec2 w=vec2(d.z,d.y)/-d.x;vec2 q=(w-vec2(.05,-.25))/vec2(1.5,1.75);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec2 g=abs(fract(q*vec2(3.,4.))-.5);float m=smoothstep(.47,.44,g.x)*smoothstep(.47,.44,g.y);c=mix(c,sky*mix(.55,1.,q.y),m);}else{vec2 e=max(max(-q,q-1.),0.);c+=sky*.035*exp(-dot(e,e)*18.);}}
if(d.y>.05){vec2 q=d.xz/d.y-vec2(.75,.55);float r=length(q*vec2(1.,1.3));c+=vec3(9.,5.2,2.1)*uLamp*smoothstep(.34,.26,r)+vec3(.5,.25,.09)*uLamp*exp(-r*r*2.);vec2 b=d.xz/d.y;c+=vec3(1.,.9,.75)*(.25+.6*uDay)*smoothstep(1.7,1.5,abs(b.x+.2))*smoothstep(.16,.12,abs(b.y+.35));}
return c;}
`;
export function glass(shared) {
  return new T.ShaderMaterial({
    uniforms: { ...shared, uL: shared.uL, uLC: shared.uLC },
    vertexShader: `attribute vec4 aS;varying vec3 vP,vC,vN;varying vec3 vA,vB,vD;varying vec4 vS;varying float vR;void main(){mat3 m=mat3(instanceMatrix);vR=length(m[0]);m/=vR;vA=m[0];vB=m[1];vD=m[2];vS=aS;vC=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;vN=m*normalize(position);vP=vC+vN*vR;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
    fragmentShader: `${ROOM}varying vec3 vP,vC,vN;varying vec3 vA,vB,vD;varying vec4 vS;varying float vR;uniform vec3 uL,uLC;
vec3 hue(float h){h=fract(h)*8.;vec3 a=vec3(.78,.05,.03);if(h>1.)a=vec3(.95,.33,.02);if(h>2.)a=vec3(.96,.66,.05);if(h>3.)a=vec3(.04,.42,.16);if(h>4.)a=vec3(.02,.46,.5);if(h>5.)a=vec3(.02,.12,.62);if(h>6.)a=vec3(.33,.05,.42);if(h>7.)a=vec3(.93,.9,.84);return a;}
float hh(vec3 p){return fract(sin(dot(floor(p),vec3(12.99,78.23,37.72)))*43758.5);}
float nn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1)),f.x),f.y),f.z);}
// what is inside at q, radius 1: colour and how thick
vec4 inside(vec3 q,float k,vec3 a,vec3 b){float r=length(q.xz),an=atan(q.z,q.x),R=length(q);
if(k<.5){float t=an+q.y*1.5,v=abs(sin(t*1.5))*r;return vec4(mix(a,b,step(.5,fract(t/6.283*3.*.5+.25)))*(.75+.5*nn(q*9.)),smoothstep(.10,.03,v)*step(r,.66-.25*q.y*q.y)*smoothstep(.93,.8,abs(q.y))*11.);}
if(k<1.5){float t=sin(an*4.+q.y*5.),c=smoothstep(.55,.62,r+.12*q.y*q.y)*smoothstep(.75,.68,r+.12*q.y*q.y);return vec4(mix(vec3(.95,.92,.86),a,step(.2,t)),c*smoothstep(-.15,.05,abs(t)-.25)*14.+smoothstep(.2,.15,r)*9.*step(.0,b.x));}
if(k<2.5){float t=an+q.y*3.+nn(q*2.)*1.4;return vec4(mix(a,b,smoothstep(-.12,.12,sin(t*2.+nn(q*5.)))),40.);}
if(k<3.5){float s=step(.972,hh(q*17.+3.));return vec4(vec3(1.),s*6.*step(R,.9));}
if(k<4.5){float n=nn(q*2.6+4.)*.6+nn(q*6.)*.4;vec3 c=n>.52?mix(vec3(.10,.30,.08),vec3(.45,.36,.16),smoothstep(.55,.72,n)):vec3(.02,.10,.36);c=mix(c,vec3(.92),smoothstep(.56,.62,nn(q*vec3(3.,5.,3.)+9.)*.7+nn(q*11.)*.3));if(abs(q.y)>.86)c=vec3(.95);return vec4(c,step(.8,R)*60.);}
vec3 w=q*2.2;float n=nn(w+nn(w*2.)*1.5);return vec4(mix(a*.25,b,n*n)+step(.985,hh(q*29.))*vec3(3.),2.2);}
void main(){vec3 V=normalize(vP-cameraPosition),N=normalize(vN);float c=max(dot(N,-V),0.),F=.04+.96*pow(1.-c,5.);vec3 T=refract(V,N,.66),R=reflect(V,N);float k=vS.x;vec3 a=hue(vS.y),b=hue(vS.z),tint=k>2.5&&k<3.5?mix(a,vec3(1.),.25):vec3(.93,.98,.95);
float l=-2.*dot(T,N),st=l/14.;vec3 col=vec3(0.);float al=1.;mat3 m=mat3(vA,vB,vD);float light=.42+.75*max(dot(N,uL),0.);vec3 amb=vec3(.23,.19,.15)*(.4+uDay)+vec3(.20,.11,.05)*uLamp;
for(int i=0;i<14;i++){vec3 p=N+T*(float(i)+.5)*st;vec4 s=inside(p*m,k,a,b);if(s.a>.01){float o=1.-exp(-s.a*st);float d=.35+.65*clamp(dot(normalize(p+1e-3),uL)*.6+.5,0.,1.);col+=al*o*s.rgb*(uLC*d*.36*light+amb);al*=1.-o;if(al<.03)break;}}
vec3 E=N+T*l,Ne=normalize(E),O=refract(T,-Ne,1.5);if(dot(O,O)<.1)O=reflect(T,-Ne);vec3 through=room(O)*pow(tint,vec3(l*2.2));
float cz=pow(max(dot(Ne,-uL),0.),7.);through+=uLC*tint*cz*1.5+uLC*pow(max(dot(Ne,-uL),0.),60.)*2.2; // light gathers on the far side
col+=al*through;vec3 rf=room(R)+uLC*22.*pow(max(dot(R,uL),0.),1400.);col=mix(col,rf,F)*(1.-.55*pow(1.-c,3.)*(1.-F));col*=.55+.45*smoothstep(-1.,.1,N.y);gl_FragColor=vec4(col,1.);}`,
  });
}
export const kinds = (r) => {
  const x = r();
  return x < 0.3 ? 0 : x < 0.52 ? 1 : x < 0.74 ? 2 : x < 0.88 ? 3 : 5;
};
