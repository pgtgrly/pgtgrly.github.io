/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The size of the sorting yard, and the light in it: every point is lit by the floodlights nearest to it, by the searchlight, and by the head lamps of whatever moves. The shaders of the yard all start with this.
import { GLSL } from './kit/look.js';

export const TRACKS = 100;
export const EACH = 100; // wagons on one track
export const LONG = 15.2; // metres from one wagon to the next
export const APART = 5.4; // and from one track to the next
export const NEAR = 24; // metres from the train to the first track
export const LOOP = EACH * LONG; // after so many metres the yard comes round again
export const ROW = 20; // floodlights in one loop
export const MAST = [LOOP / ROW, APART * 11, 27]; // from one floodlight to the next, along and across, and how high it is
export const FULL = 9; // the tracks before this one are kept clear, for what comes and goes
/* the way out: a slanting track from the full ones to the one where trains are put together */
export const OUT = { from: FULL, to: 4, every: MAST[0] * 4, x: -LONG, long: 110 };
export const across = (track) => -NEAR - track * APART;

const f = (n, d = 2) => n.toFixed(d);

export const LIGHT = `${GLSL.NOISE}
uniform vec3 uFrom,uAim;uniform float uBeam,uDark,uTime;uniform vec4 uHead[2];
const vec2 GRID=vec2(${f(MAST[0], 3)},${f(MAST[1], 3)});
float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}
vec3 tone(vec2 k){return mix(vec3(.80,.91,1.),vec3(1.,.60,.24),step(.5,h21(vec2(mod(k.x,${f(ROW, 1)}),k.y)+3.)));}
// is a lamp hidden by the row of wagons next to this one? The rows have no gaps worth seeing, and the nearest tracks are clear
float open(vec3 P,vec3 l){float row=(P.z+${f(NEAR, 1)})/-${f(APART)},f=fract(row+.5)-.5,s=l.z<0.?1.:-1.;if(row<${f(FULL - 0.5, 1)}&&!(s>0.&&row>${f(FULL - 1.5, 1)}))return 1.;float to=(s>0.?.5-f+.23:.5+f+.23)*${f(APART)};to=abs(f)<.262&&P.y<3.8?to:max(to-${f(APART * 0.46)},.05);float clear=P.y+l.y/max(abs(l.z),.02)*to;return smoothstep(2.7,4.3,clear);}
// the head lamps of an engine throw their light along the rails
float ahead(vec3 P,vec4 h,out float far){float dx=(mod(P.x-h.x+${f(LOOP / 2, 1)},${f(LOOP, 1)})-${f(LOOP / 2, 1)})*h.z;vec3 L=vec3(dx,P.y-2.6,P.z-h.y);far=length(L);return h.w*smoothstep(.90,.995,L.x/far)*step(0.,dx);}
vec3 flood(vec3 P,vec3 N){vec3 c=vec3(.017,.022,.034)*(.6+.4*N.y);
vec2 g=floor(P.xz/GRID);
for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec2 k=g+vec2(i,j);vec3 L=vec3(k*GRID,0.).xzy+vec3(0.,${f(MAST[2], 1)},0.)-P;float d2=dot(L,L);vec3 l=L/sqrt(d2);c+=tone(k)*max(dot(N,l)*.92+.08,0.)*open(P,l)*(860./(d2+60.));}
for(int i=0;i<2;i++)if(uHead[i].w>0.){float far,a=ahead(P,uHead[i],far);c+=vec3(1.,.84,.58)*a*(60./(far*far+60.))*(.25+.75*abs(N.x)+.4*N.y);}
vec3 L=uFrom-P;float d=length(L);vec3 l=L/d,a=normalize(uFrom-uAim);float cone=smoothstep(.0,1.,clamp((dot(l,a)-cos(8.6/length(uFrom-uAim)))/(1.-cos(8.6/length(uFrom-uAim)))*1.6,0.,1.));
c+=vec3(1.,.88,.66)*uBeam*cone*(.15+max(dot(N,l),0.))*8.;return c*uDark;}
`;

