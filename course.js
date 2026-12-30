'use strict';
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
const rides=[
 {name:'On foot',price:0,speed:0,lift:0,detail:'Classic double jump'},
 {name:'Street',price:0,color:'#ff5439',speed:4,lift:0,detail:'Quick start'},
 {name:'Dirt bike',price:1500,color:'#92e634',speed:4,lift:13,detail:'Higher jumps'},
 {name:'Hover',price:3300,color:'#3eefff',speed:9,lift:6,detail:'Glide faster'},
 {name:'Volt',price:4800,color:'#ffcc21',speed:11,lift:3,detail:'Start at 2× coins'},
 {name:'Phantom',price:7000,color:'#ce74ff',speed:7,lift:9,detail:'Start with a shield'},
 {name:'Comet',price:9800,color:'#ff426e',speed:15,lift:4,detail:'Fastest · coin magnet'}
];
const worlds=[
 {name:'Sky Meadow',price:0,sky:['#4389ef','#57b3fb','#83d8ff','#afefff','#ffe6d5','#ffa6ba'],hills:['#98c8f4','#819fe0','#626fc0','#4255a0']},
 {name:'Red Canyon',price:1200,sky:['#f56757','#ff9257','#ffc459','#ffdc8c','#ffb275','#de6554'],hills:['#f2986b','#d56b52','#b24846','#833d53']},
 {name:'Frost Peaks',price:2300,sky:['#388cc8','#6bcce1','#a2eafa','#d1ffff','#e0ebff','#ceb8fc'],hills:['#9bbfdf','#6f9fde','#5b82b4','#355291']},
 {name:'Neon City',price:3800,sky:['#5c40a8','#aa65ed','#ff99bc','#ffa982','#ec85be','#9869d5'],hills:['#9968b4','#77549c','#54367f','#302257']},
 {name:'Lava Rift',price:5000,sky:['#3e295a','#95385a','#ed5943','#ffb146','#ffdf88','#ff592b'],hills:['#cc5450','#9b3344','#702a43','#40213a']},
 {name:'Jade Grove',price:7200,sky:['#028ba3','#21bebb','#89ead1','#ffefa2','#fce4a3','#fab77e'],hills:['#6ad4a1','#339e84','#137779','#124656']},
 {name:'Star Orbit',price:9800,sky:['#141345','#31328c','#744fc5','#d584e2','#ffacc8','#7c5ec3'],hills:['#957ae1','#664bb2','#403981','#211f60']}
];
// Keep the old save IDs, including Endless at index 3.
const stageOrder=[0,1,2,4,5,3];
const stages=[
 {name:'Level 1',difficulty:'Swift',count:12,price:0,bonus:100},
 {name:'Level 2',difficulty:'Rush',count:17,price:1000,bonus:165},
 {name:'Level 3',difficulty:'Expert',count:22,price:2800,bonus:240},
 {name:'Endless',count:Infinity,price:0,bonus:0},
 {name:'Level 4',difficulty:'Extreme',count:28,price:5600,bonus:320},
 {name:'Level 5',difficulty:'Insane',count:35,price:9500,bonus:460}
];
const speedAt=(base,i)=>Math.min(172,base+1.9*i);
// Times are seconds of active running. Distance and collision sizes use canvas pixels.
const endlessSpeed=(base,seconds)=>base+88*(1-Math.exp(-seconds/87));
const slideDuration=.86;
const overhead=['drone','laser','crusher','rotor'];
const groundTraps=['spike','twins','saw','crate','roller','bot','fence'];
const trapMotion=(h,time)=>h.kind==='saw'?Math.sin(time*4+h.x)*13:
 h.kind==='roller'?Math.sin(time*3+h.x)*9:0;
