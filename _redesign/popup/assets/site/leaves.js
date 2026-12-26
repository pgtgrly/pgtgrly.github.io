/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The leaves of the book: two that lie open, and two more while a page turns.
import * as T from './kit/three.min.js';
import { PW, PH, phone, soft, scene } from './lamp.js';
import { PI, still } from './page.js';
import { state } from './state.js';
import { join, box } from './kit/geo.js';
import { stuff } from './kit/look.js';
import { grain } from './stock.js';

/* pages */
const pageGeo = (side) => {
  const g = new T.PlaneGeometry(PW, PH, 1, 1);
  g.rotateX(-PI / 2);
  g.translate((side * PW) / 2, 0, 0);
  return g;
};
export const TS = phone ? 70 : soft && state.pin == null && !still ? 90 : 150;
export const cut = new T.MeshStandardMaterial({ color: '#efe6d2', roughness: 0.9 });
const slab = join([box(PW, 0.046, PH)]);
export const inkOn = { value: 0 };
// 1: the new print is all there is
export const wipe = { value: 1 };
const SLATS = PH / 0.55;
class Page {
  constructor() {
    this.c = document.createElement('canvas');
    this.c.width = Math.round(PW * TS);
    this.c.height = Math.round(PH * TS);
    this.x = this.c.getContext('2d');
    this.t = new T.CanvasTexture(this.c);
    this.t.colorSpace = T.SRGBColorSpace;
    this.t.anisotropy = 8;
    this.key = '';
    // what was printed before, while the one gives way to the other, slat by slat
    this.old = document.createElement('canvas');
    this.was = new T.CanvasTexture(this.old);
    this.was.colorSpace = T.SRGBColorSpace;
    this.was.anisotropy = 8;
    this.m = stuff(grain, {
      map: 'flat',
      scale: 0.45,
      vary: 0.02,
      bump: 0.28,
      head: 'uniform sampler2D uPrint,uWas;uniform float uInk,uHalf,uWipe;',
      extra:
        'vec3 pc=texture2D(uPrint,vT).rgb;if(uWipe<1.){float sl=fract(vT.y*' +
        SLATS.toFixed(1) +
        '),go=1.-uWipe;vec3 pw=texture2D(uWas,vT).rgb;pc=sl<go?pw*(1.-.45*exp(-(go-sl)*9.)*step(.001,uWipe)):pc;}float gut=abs(vT.x-uHalf)*' +
        PW.toFixed(1) +
        ';c*=pc*(1.-.42*exp(-gut*5.))*(1.-.18*exp(-gut*1.1));glow=pow(max(pc-.13,0.),vec3(1.5))*vec3(.55,1.,.72)*1.5*uInk;',
      uniforms: {
        uPrint: { value: this.t },
        uInk: inkOn,
        uHalf: { value: 0 },
        uWas: { value: this.was },
        uWipe: wipe,
      },
      key: 'page',
    });
  }
  // keep what is on it now, to change away from
  keep() {
    const { c, old } = this;
    old.width = c.width;
    old.height = c.height;
    old.getContext('2d').drawImage(c, 0, 0);
    this.was.dispose();
    this.was.needsUpdate = true;
  }
}
export const pool = Array.from({ length: 4 }, () => new Page());
export const sides = [0, 1, 2, 3].map((i) => {
  const g = new T.Group(),
    s = i % 2 ? 1 : -1,
    m = new T.Mesh(pageGeo(s), pool[i].m),
    b = new T.Mesh(slab, cut);
  b.position.set((s * PW) / 2, -0.025, 0);
  m.position.y = 0.001;
  m.receiveShadow = b.receiveShadow = b.castShadow = true;
  g.add(m, b);
  g.matrixAutoUpdate = false;
  scene.add(g);
  return { g, m, s, b };
});
export const sheets = [...document.querySelectorAll('.sheet-in')];
export const fonts = document.fonts?.ready;
