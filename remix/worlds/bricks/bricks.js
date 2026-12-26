/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{loaded}from'/remix/parts/faces.js';

const root=document.documentElement;
const able=()=>{
try{
const gl=document.createElement('canvas').getContext('webgl2'),
ok=
gl&&(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
gl?.getExtension('WEBGL_lose_context')?.loseContext();
return!!ok;
}catch{
return false;
}
};
const sized=()=>
new Promise((go)=>{
const look=()=>{
if(!innerWidth||!innerHeight)return;
removeEventListener('resize',look);
go();
};
addEventListener('resize',look);
look();
});

const plain=()=>root.classList.remove('js','lit');
await loaded;
if(able()){
await sized();
await import('./bricks/scene.js').catch(plain);
}else plain();
