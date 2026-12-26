/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One picture of all of it: from a dark room down into one groove, without a cut. FAR is the same picture for as long as no groove can be told from the next: it is ready sooner and costs less.
import { COMMON } from './common.js';
import { LABEL } from './label.js';
import { VINYL } from './vinyl.js';
import { DECK } from './deck.js';
import { WALL } from './wall.js';
import { WEATHER } from './weather.js';
import { GEM } from './gem.js';
import { CANYON } from './canyon.js';

// the flat of the record: the label, the grooves as one shine, what lies on them, the edge
const FLAT = `
// single specks and threads on the record, each size of them as soon as it can be seen
vec3 specks(vec2 q,float fp,vec3 c){
  for(int i=0;i<4;i++){
    float s=i==0?9.:i==1?2.6:i==2?.7:.2; if(fp>s*.05||fp<s*.0006) continue;
    vec2 g=q/s, k=floor(g); vec4 h=hash(k+float(i)*37.); if(h.x>(i==0?.22:.36)) continue;
    vec2 f=rot(h.w*6.283)*(fract(g)-.5-(h.yz-.5)*.7); float thread=step(h.x,i==0?.03:.07);
    f.y+=thread*(f.x*f.x*2.6*(h.y-.4)+.012*sin(f.x*11.+h.z*9.)); f.x*=mix(1.,.05,thread);
    float r=mix(.012+.022*h.y*h.y,.0055,thread), m=smoothstep(r+fp/s,r*.4,length(f))*smoothstep(.05,.02,fp/s)*smoothstep(.0006,.002,fp/s);
    c=mix(c,vec3(.50,.33,.21)*(.35+h.z*h.z),m*mix(.75,.38,thread)); }
  return c; }
vec3 flat_(vec3 p,vec2 q,float r,vec3 rd,float grad){
  vec3 f, v=-rd; float open=0., dark=uEye.z>1.?shade(p+vec3(0,0,.05)):1.; vec2 g=rot(uTurn)*q;
  if(r<3.75) return vec3(.004);
  if(r<50.2){ f=label(g,v,grad); f*=mix(.30,1.,dark)*(1.-.45*smoothstep(9.,3.,r)); }
  else { f=specks(g,grad,vinylFar(q,r,v,grad,open)); f*=mix(.22,1.,dark); f+=room(reflect(rd,vec3(0,0,1)))*mix(.045,.012,open)*(1.+8.*pow(1.-sat(v.z),5.)); if(r>146.8) f+=room(reflect(rd,normalize(vec3(q/r*(r-148.6)*.5,1.))))*.06; }
  return f; }
`;
const OUT = `
void show(vec3 c,float t){ o=vec4(max(c,0.),min(uIris*abs(1./max(t,1e-4)-1./uFocus)*uFocus,1.)); }
// where a look meets the record: how far, where that is from the middle, how much of the record one dot covers
struct Spot{ float t,r,grad; vec3 p; vec2 q; bool on; };
Spot spot(vec3 rd,float fp){ Spot s; s.t=rd.z<-1e-5?-uEye.z/rd.z:1e5; s.p=uEye+rd*s.t; s.q=vec2(s.p.x+R0,s.p.y); s.r=length(s.q); s.on=s.t>0.&&s.t<9e4&&s.r<150.6; s.grad=s.t*fp/max(.12,-rd.z); return s; }
vec3 rim(vec3 f,Spot s,vec3 rd,float fp){ float k=smoothstep(150.6-min(s.grad*1.6,3.),150.6,s.r); return k>0.?mix(f,behind(uEye,rd,fp),k):f; }
`;
export const FAR =
  COMMON +
  'out vec4 o;' +
  LABEL +
  VINYL +
  DECK +
  FLAT +
  OUT +
  `
void main(){
  float fp,td,id; vec3 rd=look(fp); Spot s=spot(rd,fp);
  if(march(uEye,rd,(s.on?s.t:1e5)+.5,td,id)&&td<s.t){ show(deckColour(uEye+rd*td,-rd,id),td); return; }
  if(s.on) show(rim(flat_(s.p,s.q,s.r,rd,s.grad),s,rd,fp),s.t);
  else show(rd.z<-.001?behind(uEye,rd,fp):room(rd)*.4,rd.z<-.001?-(uEye.z+14.)/rd.z:900.); }
`;
export const NEAR =
  COMMON +
  'out vec4 o;' +
  LABEL +
  VINYL +
  DECK +
  WALL +
  WEATHER +
  GEM +
  CANYON +
  FLAT +
  OUT +
  `
// how many dots wide one groove and the land beside it are, there
float apart(Spot s,vec3 rd){ vec2 E=s.q/s.r; vec3 a=uLook[0]*uLens*2./uRes.y, b=uLook[1]*uLens*2./uRes.y; vec2 g=vec2(dot(a.xy-rd.xy*a.z/rd.z,E),dot(b.xy-rd.xy*b.z/rd.z,E))*s.t; return 2.*U/max(length(g),1e-6); }
void main(){
  float fp,td,id,tn=1e5,what=0.,t; vec3 rd=look(fp), c; placeGem(); Spot s=spot(rd,fp);
  bool hit=march(uEye,rd,(s.on?s.t:1e5)+.5,td,id), dug=dig(uEye/U,rd,fp,1500.,tn,what); tn*=U;
  if(hit&&td<min(s.t,dug?tn:1e5)){ // the arm, far overhead
    vec3 q=uEye+rd*td; c=deckColour(q,-rd,id); if(uDeep>0.){ float lum=dot(c,vec3(.4,.4,.2)), up=exp(-length(q-Gem*U)*1.6); c=mix(c,uChill*lum*.9+uWarm*vec3(1.,.97,.93)*up*(.10+.35*lum),uDeep*.9); c=mix(c,sky_(rd),uDeep*(1.-exp(-td/U*uFog))); }
    show(c,td); return; }
  float near=1.; // a groove thinner than two dots is not drawn: only the shine that all of them make together
  if(!dug) near=0.; else if(what<1.5&&s.on) near=smoothstep(4.5,11.,apart(s,rd));
  if(near<1.){
    if(!s.on) c=rd.z<-.001?behind(uEye,rd,fp):room(rd)*.4;
    else { c=flat_(s.p,s.q,s.r,rd,s.grad); if(uDeep>0.) c=mix(c,uTint*uChill*.13*(.6+.8*loud(s.r,atan(s.q.y,s.q.x)+uTurn,s.grad)),uDeep); c=rim(c,s,rd,fp); }
    if(uDeep>0.) c=mix(c,sky_(rd),uDeep*(1.-exp(-s.t/U*uFog))); t=s.t; }
  if(near>0.){ vec3 a=canyon(uEye/U,rd,tn/U,what,fp); if(what<1.5) a*=mix(1.,.45+1.1*loud(s.r,atan(s.q.y,s.q.x)+uTurn,s.grad),smoothstep(24.,8.,apart(s,rd))*(1.-uDeep)); c=near<1.?mix(c,a,near):a; t=tn; }
  show(c,t); }
`;
