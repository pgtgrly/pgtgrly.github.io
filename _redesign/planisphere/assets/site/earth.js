/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Puts the ground on the screen: the places from land.js, lit by the sky that is over them, by the Moon, and by whatever lamps people have left on.
import { SIZE, TAU } from './make.js';
const SHARE = `
uniform mat3 uView;uniform vec3 uKey,uKeyC,uUp,uSide,uFog,uCityC,uNovaD,uNovaC;uniform vec2 uCityD;uniform vec4 uLampP[12],uLampC[12],uCalm;uniform highp int uLampN;uniform float uHaze,uLampK,uWater,uMirror,uHush;
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec4 seat(vec3 p,mat3 view){vec3 v=view*p;float d=length(v)+1e-5,z=2.*log2(max(d,.12)/.12)/19.-1.;if(v.z/d<-.62)return vec4(v.xy*2.,0.,-d);float w=d+v.z;return vec4(v.x*2./uK*uRes.y/uRes.x,v.y*2./uK,z*w,w);}
vec3 tone(vec3 c){c=1.-exp(-c*2.3);c=pow(c,vec3(1./2.2));return mix(c,c*c*(3.-2.*c),.35);}
vec3 haze(vec3 c,vec3 P){float D=length(P),f=1.-exp(-pow(D/uHaze,1.15)),a=.5+.5*dot(normalize(P.xy+1e-5),uCityD);return mix(c,uFog+uCityC*pow(a,5.),f);}
`,
  HUSH = `float hush(){vec2 q=gl_FragCoord.xy/uRes*2.-1.,cb=abs(q-uCalm.xy)-uCalm.zw;return mix(uHush,1.,smoothstep(0.,mix(.34,.62,smoothstep(.15,.4,uHush)),length(max(cb,0.))))*mix(.72,1.,smoothstep(-1.02,-.70,q.y));}vec3 rest(vec3 c){vec2 q=gl_FragCoord.xy/uRes*2.-1.,cb=abs(q-uCalm.xy)-uCalm.zw;float day=smoothstep(.15,.4,uHush),a=1.-smoothstep(0.,mix(.34,.62,day),length(max(cb,0.)));return c/(1.+a*mix(7.,2.6,day)*dot(c,vec3(.33)));}
`;
const LIGHT =
  HUSH +
  `
uniform highp sampler2DShadow uShade;uniform mat4 uSun4;uniform float uShadeOn;
// Botch and Fetch are a few balls to the light: they throw a shadow along d, and it is darker close to them
uniform vec4 uBall[4];uniform highp int uBalls,uOwn;
float past(vec3 P,vec3 d,float far){float s=1.;for(int i=0;i<4;i++){vec3 q=uBall[i].xyz-P;float r=uBall[i].w,t=dot(q,d);if(t<r*.5||t>far)continue;s*=smoothstep(r*.55,r*1.1+t*.12,length(q-d*t));}return s;}
float close(vec3 P,vec3 N){float s=1.;for(int i=0;i<4;i++){vec3 q=uBall[i].xyz-P;float d=dot(q,q),r=uBall[i].w;s*=1.-.85*max(dot(N,q)/sqrt(d),0.)*min(r*r/d,1.);}return s;}
float shade(vec3 P,vec3 N){if(uShadeOn<.5)return 1.;vec3 q=(uSun4*vec4(P+N*.05,1.)).xyz*.5+.5;if(any(lessThan(q,vec3(.004)))||any(greaterThan(q,vec3(.996))))return 1.;float s=0.,a=h1(gl_FragCoord.xy)*6.283;for(int i=0;i<8;i++){float t=a+float(i)*2.399,r=sqrt(float(i)+.5)*.62/float(textureSize(uShade,0).x)*uSoft;s+=texture(uShade,vec3(q.xy+vec2(cos(t),sin(t))*r,q.z-.0012));}return s*.125;}
// everything that falls on a surface facing N at P. soft lets light creep round the edge, thru lets it come through a leaf
vec3 fall(vec3 P,vec3 N,float ao,float soft,float thru,float sh){bool by=uBalls>0&&distance(P,uBall[0].xyz)<3.5;if(by){ao*=close(P,N);sh*=past(P,uKey,6.);}vec3 e=(mix(uSide,uUp,N.z*.5+.5)+uCityC*2.2*pow(.5+.5*dot(N.xy,uCityD),2.))*ao;float k=dot(N,uKey);e+=uKeyC*(max((k+soft)/(1.+soft),0.)+max(-k,0.)*thru)*sh*mix(ao,1.,.5);e+=uNovaC*max(dot(N,uNovaD)*.6+.4,0.)*ao;for(int i=0;i<uLampN;i++){vec3 r=uLampP[i].xyz-P;float d2=dot(r,r),c=dot(N,r)/sqrt(d2),v=by&&i>=uOwn?past(P,r/sqrt(d2),sqrt(d2)):1.;e+=v*uLampC[i].rgb*uLampK*(max((c+soft*.6)/(1.+soft*.6),0.)+max(-c,0.)*thru)*uLampP[i].w/(d2+uLampP[i].w*.06)*smoothstep(uLampC[i].w,uLampC[i].w*.3,d2);}return e;}
vec3 shine(vec3 P,vec3 N,float hard){vec3 V=-normalize(P),e=uKeyC*pow(max(dot(N,normalize(V+uKey)),0.),hard)*shade(P,N);for(int i=0;i<uLampN;i++){vec3 r=uLampP[i].xyz-P;float d2=dot(r,r);e+=uLampC[i].rgb*uLampK*pow(max(dot(N,normalize(V+r/sqrt(d2))),0.),hard)*uLampP[i].w/(d2+uLampP[i].w*.06);}return e;}
`;
const SOLID_V =
  SHARE +
  `in vec3 p;in vec4 n;in vec4 c;in vec4 e;uniform mat4 uBone[30];out vec3 vP,vN;out vec4 vC,vE;out vec3 vL;flat out int vM;
void main(){vec3 q=p,N=n.xyz;int b=int(e.w*255.+.5);if(b>0){q=(uBone[b]*vec4(q,1.)).xyz;N=mat3(uBone[b])*N;}if(e.y>0.){float w=e.y*e.y;vec2 g=vec2(sin(uT*.9+q.x*.35+q.y*.22+e.z*3.),sin(uT*.7+q.y*.4+e.z*5.));q.xy+=(g*.5+.35*sin(uT*2.3+e.z*40.+q.x))*w*(.02+.09*smoothstep(3.,0.,length(q)));}vP=q;vN=N;vC=c;vE=e;vL=p;vM=int(n.w*127.+.5);if(uMirror>.5)q.z=2.*uWater-q.z;gl_Position=seat(q,uView);}`;
const SOLID_F = (tentCaps) =>
  SHARE +
  'uniform float uSoft;' +
  LIGHT +
  `in vec3 vP,vN;in vec4 vC,vE;in vec3 vL;flat in int vM;out vec4 o;uniform mat4 uTent;uniform vec3 uTentL,uCapA[6],uCapB[6];uniform float uCapR[6];
float bump(vec3 p){return n3(p)*.6+n3(p*2.1+3.)*.28+n3(p*4.7)*.14;}
void main(){vec3 P=vP,N=normalize(vN);if(uMirror>.5&&P.z<uWater)discard;if(vM==4&&P.z<uWater)discard;float D=length(P);if(dot(N,P)>0.)N=-N;vec3 c=vC.rgb*vC.rgb;float ao=vC.a*vC.a,soft=.15,thru=0.,gloss=0.,sh=1.;vec3 add=vec3(0.);
if(vM==1){soft=.6;thru=.55;c*=.8+.5*vE.z;}
else if(vM==2||vM==4){float rk=vM==2?1.:vE.x,fine=smoothstep(90.,14.,D);vec3 q=P*(vM==2?1.7:1.);if(rk>.02){float b0=bump(q),bx=bump(q+vec3(.07,0,0)),by=bump(q+vec3(0,.07,0)),bz=bump(q+vec3(0,0,.07));N=normalize(N-vec3(bx-b0,by-b0,bz-b0)*3.6*rk*fine);float li=n3(P*1.1+7.),st=n3(vec3(P.xy*2.6,P.z*.35));vec3 r=mix(c,vec3(.27,.25,.225),vM==2?.0:rk*.6)*(.55+.75*b0)*(.72+.5*st);r=mix(r,vec3(.30,.33,.20)*(.6+.6*b0),smoothstep(.62,.74,li)*.5);r*=1.-.55*smoothstep(.70,.80,n3(P*vec3(.9,.9,.3)+2.));c=mix(c,r,rk);}
 if(rk<.98){float g=n3(vec3(P.xy*mix(.02,3.2,fine),1.)),t=n3(vec3(P.xy*mix(.11,11.,fine),4.)),far=n3(vec3(P.xy*.35,2.));vec3 s=c*(.45+.9*mix(far,g,fine))*(.6+.8*t);N=normalize(N+vec3(g-.5,t-.5,0.)*mix(.5,1.3,fine)*(1.-rk));c=mix(s,c,rk);ao*=mix(1.,.72+.5*t,1.-rk);soft=mix(.4,.15,rk);}}
else if(vM==3){float g=n3(vec3(P.xy*17.,P.z*2.4)),g2=n3(P*vec3(6.,6.,1.2));N=normalize(N+vec3(g-.5,g2-.5,0.)*.9);c*=.45+.9*g*g2+.35*g2;}
else if(vM==5||vM==7||vM==0||vM==12){soft=vM==7?.4:.22;c*=.86+.28*n3(P*(D<14.?46.:5.));}
else if(vM==8){vec2 u=abs(vN.x)>abs(vN.y)?P.yz:P.xz;if(abs(vN.z)>.7)u=P.xy;float fine=smoothstep(46.,12.,D);vec2 q=u*vec2(4.6,14.);q.x+=floor(q.y)*.5;vec2 f=fract(q);float id=h1(floor(q)+floor(vE.z*50.)),mort=min(min(f.x,1.-f.x)*3.,min(f.y,1.-f.y));c*=mix(.95,.62+.7*id,fine);c=mix(mix(c,vec3(.24,.21,.18),fine*.6),c,smoothstep(.02,.12,mort));c*=.55+.8*n3(vec3(u*.6,vE.z*9.));}
else if(vM==11){float g=n3(vec3(P.xy*vec2(26.,2.6)+vE.z*9.,P.z*26.));c*=.55+.8*g;gloss=.05;}
else if(vM==9){gloss=.55;}
sh=shade(P,N);vec3 col=c*fall(P,N,ao,soft,thru,sh);
if(gloss>0.){vec3 V=normalize(P),R=reflect(V,N);float fr=gloss*(.10+.9*pow(1.-max(-dot(V,N),0.),4.));col+=fr*(mix(uSide,uUp,clamp(R.z*.8+.4,0.,1.))*1.6+uCityC*4.*pow(max(dot(normalize(R.xy+1e-4),uCityD),0.),4.)*exp(-abs(R.z)*4.))+gloss*shine(P,N,60.)*.9;}
if(vM==6){float g=vE.x;vec3 w=c*(.72+.5*vC.a);w*=.8+.4*n3(vec3(vE.z*90.,P.zz*1.7));col+=w*g*g*3.2*mix(1.,uLampK,.8);}
if(vM==10){vec3 l=vL.xyz,q=(uTent*vec4(P,1.)).xyz,d=q-uTentL;float L=length(d),vis=1.;for(int i=0;i<6;i++){vec3 u=d,v=uCapB[i]-uCapA[i],w=uTentL-uCapA[i];float a=dot(u,u),b=dot(u,v),e=dot(v,v),f=dot(u,w),g=dot(v,w),den=max(a*e-b*b,1e-6),s=clamp((b*g-e*f)/den,.02,1.),t=clamp((b*s+g)/max(e,1e-6),0.,1.);s=clamp((b*t-f)/a,.02,1.);float r=length(w+u*s-v*t),k=uCapR[i];vis*=mix(.07,1.,smoothstep(k*.90,k*1.08+.05*(1.-s),r));}
 // eight panels sewn together: a double seam at each join, cloth pulled into folds from the poles down to the pegs, a hem at the ground
 float A=atan(q.y/1.18,q.x/1.62)/6.28319*8.,pan=abs(fract(A)-.5),wide=length(q.xy)*.72+.02,sx=(.5-pan)*wide,seam=smoothstep(.030,.022,sx),stitch=smoothstep(.007,.003,abs(sx-.015))*step(.45,fract(q.z*26.+q.x*9.));float pull=exp(-q.z*2.1),ph=fract(A)*6.28319;float f1=sin(ph*4.+q.z*5.+n3(q*2.3)*4.)*pull,f2=n3(vec3(A*3.,q.z*1.6,2.))*2.-1.,f3=sin((q.z*3.4-pan*3.)*6.+n3(q*3.)*3.)*smoothstep(.12,.45,pan)*.4;float fold=f1*.55+f2*.55+f3*.45;
 float weave=.94+.12*n3(q*190.),face=abs(dot(normalize(d),normalize(mat3(uTent)*vN)));float near=1./(L*L*1.9+.16),lit=near*(.30+.70*face)*vis;vec3 warm=mix(vec3(.80,.27,.09),vec3(1.,.80,.46),smoothstep(.25,2.0,near*(.4+.6*face)*vis));
 col*=(1.+.35*fold)*mix(1.,.62,seam);col+=c*mix(c,vec3(dot(c,vec3(.5,.4,.1))),.35)*warm*uLampK*weave*(1.+.42*fold)*mix(1.,.30,seam)*(1.+.8*stitch)*(lit*1.25+.040)*mix(.35,1.,smoothstep(.0,.09,q.z))+c*.010*uLampK*vec3(1.,.4,.12);}
col=haze(col,P);col=rest(tone(col*hush()));col+=(h1(gl_FragCoord.xy+fract(uT)*31.)-.5)*.012;o=vec4(max(col,0.),1.);}`;
const BLADE_V =
  SHARE +
  `in vec2 q;in vec4 a;in vec4 b;uniform float uPxAt;out vec3 vP,vN;out vec3 vK;void main(){float t=q.y,an=b.x*6.2832,gust=sin(uT*.8+a.x*.5+a.y*.3)*.5+.5*sin(uT*1.7+a.x*1.3+b.z*9.),lean=.18+b.y*.85+gust*.10;vec2 d=vec2(cos(an),sin(an));float r=length(a.xyz);vec3 P=a.xyz+vec3(d*a.w*lean*t*t,a.w*t*(1.-.22*lean*lean*t));vec3 S=normalize(vec3(-a.y,a.x,0.)+1e-4);S=normalize(mix(S,vec3(-d.y,d.x,0.),.45));float w=max((.0032+.0042*b.z)*(1.+a.w),r*uPxAt*.62)*(1.-pow(t,1.7));P+=S*q.x*w;vP=P;vN=normalize(vec3(-d*(.25+t*.7),.75)+S*q.x*.55);vK=vec3(t,b.z,b.w);gl_Position=seat(P,uView);}`;
