'use strict';
// A small rolling event log survives missed polls. Movement snapshots replace older ones.
class RoomLink{
 constructor(host){
  this.host=host;this.events=[];this.n=0;this.seq=0;this.lastEvent=0;this.lastPacket=-1;
  this.timeOffset=0;this.errors=0;this.lastSeen=Date.now()
 }
 async request(action,body={}){
  const before=Date.now();
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),9500);
  try{
   const r=await fetch('/api/room',{method:'POST',cache:'no-store',signal:controller.signal,
    headers:{'Content-Type':'application/json'},body:JSON.stringify({action,token:this.token,code:this.code,...body})});
   if(!r.headers.get('content-type')?.includes('application/json'))throw Error('Room service is unavailable. Open the live game or run laptop mode.');
   const result=await r.json();
   if(!r.ok){const err=Error(result.error||'Room service unavailable.');err.closed=r.status===400;throw err}
   const latency=Date.now()-before;
   if(!this.latency||latency<this.latency){
    this.timeOffset=result.now-before-latency/2;this.latency=latency
   }
   return result
  }finally{clearTimeout(timeout)}
 }
 now(){return Date.now()+this.timeOffset}
 async enter(code,me){
  const result=await this.request(this.host?'create':'join',{...me,code});
  this.token=result.token;this.code=result.code;this.opened=Date.now();
  if(this.closed){this.request('leave').catch(()=>{});return}
  this.timer=setTimeout(()=>this.sync(),this.host?750:30);
  return result.code
 }
 send(m){
  if(this.closed||m.type==='player'||m.type==='leave')return;
  if(m.type==='state')this.state=m;
  else{
   this.events.push({...m,n:++this.n});this.events=this.events.slice(-10);
   if(m.type==='race')this.state=null
  }
  if(m.type!=='state'||m.state.result){this.urgent=true;if(!this.busy)this.sync()}
 }
 async sync(){
  if(this.closed||this.busy)return;
  this.busy=true;this.urgent=false;clearTimeout(this.timer);
  try{
   const r=await this.request('sync',{packet:{seq:++this.seq,events:this.events,state:this.state}});
   if(this.closed)return;
   this.errors=0;
   if(r.player&&!this.ready){
    this.ready=true;this.lastSeen=Date.now();this.onready();this.onmessage({type:'player',...r.player})
   }
   const peer=r.peer;
   if(peer&&peer.seq>this.lastPacket){
    this.lastPacket=peer.seq;this.lastSeen=Date.now();
    for(const e of peer.events)if(e.n>this.lastEvent){
     this.lastEvent=e.n;this.onmessage(e)
    }
    if(peer.state)this.onmessage(peer.state)
   }
   if(this.ready?Date.now()-this.lastSeen>40000:Date.now()-this.opened>300000)this.onlost()
  }catch(e){
   if(!this.closed&&(e.closed||++this.errors>=4))this.onlost()
  }finally{
   this.busy=false;
   const running=this.state&&!this.state.state.result&&this.events.at(-1)?.type!=='pause';
   if(!this.closed)this.timer=setTimeout(()=>this.sync(),this.errors?1200:this.urgent?0:running?270:850)
  }
 }
 close(){
  if(this.closed)return;
  this.closed=true;clearTimeout(this.timer);
  if(this.token)this.request('leave').catch(()=>{})
 }
}
// The optional laptop server forwards only race messages to the second player.
class LaptopLink{
 constructor(host){this.host=host;this.pending=Promise.resolve()}
 async post(path,body){
  const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const data=await r.json();
  if(!r.ok)throw Error(data);
  return data
 }
 async enter(code){
  const room=await this.post('/room',{host:this.host,code});
  this.token=room.token;
  if(this.closed){this.post('/send',{token:this.token,data:{type:'leave'}}).catch(()=>{});return}
  this.source=new EventSource('/stream/'+this.token);
  this.source.onmessage=e=>{
   if(this.closed)return;
   const msg=JSON.parse(e.data);
   if(msg.type==='connected'){this.ready=true;this.onready()}
   else this.onmessage(msg)
  };
  this.source.onerror=()=>{if(!this.closed){this.close();this.onlost()}};
  return room.code
 }
 send(data){
  if(!this.token||this.closed||data.type==='leave')return;
  if(data.type==='state'&&this.busy&&!data.state.result)return;
  if(data.type==='state')this.busy=true;
  this.pending=this.pending.then(async()=>{
   if(!this.closed)await this.post('/send',{token:this.token,data});
   if(data.type==='state')this.busy=false
  }).catch(()=>{if(!this.closed){this.close();this.onlost()}})
 }
 close(){
  if(this.closed)return;
  this.closed=true;this.source?.close();
  if(this.token)this.post('/send',{token:this.token,data:{type:'leave'}}).catch(()=>{})
 }
}
