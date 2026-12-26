/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{pin,root}from'./page.js';

const able=()=>{
try{
const gl=document.createElement('canvas').getContext('webgl2'),
ok=gl&&gl.getExtension('EXT_color_buffer_float');
gl?.getExtension('WEBGL_lose_context')?.loseContext();
return!!ok;
}catch{
return false;
}
};
const plain=(e)=>{
if(e)reportError(e);
root.classList.remove('js','lit');
if(pin!=null)document.title+=' ready';
};
const sized=()=>
new Promise((go)=>{
const f=()=>{
if(innerWidth&&innerHeight){
removeEventListener('resize',f);
go();
}
};
addEventListener('resize',f);
f();
});
const breath=()=>
new Promise((go)=>{
requestAnimationFrame(()=>setTimeout(go));
setTimeout(go,250);
});
if(able()){
await sized();
await breath();
try{
await import('./scene.js');
}catch(e){
plain(e);
}
}else plain();