/* one wagon in its place. The ones that move are also turned (more.x), and have a lamp (more.y) */
export const INSTANCE = `attribute vec4 a;uniform float uShift;uniform vec3 uOrigin;varying vec3 vP,vN,vL;varying vec4 vI;varying float vLit;
#ifdef TURNS
attribute vec2 more;
#endif
void place(vec3 p,vec3 n){vL=p;vN=n;vI=a;vLit=0.;
#ifdef TURNS
float c=cos(more.x),s=sin(more.x);mat3 m=mat3(c,0.,-s,0.,1.,0.,s,0.,c);p=m*p;vN=m*n;vLit=more.y;
#endif
vP=vec3(a.x+p.x,p.y,a.y+p.z);float gone=mod(a.x+uShift+${f(LOOP * 0.35, 1)},${f(LOOP, 1)})-${f(LOOP * 0.35, 1)};gl_Position=projectionMatrix*viewMatrix*vec4(vec3(gone+p.x,p.y,a.y+p.z)+uOrigin,1.);}`;

/* what a wagon looks like: painted boards, a tank, a heap in a hopper, a box on a flat one, an engine; and the snow on all of them */
export const WAGON = `${LIGHT}varying vec3 vP,vN,vL;varying vec4 vI;varying float vLit;
void main(){vec3 N=normalize(vN),p=vL;float kind=floor(vI.z),r=fract(vI.z),s=vI.w,w=fwidth(p.x)+.002;
vec3 paint=r<.30?vec3(.190,.046,.024):r<.46?vec3(.055,.074,.090):r<.60?vec3(.032,.086,.060):r<.74?vec3(.260,.120,.026):r<.88?vec3(.105,.104,.098):vec3(.024,.056,.138);
if(kind==1.)paint=mix(vec3(.28,.28,.27),vec3(.060,.060,.066),step(.5,r));if(kind==3.)paint=mix(paint,paint.brg,.35)*1.25;if(kind==4.)paint=vec3(.030,.090,.062);
float each=kind==0.?1.12:kind==3.?.30:1.55,rib=abs(fract(p.x/each)-.5)*each,near=smoothstep(.5,.08,w/each);
float side=step(.5,abs(vN.z)+.6*vLit);paint*=1.-side*near*.42*smoothstep(.10+w,.02,rib);
if(kind==0.){float door=step(abs(p.x),1.75)*side;paint*=1.-.20*door;paint*=1.-.5*side*near*smoothstep(.07+w,.02,abs(abs(p.x)-1.75));}
paint*=.72+.5*sn(vec2(p.x*.8+s*90.,p.y*3.))-.32*smoothstep(2.3,1.2,p.y);
if(p.y<1.22)paint=vec3(.020,.018,.017);if(kind==2.&&p.y>3.37)paint=mix(vec3(.018),vec3(.17,.12,.075),step(.5,s))*(.6+.8*sn(p.xz*3.+s*40.));
// what the weather left on top
float snow=smoothstep(.52,.86,N.y+.25*(sn(p.xz*2.1+s*70.)-.5))*step(1.3,p.y);paint=mix(paint,vec3(.66,.71,.78),snow*(kind==2.?.45:kind==4.?.2:.92));
vec3 c=paint*flood(vP,N);
// a small red lamp at the end of some of them
if(s>.93){vec2 e=vec2(p.y-1.5,p.z-1.05);c+=vec3(1.4,.05,.03)*smoothstep(.16,.05,length(e))*step(6.,abs(p.x));}
#ifdef TURNS
// a train that is ready has a green light on every wagon
{vec2 e=vec2(p.x-5.6,p.y-3.1);c+=vec3(.10,1.9,.75)*vLit*smoothstep(.30,.12,length(e))*step(1.,p.z);}
if(kind==4.){float cab=step(2.55,p.y)*step(p.y,3.5)*step(abs(p.x+3.2),1.25);float q=abs(fract((p.x+4.45)/1.25)-.5);c=mix(c,vec3(1.5,.86,.36),cab*step(q,.38)*step(1.,p.z));
vec2 e=vec2(p.y-2.5,abs(p.z)-.55);c+=vec3(5.,4.,2.7)*smoothstep(.2,.1,length(e))*step(6.4,p.x);}
#endif
gl_FragColor=vec4(c,1.);}`;

