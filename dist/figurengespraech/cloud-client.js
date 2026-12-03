export const API='https://terror-figurengespraech.patrick-fischer.workers.dev';
export const CLOUD_VERSION='20261203-cloud-1';
const KEY='terror-dialogue-cloud-session';
let session=null;
try{session=JSON.parse(sessionStorage.getItem(KEY)||'null');}catch{}
export function cloudHistory(history){
 const pairs=[];
 for(let i=0;i<history.length-1;i++){
  const a=history[i],b=history[i+1];
  if(a.role==='user'&&b.role==='assistant'&&!b.failed&&!b.stopped&&b.qualityVersion===CLOUD_VERSION)pairs.push({role:'user',content:a.content.slice(0,700)},{role:'assistant',content:b.content.slice(0,1600)});
 }
 return pairs.slice(-6);
}
async function getSession(signal){
 const day=new Date().toISOString().slice(0,10);if(session?.day===day)return session.token;
 const response=await fetch(API+'/session',{method:'POST',signal});
 if(!response.ok)throw new Error(response.status===429?'Kontingent ausgeschöpft':'Verbindung nicht verfügbar');
 session=await response.json();try{sessionStorage.setItem(KEY,JSON.stringify(session));}catch{}return session.token;
}
export async function cloudReply({figure,question,passage,history,signal}){
 const controller=new AbortController();const abort=()=>controller.abort(signal?.reason);
 if(signal?.aborted)abort();else signal?.addEventListener('abort',abort,{once:true});
 let timeout=false;const timer=setTimeout(()=>{timeout=true;controller.abort();},23000);
 try{
  for(let attempt=0;attempt<2;attempt++){
   const token=await getSession(controller.signal);
   const response=await fetch(API+'/chat',{method:'POST',signal:controller.signal,headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({figure,question,passage,history:cloudHistory(history)})});
   if(response.status===401&&attempt===0){session=null;continue;}
   if(!response.ok){const data=await response.json().catch(()=>({}));throw new Error(data.error==='daily-limit'?'Tageskontingent ausgeschöpft':response.status===429?'KI gerade ausgelastet':data.error==='source-conflict'?'KI-Antwort widersprach der Textgrundlage':'KI momentan nicht erreichbar');}
   const data=await response.json();if(typeof data.text!=='string'||!data.text.trim())throw new Error('KI lieferte keine vollständige Antwort');return data;
  }
  throw new Error('Sitzung konnte nicht erneuert werden');
 }catch(e){if(timeout)throw new Error('KI hat nicht rechtzeitig geantwortet');throw e;}
 finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
}
