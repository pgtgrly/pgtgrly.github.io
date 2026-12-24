// Pictures the light can read: words to freeze into ice, a slice of lime, the studio's mark on a sweet.
import { MARK } from './mark.js';
const face = (s, w = 800) => `${w} ${s}px ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", "Hiragino Maru Gothic ProN", Nunito, "Varela Round", "Trebuchet MS", "DejaVu Sans", sans-serif`;
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
// a long name is set on two lines where it has a capital or a space in the middle
const split = s => { const p = s.trim().split(/\s+|(?<=[a-z])(?=[A-Z])/); if (p.length < 2) return s.length > 9 ? [s.slice(0, Math.ceil(s.length / 2)), s.slice(Math.ceil(s.length / 2))] : [s]; const k = Math.ceil(p.length / 2); return [p.slice(0, k).join(' '), p.slice(k).join(' ')]; };
export function frozen(project, z = 512) {
  const [c, x] = sheet(z * 8, z); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, z); x.fillStyle = x.strokeStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
  const lines = split(project); let s = z * .5; x.font = face(100); s = Math.min(z * .46, ...lines.map(l => z * .84 * 100 / x.measureText(l).width)); x.font = face(s); lines.forEach((l, i) => { const m = x.measureText('H'), cap = (m.actualBoundingBoxAscent || s * .7), y = z / 2 + cap / 2 + (i - (lines.length - 1) / 2) * s * .98; x.fillText(l, z / 2, y); x.lineWidth = s * .03; x.strokeText(l, z / 2, y); });
  [...'CATER'].forEach((l, i) => { x.font = face(z * .74, 900); const m = x.measureText(l), cap = m.actualBoundingBoxAscent - m.actualBoundingBoxDescent || z * .52; x.fillText(l, z * (i + 1.5), z / 2 + cap / 2); x.lineWidth = z * .028; x.strokeText(l, z * (i + 1.5), z / 2 + cap / 2); });
  return c;
}
export function lime(R, z = 512) {
  const [c, x] = sheet(z, z), h = z / 2, r = h * .985; x.fillStyle = '#1f5a12'; x.fillRect(0, 0, z, z); const g = x.createRadialGradient(h, h, r * .86, h, h, r); g.addColorStop(0, '#e9f2b4'); g.addColorStop(.35, '#cfe58c'); g.addColorStop(.55, '#7fb536'); g.addColorStop(1, '#2c6d14'); x.fillStyle = g; x.beginPath(); x.arc(h, h, r, 0, 7); x.fill(); x.fillStyle = '#eef5c4'; x.beginPath(); x.arc(h, h, r * .885, 0, 7); x.fill();
  const n = 10; for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + .07 * (R() - .5), b = (i + 1) / n * 6.2832, m = (a + b) / 2, w = (b - a) / 2 - .035; x.save(); x.beginPath(); const p = (t, k) => [h + Math.cos(t) * r * k, h + Math.sin(t) * r * k]; x.moveTo(...p(m, .10)); x.lineTo(...p(m - w, .72)); x.quadraticCurveTo(...p(m - w, .845), ...p(m - w * .6, .845)); for (let k = -6; k <= 6; k++) x.lineTo(...p(m + w * k / 10, .85)); x.quadraticCurveTo(...p(m + w, .845), ...p(m + w, .72)); x.closePath(); x.fillStyle = '#9cc93a'; x.fill(); x.clip();
    for (let k = 0; k < 90; k++) { const t = m + (R() - .5) * 2 * w, d = .16 + R() * .70, l = .05 + R() * .11, q = R(); x.strokeStyle = q < .5 ? `rgba(214,240,120,${.25 + R() * .4})` : `rgba(96,150,24,${.2 + R() * .35})`; x.lineWidth = z * (.004 + R() * .010); x.lineCap = 'round'; x.beginPath(); x.moveTo(...p(t, d)); x.lineTo(...p(t + (m - t) * .1, d + l)); x.stroke(); } x.restore(); }
  x.fillStyle = '#f3f7d6'; x.beginPath(); x.arc(h, h, r * .075, 0, 7); x.fill(); return c;
}
export function sweet(z = 512) { const [c, x] = sheet(z, z); x.fillStyle = '#F4F0E6'; x.fillRect(0, 0, z, z); x.scale(z / 64, z / 64); for (const [f, d] of MARK) { x.fillStyle = f; x.fill(new Path2D(d)); } return c; }
