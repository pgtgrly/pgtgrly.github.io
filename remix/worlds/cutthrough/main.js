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
(["/remix/worlds/cutthrough/scene.js","/remix/parts/reader.js","/remix/worlds/cutthrough/cut/gl.js","/remix/parts/linking.js","/remix/worlds/cutthrough/cut/crew.js","/remix/worlds/cutthrough/cut/shapes.js","/remix/worlds/cutthrough/cut/paper.js","/remix/worlds/cutthrough/cut/worlds.js","/remix/parts/kit/strokes.js","/remix/parts/kit/shape.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js')).catch((e)=>{
console.warn(e);
document.documentElement.classList.remove('deep','lit');
});
