/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{loaded}from'/remix/parts/faces.js';

const root=document.documentElement;
const able=()=>{
try{
const gl=document.createElement('canvas').getContext('webgl2'),
ok=
gl&&(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
gl?.getExtension('WEBGL_lose_context')?.loseContext();
return!!ok;
}catch{
return false;
}
};
const sized=()=>
new Promise((go)=>{
const look=()=>{
if(!innerWidth||!innerHeight)return;
removeEventListener('resize',look);
go();
};
addEventListener('resize',look);
look();
});

const plain=()=>root.classList.remove('js','lit');
await loaded;
if(able()){
await sized();
await (["/remix/worlds/bricks/bricks/scene.js","/remix/parts/kit/shape.js","/remix/worlds/bricks/bricks/now.js","/remix/worlds/bricks/bricks/room.js","/remix/parts/kit/three.min.js","/remix/parts/kit/look.js","/remix/worlds/bricks/bricks/plastic.js","/remix/worlds/bricks/bricks/pieces.js","/remix/worlds/bricks/bricks/set.js","/remix/worlds/bricks/bricks/box.js","/remix/worlds/bricks/bricks/order.js","/remix/worlds/bricks/bricks/crew.js","/remix/worlds/bricks/bricks/builds/board.js","/remix/worlds/bricks/bricks/builds/name.js","/remix/worlds/bricks/bricks/animals.js","/remix/worlds/bricks/bricks/letters.js","/remix/worlds/bricks/bricks/builds/rocket.js","/remix/worlds/bricks/bricks/builds/stage.js","/remix/worlds/bricks/bricks/builds/writer.js","/remix/worlds/bricks/bricks/builds/studio.js","/remix/worlds/bricks/bricks/dots.js","/remix/worlds/bricks/bricks/builds/rainbow.js","/remix/worlds/bricks/bricks/apps.js","/remix/parts/marks.js","/remix/worlds/bricks/bricks/flight.js","/remix/worlds/bricks/bricks/falling.js","/remix/worlds/bricks/bricks/sounds.js","/remix/parts/sound/sound.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/bricks/tune.js","/remix/parts/sound/score.js","/remix/worlds/bricks/bricks/sorting.js","/remix/worlds/bricks/bricks/view.js","/remix/worlds/bricks/bricks/loose.js","/remix/worlds/bricks/bricks/support.js","/remix/worlds/bricks/bricks/dog.js","/remix/worlds/bricks/bricks/booklet.js","/remix/worlds/bricks/bricks/tiles.js","/remix/worlds/bricks/bricks/botch.js","/remix/worlds/bricks/bricks/typing.js","/remix/worlds/bricks/bricks/doings.js","/remix/worlds/bricks/bricks/hand.js","/remix/worlds/bricks/bricks/buttons.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./bricks/scene.js')).catch(plain);
}else plain();
