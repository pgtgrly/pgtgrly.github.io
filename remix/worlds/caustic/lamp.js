/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{surface}from'/remix/parts/surface.js';
import{canvas,band,root}from'./page.js';

if(await surface(canvas,{depth:true})){
try{
if(band)await (["/remix/worlds/caustic/strip.js","/remix/worlds/caustic/start.js","/remix/parts/reader.js","/remix/parts/page-turns.js","/remix/parts/visible.js","/remix/worlds/caustic/gl.js","/remix/worlds/caustic/shaders/common.js","/remix/parts/faces.js","/remix/worlds/caustic/world.js","/remix/parts/kit/shape.js","/remix/worlds/caustic/place.js","/remix/worlds/caustic/light.js","/remix/worlds/caustic/solve.js","/remix/worlds/caustic/paint.js","/remix/worlds/caustic/glyphs.js","/remix/worlds/caustic/flock.js","/remix/worlds/caustic/shaders/flock.js","/remix/worlds/caustic/cloth.js","/remix/worlds/caustic/shaders/cloth.js","/remix/worlds/caustic/glasses.js","/remix/worlds/caustic/shaders/glasses.js","/remix/worlds/caustic/shaders/figures.js","/remix/worlds/caustic/shaders/show.js","/remix/worlds/caustic/draw.js","/remix/worlds/caustic/shaders/table.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./strip.js'));
else await (["/remix/worlds/caustic/main.js","/remix/worlds/caustic/start.js","/remix/parts/reader.js","/remix/parts/page-turns.js","/remix/parts/visible.js","/remix/worlds/caustic/gl.js","/remix/worlds/caustic/shaders/common.js","/remix/parts/faces.js","/remix/worlds/caustic/front.js","/remix/parts/kit/shape.js","/remix/worlds/caustic/world.js","/remix/worlds/caustic/place.js","/remix/worlds/caustic/light.js","/remix/worlds/caustic/solve.js","/remix/worlds/caustic/paint.js","/remix/worlds/caustic/glyphs.js","/remix/worlds/caustic/flock.js","/remix/worlds/caustic/shaders/flock.js","/remix/worlds/caustic/cloth.js","/remix/worlds/caustic/shaders/cloth.js","/remix/worlds/caustic/glasses.js","/remix/worlds/caustic/shaders/glasses.js","/remix/worlds/caustic/shaders/figures.js","/remix/worlds/caustic/shaders/show.js","/remix/worlds/caustic/draw.js","/remix/worlds/caustic/shaders/table.js","/remix/worlds/caustic/studio.js","/remix/parts/marks.js","/remix/worlds/caustic/duo.js","/remix/worlds/caustic/stage.js","/remix/worlds/caustic/figures.js","/remix/worlds/caustic/shaders/drawn.js","/remix/worlds/caustic/hands.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/caustic/tune.js","/remix/parts/sound/score.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./main.js'));
}catch(e){
root.classList.remove('js','lit','on');
console.info(
'The lamp could not start. Keeping the printed glass.',
String(e?.stack||e).slice(0,1200),
);
}
}
