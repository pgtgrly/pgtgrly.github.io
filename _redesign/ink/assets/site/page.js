// Pages other than the front one: the title is written with the brush, and the strip above it is marbled.
// Marbling has exact mathematics: a new drop pushes everything already on the water outward by area,
// and a comb drags it sideways, falling off with distance. Every point of every ring goes through each move in turn.
import { rng, writeHeading } from './brush.js';

// A tab opened in the background can start with no size. Wait until there's something to measure.
if (!innerWidth || !innerHeight) await new Promise(go => { const look = () => { if (innerWidth && innerHeight) { removeEventListener('resize', look); go(); } }; addEventListener('resize', look); });

const cv = document.querySelector('[data-marble]'), h1 = document.querySelector('h1');
const seedOf = t => [...t].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;

function marble() {
  const W = cv.clientWidth, H = cv.clientHeight, k = Math.min(devicePixelRatio || 1, 2); cv.width = W * k; cv.height = H * k; const x = cv.getContext('2d'); x.scale(k, k);
  const R = rng(seedOf(cv.dataset.marble)), sets = [['#15161d', '#22398f', '#1b8fd0'], ['#15161d', '#c21d3c', '#dd9400'], ['#22398f', '#0b7a80', '#15161d'], ['#7a2a86', '#c21d3c', '#22398f'], ['#0b7a80', '#4d7a2c', '#15161d']], inks = sets[seedOf(cv.dataset.marble) % sets.length], paper = '#f4f5f4';
  const rings = [], centres = Math.max(3, Math.round(W / 300)); // drops fall in turn at a few places, ink then clear, so rings nest
  const spots = Array.from({ length: centres }, (_, i) => [W * (i + .3 + R() * .4) / centres, H * (.15 + R() * .7)]), per = 16;
  for (let n = 0; n < centres * per; n++) {
    const [sx, sy] = spots[n % centres], cx = sx + (R() - .5) * 26, cy = sy + (R() - .5) * 20, r = Math.min(64, 26 + W * .022) * (.75 + R() * .5), r2 = r * r;
    for (const g of rings) for (let i = 0; i < g.p.length; i += 2) { const dx = g.p[i] - cx, dy = g.p[i + 1] - cy, f = Math.sqrt(1 + r2 / (dx * dx + dy * dy || 1e-6)); g.p[i] = cx + dx * f; g.p[i + 1] = cy + dy * f; }
    const m = 520, p = new Float32Array(m * 2); for (let i = 0; i < m; i++) { const a = i / m * Math.PI * 2; p[i * 2] = cx + Math.cos(a) * r; p[i * 2 + 1] = cy + Math.sin(a) * r; }
    const round = Math.floor(n / centres); rings.push({ c: round % 2 ? paper : inks[(round >> 1) % 3 === 2 && R() < .5 ? 2 : (round >> 1) % inks.length], p });
  }
  // breath across the water, then two pulls of a comb
  const pulls = [[.25 + R() * .3, 40, 90], [-.35 - R() * .2, -34, 70], [Math.PI / 2 + (R() - .5) * .3, 58, 44]];
  for (const [a, z, u] of pulls) { const nx = -Math.sin(a), ny = Math.cos(a), mx = Math.cos(a), my = Math.sin(a), at = R() * 200; for (const g of rings) for (let i = 0; i < g.p.length; i += 2) { const d = g.p[i] * nx + g.p[i + 1] * ny + at, s = z * Math.sin(d / u) ; g.p[i] += mx * s; g.p[i + 1] += my * s; } }
  x.fillStyle = paper; x.fillRect(0, 0, W, H); for (const g of rings) { x.fillStyle = g.c; x.beginPath(); for (let i = 0; i < g.p.length; i += 2) x[i ? 'lineTo' : 'moveTo'](g.p[i], g.p[i + 1]); x.closePath(); x.fill(); }
  // fibres of the paper show through the ink
  x.lineCap = 'round'; for (let i = 0; i < W * H / 420; i++) { let px = R() * W, py = R() * H, th = R() * 7; x.globalAlpha = .05 + R() * .16; x.strokeStyle = R() < .75 ? '#fff' : '#15161d'; x.lineWidth = .4 + R() * .7; x.beginPath(); x.moveTo(px, py); for (let j = 0; j < 5; j++) { th += (R() - .5) * .5; px += Math.cos(th) * 7; py += Math.sin(th) * 7; x.lineTo(px, py); } x.stroke(); } x.globalAlpha = 1;
}
if (cv) marble(); if (h1) writeHeading(h1, '#15161d', !matchMedia('(prefers-reduced-motion: reduce)').matches && !/still/.test(location.search));
let w = innerWidth, t; addEventListener('resize', () => { if (innerWidth === w) return; clearTimeout(t); t = setTimeout(() => { w = innerWidth; if (cv) marble(); if (h1) { h1.textContent = h1.textContent; writeHeading(h1, '#15161d', false); } }, 200); });
