/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The room is worked out once by following rays through it. What is kept is how much of each light reaches every spot:
// the television, the lamp, the street outside. So the room can answer the programme in every frame.
import { HEAD, SOLID, CAM } from './common.js';
import { THINGS } from './things.js';

export const BAKE = `${HEAD}${SOLID}${CAM}${THINGS}
float dark(vec3 p,vec3 d,float far,float k) {
  float t=.012,s=1.;
  for(int i=0;i<26;i++) {
    float h=map(p+d*t);
    if(gId==5.)h=max(h,.02);
    s=min(s,k*h/t+.02);
    t+=clamp(h,.008,.07);
    if(s<.01||t>far)break;
  }
  s=clamp(s,0.,1.);
  return s*s*(3.-2.*s);
}
vec3 grain(vec2 p,vec3 a,vec3 b) {
  p.y+=.03*vn(p*vec2(1.4,6.))+.012*vn(p*vec2(5.,30.));
  float r=fb(vec2(p.x*1.6,p.y*46.)),f=vn(vec2(p.x*9.,p.y*420.));
  return mix(a,b,smoothstep(.22,.78,r))*(.78+.3*f);
}
void main() {
  vec2 px=mix(uArea.xy,uArea.zw,uv);
  vec3 ro=eye(),rd=ray(px),p;
  float t=max((ro.z-.62)/max(-rd.z,.01),.0),h=1.;
  int n=0;
  for(;n<130;n++) {
    p=ro+rd*t;
    h=map(p);
    if(h<.0004*t||t>7.)break;
    t+=h*.86;
  }
  map(p);
  float id=gId;
  // the front of the tube
  bool tube=false;
  vec3 q=vec3(0.);
  {
    float s=(ro.z+.01)/-rd.z;
    for(int i=0;i<5;i++) {
      q=ro+rd*s;
      s-=(q.z-glassZ(q.xy))/rd.z;
    }
    q=ro+rd*s;
    if(s<t&&b2(q.xy,vec2(.335,.255),.06)<0.)tube=true;
  }
  oA=vec4(0.);
  oB=vec4(0.);
  oC=vec4(0.);
  oD=vec4(0.);
  if(tube) {
    oD=vec4(q.x/.64+.5,q.y/.48+.5,1.,0.);
    oC=vec4(0.,0.,0.,1.);
    return;
  }
  vec3 N=nor(p,.0007),al=vec3(.2),n0=N;
  float ro_=.6,sp=.04,em=0.;
  if(id<.5) {
    vec2 w=p.xy;
    vec2 g=vec2(w.x/.125,w.y/.17);
    g.x+=mod(floor(g.y),2.)*.5;
    vec2 f=fract(g)-.5;
    f*=vec2(.125,.17);
    float a=length(f*vec2(1.,.72));
    float pat=smoothstep(.0035,.0015,abs(a-.048))+smoothstep(.003,.001,abs(a-.040))*.7+
        smoothstep(.016,.013,length(f*vec2(1.3,.6)));
    vec2 f2=abs(f)-vec2(.0625,.085);
    pat+=smoothstep(.014,.011,abs(f2.x)+abs(f2.y));
    al=mix(vec3(.155,.125,.088),vec3(.285,.205,.115),clamp(pat,0.,1.)*.62)*(.86+.28*fb(w*vec2(3.,2.)));
    al*=.92+.16*vn(w*vec2(700.,190.));
    sp=.03;
  } else if(id<1.5) {
    bool top=N.y>.6;
    al=grain(top?p.xz*vec2(1.,1.)+3.:p.xy+vec2(floor((p.x+3.)/.52)*3.1,1.),vec3(.085,.034,.014),
        vec3(.30,.135,.052));
    ro_=.18;
    sp=top?.06:.045;
    if(length(vec3(abs(abs(p.x)-.26),p.y+.60,p.z-.293))<.0185) {
      al=vec3(.72,.46,.17);
      sp=.5;
      ro_=.3;
    }
    if(top) {
      float ring=abs(length(p.xz-vec2(.40,.17))-.036);
      al*=1.-.18*smoothstep(.003,.001,ring);
    }
  } else if(id<2.5) {
    float face=b2(p.xy-vec2(0.,-.0425),vec2(.364,.3065),.02);
    bool front=p.z>-.035&&face<.001;
    if(front) {
      al=vec3(.016,.015,.015)*(1.+.3*vn(p.xy*900.));
      ro_=.28;
      sp=.045;
      vec2 s=p.xy;
      if(s.y<-.268&&p.z<-.004&&s.x<-.05&&s.x>-.345&&s.y>-.352) {
        float l=abs(fract(s.x/.0088)-.5);
        if(l<.27) {
          al*=.12;
          sp=0.;
        }
      }
      if(s.y<-.27&&length(s-vec2(.300,-.314))<.0195||s.y<-.27&&length(s-vec2(.240,-.314))<.0195) {
        vec2 o=s-vec2(s.x>.27?.300:.240,-.314);
        float a=atan(o.y,o.x),r=length(o);
        al=vec3(.55,.52,.47);
        sp=.5;
        ro_=.35;
        if(p.z<.008)N=normalize(N+vec3(o/r,0.)*.5*sin(a*40.));
        else {
          N=normalize(vec3(o.yx*vec2(-1.,1.)/max(r,.001)*.12*sin(r*2600.),1.));
          if(abs(o.x*(s.x>.27?.8:-.3)+o.y*.6)<.0016&&dot(o,vec2(s.x>.27?-.6:.9,.8))>0.)al=vec3(.03);
        }
      }
      if(length(s-vec2(.196,-.314))<.0052) {
        al=vec3(.6,.02,.01);
        em=.35;
      }
      vec2 m=s-vec2(.09,-.314);
      float rr=length(m);
      if(rr<.0165) {
        al=vec3(.70,.66,.58);
        sp=.4;
        ro_=.3;
        if(rr>.0145)N=normalize(vec3(m/rr,.8));
        for(int i=0;i<3;i++) {
          float a=float(i)*PI/3.;
          vec2 u=vec2(cos(a),sin(a));
          if(abs(dot(m,vec2(-u.y,u.x)))<.0021&&abs(dot(m,u))<.010)al=vec3(.72,.17,.03);
        }
      }
    } else {
      bool sd=abs(N.x)>.6;
      al=grain(sd?p.zy:p.xy*vec2(1.,1.)+vec2(0.,p.z),vec3(.075,.028,.012),vec3(.34,.15,.058));
      ro_=.22;
      sp=.05;
      if(p.z<-.36&&abs(p.y)<.24&&p.y<.27)al*=1.;
    }
  } else if(id<3.5) {
    al=p.y>.316?vec3(.72,.70,.66):vec3(.02);
    sp=p.y>.316?.6:.05;
    ro_=.2;
  } else if(id<4.5) {
    vec3 l=p-vec3(LAMP.x,0.,LAMP.z);
    al=l.y<-.235?mix(vec3(.05,.13,.125),vec3(.10,.23,.20),fb(vec2(atan(l.z,l.x)*3.,l.y*30.))):vec3(.6,.4,.16);
    sp=l.y<-.235?.09:.5;
    ro_=.12;
  } else if(id<5.5) {
    float a=atan(p.z-LAMP.z,p.x-LAMP.x),y=p.y-LAMP.y;
    al=vec3(.62,.50,.34);
    em=mix(.26,1.,smoothstep(.135,-.02,abs(y+.035)))*(.93+.07*sin(a*150.))*(.95+.05*vn(vec2(a*60.,y*900.)));
    if(abs(y)>.108)em*=.35;
    sp=0.;
  } else if(id<6.5) {
    if(p.y<-.252&&length((p-vec3(-.70,0.,-.42)).xz)<.09) {
      al=vec3(.34,.13,.07)*(.8+.4*vn(p.xy*90.));
    } else {
      al=mix(vec3(.030,.085,.026),vec3(.085,.17,.045),vn(p.xy*30.));
      sp=.05;
      ro_=.35;
    }
  } else if(id<7.5) {
    float y=p.y+.366;
    vec3 c=y<.019?vec3(.27,.045,.03):y<.053?vec3(.055,.12,.14):vec3(.42,.30,.12);
    bool pg=abs(N.x)>.7&&false;
    al=c*(.8+.3*vn(p.xy*400.));
    if(N.z>.7&&fract(p.x*4.+floor(y*30.)*.37)<.45&&abs(fract(y/.0345+.05)-.5)<.12)al=mix(al,vec3(.7,.55,.28),
        .7);
  } else if(id<8.5) {
    al=vec3(.62,.58,.50);
    sp=.07;
    ro_=.12;
    vec3 g=p-vec3(.545,-.386,.10);
    if(length(g.xz)<.0335&&g.y<.075) {
      al=vec3(.17,.06,.018);
      sp=.05;
    } else if(abs(g.y-.035)<.009)al=vec3(.60,.12,.035);
  } else {
    al=vec3(.019,.018,.020)*(1.+.25*vn(p.xy*1500.));
    ro_=.35;
    sp=.045;
    if(N.z>.6) {
      for(int i=0;i<15;i++) {
        vec4 k=uKeys[i];
        if(k.z<=0.)continue;
        vec2 m=p.xy-k.xy;
        float d=b2(m,k.zw,min(k.w*.42,.0055));
        if(d<.0022) {
          float r=clamp(-d/.0032,0.,1.);
          vec2 g=vec2(b2(m+vec2(.0002,0.),k.zw,min(k.w*.42,.0055))-d,
              b2(m+vec2(0.,.0002),k.zw,min(k.w*.42,.0055))-d)/.0002;
          if(d>0.)al*=.25;
          else {
            N=normalize(vec3(g*(1.-r)*1.1,1.));
            al=i<9?vec3(.058,.057,.062):i==11?vec3(.30,.052,.012):i==14?vec3(.052,.075,.085):vec3(.085,.083,
                .088);
            sp=.035;
            ro_=.5;
          }
        }
      }
    }
  }
  vec3 V=-rd,P=p+N*.002;
  // how much of the tube's light arrives here, left half and right half
  vec2 tl=vec2(0.);
  for(int i=0;i<2;i++) {
    for(int j=0;j<2;j++) {
      vec3 s=vec3((i==0?-1.:1.)*(.09+.13*float(j)),(j==0?.10:-.12),.004)-P;
      float d2=dot(s,s);
      vec3 d=s/sqrt(d2);
      float c=max(dot(N,d),0.),e=max(-d.z*-1.*-1.,0.);
      e=max(-d.z,0.);
      if(c*e>0.) {
        float f=c*e/(d2+.02)*.085;
        if(j==1||i==0)f*=1.;
        vec3 H=normalize(d+V);
        f+=sp*pow(max(dot(N,H),0.),mix(240.,14.,ro_))*e*1.2/(max(dot(al,vec3(.33)),.03));
        tl[i]+=f*dark(P,d,sqrt(d2)-.03,14.);
      }
    }
  }
  float ao=1.;
  for(int i=1;i<6;i++) {
    float r=.012*float(i*i)*.5+.004;
    ao-=max(0.,r-map(P+N*r))/r*(.26/float(i)+.05);
  }
  ao=clamp(ao,0.,1.);
  // everything the picture throws forward comes back off the rest of the room, softly
  float bounce=ao*(.32+.68*max(dot(N,normalize(vec3(0.,.22,1.))),0.));
  vec3 ld=LAMP+vec3(0.,-.03,0.)-P;
  float l2=dot(ld,ld);
  vec3 ln=ld/sqrt(l2);
  float lm=0.;
  {
    float up=smoothstep(.02,.16,ln.y>0.?-ln.y:ln.y);
    float side=.11;
    vec3 a=LAMP-P;
    float el=(P.y-LAMP.y)/max(length((P-LAMP).xz),.001);
    float cone=smoothstep(.55,1.1,abs(el+.03))*1.;
    float k=mix(side,1.25,cone);
    float c=max(dot(N,ln),0.);
    float s=dark(P,ln,sqrt(l2)-.17,10.);
    lm=k*(c+.06*ao)*s/(l2*9.+.10);
    vec3 H=normalize(ln+V);
    lm+=s*k*sp*pow(max(dot(N,H),0.),mix(200.,12.,ro_))/(l2*4.+.1)/max(dot(al,vec3(.33)),.03);
    if(id>4.5&&id<5.5)lm=0.;
  }
  // a street light through a wet window: which pane, and where in it
  vec3 U=normalize(cross(vec3(0,1,0),WL)),W=cross(WL,U);
  vec2 wv=vec2(dot(P,U),dot(P,W))-vec2(uPh>.5?-.60:-.84,uPh>.5?.52:.30);
  float win=0.;
  {
    vec2 a=abs(wv);
    float o=b2(wv,vec2(.31,.43),.01),bars=min(abs(wv.x),abs(abs(wv.y)-.145));
    win=smoothstep(.022,-.022,o)*smoothstep(.010,.032,bars);
    float c=dot(N,WL);
    if(c>0.&&win>0.) {
      vec3 H=normalize(WL+V);
      win*=dark(P,WL,2.,11.)*(c+sp*pow(max(dot(N,H),0.),mix(200.,12.,ro_))*1.5/max(dot(al,vec3(.33)),.03));
    } else win=0.;
  }
  // polished things show the picture
  vec3 R=reflect(rd,N);
  vec4 rf=vec4(0.);
  if(R.z<-.02&&p.z>-.036) {
    float s=((p.z>-.004?-.008:-.032)-p.z)/R.z;
    vec3 g=p+R*s;
    vec2 c=g.xy;
    float o=b2(c,vec2(.32,.24),.05),fr=sp+(1.-sp)*pow(1.-max(dot(N,V),0.),5.);
    if(s>0.) {
      float bl=s*ro_*.9+.004;
      float w=fr*smoothstep(bl*1.4,-bl*.7,o)*(sp>.0?1.:0.);
      rf=vec4(clamp(c/vec2(.64,.48)+.5,0.,1.)*w,w,clamp(log2(bl/.64*512.)+.4,0.,7.)*w);
    }
  }
  oA=vec4(al,em);
  oB=vec4(tl,bounce,lm);
  oC=vec4(win,wv,0.);
  oD=rf;
}`;
