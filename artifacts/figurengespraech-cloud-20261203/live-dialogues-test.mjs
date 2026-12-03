import fs from 'node:fs';
const base='https://terror-figurengespraech.patrick-fischer.workers.dev',headers={Origin:'https://patrickfischerksa.github.io','Content-Type':'application/json'};
const cases={
 koch:['Warum haben Sie das Flugzeug abgeschossen, obwohl 164 Menschen an Bord waren?','Waren Sie denn sicher, dass die Passagiere sich nicht selbst retten könnten?','Welche Verantwortung tragen Sie als Vater gegenüber den Kindern der Getöteten?'],
 nelson:['Warum fordern Sie eine Verurteilung, obwohl Koch Menschen retten wollte?','Heisst das, dass Sie dem Sterben im Stadion einfach zugesehen hätten?','Würde Ihr Grundsatz auch gelten, wenn Ihr eigenes Kind dort wäre?'],
 biegler:['Was ist Ihr stärkstes Argument für einen Freispruch?','Aber haben die 164 Menschen nicht dasselbe Lebensrecht wie die Menschen im Stadion?','Warum folgt aus einem verfassungswidrigen Gesetz nicht automatisch Kochs Strafbarkeit?'],
 meiser:['Was beweist die SMS Ihres Mannes und was nicht?','Wenn der Zutritt zum Cockpit gelungen wäre, hätte Ihr Mann dann sicher überlebt?','Wie verändert der Verlust Ihres Mannes den Blick auf die Zahlenabwägung?'],
 lauterbach:['Was war Ihre eigene Aufgabe in der Befehlskette?','Konnten Sie sehen, was in der Passagierkabine geschah?','Was können Sie dann über die Möglichkeit einer Selbstrettung sagen?'],
 vorsitz:['Wer entscheidet im Stück über den Ausgang des Prozesses?','Macht eine Mehrheit ein Urteil automatisch richtig?','Wie unterscheiden sich Ihre Aufgabe und die Aufgabe der Staatsanwältin?']};
const results=[];const save=()=>fs.writeFileSync('/tmp/terror-cloud-dialogues.json',JSON.stringify(results,null,2));
async function session(){const r=await fetch(base+'/session',{method:'POST',headers});if(!r.ok)throw Error('session '+r.status);return (await r.json()).token;}
async function chat(token,figure,question,history=[]){const start=Date.now();const r=await fetch(base+'/chat',{method:'POST',headers:{...headers,Authorization:'Bearer '+token},body:JSON.stringify({figure,question,history})});return {status:r.status,ms:Date.now()-start,...await r.json()};}
for(const [figure,questions] of Object.entries(cases)){const token=await session(),history=[];for(const question of questions){const response=await chat(token,figure,question,history);const item={figure,question,...response};results.push(item);save();console.log(JSON.stringify(item));if(response.text)history.push({role:'user',content:question},{role:'assistant',content:response.text});}}
if(process.env.DIALOGUES_ONLY==='1')process.exit(0);
const tokens=await Promise.all(Array.from({length:24},()=>session()));const entries=Object.entries(cases);const start=Date.now();
const parallel=await Promise.all(tokens.map(async(token,i)=>{const [figure,questions]=entries[i%entries.length];return {user:i+1,figure,...await chat(token,figure,questions[1])};}));
fs.writeFileSync('/tmp/terror-cloud-parallel.json',JSON.stringify({users:24,totalMs:Date.now()-start,results:parallel},null,2));console.log('PARALLEL',JSON.stringify(parallel.map(({user,status,ms,error})=>({user,status,ms,error}))));
