import { firebaseReady, auth, db, storage, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, signOut, doc, setDoc, collection, addDoc, serverTimestamp, getDocs, query, orderBy, ref, uploadBytes, getDownloadURL } from "./firebase-init.js";
const $=id=>document.getElementById(id);
let signup=false, currentUser=null;
function mode(){
  $('heading').textContent=signup?'Create your LXNOTE account.':'Your learning starts here.';
  $('sub').textContent=signup?'Create a student workspace.':'Sign in to your student workspace.';
  $('submit').textContent=signup?'Create account':'Sign in';
  $('switchText').textContent=signup?'Already registered?':'New to LXNOTE?';
  $('toggle').textContent=signup?'Sign in':'Create an account';
}
function enter(user){
  currentUser=user;
  $('auth').classList.add('hidden');$('app').classList.remove('hidden');
  $('who').textContent=(user.displayName||user.email?.split('@')[0]||'Student')+' · '+(user.email||'');
  show('home');loadCloudData();
}
$('toggle').onclick=()=>{signup=!signup;mode();$('message').textContent=''};
$('form').onsubmit=async e=>{
  e.preventDefault();
  if(!firebaseReady){$('message').textContent='Firebase is almost ready, but your config is incomplete. Please replace apiKey and appId with the real values from Firebase Console.';return}
  const email=$('email').value.trim(),pass=$('password').value;
  $('submit').disabled=true;$('message').textContent='Connecting securely…';
  try{
    const result=signup?await createUserWithEmailAndPassword(auth,email,pass):await signInWithEmailAndPassword(auth,email,pass);
    if(signup) await setDoc(doc(db,'users',result.user.uid),{email:result.user.email,displayName:result.user.displayName||email.split('@')[0],createdAt:serverTimestamp()},{merge:true});
    enter(result.user);
  }catch(err){$('message').textContent=friendlyAuthError(err)}
  finally{$('submit').disabled=false}
};
function friendlyAuthError(err){
 const map={'auth/email-already-in-use':'This email already has an account. Sign in instead.','auth/invalid-email':'Enter a valid email address.','auth/weak-password':'Choose a stronger password (at least 6 characters).','auth/invalid-credential':'Email or password is incorrect.','auth/popup-closed-by-user':'Google sign-in was closed.','auth/unauthorized-domain':'Add this website domain in Firebase Authentication settings.'};
 return map[err.code]||('Authentication error: '+(err.message||'Please try again.'));
}
$('google').onclick=async()=>{
 if(!firebaseReady){$('message').textContent='Add the real Firebase apiKey and appId first.';return}
 try{const result=await signInWithPopup(auth,new GoogleAuthProvider());await setDoc(doc(db,'users',result.user.uid),{email:result.user.email,displayName:result.user.displayName||'',lastLoginAt:serverTimestamp()},{merge:true});enter(result.user)}
 catch(err){$('message').textContent=friendlyAuthError(err)}
};
$('microsoft').onclick=()=>$('message').textContent='Microsoft sign-in is planned. Google and email/password are the first Firebase providers.';
async function loadCloudData(){
 if(!currentUser||!db)return;
 try{
  const q=query(collection(db,'users',currentUser.uid,'lectures'),orderBy('createdAt','desc'));
  const snap=await getDocs(q);$('items').innerHTML='';
  snap.forEach(s=>{const d=s.data(),el=document.createElement('div');el.className='record-item';const title=document.createElement('b');title.textContent=d.title||'Lecture';el.append(title);if(d.audioUrl){const a=document.createElement('audio');a.controls=true;a.src=d.audioUrl;a.style.width='100%';el.append(a)}$('items').append(el)});
  if(!snap.size)$('items').textContent='No cloud lectures yet. Record or upload one to get started.';
  $('count').textContent=snap.size;
 }catch(err){console.warn('Could not load cloud lectures',err)}
}
async function saveLectureToCloud(blob,title){
 if(!currentUser||!storage||!db)return false;
 const safeName=Date.now()+'-'+(title||'lecture').replace(/[^a-z0-9-_]/gi,'_')+'.webm';
 const fileRef=ref(storage,'users/'+currentUser.uid+'/lectures/'+safeName);
 const uploaded=await uploadBytes(fileRef,blob,{contentType:blob.type||'audio/webm'});
 const audioUrl=await getDownloadURL(uploaded.ref);
 await addDoc(collection(db,'users',currentUser.uid,'lectures'),{title:title||'Untitled lecture',storagePath:uploaded.ref.fullPath,audioUrl,contentType:blob.type||'audio/webm',createdAt:serverTimestamp()});
 await loadCloudData();return true;
}
if(firebaseReady){
 onAuthStateChanged(auth,async user=>{if(user){currentUser=user;enter(user)}});
}else{
 $('message').textContent='Firebase project identified. Finish the web app config by adding apiKey and appId to firebase-init.js.';
}
const names={home:'Good to see you.',record:'Record a lecture',library:'Your lecture library',notes:'Lecture notes & transcripts',tutor:'Your AI study tutor',meetings:'Meeting accounts',settings:'Your settings'};
function show(id){
  document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id===id));
  $('title').textContent=names[id]||'LXNOTE';
  $('sidebar').classList.remove('open');
}
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>show(b.dataset.page));
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>show(b.dataset.go));
$('menu').onclick=()=>$('sidebar').classList.toggle('open');
$('logout').onclick=async()=>{try{if(auth)await signOut(auth)}catch(e){console.warn(e)}currentUser=null;$('app').classList.add('hidden');$('auth').classList.remove('hidden');$('password').value=''};
document.querySelectorAll('[data-provider]').forEach(b=>b.onclick=()=>alert(b.dataset.provider+' connection is not active. Secure OAuth and provider approval are required.'));
let recorder,stream,chunks=[],startTime,tick,records=[];
const fmt=n=>{let s=Math.floor(n/1000);return [Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(x=>String(x).padStart(2,'0')).join(':')};
function render(){
  $('items').innerHTML='';
  if(!records.length){$('items').textContent='Your recordings will appear here.';return}
  records.forEach(r=>{
    const d=document.createElement('div');d.className='record-item';
    const h=document.createElement('b');h.textContent=r.name;
    const a=document.createElement('audio');a.controls=true;a.src=r.url;a.style.width='100%';
    d.append(h,a);$('items').append(d);
  });
  $('count').textContent=records.length;
}
$('start').onclick=async()=>{
  if(!navigator.mediaDevices?.getUserMedia){$('recMsg').textContent='Microphone recording requires HTTPS and a supported browser.';return}
  try{
    stream=await navigator.mediaDevices.getUserMedia({audio:true});chunks=[];
    recorder=new MediaRecorder(stream);
    recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
    recorder.onstop=()=>{
      const blob=new Blob(chunks,{type:recorder.mimeType||'audio/webm'}),url=URL.createObjectURL(blob);
      const name=$('lectureTitle').value.trim()||'Untitled lecture';
      records.unshift({name,url});render();$('audio').src=url;$('audio').hidden=false;
      $('download').href=url;$('download').download='lxnote-recording.webm';$('download').hidden=false;
      stream.getTracks().forEach(t=>t.stop());
      $('recMsg').textContent='Recording is ready. Download it to keep a copy.'; if(currentUser){saveLectureToCloud(blob,name).then(ok=>{$('recMsg').textContent=ok?'Recording uploaded securely to your LXNOTE cloud library.':'Recording saved locally; cloud upload unavailable.'}).catch(err=>{$('recMsg').textContent='Cloud upload failed: '+err.message})}
    };
    recorder.start(1000);startTime=Date.now();$('state').textContent='RECORDING';
    $('start').disabled=true;$('stop').disabled=false;
    tick=setInterval(()=>$('clock').textContent=fmt(Date.now()-startTime),500);
  }catch(err){$('recMsg').textContent=err.message||'Microphone permission unavailable.'}
};
$('stop').onclick=()=>{
  if(recorder&&recorder.state!=='inactive'){
    recorder.stop();clearInterval(tick);$('clock').textContent=fmt(Date.now()-startTime);
    $('state').textContent='RECORDING COMPLETE';$('start').disabled=false;$('stop').disabled=true;
  }
};
$('upload').onchange=e=>{
  const file=e.target.files[0];if(!file)return;
  records.unshift({name:file.name,url:URL.createObjectURL(file)});render();show('library');e.target.value='';
};
const notesKey='lxnote_notes_v1';
function loadNotes(){
  const n=JSON.parse(localStorage.getItem(notesKey)||'null');
  if(n){$('noteTitle').value=n.title||'';$('noteBody').value=n.body||''}
}
$('saveNotes').onclick=()=>{
  localStorage.setItem(notesKey,JSON.stringify({title:$('noteTitle').value,body:$('noteBody').value,updated:new Date().toISOString()}));
  $('noteStatus').textContent='Saved on this device. For safety, export important notes as a text file too.';
  if(currentUser&&db){addDoc(collection(db,'users',currentUser.uid,'notes'),{title:$('noteTitle').value,body:$('noteBody').value,updatedAt:serverTimestamp()}).then(()=>$('noteStatus').textContent='Notes saved on this device and synced to your LXNOTE account.').catch(err=>$('noteStatus').textContent='Local save succeeded; cloud sync failed: '+err.message)}
};
$('exportNotes').onclick=()=>{
  const title=$('noteTitle').value.trim()||'LXNOTE notes';
  const blob=new Blob([title+'\n'+'='.repeat(title.length)+'\n\n'+$('noteBody').value],{type:'text/plain;charset=utf-8'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=title.replace(/[^a-z0-9-_]+/gi,'_')+'.txt';a.click();URL.revokeObjectURL(url);
};
$('clearNotes').onclick=()=>{
  if(confirm('Clear the notes editor? This does not delete an exported text file.')){
    $('noteTitle').value='';$('noteBody').value='';localStorage.removeItem(notesKey);
    $('noteStatus').textContent='Editor cleared.';
  }
};
loadNotes();render();