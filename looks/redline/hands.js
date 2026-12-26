/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const SHORT=260;
const STILL=9;

export class Hands{

constructor({hold,free,press}){
let down=null;
let timer=0;
const end=()=>{
clearTimeout(timer);
down=null;
free();
};
addEventListener('pointerdown',(e)=>{
if(!e.isPrimary||e.target.closest('.words, .tools, .exits, .skip'))return;
down=[e.clientX,e.clientY,performance.now()];
if(e.pointerType==='mouse')timer=setTimeout(hold,SHORT);
});
addEventListener('pointerup',(e)=>{
const from=down;
end();
if(!from||performance.now()-from[2]>SHORT)return;
if(Math.hypot(e.clientX-from[0],e.clientY-from[1])<STILL)press(e.clientX,e.clientY);
});
for(const what of['pointercancel','blur'])addEventListener(what,end);
}
}
