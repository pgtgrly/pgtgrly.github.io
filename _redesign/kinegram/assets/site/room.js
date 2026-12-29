/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio round the table: a sweep of coloured paper, a big soft box high on the left, a strip light on the right, a kicker behind.
import * as T from './kit/three.min.js';
import { mix } from './kit/shape.js';
import { spare } from './page.js';
import { RC } from './turntable.js';

export class Room {
  constructor(scene, look, phone) {
    this.colour = new T.Color('#ffc21f');
    this.next = new T.Color();
    scene.add(this.#paper(look));
    scene.environment = this.#lamps(look);
    scene.environmentIntensity = 0.62;
    const sun = (this.sun = new T.DirectionalLight('#fff6e8', 3.1)),
      size = spare ? 768 : phone ? 1024 : 2048;
    sun.castShadow = true;
    sun.shadow.mapSize.set(size, size);
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.025;
    sun.shadow.radius = 3.2;
    const rim = new T.DirectionalLight('#dfe9ff', 0.75);
    rim.position.set(9, 6, -8);
    scene.add(sun, sun.target, rim);
  }
  #paper(look) {
    const m = new T.Mesh(
      new T.SphereGeometry(60, 32, 24),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        uniforms: { uC: { value: this.colour }, uAt: { value: new T.Vector2(0.5, 0.62) }, uPx: look.px },
        vertexShader: 'void main(){gl_Position=(projectionMatrix*modelViewMatrix*vec4(position,1.)).xyww;}',
        fragmentShader: `uniform vec3 uC;uniform vec2 uAt,uPx;
          void main(){vec2 p=gl_FragCoord.xy*uPx-uAt;float d=length(p*vec2(1.15,1.));gl_FragColor=vec4(uC*mix(2.5,1.35,smoothstep(0.,.95,d)),1.);}`,
      }),
    );
    m.frustumCulled = false;
    m.renderOrder = -5;
    return m;
  }
  #lamps(look) {
    const s = new T.Scene(),
      paint = (c, i) =>
        new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide }),
      add = (w, h, c, i, p) => {
        const m = new T.Mesh(new T.PlaneGeometry(w, h), paint(c, i));
        m.position.set(...p);
        m.lookAt(0, 0, 0);
        s.add(m);
      };
    s.add(new T.Mesh(new T.SphereGeometry(30, 24, 16), paint('#fff3e2', 0.52)));
    add(14, 12, '#ffffff', 7, [-13, 15, 9]);
    add(3.5, 18, '#e8f1ff', 5, [18, 7, 6]);
    add(18, 4, '#fff0dc', 5, [0, 12, -20]);
    const floor = new T.Mesh(new T.CircleGeometry(28, 24), paint('#d8c3a8', 0.35));
    floor.rotation.x = Math.PI / 2;
    floor.position.y = -6;
    s.add(floor);
    const maker = new T.PMREMGenerator(look.r),
      made = maker.fromScene(s, 0.03, 0.1, 100).texture;
    maker.dispose();
    return made;
  }
  // the paper between two discs
  hang(a, b, k) {
    this.colour.set(a).lerp(this.next.set(b), k);
  }
  // far: 0 lights the disc in front, 1 the whole table
  light(far, side) {
    const { sun } = this,
      reach = mix(5.6, 17, far),
      c = sun.shadow.camera;
    sun.target.position.set(0, 0, mix(RC, 0, far));
    sun.position
      .set(-6 + side * 5, 11, 7.5)
      .multiplyScalar(2.1)
      .add(sun.target.position);
    if (c.right === reach) return;
    Object.assign(c, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 60 });
    c.updateProjectionMatrix();
  }
}
