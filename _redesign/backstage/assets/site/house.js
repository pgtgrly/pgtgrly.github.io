/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The theatre: lights, lens and the empty stage. The kit's lens does the work; this one adds a way for the page's front to leave the camera exactly as white as the web page it pretends to be.
import * as T from './kit/three.min.js';
import { Look } from './kit/look.js';
const swap = (m, list) => {
  for (const [x, y] of list) m.fragmentShader = m.fragmentShader.replace(x, y);
};
export class House extends Look {
  constructor(canvas, o) {
    super(canvas, o); // alpha 0 means "leave this alone"
    const gl = this.r.getContext(),
      info = gl.getExtension('WEBGL_debug_renderer_info');
    const low = document.documentElement.hasAttribute('data-low-power');
    const soft =
      !o.fine &&
      (low ||
        /swiftshader|llvmpipe|software|basic render/i.test(
          gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
        ));
    this.soft = soft;
    this.samples = soft ? 0 : this.compact ? 2 : 4;
    if (soft && !o.pinned) this.pixels = Math.min(this.pixels ?? Infinity, low ? 410000 : 580000);
    const depth = soft && low ? 512 : soft || this.compact ? 1024 : 2048;
    swap(this.mAir, [
      ['vec3 c=texture2D(tC,vUv).rgb,w=', 'vec4 C0=texture2D(tC,vUv);vec3 c=C0.rgb,w='],
      ['gl_FragColor=vec4(c,1.);', 'gl_FragColor=vec4(C0.a>.004?mix(C0.rgb,c,C0.a):C0.rgb,C0.a);'],
    ]);
    swap(this.mFinal, [
      ['q*e*.0045', 'q*e*.0012'],
      [
        'gl_FragColor=vec4(c,1.);',
        'vec4 C0=texture2D(tC,vUv);vec3 k=clamp(C0.rgb,0.,1.);k=mix(k*12.92,1.055*pow(max(k,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,k));gl_FragColor=vec4(C0.a>.004?mix(k,c,C0.a):k,1.);',
      ],
    ]);
    const s = (this.scene = new T.Scene()),
      l = this.lens;
    Object.assign(l, {
      grain: 0.022,
      vignette: 0.9,
      sat: 1.04,
      ao: [0.42, 1.15, 60],
      blur: 0,
      glow: 1.1,
      fog: [0.05, 0.032, 0.02, 0],
      exposure: 1,
    });
    this.r.setClearColor(0x000000, 1);
    s.background = null;
    this.front = new T.DirectionalLight('#fff6ea', 2.2);
    this.front.castShadow = true;
    this.key = new T.SpotLight('#ffc994', 900, 0, 0.62, 0.55, 2);
    this.key.castShadow = true;
    this.fill = new T.HemisphereLight('#ffd9ad', '#5a3216', 0.32);
    this.rim = new T.SpotLight('#8fb4ff', 260, 0, 0.7, 0.8, 2);
    for (const [q, n] of [
      [this.front, depth],
      [this.key, depth],
    ]) {
      q.shadow.mapSize.set(n, n);
      q.shadow.bias = -0.0004;
      q.shadow.normalBias = 0.025;
      q.shadow.radius = 3.5;
    }
    s.add(this.front, this.front.target, this.key, this.key.target, this.fill, this.rim, this.rim.target);
    s.environment = this.room();
    s.environmentIntensity = 0.5;
  }
  // a dark room with a few lamps in it, for polished things to reflect
  room() {
    const s = new T.Scene(),
      b = (c, w, h, d, x, y, z, k = 1) => {
        const m = new T.Mesh(
          new T.BoxGeometry(w, h, d),
          new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }),
        );
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        s.add(m);
      };
    const wall = new T.Mesh(
      new T.BoxGeometry(40, 24, 40),
      new T.MeshBasicMaterial({ color: '#2a1a0f', side: T.BackSide }),
    );
    s.add(wall);
    b('#ffcf9a', 7, 5, 0.1, -11, 9, 12, 9);
    b('#ffe2c0', 4, 3, 0.1, 13, 7, 9, 7);
    b('#9fc0ff', 9, 4, 0.1, 4, 10, -15, 2.2);
    b('#ff9c4a', 2, 2, 0.1, -14, 1, -8, 6);
    b('#6b3d1c', 40, 0.1, 40, 0, -9, 0, 1);
    const p = new T.PMREMGenerator(this.r),
      e = p.fromScene(s, 0.03, 0.1, 100).texture;
    // Only the finished environment map remains in the theatre.
    p.dispose();
    for (const o of s.children) {
      o.geometry.dispose();
      o.material.dispose();
    }
    return e;
  }
  shade(box) {
    const c = this.front.shadow.camera;
    Object.assign(c, box);
    c.updateProjectionMatrix();
  }
}
