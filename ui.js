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
 $('account').hidden=mode!=='title';
 $('life').classList.toggle('titleLives',mode==='title');
 $('help').hidden=mode!=='title';$('pause').hidden=mode!=='playing';
 $('controls').classList.toggle('left',profile.left);
 $('theirBar').hidden=!rival;$('bar').hidden=!Number.isFinite(track.goal);
 if(mode==='title')nav();else progress();
 draw()
}
function progress(){
 const stunt=$('stunt'),ready=countdown<=0&&run.canStunt;
 if(stunt.disabled===ready)stunt.disabled=!ready;
 const slide=$('slide'),available=countdown<=0&&run.canSlide;
 if(slide.disabled===available)slide.disabled=!available;
 const cue=available&&run.slideCue;
 slide.classList.toggle('cue',cue);
 slide.classList.toggle('sliding',run.slideTime>0);
 const msg=countdown>0?(rival?Math.ceil(countdown):'READY'):(run.hold?'TRY AGAIN  ♥ '+run.lives:'');
 if($('message').textContent!==String(msg))$('message').textContent=msg;
 let text=track.stage===3?'ENDLESS · '+Math.floor(run.farthest/10)+' m · '+Math.floor(run.activeTime)+'s · '+(run.speed/(track.baseSpeed+rides[run.ride].speed)).toFixed(2)+'×':stageName(track.stage).toUpperCase()+'  ·  '+worlds[activeWorld].name.toUpperCase();
 if(rival)text=choice().name+' (you) '+Math.floor(run.x/10)+'m · '+remoteChoice.name+' '+(rival.result==='out'?'OUT':Math.floor(rival.x/10)+'m');
 const hint=run.checkpoint.launch&&run.x>=run.checkpoint.x+run.checkpoint.w-105&&run.x<run.checkpoint.x+run.checkpoint.w+55;
 const goal=run.completed?'BONUS +100':run.mission.label.toUpperCase();
 const status=cue?'↓ SLIDE NOW ↓':hint?'DOUBLE JUMP!':run.activeTime<3?'TAP TWICE TO DOUBLE JUMP':(run.guard?'◆ ':'')+'×'+run.multiplier+'  ·  '+goal;
 if($('streak').textContent!==status)$('streak').textContent=status;
 if($('trackText').textContent!==text)$('trackText').textContent=text;
 $('myBar').style.width=Math.min(100,run.x/track.goal*100)+'%';
 if(rival)$('theirBar').style.width=Math.min(100,rival.x/track.goal*100)+'%'
}
function dismiss(){
 if(panel.open)panel.close();page='';content.replaceChildren();window.cloud?.resume()
}
function note(msg){
 $('toast').textContent=msg;clearTimeout(noteTimer);noteTimer=setTimeout(()=>$('toast').textContent='',4200)
}
function show(id,text,canClose=true){
 panel.classList.toggle('welcome',id==='welcome');
 page=id;$('toast').textContent='';content.replaceChildren();$('caption').replaceChildren();
 $('caption').ariaLabel=text;lettering($('caption'),text,'#ffde55');
 $('close').hidden=!canClose;
 if(!panel.open)panel.showModal();
 panel.scrollTop=0
}
function closeDialog(){
 if(page==='welcome'||(page==='account'&&cloud.busy))return;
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
const levelCosts=stages.map(s=>s.price);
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
 const grid=row('choices catalog');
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
  if(!maps)text(item.detail);
  const diff=item.price-profile.bank;
  text(diff>0?'Collect '+diff+' more coins to unlock '+item.name+'.':'Spend '+item.price+' coins to unlock '+item.name+'?');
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
  const info=!owned.includes(i)?it.price.toLocaleString('en-US')+' coins':profile[key]===i?'Selected':maps?'Open':it.detail;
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
 const preview=element('div',grid,null,'equipped');
 element('small',preview,maps?'COURSE':'EQUIPPED');
 element('strong',preview,list[profile[key]].name);
 element('span',preview,maps?['Base speed','Speed +3','Speed +6','Speed +9','Speed +12','Speed +15','Speed +18'][profile.world]:rides[profile.ride].detail);
 if(maps){
  element('div',content,'SELECT LEVEL','divider');
  const levels=row('levels');
  for(const i of stageOrder){
   const b=btn(stageName(i),()=>pickLevel(i),profile.stage===i?'chosen':'',levels);
   if(!profile.levels.includes(i))element('small',b,levelCosts[i].toLocaleString('en-US')+' coins');
   b.setAttribute('aria-pressed',profile.stage===i)
  }
  const stage=stages[profile.stage];
  text(profile.stage===3?'Endless · Speed and obstacles increase over time.':stage.difficulty+' · '+stage.count+' crossings · Finish +'+stage.bonus)
 }
 btn('Done',dismiss,'gold')
}
function how(){
 show('help','HOW TO PLAY');
 text('Your rider moves automatically. Tap anywhere or press Space to jump. Jump again in midair to go farther.');
 text('While in the air, tap STUNT or press F to do a flip on foot or a backflip with a bike. One stunt per jump; it does not change your jump distance.');
 text('See cyan down arrows? Tap SLIDE or press ↓ or S just before reaching them. Your rider slides or ducks on the bike. Jump to end a slide early.');
 text('Endless gets faster as you play. Watch for sequences of two or three traps on one island.');
 text('Jump over ground traps like spikes, saws, crates and electric fences. At an X2 sign, jump at the edge and tap again near the top. Grab a blue shield to block one hit or fall.');
 text('Chain 5 pickups for 2× coins and 12 for 3×. Keep collecting within 3 seconds. Pink gems pay 50 coins, and every third gem pays 150.');
 text('The goal above the progress bar changes each run. Complete it for 100 extra coins. Spend coins in Garage or Worlds. Sign in with Google from the Account menu to save coins, unlocks and your selected level across devices. Guest progress stays in this browser.');
 if(!storageOK)text('Storage is unavailable. Progress will last only for this session.');
 text('P pauses. M toggles sound. Use the moon or sun to switch lighting.');
 swapSide();btn('Got it',dismiss,'gold')
}
let guestButton,googleButton,loginHint,redirectButton;
function welcome(){
 show('welcome','CHOOSE ACCOUNT',false);
 const art=graphic(content,142,45,()=>{
  star(9,23,1,'#9eeaff');star(27,10);star(115,11,1,'#9eeaff');star(133,26);
  oval(46,41,14,2,'#242143');oval(95,41,19,2,'#242143');
  person(46,40,0,0,false,false);person(95,40,1,1,false,false);
  money(70,12)
 });
 art.className='welcomeArt';
 guestButton=btn('Play as Guest',dismiss,'gold');
 text(storageOK?'Guest progress stays in this browser.':'Guest progress lasts until you close this tab.');
 googleButton=btn('Sign in with Google',()=>cloud.signIn(),'google');
 redirectButton=btn('Sign in here without a pop-up',()=>cloud.signIn(true),'sameTab');
 loginHint=text('');loginHint.setAttribute('role','status');
 refreshWelcome();
 guestButton.focus?.()
}
function refreshWelcome(){
 const ready=cloud.status==='ready'&&cloud.observerReady;
 redirectButton.hidden=!ready||!cloud.canRedirect||!!cloud.user||!cloud.message;
 redirectButton.disabled=cloud.busy;
 guestButton.disabled=cloud.busy;
 googleButton.disabled=!ready||cloud.busy;
 googleButton.textContent=cloud.user?'Continue with Google':'Sign in with Google';
 loginHint.textContent=cloud.busy?'Connecting to Google…':cloud.message||
  (cloud.status==='unconfigured'?'Google sign-in is unavailable here.':ready?'Sync coins and levels across devices.':'Checking Google sign-in…')
}
function accountPanel(){
 const a=cloud.active,u=cloud.user;
 show('account','ACCOUNT');
 if(a){
  text(u?.displayName||'Google account');
  if(u?.email)text(u.email);
  summary('Saved progress');
  text('Level: '+stageName(profile.stage)+' · '+profile.levels.length+' levels unlocked · Best '+profile.best);
  if(a.conflict){
   const remote=a.conflict.remote?.profile;
   text('Progress changed on another device. Review before replacing either save.');
   text('This device: '+profile.bank+' coins · '+stageName(profile.stage)+' · '+profile.levels.length+' unlocked levels');
   text(remote?'Cloud: '+remote.bank+' coins · '+stageName(remote.stage)+' · '+remote.levels.length+' unlocked levels':'No current cloud copy.');
   const b=row();
   btn('Use cloud copy',()=>{if(confirm('Replace this device account progress with the cloud copy?'))cloud.choose(true)},'',b);
   btn('Keep this device',()=>{if(confirm('Replace the cloud progress with this device copy?'))cloud.choose(false)},'gold',b);
  }else{
   text(a.dirty?(cloud.message||'Saving progress to your Google account…'):'Progress synced. Sign in with this Google account on another device to continue.');
   if(a.dirty)btn('Sync now',()=>cloud.retry(),'aqua');
  }
  if(!storageOK)text('Browser storage is unavailable. Keep this tab open until synced.');
  const b=btn('Sign out',()=>cloud.signOut());b.disabled=cloud.busy;
 }else if(cloud.status==='checking'){
  text('Checking cloud save availability…');
 }else if(cloud.status==='ready'){
  if(u){
   text(cloud.message||'Continue with your signed-in Google account to load its progress.');
   const b=btn('Continue with Google',()=>cloud.signIn(),'gold');b.disabled=cloud.busy;
   btn('Sign out',()=>cloud.signOut()).disabled=cloud.busy;
  }else{
   text('Save your coins, unlocked bikes, worlds, and levels with Google. A new account copies this device’s guest progress; returning players load their own cloud save.');
   if(cloud.message)text(cloud.message).setAttribute('role','alert');
   btn(cloud.busy?'Connecting to Google…':'Sign in with Google',()=>cloud.signIn(),'gold').disabled=cloud.busy||!cloud.observerReady;
   if(cloud.canRedirect&&!cloud.busy)btn('Sign in here without a pop-up',()=>cloud.signIn(true));
  }
 }else{
  text('Google sign-in is not configured or is unavailable on this connection. You can keep playing as a guest; your progress stays on this device.');
 }
 if(!a)text('Guest save · '+profile.bank+' coins · '+stageName(profile.stage));
 btn('Back to game',dismiss).disabled=cloud.busy;
}
function swapSide(){
 const b=btn('Jump button · '+(profile.left?'Left':'Right'),()=>{
  profile.left=!profile.left;save();$('controls').classList.toggle('left',profile.left);b.textContent='Jump button · '+(profile.left?'Left':'Right')
 })
}
function pausePanel(){
 show('paused','PAUSED',pausedByMe);
 summary(run.coins+' this run');
 text(worlds[activeWorld].name+' · '+stageName(track.stage)+' · '+run.lives+' lives');
 if(!pausedByMe)text(remoteChoice.name+' paused. Waiting for them to resume.');
 swapSide();
 const a=row();btn('Exit',requestExit,'',a);
 if(pausedByMe)btn('Resume',()=>resumeGame(),'gold',a)
}
function raceOutcome(){
 if(!rival.result)return 'WAITING';
 if(run.result!==rival.result)return run.result==='finish'?'YOU WIN':'YOU LOSE';
 const diff=run.result==='finish'?round((rival.elapsed-run.elapsed)*100):round(run.farthest-rival.farthest);
 return (diff||run.coins-rival.coins)>0?'YOU WIN':(diff||run.coins-rival.coins)<0?'YOU LOSE':'TIE'
}
function results(){
 const won=run.result==='finish';
 show('results',rival?raceOutcome():won?'LEVEL CLEAR':'GAME OVER');
 summary('Bank');
 if(track.stage===3)text('Endless · '+Math.floor(run.farthest/10)+' m · '+Math.floor(run.activeTime)+'s · '+run.slides+(run.slides===1?' slide':' slides'));
 text('Collected '+run.coins+'  ·  Gems '+run.gems+'  ·  Stunts '+run.stunts+'  ·  Best '+profile.best);
 text(run.mission.label+(run.completed?' ✓  +100 coins':'  ·  Challenge missed')+(bonus?'  ·  Finish +'+bonus:''));
 if(rival){
  const result=p=>p.result==='finish'?p.elapsed.toFixed(2)+'s':Math.floor(p.farthest/10)+' m';
  text(choice().name+' (you)  '+result(run)+'   ·   '+remoteChoice.name+'  '+(rival.result?result(rival):'Racing…'));
  if(!rival.result)text('Your race is over. Waiting for the other rider to finish.');
  else if(!link.host)text('The host can start a rematch.')
 }
 if(!storageOK)text('Storage is unavailable. Keep this tab open to keep your coins.');
 const a=row();btn('Home',requestExit,'',a);
 if(!rival){
  btn('Retry',()=>start(),'gold',a);
  if(won&&track.stage!==5)btn('Next level',()=>pickLevel(stageOrder[stageOrder.indexOf(track.stage)+1],true),'gold',a)
 }else if(link.host&&rival.result)btn('Rematch',startRace,'gold',a)
}
function pair(error='',code=''){
 show('pair','2P RACE');
 const field=(label,placeholder,value,max)=>{
  const l=element('label',content,label),f=element('input',l);
  f.placeholder=placeholder;f.value=value;f.maxLength=max;
  f.autocomplete='off';f.spellcheck=false;return f
 };
 const name=field('Your name (optional)','Enter a nickname',profile.name,14);
 const enter=host=>{profile.name=cleanName(name.value);save();connect(host,input.value)};
 btn('Create Room',()=>enter(true),'gold');
 element('div',content,'OR JOIN A FRIEND','divider');
 const input=field('Room code','6 characters',code,6);
 input.autocapitalize='characters';input.className='roomInput';
 const join=btn('Join Room',()=>enter(false),'aqua');
 input.oninput=()=>{
  input.value=input.value.toUpperCase().replace(/[^A-Z0-9]/g,'');
  join.disabled=input.value.length!==6
 };
 input.oninput();
 input.onkeydown=e=>{if(e.key==='Enter')join.click()};
 if(error)element('p',content,error,'error');
 text(document.body.dataset.lan?'Use the same Wi-Fi and laptop address.':'Open this game on both devices. Share the code within 5 minutes.')
}
async function connect(host,code){
 disconnect();show('pair','2P RACE');
 const msg=text(host?'Creating room…':'Joining room…');
 const p=link=document.body.dataset.lan?new LaptopLink(host):new RoomLink(host);
 p.onlost=()=>{if(link===p)lost()};
 p.onmessage=m=>{if(link===p)received(m)};
 p.onready=()=>{if(link===p){p.send({type:'player',...choice()});msg.textContent='Connecting…'}};
 try{
  const id=await p.enter(code,choice());
  if(link!==p||p.ready||!host)return;
  msg.textContent='Share this room code';
  element('strong',content,id,'code');
  const copy=btn('Copy code',async()=>{
   try{await navigator.clipboard.writeText(id);copy.textContent='Copied!'}
   catch{copy.textContent='Select the code above'}
  },'gold');
  text('Waiting for your friend to join…')
 }catch(e){
  if(link!==p)return;
  disconnect();pair(e.name==='AbortError'||e instanceof TypeError?'Check your connection and try again.':e.message,code)
 }
}
function lobby(){
 show('pair','RACE LOBBY');
 for(const [me,player] of [[true,choice()],[false,remoteChoice]]){
  const card=row('racer');
  graphic(card,50,46,()=>person(25,43,player.rider,player.ride,false,false));
  element('span',card,player.name+(me?' (you)':''));
  element('small',card,rides[player.ride].name)
 }
 if(link.host){
  text(worlds[profile.world].name+' · '+stageName(profile.stage===3?0:profile.stage));
  btn('Start race',startRace,'gold')
 }else text('Waiting for '+remoteChoice.name+' to start the race.')
}
$('play').onclick=()=>start();$('rider').onclick=riders;$('garage').onclick=()=>shop();$('worlds').onclick=()=>shop(true);
$('account').onclick=accountPanel;
$('duel').onclick=()=>pair();$('pause').onclick=()=>pauseGame();$('help').onclick=how;
$('theme').onclick=()=>{profile.night=!profile.night;save();scene();syncUI()};
$('sound').onclick=()=>{
 profile.muted=!profile.muted;save();
 if(profile.muted){Object.values(audio).forEach(s=>s.pause());fxContext?.suspend().catch(()=>{})}else{unlockEffects();effect('coin')}icons()
};
function tap(e){
 if(e.button!==0||!e.isPrimary||mode!=='playing')return;
 e.preventDefault();press();
 $('jump').classList.add('down');setTimeout(()=>$('jump').classList.remove('down'),100)
}
document.addEventListener('pointerdown',()=>{if(!profile.muted)unlockEffects()},{capture:true});
document.addEventListener('keydown',()=>{if(!profile.muted)unlockEffects()},{capture:true});
$('stunt').onclick=()=>doStunt();
$('slide').onpointerdown=e=>{if(e.button===0){e.preventDefault();doSlide()}};
$('slide').onclick=e=>{if(e.detail===0)doSlide()};
screenCanvas.onpointerdown=tap;$('jump').onpointerdown=tap;
$('jump').onclick=e=>{if(e.detail===0)press()};
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.target.tagName==='INPUT')return;
 if(panel.open){
  if(page==='paused'&&pausedByMe&&['Space','KeyP'].includes(e.code)){e.preventDefault();if(!e.repeat)resumeGame()}
  return
 }
 if(!['Space','ArrowUp','KeyW','Enter','KeyP','Escape','KeyM','KeyF','KeyS','ArrowDown'].includes(e.code))return;
 if(e.code==='Enter'&&e.target.tagName==='BUTTON')return;
 e.preventDefault();if(e.repeat)return;
 if(e.code==='KeyS'||e.code==='ArrowDown')doSlide();
 else if(e.code==='KeyF')doStunt();
 else if(e.code==='KeyM')$('sound').click();
 else if(e.code==='KeyP'||e.code==='Escape')pauseGame();
 else press()
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame()});
window.addEventListener('blur',()=>{if(!rival)pauseGame()});
addEventListener('resize',resize);
tile(16,16,()=>{
 box(5,1,6,6,2,'#ffe372');box(2,9,12,6,2,'#ffe372');rect(3,13,10,2,'#ffae39')
},$('avatar'));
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
graphic($('slide'),49,13,()=>{
 rect(4,1,3,5,ink);
 for(let j=0;j<5;j++)rect(j,6+j,11-j*2,1,ink);
 label('SLIDE',31,3,ink,1,1,2)
});
graphic($('jump'),43,13,()=>{for(let j=0;j<5;j++)rect(5-j,2+j,1+j*2,2,ink);rect(4,6,3,5,ink);label('JUMP',29,3,ink,1,1,2)});
resize();save();home();welcome();requestAnimationFrame(frame);cloud.init();
