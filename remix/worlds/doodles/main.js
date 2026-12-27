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
(["/remix/worlds/doodles/scene.js","/remix/parts/linking.js","/remix/parts/reader.js","/remix/worlds/doodles/doodles/gl.js","/remix/worlds/doodles/doodles/sheet.js","/remix/parts/kit/shape.js","/remix/worlds/doodles/doodles/shade.js","/remix/worlds/doodles/doodles/pictures.js","/remix/worlds/doodles/doodles/kinds.js","/remix/worlds/doodles/doodles/pen.js","/remix/worlds/doodles/doodles/hats.js","/remix/worlds/doodles/doodles/animals.js","/remix/worlds/doodles/doodles/plants.js","/remix/worlds/doodles/doodles/sky.js","/remix/worlds/doodles/doodles/things.js","/remix/parts/kit/strokes.js","/remix/worlds/doodles/doodles/cat.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js')).catch((e)=>{
console.warn(e);
document.documentElement.classList.remove('deep','lit');
});
