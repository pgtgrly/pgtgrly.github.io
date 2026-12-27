/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What each stuff looks like close by: the painted back wall of a chamber, liquids, loose grains and solid things.
import { dye } from './light.js';

const WALL = `
vec4 N(vec2 p){ return texture(uN,p); }
vec3 h3(vec2 p){ return rnd(ivec2(p)+9000,91); }
uvec4 at(ivec2 p){ return texelFetch(uS,clamp(p,ivec2(0),ivec2(uWH)-1),0); }
vec3 L4[4]; // the light that comes from each of the four corners
vec3 lit(vec2 n,float z){
  const vec2 D[4]=vec2[4](vec2(.707,.707),vec2(-.707,.707),vec2(-.707,-.707),vec2(.707,-.707));
  vec3 s=vec3(0);
  for(int k=0;k<4;k++) s+=L4[k]*max(0.,z+dot(n,D[k]));
  return s*.5;
}
vec3 beam(vec2 p,int k){ vec2 q=clamp((p-uO)/3.,vec2(.5),uL-.5); return texture(uC,(vec2(k&1,k>>1)*uL+q)/(2.*uL)).rgb; }
void light(vec2 p){ for(int k=0;k<4;k++) L4[k]=beam(p,k); }
float caust(vec2 p){
  vec2 w=vec2(uTime*.018,uTime*.011);
  float a=N(p*.0052+w).r-N(p*.0066-w.yx+.37).g;
  return pow(max(0.,1.-abs(a)*3.4),3.)*.62;
}
vec3 back(vec2 p,int ch,vec3 A){
  vec4 v=uCave[ch];
  vec2 b=p+vec2(0,(uView.y+uRes.y*uPx*.5-(v.y+v.w)*.5)*.16), g=b/1.25, sz=max(v.zw-v.xy,vec2(1)), u=(b-v.xy)/sz;
  vec3 h=h3(floor(g));
  float an=(N(b*.0011+float(ch)*.31).b-.5)*5.;
  vec2 d=vec2(cos(an),sin(an));
  float st=N(vec2(dot(b,d)*.0016,dot(b,vec2(-d.y,d.x))*.017)+float(ch)*.17).g, bl=N(b*.0028+.5).r; // strokes of paint
  float y=u.y+(st-.5)*.5+(bl-.5)*.35+(h.x-.5)*.16, glow=1.;
  vec3 T=uPal[ch*4], M=uPal[ch*4+1], B=uPal[ch*4+2], K=uPal[ch*4+3];
  vec3 c=mix(mix(T,M,smoothstep(.0,.5,y)),B,smoothstep(.45,1.05,y));
  if(uDisc.w>0.&&ch==1){ // the studio's orange disc and its rim
    float r=length(p-uDisc.xy)/uDisc.z+(h.y-.5)*.02;
    // The sand is backlit through smoked glass. Fine iron filings, a
    // pair of tumbling stars or rain running off the lower rim.
    if(uDisc.w>1.5&&r<1.17){
      vec2 e=(p-uDisc.xy)/uDisc.z;
      float a=atan(e.y,e.x);
      bool iron=uDisc.w<2.5, comet=uDisc.w<3.5;
      vec3 ink=iron?vec3(.05,.054,.128):comet?vec3(.085,.032,.16):vec3(.008,.061,.116);
      vec3 brass=iron?vec3(1.,.40,.048):comet?vec3(1.,.43,.20):vec3(.12,.64,.90);
      vec3 rim=mix(brass,vec3(1.,.91,.57),.45+.42*sin(a-.92));
      float grain=st*.42+h.z*.58;
      float w=abs(r-.96);
      float dots=smoothstep(.92,.997,sin(a*42.));
      float mote=0.;
      if(iron){
        float bands=sin(63.*length(vec2(abs(e.x)-.38,e.y+.32)));
        mote=smoothstep(.78,1.,bands)*smoothstep(.56,.93,r)*step(.36,h.z)*(.72+.28*sin(a*7.+2.*uTime));
      } else if(comet){
        float arc=mod(a-uTime*.77,3.141593);
        mote=exp(-abs(r-.845)*56.)*exp(-arc*2.);
        mote+=1.-smoothstep(.023,.077,length(vec2(r-.845,abs(arc-.05))));
      } else {
        float v=e.y+sin(e.x*8.-uTime*1.6)*.047;
        mote=smoothstep(.16,.82,v)*(.68+.32*sin(v*37.));
        mote+=smoothstep(.78,1.,sin(e.x*31.+h.x))*smoothstep(.62,.98,r)*step(.73,fract(e.y*.75-uTime*.86+h.z*.09));
      }
      vec3 pane=ink*(.44+.85*grain)+rim*(.34+grain)*mote;
      if(w<.022||r>1.072||w<.074&&dots>.34) pane=rim*(.61+grain);
      if(r>1.115)pane=ink*2.;
      return pane*(.84+.22*grain+.18*min(A,vec3(1.6)));
    }
    if(r<1.11){
      c=r<1.?mix(vec3(1.,.355,.12),vec3(.93,.22,.05),smoothstep(-.5,1.,(p.y-uDisc.y)/uDisc.z)+(st-.5)*.7):vec3(.93,.90,.80)*(.85+.3*st);
      return c*(.42+.22*st+min(A,vec3(1.6))*.38)*(1.+.25*(h.z-.5));
    }
  }
  float am=ch==4?.36:1.;
  for(int k=0;k<3;k++){ // three rows of far rocks
    float f=float(k), hy=(ch==4?.62:.50)+.15*f-am*(N(vec2(b.x*(.00075+.0005*f)+f*.37+float(ch)*.21,.3)).r-.5)*.85-(N(vec2(b.x*.006,.7+f*.1)).g-.5)*.10;
    float e=u.y-hy+(h.x-.5)*.012;
    if(e>0.){
      c=mix(c,mix(T,B,.25+.3*f)*(.78-.24*f)*(.75+.5*st),.62);
      glow=1.-.16*(f+1.);
      c+=K*.25*smoothstep(.03,0.,e)*h.y;
    }
  }
  c*=.80+.55*h.y;
  if(h.z>.972) c=mix(c,K,.42); else if(h.z<.04) c=mix(c,T.bgr,.35);
  return c*(uLow[ch].rgb+A*glow);
}`;

