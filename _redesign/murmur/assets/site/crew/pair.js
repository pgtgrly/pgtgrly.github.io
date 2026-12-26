/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two on the jetty: what they are doing, the ball between them, and the small canvas they are painted on.
import { smooth } from '../kit/shape.js';
import { SMALL, fallen, holding, letGo } from '../story.js';
import { BUILD, between, point, stand } from './bones.js';
import { DOG, ROBOT } from './poses.js';
import { drawSmall } from './small.js';

const MOUTH = [0.33, -0.045, 0]; // on his head
const EVERY = 1 / 30; // seconds between two paintings
const BALL = 0.095;
const DOG_SIZE = 0.88; // beside the robot
const ACTS = {
  robot: { wave: ROBOT.wave, cheer: ROBOT.cheer },
  dog: { bark: DOG.bark, bow: DOG.bow, run: DOG.run },
};
const TURNS = { robot: ['wave', 'cheer'], dog: ['bark', 'run', 'bow'] };

export class Pair {
  u = 0;
  dropped = -9; // when he last let go of the ball
  #act = { robot: null, dog: null };
  #count = { robot: 0, dog: 0 };
  #painted = -1;

  constructor(sprite) {
    this.sprite = sprite;
  }
  layout(view) {
    const { duo, jetty, deck, w, dpr, water } = view;
    const wide = Math.min(jetty, duo * 3.1);
    const tall = duo * 2;
    Object.assign(this.sprite, { x: w - jetty + 6, y: deck - tall + 1, w: wide, h: tall, water });
    this.sprite.canvas.width = Math.ceil(wide * dpr);
    this.sprite.canvas.height = Math.ceil(tall * dpr);
    this.view = view;
    this.at = { dog: [duo * 0.72, tall - 2], robot: [duo * 1.86, tall - 2] };
    this.#painted = -1;
  }

