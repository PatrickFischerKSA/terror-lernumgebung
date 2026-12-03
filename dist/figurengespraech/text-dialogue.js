import {knownText} from './known-text.js';
import {profileFor} from './profiles.js';

// Editorial paraphrases, never passed off as generated or verbatim speech.
const topics={
 koch:[
  [/entscheid|schiess|schoss|abschuss|rett|schuld|rechtfert|bereu|verantwort|gewissen/,'Koch räumt den Abschuss und die Tötung der 164 Menschen ein. Er begründet seine Entscheidung mit der Rettung der 70 000 Menschen im Stadion. Ein Tatgeständnis beantwortet noch nicht die Frage nach Rechtfertigung oder Schuld.','Befragung Kochs, PDF 43–64','Welche Gewissheit hatte Koch über den weiteren Verlauf – und was blieb eine Annahme?'],
  [/wiss|kabine|cockpit|passagier|sicher|beobacht/,'Koch kennt die Vorgänge in der Passagierkabine nicht unmittelbar. Die Möglichkeit einer Selbstrettung muss von der Behauptung unterschieden werden, eine solche Rettung wäre sicher gelungen.','Befragung Kochs, PDF 43–64; Aussage Meisers, PDF 67–68','Wie verändert Meisers SMS den Blick auf Kochs Annahmen?'],
 ],
 nelson:[
  [/rett|schuld|verurteil|mord|recht|würde|prinzip|leben|abwäg|aufrechn|kind|stadion/,'Nelson verlangt die Verurteilung wegen der Tötung der 164 Menschen. Für sie rechtfertigt die Rettungsabsicht nicht, unschuldige Menschenleben gegeneinander aufzurechnen. Zugleich bleibt die Pflicht bestehen, die Menschen im Stadion zu schützen.','Nelsons Plädoyer, PDF 75–81','Wo liegt für Nelson die Grenze staatlicher Gewalt, auch wenn viele Menschen bedroht sind?'],
  [/räum|evaku|unterlass|alternative|zuseh/,'Nelson hält die unterlassene Räumung des Stadions entgegen. Schutzpflicht und Verbot der Tötung Unschuldiger stehen in ihrem Argument nebeneinander. Daraus folgt nicht, dass Koch im Moment des Abschusses selbst noch eine erfolgreiche Räumung hätte veranlassen können.','Nelsons Plädoyer, insbesondere PDF 79','Wessen Verantwortung kritisiert dieser Einwand neben derjenigen Kochs?'],
 ],
 biegler:[
  [/freispruch|rett|übel|abwäg|leben|prinzip|argument|würde|rechtfert/,'Biegler bestreitet weder den Abschuss noch die 164 Getöteten. Er verteidigt die Rettungsabwägung als kleineres Übel. Nelsons Gegenargument ist das gleiche Lebensrecht jedes Einzelnen. Ein Verteidigungsargument ist noch kein feststehendes Urteil.','Bieglers Plädoyer, PDF 81–84; Nelsons Plädoyer, PDF 75–81','Wie würde Biegler auf den Einwand reagieren, dass Menschen nicht verrechenbar sind?'],
  [/gesetz|verfassung|strafbar|notwehr|notstand/,'Biegler unterscheidet die Verfassungswidrigkeit des Luftsicherheitsgesetzes von Kochs individuell zu prüfender Strafbarkeit. Aus dieser Unterscheidung allein folgt kein Freispruch und kein bereits bewiesener Rechtfertigungsgrund.','Bieglers Plädoyer, insbesondere PDF 82','Welchen zusätzlichen Begründungsschritt müsste die Verteidigung leisten?'],
 ],
 meiser:[
  [/sms|nachricht|cockpit|versuch|rett|überleb|sicher/,'Die SMS ihres Mannes berichtet vom Versuch der Passagiere, ins Cockpit zu gelangen. Sie belegt den berichteten Versuch, nicht dessen Erfolg. Auch ein hypothetisch erfolgreicher Zutritt wäre noch keine Garantie für das Überleben. Meiser war nicht selbst an Bord.','Aussage Meisers, PDF 67–68','Was belegt die Nachricht – und welche Schlussfolgerung geht über sie hinaus?'],
  [/mann|tochter|verlust|schuh|sarg|vorwerf|gefühl|tod|trauer|koch/,'Meisers Mann wurde beim Abschuss getötet. Sie hat eine siebenjährige Tochter und berichtet vom linken Schuh ihres Mannes und vom leeren Sarg. Diese konkreten Erinnerungen machen sichtbar, was in einer reinen Gegenüberstellung von Opferzahlen verschwindet.','Aussage Meisers, PDF 66–72','Welche Wirkung haben diese Einzelheiten gegenüber der abstrakten Zahlenabwägung?'],
 ],
 lauterbach:[
  [/befehl|radtke|dienst|rang|vorgesetz|verantwort|minister|weiter/,'Lauterbach ist Oberstleutnant und als Duty Controller eingesetzt. Er gibt Befehle von Generalleutnant Radtke an die Alarmrotte weiter. Koch führt den Abschuss aus. Dienstgrad, Befehlsweitergabe und Verantwortung müssen auseinandergehalten werden; eine nicht belegte Personalhierarchie lässt sich daraus nicht ableiten.','Aussage Lauterbachs, PDF 18–28','Welche Handlung kann Lauterbach selbst bezeugen, welche Information nur weitergeben?'],
  [/wiss|radar|kabine|cockpit|seh|beobacht|sicher/,'Lauterbach arbeitet mit Radar- und übermittelten Lageinformationen. Er hat keine unmittelbare Sicht in die Passagierkabine. Ein militärisches Lagebild ist deshalb keine vollständige Kenntnis dessen, was die Menschen an Bord tun.','Aussage Lauterbachs, PDF 18–28','Welche Unsicherheit bleibt trotz des Lagebilds bestehen?'],
 ],
 vorsitz:[
  [/mehrheit|abstimm|publikum|schöff|ende|urteil|entscheid|fassung/,'Im Theaterstück bestimmt die Publikumsabstimmung, welche der beiden alternativen Urteilsfassungen gespielt wird. Der Vorsitzende verkündet das Urteil. Eine Mehrheit entscheidet damit den Ausgang der Aufführung; sie beweist nicht automatisch die Richtigkeit einer Begründung.','Publikumsabstimmung und Urteile, PDF 85–93','Welches Argument könnte auch gegen die Mehrheitsentscheidung Bestand haben?'],
  [/verhand|leit|neutral|befrag|beweis|rolle|prozess/,'Der Vorsitzende leitet die Verhandlung, belehrt und befragt die Beteiligten. Er ist weder Ankläger noch Verteidiger. Beobachtung, Aussage, Vermutung und rechtliche Bewertung müssen im Verfahren unterschieden werden.','Sitzungseröffnung, PDF 7–10; Verhandlung','Welche Nachfrage würde eine Vermutung von einer belegten Aussage trennen?'],
 ]
};
const norm=s=>s.toLowerCase().normalize('NFKC').replace(/ß/g,'ss');
export function textDialogue(id,question,history=[]){
 const exact=knownText(id,question);if(exact)return {...exact,matched:true};
 let q=norm(question), chosen=(topics[id]||[]).filter(([rx])=>rx.test(q));
 // Resolve short follow-ups only against this figure's latest question.
 if(!chosen.length&&/^(warum|wieso|weshalb|und |was meinen|wie meinen|können sie das|erklären sie das)/.test(q)){
  const prior=history.filter(m=>m.role==='user').at(-1)?.content||'';
  chosen=(topics[id]||[]).filter(([rx])=>rx.test(norm(prior)));
 }
 if(chosen.length){const [,text,source,followup]=id==='meiser'?chosen[0]:chosen.at(-1);return {text,sources:[source],followup,matched:true};}
 const p=profileFor(id);
 return {matched:false,text:'Für diese konkrete Frage liegt keine vorbereitete Antwort vor. Als Ausgangspunkt dient dieses belegte Profil: '+p.intro,sources:[...new Set(p.facts.slice(0,2).map(f=>f[2]))],followup:(topics[id]||[])[0]?.[3]||'Welche Textstelle stützt eure Frage?'};
}
