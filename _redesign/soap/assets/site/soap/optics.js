// The colours of a soap film, worked out from its thickness, and the dark studio it hangs in.
import * as T from '../kit/three.min.js';

// light bounces off both faces of the film and the two waves add or cancel. For every path difference, add that up over the visible spectrum the way an eye would
export function colours(n = 1024, far = 4200) {
  const g = (l, m, a, b) => Math.exp(-.5 * ((l - m) / (l < m ? a : b)) ** 2), W = []; for (let l = 380; l <= 730; l += 5) W.push([l, 1.056 * g(l, 599.8, 37.9, 31) + .362 * g(l, 442, 16, 26.7) - .065 * g(l, 501.1, 20.4, 26.2), .821 * g(l, 568.8, 46.9, 40.5) + .286 * g(l, 530.9, 16.3, 31.1), 1.217 * g(l, 437, 11.8, 36) + .681 * g(l, 459, 26, 13.8)]);
  const sum = [0, 0, 0]; for (const w of W) for (let k = 0; k < 3; k++) sum[k] += w[k + 1]; const out = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const path = i / (n - 1) * far, c = [0, 0, 0]; for (const w of W) { const s = Math.sin(Math.PI * path / w[0]) ** 2; for (let k = 0; k < 3; k++) c[k] += s * w[k + 1]; }
    const [X, Y, Z] = [c[0] / sum[0] * .9505, c[1] / sum[1], c[2] / sum[2] * 1.089]; let r = 3.2406 * X - 1.5372 * Y - .4986 * Z, q = -.9689 * X + 1.8758 * Y + .0415 * Z, b = .0557 * X - .204 * Y + 1.057 * Z; const lo = Math.min(0, r, q, b) * .82, d = Y - lo; const fix = v => Math.max(0, d > 0 ? Y + (v - Y) * Math.min(1, Y / d) : v); r = fix(r); q = fix(q); b = fix(b); out.set([r, q, b, Y], i * 4); }
  const t = new T.DataTexture(out, n, 1, T.RGBAFormat, T.FloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t;
}

export const NOISE = `float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}`;

// the room: black, with one huge sheet of soft light behind the visitor, tall windows burning through it, and a slimmer one on each side
export const ROOM = `uniform float uTime;
float pane(vec2 q,vec2 c,vec2 h,vec2 n,float s){vec2 p=(q-c)/h;vec2 a=abs(p);float o=smoothstep(1.+s,1.-s,a.x)*smoothstep(1.+s,1.-s,a.y);vec2 g=abs(fract((p*.5+.5)*n)-.5)*2.;vec2 w=vec2(.86,.9);return o*smoothstep(w.x+s*n.x*.5,w.x-s*n.x*.5,g.x)*smoothstep(w.y+s*n.y*.5,w.y-s*n.y*.5,g.y);}
vec3 outside(vec2 q){float t=fb(q*vec2(3.1,2.2)+vec2(uTime*.02,0.)),g=smoothstep(.12,-.75,q.y+(t-.5)*1.1);return mix(vec3(2.6,2.75,2.95)*(1.+.22*q.y),vec3(1.35,1.5,1.3)*(.6+.9*t),g);}
vec3 room(vec3 d,float s){vec3 c=mix(vec3(.020,.018,.022),vec3(.05,.06,.085),smoothstep(-.7,.55,d.y));
if(d.y>.12){vec2 q=d.xz/d.y;c+=vec3(.92,1.02,1.2)*smoothstep(1.7,.2,length(q-vec2(.1,.35)))*1.5*smoothstep(.12,.4,d.y);}
if(d.z>.02){vec2 q=d.xy/d.z;vec2 sh=abs(q-vec2(-.05,.12))/vec2(2.5,1.9);float sb=smoothstep(1.3,.3,length(sh));c+=mix(vec3(.95,1.02,1.16),vec3(1.12,1.04,.92),smoothstep(-.9,.9,q.x))*sb*2.1*smoothstep(.02,.25,d.z);float w=0.;for(int i=-1;i<2;i++)w+=pane(q,vec2(float(i)*1.12-.1,.42),vec2(.42,.98),vec2(2.,4.),s);c=mix(c,outside(q),clamp(w,0.,1.)*smoothstep(.02,.2,d.z));}
if(d.x>.05){vec2 q=vec2(-d.z,d.y)/d.x;c=mix(c,outside(q*.8+3.),pane(q,vec2(.05,.3),vec2(.5,.75),vec2(2.,3.),s)*.85*smoothstep(.05,.3,d.x));}
if(d.x<-.1){vec2 q=vec2(-d.z,d.y)/-d.x;c=mix(c,outside(q+9.),pane(q,vec2(-.3,.35),vec2(.3,.7),vec2(1.,3.),s)*.55*smoothstep(.1,.4,-d.x));}
return c;}`;

