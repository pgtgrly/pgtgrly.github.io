/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light: the hour of the day where you are on the road, the hills under it, a rainbow when the rain has just gone, and the lamps.
import * as T from '../kit/three.min.js';
import { clamp, smooth as ease } from '../kit/shape.js';
import { hour } from '../land/hours.js';
import { phase, roadX, share } from '../land/shape.js';
import { bulbs, headM, lampM } from '../trucks/materials.js';

const rainbow = (p) => ease(3.0, 3.35, p) * (1 - ease(3.6, 4, p));

function sunLamp(scene, fine) {
  const sun = new T.DirectionalLight('#fff', 4);
  sun.castShadow = true;
  // The moving shadow covers the same 28 metre square of road. Keep
  // the width of the penumbra as we change the size of the map.
  sun.shadow.mapSize.setScalar(fine ? 1536 : 960);
  sun.shadow.radius = fine ? 1.5 : 1.875;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 90 });
  scene.add(sun, sun.target);
  return sun;
}

export function light(w) {
  const { look, scene, cam } = w;
  const sky = look.sky({
    head: 'uniform vec4 uRidge;uniform float uBow;float rg(float a,float k){return sn(vec2(a*3.+k,k))*.6+sn(vec2(a*8.+k*3.,k))*.28+sn(vec2(a*23.,k*7.))*.12;}',
    extra:
      'float az=atan(d.x,-d.z);for(int i=0;i<3;i++){float fi=float(i),h=uRidge.x*(1.25-fi*.36)*(.35+rg(az+fi*2.,fi+2.)*1.15);float m=smoothstep(h+.0015,h-.0015,y);vec3 rc=mix(uRidge.yzw,uHor,.62-fi*.26)*(.95+(sn(vec2((az+fi*2.)*11.+y*34.,fi+4.+y*9.))-.5)*.34+(sn(vec2((az-fi)*27.-y*60.,y*30.))-.5)*.14);c=mix(c,rc,m*step(-.05,y));}float bw=acos(clamp(dot(d,normalize(vec3(-uSun.x*.55,-.22,uSun.z*-1.))),-1.,1.))/.7330;float bq=(bw-.95)/.055;if(bq>0.&&bq<1.)c+=uBow*sin(bq*3.1416)*clamp(vec3(1.5-abs(bq*4.-3.6),1.4-abs(bq*4.-2.1),1.5-abs(bq*4.-.7)),0.,1.)*.55*smoothstep(0.,.06,y);',
    uniforms: { uRidge: { value: new T.Vector4() }, uBow: { value: 0 } },
  });
  scene.add(sky);
  const K = look.skyU;
  const lens = look.lens;
  const sun = sunLamp(scene, !w.low);
  // your own headlamps, on the back of the truck in front, and a small lamp in the cab
  const beam = new T.SpotLight('#ffe6b8', 0, 90, 0.62, 0.7, 1.1);
  const cabLamp = new T.PointLight('#ffb870', 0, 6, 2);
  cabLamp.position.set(0, 0.1, -0.35);
  scene.add(beam, beam.target);
  cam.add(cabLamp);
  Object.assign(lens, {
    focus: 5,
    blur: 0.035,
    vignette: 0.55,
    grain: 0.018,
    sat: 1.12,
    glow: 1,
    ao: [0.7, 1.1, 40],
  });
  let now = hour(phase(w.S));
  let env = null;

  function heavens(p) {
    K.uSun.value.set(...now.d).normalize();
    for (const [u, k] of [
      ['uZen', 'zen'],
      ['uHor', 'hor'],
      ['uLow', 'low'],
      ['uGlow', 'glow'],
      ['uCloudC', 'cC'],
      ['uCloudD', 'cD'],
      ['uRidge', 'ridge'],
    ])
      K[u].value.set(...now[k]);
    K.uDisc.value.set(...now.sun).multiplyScalar(now.pow * 3);
    K.uCloud.value.set(now.cloud, 1, 0.006, 1);
    K.uStars.value = now.stars;
    K.uMoon.value.setScalar(now.moon * 0.8);
    K.uMoonD.value.set(0.42, 0.42, -0.8);
    K.uTime.value = w.t;
    K.uBow.value = share(3, p) * rainbow(p);
    // what shines is a picture of the sky, made again eight times in each stretch of road
    const key = Math.round(p * 8);
    if (key !== env) scene.environment = look.envFor((env = key));
    scene.environmentIntensity = now.env;
  }
  function lamps() {
    lampM.emissiveIntensity = 0.3 + now.head * 0.8 + w.brake * 2;
    headM.emissiveIntensity = 0.2 + now.head * 2.4;
    w.side.glow.emissiveIntensity = now.head * 3;
    const lit = Math.floor(w.t * 3) % 4;
    bulbs.forEach((b, i) => {
      b.emissiveIntensity = (0.25 + now.head * 1.1) * (lit === i || now.head < 0.5 ? 1.7 : 0.55);
    });
    beam.intensity = now.head * 5.5;
    cabLamp.intensity = now.head * 0.05;
  }
  function air(p) {
    const f = [...now.fog];
    // the dust of a truck you have just passed
    if (w.dust > 0.001) {
      for (let i = 0; i < 3; i++) f[i] *= 1.05;
      f[3] += 0.5 * w.dust ** 3;
    }
    lens.fog = f;
    lens.exposure = now.expo;
    lens.warm = now.warm;
    lens.fogBase = cam.position.y - 3;
    lens.fogFall = 0.02;
    lens.fogSky = 140;
    lens.fogSun = 0.3;
    lens.haze = 0;
    lens.rays = share(4, p) * 0.28;
    look.U.uSunD.value.copy(K.uSun.value);
    look.U.uSunC.value.set(...now.sun).multiplyScalar(0.7);
  }
  return {
    get now() {
      return now;
    },
    tick() {
      const p = phase(w.S + 30);
      now = hour(p, now);
      heavens(p);
      lamps();
      air(p);
      w.U.uWet.value = now.wet;
      const at = cam.position;
      sun.color.setRGB(...now.sun);
      sun.intensity = now.pow;
      sun.target.position.set(at.x, at.y - 1.5, at.z - 7);
      sun.position.copy(sun.target.position).addScaledVector(K.uSun.value, 45);
      if (K.uSun.value.y < 0.12) sun.position.y = Math.max(sun.position.y, sun.target.position.y + 6);
      sun.target.updateMatrixWorld();
      beam.position.set(at.x, at.y + (w.tall ? 3.6 : 1.9), at.z - 1.35);
      beam.target.position.set(roadX(w.S + 14) + w.x * 0.8, at.y - 2.2, at.z - 14);
      beam.target.updateMatrixWorld();
    },
    // 0 in the sun, 1 in the middle of the night
    get dark() {
      return clamp(now.head / 5);
    },
  };
}
