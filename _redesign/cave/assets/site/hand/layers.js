/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Four pigments share one texel. Read one sheet at a time, including the
// case where the same silhouette is to be stamped into several channels.
export function layers(sheets, at = sheets.map((_, i) => i)) {
  const { w, h } = sheets.find(Boolean);
  const pixels = new Uint8Array(w * h * 4);
  for (const sheet of new Set(sheets)) {
    if (!sheet) continue;
    const { data } = sheet.x.getImageData(0, 0, w, h);
    for (let k = 0; k < sheets.length; k++) {
      if (sheets[k] !== sheet) continue;
      const offset = at[k];
      for (let i = 0; i < data.length; i += 4) pixels[i + offset] = data[i];
    }
  }
  return { pixels, w, h };
}
