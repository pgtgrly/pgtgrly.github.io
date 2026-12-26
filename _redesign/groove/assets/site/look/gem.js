/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The needle: a cone of diamond with a round point, wedged between the two walls, and the glow that it makes.
export const GEM = `
uniform vec3 uWarm, uChill, uTint, uSky; uniform float uFog;
const float GEMTOP=9.; vec3 Gem; float GemWide; // where it stands in this frame, and how wide the groove is there
void placeGem(){ float s=uAlong+uNY/U; vec4 h=stretch(s), v=wave(s,.4,part(s)); GemWide=h.x; Gem=vec3(v.x*h.y*uNearby+(v.z+v.w)*.21*h.z,uNY/U,(v.y*.4+(v.z-v.w)*.15)*h.z); }
float gem(vec3 p){ // a ball at the bottom, and a cone that touches it all round
  float big=1.+GemWide*1.2, r1=.34*big, r2=2.05*big, h=5.2*big, lid=p.z-GEMTOP; p-=Gem; p.y-=p.z*.20; p.z+=.10*big;
  vec2 q=vec2(length(p.xy),p.z); float b=(r1-r2)/h, a=sqrt(1.-b*b), k=dot(q,vec2(-b,a));
  if(k<0.) return length(q)-r1; if(k>a*h) return max(lid,length(q-vec2(0.,h))-r2); return max(lid,dot(q,vec2(a,b))-r1); }
// the dark above the canyon, with the glow of the gem in it; and the far end of every canyon
vec3 sky_(vec3 rd){ return vec3(.010,.012,.016)+uSky*exp(-max(0.,rd.z)*7.)+uWarm*vec3(.30,.275,.24)*pow(sat(dot(rd,normalize(Gem*U-uEye))),14.); }
// light goes in at the top, turns round inside, and comes back in colours
vec3 gemColour(vec3 p,vec3 rd,vec3 n,float nv){
  vec3 r=refract(rd,n,.42), q=reflect(rd,n); float turn=dot(r,vec3(17.,9.,6.))+p.z*.35, slant=dot(r,vec3(-8.,15.,11.)), f=.17+.83*pow(1.-nv,5.);
  vec3 facets=pow(.5+.5*sin(turn+vec3(0.,.22,.44)),vec3(9.))+.8*pow(.5+.5*sin(slant*1.7+vec3(.3,.12,0.)),vec3(16.))+.35*pow(.5+.5*sin(turn*2.3-slant),14.);
  float low=exp(-max(0.,p.z+.8+GemWide)*.34);
  vec3 inside=vec3(.035,.045,.06)+facets*mix(vec3(.75,.86,1.),vec3(1.6,1.,.5),low)+vec3(1.,.55,.22)*2.6*low*low;
  return mix(inside,vec3(.75,.82,.95)*(.12+.9*pow(sat(q.z),2.)),f)*mix(.6,1.,uDeep); }
`;
