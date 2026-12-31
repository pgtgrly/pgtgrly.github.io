from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.boundsPen import BoundsPen
import json
f=TTFont('jobs/glyphs/amarante-400.woff2'); gs=f.getGlyphSet(); cm=f.getBestCmap(); out={}
for ch in 'PRANVGH':
    g=gs[cm[ord(ch)]]; p=RecordingPen(); g.draw(p); b=BoundsPen(gs); g.draw(b); out[ch]=dict(ops=p.value,b=b.bounds,w=g.width)
json.dump(dict(upm=f['head'].unitsPerEm,g=out),open('out/beetles-glyphs.json','w'))
print({k:(v['b'],v['w'],len(v['ops'])) for k,v in out.items()})
