/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last globe holds this very room, with everything that is happening in it, and so the room holds the last globe.
// The room is drawn once more from where you would stand if you were as large as the globe makes you, and shown inside the glass.
import * as T from '../kit/three.min.js';
import { smooth } from '../kit/shape.js';
import { MIRROR, ROOM, WATER } from '../glass/optics.js';
import { light } from '../glass/mini.js';
import { Tiny } from '../tiny/parts.js';
import { solid, stand } from '../room/props.js';
import { BENCH, HEART, LAST, SMALL, outOfGlobe } from '../room/plan.js';

const vertexShader =
  'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const fragmentShader = `varying vec3 vW; uniform vec3 uC, uHeart; uniform float uR, uSmall, uBend, uIn; uniform mat4 uSeen; uniform sampler2D uPic; ${ROOM}${MIRROR}
void main(){
  vec3 d = normalize(vW - cameraPosition), E = cameraPosition - uC; float b = dot(E, d), h = max(0., b * b - dot(E, E) + uR * uR);
  vec3 n = normalize(E + d * (-b - sqrt(h))); float c = -dot(n, d), k = mirror(c); float bend = mix(1., ${WATER}, uBend);
  vec3 r = refract(d, n, 1. / bend); vec3 p = n * uR; vec3 g = p - r * 2. * dot(p, r); vec3 m = -g / uR; vec3 o = refract(r, m, bend); if (dot(o, o) < .01) o = reflect(r, m);
  vec3 col = room(uC + g, normalize(o), .5) * .8;
  // where the bent ray passes the middle of the ball, and what stands there
  vec3 face = normalize(E); vec3 q = p + r * (-dot(p, face) / min(-.02, dot(r, face))); vec4 s = uSeen * vec4(q / uSmall + uHeart, 1.); vec2 uv = s.xy / s.w * .5 + .5;
  vec4 pic = texture2D(uPic, uv); float edge = step(0., uv.x) * step(uv.x, 1.) * step(0., uv.y) * step(uv.y, 1.); col = mix(col, pic.rgb, clamp(pic.a, 0., 1.) * edge);
  float rim = pow(1. - clamp(c, 0., 1.), 3.); col *= 1. - clamp(k * .8 + rim * .5, 0., 1.) * uIn; col += (room(vW, reflect(d, n), 0.) * k * .6 + room(uC + g, reflect(r, m), .4) * .012) * uIn;
  gl_FragColor = vec4(col, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export class Last {
  constructor(w, M, c = LAST) {
    this.w = w;
    this.c = new T.Vector3(c.x, c.y, c.z);
    const make = () =>
      new T.WebGLRenderTarget(8, 8, {
        type: T.HalfFloatType,
        minFilter: T.LinearFilter,
        magFilter: T.LinearFilter,
        // This is a painting inside glass, itself shaded by the main pass.
        samples: 0,
      });
    this.pics = [make(), make()];
    this.u = {
      ...light,
      uC: { value: this.c },
      uR: { value: c.r },
      uHeart: { value: new T.Vector3(...HEART) },
      uSmall: { value: SMALL },
      uBend: { value: 1 },
      uIn: { value: 1 },
      uSeen: { value: new T.Matrix4() },
      uPic: { value: null },
    };
    this.ball = new T.Mesh(
      new T.SphereGeometry(c.r, w.spare ? 36 : 72, w.spare ? 24 : 48),
      new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms: this.u }),
    );
    this.ball.position.copy(this.c);
    const m = new Tiny(8);
    stand(m, c.x, BENCH.y, c.z, c.r * 0.86, '#2e1a11');
    w.scene.add(this.ball, solid(m, M.small));
    this.cam = new T.PerspectiveCamera(20, 1, 20, 420);
    this.count = 0;
    this.ceiling = w.spare ? 512 : w.phone ? 768 : 1280;
  }
  // the square of the window that the globe fills
  square() {
    const { w } = this;
    const { cam } = w;
    const at = this.c.clone().applyMatrix4(cam.matrixWorldInverse);
    const far = -at.z;
    if (far < 1) return null;
    const tan = Math.tan((cam.fov * Math.PI) / 360);
    const half = (LAST.r * 1.16 * w.H) / 2 / (tan * Math.sqrt(Math.max(0.2, far * far - LAST.r ** 2)));
    const v = cam.view;
    const x = (0.5 + at.x / far / (2 * tan * cam.aspect)) * w.W - v.offsetX;
    const y = (0.5 - at.y / far / (2 * tan)) * w.H - v.offsetY;
    // not more of it than the screen shows, and a little round that, because the water bends the edges in
    const cut = (from, to, size) => [Math.max(from, -size * 0.12), Math.min(to, size * 1.12)];
    const [x0, x1] = cut(x - half, x + half, w.W);
    const [y0, y1] = cut(y - half, y + half, w.H);
    return x1 > x0 && y1 > y0 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
  }
  // draws the room for the glass. Far away it is small and hardly changes, so then it is not done in every frame
  draw() {
    const { w } = this;
    const s = this.square();
    if (!s) return;
    const near = Math.max(s.w, s.h);
    if (!w.still && this.count % (near > 200 ? 1 : w.soft ? 60 : w.spare ? 24 : 12)) return void this.count++;
    // At a distance, the next room down occupies only a dot. In a
    // close-up, keep the little room inside that one as well.
    const layers = near < 172 ? 1 : near < 500 || w.spare ? 2 : 3;
    for (let k = w.still || !this.count ? layers : 1; k > 0; k--) this.pass(s);
  }
  pass(s) {
    const { w, cam } = this;
    this.count++;
    const { look } = w;
    const px = (v) =>
      Math.min(
        this.ceiling,
        Math.max(80, (2 ** (Math.ceil(Math.log2((v * look.main.width) / w.W) * 4) / 4)) | 0),
      );
    this.flip = !this.flip;
    const pic = this.pics[+this.flip];
    if (pic.width !== px(s.w) || pic.height !== px(s.h)) pic.setSize(px(s.w), px(s.h));
    outOfGlobe(cam.position.copy(w.cam.position));
    cam.quaternion.copy(w.cam.quaternion);
    cam.fov = w.cam.fov;
    cam.near = Math.max(1, cam.position.distanceTo(this.u.uHeart.value) - 60);
    cam.far = cam.near + 260;
    const v = w.cam.view;
    cam.aspect = w.W / w.H;
    cam.setViewOffset(w.W, w.H, s.x + v.offsetX, s.y + v.offsetY, s.w, s.h);
    cam.updateMatrixWorld();
    const { r } = look;
    const was = [r.getClearColor(new T.Color()), r.getClearAlpha(), r.shadowMap.autoUpdate];
    r.setClearColor(0x000000, 0);
    r.shadowMap.autoUpdate = false;
    r.setRenderTarget(pic);
    r.clear();
    r.render(w.scene, cam);
    r.setRenderTarget(null);
    r.setClearColor(was[0], was[1]);
    r.shadowMap.autoUpdate = was[2];
    this.u.uPic.value = pic.texture;
    this.u.uSeen.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  }
  // the globe is where the ray goes
  hit(ray) {
    return ray.distanceSqToPoint(this.c) < LAST.r ** 2;
  }
  // k: how far somebody has gone in, 0 to 1. The water stops bending and the glass stops shining
  enter(k) {
    this.u.uBend.value = 1 - smooth(0.2, 0.9, k);
    this.u.uIn.value = 1 - smooth(0.45, 0.95, k);
  }
}
