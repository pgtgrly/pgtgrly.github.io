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

for(const n of[
'/remix/parts/kit/three.min',
'./tour',
'./shape',
'./insects',
'./look',
'./land',
'./ants',
'./nest',
'./field',
'./canopy',
'./toys',
'/remix/parts/kit/mascot',
]){
const l=document.createElement('link');
l.rel='modulepreload';
l.href=new URL(`${n}.js`,import.meta.url);
document.head.append(l);
}
await sized();
await import('./tour.js').catch((e)=>{
console.warn('The colony could not start, so the page is showing its labels alone.',e);
plain();
});
}else plain();
