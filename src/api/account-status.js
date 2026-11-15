// Login SDK is already loaded by firebase-auth.js. Keep account requests same-origin.
import {firebaseConfig} from './firebase-config.js';
const msg=document.getElementById('accountMessage');
const free=document.getElementById('freeCount');
const basic=document.getElementById('basicCount');
const fourk=document.getElementById('fourKCount');
const expiry=document.getElementById('accountExpiry');
let activeRequest=0;
window.addEventListener('pixelforge-auth',async(event)=>{
 const request=++activeRequest;
 const user=event.detail.user;
 if(!user){free.textContent=basic.textContent=fourk.textContent='—';msg.textContent='Sign in with Google to view your account.';return;}
 msg.textContent='Checking your account securely…';
 try{
   const token=await user.getIdToken();
   const response=await fetch('/api/account',{headers:{Authorization:`Bearer ${token}`},cache:'no-store'});
   if(!response.ok)throw new Error(response.status===404?'Account API is not deployed yet.':'Account API unavailable.');
   const data=await response.json();
   if(request!==activeRequest)return;
   free.textContent=data.freeEditsRemaining;
   basic.textContent=data.plan==='basic'?data.basicEditsRemaining:'—';
   fourk.textContent=data.plan==='basic'?data.basic4kRemaining:'—';
   msg.textContent=data.plan==='free'?'Free trial reserved for the upcoming AI launch.':`Current plan: ${data.plan}`;
   expiry.textContent=data.premiumExpiresAt?`Plan expires at ${new Date(data.premiumExpiresAt).toLocaleString()}. AI processing and checkout are not enabled yet.`:'Advanced AI processing and checkout are not live. Basic editing remains free.';
 }catch(err){if(request!==activeRequest)return;msg.textContent=err.message+' Your existing basic editor still works.';free.textContent=basic.textContent=fourk.textContent='—';}
});
