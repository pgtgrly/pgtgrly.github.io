/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The card in your hand, or on its rack: ten windows in front, stamps on the back. It keeps the small pictures that are in both.
import * as T from './kit/three.min.js';
import { mix, smooth } from './kit/shape.js';
import words from './words.js';
import { back, nearer } from './back.js';
import { card, shape } from './card.js';
import { neighbours, rack } from './rack.js';
import { STEPS, stamp } from './views.js';

const LENS = 30; // degrees
const picture = () => new T.WebGLRenderTarget(8, 8, { depthBuffer: false });

export class Desk {
  constructor(renderer, paintings, dates) {
    Object.assign(this, { renderer, paintings, dates });
    this.scene = new T.Scene();
    this.lens = new T.PerspectiveCamera(LENS, 1, 0.05, 2000);
    this.tile = new T.WebGLRenderTarget(8, 8, { samples: 4 });
    // two sheets of ten: the town as it was, and the town at the end
    this.sheets = [picture(), picture()];
    this.done = [[], []];
    this.copy = copier();
    this.end = 0; // which sheet is in the card
    this.turn = 0; // 1 with its back to us
    this.next = 0;
  }
  // a card of this shape, on its rack
  build(s) {
    const { scene } = this;
    const resources = new Set();
    scene.traverse((o) => {
      if (o.geometry) resources.add(o.geometry);
      const m = o.material;
      if (!m) return;
      resources.add(m);
      // The back's writing and the greeting change with the shape of
      // the card. The brushes in the paint belong to the whole town.
      for (const t of [m.uniforms?.tInk?.value, m.uniforms?.t?.value])
        if (t?.isCanvasTexture) resources.add(t);
    });
    for (const item of resources) {
      item.dispose();
      if (item.isCanvasTexture) item.image.width = item.image.height = 1;
    }
    this.back?.pictures.dispose();
    scene.clear();
    this.shape = s;
    this.front = card(words.name, s);
    this.back = back(s, this.dates);
    this.back.group.rotation.y = Math.PI;
    this.hand = new T.Group();
    this.hand.add(this.front.group, this.back.group);
    scene.add(this.hand, rack(s).group, neighbours(s, this.front.pics));
    this.stamped = 0;
  }
  size(w, h, dpr) {
    const { lens, tile } = this;
    lens.aspect = w / h;
    lens.updateProjectionMatrix();
    // a phone's address bar comes and goes: the card stays the shape it was
    const card = shape(w / h);
    // Even on the shortest rack the greeting gets two lines in the margin.
    if (!card.tall && h <= 530) card.foot = 18;
    const fresh =
      !this.built || this.shape.foot !== card.foot || Math.abs(Math.log(w / h / this.built)) > 0.17;
    if (fresh) {
      this.built = w / h;
      this.build(card);
    }
    const s = this.shape;
    // the board with the links is over the card, so the card sits a little lower
    const board = document.querySelector('.board')?.offsetHeight ?? 46,
      room = h - board,
      k = Math.min((w * (s.tall ? 0.955 : 0.93)) / s.w, (room * (s.tall ? 0.965 : 0.93)) / s.h);
    this.full = [0, board / 2 / k, w / k];
    // where its parts are in the window, for the words that lie on it
    const mm = (v) => `${v * k}px`,
      put = {
        '--mm': mm(1),
        '--foot': `${(room - s.h * k) / 2 + s.rim * 0.35 * k}px`,
        '--foot-h': mm(s.foot - s.rim * 0.35),
        '--card-w': mm(s.w - s.rim * 2),
        '--card-h': mm(s.h),
        '--card-top': `${board + (room - s.h * k) / 2}px`,
        '--card-left': `${(w - s.w * k) / 2}px`,
      };
    for (const [n, v] of Object.entries(put)) document.documentElement.style.setProperty(n, v);
    const b = this.letters[0]?.box ?? [0, 0, 20, 30];
    this.front.pics.uniforms.uRes.value.set(Math.round(w * dpr), Math.round(h * dpr));
    const tw = Math.min(420, Math.ceil((b[2] - b[0]) * k * dpr * 1.05)),
      th = Math.min(700, Math.ceil((b[3] - b[1]) * k * dpr * 1.05));
    // the small pictures are painted again only when they are too coarse, or much finer than anybody can see
    if (!fresh && tw < this.tw * 1.15 && tw > this.tw * 0.55) return;
    Object.assign(this, { tw, th, done: [[], []] });
    tile.setSize(tw, th);
    this.sheets.forEach((t) => t.setSize(tw * 5, th * 2));
  }
  get letters() {
    return this.front.letters;
  }
  // a small picture, freshly painted into its place in the sheet of ten
  small(i, end = this.end, meet = null, patient = false) {
    const { tw, th, tile, paintings } = this;
    if (!paintings.draw(end ? STEPS[i % 10] : i % 10, tile, tw, th, { small: true, meet, patient })) return;
    this.copy(this.renderer, tile.texture, this.sheets[end], (i % 5) * tw, Math.floor(i / 5) * th, tw, th);
    this.done[end][i] = true;
  }
  // paint what is missing: one a frame, or all of it. Gives back whether there was anything to do
  fill(all = false, end = this.end, meet = null) {
    let some = false;
    for (const { i } of this.letters)
      if (!this.done[end][i]) {
        this.small(i, end, meet, !all);
        some = true;
        if (!all) break;
      }
    return some;
  }
  // one that was painted before, so that the boats go on sailing
  freshen(meet = null) {
    if (this.letters.length)
      this.small((this.next = (this.next + 1) % this.letters.length), this.end, meet, true);
  }
  stamps(all = false) {
    const { n, w, h, pictures } = this.back;
    while (this.stamped < n) {
      const i = this.stamped++;
      this.mark ??= new T.WebGLRenderTarget(w, h, { samples: 4 });
      this.mark.setSize(w, h);
      this.paintings.draw(stamp(nearer(i, n)), this.mark, w, h, { small: true });
      this.copy(this.renderer, this.mark.texture, pictures, i * w, 0, w, h);
      if (!all) return;
    }
  }
  // in the hand: tilted by the pointer, and turned over. near: how much of a card is in the window
  hold([tx, ty], near, turn) {
    this.turn = turn;
    const { hand, front, back: rear } = this,
      f = smooth(0, 1, turn),
      over = f > 0.5;
    hand.rotation.set(-ty * 0.1 * near, tx * 0.12 * near + f * Math.PI, 0);
    // it has to come off the rack for that, and the letters lie down flat
    hand.position.z = Math.sin(f * Math.PI) * 46;
    front.group.scale.z = mix(1, 0.02, smooth(0, 0.3, f));
    front.group.visible = !over;
    rear.group.visible = over;
    rear.group.position.z = -0.4;
    hand.updateMatrixWorld(true);
  }
  // the window lies at x, y on the card and is w millimetres wide
  draw(target, [x, y, w], { letter = -1, box, far = 1, live = null, aspect = 1 }) {
    const { lens, renderer } = this,
      pics = this.front.pics.uniforms,
      dist = w / lens.aspect / 2 / Math.tan((LENS * Math.PI) / 360);
    pics.tPics.value = this.sheets[this.end].texture;
    pics.uMine.value = letter;
    pics.uFull.value = letter >= 0 ? 1 - smooth(0.62, 0.95, far) : 0;
    pics.uOpen.value = letter >= 0 ? smooth(0, 1, 1 - smooth(0, 0.92, far)) : 0;
    // the upright picture is the middle of the wide one
    const up = box ? (box[2] - box[0]) / (box[3] - box[1]) : 1,
      cut = Math.min(1, up / aspect);
    pics.uBox.value.set(cut, 1, 0.5 - cut / 2, 0);
    pics.tView.value = live;
    this.back.group.children[1].material.uniforms.tPics.value = this.back.pictures.texture;
    lens.position.set(x, y, dist);
    lens.near = Math.max(0.01, dist * 0.02);
    lens.updateProjectionMatrix();
    lens.updateMatrixWorld();
    renderer.setClearColor(0x000000, 0);
    renderer.setRenderTarget(target);
    renderer.render(this.scene, lens);
    renderer.setRenderTarget(null);
  }
  // from the window to millimetres of card
  onto(m) {
    const { lens, hand } = this,
      e = new T.Matrix4()
        .multiplyMatrices(lens.projectionMatrix, lens.matrixWorldInverse)
        .multiply(hand.matrixWorld).elements;
    return m.set(e[0], e[4], e[12], e[1], e[5], e[13], e[3], e[7], e[15]).invert();
  }
  // the middle of a letter, as a place for the window
  door(i) {
    const n = this.letters.length;
    if (i < 0 || !n) return { place: this.full, letter: -1 };
    const l = this.letters[Math.min(i, n - 1)];
    return { place: [l.door.x, l.door.y, l.door.r * 1.15], letter: l.i, box: l.box };
  }
}

// lays one picture into a corner of another
function copier() {
  const scene = new T.Scene(),
    eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    m = new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: { t: { value: null } },
      vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: 'uniform sampler2D t; varying vec2 v; void main() { gl_FragColor = texture2D(t, v); }',
    }),
    quad = new T.Mesh(new T.PlaneGeometry(2, 2), m);
  quad.frustumCulled = false;
  scene.add(quad);
  return (renderer, from, to, x, y, w, h) => {
    m.uniforms.t.value = from;
    to.viewport.set(x, y, w, h);
    to.scissor.set(x, y, w, h);
    to.scissorTest = true;
    renderer.autoClear = false;
    renderer.setRenderTarget(to);
    renderer.render(scene, eye);
    renderer.setRenderTarget(null);
    renderer.autoClear = true;
  };
}
