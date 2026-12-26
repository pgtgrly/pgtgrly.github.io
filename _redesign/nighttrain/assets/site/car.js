/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The dining car itself: its walls and windows, the ceiling, the floor and the lamps on the wall.
import * as T from './kit/three.min.js';
import { at, box, can, join, pipe, sheet, V } from './kit/geo.js';
import { rounded } from './stock.js';

export const WIDE = 1.42; // a window
export const HIGH = 0.86;
export const SILL = 1.0;
export const BAY = 2.06; // from one window to the next

export function car(place) {
  const { wood, cream, brass } = place.stuff;
  const [x0, x1] = [-3.4, 3.4];
  const wall = new T.Shape();
  for (const [i, p] of [
    [x0, 0],
    [x1, 0],
    [x1, 2.12],
    [x0, 2.12],
  ].entries())
    i ? wall.lineTo(...p) : wall.moveTo(...p);
  for (const i of [-1, 0, 1])
    wall.holes.push(
      new T.Path(
        rounded(WIDE, HIGH, 0.1)
          .getPoints(8)
          .map((p) => new T.Vector2(p.x + i * BAY, p.y + SILL + HIGH / 2)),
      ),
    );
  place.add(new T.ExtrudeGeometry(wall, { depth: 0.07, bevelEnabled: false }), wood, 0, 0, -0.05);
  const rims = [];
  const beads = [];
  for (const i of [-1, 0, 1]) {
    const r = rounded(WIDE + 0.09, HIGH + 0.09, 0.14);
    r.holes.push(rounded(WIDE - 0.01, HIGH - 0.01, 0.095));
    rims.push(
      at(
        new T.ExtrudeGeometry(r, {
          depth: 0.024,
          bevelEnabled: true,
          bevelSize: 0.008,
          bevelThickness: 0.008,
          bevelSegments: 3,
          curveSegments: 10,
        }),
        i * BAY,
        SILL + HIGH / 2,
        0.02,
      ),
    );
    const p = rounded(WIDE, 0.6, 0.03);
    p.holes.push(rounded(WIDE - 0.05, 0.55, 0.02));
    beads.push(
      at(
        new T.ExtrudeGeometry(p, {
          depth: 0.012,
          bevelEnabled: true,
          bevelSize: 0.005,
          bevelThickness: 0.005,
          bevelSegments: 2,
        }),
        i * BAY,
        0.52,
        0.02,
      ),
    );
    // a strip of darker inlay between the windows
    beads.push(at(box(0.3, 0.9, 0.02, 0.008), (i + 0.5) * BAY, SILL + 0.44, 0.024));
  }
  place.add(join(rims), brass);
  place.add(join(beads), wood);
  place.add(box(x1 - x0, 0.05, 0.05, 0.012), brass, 0, 2.05, 0.03);
  place.add(
    sheet(2, 20, (u, w) => [
      x0 + u * (x1 - x0),
      2.1 + 0.5 * Math.sin((w * Math.PI) / 2),
      0.02 + 2.2 * (1 - Math.cos((w * Math.PI) / 2)) * 1,
    ]),
    cream.clone(),
  ).material.side = T.DoubleSide;
  place.add(
    join(
      Array.from({ length: 7 }, (_, i) =>
        pipe(
          Array.from({ length: 9 }, (_, k) =>
            V(
              x0 + 0.2 + i * 1.03,
              2.095 + 0.5 * Math.sin((k / 8) * 1.5708),
              0.03 + 2.2 * (1 - Math.cos((k / 8) * 1.5708)),
            ),
          ),
          0.012,
          6,
          30,
        ),
      ),
    ),
    brass,
  );
  // carpet
  const rug = place.stuff.cloth.clone();
  rug.onBeforeCompile = place.stuff.cloth.onBeforeCompile;
  rug.customProgramCacheKey = place.stuff.cloth.customProgramCacheKey;
  rug.color.setRGB(4.6, 0.62, 0.5);
  place.add(box(7, 0.02, 5), rug, 0, -0.01, 2.2);
  // pillar lamps
  place.shades = [];
  for (const i of [-1.5, -0.5, 0.5, 1.5]) {
    const x = i * BAY;
    place.add(
      join([
        pipe([V(x, SILL + 0.28, 0.04), V(x, SILL + 0.3, 0.12), V(x, SILL + 0.42, 0.13)], 0.008, 8, 12),
        at(can(0.03, 0.03, 0.02, 20), x, SILL + 0.28, 0.045, Math.PI / 2),
      ]),
      brass,
    );
    place.shades.push(shade(place, x, SILL + 0.5, 0.13, 0.62));
  }
}

// a pleated shade with a bulb in it: brightest at the height of the bulb
export function shade(place, x, y, z, size = 1, parent = place.scene) {
  const m = (place.shine ??= new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { uOn: { value: 1 } },
    vertexShader:
      'varying vec3 vP,vN;void main(){vP=position;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'varying vec3 vP,vN;uniform float uOn;void main(){float a=atan(vP.z,vP.x),f=.5+.5*sin(a*40.),e=.0046/dot(vP,vP)*(.7+.3*abs(vN.z))*mix(.62,1.14,f);gl_FragColor=vec4(vec3(1.,.50,.19)*min(e,2.2)*uOn*1.75+vec3(.02,.014,.01),1.);}',
  }));
  const g = sheet(120, 8, (u, v) => {
    const a = u * Math.PI * 2;
    const r = (0.105 - 0.05 * v) * (1 + 0.018 * Math.sin(a * 40));
    return [Math.cos(a) * r, 0.13 * v - 0.06, Math.sin(a) * r];
  });
  const s = place.add(g, m, x, y, z, parent);
  s.scale.setScalar(size);
  s.castShadow = false;
  return s;
}
