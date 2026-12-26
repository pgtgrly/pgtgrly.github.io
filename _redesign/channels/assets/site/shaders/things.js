/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything that stands in the room, as solid shapes measured in metres. gId says which of them is nearest.
export const THINGS = `uniform float uSeed,uPh;
uniform vec4 uArea;
uniform vec4 uRem;
uniform vec4 uKeys[15];
layout(location=0)out vec4 oA;
layout(location=1)out vec4 oB;
layout(location=2)out vec4 oC;
layout(location=3)out vec4 oD;
const vec3 WL=vec3(-.572,.436,.695);
const vec3 LAMP=vec3(.655,.035,-.37);
float glassZ(vec2 p) {
  return -.030+.026*(1.-.5*p.x*p.x/.1024-.5*p.y*p.y/.0576);
}
float gId;
float tv(vec3 p) {
  float b=bx(p-vec3(0.,-.0425,-.26),vec3(.385,.3275,.26),.026);
  if(b>.12)return b;
  float back=bx(p-vec3(0.,-.03,-.44),vec3(.26,.23,.14),.05);
  float face=b2(p.xy-vec2(0.,-.0425),vec2(.364,.3065),.02);
  b=max(b,-max(face,-p.z-.010));
  float h=b2(p.xy,vec2(.322,.242)+max(p.z+.034,0.)*.62,.052+max(p.z+.03,0.)*.5);
  b=max(b,-max(h,-p.z-.2));
  b=min(b,cy(p-vec3(.300,-.314,-.002),.0185,.013));
  b=min(b,cy(p-vec3(.240,-.314,-.002),.0185,.013));
  b=min(b,cy(p-vec3(.196,-.314,-.008),.004,.004));
  b=min(b,bx(p-vec3(-.30,-.378,-.09),vec3(.02,.008,.04),.004));
  b=min(b,bx(p-vec3(.30,-.378,-.09),vec3(.02,.008,.04),.004));
  return min(b,back);
}
float ant(vec3 p) {
  float d=bx(p-vec3(-.17,.298,-.30),vec3(.05,.014,.035),.012);
  d=min(d,cap(p,vec3(-.19,.30,-.30),vec3(-.44,.74,-.36),.0032,.0016));
  return min(d,cap(p,vec3(-.15,.30,-.30),vec3(.06,.78,-.36),.0032,.0016));
}
float stand(vec3 p) {
  float t=bx(p-vec3(0.,-.408,-.17),vec3(1.5,.022,.50),.009);
  float b=bx(p-vec3(0.,-.78,-.19),vec3(1.46,.35,.47),.006);
  float g=min(abs(p.x-.0),min(abs(p.x-.52),abs(p.x+.52)));
  if(p.z>.2)b+=.006*smoothstep(.007,.002,g);
  float kn=length(vec3(abs(abs(p.x)-.26)-.0,p.y+.60,p.z-.293)*vec3(1.,1.,1.))-.017;
  return min(min(t,b),kn);
}
float lamp(vec3 p) {
  vec3 q=p-vec3(LAMP.x,0.,LAMP.z);
  float d=length(q*vec3(1.,1.12,1.)-vec3(0.,-.335,0.))-.072;
  d=sm(d,cap(q,vec3(0.,-.26,0.),vec3(0.,-.04,0.),.012,.009),.05);
  d=min(d,bx(q-vec3(0.,-.382,0.),vec3(.05,.006,.05),.005));
  return d;
}
float shade(vec3 p) {
  vec3 q=p-LAMP;
  float r=mix(.158,.098,clamp((q.y+.115)/.23,0.,1.));
  return max(abs(length(q.xz)-r)*.96-.002,abs(q.y)-.115);
}
float plant(vec3 p) {
  vec3 q=p-vec3(-.70,-.385,-.42);
  if(length(q-vec3(0.,.28,0.))>.52)return length(q-vec3(0.,.28,0.))-.42;
  float d=max(length(q.xz)-mix(.055,.082,clamp(q.y/.13,0.,1.)),abs(q.y-.065)-.065);
  for(int i=0;i<9;i++) {
    float f=float(i),a=f*2.4+.5,l=.30+.24*h1(f*3.1),b=.16+.30*h1(f*7.7);
    vec3 e=vec3(cos(a)*b,.10+l,sin(a)*b*.6),m=vec3(cos(a)*b*.25,.10+l*.62,sin(a)*b*.2),
        s=vec3(cos(a)*.02,.1,sin(a)*.02);
    vec3 n=normalize(vec3(-sin(a)-.35,0.,cos(a)*.6));
    float t=clamp((q.y-.1)/l,0.,1.);
    vec3 c=mix(mix(s,m,t),mix(m,e,t),t);
    vec3 w=q-c;
    if(t>0.&&t<1.)w.y=0.;
    float wd=.026*sqrt(max(t*(1.-t)*4.,.0))+.002;
    float x=dot(w,n);
    w-=n*clamp(x,-wd,wd);
    d=min(d,(length(w)-.0022)*.55);
  }
  return d;
}
float books(vec3 p) {
  vec3 q=p-vec3(-.60,-.366,-.02);
  if(length(q)>.36)return length(q)-.26;
  float d=bx(q,vec3(.125,.019,.085),.003);
  vec3 r=q-vec3(.008,.036,0.);
  r.xz=rot(.16)*r.xz;
  d=min(d,bx(r,vec3(.115,.016,.08),.003));
  r=q-vec3(-.01,.066,.004);
  r.xz=rot(-.1)*r.xz;
  return min(d,bx(r,vec3(.105,.0135,.078),.003));
}
float mug(vec3 p) {
  vec3 q=p-vec3(.545,-.386,.10);
  if(length(q)>.16)return length(q)-.08;
  float r=length(q.xz);
  float d=max(abs(r-.036)-.0028,abs(q.y-.043)-.043);
  d=min(d,max(r-.036,abs(q.y-.036)-.036));
  vec3 h=q-vec3(.043,.043,0.);
  return min(d,length(vec2(length(h.xy*vec2(1.15,.9))-.021,h.z))-.0046);
}
float remote(vec3 p) {
  if(uRem.z<=0.)return 9.;
  vec3 q=p-vec3(uRem.xy,uPh>.5?.42:.10);
  return bx(q,vec3(uRem.zw,.012),.011);
}
float map(vec3 p) {
  float d=p.z+.68,e;
  gId=0.;
  e=stand(p);
  if(e<d) {
    d=e;
    gId=1.;
  }
  e=tv(p);
  if(e<d) {
    d=e;
    gId=2.;
  }
  e=ant(p);
  if(e<d) {
    d=e;
    gId=3.;
  }
  e=lamp(p);
  if(e<d) {
    d=e;
    gId=4.;
  }
  e=shade(p);
  if(e<d) {
    d=e;
    gId=5.;
  }
  if(uPh<.5) {
    e=plant(p);
    if(e<d) {
      d=e;
      gId=6.;
    }
    e=books(p);
    if(e<d) {
      d=e;
      gId=7.;
    }
  }
  e=mug(p);
  if(e<d) {
    d=e;
    gId=8.;
  }
  e=remote(p);
  if(e<d) {
    d=e;
    gId=9.;
  }
  return d;
}
vec3 nor(vec3 p,float e) {
  vec2 k=vec2(1,-1);
  return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e));
}
`;
