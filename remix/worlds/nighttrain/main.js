/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{surface}from'/remix/parts/surface.js';
const html=document.documentElement;
if(await surface(document.querySelector('.window'),{depth:true,colour:'half'})){
(["/remix/worlds/nighttrain/train.js","/remix/parts/dwell.js","/remix/parts/kit/look.js","/remix/parts/kit/three.min.js","/remix/parts/kit/shape.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/parts/kit/fetch.js","/remix/parts/kit/warm.js","/remix/parts/reader.js","/remix/worlds/nighttrain/page.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/nighttrain/tune.js","/remix/parts/sound/score.js","/remix/worlds/nighttrain/tunnel.js","/remix/worlds/nighttrain/stops.js","/remix/worlds/nighttrain/window.js","/remix/worlds/nighttrain/breath.js","/remix/worlds/nighttrain/hand.js","/remix/worlds/nighttrain/capitals.js","/remix/worlds/nighttrain/digits.js","/remix/worlds/nighttrain/glass.js","/remix/worlds/nighttrain/land.js","/remix/worlds/nighttrain/cutouts.js","/remix/worlds/nighttrain/folk.js","/remix/worlds/nighttrain/room.js","/remix/worlds/nighttrain/stock.js","/remix/parts/kit/geo.js","/remix/worlds/nighttrain/crew.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/nighttrain/water.js","/remix/worlds/nighttrain/corridor.js","/remix/worlds/nighttrain/pane.js","/remix/worlds/nighttrain/place.js","/remix/parts/kit/mirror.js","/remix/worlds/nighttrain/yard.js","/remix/worlds/nighttrain/floods.js","/remix/worlds/nighttrain/shunt.js","/remix/worlds/nighttrain/platform.js","/remix/parts/faces.js","/remix/worlds/nighttrain/weather.js","/remix/worlds/nighttrain/standing.js","/remix/worlds/nighttrain/boards.js","/remix/worlds/nighttrain/left.js","/remix/worlds/nighttrain/bunk.js","/remix/worlds/nighttrain/town.js","/remix/worlds/nighttrain/dining.js","/remix/worlds/nighttrain/misted.js","/remix/parts/marks.js","/remix/worlds/nighttrain/trolley.js","/remix/parts/kit/studio.js","/remix/parts/speller.js","/remix/worlds/nighttrain/china.js","/remix/worlds/nighttrain/car.js","/remix/worlds/nighttrain/tail.js","/remix/worlds/nighttrain/dawn.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./train.js')).catch((e)=>{
html.classList.remove('js','ready');
html.classList.add('flat');
console.error(e);
});
}else{
html.classList.remove('js','ready');
html.classList.add('flat');
document.title+=' ready';
}
