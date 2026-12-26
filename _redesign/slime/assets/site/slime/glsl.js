/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every shader here shares: noise, a few helpers, and the lamp at the edge of the world.
export const HEAD = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
`,
  FLAT = HEAD + 'in vec2 a;out vec2 uv;void main(){uv=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
export const LIB = `float ss(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return .5*vn(p)+.3*vn(p*2.1+7.)+.2*vn(p*4.3+3.);}
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
`;
// down at its own height everything is lit from behind: a low lamp, haze, and at the end a far row of the same things out of focus
export const BACK = `vec3 lamp(vec3 d){float e=d.z-.030,g=exp(-e*e*(e>0.?300.:80.));float x=d.x-.10;return vec3(.60,.215,.026)*g*(.22+.78*exp(-x*x*6.))+vec3(1.15,.66,.20)*exp(-(x*x*14.+e*e*620.))+vec3(.0085,.0052,.0050);}
vec3 back(vec3 d,float slide,float row){vec3 c=lamp(d);if(row>0.)for(int l=0;l<2;l++){float L=float(l),z=l<1?17.:10.,x=d.x*z+L*3.7+slide*(.6+L),i=floor(x),f=x-i-.5,k=h2(vec2(i,L+2.)),h=(l<1?.028:.032)+(l<1?.040:.060)*k,R=(l<1?.011:.020)*(.75+.6*h2(vec2(i,L+5.))),so=l<1?.006:.012;f=(f-(h2(vec2(i,L+9.))-.5)*.3)/z;float ball=ss(R+so,R-so,length(vec2(f,d.z-h))),st=ss(so+.001,-so*.4,abs(f)-.0022)*ss(h,h-so,d.z)*step(-.03,d.z);float a=row*max(ball,st*.8)*(l<1?.62:.8)*step(.24,h2(vec2(i,L+13.)));c=mix(c,c*vec3(.20,.13,.10)+vec3(.045,.024,.006),a);c+=row*vec3(.55,.30,.06)*exp(-pow((length(vec2(f,d.z-h))-R)/so,2.))*.10*step(.24,h2(vec2(i,L+13.)))*exp(-d.x*d.x*4.);}return c;}
`;
