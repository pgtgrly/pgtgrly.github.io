/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const words=JSON.parse(document.getElementById('site-words')?.textContent||'{}');
export default words;


export const cast={robot:words.studio?.cast?.robot??'',dog:words.studio?.cast?.dog??''};



export const list=words.studio?.apps??[];


export const game=list[0]??null;


export const guest=game?.guest??'';



export const spelling=(app)=>{
const[first='',second='']=(app?.spell??[]).map((word)=>String(word).toUpperCase());
return{before:first,after:second.startsWith(first)?second:first};
};
export const{before,after}=spelling(game);


export const tiles=[...after].map((letter,i)=>({letter,i,late:i>=before.length}));



export const read=(places)=>places.map((i)=>after[i]).join('');
export const mixed=(times)=>{
const places=tiles.map((tile)=>tile.i);
if(times%4===0)return places;
for(let i=places.length-1,r=times*7919+13;i>0;i--){
r=(r*48271)%2147483647;
const j=r%(i+1);
[places[i],places[j]]=[places[j],places[i]];
}
return read(places)===after?places.reverse():places;
};
