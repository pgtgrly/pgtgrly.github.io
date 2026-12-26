/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{apps}from'/remix/parts/apps.js';
import{game,tiles}from'/remix/parts/words.js';

export function showing(w){
const spelled=(app)=>app===game&&tiles.length>0;
const set=(app,now)=>{
const own=spelled(app);
w.word.show(own,now);
w.bomb.park(!own,now);
w.board.show(own?null:app,now);
};
if(!apps.app)return;
set(apps.app,true);
apps.on(({app})=>{
set(app,w.still);
w.noise('plate');
if(w.still)w.run(2);
});
if(w.still)return;

apps.words=async(old,now)=>{
now.style.opacity='0';
await w.flip(old.closest('.sign'),1.5,260);
old.removeAttribute('data-going');
now.style.opacity='';
w.flip(old.closest('.sign'),0);
};
}
