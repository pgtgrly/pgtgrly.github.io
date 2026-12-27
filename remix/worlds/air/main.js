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
(["/remix/worlds/air/scene.js","/remix/worlds/air/air/gl.js","/remix/parts/linking.js","/remix/worlds/air/air/flow.js","/remix/worlds/air/air/lens.js","/remix/worlds/air/air/things.js","/remix/parts/kit/strokes.js","/remix/parts/kit/shape.js","/remix/parts/kit/mascot-flat.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js')).catch((e)=>{
document.documentElement.classList.remove('deep','lit');
reportError(e);
});
