/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The small programs that draw the pretend machine's screen: windows, sprites, healing, and the lamp that lights the trails.
export const STRIP = 256; // how many dots wide a stored line of text is
export const ROW = 8; // dots from one stored line to the next

const HEAD = 'precision highp float;precision highp int;';
const OUT = 'layout(location=0) out vec4 oTint;layout(location=1) out vec4 oFace;';

export const fullVert = `${HEAD}in vec3 position;out vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;

/* ---- windows. iRect: corner and size. iTint: colour, brightness. iMore: first line of text (-1 none), how much colour gets
   into the body, how dark the shadow, how tall the title bar (0 works it out, below 0 there is none) ---- */
export const windowVert = `${HEAD}
in vec3 position;in vec4 iRect;in vec4 iTint;in vec4 iMore;
uniform vec2 uSize;
flat out vec4 vRect;flat out vec4 vTint;flat out vec4 vMore;flat out float vPart;out vec2 vAt;
void main(){
  vRect=iRect;vTint=iTint;vMore=iMore;vPart=position.z;
  vec2 low=iRect.xy,high=iRect.xy+iRect.zw;
  if(position.z<.5){low-=vec2(6.);high+=vec2(15.,17.);} // the shadow comes first, wider than its window
  vAt=mix(low,high,position.xy);
  vec2 c=vAt/uSize*2.-1.;gl_Position=vec4(c.x,-c.y,0.,1.);
}`;
export const windowFrag = `${HEAD}
flat in vec4 vRect;flat in vec4 vTint;flat in vec4 vMore;flat in float vPart;in vec2 vAt;
uniform sampler2D uLines;
${OUT}
float text(vec2 p,float row){if(row<0.||p.x<0.||p.y<0.||p.x>=${STRIP}.||p.y>=7.)return 0.;return texelFetch(uLines,ivec2(int(p.x),int(row)*${ROW}+int(p.y)),0).r;}
void main(){
  vec2 size=vRect.zw;
  if(vPart<.5){
    vec2 p=vAt-vRect.xy-vec2(4.,5.),q=smoothstep(vec2(-7.),vec2(5.),p)*smoothstep(size+7.,size-5.,p);
    oTint=vec4(0.,0.,.02,q.x*q.y*vMore.z);oFace=vec4(.5,.5,0.,0.);return;
  }
  vec2 p=floor(vAt-vRect.xy),r=size-1.-p; // dots from the top left corner, and from the bottom right one
  float edge=min(min(p.x,p.y),min(r.x,r.y)),bar=vMore.w>0.?vMore.w:vMore.w<0.?0.:clamp(floor(size.y*.24),7.,11.);
  bool lower=min(r.x,r.y)<min(p.x,p.y); // below the diagonal: the side away from the light
  vec3 deep=vTint.rgb*vTint.rgb*.62+vec3(.02,.015,.05),body=mix(mix(vec3(.95,.92,.85),vTint.rgb,vMore.w>0.?.03:.13),vTint.rgb,vMore.y),c=body;
  vec2 n=vec2(0.);float shine=.12;
  if(edge<2.){
    n=lower?(r.x<r.y?vec2(1.,0.):vec2(0.,1.)):(p.x<p.y?vec2(-1.,0.):vec2(0.,-1.));
    c=lower?(edge<1.?deep*.55:deep*1.25):(edge<1.?mix(vec3(1.,.985,.94),vTint.rgb,.2):mix(vTint.rgb,vec3(1.),.12));shine=.8;
  }else if(bar>0.&&p.y<bar+2.){
    float y=p.y-2.,k=(y+.5)/bar; // the title: a rounded bar of colour
    c=vTint.rgb*(1.10-.30*k)*(vMore.x<0.&&vMore.y==0.?.48:1.); // deeper where the page has a title on it
    n=vec2(0.,(k-.5)*1.5);shine=1.;
    if(text(p-vec2(5.,2.+floor((bar-5.)*.5)),vMore.x)>.5&&r.x>bar+3.){c=vec3(1.,.98,.93);shine=.3;}
    float s=min(bar-2.,15.);vec2 b=p-vec2(size.x-s-3.,2.+floor((bar-s)*.5)); // the button that closes it
    if(size.x>24.&&b.x>=0.&&b.x<s&&b.y>=0.&&b.y<s){
      float e=min(min(b.x,b.y),min(s-1.-b.x,s-1.-b.y));bool l=min(s-1.-b.x,s-1.-b.y)<min(b.x,b.y);
      c=e<1.?(l?vec3(.36,.32,.38):vec3(1.,.98,.94)):vec3(.87,.84,.78);n=e<1.?(l?vec2(.7):vec2(-.7)):vec2(0.);
      vec2 m=abs(b-(s-1.)*.5);if(max(m.x,m.y)<s*.2&&abs(m.x-m.y)<.6)c=vec3(.2,.17,.24);
    }
  }else if(vMore.x>=0.){
    vec2 q=p-vec2(6.,bar+5.); // two lines of one sentence, and a button when there is room
    float two=step(bar+${ROW}.*2.+7.,size.y);
    if(r.x>4.&&r.y>3.&&(text(q,vMore.x+1.)>.5||two>.5&&text(q-vec2(0.,${ROW}.),vMore.x+2.)>.5))c=vec3(.19,.16,.25);
    vec2 b=p-vec2(floor(size.x*.5)-11.,size.y-14.);
    if(size.y>44.&&b.x>=0.&&b.x<22.&&b.y>=0.&&b.y<10.){
      float e=min(min(b.x,b.y),min(21.-b.x,9.-b.y));bool l=min(21.-b.x,9.-b.y)<min(b.x,b.y);
      c=e<1.?(l?vec3(.42,.38,.42):vec3(1.,.98,.94)):vec3(.92,.89,.83);n=e<1.?(l?vec2(.7):vec2(-.7)):vec2(0.);
      if(b.y==4.&&b.x>6.&&b.x<15.)c=vTint.rgb*.7;
    }
  }
  oTint=vec4(c*vTint.a,1.);oFace=vec4(n*.5+.5,shine,1.);
}`;

/* ---- sprites. iPlace: middle and size. iTurn: cosine, sine, how flat the light is. iFrom: which part of the picture, in its dots ---- */
export const spriteVert = `${HEAD}
in vec3 position;in vec4 iPlace;in vec4 iTurn;in vec4 iFrom;in vec4 iTint;
uniform vec2 uSize;out vec2 vFrom;flat out vec4 vTint;flat out float vShine;
void main(){
  vec2 k=position.xy-.5,q=k*iPlace.zw;q=vec2(q.x*iTurn.x-q.y*iTurn.y,q.x*iTurn.y+q.y*iTurn.x);
  vFrom=mix(iFrom.xy,iFrom.zw,position.xy);vTint=iTint;vShine=iTurn.z;
  vec2 c=(iPlace.xy+q)/uSize*2.-1.;gl_Position=vec4(c.x,-c.y,0.,1.);
}`;
export const spriteFrag = `${HEAD}
in vec2 vFrom;flat in vec4 vTint;flat in float vShine;uniform sampler2D uPicture,uFaces;uniform float uHasFaces;
${OUT}
void main(){
  ivec2 at=ivec2(floor(vFrom));vec4 c=texelFetch(uPicture,at,0);if(c.a<.5)discard;
  oTint=vec4(c.rgb*vTint.rgb*vTint.a,1.);oFace=uHasFaces>.5?texelFetch(uFaces,at,0):vec4(.5,.5,vShine,1.);oFace.a=1.;
}`;

/* ---- the empty desktop: a woven colour with small stars ---- */
export const paperFrag = `${HEAD}in vec2 vUv;uniform vec2 uSize;uniform vec3 uPaper;${OUT}
void main(){vec2 p=floor(vec2(vUv.x,1.-vUv.y)*uSize),q=mod(p+vec2(floor(p.y/16.)*8.,0.),16.)-7.;
  float star=abs(q.x)+abs(q.y)<1.5?1.:0.,weave=mod(p.x+p.y,2.);
  oTint=vec4(uPaper*(1.+star*.55+weave*.07),1.);oFace=vec4(.5,.5,.05,1.);}`;

/* ---- copying one stored screen into another, whole or in part ----
   uBand: the front before, the front now, how ragged it is. uFrom, uTo, uWide: a stroke with a round brush. uSome: which share of the dots, inside uDisc */
export const healFrag = `${HEAD}in vec2 vUv;uniform sampler2D uTint,uFace;uniform vec2 uSize;uniform int uHow;
uniform vec3 uBand;uniform vec2 uFrom,uTo;uniform float uWide;uniform vec2 uSome;uniform vec3 uDisc;${OUT}
float grain(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){
  ivec2 at=ivec2(gl_FragCoord.xy);vec2 p=vec2(gl_FragCoord.x,uSize.y-gl_FragCoord.y);float g=grain(floor(p*.5));
  if(uHow==1){float e=(g-.5)*uBand.z,a=uBand.x+e,b=uBand.y+e;if(!(p.y>=min(a,b)&&p.y<max(a,b)))discard;}
  if(uHow==2){vec2 d=uTo-uFrom,q=p-uFrom;float k=clamp(dot(q,d)/max(dot(d,d),1e-3),0.,1.);if(length(q-d*k)+(g-.5)*uWide*.22>uWide)discard;}
  if(uHow==3){if(g<uSome.x||g>=uSome.y||length(p-uDisc.xy)>uDisc.z)discard;}
  oTint=vec4(texelFetch(uTint,at,0).rgb,1.);oFace=vec4(texelFetch(uFace,at,0).rgb,1.);
}`;

/* ---- one lamp over everything, then the few colours a machine like this can show ---- */
export const lightFrag = `${HEAD}in vec2 vUv;uniform sampler2D uTint,uFace;uniform vec2 uSize;uniform vec3 uLamp;uniform float uLevels;out vec4 o;
float bayer(ivec2 p){int x=p.x&3,y=p.y&3;return float((((x^y)&1)<<3|((y&1)<<2)|(((x^y)>>1&1)<<1)|(y>>1&1)))/16.+1./32.;}
void main(){
  ivec2 px=ivec2(gl_FragCoord.xy);vec4 t=texelFetch(uTint,px,0),f=texelFetch(uFace,px,0);
  vec2 at=vec2(gl_FragCoord.x,uSize.y-gl_FragCoord.y);vec3 n=normalize(vec3((f.xy-.502)*2.,.9)),l=vec3(uLamp.xy-at,uLamp.z);
  float d=length(l),reach=max(uSize.x,uSize.y*.7);l/=d;float near=1./(1.+d*d/(reach*reach*.30));
  vec3 h=normalize(l+vec3(0.,0.,1.));float lit=.62+.62*max(dot(n,l),0.)*near,spark=pow(max(dot(n,h),0.),26.)*f.b*near;
  vec3 c=pow(t.rgb,vec3(2.2))*lit+vec3(1.,.93,.82)*spark*.55*(.15+t.rgb);
  c=pow(clamp(c,0.,1.),vec3(1./2.2));o=vec4(floor(c*uLevels+bayer(px))/uLevels,1.);
}`;