/* the ground: snow, sleepers, wet ballast with puddles, and rails that catch every lamp */
export const GROUND = `${LIGHT}varying vec3 vP,vE;
const float ROWS=${f(TRACKS - 0.5, 1)};
// a row of floodlights in a wet rail: the light sits where the angle fits, and the rail is too thin to show where across
vec3 streak(vec3 P,vec3 V){vec3 c=vec3(0.);float n=floor(P.z/GRID.y);for(int j=0;j<3;j++){float k=n-float(j);if(k>-.5)continue;float dz=k*GRID.y-P.z,h=sqrt(dz*dz+${f(MAST[2] ** 2, 1)}),x=P.x+h*V.x/sqrt(max(.05,1.-V.x*V.x)),m=floor(x/GRID.x+.5),e=(m*GRID.x-x)/h;vec3 l=normalize(vec3(m*GRID.x-P.x,${f(MAST[2], 1)},dz));c+=tone(vec2(m,k))*exp(-e*e*420.)*open(P,l)*step(-9.5,k)/(1.+h*h*.00022);}return c;}
// and in a puddle: the lamp itself, drawn out towards us
vec3 pool(vec3 P,vec3 V,float rough){vec3 r=vec3(V.x,abs(V.y),V.z);vec2 q=P.xz+r.xz*(${f(MAST[2], 1)}/r.y);float h=${f(MAST[2], 1)}/r.y;vec2 k=floor(q/GRID+.5);if(k.y>-.5||k.y<-9.5)return vec3(0.);vec2 d=(k*GRID-q)/h,u=normalize(r.xz);float a=dot(d,u),b=dot(d,vec2(-u.y,u.x));return tone(k)*exp(-a*a*26./rough-b*b*900./rough)*(.03+.97*pow(1.-r.y,5.));}
void main(){vec3 P=vP,V=normalize(vE);float row=(P.z+${f(NEAR, 1)})/-${f(APART)},f=(fract(row+.5)-.5)*${f(APART)},on=step(-.5,row)*step(row,ROWS),w=fwidth(P.z)+.004,wx=fwidth(P.x)+.004;P.x=mod(P.x,${f(LOOP, 1)});
// the slanting track
float t=(mod(P.x+${f(-OUT.x, 1)},${f(OUT.every, 3)}))/${f(OUT.long, 1)},v=clamp(t,0.,1.),cz=mix(${f(across(OUT.from), 3)},${f(across(OUT.to), 3)},v*v*(3.-2.*v)),lean=6.*v*(1.-v)*${f((across(OUT.to) - across(OUT.from)) / OUT.long, 4)};
float g=(P.z-cz)/sqrt(1.+lean*lean),slant=step(0.,t)*step(t,1.);
float n=sn(P.xz*.9)*.6+sn(P.xz*4.1)*.4,big=sn(P.xz*vec2(.11,.30)+7.),far=smoothstep(.5,.05,w),dark=max(smoothstep(2.1,1.3,abs(f))*on,slant*smoothstep(2.1,1.3,abs(g)));
float bare=clamp(smoothstep(.34,.62,n)*.8*on+dark*.55*smoothstep(.75,.35,n)+smoothstep(.58,.72,big)*.7,0.,1.);
vec3 c=mix(vec3(.32,.35,.40),vec3(.060,.056,.055),bare);
float tie=smoothstep(.17+wx,.13,abs(fract(P.x/.65)-.5)*.65)*max(smoothstep(1.32,1.24,abs(f))*on,slant*smoothstep(1.32,1.24,abs(g)))*smoothstep(.4,.1,wx);c=mix(c,vec3(.050,.040,.034),tie*.75);
vec3 l=flood(P,vec3(0.,1.,0.));c*=l;
float wet=bare*smoothstep(.50,.66,big+.25*(n-.5))*(1.-tie*.5);
vec3 rp=normalize(V+vec3(sn(P.xz*3.+uTime)-.5,0.,sn(P.zx*3.-uTime)-.5)*.012);c+=(pool(P,rp,1.)*3.4*wet+pool(P,rp,5.)*.5*bare)*uDark;
float rail=max(smoothstep(.055+w,.02,abs(abs(f)-.76))*on,slant*smoothstep(.055+w,.02,abs(abs(g)-.76)));float thin=min(1.,.13/w);
vec3 shine=l*vec3(.42,.44,.48)*1.1+streak(P,V)*2.1*uDark;for(int i=0;i<2;i++)if(uHead[i].w>0.){float d,a=ahead(P,uHead[i],d);shine+=vec3(1.,.82,.55)*a*uDark*(26./(d+14.));}
c=mix(c,shine,rail*thin);
c=mix(c,vec3(.010,.013,.019)*uDark,1.-exp(-max(0.,-P.z-300.)*.0016));gl_FragColor=vec4(c,1.);}`;
