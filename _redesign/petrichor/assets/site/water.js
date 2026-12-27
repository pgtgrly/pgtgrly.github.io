/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Water. Two things are kept for every place on the floor: how deep it stands and which way it runs (a coarse grid, real shallow-water flow
// between neighbours), and how far it has soaked into the stone (a fine grid, where every drop leaves its own splat).
import { HEAD } from './gpu.js';
import { PROFILE } from './floor.js';

// how hard each cell pushes water to its four neighbours
export const FLUX =
  HEAD +
  `
uniform sampler2D uWater, uFlux, uFloor; uniform vec2 uRes; uniform float uDt, uLod; out vec4 o;
// wax holds no film: a thin layer on it is pushed off as if it stood on a small hill
float shed(vec4 f,float h){ return smoothstep(.01,-.01,f.g)*.004*smoothstep(.006,.001,h); }
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy), R=ivec2(uRes); vec2 px=1./uRes, uv=gl_FragCoord.xy*px;
  float h=texelFetch(uWater,p,0).r; vec4 z=textureLod(uFloor,uv,uLod); float H=z.r+h+shed(z,h);
  vec4 f=texelFetch(uFlux,p,0)*.985, d; const ivec2 D[4]=ivec2[4](ivec2(1,0),ivec2(-1,0),ivec2(0,1),ivec2(0,-1));
  for(int k=0;k<4;k++){ ivec2 q=p+D[k]; if(q.x<0||q.y<0||q.x>=R.x||q.y>=R.y){ d[k]=h>.0004?.004:0.; continue; } float hq=texelFetch(uWater,q,0).r; vec4 n=textureLod(uFloor,uv+vec2(D[k])*px,uLod); d[k]=H-n.r-hq-shed(n,hq); }
  float film=smoothstep(.00025,.0009,h); f=max(vec4(0.),f+d*uDt*680.*(.25+film*.75))*film;
  float s=(f.x+f.y+f.z+f.w)*uDt; if(s>h) f*=h/max(s,1e-9); o=f; }`;

// the new depth: what came in less what went out, the rain, the hand, and the storm filling the channels one after another
export const DEEP =
  HEAD +
  PROFILE +
  `
uniform sampler2D uWater, uFlux, uNear, uWhen, uFloor; uniform vec2 uRes, uCourt; uniform float uDt, uRain, uDry, uFront; uniform vec4 uPour[8], uKeep, uBlast; out vec4 o;
vec4 F(ivec2 p){ return texelFetch(uFlux,p,0); }
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy), R=ivec2(uRes)-1; vec4 w=texelFetch(uWater,p,0), f=F(p);
  float l=p.x>0?F(p-ivec2(1,0)).x:0., r=p.x<R.x?F(p+ivec2(1,0)).y:0., b=p.y>0?F(p-ivec2(0,1)).z:0., t=p.y<R.y?F(p+ivec2(0,1)).w:0.;
  float h=w.r+uDt*(l+r+b+t-f.x-f.y-f.z-f.w); vec2 P=gl_FragCoord.xy/uRes*uCourt, q=turned(P)/uCourt; vec4 d=texture(uNear,q), at=texture(uWhen,q);
  h+=uDt*uRain*.00045*(uKeep.z>0.?smoothstep(uKeep.z*.8,uKeep.z,length(P-uKeep.xy)):1.);
  for(int i=0;i<8;i++) if(uPour[i].z>0.) h+=uDt*uPour[i].w*exp(-dot(P-uPour[i].xy,P-uPour[i].xy)/(uPour[i].z*uPour[i].z));
  float cut=smoothstep(CUT*.95,CUT*.5,d.y); vec4 fl=textureLod(uFloor,q,1.); float brim=max(0.,fl.a-.0062-fl.r); // a full channel stands a little below its lip
  if(at.r<uFront) h+=cut*uDt*3.*(brim*(1.+.2*smoothstep(.25,.0,uFront-at.r))-h); else h-=cut*uDt*1.2*h;
  float drink=smoothstep(.03,-.02,d.w); h-=uDt*(1.-cut)*(h*(.16+uDry*.5+drink*3.)+uDry*.0003+(.0025*smoothstep(.018,.006,d.x)+.0004*(1.-uRain))*step(.0001,h)); if(uBlast.z>0.) h*=1.-(1.-cut)*smoothstep(uBlast.z+.35,uBlast.z,length(P-uBlast.xy)); h=max(h,0.);
  vec2 v=vec2(l-f.y+f.x-r,b-f.w+f.z-t)*.5; o=vec4(h,mix(w.gb,v/max(h,.0012),.25),0.); }`;

// r: how wet the stone is (one half is the edge of a splat), g: the film lying on it, b: how much of the dust has gone, a: the beads standing on the wax
export const SOAK =
  HEAD +
  `
uniform sampler2D uWet, uWater, uFloor, uSheets, uDrawn, uSlab; uniform vec2 uRes, uCourt, uDry; uniform float uDt, uRain; // uDry: how fast the paving dries, and how fast the animal in it
uniform vec4 uBlast, uDen, uKeep, uName, uField, uSeek[2], uThirst; out vec4 o;
// some of the stone is thirsty: a drop on it is gone in half a second and it stays pale. Where that is wanders slowly, never over the name or the studio
// uThirst: how much of the floor, the clock, and how much less the animal's own stone has of it
float box(vec2 p,vec4 b,float soft){ vec2 d=abs(p-b.xy)-b.zw; return smoothstep(soft,0.,length(max(d,0.))); }
float thirst(vec2 P,float paving){
  float n=texture(uSheets,P*.045+uThirst.y*vec2(.0014,.0008)).a*.62+texture(uSheets,P*.13+uThirst.y*vec2(-.0016,.0011)).a*.38, v=uThirst.x-.5+(n-.5)*1.5+mix(-uThirst.z,.08,paving);
  v-=box(P,uName,.7)+box(P,vec4(uDen.xy+uDen.zw*.5,uDen.zw*.46),.6); return smoothstep(0.,.10,v); }
ivec2 R; vec4 S(ivec2 p){ return texelFetch(uWet,clamp(p,ivec2(0),R),0); }
void main(){
  R=ivec2(uRes)-1; ivec2 p=ivec2(gl_FragCoord.xy); vec2 uv=gl_FragCoord.xy/uRes, P=uv*uCourt, m=(P-uDen.xy)/uDen.zw; vec4 w=S(p), fl=texelFetch(uFloor,p,0); float h=texture(uWater,uv).r;
  float wax=smoothstep(.004,-.004,fl.g); if(m.x>0.&&m.x<1.&&m.y>0.&&m.y<1.) wax=max(wax,smoothstep(.35,.65,texture(uDrawn,m).r));
  float along=(S(p+ivec2(1,0)).r+S(p-ivec2(1,0)).r)*.30+(S(p+ivec2(0,1)).r+S(p-ivec2(0,1)).r)*.20, grain=texture(uSheets,P*.29).a*.8+texture(uSheets,P*1.7).a*.6;
  // The previous shower has already reached the lettering. Start the simulation with
  // an irregular patch of soaked stone around the water-repellent strokes.
  if(uThirst.y<.15){float dew=box(P,uName,.25+grain*1.2);w.r=max(w.r,dew*(.92+.4*grain)*(1.-wax));w.b=max(w.b,dew);}
  float paving=smoothstep(.46,.54,texture(uSlab,uv).b), kept=uKeep.z>0.?smoothstep(uKeep.z,uKeep.z*.7,length(P-uKeep.xy)):0., dry=mix(uDry.y,uDry.x,paving)+kept*1.6, th=thirst(P,paving), crest=0.;
  // a search runs over the marks as one low wave and leaves the plate dry behind it
  if(box(P+(texture(uSheets,P*.23).ba-.5)*.5,vec4(uField.xy+uField.zw*.5,uField.zw*.5+.10),.01)>.5) for(int i=0;i<2;i++){ if(uSeek[i].z<=0.) continue; float back=uSeek[i].z-length(P-uSeek[i].xy)+(grain-.7)*.12; crest=max(crest,smoothstep(0.,.04,back)*smoothstep(.34,.22,back)); th=max(th,smoothstep(.25,.5,back)); }
  w.r+=min(1.,uDt*5.*grain)*max(0.,along-w.r)*step(.24,along)*(1.-kept)*(1.-th); if(h>.0005) w.r+=uDt*2.2*max(0.,1.35-w.r)*(1.-wax)*(1.-th); w.r=max(w.r,crest*1.2*(1.-wax)); w.r-=uDt*th*(1.-crest)*(1.5*w.r+.35);
  w.r+=uDt*uThirst.w*(1.-paving)*(.35+grain*.9)*max(0.,1.15-w.r)*(1.-wax); // at the end the animal's own stone drinks, and it comes up dark
  float high=clamp(.55+(fl.r-fl.a)*22.+(fl.a+.004*P.y)*26.,.12,1.4); w.r-=uDt*dry*high*(.10+.10*grain)+uDt*dry*.02; w.r=clamp(w.r,0.,1.4)*(1.-wax);
  w.g=max(max(w.g-uDt*(.16+dry*.9+th*2.),smoothstep(.0002,.0012,h)*(1.-th)),crest); w.b=clamp(w.b-uDt*(dry*.05+th*.12)*step(w.r,.08),0.,1.); w.a=wax>.5?clamp(w.a+uDt*(uRain*.5-dry*.22),0.,1.):0.;
  if(uBlast.z>0.){ float r=length(P-uBlast.xy)+(texture(uSheets,P*.21).a-.5)*.5; if(r<uBlast.z){ w.r=min(w.r,.04); w.g=0.; w.a=0.; w.b=min(w.b,.12); } } o=w; }`;

export const COPY =
  HEAD +
  `
uniform sampler2D uPic; uniform vec2 uRes; out vec4 o; void main(){ o=texture(uPic,gl_FragCoord.xy/uRes); }`; // the same picture at another size

// one drop that has just landed: a round splat that is highest in the middle, so that its edge can wander along the grain
export const DROP_V = `#version 300 es
precision highp float; layout(location=0) in vec4 aDrop; uniform vec2 uCourt, uRes; out float vS; out vec2 vP; out float vR;
void main(){ gl_Position=vec4(aDrop.xy/uCourt*2.-1.,0.,1.); vP=aDrop.xy; vR=aDrop.z; gl_PointSize=max(2.,aDrop.z*2.6/uCourt.x*uRes.x); vS=aDrop.w; }`;
export const DROP_F = `#version 300 es
precision highp float; in float vS; in vec2 vP; in float vR; uniform sampler2D uFloor; uniform vec2 uCourt; out vec4 o;
void main(){ vec2 q=(gl_PointCoord*2.-1.)*1.3; float d=length(q); if(d>1.38) discard; vec2 at=vP+vec2(q.x,-q.y)*vR; float wax=smoothstep(.004,-.004,texture(uFloor,at/uCourt).g); o=vec4(clamp(1.-.5*d*d,0.,1.)*vS*(1.-wax),smoothstep(1.2,.3,d)*.8,smoothstep(1.3,.8,d),0.); }`;

// what the eye needs: a/r is the level the water stands at above the worn floor, smoothed over the wet cells only, g its depth, and which way it runs
export const LEVEL =
  HEAD +
  `
uniform sampler2D uWater, uFloor; uniform vec2 uRes; uniform float uLod; layout(location=0) out vec4 o; layout(location=1) out vec4 v;
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy), R=ivec2(uRes)-1; float s=0.,n=0.,hh=0.,m=0.; vec2 vv=vec2(0);
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ ivec2 q=clamp(p+ivec2(x,y),ivec2(0),R); vec3 w=texelFetch(uWater,q,0).rgb; vec4 f=textureLod(uFloor,(vec2(q)+.5)/uRes,uLod); float k=(x==0?2.:1.)*(y==0?2.:1.), a=k*smoothstep(.00005,.0006,w.r); s+=a*(w.r+f.r-f.a); n+=a; hh+=k*w.r; vv+=k*w.gb; m+=k; }
  o=vec4(n/m,hh/m,0.,s/m); v=vec4(vv/m,0.,0.); }`;
