/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two halves of the tube: the beam, which adds light, and the coated glass, which shows it.
import * as T from './kit/three.min.js';

const RR =
  'float rr(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}';
// every piece of the path is a quad: the light along it is the integral of a round spot that moves
export function gun(u, g) {
  const beam = new T.Mesh(
    g,
    new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      transparent: true,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneFactor,
      blendEquation: T.AddEquation,
      uniforms: { uTube: u.uTube, s: { value: 0.025 }, e: { value: new T.Vector2(1, 1) } },
      vertexShader:
        'attribute vec3 a,b;uniform vec3 uTube;uniform float s;varying vec3 q;varying float z;void main(){vec2 d=b.xy-a.xy;float l=length(d);vec2 t=l>1e-5?d/l:vec2(1.,0.),n=vec2(-t.y,t.x);float w=s*3.2,x=mix(-w,l+w,position.x),y=position.y*w;q=vec3(x,y,l);z=b.z;vec2 p=a.xy+t*x+n*y;gl_Position=b.z>0.?vec4(p/uTube.xy,0.,1.):vec4(2.,2.,2.,1.);}',
      fragmentShader:
        'uniform float s;uniform vec2 e;varying vec3 q;varying float z;float er(float x){float t=abs(x);float r=1.+(.278393+(.230389+.078108*t*t)*t)*t;r*=r;return sign(x)*(1.-1./(r*r));}void main(){float k=.70711/s,l=max(q.z,s*.02),I=(er(q.x*k)-er((q.x-l)*k))/(2.*l)*exp(-q.y*q.y*k*k)*k*.5642;gl_FragColor=vec4(I*z*e,0.,1.);}',
    }),
  );
  beam.frustumCulled = false;
  return beam;
}
export function coat(u) {
  return new T.Mesh(
    new T.BufferGeometry(),
    new T.ShaderMaterial({
      uniforms: { ...u, uPxl: { value: 60 } },
      vertexShader:
        'varying vec3 W;varying vec3 N;void main(){vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;N=normal;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: `${RR}uniform sampler2D uPh;uniform vec3 uTube,uHue;uniform float uLod,uGain,uTime,uLamp;varying vec3 W,N;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1)),f.x),f.y);}
void main(){vec3 I=normalize(W-cameraPosition),n=normalize(N);float ed=rr(W.xy,uTube.xy,uTube.z);vec2 p=W.xy;vec2 u=p/uTube.xy*.5+.5;
// thick glass moves the picture a little as you move your head
u+=I.xy*vec2(.10,.10)/uTube.xy*.5*-1.;vec2 f=textureLod(uPh,u,0.).rg;float gr=.86+.28*h2(floor(p*95.))*.5+.14*vn(p*34.);float s=(f.r+f.g)*gr;
// light trapped in the glass comes back as a halo, and the haze of the coat round every bright line
float h1=dot(textureLod(uPh,u,3.).rg,vec2(1.)),h3=dot(textureLod(uPh,u,5.).rg,vec2(1.)),h4=dot(textureLod(uPh,u,uLod-.5).rg,vec2(1.));float ha=0.;for(int i=0;i<8;i++){float a=float(i)*.7854+.3;ha+=dot(textureLod(uPh,u+vec2(cos(a),sin(a))*.36/uTube.xy*.5,3.).rg,vec2(1.));}
vec3 c=uHue*(s+h1*.075+ha*.0085+h3*.065+h4*.11)*uGain;c+=vec3(.55,.8,1.)*pow(max(s*uGain-.6,0.),1.35)*.34;
// lines cut in the glass: they catch the light of the picture and of a small lamp at the edge
vec2 g=abs(fract(p+.5)-.5),w=fwidth(p)*.75+.004;float gl=max(smoothstep(w.x+.006,.004,g.x),smoothstep(w.y+.006,.004,g.y));vec2 tk=abs(fract(p*5.+.5)-.5)/5.;float ax=max(step(abs(p.y),.09)*smoothstep(w.x+.004,.003,tk.x),step(abs(p.x),.09)*smoothstep(w.y+.004,.003,tk.y));gl=max(gl*.8,ax);gl*=smoothstep(-.12,-.3,ed);c+=gl*uHue*(.020+h3*.42+h4*.5)*vec3(1.4,1.05,.9)*uGain;c+=gl*vec3(.0035,.0045,.006);
// the grey coat itself, just visible, and dust and a wiped smear on the front
float st=vn(vec2(dot(p,vec2(.8,.6))*1.2,dot(p,vec2(-.6,.8))*.35)),du=smoothstep(.965,1.,h2(floor(p*38.)))*smoothstep(.5,.1,length(fract(p*38.)-.5));c+=vec3(.0042,.0052,.0062)*(1.+.3*gr)+du*(uHue*h4*.5+vec3(.006,.008,.011))+uHue*h4*.035*st;
// the dark room in the glass: a tall window with blinds a long way behind you, and a door left open
vec3 R=reflect(I,n);float F=.035+.8*pow(1.-max(dot(-I,n),0.),5.);vec2 r=R.xy/max(R.z,.05);vec2 q=r-vec2(-.19,.16);float win=smoothstep(.052,.046,abs(q.x))*smoothstep(.082,.076,abs(q.y))*(.35+.65*smoothstep(.2,.5,abs(fract(q.y*62.)-.5)))*smoothstep(.0015,.003,abs(q.x));float dr=smoothstep(.007,.004,abs(r.x-.215))*smoothstep(.12,.11,abs(r.y+.03));c+=F*(vec3(.40,.52,.72)*win+vec3(.62,.44,.26)*dr+vec3(.02,.028,.04)*smoothstep(-.4,1.2,r.y))*(1.+.2*st);
c*=smoothstep(.02,-.55,ed)*.75+.25;c+=uHue*h1*.12*smoothstep(-.25,0.,ed);gl_FragColor=vec4(c,1.);}`,
    }),
  );
}
