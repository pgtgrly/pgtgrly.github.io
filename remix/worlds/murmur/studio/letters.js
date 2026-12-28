/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


const calm=matchMedia('(prefers-reduced-motion: reduce)');
let wing,until;
export function change(old,now,d){
clearTimeout(until);
wing?.cancel();
wing=null;
if(calm.matches)return;
const title=now.querySelector('h3');
if(!title)return;
wing=title.animate(
[
{transform:'translate('+ -d*12+'px,-5px) scaleY(.74) rotate('+ -d*2+'deg)'},
{transform:'translate(0,1px) scaleY(1.03)',offset:0.7},
{transform:'none'},
],
{duration:190,easing:'ease-out'},
);
const active=wing;
const stop=()=>{
if(wing!==active)return;
clearTimeout(until);
wing=null;
active.cancel();
};
active.onfinish=stop;
until=setTimeout(stop,280);
}
