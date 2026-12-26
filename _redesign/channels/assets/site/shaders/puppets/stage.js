/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The puppet programme: the painted stage, the light on it, the fuse, the bang and the way from one app to the next.
import { PICTURE } from '../picture.js';
import { SOLID } from './solid.js';
import { PAINT } from './paint.js';

export const PUPPETS = `${PICTURE}
uniform vec3 uView; // where the middle of the stage is in the picture, and how much of it is seen
${SOLID}${PAINT}
uniform vec4 uSpark; // where the fire is, how much of it
uniform vec4 uWipe; // how far, which kind, which way, is there one
uniform vec2 uKind; // a card or blocks: now, before
uniform float uBoom; // seconds since the bang
uniform sampler2D tC; // please stand by
uniform float uCard,uCount,uAct;
const vec3 KEY=normalize(vec3(-.52,.78,.72));
vec3 wall(vec2 p) {
  // plywood, painted by somebody in a hurry
  vec2 s=p-uSg.xy;
  float a=atan(s.y,s.x)/TAU*18.,r=length(s),k=floor(a),f=abs(fract(a)-.5);
  vec3 c=mod(k,2.)<.5?vec3(.96,.60,.16):vec3(.88,.80,.58);
  c=mix(c,c*.82,smoothstep(.47,.5,f)*.7);
  c*=.80+.26*vn(vec2(p.x*2.,p.y*34.))+.10*vn(p*vec2(3.,90.));
  float hill=p.y-uDesk-.36-.20*sin(p.x*1.9+.6)-.06*sin(p.x*5.);
  c*=1.-.35*smoothstep(.10,.0,hill+.03)*step(0.,hill);
  if(hill<0.)c=mix(TEAL*1.35,vec3(.10,.42,.30),smoothstep(-.5,0.,hill))*(.78+.34*vn(vec2(p.x*26.,p.y*4.)));
  float board=abs(fract(p.x/1.22+.31)-.5)*1.22;
  return c*(1.-.45*smoothstep(.603,.610,board));
}
// how much of the lamp gets past the puppets
float shade(vec3 p,vec3 d,float far) {
  float t=.05,s=1.;
  for(int i=0;i<13;i++) {
    float h=map(p+d*t);
    s=min(s,9.*h/t);
    t+=clamp(h,.05,.35);
    if(s<.02||t>far)break;
  }
  s=clamp(s,0.,1.);
  return s*s*(3.-2.*s);
}
float wipe(vec2 p) {
  float k=uWipe.x*1.15-.06;
  if(uWipe.y<.5) {
    float a=fract(atan(p.x*uWipe.z,p.y)/TAU);
    return k-a;
  }
  if(uWipe.y<1.5)return (k*1.6-abs(p.x)*1.15)*.7;
  vec2 q=rot(uWipe.x*2.2*uWipe.z)*p;
  float a=abs(fract(atan(q.y,q.x)/TAU*6.)-.5)*2.;
  return (k*2.9-length(q)*(.62+.62*a))*.5;
}
vec3 stage(vec2 p) {
  vec2 w=(p-uView.xy)*uView.z;
  vec3 ro=vec3(0.,.25,7.),rd=normalize(vec3(w,0.)-ro);
  // everybody is between two planes, so the ray need not look for them anywhere else
  float t=(ro.z-.92)/-rd.z,back=(ro.z+1.5)/-rd.z,h=1.;
  for(int i=0;i<64;i++) {
    h=map(ro+rd*t);
    if(h<.0022||t>back)break;
    t+=h*.92;
  }
  vec3 P,N,a,glow=vec3(0.);
  float nap=.1,shine=0.;
  if(t>back||h>.03) {
    t=back;
    P=ro+rd*t;
    N=vec3(0.,0.,1.);
    a=wall(P.xy);
  } else {
    P=ro+rd*t;
    map(P);
    float g=gI,n=gN;
    N=nor(P,.004);
    map(P);
    gI=g;
    gN=n;
    a=paint(P,N,nap,shine,glow);
  }
  float d=max(dot(N,KEY),0.),wrap=max((dot(N,KEY)+nap)/(1.+nap),0.);
  float s=shade(P+N*.03,KEY,2.6);
  float ao=clamp(map(P+N*.10)/.10,0.,1.)*.45+clamp(map(P+N*.32)/.32,0.,1.)*.55;
  float rim=pow(1.-max(dot(N,-rd),0.),3.);
  vec3 c=a*(vec3(1.45,1.32,1.12)*mix(d,wrap,.6)*s+vec3(.34,.38,.46)*(.55+.45*N.y)*ao+vec3(.16,.09,.05)*ao);
  c+=a*rim*nap*(.5+.7*s)+vec3(.10,.09,.08)*rim*nap*.5;
  c+=shine*pow(max(dot(reflect(rd,N),KEY),0.),26.)*s;
  // the fire lights whoever is near it
  vec3 f=vec3(uSpark.xy,-.95)-P;
  c+=a*vec3(1.5,.62,.16)*uSpark.z*max(dot(N,normalize(f)),.12)/(1.+9.*dot(f,f))*1.6;
  c+=glow;
  // a clock on the desk's own front: it counts, and it does not stop at nothing
  if(uCount>-50.&&gI==DESK&&t<back) {
    vec2 q=(P.xy-vec2(uSg.x,uDesk-.27))/.62;
    float b=bx(q,vec2(.36,.22),.05);
    c=mix(c,vec3(.02),inside(b));
    float n=abs(uCount),e=min(seven((q-vec2(.16,0.))/.115,n)*.115,seven((q-vec2(-.04,0.))/.115,floor(n/10.))*.115);
    if(uCount<0.)e=min(e,sg(q,vec2(-.27,0.),vec2(-.18,0.)));
    c+=(inside(e-.016)*vec3(1.6,.34,.05)+vec3(.35,.05,.01)*exp(-max(e,0.)*26.))*step(b,0.);
  }
  // sparks
  if(uSpark.z>.01) {
    vec3 sp=vec3(uSpark.xy,-1.08),e=ro-sp;
    vec2 q=(ro.xy+rd.xy*((ro.z-sp.z)/-rd.z))-sp.xy;
    float lit=t>(ro.z-sp.z)/-rd.z-.08?1.:0.;
    float st=star6(rot(uT*3.)*q,.11*uSpark.z,.012);
    c+=lit*uSpark.z*(vec3(1.,.55,.16)*.05/(dot(q,q)*9.+.045)+vec3(1.2,1.1,.9)*inside(st));
    for(int i=0;i<7;i++) {
      float k=float(i),u=fract(uT*2.1+k*.143);
      vec2 z=vec2(cos(k*2.4+floor(uT*2.1+k*.143)),sin(k*2.4)*.8+.35)*u*.42-vec2(0.,u*u*.34);
      c+=lit*uSpark.z*vec3(1.4,.7,.2)*smoothstep(.020*(1.-u),.0,length(q-z)-.004);
    }
  }
  // before anybody lights it, the end of the rope is a star of pipe cleaner
  if(uSpark.w>.5) {
    vec2 q=(ro.xy+rd.xy*((ro.z+1.08)/-rd.z))-uSpark.xy;
    if(t>(ro.z+1.)/-rd.z)c=mix(c,IVORY*1.15*(.75+.4*vn(q*90.)),inside(star6(rot(.1*sin(uT))*q,.085,.021)));
  }
  // cotton wool for smoke, and paper for fire
  if(uBoom<3.2) {
    float b=uBoom;
    vec2 o=uSg.xy;
    for(int i=0;i<16;i++) {
      float k=float(i),g=h1(k*3.7),u=clamp(b*(1.1+.5*g)-.04*k*g,0.,2.6),an=k*2.4;
      if(u<=0.)continue;
      vec2 z=o+vec2(cos(an),sin(an)*.8-.1)*(1.-exp(-u*2.2))*(.45+1.5*g)+vec2(0.,-.10*u*u*(1.-g*.5));
      float r=(.30+.26*g)*(1.-exp(-u*5.))*smoothstep(3.,1.7,u+g*.6);
      vec2 q=w-z;
      float l=length(q);
      if(l<r*1.15) {
        vec3 n=vec3(q/max(r,.001),sqrt(max(0.,1.-l*l/(r*r))));
        float tuft=fb(q*9.+k*3.);
        vec3 m=mix(vec3(.40,.38,.40),vec3(1.02,.97,.90),clamp(dot(n,KEY)*.6+.45+(tuft-.5)*.9,0.,1.));
        m=mix(m,vec3(1.5,.50,.10),exp(-u*3.4)*.9);
        c=mix(c,m,smoothstep(r*1.10,r*.90,l+(tuft-.5)*.16*r));
      }
    }
    for(int i=0;i<26;i++) {
      float k=float(i),g=h1(k*5.1),an=k*2.4+g;
      vec2 z=o+vec2(cos(an),sin(an))*(1.-exp(-b*3.))*(.6+1.6*g)-vec2(0.,b*b*(.35+.3*g));
      vec2 q=rot(b*(4.+6.*g)+k)*(w-z);
      vec3 m=mod(k,3.)<1.?ORANGE*1.2:mod(k,3.)<2.?IVORY*1.1:TEAL*1.8;
      c=mix(c,m,inside(max(abs(q.x)-.045,abs(q.y)*(1.+2.*abs(sin(b*9.+k)))-.030))*smoothstep(3.1,2.4,b));
    }
  }
  // the edges of the picture are a little further from the lamps
  c*=1.-.22*dot(p,p)*.35;
  // the tube is bright by itself, so the tape is dark
  c*=.27;
  c=c/(c*.75+.80);
  return pow(clamp(c,0.,1.),vec3(1./2.2));
}
vec3 pic(vec2 p,float t) {
  // the picture slips once, slowly, and a card comes round; then the programme again
  float y=p.y*.5+.5+uCard,bar=fract(uCard)>0.?smoothstep(.045,.030,min(fract(y),1.-fract(y))):0.;
  p.y=fract(y)*2.-1.;
  if(mod(floor(y),2.)>.5)return texture(tC,vec2(p.x/2.6667+.5,.5-p.y*.5)).rgb*(1.-bar);
  vec2 m=(p-uView.xy);
  float k=uWipe.w>.5?wipe(m):1.;
  bool now=k>0.;
  other=now?uKind.x>.5:uKind.y>.5;
  wasOther=!now;
  vec3 c=stage(p);
  if(uWipe.w>.5) {
    float e=abs(k);
    c=mix(c,vec3(.98,.93,.82),smoothstep(.034,.026,e));
    c=mix(c,vec3(.93,.31,.07),smoothstep(.022,.014,e));
  }
  return c*(1.-bar);
}`;
