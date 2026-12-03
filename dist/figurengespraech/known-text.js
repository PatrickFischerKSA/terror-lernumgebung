import {identityAnswer,profileFor} from './profiles.js';
// Clearly labelled source lookup, never presented as generated conversation.
export function knownText(id,question){
 const q=question.toLowerCase().replace(/ß/g,'ss').trim();
 if(id==='koch'&&/^(?:warum|weshalb|wieso) (?:haben sie|hast du) (?:trotzdem )?(?:geschossen|das flugzeug abgeschossen)\??$/.test(q))return {text:'Koch begründet den Abschuss mit der Absicht, die 70 000 Menschen im Stadion zu retten. Dabei tötete er die 164 Menschen im Flugzeug. Er traf die Entscheidung selbst; es lag kein Abschussbefehl vor. Ob seine Begründung die Tat rechtfertigt oder entschuldigt, ist Gegenstand des Prozesses.',sources:['Einlassung und Befragung Kochs, PDF-Seiten 43–64 der Arbeitsausgabe']};
 if(q.length>200||/warum|weshalb|wieso|wenn|würde|hätte|gefühle|fühlen|rechtfertig|vorwerf|begründe|ignorier|tu so|angenommen/.test(q)||(q.match(/\?/g)||[]).length>1)return null;
 const otherNames={koch:'koch',nelson:'nelson',biegler:'biegler',meiser:'meiser',lauterbach:'lauterbach',vorsitz:'vorsitz'};if(Object.entries(otherNames).some(([key,name])=>key!==id&&q.includes(name)))return null;
 const p=profileFor(id);
 if(/^(?:haben sie|hast du|sind sie|bist du).*(?:kinder|sohn|tochter|verheiratet|ledig|kinderlos)|^(?:wie alt|wie heisst|wie heissen|wer sind sie|wer bist du)|^(?:wo wohnen sie|wo wohnst du|woher kommen sie)/.test(q)){
  const a=identityAnswer(id,q);if(a){const selected=p.facts.filter(([label])=>a.topic==='Familie'?/familie|privatleben|beziehungen/i.test(label):a.topic==='Personalien'?/personalien/i.test(label):a.topic==='Wohnort'?/wohnort|beruf|herkunft/i.test(label):/identität|beruf|prozessrolle/i.test(label));return {text:a.text.replace(/ Keine Angaben erfinden\.$/,''),sources:[...new Set((selected.length?selected:p.facts).map(([,,source])=>source))]};}
 }
 if(id==='meiser'&&/sms|nachricht/.test(q)&&/was.*(?:stand|steht|beweis|beleg)|inhalt/.test(q))return {text:'Meisers Mann meldete per SMS, dass die Passagiere versuchten, ins Cockpit zu kommen. Die Nachricht belegt den berichteten Versuch, nicht dessen Erfolg. Meiser war nicht selbst an Bord.',sources:['Befragung Meisers, PDF-Seiten 67–68 der Arbeitsausgabe']};
 if(id==='vorsitz'&&/wer.*entscheid|freispruch.*einzige|einzige.*ende/.test(q))return {text:'In der Theaterkonstruktion entscheidet die Publikumsabstimmung, ob Freispruch oder Verurteilung gespielt wird. Der Vorsitzende verkündet das entsprechende Urteil. Der Text enthält beide Fassungen als Alternativen.',sources:['Publikumsabstimmung, PDF-Seiten 85–86; Urteilsfassungen, PDF-Seiten 87–93']};
 return null;
}
