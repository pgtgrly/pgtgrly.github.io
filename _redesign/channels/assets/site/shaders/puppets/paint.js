/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What colour everything in the puppet programme is, and how it takes the light: felt, wool, painted wood, paper.
export const PAINT = `
uniform sampler2D tG; // letters for the blocks, eight in a row
uniform sampler2D tN; // the card of the app that is on
uniform sampler2D tM; // and of the one before
uniform float uSoot;
bool wasOther;
const vec3 ORANGE=vec3(.93,.29,.06),IVORY=vec3(.90,.84,.70),TEAL=vec3(.03,.30,.29),NIGHT=vec3(.022,.024,.034);
// two tall eyes that shut to a line, or go up to ^ ^ when f is below 0
float eyes(vec2 u,float gap,vec2 size,float f) {
  float s=sign(u.x);
  vec2 e=vec2(abs(u.x)-gap,u.y);
  if(f<-.5)return min(sg(e,vec2(-size.x*1.5,-size.y*.35),vec2(0.,size.y*.45)),sg(e,vec2(0.,size.y*.45),
      vec2(size.x*1.5,-size.y*.35)))-size.x*.5;
  return bx(e,vec2(size.x,max(size.y*(1.-f),size.x*.38)),size.x*.35);
}
float inside(float d) {
  return smoothstep(.008,-.008,d);
}
// the studio's mark, in thick paint on a wooden disc: x, y from -1 to 1
vec3 mark(vec2 p) {
  float r=length(p);
  vec3 c=mix(IVORY,vec3(.95,.34,.08),inside(r-.86));
  c*=.90+.16*vn(p*vec2(5.,60.));
  vec2 b=p-vec2(-.06,-.10);
  float d=length(b)-.50;
  vec2 k=rot(-.55)*b;
  d=min(d,bx(k-vec2(0.,.53),vec2(.16,.09),.03));
  vec3 ink=mix(vec3(.035,.032,.045),vec3(.10,.095,.12),smoothstep(-.1,.5,dot(b,vec2(-.7,.7))));
  c=mix(c,ink,inside(d));
  float cr=min(min(sg(b,vec2(.02,.44),vec2(.13,.24)),sg(b,vec2(.13,.24),vec2(-.03,.10))),min(sg(b,vec2(-.03,.10),
      vec2(.11,-.06)),min(sg(b,vec2(.11,-.06),vec2(.0,-.20)),sg(b,vec2(.0,-.20),vec2(.06,-.34)))));
  c=mix(c,IVORY,inside(cr-.028)*inside(length(b)-.49));
  return c;
}
// thin felt has a nap: it is lighter where it turns away
vec3 felt(vec3 a,vec3 q) {
  float n=vn(q.xy*46.+q.z*31.)*.6+vn(q.zy*90.+q.x*50.)*.4;
  return a*(.72+.52*n);
}
vec3 paint(vec3 p,inout vec3 N,out float nap,out float shine,out vec3 glow) {
  float g=gI;
  nap=.5;
  shine=0.;
  glow=vec3(0.);
  vec3 a=vec3(.5);
  if(g==FELT) {
    vec3 q=at(p,uB);
    a=ORANGE*.82;
    float t=length((q.xy-vec2(0.,-.76))*vec2(1.,.92))-.205;
    if(q.z>.1) {
      a=mix(a,vec3(.95,.72,.42),inside(t));
      a=mix(a,ORANGE*.45,inside(abs(t+.022)-.005)*step(.5,fract(atan(q.x,q.y+.76)*7.)));
      a=mix(a,TEAL*1.4,inside(star6(q.xy-vec2(0.,-.76),.055,.016)));
    }
    a=felt(a,q);
  } else if(g==HEADB) {
    vec3 h=headB(at(p,uB));
    a=felt(ORANGE,h);
    // the seam round the front
    float f=bx(h.xy-vec2(0.,.075),vec2(.385,.25),.12);
    if(h.z>.2)a*=1.-.5*inside(abs(f)-.006)*step(.45,fract((h.x+h.y)*17.));
    if(h.z>.2&&bx(h.xy-vec2(0.,.075),vec2(.34,.21),.09)<.004&&h.y>-.16) {
      a=felt(NIGHT*1.2,h*1.3);
      nap=.16;
      vec2 u=h.xy-vec2(uBf.y*.07,.075+uBf.z*.045);
      float e=eyes(u,.115,vec2(.036,.098),uBf.x);
      a=mix(a,vec3(.86,.95,.80),inside(e));
      glow+=vec3(.86,.95,.80)*inside(e)*.22;
    }
    if(abs(N.y)>.75&&abs(h.y+.2)<.2*uBf.w+.04&&h.z>-.1&&abs(h.y)<.345&&uBf.w>.04)a=felt(N.y>0.&&abs(h.x)<.22?vec3(.72,.23,.22):vec3(.26,.03,.05),h);
  } else if(g==EARB) {
    vec3 h=headB(at(p,uB));
    float r=length(h.yz-vec2(.04,0.));
    a=felt(mix(vec3(.97,.62,.25),ORANGE*.55,step(.075,r)),h);
  } else if(g==WIRE) {
    a=vec3(.05,.052,.06);
    nap=0.;
    shine=.5;
  } else if(g==TIP) {
    a=felt(vec3(1.,.50,.12),p*1.3);
    nap=.8;
  } else if(g==HAND)a=felt(IVORY,p);
  else if(g==MUG) {
    a=vec3(.86,.82,.72);
    nap=0.;
    shine=.35;
  } else if(g==SOCK) {
    vec3 q=at(p,uF);
    float an=atan(q.x,q.z),rib=sin(an*24.);
    N=normalize(N+vec3(cos(an),0.,-sin(an))*cos(an*24.)*.28);
    float s=q.y+.03*sin(q.y*60.)*.2;
    a=IVORY*.92;
    a=mix(a,TEAL*1.25,step(.5,fract((s+.05)/.30))*step(s,-.55));
    a*=.80+.20*rib;
    a*=.86+.28*vn(vec2(an*24./3.14,q.y*52.));
  } else if(g==COLLAR)a=felt(ORANGE,p)*(.72+.38*sin(atan(p.x-uF.x,p.z+.42)*13.));
  else if(g==HEADF) {
    vec3 h=headF(at(p,uF));
    float w=h.x*52.,v=(h.y+h.z*.35)*46.;
    a=IVORY*(.80+.16*sin(w+sin(v))*sin(v)+.2*vn(h.xy*30.));
    // a dark band of felt with two eyes on it
    float vis=bx(vec2(h.x,h.y-.205),vec2(.225,.098),.075);
    if(h.z>.02) {
      a=mix(a,NIGHT*1.3*(.8+.5*vn(h.xy*80.)),inside(vis));
      a*=1.-.6*inside(abs(vis-.016)-.005)*step(.45,fract((h.x+h.y)*17.));
      vec2 u=vec2(h.x-uFf.y*.05,h.y-.205-uFf.z*.03);
      float e=eyes(u,.090,vec2(.027,.060),uFf.x);
      a=mix(a,vec3(.80,.96,.88),inside(e));
      glow+=vec3(.80,.96,.88)*inside(e)*.22;
      if(vis<0.)nap=.12;
    }
    if(abs(N.y)>.55&&uFf.w>.05&&h.z>.0&&h.y<.0&&h.y>-.42&&(N.y<0.?h.y>-.13:true))a=felt(N.y>0.&&abs(h.x)<.10?vec3(.72,.23,.22):vec3(.26,.03,.05),h);
  } else if(g==NOSE) {
    a=NIGHT*(.8+vn(p.xy*70.));
    nap=.35;
  } else if(g==EARF)a=felt(TEAL*1.5,p);
  else if(g==BLOCK) {
    int i=int(gN+.5);
    vec4 b=uBlk[0];
    for(int k=0;k<8;k++)if(k<int(uMany)&&abs(uBlk[k].w-gN)<.25)b=uBlk[k];
    vec3 q=p-vec3(b.xy,.42);
    q.xy=rot(b.z)*q.xy;
    float late=step(.2,fract(gN)),w=vn(vec2(q.x*4.+float(i)*7.,q.y*60.));
    a=mix(vec3(.80,.56,.30),vec3(.66,.41,.19),w);
    vec2 u=q.xy/uBig;
    if(N.z>.5) {
      float f=bx(u,vec2(.80),.14);
      vec3 face=late>.5?vec3(.98,.66,.10):IVORY;
      a=mix(a,face*(.88+.18*vn(q.xy*vec2(9.,70.))),inside(f*uBig));
      float s=texture(tG,vec2((clamp(u.x*.5+.5,0.,1.)+floor(gN))/8.,.5-u.y*.5)).r;
      a=mix(a,vec3(.025,.045,.085),s*step(f,0.));
    }
    nap=.1;
    shine=.12;
  } else if(g==PENG) {
    vec3 q=(p-uPg.xyz)/uPg.w;
    q.xy=rot(.08*sin(uT*2.3))*q.xy;
    a=vec3(.05,.27,.62);
    if(q.z>.0) {
      a=mix(a,IVORY*1.05,inside(length((q.xy-vec2(0.,-.18))*vec2(1.,.72))-.46));
      a=mix(a,IVORY*1.05,inside(length(vec2(abs(q.x)-.20,q.y-.50))-.235));
      a=mix(a,NIGHT,inside(length(vec2(abs(q.x)-.20,q.y-.50)*vec2(1.,.75))-.082));
    }
    if(q.z>.42&&length((q.xy-vec2(0.,.36))*vec2(.6,1.))<.12||q.y<-.74)a=vec3(1.,.50,.07);
    a=felt(a,q*.6);
  } else if(g==CARD) {
    vec2 u=(p.xy-uTile.xy)/uTile.zw*.5+.5;
    a=IVORY*.8;
    if(N.z>.5) {
      vec2 v=vec2(u.x,1.-u.y*.2);
      a=pow((wasOther?texture(tM,v):texture(tN,v)).rgb,vec3(2.2));
    }
    nap=.05;
  } else if(g==DESK) {
    float top=step(.6,N.y);
    a=mix(TEAL*1.1,felt(vec3(.10,.30,.24),p),top);
    if(top<.5) {
      float k=floor(p.x/.42+.5),f=abs(fract(p.x/.42+.5)-.5)*.42;
      a=mod(k,2.)<.5?ORANGE*.80:IVORY*.85;
      a*=.80+.24*vn(vec2(p.x*46.+k*9.,p.y*2.))+.08*h1(k);
      a*=1.-.6*smoothstep(.200,.209,f);
      a*=1.-.25*smoothstep(-.10,-.02,p.y-uDesk);
    }
    nap=.1;
    shine=.05;
  } else if(g==SIGN) {
    vec2 q=(p.xy-uSg.xy)/uSg.z;
    if(N.z<=.5)a=IVORY*.6;
    else if(other) {
      // A little flywheel on the painted plywood. The brush strokes turn
      // under the fixed studio light, with a moving glint on the gilt trim.
      q=rot(uSwivel)*q;
      vec2 uv=(q*vec2(.5,-.5)+.5)*vec2(1.,.8);
      a=pow((wasOther?texture(tM,uv):texture(tN,uv)).rgb,vec3(2.2));
      float h=sin(uSwivel*4.+q.x*2.8+q.y*.64);
      glow+=a*(.13+.38*pow(max(h,0.),9.)*smoothstep(.68,.98,length(q)));
    } else a=mark(q);
    nap=.08;
    shine=.18;
  } else if(g==ROPE) {
    float al;
    rope(p,al);
    a=vec3(.66,.50,.30)*(.75+.35*sin(al*230.+(p.x-p.y)*30.));
  }
  if(uSoot>0.&&g<13.) {
    float s=smoothstep(.98-.50*uSoot,1.10-.50*uSoot,fb(p.xy*5.2+p.z*2.)+.25);
    a=mix(a,vec3(.045,.038,.034),s*.80);
    glow*=1.-s*.5;
  }
  return a;
}
`;
