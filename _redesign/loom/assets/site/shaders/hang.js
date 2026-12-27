/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The second pass: hangs the picture of the cloth, lights it, and draws the loom below it.
import { thread } from './thread.js';
import { LIGHT } from './light.js';

const GIVEN = `out vec4 o;
uniform sampler2D tA,tB,tW;
uniform vec2 uR;
uniform float uDpr,uRing,uY,uFell,uEnd,uCut,uBeam,uSide,uReed,uShed,uScale,uBand,uLoom,uFlash,uBase,uWind;
uniform vec4 uShut;
uniform vec3 uShutC,uBg;
uniform vec4 uSlack;
uniform vec4 uEmber;
`;

const PARTS = `// the warp that is still to be woven
vec3 warp(vec2 c,vec2 p){
  float F=uFell,x=c.x/uPitch,yy=c.y-F,j=clamp(c.y/uPitch,0.,float(uN.y-1));
  vec3 sum=vec3(0.);
  x+=(vn(vec2(x*.11,F/uPitch*.045))*.7-.35)*smoothstep(10.,0.,yy);
  for(int e=0;e<3;e++){
    float X=x+(float(e)-1.)/(3.*uPitch*uDpr),i=floor(X),s=mod(i,2.)<1.?1.:-1.,
        open=uShed*smoothstep(0.,70.,yy),f=fract(X)-.5,r=.33+.05*s*open,d=f/r;
    if(abs(d)<1.){
      vec4 M=pal(texelFetch(tP,ivec2(clamp(i,0.,float(uN.x-1)),int(j)),0).x*255.);
      vec3 n=normalize(vec3(d,s*open*.3,sqrt(1.-d*d)+.2));
      sum+=light(M.rgb*(.75+.6*h1(i*1.7+.3)),n,M.a,1.,1.,vec2(0.,-.42),p,.75+.25*s*open)*mix(.95,.62,
          smoothstep(0.,260.,yy));
    } else sum+=vec3(.004,.003,.003);
  }
  return sum/3.*mix(.55,1.,smoothstep(0.,9.,yy));
}
// the fringe, knotted by hand
void fringe(inout vec3 k,vec2 c,vec2 p,float hem){
  float w=uPitch*7.,l=54.+26.*h1(floor(c.x/w)*3.1),y=c.y-hem,
      sw=(sin(uT*1.1+c.x*.02)*4.+fold(vec2(c.x,uEnd)).x*16.)*smoothstep(6.,90.,y),q=(c.x-sw)/w,i=floor(q),
      f=fract(q)-.5;
  l=54.+26.*h1(i*3.1);
  l*=mix(.7,1.,smoothstep(500.,900.,uR.x));
  vec4 M=pal(texelFetch(tP,ivec2(clamp(int((i+.5)*7.),0,uN.x-1),uN.y-2),0).x*255.);
  float kn=length(vec2(f*w,(y-15.)*.9))/5.6;
  float wd=y<15.?mix(.46,.13,smoothstep(0.,14.,y)):mix(.12,.40,smoothstep(16.,l,y)),z=f/wd;
  float st=fract((f/wd+1.)*3.5*(1.+.3*wd))-.5;
  if(kn<1.){
    vec2 v=vec2(f*w,(y-15.)*.9)/5.6;
    k=light(M.rgb*(.7+.4*sin(v.x*7.+v.y*4.)),vec3(v,sqrt(1.-kn*kn)),M.a,0.,1.,vec2(0.),p,1.);
  } else if(abs(z)<1.&&y<l+h1(floor(z*3.5)+i)*9.){
    float a=smoothstep(.5,.30,abs(st));
    k=mix(k*.45,light(M.rgb*(.75+.4*h1(floor((z+1.)*3.5)+i*9.)),normalize(vec3(st*1.6+z*.5,0.,.8)),M.a,1.,.85,
        vec2(0.),p,1.),a);
  } else if(uBand<.5)k*=.6+.4*smoothstep(0.,60.,y);
}
void shuttle(inout vec3 k,vec2 c,vec2 p,float S){
  vec2 q=vec2(p.x-uShut.x,c.y-uShut.y);
  vec2 z=q/vec2(104.*S,15.*S);
  float ww=pow(max(0.,1.-pow(abs(z.x),2.7)),.85);
  // the weft, from the edge of the cloth to the shuttle
  float X=uShut.z>0.?uSide:uR.x-uSide,t=clamp((p.x-X)/(uShut.x-X+1e-3),0.,1.);
  if(uShut.w>0.&&(p.x-X)*(uShut.x-p.x)>0.){
    float yy=mix(uFell+2.,uShut.y,pow(t,1.5))-sin(t*PI)*3.,d=abs(c.y-yy);
    k*=mix(.5,1.,smoothstep(1.,5.,abs(c.y-yy-5.)));
    if(d<1.5)k=mix(k,light(uShutC,vec3(0.,(c.y-yy)/1.6,.7),.5,0.,1.,vec2(0.),p,1.),smoothstep(1.5,.8,d));
  }
  vec2 zs=(q-vec2(9.,13.)*S)/vec2(106.*S,16.*S);
  float wsh=pow(max(0.,1.-pow(abs(zs.x),2.7)),.85);
  k*=mix(1.,.38,smoothstep(1.25,.7,abs(zs.y)/max(wsh,.02))*step(abs(zs.x),1.));
  if(abs(z.x)<1.&&abs(z.y)<ww){
    float e=z.y/ww;
    vec3 n=normalize(vec3(sign(z.x)*pow(abs(z.x),6.)*1.1,e*.95,sqrt(1.-e*e)+.12));
    vec3 a=wood(q*vec2(1.6,1.3)+40.,vec3(.20,.075,.026),vec3(.52,.25,.10));
    float kd=0.;
    if(abs(z.x)>.88){
      a=vec3(.75,.74,.72);
      kd=1.;
    }
    vec2 v=abs(vec2(z.x-.02,z.y))-vec2(.54,.50);
    float cav=length(max(v,0.)*vec2(7.,1.))+min(max(v.x*7.,v.y),0.);
    k=light(a,n,kd,0.,1.,vec2(0.),p,1.)+(kd<.5?vec3(.9,.8,.65)*pow(max(dot(reflect(vec3(0,0,-1),n),L),0.),30.)
        *.8:vec3(0.));
    if(cav<.05){
      k*=.28;
      float r=mix(.36,.16,smoothstep(-.5,.5,z.x)),y=z.y/r;
      if(abs(y)<1.&&abs(z.x)<.5){
        float sp=sin((q.x*1.5+y*3.)/S);
        k=light(uShutC*(.75+.25*sp),normalize(vec3(sp*.4,y,sqrt(1.-y*y)+.1)),.5,0.,.95,vec2(0.),p,1.);
      } else if(abs(z.y)<.07)k=vec3(.55,.5,.42)*(1.-abs(z.y)*9.);
    }
  }
}
// the reed: a comb of steel in a wooden frame; and the beam at the bottom of the screen
void reed(inout vec3 k,vec2 c,vec2 p,float S){
  float ry=uReed,h=44.*S;
  float y=c.y-ry;
  if(y>-14.*S&&y<h+30.*S){
    if(y>0.&&y<h){
      float dt=fract(p.x/(uPitch*2.))-.5,aa=1.4/(uPitch*2.)/uDpr,m=smoothstep(.13+aa,.13-aa,abs(dt));
      k=mix(k*.66,vec3(.62,.6,.57)*(.5+.9*smoothstep(.12,-.12,dt))*(.6+.5*smoothstep(h,0.,y))
          *(.85+.3*vn(vec2(p.x*.01,3.))),m);
    } else k=bar(vec2(p.x,y+300.),y<0.?300.-14.*S:300.+h,y<0.?14.*S:30.*S,vec3(.24,.10,.04),vec3(.58,.31,.14));
  } else if(y>=h+30.*S&&y<h+44.*S)k*=mix(.4,1.,(y-h-30.*S)/14./S);
  else if(y<-14.*S&&y>-22.*S)k*=mix(1.,.6,(y+22.*S)/8./S);
  if(p.y>uBase)k=bar(vec2(p.x+90.,p.y+900.),uBase+900.,uR.y-uBase+40.,vec3(.115,.045,.02),vec3(.32,.145,.062));
  else if(p.y>uBase-16.)k*=mix(1.,.45,(p.y-uBase+16.)/16.);
}
`;

