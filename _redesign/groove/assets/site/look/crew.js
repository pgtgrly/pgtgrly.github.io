/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two who live on the deck, felt out by distance like everything else there. The robot is the shared one (kit/mascot-sdf.js) in the enamel of the cartridge, with knurled knobs for ears; the dog is built here because he runs.
// One unit is TALL millimetres. Both stand on y = 0. The robot looks along +z, the dog runs along +x.
import { CREW } from '../kit/mascot-sdf.js';

export const PAIR =
  CREW +
  `
uniform vec4 uBotch; // where he stands (x, y, z in millimetres) and which way he looks
uniform vec4 uPose; // his arms, his legs, his shoulders
uniform vec4 uEyes; // where he looks (sideways, up), how far shut, how much he bobs
uniform vec4 uFetch; // where he runs and which way
uniform vec4 uRun; // the step of his legs, how fast they go, his nose up or down, wag
uniform float uRoll; // is the roll of tape on the robot's arm
const float TALL=64.;
vec3 botSpace(vec3 p){ p-=uBotch.xyz; p.xy=rot(-uBotch.w)*p.xy; return vec3(p.x,p.z,-p.y)/TALL; }
vec3 dogSpace(vec3 p){ p-=uFetch.xyz; p.xy=rot(-uFetch.w)*p.xy; return vec3(p.x,p.z,-p.y)/TALL; }
// what they are made of: 1 to 6 as in the kit; 7 the roll of tape, 8 the mug
vec2 robot(vec3 p){
  p.y-=uEyes.w; vec2 r=bot(p,uPose);
  vec3 e=vec3(abs(p.x)-.40,p.y-.73,p.z); float a=atan(e.z,e.y); r=crewOr(r,max(length(e.yz)-.105-.004*sin(a*26.),abs(e.x)-.045)-.006,9.);
  vec3 f=p-vec3(-.21,.42,0.); f.xy=crewTurn(f.xy,.3+uPose.y); f.yz=crewTurn(f.yz,-uPose.w); f-=vec3(0.,-.20,.0);
  if(uRoll>.01){ vec2 q=vec2(length(f.xz-vec2(0.,.02))-.10,f.y+.02); r=crewOr(r,crewBox(vec3(q,0.),vec3(.035,.045,1.),.012),7.); }
  else { vec3 g=p-vec3(.21,.42,0.); g.xy=crewTurn(g.xy,-.3-uPose.x); g.yz=crewTurn(g.yz,-uPose.w); g-=vec3(.0,-.27,.12); float cup=max(abs(length(g.xz)-.062)-.010,abs(g.y)-.07); cup=min(cup,length(vec2(length(vec2(g.x-.085,g.y))-.035,g.z))-.010); r=crewOr(r,min(cup,max(length(g.xz)-.06,abs(g.y+.02)-.05)),8.); }
  return r; }
vec2 hound(vec3 p){
  float go=uRun.y, t=uRun.x; float bound=abs(sin(t))*.05*go; p.y-=.30+bound; vec3 q=p; q.xy=crewTurn(q.xy,sin(t*2.)*.05*go);
  vec2 r=vec2(crewRod(q,vec3(-.19,.10,0.),vec3(.17,.12,0.),.115),1.); r=crewOr(r,crewRod(q,vec3(-.16,.05,0.),vec3(.12,.06,0.),.118),3.);
  for(int i=0;i<4;i++){ float side=i<2?1.:-1., fore=(i&1)==0?1.:-1., w=sin(t+(fore>0.?0.:2.4)+side*.5)*.85*go; vec3 hip=vec3(fore>0.?.15:-.17,.06,side*.075), knee=hip+vec3(sin(w)*.13,-cos(w)*.13,0.), foot=knee+vec3(sin(w*1.25-.25*go)*.15,-cos(w*1.25-.25*go)*.15,0.);
    r=crewOr(r,min(crewRod(q,hip,knee,.036),crewRod(q,knee,foot,.030)),side>0.?1.:3.); r=crewOr(r,crewBox(q-foot-vec3(.02,-.01,0.),vec3(.05,.025,.035),.02),2.); }
  vec3 neck=vec3(.20,.19,0.), h=q-neck-vec3(.12,.20,0.); h.xy=crewTurn(h.xy,uRun.z);
  r=crewOr(r,crewRod(q,vec3(.15,.13,0.),neck+vec3(.07,.12,0.),.062),3.); vec3 c=q-neck-vec3(.03,.045,0.); c.xy=crewTurn(c.xy,.5); r=crewOr(r,max(length(c.xz)-.085,abs(c.y)-.022)-.008,6.);
  r=crewOr(r,crewBox(h,vec3(.155,.125,.13),.055),4.); r=crewOr(r,crewBox(h-vec3(.17,-.05,0.),vec3(.085,.045,.075),.035),2.); r=crewOr(r,crewEgg(h-vec3(.255,-.02,0.),vec3(.028,.024,.024)),3.);
  float flop=.35+.55*go*(.6+.4*sin(t*2.)); vec3 a=vec3(h.x+.06,h.y-.09,abs(h.z)-.135); a.xy=crewTurn(a.xy,-flop); a-=vec3(-.02,-.09,.012); r=crewOr(r,crewBox(a,vec3(.055,.115,.022),.02),5.);
  r=crewOr(r,crewRod(h,vec3(.02,.12,0.),vec3(.02,.20,0.),.010),3.); r=crewOr(r,crewBox(h-vec3(.02,.225,0.),vec3(.03),.008),6.);
  float w=uRun.w*.10; vec3 t0=vec3(-.28,.13,0.), t1=vec3(-.40,.26,w*.6), t2=vec3(-.38,.42,w); r=crewOr(r,min(crewRod(q,t0,t1,.016),crewRod(q,t1,t2,.014)),3.); return crewOr(r,length(q-t2)-.036,2.); }
// two lit bars on a dark screen. b: half the screen, eyes: look sideways, look up, shut
float bars(vec2 p,vec2 b,vec3 eyes,out float screen){ vec2 g=abs(p)-b+.04; float e=length(max(g,0.))+min(max(g.x,g.y),0.)-.04; screen=smoothstep(.006,-.006,e); vec2 q=vec2(abs(p.x-eyes.x*.03),p.y-eyes.y*.03)-vec2(b.x*.42,0.); q.y/=max(1.-eyes.z,.12); vec2 h=abs(q)-vec2(.17,.56)*b.y; return smoothstep(.012,-.004,length(max(h,0.))+min(max(h.x,h.y),0.))*screen; }
const vec3 ENAMEL=vec3(.72,.150,.028), CREAM=vec3(.80,.66,.44), IVORY=vec3(.74,.66,.50), NIGHT=vec3(.030,.075,.13), GLOW=vec3(1.,.62,.22);
// colour, and how much it glows by itself. gloss: enamel 1, felt 0
vec4 robotSkin(float w,vec3 p,out float gloss){
  gloss=1.; p.y-=uEyes.w; if(w<1.5) return vec4(mix(ENAMEL,CREAM,smoothstep(.03,-.03,length((p.xy-vec2(0.,.31))/vec2(.125,.115))-1.)*step(0.,p.z)),0.);
  if(w<2.5) return vec4(CREAM,0.); if(w<3.5){ gloss=.35; return vec4(.035,.022,.018,0.); }
  if(w<4.5){ if(p.z<.02) return vec4(ENAMEL,0.); float s, l=bars(p.xy-vec2(0.,.74),vec2(.275,.185),uEyes.xyz,s); vec2 g=abs(p.xy-vec2(0.,.74))-vec2(.275,.185); float trim=smoothstep(.045,.035,max(g.x,g.y)); vec3 c=mix(mix(ENAMEL,CREAM,trim),vec3(.010,.006,.005),s); return vec4(mix(c,GLOW,l),l*2.6); }
  if(w<5.5) return vec4(GLOW,.9); if(w>8.5){ gloss=.8; return vec4(.55,.50,.44,0.); } if(w>7.5) return vec4(CREAM*1.05,0.); if(w>6.5){ gloss=.5; return vec4(.86,.36,.05,0.); } return vec4(ENAMEL,0.); }
vec4 houndSkin(float w,vec3 p,out float gloss){
  gloss=.8; if(w<1.5){ return vec4(IVORY,0.); } if(w<2.5) return vec4(CREAM*1.08,0.); if(w<3.5){ gloss=.3; return vec4(NIGHT*.55,0.); }
  if(w<4.5){ vec3 q=p; q.y-=.30+abs(sin(uRun.x))*.05*uRun.y; q.xy=crewTurn(q.xy,sin(uRun.x*2.)*.05*uRun.y); vec3 h=q-vec3(.32,.39,0.); h.xy=crewTurn(h.xy,uRun.z);
    float s=0.,l=0.; if(abs(h.z)>.10){ l=bars(vec2(h.x-.035,h.y-.015),vec2(.10,.075),vec3(.5,0.,0.),s); } else if(h.x>.12) l=bars(vec2(h.z,h.y-.045),vec2(.09,.05),vec3(0.),s); vec3 c=mix(IVORY,vec3(.008,.007,.008),s); return vec4(mix(c,GLOW,l),l*2.4); }
  if(w<5.5){ gloss=0.; return vec4(NIGHT*1.5,0.); } return vec4(ENAMEL,0.); }
`;
