import { getCache } from '@vercel/functions';
import { room } from '../room-service.mjs';

export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');
 if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json')){
  return res.status(405).json({error:'Use a game client.'})
 }
 if(req.headers.origin && new URL(req.headers.origin).host!==req.headers.host){
  return res.status(403).json({error:'Open the game on the same site.'})
 }
 try{
  const cache=getCache({namespace:'cloudhop-rooms-v3'});
  const result=await room(cache,req.body);
  return res.status(result.error?400:200).json({...result,now:Date.now()})
 }catch{
  return res.status(503).json({error:'Rooms temporarily unavailable. Please try again.'})
 }
}
