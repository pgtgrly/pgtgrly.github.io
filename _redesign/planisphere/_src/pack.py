# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
# all figures -> assets/site/plates.js (the drawings) and figures.js (what is needed to frame them)
import json,base64,struct,sys
root=sys.argv[1]+'/'
tint={'Tau':[.96,.46,.40],'Leo':[1.0,.70,.32],'UMa':[.50,.66,1.0],'Sco':[1.0,.36,.30],'Cyg':[.55,.82,1.0],'Peg':[.74,.62,1.0],'CMa':[.62,.80,1.0],'Crv':[.45,.92,.80]}
hang={'Tau':'head: [-1, 0]','Leo':'head: [.97, .25]','UMa':'head: [.98, .2]','Sco':'free: 1','Cyg':'free: 1','Peg':'head: [-.95, .3]','CMa':'head: [.2, .98]','Crv':'head: [0, 1]'}
idx=[];pl=[]
for k in tint:
    o=json.load(open(f'out_{k}.json')); b=base64.b64decode(o['data']); n=b[0]; i=1; pts=[]
    for _ in range(n):
        c,x,y=struct.unpack_from('<HHH',b,i); i+=6; pts.append((x,y))
        for _ in range(c-1):
            dx,dy=struct.unpack_from('<bb',b,i); i+=2; x+=dx; y+=dy; pts.append((x,y))
    P=[(o['box'][0]+x/32,o['box'][1]+y/32) for x,y in pts]
    if k=='Peg': P=[p for p in P if p[0]<20 or p[1]>6]
    if k=='Crv': P=[p for p in P if p[0]<22.5]
    P=sorted(set(P)); cr=lambda a,b,c:(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    def half(q):
        h=[]
        for p in q:
            while len(h)>1 and cr(h[-2],h[-1],p)<=.35: h.pop()
            h.append(p)
        return h[:-1]
    H=half(P)+half(P[::-1]); s=o['flip']
    idx.append(f"  {k}: {{ box: {json.dumps(o['box'])}, turn: {s}, tint: {json.dumps(tint[k])}, {hang[k]}, edge: {json.dumps([[round(x*s,1),round(y*s,1)] for x,y in H],separators=(',',':'))} }},")
    pl.append(f"  {k}: '{o['data']}',"); print(k,len(H),len(o['data']))
open(root+'figures.js','w').write("""// Eight figures drawn over their own stars. Box and edge are in degrees from the middle of each constellation: x to the right, y towards north, turned round for the horse, who hangs upside down.
// Head is the way it faces, or free if it can hang any way up. The drawings themselves are in plates.js: each was modelled as a solid, lit from the upper left, and engraved by a program: outlines, then rings and hairs on the shadow side.
export const FIGURES = {
"""+'\n'.join(idx)+"\n};\n")
open(root+'plates.js','w').write("""// The engraved lines: for each figure its edge, a coarse map of light and shade, and its strokes as points with widths, packed small. figures.js says what they are.
const DATA = {
"""+'\n'.join(pl)+"""
};
export function open(id, [x0, y0, x1, y1]) {
  const s = atob(DATA[id]), b = Uint8Array.from(s, c => c.charCodeAt(0)), near = v => v > 127 ? v - 256 : v; let i = 1; const u16 = () => b[i++] | b[i++] << 8, line = wide => { const n = u16(); let x = u16(), y = u16(); const p = [[x0 + x / 32, y0 + y / 32, wide ? b[i++] / 64 : 0]]; for (let k = 1; k < n; k++) { x += near(b[i++]); y += near(b[i++]); p.push([x0 + x / 32, y0 + y / 32, wide ? b[i++] / 64 : 0]); } return p; };
  const rim = Array.from({ length: b[0] }, () => line(false)), w = b[i++], h = b[i++], light = new Float32Array(w * h); for (let k = 0; k < w * h; k += 2) { const v = b[i++]; light[k] = (v & 15) / 15; if (k + 1 < w * h) light[k + 1] = (v >> 4) / 15; }
  return { rim, w, h, light, strokes: Array.from({ length: u16() }, () => line(true)) };
}
// draw one at so many pixels to a degree: the ink on one canvas, and on a quarter size one the light in it, the order it appears in, and its shape
export function print(id, fig, stars, S) {
  const [x0, y0, x1, y1] = fig.box, P = open(id, fig.box), W = Math.round((x1 - x0) * S), H = Math.round((y1 - y0) * S), sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, ink = sheet(W, H), g = ink.getContext('2d'), X = x => (x - x0) / (x1 - x0) * W, Y = y => (y1 - y) / (y1 - y0) * H, k = Math.max(.058 * S, 1.02);
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round'; for (const q of P.strokes) { const n = q.length - 1; for (let i = 0; i <= n; i++) { const a = q[Math.max(0, i - 1)], b = q[i], c = q[Math.min(n, i + 1)], w = b[2] * k; if (w < .05) continue; g.lineWidth = Math.max(.35, w); g.globalAlpha = Math.min(1, w * 1.5 + .1); g.beginPath(); g.moveTo(X(i ? (a[0] + b[0]) / 2 : b[0]), Y(i ? (a[1] + b[1]) / 2 : b[1])); g.quadraticCurveTo(X(b[0]), Y(b[1]), X(i < n ? (b[0] + c[0]) / 2 : b[0]), Y(i < n ? (b[1] + c[1]) / 2 : b[1])); g.stroke(); } }
  const w = W >> 2, h = H >> 2, small = sheet(P.w, P.h), wash = sheet(w, h), f = wash.getContext('2d', { willReadFrequently: true }), im = new ImageData(P.w, P.h); P.light.forEach((v, i) => im.data.set([v * 255, v * 255, v * 255, 255], i * 4)); small.getContext('2d').putImageData(im, 0, 0); f.imageSmoothingQuality = 'high'; f.drawImage(small, 0, 0, w, h); f.globalCompositeOperation = 'destination-in'; f.beginPath(); for (const q of P.rim) q.forEach((p, i) => f[i ? 'lineTo' : 'moveTo'](X(p[0]) / 4, Y(p[1]) / 4)); f.fill('evenodd');
  const d = f.getImageData(0, 0, w, h).data, out = new Uint8Array(w * h * 4), at = stars.map(([x, y]) => [X(x * fig.turn) / 4, Y(y * fig.turn) / 4]), D = new Float32Array(w * h); let far = 1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let m = 1e9; for (const s of at) m = Math.min(m, (s[0] - x) ** 2 + (s[1] - y) ** 2); const o = y * w + x; D[o] = Math.sqrt(m); if (d[o * 4 + 3] > 20) far = Math.max(far, D[o]); }
  for (let o = 0; o < w * h; o++) { const x = o % w, y = o / w | 0, n = Math.sin(x * .13 + Math.sin(y * .11) * 2) * .5 + Math.sin(y * .17 + Math.sin(x * .07) * 3) * .5; out[o * 4] = d[o * 4]; out[o * 4 + 1] = Math.max(0, Math.min(255, D[o] / far * 225 + n * 14 + 14)); out[o * 4 + 2] = d[o * 4 + 3]; out[o * 4 + 3] = 255; } return { ink, wash: out, w, h };
}
""")
