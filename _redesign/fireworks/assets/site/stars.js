// Every star in every shell is worked out from its number: where it was thrown, how the air slows it, how it cools.
// Nothing is stored, so the camera can hold its shutter open and draw the whole path a star took, not only where it is now.
export const CAM = `uniform vec4 uCam; uniform vec2 uPan; vec2 lens(vec3 p){ return vec2(uCam.x*(p.x-uPan.x)/p.z, uCam.y*(p.y-uCam.w-uPan.y)/p.z+uCam.z); }`;
// light from a hot body (Wien's law at three wavelengths, white at 5200 K), so a cooling ember dims and reddens by itself
export const HEAT = `vec3 heat(float T){ return exp(-14388./vec3(.610,.550,.465)*(1./T-1./5200.)); }`;
export const VERT = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
${CAM}${HEAT}
uniform vec4 u[8]; uniform vec2 uPx; uniform vec4 uAir; uniform sampler2D uPts; out vec3 vC; out vec2 vS;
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
uint pcg(uint v){ uint s=v*747796405u+2891336453u, w=((s>>((s>>28u)+4u))^s)*277803737u; return (w>>22u)^w; }
float rnd(int i,int k){ return float(pcg(uint(i)*31u+uint(k)+pcg(SEED)))*2.3283064e-10; }
vec4 pt(int i){ return texelFetch(uPts,ivec2(i&1023,int(X.x)+(i>>10)),0); }
vec3 fly(vec3 p,vec3 v,float s){ vec3 end=vec3(uAir.x,-G/DRAG,0.); return p+end*s+(v-end)*(1.-exp(-DRAG*s))/DRAG; }
vec3 a0,v0,tint0,tint1; int child; float hold;
// what a star looks like s seconds after the break, f of the way through its life
vec3 shade(float s,float f,int i){ if(STUFF==1){ float T=T0*pow(1.+2.4*f,-.33333); return heat(T)/heat(T0).r*mix(1.,.55,f); }
  float hot=exp(-(s-min(DARK,.3))/.09); vec3 col=mix(tint0,tint1,smoothstep(.42,.56,f)); if(STUFF==2){ float T=T0*pow(1.+2.6*f,-.33333); col=mix(heat(T)/heat(T0).r*1.1,tint1*1.5,smoothstep(.55,.72,f)); } col=mix(col,vec3(1.,.82,.58)*2.4,hot); col*=1.-smoothstep(.72,1.,f)*.92; if(STUFF==3) col*=f>.45?step(.62,fract(s*(7.+5.*rnd(i,9))+rnd(i,10)))*3.:.7; return col; }
