/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Every star in every shell is worked out from its number: where it was thrown, how the air slows it, how it cools.
// Nothing is stored, so the camera can hold its shutter open and draw the whole path a star took, not only where it is now.
// the camera: where it stands, which way it looks, its lens (width, height, shift). uFlip is -1 when we draw the world upside down for the river
export const CAM = `uniform vec3 uEye; uniform mat3 uAxes; uniform vec4 uLens; uniform float uFlip;
vec3 view(vec3 p){ p.y*=uFlip; return (p-uEye)*uAxes; } vec4 clip(vec3 p){ vec3 v=view(p); return vec4(uLens.xy*v.xy+uLens.zw*v.z,1.0001*v.z-.60003,v.z); }
vec3 ray(vec2 n){ return uAxes*vec3((n-uLens.zw)/uLens.xy,1.); }`;
// light from a hot body (Wien's law at three wavelengths, white at 5200 K), so a cooling ember dims and reddens by itself
export const HEAT = `vec3 heat(float T){ return exp(-14388./vec3(.610,.550,.465)*(1./T-1./5200.)); }`;
export const VERT = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
${CAM}${HEAT}
uniform vec4 u[10]; uniform vec2 uPx,uVeil; uniform vec4 uAir;
vec2 lens(vec3 v){ return uLens.xy*v.xy/v.z+uLens.zw; } float deep(float z){ return 1.0001-.60003/z; } uniform sampler2D uPts; out vec3 vC; out vec2 vS;
#define O u[0].xyz
#define t u[0].w
#define V u[1].xyz
#define LIFE u[1].w
#define C0 u[2].rgb
#define KIND int(u[2].w)
#define C1 u[3].rgb
#define STUFF int(u[3].w)
#define DRAG u[4].x
#define SPEED u[4].y
#define G u[4].z
#define SHUT u[4].w
#define N int(u[5].x)
#define SEGS int(u[5].y)
#define SEED uint(u[5].z)
#define WIDE u[5].w
#define X u[6]
#define GAIN u[7].x
#define T0 u[7].y
#define DARK u[7].z
#define SINK u[7].w
#define RIGHT u[8].xyz
#define UP u[9].xyz
uint pcg(uint v){ uint s=v*747796405u+2891336453u, w=((s>>((s>>28u)+4u))^s)*277803737u; return (w>>22u)^w; }
float rnd(int i,int k){ return float(pcg(uint(i)*31u+uint(k)+pcg(SEED)))*2.3283064e-10; }
vec4 pt(int i){ return texelFetch(uPts,ivec2(i&1023,int(X.x)+(i>>10)),0); }
// where something thrown is after s seconds. u[9].w: how sheltered from the wind it is
vec3 fly(vec3 p,vec3 v,float s){ vec3 end=vec3(uAir.x*(1.-u[9].w),-G/DRAG,0.); return p+end*s+(v-end)*(1.-exp(-DRAG*s))/DRAG; }
// how much thicker something looks for being nearer than the far barges; sparks from the ground are finer than stars
float close(float z){ return clamp(330./z*uLens.y/2.2,.72,KIND>=6||KIND==4?2.6:7.5); }
float veil(float y){ return 1.-uVeil.y*smoothstep(uVeil.x+.05,uVeil.x-.06,y); }
vec3 a0,v0,tint0,tint1; int child; float hold;
// what a star looks like s seconds after the break, f of the way through its life
vec3 shade(float s,float f,int i){ if(STUFF==1){ float T=T0*pow(1.+2.4*f,-.33333); return heat(T)/heat(T0).r*mix(1.,.55,f)*(KIND<3?1.-.80*exp(-s*DRAG*2.6):1.); }
  float hot=exp(-(s-min(DARK,.3))/.09); vec3 col=mix(tint0,tint1,smoothstep(.42,.56,f)); if(STUFF==2){ float T=T0*pow(1.+2.6*f,-.33333); col=mix(heat(T)/heat(T0).r*1.1,tint1*1.5,smoothstep(.55,.72,f)); } col=mix(col,vec3(1.,.82,.58)*2.4,hot); col*=1.-smoothstep(.72,1.,f)*.92; if(KIND<3) col*=1.-.72*exp(-s*DRAG*2.6); if(STUFF==3) col*=f>.45?step(.62,fract(s*(7.+5.*rnd(i,9))+rnd(i,10)))*3.:.7; return col; }
