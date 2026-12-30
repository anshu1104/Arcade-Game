// Run all classic scripts together in their actual load order. In particular,
// a global collision between a canvas helper and the account object breaks boot.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const noop=()=>{},nodes=new Map();
const ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop}),measureText:()=>({width:22})},{get:(o,k)=>o[k]??noop});
const element=()=>({getContext:()=>ctx,append:noop,replaceChildren:noop,setAttribute:noop,classList:{toggle:noop,add:noop,remove:noop},style:{},dataset:{},disabled:false,open:false,showModal(){this.open=true},close(){this.open=false}});
const sandbox=vm.createContext({document:{getElementById(id){if(!nodes.has(id))nodes.set(id,element());return nodes.get(id)},createElement:element,body:element(),addEventListener:noop},window:null,innerWidth:390,innerHeight:844,console,performance,Audio:class{play(){return Promise.resolve()}},addEventListener:noop,requestAnimationFrame:noop,setTimeout:noop,clearTimeout:noop,localStorage:{getItem:noop,setItem:noop},navigator:{}});
sandbox.window=sandbox;
const run=code=>vm.runInContext(code,sandbox);
for(const [,file] of fs.readFileSync('index.html','utf8').matchAll(/<script src="([^"]+)"/g))run(fs.readFileSync(file,'utf8'));
assert.equal(run('mode'),'title');
assert.equal(run('cloud.status'),'unconfigured');
assert(run("page==='welcome' && panel.open && !guestButton.disabled && googleButton.disabled"));
assert.equal(run("guestButton.textContent"),'Play as Guest');
run('press();closeDialog()');
assert(run("mode==='title' && panel.open"));
run('guestButton.onclick()');
assert(run("!panel.open && !$('account').hidden && !cloud.active"));
run('accountPanel();dismiss();start();countdown=0;press();run.step(1/120);doStunt();run.step(.1);draw()');
assert(run("$('account').hidden"));
assert(run('run.stuntUsed && run.stuntAngle!==0'));
run('run.hurt("fall");home();profile.ride=1;start();countdown=0;press();run.step(1/120);doStunt();run.step(.1);draw()');
assert(run('run.ride===1 && run.stuntUsed'));
console.log('Full script boot, guest account menu and rider/bike render checks passed');
for(const ride of [0,1,2,3,4,5,6]){
 run('home();profile.ride='+ride+';profile.stage=3;start();countdown=0;progress()');
 assert(run("!$('slide').disabled"));
 run("$('slide').onpointerdown({button:0,preventDefault(){}});run.step(.12);progress();draw()");
 assert(run("run.slideTime>0 && $('slide').disabled && !$('jump').disabled"));
 run('for(const type of [...overhead,...groundTraps])drawTrap(trap(type,0),100,120)');
}
console.log('All slide poses, touch control and obstacle drawing paths passed');
