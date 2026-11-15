// Account status API: verifies a Google-signed Firebase ID token and stores each UID once.
// It deliberately provides NO edit-consumption, payment, or plan-activation endpoint yet.
import { createRemoteJWKSet, jwtVerify } from 'jose';
const PROJECT_ID='pixelforge-ai-f4cef';
const KEYS=createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'));
function send(body,status=200){return new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});}
async function verifyFirebase(request){
 const token=(request.headers.get('Authorization')||'').match(/^Bearer (\S+)$/)?.[1];
 if(!token)throw new Error('missing token');
 const {payload,protectedHeader}=await jwtVerify(token,KEYS,{issuer:`https://securetoken.google.com/${PROJECT_ID}`,audience:PROJECT_ID,algorithms:['RS256']});
 const now=Math.floor(Date.now()/1000);
 if(protectedHeader.alg!=='RS256'||!payload.sub||typeof payload.sub!=='string'||payload.sub.length>128||!Number.isFinite(payload.auth_time)||payload.auth_time>now||payload.iat>now)throw new Error('invalid token');
 return payload.sub;
}
export default {
 async fetch(request,env){
   const url=new URL(request.url);
   if(url.pathname==='/api/account'){
     if(request.method!=='GET')return send({error:'Method not allowed'},405);
     let uid;
     try{uid=await verifyFirebase(request);}catch{return send({error:'Sign in required'},401);}
     if(!env.DB)return send({error:'Database binding not configured'},503);
     try{
       const now=Math.floor(Date.now()/1000);
       await env.DB.prepare('INSERT INTO accounts (uid,created_at,updated_at) VALUES (?,?,?) ON CONFLICT(uid) DO NOTHING').bind(uid,now,now).run();
       const a=await env.DB.prepare('SELECT free_edits_remaining,plan,premium_expires_at,basic_edits_remaining,basic_4k_remaining FROM accounts WHERE uid=?').bind(uid).first();
       if(!a)return send({error:'Account unavailable'},503);
       const isActive=a.premium_expires_at!==null&&a.premium_expires_at>now;
       const plan=isActive?a.plan:'free';
       return send({plan,freeEditsRemaining:a.free_edits_remaining,basicEditsRemaining:plan==='basic'?a.basic_edits_remaining:0,basic4kRemaining:plan==='basic'?a.basic_4k_remaining:0,premiumExpiresAt:isActive?new Date(a.premium_expires_at*1000).toISOString():null,checkoutEnabled:false,aiProcessingEnabled:false});
     }catch{return send({error:'Account storage unavailable'},503);}
   }
   if(url.pathname.startsWith('/api/'))return send({error:'Not available'},404);
   return env.ASSETS.fetch(request);
 }
};
