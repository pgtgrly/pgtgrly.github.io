/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const able=()=>{
try{
const g=document.createElement('canvas').getContext('webgl2'),
ok=!!g?.getExtension('EXT_color_buffer_float');
g?.getExtension('WEBGL_lose_context')?.loseContext();
return ok;
}catch{
return false;
}
},
none=(e)=>{
if(e)console.warn(e);
document.documentElement.classList.remove('deep','lit');
document.body.style.setProperty('--band','4.5rem');
};
if(able())import('./scene.js').catch(none);
else none();
