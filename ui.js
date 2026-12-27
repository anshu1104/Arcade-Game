'use strict';
const panel=$('panel'),content=$('contents');
let page='',noteTimer;
function element(tag,parent,text,cls){
 const el=document.createElement(tag);if(cls)el.className=cls;
 if(text!=null)el.textContent=text;parent.append(el);return el
}
function graphic(parent,w,h,draw){return tile(w,h,draw,element('canvas',parent))}
function lettering(parent,text,color='white',bold=1){
 let w=text.length*7-1;return graphic(parent,w,7,()=>label(text,w/2,0,color,1,bold,2))
}
function icon(id,name,paint){
 const btn=$(id);btn.replaceChildren();btn.ariaLabel=btn.title=name;
 graphic(btn,16,16,paint)
}
function heart(x,full){
 sprite(['.rrr..rrr.','rwwwrrrrrr','rwrrrrrrrr','rrrrrrrrrr','.rrrrrrrd.','..rrrrrd..','...rrrd...','....rd....'],full?{r:'#ff496b',w:'#ffd8cd',d:'#b63152'}:{r:'#626084',w:'#626084',d:'#626084'},x,0)
}
function hud(){
 const playing=mode!=='title';
 $('wallet').title=playing?'Coins this run':'Coins to spend';
 $('amount').textContent=String(playing?run.coins:profile.bank).padStart(2,'0');
 $('record').textContent=profile.best;
 $('life').ariaLabel=run.lives+' lives';
 tile(34,8,()=>{for(let i=0;i<3;i++)heart(i*12,run.lives>i)},$('hearts'))
}
function icons(){
 icon('theme',profile.night?'Switch to day':'Switch to night',()=>{
  if(!profile.night){
   oval(7,8,6,6,'#ffe478');oval(10,5,5,5,'#312e55');star(12,3)
  }else{
   oval(8,8,4,4,'#ffdf42');
   for(let i=0;i<8;i++)rect(7+7*sin(i*pi/4),7+7*Math.cos(i*pi/4),2,2,'#fff397')
  }
 });
 icon('sound',profile.muted?'Turn sound on':'Mute',()=>{
  sprite(['.....w','....ww','...www','wwwwww','wwwwww','wwwwww','wwwwww','...www','....ww','.....w'],{w:'#fff'},1,3);
  if(profile.muted)sprite(['w...w','.w.w.','..w..','.w.w.','w...w'],{w:'#ff9782'},9,6);
  else sprite(['..w..','...w.','w...w','.w..w','.w..w','.w..w','w...w','...w.','..w..'],{w:'white'},9,4)
 })
}
function nav(){
 for(const [id,name] of [['rider','RIDER'],['garage','GARAGE'],['worlds','WORLDS']]){
  const b=$(id);b.replaceChildren();
  graphic(b,42,30,()=>{
   if(id==='rider'){c.translate(20,15);c.scale(1.35,1.35);head(0,0,profile.rider,false,profile.rider?'#f43e83':'#ff5232')}
   if(id==='garage'){c.translate(21,26);bike(profile.ride||1,false)}
   if(id==='worlds'){const im=island(40,821,profile.world);c.drawImage(im,0,0,48,60,0,0,42,34)}
  });
  lettering(b,name)
 }
}
function syncUI(){
 hud();icons();
 $('menu').hidden=mode!=='title';$('inRun').hidden=mode!=='playing';
 $('help').hidden=mode!=='title';$('pause').hidden=mode!=='playing';
 $('jump').classList.toggle('left',profile.left);
 $('theirBar').hidden=!rival;$('bar').hidden=!Number.isFinite(track.goal);
 if(mode==='title')nav();else progress();
 draw()
}
function progress(){
 const msg=countdown>0?(rival?Math.ceil(countdown):'READY'):(run.hold?'TRY AGAIN  ♥ '+run.lives:run.elapsed<4?'TAP TWICE TO DOUBLE JUMP':'');
 $('message').classList.toggle('tip',msg==='TAP TWICE TO DOUBLE JUMP');
 if($('message').textContent!==String(msg))$('message').textContent=msg;
 let text=track.stage===3?'ENDLESS  '+Math.floor(run.x/10)+' m':track.stage+1+' / 3   '+worlds[activeWorld].name.toUpperCase();
 if(rival)text='YOU '+Math.floor(run.x/10)+'m   ·   P2 '+(rival.result==='out'?'OUT':Math.floor(rival.x/10)+'m');
 if($('trackText').textContent!==text)$('trackText').textContent=text;
 $('myBar').style.width=Math.min(100,run.x/track.goal*100)+'%';
 if(rival)$('theirBar').style.width=Math.min(100,rival.x/track.goal*100)+'%'
}
function dismiss(){
 if(panel.open)panel.close();page='';content.replaceChildren()
}
function note(msg){
 $('toast').textContent=msg;clearTimeout(noteTimer);noteTimer=setTimeout(()=>$('toast').textContent='',4200)
}
function show(id,text,canClose=true){
 page=id;$('toast').textContent='';content.replaceChildren();$('caption').replaceChildren();
 $('caption').ariaLabel=text;lettering($('caption'),text,'#ffde55');
 $('close').hidden=!canClose;
 if(!panel.open)panel.showModal();
 panel.scrollTop=0
}
function closeDialog(){
 if(page==='unlockLevel'){content.querySelector('button').click();return}
 if(page==='paused'){if(pausedByMe)resumeGame();return}
 if(page==='results'){requestExit();return}
 if(page==='pair'){disconnect()}
 dismiss()
}
panel.oncancel=e=>{e.preventDefault();closeDialog()};
$('close').onclick=closeDialog;
function text(s){return element('p',content,s)}
function btn(name,click,cls='',parent=content){
 const b=element('button',parent,name,cls);b.onclick=click;return b
}
function row(cls='buttons'){return element('div',content,null,cls)}
function summary(msg){
 const s=row('summary');element('span',s,msg);element('span',s,profile.bank+' coins')
}
function choiceBtn(parent,title,description,chosen,click,paint,w,h){
 const b=btn(null,click,'choice'+(chosen?' chosen':''),parent);b.setAttribute('aria-pressed',chosen);
 graphic(b,w,h,paint);element('span',b,title);element('small',b,description);return b
}
function riders(){
 show('rider','RIDER');
 const grid=row('choices');
 for(let i=0;i<2;i++)choiceBtn(grid,['Male','Female'][i],profile.rider===i?'Selected':'Choose',profile.rider===i,()=>{
  profile.rider=i;save();syncUI();riders()
 },()=>person(26,42,i,profile.ride,false,false),54,46);
 btn('Done',dismiss,'gold')
}
const levelCosts=[0,5,10,0];
function pickLevel(i,afterRun=false){
 const select=()=>{
  profile.stage=i;save();
  if(afterRun)start();else{home();shop(true)}
 };
 if(profile.levels.includes(i)){select();return}
 const cost=levelCosts[i];
 show('unlockLevel','UNLOCK',false);
 summary(stageName(i));
 text(profile.bank>=cost?'Spend '+cost+' coins to play '+stageName(i)+' in every unlocked world?':'Collect '+(cost-profile.bank)+' more coins to unlock '+stageName(i)+' in all your worlds.');
 const a=row();
 btn('Back',()=>afterRun?results():shop(true),'',a);
 if(profile.bank>=cost)btn('Unlock',()=>{
  if(!profile.levels.includes(i)&&profile.bank>=cost){
   profile.bank-=cost;profile.levels.push(i);effect('coin')
  }
  select()
 },'gold',a)
}
function shop(maps=false){
 const key=maps?'world':'ride',list=maps?worlds:rides,owned=maps?profile.maps:profile.bikes;
 show('shop',maps?'WORLDS':'GARAGE');
 summary(maps?'Select a course':'Run or ride');
 const grid=row('choices');
 function choose(i){
  const item=list[i];
  function select(){
   profile[key]=i;save();
   if(maps)home();else syncUI();
   shop(maps)
  }
  if(owned.includes(i)){select();return}
  show('buy','UNLOCK');
  summary(item.name);
  const diff=item.price-profile.bank;
  text(diff>0?'Collect '+diff+' more coins to unlock '+item.name+'.':'Spend '+item.price+' coins to unlock '+item.name+' on this device?');
  const actions=row();
  btn('Back',()=>shop(maps),'',actions);
  if(diff<=0)btn('Unlock',()=>{
   if(!owned.includes(i)&&profile.bank>=item.price){
    profile.bank-=item.price;owned.push(i);effect('coin')
   }
   select()
  },'gold',actions)
 }
 list.forEach((it,i)=>{
  const info=!owned.includes(i)?'Unlock · '+it.price+' coins':profile[key]===i?'Selected':maps?'Open':it.detail;
  choiceBtn(grid,it.name,info,profile[key]===i,()=>choose(i),()=>{
   if(!maps){person(32,43,profile.rider,i,false,false);return}
   const g=c.createLinearGradient(0,0,0,46);
   it.sky.forEach((c,j)=>g.addColorStop(j/5,c));
   rect(0,0,96,46,g);oval(73,11,6,6,'#fff6bd');
   for(let k=0;k<96;k+=3){
    const y=round(24+6*sin(k*.15));
    rect(k,y,3,32,it.hills[1]);if(i===3)rect(k+1,y+2,1,1,'#ffe093')
   }
   c.drawImage(island(56,122,i),16,1)
  },maps?96:64,46)
 });
 if(maps){
  const levels=row('levels');
  for(let i=0;i<4;i++){
   const b=btn(stageName(i),()=>pickLevel(i),profile.stage===i?'chosen':'',levels);
   if(!profile.levels.includes(i))element('small',b,levelCosts[i]+' coins');
   b.setAttribute('aria-pressed',profile.stage===i)
  }
  text(profile.stage===3?'No finish line. Keep collecting coins.':['Easy · 11 crossings','Medium · 16 crossings','Hard · 22 crossings'][profile.stage]+' · Finish bonus +'+(5+3*profile.stage))
 }else text(rides[profile.ride].detail+' · Tap to jump in either mode.');
 btn('Done',dismiss,'gold')
}
function how(){
 show('help','HOW TO PLAY');
 text('Your rider moves automatically. Tap anywhere or press Space to jump. Jump again in midair to go farther.');
 text('Avoid spikes and gaps. You have three lives and restart from the last island. Reach the flag to finish.');
 text('Spend coins in Garage or Worlds. Your coins, unlocks and best score stay in this browser.');
 if(!storageOK)text('Storage is unavailable. Progress will last only for this session.');
 text('P pauses. M toggles sound. Use the moon or sun to switch lighting.');
 swapSide();btn('Got it',dismiss,'gold')
}
function swapSide(){
 const b=btn('Jump button · '+(profile.left?'Left':'Right'),()=>{
  profile.left=!profile.left;save();$('jump').classList.toggle('left',profile.left);b.textContent='Jump button · '+(profile.left?'Left':'Right')
 })
}
function pausePanel(){
 show('paused','PAUSED',pausedByMe);
 summary(run.coins+' this run');
 text(worlds[activeWorld].name+' · '+stageName(track.stage)+' · '+run.lives+' lives');
 if(!pausedByMe)text('Player 2 paused. Waiting for them to resume.');
 swapSide();
 const a=row();btn('Exit',requestExit,'',a);
 if(pausedByMe)btn('Resume',()=>resumeGame(),'gold',a)
}
function raceOutcome(){
 if(!rival.result)return 'WAITING';
 if(run.result!==rival.result)return run.result==='finish'?'YOU WIN':'P2 WINS';
 const diff=run.result==='finish'?round((rival.elapsed-run.elapsed)*100):round(run.farthest-rival.farthest);
 return (diff||run.coins-rival.coins)>0?'YOU WIN':(diff||run.coins-rival.coins)<0?'P2 WINS':'TIE'
}
function results(){
 const won=run.result==='finish';
 show('results',rival?raceOutcome():won?'LEVEL CLEAR':'GAME OVER');
 summary('Bank');
 text('Collected '+run.coins+(bonus?'  +  '+bonus+' finish bonus':'')+'  ·  Best '+profile.best);
 if(rival){
  const result=p=>p.result==='finish'?p.elapsed.toFixed(2)+'s':Math.floor(p.farthest/10)+' m';
  text('You  '+result(run)+'   ·   Player 2  '+(rival.result?result(rival):'Racing…'));
  if(!rival.result)text('Your race is over. Waiting for the other rider to finish.');
  else if(!link.host)text('The host can start a rematch.')
 }
 if(!storageOK)text('Storage is unavailable. Keep this tab open to keep your coins.');
 const a=row();btn('Home',requestExit,'',a);
 if(!rival){
  btn('Retry',()=>start(),'gold',a);
  if(won&&track.stage<2)btn('Next level',()=>pickLevel(track.stage+1,true),'gold',a)
 }else if(link.host&&rival.result)btn('Rematch',startRace,'gold',a)
}
function formField(title,initial=''){
 const l=element('label',content,title),input=element('textarea',l);
 input.value=initial;input.readOnly=!!initial;input.rows=2;input.spellcheck=false;
 input.autocapitalize='off';input.autocomplete='off';return input
}
function copyBox(title,value,share){
 const input=formField(title,value);
 const a=row();
 const copy=btn('Copy',async()=>{
  try{await navigator.clipboard.writeText(value);copy.textContent='Copied!'}
  catch{input.select();copy.textContent='Select & copy'}
 },'gold',a);
 if(navigator.share)btn('Share',async()=>{
  try{await navigator.share(share?{url:value}:{text:value})}catch{}
 },'',a)
}
function connectionHint(){
 const tip=element('p',content,'','');tip.id='notice';
 clearTimeout(waitTimer);
 waitTimer=setTimeout(()=>{
  if(link&&!link.ready&&tip.isConnected)tip.textContent='Still waiting? Check that both devices are on the same Wi-Fi and allow local network access. Guest networks may block connections.'
 },35000);
 btn('Start over',()=>{disconnect();pair()})
}
function pair(invite=''){
 show('pair','WI-FI RACE');
 if(document.body.dataset.lan)return laptopMenu();
 if(!window.RTCPeerConnection)return laptopHelp()
 text('Two players, one Wi-Fi network. Keep both game tabs open. Share pairing details only with your friend.');
 if(!invite){
  text('Race to the flag. If both riders run out of lives, the longer distance wins.');
  btn('Host race',()=>connect(true),'gold')
 }
 const field=formField('Join with an invite link',invite);
 field.readOnly=false;
 const join=btn('Join race',()=>connect(false,field.value),invite?'gold':'');
 field.oninput=()=>join.disabled=!field.value.trim();field.oninput();
 btn('Laptop mode',laptopHelp);
}
async function connect(host,invite){
 disconnect();show('pair','WI-FI RACE');text('Preparing your local connection…');
 let peer;
 try{
  peer=link=new RaceLink(host);
  peer.onlost=()=>{if(link===peer)lost()};
  peer.onmessage=m=>{if(link===peer)received(m)};
  peer.onready=()=>{
   if(link!==peer)return;
   clearTimeout(waitTimer);peer.send({type:'player',...choice()});lobby()
  };
  const code=await peer.code(invite);
  if(peer!==link||peer.ready)return;
  show('pair',host?'HOST RACE':'JOIN RACE');
  if(host){
   text('Send your friend this link. Keep this tab open and paste the reply they send back.');
   copyBox('1. Invite link',location.origin+location.pathname+joinTag+code,true);
   const ans=formField('2. Paste their reply code');
   const go=btn('Connect',async()=>{
    if(!ans.value.trim())return;
    go.disabled=true;go.textContent='Connecting…';
    try{
     await peer.accept(ans.value);
     if($('notice'))$('notice').textContent='Waiting for the second device…'
    }catch{
     if($('notice'))$('notice').textContent='Invalid reply. Paste the entire code from your friend.';
     go.disabled=false;go.textContent='Connect'
    }
   },'gold')
  }else{
   text('Send this reply to the host. Leave this tab open and return here while the host connects.');
   copyBox('Your reply code',code,false)
  }
  connectionHint()
 }catch(err){
  if(peer!==link&&peer)return;
  disconnect();show('pair','WI-FI RACE');
  text(err.message==='No local connection'?'No local network address available. Allow local network access in your browser, or use laptop mode.':'Could not connect. Try a fresh invite and keep both tabs open. ('+err.name+')');
  btn('Try again',()=>pair(),'gold');btn('Laptop mode',laptopHelp)
 }
}
function lobby(){
 show('pair','CONNECTED');
 if(!remoteChoice){text('Waiting for the second rider…');return}
 text('You · '+rides[profile.ride].name+'   /   Player 2 · '+rides[remoteChoice.ride].name);
 if(link.host){
  text(worlds[profile.world].name+' · '+stageName(profile.stage===3?0:profile.stage));
  btn('Start race',startRace,'gold')
 }else text('Waiting for the host to start. Both players will race on the host’s course.')
}
$('play').onclick=()=>start();$('rider').onclick=riders;$('garage').onclick=()=>shop();$('worlds').onclick=()=>shop(true);
$('duel').onclick=()=>pair();$('pause').onclick=()=>pauseGame();$('help').onclick=how;
$('theme').onclick=()=>{profile.night=!profile.night;save();scene();syncUI()};
$('sound').onclick=()=>{
 profile.muted=!profile.muted;save();
 if(profile.muted)Object.values(audio).forEach(s=>s.pause());else effect('coin');icons()
};
function tap(e){
 if(e.button!==0||!e.isPrimary||mode!=='playing')return;
 e.preventDefault();press();
 $('jump').classList.add('down');setTimeout(()=>$('jump').classList.remove('down'),100)
}
screenCanvas.onpointerdown=tap;$('jump').onpointerdown=tap;
$('jump').onclick=e=>{if(e.detail===0)press()};
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.target.tagName==='TEXTAREA')return;
 if(panel.open){
  if(page==='paused'&&pausedByMe&&['Space','KeyP'].includes(e.code)){e.preventDefault();if(!e.repeat)resumeGame()}
  return
 }
 if(!['Space','ArrowUp','KeyW','Enter','KeyP','Escape','KeyM'].includes(e.code))return;
 if(e.code==='Enter'&&e.target.tagName==='BUTTON')return;
 e.preventDefault();if(e.repeat)return;
 if(e.code==='KeyM')$('sound').click();
 else if(e.code==='KeyP'||e.code==='Escape')pauseGame();
 else press()
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame()});
window.addEventListener('blur',()=>{if(!rival)pauseGame()});
addEventListener('resize',resize);
tile(13,16,()=>money(6,8,0),$('coin'));
tile(11,9,()=>sprite(['.....y.....','y...yyy...y','yy..yyy..yy','yyy.yyy.yyy','yyyyyyyyyyy','.yoyyoyyoy.','.ooooooooo.','.yyyyyyyyy.'],{y:'#ffe04b',o:'#fb8421'},0,0),$('crown'));
icon('help','How to play',()=>label('?',8,1,'#fff',2,1));
icon('close','Close',()=>{stroke(3,3,13,13,3,'white');stroke(3,13,13,3,3,'white')});
icon('pause','Pause',()=>{rect(3,2,4,12,'white');rect(10,2,4,12,'white')});
graphic($('play'),57,15,()=>{for(let j=0;j<6;j++)rect(j*2,2+j,2,12-2*j,ink);label('PLAY',36,1,ink,2,1,1)});
graphic($('duel'),59,13,()=>{
 for(let i=0;i<2;i++){const col=i?'#ffe27a':'#64ecff';box(i*7,7,9,6,2,col);box(i*7+2,1,5,5,1,col)}
 label('2P RACE',39,3,'white')
});
graphic($('jump'),43,13,()=>{for(let j=0;j<5;j++)rect(5-j,2+j,1+j*2,2,ink);rect(4,6,3,5,ink);label('JUMP',29,3,ink,1,1,2)});
resize();save();home();requestAnimationFrame(frame);
if(location.hash.startsWith(joinTag)){
 const invite=location.hash.slice(joinTag.length);
 history.replaceState(null,'',location.pathname+location.search);pair(invite)
}
function laptopHelp(){
 show('pair','LAPTOP MODE');
 text('For networks that block direct pairing, host a room from a laptop on your Wi-Fi.');
 text('Download the project from GitHub and unzip it. With Node.js installed, run node lan.mjs in the game folder.');
 text('Open the local address printed in Terminal on both devices. Choose 2P Race and share the room code. The laptop must stay on.');
 const a=element('a',content,'Open game repository');
 a.href='https://github.com/anshu1104/Arcade-Game';a.target='_blank';a.rel='noopener';a.style.color='#7bf1ff';
 btn('Back',()=>pair())
}
function laptopMenu(){
 text('One player hosts the race. The other joins using the room code on this Wi-Fi network.');
 btn('Host race',()=>localRoom(true),'gold');
 const input=element('input',content);input.placeholder='Room code';input.maxLength=8;input.ariaLabel='Room code';
 btn('Join race',()=>localRoom(false,input.value.trim().toUpperCase()))
}
async function localRoom(host,code){
 show('pair','WI-FI RACE');
 const p=link=new LaptopLink(host);
 p.onlost=()=>{if(link===p)lost()};
 p.onmessage=m=>{if(link===p)received(m)};
 p.onready=()=>{if(link===p){p.send({type:'player',...choice()});lobby()}};
 try{
  const id=await p.enter(code);
  if(link!==p||p.ready)return;
  text('Room code');element('strong',content,id,'code');
  text('Waiting for the second player…')
 }catch(e){
  if(link!==p)return;
  disconnect();text(e.message);btn('Back',()=>pair())
 }
}