const BLADE_F =
  SHARE +
  'uniform float uSoft;' +
  LIGHT +
  `in vec3 vP,vN;in vec3 vK;out vec4 o;uniform vec3 uBladeA,uBladeB;void main(){vec3 N=normalize(vN),c=mix(uBladeA*.7,uBladeB,vK.x*.62+vK.y*.34)*(.55+.75*vK.z);float ao=mix(.10,1.,pow(vK.x,1.1));vec3 col=c*fall(vP,N,ao,.7,.6,mix(shade(vP,vec3(0,0,1)),1.,.1));col=rest(tone(haze(col,vP)*hush()));col+=(h1(gl_FragCoord.xy+fract(uT)*31.)-.5)*.012;o=vec4(max(col,0.),1.);}`;
const DOT_V =
  SHARE +
  `in vec4 a;in vec2 v;in vec4 c;uniform float uPxAt,uDot;out vec3 vC;void main(){vec3 P=a.xyz;if(dot(v,v)>0.){float s=mod(uT*length(v)+a.x*7.+a.y,900.)-450.;P.xy+=normalize(v)*s;}if(uMirror>.5)P.z=2.*uWater-P.z;gl_Position=seat(P,uView);float D=length(P),px=a.w/D/uPxAt,s=max(px,1.25*uDot);float tw=1.-c.w*.35*(.5+.5*sin(uT*(1.3+fract(a.x)*2.)+a.y));gl_PointSize=min(s*5.,90.*uDot);float e=min(px*px/(s*s)*2.4+.10,1.);vC=c.rgb*c.rgb*e*tw*exp(-D/uHaze*.42)*uLampK;}`;
