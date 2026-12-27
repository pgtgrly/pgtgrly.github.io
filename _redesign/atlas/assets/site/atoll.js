/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The same little relief plate supplies the coastline, the high ground and
// the outlying reefs. The finer contours come from successively smaller prints.
import { draw } from './marks.js';
import { spelling } from './words.js';
import { apps } from './apps.js';
import { g, gl, s, soft5 } from './stage.js';

let chart,
  stamp,
  owner,
  mode = 0;
function copperplate(app) {
  const n = 256;
  if (!stamp) {
    const c = document.createElement('canvas');
    c.width = c.height = n;
    stamp = c.getContext('2d', { alpha: false, willReadFrequently: true });
  }
  stamp.fillStyle = '#000';
  stamp.fillRect(0, 0, n, n);
  stamp.fillStyle = '#fff';
  draw(stamp, app, n / 2, n / 2, n * 0.96);
  if (!chart) chart = g.picture(stamp.canvas);
  else {
    gl.bindTexture(gl.TEXTURE_2D, chart.tex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, stamp.canvas);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  owner = app;
}

export function islands() {
  const app = apps.app;
  s.atoll = !!app && !spelling(app).before;
  mode = s.atoll ? ({ attract: 1, orbit: 2, pour: 3 }[app.motion] ?? 4) : 0;
  if (mode && app !== owner) copperplate(app);
}
export function plate(P) {
  return {
    uAtoll: mode,
    uSdf: mode ? chart : soft5,
    uReef: [P.floe[0] - P.half * 1.85, P.floe[1], P.half, s.booms % 6],
  };
}
