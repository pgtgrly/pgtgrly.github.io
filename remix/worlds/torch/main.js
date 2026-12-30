/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{surface}from'/remix/parts/surface.js';
const html=document.documentElement;
if(await surface(document.querySelector('.tomb'),{depth:true,colour:'half'})){
(["/remix/worlds/torch/tomb.js","/remix/parts/kit/three.min.js","/remix/parts/reader.js","/remix/parts/page-turns.js","/remix/parts/kit/look.js","/remix/parts/kit/shape.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/parts/kit/fetch.js","/remix/parts/kit/warm.js","/remix/worlds/torch/carve.js","/remix/worlds/torch/flame.js","/remix/worlds/torch/light.js","/remix/worlds/torch/lamps.js","/remix/worlds/torch/clay.js","/remix/worlds/torch/panel.js","/remix/worlds/torch/party.js","/remix/worlds/torch/shade.js","/remix/worlds/torch/stock.js","/remix/worlds/torch/pattern.js","/remix/worlds/torch/wall.js","/remix/worlds/torch/signs.js","/remix/worlds/torch/story.js","/remix/worlds/torch/walk.js","/remix/parts/dwell.js","/remix/worlds/torch/page.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/torch/rooms.js","/remix/worlds/torch/room-name.js","/remix/worlds/torch/bodies.js","/remix/worlds/torch/slab.js","/remix/worlds/torch/compass.js","/remix/worlds/torch/crew.js","/remix/worlds/torch/figures.js","/remix/worlds/torch/room-work.js","/remix/worlds/torch/room-talks.js","/remix/worlds/torch/room-writing.js","/remix/worlds/torch/rows.js","/remix/worlds/torch/room-studio.js","/remix/parts/marks.js","/remix/worlds/torch/studio-things.js","/remix/parts/faces.js","/remix/parts/speller.js","/remix/worlds/torch/room-last.js","/remix/worlds/torch/room-out.js","/remix/worlds/torch/tune.js","/remix/parts/sound/score.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./tomb.js')).catch((e)=>{
console.info('Reading the painted wall without the torch.',e);
html.classList.remove('js','lit','developing');
html.classList.add('flat');
document.title+=' ready';
});
}else{
html.classList.remove('js');
document.title+=' ready';
}
