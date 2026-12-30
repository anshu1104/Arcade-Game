// Firebase's browser config is public by design. Never expose a service-account
// credential, OAuth client secret, private key, or unrestricted environment data.
// Public Firebase Web SDK identifiers for the production game only.
// Access to player documents is enforced by Firebase Auth and firestore.rules.
const productionConfig={
 projectId:'arcadegame-aaeed',
 authDomain:'arcadegame-aaeed.firebaseapp.com',
 appId:'1:1096512801098:web:26c5bb98e0ecfd4eb419b3',
 apiKey:'AIzaSyD4-QIRcMAJbPfpeJtpk0DMhwqDwdU9PuQ'
};
export default function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Content-Type','application/json');
 if(req.method!=='GET'){res.statusCode=405;return res.end('{}')}
 try{
  const config=process.env.FIREBASE_WEB_CONFIG?JSON.parse(process.env.FIREBASE_WEB_CONFIG):
   req.headers?.host==='arcade-game-uni.vercel.app'?productionConfig:null;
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
