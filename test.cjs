const assert=require('node:assert/strict');
const {Run,course,rides,worlds,stages,stageOrder}=require('./course.js');
const dt=1/120;
let cases=0,won=0;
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
  const q=p.checkpoint,dx=p.x-q.x;
  if(p.ground&&!q.finish&&!p.hold){
   const obstacle=q.saw?q.w/2:q.spikes[0];
   if(obstacle>dx&&obstacle-dx<(q.saw?52:35)||q.w-dx<9)p.jump()
  }else if(q.launch&&p.jumps===1&&p.v>=0&&dx>q.w)p.jump();
  p.step(dt)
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
const endless=course(6,3,33),runner=new Run(endless,6,()=>{});
for(let i=0;i<24000;i++){
 const q=runner.checkpoint,dx=runner.x-q.x;
 const s=q.saw?q.w/2:q.spikes[0];
 if(runner.ground&&(s>dx&&s-dx<(q.saw?52:35)||q.w-dx<9))runner.jump();
 else if(q.launch&&runner.jumps===1&&runner.v>=0&&dx>q.w)runner.jump();
 runner.step(dt)
}
assert(!runner.result&&runner.checkpoint.id>75&&endless.platforms.length<20);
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