export const hang = (fuse) => `${thread(fuse)}${GIVEN}${LIGHT}${PARTS}void main(){
  vec2 p=vec2(gl_FragCoord.x,uR.y*uDpr-gl_FragCoord.y)/uDpr,c=p+vec2(0.,uY);
  bool loose=uBand>.5,on=c.x>uSide&&c.x<uR.x-uSide;
  vec3 k=loose?uBg:floorC(p);
  float cover=0.,hem=uEnd+uCut*fold(vec2(c.x,uEnd)).z*5.;
  if(c.y<min(uFell,hem)){
    float e=min(c.x-uSide,uR.x-uSide-c.x);
    vec3 behind=loose?uBg:floorC(p)*mix(.4,1.,smoothstep(0.,18.,-e));
    k=cloth(c,p,cover).rgb;
    if(cover<.5)k=behind;
  }
  if(c.y>uFell&&uCut<.5&&on)k=warp(c,p);
  if(uCut>.5&&c.y>hem-3.&&on&&c.y<hem+130.)fringe(k,c,p,hem);
  // embers on the fuse
  if(uEmber.z>0.){
    float d=length(c-uEmber.xy);
    k+=(vec3(14.,5.,1.)*exp(-d*d/16.)+vec3(3.2,.9,.14)*exp(-d/22.))*uEmber.z*(.8+.3*sin(uT*41.));
  }
  if(uFlash>0.){
    float d=length(c-uEmber.xy);
    k+=vec3(5.,2.4,.9)*uFlash*exp(-d/170.);
  }
  if(uLoom>0.&&!loose){
    shuttle(k,c,p,uScale);
    reed(k,c,p,uScale);
  }
  if(uBeam>0.&&c.y<uBeam+16.){
    if(c.y<uBeam)k=bar(vec2(p.x+400.,c.y),-10.,uBeam+10.,vec3(.034,.012,.005),vec3(.127,.057,.023));
    else k*=mix(.35,1.,(c.y-uBeam)/16.);
  }
  bool bare=uBand>.5&&distance(k,uBg)<1e-5;
  if(!bare)k*=mix(1.,smoothstep(1.25,.25,length((p/uR-vec2(.46,.44))*vec2(1.,.92))),uBand>.5?.35:.72);
  k*=1.10;
  k=clamp((k*(2.51*k+.03))/(k*(2.43*k+.59)+.14),0.,1.);
  k=pow(k,vec3(1./2.2));
  if(!bare)k+=(h2(gl_FragCoord.xy+fract(uT)*91.)-.5)*.022;
  o=vec4(k,1.);
}`;
