/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const root=document.documentElement,
plain=()=>root.classList.remove('js','lit');
const able=()=>{
try{
const gl=document.createElement('canvas').getContext('webgl2');
if(!gl)return false;
const ok=
!!gl.getExtension('EXT_color_buffer_float')||!!gl.getExtension('EXT_color_buffer_half_float');
gl.getExtension('WEBGL_lose_context')?.loseContext();
return ok;
}catch{
return false;
}
};
const sized=()=>
new Promise((go)=>{
const look=()=>{
if(innerWidth&&innerHeight){
removeEventListener('resize',look);
go();
}
};
addEventListener('resize',look);
look();
});
if(able()){
await sized();
await (["/remix/worlds/stepwell/scene.js","/remix/parts/kit/world.js","/remix/parts/kit/three.min.js","/remix/parts/kit/shape.js","/remix/parts/kit/look.js","/remix/parts/kit/nature.js","/remix/parts/kit/geo.js","/remix/parts/kit/life.js","/remix/worlds/stepwell/well.js","/remix/parts/kit/strokes.js","/remix/worlds/stepwell/lighter.js","/remix/worlds/stepwell/land.js","/remix/worlds/stepwell/gallery.js","/remix/worlds/stepwell/folk.js","/remix/worlds/stepwell/langur.js","/remix/worlds/stepwell/bombs.js","/remix/parts/kit/studio.js","/remix/worlds/stepwell/inks.js","/remix/worlds/stepwell/pours.js","/remix/worlds/stepwell/falls.js","/remix/worlds/stepwell/lamps.js","/remix/worlds/stepwell/monsoon.js","/remix/worlds/stepwell/words-in-clay.js","/remix/parts/kit/letters.js","/remix/worlds/stepwell/crew.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/stepwell/under.js","/remix/worlds/stepwell/night.js","/remix/worlds/stepwell/year.js","/remix/parts/dwell.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/stepwell/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
