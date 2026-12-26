/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Tomorrow's weather, with a great deal of cloud, in the places on the talks page.
export const weather = `uniform vec4 uPlace[6];
uniform sampler2D tN;
vec3 cloudy(vec3 c,vec2 p,float t) {
  vec2 w=p*1.25+vec2(-t*.05,.0);
  float a=fb(w*1.5+3.)+.5*fb(w*3.1+t*.03)-.84,b=fb(w*1.5+3.+vec2(-.05,.06))+
      .5*fb(w*3.1+t*.03+vec2(-.08,.1))-.84;
  float m=smoothstep(.0,.16,a);
  vec2 s=(p+vec2(.05,-.07))*1.25+vec2(-t*.05,0.);
  float sh=smoothstep(.0,.16,fb(s*1.5+3.)+.5*fb(s*3.1+t*.03)-.84);
  c*=1.-.38*sh*(1.-m);
  return mix(c,mix(vec3(.42,.50,.66),vec3(.90,.93,.97),clamp(.5+(a-b)*5.,0.,1.)),m*.90);
}
void badge(inout vec3 c,vec2 p,float kind,float t) {
  vec2 q=p;
  float sh=bx(p-vec2(.015,-.02),vec2(.19,.15),.05);
  c*=1.-.35*smoothstep(.03,-.02,sh);
  on(c,vec3(.97),bx(p,vec2(.19,.15),.05));
  on(c,kind<.5?vec3(.20,.42,.78):vec3(.32,.38,.50),bx(p,vec2(.178,.138),.042));
  if(kind<.5) {
    float a=atan(p.y-.02,p.x+.03)+t*.4;
    on(c,vec3(1.,.82,.12),length(p-vec2(-.03,.02))-.060-.022*step(.5,fract(a/TAU*10.))*0.);
    on(c,vec3(1.,.82,.12),abs(length(p-vec2(-.03,.02))-.088)-.013+.03*step(.45,fract(a/TAU*10.)));
    q-=vec2(.05,-.03);
    q*=1.3;
  } else q-=vec2(0.,.02);
  float d=min(min(length(q-vec2(-.055,-.01))-.045,length(q-vec2(.0,.02))-.062),
      min(length(q-vec2(.062,-.012))-.042,bx(q-vec2(0.,-.033),vec2(.098,.024),.022)));
  on(c,vec3(.96,.97,1.),d);
  if(kind>.5)for(int i=0;i<3;i++) {
    float f=float(i);
    vec2 r=q-vec2(-.05+.05*f,-.10-.03*fract(t*.8+f*.37));
    on(c,vec3(.45,.78,1.),sg(r,vec2(.006,.016),vec2(-.006,-.016))-.007);
  }
}
vec3 pic(vec2 p,float t) {
  vec2 w=p*.95+vec2(.3,.1);
  float h=fb(w*1.35+11.)+.30*fb(w*4.+2.)+.10*fb(w*11.)-.62-.10*length(p-vec2(.1,.05));
  vec3 sea=mix(vec3(.02,.12,.34),vec3(.04,.30,.54),smoothstep(-.35,0.,h))+.03*sin(h*120.-t);
  vec3 c=sea;
  float hx=fb(w*4.+2.+vec2(-.03,.03))-fb(w*4.+2.);
  vec3 land=mix(vec3(.16,.40,.15),vec3(.58,.46,.18),smoothstep(.02,.32,h))*(1.+hx*4.);
  c=mix(c,vec3(.86,.78,.46),smoothstep(-.012,.0,h));
  c=mix(c,land,smoothstep(.004,.014,h));
  float g=min(abs(fract(p.x*1.5+.12*p.y*p.x)-.5),abs(fract(p.y*1.5+.08*p.x*p.x)-.5));
  c=mix(c,vec3(.9,1.,1.),smoothstep(.013,.004,.5-abs(.5-g)*1.)*.12);
  float iso=fb(p*.8+vec2(t*.02,4.))*9.;
  float li=abs(fract(iso)-.5)/max(fwidth(iso),.001);
  c=mix(c,vec3(1.),smoothstep(1.4,.5,li)*.30);
  c=cloudy(c,p,t);
  // a front coming in
  float fx=-.9+mod(t*.05,3.2),fy=p.x-fx-.22*sin(p.y*2.4+1.);
  on(c,vec3(.10,.25,.95),abs(fy)-.013);
  float k=fract(p.y*3.6)-.5;
  on(c,vec3(.10,.25,.95),max(abs(k)*.28+(fy)*.9-.10,-fy));
  // the places are the ones on the talks page, whichever they are
  for(int i=0;i<6;i++)if(uPlace[i].w>0.)badge(c,p-uPlace[i].xy,uPlace[i].z,t+float(i)*.4);
  vec4 n=texture(tN,vec2(p.x/2.6667+.5,.5-p.y*.5));
  c=mix(c,n.rgb/max(n.a,.001),n.a);
  // the pointer stick follows your hand
  vec2 a=uM.z>.0?uM.xy:vec2(.28+.4*sin(t*.4),.22+.2*sin(t*.7));
  vec2 b=a+vec2(1.5,-1.5);
  c*=1.-.35*smoothstep(.03,.0,sg(p+vec2(.03,.05),a,b));
  float s=sg(p,a,b);
  on(c,vec3(.52,.32,.14),s-.011);
  on(c,vec3(.86,.12,.10),length(p-a)-.022);
  return c;
}`;