// what the lances and the hanging stars burn with, by number
vec3 salt(int k){ return k==0?vec3(1.,.50,.12):k==1?vec3(1.,.76,.44):k==2?vec3(1.,.15,.02):k==3?vec3(1.,.90,.74)*1.5:k==4?vec3(.12,.30,1.):k==5?vec3(.42,.80,1.):k==6?vec3(1.,.09,.05):k==7?vec3(.16,1.,.24):k==8?vec3(1.,.20,.42):vec3(.55,.18,1.); }
// the raft keeps its rows of points in a ring: one for now, then one for each moment just past
vec4 was(int j,int back){ int P=int(V.z),c=int(X.y)-back; return texelFetch(uPts,ivec2(j,int(X.x)+(back<0?0:1+((c%P)+P)%P)),0); }
vec3 way(float s){
  if(KIND==16){ vec3 p=mix(O,a0,1.-exp(-4.4*s)); p+=RIGHT*sin(s*.63+a0.y*.05)*X.y*.006; float d=max(0.,s-hold); p.y-=.5*G*d*d; p.x+=uAir.x*.3*d; return p; }
  if(KIND==5){ vec3 p=a0+v0*(X.w>0.?1.+X.w*exp(-DRAG*s):1.-exp(-DRAG*s)); float d=max(0.,s-hold); p.y-=G*(.35*s+d*d*1.7); p.x+=uAir.x*s*.22*u[8].w; return p; }
  if(KIND==2&&child>0&&s>X.x){ float a=6.2831853*float(child)/X.z+X.w; vec3 q=fly(a0,v0,X.x),e=vec3(cos(a),sin(a),.25*sin(a*3.)); return fly(q,e*X.y,s-X.x); }
  return fly(a0,v0,s); }