const LOOSE = `
vec3 sand(uint a,float k){
  const vec3 S[8]=vec3[8](vec3(.93,.66,.27),vec3(.90,.42,.20),vec3(.87,.27,.30),vec3(.72,.26,.52),vec3(.30,.36,.72),vec3(.16,.60,.66),vec3(.42,.72,.42),vec3(.96,.86,.62));
  float t=float(a)/255.*8.;
  int i=int(t)&7;
  return mix(S[i],S[(i+1)&7],fract(t))*(.62+.62*k)+(k>.93?.25:0.);
}
vec3 grain(uint id,uint a,float k,vec3 A,out vec3 em){
  em=vec3(0);
  if(id==SAND) return sand(a,k);
  if(id==SNOW){ vec3 c=vec3(.88,.94,1.)*(.85+.2*k); em=c*(A*.4+.015); return c; }
  if(id==GOLD){
    vec3 c=mix(vec3(1.,.66,.12),vec3(1.,.90,.50),k);
    em=c*(.16+A*.3);
    if(fract(k*9.+uTime*.6)>.96) em+=vec3(1.4,1.1,.5)*(A+.2);
    return c;
  }
  if(id==POWDER) return k>.93?vec3(.8,.35,.15):mix(vec3(.07,.07,.09),vec3(.30,.29,.36),k*k);
  if(id==ASH) return vec3(.34,.32,.34)*(.5+.7*k);
  if(id==SEED) return vec3(.75,.55,.30)*(.6+.6*k);
  if(id==RUBBLE){ em=vec3(1.7,.30,.03)*smoothstep(.55,1.,k)*(.5+min(1.,A.r)); return vec3(.13,.10,.10)*(.6+.8*k); }
  return vec3(.10,.10,.12)*(.6+1.3*k);
}`;

