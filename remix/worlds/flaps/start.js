/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{surface}from'/remix/parts/surface.js';

const ask=new URLSearchParams(location.search);
const preserveDrawingBuffer=
ask.has('u')||ask.has('still')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const antialias=!document.documentElement.hasAttribute('data-low-power');
if(
await surface(document.querySelector('.wall'),{
depth:true,
colour:false,
antialias,
preserveDrawingBuffer,
})
){
(["/remix/worlds/flaps/flaps.js","/remix/parts/reader.js","/remix/parts/faces.js","/remix/worlds/flaps/hand.js","/remix/worlds/flaps/eye.js","/remix/worlds/flaps/wall/paint.js","/remix/parts/kit/shape.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/flaps/stage.js","/remix/worlds/flaps/hall/hall.js","/remix/worlds/flaps/hall/parts.js","/remix/worlds/flaps/hall/route.js","/remix/worlds/flaps/hall/sign.js","/remix/worlds/flaps/crew/wheel.js","/remix/worlds/flaps/wall/gl.js","/remix/worlds/flaps/crew/glsl.js","/remix/worlds/flaps/wall/glsl/common.js","/remix/worlds/flaps/crew/figures.js","/remix/worlds/flaps/crew/puppet.js","/remix/worlds/flaps/pages/end.js","/remix/worlds/flaps/pictures/pair.js","/remix/worlds/flaps/pictures/painter.js","/remix/worlds/flaps/pages/page.js","/remix/worlds/flaps/pages/name.js","/remix/worlds/flaps/wall/blocks.js","/remix/worlds/flaps/pages/actor.js","/remix/worlds/flaps/pages/strip.js","/remix/worlds/flaps/pages/studio.js","/remix/worlds/flaps/pictures/bomb.js","/remix/parts/marks.js","/remix/parts/speller.js","/remix/worlds/flaps/pictures/parts.js","/remix/worlds/flaps/pages/show.js","/remix/worlds/flaps/pages/crew.js","/remix/worlds/flaps/pages/talks.js","/remix/worlds/flaps/pages/listing.js","/remix/worlds/flaps/pictures/index.js","/remix/worlds/flaps/pictures/posts.js","/remix/worlds/flaps/pictures/talks.js","/remix/worlds/flaps/pages/writing.js","/remix/worlds/flaps/pictures/cast.js","/remix/worlds/flaps/pictures/botch.js","/remix/worlds/flaps/pictures/fetch.js","/remix/worlds/flaps/wall/board.js","/remix/worlds/flaps/hall/glsl/air.js","/remix/worlds/flaps/hall/glsl/iron.js","/remix/worlds/flaps/wall/glsl/cards.js","/remix/worlds/flaps/wall/glsl/drums.js","/remix/worlds/flaps/wall/shapes.js","/remix/worlds/flaps/wall/cards.js","/remix/worlds/flaps/wall/grid.js","/remix/worlds/flaps/wall/print.js","/remix/parts/kit/strokes.js","/remix/worlds/flaps/wall/reel.js","/remix/worlds/flaps/tune.js","/remix/parts/sound/score.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./flaps.js'));
}else{
document.documentElement.classList.add('plain');
}
