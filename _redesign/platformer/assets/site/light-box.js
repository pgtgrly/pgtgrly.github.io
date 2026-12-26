/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A light box, and the slides on it.
import * as T from './kit/three.min.js';
import { at, box, mesh } from './kit/geo.js';

export function lightBox({ D, scene, art, ledge, topOf, z, slides: { box: lb, S, SH, list } }) {
  const ww = S * 0.8,
    wh = SH * 0.66,
    zl = 0.7,
    zs = zl + 0.16;
  const box1 = mesh(
    at(box(lb[2] - lb[0], lb[3] - lb[1], zl, 0.12), (lb[0] + lb[2]) / 2, (lb[1] + lb[3]) / 2, zl / 2),
    new T.MeshStandardMaterial({ color: '#dfe3e6', roughness: 0.6 }),
  );
  scene.add(box1);
  const pan = mesh(
    new T.PlaneGeometry(lb[2] - lb[0] - 0.5, lb[3] - lb[1] - 0.5),
    D.paper([0.93, 0.94, 0.95], { raw: 1 }),
    { cast: false },
  );
  pan.position.set((lb[0] + lb[2]) / 2, (lb[1] + lb[3]) / 2, zl + 0.004);
  scene.add(pan);
  {
    const m = pan.material,
      f = m.onBeforeCompile;
    m.onBeforeCompile = (q) => {
      f(q);
      q.fragmentShader = q.fragmentShader.replace(
        'totalEmissiveRadiance+=glow;',
        'totalEmissiveRadiance+=glow+diffuseColor.rgb*vec3(.42,.44,.47);',
      );
    };
    m.customProgramCacheKey = () => 'lightbox';
  }
  const hues = [
    [0.03, 0.22, 0.3],
    [0.24, 0.05, 0.2],
    [0.33, 0.06, 0.03],
  ];
  const frameG = (() => {
    const q = new T.Shape(),
      w = S / 2,
      h = SH / 2,
      r = 0.28;
    q.moveTo(-w + r, -h);
    q.lineTo(w - r, -h);
    q.quadraticCurveTo(w, -h, w, -h + r);
    q.lineTo(w, h - r);
    q.quadraticCurveTo(w, h, w - r, h);
    q.lineTo(-w + r, h);
    q.quadraticCurveTo(-w, h, -w, h - r);
    q.lineTo(-w, -h + r);
    q.quadraticCurveTo(-w, -h, -w + r, -h);
    const o = new T.Path(
      [
        [-ww / 2, -wh / 2],
        [ww / 2, -wh / 2],
        [ww / 2, wh / 2],
        [-ww / 2, wh / 2],
      ].map((p) => new T.Vector2(...p)),
    );
    q.holes.push(o);
    return new T.ExtrudeGeometry(q, {
      depth: 0.15,
      bevelEnabled: true,
      bevelSize: 0.03,
      bevelThickness: 0.03,
      bevelSegments: 2,
      curveSegments: 6,
    });
  })();
  const film = (i, { X, Y, k }, on) =>
    D.drawn({
      tile: D.plain,
      scale: 0.3,
      colour: [0.6, 0.6, 0.6],
      dark: 1,
      raw: 1,
      key: 'film',
      cell: 0.08,
      uniforms: {
        uOnn: on,
        uHue: { value: new T.Vector3(...hues[i % hues.length]) },
        uMid: { value: new T.Vector3(X, Y, 1 / k) },
      },
      head: 'uniform float uOnn;uniform vec3 uHue;uniform vec3 uMid;',
      extra:
        'vec2 q=(W.xy-uMid.xy)*vec2(.42,.6)*uMid.z;c=uHue*(.65+1.5*exp(-dot(q+vec2(0.,.35),q+vec2(0.,.35))*1.1))*(.85+.3*wn(vec3(W.xy*1.7,2.)));',
      after: 'glow+=c*(.35+1.15*uOnn);c*=.10;',
    });
  const plastic = new T.MeshPhysicalMaterial({ color: '#f3f1ea', roughness: 0.45 });
  return {
    zl,
    zs,
    stage: list
      .filter((s) => s.slide)
      .map(({ slide }, i) => {
        const { X, Y, k } = slide,
          lu = { value: 0 },
          f = mesh(frameG, plastic),
          pic = mesh(new T.PlaneGeometry(ww * k + 0.1, wh * k + 0.1), film(i, slide, lu), { cast: false }),
          fy = Y - (wh / 2) * k + 0.42 * Math.min(1, k),
          d = art(z, 10 + i, zs + 0.004),
          [w, h] = [S * k, SH * k];
        f.position.set(X, Y, zl + 0.02);
        f.scale.set(k, k, 1);
        pic.position.set(X, Y, zs);
        scene.add(f, pic);
        d.speed = 40;
        d.rule(X - (ww * k) / 2 + 0.1, fy, X + (ww * k) / 2 - 0.1, fy, { w: 0.06 });
        ledge(z, topOf(X - w / 2 + 0.1, X + w / 2 - 0.1, fy), { z: zs, stage: i });
        ledge(z, topOf(X - w / 2 + 0.15, X + w / 2 - 0.15, Y + h / 2), { z: zs });
        return { i, X, Y, k, w, h, ww: ww * k, fy, lu, d, on: 0 };
      }),
  };
}
