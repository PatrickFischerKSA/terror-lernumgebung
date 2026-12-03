const API='https://terror-figurengespraech.patrick-fischer.workers.dev';
const $=id=>document.getElementById(id),KEY='terror-teacher-session-v1';
let session=null,dirty=false,busy=false,seq=0;
try{session=JSON.parse(sessionStorage.getItem(KEY)||'null');}catch{}
function message(text,error=false){$('budget-status').textContent=text;$('budget-status').toggleAttribute('data-error',error);}
function close(){seq++;session=null;try{sessionStorage.removeItem(KEY);}catch{}$('materials').hidden=true;$('login').hidden=false;$('password').value='';$('password').focus();}
async function api(path,body){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
 try{
  const response=await fetch(API+'/teacher/'+path,{method:body===undefined?'GET':'POST',headers:{'Content-Type':'application/json',...(session?{Authorization:'Bearer '+session.token}:{})},body:body===undefined?undefined:JSON.stringify(body),signal:controller.signal});
  const data=await response.json();
  if(!response.ok){if(response.status===401&&path!=='login'){close();$('error').textContent='Die Anmeldung ist abgelaufen. Bitte erneut anmelden.';}
   throw Error(response.status===401?'Das Passwort stimmt nicht oder die Anmeldung ist abgelaufen.':response.status===429?'Zu viele Anmeldeversuche. Bitte nach 15 Minuten erneut versuchen.':data.error==='limit-range'?'Bitte eine ganze Zahl zwischen 0 und 10 000 eingeben.':'Die Verwaltung ist gerade nicht erreichbar. Es wurde keine erfolgreiche Änderung bestätigt.');}
  return data;
 }catch(e){if(e.name==='AbortError')throw Error('Die Anfrage hat zu lange gedauert. Bitte aktualisieren, um den gespeicherten Stand zu prüfen.');throw e;}
 finally{clearTimeout(timer);}
}
function render(data){
 $('budget-used').textContent=data.used.toLocaleString('de-CH');$('budget-remaining').textContent=data.remaining.toLocaleString('de-CH');$('budget-total').textContent=data.limit.toLocaleString('de-CH');
 $('budget-reset').textContent='Neues Tageskontingent: '+new Date(data.resetsAt).toLocaleString('de-CH',{timeZone:'Europe/Zurich',dateStyle:'medium',timeStyle:'short'})+' Uhr (Schweizer Zeit).';
 if(!dirty&&document.activeElement!==$('daily-limit'))$('daily-limit').value=data.limit;
}
async function refresh(){if(busy||!session)return;const id=++seq;try{const data=await api('usage');if(id!==seq)return;render(data);message('Stand: '+new Date().toLocaleTimeString('de-CH')+(data.remaining===0?' · KI-Kontingent ausgeschöpft; Textantworten bleiben verfügbar.':''));}catch(e){if(id===seq)message(e.message,true);}}
$('login-form').addEventListener('submit',async event=>{
 event.preventDefault();const button=event.submitter;button.disabled=true;$('error').textContent='Anmeldung wird geprüft …';
 try{session=await api('login',{password:$('password').value});try{sessionStorage.setItem(KEY,JSON.stringify(session));}catch{}$('password').value='';$('error').textContent='';$('login').hidden=true;$('materials').hidden=false;dirty=false;await refresh();$('budget-title').focus();}catch(e){$('error').textContent=e.message;}finally{button.disabled=false;}
});
$('logout').addEventListener('click',()=>{const request=api('logout',{});close();request.catch(()=>{});});
$('daily-limit').addEventListener('input',()=>{dirty=true;});
$('budget-refresh').addEventListener('click',refresh);
$('budget-form').addEventListener('submit',async event=>{
 event.preventDefault();const raw=$('daily-limit').value,limit=Number(raw);if(raw===''||!Number.isInteger(limit)||limit<0||limit>10000){message('Bitte eine ganze Zahl zwischen 0 und 10 000 eingeben.',true);return;}
 busy=true;++seq;$('budget-save').disabled=true;$('budget-refresh').disabled=true;message('Tageslimit wird gespeichert …');
 try{const data=await api('limit',{limit});dirty=false;render(data);$('daily-limit').value=data.limit;message('Gespeichert: '+data.limit.toLocaleString('de-CH')+' Anfragen pro Tag, ab sofort. Verbleibend heute: '+data.remaining.toLocaleString('de-CH')+'.');}catch(e){message(e.message,true);}finally{busy=false;$('budget-save').disabled=false;$('budget-refresh').disabled=false;}
});
setInterval(()=>{if(!document.hidden&&!$('materials').hidden)refresh();},30000);
if(session&&session.expires>Date.now()){$('login').hidden=true;$('materials').hidden=false;refresh();}else{session=null;}
