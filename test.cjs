const assert=require('node:assert/strict');
const {Run,course}=require('./course.js');
const dt=1/120;
let cases=0,won=0;
const emptyRun=new Run(course(0,0,123),0,()=>{});
for(let i=0;i<2000;i++)emptyRun.step(dt);
assert.equal(emptyRun.lives,0);
assert.equal(emptyRun.result,'out');
const player=new Run(course(0,0,123),0,()=>{});
player.jump();player.step(dt);player.jump();player.step(dt);
assert.equal(player.jumps,2);
for(let map=0;map<4;map++)for(let stage=0;stage<3;stage++)for(let bike=0;bike<4;bike++)for(let seed=0;seed<15;seed++){
 let course1=course(map,stage,seed);
 let p=new Run(course1,bike,()=>{});
 for(let i=0;i<8000&&!p.result;i++){
  const q=p.checkpoint,dx=p.x-q.x;
  if(p.ground&&!q.finish&&!p.hold){
   const obstacle=q.spikes.find(s=>s>dx);
   if(obstacle&&obstacle-dx<32||q.w-dx<9)p.jump()
  }
  p.step(dt)
 }
 cases++;if(p.result==='finish')won++;
 if(p.coins>(course1.platforms.length-2)*3)throw Error('Coins duplicated')
}
console.log({cases,won})
assert.equal(cases,won);
