/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sleeve that the writing is printed on: grey board with paper pasted over it, worn where the record has pressed from inside, with that record half out of it. It is made once, as a picture that lies in the page under the words.
import { COMMON } from './common.js';
import { LABEL } from './label.js';
import { VINYL } from './vinyl.js';
import { LEVELS } from '../sizes.js';

export const SLEEVE =
  COMMON +
  `out vec4 o; uniform vec4 uBox; uniform vec4 uClear; uniform float uMM, uUp, uRows, uMug; uniform sampler2D uWave; // uBox: left, bottom, width, height in dots. uMM: dots to a millimetre. uClear: where the words are, in millimetres. uUp: does the record come out at the top
` +
  LABEL +
  VINYL +
  `
vec2 Board; // how large the sleeve is, in millimetres
float edgeAt(vec2 p){ vec2 d=abs(p-Board*.5)-Board*.5+1.6; return length(max(d,0.))+min(max(d.x,d.y),0.)-1.6; }
// how high the paper is there: fibres, the folded flaps along the edges, the ring from the record inside, bent corners
float flap(vec2 p){ float f=min(min(p.y,Board.y-p.y)*.9,Board.x-p.x); return smoothstep(.35,-.35,f-15.); }
float relief(vec2 p,vec2 disc,float R){
  float f=(nz(p*2.3).x-.5)*.05+(nz(p*5.1+9.).y-.5)*.04+(nz(p*.7+3.).z-.5)*.05+(nz(vec2(p.x*.16,p.y*1.9)+31.).w-.5)*.03;
  f+=.10*flap(p); float r=length(p-disc); f+=.22*smoothstep(3.2,.2,abs(r-R))*(.5+.5*fb(p*.09+2.)); 
  vec2 c=min(p,Board-p); float k=c.x+c.y; f-=.35*smoothstep(1.2,.0,abs(k-17.-6.*nz(vec2(step(Board.x*.5,p.x)*40.,step(Board.y*.5,p.y)*70.)).x+2.*nz(p*.3).y))*step(p.x,Board.x*.5); return f; }
void main(){
  vec2 p=(gl_FragCoord.xy-uBox.xy)/uMM; Board=uBox.zw/uMM; vec2 at=(gl_FragCoord.xy-uRes*.5)/uRes.y; float px=1./uMM;
  float R=min(150.,min(Board.x,Board.y)*.478); vec2 disc=uUp>.5?vec2(Board.x*.5,Board.y-R+R*.42):vec2(Board.x-R+R*.42,Board.y*.5);
  vec3 v=normalize(vec3(-at*.5,1.)); float e=edgeAt(p);
  // the light: a pool from the lamp on the left, the blue of the window on the right
  vec2 lp=at-vec2(-.42,.30); float pool=exp(-dot(lp,lp)*1.15); vec3 warm=vec3(2.05,1.44,.98)*(.18+.84*pool), cold=vec3(.10,.15,.26)*smoothstep(-.4,1.1,at.x);
  vec4 c=vec4(0.);
  { float s=edgeAt(p+vec2(-7.,8.)); c=vec4(0.,0.,0.,.82*smoothstep(20.,-14.,s)); } // its shadow on what lies below
  float r=length(p-disc);
  if(r<R+14.){ // the record, half out
    float s=length(p-disc+vec2(-5.,6.)); c=mix(c,vec4(0.,0.,0.,max(c.a,.8)),smoothstep(R+11.,R-6.,s));
    float k=150./R, open; vec2 q=rot(.7)*(p-disc)*k; float rr=r*k; vec3 f=rr<50.2?label(q,v,px*k):vinylFar((p-disc)*k,rr,v,px*k,open)*1.25+room(reflect(-v,vec3(0,0,1)))*.03;
    f*=1.-.72*smoothstep(26.,0.,e); c=mix(c,vec4(f,1.),smoothstep(R+px,R-px,r)); }
  { vec2 q=uUp>.5?vec2(p.x,p.y-9.):vec2(p.x-9.,p.y); float ie=edgeAt(q), notch=length(uUp>.5?p-vec2(Board.x*.5,Board.y+10.):p-vec2(Board.x+10.,Board.y*.5))-24.; float in_=smoothstep(px,-px,max(ie+2.5,-notch)); // the paper one inside
    vec3 f=vec3(.74,.68,.58)*(warm*.62+cold)*(.94+.12*nz(p*1.7).x)*(1.-.5*smoothstep(14.,0.,e)); c=mix(c,vec4(f,1.),in_); }
  if(e<px){
    const float d=.35; float h=relief(p,disc,R); vec3 n=normalize(vec3(h-relief(p+vec2(d,0.),disc,R),h-relief(p+vec2(0.,d),disc,R),d*1.0));
    float fibre=smoothstep(.78,.97,nz(vec2(p.x*1.7+p.y*.6,p.y*9.)).x*.5+nz(vec2(p.x*8.,p.y*1.3+p.x)+7.).y*.5), speck=smoothstep(.985,1.,nz(p*2.1+50.).z);
    vec3 paper=vec3(.66,.485,.300)*(.86+.30*fb(p*.045)+.10*(nz(p*1.1).x-.5)); paper=mix(paper,vec3(.90,.75,.54),fibre*.34); paper=mix(paper,vec3(.27,.16,.09),speck*.7);
    paper=mix(paper,vec3(.42,.27,.14),.55*smoothstep(26.,0.,-e)*fb(p*.06+4.)); // browner at the edges
    // print: a stretch of the tune as rings round the middle of the record, just as it is cut into it. It keeps away from the words
    float ink=0.; { vec2 g=p-disc; float l=length(g), a=atan(g.y,g.x)/(2.*PI)+.5, k=clamp(floor((l-34.)/7.+.5),0.,13.); for(int i=0;i<3;i++){ vec4 w=textureLod(uWave,vec2(a*(.5+.05*k)+k*.137,(mod(k,4.)*${LEVELS}.+3.5)/uRows),0.); float at=34.+k*7.+float(i-1)*1.35+(w.z*.9+w.w*.9)*(i==1?1.:.8)*2.1; ink=max(ink,smoothstep(.42+px,.42-px*.5,abs(l-at))); }
      vec2 d=max(uClear.xy-p,p-uClear.zw); ink*=smoothstep(2.,22.,length(max(d,0.)))*smoothstep(3.,5.,-e); }
    float worn=.9*smoothstep(4.5,.3,abs(length(p-disc)-R))+.55*smoothstep(.58,.8,fb(p*.21+8.))+.5*smoothstep(.45,.8,nz(p*2.9).x)*smoothstep(.4,.7,fb(p*.05)); paper=mix(paper,vec3(.36,.052,.022),ink*(.92-.8*sat(worn)));
    paper=mix(paper,vec3(.90,.80,.63),.45*smoothstep(3.6,.2,abs(length(p-disc)-R))*smoothstep(.35,.75,fb(p*.12+15.))); // the ring
    { vec2 g=p-vec2(Board.x*(uUp>.5?.76:.60),Board.y*.17); float a=atan(g.y,g.x), l=length(g)*(1.+.012*sin(a*3.+1.)), t=smoothstep(1.7,.2,abs(l-41.))*(.35+.65*smoothstep(.3,.7,fb(vec2(a*2.,l*.1)+20.)))+.35*smoothstep(41.,38.5,l)*smoothstep(30.,41.,l)*.3; t+=.8*smoothstep(3.2,2.4,length(g-vec2(47.,-9.)))*smoothstep(1.6,3.,length(g-vec2(47.,-9.))); paper=mix(paper,paper*vec3(.52,.33,.18),t*.62*uMug); }
    vec3 L=normalize(vec3(uLamp.xy,.55)); float lit=max(0.,dot(n,L))/.62; vec3 f=paper*(warm*mix(.55,lit,.75)*.62+cold*max(0.,.6+n.x*.7)+vec3(.05,.035,.025));
    vec3 hh=normalize(L+v); f+=warm*.018*pow(max(0.,dot(n,hh)),18.);
    float rimL=smoothstep(1.4,.2,-e); f=mix(f,vec3(.60,.52,.42)*(warm*.55+cold)*(.8+.5*nz(p*3.).x),rimL*.55*smoothstep(.25,.7,fb(p*.1+40.)+.2)); // grey board shows where the paper has gone
    c=mix(c,vec4(f,1.),smoothstep(px*.5,-px*.5,e)); }
  vec3 f=c.rgb*1.35; f=(f*(2.51*f+.03))/(f*(2.43*f+.59)+.14); f=pow(clamp(f,0.,1.),vec3(.4545)); o=vec4(mix(f,f*f*(3.-2.*f),.18),c.a); }
`;
