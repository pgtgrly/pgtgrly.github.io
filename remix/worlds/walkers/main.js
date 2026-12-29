/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{surface}from'/remix/parts/surface.js';
const plain=()=>{
const root=document.documentElement;
root.classList.remove('deep','lit');
root.classList.add('flat');
};
if(await surface(document.querySelector('.view'),{colour:false}))
(["/remix/worlds/walkers/scene.js","/remix/parts/reader.js","/remix/parts/visible.js","/remix/parts/linking.js","/remix/worlds/walkers/walk/gl.js","/remix/worlds/walkers/walk/hall.js","/remix/parts/faces.js","/remix/worlds/walkers/walk/runner.js","/remix/worlds/walkers/walk/body.js","/remix/parts/kit/strokes.js","/remix/parts/kit/shape.js","/remix/worlds/walkers/walk/crew.js","/remix/worlds/walkers/walk/learn.js","/remix/worlds/walkers/walk/school.js","/remix/worlds/walkers/walk/mould.js","/remix/parts/marks.js","/remix/parts/speller.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js')).catch((e)=>{
console.info('The hall could not start. The notices stay on plain paper.',e);
plain();
});
else plain();
