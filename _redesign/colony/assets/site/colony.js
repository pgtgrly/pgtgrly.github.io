// The tour. Scrolling moves one camera through one world; the animals live there whether or not you are looking.
import * as T from './three.min.js';
import { clamp, mix, smooth, rng, TAU } from './shape.js';
import { Herd, insectClock } from './insects.js';
import { Look, wind } from './look.js';
import { Land, PLACE } from './land.js';
import { Name, Trail, Bits } from './ants.js';

// A tab opened in the background can start with no size. Wait until there's something to measure.
if (!innerWidth || !innerHeight) await new Promise(go => { const look = () => { if (innerWidth && innerHeight) { removeEventListener('resize', look); go(); } }; addEventListener('resize', look); });

const q = new URLSearchParams(location.search), still = q.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.querySelector('canvas'), look = new Look(canvas, { still }), scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .06, 700); look.bake(); scene.add(look.sky());
const sun = new T.DirectionalLight('#ffe9c8', 4.2), aim = new T.Object3D(); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.target = aim; scene.add(sun, aim); const SUN = new T.Vector3(-.42, .62, -.62).normalize(); look.skyU.uSun.value.copy(SUN); scene.environment = look.envFor(0, 0); scene.environmentIntensity = .75;
const land = new Land(look), herd = new Herd(scene), bits = new Bits(scene); scene.add(land.group);
for (const _ of land.survey()); for (const _ of land.tiles()); for (const _ of land.dress()); const name = new Name(land), trail = new Trail(land);
const fit = () => { look.size(innerWidth, innerHeight, Math.min(devicePixelRatio, 2)); cam.aspect = innerWidth / innerHeight; }; fit(); addEventListener('resize', fit);
const num = k => q.get(k)?.split(',').map(Number), V = { p: num('p') || [0, 62, 74], t: num('t') || [0, 0, 34], fov: +(q.get('fov') || 32), blur: +(q.get('blur') || .4), r: +(q.get('r') || 46) }, view = q.has('p') ? '' : 'name';
const go = +(q.get('go') || 0); for (let i = 0; i < +(q.get('pre') || 40); i++) { name.update(.05, go, null); trail.update(.05, null); }
cam.fov = V.fov; cam.position.set(...V.p); if (view !== 'name') cam.position.y += land.y(V.p[0], V.p[2]); V.t[1] += land.y(V.t[0], V.t[2]); cam.lookAt(...V.t); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
look.lens.focus = cam.position.distanceTo(new T.Vector3(...V.t)); look.lens.blur = V.blur; look.lens.exposure = +(q.get('ev') || 1); aim.position.set(...V.t); sun.position.copy(SUN).multiplyScalar(80).add(aim.position); Object.assign(sun.shadow.camera, { left: -V.r, right: V.r, top: V.r, bottom: -V.r, near: 1, far: 170 }); sun.shadow.camera.updateProjectionMatrix();
herd.begin(cam, look.H, .01); bits.begin(); name.draw(herd, bits); trail.draw(herd, bits); herd.end(); bits.end(); look.render(scene, cam); console.info('tris', look.tris, 'calls', look.calls, 'ants', herd.total, 'made in', Math.round(performance.now())); document.title = 'ready';
