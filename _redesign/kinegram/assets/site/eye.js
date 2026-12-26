/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What an eye keeps: every picture is laid over a little of the ones before it, so a disc at the wrong speed really smears.
import * as T from './kit/three.min.js';

const none = () => ({ value: null });

export class Eye {
  constructor(look) {
    this.look = look;
    this.keep = 1; // how much of the newest picture there is in what it sees
    this.seen = [];
    this.at = 0;
    this.mix = look.mat(
      'uniform sampler2D tN,tO;uniform float uA;void main(){gl_FragColor=mix(texture2D(tO,vUv),texture2D(tN,vUv),uA);}',
      { tN: none(), tO: none(), uA: { value: 1 } },
    );
    this.show = look.mat('uniform sampler2D tN;void main(){gl_FragColor=vec4(texture2D(tN,vUv).rgb,1.);}', {
      tN: none(),
    });
    // the finished picture goes into the eye and not straight to the screen
    this.blit = look.blit.bind(look);
    look.blit = (m, to) => this.blit(m, m === look.mFinal && !to ? this.now : to);
  }
  size() {
    for (const t of [this.now, ...this.seen]) t?.dispose();
    const make = () =>
      new T.WebGLRenderTarget(this.look.W, this.look.H, { type: T.HalfFloatType, depthBuffer: false });
    this.now = make();
    this.seen = [make(), make()];
    this.fresh = true;
  }
  draw(scene, cam) {
    if (!this.now) return;
    const was = this.seen[this.at],
      next = this.seen[1 - this.at],
      u = this.mix.uniforms;
    this.look.render(scene, cam);
    u.tN.value = this.now.texture;
    u.tO.value = was.texture;
    u.uA.value = this.fresh ? 1 : this.keep; // there is nothing to remember yet
    this.fresh = false;
    this.blit(this.mix, next);
    this.at = 1 - this.at;
    this.show.uniforms.tN.value = next.texture;
    this.blit(this.show, null);
  }
}