const DOT_F =
  SHARE +
  HUSH +
  'in vec3 vC;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q),k=exp(-r*22.)*1.25+exp(-r*4.5)*.11*smoothstep(1.,.5,r);vec3 c=rest(1.-exp(-vC*k*2.6*hush()));o=vec4(pow(c,vec3(1./1.7)),0.);}';
const WATER_V = SHARE + 'in vec2 q;out vec3 vP;void main(){vP=vec3(q,uWater);gl_Position=seat(vP,uView);}';
export const RIPPLE = `vec2 ripple(vec2 p,float d,float k){float a=k/(1.+d*.030);vec2 q=p*vec2(1.1,1.5)+uT*vec2(.05,.16);float e=.22;float n0=vn(q),n1=vn(q*2.7+uT*.21+9.);vec2 g=vec2(vn(q+vec2(e,0))-n0,vn(q+vec2(0,e))-n0)/e*.5+vec2(vn(q*2.7+uT*.21+9.+vec2(e,0))-n1,vn(q*2.7+uT*.21+9.+vec2(0,e))-n1)/e*.35;return g*a*.055;}`;
const WATER_F =
  SHARE +
  HUSH +
  RIPPLE +
  `in vec3 vP;out vec4 o;uniform sampler2D uSeen;uniform vec3 uDeep;uniform float uRough;void main(){float D=length(vP);vec2 s=ripple(vP.xy,D,uRough);float c=clamp(-vP.z/D,0.,1.),R=.16+.82*pow(1.-c,2.3);vec2 uv=gl_FragCoord.xy/uRes;float j=h1(gl_FragCoord.xy)-.5,blur=(.004+.05*uRough*c+.030*uRough*(1.-c))/uK;vec4 t=vec4(0.);for(int i=0;i<9;i++){float k=(float(i)-4.+j)*.25;t+=texture(uSeen,uv+vec2(s.x*.5+k*s.x*.6,s.y*2.4)/uK+vec2(0.,k*blur))*(1.-.6*abs(k));}t/=6.3;vec3 V=-vP/D;
// what small waves throw back: a little of the high sky in long bright strokes, and the Moon as a path of sparks
float w1=vn(vP.xy*vec2(.035,.012)*(140./(D+40.)+.4)+uT*.02),w2=vn(vec2(vP.x*.10,vP.y*.045+uT*.10)*(200./(D+60.)));float w3=vn(vec2(vP.x*.22,vP.y*.11-uT*.13)*(260./(D+60.)));float st=smoothstep(.50,.90,w1*.42+w2*.42+w3*.34)*(.35+.65*(1.-c));vec3 add=uUp*st*uRough*.36;if(uKeyC.r>.10&&uKeyC.r<.4){vec3 N=normalize(V+uKey);vec2 q=N.xy/max(N.z,.05);float az=dot(normalize(vP.xy),normalize(vec2(uKey.y,-uKey.x)));float g=exp(-dot(q,q)*26.)*exp(-az*az*70.);vec2 cell=gl_FragCoord.xy*vec2(.30,.55);float sp=pow(h1(floor(cell)+floor(uT*3.+h1(floor(cell))*7.)),3.);add+=uKeyC*g*(1.6+16.*sp*smoothstep(.3,.7,w2));}
vec3 deep=tone(uDeep*hush());add=rest(tone(add*hush()));o=vec4(deep*(1.-R)*(1.-t.a*.5)+t.rgb*R*vec3(.90,.97,1.)+add,1.-R*(1.-t.a));}`;
const SHADE_V =
    'in vec3 p;in vec4 n;in vec4 e;uniform mat4 uSun4,uBone[4];void main(){vec3 q=p;int b=int(e.w*255.+.5);if(b>0)q=(uBone[b]*vec4(q,1.)).xyz;gl_Position=uSun4*vec4(q,1.);if(n.w*127.>9.5&&n.w*127.<10.5)gl_Position=vec4(2.);}',
  SHADE_F = 'void main(){}';
