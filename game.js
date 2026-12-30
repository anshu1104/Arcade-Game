'use strict';
const profile=loadProfile();
let mode='title',activeWorld=profile.world,run,track,particles=[],popups=[],clock=0,frameTime=0,countdown=0;
let link=null,rival=null,remoteChoice=null,roundId=0,nextSync=0,pausedByMe=false,bonus=0,lastMission=-1;
let storageOK=true;
function save(){
 if(window.cloud?.persist())return;
 try{localStorage.setItem(GUEST_KEY,JSON.stringify(normalizeProfile(profile)));storageOK=true}
 catch{storageOK=false}
}
const audio={jump:new Audio('jump.wav'),coin:new Audio('coin.wav'),fall:new Audio('fall.wav'),crash:new Audio('crash.wav'),stunt:new Audio('stunt.wav')};
let fxContext,fxBuffers={};
function unlockEffects(){
 if(!fxContext){
  const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;
  try{fxContext=new Context();for(const key of ['fall','crash','stunt'])fetch(key+'.wav').then(r=>r.arrayBuffer()).then(b=>fxContext.decodeAudioData(b)).then(b=>fxBuffers[key]=b).catch(()=>{})}catch{}
 }
 if(fxContext?.state==='suspended')fxContext.resume().catch(()=>{})
}
function effect(key){
 if(profile.muted)return;
 if(fxBuffers[key]&&fxContext?.state==='running'){const source=fxContext.createBufferSource(),gain=fxContext.createGain();source.buffer=fxBuffers[key];gain.gain.value=.55;source.connect(gain).connect(fxContext.destination);source.start();return}
 let s=audio[key];s.volume=.48;s.currentTime=0;s.play().catch(()=>{})
}
function stageName(s){return stages[s].name}
function choice(){return {name:profile.name||(link?.host?'Host':'Guest'),rider:profile.rider,ride:profile.ride}}
function scene(){
 scenery();
 if(profile.night)tint(fringe,'#18144099');
 else if(activeWorld===1)tint(fringe,'#942e39ae');
 else if(activeWorld===2)tint(fringe,'#76cef58e');
 else if(activeWorld>=4)tint(fringe,['#781735b8','#005441a8','#37215ac7'][activeWorld-4]);
 for(const p of track.platforms)p.skin=null
}
function home(){
 disconnect();mode='title';countdown=0;popups=[];particles=[];travel=0;activeWorld=profile.world;
 track=course(activeWorld,profile.stage,342);run=new Run(track,profile.ride,eventFx);
 scene();dismiss();syncUI();window.cloud?.resume()
}
function nextSeed(){
 let seed=Math.floor(Math.random()*1e8);
 if(seed%3===lastMission)seed++;
 lastMission=seed%3;return seed
}
function start(settings){
 if(mode==='title'&&window.cloud?.busy)return;
 clock=0;
 const multi=!!settings;
 activeWorld=multi?settings.world:profile.world;
 track=course(activeWorld,multi?settings.stage:profile.stage,multi?settings.seed:nextSeed());
 rival=multi?{x:0,y:0,coins:0,lives:3,result:'',ground:true,elapsed:0,farthest:0}:null;
 run=new Run(track,profile.ride,eventFx);bonus=0;travel=0;
 popups=[];particles=[];nextSync=0;mode='playing';countdown=multi?3:1.45;
 if(link?.now&&Number.isFinite(settings.startAt)){
  countdown=Math.max(.8,Math.min(3,(settings.startAt-link.now())/1000))
 }
 frameTime=performance.now();
 scene();dismiss();syncUI();effect('coin')
}
function press(){
 if($('panel').open)return;
 if(mode==='playing'&&countdown<=0)run.jump();
 else if(mode==='title')start()
}
function doSlide(){
 if(!$('panel').open&&mode==='playing'&&countdown<=0)run.slide()
}
function doStunt(){
 if(!$('panel').open&&mode==='playing'&&countdown<=0)run.stunt()
}
function pauseGame(fromPeer=false){
 if(mode!=='playing')return;
 if(rival?.result)fromPeer=false;
 mode='paused';pausedByMe=!fromPeer;
 if(!fromPeer)link?.send({type:'pause',roundId});
 syncUI();pausePanel()
}
function resumeGame(fromPeer=false){
 if(mode!=='paused'||(!fromPeer&&!pausedByMe))return;
 if(!fromPeer)link?.send({type:'resume',roundId});
 mode='playing';countdown=Math.max(1.4,countdown);dismiss();syncUI()
}
function eventFx(type,x=run.x,y=run.y,value){
 if(type==='fall'||type==='crash'){effect(type);navigator.vibrate?.(type==='fall'?65:32);return}
 if(type==='stunt'){effect('stunt');return}
 if(type==='stuntDone'){popups.push({text:profile.ride?'BACKFLIP':'FLIP',x:run.x+21,y:Math.max(-115,run.y-55),life:.8});return}
 if(type==='mission'){
  profile.bank+=100;save();effect('coin');
  popups.push({text:'+100',x:run.x+35,y:Math.max(-120,run.y-77),life:1.2});return
 }
 if(type==='guard'||type==='save'||value>=50){
  const text=type==='guard'?'SHIELD':type==='save'?'SAVED':'+'+value;
  popups.push({text,x:run.x+22,y:Math.max(-105,run.y-58),life:.94})
 }
 if(type==='coin'){
  profile.bank+=value;profile.best=Math.max(profile.best,run.coins);save();effect('coin');hud()
 }
 if(type==='hit'){particles=[];hud();navigator.vibrate?.(32);return}
 if(type==='jump')effect('jump');
 for(let k=0;k<9;k++)particles.push({x,y,vx:Math.random()*60-30,vy:-Math.random()*55,l:.2+Math.random()*.2,col:type==='coin'&&k%2?'#ffdd38':'#ffffed'})
}
function finish(){
 if(mode!=='playing')return;
 if(run.result==='finish'){bonus=stages[track.stage].bonus;profile.bank+=bonus;save()}
 mode='over';sendState();syncUI();results();window.cloud?.flush()
}
function sendState(){
 if(!rival||!link?.ready)return;
 const {x,y,coins,lives,ground,elapsed,farthest,result}=run;
 link.send({type:'state',roundId,state:{x,y,coins,lives,ground,elapsed,farthest,result,slideTime:run.slideTime,stuntAngle:run.stuntAngle}})
}
function disconnect(){
 link?.close();link=null;rival=remoteChoice=null;roundId=0
}
function lost(){
 disconnect();home();note('Room closed. Create or join another race.')
}
function startRace(){
 if(!link?.host||!remoteChoice)return;
 const settings={type:'race',roundId:++roundId,world:profile.world,stage:profile.stage===3?0:profile.stage,seed:nextSeed()};
 if(link.now)settings.startAt=link.now()+3000;
 link.send(settings);start(settings)
}
function received(m){
 if(m.type==='leave'){lost();return}
 if(m.type==='player'&&[0,1].includes(m.rider)&&Number.isInteger(m.ride)&&rides[m.ride]){
  remoteChoice={name:cleanName(m.name)||(link.host?'Guest':'Host'),ride:m.ride,rider:m.rider};
  if(!rival&&page==='pair')lobby();return
 }
 if(m.type==='race'&&!link.host&&remoteChoice&&(page==='pair'||(mode==='over'&&page==='results'))&&m.roundId===roundId+1&&Number.isInteger(m.world)&&worlds[m.world]&&Number.isInteger(m.stage)&&stages[m.stage]&&m.stage!==3&&Number.isSafeInteger(m.seed)){
  roundId=m.roundId;start(m);return
 }
 if(!rival||m.roundId!==roundId)return;
 if(m.type==='pause'){
  if(mode==='over')link.send({type:'resume',roundId});
  else pauseGame(true)
 }
 if(m.type==='resume')resumeGame(true);
 if(m.type==='state'){
  const s=m.state;
  if(!s||![s.x,s.y,s.coins,s.lives,s.elapsed,s.farthest].every(Number.isFinite)
   ||!['','out','finish'].includes(s.result)||s.x<0||s.x>track.goal+300||Math.abs(s.y)>200||s.coins<0||s.coins>100000||s.lives<0||s.lives>3)return;
  s.slideTime=s.ground&&Number.isFinite(s.slideTime)&&s.slideTime>0&&s.slideTime<=slideDuration?s.slideTime:0;
  s.stuntAngle=Number.isFinite(s.stuntAngle)&&Math.abs(s.stuntAngle)<=2*Math.PI?s.stuntAngle:0;
  const ended=!rival.result&&s.result;
  s.viewX=Math.abs(s.x-rival.x)>95?s.x:rival.viewX??rival.x;
  s.viewY=rival.viewY??rival.y;
  rival=s;
  if(mode==='over'&&ended)results();
  if(mode==='paused'&&s.result&&!pausedByMe){pausedByMe=true;pausePanel()}
 }
}
function requestExit(){
 if(link?.ready)link.send({type:'leave'});
 home()
}
function draw(){
 background();
 const ax=round(Math.min(W*.203,119,W<300?42:119)),base=round(H*(W/H<.8?.64:.708)),running=mode!=='title';
 const cx=x=>x-travel+ax;
 for(const p of track.platforms){
  const x=round(cx(p.x)),y=round(base+p.y);
  if(x>W+20||x+p.w<(p.launch?-180:0))continue;
  p.skin??=island(p.w,1741*(p.id+1));
  blit(p.skin,x-4,y-20);
  if(p.finish){
   rect(x+85,y-59,3,59,ink);
   for(let i=0;i<6;i++)for(let j=0;j<4;j++)rect(x+88+i*4,y-59+j*4,4,4,(i+j)%2?'#fff':ink)
  }
  if(p.launch){
   const end=x+p.w-12;
   rect(end-1,y-25,3,25,ink);box(end-11,y-33,23,15,2,ink);
   label('X2',end,y-29,'#ffe457',1,1,2);
   for(let j=0;j<2;j++){
    stroke(end-27+7*j,y+2,end-24+7*j,y+5,2,ink);stroke(end-24+7*j,y+5,end-27+7*j,y+8,2,ink)
   }
  }
  for(const h of p.hazards){
   const hx=x+h.x+trapMotion(h,run.activeTime);
   if(hx>-26&&hx<W+26)drawTrap(h,hx,y)
  }
  for(const o of p.loot)if(!o.got){
   const a=x+o.x,b=y-o.y+sin(T*4+o.x);
   if(o.kind){pickup(o.kind,a,b);continue}
   money(a,b,running?T*2+o.x*.012:0);
   if(sin(T*4+o.x)>.82)star(a+5,b-5)
  }
 }
 if(rival&&!rival.result){
  const rx=cx(rival.viewX??rival.x),ry=base+(rival.viewY??rival.y);
  c.globalAlpha=.57;
  person(rx,ry,remoteChoice.rider,remoteChoice.ride,true,!rival.ground,0,rival.stuntAngle||0,rival.slideTime);c.globalAlpha=1;
  c.save();c.font='bold 9px sans-serif';c.textAlign='center';
  const name=remoteChoice.name,w=Math.min(79,c.measureText(name).width+8);
  box(rx-w/2,ry-58,w,13,2,ink);c.fillStyle='#6ff5ff';c.fillText(name,rx,ry-48,72);c.restore()
 }
 if(run.ground)oval(ax,base+run.y-1,profile.ride?19:11,1,'#1642409c');
 if(run.guard){
  const sy=base+run.y-19;
  oval(ax,sy,25,25,'#76ffff33');
  for(let i=0;i<40;i++){
   const a=i*pi/20+T;
   rect(ax+25*Math.cos(a),sy+25*sin(a),2,2,i%3?'#afffff':'#47d3ff')
  }
 }
 if(run.shield>0&&sin(T*26)>0)c.globalAlpha=.56;
 person(ax,base+run.y,profile.rider,profile.ride,running&&!run.hold,!run.ground,run.v,run.stuntAngle,run.slideTime);
 c.globalAlpha=1;
 for(const f of particles)rect(cx(f.x),base+f.y,2,2,f.col);
 for(const f of popups){
  const sx=Math.max(22,cx(f.x)),sy=base+f.y;
  box(sx-21,sy-3,42,13,2,ink);label(f.text,sx,sy,'#ffef83')
 }
 foreground();weather();
 if(!running){
  const tall=W/H<.8;
  const w=Math.min(290,round(W*.803),round(H*1.1)),h=round(w*logo.height/logo.width),x=round((W-w)/2),
  y=round(H*(tall?.255:.265)-h/2+1.5*sin(T*2));
  c.drawImage(logo,x,y,w,h);
  for(let side of [-1,1]){
   const sx=W/2+side*(w/2+10);
   star(sx,y+h*.5,2);star(sx-side*6,y+h*.15)
  }
 }
}
function resize(){
 const r=innerWidth/innerHeight;
 H=round(Math.max(224,Math.min(360,Math.max(460/r,255)),260/r));W=round(H*r);
 screenCanvas.width=W;screenCanvas.height=H;main.imageSmoothingEnabled=false;
 if(track){scene();draw()}
}
function frame(now){
 let dt=Math.max(0,Math.min(rival ? .6 : .09,(now-frameTime)/1000));frameTime=now;
 if(mode==='playing'||mode==='title')T+=dt;
 if(mode==='playing'){
  const wait=Math.min(dt,countdown);
  countdown-=wait;dt-=wait;
  if(countdown<=0){
   clock+=dt;
   while(clock>=1/120&&!run.result){
    run.step(1/120);clock-=1/120
   }
   travel=run.x;
   for(const f of particles){f.l-=dt;f.x+=f.vx*dt;f.vy+=135*dt;f.y+=f.vy*dt}
   particles=particles.filter(f=>f.l>0);
   for(const f of popups){f.life-=dt;f.y-=dt*21}
   popups=popups.filter(f=>f.life>0);
   if(run.result){clock=0;finish()}
  }
  if(mode==='playing'){
   if(rival){
    const f=1-Math.exp(-dt*11);
    rival.viewX=(rival.viewX??0)*(1-f)+rival.x*f;
    rival.viewY=(rival.viewY??0)*(1-f)+rival.y*f
   }
   if(rival&&now>nextSync){sendState();nextSync=now+60}
   progress()
  }
 }
 if(mode==='playing'||(mode==='title'&&!$('panel').open))draw();
 requestAnimationFrame(frame)
}
