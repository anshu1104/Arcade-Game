import {randomInt,randomUUID} from 'node:crypto';
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode=()=>Array.from({length:6},()=>alphabet[randomInt(alphabet.length)]).join('');
const fail=error=>({error});
const expired=()=>fail('Room closed or expired. Create a new room.');
const options={ttl:1200};
const playerData=m=>({
 name:typeof m.name==='string'?m.name.replace(/[^\p{L}\p{N}\p{M} _-]/gu,'').trim().slice(0,14):'',
 rider:m.rider===1?1:0,ride:Number.isInteger(m.ride)&&m.ride>=0&&m.ride<7?m.ride:0
});
// Each player writes a separate snapshot, so simultaneous updates never erase a rival's state.
// The public room code is used to join. An unshared token is needed for subsequent writes.
export async function room(cache,b){
 if(!b||typeof b!=='object'||JSON.stringify(b).length>4096)return fail('Invalid request.');
 const now=Date.now();
 if(b.action==='create'){
  let code=newCode();
  for(let n=0;await cache.get(code);n++){
   if(n>=4)return fail('Try creating the room again.');
   code=newCode()
  }
  const token=randomUUID();
  await cache.set(code,{token,created:now,player:playerData(b)},options);
  return {code,token}
 }
 const code=b.code;
 if(typeof code!=='string'||!/^[A-Z2-9]{6}$/.test(code))return fail('Enter the six-character room code.');
 const root=await cache.get(code);
 if(!root||root.closed||now-root.created>1195000)return expired();
 const id=code+'-'+root.created;
 const slot=id+'-guest';
 if(b.action==='join'){
  if(now-root.created>300000)return expired();
  if(await cache.get(slot))return fail('Room is full.');
  const token=randomUUID();
  await cache.set(slot,{token,player:playerData(b)},options);
  return {code,token,player:root.player}
 }
 const guest=await cache.get(slot);
 const host=b.token===root.token;
 if(!host&&(!guest||b.token!==guest.token))return fail('Room is full or this session has ended.');
 if(b.action==='leave'){
  await cache.set(code,{closed:true},{ttl:30});
  return {left:true}
 }
 if(b.action!=='sync')return fail('Unknown request.');
 if(!guest)return {waiting:true};
 const mine=id+(host?'-h':'-g'),theirs=id+(host?'-g':'-h');
 const packet=b.packet;
 if(!packet||!Array.isArray(packet.events)||packet.events.length>12||!Number.isSafeInteger(packet.seq))return fail('Invalid update.');
 const events=packet.events.filter(m=>m&&Number.isInteger(m.n)&&(['pause','resume'].includes(m.type)||(host&&m.type==='race')));
 const state=packet.state?.type==='state'?packet.state:null;
 const [,peer]=await Promise.all([
  cache.set(mine,{seq:packet.seq,events,state,at:now},{ttl:90}),cache.get(theirs)
 ]);
 return {player:host?guest.player:root.player,peer:peer||null}
}
