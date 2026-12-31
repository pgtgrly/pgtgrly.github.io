from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import subprocess,glob
f='jobs/glyphs/passion-one-900.woff2'
t=TTFont(f); gs=t.getGlyphSet(); cm=t.getBestCmap(); u=t['head'].unitsPerEm
def path(ch,x,y,sx,sy):
    p=SVGPathPen(gs, ntos=lambda v:('%.1f'%v).rstrip('0').rstrip('.')); g=gs[cm[ord(ch)]]; g.draw(TransformPen(p,(sx/u,0,0,-sy/u,x,y))); return p.getCommands(), g.width/u*sx
sx,sy=45,68
a,w=path('P',0,0,sx,sy); b,w2=path('G',0,0,sx,sy)
print(w,w2, t['OS/2'].sCapHeight/u*sy)
total=w+w2; x0=(64-total)/2; base=53.5
a,_=path('P',x0,base,sx,sy); b,_=path('G',x0+w+.2,base,sx,sy)
svg=f'''<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <radialGradient id="glow" cx=".5" cy=".62" r=".62">
      <stop stop-color="#ff8a1f"/>
      <stop offset=".5" stop-color="#a53c0c"/>
      <stop offset="1" stop-color="#1c1210"/>
    </radialGradient>
    <linearGradient id="iron" x2="0" y2="1">
      <stop stop-color="#ffb63e"/>
      <stop offset=".34" stop-color="#ffe58c"/>
      <stop offset=".7" stop-color="#fffbe8"/>
    </linearGradient>
  </defs>
  <rect x="1" y="1" width="62" height="62" rx="9" fill="url(#glow)" stroke="#3b2a24" stroke-width="2"/>
  <path fill="#fffbe8" d="M50 1h6v9l-2 3H12l-2 5H6v-5l3-4h41Z"/>
  <g id="pg" fill="url(#iron)" stroke="#2a130a" stroke-width="1.6" paint-order="stroke" stroke-linejoin="round">
    <path d="{a}"/>
    <path d="{b}"/>
  </g>
</svg>
'''
open('out/foundry-icon.svg','w').write(svg); print(len(svg))
