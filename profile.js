'use strict';
const GUEST_KEY='cloudHopV2',ACCOUNT_PREFIX='cloudHopAccountV1:';
function cleanName(s){return typeof s==='string'?s.replace(/[^\p{L}\p{N}\p{M} _-]/gu,'').trim().slice(0,14):''}
function normalizeProfile(saved={},legacy={}){
 saved=saved&&typeof saved==='object'?saved:{};
 const safeCoins=v=>Number.isFinite(Number(v))?Math.min(1000000000,Math.max(0,Math.floor(Number(v)||0))):0;
 const owns=(key,base,options)=>[...new Set(base.concat(Array.isArray(saved[key])?saved[key].filter(k=>Number.isInteger(k)&&options[k]):[]))];
 const bikes=owns('bikes',[0,1],rides),maps=owns('maps',[0],worlds),levels=owns('levels',[0,3],stages);
 return {name:cleanName(saved.name),best:Math.max(safeCoins(legacy.best),safeCoins(saved.best)),bank:safeCoins(saved.bank),
  rider:saved.rider===1?1:0,bikes,maps,ride:bikes.includes(saved.ride)?saved.ride:0,
  world:maps.includes(saved.world)?saved.world:0,levels,stage:levels.includes(saved.stage)?saved.stage:0,
  left:!!saved.left,night:!!saved.night,muted:typeof saved.muted==='boolean'?saved.muted:!!legacy.muted};
}
function loadProfile(){
 let saved={},legacy={};
 try{legacy={best:localStorage.cloudHopBest,muted:localStorage.cloudHopMuted==='1'};saved=JSON.parse(localStorage.getItem(GUEST_KEY))||{}}catch{}
 return normalizeProfile(saved,legacy)
}
function accountCache(uid){
 try{
  const saved=JSON.parse(localStorage.getItem(ACCOUNT_PREFIX+uid));
  if(saved&&Number.isSafeInteger(saved.revision)&&saved.revision>=0&&saved.profile){
   return {revision:saved.revision,dirty:!!saved.dirty,profile:normalizeProfile(saved.profile)}
  }
 }catch{}
 return null
}
function pickAccountProgress(remote,cached,guest){
 // Never combine two wallets: it can restore already-spent coins. Keep the
 // unsynced device copy and require an explicit choice on concurrent edits.
 const revision=remote?.revision||0;
 if(cached?.dirty){
  return {profile:cached.profile,revision:cached.revision,dirty:true,conflict:cached.revision!==revision?{remote}:null}
 }
 if(remote)return {profile:normalizeProfile(remote.profile),revision,dirty:false,conflict:null};
 if(cached)return {profile:cached.profile,revision:cached.revision,dirty:true,conflict:cached.revision!==0?{remote:null}:null};
 return {profile:normalizeProfile(guest),revision:0,dirty:true,conflict:null}
}
if(typeof module!=='undefined')module.exports={normalizeProfile,pickAccountProgress,cleanName};
