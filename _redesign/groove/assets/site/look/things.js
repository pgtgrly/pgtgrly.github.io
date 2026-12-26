/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands on the deck: the cracked bomb on the label with its wick, the letters along the front, the arm, the robot and the dog.
export const THINGS = `
uniform vec4 uBomb; // how large it is, how far the wick has burnt, how bright the spark, how high it is in the air
uniform float uTiles; uniform vec4 uTile[8]; uniform float uGlyph[8]; // where each stands (x, y, z) and how far it has turned
uniform vec4 uArm; // how far round, how high, how far tipped, - 
const vec3 C=vec3(-R0,0.,0.); // the middle of the record
const float BOMB=25., TILE=11.;
bool Has[6]; // which of them this look can meet at all: arm, bomb, letters, robot, dog, the pin in the middle
vec3 armSpace(vec3 p){ vec3 o=vec3(92.,236.+uNY,23.); p-=o; p.xy=rot(-uArm.x)*p.xy; p.z-=uArm.y*length(p.xy)/252.; p.yz=rot(-uArm.z)*p.yz; return p+o; }
vec3 bombSpace(vec3 p){ p-=C; p.xy=rot(uTurn)*p.xy; return p-vec3(0.,0.,BOMB*.93+uBomb.w); }
const vec3 W0=vec3(7.,3.,26.), W1=vec3(17.,6.,36.), W2=vec3(20.,10.,48.); // the wick: from the neck, over, and up
vec3 wickAt(float t){ return t<.5?mix(W0,W1,t*2.):mix(W1,W2,t*2.-1.); }
float bomb(vec3 q,out float what){
  what=7.; if(uBomb.x<.01) return 1e3; q/=uBomb.x; float d=length(q)-BOMB; vec3 n=normalize(q); float a=atan(n.z+.12,n.x), jag=.055*(abs(fract(a*2.2)-.5)*4.-1.)+.02*sin(a*17.); if(n.y<0.) d+=1.6*smoothstep(.030,.004,abs(n.z*.8+n.x*.35-.02-jag))*smoothstep(.95,.6,abs(n.x)); // it is cracked
  vec3 u=normalize(vec3(.30,.12,1.)); float h=dot(q,u), k=max(length(q-u*h)-7.5,abs(h-26.)-3.5)-.8; if(k<d){ d=k; what=8.; }
  float left=1.-uBomb.y; vec3 e1=wickAt(min(left,.5)), e2=wickAt(max(left,.0)); k=min(rod(q,W0,e1,1.25),left>.5?rod(q,W1,e2,1.25):1e3); if(k<d){ d=k; what=9.; } return d*uBomb.x*.9; }
float tiles(vec3 p,out int which){ float d=1e3; which=0; for(int i=0;i<8;i++){ if(float(i)>=uTiles) break; vec4 t=uTile[i]; vec3 q=p-t.xyz; if(dot(q,q)>900.){ d=min(d,length(q)-19.5); continue; } q.xz=rot(t.w)*q.xz; float k=box(q,vec3(TILE),2.2); if(k<d){ d=k; which=i; } } return d; }
// distance to the nearest thing, and which: under 10 the arm, then 10 bomb, 20 letters, 30 robot, 40 dog and what each is made of
vec2 things(vec3 p){
  vec2 d=vec2(1e3,0.); float k,w; int i;
  if(Has[0]){ d=arm(armSpace(p)); d.x*=.9; }
  if(Has[5]){ k=pin(p); if(k<d.x) d=vec2(k,1.); }
  if(Has[1]){ k=bomb(bombSpace(p),w); if(k<d.x) d=vec2(k,10.+w); }
  if(Has[2]){ k=tiles(p,i); if(k<d.x) d=vec2(k,20.+float(i)); }
  if(Has[3]){ vec2 r=robot(botSpace(p))*vec2(TALL,1.); if(r.x<d.x) d=vec2(r.x,30.+r.y); }
  if(Has[4]){ vec2 r=hound(dogSpace(p))*vec2(TALL*.92,1.); if(r.x<d.x) d=vec2(r.x,40.+r.y); }
  return d; }
bool ball(vec3 ro,vec3 rd,vec3 c,float r,inout float a,inout float b){ vec3 o=ro-c; float h=dot(o,rd), k=h*h-dot(o,o)+r*r; if(k<0.) return false; k=sqrt(k); if(-h+k<0.) return false; a=min(a,max(-h-k,0.)); b=max(b,-h+k); return true; }
// looks which of them are near this look, and from where to where
bool meet(vec3 ro,vec3 rd,out float a,out float b){
  a=1e5; b=0.; vec3 o=vec3(92.,236.+uNY,23.), tip=o+vec3(rot(uArm.x)*vec2(-92.,-226.),-14.+uArm.y);
  { float x=1e5,y=0.; bool h=ball(ro,rd,tip,46.,x,y); for(int i=1;i<5;i++) h=ball(ro,rd,mix(tip,o,float(i)*.25),40.,x,y)||h; Has[0]=h; if(h){ a=min(a,x); b=max(b,y); } }
  Has[1]=uBomb.x>.01&&ball(ro,rd,C+vec3(0.,0.,36.+uBomb.w),46.,a,b);
  Has[2]=false; for(int i=0;i<8;i++) if(float(i)<uTiles) Has[2]=ball(ro,rd,uTile[i].xyz,19.5,a,b)||Has[2];
  Has[3]=ball(ro,rd,uBotch.xyz+vec3(0.,0.,TALL*.6),TALL*.86,a,b); Has[5]=ball(ro,rd,C+vec3(0.,uNY,2.),8.,a,b); Has[4]=ball(ro,rd,uFetch.xyz+vec3(0.,0.,TALL*.42),TALL*.68,a,b); return b>0.; }
bool feel(vec3 ro,vec3 rd,float far,out float t,out float id){
  float a,b; id=0.; t=far; if(!meet(ro,rd,a,b)) return false; t=a; b=min(b,far);
  for(int i=0;i<72&&t<b;i++){ vec2 d=things(ro+rd*t); if(d.x<.0005*t){ id=d.y; return true; } t+=d.x; } return false; }
vec3 bent(vec3 p,float e){ vec2 k=vec2(1,-1); return normalize(k.xyy*things(p+k.xyy*e).x+k.yyx*things(p+k.yyx*e).x+k.yxy*things(p+k.yxy*e).x+k.xxx*things(p+k.xxx*e).x); }
// how much of the lamp they keep off a spot
float veil(vec3 p){ float a,b; if(!meet(p,uLamp,a,b)) return 1.; float s=1.,t=max(.8,a); for(int i=0;i<18&&t<b;i++){ float d=things(p+uLamp*t).x; s=min(s,sat(.5+d/(t*.13+.6))); if(s<.02) break; t+=clamp(d,1.6,30.); } return s*s*(3.-2.*s); }
// how close they stand: the dark where two things touch
float nook(vec3 p,vec3 n){ float a,b; if(!meet(p+n*8.,n,a,b)&&!meet(p-n*2.,-n,a,b)&&!meet(p+n*4.,vec3(0.,1.,0.),a,b)&&!meet(p+n*4.,vec3(1.,0.,0.),a,b)) return 1.; float s=0.; for(int i=1;i<4;i++){ float h=float(i)*5.; s+=(h-min(things(p+n*h).x,h))/h*.42; } return sat(1.-s); }
uniform sampler2D uGlyphs; // the letters, side by side
vec3 thingColour(vec3 p,vec3 v,float id,vec3 key,vec3 cold){
  if(id<9.5){ vec3 q=id<1.5?p:armSpace(p); return deckColour(q,v,id)*mix(.45,1.,veil(p+bent(p,.05)*1.)); }
  vec3 n=bent(p,.045), base=vec3(.5); float gloss=1., glow=0.; vec4 s;
  if(id<20.){ float w=id-10.; vec3 q=bombSpace(p)/uBomb.x; base=w<7.5?vec3(.018,.014,.013):w<8.5?vec3(.16,.12,.09):vec3(.55,.42,.26)*(.7+.5*sin(q.z*3.+q.x*3.)); gloss=w<8.5?1.:0.;
    if(w<7.5){ vec3 m=normalize(q); float deep=smoothstep(BOMB-.35,BOMB-1.3,length(q)); glow=deep*(.8+uBomb.z*2.); base=mix(base,vec3(1.,.36,.07),deep); } }
  else if(id<30.){ int i=int(id-19.5); vec4 t=uTile[i]; vec3 q=p-t.xyz; q.xz=rot(t.w)*q.xz; vec3 m=n; m.xz=rot(t.w)*m.xz; base=vec3(.80,.70,.52)*(.92+.16*nz(vec2(q.x*2.+float(i)*31.,q.z*.7+q.y)).x); gloss=.85;
    if(m.y<-.7){ vec2 u=q.xz/(TILE*1.7)+.5; if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){ float ink=texture(uGlyphs,vec2((u.x+uGlyph[i])/8.,u.y)).x; base=mix(base,vec3(.30,.030,.012),ink); gloss=mix(gloss,.3,ink); } } }
  else if(id<40.) s=robotSkin(id-30.,botSpace(p),gloss); else s=houndSkin(id-40.,dogSpace(p),gloss);
  if(id>=30.){ base=s.rgb; glow=s.a; }
  float lit=max(0.,dot(n,uLamp))*veil(p+n*1.2), near=nook(p,n), nv=sat(dot(n,v)), f=.045+.955*pow(1.-nv,5.); vec3 h=normalize(uLamp+v), r=reflect(-v,n);
  vec3 c=base*(key*lit+cold*max(0.,dot(n,uCool)*.6+.4)+vec3(.085,.050,.034)*(1.+n.z*.6)*near);
  c+=gloss*(room(r)*(f*1.1+.02)*mix(.35,1.,near)+key*lit*(pow(max(0.,dot(n,h)),90.)*.9+pow(max(0.,dot(n,h)),14.)*.05)); c+=(1.-gloss)*base*key*pow(1.-nv,3.)*.25; // felt catches light along its edge
  return mix(c,base*(1.4+1.6*glow),sat(glow)); }
`;
