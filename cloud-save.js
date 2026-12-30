'use strict';
// Google authentication & per-account save. Guest storage remains separate.
window.cloud=(()=>{
 const SDK='https://www.gstatic.com/firebasejs/13.5.1/';
 let auth,db,A,F,active=null,pending,hasPending=false,timer,flight=null;
 let status='checking',message='',busy=false,observerReady=false;
 const redirectFlag='cloudHopGoogleReturn';
 let redirectEnabled=false,preferRedirect=false;
 const snapshot=()=>normalizeProfile(profile);
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const safe=()=>mode==='title'&&!link&&(!$('panel').open||page==='account'||page==='welcome');
 function render(){
  const button=$('account');
  if(!button)return;
  const label=busy?'Connecting…':!active?'Account':active.conflict?'Review save':active.dirty?(message?'Local save':'Saving…'):'Synced';
  $('accountLabel').textContent=label;
  button.title=label==='Account'?'Account and cloud save':'Account · '+label;
  button.ariaLabel=button.title;
  if(page==='welcome')refreshWelcome();
  for(const id of ['play','duel','rider','garage','worlds'])$(id).disabled=busy;
  button.disabled=busy;
  if(page==='account'&&$('panel').open)accountPanel()
 }
 function cache(){
  if(!active)return;
  try{localStorage.setItem(ACCOUNT_PREFIX+active.uid,JSON.stringify({profile:snapshot(),revision:active.revision,dirty:active.dirty}));storageOK=true}
  catch{storageOK=false}
 }
 function schedule(){
  if(timer||flight||!active||active.conflict)return;
  timer=setTimeout(()=>{timer=null;flush()},4000)
 }
 function persist(){
  if(!active)return false;
  active.dirty=true;cache();schedule();render();return true
 }
 function currentRef(uid){return F.doc(db,'players',uid)}
 function readRemote(snap){
  if(!snap.exists())return null;
  const data=snap.data();
  if(!Number.isSafeInteger(data.revision)||data.revision<1||!data.profile)throw Error('Invalid cloud save');
  return {revision:data.revision,profile:normalizeProfile(data.profile),writeId:data.writeId}
 }
 function clearSchedule(){clearTimeout(timer);timer=null}
 async function flush(){
  clearSchedule();
  if(flight)return flight;
  if(!active||!active.dirty||active.conflict||!auth||auth.currentUser?.uid!==active.uid)return false;
  const account=active,version=account.revision,wanted=snapshot();
  const writeId=globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);
  message='';
  const ref=currentRef(account.uid);
  flight=(async()=>{
   try{
    const result=await F.runTransaction(db,async tx=>{
     const remote=readRemote(await tx.get(ref));
     if((remote?.revision||0)!==version)return {conflict:true,remote};
     tx.set(ref,{revision:version+1,profile:wanted,writeId,updatedAt:F.serverTimestamp()});
     return {revision:version+1}
    });
    if(active!==account)return false;
    if(result.conflict){
     // A retry after an ambiguous network result can be recognized by its
     // identical snapshot; otherwise let the player choose, never overwrite.
     if(result.remote&&same(result.remote.profile,wanted)){
      account.revision=result.remote.revision;
      account.dirty=!same(snapshot(),wanted)
     }else{account.conflict={remote:result.remote};message='Another device changed your save. Review both copies.'}
    }else{
     account.revision=result.revision;account.dirty=!same(snapshot(),wanted)
    }
    cache();return !account.dirty&&!account.conflict
   }catch{
    if(active===account){cache();message=storageOK?'Cloud unavailable. Progress is saved on this device.':'Cloud and browser storage are unavailable. Keep this tab open.'}
    return false
   }finally{
    flight=null;
    if(active===account&&active.dirty&&!active.conflict&&!message)schedule();
    render()
   }
  })();
  render();return flight
 }
 async function activate(user){
  if(active?.uid===user?.uid){render();return}
  if(!user&&!active){render();return}
  busy=true;message='';render();
  clearSchedule();
  if(active)cache();
  if(flight)await flight;
  if(auth.currentUser?.uid!==user?.uid){busy=false;resume();render();return}
  if(!user){
   active=null;Object.assign(profile,loadProfile());busy=false;home();render();note('Signed out. Guest progress restored.');return
  }
  const cached=accountCache(user.uid);
  let remote;
  try{remote=readRemote(await F.getDocFromServer(currentRef(user.uid)))}
  catch{
   if(auth.currentUser?.uid!==user.uid){busy=false;resume();render();return}
   if(!cached){
    active=null;Object.assign(profile,loadProfile());busy=false;message='Signed in, but cloud progress could not be loaded. Retry before playing on this account.';home();render();accountPanel();return
   }
   remote=undefined;message='Offline. Using this account’s saved device copy.'
  }
  if(auth.currentUser?.uid!==user.uid){busy=false;resume();render();return}
  const selected=remote===undefined?{...cached,dirty:true,conflict:null}:pickAccountProgress(remote,cached,loadProfile());
  active={uid:user.uid,revision:selected.revision,dirty:selected.dirty,conflict:selected.conflict};
  Object.assign(profile,selected.profile);
  busy=false;cache();home();render();
  if(active.conflict){message='Another device changed your save. Choose which copy to keep.';render();accountPanel()}
  else{if(active.dirty&&remote!==undefined)flush();note(remote===null&&!cached?'Google account linked. Guest progress copied.':'Google account loaded.')}
 }
 function resume(){
  if(!hasPending||busy||!safe())return;
  const user=pending;hasPending=false;
  queueMicrotask(()=>{if(safe()&&!busy)activate(user);else{pending=user;hasPending=true}})
 }
 function queueUser(user){pending=user;hasPending=true;resume()}
 async function init(){
  // Only finish a sign-in started in this tab. A normal reload still asks
  // which profile to play, even if Firebase has a remembered account.
  let returning=false;
  try{
   returning=sessionStorage.getItem(redirectFlag)==='1';
   sessionStorage.removeItem(redirectFlag)
  }catch{}
  if(document.body.dataset.lan||!window.isSecureContext){status='unconfigured';render();return}
  if(returning){busy=true;render()}
  try{
   const response=await fetch('/api/firebase-config',{signal:AbortSignal.timeout(5500),cache:'no-store'});
   if(!response.ok){status='unconfigured';render();return}
   const config=await response.json();
   if(!['apiKey','authDomain','projectId','appId'].every(k=>typeof config[k]==='string'&&config[k]))throw Error('Missing Firebase configuration');
   const [app,authLib,firestoreLib]=await Promise.all([import(SDK+'firebase-app.js'),import(SDK+'firebase-auth.js'),import(SDK+'firebase-firestore.js')]);
   A=authLib;F=firestoreLib;
   redirectEnabled=config.authDomain==='arcade-game-uni.vercel.app'&&window.location?.hostname===config.authDomain;
   preferRedirect=redirectEnabled&&typeof window.open!=='function';
   const firebase=app.initializeApp(config);auth=A.getAuth(firebase);db=F.getFirestore(firebase);
   let result;
   if(returning&&redirectEnabled){
    try{
     result=await A.getRedirectResult(auth);
     if(!result?.user)message='Google sign-in did not finish. Your guest save is unchanged.'
    }catch(e){message=loginError(e)}
   }
   status='ready';
   // A remembered Firebase session is only an option until the player chooses it.
   A.onAuthStateChanged(auth,user=>{
    observerReady=true;
    if(active)queueUser(user);
    render()
   },()=>{status='unconfigured';message='Google authentication could not be initialized.';render()});
   if(result?.user)queueUser(result.user)
  }catch{status='unconfigured';message='Cloud service is not available on this connection.'}
  finally{busy=false;resume();render()}
 }
 // Firebase errors can contain account data and OAuth credentials. Display only
 // the short error identifier, never the raw message or response.
 function browserFailure(error){
  const reason=String(error?.message||'');
  if(/popup|window[.]open|blocked a frame/i.test(reason))return 'auth/popup-blocked';
  if(/storage/i.test(reason))return 'auth/web-storage-unsupported';
  if(/network|failed to fetch/i.test(reason))return 'auth/network-request-failed';
  return 'auth/unknown'
 }
 function loginError(error){
  const code=/^auth\/[a-z0-9-]{1,64}$/.test(error?.code)?error.code:browserFailure(error);
  if(code==='auth/popup-closed-by-user')return 'Sign-in cancelled.';
  const tip={
   'auth/popup-blocked':'Allow pop-ups for this game, then try again.',
   'auth/cancelled-popup-request':'Close other sign-in windows and try once more.',
   'auth/network-request-failed':'Could not reach Google or Firebase. Check your connection and try again.',
   'auth/unauthorized-domain':'Open the game at arcade-game-uni.vercel.app to sign in.',
   'auth/web-storage-unsupported':'Open the game in a browser with site storage enabled.',
   'auth/too-many-requests':'Too many attempts. Wait a few minutes before trying again.',
   'auth/user-disabled':'This account has been disabled.',
   'auth/operation-not-allowed':'Google sign-in is disabled for this project.',
   'auth/operation-not-supported-in-this-environment':'Open the game directly in Chrome or Safari.',
   'auth/internal-error':'Google could not finish sign-in. Open the game in a regular browser tab and retry.'
  }[code];
  return (tip||'Google sign-in failed. Try again or share this error code.')+' ('+code+')'
 }
 async function redirect(provider){
  try{sessionStorage.setItem(redirectFlag,'1')}
  catch{throw {code:'auth/web-storage-unsupported'}}
  try{await A.signInWithRedirect(auth,provider)}
  catch(e){
   try{sessionStorage.removeItem(redirectFlag)}catch{}
   throw e
  }
 }
 async function signIn(inTab=false){
  if(busy||!auth||!observerReady)return;
  message='';
  if(auth.currentUser){queueUser(auth.currentUser);return}
  busy=true;render();
  try{
   const provider=new A.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});
   if(redirectEnabled&&(inTab||preferRedirect)){
    await redirect(provider);return
   }
   try{
    const result=await A.signInWithPopup(auth,provider);
    queueUser(result?.user||auth.currentUser)
   }catch(e){
    if(!redirectEnabled||(e?.code||browserFailure(e))!=='auth/popup-blocked')throw e;
    preferRedirect=true;
    render();
    await redirect(provider)
   }
  }catch(e){
   message=loginError(e)
  }finally{busy=false;resume();render()}
 }
 async function signOut(){
  if(busy||!auth)return;
  busy=true;render();
  if(active){await flush();cache()}
  try{await A.signOut(auth)}catch{message='Could not sign out. Try again.'}
  busy=false;resume();render()
 }
 function retry(){if(active)flush()}
 function choose(useCloud){
  if(!active?.conflict||busy)return;
  const remote=active.conflict.remote;
  active.conflict=null;active.revision=remote?.revision||0;message='';
  if(useCloud){Object.assign(profile,remote?.profile||normalizeProfile());active.dirty=false;cache();home();render();note('Cloud copy restored.')}
  else{active.dirty=true;cache();flush()}
 }
 window.addEventListener('online',()=>{if(active?.dirty)flush()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&active?.dirty){cache();flush()}});
 return {get canRedirect(){return redirectEnabled&&!preferRedirect},init,persist,flush,resume,signIn,signOut,retry,choose,get busy(){return busy},get status(){return status},get message(){return message},get active(){return active},get user(){return auth?.currentUser},get observerReady(){return observerReady}}
})();
