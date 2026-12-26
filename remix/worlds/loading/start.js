/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const root=document.documentElement;
const plain=(e)=>{
if(e)console.info('The glass could not start, so the page is showing its words alone.',e);
root.classList.remove('js','lit');
fill();
};
function fill(){

const parts=[...document.querySelectorAll('.tube .fill path')],
out=document.querySelector('.count span');
if(!parts.length)return;
root.classList.add('filling');
let was=-1;
const show=()=>{
const h=document.documentElement.scrollHeight-innerHeight,
p=h>40?Math.min(1,scrollY/h):1;
if(Math.abs(p-was)<0.0005)return;
was=p;
for(const e of parts){
const a=+e.dataset.a,
b=+e.dataset.b,
k=Math.max(0,Math.min(1,(p-a)/(b-a)));
e.style.strokeDasharray=k+' 2';
e.style.visibility=k?'':'hidden';
}
if(out)out.textContent=Math.round(p*100)+'%';
};
let asked=0;
const soon=()=>{
if(!asked)
asked=requestAnimationFrame(()=>{
asked=0;
show();
});
};
addEventListener('scroll',soon,{passive:true});
addEventListener('resize',soon);
show();
}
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
const go=()=>{
if(!innerWidth||!innerHeight)return addEventListener('resize',go,{once:true});
import('./scene.js').catch(plain);
};
if(!document.querySelector('.front'))fill();
else if(able())go();
else plain();
