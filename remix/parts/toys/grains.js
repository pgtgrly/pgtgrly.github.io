/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */












import{NUMBERS,STEP,Toy,clamp}from'./play.js';

export const WALL=255;

const CELLS={full:6144,light:3456};
const FLOW=4.4;
const LAYER=330;
const FULL=0.36;
const START=0.17;
const GRAVITY=2.2;
const POUR=1.5;
const TILT=0.3;
const BIG=0.62;
const TIP=1.3;
const ROLL=14;
const DROP=4;
const AIR=236;

export class Grains extends Toy{
name='grains';

constructor({colours=4,cells,mouth=0.5,...options}={}){
super({...options,most:240});
this.colours=colours;
this.mouth=mouth;
const many=cells??CELLS[this.level]??CELLS.light;
this.cols=Math.max(16,Math.round(Math.sqrt(many*this.wide)));
this.rows=Math.max(16,Math.round(many/this.cols));
this.field=new Uint8Array(this.cols*this.rows);
this.air=[];
this.count=0;
this.poured=0;
this.drained=0;
this.moving=0;
this.turns=0;
this.tilt=0;
this.tip=0;
this.lean=0;
this.pours=[];
this.owed=0;
this.telling=330;
this.heap(START);
}


get cell(){
return 1/this.rows;
}


heap(part){
const{cols,rows,colours}=this;
const half=cols*Math.max(this.mouth,1-this.mouth);
const flat=Math.max(2,(cols*rows*part-half*half*0.62)/cols);
const tall=cols*rows*part>half*half*0.62?half:Math.sqrt((cols*rows*part)/0.62);
for(let x=0;x<cols;x++){
const high=Math.round(
flat+Math.max(0,tall-Math.abs(x+0.5-cols*this.mouth))*0.62+Math.sin(x*0.31)*0.6,
);
for(let y=1;y<=Math.min(high,rows);y++)
this.set(
x,
rows-y,
colours-(Math.floor((high-y)/(y<4?9:6)+(x%2)*0.12)%colours),
);
}
this.poured=this.lay=this.count;
}

set(x,y,colour){
this.field[y*this.cols+x]=colour;
this.count++;
}

wall(x,y,w,h){
const{cols,rows}=this;
for(let j=Math.max(0,Math.floor(y*rows));j<Math.min(rows,Math.ceil((y+h)*rows));j++)
for(let i=Math.max(0,Math.floor(x*cols));i<Math.min(cols,Math.ceil((x+w)*cols));i++){
if(this.field[j*cols+i]&&this.field[j*cols+i]!==WALL)(this.count--,this.drained++);
this.field[j*cols+i]=WALL;
}
}

tap(x,y){
const{cols,rows,field}=this;
const cx=clamp(Math.floor(x*cols),1,cols-2);
const cy=clamp(Math.floor(y*rows),0,rows-1);
if(!field[cy*cols+cx]||field[cy*cols+cx]===WALL)
return void this.pours.push({x,y:Math.max(0,y-0.04),for:POUR});

for(let j=0;j<rows;j++)
for(let i=cx-1;i<=cx+1;i++){
const at=j*cols+i;
if(!field[at]||field[at]===WALL||this.air.length>=AIR)continue;
const deep=j/rows;
this.air.push({
x:((i+0.5)/cols)*this.wide,
y:(j+0.5)/rows,
vx:this.roll.between(-0.5,0.5),
vy:-this.roll.between(0.5,1.5)*(1.1-deep*0.3),
c:field[at],
});
field[at]=0;
this.count--;
}
this.say('slide',x,y,0.8);
}

tick(){
if(this.progress<0.3)this.done=false;
if(this.progress>=BIG&&!this.done){
this.done=true;
this.tip=TIP;
}
this.tip=Math.max(0,this.tip-STEP);
const to=this.tip?1:clamp(this.speed*0.8,-1,1);
this.tilt+=(to-this.tilt)*0.09;
this.lean=this.tilt*TILT;
if(!this.closed)
this.stream(this.mouth+0.16*Math.sin(this.age*0.5)*Math.sin(this.age*0.13+1),0,1);
for(const p of this.pours){
this.stream(p.x,p.y,1.6);
p.for-=STEP;
}
this.pours=this.pours.filter((p)=>p.for>0);
this.fall();
const moved=this.run()+this.run();
this.moving=moved;
if(moved>40)this.say('slide',0.5,0.8,clamp(moved/400));
this.draw();
}

stream(x,y,much){
if(this.age%0.2<STEP)this.say('pour',x,y,much);
this.owed+=FLOW*much*(this.level==='full'?1:0.6);
while(this.owed>=1){
this.owed--;
if(this.air.length>=AIR)continue;
const colour=1+(Math.floor((this.poured-this.lay)/LAYER)%this.colours);
this.air.push({
x:x*this.wide+this.roll.between(-0.9,0.9)*this.cell,
y:y+this.roll()*0.03,
vx:this.roll.between(-0.02,0.02),
vy:0.3+this.roll()*0.1,
c:colour,
});
this.poured++;
if(this.count>this.field.length*FULL)this.drain();
}
}


drain(){
const{cols,rows,field}=this;
for(let k=0;k<8;k++){
const at=(rows-1)*cols+Math.floor(this.roll()*cols);
if(!field[at]||field[at]===WALL)continue;
field[at]=0;
this.count--;
this.drained++;
return;
}
}

fall(){
const{cols,rows,field}=this;
this.air=this.air.filter((g)=>{
g.vy+=GRAVITY*STEP;
g.vx+=GRAVITY*Math.sin(this.lean)*STEP;
const from=g.y;
g.x+=g.vx*STEP;
g.y+=g.vy*STEP;
if(g.x<0||g.x>this.wide)((g.vx*=-0.5),(g.x=clamp(g.x,0,this.wide)));
if(g.vy<0)return true;
const x=clamp(Math.floor((g.x/this.wide)*cols),0,cols-1);
const last=Math.min(rows-1,Math.floor(g.y*rows));
for(let y=Math.max(0,Math.floor(from*rows));y<=last;y++){
if(!field[y*cols+x]&&y<rows-1)continue;

let up=field[y*cols+x]?y-1:y;
while(up>=0&&field[up*cols+x])up--;
if(up<0)return true;
this.set(...this.settleAt(x,up),g.c);
return false;
}
return true;
});
}


settleAt(x,y){
const{cols,rows,field}=this;
const free=(i,j)=>i>=0&&i<cols&&j<rows&&!field[j*cols+i];
for(let k=0;k<ROLL;k++){
const d=(x+y+k+this.turns)&1?1:-1;
if(free(x,y+1))y++;
else if(free(x+d,y)&&free(x+d,y+1))((x+=d),y++);
else if(free(x-d,y)&&free(x-d,y+1))((x-=d),y++);
else break;
}
return[x,y];
}


run(){
const{cols,rows,field}=this;
this.turns++;
const flip=this.turns&1;

const loose=this.moving>(this.loose?10:40);
this.loose=loose;
const grip=(d)=>{
const lean=this.tilt*d;
return lean>0.62?6:lean>0.4?3:lean<-0.4?0:loose?2:1;
};
const right=grip(1);
const left=grip(-1);
let moved=0;
for(let y=rows-2;y>=0;y--){
const row=y*cols;
for(let k=0;k<cols;k++){
const x=flip?k:cols-1-k;
const c=field[row+x];
if(!c||c===WALL)continue;
let to=-1;
if(!field[row+cols+x]){
to=row+cols+x;
for(let k=2;k<=DROP&&to+cols<field.length&&!field[to+cols];k++)to+=cols;
}else if(y&&field[row-cols+x]&&field[row+x-1]&&field[row+x+1])
continue;
else{
const d=(x+y+this.turns)&1?1:-1;
to=this.slide(x,y,d,d>0?right:left);
if(to<0)to=this.slide(x,y,-d,d>0?left:right);
}
if(to<0)continue;
field[to]=c;
field[row+x]=0;
moved++;
}
}
return moved;
}


slide(x,y,d,grip){
const{cols,rows,field}=this;
const free=(i,j)=>i>=0&&i<cols&&j<rows&&!field[j*cols+i];
if(!free(x+d,y))return-1;
if(free(x+d,y+1))return(y+1)*cols+x+d;
if(!grip||!free(x+2*d,y))return-1;
if(free(x+2*d,y+1))return grip>1||free(x+3*d,y+2)?(y+1)*cols+x+2*d:-1;
for(let k=3;k<=grip;k++){
if(!free(x+k*d,y))return-1;
if(free(x+k*d,y+1))return(y+1)*cols+x+k*d;
}
return-1;
}

draw(){
const size=this.cell*1.15;
for(let i=0;i<this.most;i++){
const g=this.air[i];
if(g&&g.y>-0.02)this.put(i,g.x,g.y,0,size,g.c,1,g.vx,g.vy);
else this.drop(i);
}
}


remains(){
const{cols,rows,field}=this;
const out=[];
for(let x=0;x<cols;x+=Math.ceil(cols/80)){
for(let y=0;y<rows;y++){
const c=field[y*cols+x];
if(!c||c===WALL)continue;
out.push((x+0.5)/cols,(y+0.5)/rows,0,this.cell*1.6,c,1,0,0);
break;
}
}
return out.length%NUMBERS?[]:Float32Array.from(out);
}


sweep(b,i){
b[i+6]*=0.8;
b[i+7]=b[i+1]<0.92?b[i+7]+GRAVITY*STEP:0.05;
}
}
