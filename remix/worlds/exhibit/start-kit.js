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
await (["/remix/worlds/exhibit/scene.js","/remix/worlds/exhibit/exhibit/gl.js","/remix/worlds/exhibit/exhibit/paint.js","/remix/worlds/exhibit/exhibit/clay.js","/remix/worlds/exhibit/exhibit/players.js","/remix/worlds/exhibit/exhibit/cast.js","/remix/worlds/exhibit/exhibit/sewing.js","/remix/worlds/exhibit/exhibit/cast-one.js","/remix/worlds/exhibit/exhibit/workshop.js","/remix/worlds/exhibit/exhibit/hallpaint.js","/remix/worlds/exhibit/exhibit/glass.js","/remix/worlds/exhibit/exhibit/mason.js","/remix/worlds/exhibit/exhibit/halls.js","/remix/worlds/exhibit/exhibit/rooms.js","/remix/parts/faces.js","/remix/worlds/exhibit/exhibit/trim.js","/remix/worlds/exhibit/exhibit/glasshouse.js","/remix/worlds/exhibit/exhibit/props.js","/remix/worlds/exhibit/exhibit/desk.js","/remix/worlds/exhibit/exhibit/greenroom.js","/remix/worlds/exhibit/exhibit/round.js","/remix/worlds/exhibit/exhibit/crew.js","/remix/worlds/exhibit/exhibit/company.js","/remix/worlds/exhibit/exhibit/plans.js","/remix/worlds/exhibit/exhibit/sound.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/exhibit/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
