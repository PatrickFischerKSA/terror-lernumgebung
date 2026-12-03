import {knownText} from './known-text.js?v=20261203-browser1';
import {COMPACT_VERSION,generateCompactReply} from './compact-generation.js?v=20261203-browser1';
import {profileFor,PROFILE_VERSION} from './profiles.js?v=20261122-pruefung35';
import {ROUNDS,messagesFor,externalPrompt,journalEntry} from './core.js?v=20261122-pruefung35';
const $=id=>document.getElementById(id), KEY='terror-figurengespraech-v1';
const figures=window.TERROR.roles.filter(f=>f.id!=='publikum').map(f=>({...f,name:profileFor(f.id).name}));
let state={figure:'koch',passages:{},chats:{},notes:{},round:0,roundNotes:{},checks:{},drafts:{}};
try{const saved=JSON.parse(localStorage.getItem(KEY)||'null');if(saved?.chats && saved?.notes)state={...state,...saved};}catch{}
if(!figures.some(f=>f.id===state.figure))state.figure='koch';
state.drafts ||= {};
state.round=Math.max(0,Math.min(ROUNDS.length-1,Number(state.round)||0));
let engine=null,worker=null,busy=false,loading=false,loadVersion=0,answerController=null,loadedModel=null;
let recognition=null,listening=false,speechVersion=0;
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
const figure=()=>figures.find(f=>f.id===state.figure);
const history=()=>state.chats[state.figure] ||= [];
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));$('save-status').textContent='Eingaben auf diesem Gerät gespeichert.';}catch{$('save-status').textContent='Speichern nicht möglich. Bitte Protokoll herunterladen, bevor ihr die Seite schliesst.';}}
function status(text){$('engine-status').textContent=text;}
function controls(){const locked=busy||loading;$('send').disabled=locked;$('load').disabled=!!engine||locked;$('unload').disabled=busy||(!engine&&!loading);$('stop').disabled=!busy;$('figure').disabled=locked;$('model').disabled=!!engine||locked;$('reset').disabled=locked;$('passage').disabled=locked;$('question').disabled=locked||listening;$('mic').disabled=locked||listening||!SpeechRecognition;$('mic-stop').disabled=!listening;$('send').disabled=$('send').disabled||listening;}
function renderChat(){const log=$('chat');log.replaceChildren();if(!history().length){const p=document.createElement('p');p.className='placeholder';p.textContent='Stellt eine Textfrage, etwa nach Familie oder Beruf. Belegte Fakten werden ohne KI nachgeschlagen. Für offene Deutungsfragen startet ihr die lokale KI.';log.append(p);}for(const m of history()){const p=document.createElement('div');p.className=`message ${m.role}`;const who=document.createElement('b');who.textContent=m.role==='user'?'Eure Frage':`${m.origin==='reviewed'?'Textgestützte Rollenantwort':m.origin==='profile'?'Textbefund · ohne KI':'KI-Rollenspiel'} · ${figure().name}${m.stopped?' · abgebrochen':''}${m.failed?' · unvollständig':''}`;const text=document.createElement('span');text.textContent=m.content||'Die lokale KI formuliert die Antwort …';p.append(who,text);log.append(p);}log.scrollTop=log.scrollHeight;const n=history().filter(m=>m.role==='assistant'&&!m.failed).length;$('turn-hint').textContent=n>=3?`Bisher ${n} Antworten. ${n%6<3?'Person A fragt, Person B prüft.':'Rollenwechsel: Person B fragt, Person A prüft.'} Nach sechs Fragen eine Gegenfigur wählen.`:'Person A fragt; Person B prüft am Text. Nach drei Antworten wechseln.';}
function renderFigure(){const f=figure();$('question').value=state.drafts[f.id]||'';$('chat-title').textContent=`Gespräch mit ${f.name}`;$('profile').replaceChildren();for(const [label,value] of [['Verbindliche Identität',profileFor(f.id).intro],...profileFor(f.id).facts.map(([label,text,source])=>[label,`${text} (${source})`]),['Rolle',f.function],['Wissen und Grenze',f.knowledge],['Gegenfrage',f.challenge]]){const p=document.createElement('p');const b=document.createElement('b');b.textContent=label+': ';p.append(b,document.createTextNode(value));$('profile').append(p);}$('passage').value=state.passages[f.id]||'';renderChat();makePrompt();}
function makePrompt(){$('prompt').value=externalPrompt(figure(),$('passage').value,$('external-question').value);}
for(const f of figures){const o=document.createElement('option');o.value=f.id;o.textContent=f.name;$('figure').append(o);}$('figure').value=state.figure;
$('figure').onchange=()=>{state.figure=$('figure').value;save();renderFigure();controls();};
$('passage').oninput=()=>{state.passages[state.figure]=$('passage').value;save();makePrompt();};
for(const el of document.querySelectorAll('[data-save]')){el.value=state.notes[el.id]||'';el.oninput=()=>{state.notes[el.id]=el.value;save();if(el.id==='external-question')makePrompt();};}
for(const el of document.querySelectorAll('[data-check]')){el.checked=!!state.checks[el.dataset.check];el.onchange=()=>{state.checks[el.dataset.check]=el.checked;save();};}
function releaseEngine(){++loadVersion;worker?.terminate();worker=null;engine=null;loadedModel=null;loading=false;$('progress').hidden=true;}
$('load').onclick=async()=>{
 const version=++loadVersion;loading=true;controls();$('progress').hidden=false;status('Gerät und Browser werden geprüft …');
 let timer;
 try{
  if(!navigator.gpu)throw new Error('Dieser Browser stellt kein WebGPU bereit. Die lokale KI kann hier nicht starten. Figurenprofile, Notizen und die Vergleichsaufgabe bleiben nutzbar.');
  const adapter=await navigator.gpu.requestAdapter();if(!adapter)throw new Error('Keine nutzbare WebGPU-Grafik gefunden. Versucht auf diesem Gerät aktuelles Chrome oder Edge.');
  if(version!==loadVersion)return;
  if(!adapter.features.has('shader-f16'))throw new Error('Die benötigte WebGPU-Funktion shader-f16 fehlt auf diesem Gerät. Es wird kein grosses Modell heruntergeladen. Nutzt das Figurenprofil für ein Partnergespräch.');
  if(adapter.limits.maxStorageBufferBindingSize<201326592)throw new Error('Die Grafik dieses Geräts erlaubt nicht die benötigte Puffergrösse. Es wird kein Modell heruntergeladen.');
  const model='gemma-4-E2B-it-q4f16_1-MLC';
  const start=performance.now();
  const load=async()=>{
   const {CreateWebWorkerMLCEngine}=await import('https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/+esm');
   if(version!==loadVersion)return null;
   worker=new Worker(new URL('./engine-worker.js?v=20261203-browser1',import.meta.url),{type:'module'});
   const instance=await CreateWebWorkerMLCEngine(worker,model,{initProgressCallback:p=>{if(version===loadVersion){$('progress').value=p.progress;status(`Laden: ${Math.round(p.progress*100)} % · ${Math.round((performance.now()-start)/1000)} Sekunden. Beim ersten Start lädt das Modell rund 2,7 GB. Abbrechen ist jederzeit möglich.`);}}},{context_window_size:4096});
   if(version!==loadVersion)return null;
   status('Modell geladen. Jetzt wird eine echte kurze Antwort auf diesem Gerät getestet …');
   const probe=await generateCompactReply({engine:instance,figure:figures.find(f=>f.id==='koch'),question:'Wie heisst Ihr Sohn und wie alt ist er?',history:[],passage:'',onPhase:text=>{if(version===loadVersion)status('Gerätetest: '+text);}});
   const answer=probe.text;
   if(!/Boris/i.test(answer)||!/zwei|\b2\b/i.test(answer))throw new Error('Der echte Antworttest war nicht erfolgreich. Das Modell wird nicht als bereit ausgegeben.');
   return instance;
  };
  const instance=await Promise.race([load(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Laden oder Antworttest nach drei Minuten abgebrochen. Prüft die Verbindung und versucht es erneut; bereits geladene Dateien können im Cache bleiben.')),180000);})]);
  if(version!==loadVersion)return;
  engine=instance;loadedModel=model;
  status('Kurzer Antworttest bestanden. Ihr könnt jetzt fragen. Die Antworten bleiben KI-Deutungen und müssen am Text geprüft werden.');$('progress').hidden=true;
 }catch(e){if(version!==loadVersion)return;releaseEngine();status('KI nicht bereit: '+e.message);}
 finally{clearTimeout(timer);if(version===loadVersion)loading=false;controls();}
};
$('unload').onclick=()=>{releaseEngine();status('Laden abgebrochen / KI entladen. Fragen und Notizen bleiben erhalten.');controls();};
$('question').addEventListener('input',()=>{state.drafts[state.figure]=$('question').value;save();controls();});
$('chat-form').onsubmit=async event=>{
 event.preventDefault();if(busy||loading)return;
 const question=$('question').value.trim();if(!question)return;
 const known=knownText(state.figure,question);
 if(known){history().push({role:'user',content:question},{role:'assistant',content:known.text+'\n\nFundstelle: '+known.sources.join('; '),origin:'profile',profileVersion:PROFILE_VERSION,qualityVersion:COMPACT_VERSION});state.drafts[state.figure]='';$('question').value='';save();renderChat();status('Textbefund aus hinterlegten Quellen – keine KI-Generierung. Für eine offene Deutungsfrage könnt ihr die lokale KI starten.');return;}
 if(!engine){status('Für diese offene Frage ist die lokale KI noch nicht bereit. Startet sie oben; eure Frage bleibt als Entwurf erhalten. Ohne KI könnt ihr mit dem Figurenprofil ein Partnergespräch führen.');return;}

 busy=true;answerController=new AbortController();controls();
 const f=figure(),chat=history(),prior=chat.slice(),passage=$('passage').value;
 chat.push({role:'user',content:question},{role:'assistant',content:'',profileVersion:PROFILE_VERSION,origin:'local'});
 const reply=chat.at(-1);$('question').value='';save();renderChat();
 try{
  const result=await generateCompactReply({engine,figure:f,passage,history:prior,question,modelId:loadedModel,signal:answerController.signal,onPhase:status});
  state.drafts[f.id]='';reply.content=result.text;reply.validated=true;reply.qualityVersion=result.qualityVersion;reply.validation=result.validation;reply.modelId=result.modelId;reply.attempts=result.attempts;
  status('Antwort auf diesem Gerät erzeugt. Automatische Profilregeln ersetzen keine Textprüfung; prüft Aussagen und Deutung am Stück.');
 }catch(e){state.drafts[f.id]=question;$('question').value=question;if(e.name==='TimeoutError'||e.name==='AbortError')releaseEngine();reply.failed=true;reply.content=e.name==='AbortError'?'Antwort gestoppt. Die Frage bleibt als Entwurf erhalten. Ladet die KI für einen neuen Versuch erneut.':e.message;status(e.name==='AbortError'?'Antwort gestoppt; KI entladen.':'Keine Antwort freigegeben. '+e.message);}
 finally{busy=false;answerController=null;save();renderChat();controls();}
};
$('stop').onclick=()=>{if(!answerController)return;const reply=history().at(-1);if(reply?.role==='assistant')reply.stopped=true;answerController.abort();};
function endSpeech(abort=false){if(!recognition)return;abort?recognition.abort():recognition.stop();}
$('mic').onclick=()=>{
 if(!SpeechRecognition||busy||loading||listening)return;
 const session=++speechVersion, prefix=$('question').value.trim();let finalText='';
 const rec=new SpeechRecognition();recognition=rec;rec.lang='de-CH';rec.continuous=true;rec.interimResults=true;
 rec.onstart=()=>{if(session!==speechVersion)return;listening=true;controls();$('speech-status').textContent='Mikrofon aktiv. Sprecht eure Frage. Danach Diktat beenden und den Text prüfen.';};
 rec.onresult=event=>{if(session!==speechVersion)return;let complete='',interim='';for(let i=0;i<event.results.length;i++){const r=event.results[i];if(r.isFinal)complete+=r[0].transcript+' ';else interim+=r[0].transcript+' ';}finalText=complete.trim();$('question').value=[prefix,complete.trim(),interim.trim()].filter(Boolean).join(' ').slice(0,700);state.drafts[state.figure]=$('question').value;save();};
 rec.onerror=event=>{if(session!==speechVersion)return;const errors={'not-allowed':'Mikrofonzugriff nicht erlaubt. Gebt die Frage per Tastatur ein oder erlaubt den Zugriff in den Website-Einstellungen.','audio-capture':'Kein Mikrofon verfügbar. Prüft das angeschlossene Gerät.','no-speech':'Keine Sprache erkannt. Ihr könnt erneut diktieren oder tippen.','network':'Der Sprachdienst ist nicht erreichbar. Tippt eure Frage stattdessen.'};$('speech-status').textContent=errors[event.error]||'Diktat unterbrochen. Prüft den vorhandenen Text und nutzt bei Bedarf die Tastatur.';};
 rec.onend=()=>{if(session!==speechVersion)return;listening=false;recognition=null;controls();if(finalText)$('speech-status').textContent='Diktat als Entwurf übernommen. Prüft Namen, Satzzeichen und Sinn; erst dann «Frage stellen» wählen.';};
 listening=true;controls();
 try{rec.start();}catch{listening=false;recognition=null;$('speech-status').textContent='Spracheingabe konnte nicht starten. Nutzt die Tastatur.';controls();}
};
$('mic-stop').onclick=()=>endSpeech();
window.addEventListener('pagehide',()=>{++speechVersion;endSpeech(true);answerController?.abort();worker?.terminate();});
if(!SpeechRecognition)$('speech-status').textContent='Dieser Browser unterstützt kein Diktat. Bitte die Frage tippen oder einen kompatiblen Browser verwenden.';
$('reset').onclick=()=>{if(!history().length)return;if(!window.confirm('Nur das Gespräch mit dieser Figur leeren? Notizen und andere Gespräche bleiben erhalten.'))return;state.chats[state.figure]=[];save();renderChat();};
$('make-prompt').onclick=makePrompt;
$('copy-prompt').onclick=async()=>{makePrompt();try{await navigator.clipboard.writeText($('prompt').value);$('save-status').textContent='Arbeitsauftrag kopiert. Fügt ihn selbst bei eurer externen KI ein.';}catch{$('prompt').focus();$('prompt').select();$('save-status').textContent='Text markiert. Bitte mit Strg+C bzw. Cmd+C kopieren.';}};
function renderRound(){const [title,task,intervention]=ROUNDS[state.round];$('round-count').textContent=`RUNDE ${state.round+1} VON ${ROUNDS.length}`;$('round-title').textContent=title;$('round-task').textContent=task;$('round-intervention').textContent=intervention;$('round-note').value=state.roundNotes[state.round]||'';$('previous').disabled=state.round===0;$('next').disabled=state.round===ROUNDS.length-1;}
$('round-note').oninput=()=>{state.roundNotes[state.round]=$('round-note').value;save();};
$('previous').onclick=()=>{state.drafts ||= {};
state.round=Math.max(0,state.round-1);save();renderRound();};$('next').onclick=()=>{state.round=Math.min(ROUNDS.length-1,state.round+1);save();renderRound();};
function report(){let text=`# TERROR · Figurengespräche und Textprüfung\n\nDatum: ${new Date().toLocaleDateString('de-CH')}\nKI-Rollenspiel, kein Originaltext.\n\n`;for(const f of figures){const chat=state.chats[f.id]||[];if(chat.length)text+=`## ${f.name}\n\nTextgrundlage: ${state.passages[f.id]||'keine'}\n\n`+chat.map(m=>`**${m.role==='user'?'Frage':(m.origin==='reviewed'?'Textgestützte Rollenantwort':m.origin==='profile'?'Textbefund · ohne KI':'KI-Antwort')}${m.stopped||m.failed?' (unvollständig)':''}:** ${m.content}`).join('\n\n')+'\n\n';}for(const [id,label] of [['audit','Textprüfung'],['comparison','Vergleich mit externer KI'],['synthesis','Eigene Ergänzung aus der Lektüre']])text+=`## ${label}\n\n${state.notes[id]||'Noch nicht notiert.'}\n\n`;text+=`## Externer Arbeitsauftrag\n\n${$('prompt').value}\n\n## Diskussion\n\n`;ROUNDS.forEach((r,i)=>{text+=`### ${r[0]}\n\n${state.roundNotes[i]||'Noch nicht notiert.'}\n\n`;});return text;}
$('export').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([report()],{type:'text/markdown;charset=utf-8'}));a.download='terror-figurengespraeche.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
$('journal').onclick=()=>{try{const old=JSON.parse(localStorage.getItem('terror-learning-v1')||'null');const updated=journalEntry(old,report());localStorage.setItem('terror-learning-v1',JSON.stringify(updated));$('save-status').textContent='Als neuer Eintrag im Hauptjournal gespeichert. Vorhandene Einträge bleiben erhalten.';}catch(e){$('save-status').textContent=`Journal konnte nicht ergänzt werden: ${e.message}. Bitte das Protokoll herunterladen.`;}};
renderFigure();renderRound();controls();if(!navigator.gpu)status('Auf diesem Gerät ist kein WebGPU verfügbar. Textfragen könnt ihr trotzdem stellen: Die Quellenantworten brauchen keine KI. Für offene Fragen bleiben Figurenprofil, Partnergespräch und Vergleichsaufgabe verfügbar.');
