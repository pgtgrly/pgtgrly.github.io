/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The picture tube, and the room by the light of it.
import { HEAD, CAM } from './common.js';

export const LOOK = `${HEAD}${CAM}
out vec4 o;
uniform sampler2D tA,tB,tC,tD,tV;
uniform sampler2D eA,eB,eC,eD; // the same, from the seat you are getting up to
uniform vec3 uSeat,uNext; // from here to where each of the two was worked out: move, then scale
uniform float uBoth;
uniform float uT,uDpr,uOn,uLamp,uShake,uGauss,uStill,uFlash;
uniform vec4 uScr;
float rain(vec2 w) {
  vec2 g=w*vec2(26.,8.);
  g.x+=.4*vn(w*vec2(9.,14.));
  float i=floor(g.x),s=h1(i*1.7),y=w.y*(1.2+s)+uT*(.10+.22*s)*(1.+.5*sin(uT*.6+i));
  float d=smoothstep(.72,.98,vn(vec2(i*7.3,y*7.)))*smoothstep(.5,.1,abs(fract(g.x)-.5));
  float drops=smoothstep(.70,.86,vn(w*95.));
  return .78+.5*d-.32*drops*(.6+.4*vn(w*40.+uT*.2))+.16*vn(w*vec2(14.,5.)+vec2(0.,uT*.7));
}
vec3 V(vec2 u,float l) {
  return textureLod(tV,clamp(u,.004,.996),l).rgb;
}
vec3 lin(vec3 c) {
  return c*c*(c*.3+.7);
}
vec2 at(vec2 px,vec3 s) {
  vec2 q=px*s.z+s.xy;
  return vec2(q.x/uR.x,1.-q.y/uR.y);
}
void main() {
  vec2 fc=gl_FragCoord.xy,px=vec2(fc.x,uR.y*uDpr-fc.y)/uDpr;
  vec2 sh=uShake*vec2(sin(uT*71.),cos(uT*57.))*.0022*uR,u=at(px+sh,uSeat);
  vec4 A=texture(tA,u),B=texture(tB,u),C=texture(tC,u),D=texture(tD,u);
  if(uBoth>0.) {
    u=at(px+sh,uNext);
    A=mix(A,texture(eA,u),uBoth);
    B=mix(B,texture(eB,u),uBoth);
    C=mix(C,texture(eC,u),uBoth);
    D=mix(D,texture(eD,u),uBoth);
  }
  vec3 L=lin(V(vec2(.25,.55),7.))*uOn,R=lin(V(vec2(.75,.55),7.))*uOn,M=(L+R)*.5;
  vec3 lamp=vec3(1.,.50,.17)*uLamp,win=vec3(.30,.48,.74)*.75;
  float wr=C.x>0.?rain(C.yz):0.;
  vec3 k=A.rgb*(L*B.x*7.+R*B.y*7.+M*B.z*.42+lamp*B.w*.9+win*C.x*wr*1.05+B.z*vec3(.011,.014,.022));
  if(D.z>.0002&&C.w<.99)k+=lin(V(D.xy/D.z,D.w/D.z))*D.z*uOn*2.4*(1.-C.w);
  k+=A.a*mix(vec3(1.0,.41,.10)*uLamp,vec3(1.6,.05,.02)*(uOn*.8+.2),
      step(px.x,uC.x+.28*uK)*step(uC.y+.26*uK,px.y));
  if(C.w>.002) {
    vec2 q=D.xy/max(D.z,.001);
    vec2 c=q-.5;
    vec2 w=abs(c)-vec2(.5,.5)+vec2(.075,.10);
    float e=length(max(w,0.)*vec2(1.333,1.))+min(max(w.x,w.y),0.)-.098;
    float edge=smoothstep(.004,-.006,e);
    float g=uGauss;
    vec2 z=c+g*.05*vec2(sin(c.y*15.+uT*31.)*exp(-abs(c.y)),cos(c.x*13.-uT*27.));
    vec2 v=z*(1.+.030*dot(z,z))+.5;
    vec3 s=V(v,0.);
    s=mix(s,vec3(V(v+vec2(.0011,0.),0.).r,s.g,V(v-vec2(.0011,0.),0.).b),.8);
    if(g>0.) {
      float a=atan(c.y,c.x)+uT*9.;
      s=mix(s,s*(.5+vec3(sin(a+length(c)*14.),sin(a+2.1+length(c)*11.),sin(a+4.2+length(c)*9.))),min(g*1.2,1.));
    }
    vec3 lt=lin(s);
    float n=floor(uScr.w/3.),y=v.y*n,lum=dot(lt,vec3(.3,.6,.1));
    float wd=mix(.38,.60,sqrt(clamp(lum,0.,1.))),dy=fract(y)-.5,b=exp(-dy*dy/(2.*wd*wd*.36));
    float nb=exp(-pow(1.-abs(dy),2.)/(2.*wd*wd*.36));
    b=(b+nb)*mix(.80,.84,lum);
    float pc=mod(floor(fc.x),3.);
    vec3 m=uDpr>1.4?vec3(.5+.5*cos(fc.x*2.0944/1.334),.5+.5*cos(fc.x*2.0944/1.334-2.0944),.5+
        .5*cos(fc.x*2.0944/1.334+2.0944))*1.5:vec3(pc<.5?1.6:.74,pc>.5&&pc<1.5?1.6:.74,pc>1.5?1.6:.74);
    m=mix(vec3(1.),m,.62);
    vec3 t=lt*b*m*1.9+lin(V(v,2.))*.20+lin(V(v,4.))*.16+lin(V(v,6.))*.10;
    t*=mix(.74,1.,smoothstep(.62,.12,length(c*vec2(1.,1.1))));
    t*=edge*uOn;
    t+=uFlash*edge*vec3(1.,.62,.28)*2.;
    // the glass: the lamp, the wet window and whoever is standing there
    vec3 gl=vec3(.0065,.0072,.0080)*edge+vec3(.0012);
    vec2 r=c*vec2(1.333,1.)+dot(c,c)*c*.5;
    vec2 wq=(r-vec2(-.36,.17))*rot(-.05);
    wq.x*=1.+.25*wq.y;
    vec2 wa=abs(wq)-vec2(.085,.13);
    float wo=smoothstep(.012,-.006,max(wa.x,wa.y))*smoothstep(.002,.009,min(abs(wq.x),abs(abs(wq.y)-.044)));
    gl+=wo*win*(.05+.03*rain(wq*3.))*1.3;
    float lq=length((r-vec2(.43,.10))*vec2(1.,1.25));
    gl+=lamp*(.055*exp(-lq*lq*620.)+.012*exp(-lq*lq*70.));
    gl+=vec3(.05,.045,.04)*smoothstep(.0,.03,-e)*smoothstep(.05,.03,-e)*.10*(.5+c.y);
    k=mix(k,t+gl*edge,C.w);
  }
  // light spilling out over the edge of the glass, and into the lens
  vec2 s=(px-uC)/uK/vec2(.64,-.48);
  vec2 ou=max(abs(s)-.5,0.);
  float od=length(ou*vec2(.64,.48));
  vec2 cu=clamp(s+.5,0.,1.);
  k+=(lin(V(cu,5.))*exp(-od*26.)*.030+lin(V(cu,6.))*exp(-od*7.)*.014+M*.0045)*uOn;
  k*=1.-.55*smoothstep(.45,1.15,length((px/uR-vec2(uC.x/uR.x*.5+.25,.46))*vec2(1.12,1.)));
  k*=1.55;
  k=(k*(2.51*k+.03))/(k*(2.43*k+.59)+.14);
  k=pow(clamp(k,0.,1.),vec3(1./2.2));
  k+=(h2(fc+fract(uT*7.)*113.*(1.-uStill))-.5)*(.034-.018*C.w);
  o=vec4(k,1.);
}`;
