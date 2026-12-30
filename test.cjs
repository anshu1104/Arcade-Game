const assert=require('node:assert/strict');
const {Run,course,rides,worlds,stages,stageOrder}=require('./course.js');
const dt=1/120;
let cases=0,won=0;
function drive(p){
 const q=p.checkpoint,dx=p.x-q.x;
 if(p.ground&&!q.finish&&!p.hold){
  const obstacle=q.hazards.find(h=>h.x>dx);
  if(obstacle&&obstacle.x-dx<p.speed*(obstacle.duck ? .48:.38)){
   if(obstacle.duck)p.slide();else p.jump()
  }else if(q.w-dx<9)p.jump()
 }else if(q.launch&&p.jumps===1&&p.v>=0&&dx>q.w)p.jump();
 p.step(dt)
}
const emptyRun=new Run(course(0,0,123),0,()=>{});
for(let i=0;i<2000;i++)emptyRun.step(dt);
assert.equal(emptyRun.lives,0);
assert.equal(emptyRun.result,'out');
const player=new Run(course(0,0,123),0,()=>{});
player.jump();player.step(dt);player.jump();player.step(dt);
assert.equal(player.jumps,2);
for(const item of [...rides,...worlds,...stages]){
 assert(!item.price||item.price>=1000&&item.price<=10000);
}
const guard=new Run(course(0,0,13),5,()=>{});
guard.hurt();assert.equal(guard.lives,3);assert(!guard.guard);
for(let i=0;i<12;i++)guard.collect({},0,0);
assert.equal(guard.multiplier,3);
for(let i=0;i<3;i++)guard.collect({kind:'gem'},0,0);
assert.equal(guard.gems,3);assert.equal(guard.coins,355);
for(let map=0;map<worlds.length;map++)for(const stage of stageOrder.slice(0,5))for(let bike=0;bike<rides.length;bike++)for(let seed=0;seed<15;seed++){
 const route=course(map,stage,seed);
 let paid=0,hits=0;
 const p=new Run(route,bike,(event,x,y,value)=>{if(event==='coin')paid+=value;if(event==='hit'||event==='save')hits++});
 for(let i=0;i<15000&&!p.result;i++){
  drive(p)

 }
 cases++;if(p.result==='finish')won++;
 if(p.result!=='finish'&&cases-won<=6)console.log('miss',map,stage,bike,seed,p.checkpoint.id,hits);
 assert.equal(p.coins,paid);
 assert.equal(hits,0,"Course can be cleared without taking a hit");
 assert(p.coins<=route.platforms.reduce((v,q)=>v+q.loot.reduce((n,o)=>n+(o.got?(o.kind==='gem'?150:15):0),0),0));
}
console.log({cases,won});
assert.equal(cases,won);
let rewards=0;
const quest=new Run(course(2,1,18),0,type=>{if(type==='mission')rewards++});
for(let i=0;i<4;i++)quest.collect({kind:'gem'},0,0);
assert.equal(rewards,1);
quest.guard=true;quest.y=95;quest.hurt();
assert.equal(quest.lives,3);assert(!quest.guard);assert.equal(quest.y,0);
const types=new Set();
for(let ride=0;ride<rides.length;ride++)for(let seed=0;seed<7;seed++){
 const endless=course(seed,3,seed+30);
 const runner=new Run(endless,ride,event=>{
  assert(!['fall','crash','hit','save'].includes(event),[event,ride,seed,runner.activeTime,runner.checkpoint.id,runner.x-runner.checkpoint.x,JSON.stringify(runner.checkpoint.hazards)].join(' '))
 });
 const startSpeed=runner.speed;
 let biggest=0;
 for(let i=0;i<24000;i++){
  drive(runner);
  if(i%60===0){
   const a=runner.checkpoint.hazards;
   biggest=Math.max(biggest,a.length);
   for(const h of a)types.add(h.kind);
   if(i<25*120)assert(a.length<=1)
  }
 }
 assert(!runner.result&&runner.checkpoint.id>48&&endless.platforms.length<20);
 assert(runner.speed>startSpeed+70&&biggest===3&&runner.slides>5)
}
assert.equal(types.size,11);
console.log('49 endless runs, all hazards, difficulty ramp and triple combinations passed');
console.log('Mission, shield and endless checks passed');

// Every foot/bike selection can flip once in flight, without changing physics.
for(let ride=0;ride<rides.length;ride++){
 const events=[],a=new Run(course(0,0,123),ride,(e)=>events.push(e)),b=new Run(course(0,0,123),ride,()=>{});
 assert.equal(a.stunt(),false);
 a.jump();b.jump();a.step(dt);b.step(dt);
 assert.equal(a.stunt(),true);assert.equal(a.stunt(),false);
 for(let j=0;j<75;j++){
  a.step(dt);b.step(dt);
  assert.deepEqual([a.x,a.y,a.v,a.coins,a.ground],[b.x,b.y,b.v,b.coins,b.ground]);
 }
 assert(events.includes('stuntDone'));assert.equal(a.stunts,1);
 for(let j=0;j<80&&!a.ground;j++)a.step(dt);
 assert.equal(a.stuntTime,0);assert(!a.stuntUsed);
}
const deathEvents=[],fallRun=new Run(course(0,0,99),0,e=>deathEvents.push(e));
fallRun.lives=1;fallRun.y=92;fallRun.hurt('fall');
assert.equal(fallRun.result,'out');assert.equal(deathEvents.filter(e=>e==='fall').length,1);
const shieldEvents=[],shieldFall=new Run(course(0,0,123),5,e=>shieldEvents.push(e));
shieldFall.y=95;shieldFall.hurt('fall');
assert.equal(shieldFall.lives,3);assert(shieldEvents.includes('fall'));assert(!shieldFall.guard);
console.log('Stunt, fall and final-life sound event checks passed');

// Test collisions independently of the course-clearing driver, including
// missed slides, slides against low obstacles and invulnerability on respawn.
const samples=new Map();
for(let seed=0;seed<15;seed++){
 for(const platform of course(2,5,seed).platforms)
  for(const h of platform.hazards)samples.set(h.kind,h)
}
assert.equal(samples.size,11);
for(const h of samples.values())for(const ride of [0,1,2,3,4,5,6]){
 for(const slide of [false,true]){
  const p=new Run(course(0,3,0),ride,()=>{});
  p.guard=false;
  p.checkpoint.w=300; // Keep the whole test obstacle on solid ground.
  p.checkpoint.hazards=[{...h,x:100+Math.floor(.48*p.speed)}];
  assert.equal(p.slideCue,h.duck);
  if(slide){assert(p.slide());assert(!p.slide())}
  for(let i=0;i<95&&!p.hold;i++)p.step(dt);
  assert.equal(p.lives,slide&&h.duck?3:2,h.kind);
  if(p.hold){
   const time=p.activeTime;
   assert(!p.slide()&&!p.slideTime);
   p.step(dt);
   assert.equal(p.activeTime,time)
  }
 }
}
const sliding=new Run(course(0,3,0),0,()=>{});
assert(sliding.slide());sliding.jump();sliding.step(dt);
assert(!sliding.slideTime&&!sliding.slide()&&sliding.canStunt);
console.log('Slide clearance, wrong action, recovery and jump cancellation passed');
