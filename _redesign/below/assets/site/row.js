/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The shops ride on a turntable under the arcade. A shop carries its own
// lamp, shutters and hit area as it moves. Keep the sign with the links
// on a separate, stationary sheet in front of them.
import { FOCUS } from './place.js';
import { WINDOW } from './things/shops.js';

const { cos, sin, max, min, abs, PI } = Math;
const tau = PI * 2;
const span = 0.48;

export class Row {
  constructor(place, view, bottom, at) {
    this.place = place;
    this.tall = view.tall;
    this.X = view.w / 2;
    this.ground = this.tall ? -2.54 : -2.88;
    this.scale = this.tall
      ? min(0.95, this.X * 0.39, max(0.65, (bottom - this.ground - 0.1) / 2.69))
      : min(1.14, this.X * 0.25);
    this.centre = this.tall ? 0 : this.X * 0.34;
    this.n = max(1, place.windows.length);
    this.gap = tau / this.n;
    this.now = this.to = this.from = at;
    this.time = span;
    this.pose();
  }
  turn(i, dir, calm) {
    const n = this.n;
    this.from = this.now;
    // Take the short way to any labelled window. Resolve an exact tie
    // in the direction of the tapped arrow.
    let by = (((i - this.from) % n) + n) % n;
    if (by > n / 2 || (by === n / 2 && dir < 0)) by -= n;
    this.to = this.from + by;
    this.time = calm ? span : 0;
    if (calm) this.step(0);
  }
  step(dt) {
    if (this.time === span && this.now === this.to) return;
    this.time = min(span, this.time + dt);
    const u = this.time / span;
    this.now = this.from + (this.to - this.from) * u * u * (3 - 2 * u);
    this.pose();
  }
  pose() {
    const { place, scale, n, now, tall } = this;
    const [ox, oy, oz] = place.o;
    for (let i = 0; i < place.windows.length; i++) {
      const pane = place.windows[i];
      const { stall, light, lamp, blind } = pane;
      // For a long street only the nearest few neighbours show.
      const offset = i - now - n * Math.floor((i - now) / n + 0.5);
      const angle = offset * this.gap;
      const away = (1 - cos(angle)) * 0.5;
      const depth = 1.18 + away * 9.4;
      const ratio = 1 + depth / FOCUS;
      const x =
        this.centre +
        (sin(angle) * max(this.X * (tall ? 0.94 : 0.49), scale * 3.2)) /
          (n < 3 ? 1 : max(0.35, sin(this.gap)));
      const lift = away * (tall ? 1.35 : 2.12);
      const s = scale * ratio * (1 - 0.6 * away);
      const a = 1 - min(1, abs(offset));
      const shut = 1 - min(1, a * 2.8);
      stall.x = pane.x = light.x = lamp.x = ox + x * ratio;
      stall.y = oy + (this.ground + lift) * ratio;
      stall.z = pane.z = lamp.z = oz + depth;
      stall.s = pane.k = s;
      stall.dark = away * 0.45;
      pane.y = lamp.y = light.y = stall.y + WINDOW.y * s;
      light.z = stall.z - 0.012;
      light.w = light.h = s * 2;
      lamp.far = 4.2 * s;
      light.much = 0.14 + 0.31 * a;
      if (blind) {
        blind.x = stall.x;
        blind.y = stall.y;
        blind.z = stall.z - 0.025;
        blind.s = s;
        blind.fade = shut;
        blind.gone = shut < 0.005;
      }
    }
  }
}
