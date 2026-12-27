'use strict';
// Private hand pairing. No relay, cloud signaling service or camera permission.
// A URL fragment stays in the browser. The guest sends one answer back to the host.
const joinTag='#race=';
function packet(desc){
 return btoa(desc.sdp).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
function unpack(raw,type){
 let code=raw.trim().split(joinTag).pop().replace(/\s/g,'');
 if(code.length>16000)throw Error('Invalid code');
 let sdp=atob(code.replaceAll('-','+').replaceAll('_','/'));
 if(!sdp.startsWith('v=0')||!sdp.includes('m=application ')||/^m=(?!application )/m.test(sdp)
  ||!/^a=candidate:/m.test(sdp)||sdp.split('\n').some(s=>s.startsWith('a=candidate:')&&!s.includes(' typ host')))throw Error('Invalid invitation');
 return {type,sdp}
}
class RaceLink{
 constructor(host){
  this.host=host;
  this.pc=new RTCPeerConnection({iceServers:[]});
  this.pc.onconnectionstatechange=()=>{
   if(this.pc.connectionState==='failed')this.lost()
  };
  if(host)this.attach(this.pc.createDataChannel('cloud-hop'));
  else this.pc.ondatachannel=e=>this.attach(e.channel)
 }
 attach(ch){
  if(this.closed||this.channel){ch.close();return}
  this.channel=ch;
  ch.onopen=()=>{
   if(this.closed||this.ready)return;
   this.ready=true;this.received=Date.now();
   this.timer=setInterval(()=>{
    if(Date.now()-this.received>25000)this.lost();
    else this.send({type:'ping'})
   },2000);
   this.onready()
  };
  if(ch.readyState==='open')queueMicrotask(()=>ch.onopen());
  ch.onclose=()=>this.lost();
  ch.onmessage=e=>{
   if(this.closed||typeof e.data!=='string'||e.data.length>1024)return;
   this.received=Date.now();
   let msg;try{msg=JSON.parse(e.data)}catch{return}
   if(msg&&typeof msg.type==='string')this.onmessage(msg)
  }
 }
 async code(invite){
  const pc=this.pc;
  if(!this.host)await pc.setRemoteDescription(unpack(invite,'offer'));
  await pc.setLocalDescription(this.host?await pc.createOffer():await pc.createAnswer());
  if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
   const timer=setTimeout(resolve,3500);
   pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(timer);resolve()}}
  });
  if(!pc.localDescription?.sdp.includes('a=candidate:'))throw Error('No local connection');
  return packet(pc.localDescription)
 }
 async accept(reply){await this.pc.setRemoteDescription(unpack(reply,'answer'))}
 send(msg){
  if(this.channel?.readyState==='open'&&(!msg.state||msg.state.result||this.channel.bufferedAmount<16384))this.channel.send(JSON.stringify(msg))
 }
 lost(){if(!this.closed){this.close();this.onlost()}}
 close(){
  this.closed=true;this.ready=false;clearInterval(this.timer);
  this.channel?.close();this.pc.close()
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
