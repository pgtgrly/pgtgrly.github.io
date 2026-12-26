/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The window, and the light it throws into the hall. It is worked out again only when something in it has changed.
import * as T from '../kit/three.min.js';
import { at } from '../kit/geo.js';
import { w } from '../world.js';
import { Sheet } from './sheet.js';
import { SIEVE, WINDOW, PLACE } from './shaders.js';

// `figures` is filled in later: whoever walks about in the window colours its light too
export function glaze(car) {
  const { pl, look, light, scene } = w,
    sheet = new Sheet(car),
    own = {
      uWR: light.u.uWR,
      uWx: light.u.uWx,
      uT: light.u.uT,
      uBird: { value: new T.Vector4(-20, 3, 0, 0) },
      uPack: { value: 0 },
    },
    uniforms = (w.glassy = {
      ...light.u,
      ...own,
      uHot: { value: -1 }, // the pane under the pointer
      uField: { value: new T.Vector4() },
      uRead: { value: new T.Vector2() },
    }),
    sieve = look.mat(SIEVE, { ...own, ...sheet.uniforms }),
    pane = new T.Mesh(
      at(new T.PlaneGeometry(pl.W, pl.H), 0, pl.sill + pl.H / 2, 0.02),
      new T.ShaderMaterial({
        vertexShader: PLACE,
        fragmentShader: WINDOW,
        uniforms: { ...uniforms, ...sheet.uniforms },
      }),
    );
  pane.frustumCulled = false;
  scene.add(pane);
  let snow = 0;
  return {
    sheet,
    pane,
    figures: null,
    birds: own.uBird.value,
    snowed: own.uPack,
    // the glass as seen from the floor. The figures are laid over it, and the blurred copies are made only after that
    shine() {
      const moving = w.rain || w.snow || w.pack !== snow || own.uBird.value.w;
      if (!sheet.stale && !moving && !this.figures.stale) return;
      snow = w.pack;
      sheet.stale = this.figures.stale = false;
      light.win.texture.generateMipmaps = false;
      look.blit(sieve, light.win);
      light.win.texture.generateMipmaps = true;
      this.figures.shine(look.r, light.win);
    },
  };
}
