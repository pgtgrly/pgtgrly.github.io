/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import*as T from'/remix/parts/kit/three.min.js';

export{
D,
$,
$$,
root,
Qy,
pin,
calm,
held,
stops,
LAST,
blocks,
title,
said,
mend,
tidy,
plug,
dots,
K,
C,
flat,
};

const D=document,
$=(s,e=D)=>e.querySelector(s),
$$=(s,e=D)=>[...e.querySelectorAll(s)],
root=D.documentElement;
const Qy=new URLSearchParams(location.search),
pin=Qy.has('u')?+Qy.get('u'):null,
calm=matchMedia('(prefers-reduced-motion: reduce)'),
held=pin!=null&&Qy.has('still');
const stops=$$('.stop'),
LAST=stops.length-1,
blocks=$$('[data-at],[data-port]'),
title=D.title,
said=$('.after'),
mend=$('.mend'),
tidy=$('.tidy'),
plug=$('.plug'),
dots=$$('.line a'),
K=10,
C=new T.Color();
const able=()=>{
try{
const g=D.createElement('canvas').getContext('webgl2');
return(
!!g&&!!(g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float'))
);
}catch{
return false;
}
};
const flat=()=>{
root.classList.remove('js');
root.classList.add('flat');
D.title=title+' ready';
};

const start=()=>(["/remix/worlds/autoroute/scene.js","/remix/worlds/autoroute/state.js","/remix/worlds/autoroute/board.js","/remix/parts/kit/shape.js","/remix/worlds/autoroute/route.js","/remix/parts/kit/strokes.js","/remix/worlds/autoroute/shade.js","/remix/worlds/autoroute/stage.js","/remix/parts/dwell.js","/remix/worlds/autoroute/bench.js","/remix/worlds/autoroute/crew.js","/remix/parts/kit/geo.js","/remix/worlds/autoroute/parts.js","/remix/parts/kit/studio.js","/remix/parts/kit/look.js","/remix/worlds/autoroute/modules.js","/remix/worlds/autoroute/bang.js","/remix/worlds/autoroute/hands.js","/remix/worlds/autoroute/step.js","/remix/worlds/autoroute/moves.js","/remix/worlds/autoroute/glow.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js'));

if(!able())flat();
else
start().catch((e)=>{
flat();
throw e;
});
