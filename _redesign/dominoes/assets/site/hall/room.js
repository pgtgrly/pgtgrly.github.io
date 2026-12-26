/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sports hall, as the light in it sees it: a box with two rows of tall windows. Everything is worked out from where a ray goes,
// and every edge is filtered by how wide the look is, so the same few lines serve the eye, the polish on the floor and the shine on a domino.
export const ROOM = { x0: -10, x1: 13, y1: 8.6, z0: -20, z1: 17 };
export const SUN = [-0.7607, 0.3904, 0.5185]; // where it is, early in the morning: low, and in through the left
const f = (v) => (Number.isInteger(v) ? `${v}.` : `${v}`);

export const LIGHT = `
const vec3 RA=vec3(${f(ROOM.x0)},0.,${f(ROOM.z0)}), RB=vec3(${f(ROOM.x1)},${f(ROOM.y1)},${f(ROOM.z1)});
const vec3 SUN=vec3(${SUN.join(',')}), SUNRAD=vec3(20.5,15.2,9.7);
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float soft(vec2 p){ vec2 i=floor(p),q=fract(p); q=q*q*(3.-2.*q); return mix(mix(hash(i),hash(i+vec2(1,0)),q.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),q.x),q.y); }
// how much of a look of width w around x falls between a and b
float band(float x,float a,float b,float w){ return clamp((min(x+w*.5,b)-max(x-w*.5,a))/w,0.,1.); }
// the same, for a to b in every stretch of length p
float pulse(float x,float p,float a,float b,float w){ vec2 e=vec2(x-w*.5,x+w*.5),k=floor(e/p); vec2 i=k*(b-a)+clamp(e-k*p-a,0.,b-a); return clamp((i.y-i.x)/w,0.,1.); }
// glass, not frame: the long side of the hall, and the short one
float glassLong(float z,float y,vec2 w){ float g=pulse(z,3.6,.5,3.1,w.x)*band(y,1.95,7.5,w.y),l=mod(z,3.6);
  g*=1.-band(l,1.38,1.43,w.x)-band(l,2.17,2.22,w.x); return g*max(0.,1.-pulse(y-1.95,1.11,1.08,1.11,w.y)-band(y,4.15,4.23,w.y)); }
float glassEnd(float x,float y,vec2 w){ float a=x+9.2,l=mod(a,3.2),g=pulse(a,3.2,.2,3.,w.x)*band(y,2.9,7.7,w.y)*band(x,-9.2,6.8,w.x);
  g*=1.-band(l,1.1,1.155,w.x)-band(l,2.04,2.1,w.x); return g*max(0.,1.-pulse(y-2.9,1.2,1.165,1.2,w.y)-band(y,5.3,5.38,w.y)); }
vec3 sky(vec3 d,float w){ float el=d.y/length(d.xz),az=atan(d.x,-d.z);
  vec3 c=mix(vec3(5.6,4.9,4.1),vec3(2.2,3.2,4.7),smoothstep(0.,.42,el)); float g=max(dot(d,SUN),0.); c+=vec3(9.,6.4,3.6)*pow(g,7.);
  float t=.10+.05*sin(az*7.+1.)+.035*sin(az*17.)+.05*soft(vec2(az*24.,3.)); w=max(w,.03);
  return mix(c,mix(vec3(.62,.74,.6)*(.7+.6*soft(vec2(az*60.,el*60.))),c,.30),smoothstep(t+w,t-w,el)); }
// sun that comes in at the windows and falls on p. Leaves outside take a little of it
float sunny(vec3 p){ float t=(RA.x-p.x)/SUN.x; vec3 q=p+SUN*t; float w=max(t*.0105,.012);
  float g=glassLong(q.z,q.y,vec2(w))*step(q.z,RB.z); if(g<=0.)return 0.;
  float a=soft(q.zy*vec2(1.3,1.1)+7.),b=soft(q.zy*3.1+2.); return g*mix(1.,smoothstep(.2,.52,a*.7+b*.3+(q.y-3.4)*.12),.75); }
// how much light a wall of windows sends to p, facing n
float edge(vec3 a,vec3 b,vec3 n){ float c=clamp(dot(a,b),-.9999,.9999),t=acos(c); return dot(cross(a,b),n)*t/sin(t); }
float lit(vec3 p,vec3 n,vec3 a,vec3 b,vec3 c,vec3 d){ a=normalize(a-p);b=normalize(b-p);c=normalize(c-p);d=normalize(d-p);
  return max(0.,edge(a,b,n)+edge(b,c,n)+edge(c,d,n)+edge(d,a,n))*.5; }
vec3 daylight(vec3 p,vec3 n){ float za=mix(RA.z,max(p.z,RA.z+.01),step(.7,n.z)),zb=mix(RB.z,min(p.z,RB.z-.01),step(.7,-n.z));
  float x=RA.x-.02,z=RA.z-.02;
  float L=lit(p,n,vec3(x,1.95,zb),vec3(x,7.5,zb),vec3(x,7.5,za),vec3(x,1.95,za)),E=lit(p,n,vec3(-9.2,2.9,z),vec3(6.8,2.9,z),vec3(6.8,7.7,z),vec3(-9.2,7.7,z));
  vec3 e=L*vec3(4.7,4.6,4.5)+E*vec3(3.3,3.5,3.8);
  vec3 q=vec3(-1.,0.,-3.)-p; float r=dot(q,q); q/=sqrt(r); // and what the sun on the floor throws back
  return e+vec3(.47,.47,.49)*(.8-.12*n.y)+vec3(9.,6.2,3.4)*max(dot(q,n),0.)*max(-q.y,0.)*2.4/(r+6.); }
`;

