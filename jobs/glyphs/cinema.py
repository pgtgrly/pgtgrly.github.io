try:
    from fontTools.ttLib import TTFont
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.transformPen import TransformPen
    from fontTools.pens.boundsPen import BoundsPen
    f=TTFont('jobs/glyphs/limelight-400.woff2')
    gs=f.getGlyphSet(); cm=f.getBestCmap()
    for ch in 'PG':
        g=gs[cm[ord(ch)]]; b=BoundsPen(gs); g.draw(b); print(ch,b.bounds,g.width,f['head'].unitsPerEm)
    from fontTools.pens.basePen import BasePen
    def path(ch,x0,y0,w,h):
        g=gs[cm[ord(ch)]]; b=BoundsPen(gs); g.draw(b); a,c,d,e=b.bounds
        sx=w/(d-a); sy=h/(e-c)
        p=SVGPathPen(gs, ntos=lambda v: ('%.1f'%v).rstrip('0').rstrip('.'))
        g.draw(TransformPen(p,(sx,0,0,-sy,x0-a*sx,y0+e*sy))); return p.getCommands()
    P=path('P',92,118,150,276); G=path('G',256,112,170,288)
    svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
<defs><radialGradient id="a" cx=".5" cy=".42" r=".72"><stop stop-color="#e2413f"/><stop offset=".6" stop-color="#a5182a"/><stop offset="1" stop-color="#5a0a1a"/></radialGradient></defs>
<rect width="512" height="512" rx="96" fill="#1a0a10"/>
<path fill="url(#a)" d="M72 30H440V482H72z"/>
<path fill="#ffd98a" d="{''.join(f'M22 {y}h30a8 8 0 0 1 0 0v34h-30zM460 {y}h30v34h-30z' for y in range(52,430,75))}"/>
<g id="pg" fill="#fff3d6"><path d="{P}"/><path d="{G}"/></g>
</svg>
'''
    svg=svg.replace('h30a8 8 0 0 1 0 0v34h-30z','h30v34h-30z')
    open('out/cinema-icon.svg','w').write(svg); print(len(svg))
except Exception as e: print('ERR',e)
