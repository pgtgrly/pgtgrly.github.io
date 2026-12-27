/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const able=()=>{
try{
const g=document.createElement('canvas').getContext('webgl2');
g?.getExtension('WEBGL_lose_context')?.loseContext();
return!!g;
}catch{
return false;
}
};
if(able())
(["/remix/worlds/erased/scene.js","/remix/worlds/erased/coal/gl.js","/remix/parts/linking.js","/remix/worlds/erased/coal/sheet.js","/remix/worlds/erased/coal/marks.js","/remix/worlds/erased/coal/figures.js","/remix/parts/kit/strokes.js","/remix/parts/kit/shape.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js')).catch((e)=>{
console.warn(e);
document.documentElement.classList.remove('deep','lit');
});
