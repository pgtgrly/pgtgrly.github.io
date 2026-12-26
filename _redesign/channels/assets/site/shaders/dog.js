/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The real Fetch, lying on top of the television: ivory and teal shells, a neck that bends, a tail of wire.
import { HEAD, SOLID, CAM } from './common.js';

export const DOG = `${HEAD}${SOLID}${CAM}
out vec4 o;
uniform sampler2D tV;
uniform float uT,uDpr,uOn,uLamp,uBreath,uEar,uTip,uStill;
uniform vec3 uHead,uTurn,uNeck; // where his head is, how it is turned, how the neck gets there
uniform vec4 uFace; // eyes shut (below 0: glad), eyes left or right, eyes up or down, mouth
uniform vec3 uTail[6];
uniform vec4 uArea;
const vec3 IVORY=vec3(.70,.63,.50),TEAL=vec3(.035,.20,.20),ORANGE=vec3(.80,.20,.035);
const float TOP=.2855;
float gM;
vec3 lin(vec3 c) {
  return c*c*(c*.3+.7);
}
void put(inout float d,float e,float m) {
  if(e<d) {
    d=e;
    gM=m;
  }
}
vec3 hd(vec3 p) {
  vec3 q=p-uHead;
  q.xz=rot(uTurn.x)*q.xz;
  q.xy=rot(uTurn.z)*q.xy;
  q.yz=rot(uTurn.y)*q.yz;
  return q;
}
float head(vec3 q) {
  if(length(q)>.17)return length(q)-.12;
  float d=bx(q,vec3(.055,.046,.049),.027);
  gM=1.;
  put(d,sm(d,bx(q-vec3(0.,-.017-.004*uFace.w,.055),vec3(.027,.019,.032),.014),.012),1.);
  put(d,bx(q-vec3(0.,-.040-.018*uFace.w,.040),vec3(.023,.006,.036),.005),2.);
  put(d,length((q-vec3(0.,-.006,.087))*vec3(.85,1.1,1.))-.0095,3.);
  vec3 e=q-vec3(.054,.036,-.004);
  e.xy=rot(-.30-uEar)*e.xy;
  e.y+=.034;
  e.z-=.010*sin(e.y*46.);
  put(d,bx(e,vec3(.0075,.040,.024),.007),2.);
  put(d,cy(q.yzx-vec3(.004,0.,-.056),.017,.006)-.002,2.);
  vec3 a=vec3(-.030-.010*uEar,.094,-.014);
  put(d,cap(q,vec3(-.022,.044,-.010),a,.0032,.0026),4.);
  put(d,length(q-a)-.0115,5.);
  return d;
}
float body(vec3 p) {
  float br=.0022*uBreath;
  vec3 q=p-vec3(.135,TOP+.062,-.145);
  if(length(q)>.30)return length(q)-.25;
  float d=bx(q-vec3(0.,.003+br,0.),vec3(.098,.050+br,.060),.040);
  gM=6.;
  // a shell over the back, a hand wide
  put(d,bx(q-vec3(-.012,.018+br,0.),vec3(.066,.042+br,.0665),.036),1.);
  vec3 h=q-vec3(.088,-.008,.034);
  put(d,length(h*vec3(1.,1.02,1.65))-.054,2.);
  put(d,cap(q,vec3(.082,-.048,.092),vec3(.020,-.048,.100),.0135,.0150),1.);
  put(d,cap(q,vec3(-.070,-.020,.052),vec3(-.112,-.045,.112),.017,.0145),2.);
  put(d,cap(q,vec3(-.112,-.045,.112),vec3(-.128,-.046,.136),.0165,.0165),1.);
  put(d,cap(q,vec3(-.055,-.020,-.03),vec3(-.060,-.045,.120),.017,.0145),2.);
  put(d,cap(q,vec3(-.060,-.045,.120),vec3(-.070,-.046,.142),.0165,.0165),1.);
  return d;
}
float map(vec3 p) {
  float d=body(p),m=gM,e=head(hd(p));
  if(e<d) {
    d=e;
    m=gM;
  }
  gM=m;
  // the neck: a bent hose with an orange collar
  vec3 a=vec3(.062,TOP+.075,-.135),b=a,f=uHead;
  float n=9.,k=9.;
  if(length(p-uNeck)<.24)for(int i=1;i<=6;i++) {
    float t=float(i)/6.;
    vec3 c=mix(mix(a,uNeck,t),mix(uNeck,f,t),t);
    n=min(n,cap(p,b,c,.0165,.0165));
    if(i==5)k=cap(p,b+(c-b)*.4,c,.0235,.0235);
    b=c;
  }
  put(d,n+.0012*sin((p.x+p.y+p.z)*900.),4.);
  put(d,k,5.);
  n=9.;
  for(int i=0;i<5;i++)n=min(n,cap(p,uTail[i],uTail[i+1],.0068-.0005*float(i),.0063-.0005*float(i)));
  put(d,n,2.);
  put(d,length(p-uTail[5])-.0135,7.);
  return d;
}
vec3 nr(vec3 p) {
  vec2 k=vec2(1,-1);
  float e=.0009;
  return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e));
}
float bar(vec2 u,vec2 a,vec2 b) {
  vec2 q=u-a,d=b-a;
  return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));
}
void main() {
  vec2 px=mix(uArea.xy,uArea.zw,uv);
  vec3 ro=eye(),rd=ray(px),p;
  float t=(ro.z-.19)/-rd.z,h=1.,mn=1.,near=t;
  for(int i=0;i<64;i++) {
    p=ro+rd*t;
    h=map(p);
    if(h<mn) {
      mn=h;
      near=t;
    }
    if(h<.0003||p.z<-.24)break;
    t+=h*.92;
  }
  float cover=smoothstep(1.2/uK/min(uDpr,1.5)+.0004,.0004,mn);
  if(cover<=0.) {
    o=vec4(0.);
    return;
  }
  p=ro+rd*near;
  map(p);
  float m=gM;
  vec3 N=nr(p),V=-rd,H=hd(p),a=IVORY,em=vec3(0.);
  float gloss=.30;
  if(m<1.5) {
    a=IVORY*(.92+.10*vn(p.xy*60.));
    vec3 q=p-vec3(.135,TOP+.062,-.145);
    // joins between the shells
    if(length(H)>.12)a*=1.-.55*smoothstep(.0016,.0006,abs(q.x+.018));
  } else if(m<2.5||m>5.5&&m<6.5) {
    a=TEAL*(.86+.24*vn(p.xy*70.));
    // the pad on his hip is a plus
    vec2 c=p.xy-vec2(.223,TOP+.056);
    float pl=min(b2(c,vec2(.022,.0075),.003),b2(c,vec2(.0075,.022),.003));
    if(p.z>-.10&&length(H)>.12) {
      a=mix(a,IVORY,smoothstep(.0008,-.0008,pl));
      a*=1.-.5*smoothstep(.0022,.0010,abs(pl-.002));
    }
  } else if(m<3.5) {
    a=vec3(.012);
    gloss=.7;
  } else if(m<4.5) {
    a=vec3(.035,.038,.042);
    gloss=.2;
  } else if(m<5.5) {
    a=ORANGE;
    if(length(H-vec3(-.030-.010*uEar,.094,-.014))<.02)em=vec3(1.5,.42,.07)*uTip;
  } else a=vec3(.80,.77,.66);
  // his face is a small dark window with two eyes in it
  float w=b2(H.xy-vec2(0.,.0165),vec2(.043,.0215),.013);
  bool glass=m<1.5&&H.z>.030&&w<.0010;
  if(glass) {
    a=vec3(.010,.012,.015);
    if(w>-.0008)a=vec3(.05);
    gloss=1.;
    vec2 u=H.xy-vec2(uFace.y*.009,.0165+uFace.z*.005),e=vec2(abs(u.x)-.0165,u.y);
    float k=uFace.x<-.5?min(bar(e,vec2(-.0065,-.004),vec2(0.,.005)),bar(e,vec2(0.,.005),vec2(.0065,-.004)))-.0018:b2(e,
        vec2(mix(.0042,.0070,clamp(uFace.x,0.,1.)),max(.0125*(1.-uFace.x),.0014)),.0014);
    float lit=smoothstep(.0009,-.0009,k),halo=exp(-max(k,0.)*230.);
    em+=vec3(.62,1.,.80)*(lit*1.5+halo*.10)*mix(1.,.42,clamp(uFace.x,0.,1.));
  } else if(length(H)<.12&&m<1.5)a*=1.-.5*smoothstep(.0022,.0006,abs(w-.0016))*step(.02,H.z);
  vec3 L=lin(textureLod(tV,vec2(.45,.8),6.).rgb)*uOn,R=lin(textureLod(tV,vec2(.78,.75),5.).rgb)*uOn,M=(L+R)*.5;
  float ao=mix(clamp(.35+(p.y-TOP)*11.,.3,1.),1.,smoothstep(-.02,.0,p.z));
  ao*=clamp(map(p+N*.018)/.018,.25,1.)*.6+.4;
  // the picture from below and in front, the lamp from the right, the street from the left
  vec3 sl=normalize(vec3(-.1,-.55,.75)),ld=normalize(vec3(.655,.035,-.37)-p),st=vec3(-.572,.436,.695);
  float fr=pow(1.-max(dot(N,V),0.),3.);
  vec3 warm=vec3(1.,.50,.17)*uLamp,cold=vec3(.30,.48,.74);
  vec3 k=a*(M*(.62*max(dot(N,sl)+.3,0.)+.26*max(N.z,0.))*ao+warm*max(dot(N,ld)+.15,0.)*.46+cold*max(dot(N,st),0.)*.44*ao+vec3(.018,
      .021,.030)*ao);
  vec3 rf=reflect(rd,N);
  k+=gloss*(fr*.5+.05)*(warm*(.7*smoothstep(.2,.95,dot(rf,ld))+4.*pow(max(dot(rf,ld),0.),60.))+cold*(.4*smoothstep(.4,
      .95,dot(rf,st))+2.6*pow(max(dot(rf,st),0.),90.))+M*1.3*smoothstep(-.2,.8,dot(rf,sl)))*ao;
  // hanging in front of the picture he stands against the light
  if(p.z>.0&&p.y<.25)k+=a*M*.10+fr*M*.20;
  k=k*1.55+em;
  k=(k*(2.51*k+.03))/(k*(2.43*k+.59)+.14);
  k=pow(clamp(k,0.,1.),vec3(1./2.2));
  k+=(h2(gl_FragCoord.xy+fract(uT*7.)*113.*(1.-uStill))-.5)*.03;
  o=vec4(k*cover,cover);
}`;
