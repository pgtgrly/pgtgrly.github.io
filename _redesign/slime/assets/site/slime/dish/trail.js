/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The crowd and the trail it leaves. Hints say where the body is, the crowd fills that in, and the skin goes on top.
import { FLAT } from '../glsl.js';
import { CRAWL, DROP_V, DROP_F, FADE, HINT_V, HINT_F, FLOW_F } from './crawl.glsl.js';
import { coat, pour } from './coat.js';

const NOWHERE = -99,
  DOSE = 0.075; // what one of them leaves behind in a step

export function trail(gl, tools, crowd) {
  const { make, use, tex, fbo, drop, on, buf, vao } = tools;
  make('crawl', FLAT, CRAWL);
  make('drop', DROP_V, DROP_F);
  make('fade', FLAT, FADE);
  make('hint', HINT_V, HINT_F);
  make('flow', HINT_V, FLOW_F);
  const box = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])),
    full = vao(buf(new Float32Array([-1, -1, 3, -1, -1, 3])), 2),
    none = gl.createVertexArray(),
    hintB = buf(),
    hintV = vao(box, 2, hintB),
    skin = coat(gl, tools, box),
    agents = seed();
  // Inactive rows may wake in either texture. Start each at the
  // same angle and release the single sheet of seed data on return.
  function seed() {
    const d = new Float32Array(crowd[0] * crowd[1] * 4);
    for (let i = 0; i < d.length; i += 4) {
      d[i] = d[i + 1] = NOWHERE;
      d[i + 2] = Math.random() * 6.28;
    }
    return [0, 1].map(() => fbo(tex(gl.RGBA32F, ...crowd, gl.RGBA, gl.FLOAT, gl.NEAREST, d)));
  }
  let N = [0, 0],
    two = null, // the trail now, and the one before
    seen = null, // the trail with the skin on it: what the light falls on
    hint = null,
    flow = null,
    f = 0,
    hints = 0;
  const fill = (to) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, to.f);
      gl.viewport(0, 0, ...N);
    },
    whole = () => {
      gl.bindVertexArray(full);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  const me = {
    share: 1, // of the crowd that is at work
    dose: 1,
    flows: 0, // how many of the hints are veins with something running in them
    get N() {
      return N;
    },
    get now() {
      return seen.t;
    },
    get hint() {
      return hint.t;
    },
    get flow() {
      return flow.t;
    },
  };
  me.size = (nx, ny) => {
    if (nx === N[0] && ny === N[1]) return;
    N = [nx, ny];
    two?.forEach(drop);
    drop(seen);
    drop(hint);
    drop(flow);
    const dots = (how) => fbo(tex(gl.RG16F, nx, ny, gl.RG, gl.HALF_FLOAT, how));
    two = [dots(gl.LINEAR), dots(gl.LINEAR)];
    seen = dots(gl.LINEAR_MIPMAP_LINEAR);
    hint = fbo(tex(gl.RGBA8, nx >> 1, ny >> 1, gl.RGBA, gl.UNSIGNED_BYTE));
    flow = fbo(tex(gl.RG16F, nx >> 2, ny >> 2, gl.RG, gl.HALF_FLOAT));
  };
  // x0 y0 x1 y1 | width strength kind flow. kinds: 0 body, 1 the other one, 2 keep out, 3 cut. flow -1: a box
  me.hints = (O, S, list, n) => {
    if (list) pour(gl, hintB, list, (hints = n));
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.bindVertexArray(hintV);
    gl.clearColor(0, 0, 0, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, hint.f);
    gl.viewport(0, 0, N[0] >> 1, N[1] >> 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.blendEquation(gl.MAX);
    gl.blendFunc(gl.ONE, gl.ONE);
    use('hint', { uO: O, uS: S });
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, hints);
    gl.blendEquation(gl.FUNC_ADD);
    gl.bindFramebuffer(gl.FRAMEBUFFER, flow.f);
    gl.viewport(0, 0, N[0] >> 2, N[1] >> 2);
    gl.clear(gl.COLOR_BUFFER_BIT);
    use('flow', { uO: O, uS: S });
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, me.flows);
    gl.disable(gl.BLEND);
  };
  me.dress = skin.dress;
  me.skin = (...where) => {
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, two[0].f);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, seen.f);
    gl.blitFramebuffer(0, 0, ...N, 0, 0, ...N, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    fill(seen);
    skin.lay(...where);
  };
  me.crawl = ({ shift = [0, 0], rival = 0, hex = [0, 0, 0, 0], go = 1.15, keep = 0.925 }) => {
    f++;
    const rows = Math.max(8, Math.round(crowd[1] * me.share));
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    on(1, two[0].t);
    on(2, hint.t);
    fill(two[1]);
    use('fade', { uT: 1, uG: 2, uN: N, uShift: shift, uKeep: keep });
    whole();
    on(0, agents[0].t);
    on(1, two[1].t);
    gl.bindFramebuffer(gl.FRAMEBUFFER, agents[1].f);
    gl.viewport(0, 0, crowd[0], rows);
    use('crawl', {
      uA: 0,
      uT: 1,
      uG: 2,
      uN: N,
      uShift: shift,
      uF: f,
      uRival: rival,
      uGo: go,
      uPx: 1,
      uHex: hex,
    });
    whole();
    on(0, agents[1].t);
    on(1, null);
    fill(two[1]);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.bindVertexArray(none);
    use('drop', { uA: 0, uN: N, uW: crowd[0], uD: DOSE * me.dose });
    gl.drawArrays(gl.POINTS, 0, crowd[0] * rows);
    gl.disable(gl.BLEND);
    agents.reverse();
    two.reverse();
  };
  // all of it at once, where the hints say it is
  me.flood = () => {
    on(1, two[0].t);
    on(2, hint.t);
    fill(two[1]);
    use('fade', { uT: 1, uG: 2, uN: N, uShift: [1e5, 0], uKeep: 1 });
    whole();
    two.reverse();
  };
  return me;
}