function trap(kind,x){
 const duck=overhead.includes(kind);
 const width={spike:9,twins:16,saw:12,crate:14,roller:13,bot:14,fence:18};
 const height={spike:11,twins:11,saw:18,crate:19,roller:18,bot:20,fence:16};
 return {kind,x,duck,radius:duck?21:width[kind],bottom:duck?31:-12,top:duck?63:height[kind]}
}
// All devices race in the same coordinates. Only the camera depends on the viewport.
function course(world,stage,seed){
 const random=rng(seed);
 const count=stages[stage].count,platforms=[],rank=stage===3?2:stageOrder.indexOf(stage);
 const baseSpeed=99+world*3+rank*8;
 const endless=stage===3;
 let lastKind='';
 function pick(types){
  const pool=types.filter(t=>t!==lastKind);
  return pool[Math.floor(random()*pool.length)]
 }
 function extend(to,seconds=0){
  const difficulty=Math.min(1,seconds/150);
  const rankNow=endless?1+3*difficulty:rank;
  while(platforms.length<=count){
   const last=platforms[platforms.length-1],i=last?last.id+1:0;
   if(last&&last.x+last.w>to)return;
   const finish=i===count;
   const rate=endless?endlessSpeed(baseSpeed,seconds):speedAt(baseSpeed,Math.max(0,i-1));
   const long=i>=4&&!last.long&&(i===4||i%(6-Math.min(3,Math.floor(rankNow)))===0||random()<.1);
   const gap=i<2?36:i===2?45:Math.round(rate*(long ? .91+random()*.08:.39+.13*random()+rankNow*.012));
   const delta=Math.round((random()-.5)*(36+rankNow*3));
   const y=!i?0:i===1?-14:i===2?3:Math.min(15,Math.max(-29,last.y+delta));
   const chance=endless ? .56+.42*difficulty:.49+rank*.092+world*.013;
   const hazard=i>=2&&!finish&&(i===2||i===3||i===6||random()<chance);
   const combo=endless&&hazard&&seconds>=25&&random()<.18+.64*difficulty;
   const n=!hazard?0:!combo?1:seconds>=90&&random()<.45?3:2;
   // Reserve a landing and takeoff zone around every combination. The spacing
   // between actions always allows a complete jump, even with the highest bike.
   const spacing=rate*(1.58-.36*difficulty);
   const margin=rate*(1.15-(endless ? .12*difficulty:0))+13;
   const w=!i?176:finish?196:4*Math.ceil((hazard?2*margin+(n-1)*spacing:rate*(.89+random()*.34)+20)/4);
   const p={id:i,x:i?last.x+last.w+gap:-100,y,w,finish,hazards:[],loot:[],long};
   let duck=i===2||(i>3&&i!==6&&random()<.42);
   for(let j=0;j<n;j++){
    const kind=i===3?'spike':i===6&&j===0?'saw':pick(duck?overhead:groundTraps);
    const x=Math.round(w/2+(j-(n-1)/2)*spacing);
    p.hazards.push(trap(kind,x));lastKind=kind;
    for(let k=-1;k<=1;k++)p.loot.push({x:x+k*22,y:duck?10:54-6*Math.abs(k)});
    duck=!duck
   }
   if(i&&!finish&&!hazard)for(let k=-1;k<=1;k++)p.loot.push({x:w/2+k*22,y:22+(k===0?7:0)});
   if(long){
    last.launch=true;
    last.loot.push({x:last.w+gap*.64,y:78,kind:'gem'})
   }
   if(i%7===3&&!finish)p.loot.push({x:w-18,y:31,kind:'guard'});
   if(i%6===5&&!finish&&!p.hazards.some(h=>h.duck))for(let k=-2;k<=2;k++)p.loot.push({x:w/2+k*16,y:90-3*k*k});
   platforms.push(p)
  }
 }
 extend(count===Infinity?800:Infinity);
 return {world,stage,seed,platforms,extend,baseSpeed,goal:count===Infinity?Infinity:platforms[count].x+86}
}
class Run{
 constructor(track,ride,events){
  this.track=track;this.ride=ride;this.events=events;
  this.x=0;this.y=0;this.v=0;this.ground=true;this.jumps=0;this.grace=.12;
  this.lives=3;this.coins=0;this.checkpoint=track.platforms[0];this.hold=0;
  this.mission=[
   {label:'Collect 2 gems',target:2,key:'gems'},
   {label:'Chain 15 pickups',target:15,key:'chain'},
   {label:'Clear 7 gaps unhurt',target:7,key:'clean'}
  ][Math.abs(track.seed)%3];
  this.clean=0;this.chain=0;this.completed=false;
  this.guard=ride===5;this.streak=ride===4?5:0;this.window=4;this.gems=0;
  this.buffer=0;this.shield=0;this.elapsed=0;this.result='';this.farthest=0;
  this.stuntTime=0;this.stuntUsed=false;this.stunts=0;
  this.activeTime=0;this.slideTime=0;this.slides=0;
 }
 get speed(){
  const t=this.track;
  return rides[this.ride].speed+(t.stage===3?endlessSpeed(t.baseSpeed,this.activeTime):speedAt(t.baseSpeed,this.checkpoint.id))
 }
 get canSlide(){return this.ground&&!this.hold&&!this.result&&!this.slideTime&&this.buffer<=0}
 slide(){
  if(!this.canSlide)return false;
  this.slideTime=slideDuration;this.slides++;this.events('slide');return true
 }
 get slideCue(){
  if(!this.canSlide)return false;
  const dx=this.x-this.checkpoint.x;
  return this.checkpoint.hazards.some(h=>h.duck&&h.x>dx&&h.x-dx<this.speed*.62)

 }
 jump(){if(!this.hold&&!this.result)this.buffer=.15}
 get canStunt(){return !this.ground&&!this.hold&&!this.result&&!this.stuntUsed&&this.jumps>0}
 get stuntAngle(){return this.stuntTime>0?-2*Math.PI*(1-this.stuntTime/.36):0}
 stunt(){
  if(!this.canStunt)return false;
  this.stuntUsed=true;this.stuntTime=.36;this.events('stunt');
  return true
 }
 get multiplier(){return this.streak>=12?3:this.streak>=5?2:1}
 checkMission(){
  if(this.completed||this[this.mission.key]<this.mission.target)return;
  this.completed=true;this.events('mission')
 }
 collect(o,x,y){
  o.got=true;
  if(o.kind==='guard'&&!this.guard){
   this.guard=true;this.events('guard',x,y);return
  }
  this.streak++;this.chain++;this.window=3.2;
  const gem=o.kind==='gem';
  if(gem)this.gems++;
  const value=gem?(this.gems%3===0?150:50):5*this.multiplier;
  this.coins+=value;this.events('coin',x,y,value);this.checkMission()
 }
 hurt(reason='crash'){
  this.events(reason);this.slideTime=0;this.stuntTime=0;this.stuntUsed=false;
  if(this.guard){
   this.guard=false;this.shield=1.25;this.events('save');
   if(this.y<=90)return;
  }else{
   this.streak=this.chain=this.clean=0;
   if(--this.lives===0){this.result='out';return}
  }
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
  if(this.stuntTime>0){
   this.stuntTime=Math.max(0,this.stuntTime-dt);
   if(this.stuntTime===0){this.stunts++;this.events('stuntDone')}
  }
  this.shield=Math.max(0,this.shield-dt);
  this.activeTime+=dt;
  this.slideTime=Math.max(0,this.slideTime-dt);
  this.x+=dt*this.speed;
  if((this.window-=dt)<=0)this.streak=this.chain=0;
  this.farthest=Math.max(this.farthest,this.x);
  if(!Number.isFinite(track.goal)){
   track.extend(this.x+1400,this.activeTime);
   while(track.platforms[0].x+track.platforms[0].w<this.x-800)track.platforms.shift()
  }
  if(this.ground)this.grace=.115;else this.grace-=dt;
  if(this.buffer>0){
   if(this.grace<=0&&this.jumps===0)this.jumps=1;
   if(this.jumps<2){
    this.slideTime=0;this.jumps++;this.v=(this.jumps===1?-209:-191)-ride.lift;
    this.ground=false;this.grace=this.buffer=0;this.events('jump')
   }
  }
  this.buffer-=dt;
  const prev=this.y;this.v+=510*dt;this.y+=this.v*dt;this.ground=false;
  for(const p of track.platforms){
   const dx=this.x-p.x;
   if(dx<-35||dx>p.w+(p.launch?175:35))continue;
   if(dx>=-6&&dx<=p.w+6&&this.v>=0&&prev<=p.y+.001&&this.y>=p.y){
    if(this.v>50)this.events('land');
    if(p.id>this.checkpoint.id){this.clean++;this.checkMission()}
    this.y=p.y;this.v=0;this.ground=true;this.jumps=0;this.checkpoint=p;this.stuntTime=0;this.stuntUsed=false
   }
   if(!this.shield)for(const h of p.hazards){
    const feet=p.y-this.y,head=feet+(this.slideTime>0&&this.ground?28:38);
    if(Math.abs(dx-h.x-trapMotion(h,this.activeTime))<h.radius&&feet<h.top&&(h.duck?head:feet)>h.bottom)return this.hurt()
   }
   for(const o of p.loot){
    const reach=this.ride===6&&!o.kind?18:0;
    if(!o.got&&Math.abs(dx-o.x)<14+reach&&Math.abs(this.y-16-p.y+o.y)<22+reach)
     this.collect(o,p.x+o.x,p.y-o.y)
   }
  }
  if(!this.ground)this.slideTime=0;
  if(this.y>90)return this.hurt('fall');
  if(this.x>=track.goal&&this.checkpoint.finish)this.result='finish';
  if(this.x>track.goal+65&&this.y<30)this.result='finish'
 }
}

if(typeof module!=='undefined')module.exports={Run,course,rides,worlds,stages,stageOrder};
