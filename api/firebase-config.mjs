// Firebase's browser config is public by design. Never expose a service-account
// credential, OAuth client secret, private key, or unrestricted environment data.
export default function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Content-Type','application/json');
 if(req.method!=='GET'){res.statusCode=405;return res.end('{}')}
 try{
  const config=JSON.parse(process.env.FIREBASE_WEB_CONFIG||'null');
  const allowed=['apiKey','authDomain','projectId','appId','storageBucket','messagingSenderId','measurementId'];
  const publicConfig={};
  for(const key of allowed)if(typeof config?.[key]==='string')publicConfig[key]=config[key];
  if(['apiKey','authDomain','projectId','appId'].every(key=>publicConfig[key])){
   return res.end(JSON.stringify(publicConfig))
  }
 }catch{}
 res.statusCode=503;return res.end(JSON.stringify({error:'Cloud save is not configured'}))
}
