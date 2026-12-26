/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every shader down here shares: the lens, the height of the ground as it is read back from the maps, and how flesh takes the light.
// Eye, right, up, ahead; and in uB the focal length, the near end, half the width and half the height.
export const CAM = `uniform vec3 uE,uR,uU,uF;uniform vec4 uB;vec4 lay(vec3 P){vec3 d=P-uE;float z=dot(d,uF);return vec4(dot(d,uR)*uB.x/uB.z,dot(d,uU)*uB.x/uB.w,z*1.0002-2.*uB.y,z);}
`;

export const HAT = `uniform highp sampler2DArray uH;uniform vec4 uK[4];uniform float uTime;
vec4 hat(vec2 w){for(int i=0;i<4;i++){vec2 u=(w-uK[i].xy)/uK[i].z;float e=max(abs(u.x-.5),abs(u.y-.5));if(e<.485||i==3){vec4 a=textureLod(uH,vec3(u,float(i)),0.);float f=ss(.42,.485,e);if(f>0.&&i<3)a=mix(a,textureLod(uH,vec3((w-uK[i+1].xy)/uK[i+1].z,float(i+1)),0.),f);return a;}}return vec4(0.);}
// it breathes: every vein swells and slackens, out of step along its length
float beat(vec2 w){return 1.+.075*sin(uTime*.85+w.y*.0065+w.x*.004+2.5*vn(w*.004));}
float bic(vec2 u,float l){vec2 M=vec2(textureSize(uH,0).xy);vec2 p=u*M-.5,i=floor(p),f=p-i;vec2 w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f*f+3.*f*f*f)/6.,w2=(1.+3.*f+3.*f*f-3.*f*f*f)/6.,w3=f*f*f/6.,g0=w0+w1,g1=w2+w3,h0=(i-.5+w1/g0)/M,h1=(i+1.5+w3/g1)/M;return (textureLod(uH,vec3(h0,l),0.).r*g0.x+textureLod(uH,vec3(h1.x,h0.y,l),0.).r*g1.x)*g0.y+(textureLod(uH,vec3(h0.x,h1.y,l),0.).r*g0.x+textureLod(uH,vec3(h1,l),0.).r*g1.x)*g1.y;}
float fine(vec2 w){vec2 u=(w-uK[0].xy)/uK[0].z;float e=max(abs(u.x-.5),abs(u.y-.5));if(e<.42)return bic(u,0.);if(e<.485)return mix(bic(u,0.),hat(w).r,ss(.42,.485,e));u=(w-uK[1].xy)/uK[1].z;e=max(abs(u.x-.5),abs(u.y-.5));return e<.42?bic(u,1.):hat(w).r;}
`;
// how it takes the light: the lamp is behind it, so thin places burn yellow and thick ones go to amber, or to ruby
export const FLESH = `const vec3 LB=vec3(.0990,-.9900,.0990);uniform vec3 uL;uniform float uRow,uSlide,uDim;
vec3 sky(vec3 d){vec3 c=back(d,uSlide,uRow);float x=d.x-.10,g=exp(-x*x*5.),lip=.066+.16*x*x,k=1.-.75*uRow;float in_=ss(lip+.0015,lip-.0015,d.z)*ss(-.002,.002,d.z),v=d.z/lip;
c=mix(c,c*vec3(.86,.80,.74)+vec3(1.,.58,.19)*g*(.05+.16*pow(1.-abs(clamp(v,0.,1.)*2.-1.),6.)+.10*ss(.80,1.,v)+.05*(.5+.5*sin(d.x*90.+3.*sin(d.x*23.)))*ss(1.,.3,v)),in_*k);
c+=vec3(1.,.72,.34)*g*k*(.80*exp(-pow((d.z-lip)/.0013,2.))+.30*exp(-pow((d.z-lip+.0085)/.0022,2.))+.16*exp(-pow((d.z-.010-.05*x*x)/.0022,2.)));
for(int i=0;i<2;i++){float z=i<1?13.:8.;vec2 p=vec2(d.x*z+float(i)*5.3+uSlide*(.5+float(i)),d.z*z),j=floor(p),f=p-j-.5;f+=(vec2(h2(j),h2(j+7.))-.5)*.5;float r=.10+.13*h2(j+3.),k=ss(r,r-.045,length(f))*(.55+.45*ss(r*.4,r,length(f)));c+=vec3(1.,.55,.16)*k*step(.62,h2(j+11.))*exp(-x*x*9.)*exp(-pow((d.z-.04)/.05,2.))*.16*(1.-uRow);}return c*uDim;}
vec3 glint(vec3 R){float a=max(dot(R,normalize(vec3(.10,-1.,.045))),0.);return vec3(1.,.86,.60)*(pow(a,900.)*9.+pow(a,90.)*.9);}
vec3 room(vec3 R){vec3 c=sky(vec3(R.xy,abs(R.z)))+glint(R);float w=ss(.52,.44,abs(R.x+.12))*ss(.56,.64,R.z)*ss(.985,.94,R.z);c+=vec3(.80,.90,1.)*w*1.15*uDim;return c;}
// P on the skin, N its slope, t how much slime the lamp shines through to get here, r 0 yellow 1 red, g the grains inside, m the wet
vec3 flesh(vec3 P,vec3 N,vec3 V,float t,float r,float g,float th){vec3 al=mix(vec3(1.,.54,.020),vec3(.30,.007,.012),r),si=mix(vec3(.0030,.0125,.110),vec3(.0085,.062,.090),r),dp=mix(vec3(.86,.25,.005),vec3(.46,.012,.007),r),pale=mix(vec3(1.,.74,.16),vec3(.98,.190,.035),r);t*=1.+1.3*exp(-t/55.);
vec3 L=normalize(uL-P),H=normalize(L+V);float nv=max(dot(N,V),0.),nl=dot(N,L),fw=.42+1.25*pow(max(dot(-V,LB),0.),4.);
vec3 thr=exp(-si*t*1.05),k=al*(pow(max(nl,0.),1.35)*.30+.075*ss(-.9,1.,nl));
k+=mix(dp,pale,exp(-t*.055))*thr*vec3(2.05,1.62,1.05)*fw*.60;k+=al*vec3(1.,.72,.34)*pow(1.-nv,2.)*.30*exp(-t*.03);
k*=.62+.74*g;k=mix(k,k*vec3(1.04,.84,.50),ss(.5,0.,g)*.7);
vec3 R=reflect(-V,N);float F=.028+.972*pow(1.-nv,5.);k=k*(1.-F*.7)+room(R)*F*1.15+vec3(.85,.93,1.)*ss(.52,.40,abs(R.x+.12))*ss(.52,.70,R.z)*ss(.995,.93,R.z)*.055;k+=vec3(1.,.97,.9)*(pow(max(dot(N,H),0.),420.)*2.4+pow(max(dot(N,H),0.),60.)*.16);return k*mix(.5,1.,uDim);}
vec3 far_(vec3 k,vec3 V,float d){float f=1.-exp(-pow(d/1750.,1.7));return mix(k,sky(normalize(vec3(-V.xy,.052)))*.62+vec3(.010,.005,.003)*uDim,f*.86);}
`;
