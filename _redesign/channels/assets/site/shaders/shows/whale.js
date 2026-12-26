/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A long, slow film about the sea.
export const whale = `float whale(vec2 p,float t,out float back) {
  float sw=sin(t*.8);
  p.y-=.03*sin(p.x*2.2-t*.8);
  float x=clamp((p.x+.95)/1.9,0.,1.);
  float th=.245*pow(sin(pow(x,.62)*PI),.85)+.016;
  float mid=.03*sin(x*3.)-.05*smoothstep(.0,.3,.3-x)*sw;
  float d=(abs(p.y-mid)-th)*.8;
  d=max(d,abs(p.x)-.95);
  vec2 q=p-vec2(-.98,mid-.05*sw);
  float fl=min(sg(q,vec2(.08,0.),vec2(-.13,.13-.05*sw)),
      sg(q,vec2(.08,0.),vec2(-.13,-.09-.05*sw)))-.030*smoothstep(-.16,.02,q.x);
  d=min(d,fl);
  vec2 f=p-vec2(.38,-.12);
  f=rot(.9+.22*sin(t*.8+1.))*f;
  d=min(d,el(f-vec2(-.13,.0),vec2(.20,.050)));
  back=(p.y-mid)/th;
  return d;
}
vec3 pic(vec2 p,float t) {
  float y=p.y*.5+.5;
  vec3 c=mix(vec3(.0,.035,.085),vec3(.03,.42,.52),pow(y,1.6));
  c+=vec3(.35,.75,.70)*exp(-length((p-vec2(.25,1.25))*vec2(.8,1.))*1.7)*.8;
  float a=(p.x-.25)/(1.75-p.y);
  float r=vn(vec2(a*9.+t*.10,t*.13))*.6+vn(vec2(a*23.-t*.16,t*.2+4.))*.4;
  c+=vec3(.22,.55,.52)*smoothstep(.42,.95,r)*smoothstep(-1.1,.9,p.y)*.85;
  // far off, another one
  {
    float b;
    float d=whale(vec2(-(p.x-1.2+mod(t*.018,3.)),p.y-.42)*3.4,t*.8+3.,b);
    c=mix(c,c*.62,smoothstep(.04,-.02,d)*.7);
  }
  vec2 q=vec2(p.x+.10-.22*sin(t*.055+.4),p.y-.02-.05*sin(t*.21));
  q=rot(-.05*sin(t*.17))*q;
  q*=vec2(.98,1.05);
  float b;
  float d=whale(q,t,b);
  if(d<.02) {
    vec3 s=mix(vec3(.60,.72,.72),vec3(.045,.115,.165),smoothstep(-.42,.10,b));
    if(b<-.12&&q.x>.0)s*=.72+.28*smoothstep(.25,.6,abs(fract(b*7.+q.x*.6)-.5)*2.);
    float ca=pow(1.-abs(sin(q.x*13.+3.*vn(q*7.+t*.6)+t)*sin(q.y*19.-2.*vn(q*6.-t*.5))),5.);
    s+=vec3(.25,.55,.5)*ca*smoothstep(.1,.9,b)*.7;
    s*=.82+.3*vn(q*32.);
    s=mix(s,vec3(.62,.72,.70),smoothstep(.72,.80,vn(q*24.+9.))*.35*smoothstep(.4,.9,q.x));
    vec2 e=q-vec2(.66,-.045);
    s=mix(s,vec3(.01),smoothstep(.018,.012,length(e)));
    s+=.6*smoothstep(.006,.003,length(e-vec2(-.004,.005)));
    s=mix(s,vec3(.02,.05,.07),smoothstep(.007,.002,abs(q.y+.085+.10*(q.x-.6)))*smoothstep(.52,.6,q.x)*.8);
    s=mix(s,c,.20);
    c=mix(c,s,smoothstep(.008,-.006,d));
  }
  // a shoal that minds your hand
  vec2 m=uM.z>0.?uM.xy:vec2(3.);
  for(int i=0;i<26;i++) {
    float f=float(i);
    vec2 h=vec2(-.55+.65*sin(t*.23+f*.12)+.30*sin(f*2.4+t*.3),-.55+.16*sin(f*1.7+t*.5)+.10*sin(t*.31));
    vec2 w=h-m;
    h+=w/max(length(w),.01)*.42*exp(-dot(w,w)*7.);
    vec2 z=(p-h)*vec2(1.,1.5);
    float k=el(z,vec2(.036,.012));
    k=min(k,max(abs(z.y)-(-.030-z.x)*.9,max(-z.x-.055,z.x+.028)));
    c=mix(c,mix(vec3(.75,.92,.85),vec3(.08,.30,.38),h1(f)),smoothstep(.006,-.004,k)*.85);
  }
  for(int i=0;i<14;i++) {
    float f=float(i),u=fract(t*.05*(1.+h1(f))+h1(f*3.));
    vec2 h=vec2(-1.3+2.6*h1(f*7.)+.03*sin(t+f),-1.+2.*u);
    c+=vec3(.5,.8,.8)*smoothstep(.011,.004,length(p-h))*.30;
  }
  c*=.93+.07*vn(vec2(t*9.,1.));
  float hair=smoothstep(.004,.0,abs(p.x-.7-.02*sin(p.y*9.)+floor(t*1.3)*.37-floor(floor(t*1.3)*.37)))*step(.86,
      h1(floor(t*3.)));
  c=mix(c,vec3(.75,.85,.8),hair*.3);
  return c*vec3(.98,1.,.95);
}`;
