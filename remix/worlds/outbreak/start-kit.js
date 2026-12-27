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
await (["/remix/worlds/outbreak/scene.js","/remix/parts/kit/three.min.js","/remix/parts/kit/look.js","/remix/parts/kit/shape.js","/remix/parts/faces.js","/remix/parts/sound/sound.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/outbreak/tune.js","/remix/parts/sound/score.js","/remix/worlds/outbreak/screen.js","/remix/worlds/outbreak/glsl.js","/remix/worlds/outbreak/tiny.js","/remix/worlds/outbreak/tube.js","/remix/worlds/outbreak/machine.js","/remix/parts/kit/geo.js","/remix/parts/kit/studio.js","/remix/worlds/outbreak/matter.js","/remix/worlds/outbreak/room.js","/remix/worlds/outbreak/jar.js","/remix/worlds/outbreak/hues.js","/remix/worlds/outbreak/panels.js","/remix/worlds/outbreak/hand.js","/remix/worlds/outbreak/loose.js","/remix/worlds/outbreak/stand.js","/remix/worlds/outbreak/desktops.js","/remix/worlds/outbreak/pen.js","/remix/parts/kit/strokes.js","/remix/worlds/outbreak/name.js","/remix/worlds/outbreak/sheet.js","/remix/worlds/outbreak/find.js","/remix/worlds/outbreak/talks.js","/remix/worlds/outbreak/files.js","/remix/worlds/outbreak/studio.js","/remix/worlds/outbreak/painter.js","/remix/parts/marks.js","/remix/worlds/outbreak/crew.js","/remix/worlds/outbreak/end.js","/remix/worlds/outbreak/clean.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/outbreak/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
