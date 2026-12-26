/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Finds its way down into the groove along each look, and says what light comes back. Above ground the vinyl is black and shiny; down here it is seen as an electron microscope would see it, with every edge bright.
export const CANYON = `
// the calm between two tracks: somebody has scratched a small picture into it with a pin
uniform sampler2D uEtch;
float etched(vec2 q,float s){
  for(int i=0;i<8;i++){ float e=i<4?uEdge[0][i]:uEdge[1][i-4]; vec2 u=vec2((q.x+7.4)/9.+.5,(s-e+3.2)/7.4); if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.) return textureLod(uEtch,(u+vec2(float(i),0.))/vec2(7.,2.),0.).x; } return 0.; }
void scratch(vec3 p,float s,float w,inout float grey,inout vec3 n,inout float edge){
  if(stretch(s).w<.5||p.x>-2.5) return; float e=max(.03,w); float a=etched(p.xy,s), b=etched(p.xy+vec2(e,0.),s), c=etched(p.xy+vec2(0.,e),s);
  n=normalize(n+vec3(b-a,c-a,0.)*.9); grey*=1.-.55*a; edge+=.5*sat(a*(1.-a)*4.); }
const float ABOVE=.5; // over this there are only the hair and the gem
float Up; // is this look going up or down
vec2 world(vec3 p,float w){
  vec2 d=vec2(1e3,1.), uv; float k;
  if(p.z<ABOVE) d.x=(p.z-cut(p.xy,w).x)*.46; else if(Up<0.) d.x=(p.z-ABOVE)/-Up+.01;
  if(p.z<.75&&w<.07){ k=dust(p,p.y+uAlong); if(k<d.x) d=vec2(k,2.); }
  k=hair(p,uv); if(k<d.x) d=vec2(k*.95,3.);
  k=gem(p); if(k<d.x) d=vec2(k*.9,4.);
  return d; }
bool dig(vec3 ro,vec3 rd,float fp,float far,out float t,out float id){
  t=0.; id=0.; Up=rd.z; float high=GEMTOP+.1; if(ro.z>high){ if(rd.z>=0.) return false; t=(high-ro.z)/rd.z; }
  float flat_=.42*2./fp; // from here on a groove is thinner than half a dot: treat the record as flat
  for(int i=0;i<100;i++){
    vec3 p=ro+rd*t; if(t>far||(p.z>high&&rd.z>0.)) return false;
    vec2 d=world(p,t*fp); if(d.x<max(.0012,t*fp*.45)&&(d.y>1.5||p.z<ABOVE)){ id=d.y; return true; }
    t+=min(d.x,p.z>ABOVE?40.:2.+t*.08); if(t>flat_&&p.z<=.02){ id=1.; return true; } }
  id=1.; return (ro+rd*t).z<.5; }
vec3 bentNormal(vec3 p,float w,float id){
  float e=max(.004,w*.7); vec2 k=vec2(1,-1);
  if(id<1.5){
    float l=max(w,.03), q; vec4 a=cut(p.xy+vec2(e,0),l),b=cut(p.xy-vec2(e,0),l),c=cut(p.xy+vec2(0,e),l),d=cut(p.xy-vec2(0,e),l); vec2 g=vec2(a.x-b.x,c.x-d.x);
    if(carve(cut(p.xy,l),q)>0.||q<.3) g-=.055*vec2(carve(a,q)-carve(b,q),carve(c,q)-carve(d,q));
    return normalize(vec3(-g,2.*e)); }
  return normalize(k.xyy*world(p+k.xyy*e,w).x+k.yyx*world(p+k.yyx*e,w).x+k.yxy*world(p+k.yxy*e,w).x+k.xxx*world(p+k.xxx*e,w).x); }
float seen(vec3 p,vec3 to,float w){ // is that lamp in sight?
  float l=length(to), t=.05, s=1.; vec3 d=to/l;
  for(int i=0;i<13;i++){ vec3 q=p+d*t; if(q.z>.1||t>l*.8) break; float h=q.z-cut(q.xy,.08).x; s=min(s,.5+h*.5/(t*.10+.02)); if(s<0.) break; t+=clamp(h*.7,.07,l*.16); }
  return smoothstep(0.,1.,sat(s)); }
// the marks of the cutter on a wall, finer and finer the nearer it is
vec3 marks(vec2 g,float w,float fine){
  vec3 a=vec3((nz(vec2(g.x*230.,g.y*1.7)).w-.5)*.55*smoothstep(.02,.004,w)+(nz(vec2(g.x*110.,g.y*2.2)).w-.5)*.45+(nz(vec2(g.x*46.,g.y*5.)).x-.5)*.40+(nz(vec2(g.x*17.,g.y*1.3)).z-.5)*.35,(nz(g*31.+9.).y-.5)*.09,0.)*fine;
  a+=vec3((nz(vec2(g.x*7.,g.y*.7)).z-.5)*.22,(nz(g*7.+4.).w-.5)*.08,0.)*smoothstep(.2,.02,w);
  return a+vec3((nz(vec2(g.x*170.,g.y*46.)).y-.5)*.5,(nz(g*140.+2.).x-.5)*.16,0.)*smoothstep(.012,.002,w); }
// little holes where air was caught in the vinyl
void pits(vec2 g,float side,float w,inout float grey,inout vec3 n,inout float edge){
  vec2 c=g*4.3, k=floor(c); vec4 h=hash(k+61.); if(h.x>=.12) return;
  vec2 d=fract(c)-.5-(h.yz-.5)*.6; float r=.03+.11*h.w*h.w, l=length(d*vec2(1.,.45+.4*h.y)), in_=smoothstep(r*1.25,r*.8,l)*smoothstep(.10,.02,w);
  grey*=1.-.7*in_; n=normalize(n+vec3(d.x*side,d.y,0.)/r*.8*in_*smoothstep(0.,r*.6,l)); edge+=smoothstep(r*1.7,r*1.2,l)*smoothstep(r*.95,r*1.2,l)*.14*smoothstep(.10,.02,w); }
vec3 canyon(vec3 ro,vec3 rd,float t,float id,float fp){
  vec3 p=ro+rd*t, v=-rd, n; float w=t*fp, s0=p.y+uAlong; vec4 c=cut(p.xy,max(w,.03)); n=bentNormal(p,w,id); vec2 uv=vec2(0.);
  float fine=smoothstep(.05,.006,w); int j=part(s0); vec2 g=c.z==0.?vec2(p.x,s0+uRun[j]):vec2(c.y*1.9*c.z,c.w+uRun[j]); vec3 rough=marks(g,w,fine);
  float grey=.24+.16*nz(g*vec2(23.,3.)).y+.10*(nz(g*vec2(90.,40.)).x-.5)*fine, edge=0., foil=0., d;
  if(id<1.5){ n=normalize(n+vec3(-rough.x*c.z,rough.y,rough.x)*.8); edge=exp(-pow((c.y-.02)/.055,2.))*smoothstep(.3,.02,w); foil=carve(c,d); pits(g,c.z,w,grey,n,edge); if(c.z==0.) scratch(p,s0,w,grey,n,edge); }
  else if(id<2.5){ grey=.42; n=normalize(n+(nz(p.xy*60.).xyz-.5)*.5*fine); }
  else if(id<3.5){ float h=hair(p,uv), sharp=smoothstep(.2,.02,w); vec2 f=scales(uv); grey=(.30+.16*f.y+.05*nz(uv*vec2(9.,2.)).x)*mix(1.,mix(.45,1.1,smoothstep(0.,.35,f.x)),sharp); n=normalize(n+vec3((f.y-.5)*.3-.22,0.,0.)*sharp); edge=smoothstep(.90,.98,f.x)*(.22+.4*f.y)*sharp; }
  vec3 lamp=Gem+vec3(0.,-.9,.05-.2*GemWide), to=lamp-p; float l=length(to); to/=l;
  float deepest=1.35+2.1*stretch(s0).x, vis=id<1.5||p.z<0.?sat(1.+p.z/deepest):1.; vis=p.z>0.?1.:mix(.06,1.,vis*vis);
  float s=uDeep>.02&&l<56.?seen(p+n*.03,lamp-p,w):0., nv=sat(dot(n,v));
  vec3 base=mix(vec3(.004),grey*uTint,uDeep), sky=mix(vec3(.10,.06,.04),uChill*vec3(.63,.65,.69),uDeep)*(.35+.65*sat(n.z));
  vec3 col=base*sky*vis*mix(1.,.27,uDeep);
  col+=uDeep*(pow(1.-nv,2.2)*.34*mix(.35,1.,vis)+edge*.85)*uChill;
  vec3 h=normalize(to+v); float fall=1./(1.+l*l*.030);
  col+=uDeep*uWarm*s*fall*(base*4.6*sat(dot(n,to))+pow(sat(dot(n,h)),46.)*1.7);
  col+=uDeep*base*vis*(uWarm*vec3(.95,.92,1.03)*sat(-n.x)*.17+uChill*vec3(.25,.46,.90)*sat(n.x)*.17);
  col=mix(col,(vec3(1.,.54,.19)*(.40+1.9*fall)+vec3(1.,.80,.50)*(1.1*pow(1.-nv,3.)+.9*pow(sat(dot(n,h)),24.)))*(.80+.40*nz(g*vec2(60.,4.)).y),foil*uDeep);
  float shine=mix(1.,.0,uDeep)*(id<1.5?1.:.15);
  for(int i=0;i<3;i++){ vec3 L=ld(i),hh=normalize(L+v); float so=sqrt(LS[i]*LS[i]*.25+.0045+min(w*w*1.6,.12)), a=acos(min(1.,dot(n,hh))); col+=shine*LC[i]*(.045+.7*pow(1.-sat(dot(v,hh)),5.))*exp(-.5*a*a/(so*so))/(so*so)*.085*mix(1.,vis,.7); }
  if(id>3.5) col=gemColour(p,rd,n,nv);
  // air: dust in it catches the light of the gem
  return mix(col,sky_(rd),uDeep*(1.-exp(-t*uFog))); }
`;
