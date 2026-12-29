/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{surface}from'/remix/parts/surface.js';

const table=document.querySelector('.table');
const antialias=!document.documentElement.hasAttribute('data-low-power');
if(await surface(table,{depth:true,colour:false,alpha:true,antialias})){
(["/remix/worlds/origami/origami.js","/remix/parts/reader.js","/remix/worlds/origami/page.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/parts/faces.js","/remix/worlds/origami/light.js","/remix/worlds/origami/shaders.js","/remix/worlds/origami/scene.js","/remix/worlds/origami/turn.js","/remix/worlds/origami/paper.js","/remix/worlds/origami/bake.js","/remix/worlds/origami/fold.js","/remix/worlds/origami/stops.js","/remix/worlds/origami/way.js","/remix/worlds/origami/wear.js","/remix/worlds/origami/inks.js","/remix/worlds/origami/bang.js","/remix/worlds/origami/moves.js","/remix/worlds/origami/show.js","/remix/worlds/origami/duo.js","/remix/worlds/origami/stamp.js","/remix/worlds/origami/printing.js","/remix/worlds/origami/prints.js","/remix/parts/marks.js","/remix/worlds/origami/name.js","/remix/worlds/origami/fibre.js","/remix/worlds/origami/tune.js","/remix/parts/sound/score.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./origami.js'));
}else{
document.documentElement.classList.add('flat');
}
