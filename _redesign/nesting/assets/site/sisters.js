import { down } from './flowers.js';
const plain = (a, b) => () => function* ({ belly, head }) {
  head((c, w, h) => { c.fillStyle = down(c, 0, h, a, b); c.fillRect(-w, 0, 2 * w, h); });
  belly((c, w, h) => { c.fillStyle = down(c, 0, h, b, a); c.fillRect(-w, 0, 2 * w, h); });
  yield;
};
export const botchSkin = plain('#e8762a', '#0f5a60');
export const nightSkin = plain('#2b2f86', '#1a1c58');
export const paleSkin = plain('#ecd2a6', '#e4c492');