// a film as the camera sees it: what it reflects, tinted by how thick it is there, and how much of the wall it hides
export const FILM = `uniform sampler2D uLut;uniform float uGain,uHue;
vec3 toS(vec3 c){c=max(c,0.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
vec4 film(vec3 N,vec3 V,float nm,float soft){float c=clamp(abs(dot(N,V)),0.,1.);if(dot(N,V)<0.)N=-N;float ct=sqrt(1.-(1.-c*c)/1.77);vec4 I=texture2D(uLut,vec2(2.66*nm*ct/4200.,.5));float R=.021+.979*pow(1.-c,5.);float Y=4.*R*I.a*uGain;Y=Y/(1.+Y*.12);vec3 e=room(reflect(-V,N),soft);float l=dot(e,vec3(.3,.6,.1));vec3 hue=mix(vec3(1.),pow(I.rgb/max(I.a,.05),vec3(1.22)),uHue);vec3 o=toS(hue*e/(1.+l*.5)*1.04);float g=smoothstep(.35,2.3,l);float a=(1.-exp(-Y*3.4))*(.74+.25*g);o=min(o,vec3(1.));return vec4(o*a,a*mix(.96,.86,g));}
vec4 over(vec4 a,vec4 b){return a+b*(1.-a.a);}`;
// liquid that gathers where a film meets a wire or another film: a thin glassy thread
export const THREAD = `vec4 thread(float x,vec3 e){float a=clamp(1.-x*x,0.,1.);float h=exp(-pow((x+.32)*5.4,2.));return vec4(vec3(.16,.21,.29)*a*.5*(.65+.35*abs(x))+vec3(.86,.93,1.)*h*.62*a,a*(.5+.3*h));}`;

// solid things in the same light
export function solid(u, extra = '', head = '') { return new T.ShaderMaterial({ uniforms: u, vertexColors: true, vertexShader: 'attribute vec3 aM;varying vec3 vC,vN,vW,vM;varying vec2 vUv;void main(){vC=color;vM=aM;vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `varying vec3 vC,vN,vW,vM;varying vec2 vUv;${NOISE}${ROOM}${FILM}${head}
void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);vec3 c=vC;float ro=vM.x,me=vM.y;${extra}
float w=clamp(dot(N,normalize(vec3(-.25,.55,.8)))*.6+.4,0.,1.),up=N.y*.5+.5;vec3 E=mix(vec3(.10,.09,.12),vec3(.22,.26,.34),up)*.75+vec3(1.30,1.22,1.10)*w*w*1.2;float nv=clamp(dot(N,V),0.,1.),F=mix(.04,1.,pow(1.-nv,5.))*(1.-ro*.8);vec3 S=room(reflect(-V,N),.06+ro*.7);vec3 o=c*E*(1.-me)+S*mix(vec3(F),c*(.55+.45*F),me)+c*vM.z;o=o/(1.+o*.22)*1.1;gl_FragColor=vec4(toS(o),1.);}` }); }
