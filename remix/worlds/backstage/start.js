/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const root=document.documentElement,
plain=()=>root.classList.remove('js','live');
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
await (["/remix/worlds/backstage/main.js","/remix/parts/kit/three.min.js","/remix/parts/kit/shape.js","/remix/worlds/backstage/house.js","/remix/parts/kit/look.js","/remix/worlds/backstage/crew.js","/remix/parts/kit/geo.js","/remix/worlds/backstage/wood.js","/remix/worlds/backstage/hero.js","/remix/worlds/backstage/glyph.js","/remix/worlds/backstage/parts.js","/remix/parts/faces.js","/remix/worlds/backstage/moves.js","/remix/worlds/backstage/cast.js","/remix/worlds/backstage/room.js","/remix/worlds/backstage/board.js","/remix/worlds/backstage/studio.js","/remix/parts/kit/studio.js","/remix/worlds/backstage/partners.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/backstage/talks.js","/remix/worlds/backstage/tower.js","/remix/worlds/backstage/bow.js","/remix/worlds/backstage/sound.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./main.js')).catch((e)=>{
console.info('The page could not be turned, so it stays as it is.',e);
plain();
});
}else plain();
