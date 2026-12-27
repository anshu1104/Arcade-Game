'use strict';
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
const rides=[
 {name:'On foot',price:0,speed:0,lift:0,detail:'Classic double jump'},
 {name:'Street',price:0,color:'#ff5439',speed:4,lift:0,detail:'Quick start'},
 {name:'Dirt bike',price:18,color:'#92e634',speed:4,lift:13,detail:'Higher jumps'},
 {name:'Hover',price:45,color:'#3eefff',speed:9,lift:6,detail:'Fastest ride'}
];
const worlds=[
 {name:'Sky Meadow',price:0,sky:['#4389ef','#57b3fb','#83d8ff','#afefff','#ffe6d5','#ffa6ba'],hills:['#98c8f4','#819fe0','#626fc0','#4255a0']},
 {name:'Red Canyon',price:12,sky:['#f56757','#ff9257','#ffc459','#ffdc8c','#ffb275','#de6554'],hills:['#f2986b','#d56b52','#b24846','#833d53']},
 {name:'Frost Peaks',price:30,sky:['#388cc8','#6bcce1','#a2eafa','#d1ffff','#e0ebff','#ceb8fc'],hills:['#9bbfdf','#6f9fde','#5b82b4','#355291']},
 {name:'Neon City',price:60,sky:['#5c40a8','#aa65ed','#ff99bc','#ffa982','#ec85be','#9869d5'],hills:['#9968b4','#77549c','#54367f','#302257']}
];
// All devices race in the same coordinates. Only the camera depends on the viewport.
function course(world,stage,seed){
 const random=rng(seed);
 const count=[11,16,22][stage]||Infinity,platforms=[];
 const baseSpeed=86+world*4+stage*7;
 function extend(to){
  while(platforms.length<=count){
   const i=platforms.length,last=platforms[i-1];
   if(last&&last.x+last.w>to)return;
   const finish=i===count;
   const rate=Math.min(138,baseSpeed+i*1.6);
   const gap=i<2?36:i===2?43:Math.round(rate*(.36+.14*random()+stage*.016));
   const delta=Math.round((random()-.5)*(32+world*4+stage*3));
   const y=!i?0:i===1?-14:i===2?3:Math.min(14,Math.max(-29,last.y+delta));
   const hazards=finish||i<2||last.spikes.length?0:i===2?1:random()<.34+stage*.08+world*.04?(i>4&&random()<.18+stage*.13?2:1):0;
   const w=!i?176:finish?176:hazards?Math.ceil(Math.max(146,rate*1.5)/4)*4:100+4*Math.round(random()*9);
   const p={id:i,x:i?last.x+last.w+gap:-100,y,w,finish,spikes:[],loot:[]};
   if(hazards)for(let j=0;j<hazards;j++)p.spikes.push(w/2+(j-(hazards-1)/2)*12);
   if(i&&!finish)for(let k=-1;k<=1;k++)p.loot.push({x:w/2+k*23,y:hazards?48-7*Math.abs(k):23+(k===0?7:0),got:false});
   platforms.push(p)
  }
 }
 extend(count===Infinity?800:Infinity);
 return {world,stage,platforms,extend,baseSpeed,goal:count===Infinity?Infinity:platforms[count].x+86}
}
class Run{
 constructor(track,ride,events){
  this.track=track;this.ride=ride;this.events=events;
  this.x=0;this.y=0;this.v=0;this.ground=true;this.jumps=0;this.grace=.12;
  this.lives=3;this.coins=0;this.checkpoint=track.platforms[0];this.hold=0;
  this.buffer=0;this.shield=0;this.elapsed=0;this.result='';this.farthest=0;
 }
 jump(){if(!this.hold&&!this.result)this.buffer=.15}
 hurt(){
  if(--this.lives===0){this.result='out';return}
  const p=this.checkpoint;
  this.x=Math.max(0,p.x+13);this.y=p.y;this.v=0;this.ground=true;
  this.grace=.12;this.buffer=this.jumps=0;this.hold=1.05;this.shield=1.15;
  this.events('hit')
 }
 step(dt){
  if(this.result)return;
  this.elapsed+=dt;
  if(this.hold>0){this.hold=Math.max(0,this.hold-dt);return}
  const track=this.track,ride=rides[this.ride];
  this.shield=Math.max(0,this.shield-dt);
  this.x+=dt*(Math.min(138,track.baseSpeed+1.6*this.checkpoint.id)+ride.speed);
  this.farthest=Math.max(this.farthest,this.x);
  if(!Number.isFinite(track.goal)){
   track.extend(this.x+1400);
   while(track.platforms[0].x<this.x-800)track.platforms.shift()
  }
  if(this.ground)this.grace=.115;else this.grace-=dt;
  if(this.buffer>0){
   if(this.grace<=0&&this.jumps===0)this.jumps=1;
   if(this.jumps<2){
    this.jumps++;this.v=(this.jumps===1?-209:-191)-ride.lift;
    this.ground=false;this.grace=this.buffer=0;this.events('jump')
   }
  }
  this.buffer-=dt;
  const prev=this.y;this.v+=510*dt;this.y+=this.v*dt;this.ground=false;
  for(const p of track.platforms){
   const dx=this.x-p.x;
   if(dx<-16||dx>p.w+16)continue;
   if(dx>=-6&&dx<=p.w+6&&this.v>=0&&prev<=p.y+.001&&this.y>=p.y){
    if(this.v>50)this.events('land');
    this.y=p.y;this.v=0;this.ground=true;this.jumps=0;this.checkpoint=p
   }
   if(!this.shield&&p.spikes.some(s=>Math.abs(dx-s)<9&&this.y>p.y-10&&this.y<=p.y+15))return this.hurt();
   for(const o of p.loot)if(!o.got&&Math.abs(dx-o.x)<14&&Math.abs(this.y-16-p.y+o.y)<22){
    o.got=true;this.coins++;this.events('coin',p.x+o.x,p.y-o.y)
   }
  }
  if(this.y>90)return this.hurt();
  if(this.x>=track.goal&&this.checkpoint.finish)this.result='finish';
  if(this.x>track.goal+65&&this.y<30)this.result='finish'
 }
}

if(typeof module!=='undefined')module.exports={Run,course};
