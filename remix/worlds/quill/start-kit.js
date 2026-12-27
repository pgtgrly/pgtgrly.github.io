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
await (["/remix/worlds/quill/scene.js","/remix/parts/reader.js","/remix/worlds/quill/gpu.js","/remix/parts/linking.js","/remix/worlds/quill/stage.js","/remix/worlds/quill/strips/coils.js","/remix/worlds/quill/strips/light.js","/remix/worlds/quill/strips/paper.js","/remix/parts/kit/shape.js","/remix/worlds/quill/strips/ribbons.js","/remix/worlds/quill/strips/card.js","/remix/worlds/quill/strips/lens.js","/remix/worlds/quill/layout.js","/remix/worlds/quill/pictures/name.js","/remix/worlds/quill/letters/alphabet.js","/remix/worlds/quill/letters/field.js","/remix/worlds/quill/letters/fills.js","/remix/worlds/quill/pictures/sheet.js","/remix/worlds/quill/strips/springs.js","/remix/worlds/quill/ink.js","/remix/worlds/quill/pictures/path.js","/remix/worlds/quill/pictures/peacock.js","/remix/worlds/quill/pictures/balloons.js","/remix/worlds/quill/pictures/roofs.js","/remix/worlds/quill/pictures/hedge.js","/remix/worlds/quill/pictures/bloom.js","/remix/worlds/quill/pictures/studio.js","/remix/worlds/quill/pictures/crew.js","/remix/worlds/quill/pictures/puppet.js","/remix/worlds/quill/pictures/marks.js","/remix/parts/marks.js","/remix/worlds/quill/pictures/wave.js","/remix/parts/sound/sound.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/quill/tune.js","/remix/parts/sound/score.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/quill/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