const WET = `
const vec3 INK[7]=vec3[7](vec3(.10,.42,.55),vec3(1.,.13,.10),vec3(.10,.30,1.),vec3(1.,.62,.05),vec3(.12,.85,.45),vec3(.95,.15,.75),vec3(.55,.75,.05));
vec3 hue(float t){ return clamp(abs(fract(t+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.); }
vec3 molten(vec2 p,float k,float up){
  vec2 fl=vec2(uTime*.006,sin(uTime*.05)*.01);
  float t=N(p*.0045+fl).r*.55+N(p*.013-fl*1.7).g*.35+N(p*.05+fl).b*.2+k*.12;
  t=smoothstep(.36,.80,t+up);
  return mix(vec3(.16,.012,.004),vec3(1.9,.27,.022),t)+vec3(2.2,1.05,.20)*pow(t,5.);
}
// a lake doubles what stands over it
vec3 mirror(vec2 p,int ch,vec3 bk){
  float dp=p.y-uLow[ch].w;
  vec2 m=vec2(p.x+(N(vec2(p.x*.004,p.y*.045)+uTime*.03).r-.5)*(7.+dp*.35),uLow[ch].w-dp*1.5);
  vec3 A=vec3(0), he;
  for(int k=0;k<4;k++) A+=beam(m,k)*.25;
  bk=mix(bk*.6,back(m,ch,A*1.15+.02)+A*.06,.75*exp(-dp*.004));
  uvec4 s=at(ivec2(m));
  if(s.r>=ASH&&s.r!=ROCK&&s.r!=SPOUT){
    uint id=s.r==PACK||s.r==BODY?s.b:s.r==PICT?SAND:s.r;
    vec3 c=id==PLANT||id==PETAL?vec3(.25,.42,.14):grain(id,s.a,.5,A,he);
    bk=mix(bk,c*(A*1.5+.10)+he*.6,.86*exp(-dp*.003));
  }
  return bk;
}
vec3 liquid(uvec4 s,vec2 p,int ch,vec3 A,vec3 hh,float edge){
  ivec2 ip=ivec2(floor(p));
  if(s.r==WATER){
    int dy=min(int(s.a>>1u),6);
    vec2 rf=(N(p*.0085+vec2(uTime*.02,uTime*.03)).rg-.5)*13.;
    vec3 bk=back(p+rf+vec2(0,5.),ch,A*1.2+.03), ti=INK[dy];
    float ca=caust(p), top=at(ip-ivec2(0,2)).r<=SMOKE?1.:0., clear=dy>0?0.:1.;
    if(uLow[ch].w>0.&&dy==0){ bk=mirror(p,ch,bk); ti=mix(ti,vec3(.75,.85,.95),.6); }
    vec3 c=bk*mix(vec3(1),ti,.72)*1.1+ti*(A*mix(.75+2.2*ca,.34+1.5*ca,clear)+mix(.05,.012,clear));
    return c+top*(A*.9+.05)*vec3(.8,.95,1.)+.02*ca*ti;
  }
  if(s.r==LAVA) return molten(p,fract(float(s.g)*.037),at(ip-ivec2(0,3)).r<=SMOKE?.16:0.)*(.72+.5*hh.x);
  if(s.r==OIL){
    float i=N(p*.01+uTime*.01).r;
    vec3 c=mix(vec3(.10,.055,.02),vec3(.35,.20,.05),i)*(A*2.+.05)+hue(i*3.)*.05*edge;
    return s.b>0u?c+vec3(2.,.7,.12):c;
  }
  if(s.r==ACID) return vec3(.35,.95,.10)*(.25+A)+vec3(.2,.5,.04)*caust(p*1.7);
  return vec3(1.,.36,.22)*(A*1.5+.05);
}`;