  // what one of them does for a while, whatever the hour
  act(who, name, time, seconds = 6) {
    this.#act[who] = { pose: ACTS[who][name], from: time, to: time + seconds, name };
  }
  // the next thing in their list
  press(who, time) {
    const name = TURNS[who][this.#count[who]++ % TURNS[who].length];
    this.act(who, name, time);
    return name;
  }
  // he opens his mouth
  drop(time) {
    this.dropped = time;
  }
  // their pose at a moment, the act mixed in and out
  pose(who, time) {
    const plan = SMALL[who](this.u);
    const base = (who === 'dog' ? letGo(plan, time - this.dropped) : plan)(time);
    const act = this.#act[who];
    if (!act || time > act.to) return base;
    return between(
      base,
      act.pose(time),
      smooth(act.from, act.from + 0.3, time) * (1 - smooth(act.to - 0.4, act.to, time)),
    );
  }
  // the painting of them is out of date, even if no time has gone by
  stale() {
    this.#painted = -1;
  }
  // which of them is under a place on the page
  under(x, y) {
    const { sprite, at, view } = this;
    if (y < sprite.y + sprite.h - view.duo * 1.25 || y > sprite.y + sprite.h + 8) return null;
    return ['robot', 'dog'].find((who) => Math.abs(x - sprite.x - at[who][0]) < view.duo * 0.55) ?? null;
  }
  middle(who) {
    return [this.sprite.x + this.at[who][0], this.sprite.y + this.sprite.h - this.view.duo * 0.6];
  }
  #size(who) {
    return this.view.duo * (who === 'dog' ? DOG_SIZE : 1);
  }
  #spot(who, pose, joint, at) {
    const [x, y] = point(stand(BUILD[who], pose)[joint], at);
    const s = this.#size(who);
    return [this.at[who][0] + (who === 'dog' ? this.side : 1) * x * s, this.at[who][1] - y * s];
  }
  // the ball: beside him, in his hand, in the air, in the dog's mouth, and on the boards again in the morning
  #ball(poses, time) {
    const { u, at, view } = this;
    const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    const r = BALL * view.duo;
    const rest = [at.robot[0] + view.duo * 0.5, at.robot[1] - r];
    const hand = this.#spot('robot', poses.robot, 'foreR', [0, -0.24, 0]);
    let mouth = this.#spot('dog', poses.dog, 'head', MOUTH);
    const since = time - this.dropped;
    if (!holding(since)) {
      this.from ??= mouth;
      mouth = fallen(this.from, at.robot[1] - r, since, view.duo * 3);
    } else this.from = null;
    const middle = [(at.robot[0] + at.dog[0]) / 2 + view.duo * 0.12, at.robot[1] - r];
    if (u < 2.5) return mix(rest, hand, smooth(2.26, 2.38, u));
    if (u < 4.55) {
      const t = smooth(2.5, 2.66, u);
      const p = mix(hand, mouth, t);
      return [p[0], p[1] - Math.sin(Math.PI * t) * view.duo * 0.7];
    }
    const t = smooth(4.55, 4.95, u);
    const p = mix(mouth, middle, t);
    return [p[0], p[1] - Math.abs(Math.sin(t * Math.PI * 2.5)) * (1 - t) * view.duo * 0.4];
  }

  paint(time, hour, sun) {
    if (this.#painted >= 0 && time >= this.#painted && time - this.#painted < EVERY) return false;
    this.#painted = time;
    const { canvas, w, h, x: left, y: top } = this.sprite;
    const { dpr, duo } = this.view;
    const x = canvas.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, w, h);
    this.side = this.u > 2.3 ? 1 : -1;
    const away = [sun[0] - left - w / 2, sun[1] - top - h / 2];
    const far = Math.hypot(...away) || 1;
    const css = (c, k = 1) => c.map((v) => Math.round(255 * Math.min(1, (v * k) ** (1 / 2.2))));
    const light = {
      x: away[0] / far,
      y: away[1] / far,
      edge: `rgb(${css(hour.glow, 1.25)})`,
      shadow: css(hour.ink),
      dark: hour.shade,
    };
    const poses = { robot: this.pose('robot', time), dog: this.pose('dog', time) };
    drawSmall(x, 'robot', poses.robot, { at: this.at.robot, size: duo }, light, time % 4.2 > 4.05);
    drawSmall(
      x,
      'dog',
      poses.dog,
      { at: this.at.dog, size: duo * DOG_SIZE, side: this.side },
      light,
      (time + 1.3) % 3.6 > 3.45,
    );
    this.#shine(x, w, h, light);
    const [bx, by] = this.#ball(poses, time);
    const r = BALL * duo;
    const g = x.createRadialGradient(bx + light.x * r * 0.4, by + light.y * r * 0.4, r * 0.1, bx, by, r);
    g.addColorStop(0, '#ffb27a');
    g.addColorStop(0.5, '#ff6a2a');
    g.addColorStop(1, '#a53a12');
    x.fillStyle = g;
    x.beginPath();
    x.arc(bx, by, r, 0, 7);
    x.fill();
    return true;
  }
  // light from the side of the sun over both of them, and dark away from it and towards the boards
  #shine(x, w, h, light) {
    x.save();
    x.globalCompositeOperation = 'source-atop';
    for (const who of ['robot', 'dog']) {
      const [cx, cy] = [this.at[who][0], this.at[who][1] - this.view.duo * 0.55];
      const r = this.view.duo * 0.75;
      const g = x.createLinearGradient(
        cx + light.x * r,
        cy + light.y * r,
        cx - light.x * r,
        cy - light.y * r,
      );
      const shadow = light.shadow.join();
      g.addColorStop(0, light.edge.replace('rgb', 'rgba').replace(')', ',.42)'));
      g.addColorStop(0.42, light.edge.replace('rgb', 'rgba').replace(')', ',0)'));
      g.addColorStop(0.5, `rgba(${shadow},0)`);
      g.addColorStop(1, `rgba(${shadow},.55)`);
      x.fillStyle = g;
      x.fillRect(cx - r, 0, r * 2, h);
    }
    x.restore();
  }
}
