/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Late sun through a barred window, and what it does to thread, gold, wood and folded cloth.
export const LIGHT = `const vec3 L=vec3(-.633,-.510,.582);
vec3 env(vec3 r){
  float a=max(dot(r,L),0.),b=max(dot(r,vec3(.72,-.25,.65)),0.);
  return vec3(2.6,2.05,1.45)*(pow(a,9.)+.35*pow(a,40.))*1.5+vec3(.55,.7,.95)*pow(b,7.)*.8+mix(vec3(.05,.025,
      .012),vec3(.34,.27,.20),clamp(.5-r.y*.6,0.,1.));
}
// late sun through a barred window
float sun(vec2 p){
  vec2 q=(p-uR*vec2(.40,.30))/max(uR.y,uR.x*.55);
  q.x+=q.y*.42+.012*sin(uT*.07);
  float w=smoothstep(.86,.46,abs(q.x))*smoothstep(.72,.30,abs(q.y-.02));
  vec2 b=abs(fract(vec2(q.x*2.1+.27,q.y*1.55+.36))-.5);
  float m=smoothstep(.030,.085,b.x)*smoothstep(.022,.080,b.y);
  return mix(.30,1.,w*mix(.52,1.,m))*(.93+.07*fb(p*.006+uT*.02));
}
vec3 light(vec3 c,vec3 n,float kind,float dir,float ao,vec2 tilt,vec2 p,float sh){
  sh*=sun(p);
  vec3 N=normalize(vec3(n.xy+tilt,max(n.z,.2)));
  vec3 V=normalize(vec3((uR*vec2(.5,.42)-p)/uR.y*.42,1.));
  float dl=dot(N,L),k=max((dl+.18)/1.18,0.)*sh;
  vec3 T=mix(vec3(1,0,0),vec3(0,1,0),step(.5,dir)),M=normalize(vec3(tilt*1.5,1.));
  vec3 To=normalize(T-M*dot(M,T));
  T=normalize(T-N*dot(N,T));
  vec3 H=normalize(L+V);
  float th=dot(T,H),s=sqrt(max(0.,1.-th*th)),lit=smoothstep(-.1,.35,dl)*sh,to=dot(To,H);
  vec3 key=vec3(2.35,1.90,1.36),sky=vec3(.17,.19,.25);
  vec3 r=c*(key*k*mix(.35,1.,ao)+sky*ao*(1.15-.35*N.y));
  float silk=smoothstep(.2,.45,kind)*(1.-smoothstep(.6,.9,kind)),gold=smoothstep(.6,.95,kind),wide=exp(-to*to*26.);
  r=mix(r,r*.62+lit*ao*(c*(.25+wide*4.6)*vec3(1.15,1.,.82)+mix(c,vec3(1.),.14)*pow(s,60.)*wide*.55),silk);
  r+=lit*ao*(1.-silk)*(1.-gold)*c*pow(s,6.)*.10;
  r+=(1.-silk)*(1.-gold)*pow(1.-max(dot(N,V),0.),2.)*c*.35;
  if(gold>0.){
    vec3 R=reflect(-V,N);
    vec3 g=c*(env(R)*mix(.16,1.,sh)*(.55+1.45*wide)+pow(s,34.)*vec3(2.2,1.7,1.2)*lit*(.35+wide*1.2))+vec3(1.,
        .80,.50)*pow(s,120.)*lit*(.05+.26*wide)*mix(.22,1.,ao);
    r=mix(r,g,gold);
  }
  return r;
}
vec3 wood(vec2 p,vec3 a,vec3 b){
  float g=fb(vec2(p.x*.012,p.y*.16)),r=vn(vec2(p.x*.05,p.y*1.7));
  vec3 c=mix(a,b,smoothstep(.2,.8,g))*(.80+.36*r);
  return c*(1.-.35*smoothstep(.72,.8,vn(vec2(p.x*.02,p.y*.9+4.))));
}
vec3 bar(vec2 p,float y,float h,vec3 a,vec3 b){
  float t=(p.y-y)/h*2.-1.;
  vec3 n=normalize(vec3(0.,sign(t)*pow(abs(t),5.)*1.3,1.));
  float k=max(dot(n,L),0.);
  vec3 c=wood(p,a,b);
  float w=sun(vec2(p.x,mod(p.y,900.)));
  return c*(vec3(2.3,1.85,1.35)*k*w+vec3(.16,.17,.21))+vec3(1.,.8,.6)*pow(max(dot(reflect(vec3(0,0,-1),n),L),
      0.),14.)*.35*w;
}
// folds: small ones from the air and your hand, and deep ones once the cloth is off the loom
vec3 fold(vec2 c){
  vec4 w=texture(tW,vec2(c.x/uR.x,(c.y-uY)/uR.y));
  float t=uT*.5;
  float wp=1.7*sin(c.y*.0031+c.x*.0012)+.9*sin(c.x*.0043-t*.3);
  vec2 g=vec2(cos(c.x*.0074+c.y*.0026+wp+t*.5)*.15+cos(c.x*.017-c.y*.007+wp*1.6-t*.4)*.06,
      cos(c.y*.0082-c.x*.0018+wp+t*.35)*.12+cos(c.y*.019+c.x*.004-wp*1.3)*.045)*(1.+uWind);
  float h=sin(c.x*.0058+c.y*.0021+t*.7);
  float D=uCut*smoothstep(uEnd-uR.y*.62,uEnd+20.,c.y),
      q=c.x/uR.x*mix(26.,54.,smoothstep(500.,1500.,uR.x))+sin(c.y*.004+t*.6)*.8+.5*sin(t+c.x*.004);
  g+=vec2(cos(q)*.95+cos(q*2.1+1.)*.25,.05*sin(q))*D;
  h+=sin(q)*D*2.2;
  return vec3(g+w.yz,h+w.x);
}
void pucker(vec2 c,vec4 u,inout vec2 d,inout vec2 g,inout float line){
  if(u.z<=0.)return;
  vec2 q=c-u.xy;
  float a=u.z,y=q.y+1.5*sin(q.x*.05),e=exp(-abs(q.x)/(190.+90.*a)),w=exp(-y*y/(70.+190.*a)),R=length(q);
  d.x+=q.x*e*w*.30*a;
  g+=vec2(cos(q.x*.21+sin(q.y*.13)*1.3)*.62*w*e*a,-sign(y)*exp(-abs(y)/16.)*e*a*.42);
  line=max(line,smoothstep(1.6,.5,abs(y))*e*a);
  vec2 v=q/max(R,1.);
  g+=v*exp(-R*R/(500.*a+60.))*a*.55;
  float x2=q.x+1.5*sin(q.y*.05),e2=exp(-abs(q.y)/(120.+60.*a)),w2=exp(-x2*x2/(90.+200.*a));
  d.y+=q.y*e2*w2*.16*a;
  g+=vec2(0.,cos(q.y*.23)*.3*w2*e2*a);
}
vec4 cloth(vec2 c,vec2 p,out float cover){
  vec3 f=fold(c);
  vec2 d=vec2(0.),g=vec2(0.);
  float ln=0.;
  pucker(c,uPull,d,g,ln);
  pucker(c,uPull2,d,g,ln);
  float D=uCut*smoothstep(uEnd-uR.y*.62,uEnd+20.,c.y);
  vec2 q=c+d+f.xy*vec2(5.+9.*D,4.);
  cover=1.;
  float l=uSide+(vn(vec2(c.y*.09,2.))-.5)*1.6+f.z*D*4.,r=uR.x-uSide+(vn(vec2(c.y*.09,7.))-.5)*1.6-f.z*D*4.;
  if(c.x<l||c.x>r)cover=0.;
  vec2 t=vec2(q.x/uR.x,q.y*uDpr/uRing);
  vec4 a=texture(tA,t),b=texture(tB,t);
  vec3 n=vec3(b.xy*2.-1.,0.);
  n.z=sqrt(max(0.,1.-dot(n.xy,n.xy)));
  float sh=clamp(1.-.30*D*(1.-smoothstep(-1.6,1.2,f.z)),0.,1.);
  float ed=min(c.x-l,r-c.x);
  a.a*=mix(.55,1.,smoothstep(0.,7.,ed));
  vec3 k=light(a.rgb*a.rgb,n,b.z,b.w,a.a,-(f.xy+g),p,sh);
  k+=ln*vec3(.7,.55,.35)*.35;
  return vec4(k,1.);
}
vec3 floorC(vec2 p){
  float v=smoothstep(1.2,.1,length((p-uR*vec2(.42,.35))/uR));
  return mix(vec3(.010,.008,.008),vec3(.050,.034,.024),v)*(.8+.4*fb(p*.01));
}
`;
