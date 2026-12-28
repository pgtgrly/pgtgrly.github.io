/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The live cutting: every picture, all the forms on a side are engraved afresh, so they can move and the light on them can too.
import { gl, Mesh, M4 } from './gl.js';

const HALO = [0, 0, 0, 1];
const LINE = [1, 0, 0, 1];
const NONE = new Float32Array(6);

export class Side {
  // shared by all sides: draws forms with a paper gap round them, an outline, and then the lines
  constructor(cx) {
    this.cx = cx;
    this.forms = [];
    this.meshes = [];
  }
  mesh(p, moving) {
    const m = new Mesh(p, moving);
    this.meshes.push(m);
    return m;
  }
  put(form) {
    this.forms.push({ halo: 3.4, line: 1.15, m: M4.one(), skin: 0, ...form });
    return this.forms.at(-1);
  }
  draw(R, common) {
    const { skin } = this.cx.cut;
    // The counting wheels take their impressions from the same die as the medal.
    const stamp = this.coin?.next;
    skin.use(common, {
      uR: R,
      uTile: stamp ?? this.cx.tiles,
      uCols: this.cx.cols,
      uStamp: stamp ? (this.coin.style || 4) * this.coin.patina : 0,
    });

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.frontFace(gl.CW);
    for (const f of this.forms) {
      if (f.off) continue;
      skin.set({ uM: f.m, uSkin: f.skin, uDim: 1, uFace: f.face || NONE });
      if (f.both) gl.disable(gl.CULL_FACE);
      else {
        gl.cullFace(gl.FRONT);
        if (f.halo) {
          skin.set({ uGrow: f.halo, uFlat: HALO });
          f.mesh.draw();
        }
        if (f.line) {
          skin.set({ uGrow: f.line, uFlat: f.ink || LINE });
          f.mesh.draw();
        }
        gl.cullFace(gl.BACK);
      }
      skin.set({ uGrow: 0, uFlat: [0, 0, 0, 0] });
      f.mesh.draw();
      if (f.both) gl.enable(gl.CULL_FACE);
    }
    gl.disable(gl.CULL_FACE);
    gl.frontFace(gl.CCW);
  }
  step() {}
  // Many forms can be impressions of the same copper. Release it once on a new layout.
  free() {
    for (const mesh of this.meshes) mesh.free();
    this.meshes.length = 0;
  }
}
