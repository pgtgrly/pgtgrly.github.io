/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The white room: paper lit from the upper left, one lamp with a shadow, a camera and a lens.
import * as T from './kit/three.min.js';
import { mix, clamp, smooth as ease } from './kit/shape.js';
import { Look, GLSL } from './kit/look.js';
import { STUDIO, Sweep } from './finish.js';

const deg = Math.PI / 180,
  COARSEST = 0.42;

// cool where the light arrives, warmer where it leaves
const paper = () => {
  const m = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      depthWrite: false,
      depthTest: false,
      vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,.9999,1.);}',
      fragmentShader:
        'varying vec2 v;void main(){vec2 q=v*.5;float k=length((q-vec2(-.20,.16))*vec2(.95,1.15));vec3 c=mix(vec3(1.16,1.175,1.20),vec3(.60,.605,.63),smoothstep(.0,.95,k));c*=mix(vec3(.985,1.,1.03),vec3(1.05,1.,.93),smoothstep(-.6,.7,q.x*.8-q.y));gl_FragColor=vec4(c,1.);}',
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = -20;
  return m;
};
// photographs keep their whites: straight up to there, then a soft shoulder
const PRINT = `uniform sampler2D tC,tB,tA,tG,tR;uniform vec4 uGrade,uTone,uLens;uniform float uTime,uFlash,uAspect;uniform vec2 uPx;void main(){vec2 q=vUv-.5;vec4 b=texture2D(tB,vUv);vec3 c=mix(texture2D(tC,vUv).rgb,b.rgb,b.a)*uLens.w;c+=texture2D(tG,vUv).rgb*.05*uTone.y;vec3 h=.66+.34*(1.-exp(-(c-.66)*2.1));c=mix(c,h,step(.66,c));float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uTone.x);c=mix(c,mix(vec3(1.,.18,.02),vec3(1.),smoothstep(.35,.9,uFlash)),uFlash);c=pow(max(c,0.),vec3(1./2.2));c+=(h21(gl_FragCoord.xy+fract(uTime)*917.)-.5)*uGrade.x;gl_FragColor=vec4(c,1.);}`;

