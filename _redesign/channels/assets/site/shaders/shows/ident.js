/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The station's own sign: polished letters, light dragged out behind them.
export const ident = `float nm(vec2 p) {
  return L(p).r;
}
vec3 pic(vec2 p,float t) {
  float z=1.+.22*exp(-uAge*1.6)+.012*sin(t*.5);
  vec2 q=p/ (1./z)-vec2(0.,.02);
  q=p*z;
  vec3 c=mix(vec3(.01,.005,.06),vec3(.05,.01,.13),smoothstep(-1.,1.,p.y));
  c+=vec3(.09,.03,.22)*exp(-abs(p.y-.12)*2.4);
  vec2 g=p*18.;
  vec2 gi=floor(g);
  float s=h2(gi);
  if(s>.93) {
    float d=length(fract(g)-.5-.3*(vec2(h2(gi+3.),h2(gi+7.))-.5));
    c+=vec3(.8,.85,1.)*smoothstep(.10,.0,d)*(.4+.6*sin(t*2.+s*90.));
  }
  // light pulled out of the letters towards the middle of the picture
  vec3 ray=vec3(0.);
  float ph=t*.35;
  for(int i=0;i<22;i++) {
    float f=float(i)/22.+h2(uv*640.)*.045,k=1.+f*2.1;
    vec2 u=q*mix(1.,.36,f)+vec2(.02*sin(ph*3.+f*3.),.0);
    float d=nm(u)-.062;
    float w=smoothstep(.012,-.01,d)*(1.-f);
    ray+=w*mix(mix(vec3(1.,.72,.20),vec3(1.,.16,.34),smoothstep(0.,.5,f)),vec3(.20,.22,1.),smoothstep(.4,1.,f));
  }
  c+=ray*.062*(.85+.25*sin(t*1.7));
  // two ribbons that circle each other
  for(int i=0;i<2;i++) {
    float a0=t*.8+float(i)*PI;
    vec2 e=rot(-.30)*p*vec2(.84,1.9);
    float r=length(e),a=atan(e.y,e.x);
    float u=mod(a0-a,TAU)/TAU;
    float w=.055*(1.-u)*(1.-u)+.002,d=abs(r-1.02-.10*u);
    float back=smoothstep(-.1,.2,-sin(a)*1.);
    float v=smoothstep(w,w*.3,d)*pow(1.-u,1.3);
    float letters=smoothstep(.0,.02,nm(q)-.075);
    c+=mix(vec3(1.,.55,.12),vec3(.25,.75,1.),float(i))*v*1.1*mix(letters,1.,back);
    c+=vec3(1.)*exp(-length(vec2((r-1.02)*7.,min(u,1.-u)*26.))*1.1)*mix(letters,1.,back);
  }
  // solid sides
  float sd=9.;
  int hit=0;
  for(int i=9;i>0;i--) {
    float f=float(i);
    vec2 u=q*(1.+f*.0105)+vec2(0.,f*.0070);
    float d=nm(u)-.068;
    if(d<.0) {
      c=mix(vec3(.10,.03,.22),vec3(.42,.10,.38),1.-f/10.)*(.7+.5*smoothstep(-.7,.7,q.y));
    }
  }
  float d=nm(q)-.068;
  if(d<.02) {
    vec2 e=vec2(.006,0.);
    vec2 n=vec2(nm(q+e.xy)-nm(q-e.xy),nm(q+e.yx)-nm(q-e.yx))/.012;
    float b=smoothstep(-.030,-.004,d);
    float ln=q.y>.13?(q.y-.50)/.36:(q.y+.24)/.36;
    float h=ln+.12*sin(q.x*2.3+t*.7)+n.y*b*.9;
    vec3 m=h>0.?mix(vec3(.98,.98,1.),vec3(.10,.26,.78),smoothstep(0.,1.,h)):mix(vec3(.16,.05,.05),
        vec3(1.,.78,.36),smoothstep(-.02,-1.,h));
    m=mix(m,vec3(1.),smoothstep(.06,.0,abs(h))*.6);
    m+=b*max(dot(n,normalize(vec2(-.5,.85))),0.)*vec3(.75,.75,.8);
    m*=1.-.55*b*max(dot(n,normalize(vec2(.5,-.85))),0.);
    float sw=smoothstep(.10,0.,abs(q.x+q.y*.5-mod(t*.9,6.)+2.4));
    m+=sw*.55;
    c=mix(c,m,smoothstep(.006,-.006,d));
  }
  for(int i=0;i<5;i++) {
    float f=float(i),k=fract(t*.23+f*.2);
    vec2 s0=vec2(-1.02+.51*f+.1*sin(f*9.),mod(f,2.)<1.?.80:-.0);
    vec2 w=p-s0/z;
    float a=pow(sin(k*PI),6.);
    c+=a*vec3(1.,.96,.85)*(.0040/(abs(w.x)*abs(w.y)*14.+.0035)*exp(-length(w)*6.5)*.9);
  }
  return c;
}`;
