/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The deck from the side, with everybody on it, and the box of singles next to it. One picture for the studio, its apps and the end.
import { COMMON } from './common.js';
import { LABEL } from './label.js';
import { VINYL } from './vinyl.js';
import { DECK } from './deck.js';
import { PAIR } from './crew.js';
import { THINGS } from './things.js';
import { CRATE } from './crate.js';

export const FRAMES = 14; // pictures scratched round the label, one after another
export const ROOM =
  COMMON +
  'out vec4 o;' +
  LABEL +
  VINYL +
  DECK +
  PAIR +
  THINGS +
  CRATE +
  `
uniform vec4 uCrack; // where the crack is (turns with the record), how far it runs in, how far the tape covers it, how fresh the blast is
uniform sampler2D uEtch; uniform float uFrame;
const vec3 PLINTH=vec3(-R0+44.,36.,-44.), HALF=vec3(236.,232.,30.); const float TABLE=-74.;
// is the lamp hidden behind the deck or the box, from there. The lamp is large, so its shadows are soft
float behindOne(vec3 p){ vec3 n; float t=1e4; return slab(p-PLINTH,uLamp,HALF,t,n)?.12:1.; }
float behindBoxes(vec3 p){ float s=0., g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453); for(int i=0;i<5;i++){ float a=(float(i)+g)*2.399, r=sqrt((float(i)+.5)/5.)*.13; vec3 d=normalize(uLamp+vec3(cos(a)*r,sin(a)*r,0.)), n; float t=1e4; bool h=slab(p-PLINTH,d,HALF,t,n)||slab(p-BOX-vec3(0.,0.,46.),d,vec3(INSIDE+10.,46.),t,n); s+=h?0.:1.; } return s/5.; }
vec3 keyAt(vec3 p){ vec2 l=p.xy-C.xy-uLamp.xy*70.; return vec3(2.35,1.33,.66)*(.30+.95*exp(-dot(l,l)/120000.)); }
const vec3 COLD=vec3(.055,.085,.15);
// far away: a wall in the dark with a little of the lamp on it
vec3 night(vec3 rd){ return vec3(.013,.008,.007)+vec3(.15,.058,.020)*exp(-pow(length((vec2(atan(rd.x,rd.y),rd.z)-vec2(-.75,.05))/vec2(.55,.35)),2.)*1.6); }
// the record: as in the first picture, and with what has happened to it since
vec3 disc(vec3 p,vec3 rd,float grad){
  vec2 q=p.xy-C.xy, g=rot(uTurn)*q; float r=length(q), open=0., dark=veil(p+vec3(0.,0.,.05)); vec3 v=-rd, f; if(r<3.7) return vec3(.004);
  if(r<50.2) return label(g,v,grad)*mix(.26,1.,dark)*(1.-.45*smoothstep(9.,3.,r));
  f=vinylFar(q,r,v,grad,open); vec3 key=keyAt(p); float a=atan(g.y,g.x), aw=atan(q.y,q.x);
  // somebody has scratched a dog all the way round the smooth ring. A light that blinks as fast as he runs makes him stand on his spot and run
  // the way out: one groove from the end of the music to the last one, which only leads into itself
  if(r>51.&&r<uDead){ float w=.10+grad*.6, k=fract(a/(2.*PI)), last=52.4, l=min(abs(r-last),abs(r-mix(uDead,last,k))), hot=pow(abs(dot(vec2(cos(aw),sin(aw)),normalize(uLamp.xy-rd.xy))),6.); f+=smoothstep(w,w*.2,l)*(key*(.03+.30*hot)*dark+vec3(.012,.010,.009)); }
  if(r>53.&&r<uDead){ float k=(aw+PI)/(2.*PI)*${FRAMES}., i=floor(k), n=mod(i*3.+uFrame,${FRAMES}.); vec2 u=vec2(1.-fract(k),(r-53.)/(uDead-54.)); vec2 cell=vec2(mod(n,7.),floor(n/7.)); float l=textureGrad(uEtch,(cell+clamp(u,.01,.99))/vec2(7.,2.),vec2(grad/29./7.,0.),vec2(0.,grad/25./2.)).x; f+=key*l*vec3(.34,.33,.31)*(.45+.8*pow(max(0.,dot(normalize(uLamp+v),vec3(0.,0.,1.))),3.)); }
  f*=mix(.20,1.,dark); f+=room(reflect(rd,vec3(0,0,1)))*mix(.05,.014,open)*(1.+8.*pow(1.-sat(v.z),5.));
  { float fp=grad; vec2 w=g; for(int i=0;i<3;i++){ float s=i==0?26.:i==1?9.:2.6; if(fp>s*.05) continue; vec2 k=floor(w/s); vec4 h=hash(k+float(i)*37.); if(h.x>.3) continue; vec2 d=fract(w/s)-.5-(h.yz-.5)*.7; float m=smoothstep(.02+fp/s,.006,length(d)); f=mix(f,vec3(.45,.32,.22)*(.3+h.z*.5)*dark,m*.6); } }
  if(uCrack.y>0.){ float d0=mod(a-uCrack.x+PI,2.*PI)-PI, in_=150.6-uCrack.y*94.; float jag=(abs(fract(r*.055)-.5)-.25)*7.+(nz(vec2(r*.7,4.)).x-.5)*3.; float d=d0*r-jag*smoothstep(150.,120.,r); float w=.34+grad*.6+.5*smoothstep(110.,150.,r), l=smoothstep(w,w*.4,abs(d))*step(in_,r); f=mix(f,vec3(.002),l); f+=key*.10*smoothstep(w*2.4,w,abs(d+w*1.1))*(1.-l)*step(in_,r)*dark;
    float side=abs(d0*r)-10., from=149.4-uCrack.z*66.; if(uCrack.z>0.){ float torn=1.4*(abs(fract(d0*r*.35)-.5)*2.-.5); float k=smoothstep(.3,-.3,side)*smoothstep(from+torn-.3,from+torn+.3,r)*smoothstep(150.6,150.,r); vec3 tape=vec3(.88,.34,.045)*(.86+.24*nz(vec2(d0*r*.6,r*.35)).x+.10*(nz(vec2(d0*r*9.,r*2.)).y-.5)); vec3 t=tape*(key*.60*dark*max(0.,uLamp.z*1.5)+COLD+vec3(.05,.03,.02)); t+=key*.16*pow(max(0.,dot(normalize(uLamp+v),normalize(vec3(cos(aw),sin(aw),6.)))),50.)*dark; f=mix(f,t,k); } }
  f+=vec3(1.,.34,.08)*uCrack.w*exp(-r*r/9000.)*.5; return f; }
vec3 deckTop(vec3 p,vec3 rd,vec3 n,float fp,float t){
  vec2 q=p.xy-C.xy; float r=length(q), dark=veil(p+n*.2); vec3 key=keyAt(p), v=-rd;
  if(n.z>.5&&r<158.){ float th=atan(q.y,q.x)+uTurn; vec3 E=vec3(q/r,0.); float d=smoothstep(.30,.22,length(vec2((fract(th*28.65)-.5)*1.3,(r-154.)*.18))); return (room(reflect(rd,normalize(E*.75+vec3(0,0,.66))))*.6+key*.03*dark)*vec3(.9,.86,.8)*(1.-.75*d)+vec3(.006,.004,.003); }
  vec2 g=n.z>.5?q:abs(n.y)>.5?vec2(q.x,p.z*1.7+40.):vec2(q.y+99.,p.z*1.7+80.); vec3 w=plank(g)*1.15; vec3 e=vec3(PLINTH.xy+HALF.xy-abs(p.xy-PLINTH.xy)-PLINTH.xy,0.);
  if(n.z>.5){ vec2 edge=HALF.xy-abs(p.xy-PLINTH.xy); float k=min(edge.x,edge.y); if(k<5.){ vec2 to=edge.x<edge.y?vec2(sign(p.x-PLINTH.x),0.):vec2(0.,sign(p.y-PLINTH.y)); n=normalize(vec3(to*pow(1.-k/5.,1.5),1.)); } }
  float under=n.z>.5?1.-.75*smoothstep(30.,-14.,length(q-uLamp.xy/uLamp.z*14.)-152.):1., lit=max(0.,dot(n,uLamp)); vec3 h=normalize(uLamp+v), r1=reflect(rd,n);
  vec3 c=w*(key*lit*dark*under+COLD*(.4+max(0.,dot(n,uCool)))+vec3(.060,.036,.024)); return c+room(r1)*(.03+.5*pow(1.-sat(dot(n,v)),5.))+key*dark*under*pow(max(0.,dot(n,h)),60.)*.22; }
vec3 table(vec3 p,vec3 rd,float t){
  vec3 key=keyAt(p); float dark=behindBoxes(p+vec3(0.,0.,.5)); vec3 w=plank(p.xy*.7+vec2(300.,40.))*.42; vec3 c=w*(key*uLamp.z*dark*.9+COLD*.6+vec3(.04,.024,.016)); vec3 r=reflect(rd,normalize(vec3((nz(p.xy*.02).xy-.5)*.03,1.)));
  float f=.03+.6*pow(1.-sat(-rd.z),5.); c+=night(r)*f*2.; vec3 h=normalize(uLamp-rd); c+=key*dark*pow(h.z,70.)*.10; { vec2 d=abs(p.xy-PLINTH.xy)-HALF.xy; float a=length(max(d,0.)); c*=mix(.25,1.,smoothstep(0.,46.,a)); d=abs(p.xy-BOX.xy)-INSIDE-10.; a=length(max(d,0.)); c*=mix(.25,1.,smoothstep(0.,34.,a)); } return c; }
void main(){
  float fp,far=1e5,id,t,k; vec3 rd=look(fp), c, n=vec3(0.,0.,1.), m, q; int what=0;
  if(rd.z<0.){ far=(TABLE-uEye.z)/rd.z; what=1; }
  if(slab(uEye-PLINTH,rd,HALF,far,m)){ n=m; what=2; }
  if(rd.z<0.){ for(int i=0;i<2;i++){ float a=(i==0?-9.:0.)-uEye.z; a/=rd.z; float r=length((uEye+rd*a).xy-C.xy); if(a>0.&&a<far&&r<(i==0?158.:150.6)){ far=a; what=4-i; n=vec3(0.,0.,1.); } } }
  k=crate(uEye,rd,far,m,q); if(k>.5){ n=m; what=5; }
  if(feel(uEye,rd,far,t,id)){ vec3 p=uEye+rd*t; c=thingColour(p,-rd,id,keyAt(p),COLD); }
  else { t=far; vec3 p=uEye+rd*t; float grad=t*fp/max(.12,-rd.z); c=what==0?night(rd):what==1?table(p,rd,t):what==3?disc(p,rd,grad):what==5?crateColour(k,q,n,p,-rd,keyAt(p)*behindOne(p+n),COLD,fp*t):deckTop(p,rd,n,fp,t); }
  if(what==1) c=mix(c,vec3(.016,.009,.007),smoothstep(900.,2600.,t));
  o=vec4(max(c,0.),t>9e4?1.:min(uIris*abs(1./max(t,1e-4)-1./uFocus)*uFocus,1.)); }
`;
