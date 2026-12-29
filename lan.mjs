// Optional two-device LAN host. Only the game assets and one room are served.
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {networkInterfaces} from 'node:os';
import {randomBytes} from 'node:crypto';
const types={html:'text/html',js:'text/javascript',css:'text/css',wav:'audio/wav'};
const assets=new Map();
for(const f of ['index.html','game.js','style.css','art.js','characters.js','race.js','course.js','profile.js','cloud-save.js','ui.js','coin.wav','jump.wav','fall.wav','crash.wav','stunt.wav']){
 const data=await readFile(new URL(f,import.meta.url));
 assets.set('/'+f,[types[f.split('.').pop()],f==='index.html'?data.toString().replace('<body>','<body data-lan="true">'):data])
}
const key=()=>randomBytes(16).toString('hex');
let room=null;
function reset(){
 const old=room;room=null;
 if(old)for(const p of old.players)if(p.stream)p.stream.end('data: {"type":"leave"}\n\n')
}
function startPair(){
 if(room?.players.length===2&&room.players.every(p=>p.stream)&&!room.started){
  room.started=true;
  room.players.forEach(p=>p.stream.write('data: {"type":"connected"}\n\n'))
 }
}
const server=http.createServer(async(req,res)=>{
 const path=req.url==='/'?'/index.html':req.url;
 res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Cross-Origin-Resource-Policy','same-origin');
 res.setHeader('X-Frame-Options','DENY');
 const reply=(code,msg)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(msg))};
 if(req.method==='GET'&&assets.has(path)){
  const [type,data]=assets.get(path);res.writeHead(200,{'Content-Type':type});return res.end(data)
 }
 if(req.headers.origin&&req.headers.origin!=='http://'+req.headers.host)return reply(403,'Wrong origin');
 if(req.method==='GET'&&path.startsWith('/stream/')){
  const current=room,p=current?.players.find(p=>p.token===path.slice(8));
  if(!p||p.stream)return reply(404,'Unknown session');
  res.writeHead(200,{'Content-Type':'text/event-stream','Connection':'keep-alive'});
  res.write(': connected\n\n');p.stream=res;
  res.on('close',()=>{if(room===current)reset()});
  startPair();return
 }
 if(req.method!=='POST'||req.headers['content-type']!=='application/json')return reply(404,'Not found');
 let data='',msg;
 try{
  for await(const chunk of req){data+=chunk;if(data.length>2048)return reply(413,'Too large')}
  msg=JSON.parse(data)
 }catch{return reply(400,'Invalid message')}
 if(!msg||typeof msg!=='object')return reply(400,'Invalid message');
 if(path==='/room'){
  if(msg.host===true){
   if(room)return reply(409,'A race is already open. Join it or wait for it to close.');
   room={code:randomBytes(3).toString('hex').toUpperCase(),players:[],created:Date.now()}
  }else if(!room||room.code!==msg.code||room.players.length!==1)return reply(404,'Check the room code and try again.');
  const token=key();
  room.players.push({token});return reply(200,{token,code:room.code})
 }
 if(path==='/send'&&room){
  const p=room.players.find(p=>p.token===msg.token);
  if(!p)return reply(403,'Invalid session');
  if(msg.data?.type==='leave')reset();
  else if(room.started&&['player','race','pause','resume','state','ping'].includes(msg.data?.type)){
   const other=room.players.find(v=>v!==p);
   if(other.stream.writableLength>65536)reset();
   else other.stream.write('data: '+JSON.stringify(msg.data)+'\n\n')
  }
  return reply(200,{ok:true})
 }
 reply(404,'Session closed')
});
setInterval(()=>{
 if(!room)return;
 if(!room.started&&Date.now()-room.created>300000)return reset();
 for(const p of room.players)p.stream?.write(': live\n\n')
},10000).unref();
server.listen(Number(process.env.PORT||8080),'0.0.0.0',()=>{
 console.log('Cloud Hop • Open one address on both devices. Use trusted Wi-Fi. Press Ctrl+C to stop.');
 let interfaces=[];try{interfaces=Object.values(networkInterfaces()).flat()}catch{console.log('Use your Wi-Fi IPv4 address on port '+server.address().port)}
 for(const nic of interfaces){
  if(nic.family==='IPv4'&&!nic.internal)console.log('http://'+nic.address+':'+server.address().port)
 }
 console.log('Local test: http://127.0.0.1:'+server.address().port)
})
