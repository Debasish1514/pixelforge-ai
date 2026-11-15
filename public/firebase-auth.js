import { firebaseConfig } from './firebase-config.js';
const state=document.getElementById('authState'),login=document.getElementById('googleLogin'),logout=document.getElementById('googleLogout');
try {
 const {initializeApp}=await import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js');
 const {getAuth,GoogleAuthProvider,signInWithPopup,signInWithRedirect,getRedirectResult,signOut,onAuthStateChanged}=await import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js');
 const app=initializeApp(firebaseConfig),auth=getAuth(app),provider=new GoogleAuthProvider();
 login.disabled=false;state.textContent='Not signed in';
 login.addEventListener('click',async()=>{login.disabled=true;state.textContent='Signing in…';try{await signInWithPopup(auth,provider)}catch(e){if(e?.code==='auth/popup-blocked'||e?.code==='auth/operation-not-supported-in-this-environment'){try{await signInWithRedirect(auth,provider);return}catch(x){state.textContent='Sign-in error: '+x.code}}else{state.textContent='Sign-in error: '+(e?.code||'Please retry')}}finally{login.disabled=false}});
 logout.addEventListener('click',async()=>{try{await signOut(auth)}catch(e){state.textContent='Sign-out failed'}});
 getRedirectResult(auth).catch(e=>{state.textContent='Sign-in error: '+(e?.code||'Please retry')});
 onAuthStateChanged(auth,user=>{window.dispatchEvent(new CustomEvent('pixelforge-auth',{detail:{user}}));state.textContent=user?`Hi, ${user.displayName||'there'}`:'Not signed in';login.classList.toggle('hide',!!user);login.hidden=!!user;logout.classList.toggle('hide',!user);logout.hidden=!user});
}catch(e){state.textContent='Login unavailable';login.disabled=true}