const SOLID = `
struct Skin { vec3 c, em; float gloss, z; };
void rock(vec2 p,float sp,inout Skin s){
  float b=N(p*vec2(.0018,.0062)+N(p*.002).r*.12).r, m=N(p*.011).g, bd=N(vec2(p.x*.0009,p.y*.0075+N(p*.0016).r*.35)).g;
  s.c=mix(vec3(.17,.115,.125),vec3(.44,.31,.25),b*b)*(.55+.55*m)*(.72+.56*sp);
  if(sp>.985) s.c*=2.2;
  s.em=mix(vec3(.010,.0085,.0125),vec3(.031,.019,.016),smoothstep(.42,.72,bd))*(.55+.8*b)*(.55+.9*sp);
  if(sp>.992) s.em+=vec3(.05,.035,.025);
  s.z=.30;
}
void wood(vec2 p,float sp,float k,bool burning,inout Skin s){
  float w=N(vec2(p.x*.030+N(p*.004).r*.5,p.y*.0022)).r, r=N(vec2(p.x*.11,p.y*.006)).g;
  s.c=mix(vec3(.46,.19,.07),vec3(1.05,.66,.30),smoothstep(.25,.8,w*.7+r*.35))*(.8+.35*sp);
  if(!burning) return;
  float cr=N(p*.03+uTime*.03).r;
  s.c*=.16;
  s.em=vec3(3.,.62,.07)*smoothstep(.45,.8,cr+.2*sp)*(.55+.25*sin(uTime*5.+k*20.));
}
// sandstone: beds laid down one on another, some of them at a slant, with a crack here and there
void stone(vec2 p,float sp,inout Skin s){
  float bend=N(p*.0016).r, bed=p.y*.036+bend*5.+p.x*.006*sign(sin(p.y*.05+bend*4.)), t=fract(bed), i=floor(bed);
  float k=fract(sin(i*12.9898)*43758.55), fine=N(vec2(p.x*.0012,bed*.21)).g;
  s.c=mix(mix(vec3(.78,.26,.15),vec3(1.,.66,.38),k),vec3(1.,.88,.66),smoothstep(.45,.72,fine)*.8);
  s.c=mix(s.c,vec3(.50,.17,.20),step(.86,k)*.8)*(.70+.5*sp)*(1.-.45*smoothstep(.90,1.,t));
  if(sp>.96) s.c*=1.5;
  s.em=s.c*.03;
}
void ice(vec2 p,int ch,vec3 A,vec2 nn,float sp,inout Skin s){
  vec2 rf=nn*9.+(N(p*.012).rg-.5)*12.;
  float cr=pow(max(0.,1.-abs(N(p*.016).r-N(p*.021+.4).g)*7.),4.);
  vec3 c=mix(vec3(.42,.80,.95),vec3(.92,.99,1.),.35*sp+.5*cr);
  s.em=back(p+rf,ch,A*1.4+.05)*vec3(.45,.75,.9)*.55+A*c*.55+vec3(.02,.06,.085);
  s.c=c*.75; s.gloss=1.1;
}
void leaf(uint id,uint g,float k,float sp,vec3 A,bool burning,inout Skin s){
  if(burning) s.em=vec3(2.,.7,.1);
  if(id==PLANT){ s.c=mix(vec3(.09,.30,.10),vec3(.60,.86,.24),fract(k*3.7)*.75+.25*sp); s.em+=s.c*(A*.4+.02); return; }
  int f=int(g)%5;
  s.c=(f==0?vec3(1.,.40,.55):f==1?vec3(1.,.95,.86):f==2?vec3(.60,.42,1.):f==3?vec3(1.,.74,.12):vec3(1.,.30,.16))*(.8+.4*sp);
  s.em+=s.c*(A*.5+.03);
}
// a liquid that has taken somebody's shape
void drink(uint id,vec2 p,int ch,vec3 A,vec2 nn,float k,inout Skin s){
  if(id==LAVA){ s.c=vec3(.05); s.em=molten(p*1.4,k,.02+.10*k)*(.35+.75*k*k); return; }
  s.gloss=2.4;
  if(id==WATER){
    vec3 bk=back(p+nn*20.+(N(p*.0085+uTime*.02).rg-.5)*13.,ch,A*1.2+.04);
    s.c=vec3(.40,.80,.95)*.5; s.em=bk*vec3(.40,.70,.90)+vec3(.05,.34,.55)*(A*(.45+1.6*caust(p*1.6))+.05);
  }
  else if(id==ACID){ s.c=vec3(.30,.80,.10)*.5; s.em=vec3(.30,.90,.08)*(.16+A*.7+.5*caust(p*1.7)+.12*k); }
  else { float i=N(p*.016+uTime*.02).r; s.c=vec3(.10,.055,.02)*(.7+.6*k); s.em=hue(i*3.)*.10*(A+.10)+vec3(.012,.007,.003); s.gloss=3.2; }
}
Skin skin(uvec4 so,vec2 p,int ch,vec3 A,vec3 hh,vec2 nn){
  bool walks=so.r==BODY;
  uint id=walks?so.b:so.r;
  float k=float(so.g)/255., sp=walks?k:hh.x;
  bool burning=!walks&&so.b>0u;
  Skin s=Skin(vec3(0),vec3(0),0.,.42);
  if(id==ROCK||id==SPOUT||id==DRAIN) rock(p,sp,s);
  else if(id==WOOD) wood(p,sp,k,burning,s);
  else if(id==ICE) ice(p,ch,A,nn,sp,s);
  else if(id==GLASS){ s.em=back(p+nn*16.,ch,A*1.2+.04)*.9+vec3(.012,.02,.022); s.c=vec3(.75,.92,.95)*.55; s.gloss=2.2; }
  else if(id==WAX){ s.c=mix(vec3(.86,.16,.11),vec3(1.,.42,.25),N(p*.007).r)*(.92+.16*sp); s.em=s.c*A*.75+vec3(.05,.008,.006); s.gloss=.35; }
  else if(id==PLANT||id==PETAL) leaf(id,so.g,k,sp,A,burning,s);
  else if(id==STONE) stone(p,sp,s);
  else if(id==IRON){ s.c=vec3(.050,.052,.060)*(.8+.5*sp); s.gloss=1.3; s.em=vec3(.004,.004,.006); }
  else if(id==CHARGE){
    s.c=so.a>0u?mix(vec3(.030,.028,.036),vec3(.10,.095,.12),sp*sp):mix(vec3(.17,.17,.25),vec3(.50,.50,.66),sp*sp);
    if(sp>(so.a>0u?.975:.94)) s.c=vec3(1.3,1.15,1.);
    if(k>.94) s.c=vec3(.75,.30,.12);
    s.em=s.c*.022;
  }
  else if(id==PACK){
    s.c=grain(so.b,so.a,k,A,s.em)*(.70+.35*sp);
    s.em=s.em*.7+s.c*(A*.32+.030); s.gloss=.35; s.z=.36;
  }
  else if(id==PICT){ s.c=sand(so.a,k)*(.85+.52*sp);
    s.em=s.c*(.28+.35*smoothstep(.84,.99,k)); }
  else if(id==DRIFT){ s.c=vec3(.90,.95,1.)*(.86+.2*sp); s.em=s.c*(A*.35+vec3(.016,.034,.085)); }
  else if(id==GLOW){ s.c=vec3(.5); s.em=vec3(1.05,1.40,1.12)*(.85+.3*k); }
  else if(id==BONE){ s.c=vec3(.96,.93,.83)*(.86+.2*sp)*(.9+.15*N(p*.01).r); s.em=s.c*vec3(1.,.93,.80)*(A*.45+(walks?.05:.24)); }
  else if(id<=LAVA) drink(id,p,ch,A,nn,k,s);
  else { s.c=grain(id,so.a,k,A,s.em)*1.05; s.em=s.em*.8+s.c*(A*.40+.045); s.gloss=.25; }
  return s;
}
vec3 thing(uvec4 so,vec2 p,int ch,vec3 A,vec3 hh,vec2 nn,vec2 gn,float edge){
  bool wall=so.r==ROCK||so.r==SPOUT||so.r==DRAIN;
  float most=so.r==BODY?.55:so.r==PICT?.40:99.; // right beside a flame they would be all white
  A*=min(1.,most/max(A.r,max(A.g,A.b)));
  Skin s=skin(so,p,ch,A,hh,nn);
  vec3 dif=lit(nn+gn*(s.gloss>1.?.15:.8),s.z)*(wall?1.25:2.0);
  if(so.r==PICT) dif=vec3(dot(dif,vec3(.3))); // its own colours, not those of the disc it lies on
  dif*=min(1.,most*1.9/max(dif.r,max(dif.g,dif.b)));
  vec3 sh=lit(nn*2.6,-.35)*s.gloss;
  sh*=min(1.,most/max(sh.r,max(sh.g,sh.b)));
  vec3 r=s.c*(dif+(wall?0.:.135))+s.em+sh*edge;
  return wall?r:r*(.86+.24*smoothstep(.0,.5,edge));
}`;

export const STUFFS = `${dye}${WALL}${LOOSE}${WET}${SOLID}`;
