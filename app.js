const $=id=>document.getElementById(id);
let signup=false;
const accountKey=email=>'lxnote_demo_'+email.toLowerCase();
async function hashPassword(value){
  const data=new TextEncoder().encode(value);
  const digest=await crypto.subtle.digest('SHA-256',data);
  return [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
function mode(){
  $('heading').textContent=signup?'Create your LXNOTE account.':'Your learning starts here.';
  $('sub').textContent=signup?'Create a student workspace.':'Sign in to your student workspace.';
  $('submit').textContent=signup?'Create account':'Sign in';
  $('switchText').textContent=signup?'Already registered?':'New to LXNOTE?';
  $('toggle').textContent=signup?'Sign in':'Create an account';
}
$('toggle').onclick=()=>{signup=!signup;mode();$('message').textContent=''};
$('form').onsubmit=async e=>{
  e.preventDefault();
  const email=$('email').value.trim().toLowerCase(),pass=$('password').value;
  const key=accountKey(email),old=JSON.parse(localStorage.getItem(key)||'null');
  $('submit').disabled=true;$('message').textContent='Checking your account…';
  try{
    const passwordHash=await hashPassword(pass);
    if(signup){
      if(old){$('message').textContent='An account already exists in this demo. Please sign in.';return}
      localStorage.setItem(key,JSON.stringify({email,passwordHash,name:email.split('@')[0]}));
      signup=false;mode();$('message').textContent='Demo account created. Sign in now.';return;
    }
    if(!old||old.passwordHash!==passwordHash){$('message').textContent='No matching demo account. Check your details or create an account.';return}
    enter(old);
  }catch(err){$('message').textContent='This browser could not securely process sign-in. Try an updated browser.'}
  finally{$('submit').disabled=false}
};
['google','microsoft'].forEach(id=>$(id).onclick=()=>{$('message').textContent='Real '+(id==='google'?'Google':'Microsoft')+' sign-in is not active yet. OAuth and a secure backend must be configured first.'});
function enter(user){
  $('auth').classList.add('hidden');$('app').classList.remove('hidden');
  $('who').textContent=user.name+' · '+user.email;show('home');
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
$('logout').onclick=()=>{$('app').classList.add('hidden');$('auth').classList.remove('hidden');$('password').value=''};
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
      $('recMsg').textContent='Recording is ready. Download it to keep a copy; it is not uploaded to cloud storage.';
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