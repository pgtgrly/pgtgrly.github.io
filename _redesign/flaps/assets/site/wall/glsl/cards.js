/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A module: the box, the two cards at rest and the one that falls; and the loose ones a blast throws out.
import { BASE, LIGHT } from './common.js';

const LONG = 1.9; // how deep a box is
const POSE = `layout(location=0) in vec3 aP;
layout(location=1) in vec3 aN;
layout(location=2) in uvec2 aF;
layout(location=3) in vec3 aT;
uniform int uPart;
uniform float uAge;
uniform vec4 uBlast;
const float HH=.468;
flat out uint vF;
out vec2 vU;
out vec3 vP, vN, vL;
flat out vec4 vK;
flat out ivec2 vC;
mat3 spin(vec3 a,float t) {
  float c=cos(t),s=sin(t),k=1.-c;
  return mat3(a.x*a.x*k+c,a.y*a.x*k+a.z*s,a.z*a.x*k-a.y*s,a.x*a.y*k-a.z*s,a.y*a.y*k+c,a.z*a.y*k+a.x*s,a.x*a.z*k+a.y*s,a.y*a.z*k-a.x*s,a.z*a.z*k+c);
}
vec3 pose() {
  int id=gl_InstanceID, cx=id%int(uGrid.x)-int(uPg.z), cy=id/int(uGrid.x)-int(uPg.w);
  float th=aT.x, br=aT.y;
  vF=uPart==1?(th>=3.1?aF.y:aF.x):uPart==2&&aN.z>0.?aF.x:aF.y;
  bool lg=(vF&7u)==4u;
  float gp=lg?.007:.012, hh=lg?.5-gp/uCh:HH, hu=lg?gp/uCh:.008;
  vec3 q=vec3(aP.x*(lg?1.:.94),aP.y*hh*uCh+gp,aP.z*.035), n=aN;
  vL=vec3(0.);
  if(uPart==3) {
    // cards knocked off by the blast
    float i=float(id), a=h1(i)*6.283, r=sqrt(h1(i+.7))*uBlast.z;
    vec3 o=vec3(uBlast.xy+vec2(cos(a),sin(a))*r,1.2), v=vec3(cos(a),sin(a),0.)*(6.+r*1.6)*(.5+h1(i+.2))+vec3(0.,9.*h1(i+.4)+3.,5.+17.*h1(i+.9));
    float t=uAge, d=(1.-exp(-t*.5))/.5;
    vec3 c=o+v*d+vec3(0.,-17.,0.)*t*t;
    mat3 m=spin(normalize(vec3(h1(i+.3)-.5,h1(i+.5)-.5,h1(i+.8)-.5)+.01),t*(4.+9.*h1(i+.6)));
    vF=0u;
    uint g=uint(h1(i+.11)*6.);
    g=g==0u?13u:g==1u?8u:g==2u?14u:g==3u?5u:g==4u?20u:13u;
    vF=1u|(g<<13)|(g<<18);
    vU=vec2(aP.x+.5,.55+aP.y*.4);
    vN=m*aN;
    vK=vec4(9.,3.,h1(i),abs(aN.z)<.5?1.:0.);
    vC=ivec2(0);
    return c+m*vec3(q.x,q.y-.3,q.z);
  }
  if(uPart==4) {
    q=vec3(aP.x*.985,(aP.y-.5)*uCh*.985,-.075+(aP.z-.5)*${LONG.toFixed(1)});
    vU=aP.xy;
  } else if(uPart==0) {
    vU=vec2(aP.x+.5,.5+aP.y*hh+hu);
    q.z-=.05;
  } else if(uPart==1) {
    vU=vec2(aP.x+.5,.5-aP.y*hh-hu);
    q.y=-q.y;
    q.x=-q.x;
    vU.x=1.-vU.x;
    q.z-=.05;
  } else {
    float c=cos(th), s=sin(th);
    vU=vec2(aP.x+.5,aN.z>0.?.5+aP.y*hh+hu:.5-aP.y*hh-hu);
    q=vec3(q.x,q.y*c-q.z*s,q.y*s+q.z*c);
    n=vec3(n.x,n.y*c-n.z*s,n.y*s+n.z*c);
  }
  vL=q;
  q*=1.-br;
  if(br>.99) q=vec3(0.,0.,-900.);
  vK=vec4(th,float(uPart),h1(lg?float((vF>>4)&511u)*.37:float(id)*.731),abs(aN.z)<.5?1.:0.);
  vC=ivec2(cx,cy);
  vN=n;
  return vec3(float(cx)+.5,(uPg.y-float(cy)-.5)*uCh,aT.z-br*7.)+q;
}
`;
export const CARD_V =
  BASE +
  POSE +
  `
void main() {
  vec3 p=pose();
  vP=p;
  gl_Position=uVP*vec4(p,1.);
}
`;
export const SUN_V =
  BASE +
  POSE +
  `
void main() {
  vec3 p=pose();
  vP=p;
  gl_Position=sunward(p);
}
`;
export const SUN_F =
  BASE +
  `
void main() {
}
`;
export const CARD_F =
  BASE +
  LIGHT +
  `
uniform sampler2D uAt, uTx, uHt, uRe;
uniform vec2 uReel;
uniform float uLines;
uniform sampler2DArray uPo;
uniform vec3 uPal[24], uSide;
flat in uint vF;
in vec2 vU;
in vec3 vP, vN, vL;
flat in vec4 vK;
flat in ivec2 vC;
out vec4 o;
float tall(int x,int y) {
  ivec2 q=clamp(ivec2(vC.x+int(uPg.z)+x,vC.y+int(uPg.w)+y),ivec2(0),ivec2(uGrid)-1);
  return texelFetch(uHt,q,0).r;
}
void main() {
  if(vK.y>3.5) {
    // the box the drum sits in
    vec3 N=normalize(gl_FrontFacing?vN:-vN);
    if(abs(N.z)>.5) {
      o=vec4(film(lit(vec3(.022,.018,.022),N,vP,.6,.2,0.)),1.);
      return;
    }
    float nb=abs(N.x)>.5?tall(N.x>0.?1:-1,0):tall(0,N.y>0.?-1:1), up=vP.z-nb;
    vec4 n1=texture(uNz,vec2(vP.x+vP.y,vP.z)*.21+vK.z*3.);
    float lip=smoothstep(.10,.03,-vL.z-.07);
    vec3 b=mix(uSide*(.80+.36*n1.r),vec3(.16,.13,.12),smoothstep(.62,.80,n1.g)*.55);
    b*=1.-.5*smoothstep(.02,.0,abs(fract((-vL.z)*.9)-.5)-.47);
    b=mix(b,b*1.5+.03,lip);
    if(!gl_FrontFacing) b=vec3(.10,.095,.10)*(.7+.5*n1.r);
    float ao=gl_FrontFacing?mix(.30,1.,smoothstep(-.1,1.5,up)):.8;
    o=vec4(film(air(lit(b,N,vP,ao,.35,0.),vP)),1.);
    return;
  }
  uint k=vF&7u, v=(vF>>3)&1023u;
  vec3 g=uPal[(vF>>13)&31u], ink=uPal[(vF>>18)&31u];
  float cov=0.;
  vec2 u=vU;
  bool lg=k==4u;
  float seed=fract(vK.z*7.31+(lg?0.:float(vF%977u)*.0137));
  bool under=lg&&(v&1u)==1u, over=lg&&(v&1u)==0u;
  if(k==0u) {
    vec2 c=vec2(float(v&31u),float(v>>5));
    cov=smoothstep(.40,.60,texture(uAt,(c+vec2(u.x,1.-u.y))/vec2(32.,8.),-.6).r);
  } else if(k==1u) {
    if(v>0u) {
      float a=float(v)/15.;
      vec2 q=(u-.5)*vec2(1.,uCh);
      float r=a<.72?sqrt(a*uCh/3.1416):mix(.575,.93,(a-.72)/.28);
      float d=length(q), e=fwidth(d)*.7+.004;
      cov=smoothstep(r+e,r-e,d);
    }
  } else if(k==2u) {
    ivec2 q=clamp(ivec2(floor(vec2(u.x*2.,(1.-u.y)*3.))),ivec2(0),ivec2(1,2));
    cov=float((v>>uint(q.x+q.y*2))&1u);
  } else if(lg) {
    cov=smoothstep(.22,.72,texture(uTx,vec2((float(vC.x)+u.x)/uPg.x,(float(v>>1)+(float(v&1u)+1.-u.y)*.5)/uLines),-.7).r);
  } else if(k==5u) { // a piece of a drawn figure: which one is written in the upper bits too, the last of them turns it round
    uint n=v|((vF>>23)<<10);
    vec2 q=vec2((n&262144u)>0u?1.-u.x:u.x,1.-u.y);
    n&=262143u;
    cov=smoothstep(.36,.64,textureLod(uRe,(vec2(float(n%uint(uReel.x)),float(n/uint(uReel.x)))+clamp(q,.03,.97))/uReel,0.).r);
  } else {
    vec2 q=(vec2(vC)+vec2(u.x,1.-u.y))/uPg.xy;
    cov=smoothstep(.36,.64,texture(uPo,vec3(q,float(v))).r);
  }
  vec4 n1=texture(uNz,vec2((lg?float(vC.x)+u.x:u.x)*.23,u.y*.33)+seed*vec2(7.3,3.1)), n2=texture(uNz,vP.xy*.013);
  float ed=lg?1.:min(min(u.x-.03,.97-u.x)*1.0,min(u.y-.03,.97-u.y)*uCh), worn=smoothstep(.70,.86,n1.g+.16*smoothstep(.10,.0,ed));
  cov*=1.-worn*(k==0u?.18:lg?.05:k==5u?.12:k==3u?.3:.6);
  vec3 base=lg?g:mix(g,ink,cov);
  base*=.93+.13*n1.r;
  base*=.95+.09*vK.z;
  base=mix(base,base*.72+.05,worn*.35*(lg?1.:1.-cov));
  base*=1.-.10*smoothstep(.45,.75,n2.b);
  float hy=abs(u.y-.5);
  if(vK.y<2.9) {
    base*=lg?mix(.86,1.,smoothstep(.0,.02,hy)):mix(.55,1.,smoothstep(.0,.035,hy));
    float pin=lg?0.:smoothstep(.075,.055,max(abs(abs(u.x-.5)-.47)*1.5,hy*uCh));
    base=mix(base,vec3(.03,.025,.03),pin*.85);
  }
  float th=vK.x;
  bool falling=vK.y>1.5&&vK.y<2.5&&th<3.05;
  if(vK.w>.5) base=mix(vec3(.90,.83,.70),g,.22);
  vec3 N=normalize(vN);
  if(vK.y<2.9) N=normalize(N+vec3((seed-.5)*.12,(fract(seed*13.7)-.5)*.17,0.));
  float ao=1.;
  if(vK.y<.5) ao=mix(.35,1.,smoothstep(.0,1.3,th))*(under?1.:mix(.72,1.,smoothstep(.0,.10,.985-u.y)));
  else if(vK.y<1.5) ao=mix(1.,.30,smoothstep(1.4,3.0,th))*(over?1.:mix(.8,1.,smoothstep(.0,.14,u.y)));
  else ao=th>1.57?mix(lg?.94:.82,1.,smoothstep(0.,.16,.5-u.y)):1.;
  if(vK.y<2.9&&!lg) {
    float D=tall(0,0);
    vec2 bl=texelFetch(uHt,ivec2(vC.x+int(uPg.z),vC.y+int(uPg.w)),0).rg;
    vec4 up=clamp(vec4(tall(-1,0),tall(1,0),tall(0,-1),tall(0,1))-D,0.,3.), e=vec4(u.x,1.-u.x,(1.-u.y)*uCh,u.y*uCh);
    vec4 k4=up/(up+.6)*exp(-e*1.7/(.35+up*.5));
    ao*=1.-.55*clamp(k4.x+k4.y+k4.z*1.2+k4.w*.7,0.,1.);
    ao*=1.-clamp((bl.g-bl.r)*.20,0.,.45);
  }
  vec3 c=lit(base,N,vP,ao,vK.w>.5?1.6:.9,falling?.42:0.);
  // sun and shadow stay on the cards: the words printed on them are equally clear everywhere
  if(lg) c=mix(c,ink*(.93+.13*n1.r)*mix(.55,1.35,sqrt(dot(ink,vec3(.3,.6,.1))))*mix(.4,1.,smoothstep(.1,.9,abs(N.z)))*ao,cov);
  o=vec4(film(air(c,vP)),1.);
}
`;
