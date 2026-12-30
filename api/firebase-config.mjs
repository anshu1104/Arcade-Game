// Firebase's browser config is public by design. Never expose a service-account
// credential, OAuth client secret, private key, or unrestricted environment data.
// Firebase Hosting publishes the web app's public settings at this reserved URL.
async function productionConfig(){
 const authDomain='arcadegame-aaeed.firebaseapp.com';
 const response=await fetch('https://'+authDomain+'/__/firebase/init.json',{signal:AbortSignal.timeout(3500),redirect:'error'});
 if(!response.ok)return null;
 const config=await response.json();
 if(config.projectId!=='arcadegame-aaeed')return null;
 return {projectId:config.projectId,authDomain,apiKey:config.apiKey,appId:'1:1096512801098:web:26c5bb98e0ecfd4eb419b3'}
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Content-Type','application/json');
 if(req.method!=='GET'){res.statusCode=405;return res.end('{}')}
 try{
  const config=process.env.FIREBASE_WEB_CONFIG?JSON.parse(process.env.FIREBASE_WEB_CONFIG):
   req.headers?.host==='arcade-game-uni.vercel.app'?await productionConfig():null;
  const allowed=['apiKey','authDomain','projectId','appId','storageBucket','messagingSenderId','measurementId'];
  const publicConfig={};
  for(const key of allowed)if(typeof config?.[key]==='string')publicConfig[key]=config[key];
  if(['apiKey','authDomain','projectId','appId'].every(key=>publicConfig[key])){
   res.setHeader('Cache-Control','public, max-age=300, s-maxage=900');
   return res.end(JSON.stringify(publicConfig))
  }
 }catch{}
 res.statusCode=503;return res.end(JSON.stringify({error:'Cloud save is not configured'}))
}