export class Stage {
  /** keep: tests want to read the picture back. */
  constructor(canvas, { still, keep }) {
    const look = new Look(canvas, { still }),
      { r: gl } = look,
      card = gl.getContext().getExtension('WEBGL_debug_renderer_info');
    this.canvas = canvas;
    this.look = look;
    this.scene = new T.Scene();
    this.cam = new T.PerspectiveCamera(20, 1.6, 5, 3000);
    this.soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getContext().getParameter(card ? card.UNMASKED_RENDERER_WEBGL : 7937),
    );
    if (keep) gl.preserve = true;
    look.sky({ head: STUDIO, extra: 'c=studio(d,.05);' });
    this.scene.environment = look.envFor('studio');
    this.scene.environmentIntensity = 0.88;
    this.sweep = new Sweep(gl);
    const back = paper(),
      key = new T.DirectionalLight(new T.Color(1, 0.985, 0.96), 1.9);
    key.castShadow = true;
    const side = innerWidth < 800 || this.soft ? 1024 : 2048;
    key.shadow.mapSize.set(side, side);
    key.shadow.radius = 3.2;
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.03;
    this.key = key;
    this.scene.add(back, this.sweep.mesh, key, key.target);
    this.unshadowed = [back, this.sweep.mesh]; // the paper takes shadows, and doesn't throw any
    look.mFinal = look.mat(GLSL.NOISE + PRINT, look.U);
    Object.assign(look.lens, { exposure: 1, grain: 0.01, glow: 0.25, sat: 1.06, vignette: 0 });
    gl.shadowMap.autoUpdate = false;
    this.tmp = new T.Vector3();
  }
  size() {
    const { canvas, look, cam } = this;
    this.vw = canvas.clientWidth || innerWidth;
    this.vh = canvas.clientHeight || innerHeight;
    this.tall = this.vw / this.vh < 0.9;
    this.stacked = matchMedia('(max-width: 52rem), (max-height: 46rem), (max-aspect-ratio: 9/10)').matches;
    this.dpr = Math.min(devicePixelRatio || 1, this.tall ? 2 : 1.75);
    look.size(this.vw, this.vh, this.dpr);
    this.sweep.size(look.W, look.H);
    cam.aspect = this.vw / this.vh;
    cam.updateProjectionMatrix();
  }
  /** The picture gets coarser when it comes too slowly. Says whether it could. */
  coarser() {
    const { look, sweep, vw, vh, dpr } = this;
    if (look.scale <= COARSEST) return false;
    look.scale = Math.max(COARSEST, look.scale * 0.8);
    if (look.scale < 0.7) look.samples = 2;
    look.size(vw, vh, dpr);
    // The reflection follows the capped render size, even after the
    // frame rate drops on a high-density or external display.
    sweep.size(look.W, look.H);
    return true;
  }
  /** Points the camera. P: a pose, turned: how the watch is turned. */
  aim(P, turned) {
    const { cam, tmp, vw, vh } = this,
      aspect = vw / vh;
    cam.fov = P.v;
    const half = Math.tan((cam.fov * deg) / 2),
      dist = Math.max(P.w / aspect, P.h) / 2 / half,
      H = dist * half * 2;
    tmp.set(...P.t).applyQuaternion(turned);
    cam.position.set(tmp.x - P.x * H * aspect, tmp.y - P.y * H, tmp.z + dist);
    cam.quaternion.identity();
    cam.near = Math.max(1, dist * 0.2);
    cam.far = dist * 6;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    Object.assign(this, { H, dist, half, aspect }); // H: how many millimetres high the picture is
  }
  /** The lamp and its shadow follow the picture. near: 0 to 1, a part is being held up. since: seconds since the bang. */
  light(P, near, since) {
    const { key, cam, tmp, dist, H, aspect, look } = this,
      R = Math.max(P.w, P.h * 1.2) * 0.62 + 6,
      box = key.shadow.camera;
    key.target.position.copy(cam.position).add(tmp.set(P.x * H * aspect, P.y * H, -dist));
    tmp.set(-0.55, 0.95, 1.05).normalize();
    key.position.copy(key.target.position).addScaledVector(tmp, R * 2.4);
    box.left = box.bottom = -R;
    box.right = box.top = R;
    box.near = R * 0.4;
    box.far = R * 5;
    box.updateProjectionMatrix();
    key.target.updateMatrixWorld();
    this.R = R;
    Object.assign(look.lens, {
      focus: mix(dist * P.fo, dist * 0.5, near),
      blur: mix(P.blur * 2.1, 1.7, near),
      ao: [mix(1.6, 7, clamp(P.w / 180)), 1.25, dist * 5],
      haze: since < 1 ? Math.max(0, 1 - since * 2.2) ** 1.5 : 0,
    });
  }
  /** before: things that are lit but throw no light on the paper are put in just before the picture is taken. */
  draw(P, near, time, before) {
    const { look, sweep, scene, cam, key } = this,
      paperly = 1 - ease(0, 1, near) * 0.7;
    look.time = time;
    look.r.shadowMap.needsUpdate = true;
    sweep.update(
      scene,
      cam,
      this.unshadowed,
      key.target.position,
      P.al * deg,
      P.gh,
      this.R,
      P.gk * paperly,
      look.scale > 0.6 ? P.gr * paperly : 0,
    );
    before();
    look.render(scene, cam);
  }
  /** Where a place in the world is on the window, in pixels. */
  onWindow(v) {
    v.project(this.cam);
    return [(v.x * 0.5 + 0.5) * this.vw, (0.5 - v.y * 0.5) * this.vh];
  }
}
