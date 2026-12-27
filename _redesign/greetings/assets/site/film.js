/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is on the big screen: one painted slide for each of the studio's apps. Between two of them the film slips in the gate,
// a strip of leader runs through, and there is always a scratch.
import * as T from './kit/three.min.js';
import { mix, rng, smooth } from './kit/shape.js';
import { drawn, mesh } from './kit/geo.js';
import { draw } from './marks.js';
import { INK, gouache } from './paint.js';
import { dab } from './town/build.js';

const W = 1024,
  H = 490,
  BACKS = [
    [INK.coral, '#f08a62', INK.butter],
    [INK.teal, '#37a39d', INK.cream],
    [INK.butter, '#fbe7ae', INK.coral],
    [INK.mint, '#c4ead6', INK.navy],
  ],
  SCALE = Math.min(innerWidth, innerHeight) < 600 ? 0.625 : 0.8125,
  LONG = 0.39; // seconds from one slide to the next

// a slide: rays, a hill, the app's own picture on a round of paper, and its name in the sign writer's brush
function slide(app, i) {
  const [back, ray, ink] = BACKS[i % BACKS.length],
    r = rng(i + 9);
  return drawn(Math.round(W * SCALE), Math.round(H * SCALE), (x) => {
    x.scale(SCALE, SCALE);
    const cx = W * 0.27,
      cy = H * 0.5,
      R = H * 0.36;
    x.fillStyle = back;
    x.fillRect(0, 0, W, H);
    x.fillStyle = ray;
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2 + 0.1;
      x.beginPath();
      x.moveTo(cx, cy);
      x.arc(cx, cy, W, a, a + 0.2);
      x.fill();
    }
    x.fillStyle = 'rgba(109, 58, 87, 0.32)';
    x.beginPath();
    x.arc(cx + 9, cy + 11, R, 0, 7);
    x.fill();
    x.fillStyle = INK.cream;
    x.beginPath();
    x.arc(cx, cy, R, 0, 7);
    x.fill();
    x.fillStyle = back === INK.butter || back === INK.mint ? INK.coral : INK.navy;
    const stamp = x.fillStyle;
    x.fillStyle = 'rgba(166, 64, 49, .3)';
    draw(x, app, cx + 6, cy + 5, R * 1.67);
    x.fillStyle = stamp;
    draw(x, app, cx, cy, R * 1.67);
    // the name, as large as the room allows, on one line or on two
    const room = W * 0.45,
      left = W * 0.51,
      words = app.name.split(' '),
      wide = (t) => x.measureText(t).width;
    x.font = "100px 'Wish You'";
    let lines = [app.name];
    if (words.length > 1 && wide(app.name) > room) {
      const cut = words
        .map((_, k) => k)
        .slice(1)
        .sort(
          (a, b) =>
            Math.max(wide(words.slice(0, a).join(' ')), wide(words.slice(a).join(' '))) -
            Math.max(wide(words.slice(0, b).join(' ')), wide(words.slice(b).join(' '))),
        )[0];
      lines = [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
    }
    const size = Math.min(150, (100 * room) / Math.max(...lines.map(wide)));
    x.font = `${size}px 'Wish You'`;
    x.textBaseline = 'middle';
    lines.forEach((t, k) => {
      const y = H / 2 + (k - (lines.length - 1) / 2) * size * 1.02;
      x.fillStyle =
        back === INK.butter || back === INK.mint ? 'rgba(255, 250, 240, 0.9)' : 'rgba(70, 28, 48, 0.6)';
      x.fillText(t, left + 5, y + 6);
      x.fillStyle = ink === INK.butter ? INK.cream : ink;
      x.fillText(t, left, y);
    });
    // dust
    x.fillStyle = 'rgba(31, 43, 80, 0.4)';
    for (let k = 0; k < 26; k++) x.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 5);
  });
}
// the strip before a film: a cross, two rings and no picture
const leader = () =>
  drawn(W, H, (x) => {
    x.fillStyle = '#efe3c8';
    x.fillRect(0, 0, W, H);
    x.strokeStyle = INK.navy;
    x.lineWidth = 5;
    x.beginPath();
    x.moveTo(0, H / 2);
    x.lineTo(W, H / 2);
    x.moveTo(W / 2, 0);
    x.lineTo(W / 2, H);
    x.stroke();
    for (const r of [0.4, 0.33]) {
      x.lineWidth = 7;
      x.beginPath();
      x.arc(W / 2, H / 2, H * r, 0, 7);
      x.stroke();
    }
  });