/* What a ray sees of the hall. w: how wide the look is, sideways and up and down, in radians. */
export const HALL = `
// the board on the wall counts the stones that are still standing: five lamps-and-bars figures
uniform float uScore; uniform vec2 uAside; // how many, and how far to the left and how much lower the board hangs on a narrow window
float bar(vec2 p,vec2 a,vec2 b,float w){ vec2 d=b-a; float t=clamp(dot(p-a,d)/dot(d,d),0.,1.); return smoothstep(.052+w,.052-w,length(p-a-d*t)); }
float figure(int n,vec2 p,float w){ int on=int[10](63,6,91,79,102,109,125,7,127,111)[n]; vec2 k[6]=vec2[6](vec2(.13,1.),vec2(.57,1.),vec2(.55,.55),vec2(.49,.08),vec2(.05,.08),vec2(.09,.55)); float c=0.;
  p.x-=(p.y-.5)*.09; vec2 a=vec2(.08,1.),b=vec2(.52,1.),d=vec2(.52,.54),e=vec2(.52,.08),f=vec2(.08,.08),g=vec2(.08,.54),i=vec2(.07,0.),j=vec2(0.,.07);
  if((on&1)>0)c+=bar(p,a+i,b-i,w); if((on&2)>0)c+=bar(p,b-j,d+j,w); if((on&4)>0)c+=bar(p,d-j,e+j,w); if((on&8)>0)c+=bar(p,f+i,e-i,w); if((on&16)>0)c+=bar(p,g-j,f+j,w); if((on&32)>0)c+=bar(p,a-j,g+j,w); if((on&64)>0)c+=bar(p,g+i,d-i,w); return min(c,1.); }
vec3 score(vec2 p,vec2 w){ p+=uAside; vec2 q=(p-vec2(4.42,1.2))/vec2(.6,.84); float k=floor(q.x); if(k<0.||k>4.||q.y<-.1||q.y>1.1)return vec3(0.); int v=int(uScore+.5),n=v; for(int i=4;i>int(k);i--)n/=10; if(n==0&&k<4.)return vec3(0.);
  float s=figure(n%10,vec2(fract(q.x)*.78+.04,q.y),max(w.y*1.2,.012)); return s*vec3(7.5,2.1,.35); }
vec3 wood(float x,float y,vec2 w,float s){ float k=floor(x/s),v=hash(vec2(k,3.)); float d=mix(1.,.84+.3*v,smoothstep(1.6,.6,w.x/s));
  return vec3(.56,.36,.19)*d*(1.-.5*pulse(x,s,0.,.008,w.x))*(1.+.10*(soft(vec2(x*60.,y*2.5))-.5)*smoothstep(.05,.01,w.x)); }
vec3 brick(vec2 p,vec2 w){ float r=floor(p.y/.1); float j=1.-(1.-pulse(p.y,.1,0.,.01,w.y))*(1.-pulse(p.x+.1*mod(r,2.),.22,0.,.01,w.x));
  return vec3(.80,.775,.715)*(1.-.16*j)*(1.+.07*(hash(vec2(floor((p.x+.1*mod(r,2.))/.22),r))-.5)*smoothstep(.2,.05,w.x)); }
// ladders of round bars along a wall
vec3 bars(vec3 c,float x,float y,vec2 w,float lit){ float on=pulse(x,1.05,.04,1.01,w.x)*band(y,.12,2.75,w.y),up=pulse(x,1.05,.04,.1,w.x)+pulse(x,1.05,.95,1.01,w.x);
  c=mix(c,c*.62,on*.5); float bar=pulse(y,.155,.0,.045,w.y)*on; c=mix(c,vec3(.72,.47,.25)*lit,max(bar,up*band(y,0.,2.8,w.y))*.92); return c; }
vec3 hall(vec3 o,vec3 d,vec2 blur,out vec3 hit){ vec3 inv=1./(d+vec3(1e-7)),ta=(RA-o)*inv,tb=(RB-o)*inv,tm=max(ta,tb); float t=min(tm.x,min(tm.y,tm.z));
  vec3 p=o+d*t; hit=p; vec2 w=max(t*blur,vec2(.0015)); vec3 c,n;
  if(t==tm.z&&d.z<0.){ n=vec3(0,0,1); vec3 e=daylight(p+n*.02,n)/3.1416; vec2 v=w/vec2(1.,max(.2,abs(d.z)));
    c=mix(brick(p.xy,v),wood(p.x,p.y,v,.115),band(p.y,0.,2.55,v.y))*e; c=bars(c,p.x+9.45,p.y,v,e.g*1.05*band(p.x,-9.45,-3.15,v.x)+1e-4*0.);
    if(p.x>-3.15)c=mix(brick(p.xy,v),wood(p.x,p.y,v,.115),band(p.y,0.,2.55,v.y))*e;
    c=mix(c,vec3(.14,.2,.27)*e,band(p.x,8.2,10.2,v.x)*band(p.y,0.,2.3,v.y)); // doors
    float s=band(p.x+uAside.x,4.2,7.5,v.x)*band(p.y+uAside.y,1.,2.24,v.y); c=mix(c,vec3(.05,.06,.075)*e+vec3(.006),s); c=mix(c,vec3(.75,.74,.7)*e,s-band(p.x+uAside.x,4.25,7.45,v.x)*band(p.y+uAside.y,1.05,2.19,v.y)); c+=score(p.xy,v);
    c*=1.-.5*band(p.y,2.53,2.6,v.y);
    float frame=band(p.x,-9.35,6.95,v.x)*band(p.y,2.75,7.85,v.y); c=mix(c,vec3(.62,.62,.6)*e*.8,frame*.9); c=mix(c,sky(d,blur.y*2.),glassEnd(p.x,p.y,v)); }
  else if(t==tm.x&&d.x<0.){ n=vec3(1,0,0); vec3 e=daylight(p+n*.02,n)/3.1416; vec2 v=w/vec2(max(.12,abs(d.x)),1.);
    c=mix(brick(p.zy,v),wood(p.z,p.y,v,.115),band(p.y,0.,1.7,v.y))*e; c=mix(c,vec3(.62,.62,.6)*e*.8,pulse(p.z,3.6,.34,3.26,v.x)*band(p.y,1.8,7.65,v.y)); c=mix(c,sky(d,blur.y*2.),glassLong(p.z,p.y,v)); }
  else if(t==tm.x){ n=vec3(-1,0,0); vec3 e=daylight(p+n*.02,n)/3.1416; vec2 v=w/vec2(max(.12,abs(d.x)),1.); c=brick(p.zy,v)*e; c=bars(c,p.z,p.y,v,e.g*1.1); }
  else if(t==tm.z){ n=vec3(0,0,-1); c=vec3(.8,.77,.7)*daylight(p-vec3(0,0,.02),n)/3.1416; }
  else if(d.y<0.){ c=ground(p.xz,w)*(daylight(p,vec3(0,1,0))+SUNRAD*SUN.y*sunny(p))/3.1416; return c; }
  else { n=vec3(0,-1,0); vec3 e=daylight(p+n*.02,n)/3.1416; c=vec3(.80,.77,.70)*e*(1.-.22*pulse(p.x,1.2,0.,.03,w.x*2.)); }
  // beams of glued wood from side to side, under the ceiling
  if(d.y>0.){ float lo=RB.y-.75,z1=o.z+d.z*(lo-o.y)/d.y,s=sign(d.z); if((z1-p.z)*s<0.&&z1>RA.z&&z1<RB.z){
      float g=4.,b=.13,k=mod(z1,g); float face=s<0.?floor((z1+b)/g)*g+b:ceil((z1-b)/g)*g-b; vec3 q=vec3(0.); float on=0.;
      if(k<b||k>g-b){ q=o+d*((lo-o.y)/d.y); c=vec3(.6,.38,.2)*daylight(q-vec3(0,.02,0),vec3(0,-1,0))/3.1416; hit=q; }
      else if((face-p.z)*s<0.){ q=o+d*((face-o.z)/d.z); c=vec3(.6,.39,.21)*(.9+.1*pulse(q.y,.12,0.,.06,w.y))*daylight(q-vec3(0,0,s*.02),vec3(0,0,-s))/3.1416; hit=q; } } }
  // the corners keep some of the dark
  vec3 a=min(p-RA,RB-p); float m=min(a.x+a.y,min(a.y+a.z,a.x+a.z)); return c*(1.-.55*exp(-m*1.6)); }
`;

/* The same hall, photographed once from the middle of the floor into a cube. A look from anywhere finds its place in it by where it meets a wall. */
export const GLEAM = `
uniform samplerCube uHall; const vec3 MID=vec3(0.,1.6,-1.);
vec3 gleam(vec3 o,vec3 d,float w){ vec3 inv=1./(d+vec3(1e-6)),tm=max((RA-o)*inv,(RB-o)*inv); float t=min(tm.x,min(tm.y,tm.z)); vec3 q=o+d*t-MID;
  return textureLod(uHall,q,log2(max(1.,w*t/length(q)*326.))).rgb; }
`;
