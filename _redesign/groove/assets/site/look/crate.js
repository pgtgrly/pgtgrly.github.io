/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A wooden box of singles beside the deck. Whoever flicks through it lifts one out: the one before drops back and leans forward, the rest wait leaning back. Each sleeve carries its app's own picture.
export const SLOTS = 9; // sleeves in the box that are drawn
export const CRATE = `
uniform vec4 uSlot[${SLOTS}]; // for each sleeve: how far back it stands, how high it is lifted, how far it leans, which picture
uniform sampler2D uSleeves; uniform float uPictures; // the pictures, four in a row and two rows
const vec3 BOX=vec3(-R0+500.,-120.,-74.); const vec2 INSIDE=vec2(97.,78.);
bool slab(vec3 o,vec3 d,vec3 h,inout float t,out vec3 n){ vec3 m=1./d, k=abs(m)*h, a=-m*o-k, b=-m*o+k; float s=max(max(a.x,a.y),a.z), e=min(min(b.x,b.y),b.z); if(s>e||s<0.||s>t) return false; t=s; n=-sign(d)*step(vec3(s),a); return true; }
// what of the box this look meets first: 1 its boards, 2 and on a sleeve. q: the place on it
float crate(vec3 ro,vec3 rd,inout float t,out vec3 n,out vec3 q){
  float id=0.; vec3 o=ro-BOX, m; { float far=t; vec3 k; if(!slab(o-vec3(0.,-30.,180.),rd,vec3(112.,150.,182.),far,k)) return 0.; }
  for(int i=0;i<5;i++){
    vec3 c=i==0?vec3(0.,-INSIDE.y-5.,31.):i==1?vec3(0.,INSIDE.y+5.,46.):i==2?vec3(-INSIDE.x-5.,0.,40.):i==3?vec3(INSIDE.x+5.,0.,40.):vec3(0.,0.,3.), h=i==0?vec3(INSIDE.x+10.,5.,31.):i==1?vec3(INSIDE.x+10.,5.,46.):i<4?vec3(5.,INSIDE.y,40.):vec3(INSIDE.x,INSIDE.y,3.);
    if(slab(o-c,rd,h,t,m)){ n=m; id=1.; q=o+rd*t; } }
  for(int i=0;i<${SLOTS};i++){
    vec4 s=uSlot[i]; if(s.w<0.) continue; mat2 r=rot(-s.z); vec3 a=o-vec3(0.,s.x,8.+s.y), d=rd; a.yz=r*a.yz; d.yz=r*d.yz; a.z-=89.;
    if(slab(a,d,vec3(89.,.9,89.),t,m)){ m.yz=rot(s.z)*m.yz; n=m; id=2.+float(i); q=a+d*t; } }
  return id; }
vec3 crateColour(float id,vec3 q,vec3 n,vec3 p,vec3 v,vec3 key,vec3 cold,float fp){
  float lit=max(0.,dot(n,uLamp)); vec3 c, h=normalize(uLamp+v);
  if(id<1.5){ // pale boards, a finger joint in every corner
    vec2 g=abs(n.x)>.5?q.yz:abs(n.z)>.5?q.xy:q.xz; vec3 w=mix(vec3(.34,.20,.095),vec3(.56,.37,.20),sat(fb(vec2(g.x*.06,g.y*.8+3.))+.3*sin(g.y*.5+fb(g*.05)*6.))); float joint=step(.5,fract(q.z/20.))*step(INSIDE.x,abs(q.x)); w*=1.-.25*joint; float low=smoothstep(0.,60.,q.z)*.7+.3;
    c=w*(key*lit*.62*low+cold*(.5+.5*max(0.,dot(n,uCool)))+vec3(.06,.036,.024)*low); return c+key*lit*pow(max(0.,dot(n,h)),30.)*.05; }
  int i=int(id-1.5); vec4 s=uSlot[i]; bool face=abs(q.y)>.85; vec2 u=q.xz/178.+.5; if(q.y>0.) u.x=1.-u.x; float k=mod(s.w,uPictures); vec2 cell=vec2(mod(k,4.),floor(k/4.));
  vec3 a=face?textureGrad(uSleeves,(cell+clamp(u,.004,.996))/vec2(4.,2.),dFdx(q.xz)/178./vec2(4.,2.),dFdy(q.xz)/178./vec2(4.,2.)).rgb:vec3(.62,.54,.42); a*=a; if(q.y>0.&&face) a=vec3(.42,.34,.24);
  float tooth=(nz(q.xz*2.1).x-.5)*.10+(nz(q.xz*.6+float(i)*9.).y-.5)*.12, r=length(q.xz), ring=smoothstep(2.4,.2,abs(r-84.+2.*sin(atan(q.z,q.x)*2.)))*smoothstep(.35,.7,fb(q.xz*.12+float(i)*7.)), edge=smoothstep(3.,.3,min(89.-abs(q.x),89.-abs(q.z)));
  a=mix(a,vec3(.74,.66,.52),(.30*ring+.45*edge*smoothstep(.3,.7,fb(q.xz*.2+float(i)*3.)))*float(face)); a*=1.+tooth;
  // the sleeve in front throws its shade on this one, and the box on all of them
  float front=1.; for(int j=0;j<${SLOTS};j++){ vec4 b=uSlot[j]; if(j==i||b.w<0.||b.x>=s.x) continue; float top=b.y+178., gap=s.x-b.x; front=min(front,mix(.16,1.,smoothstep(-gap*.9-4.,gap*.5+8.,q.z+89.+s.y-top+gap*.2))); }
  float low=smoothstep(-20.,75.,q.z+89.+s.y)*.85+.15; c=a*(key*lit*min(front,low)*.72+cold*(.5+.7*max(0.,dot(n,uCool)))*mix(.4,1.,front)+vec3(.075,.046,.032)*mix(.35,1.,front));
  return c+key*lit*front*(pow(max(0.,dot(n,h)),26.)*.10+pow(max(0.,dot(n,h)),220.)*.10); }
`;
