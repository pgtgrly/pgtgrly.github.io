/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The leaves of the book: two that lie open, and two more while a page turns.
import * as T from './kit/three.min.js';
import { PW, PH, phone, soft, scene } from './lamp.js';
import { PI, still, spare, band } from './page.js';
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
// Text is small enough to want supersampling. Keep the two open
// leaves (and two more through a turn) within their own pixel budget.
export const TS = spare
  ? Math.round(Math.sqrt((band ? 360000 : 680000) / PW / PH))
  : phone
    ? 70
    : soft && state.pin == null && !still
      ? 90
      : Math.min(144, Math.round(Math.sqrt(1.82e6 / PW / PH)));
export const cut = new T.MeshStandardMaterial({ color: '#efe6d2', roughness: 0.9 });
const slab = join([box(PW, 0.046, PH)]);
export const inkOn = { value: 0 };
// 1: the new print is all there is
export const wipe = { value: 1 };
const SLATS = PH / 0.55;
class Page {
  constructor() {
    this.c = document.createElement('canvas');
    this.c.width = this.c.height = 1;
    this.x = this.c.getContext('2d');
    this.t = this.texture(this.c);
    this.key = '';
    this.ink = { value: this.t };
    this.previous = { value: this.t };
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
        uPrint: this.ink,
        uInk: inkOn,
        uHalf: { value: 0 },
        uWas: this.previous,
        uWipe: wipe,
      },
      key: 'page',
    });
  }
  ensure() {
    const W = Math.round(PW * TS),
      H = Math.round(PH * TS);
    if (this.c.width !== W) this.c.width = W;
    if (this.c.height !== H) this.c.height = H;
  }
  texture(c) {
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = spare ? 2 : phone ? 4 : 8;
    return t;
  }
  // Swap the two surfaces. The old page stays on the card through the wipe,
  // without a second copy or a second texture upload. Still pages need only one.
  keep() {
    if (!this.was) this.was = this.texture(document.createElement('canvas'));
    [this.was, this.t] = [this.t, this.was];
    this.c = this.t.image;
    this.x = this.c.getContext('2d');
    this.ink.value = this.t;
    this.previous.value = this.was;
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
