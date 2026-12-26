/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sound of falling, and of the bomb.
import { state } from './state.js';
import { clamp } from './kit/shape.js';
import { $ } from './zoom.js';
import { au } from './scene.js';

export const listen = $('[data-sound]'),
  boom = () => {
    if (!au || au.c.state !== 'running') return;
    const c = au.c,
      n = c.createBufferSource(),
      b = c.createBuffer(1, c.sampleRate * 1.2, c.sampleRate),
      d = b.getChannelData(0),
      f = c.createBiquadFilter(),
      g = c.createGain();
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp((-i / c.sampleRate) * 5);
    n.buffer = b;
    f.type = 'lowpass';
    f.frequency.setValueAtTime(900, c.currentTime);
    f.frequency.exponentialRampToValueAtTime(60, c.currentTime + 0.8);
    g.gain.value = 0.5;
    n.connect(f).connect(g).connect(au.out);
    n.start();
  };
export const tone = (v) => {
  if (!au || au.c.state !== 'running') return;
  const now = au.c.currentTime,
    n = au.v.length;
  au.v.forEach((o, i) => {
    const k = ((((i - state.z * 1.5) / n) % 1) + 1) % 1,
      f = 34 * Math.pow(2, k * n);
    o.o.frequency.setTargetAtTime(f, now, 0.03);
    o.g.gain.setTargetAtTime(Math.exp(-(((k - 0.42) / 0.19) ** 2)) * 0.5, now, 0.05);
  });
  au.out.gain.setTargetAtTime(au.on ? 0.05 + 0.1 * clamp(v * 1.6) : 0, now, 0.25);
};
