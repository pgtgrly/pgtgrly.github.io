/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{surface}from'/remix/parts/surface.js';
if(
await surface(document.querySelector('.view'),{
antialias:!document.documentElement.hasAttribute('data-low-power'),
stencil:true,
colour:false,
})
)
(["/remix/worlds/cutthrough/scene.js","/remix/parts/visible.js","/remix/worlds/cutthrough/cut/emblem.js","/remix/parts/marks.js","/remix/worlds/cutthrough/cut/crew.js","/remix/worlds/cutthrough/cut/shapes.js","/remix/parts/reader.js","/remix/worlds/cutthrough/cut/gl.js","/remix/parts/linking.js","/remix/worlds/cutthrough/cut/paper.js","/remix/worlds/cutthrough/cut/worlds.js","/remix/parts/kit/strokes.js","/remix/parts/kit/shape.js","/remix/parts/speller.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js')).catch((e)=>{
console.warn(e);
document.documentElement.classList.remove('deep','lit');
});
