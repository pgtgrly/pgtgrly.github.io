/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Puts the painting on the page: washes with depth first, then every stroke that is in sight, then both onto the paper.
import { makeBrush } from './brush.js';
import { makeSheet } from './sheet.js';
import { LAND, makeWake } from './wake.js';
import { makeWash } from './wash.js';

import { prepared } from './linking.js';

export async function makeStage(g, land, hand) {
  const { gl, target, into } = g;
  const sheet = makeSheet(g);
  const brush = makeBrush(g);
  const wash = makeWash(g, land);
  const wake = makeWake(g, land);
  await prepared(gl);
  sheet.prime();
  const sets = [];
  let [W, L] = [];

  // is any of this box in the picture?
  const corner = [0, 0, 0, 0];
  function seen(m, low, high) {
    let [left, right, under, over, behind] = [0, 0, 0, 0, 0];
    for (let i = 0; i < 8; i++) {
      const p = [i & 1 ? high[0] : low[0], i & 2 ? high[1] : low[1], i & 4 ? high[2] : low[2]];
      for (let k = 0; k < 4; k++) corner[k] = m[k] * p[0] + m[4 + k] * p[1] + m[8 + k] * p[2] + m[12 + k];
      const [x, y, , w] = corner;
      if (x < -w * 1.08) left++;
      if (x > w * 1.08) right++;
      if (y < -w * 1.08) under++;
      if (y > w * 1.08) over++;
      if (w < 0.3) behind++;
    }
    return Math.max(left, right, under, over, behind) < 8;
  }

  return {
    wake,
    // strokes and solids that belong together. moves: they will be sent again and again
    set(strokes, solids = [], moves = false) {
      const it = {
        strokes,
        pad: brush.pad(strokes, moves),
        solids: solids.map((s) => wash.solid(s, moves)),
        hidden: false,
        fill() {
          it.pad.fill();
          it.solids.forEach((s, i) => s.fill(solids[i]));
        },
      };
      sets.push(it);
      return it;
    },
    drop(it) {
      sets.splice(sets.indexOf(it), 1);
    },
    size(w, h) {
      W?.drop();
      L?.drop();
      W = target(w, h, { format: gl.RGBA8, depth: true });
      L = target(w, h, { format: gl.RGBA8 });
      // lines are drawn against the depth the washes left
      gl.bindFramebuffer(gl.FRAMEBUFFER, L.into);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, W.deep);
    },
    // unit: dots of the picture to a point of the page. now: { time, beat, gust, blank, bare }
    draw(view, unit, { blank, bare, ...now }) {
      const shared = {
        ...now,
        view: view.m,
        eye: view.at,
        right: view.right,
        up: view.up,
        back: view.back,
        focal: view.focal,
        size: [W.w, W.h],
        unit,
        land: LAND,
        wakes: wake.map,
        paper: sheet.paper,
        brush: sheet.brush,
        squash: land.squash,
      };
      const shown = sets.filter(
        (s) =>
          !s.hidden && (s.strokes.count || s.solids.length) && seen(view.m, s.strokes.low, s.strokes.high),
      );
      const pads = shown.map((s) => s.pad);
      into(W);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.clearColor(1, 1, 1, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      wash.draw(
        shared,
        shown.flatMap((s) => s.solids),
        (low, high) => seen(view.m, low, high),
      );
      brush.draw(pads, shared, true);
      into(L);
      gl.clearColor(1, 1, 1, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.DST_COLOR, gl.ZERO);
      brush.draw(pads, shared, false);
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      sheet.lay(W, L, unit, hand, blank, bare);
      return shown;
    },
  };
}
