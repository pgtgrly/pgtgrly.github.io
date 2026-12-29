/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The tube and the box it sits in. The beam is drawn as energy: every short piece of its path adds light in proportion to how long the beam
// spent there. That light sinks into a coat of phosphor, which glows, fades, and lights the glass, the bezel, the paint and the knobs.
import * as T from './kit/three.min.js';
import { Look } from './kit/look.js';
import { build } from './front.js';
import { paint } from './paint.js';
import { coat, gun } from './phosphor.js';

export const HUE = [0.055, 0.36, 1];
export class Tube {
  constructor(canvas, { still, soft, spare, phone, N }) {
    const look = (this.look = new Look(canvas, { still })),
      scene = (this.scene = new T.Scene());
    Object.assign(look.lens, {
      blur: 1.6,
      exposure: 1.15,
      grain: 0.035,
      vignette: 0.55,
      ao: [0.9, 1, 90],
      sat: 1.04,
      glow: 0.8,
      low: [0.98, 1, 1.04],
    });
    this.cam = new T.PerspectiveCamera(24, 1, 2, 120);
    this.N = N;
    this.phone = phone;
    if (spare) {
      // The beam and the two phosphor layers use the same pixel budget
      // as the final glass. The type itself stays at panel resolution.
      look.pixels = still ? 790000 : 580000;
      look.samples = 0;
      if (soft) look.scale = 0.7;
    } else if (soft && !still) {
      look.scale = 0.6;
      look.samples = 2;
    } else look.samples = 4;
    look.sky({
      extra:
        'float w1=smoothstep(.16,.10,abs(d.x+.62))*smoothstep(.30,.22,abs(d.y-.45)),w2=smoothstep(.05,.03,abs(d.x-.75))*smoothstep(.5,.4,abs(d.y-.2));c=vec3(.006,.008,.012)+vec3(.22,.28,.38)*w1*step(0.,d.z)+vec3(.10,.12,.16)*w2*step(0.,d.z)+vec3(.035,.045,.062)*smoothstep(-.5,1.,d.z)+vec3(.02,.03,.045)*smoothstep(-.2,1.,d.y);',
    });
    scene.environment = look.envFor('lab');
    scene.environmentIntensity = 1;
    const u = (this.u = {
      uPh: { value: null },
      uTube: { value: new T.Vector3(7, 6, 1.3) },
      uLod: { value: 6 },
      uHue: { value: new T.Vector3(...HUE) },
      uGain: { value: 1 },
      uTime: { value: 0 },
      uLamp: { value: 0 },
    });
    // what the tube throws on everything near it: a dozen soft patches of its own picture, and a blurred mirror image in anything shiny
    this.lit = `uniform sampler2D uPh;uniform vec3 uTube,uHue;uniform float uLod,uGain,uLamp;vec3 thrown(vec3 W,vec3 n,vec3 c,float rough,float shine){float s=0.;for(int j=0;j<3;j++)for(int i=0;i<4;i++){vec2 u=(vec2(float(i),float(j))+.5)/vec2(4.,3.);vec3 d=vec3((u*2.-1.)*uTube.xy,.55)-W;float r2=dot(d,d)+.35;vec3 l=d/sqrt(r2);vec2 e=textureLod(uPh,u,uLod-1.).rg;s+=(e.r+e.g)*(max(dot(n,l),0.)+.05)/r2;}
vec3 g=c*uHue*s*uTube.x*uTube.y*1.15*uGain;vec3 I=normalize(W-cameraPosition),R=reflect(I,n);float rl=length(R.xy)+1e-4,k=smoothstep(.75,-.35,R.z)*step(.001,rl);vec2 q=W.xy+R.xy/rl*clamp(1.4*(1.+R.z),.25,3.5);vec2 u=q/uTube.xy*.5+.5;vec2 o=max(abs(q)-uTube.xy,0.);vec2 e=textureLod(uPh,clamp(u,.02,.98),mix(2.5,uLod-1.,rough)).rg;float F=mix(.05,1.,pow(1.-max(dot(-I,n),0.),5.));g+=uHue*(e.r+e.g)*k*(F+.12)*shine*exp(-dot(o,o)*.9)*uGain;return g;}`;
    paint(this);
    // the coat of phosphor
    const RT = () =>
      new T.WebGLRenderTarget(16, 16, {
        type: T.HalfFloatType,
        format: T.RGFormat,
        depthBuffer: false,
        minFilter: T.LinearMipmapLinearFilter,
        magFilter: T.LinearFilter,
        generateMipmaps: true,
      });
    this.a = RT();
    this.b = RT();
    this.fade = look.mat(
      'uniform sampler2D t;uniform vec2 k;void main(){vec2 c=texture2D(t,vUv).rg*k;gl_FragColor=vec4(max(c-1e-5,0.),0.,1.);}',
      { t: { value: null }, k: { value: new T.Vector2() } },
    );
    this.data = new Float32Array(N * 3);
    const buf = (this.buf = new T.InstancedInterleavedBuffer(this.data, 3, 1));
    buf.setUsage(35040);
    const g = new T.InstancedBufferGeometry();
    g.setAttribute(
      'position',
      new T.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3),
    );
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('a', new T.InterleavedBufferAttribute(buf, 3, 0));
    g.setAttribute('b', new T.InterleavedBufferAttribute(buf, 3, 3));
    g.instanceCount = N - 1;
    const beam = gun(u, g);
    this.mBeam = beam.material;
    this.beamS = new T.Scene();
    this.beamS.add(beam);
    this.screen = coat(u);
    scene.add(this.screen);
    this.box = new T.Group();
    scene.add(this.box);
  }
  // the front of the box, for this shape of window
  build(L) {
    build(this, L);
  }
  size(w, h, dpr) {
    const { look, cam } = this;
    look.size(w, h, dpr);
    cam.aspect = w / h;
    const k = look.H / this.VH;
    const W = Math.min(2048, Math.round(this.TW * 2 * k)),
      H = Math.min(2048, Math.round(this.TH * 2 * k));
    this.a.setSize(W, H);
    this.b.setSize(W, H);
    this.u.uLod.value = Math.log2(Math.max(W, H)) - 1.2;
    this.W = w;
    this.H = h;
  }
  aim(x, y, close = 1) {
    const d = (this.VH / 2 / Math.tan((12 * Math.PI) / 180)) * close;
    this.cam.position.set(x, y, d);
    this.cam.lookAt(this.lookX || 0, this.lookY || 0, 0);
    this.cam.updateProjectionMatrix();
    this.cam.updateMatrixWorld();
    this.d = d;
  }
  // one moment of the beam: fade what glows, then add this frame's light
  expose(loop, { sigma, fast, slow, tail, dt, power = 1 }) {
    const { look } = this,
      r = look.r,
      d = this.data;
    for (let i = 0, j = 0; i < loop.n; i++) {
      d[j++] = loop.fx[i];
      d[j++] = loop.fy[i];
      d[j++] = loop.z[i];
    }
    this.buf.needsUpdate = true;
    const k1 = Math.exp(-dt / fast),
      k2 = Math.exp(-dt / slow);
    this.fade.uniforms.t.value = this.a.texture;
    this.fade.uniforms.k.value.set(k1, k2);
    look.blit(this.fade, this.b);
    this.mBeam.uniforms.s.value = sigma;
    this.mBeam.uniforms.e.value.set((1 - k1) * power, (1 - k2) * tail * power);
    r.setRenderTarget(this.b);
    r.render(this.beamS, look.qc);
    [this.a, this.b] = [this.b, this.a];
    this.u.uPh.value = this.a.texture;
  }
  draw(t) {
    this.look.lens.focus = this.d - 0.1;
    this.look.time = t;
    this.u.uTime.value = t;
    this.scene.updateMatrixWorld();
    this.look.render(this.scene, this.cam);
  }
}
