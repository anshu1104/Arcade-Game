const vm=require('node:vm');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const el=()=>({textContent:'',disabled:false,open:false});
const elements=new Map(),storage=new Map(),remote={};
let online;
const auth={currentUser:{uid:'a'}},observers=[];
const fakeA={getAuth:()=>auth,onAuthStateChanged:(a,fn)=>{observers.push(fn);fn(auth.currentUser)},GoogleAuthProvider:class{setCustomParameters(){}},
 async signInWithPopup(){auth.currentUser={uid:ctx.testUid||'a'};observers.forEach(fn=>fn(auth.currentUser))},
 async signOut(){auth.currentUser=null;observers.forEach(fn=>fn(null))}};
const snap=key=>({exists:()=>!!remote[key],data:()=>JSON.parse(JSON.stringify(remote[key]))});
const fakeF={getFirestore:()=>({}),doc:(db,c,k)=>k,getDocFromServer:async key=>snap(key),serverTimestamp:()=>Date.now(),
 runTransaction:async(db,fn)=>fn({get:async key=>snap(key),set:(key,d)=>{remote[key]=JSON.parse(JSON.stringify(d))}})};
const ctx=vm.createContext({console,queueMicrotask,setTimeout:(fn,ms)=>({fn,ms}),clearTimeout(){},AbortSignal,
 window:null,document:{body:{dataset:{}},addEventListener(){}},isSecureContext:true,addEventListener(name,fn){if(name==='online')online=fn},
 localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},$:id=>{if(!elements.has(id))elements.set(id,el());return elements.get(id)},
 fetch:async()=>({ok:true,json:async()=>({apiKey:'mock',authDomain:'mock',projectId:'mock',appId:'mock'})}),
 fakeA,fakeF,fakeApp:{initializeApp:v=>v},refreshWelcome(){},accountPanel(){},note(){},home(){run('page="";$("panel").open=false')}});
ctx.window=ctx;
function run(code){return vm.runInContext(code,ctx)}
run(fs.readFileSync('course.js','utf8')+'\n'+fs.readFileSync('profile.js','utf8')+'\nconst profile=loadProfile();let mode="title",link=null,page="",storageOK=true;function save(){if(!cloud.persist())localStorage.setItem(GUEST_KEY,JSON.stringify(profile))}');
run(fs.readFileSync('cloud-save.js','utf8').replace("await Promise.all([import(SDK+'firebase-app.js'),import(SDK+'firebase-auth.js'),import(SDK+'firebase-firestore.js')])","[fakeApp,fakeA,fakeF]"));
const settle=async()=>{for(let i=0;i<10;i++)await Promise.resolve()};
(async()=>{
 run('page="welcome";$("panel").open=true');
 await run('cloud.init()');await settle();
 assert.equal(run('cloud.active'),null);
 assert(run('cloud.observerReady && $("panel").open'));
 run('page="";$("panel").open=false');
 online();observers[0](auth.currentUser);await settle();
 assert.equal(run('cloud.active'),null);
 assert.deepEqual(remote,{});
 run('profile.bank=1700;profile.levels.push(1);profile.stage=1;save()');
 run('page="account";$("panel").open=true');
 await run('cloud.signIn()');await settle();
 assert.equal(run('cloud.active.uid'),'a');
 assert.equal(run('profile.bank'),1700);
 assert.equal(run('profile.stage'),1);
 await run('cloud.flush()');assert.equal(remote.a.profile.bank,1700);
 run('profile.bank+=50;save()');await run('cloud.flush()');assert.equal(remote.a.profile.bank,1750);
 await run('cloud.signOut()');await settle();
 assert.equal(run('cloud.active'),null);assert.equal(run('profile.bank'),1700);
 await run('cloud.signIn()');await settle();assert.equal(run('profile.bank'),1750);
 remote.a.revision++;remote.a.profile.bank=800;
 run('profile.bank+=25;save()');await run('cloud.flush()');
 assert.equal(remote.a.profile.bank,800);assert.equal(run('profile.bank'),1775);assert(run('cloud.active.conflict'));
 run('cloud.choose(true)');assert.equal(run('profile.bank'),800);
 await run('cloud.signOut()');await settle();
 run('page="welcome";$("panel").open=true');
 const normalPopup=fakeA.signInWithPopup;
 const beforeFailure=run('localStorage.getItem(GUEST_KEY)');
 for(const code of ['auth/network-request-failed','auth/internal-error','auth/popup-blocked','auth/invalid-credential']){
  fakeA.signInWithPopup=async()=>{throw {code,message:'sensitive response'}};
  await run('cloud.signIn()');await settle();
  assert(run('cloud.message').includes(code));
  assert(!run('cloud.message').includes('sensitive response'));
  assert(run('!cloud.busy && !cloud.active && page==="welcome"'));
  assert.equal(run('localStorage.getItem(GUEST_KEY)'),beforeFailure)
 }
 fakeA.signInWithPopup=normalPopup;
 ctx.testUid='b';await run('cloud.signIn()');await settle();
 assert.equal(run('profile.bank'),1700);
 await run('cloud.flush()');assert.equal(remote.b.profile.bank,1700);
 await run('cloud.signOut()');await settle();
 // Production-like tab with an unavailable popup. No guest writes, and
 // only a successful redirect result may start an account on the next load.
 const session=new Map(),domain='arcade-game-uni.vercel.app';
 ctx.sessionStorage={getItem:k=>session.get(k),setItem:(k,v)=>session.set(k,v),removeItem:k=>session.delete(k)};
 ctx.location={hostname:domain};ctx.open=()=>{};
 ctx.fetch=async()=>({ok:true,json:async()=>({apiKey:'mock',authDomain:domain,projectId:'mock',appId:'mock'})});
 let redirects=0;
 fakeA.signInWithRedirect=async()=>{redirects++};
 fakeA.signInWithPopup=async()=>{throw new TypeError('window.open is not a function')};
 fakeA.getRedirectResult=async()=>null;
 run('page="welcome";$("panel").open=true');
 await run('cloud.init()');await run('cloud.signIn()');
 assert.equal(redirects,1);assert.equal(session.size,1);
 await run('cloud.init()');await settle();
 assert.equal(session.size,0);assert(run('!cloud.active && !cloud.busy'));
 assert.equal(run('localStorage.getItem(GUEST_KEY)'),beforeFailure);
 ctx.open=undefined;
 await run('cloud.init()');await run('cloud.signIn()');
 assert.equal(redirects,2);
 fakeA.getRedirectResult=async()=>({user:auth.currentUser={uid:'a'}});
 await run('cloud.init()');await settle();
 assert.equal(run('cloud.active.uid'),'a');assert.equal(run('profile.bank'),800);
 assert.equal(run('localStorage.getItem(GUEST_KEY)'),beforeFailure);
 assert.equal(session.size,0);
 console.log('Blocked popup, same-tab redirect, cancellation and restored cloud save passed');
 console.log('Mock Firebase: sign-in, guest import, sync, sign-out, restore, conflict, account isolation passed');
})().catch(e=>{console.error(e);process.exitCode=1});
