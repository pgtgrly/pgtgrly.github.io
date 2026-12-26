/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What both passes know: chance, the pattern draft, and how one crossing of two threads looks.
// `x` is measured in threads. A crossing gives colour, which way it faces, how much light gets in, how it shines and which way it runs.
export const VERT = `#version 300 es
in vec2 p;
uniform vec4 uBox;
out vec2 uv;
void main() {
  uv = p * .5 + .5;
  gl_Position = vec4(mix(uBox.xy, uBox.zw, uv) * 2. - 1., 0., 1.);
}`;
export const thread = (fuse) => `#version 300 es
precision highp float;
precision highp int;
in vec2 uv;
uniform sampler2D tP;
uniform vec4 uPal[48];
uniform ivec2 uN;
uniform float uPitch,uBurn,uT;
uniform vec4 uHole[6];
#define PI 3.14159265
float h1(float p){
  p=fract(p*.1031);
  p*=p+33.33;
  p*=p+p;
  return fract(p);
}
float h2(vec2 p){
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float vn(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);
}
float fb(vec2 p){
  return vn(p)*.5+vn(p*2.03+7.1)*.27+vn(p*4.1+3.7)*.15+vn(p*8.3)*.08;
}
vec4 P(ivec2 c){
  return texelFetch(tP,clamp(c,ivec2(0),uN-1),0)*255.;
}
vec4 pal(float i){
  return uPal[int(i+.5)];
}
struct Y{
  vec3 c;
  vec3 n;
  float ao,kind,dir;
};
// x is measured in threads
Y weave(vec2 x){
  Y o;
  x+=vec2(vn(vec2(x.x*.11,x.y*.045)),vn(vec2(x.x*.04+9.,x.y*.13)))*.7-.35;
  ivec2 c=ivec2(floor(x));
  vec2 f=fract(x)-.5;
  vec4 p=P(c);
  vec2 k=vec2(c);
  int sx=f.x>0.?1:-1,sy=f.y>0.?1:-1;
  vec4 py=P(c+ivec2(0,sy)),px=P(c+ivec2(sx,0));
  float u0=p.z>127.?1.:-1.,uy=py.z>127.?1.:-1.,ux=px.z>127.?1.:-1.;
  vec4 A=pal(p.x),B=pal(p.y);
  bool cut=false,burnt=false;
  float ch=0.,gap=0.;
  for(int i=0;i<6;i++){
    vec4 h=uHole[i];
    if(h.z==0.)continue;
    float r=.55+.9*h1(k.y*3.7+float(i)*9.);
    vec2 d=vec2((x.x-h.x)/(abs(h.z)*r),(x.y-h.y)/h.w);
    if(dot(d,d)<1.){
      if(h.z>0.){
        cut=true;
        gap=max(gap,1.-dot(d,d));
      } else{
        B=pal(4.);
        u0=mod(k.x+k.y,2.)<1.?1.:-1.;
        ux=uy=-u0;
      }
    }
  }
  if(p.w>0.&&uBurn>0.){
    float b=uBurn-(p.w-1.)/240.;
    if(b>0.){
      float r=h2(k);
      if(b>.004+r*.012){
        ch=.55+.45*r;
        if(abs(p.y-${fuse.toFixed(1)})<.5)burnt=true;
      }
    }
  }
  float sl=.86+.28*vn(vec2(k.x*5.1,x.y*.10)),sf=.86+.28*vn(vec2(x.x*.10,k.y*5.1));
  if(A.a<.3)sl=.72+.5*vn(vec2(k.x*5.1,x.y*.07));
  if(B.a<.3)sf=.72+.5*vn(vec2(x.x*.07,k.y*5.1));
  float ky=.5-.5*cos(PI*abs(f.y)),kx=.5-.5*cos(PI*abs(f.x)),zw=mix(u0,uy,ky),zf=-mix(u0,ux,kx),
      rw=(.47+(u0+uy>1.?.09:0.))*sl*(1.-.42*min(1.,gap*5.)),rf=(.47+(u0+ux<-1.?.10:0.))*sf,dw=f.x/rw,df=f.y/rf,
      hw=abs(dw)<1.?zw*.36+sqrt(1.-dw*dw)*rw:-9.,hf=abs(df)<1.?zf*.36+sqrt(1.-df*df)*rf:-9.;
  // a hole: the weft is gone, the warp hangs loose and thin, and in the middle some of that has gone too
  if(cut){
    hf=-9.;
    if(h1(k.x*2.7+4.)<smoothstep(.1,.6,gap)*.72)hw=-9.;
  }
  if(burnt){
    hf=-9.;
    if(h2(k+3.)<.75)hw=-9.;
  }
  if(hw<-8.&&hf<-8.){
    o.c=vec3(.012,.009,.008);
    o.n=vec3(0,0,1);
    o.ao=.12;
    o.kind=0.;
    o.dir=1.;
    return o;
  }
  bool W=hw>hf;
  vec4 M=W?A:B;
  float d=W?dw:df,al=W?x.y:x.x,id=W?k.x:k.y+4e3,
      s=W?(uy-u0)*float(sy)*sin(PI*abs(f.y)):-(ux-u0)*float(sx)*sin(PI*abs(f.x)),q=sqrt(max(0.,1.-d*d));
  float tw=M.a>.8?3.1:M.a>.3?1.3:2.1,ph=al*tw+asin(clamp(d,-1.,1.))*(M.a>.8?.42:.62)+h1(id)*9.,st=sin(ph*6.283),
      fine=vn(vec2(al*3.,d*7.+id*13.));
  vec3 n=normalize(vec3(d*.95+.0*st,-s*.62,q+.22));
  if(M.a<.3)n.x+=(fine-.5)*.45;
  n.x+=st*(M.a>.8?.20:M.a>.3?.08:.16);
  n.y+=st*(M.a>.8?.24:.05);
  n=normalize(n);
  vec3 col=M.rgb*(.80+.32*h1(id*1.7+.3))*(.86+.28*vn(vec2(al*.05,id*3.)));
  col*=1.+(M.a>.8?.30:.14)*st;
  if(M.a<.3)col*=.82+.36*fine;
  if(M.a>.8)col*=.55+.75*step(.18,h2(vec2(floor(ph),id)));
  float z=W?hw:hf;
  o.ao=mix(.30,1.,smoothstep(-.25,.72,z))*(1.-.45*d*d*d*d);
  col=mix(col,vec3(.010,.007,.005),ch*.93);
  // loose fibres
  if(M.a<.3){
    vec2 g=x*.16;
    vec2 gi=floor(g);
    for(int i=0;i<2;i++){
      vec2 e=gi+vec2(i&1,0.)*sign(fract(g.x)-.5);
      vec3 r=vec3(h2(e),h2(e+5.),h2(e+11.));
      if(r.z<.5)continue;
      vec2 v=g-e-.2-.6*r.xy;
      float R=.25+.5*r.x,a=abs(length(v-vec2(cos(r.y*6.3),sin(r.y*6.3))*R)-R);
      float m=smoothstep(.022,.006,a)*smoothstep(.42,.25,length(v));
      col=mix(col,M.rgb*.6+.34,m*.5);
      o.ao=mix(o.ao,1.,m*.6);
    }
  }
  o.c=col;
  o.n=W?n:vec3(n.y,n.x,n.z);
  o.kind=mix(M.a,0.,ch);
  o.dir=W?1.:0.;
  return o;
}
`;