const OVER_F =
  'in vec2 uv;out vec4 o;uniform sampler2D uSeen;uniform float uSink,uFade;void main(){vec2 q=uv*.5+.5;q.y+=uSink;if(q.y>1.){o=vec4(0.);return;}o=texture(uSeen,vec2(q.x,max(q.y,.0005)))*uFade;}';

export function earth(gl, { HEAD, make, use, buf, spare, signal, rich }) {
  const shadeHead = '#version 300 es\nprecision highp float;precision highp int;\n',
    names = ['p', 'n', 'c', 'e'];
  const solid = make(HEAD + SOLID_V, HEAD + SOLID_F(), names),
    blade = make(HEAD + BLADE_V, HEAD + BLADE_F, ['q', 'a', 'b']),
    dots = make(HEAD + DOT_V, HEAD + DOT_F, ['a', 'v', 'c']),
    water = make(HEAD + WATER_V, HEAD + WATER_F, ['q']),
    shadow = make(shadeHead + SHADE_V, shadeHead + SHADE_F, names),
    over = make(HEAD + 'in vec2 p;out vec2 uv;void main(){uv=p;gl_Position=vec4(p,0.,1.);}', HEAD + OVER_F, [
      'p',
    ]);
  const quad = gl.createVertexArray();
  gl.bindVertexArray(quad);
  buf(new Float32Array([-1, -1, 3, -1, -1, 3]));
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  // the flat of the water, in rings
  let sheetN = 0;
  const sheet = gl.createVertexArray();
  {
    const V = [],
      I = [],
      A = 96,
      R = 70;
    for (let j = 0; j <= R; j++)
      for (let i = 0; i <= A; i++) {
        const r = 0.6 * 40000 ** (j / R),
          t = (i / A) * TAU;
        V.push(Math.sin(t) * r, Math.cos(t) * r);
        if (j && i) {
          const a = j * (A + 1) + i;
          I.push(a - A - 2, a - A - 1, a, a - A - 2, a, a - 1);
        }
      }
    gl.bindVertexArray(sheet);
    buf(new Float32Array(V));
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW);
    sheetN = I.length;
  }
  gl.bindVertexArray(null);
  const stalk = [];
  for (const t of [0, 0.34, 0.66, 0.88]) stalk.push(-1, t, 1, t);
  stalk.push(0, 1);
  const stalkB = buf(new Float32Array(stalk));
  const places = {},
    waiting = {};
  let worker = null,
    later = null;
  const skin = ({ v, i }) => {
    const a = gl.createVertexArray();
    gl.bindVertexArray(a);
    buf(v);
    [
      [0, 3, gl.FLOAT, false, 0],
      [1, 4, gl.BYTE, true, 12],
      [2, 4, gl.UNSIGNED_BYTE, true, 16],
      [3, 4, gl.UNSIGNED_BYTE, true, 20],
    ].forEach(([n, count, type, whole, at]) => {
      gl.enableVertexAttribArray(n);
      gl.vertexAttribPointer(n, count, type, whole, SIZE, at);
    });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, i, gl.STATIC_DRAW);
    return a;
  };
  // far lights, and the glow round near ones: where, how large, which way they drive, colour
  const lightsOf = (data) => {
    const l = gl.createVertexArray(),
      b = (gl.bindVertexArray(l), buf(data));
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 28, 16);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 28, 24);
    return [l, b];
  };
  const HALOS = 4,
    haloF = new Float32Array(HALOS * 7),
    haloC = new Uint8Array(haloF.buffer),
    [haloV, haloB] = lightsOf(haloF);
  const shineRound = (list) => {
    list.forEach(([p, size, c], i) => {
      haloF.set([...p, size, 0, 0], i * 7);
      haloC.set([...c, 0], i * 28 + 24);
    });
    gl.bindVertexArray(haloV);
    gl.bindBuffer(gl.ARRAY_BUFFER, haloB);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, haloF);
    gl.drawArrays(gl.POINTS, 0, list.length);
  };
  const NO_BALLS = new Float32Array(16);
  const arrive = (kind, d) => {
    const o = { ...d },
      v = skin(d.m);
    o.v = v;
    if (d.crew) o.crew.skin = skin(d.crew);
    if (d.grass) {
      o.gb = buf(d.grass.v);
      o.gv = d.grass.at.slice(0, -1).map((from, s) => {
        const g = gl.createVertexArray();
        gl.bindVertexArray(g);
        gl.bindBuffer(gl.ARRAY_BUFFER, stalkB);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, o.gb);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 20, from * 20);
        gl.vertexAttribDivisor(1, 1);
        gl.enableVertexAttribArray(2);
        gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 20, from * 20 + 16);
        gl.vertexAttribDivisor(2, 1);
        return [g, d.grass.at[s + 1] - from];
      });
    }
    [o.lv] = lightsOf(d.lights.v);
    gl.bindVertexArray(null);
    delete o.m.v;
    o.since = -1;
    places[kind] = o;
    later?.(kind);
  };

  const release = () => {
    worker?.terminate();
    worker = null;
  };
  let local = false;
  const here = async (kind, opts) => {
    const L = await import('./land.js');
    if (!signal.aborted) arrive(kind, L.build(kind, opts));
  };
  // Build one landscape at a time. A visitor who loses the context
  // doesn't need a worker (or fallback geometry) for the next bay.
  const want = (kind, opts = {}) => {
    if (places[kind] || waiting[kind]) return waiting[kind];
    opts = { rich, ...opts };
    if (local) return (waiting[kind] = here(kind, opts));
    return (waiting[kind] = new Promise((done, fail) => {
      if (signal.aborted) return done();
      const handlers = new AbortController();
      const end = () => {
        handlers.abort();
        signal.removeEventListener('abort', cancel);
      };
      const cancel = () => {
        end();
        release();
        done();
      };
      const fallback = () => {
        end();
        release();
        local = true;
        here(kind, opts).then(done, fail);
      };
      signal.addEventListener('abort', cancel, { once: true });
      try {
        worker ||= new Worker(new URL('./land.js', import.meta.url), { type: 'module' });
        worker.addEventListener(
          'message',
          ({ data }) => {
            if (data.kind !== kind) return;
            if (data.error) return fallback();
            end();
            try {
              arrive(kind, data.p);
              done(kind);
            } catch (e) {
              fail(e);
            }
          },
          { signal: handlers.signal },
        );
        worker.addEventListener('error', fallback, { signal: handlers.signal });
        worker.postMessage({ kind, opts });
      } catch {
        fallback();
      }
    }));
  };

  /* pictures to draw into */
  let W = 0,
    H = 0,
    big = null,
    flat = null,
    seen = null;
  const target = (w, h, n, depth) => {
      const f = gl.createFramebuffer(),
        o = { f, w, h };
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      if (n) {
        const c = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, c);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, w, h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c);
        o.c = c;
      } else {
        const t = gl.createTexture();
        gl.activeTexture(gl.TEXTURE7);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        for (const [k, v] of [
          [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
          [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
          [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
          [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        ])
          gl.texParameteri(gl.TEXTURE_2D, k, v);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
        o.t = t;
      }
      if (depth) {
        const d = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, d);
        n
          ? gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, w, h)
          : gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
        o.d = d;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return o;
    },
    drop = (o) => {
      if (!o) return;
      gl.deleteFramebuffer(o.f);
      o.t && gl.deleteTexture(o.t);
      o.c && gl.deleteRenderbuffer(o.c);
      o.d && gl.deleteRenderbuffer(o.d);
    };
  const size = (w, h, dpr) => {
    if (w === W && h === H) return;
    W = w;
    H = h;
    [big, flat, seen].forEach(drop);
    const samples = spare
      ? 0
      : Math.min(gl.getParameter(gl.MAX_SAMPLES), dpr > 1.6 || w * h > 1350000 ? 2 : 4);
    big = target(w, h, samples, true);
    // Single-sample colour already lives in a texture: skip the copy.
    flat = samples ? target(w, h, 0, false) : null;
    seen = target(Math.max(2, w >> 1), Math.max(2, h >> 1), 0, true);
  };
  const SM = spare ? 768 : 2048,
    sunT = gl.createTexture(),
    sunF = gl.createFramebuffer();
  gl.activeTexture(gl.TEXTURE6);
  gl.bindTexture(gl.TEXTURE_2D, sunT);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SM, SM, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  for (const [k, v] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
    [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL],
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, sunF);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, sunT, 0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  let shadeFor = null,
    shadeDir = [0, 0, 0],
    sun4 = null;
  const I4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    cols = (m) => [m[0], m[4], m[8], 0, m[1], m[5], m[9], 0, m[2], m[6], m[10], 0, m[3], m[7], m[11], 1];
  const inside = (m) => {
    const T = [m[3], m[7], m[11]],
      c = (i) => -(m[i] * T[0] + m[4 + i] * T[1] + m[8 + i] * T[2]);
    return [m[0], m[1], m[2], 0, m[4], m[5], m[6], 0, m[8], m[9], m[10], 0, c(0), c(1), c(2), 1];
  };
  const dotp = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cast = (P, L, bones) => {
    if (shadeFor === P && dotp(L, shadeDir) > 0.99997) return;
    shadeFor = P;
    shadeDir = L;
    const s0 = Math.hypot(L[0], L[1]) || 1,
      s = [L[1] / s0, -L[0] / s0, 0],
      u = [s[1] * L[2] - s[2] * L[1], s[2] * L[0] - s[0] * L[2], s[0] * L[1] - s[1] * L[0]],
      R = P.near,
      c = [0, P.kind === 'canal' ? R * 0.72 : R * 0.3, 0],
      D = R * 2.6;
    const row = (v, k) => [v[0] * k, v[1] * k, v[2] * k, -dotp(v, c) * k],
      a = row(s, 1 / R),
      b = row(u, 1 / R),
      d = row(L, -1 / D);
    sun4 = [a[0], b[0], d[0], 0, a[1], b[1], d[1], 0, a[2], b[2], d[2], 0, a[3], b[3], d[3], 1];
    gl.bindFramebuffer(gl.FRAMEBUFFER, sunF);
    gl.viewport(0, 0, SM, SM);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    use(shadow, { uSun4: sun4, uBone: bones });
    gl.bindVertexArray(P.v);
    gl.drawElements(gl.TRIANGLES, P.m.i.length, gl.UNSIGNED_INT, 0);
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };

  // s: what the sky is doing now, already turned into the frame of the place
  const lp = new Float32Array(48),
    lc = new Float32Array(48);
  const draw = (kind, s, all) => {
    const P = places[kind];
    if (!P) return false;
    P.kind = kind;
    const bones = [
        ...I4,
        ...cols(s.bones?.[0] || [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]),
        ...cols(s.bones?.[1] || [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]),
        ...I4,
      ],
      on = s.keyC[0] + s.keyC[1] + s.keyC[2] > 0.002;
    if (on) cast(P, s.key, bones);
    const N = 16,
      mid = (s.az / TAU) * N,
      half = Math.min(8, (s.wide / TAU) * N + 0.6),
      list = [];
    for (let i = 0; i < N; i++) {
      const d = ((((i + 0.5 - mid) % N) + N * 1.5) % N) - N / 2;
      if (Math.abs(d) < half) list.push(i);
    }
    const solidSlices = () => {
      for (const i of [...list, N]) {
        const a = P.m.at[i],
          b = P.m.at[i + 1];
        if (b > a) gl.drawElements(gl.TRIANGLES, b - a, gl.UNSIGNED_INT, a * 4);
      }
    };
    const crew = P.crew && s.crew,
      own = P.lamps.length, // from here on the lamps are Botch's and Fetch's
      L = crew ? P.lamps.concat(crew.lamps) : P.lamps;
    L.forEach((l, i) => {
      const k = l.id ? (s.lampOn?.(l.id) ?? 1) : 1;
      lp.set([...l.p, l.k], i * 4);
      lc.set([l.c[0] * k, l.c[1] * k, l.c[2] * k, l.k * 260], i * 4);
    });
    const pxAt = (s.K * 2) / H,
      U = {
        ...all,
        uRes: [W, H],
        uView: s.view,
        uKey: s.key,
        uKeyC: s.keyC,
        uUp: s.up,
        uSide: s.side,
        uFog: s.fog,
        uCityC: s.cityC,
        uCityD: s.cityD,
        uNovaD: s.novaD,
        uNovaC: s.novaC,
        uLampP: lp,
        uLampC: lc,
        uLampN: L.length,
        uOwn: own,
        uBalls: crew ? 4 : 0,
        uBall: crew ? crew.balls : NO_BALLS,
        uLampK: s.lamp,
        uHush: s.hush ?? 0.3,
        uHaze: P.haze,
        uWater: P.water ?? -1e5,
        uMirror: 0,
        uShade: 6,
        uSun4: sun4 || I4,
        uShadeOn: on ? 1 : 0,
        uSoft: s.softly,
        uBone: bones,
        uPxAt: pxAt,
        uDot: s.dpr,
      };
    const T = s.tent;
    if (P.tent && T)
      Object.assign(U, {
        uTent: (P.tent.i ||= inside(P.tent.m)),
        uTentL: P.tent.lamp,
        uCapA: T.a,
        uCapB: T.b,
        uCapR: T.r,
      });
    gl.activeTexture(gl.TEXTURE6);
    gl.bindTexture(gl.TEXTURE_2D, sunT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.clearColor(0, 0, 0, 0);
    if (P.water != null) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, seen.f);
      gl.viewport(0, 0, seen.w, seen.h);
      gl.disable(gl.BLEND);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const V = { ...U, uRes: [seen.w, seen.h], uMirror: 1, uPxAt: pxAt * 2, uDot: s.dpr * 0.5 };
      gl.bindVertexArray(P.v);
      use(solid, V);
      solidSlices();
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      use(dots, V);
      gl.bindVertexArray(P.lv);
      gl.drawArrays(gl.POINTS, 0, P.lights.n);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, big.f);
    gl.viewport(0, 0, W, H);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bindVertexArray(P.v);
    use(solid, U);
    solidSlices();
    if (crew) {
      use(solid, { uBone: crew.bones });
      gl.bindVertexArray(P.crew.skin);
      gl.drawElements(gl.TRIANGLES, P.crew.i.length, gl.UNSIGNED_INT, 0);
    }
    if (P.gv) {
      use(blade, { ...U, uBladeA: P.blade[0], uBladeB: P.blade[1] });
      for (const i of list) {
        const [g, n] = P.gv[i];
        gl.bindVertexArray(g);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 9, n);
      }
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    if (P.water != null) {
      gl.activeTexture(gl.TEXTURE7);
      gl.bindTexture(gl.TEXTURE_2D, seen.t);
      use(water, { ...U, uSeen: 7, uDeep: s.deep, uRough: P.calm });
      gl.bindVertexArray(sheet);
      gl.drawElements(gl.TRIANGLES, sheetN, gl.UNSIGNED_SHORT, 0);
    }
    use(dots, U);
    gl.bindVertexArray(P.lv);
    gl.drawArrays(gl.POINTS, 0, P.lights.n);
    if (crew) shineRound(crew.halos);
    gl.depthMask(true);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    if (flat) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, big.f);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, flat.f);
      gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.invalidateFramebuffer?.(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
    } else gl.invalidateFramebuffer?.(gl.FRAMEBUFFER, [gl.DEPTH_ATTACHMENT]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    gl.bindVertexArray(null);
    draw.tris = list.reduce((n, i) => n + P.m.at[i + 1] - P.m.at[i], 0) / 3;
    return true;
  };
  const lay = (sink, fade, all) => {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.activeTexture(gl.TEXTURE7);
    gl.bindTexture(gl.TEXTURE_2D, (flat || big).t);
    gl.bindVertexArray(quad);
    use(over, { ...all, uSeen: 7, uSink: sink, uFade: fade });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return {
    want,
    release,
    places,
    size,
    draw,
    lay,
    set later(f) {
      later = f;
    },
    get tris() {
      return draw.tris;
    },
  };
}
