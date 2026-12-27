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
await (["/remix/worlds/colony/tour.js","/remix/parts/kit/three.min.js","/remix/worlds/colony/shape.js","/remix/worlds/colony/insects.js","/remix/worlds/colony/species.js","/remix/worlds/colony/body.js","/remix/worlds/colony/lighter.js","/remix/worlds/colony/look.js","/remix/worlds/colony/land.js","/remix/worlds/colony/ants.js","/remix/worlds/colony/nest.js","/remix/worlds/colony/field.js","/remix/worlds/colony/toys.js","/remix/parts/kit/geo.js","/remix/parts/kit/shape.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/parts/kit/strokes.js","/remix/worlds/colony/canopy.js","/remix/worlds/colony/raid.js","/remix/worlds/colony/flight.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./tour.js')).catch((e)=>{
console.warn('The colony could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
