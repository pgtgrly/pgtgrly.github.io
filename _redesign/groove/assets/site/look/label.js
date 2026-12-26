/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The paper in the middle of the record: red paper with a tooth to it, small print, and the name pressed into it in gold foil.
export const LABEL = `
// how far the nearest pen line is, in letter heights. The name is two words, one above the other in the picture uName
float pen(vec2 p,float row){ return texture(uName,vec2((p.x+.2)/4.6,(p.y+.15+row*1.3)/2.6)).x; }
float lines(float d,float soft){ // three lines side by side
  float k=abs(d); float a=smoothstep(.0205+soft,.0205-soft,abs(k-.060)), b=smoothstep(.0205+soft,.0205-soft,k); return max(a,b); }
uniform vec4 uWords; // how wide the two words are, in letter heights; then how tall the letters on the walls begin, and where their middle is
float nameAt(vec2 q,out float d,float fp){ // q: millimetres on the label. The pin in the middle stands in the air between the two words
  float row=q.y>1.?0.:1., w=row<.5?uWords.x:uWords.y, h=min(24.,(row<.5?70.:58.)/w); vec2 p=vec2(q.x/h+w*.5,row<.5?(q.y-9.6)/h:(q.y+7.2+h)/h);
  d=(p.x<-.18||p.x>w+.18||p.y<-.14||p.y>1.14)?1.:pen(p,row); return lines(d,clamp(fp/h*.7,.002,.02)); }
vec3 label(vec2 q,vec3 v,float fp){
  float r=length(q); vec2 g=q*9.; float tooth=(nz(g).x-.5)*.6+(nz(g*2.7+9.).y-.5)*.5+(nz(g*.31).z-.5)*.5; tooth*=smoothstep(.35,.06,fp);
  float fibre=smoothstep(.80,.96,nz(vec2(q.x*2.+q.y*.8,q.y*13.)+3.).x*.5+nz(vec2(q.x*9.,q.y*1.5+q.x)).y*.5);
  vec3 paper=mix(vec3(.40,.034,.016),vec3(.52,.060,.026),fb(q*.35)); paper*=1.+tooth*.42; paper=mix(paper,vec3(.75,.24,.12),fibre*.13);
  float d; float foil=nameAt(q,d,fp); float e=max(.16,fp); float dx,dy; float a=nameAt(q+vec2(e,0),dx,fp), b=nameAt(q+vec2(0,e),dy,fp);
  // small print: rings, and words set round the edge
  vec4 pr=texture(uLabel,q/104.+.5); float ring=smoothstep(.17+fp,.17,abs(r-48.1)); float gold=max(foil,sat(ring)*.95); gold=max(gold,pr.x);
  // the press leaves a dent round the foil
  vec3 n=vec3(0,0,1); n.xy+=-vec2(tooth*.12,(nz(g+40.).x-.5)*.14*smoothstep(.35,.06,fp)); float dent=smoothstep(.128,.088,abs(d)); n.xy+=(vec2(smoothstep(.128,.088,abs(dx)),smoothstep(.128,.088,abs(dy)))-dent)*(.16/e)*1.5; n=normalize(n);
  float hole=smoothstep(4.6,3.9,r); n.xy+=normalize(q+1e-4)*hole*.3; n=normalize(n);
  float lamp=max(0.,dot(n,uLamp)); float pool=exp(-dot(q-uLamp.xy*62.,q-uLamp.xy*62.)/6200.); vec3 lit=vec3(2.1,1.20,.60)*lamp*(.16+.95*pool)+vec3(.045,.065,.11)*max(0.,dot(n,uCool))*2.+vec3(.085,.05,.032);
  vec3 c=paper*lit*(1.-.30*dent*(1.-foil));
  { vec3 h=normalize(uLamp+v); float nh=max(0.,dot(n,h)); c+=vec3(1.9,1.0,.42)*.020*pow(nh,14.); }
  // foil: it has little waves in it, and sees the room
  vec3 fn=n; fn.xy+=vec2(foil-a,foil-b)*.7+(nz(q*21.).xy-.5)*.16*smoothstep(.35,.06,fp)+((nz(q*1.7+11.).xy-.5)*.17+(nz(q*6.+3.).yz-.5)*.10); fn=normalize(fn); vec3 rf=reflect(-v,fn); vec3 see=room(rf); 
  float glow=0.; { vec3 h=normalize(uLamp+v); float nh=max(0.,dot(fn,h)); glow=exp(-(1.-nh)*60.)*.75+exp(-(1.-nh)*9.)*.24; }
  float sweep=.5+.5*sin(dot(q,vec2(.050,.034))+1.2); vec3 leaf=vec3(1.,.70,.30)*(min(see,1.2)*.6+vec3(.30,.24,.165)*(.7+.6*pool)+vec3(.75,.62,.42)*pow(sweep,4.)+vec3(1.5,1.1,.72)*glow);
  float worn=smoothstep(.70,.80,fb(q*1.9+7.)+(nz(q*13.).x-.5)*.22); c=mix(c,leaf*(.80+.45*sat(.5+(fn.x*uLamp.x+fn.y*uLamp.y)*1.6)),gold*(1.-.8*worn)); return c; }
`;
