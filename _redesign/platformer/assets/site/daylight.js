/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Daylight: a window up to the left, and the leaves outside it.
import * as T from './kit/three.min.js';
import { rng } from './kit/shape.js';
import { V } from './kit/geo.js';

export function daylight({ look, scene, soft, D }) {
  look.sky({
    extra:
      'c=mix(vec3(.20,.205,.22),vec3(.46,.47,.5),clamp(d.z*.6+.5,0.,1.));{vec3 w=normalize(vec3(-.62,.66,.42));vec3 r=normalize(cross(vec3(0,0,1),w)),q=cross(w,r);vec2 e=vec2(dot(d,r),dot(d,q))/max(dot(d,w),.001);float k=dot(d,w)>0.?smoothstep(.62,.5,abs(e.x))*smoothstep(.75,.6,abs(e.y)):0.;k*=smoothstep(.02,.05,abs(e.x))*smoothstep(.02,.05,abs(e.y-.1));c+=vec3(3.6,3.9,4.4)*k;c+=vec3(.42,.36,.30)*smoothstep(.2,1.,dot(d,normalize(vec3(.8,-.5,.3))));}',
  });
  look.skyU.uDisc.value.set(0, 0, 0);
  look.skyU.uGlow.value.set(0, 0, 0);
  look.skyU.uCloud.value.w = 0;
  scene.environment = look.envFor('room');
  scene.environmentIntensity = 0.5;
  const leaf = document.createElement('canvas');
  leaf.width = leaf.height = 512;
  {
    const x = leaf.getContext('2d'),
      r = rng(12);
    x.fillStyle = '#fff';
    x.fillRect(0, 0, 512, 512);
    x.strokeStyle = x.fillStyle = '#000';
    const frond = (px, py, a, L, k) => {
      x.lineWidth = 3;
      for (let i = 0; i < 26; i++) {
        const t = i / 26,
          b = a + t * t * k,
          X = px + Math.cos(a + t * k * 0.4) * L * t,
          Y = py + Math.sin(a + t * k * 0.4) * L * t;
        for (const s of [-1, 1]) {
          const l = L * 0.36 * Math.sin(Math.min(1, t * 1.25 + 0.12) * 3.05) * (0.85 + r() * 0.3),
            d = b + s * (1.05 - t * 0.5);
          x.beginPath();
          x.moveTo(X, Y);
          x.quadraticCurveTo(
            X + Math.cos(d + 0.22 * s) * l * 0.5,
            Y + Math.sin(d + 0.22 * s) * l * 0.5,
            X + Math.cos(d) * l,
            Y + Math.sin(d) * l,
          );
          x.quadraticCurveTo(
            X + Math.cos(d - 0.2 * s) * l * 0.55,
            Y + Math.sin(d - 0.2 * s) * l * 0.55,
            X,
            Y,
          );
          x.fill();
        }
      }
    };
    frond(520, 470, -2.55, 380, -0.5);
    frond(530, 250, 2.75, 330, 0.5);
    frond(400, 530, -1.9, 330, 0.35);
    frond(-10, 40, 0.5, 260, 0.4);
  }
  const leafT = new T.CanvasTexture(leaf);
  leafT.wrapS = leafT.wrapT = T.RepeatWrapping;
  leafT.generateMipmaps = true;
  leafT.minFilter = T.LinearMipmapLinearFilter;
  const sun = (D.sun = new T.SpotLight('#ffeccb', 1, 0, 0.24, 0.25, 0)),
    DIR = V(-0.6, 0.52, 0.61).normalize(),
    FAR = 92;
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(soft ? 1024 : 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 2.2;
  sun.shadow.camera.near = 50;
  sun.shadow.camera.far = 140;
  sun.intensity = 5.9;
  scene.add(sun, sun.target);
  const cookie = new T.WebGLRenderTarget(384, 384, { depthBuffer: false });
  sun.map = cookie.texture;
  const cu = {
    uI: { value: new T.Matrix4() },
    uL: { value: V() },
    tLeaf: { value: leafT },
    uT: { value: 0 },
    uOff: { value: new T.Vector2() },
  };
  const cm = look.mat(
    `uniform mat4 uI;uniform vec3 uL;uniform sampler2D tLeaf;uniform float uT;uniform vec2 uOff;void main(){vec4 q=uI*vec4(vUv*2.-1.,.5,1.);vec3 d=q.xyz/q.w-uL;vec2 p=(uL-d*(uL.z/d.z)).xy+uOff;
vec2 u=mat2(.94,.34,-.34,.94)*p;u.x+=u.y*.12;vec2 c=vec2(mod(u.x+11.5,34.)-17.,mod(u.y+8.,30.)-15.);float k=1.;k*=1.-.86*smoothstep(1.25,.45,abs(c.x+4.6))-.0;k*=1.-.82*smoothstep(1.1,.35,abs(c.y-5.6));k*=mix(.16,1.,smoothstep(16.6,14.6,abs(c.x))*smoothstep(14.8,12.8,abs(c.y)));
vec2 s=vec2(sin(uT*.7+p.y*.06),cos(uT*.53+p.x*.05))*.35+vec2(sin(uT*1.9),0.)*.06;float l=textureLod(tLeaf,(p+s+vec2(7.,3.))/26.,1.7).r,l2=textureLod(tLeaf,mat2(.8,.6,-.6,.8)*(p-s*1.6)/34.+.37,3.0).r;k*=mix(.30,1.,l)*mix(.60,1.,l2);gl_FragColor=vec4(vec3(1.,.985,.95)*(.12+.88*k),1.);}`,
    cu,
  );
  D.cookie = cm;
  D.light = (x, y, t, spread) => {
    x = Math.round(x / 0.1) * 0.1;
    y = Math.round(y / 0.1) * 0.1;
    sun.target.position.set(x, y, 0);
    sun.position.copy(DIR).multiplyScalar(FAR).add(sun.target.position);
    sun.angle = Math.atan(spread / FAR);
    sun.updateMatrixWorld();
    sun.target.updateMatrixWorld();
    sun.shadow.updateMatrices(sun);
    cu.uI.value.copy(sun.shadow.camera.matrixWorld).multiply(sun.shadow.camera.projectionMatrixInverse);
    cu.uL.value.copy(sun.position);
    cu.uT.value = t;
    look.blit(cm, cookie);
  };
  D.shade = cu.uOff.value;
  scene.add(new T.HemisphereLight('#c3d8ff', '#c9b49a', 0.34));
}
