/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What lies about down there: dust as boulders, one hair as a fallen tree.
export const WEATHER = `
uniform vec2 uHair; // where it lies along the groove, and how thick it is
float hair(vec3 p,out vec2 uv){ float y=uHair.x+.34*p.x+.012*p.x*p.x-uAlong, zc=.60+.03*sin(p.x*.5); vec2 e=vec2((p.y-y)*.947,p.z-zc); uv=vec2(p.x,atan(e.y,e.x)); return length(e)-uHair.y; }
// its scales, each a crooked ring that laps over the next: how far along its own scale a place is, and which scale that is
float ring(float k,float a){ vec2 h=hash(vec2(k,17.)).xy; return k+.34*sin(a+h.x*6.28)+.20*sin(a*3.+h.y*6.28)+.12*sin(a*7.+h.x*40.)+.07*sin(a*17.+h.y*50.); }
vec2 scales(vec2 uv){ float x=uv.x*6.4, k=floor(x); if(x<ring(k,uv.y)) k-=1.; else if(x>ring(k+1.,uv.y)) k+=1.; float a=ring(k,uv.y), b=max(ring(k+1.,uv.y),a+.15); return vec2(sat((x-a)/(b-a)),hash(vec2(k,5.)).z); }
float dust(vec3 p,float s){
  vec4 l=litter(s); if(l.x<.02) return 1.; float run=uRun[part(s)]; s+=run; vec2 c=vec2(floor(p.x*.5+.5),floor(s/2.6)); vec4 h=hash(c+vec2(7.,3.)); if(h.x>l.x) return 1.;
  float r=(.07+.20*h.y*h.y)*l.y; vec3 o=vec3(c.x*2.+(h.z-.5)*(1.8-min(r*2.,1.6)),(c.y+.5)*2.6+(h.w-.5)*1.,0.); o.z=cut(vec2(o.x,o.y-run-uAlong),.2).x+r*.55;
  vec3 q=vec3(p.x,s,p.z)-o; float d=length(q*vec3(1.,.8,1.15))-r; vec3 g=q/l.y;
  if(d<r) d+=((nz(g.xy*13.+c*9.).x+nz(g.yz*12.+c*5.).y-1.)*.62+(nz(g.zx*34.+c).z+nz(g.yx*31.+c*3.).w-1.)*.24)*r; return d*.62; }
`;
