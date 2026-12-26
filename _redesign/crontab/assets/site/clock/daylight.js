/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The daylight follows the clock, and falls through a window with bars in it.
import * as T from '../kit/three.min.js';
import { mesh, V } from '../kit/geo.js';
import { scene, sun, day, warm, look, lamp } from './workshop.js';
import { it } from './it.js';
import { smooth, clamp, mix } from '../kit/shape.js';
import { tall, root } from './page.js';
import { shine } from './moon.js';

/* the sun comes through a window with bars in it */
export const bars = new T.Group();
function glaze() {
  const m = new T.MeshBasicMaterial();
  for (let i = -2; i <= 2; i++) {
    bars.add(mesh(new T.BoxGeometry(0.42, 26, 0.1), m));
    const b = mesh(new T.BoxGeometry(26, 0.36, 0.1), m);
    b.position.y = i * 5;
    bars.add(b);
    bars.children.at(-2).position.x = i * 5.4;
  }
  for (const s of [-1, 1]) {
    const b = mesh(new T.BoxGeometry(14, 60, 0.1), m);
    b.position.x = s * 17.6;
    bars.add(b);
    const c = mesh(new T.BoxGeometry(60, 14, 0.1), m);
    c.position.y = s * 16.6;
    bars.add(c);
  }
  bars.traverse((o) => {
    o.castShadow = true;
    o.layers.set(1);
  });
  scene.add(bars);
}
glaze();
sun.shadow.camera.layers.enableAll?.();
/* daylight */
it.envKey = '';
it.night = null;
export const dir = V();
export function light(ms) {
  const d = new Date(ms),
    h = d.getHours() + d.getMinutes() / 60,
    dy = smooth(5.3, 8, h) * (1 - smooth(16.8, 19.6, h)),
    gold = Math.max(1 - Math.abs(h - 6.8) / 2, 1 - Math.abs(h - 17.6) / 2.4, 0),
    kq = Math.round(dy * 4) / 4,
    kg = Math.round(clamp(gold) * 3) / 3;
  day.value = kq;
  warm.value = kg;
  const key = kq + ':' + kg;
  if (key !== it.envKey) {
    it.envKey = key;
    scene.environment = look.envFor(key);
  }
  const p = clamp((h - 6) / 12),
    az = mix(-0.95, 0.75, dy > 0.02 ? p : 0.15);
  dir.set(Math.sin(az), dy > 0.02 ? mix(0.42, 1.0, Math.sin(p * Math.PI)) : 0.85, 1.25).normalize();
  dy > 0.02
    ? sun.color.setRGB(1, mix(0.62, 0.93, dy * (1 - gold * 0.75)), mix(0.36, 0.8, dy * (1 - gold)))
    : sun.color.setRGB(0.5, 0.66, 1);
  sun.intensity = dy > 0.02 ? mix(1.1, 4.4, dy) : 1.5;
  scene.environmentIntensity = mix(0.62, 0.86, dy);
  lamp.intensity = (tall ? 120 : 46) * (1 - dy);
  look.lens.exposure = mix(1.08, 0.84, dy);
  shine(((((ms / 864e5 - 10962.76) / 29.530588) % 1) + 1) % 1, mix(0.8, 1.15, dy));
  const nt = dy < 0.35;
  if (nt !== it.night) {
    it.night = nt;
    root.classList.toggle('night', nt);
  }
}
