'use strict';
let mode='title',coins=0,record=0,muted=false,player,platforms,particles=[],speed=0,time=0,buffer=0,elapsed=0,seed=0;
const buttons=['sound','info','pause','play','home'],sprites={};
try{record=Number(localStorage.cloudHopBest)||0;muted=localStorage.cloudHopMuted==='1'}catch{}
const audio={jump:new Audio('jump.wav'),coin:new Audio('coin.wav')};
function effect(key){
 if(muted)return;
 let sound=audio[key];sound.volume=.55;sound.currentTime=0;sound.play().catch(()=>{})
}
function panel(x,y,w,h){
 box(x,y,w,h,3,'#272245');box(x+1,y+1,w-2,h-3,2,'#514e80');box(x+2,y+2,w-4,h-5,2,'#302e56')
}
function hud(){
 const digits=n=>String(n).padStart(3,'0');
 let x=9;
 panel(x,9,44,19);money(x+10,18,0,true);label(digits(coins),x+29,14,'#fffdf1',1,1,2);
 x+=48;panel(x,9,45,19);
 sprite(['.....y.....','y...yyy...y','yy..yyy..yy','yyy.yyy.yyy','yyyyyyyyyyy','.yoyyoyyoy.','.ooooooooo.','.yyyyyyyyy.'],{y:'#ffe04b',o:'#fb8421'},x+5,14);
 label(digits(Math.max(record,coins)),x+29,14,'#fff3a9',1,1,2)
}
function control(id,x,y,w,h,draw,desc){
 let b=$(id);
 b.hidden=false;b.style.left=(100*x/W)+'%';b.style.top=(100*y/H)+'%';b.style.width=(100*w/W)+'%';b.style.height=(100*h/H)+'%';b.ariaLabel=desc;b.title=desc;
 tile(w,h,draw,b.firstElementChild);
}
function controls(){
 buttons.forEach(k=>$(k).hidden=true);
 control('sound',W-55,8,21,21,()=>{
 panel(0,0,21,21);
 sprite(['.....w','....ww','...www','wwwwww','wwwwww','wwwwww','wwwwww','...www','....ww','.....w'],{w:'#fff'},4,5);
 if(muted)sprite(['w...w','.w.w.','..w..','.w.w.','w...w'],{w:'#ff9782'},12,8);
 else sprite(['..w..','...w.','w...w','.w..w','.w..w','.w..w','w...w','...w.','..w..'],{w:'white'},12,6)
 },muted?'Sound on':'Mute sound');
 if(mode==='playing'||mode==='paused')control('pause',W-30,8,21,21,()=>{
 panel(0,0,21,21);if(mode==='paused')triangle(8,6,4,'white');else{rect(7,6,3,9,'white');rect(12,6,3,9,'white')}
 },mode==='paused'?'Resume':'Pause');
 else control('info',W-30,8,21,21,()=>{
 panel(0,0,21,21);if(mode==='help')sprite(['w...w','.w.w.','..w..','.w.w.','w...w'],{w:'white'},6,5,2);else sprite(['.www.','w...w','....w','...w.','..w..','.....','..w..'],{w:'white'},6,4,2)
 },mode==='help'?'Close instructions':'How to play');
 if(mode==='playing')return;
 let title={title:'PLAY',paused:'RESUME',over:'RETRY',help:'GOT IT'}[mode];
 let w=title.length>4?116:94,h=32,secondary=mode==='paused'||mode==='over';
 let y=round(mode==='title'?H*.46-h/2:mode==='help'?H/2+33:H*.53);
 let x=round((W-w-(secondary?37:0))/2);
 control('play',x,y,w,h,()=>{
 box(0,0,w,h,5,ink);box(2,2,w-4,h-5,4,'#bd472a');box(2,2,w-4,h-8,4,'#ff9120');box(3,2,w-6,h-11,3,'#ffcb2c');box(4,3,w-8,10,2,'#ffdf43');
 rect(7,3,w-14,2,'#fff39a');rect(5,5,3,2,'#fff6c7');
 let dx=mode==='help'?0:8;
 if(dx)triangle(title.length===6?9:13,9,5,ink);
 label(title,w/2+dx,8,ink,2,1,2)
 },title);
 if(secondary)control('home',x+w+5,y,32,32,()=>{
 panel(0,0,32,32);
 sprite(['....w....','...www...','..wwwww..','.wwwwwww.','wwwwwwwww','.wwwwwww.','.ww...ww.','.ww...ww.','.ww...ww.'],{w:'#fffce0'},7,6,2)
 },'Title screen')
}
function triangle(x,y,r,col){for(let k=0;k<r;k++)rect(x+k*2,y+k,2,(r-k)*2,col)}
function switchTo(next){
 mode=next;controls();
 $('announce').textContent=({playing:'Run started',paused:'Paused',title:'Cloud Hop',help:'Jump with Space or tap. Jump again in the air. Collect coins and avoid spikes.',over:'Game over. Coins '+coins+'. Best '+record})[next]
}
function add(x,y,w,pattern,spikes=0){
 w=Math.ceil(w/4)*4;const p={x,y,w,skin:island(w,++seed*1741),loot:[],spikes:[]};
 for(let i=0;i<spikes;i++)p.spikes.push(w/2+(i-(spikes-1)/2)*12);
 if(pattern)for(let i=0;i<3;i++)p.loot.push({x:w/2+(i-1)*Math.min(23,w*.24),y:spikes?42:pattern===2?23+(i===1?9:0):21,got:false});
 platforms.push(p);return p
}
function setup(){
 coins=travel=elapsed=buffer=seed=0;speed=91;particles=[];platforms=[];
 const small=W<360;
 let y=round(Math.max(H*.72,H*.46+83)),x=round(Math.min(W*.196,110)),edge=x+(small?54:68);
 player={x,y,v:0,grounded:true,grace:.08,jumps:0};
 let a=add(-16,y,edge+16,0),b=add(a.x+a.w+(small?32:39),y-17,small?84:104,2);
 let d=add(b.x+b.w+48,y+3,132,1,0);
 d.spikes.push(68);d.loot=[];for(let i=-1;i<2;i++)d.loot.push({x:68+i*23,y:40+(i===0?8:0),got:false});
 extend();
}
function extend(){
 let last=platforms[platforms.length-1];
 while(last.x+last.w<travel+W+120){
  let gap=round((.4+Math.random()*.21)*speed),dy=round(Math.random()*46-23);
  let spikes=!last.spikes.length&&Math.random()<.46?(elapsed>18&&Math.random()<.36?2:1):0;
  last=add(last.x+last.w+gap,Math.min(round(H*.81),Math.max(round(H*.58),last.y+dy)),spikes?148+speed*.26:78+Math.random()*54,1+round(Math.random()),spikes);
 }
}
function start(){setup();switchTo('playing');effect('coin')}
function home(){setup();switchTo('title')}
function pauseGame(){if(mode==='playing')switchTo('paused');else if(mode==='paused')switchTo('playing')}
function action(){
 if(mode==='help'){switchTo(prior);return}
 if(mode==='paused'){pauseGame();return}
 if(mode==='title'||mode==='over'){start();return}
 buffer=.115
}
let prior='title';
$('play').onclick=action;$('home').onclick=home;$('pause').onclick=pauseGame;
$('info').onclick=()=>{if(mode==='help')switchTo(prior);else {prior=mode;switchTo('help')}};
$('sound').onclick=()=>{
 muted=!muted;try{localStorage.cloudHopMuted=muted?'1':'0'}catch{}
 if(muted)Object.values(audio).forEach(s=>s.pause());else effect('coin');controls()
};
screenCanvas.addEventListener('pointerdown',e=>{e.preventDefault();if(e.button===0&&(mode==='playing'||mode==='title'))action()});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(['Space','ArrowUp','KeyW','Enter','KeyP','Escape','KeyM'].includes(e.code)){
 if(e.code==='Enter'&&e.target.tagName==='BUTTON')return;
 e.preventDefault();if(e.repeat)return;
 if(e.code==='KeyM')$('sound').click();
 else if(e.code==='Escape'&&mode==='help')action();
 else if(e.code==='KeyP'||e.code==='Escape')pauseGame();
 else action()
 }
});
window.addEventListener('blur',()=>{if(mode==='playing')pauseGame()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='playing')pauseGame()});
function lose(){
 record=Math.max(record,coins);
 try{localStorage.cloudHopBest=String(record)}catch{}
 switchTo('over')
}
function puff(x,y,gold=false){
 for(let k=0;k<9;k++)particles.push({x,y,vx:Math.random()*60-30,vy:-Math.random()*55,l:.18+Math.random()*.21,col:gold&&k%2?'#ffdd38':'#ffffed'})
}
function step(dt){
 elapsed+=dt;speed=Math.min(151,91+elapsed*1.45);travel+=speed*dt;
 extend();platforms=platforms.filter(p=>p.x+p.w>travel-20);
 let a=player;
 if(a.grounded)a.grace=.085;else a.grace-=dt;
 if(buffer>0){
 if(a.jumps===0&&a.grace<=0)a.jumps=1;
 if(a.jumps<2){
 a.jumps++;a.v=a.jumps===1?-208:-188;a.grounded=false;a.grace=0;buffer=0;
 puff(a.x,a.y);effect('jump')
 }
 }
 buffer-=dt;
 let oldY=a.y;a.v+=510*dt;a.y+=a.v*dt;a.grounded=false;
 for(let p of platforms){
 let dx=travel+a.x-p.x;
 if(dx<-12||dx>p.w+12)continue;
 if(dx>=-5&&dx<=p.w+5&&a.v>=0&&oldY<=p.y+.01&&a.y>=p.y){
 if(a.v>50)puff(a.x,a.y);
 a.y=p.y;a.v=0;a.grounded=true;a.jumps=0;
 }
 for(let sx of p.spikes)if(Math.abs(dx-sx)<9&&a.y>p.y-10&&a.y<p.y+21)return lose();
 for(let o of p.loot)if(!o.got&&Math.abs(dx-o.x)<14&&Math.abs(a.y-14-(p.y-o.y))<21){
 o.got=true;coins++;puff(o.x+p.x-travel,p.y-o.y,true);effect('coin')
 }
 }
 if(a.y>H+34)return lose();
 for(let f of particles){f.l-=dt;f.x+=(f.vx-speed*.65)*dt;f.vy+=135*dt;f.y+=f.vy*dt}
 particles=particles.filter(f=>f.l>0)
}
function titleScreen(){
 let w=Math.min(logo.width,round(W*.78),round(H*1.09)),h=round(w*logo.height/logo.width),y=round(H*.276-h*.5+1.4*sin(T*2.2)),x=round((W-w)/2);
 c.drawImage(logo,x,y,w,h);
 for(let side of [-1,1]){
 let sx=W/2+side*(w/2+11);
 star(sx,y+h*.5,2,'#fffddd');star(sx-side*6,y+h*.15,1,'#fffcdc')
 }
 let base=H-28;
 let hint='SPACE OR TAP TO JUMP';
 let width=hint.length*7+13;
 box(round((W-width)/2),base-6,width,19,3,'#242449e6');
 label(hint,W/2,base,'#fffcee',1,1,2)
}
function overlay(){
 rect(0,0,W,H,'#17173479');
 if(mode==='help'){
 let x=round(W/2),y=round(H/2);
 panel(x-103,y-70,206,146);
 label('HOW TO PLAY',x,y-59,'#ffda4a',2,1,2);
 ['RUN AUTOMATICALLY','SPACE OR TAP TO JUMP','JUMP AGAIN IN MID AIR','COLLECT COINS','AVOID SPIKES AND GAPS','P TO PAUSE'].forEach((s,i)=>label(s,x,y-35+11*i,'#fffced'));
 }else{
 let y=round(H*.53);
 panel(round(W/2)-91,y-59,182,103);
 label(mode==='paused'?'PAUSED':'GAME OVER',W/2,y-47,'#ffdc49',2,1,2);
 label('COINS '+coins+'   BEST '+Math.max(record,coins),W/2,y-20,'#fffde7',1,1,2)
 }
}
function draw(){
 background();
 for(let p of platforms){
 let x=round(p.x-travel);
 blit(p.skin,x-4,p.y-20);
 for(let o of p.loot)if(!o.got){
 let y=p.y-o.y+1.3*sin(T*4+o.x);
 money(x+o.x,y,mode==='title'?.65*sin(T*2+o.x*.012):T*2+o.x*.012);
 if(sin(T*4+o.x)>.8)star(x+o.x+5,y-5)
 }
 for(let s of p.spikes)spike(x+s,p.y-1)
 }
 let a=player;
 if(a.grounded)oval(a.x,a.y-1,11,1,'#29643591');
 bunny(a.x,a.y,mode!=='title'&&mode!=='help',!a.grounded,a.v>0);
 for(let f of particles)rect(f.x,f.y,2,2,f.col);
 foreground();
 if(mode==='title')titleScreen();
 if(mode==='playing'&&elapsed<5){box(round(W/2)-84,H-30,168,17,2,'#242449df');label('JUMP TWICE TO DOUBLE JUMP',W/2,H-25)}
 if(!['playing','title'].includes(mode))overlay();
 hud()
}
function resize(){
 const r=innerWidth/innerHeight;
 let h=round(Math.max(224,Math.min(360,Math.max(460/r,255)))),w=round(h*r);
 if(w<244){w=244;h=round(w/r)}
 if(w===W&&h===H)return;
 let change=round(h*.72)-round(H*.72),oldX=player?.x;
 W=screenCanvas.width=w;H=screenCanvas.height=h;main.imageSmoothingEnabled=false;scenery();
 if(!player||mode==='title')setup();
 else{
 if(mode==='playing')pauseGame();
 player.x=round(Math.min(W*.196,110));travel+=oldX-player.x;
 for(let p of platforms)p.y+=change;
 player.y+=change
 }
 controls();draw()
}
function frame(now){
 let dt=Math.min(.06,(now-time)/1000);time=now;
 if(mode==='playing'||mode==='title')T+=dt;
 if(mode==='playing')while(dt>0&&mode==='playing'){let tick=Math.min(dt,1/120);step(tick);dt-=tick}
 draw();requestAnimationFrame(frame)
}
addEventListener('resize',resize);resize();requestAnimationFrame(frame);
