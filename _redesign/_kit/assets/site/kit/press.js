/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// For a single renderer per page. A deterministic, immutable print lives
// on the GPU after upload. Hold its drawing instructions, not the pixels.
// Use drawn directly for mutable maps, readback, or a second renderer.
import { drawn } from './geo.js';

const sheets = new Map();
let releasing;
export function printed(w, h, paint, options) {
  const texture = drawn(w, h, paint, options);
  const sheet = texture.image;
  const restore = () => {
    sheet.width = w;
    sheet.height = h;
    texture.repaint();
  };
  texture.onUpdate = () => {
    sheets.set(texture, restore);
    sheet.width = sheet.height = 1;
  };
  texture.addEventListener('dispose', () => {
    if (releasing === texture) return;
    sheets.delete(texture);
    texture.onUpdate = null;
    if (sheet.width > 1 || sheet.height > 1) sheet.width = sheet.height = 1;
  });
  return texture;
}

// On loss, ask Three to remove its disposal listeners while they still
// refer to this context. Retain the recipes for the next one.
export function unprint() {
  try {
    for (const texture of sheets.keys()) {
      releasing = texture;
      texture.dispose();
    }
  } finally {
    releasing = null;
  }
}

// After Three has reset its state, upload one sheet at a time. Rebuilding
// the whole pile before the first draw would keep the offstage sheets in
// memory indefinitely. Uploading re-registers each one through onUpdate.
export function reprint(renderer) {
  for (const [texture, restore] of [...sheets]) {
    if (!sheets.delete(texture)) continue;
    restore();
    renderer.initTexture(texture);
  }
}