vec3 way(float s){
  if(KIND==5){ vec3 p=a0+v0*(X.w>0.?1.+X.w*exp(-DRAG*s):1.-exp(-DRAG*s)); float d=max(0.,s-hold); p.y-=G*(.35*s+d*d*1.7); p.x+=uAir.x*s*.22; return p; }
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
  else if(KIND==5){ if(i>=N) return; vec4 p=pt(i); vec3 e=vec3(p.xy*X.y,0.); v0=e+n*(p.z>2.5?vec3(.0006,.0006,.003):p.z>.5?vec3(.0045,.0045,.03):vec3(.0045,.0045,.08))*X.y; if(p.z>.5){ tint0=C1; tint1=C1; } if(p.z>1.5){ tint0=p.z<2.5?vec3(.22,.36,.60):p.z<3.5?vec3(.60,.84,1.)*1.15:p.z<4.5?vec3(1.,.94,.84)*1.8:p.z<5.5?C0:vec3(1.,.90,.74)*1.1; tint1=tint0; } life=LIFE*(.93+.14*rnd(i,1)); if(X.z>0.) { age-=X.z*p.w; if(age<0.) return; } }
  else if(KIND==6||KIND==8||KIND==9||KIND==10){ // things that keep spitting sparks
    float ph=rnd(i,5),c=floor(t/LIFE+ph); age=fract(t/LIFE+ph)*LIFE; if(t-age<0.||t-age>u[1].w*0.+X.w) return; int j=i+int(c)*7919; n=vec3(rnd(j,2),rnd(j,3),rnd(j,4))*2.-1.; life=LIFE*(.3+.7*rnd(j,6)*rnd(j,7));
    if(KIND==6){ v0=normalize(X.xyz+n*V.x)*SPEED*(.55+.45*rnd(j,8)); a0=O; }
    else if(KIND==9){ a0=O+V*rnd(j,9); v0=vec3(n.x*1.1,-1.+n.y,0.); life=LIFE*(.62+.38*rnd(j,6)); }
    else { float w=rnd(j,9); vec4 p=pt(int(w*X.y)); if(t-age<p.w*V.x+.05) return; a0=vec3(p.xy,O.z); if(KIND==8&&rnd(int(w*X.y),11)>.45+.55*sin(t*1.3+p.x*.21)*sin(p.x*.13-t*.7)) life*=.45; v0=n*vec3(2.1,1.6,2.)*SPEED+vec3(0.,-.6,0.); } }
  else if(KIND==7){ // lances: small tubes of fire tied to a frame
    vec4 p=pt(i); float on=t-p.w*V.x; if(on<0.||on>V.y+3.*rnd(i,9)) return; float f=.72+.28*sin(t*(31.+17.*rnd(i,3))+40.*rnd(i,4))*sin(t*19.+p.x), flare=1.+5.*exp(-on*5.); f*=smoothstep(V.y+3.,V.y-1.,on+3.*rnd(i,9)); vec2 near=(p.xy-uAir.yz)/7.; flare+=2.2*uAir.w*exp(-dot(near,near)); vec3 w=vec3(p.xy,O.z); w.y+=q*SPEED*(.6+.6*rnd(i,int(t*24.)&1023))-.1; vec2 s=lens(w); s.x+=side*WIDE*uPx.x; s.y+=(q*2.-1.)*WIDE*.6*uPx.y; vS=vec2(side,q*2.-1.); vC=mix(C0,C1,q)*GAIN*f*flare; gl_Position=vec4(s,0.,1.); return; }
  else if(KIND==11){ // one flash, seen as a round glow
    if(t>LIFE*3.) return; vec2 s=lens(O)+vec2(side,q*2.-1.)*SPEED*uCam.y/O.z*vec2(uPx.x/uPx.y,1.); vS=vec2(side,q*2.-1.)*1.7; vC=C0*GAIN*exp(-t/LIFE); gl_Position=vec4(s,0.,1.); return; }
  else if(KIND==12){ // a sparkler drawn across the glass: X.x the row, X.y how many points
    if(i>=N-1) return; vec4 p=pt(i),r=pt(i+1); if(r.z>.5) return; float on=X.w-mix(p.w,r.w,q); if(on<0.) return; vec2 a=lens(p.xyz*vec3(1.,1.,0.)+vec3(0.,0.,O.z)),b=lens(r.xyz*vec3(1.,1.,0.)+vec3(0.,0.,O.z)),d=(b-a)/uPx; d/=max(length(d),1e-3); vec2 s=mix(a,b,q)+vec2(-d.y,d.x)*side*WIDE*uPx; vC=heat(2900.)/heat(2900.).r*GAIN*exp(-on/SHUT)*(.8+.2*rnd(i,2)); vS=vec2(side,0.); gl_Position=vec4(s,0.,1.); return; }
  else if(KIND==13){ if(t<0.) return; vec2 a=lens(O),b=lens(O+V),d=(b-a)/uPx; d/=max(length(d),1e-3); vec2 s=mix(a,b,q)+vec2(-d.y,d.x)*side*WIDE*uPx; vC=mix(C0,C1,q)*GAIN*(.9+.1*sin(t*23.+O.x))*smoothstep(X.w+1.6,X.w,t); vS=vec2(side,0.); gl_Position=vec4(s,0.,1.); return; } // a spar of the frame, seen only by the fire it carries
  if(SEGS==3){ // small stars that hang nearly still: a round point with whatever tail it has
    float h=min(age,life),r0=max(0.,h-SHUT); if(age>life+SHUT*2.) return; vec3 p=way(r0),b=way(h); if(p.y<.2||b.y<.2||b.z<10.) return; vec2 sa=lens(p),sb=lens(b),d=(sb-sa)/uPx; float run=length(d),end=seg==0?-1.:seg==3?1.:0.; d=run>1e-3?d/run:vec2(0.,1.); float w=WIDE*(.8+.4*rnd(i,8));
    vC=shade(h,h/life,i)*glow*2.7/(1.+run/w*.22)*(seg<2?.22:1.)*exp(-(age-h)/SHUT)*(KIND==5&&X.w<=0.?mix(.10,1.,pow(1.-exp(-DRAG*h),3.)):1.)*(.84+.16*sin(t*(17.+9.*rnd(i,3))+float(i))); vS=vec2(side,end); gl_Position=vec4((seg<2?sa:sb)+(vec2(-d.y,d.x)*side+d*end)*w*uPx,0.,1.); return; }
  // how much of its path the open shutter still remembers
  float first=max(DARK,age-SHUT*3.2),last=min(age,life); if(first>=last) return; float s=mix(first,last,q),old=age-s; vec3 p=way(s),b=way(s+.02); float drop=SINK*old+.5*SINK*old*old*.3; vec3 blow=vec3(uAir.x*.5,0.,0.)*old+n.zxy*old*.35*SINK; p+=blow; p.y-=drop; b+=blow; b.y-=drop; float real=step(.2,p.y)*step(14.,p.z); p.yz=max(p.yz,vec2(.2,14.)); b.yz=max(b.yz,vec2(.2,14.));
  vec2 sa=lens(p),sb=lens(b),d=(sb-sa)/uPx; float run=length(d); d=run>1e-4?d/run:vec2(0.,1.); run/=.02;
  vec3 col=shade(s,s/life,i);
  float seen=exp(-old/SHUT), head=age<life?1.+1.6*smoothstep(.93,1.,q):1.; col*=real*seen*head*glow/(.22+run*uPx.y*1.9);
  vec2 off=vec2(-d.y,d.x)*side*WIDE+d*(q*2.-1.)*WIDE*.5; vC=col; vS=vec2(side,0.); gl_Position=vec4(sa+off*uPx,0.,1.); }`;
export const FRAG = `#version 300 es
precision highp float; in vec3 vC; in vec2 vS; out vec4 o; void main(){ float g=exp(-3.4*dot(vS,vS))-.033; o=vec4(vC*max(g,0.)*1.03,1.); }`;

/* what burns what colour */
export const SALT = { red: [1, .055, .03], green: [.10, 1, .17], blue: [.09, .25, 1], gold: [1, .56, .13], orange: [1, .27, .035], white: [1, .80, .52], violet: [.50, .12, 1], ice: [.32, .72, 1], pink: [1, .16, .36], none: [0, 0, 0] };
const S = SALT;
// kind, stuff (0 a coloured star, 1 an ember, 2 an ember that turns to colour, 3 a strobe), stars, segments, radius, life, drag, weight, shutter, sink
export const SHELL = {
  peony: { kind: 0, stuff: 0, n: 300, segs: 9, r: 40, life: 2.0, drag: 2.5, g: 9, shut: .55, X: [.16, .45, 0, .035], gain: .62 },
  chrysanthemum: { kind: 0, stuff: 2, n: 260, segs: 12, r: 46, life: 2.7, drag: 2.0, g: 9, shut: .95, T: 2700, X: [0, 0, 0, .03], gain: .85, sink: .5 },
  willow: { kind: 0, stuff: 1, n: 190, segs: 20, r: 50, life: 5.0, drag: 1.5, g: 14, shut: 2.3, T: 2350, X: [0, 0, 0, .10], gain: 1.05, sink: 1.1 },
  brocade: { kind: 0, stuff: 1, n: 330, segs: 16, r: 54, life: 4.2, drag: 1.6, g: 12, shut: 1.7, T: 2650, X: [0, 0, 0, .07], gain: .72, sink: .8 },
  palm: { kind: 0, stuff: 1, n: 210, segs: 14, r: 56, life: 3.0, drag: 1.7, g: 13, shut: 1.3, T: 2900, X: [0, 0, 11, .05], gain: .85, sink: .9 },
  ring: { kind: 1, stuff: 0, n: 96, segs: 9, r: 40, life: 2.2, drag: 2.4, g: 8, shut: .4, X: [.3, 1, .5, 0], gain: .85 },
  crossette: { kind: 2, stuff: 0, n: 22 * 7, segs: 9, r: 46, life: 2.0, drag: 1.7, g: 9, shut: .75, X: [.85, 34, 6, .5], gain: .85 },
  strobe: { kind: 0, stuff: 3, n: 240, segs: 5, r: 44, life: 4.0, drag: 2.2, g: 7, shut: .16, X: [0, 0, 0, .3], gain: .8 },
};
export const pick = (r, a) => a[Math.floor(r() * a.length)];
