import {knownText} from './known-text.js?v=20261203-browser1';
import {textDialogue} from './text-dialogue.js?v=20261203-cloud1';
import {CLOUD_VERSION,cloudReply} from './cloud-client.js?v=20261203-cloud1';
import {profileFor,PROFILE_VERSION} from './profiles.js?v=20261122-pruefung35';
import {ROUNDS,messagesFor,externalPrompt,journalEntry} from './core.js?v=20261122-pruefung35';
const $=id=>document.getElementById(id), KEY='terror-figurengespraech-v1';
const figures=window.TERROR.roles.filter(f=>f.id!=='publikum').map(f=>({...f,name:profileFor(f.id).name}));
let state={figure:'koch',passages:{},chats:{},notes:{},round:0,roundNotes:{},checks:{},drafts:{}};
try{const saved=JSON.parse(localStorage.getItem(KEY)||'null');if(saved?.chats && saved?.notes)state={...state,...saved};}catch{}
if(!figures.some(f=>f.id===state.figure))state.figure='koch';
state.drafts ||= {};
state.round=Math.max(0,Math.min(ROUNDS.length-1,Number(state.round)||0));
let busy=false,answerController=null;
let recognition=null,listening=false,speechVersion=0;
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
const figure=()=>figures.find(f=>f.id===state.figure);
const history=()=>state.chats[state.figure] ||= [];
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));$('save-status').textContent='Eingaben auf diesem Gerät gespeichert.';}catch{$('save-status').textContent='Speichern nicht möglich. Bitte Protokoll herunterladen, bevor ihr die Seite schliesst.';}}
function status(text){$('engine-status').textContent=text;}
function controls(){const locked=busy;$('send').disabled=locked||listening;$('stop').disabled=!busy;$('figure').disabled=locked;$('cloud-enabled').disabled=locked;$('reset').disabled=locked;$('passage').disabled=locked;$('question').disabled=locked||listening;$('mic').disabled=locked||listening||!SpeechRecognition;$('mic-stop').disabled=!listening;}
function renderChat(){const log=$('chat');log.replaceChildren();if(!history().length){const p=document.createElement('p');p.className='placeholder';p.textContent='Stellt eine Textfrage, etwa nach Familie oder Beruf. Belegte Fakten werden ohne KI nachgeschlagen. Für offene Deutungsfragen ergänzt Cloudflare das Gespräch. Es wird kein Modell heruntergeladen.';log.append(p);}for(const m of history()){const p=document.createElement('div');p.className=`message ${m.role}`;const who=document.createElement('b');who.textContent=m.role==='user'?'Eure Frage':`${m.origin==='reviewed'?'Textgestützte Rollenantwort':m.origin==='profile'?'Textbefund · ohne KI':m.origin==='fallback'?'Textgestütztes Gespräch · ohne KI':m.origin==='cloud'?'KI-Rollenspiel · Cloudflare':'Früheres KI-Rollenspiel'} · ${figure().name}${m.stopped?' · abgebrochen':''}${m.failed?' · unvollständig':''}`;const text=document.createElement('span');text.textContent=m.content||'Cloudflare formuliert die Antwort …';p.append(who,text);log.append(p);}log.scrollTop=log.scrollHeight;const n=history().filter(m=>m.role==='assistant'&&!m.failed).length;$('turn-hint').textContent=n>=3?`Bisher ${n} Antworten. ${n%6<3?'Person A fragt, Person B prüft.':'Rollenwechsel: Person B fragt, Person A prüft.'} Nach sechs Fragen eine Gegenfigur wählen.`:'Person A fragt; Person B prüft am Text. Nach drei Antworten wechseln.';}
function renderFigure(){const f=figure();$('question').value=state.drafts[f.id]||'';$('chat-title').textContent=`Gespräch mit ${f.name}`;$('profile').replaceChildren();for(const [label,value] of [['Verbindliche Identität',profileFor(f.id).intro],...profileFor(f.id).facts.map(([label,text,source])=>[label,`${text} (${source})`]),['Rolle',f.function],['Wissen und Grenze',f.knowledge],['Gegenfrage',f.challenge]]){const p=document.createElement('p');const b=document.createElement('b');b.textContent=label+': ';p.append(b,document.createTextNode(value));$('profile').append(p);}$('passage').value=state.passages[f.id]||'';renderChat();makePrompt();}
function makePrompt(){$('prompt').value=externalPrompt(figure(),$('passage').value,$('external-question').value);}
for(const f of figures){const o=document.createElement('option');o.value=f.id;o.textContent=f.name;$('figure').append(o);}$('figure').value=state.figure;
$('figure').onchange=()=>{state.figure=$('figure').value;save();renderFigure();controls();};
$('passage').oninput=()=>{state.passages[state.figure]=$('passage').value;save();makePrompt();};
for(const el of document.querySelectorAll('[data-save]')){el.value=state.notes[el.id]||'';el.oninput=()=>{state.notes[el.id]=el.value;save();if(el.id==='external-question')makePrompt();};}
for(const el of document.querySelectorAll('[data-check]')){el.checked=!!state.checks[el.dataset.check];el.onchange=()=>{state.checks[el.dataset.check]=el.checked;save();};}
$('cloud-enabled').checked=state.cloudEnabled!==false;
$('cloud-enabled').onchange=()=>{state.cloudEnabled=$('cloud-enabled').checked;save();status($('cloud-enabled').checked?'Offene Fragen werden an Cloudflare gesendet. Belegte Textfragen bleiben auf dem Gerät.':'Textgestütztes Gespräch ohne KI und ohne Übertragung eurer Fragen.');};
$('question').addEventListener('input',()=>{state.drafts[state.figure]=$('question').value;save();controls();});
function textReply(question,prior){const r=textDialogue(state.figure,question,prior);return r.text+'\n\nFundstelle: '+r.sources.join('; ')+(r.followup?'\n\nAnschlussfrage: '+r.followup:'');}
$('chat-form').onsubmit=async event=>{
 event.preventDefault();if(busy)return;
 const question=$('question').value.trim();if(!question)return;
 const prior=history().slice(),known=knownText(state.figure,question);
 if(known||!$('cloud-enabled').checked){history().push({role:'user',content:question},{role:'assistant',content:textReply(question,prior),origin:known?'profile':'fallback',profileVersion:PROFILE_VERSION,qualityVersion:CLOUD_VERSION});state.drafts[state.figure]='';$('question').value='';save();renderChat();status('Textgestützte Antwort aus hinterlegten Belegen – keine KI-Generierung, keine Übertragung.');return;}
 busy=true;answerController=new AbortController();controls();
 const f=figure(),chat=history(),passage=$('passage').value;
 chat.push({role:'user',content:question},{role:'assistant',content:'',profileVersion:PROFILE_VERSION,origin:'cloud'});
 const reply=chat.at(-1);$('question').value='';save();renderChat();status('Die Figur antwortet über Cloudflare … Bei Ausfall folgt eine textgestützte Antwort.');
 try{
  const result=await cloudReply({figure:f.id,question,passage,history:prior,signal:answerController.signal});
  state.drafts[f.id]='';reply.content=result.text;reply.origin=result.origin==='text'?'profile':'cloud';reply.qualityVersion=CLOUD_VERSION;reply.modelId=result.model;
  status('Antwort über Cloudflare erzeugt. Prüft die Deutung am Text; automatische Regeln sind keine vollständige Faktenprüfung.');
 }catch(e){
  state.drafts[f.id]=question;$('question').value=question;
  if(e.name==='AbortError'){reply.failed=true;reply.stopped=true;reply.content='Antwort gestoppt. Eure Frage bleibt als Entwurf erhalten.';status('Gestoppt. Ihr könnt die Frage ändern oder ohne KI weiterarbeiten.');}
  else{reply.origin='fallback';reply.qualityVersion=CLOUD_VERSION;reply.content=textReply(question,prior);status(e.message+'. Deshalb jetzt Textbelege statt KI. Eure Frage bleibt für einen erneuten Versuch erhalten.');}
 }finally{busy=false;answerController=null;save();renderChat();controls();}
};
$('stop').onclick=()=>answerController?.abort();
function endSpeech(abort=false){if(!recognition)return;abort?recognition.abort():recognition.stop();}
$('mic').onclick=()=>{
 if(!SpeechRecognition||busy||listening)return;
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
window.addEventListener('pagehide',()=>{++speechVersion;endSpeech(true);answerController?.abort();});
if(!SpeechRecognition)$('speech-status').textContent='Dieser Browser unterstützt kein Diktat. Bitte die Frage tippen oder einen kompatiblen Browser verwenden.';
$('reset').onclick=()=>{if(!history().length)return;if(!window.confirm('Nur das Gespräch mit dieser Figur leeren? Notizen und andere Gespräche bleiben erhalten.'))return;state.chats[state.figure]=[];save();renderChat();};
$('make-prompt').onclick=makePrompt;
$('copy-prompt').onclick=async()=>{makePrompt();try{await navigator.clipboard.writeText($('prompt').value);$('save-status').textContent='Arbeitsauftrag kopiert. Fügt ihn selbst bei eurer externen KI ein.';}catch{$('prompt').focus();$('prompt').select();$('save-status').textContent='Text markiert. Bitte mit Strg+C bzw. Cmd+C kopieren.';}};
function renderRound(){const [title,task,intervention]=ROUNDS[state.round];$('round-count').textContent=`RUNDE ${state.round+1} VON ${ROUNDS.length}`;$('round-title').textContent=title;$('round-task').textContent=task;$('round-intervention').textContent=intervention;$('round-note').value=state.roundNotes[state.round]||'';$('previous').disabled=state.round===0;$('next').disabled=state.round===ROUNDS.length-1;}
$('round-note').oninput=()=>{state.roundNotes[state.round]=$('round-note').value;save();};
$('previous').onclick=()=>{state.drafts ||= {};
state.round=Math.max(0,state.round-1);save();renderRound();};$('next').onclick=()=>{state.round=Math.min(ROUNDS.length-1,state.round+1);save();renderRound();};
function report(){let text=`# TERROR · Figurengespräche und Textprüfung\n\nDatum: ${new Date().toLocaleDateString('de-CH')}\nKI-Rollenspiel, kein Originaltext.\n\n`;for(const f of figures){const chat=state.chats[f.id]||[];if(chat.length)text+=`## ${f.name}\n\nTextgrundlage: ${state.passages[f.id]||'keine'}\n\n`+chat.map(m=>`**${m.role==='user'?'Frage':(m.origin==='reviewed'?'Textgestützte Rollenantwort':m.origin==='profile'?'Textbefund · ohne KI':m.origin==='fallback'?'Textgestütztes Gespräch · ohne KI':m.origin==='cloud'?'KI-Rollenspiel · Cloudflare':'Früheres KI-Rollenspiel')}${m.stopped||m.failed?' (unvollständig)':''}:** ${m.content}`).join('\n\n')+'\n\n';}for(const [id,label] of [['audit','Textprüfung'],['comparison','Vergleich mit externer KI'],['synthesis','Eigene Ergänzung aus der Lektüre']])text+=`## ${label}\n\n${state.notes[id]||'Noch nicht notiert.'}\n\n`;text+=`## Externer Arbeitsauftrag\n\n${$('prompt').value}\n\n## Diskussion\n\n`;ROUNDS.forEach((r,i)=>{text+=`### ${r[0]}\n\n${state.roundNotes[i]||'Noch nicht notiert.'}\n\n`;});return text;}
$('export').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([report()],{type:'text/markdown;charset=utf-8'}));a.download='terror-figurengespraeche.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
$('journal').onclick=()=>{try{const old=JSON.parse(localStorage.getItem('terror-learning-v1')||'null');const updated=journalEntry(old,report());localStorage.setItem('terror-learning-v1',JSON.stringify(updated));$('save-status').textContent='Als neuer Eintrag im Hauptjournal gespeichert. Vorhandene Einträge bleiben erhalten.';}catch(e){$('save-status').textContent=`Journal konnte nicht ergänzt werden: ${e.message}. Bitte das Protokoll herunterladen.`;}};
renderFigure();renderRound();controls();
