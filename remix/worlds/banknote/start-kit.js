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
await (["/remix/worlds/banknote/scene.js","/remix/parts/linking.js","/remix/parts/faces.js","/remix/worlds/banknote/banknote/gl.js","/remix/worlds/banknote/banknote/cut.js","/remix/worlds/banknote/banknote/note.js","/remix/worlds/banknote/banknote/scenes.js","/remix/worlds/banknote/banknote/burin.js","/remix/worlds/banknote/banknote/sheet.js","/remix/worlds/banknote/banknote/plates.js","/remix/worlds/banknote/banknote/front.js","/remix/worlds/banknote/banknote/octopus.js","/remix/worlds/banknote/banknote/forms.js","/remix/worlds/banknote/banknote/side.js","/remix/worlds/banknote/banknote/studio.js","/remix/worlds/banknote/banknote/bomb.js","/remix/worlds/banknote/banknote/botch.js","/remix/worlds/banknote/banknote/bodies.js","/remix/worlds/banknote/banknote/rig.js","/remix/worlds/banknote/banknote/sound.js","/remix/parts/sound/sound.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/banknote/tune.js","/remix/parts/sound/score.js","/remix/worlds/banknote/banknote/coin.js","/remix/parts/marks.js","/remix/worlds/banknote/banknote/dog.js","/remix/worlds/banknote/banknote/guest.js","/remix/worlds/banknote/banknote/machine.js","/remix/worlds/banknote/banknote/wheels.js","/remix/worlds/banknote/banknote/light.js","/remix/worlds/banknote/banknote/vine.js","/remix/worlds/banknote/banknote/dark.js","/remix/worlds/banknote/banknote/glow.js","/remix/worlds/banknote/banknote/tiny.js","/remix/worlds/banknote/banknote/snail.js","/remix/worlds/banknote/banknote/last.js","/remix/worlds/banknote/banknote/press.js","/remix/worlds/banknote/banknote/printing.js","/remix/worlds/banknote/banknote/folding.js","/remix/worlds/banknote/banknote/memory.js","/remix/worlds/banknote/banknote/type.js","/remix/worlds/banknote/banknote/doings.js","/remix/worlds/banknote/banknote/hand.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('/remix/worlds/banknote/scene.js')).catch((e)=>{
console.info('The world could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
