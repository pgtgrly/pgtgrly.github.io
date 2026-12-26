/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The wash house and its morning: where the windows are, what stands outside them, and where the sun lands. Everything is in millimetres.
export const HOUSE = {
  x0: -4400,
  x1: 10600,
  dark: -2600,
  light: 3300,
  glass: 3920,
  top: 4700,
  sill: 1050,
  half: 640,
  spring: 2900,
  first: -2400,
  step: 2400,
  bays: 5,
  north: { at: [-1500, 0, 1500], half: 470, sill: 980, spring: 2080, glass: -2860 },
  door: { z: 300, half: 950, spring: 2750 },
};
const S = [-0.55, 0.245, 0.8],
  L = Math.hypot(...S);
export const SUN = S.map((v) => v / L);
const f = (v) => v.toFixed(4);

// needs NOISE before it. uOpen: how far the shutters at the end of the room are open, 0 to 1
export const DAY = `uniform float uTime,uOpen;uniform sampler2D uGarden;const vec3 SUNC=vec3(5.6,5.35,4.9);const vec3 SUN=vec3(${SUN.map(f)});
// which window a point along the wall belongs to: how far it is from the middle of it, and its number
vec2 bay(float x){float k=clamp(floor((x+2400.)/2400.+.5),0.,4.);return vec2(x+2400.-k*2400.,k);}
float arch(vec2 q,float s){float d=q.y>2900.?length(vec2(q.x,q.y-2900.))-640.:max(abs(q.x)-640.,1050.-q.y);return smoothstep(s,-s,d);}
float bars(vec2 q,float s){float a=abs(abs(q.x)-213.)-15.,c=abs(mod(q.y-1050.+231.25,462.5)-231.25)-13.;return mix(smoothstep(-s,s,min(a,c)),.87,smoothstep(16.,90.,s));}
// blurred trees and a pale sky, seen through wet glass
vec3 outside(vec3 d,vec2 g){vec2 q=vec2(d.x/max(d.z,.15),d.y/max(d.z,.15));float t=fb(q*vec2(2.6,2.1)+vec2(3.,uTime*.012)),e=q.y+(t-.5)*1.25;vec3 sky=mix(vec3(3.1,2.85,2.5),vec3(1.9,2.4,3.0),smoothstep(-.1,.8,q.y));vec3 leaf=mix(vec3(.20,.30,.20),vec3(.75,.95,.50),smoothstep(.35,.75,fb(q*5.+t*2.)));vec3 c=mix(leaf,sky,smoothstep(.02,.42,e));c+=vec3(2.8,2.5,2.0)*exp(-dot(d-SUN,d-SUN)*9.);float mist=smoothstep(.35,.7,fb(g*.0021+vec2(0.,uTime*.004)))*smoothstep(3200.,1100.,g.y);return mix(c,vec3(1.35,1.45,1.5),mist*.55);}
// how much sun reaches a point: through the glass, through the thick wall, through the leaves
float sunAt(vec3 P){float t=(3920.-P.z)/SUN.z;if(t<0.)return 0.;vec2 g=P.xy+SUN.xy*t;float s=4.+t*.0028;vec2 b=bay(g.x);float w=arch(vec2(b.x,g.y),s)*bars(vec2(b.x,g.y),s);if(P.z<3300.){vec2 h=P.xy+SUN.xy*(3300.-P.z)/SUN.z;w*=arch(vec2(h.x+2400.-b.y*2400.,h.y),s);}if(w<.002)return 0.;float l=fb(g*.0038+vec2(sin(uTime*.31)*.05,cos(uTime*.23)*.04));return w*mix(.66,1.,smoothstep(.34,.60,l));}
// soft light from the sky in the windows, for a surface facing n
vec3 skyOn(vec3 P,vec3 n){float s=0.;for(int i=0;i<5;i++){vec3 l=vec3(float(i)*2400.-2400.,2150.,3300.)-P;float r=dot(l,l);l/=sqrt(r);s+=max(dot(n,l)*.85+.15,0.)*max(l.z,.04)*3.1e6/(r+1.2e6);}vec3 c=vec3(.64,.78,.96)*s*.52;vec3 k=vec3(10600.,1700.,300.)-P;float r=dot(k,k);k/=sqrt(r);c+=vec3(1.25,1.0,.72)*uOpen*max(dot(n,k)*.85+.15,0.)*max(k.x,.03)*5.2e6/(r+2.e6);return c;}
// the smaller windows behind the tub look north: bare trees in blue air, no sun
float archN(vec2 p,float s){float k=clamp(floor((p.x+1500.)/1500.+.5),0.,2.);vec2 q=vec2(p.x+1500.-k*1500.,p.y);float d=q.y>2080.?length(vec2(q.x,q.y-2080.))-470.:max(abs(q.x)-470.,980.-q.y);return smoothstep(s,-s,d);}
vec3 north(vec3 d){vec2 q=vec2(d.x,d.y)/max(-d.z,.2);float w=fb(vec2(q.y*7.,q.x*3.))*.05,tr=smoothstep(.535,.60,fb(vec2((q.x+w)*17.,q.y*1.1+3.)))*smoothstep(.36,.10,q.y),cr=smoothstep(.44,.60,fb(q*vec2(19.,15.)+4.))*smoothstep(-.02,.10,q.y)*smoothstep(.40,.12,q.y),hd=smoothstep(.03,-.03,q.y+(fb(vec2(q.x*13.,2.))-.5)*.11);vec3 c=mix(vec3(.50,.57,.62),vec3(.17,.26,.40),smoothstep(-.02,.34,q.y));c=mix(c,vec3(.075,.115,.135),max(tr*.9,cr*.66));return mix(c,vec3(.075,.12,.115),hd*.92)*.74;}
vec3 lightWall(vec3 H,vec3 d,float s){vec2 b=bay(H.x);float o=arch(vec2(b.x,H.y),s);vec3 G=H+d*(620./max(d.z,.05));float v=o*arch(vec2(G.x+2400.-b.y*2400.,G.y),s);vec3 c=mix(vec3(.010,.030,.025),vec3(.10,.105,.10),smoothstep(2180.,2240.,H.y))*(.5+.5*uOpen);c=mix(c,vec3(.24,.27,.27),o);return mix(c,outside(d,G.xy)*bars(vec2(G.x+2400.-b.y*2400.,G.y),s),v);}
vec3 doorWall(vec3 H,vec3 d,float s){vec2 q=vec2(H.z-300.,H.y);float e=q.y>2750.?length(vec2(q.x,q.y-2750.))-950.:abs(q.x)-950.,o=smoothstep(s,-s,e);vec3 w=mix(vec3(.010,.034,.028),vec3(.075,.08,.078),smoothstep(2180.,2240.,H.y));float slit=smoothstep(.40,.5,abs(fract(q.y/92.)-.5))*smoothstep(60.,95.,abs(abs(q.x)-475.)*-1.+475.);slit=mix(slit,.18,smoothstep(20.,90.,s));vec3 shut=vec3(.012,.026,.022)+vec3(1.5,1.05,.6)*slit*.8;vec3 sky=textureLod(uGarden,d.zy/max(d.x,.05)/1.428*.5*vec2(1.,1.)+.5,1.).rgb*1.15;return mix(w*(.6+uOpen),mix(shut,sky,uOpen),o);}
float tiles(vec2 q,float s){vec2 g=vec2(q.x/152.+.5*mod(floor(q.y/76.),2.),q.y/76.);vec2 a=abs(fract(g)-.5);return mix(max(smoothstep(.484,.498,a.x),smoothstep(.468,.496,a.y)),.06,smoothstep(3.,16.,s));}
// what you see from P looking along d. s: how blurred, as a slope
vec3 room(vec3 P,vec3 d,float s){vec3 lo=vec3(-4400.,0.,-2600.),hi=vec3(10600.,4700.,3300.);P=clamp(P,lo+1.,hi-1.);d+=vec3(1e-5)*step(abs(d),vec3(1e-5));vec3 m=max((lo-P)/d,(hi-P)/d);float t=min(m.x,min(m.y,m.z));vec3 H=P+d*t;float k=4.+s*t;
if(t==m.z&&d.z>0.)return lightWall(H,d,k);if(t==m.x&&d.x>0.)return doorWall(H,d,k);
vec3 n=t==m.z?vec3(0.,0.,1.):t==m.x?vec3(1.,0.,0.):vec3(0.,-sign(d.y),0.),E=skyOn(H,n)+vec3(.030,.036,.045);float sun=max(dot(n,SUN),0.)*sunAt(H);E+=SUNC*sun;vec3 c;
if(t==m.y&&d.y<0.){vec2 g=floor(H.xz/600.);c=mix(vec3(.10,.095,.085),vec3(.055,.060,.058),mod(g.x+g.y,2.))*(.8+.4*h1(g+7.));vec3 r=vec3(d.x,-d.y,d.z);c*=E;if(r.z>.02){float u=(3300.-H.z)/r.z;vec3 Q=H+r*u;if(Q.y<4700.&&Q.x<10600.)c+=lightWall(Q,r,k+u*.05)*(.05+.6*pow(1.-r.y,5.));}return c;}
if(t==m.y)return vec3(.16,.155,.145)*E;
vec2 q=t==m.z?H.xy:H.zy;float hi2=smoothstep(2196.,2204.,H.y),band=smoothstep(3.,0.,abs(H.y-2090.)-76.);c=mix(vec3(.030,.062,.054),vec3(.17,.19,.19),band)*(.72+.6*h1(floor(vec2(q.x/152.+.5*mod(floor(q.y/76.),2.),q.y/76.))));c=mix(c,vec3(.10,.10,.09),tiles(q,k)*.55);c=mix(c,vec3(.17,.165,.15)*(.75+.4*fb(q*.0024)),hi2);return c*E+vec3(.16)*sun*(1.-hi2)+(t==m.z?north(d)*archN(H.xy,k)*.9:vec3(0.));}`;
