/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is between the eye and the stone: the shaft of sun with dust in it, the water and what it mirrors, the sky, rain.
import * as T from './kit/three.min.js';
import { rng, mix, TAU } from './kit/shape.js';
import { S, LIGHT } from './stone.js';
const VLIGHT = LIGHT.replace(/\/\*q2\*\/[^]*?\/\*q2\*\//, '').replaceAll('gl_FragCoord.xy', 'vec2(0.)');
import { POOL, XM } from './court.js';
const u = (value) => ({ value });
/* the leaves overhead as the sun sees them: one big ragged hole, and small ones round it */
export function canopy() {
  const c = document.createElement('canvas'),
    n = (c.width = c.height = 512),
    x = c.getContext('2d'),
    R = rng(7);
  x.fillStyle = '#000';
  x.fillRect(0, 0, n, n);
  x.fillStyle = '#fff';
  x.beginPath();
  for (let i = 0; i <= 60; i++) {
    const a = (i / 60) * TAU,
      r = 118 + 22 * Math.sin(a * 3 + 1) + 12 * Math.sin(a * 7);
    x.lineTo(256 + Math.cos(a) * r * 1.15, 256 + Math.sin(a) * r * 0.92);
  }
  x.fill();
  for (let i = 0; i < 90; i++) {
    const a = R() * TAU,
      d = 150 + R() * 85;
    x.beginPath();
    x.ellipse(256 + Math.cos(a) * d, 256 + Math.sin(a) * d, 3 + R() * 13, 2 + R() * 8, R() * 3, 0, TAU);
    x.fill();
  }
  const leaf = (px, py, l, w, a) => {
    x.save();
    x.translate(px, py);
    x.rotate(a);
    x.beginPath();
    x.moveTo(0, 0);
    x.quadraticCurveTo(l * 0.5, -w, l, 0);
    x.quadraticCurveTo(l * 0.5, w, 0, 0);
    x.fill();
    x.restore();
  };
  x.fillStyle = '#000';
  for (let i = 0; i < 80; i++) {
    const a = R() * TAU,
      r = 104 + R() * 44;
    leaf(
      256 + Math.cos(a) * r * 1.2,
      256 + Math.sin(a) * r,
      34 + R() * 46,
      7 + R() * 9,
      a + Math.PI + (R() - 0.5) * 2.2,
    );
  }
  for (let k = 0; k < 3; k++) {
    const a = [0.5, 2.5, 4.4][k];
    for (let j = 0; j < 9; j++)
      for (const s of [-1, 1]) {
        const d = 150 - j * 11;
        leaf(256 + Math.cos(a) * d, 256 + Math.sin(a) * d, 34 - j, 5, a + Math.PI + s * 0.8);
      }
  }
  const t = new T.CanvasTexture(c);
  t.generateMipmaps = true;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.wrapS = t.wrapT = T.ClampToEdgeWrapping;
  return t;
}
const FULL = 'varying vec2 vU;void main(){vU=position.xy;gl_Position=vec4(position.xy,.9999,1.);}',
  RAYS =
    'varying vec2 vU;uniform mat4 uInv;vec3 ray(){vec4 a=uInv*vec4(vU,1.,1.);return normalize(a.xyz/a.w-uEye);}';
export const view = {
  uInv: u(new T.Matrix4()),
  uDust: u(0.5),
  uTurn: u(0),
  uStars: u(0),
  uDay: u(1),
  uMoonD: u(new T.Vector3(0.5, 0.6, -0.6)),
  uDusk: u(0),
  uRefl: u(null),
  uRes: u(new T.Vector2(1, 1)),
  uLevel: u(0),
  uPour: u(0),
  uFallX: u(0),
};
// marched small and blurred, then laid over the picture: smooth, and cheap
export function shaft(steps) {
  const m0 = new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        defines: { N: steps },
        uniforms: { ...S, ...view },
        vertexShader: FULL,
        depthTest: false,
        depthWrite: false,
        fragmentShader: `${LIGHT.replace('uGap.y).r', 'uGap.y*.35).r')}${RAYS}uniform float uDust;void main(){vec3 d=ray();float t=26.;if(d.z<-.001)t=min(t,(.75-uEye.z)/d.z);if(d.y<-.001)t=min(t,(${POOL.toFixed(2)}-uEye.y)/d.y);t=max(t,0.);float t0=min(1.2,t),s=0.,j=ign(gl_FragCoord.xy);for(int i=0;i<N;i++){vec3 p=uEye+d*mix(t0,t,(float(i)+j)/float(N));float g=gap(p);if(g>.01)s+=g*g*(.45+1.1*smoothstep(.35,.75,vn(p*vec3(.9,.7,.9)+vec3(uT*.05,-uT*.03,uT*.02))));}s*=(t-t0)/float(N);float ph=.42+1.2*pow(max(dot(d,uSun),0.),3.);gl_FragColor=vec4(uSunC*uDust*.0115*ph*s*uLit,1.);}`,
      }),
    ),
    sc = new T.Scene(),
    rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false }),
    px = u(new T.Vector2());
  m0.frustumCulled = false;
  sc.add(m0);
  const m = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: { t: u(rt.texture), px },
      depthTest: false,
      depthWrite: false,
      transparent: true,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneFactor,
      vertexShader: 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:
        'varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){vec3 s=vec3(0.);float w=0.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){float k=exp(-float(i*i+j*j)*.32);s+=texture2D(t,u+vec2(i,j)*px*1.15).rgb*k;w+=k;}gl_FragColor=vec4(s/w,1.);}',
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 60;
  m.fit = (w, h) => {
    rt.setSize(Math.ceil(w / 4), Math.ceil(h / 4));
    px.value.set(1 / rt.width, 1 / rt.height);
  };
  m.bake = (r, cam) => {
    r.setRenderTarget(rt);
    r.render(sc, cam);
    r.setRenderTarget(null);
  };
  return m;
}
export function dust(n) {
  const R = rng(9),
    P = new Float32Array(n * 3),
    K = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    P.set([mix(-6, 6, R()), mix(-0.05, 7, R()), mix(1.4, 8.5, R())], i * 3);
    K[i] = R();
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(P, 3));
  g.setAttribute('aK', new T.BufferAttribute(K, 1));
  const m = new T.Points(
    g,
    new T.ShaderMaterial({
      uniforms: { ...S, ...view, uPx: u(1) },
      depthWrite: false,
      transparent: true,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneFactor,
      vertexShader: `${VLIGHT}attribute float aK;uniform float uPx,uDust;varying vec3 vC;void main(){vec3 p=position;p+=vec3(sin(uT*.13+aK*40.),sin(uT*.09+aK*70.)*.8,cos(uT*.11+aK*90.))*.5;vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;float z=-q.z,s=(.004+.007*aK*aK)*uPx*projectionMatrix[1][1]/z;gl_PointSize=clamp(s,1.,7.);vC=uSunC*uLit*gap(p)*(.05+.10*aK)*min(1.,s)*smoothstep(1.2,2.4,z)*(.6+.4*sin(uT*2.+aK*90.))*min(1.,uDust*2.);}`,
      fragmentShader:
        'varying vec3 vC;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vC*smoothstep(1.,.2,d),1.);}',
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 61;
  return m;
}
/* the pool: dark, with the stones standing on their heads in it */
export function pool() {
  const m = new T.Mesh(
    new T.PlaneGeometry(24, 2.35).rotateX(-Math.PI / 2).translate(0, POOL, 0.98),
    new T.ShaderMaterial({
      uniforms: { ...S, ...view },
      vertexShader:
        'varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
      fragmentShader: `${LIGHT}varying vec3 vW;uniform sampler2D uRefl;uniform vec2 uRes;uniform float uTurn,uPour;void main(){vec3 V=normalize(uEye-vW);vec2 p=vW.xz;vec2 g=vec2(0.);float e=.04;for(int i=0;i<2;i++){float k=1.6+float(i)*2.9,s=.35+float(i)*.25;vec3 q=vec3(p*k+vec2(uT*.05*k,uT*.03),uT*s);float a=vn(q);g+=vec2(vn(q+vec3(e,0.,0.))-a,vn(q+vec3(0.,e,0.))-a)/e*(i==0?.030:.022);}
for(int i=0;i<2;i++){float x=i==0?-1.29:2.56;vec2 d=p-vec2(x*.0+(i==0?${(-2.6).toFixed(2)}:1.85),.55);float l=length(d);g+=d/max(l,.05)*cos(l*26.-uT*7.)*.10*uTurn*exp(-l*1.1);}
{vec2 d=p-vec2(${XM.toFixed(3)},1.13);float l=length(d);g+=d/max(l,.05)*cos(l*34.-uT*11.)*.16*uPour*exp(-l*1.4);}
if(uRain>.01)for(int i=0;i<3;i++){vec2 q=p*(2.7+float(i)*1.1)+float(i)*7.,ic=floor(q);float r=h1(vec3(ic,float(i))),t=fract(uT*(.8+r*.5)+r*7.);vec2 d=fract(q)-.5-(vec2(h1(vec3(ic,3.)),h1(vec3(ic,5.)))-.5)*.5;float l=length(d);g+=d/max(l,.02)*sin((l-t*.45)*60.)*smoothstep(.09,.0,abs(l-t*.45))*(1.-t)*.22*uRain;}
vec3 n=normalize(vec3(-g.x,1.,-g.y));vec2 s=gl_FragCoord.xy/uRes+n.xz*vec2(.35,.55)*.5;vec3 r=texture2D(uRefl,clamp(s,.002,.998)).rgb;float F=.03+.97*pow(1.-max(dot(n,V),0.),4.);F=mix(F,1.,.18);float sn=gap(vW)*lets(vW,vec3(0.,1.,0.));vec3 deep=vec3(.010,.022,.012)*(uSky*1.2+.2)+uSunC*sn*vec3(.012,.020,.008);vec3 h=normalize(uSun+V);deep+=uSunC*sn*pow(max(dot(n,h),0.),320.)*2.;gl_FragColor=vec4(deep*(1.-F)+r*F,1.);}`,
    }),
  );
  m.frustumCulled = false;
  return m;
}
/* the sky over the walls: day, cloud, dusk, then stars going round, and Venus */
export function sky() {
  const m = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: { ...S, ...view },
      vertexShader: FULL,
      depthTest: false,
      depthWrite: false,
      fragmentShader:
        `${LIGHT}${RAYS}uniform float uStars,uTurnS,uDusk;uniform vec3 uMoonD;void main(){vec3 d=ray();float y=max(d.y,0.);vec3 c=mix(uSky*1.15,uSky*vec3(.42,.62,.95),smoothstep(.05,.9,y));float cl=smoothstep(.42,.75,fb(vec3(d.xz/(y+.25)*1.4+uT*.01,uT*.01)));c=mix(c,uSky*1.5+uSunC*.03,cl*.55*(1.-uStars));c+=uDusk*mix(vec3(1.5,.50,.16),vec3(.35,.13,.30),smoothstep(.05,.55,y))*.6;
if(uStars>.01){float a=uT*.006;vec3 ax=normalize(vec3(.25,.42,-.87));vec3 q=d*cos(a)+cross(ax,d)*sin(a)+ax*dot(ax,d)*(1.-cos(a));float mw=exp(-pow(dot(q,normalize(vec3(.62,.35,.42)))*3.2,2.));c+=uStars*vec3(.030,.034,.050)*mw*(.4+1.3*fb(q*7.))*1.2;for(int k=0;k<2;k++){float N=k==0?70.:150.;vec3 z=q*N,i=floor(z);vec3 r=vec3(h1(i),h1(i+3.),h1(i+8.));vec3 f=fract(z)-.25-.5*r;float s=pow(r.x*r.y,k==0?6.:4.);c+=uStars*mix(vec3(1.,.82,.62),vec3(.75,.86,1.),r.z)*s*smoothstep(.16,.0,length(f))*(k==0?9.:2.4)*(.8+.2*sin(uT*3.+r.z*50.));}
vec3 ve=normalize(vec3(-.36,.46,-.81));float v=max(dot(d,ve),0.);c+=uStars*vec3(1.,.95,.82)*(smoothstep(.999985,.999997,v)*14.+pow(v,60000.)*3.+pow(v,2500.)*.16);}
float az=atan(d.x,-d.z);for(int k=2;k>=0;k--){float f=float(k),h=.05+f*.055+.11*(vn(vec3(az*(5.+f*2.)+f*9.,f,1.))-.3)+.045*vn(vec3(az*(23.+f*6.),f,2.))+.020*vn(vec3(az*90.,d.y*60.,f));float m=smoothstep(.006,-.004,d.y-h);c=mix(c,mix(uLow*1.4,uSky*.85+uDusk*vec3(.30,.10,.06),.24+f*.24)*(.82+.30*fb(vec3(az*21.,d.y*26.,f))),m);}
gl_FragColor=vec4(c,1.);}`.replace('uTurnS,', ''),
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = -20;
  return m;
}
/* rain: long thin streaks that fall past the eye */
export function rain(n) {
  const R = rng(3),
    P = [],
    A = [],
    I = [];
  for (let i = 0; i < n; i++) {
    const x = mix(-9, 9, R()),
      z = mix(0.9, 9.5, R()),
      y = R() * 9,
      k = R();
    for (const [a, b] of [
      [-1, 0],
      [1, 0],
      [1, 1],
      [-1, 1],
    ]) {
      P.push(x, y, z);
      A.push(a, b, k);
    }
    const o = i * 4;
    I.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
  g.setAttribute('aA', new T.BufferAttribute(new Float32Array(A), 3));
  g.setIndex(I);
  const m = new T.Mesh(
    g,
    new T.ShaderMaterial({
      uniforms: { ...S },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneFactor,
      vertexShader: `${VLIGHT}attribute vec3 aA;varying float vA;varying vec3 vC;void main(){vec3 p=position;float v=7.5+3.*aA.z;p.y=mod(p.y-uT*v,9.)-.1;p.x+=(p.y)*.05;float l=.26+.2*aA.z;p+=vec3(.05*l,l,0.)*aA.y;vec4 q=viewMatrix*vec4(p,1.);q.x+=aA.x*.0035;vA=aA.y*(1.-aA.y)*4.;vA=.5+.5*aA.y;vC=(uSky*.35+uSunC*gap(p)*.05)*uRain*smoothstep(.6,2.,-q.z)*.35;gl_Position=projectionMatrix*q;}`,
      fragmentShader: 'varying float vA;varying vec3 vC;void main(){gl_FragColor=vec4(vC*vA,1.);}',
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 58;
  return m;
}
/* fireflies: each writes its own slow blink */
export function flies(n) {
  const R = rng(5),
    P = new Float32Array(n * 3),
    K = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    P.set([mix(-7.5, 7.5, R()), mix(0.1, 4.6, R() ** 1.4), mix(0.9, 7.5, R())], i * 3);
    K.set([R(), R()], i * 2);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(P, 3));
  g.setAttribute('aK', new T.BufferAttribute(K, 2));
  const m = new T.Points(
    g,
    new T.ShaderMaterial({
      uniforms: { ...S, uPx: u(1), uFly: u(0) },
      transparent: true,
      depthWrite: false,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneFactor,
      vertexShader: `uniform float uT,uPx,uFly;attribute vec2 aK;varying float vB;void main(){float t=uT*(.25+.2*aK.x)+aK.y*50.;vec3 p=position+vec3(sin(t*1.3)*.9+sin(t*2.9)*.2,sin(t*1.7+aK.x*9.)*.35,cos(t*1.1)*.7);float b=fract(uT*(.16+.10*aK.x)+aK.y);vB=smoothstep(0.,.10,b)*smoothstep(.46,.16,b)*uFly;vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(.075*uPx*projectionMatrix[1][1]/-q.z,3.,40.);}`,
      fragmentShader:
        'varying float vB;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.75,1.,.16)*(exp(-d*d*42.)*7.+exp(-d*d*6.)*.34*(1.-d))*vB*step(d,1.),1.);}',
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 62;
  return m;
}
