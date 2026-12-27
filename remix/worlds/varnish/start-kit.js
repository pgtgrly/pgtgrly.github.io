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
await (["/remix/worlds/varnish/scene.js","/remix/parts/kit/three.min.js","/remix/worlds/varnish/still.js","/remix/parts/kit/geo.js","/remix/parts/kit/shape.js","/remix/worlds/varnish/roman.js","/remix/worlds/varnish/dark.js","/remix/worlds/varnish/paints.js","/remix/worlds/varnish/things.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/varnish/shapes.js","/remix/parts/kit/strokes.js","/remix/worlds/varnish/grapes.js","/remix/parts/kit/studio.js","/remix/parts/kit/world.js","/remix/parts/kit/look.js","/remix/worlds/varnish/easel.js","/remix/worlds/varnish/panel.js","/remix/worlds/varnish/church.js","/remix/worlds/varnish/nave.js","/remix/worlds/varnish/vault.js","/remix/worlds/varnish/air.js","/remix/worlds/varnish/talk.js","/remix/parts/kit/life.js","/remix/worlds/varnish/rack.js","/remix/worlds/varnish/hand.js","/remix/worlds/varnish/wall.js","/remix/parts/faces.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/varnish/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
