# Cloudflare-Figurengespräch: Prüfbericht, 3. Dezember 2026

## Umsetzung

Kein Modell wird auf Schülergeräte geladen. Bekannte Faktenfragen beantwortet die Seite aus belegten Profilen. Freie Fragen gehen an Cloudflare Workers AI (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`). Bei Ausfall, Zeitüberschreitung, Kontingentgrenze oder erkanntem Quellenwiderspruch wird eine gekennzeichnete redaktionelle Textalternative mit Fundstelle und Anschlussfrage angezeigt. Sie ist keine KI-Generierung. Bei nicht abgedeckten Fragen wird die Lücke benannt.

Die bestehende Journal- und Entwurfsablage bleibt erhalten. Die KI lässt sich ausschalten; diese Einstellung bleibt beim Neuladen bestehen. Die Übertragung umfasst höchstens drei abgeschlossene Gesprächswechsel, Frage und kurzen Textbeleg. Keine API-Schlüssel und kein LM Studio auf Schülergeräten. Der neue Worker ist vom bestehenden Multiplayer-Backend getrennt.

## Echte Dialoge

Die JSON-Dateien dokumentieren die tatsächlichen Antworten, Fehler und Laufzeiten. `dialogues-six-roles.json` enthält je drei zusammenhängende Fragen an alle sechs Figuren: 16 echte KI-Antworten und zwei ausdrücklich getrennte Quellenantworten. Diese Reihe lief nach der Präzisierung der Rettungsabwägung und der Familienbeziehungen. Dabei fiel noch eine unbelegte private Verneinung Nelsons auf; die danach ergänzte Regel hält solche Antworten zurück. Die abschliessende gezielte Nachprüfung steht in `targeted-final.json`.

Die Vorstufen sind bewusst enthalten. Es gab unter anderem eine Verwechslung von Kindern und Eltern der Getöteten und eine unbelegte Andeutung, Koch habe seine eigene Familie retten wollen. Deshalb wurden die Anweisung präzisiert und entsprechende Ausgaben mit Regeln zurückgehalten. Die Regeln sind keine allgemeine Wahrheitsprüfung. Auch erfolgreiche Antworten können argumentativ knapp, ausweichend oder redundant bleiben. Ein HTTP-200-Ergebnis ist kein Beleg vollständiger inhaltlicher Richtigkeit.

## Gleichzeitige Nutzung

Zwei Lastläufe mit jeweils 24 getrennten Sitzungstokens und gleichzeitig gestarteten echten KI-Anfragen. Kein Modellmock, kein Antwortcache. Beide lieferten 24 von 24 HTTP-200-Antworten mit `origin: cloud`.

Der zweite Lauf (`parallel-24.json`): 1,657–5,572 Sekunden, Median 2,835 Sekunden. Der erste Lauf erreichte maximal 8,970 Sekunden. Diese Läufe fanden vor den letzten gezielten Ausgaberegeln statt; Modell, Quota und Infrastruktur blieben gleich. Das ist eine Momentaufnahme, keine garantierte Antwortzeit oder Auslastungszusage. Die vollständigen Antworten stehen in den Dateien.

## Browser und Rückfalloption

Echtes Chrome auf diesem Mac, 390 × 844 CSS-Pixel, `navigator.gpu` ausdrücklich deaktiviert. Geprüft wurden:

- echte Cloudflare-Antwort aus der Schüleroberfläche;
- belegte Faktenantwort ohne Serveranfrage;
- kein Aufruf von WebLLM, Hugging Face, Modell-Binärdateien oder WASM;
- simulierte Netzwerkunterbrechung, Zeitüberschreitung und HTTP 429: sichtbare Textalternative, Frage bleibt als Entwurf;
- bewusst deaktivierte KI, gespeicherte Präferenz, keine Serveranfrage;
- unbekanntes Thema: ausdrücklicher Hinweis statt erfundener Antwort;
- Stoppen, Figurwechsel, Neuladen, erhaltene Entwürfe und Notizen;
- keine JavaScript-Fehler und kein horizontaler Überlauf.

Die Netzwerk- und Kontingentfehler im Browser sind absichtlich simuliert; die KI-Antwort ist echt. Quota-Grenzen werden zusätzlich mit einem atomaren Speicherersatz unter gleichzeitigen Aufrufen getestet. Keine physischen Windows-Laptops, Chromebooks oder Handys waren verfügbar. Die Rechenleistung des Modells wird jetzt serverseitig bereitgestellt; das ersetzt keine Prüfung der konkreten Schulnetzverbindung.

## Schutz und Betrieb

600 reservierte Anfragen je UTC-Tag insgesamt, 30 je Sitzung, acht pro Minute, 32 gleichzeitig. Kein unbegrenzter Wiederholungsmechanismus. Der Server speichert Zähler und befristete Sitzungskennungen, keine Gesprächsprotokolle; Anwendungslogging ist deaktiviert. Die Grenzen sind keine Zusage kostenloser Nutzung. Weitere Details: `server/figures/README.md`.

Die Tests unter `tests/figurengespraech-cloud.mjs` prüfen die neue Architektur. Historische Tests der lokalen Generation bleiben Regressionstests alter Hilfsfunktionen; ihre Namen und Konsolenausgaben beschreiben keine aktive lokale Modellgenerierung.

## Öffentliche Seite nach der Freigabe

GitHub Pages veröffentlichte Commit `476307f9839b841d650979651cda952f15ec26cb`; Workflow `47161302343` erfolgreich. Danach wurde die öffentliche Schülerseite in Chrome ohne WebGPU geprüft: Kochs Faktenfrage blieb eine lokale Quellenantwort; Nelson und Biegler antworteten tatsächlich über Cloudflare nach 3,496 bzw. 2,093 Sekunden. Keine Modell- oder WASM-Anfragen und keine JavaScript-Fehler. Vollständiges Protokoll: `published-final.json`.

Endgültiger Cloudflare-Worker: Version `49d3d52d-680f-454e-ad6a-fe4bc5b750ab`. Die Seite kann direkt unter `https://patrickfischerksa.github.io/terror-lernumgebung/figurengespraech/?v=20261203-cloud1` geöffnet werden.
