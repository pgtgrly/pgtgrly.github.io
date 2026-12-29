/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{surface}from'/remix/parts/surface.js';
const canvas=document.getElementById('sheet');
const ask=new URLSearchParams(location.search);
const keep=ask.has('u')||ask.has('still');
if(await surface(canvas,{preserveDrawingBuffer:keep})){
(["/remix/worlds/fude/fude.js","/remix/worlds/fude/air.js","/remix/worlds/fude/brush.js","/remix/worlds/fude/gpu.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/worlds/fude/wake.js","/remix/worlds/fude/chance.js","/remix/worlds/fude/boats.js","/remix/worlds/fude/farm.js","/remix/worlds/fude/cast.js","/remix/worlds/fude/crew.js","/remix/worlds/fude/hand.js","/remix/worlds/fude/pin.js","/remix/parts/reader.js","/remix/parts/page-turns.js","/remix/worlds/fude/ride.js","/remix/worlds/fude/stage.js","/remix/worlds/fude/sheet.js","/remix/worlds/fude/wash.js","/remix/worlds/fude/touch.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/fude/tune.js","/remix/parts/sound/score.js","/remix/worlds/fude/valley.js","/remix/worlds/fude/land.js","/remix/parts/kit/strokes.js","/remix/parts/kit/shape.js","/remix/worlds/fude/rocks.js","/remix/worlds/fude/pavilion.js","/remix/worlds/fude/trees.js","/remix/worlds/fude/yard.js","/remix/parts/marks.js","/remix/parts/speller.js","/remix/worlds/fude/view.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./fude.js'));
}else{
canvas.hidden=true;
document.documentElement.classList.add('plain','flat');
}
