/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{asked,canvas,pinned,root}from'./slime/page.js';

const plain=()=>root.classList.remove('js','lit');
const start=async()=>{
if(!innerWidth||!innerHeight||!canvas.clientHeight)
return addEventListener('resize',start,{once:true});
try{
root.classList.add('lit');
const{begin,photograph}=await (["/remix/worlds/slime/slime/loop.js","/remix/parts/kit/shape.js","/remix/worlds/slime/slime/plate/plate.js","/remix/worlds/slime/slime/plate/lay.js","/remix/worlds/slime/slime/mould/grid.js","/remix/worlds/slime/slime/mould/food.js","/remix/worlds/slime/slime/mould/ground.js","/remix/worlds/slime/slime/plate/letters.js","/remix/parts/kit/strokes.js","/remix/worlds/slime/slime/plate/mark.js","/remix/parts/marks.js","/remix/worlds/slime/slime/plate/crew.js","/remix/worlds/slime/slime/plate/dog.js","/remix/worlds/slime/slime/plate/path.js","/remix/worlds/slime/slime/plate/dog-shape.js","/remix/worlds/slime/slime/plate/figure.js","/remix/worlds/slime/slime/plate/comb.js","/remix/worlds/slime/slime/plate/robot.js","/remix/worlds/slime/slime/plate/robot-shape.js","/remix/worlds/slime/slime/plate/life.js","/remix/worlds/slime/slime/mould/mould.js","/remix/worlds/slime/slime/mould/front.js","/remix/worlds/slime/slime/mould/flow.js","/remix/worlds/slime/slime/mould/ties.js","/remix/worlds/slime/slime/plate/drops.js","/remix/worlds/slime/slime/plate/hands.js","/remix/worlds/slime/slime/plate/table.js","/remix/worlds/slime/slime/dish/dish.js","/remix/worlds/slime/slime/glsl.js","/remix/worlds/slime/slime/bench.js","/remix/worlds/slime/slime/dish/trail.js","/remix/worlds/slime/slime/dish/crawl.glsl.js","/remix/worlds/slime/slime/dish/coat.js","/remix/worlds/slime/slime/dish/skin.glsl.js","/remix/worlds/slime/slime/dish/look.glsl.js","/remix/worlds/slime/slime/dish/bits.glsl.js","/remix/worlds/slime/slime/plate/lines.js","/remix/worlds/slime/slime/plate/things.js","/remix/worlds/slime/slime/tools.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./slime/loop.js'));
await begin();
if(!pinned)return;
canvas.style.transition='none';
await document.fonts.ready;
requestAnimationFrame(()=>{
photograph(+asked.get('u')||0,+(asked.get('warm')||20));
document.title+=' ready';
});
}catch{
plain();
}
};
start();
