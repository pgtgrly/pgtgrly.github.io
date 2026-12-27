/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const root=document.documentElement,
plain=()=>root.classList.remove('js','lit');
const able=()=>{
try{
const gl=document.createElement('canvas').getContext('webgl2');
if(!gl)return false;
const ok=gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)>6;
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
await (["/remix/worlds/halflight/scene.js","/remix/worlds/halflight/gl.js","/remix/worlds/halflight/make.js","/remix/worlds/halflight/font.js","/remix/worlds/halflight/draw.js","/remix/worlds/halflight/look.js","/remix/worlds/halflight/lots.js","/remix/worlds/halflight/ground.js","/remix/worlds/halflight/tree.js","/remix/worlds/halflight/square.js","/remix/worlds/halflight/house.js","/remix/worlds/halflight/wall.js","/remix/worlds/halflight/name.js","/remix/parts/faces.js","/remix/worlds/halflight/tower.js","/remix/worlds/halflight/houses.js","/remix/worlds/halflight/stand.js","/remix/worlds/halflight/props.js","/remix/worlds/halflight/middle.js","/remix/worlds/halflight/setts.js","/remix/worlds/halflight/chalk.js","/remix/worlds/halflight/cast.js","/remix/worlds/halflight/crew.js","/remix/worlds/halflight/people.js","/remix/worlds/halflight/print.js","/remix/worlds/halflight/light.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js')).catch((e)=>{
console.info('The square could not start, so the page is showing its words on paper.',e);
plain();
});
}else plain();
