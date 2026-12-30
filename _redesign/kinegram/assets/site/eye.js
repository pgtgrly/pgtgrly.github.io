/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What an eye keeps. A still pose needs only its own picture. A moving
// disc leaves a little of the last exposure behind if the light smears.
import * as T from './kit/three.min.js';

export class Eye {
  constructor(look, still) {
    this.look = look;
    this.keep = 1;
    if (still) return;
    // Mix each new exposure directly into the last one. The finished,
    // tone-mapped colours need one ordinary colour target. The renderer
    // leaves it intact between frames, so no second copy is needed.
    const pass = look.mFinal;
    this.exposure = { value: 1 };
    pass.uniforms.uExposureFraction = this.exposure;
    pass.fragmentShader =
      '#define main exposeDisc\n' +
      pass.fragmentShader +
      '\n#undef main\nuniform float uExposureFraction;\nvoid main(){exposeDisc(); gl_FragColor.a=uExposureFraction;}';
    pass.transparent = true;
    this.show = look.mat(
      'uniform sampler2D tPhoto;void main(){gl_FragColor=vec4(texture2D(tPhoto,vUv).rgb,1.);}',
      { tPhoto: { value: null } },
    );
    this.blit = look.blit.bind(look);
    look.blit = (mat, to) => this.blit(mat, mat === pass && !to ? this.photo : to);
  }
  size() {
    if (!this.show) return;
    const { W, H } = this.look;
    if (this.photo?.width === W && this.photo.height === H) return;
    if (this.photo) this.photo.setSize(W, H);
    else this.photo = new T.WebGLRenderTarget(W, H, { depthBuffer: false });
    this.fresh = true;
  }
  draw(scene, cam) {
    if (!this.show) return this.look.render(scene, cam);
    if (!this.photo || window.loading?.busy) return; // the first exposure is for the first picture that somebody sees
    this.exposure.value = this.fresh ? 1 : this.keep;
    this.fresh = false;
    this.look.render(scene, cam);
    this.show.uniforms.tPhoto.value = this.photo.texture;
    this.blit(this.show, null);
  }
}