export class Film {
  // place: [x, y, z, width, height] of the screen
  constructor(list, [px, py, pz, w, h]) {
    this.list = list;
    this.slides = new Map();
    if (list.length) this.slides.set(0, slide(list[0], 0));
    this.leader = leader();
    this.k = 1; // 1 when a slide stands still
    const u = (this.uniforms = {
      tWas: { value: this.slides.get(0) ?? this.leader },
      tNow: { value: this.slides.get(0) ?? this.leader },
      tLead: { value: this.leader },
      uK: { value: 1 },
      uJolt: { value: 0 },
      uRoll: { value: 0 },
      uWay: { value: this.way(0) },
    });
    this.mesh = mesh(
      dab(new T.PlaneGeometry(w, h), INK.cream),
      gouache({
        uniforms: u,
        extra: 'varying vec2 vQ; uniform sampler2D tWas, tNow, tLead; uniform float uK, uJolt,uRoll,uWay;',
        bend: 'vQ = uv;',
        coat: `vec2 q = vQ; float s = floor(uK * 26.);
          q.y = fract(q.y + uJolt); // out of the gate
          float bar = smoothstep(.035, .02, min(q.y, 1. - q.y)) * step(.001, abs(uJolt));
          vec2 p0=(q-vec2(.27,.5))*vec2(2.09,1.);
          float hold=1.-smoothstep(.30,.35,length(p0));
          float drift=sin(uRoll*2.);
          vec2 press=vec2(0.,.012*drift);
          if(uWay==1.)press=vec2(cos(uRoll),sin(uRoll))*.016;
          if(uWay==2.)press=vec2(-.05*drift*p0.x,0.);
          if(uWay==3.)press=vec2(0.,.012*sin(uRoll*3.+p0.x*9.));
          vec3 a=texture2D(tWas,q).rgb, b=texture2D(tNow,q+hold*press).rgb, l=texture2D(tLead,q).rgb;
          b*=1.+.12*hold*(1.-smoothstep(.0,.073,abs(p0.x+.4*p0.y+.52*sin(uRoll*.92))));
          vec2 r = (vQ - .5) * vec2(2.09, 1.); float hand = atan(r.x, r.y) / 6.28318 + .5, turn = fract((uK - .2) * 2.6);
          l *= mix(vec3(1.), vec3(.80, .72, .66), step(hand, turn) * step(length(r), .47));
          vec3 p=mix(a,b,smoothstep(.0,.245,uK));p=mix(p,l,.48*smoothstep(.0,.09,uK)*(1.-smoothstep(.09,.35,uK)));
          p = mix(p, vec3(.12, .16, .31), bar);
          float x = fract(sin(s * 7.7) * 91.3), y = .813 + .004 * sin(vQ.y * 9.);
          p = mix(p, vec3(1., .98, .92), smoothstep(.0022, .0008, abs(vQ.x - y)) * .5 + step(uK, .999) * smoothstep(.003, .001, abs(vQ.x - x)) * .8);
          c = p;`,
      }),
      { cast: false },
    );
    this.mesh.position.set(px, py, pz);
    this.mesh.name = 'film';
  }
  way(i) {
    return { orbit: 1, attract: 2, pour: 3 }[this.list[i]?.motion] ?? 0;
  }
  // the next slide comes on. now: without any of the fuss
  show(i, now = false) {
    const u = this.uniforms;
    u.tWas.value = u.tNow.value;
    if (!this.slides.has(i) && this.list[i]) {
      if (this.slides.size >= 4) {
        const k = [...this.slides.keys()].find((old) => this.slides.get(old) !== u.tWas.value);
        const picture = this.slides.get(k);
        picture.dispose();
        picture.image.width = picture.image.height = 1;
        this.slides.delete(k);
      }
      this.slides.set(i, slide(this.list[i], i));
    }
    u.tNow.value = this.slides.get(i) ?? this.leader;
    u.uWay.value = this.way(i);
    this.k = now ? 1 : 0;
    this.tick(0);
    return LONG;
  }
  tick(dt, time) {
    if (time !== undefined) this.uniforms.uRoll.value = time;
    if (this.k >= 1 && this.uniforms.uK.value === 1) return false;
    this.k = Math.min(1, this.k + dt / LONG);
    const k = this.k,
      u = this.uniforms;
    u.uK.value = k;
    // it runs away downwards, and once more a little before it holds
    u.uJolt.value =
      k < 0.2 ? smooth(0, 0.2, k) ** 2 * 0.29 : k < 1 ? mix(0.29, 0, 1 - (1 - (k - 0.2) / 0.8) ** 3) : 0;
    return true;
  }
}
