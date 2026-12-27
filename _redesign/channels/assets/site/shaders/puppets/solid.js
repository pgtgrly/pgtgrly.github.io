/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the puppet programme is made of, as solid shapes. The stage is measured in units: Botch's head is about one wide.
export const SOLID = `
uniform vec4 uB,uF; // Botch and Fetch: where they stand, how far they lean, which way they look
uniform vec4 uBf,uFf; // their faces: eyes shut, eyes left or right, eyes up or down, mouth open
uniform vec2 uNod;
uniform vec4 uHl,uHr; // Botch's hands
uniform float uSwivel;
uniform vec3 uSg; // the painted sign: where, how big
uniform vec3 uRope[5];
uniform float uBurn,uWob,uEar,uDesk,uHop;
uniform vec4 uBlk[8]; // letter blocks: where, how they are turned, which letter
uniform float uMany,uBig;
uniform vec4 uPg; // the penguin
uniform vec4 uTile; // the caption card: where, half its width and height
#define FELT 1.
#define HEADB 2.
#define EARB 3.
#define WIRE 4.
#define TIP 5.
#define HAND 6.
#define MUG 7.
#define SOCK 8.
#define COLLAR 9.
#define HEADF 10.
#define NOSE 11.
#define EARF 12.
#define BLOCK 13.
#define PENG 14.
#define CARD 15.
#define DESK 16.
#define SIGN 17.
#define ROPE 18.
#define CLOUD 19.
float gI,gN;
bool other; // on the far side of a wipe there is another app: a card in place of the blocks
float bx3(vec3 p,vec3 b,float r) {
  vec3 q=abs(p)-b+r;
  return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;
}
float cap(vec3 p,vec3 a,vec3 b,float ra,float rb) {
  vec3 q=p-a,d=b-a;
  float t=clamp(dot(q,d)/dot(d,d),0.,1.);
  return length(q-d*t)-mix(ra,rb,t);
}
float sm(float a,float b,float k) {
  float h=max(k-abs(a-b),0.)/k;
  return min(a,b)-h*h*k*.25;
}
float ell(vec3 p,vec3 r) {
  float k=length(p/r);
  return (k-1.)*min(r.x,min(r.y,r.z));
}
void put(inout float d,float e,float i) {
  if(e<d) {
    d=e;
    gI=i;
  }
}
// a puppet leans from the elbow, which is well below the desk
vec3 at(vec3 p,vec4 who) {
  vec3 q=p-vec3(who.xy,-.42);
  q.y+=1.3;
  q.xy=rot(who.z)*q.xy;
  q.y-=1.3;
  return q;
}
vec3 headB(vec3 q) {
  q.xz=rot(uB.w)*q.xz;
  q.yz=rot(uNod.x)*q.yz;
  return q;
}
vec3 headF(vec3 q) {
  q.xz=rot(uF.w)*q.xz;
  q.yz=rot(uNod.y)*q.yz;
  return q;
}
// a block of foam in orange felt, with a mouth cut into it, on a sleeve
float botch(vec3 p) {
  vec3 q=at(p,uB);
  float far=length(q-vec3(0.,.02,0.))-1.02;
  if(far>.2)return far;
  float d=cap(q,vec3(0.,-1.5,0.),vec3(0.,-.52,0.),.36,.27);
  d=sm(d,ell(q-vec3(0.,-.74,.06),vec3(.30,.28,.28)),.12);
  gI=FELT;
  vec3 h=headB(q),l=h;
  float open=uBf.w*.17;
  l.y+=open;
  l.yz=rot(-open*.5)*l.yz;
  vec3 half_=vec3(.44,.35,.30);
  float up=max(bx3(h,half_,.14),-.205-h.y),low=max(bx3(l,half_,.14),l.y+.205);
  up=max(up,-bx3(h-vec3(0.,.075,.33),vec3(.335,.205,.055),.09));
  float e=min(up,low);
  e=min(e,bx3(h-vec3(0.,-.2,-.12),vec3(.36,.12,.14),.04));
  put(d,e*.9,HEADB);
  vec3 a=vec3(abs(h.x)-.45,h.y-.04,h.z);
  put(d,max(length(a.yz)-.125,abs(a.x)-.035)-.022,EARB);
  float w=uWob;
  vec3 k=vec3(.03+w*.05,.52,0.),t=vec3(.17+w*.16,.69-abs(w)*.03,0.);
  put(d,min(cap(h,vec3(.05,.32,0.),k,.017,.017),cap(h,k,t,.017,.017)),WIRE);
  vec3 c=h-t-vec3(.02,.05,0.);
  c.xy=rot(.35+w*.5)*c.xy;
  put(d,bx3(c,vec3(.075),.028),TIP);
  return d;
}
float arms(vec3 p) {
  float d=length(p-vec3(uB.x,uB.y-.3,-.2))-1.45;
  if(d>.2)return d;
  d=9.;
  for(int i=0;i<2;i++) {
    vec4 h=i==0?uHl:uHr;
    float s=i==0?-1.:1.;
    vec3 a=vec3(uB.xy,-.42)+vec3(s*.27+uB.z*.6,-.64,.04),m=(a+h.xyz)*.5+vec3(s*.14,-.12,.06);
    float e=sm(cap(p,a,m,.075,.068),cap(p,m,h.xyz,.068,.062),.04);
    if(e<d)gI=FELT;
    d=min(d,e);
    e=sm(ell(p-h.xyz-vec3(0.,.05,0.),vec3(.092,.115,.06)),ell(p-h.xyz-vec3(-s*.085,.03,.02),vec3(.042,.065,.042)),.03);
    if(e<d) {
      d=e;
      gI=HAND;
    }
    e=cap(p,h.xyz+vec3(0.,-.05,-.03),vec3(h.x+s*.10,-1.9,-.2),.011,.011);
    if(e<d) {
      d=e;
      gI=WIRE;
    }
    if(h.w>.5) {
      vec3 g=p-h.xyz-vec3(s*.02,.10,.07);
      float r=length(g.xz);
      e=max(abs(r-.088)-.012,abs(g.y)-.085);
      e=min(e,max(r-.088,abs(g.y+.02)-.05));
      vec3 b=g-vec3(s*.115,0.,0.);
      e=min(e,length(vec2(length(b.xy*vec2(1.1,.9))-.045,b.z))-.013);
      if(e<d) {
        d=e;
        gI=MUG;
      }
    }
  }
  return d;
}
// an old woollen sock with a hand in it
float fetch_(vec3 p) {
  vec3 q=at(p,uF);
  float far=length(q-vec3(0.,.0,.1))-.98;
  if(far>.2)return far;
  float d=cap(q,vec3(0.,-1.5,0.),vec3(0.,-.10,-.02),.27,.24);
  gI=SOCK;
  float ang=atan(q.x,q.z);
  put(d,length(vec2(length(q.xz)-.265,(q.y+.43)*.9))-.052-.012*sin(ang*13.),COLLAR);
  vec3 bell=q-vec3(0.,-.53,.30);
  put(d,length(bell)-.052,TIP);
  vec3 h=headF(q),j=h-vec3(0.,-.07,-.02);
  j.yz=rot(-uFf.w*.62)*j.yz;
  j+=vec3(0.,-.07,-.02);
  float up=sm(ell(h-vec3(0.,.10,-.02),vec3(.285,.27,.28)),cap(h,vec3(0.,.02,.12),vec3(0.,-.01,.50),.175,.135),.14);
  up=max(up,-.075-h.y);
  float low=cap(j,vec3(0.,-.06,.06),vec3(0.,-.075,.42),.155,.105);
  low=max(low,j.y+.085);
  put(d,min(up,low)*.92,HEADF);
  put(d,length(h-vec3(0.,.09,.63))-.068,NOSE);
  vec3 e=h-vec3(.215,.27,-.02);
  e.xy=rot(-.42-uEar)*e.xy;
  e.y+=.19;
  e.z-=.05*sin(e.y*7.);
  put(d,ell(e,vec3(.105,.225,.045))*.8,EARF);
  vec3 k=vec3(-.13-.05*uEar,.55,-.03);
  put(d,cap(h,vec3(-.10,.32,-.02),k,.014,.014),WIRE);
  put(d,length(h-k-vec3(0.,.05,0.))-.062,TIP);
  return d;
}
float blocks(vec3 p) {
  float d=9.;
  int n=int(uMany);
  for(int i=0;i<8;i++) {
    if(i>=n)break;
    vec4 b=uBlk[i];
    vec3 q=p-vec3(b.xy,.42);
    q.xy=rot(b.z)*q.xy;
    q.xz=rot(.12*sin(b.w*2.4+1.))*q.xz;
    float e=bx3(q,vec3(uBig),uBig*.16);
    if(e<d) {
      d=e;
      gN=b.w;
    }
  }
  return d;
}
float penguin(vec3 p) {
  if(uPg.w<=0.)return 9.;
  vec3 q=(p-uPg.xyz)/uPg.w;
  q.xy=rot(.08*sin(uT*2.3))*q.xy;
  float d=ell(q,vec3(.62,.86,.52));
  if(d>.8)return d*uPg.w*.8;
  d=sm(d,ell(q-vec3(0.,.50,.04),vec3(.52,.50,.48)),.2);
  vec3 w=vec3(abs(q.x)-.62,q.y+.02,q.z-.04);
  w.xy=rot(.45+.35*sin(uT*5.)*uHop)*w.xy;
  d=sm(d,ell(w-vec3(0.,-.2,0.),vec3(.10,.36,.2)),.06);
  d=min(d,ell(q-vec3(0.,.36,.52),vec3(.17,.10,.16)));
  vec3 f=vec3(abs(q.x)-.26,q.y+.84,q.z-.22);
  d=min(d,ell(f,vec3(.24,.08,.28)));
  return d*uPg.w*.85;
}
float rope(vec3 p,out float along) {
  float d=9.,n=0.;
  along=0.;
  for(int i=0;i<4;i++) {
    vec3 a=vec3(uRope[i].xy,-1.12),b=vec3(uRope[i+1].xy,-1.12),e=b-a,q=p-a;
    float t=clamp(dot(q,e)/dot(e,e),0.,1.),k=length(q-e*t+vec3(0.,.07*sin(t*3.14),0.));
    if(k<d) {
      d=k;
      along=(float(i)+t)*.25;
    }
  }
  // what has burnt is gone
  if(along>1.-uBurn)d=max(d,.05);
  return d-.024-.005*sin(along*230.);
}
float map(vec3 p) {
  float d=9.,e;
  gI=0.;
  put(d,bx3(p-vec3(0.,uDesk-1.,.36),vec3(3.2,1.,.34),.04),DESK);
  float g=gI;
  e=botch(p);
  if(e<d)d=e;
  else gI=g;
  g=gI;
  e=arms(p);
  if(e<d)d=e;
  else gI=g;
  g=gI;
  e=fetch_(p);
  if(e<d)d=e;
  else gI=g;
  if(p.z>-.2) {
    if(other)put(d,bx3(p-vec3(uTile.xy,.42-.12*(p.y-uTile.y)),vec3(uTile.zw,.022),.02)*.95,CARD);
    else {
      if(uMany>0.)put(d,blocks(p),BLOCK);
      put(d,penguin(p),PENG);
    }
  } else d=min(d,.35);
  vec2 s=p.xy-uSg.xy;
  put(d,max(length(s)-uSg.z,abs(p.z+1.22)-.035),SIGN);
  float a;
  if(!other)put(d,rope(p,a),ROPE);
  return d;
}
vec3 nor(vec3 p,float e) {
  vec2 k=vec2(1,-1);
  return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e));
}
`;