void main(){
  int i=gl_InstanceID, seg=gl_VertexID>>1; float side=float(gl_VertexID&1)*2.-1., q=float(seg)/float(SEGS), age=t, life=LIFE*(.86+.28*rnd(i,1)), glow=GAIN, order=0.; tint0=C0; tint1=C1; a0=O; v0=V; child=0; hold=LIFE*.62; vC=vec3(0.); vS=vec2(side,q); gl_Position=vec4(9.,9.,9.,1.); vec3 n=vec3(rnd(i,2),rnd(i,3),rnd(i,4))*2.-1.;
  if(KIND==0){ // a round shell; X: share of stars in the heart, its speed, arms (palms), how even the break is
    float y=1.-2.*(float(i)+.5)/float(N),r=sqrt(max(0.,1.-y*y)),a=float(i)*2.3999632+float(SEED&255u); vec3 d=vec3(cos(a)*r,y,sin(a)*r); float sp=1.+X.w*n.x; if(X.z>0.){ int k=int(mod(float(i),X.z)); y=1.-2.*(float(k)+.5)/X.z; r=sqrt(1.-y*y); a=float(k)*2.3999632+float(SEED&255u); d=normalize(vec3(cos(a)*r,y+.12,sin(a)*r)+n*.055); sp*=.62+.38*rnd(i,5); } if(rnd(i,6)<X.x){ sp=X.y*(1.+.05*n.y); tint0=tint1; d=normalize(n+vec3(1e-3)); } v0+=d*SPEED*sp; }
  else if(KIND==1){ float a=6.2831853*(float(i)+.5)/float(N); vec3 e=normalize(X.xyz),r1=normalize(cross(e,vec3(.13,.2,1.))),r2=cross(e,r1); v0+=(r1*cos(a)+r2*sin(a))*SPEED*(1.+.02*n.x); }
  else if(KIND==2){ int arms=int(X.z)+1,k=i/arms; child=i-k*arms; float m=float(N/arms),y=1.-2.*(float(k)+.5)/m,r=sqrt(max(0.,1.-y*y)),a=float(k)*2.3999632+float(SEED&255u); v0+=vec3(cos(a)*r,y,sin(a)*r)*SPEED; life=LIFE; if(child==0) life=X.x; else if(age<X.x) return; }
  else if(KIND==3){ // dragon eggs: each one waits, then bursts by itself
    float y=1.-2.*(float(i)+.5)/float(N),r=sqrt(max(0.,1.-y*y)),a=float(i)*2.3999632+float(SEED&255u),at=X.x+X.y*rnd(i,5)*rnd(i,6); if(age<at) return; int k=i/6; a=float(k)*2.3999632; y=1.-2.*(float(k)+.5)/float(N/6); r=sqrt(max(0.,1.-y*y)); at=X.x+X.y*rnd(k,5); if(age<at) return; vec3 d=vec3(cos(a)*r,y,sin(a)*r); a0=fly(O,V+d*SPEED*(.75+.3*rnd(k,7)),at); v0=normalize(n)*X.z; age-=at; life=.12+.2*rnd(i,8); }
  else if(KIND==4){ // the tail a climbing shell sheds: X is where it breaks, w how long it climbs
    float b=(float(i)+rnd(i,5))/float(N),e=1.-(1.-b)*(1.-b); age-=b*X.w; if(age<0.) return; a0=mix(O,X.xyz,e); a0.x+=sin(b*21.+float(SEED&63u))*.5; v0=(X.xyz-O)/X.w*2.*(1.-b)*.16+n*vec3(1.6,1.6,1.2); life=LIFE*(.25+.75*rnd(i,6)*rnd(i,7)); }
  else if(KIND==5){ if(i>=N) return; vec4 p=pt(i); vec3 e=(RIGHT*p.x+UP*p.y)*X.y; v0=e+n*(p.z>2.5?vec3(.0006,.0006,.003):p.z>.5?vec3(.0045,.0045,.03):vec3(.0045,.0045,.08))*X.y; if(p.z>.5){ tint0=C1; tint1=C1; } if(p.z>1.5){ tint0=p.z<2.5?vec3(.22,.36,.60):p.z<3.5?vec3(.60,.84,1.)*1.15:p.z<4.5?vec3(1.,.94,.84)*1.8:p.z<5.5?C0:vec3(1.,.90,.74)*1.1; tint1=tint0; } life=LIFE*(.93+.14*rnd(i,1)); if(X.z>0.) { age-=X.z*p.w; if(age<0.) return; } }
  else if(KIND==6||KIND==8||KIND==9||KIND==10){ // things that keep spitting sparks
    float ph=rnd(i,5),c=floor(t/LIFE+ph); age=fract(t/LIFE+ph)*LIFE; if(t-age<0.||t-age>u[1].w*0.+X.w) return; int j=i+int(c)*7919; n=vec3(rnd(j,2),rnd(j,3),rnd(j,4))*2.-1.; life=LIFE*(.3+.7*rnd(j,6)*rnd(j,7));
    if(KIND==6){ v0=normalize(X.xyz+n*V.x)*SPEED*(.55+.45*rnd(j,8)); a0=O; }
    else if(KIND==9){ a0=O+V*rnd(j,9); v0=vec3(n.x*1.1,-1.+n.y,0.); life=LIFE*(.62+.38*rnd(j,6)); }
    else { float w=rnd(j,9); vec4 p=pt(int(w*X.y)); if(t-age<p.w*V.x+.05) return; a0=O+RIGHT*p.x+UP*p.y; if(KIND==8&&rnd(int(w*X.y),11)>.45+.55*sin(t*1.3+p.x*.21)*sin(p.x*.13-t*.7)) life*=.45; v0=n*vec3(2.1,1.6,2.)*SPEED+vec3(0.,-.6,0.); } }
  else if(KIND==7){ // lances: small tubes of fire tied to a frame
    vec4 p=pt(i); float on=t-p.w*V.x; if(on<0.||on>V.y+3.*rnd(i,9)) return; float f=.84+.16*sin(t*(11.+7.*rnd(i,3))+40.*rnd(i,4))*sin(t*5.+p.x), flare=1.+5.*exp(-on*5.); f*=smoothstep(V.y+3.,V.y-1.,on+3.*rnd(i,9)); vec2 near=(p.xy-uAir.yz)/6.; flare+=2.2*uAir.w*X.y*exp(-dot(near,near)); vec3 w=O+RIGHT*p.x+UP*p.y; w.y+=q*SPEED*(.6+.6*rnd(i,int(t*11.)&1023))-.1; vec3 v=view(w); if(v.z<1.) return; vec2 s=lens(v); float wd=max(WIDE*uLens.y/v.z/uPx.y,1.05); s.x+=side*wd*uPx.x; s.y+=(q*2.-1.)*wd*.6*uPx.y*uFlip; vS=vec2(side,q*2.-1.); vec3 salt=p.z>5.5?vec3(1.,.93,.80)*1.35:p.z>4.5?vec3(1.,.86,.62):p.z>3.5?vec3(.70,.88,1.)*1.2:p.z>2.5?vec3(.55,.80,1.):p.z>1.5?vec3(.20,.34,.60):p.z>.5?vec3(1.,.26,.03):mix(C0,C1,q); vC=salt*GAIN*f*flare; gl_Position=vec4(s,deep(v.z),1.); return; }
  else if(KIND==14){ // lances on something that moves: a small flame, and the line it has just drawn
    int j=i%N,k=i/N; vec4 p=was(j,-1); int c=int(p.w); float b=(p.w-float(c))/.98; if(b<.01) return; float f=.86+.14*sin(t*(11.+7.*rnd(j,3))+40.*rnd(j,4))*sin(t*5.+p.x*3.);
    if(k==0){ vec3 v=view(p.xyz+vec3(0.,(q-.5)*WIDE*.7,0.)); if(v.z<.6) return; vec2 s=lens(v); float wd=max(WIDE*(c==3?1.12:1.)*uLens.y/v.z/uPx.y,1.05); s.x+=side*wd*uPx.x; s.y+=(q*2.-1.)*wd*uPx.y*uFlip; vS=vec2(side,q*2.-1.); vC=salt(c)*GAIN*f*b*(c==2?.55:1.); gl_Position=vec4(s,deep(v.z-.035),1.); return; }
    vec4 m=k==1?p:was(j,k-2),o=was(j,k-1); if(c==2||int(m.w)==2||int(o.w)==2) return; vec3 va=view(m.xyz),vb=view(o.xyz); if(va.z<.6||vb.z<.6) return; vec2 a=lens(va),e=lens(vb),d=(e-a)/uPx; float run=length(d); if(run<1.5) return; d/=run; float wd=max(WIDE*.75*uLens.y/va.z/uPx.y,.9); vec2 s=mix(a,e,q)+vec2(-d.y,d.x)*side*wd*uPx;
    vS=vec2(side,0.); vC=salt(c)*GAIN*b*1.3*exp(-(float(k-1)+q)*.5)*wd/(wd+run*.55); gl_Position=vec4(s,deep(mix(va.z,vb.z,q)-.02),1.); return; }
  else if(KIND==15){ // and the sparks it drops, thrown the way it was going
    float ph=rnd(i,5),c=floor(t/LIFE+ph); age=fract(t/LIFE+ph)*LIFE; if(t<age) return; int j=i+int(c)*7919,l=int(rnd(j,9)*X.z),b=int(max(0.,ceil((age-V.x)/X.w))); vec4 p=was(l,b),o=was(l,b+1); int k=int(p.w); if(k==2||int(o.w)==2||fract(p.w)<.3) return;
    n=vec3(rnd(j,2),rnd(j,3),rnd(j,4))*2.-1.; vec3 vel=(p.xyz-o.xyz)/X.w; float go=smoothstep(.4,3.,length(vel)); if(rnd(j,10)>mix(k==3?0.:.34,1.,go)) return; life=LIFE*(.25+.75*rnd(j,6)*rnd(j,7))*mix(.7,1.1,go); a0=p.xyz; v0=vel*.62+n*SPEED*(1.+go*1.5); }
  else if(KIND==16){ // a picture that hangs: every star flies to its place, burns there, and lets go when it is told to
    vec4 p=pt(i); age-=X.z*p.w; if(age<0.) return; hold=max(.2,X.w-X.z*p.w+.6*rnd(i,5)); a0=V+(RIGHT*p.x+UP*p.y)*X.y+n*X.y*.0035; life=1e6; tint0=salt(int(p.z)); tint1=tint0; float d=max(0.,age-hold); tint0=mix(tint0,salt(2),smoothstep(.5,1.7,d)); glow*=exp(-d*.55)*mix(1.,.82+.18*sin(t*(2.+2.*rnd(i,3))+9.*rnd(i,4)),step(1.,age)); }
  else if(KIND==11){ // one flash, seen as a round glow
    if(t>LIFE*3.) return; vec3 v=view(O); if(v.z<2.) return; vec2 s=lens(v)+vec2(side,q*2.-1.)*SPEED*uLens.y/v.z*vec2(uPx.x/uPx.y,1.); vS=vec2(side,q*2.-1.)*1.7; vC=C0*GAIN*smoothstep(0.,LIFE*.5,t)*exp(-t/LIFE); gl_Position=vec4(s,deep(v.z-min(6.,v.z*.5)),1.); return; }
  else if(KIND==12){ // a sparkler drawn across the glass: X.x the row, X.y how many points
    if(i>=N-1) return; vec4 p=pt(i),r=pt(i+1); if(r.z>.5) return; float on=X.w-mix(p.w,r.w,q); if(on<0.) return; vec3 va=view(O+RIGHT*p.x+UP*p.y),vb=view(O+RIGHT*r.x+UP*r.y); if(va.z<1.||vb.z<1.) return; vec2 a=lens(va),b=lens(vb),d=(b-a)/uPx; d/=max(length(d),1e-3); vec2 s=mix(a,b,q)+vec2(-d.y,d.x)*side*WIDE*uPx; vC=heat(2900.)/heat(2900.).r*GAIN*exp(-on/SHUT)*(.8+.2*rnd(i,2)); vS=vec2(side,0.); gl_Position=vec4(s,0.,1.); return; }
  else if(KIND==13){ if(t<0.) return; vec3 va=view(O),vb=view(O+V); if(va.z<1.||vb.z<1.) return; vec2 a=lens(va),b=lens(vb),d=(b-a)/uPx; d/=max(length(d),1e-3); vec2 s=mix(a,b,q)+vec2(-d.y,d.x)*side*WIDE*uPx; vC=mix(C0,C1,q)*GAIN*(.9+.1*sin(t*23.+O.x))*smoothstep(X.w+1.6,X.w,t); vS=vec2(side,0.); gl_Position=vec4(s,deep(mix(va.z,vb.z,q)),1.); return; } // a spar of the frame, seen only by the fire it carries
  if(SEGS==3){ // small stars that hang nearly still: a round point with whatever tail it has
    float h=min(age,life),r0=max(0.,h-SHUT); if(age>life+SHUT*2.) return; vec3 p=way(r0),b=way(h); if(p.y<.2||b.y<.2) return; vec3 va=view(p),vb=view(b); if(va.z<2.||vb.z<2.) return; vec2 sa=lens(va),sb=lens(vb),d=(sb-sa)/uPx; float run=length(d),end=seg==0?-1.:seg==3?1.:0.; d=run>1e-3?d/run:vec2(0.,1.); float w=WIDE*close(vb.z)*(.8+.4*rnd(i,8));
    vC=veil(sb.y)*shade(h,h/life,i)*glow*2.7/(1.+run/w*.22)*(seg<2?.22:1.)*exp(-(age-h)/SHUT)*(KIND==5&&X.w<=0.?mix(.04,1.,pow(1.-exp(-DRAG*h),4.)):1.)*(.84+.16*sin(t*(17.+9.*rnd(i,3))+float(i))); vS=vec2(side,end); gl_Position=vec4((seg<2?sa:sb)+(vec2(-d.y,d.x)*side+d*end)*w*uPx,deep(vb.z),1.); return; }
  // how much of its path the open shutter still remembers
  float first=max(DARK,age-SHUT*3.2),last=min(age,life); if(first>=last) return; float s=mix(first,last,q),old=age-s; vec3 p=way(s),b=way(s+.02); float drop=SINK*old+.5*SINK*old*old*.3; vec3 blow=vec3(uAir.x*.5*(1.-u[9].w),0.,0.)*old+n.zxy*old*.35*SINK; p+=blow; p.y-=drop; b+=blow; b.y-=drop; float real=step(.2,p.y); p.y=max(p.y,.2); b.y=max(b.y,.2); vec3 va=view(p),vb=view(b); real*=smoothstep(1.,7.,va.z); va.z=max(va.z,.8); vb.z=max(vb.z,.8);
  vec2 sa=lens(va),sb=lens(vb),d=(sb-sa)/uPx; float run=length(d); d=run>1e-4?d/run:vec2(0.,1.); run/=.02;
  vec3 col=shade(s,s/life,i);
  float seen=exp(-old/SHUT), head=age<life?1.+1.6*smoothstep(.93,1.,q):1., w=WIDE*close(va.z); col*=real*seen*head*glow/(.22+run*uPx.y*1.9/max(1.,w/WIDE*.6));
  vec2 off=vec2(-d.y,d.x)*side*w+d*(q*2.-1.)*w*.5; vC=col*(KIND<5?veil(sa.y):1.); vS=vec2(side,0.); gl_Position=vec4(sa+off*uPx,deep(va.z),1.); }`;
export const FRAG = `#version 300 es
precision highp float; in vec3 vC; in vec2 vS; out vec4 o; void main(){ float g=exp(-3.4*dot(vS,vS))-.033; o=vec4(vC*max(g,0.)*1.03,1.); }`;

/* what burns what colour */
export const SALT = {
  red: [1, 0.055, 0.03],
  green: [0.1, 1, 0.17],
  blue: [0.09, 0.25, 1],
  gold: [1, 0.56, 0.13],
  orange: [1, 0.27, 0.035],
  white: [1, 0.8, 0.52],
  violet: [0.5, 0.12, 1],
  ice: [0.32, 0.72, 1],
  pink: [1, 0.16, 0.36],
  none: [0, 0, 0],
};

// kind, stuff (0 a coloured star, 1 an ember, 2 an ember that turns to colour, 3 a strobe), stars, segments, radius, life, drag, weight, shutter, sink
export const SHELL = {
  peony: {
    kind: 0,
    stuff: 0,
    n: 300,
    segs: 9,
    r: 40,
    life: 2.0,
    drag: 2.5,
    g: 9,
    shut: 0.55,
    X: [0.16, 0.45, 0, 0.035],
    gain: 0.62,
  },
  chrysanthemum: {
    kind: 0,
    stuff: 2,
    n: 260,
    segs: 12,
    r: 46,
    life: 2.7,
    drag: 2.0,
    g: 9,
    shut: 0.95,
    T: 2700,
    X: [0, 0, 0, 0.03],
    gain: 0.85,
    sink: 0.5,
  },
  willow: {
    kind: 0,
    stuff: 1,
    n: 190,
    segs: 20,
    r: 50,
    life: 5.0,
    drag: 1.5,
    g: 14,
    shut: 2.3,
    T: 2350,
    X: [0, 0, 0, 0.1],
    gain: 1.05,
    sink: 1.1,
  },
  brocade: {
    kind: 0,
    stuff: 1,
    n: 330,
    segs: 16,
    r: 54,
    life: 4.2,
    drag: 1.6,
    g: 12,
    shut: 1.7,
    T: 2650,
    X: [0, 0, 0, 0.07],
    gain: 0.72,
    sink: 0.8,
  },
  palm: {
    kind: 0,
    stuff: 1,
    n: 210,
    segs: 14,
    r: 56,
    life: 3.0,
    drag: 1.7,
    g: 13,
    shut: 1.3,
    T: 2900,
    X: [0, 0, 11, 0.05],
    gain: 0.85,
    sink: 0.9,
  },
  ring: {
    kind: 1,
    stuff: 0,
    n: 96,
    segs: 9,
    r: 40,
    life: 2.2,
    drag: 2.4,
    g: 8,
    shut: 0.4,
    X: [0.3, 1, 0.5, 0],
    gain: 0.85,
  },
  crossette: {
    kind: 2,
    stuff: 0,
    n: 22 * 7,
    segs: 9,
    r: 46,
    life: 2.0,
    drag: 1.7,
    g: 9,
    shut: 0.75,
    X: [0.85, 34, 6, 0.5],
    gain: 0.85,
  },
  giant: {
    kind: 0,
    stuff: 1,
    n: 900,
    segs: 26,
    r: 150,
    life: 12,
    drag: 0.8,
    g: 10.5,
    shut: 3.4,
    T: 2450,
    X: [0, 0, 0, 0.26],
    gain: 2.1,
    sink: 0.55,
    wide: 1.25,
  },
  strobe: {
    kind: 0,
    stuff: 3,
    n: 240,
    segs: 5,
    r: 44,
    life: 4.0,
    drag: 2.2,
    g: 7,
    shut: 0.16,
    X: [0, 0, 0, 0.3],
    gain: 0.8,
  },
};
export const pick = (r, a) => a[Math.floor(r() * a.length)];
