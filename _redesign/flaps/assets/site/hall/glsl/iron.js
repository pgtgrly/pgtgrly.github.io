/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything that is not a module: frame, rails, beams, cables, gears, lamps, brick, the clock and the floor.
import { BASE, LIGHT } from '../../wall/glsl/common.js';

export const IRON_V =
  BASE +
  `
uniform float uTurn;
layout(location=0) in vec3 aP;
layout(location=1) in vec3 aN;
layout(location=2) in vec2 aM;
layout(location=3) in vec3 aG;
out vec3 vP, vN, vO;
flat out vec2 vM;
void main() {
  vec3 p=aP, n=aN;
  if(aG.z!=0.) {
    float a=aG.z*uTurn, c=cos(a), s=sin(a);
    vec2 q=p.xy-aG.xy;
    p.xy=aG.xy+vec2(q.x*c-q.y*s,q.x*s+q.y*c);
    n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c);
  }
  vO=vec3(aP.xy-aG.xy,aP.z);
  vP=p;
  vN=n;
  vM=aM;
  gl_Position=uVP*vec4(p,1.);
}
`;
export const IRON_F =
  BASE +
  LIGHT +
  `
uniform vec3 uPal[24], uTint;
uniform vec2 uHands;
in vec3 vP, vN, vO;
flat in vec2 vM;
out vec4 o;
void main() {
  vec3 N=normalize(vN), b=vec3(.1), e=vec3(0.);
  if(dot(N,uEye-vP)<0.) N=-N;
  float gl=.4, ao=1., m=vM.x;
  vec3 a=abs(N);
  vec2 q=a.x>.6?vP.zy:a.y>.6?vP.xz:vP.xy;
  vec4 n1=texture(uNz,q*.07), n2=texture(uNz,q*.41+.3);
  if(m<.5) {
    b=mix(vec3(.030,.105,.085),vec3(.16,.13,.10),smoothstep(.66,.82,n2.g)*.6)*(.8+.4*n1.r);
    gl=1.;
  }
  // green enamel
  else if(m<1.5) {
    b=vec3(.20,.21,.23)*(.6+.7*n1.r);
    b=mix(b,vec3(.27,.13,.06),smoothstep(.55,.8,n1.g+.2*n2.b)*.6);
    float rv=length(fract(q*vec2(1.,1.)*.62)-.5);
    b=mix(b,b*1.5,smoothstep(.13,.10,rv));
    gl=.6;
  } else if(m<2.5) {
    vec2 r=q*vec2(.46,.92);
    r.x+=.5*floor(mod(floor(r.y),2.));
    vec2 f=fract(r);
    float mo=smoothstep(.0,.07,min(f.x,1.-f.x)*2.2)*smoothstep(.0,.10,min(f.y,1.-f.y)*1.2);
    float id=h1(floor(r.x)*1.7+floor(r.y)*31.3);
    b=mix(vec3(.12,.105,.095),mix(vec3(.30,.115,.070),vec3(.42,.20,.12),id)*(.65+.6*n2.r),mo);
    N=normalize(N+(n2.rgb-.5)*.35*mo);
    gl=.1;
  } else if(m<3.5) {
    vec2 r=q*.125, f=fract(r);
    float id=mod(floor(r.x)+floor(r.y),2.), j=smoothstep(.0,.012,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));
    b=mix(vec3(.30,.255,.21),vec3(.13,.105,.095),id)*(.8+.35*n2.r)*mix(.4,1.,j);
    gl=1.;
    vec3 V=normalize(uEye-vP);
    float fr=pow(1.-max(0.,V.y),3.);
    e+=uTint*exp(-abs(vP.z-1.)*.09)*step(0.,vP.z)*(.10+.5*fr)*smoothstep(-20.,0.,vP.x)*smoothstep(uPg.x+20.,uPg.x,vP.x);
    ao=mix(.35,1.,smoothstep(0.,3.,abs(vP.z+.8)-1.6));
  } else if(m<4.5) {
    float r=length(vO.xy);
    b=vec3(.62,.44,.20)*(.75+.35*n1.r);
    b*=.85+.15*sin(r*22.);
    gl=1.6;
    b=mix(b,vec3(.10,.07,.05),smoothstep(.6,.85,n2.g)*.6);
  } else if(m<5.5) {
    b=uPal[int(vM.y)]*(.6+.4*n1.r);
    gl=.8;
  } else if(m<6.5) {
    o=vec4(film(vec3(5.2,3.4,1.7)*(.92+.08*sin(uTime*13.+vM.y*7.))),1.);
    return;
  } else if(m<7.5) {
    float on=step(.45,fract(uTime*(.31+vM.y*.13)+vM.y));
    o=vec4(film(mix(vec3(.07,.02,.02),vec3(1.7,.35,.12),on)),1.);
    return;
  } else if(m<8.5) {
    b=vec3(.020,.052,.120)*(.85+.3*n1.r);
    gl=1.1;
  } else if(m>11.5) {
    // the great clock, a window of milk glass that you read from the wrong side
    vec2 k=vec2(vO.z-vM.y,vO.y)*13./vO.x;
    float r=length(k)/13., an=atan(k.x,k.y), e1=fwidth(r)*1.2;
    if(r>1.) discard;
    float bar=0.;
    float h=fract(an/6.28318*12.+.5)-.5, mi=fract(an/6.28318*60.+.5)-.5;
    bar=max(bar,smoothstep(.13,.10,abs(h)*(.55+.45*r))*step(.70,r)*step(r,.86));
    bar=max(bar,smoothstep(.24,.16,abs(mi))*step(.885,r)*step(r,.915));
    bar=max(bar,smoothstep(.012+e1,.012,abs(r-.94)));
    bar=max(bar,smoothstep(.007+e1,.007,abs(r-.64)));
    vec2 w=k/13.;
    for(int i=0;i<2;i++) {
      float a1=i==0?uHands.x:uHands.y;
      vec2 d=vec2(sin(a1),cos(a1));
      float al=dot(w,d), ac=abs(w.x*d.y-w.y*d.x), L=i==0?.50:.80, wd=i==0?.036:.024;
      bar=max(bar,smoothstep(wd+e1,wd,ac*(al<0.?1.:1.+al*.6))*step(-.16,al)*step(al,L));
    }
    bar=max(bar,smoothstep(.06+e1,.06,r));
    vec4 nn=texture(uNz,k*.03);
    vec3 g=mix(vec3(.95,.56,.27),vec3(1.75,1.28,.76),smoothstep(-15.,13.,k.y+k.x*.5))*(.72+.45*nn.r)*(1.-.28*r*r);
    g*=mix(1.,.72,smoothstep(.02,.0,abs(fract(k.x*.115+.5)-.5)*.6)*.6);
    o=vec4(film(mix(g,vec3(.020,.018,.022),bar)),1.);
    return;
  } else if(m>10.5) {
    // the tall windows across the hall, with whoever is passing them
    vec2 k=vec2((abs(N.x)>.5?vP.z+8.:vP.x-20.),vP.y+14.);
    float per=54., x=fract(k.x/per)-.5, ar=x/.38, top=104.-20.*ar*ar, in1=smoothstep(.385,.375,abs(x))*smoothstep(0.,1.5,top-k.y)*smoothstep(8.,9.,k.y);
    float mu=smoothstep(.010,.016,abs(fract(x/.19+.5)-.5)*.19)*smoothstep(.35,.7,abs(fract(k.y/17.)-.5)*17.);
    vec3 sky=mix(vec3(1.9,1.10,.52),vec3(1.55,1.40,1.18),clamp(k.y/100.,0.,1.))*(.78+.40*n1.r);
    float w=people(vec3(k.x*.62+uPg.x*.35,k.y*.62-3.,0.));
    vec3 c=mix(vec3(.085,.046,.036)*(.7+.6*n1.r)+vec3(.20,.10,.045)*exp(-max(0.,abs(x)-.38)*18.)*step(k.y,112.),sky*w,in1*mu);
    o=vec4(film(c),1.);
    return;
  } else if(m<9.5) {
    b=N.y<0.?vec3(.85,.80,.70):vec3(.035,.11,.09);
    gl=1.;
    if(N.y<0.) e=vec3(.9,.55,.25);
  } else {
    b=vec3(.75,.72,.62)*(.8+.3*n1.r);
    gl=.7;
  }
  o=vec4(film(air(lit(b,N,vP,ao,gl,0.)+e,vP)),1.);
}
`;
