/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything the record lies on and under: the platter, the wooden deck, the pin in the middle, the arm with its cartridge.
export const DECK = `
float box(vec3 p,vec3 b,float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float rod(vec3 p,vec3 a,vec3 b,float r){ vec3 pa=p-a,ba=b-a; float h=sat(dot(pa,ba)/dot(ba,ba)); return length(pa-ba*h)-r; }
float pin(vec3 p){ p-=vec3(-R0,uNY,0.); return length(max(vec2(length(p.xy)-2.6,p.z-4.2),0.))-.95; }
// distance to the nearest part of the arm, and which: 2 tube, 3 shell, 4 cartridge, 5 cantilever, 6 pivot
vec2 arm(vec3 p){
  vec2 d=vec2(1e5,0.); p.y-=uNY; float k;
  if(p.x>-30.){
    k=rod(p,vec3(1.,27.,16.),vec3(88.,226.,23.),4.6); if(k<d.x) d=vec2(k,2.);
    k=rod(p,vec3(-.6,20.,16.),vec3(4.8,36.,16.2),6.2); if(k<d.x) d=vec2(k,6.);
    vec3 q=p-vec3(0.,11.5,16.6); float t=smoothstep(12.,-10.,q.y); k=box(q,vec3(9.2-1.6*t,12.5,1.5),1.2); k=max(k,-box(q-vec3(4.4,1.5,0.),vec3(.9,4.2,9.),.8)); k=max(k,-box(q-vec3(-4.4,1.5,0.),vec3(.9,4.2,9.),.8)); k=min(k,rod(q,vec3(8.,-6.,.2),vec3(17.5,-10.5,3.2),.95)); if(k<d.x) d=vec2(k,3.);
    q=p-vec3(0.,9.6,9.0); float s=smoothstep(6.,-6.,q.z); k=box(q-vec3(0,1.6*s,0),vec3(7.3-1.5*s,8.8-2.*s,5.9),1.0)*.85; if(k<d.x) d=vec2(k,4.);
    { vec3 a=vec3(0.,5.2,3.1), b=vec3(0.,.02,.66), pa=p-a, ba=b-a; float h=sat(dot(pa,ba)/dot(ba,ba)); k=length(pa-ba*h)-mix(.34,.17,h); k=max(k,.50-p.z); k=min(k,max(length(p.xy-vec2(0.,.12))-.215,abs(p.z-.60)-.05)); if(uEye.z>24.) k=min(k,(length(p.xy)-p.z*.30-.02)*.9+max(0.,p.z-.6)); } if(k<d.x) d=vec2(k*.9,5.);
    k=length(max(vec2(length(p.xy-vec2(92.,236.))-24.,p.z-12.),0.))-2.; if(k<d.x) d=vec2(k,6.);
    k=rod(p,vec3(96.,246.,23.),vec3(110.,280.,24.),14.); if(k<d.x) d=vec2(k,6.);
  }
  return d; }
vec2 deck(vec3 p){ vec2 d=arm(p); float k=pin(p); return k<d.x?vec2(k,1.):d; }
bool within(vec3 ro,vec3 rd,vec3 lo,vec3 hi,inout float a,inout float b){ vec3 i=1./rd,x=(lo-ro)*i,y=(hi-ro)*i,m=min(x,y),n=max(x,y); float s=max(max(m.x,m.y),max(m.z,0.)),e=min(n.x,min(n.y,n.z)); if(e<s) return false; a=min(a,s); b=max(b,e); return true; }
bool march(vec3 ro,vec3 rd,float far,out float t,out float id){
  float a=1e5,b=0.; within(ro,rd,vec3(-R0-4.,-4.,-1.),vec3(-R0+4.,5.,9.),a,b); within(ro,rd,vec3(-10.,-1.,.2),vec3(19.,42.,24.),a,b); within(ro,rd,vec3(-6.,24.,8.),vec3(122.,300.,42.),a,b);
  if(b<=0.) return false; t=a; b=min(b,far);
  for(int i=0;i<56&&t<b;i++){ vec2 d=deck(ro+rd*t); if(d.x<.0006*t){ id=d.y; return true; } t+=d.x; } return false; }
vec3 deckNormal(vec3 p,float e){ vec2 k=vec2(1,-1); return normalize(k.xyy*deck(p+k.xyy*e).x+k.yyx*deck(p+k.yyx*e).x+k.yxy*deck(p+k.yxy*e).x+k.xxx*deck(p+k.xxx*e).x); }
// how much of the lamp the arm keeps off a spot on the record
float shade(vec3 p){ float a=1e5,b=0.; within(p,uLamp,vec3(-R0-9.,-9.,-1.),vec3(-R0+9.,10.,13.),a,b); within(p,uLamp,vec3(-16.,-8.,.2),vec3(125.,304.,46.),a,b); if(b<=0.) return 1.; float s=1.,t=max(1.,a); for(int i=0;i<10;i++){ float d=deck(p+uLamp*t).x; s=min(s,sat(.5+d/(t*.16))); t+=max(d,2.5); } return s*s*(3.-2.*s); }
vec3 deckColour(vec3 p,vec3 v,float id){
  vec3 n=deckNormal(p,.02); vec3 r=reflect(-v,n); float f=pow(1.-sat(dot(n,v)),5.), d=max(0.,dot(n,uLamp)); vec3 h=normalize(uLamp+v); float nh=max(0.,dot(n,h));
  vec3 fill=vec3(.060,.036,.024)*(1.+n.z*.5)+vec3(.05,.075,.13)*max(0.,dot(n,uCool));
  if(id>3.5&&id<4.5){ vec3 b=vec3(.62,.13,.025); vec3 q=p-vec3(0.,uNY+9.6,9.); float face=step(q.y,-6.5)*smoothstep(3.1,2.9,abs(q.z+.3))*smoothstep(4.6,4.4,abs(q.x)); b=mix(b,vec3(.86,.78,.66),face*smoothstep(.55,.45,abs(abs(q.z+.3)-1.2)));
    return b*(vec3(2.3,1.3,.62)*d+fill*2.2)+room(r)*(.05+.6*f)+vec3(1.9,1.05,.45)*pow(nh,60.)*.8; }
  float brushed=id<1.5?0.:nz(vec2(p.x*9.,p.y*.6)).x*.12; vec3 m=id>4.5&&id<5.5?vec3(.80,.80,.82):id>5.5?vec3(.10,.095,.09):vec3(.42,.40,.38);
  vec3 blur=(room(r)+room(normalize(r+vec3(.13,.05,.1)))+room(normalize(r-vec3(.11,.07,-.06))))/3.;
  return m*(blur*(1.35+brushed)+fill*.7+vec3(1.7,.95,.42)*(d*.07+pow(nh,60.)*1.6)); }
// walnut: long slow figures, fine lines along them, dark pores
vec3 plank(vec2 q){ float bow=(fb(q*vec2(.006,.02)+5.)-.5)*34.; vec2 g=vec2(q.x,q.y+bow); float a=.5+.5*sin(g.y*.23+(fb(g*vec2(.004,.05))-.5)*9.), b=fb(vec2(g.x*.018,g.y*1.1)+11.), pore=smoothstep(.60,.80,nz(vec2(g.x*.10,g.y*3.1)).x*.6+nz(vec2(g.x*.27,g.y*5.3)+7.).y*.4);
  vec3 c=mix(vec3(.060,.024,.011),vec3(.155,.066,.028),sat(a*.45+(b-.5)*1.5+.28)); return c*(1.-.42*pore); }
// what lies below and behind the record, all of it out of focus
vec3 behind(vec3 ro,vec3 rd,float fp){
  float t=(-9.-ro.z)/rd.z; vec3 p=ro+rd*t; vec2 q=p.xy+vec2(R0,0.); float r=length(q);
  if(t>0.&&r<158.){ // the edge of the platter, with its dots
    float th=atan(q.y,q.x)+uTurn; vec3 E=vec3(q/r,0.); vec3 rf=reflect(rd,normalize(E*.75+vec3(0,0,.66))); float dot_=smoothstep(.30,.22,length(vec2((fract(th*28.65)-.5)*1.3,(r-154.)*.18))); return room(rf)*.55*vec3(.9,.86,.8)*(1.-.75*dot_)+vec3(.006,.004,.003); }
  t=(-14.-ro.z)/rd.z; p=ro+rd*t; q=p.xy+vec2(R0,0.);
  vec2 b=abs(q-vec2(34.,-8.))-vec2(228.,186.); float e=max(b.x,b.y);
  float lit; { vec3 h=normalize(uLamp+normalize(ro-p)); lit=pow(max(0.,h.z),22.); }
  vec2 sp=p.xy-uLamp.xy/uLamp.z*14.; float under=1.-.85*smoothstep(26.,-10.,length(sp+vec2(R0,0.))-152.);
  vec3 wood=plank(q); vec2 lq=q-uLamp.xy*230.; vec3 c=wood*(vec3(2.3,1.25,.60)*under*exp(-dot(lq,lq)/26000.)+.055)+vec3(1.2,.62,.27)*lit*.10*under;
  // beyond the deck: a polished table in the dark, with the lights of the room lying in it
  float w=t*.05; vec3 rest=vec3(.012,.0065,.005)+vec3(.13,.05,.018)*exp(-pow(length((p.xy-vec2(-330.,330.))/vec2(300.,300.)),2.)*2.);
  vec2 up=vec2(atan(rd.x,rd.y),asin(-rd.z)); for(int i=0;i<13;i++){ vec4 h=hash(vec2(float(i)*3.+1.,5.)); vec2 at=vec2(-.60+float(i)*.10+h.x*.07,.385+.075*h.y*h.y+.01*float(i%3)); float rr=.013+.017*h.z, d=length((up-at)*vec2(.9,1.)); rest+=(i%4==2?vec3(.13,.25,.52):i%4==0?vec3(1.,.30,.07):vec3(1.,.47,.15))*(.14+.42*h.w)*smoothstep(rr,rr*.82,d)*(.62+.38*smoothstep(rr*.4,rr*.95,d)); }
  return mix(c,rest,smoothstep(-w,w,e)); }
`;
