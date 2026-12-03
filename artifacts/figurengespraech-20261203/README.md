# Browser-Figurengespräch: tatsächliche Prüfung am 3. Dezember 2026

Keine LM-Studio-Anbindung, kein Lehrercomputer als Server, kein externer Inferenzdienst.

## Was geändert wurde

- Gemma 4 E2B (WebLLM 0.2.89, q4f16_1) statt des voreingestellten Gemma 2 9B.
- Ein Modellaufruf mit kurzer Textplanung und Rollenantwort; höchstens ein Korrekturversuch bei erkannten Profil-/Quellenwidersprüchen. Keine Kette aus separatem Lektorat, Faktenrichter und Vollständigkeitsrichter.
- Quellenfragen werden als **Textbefund ohne KI** gekennzeichnet. Sie sind keine Modelltests. Personendaten, SMS-Befund, Publikumsentscheidung und Kochs explizite Abschussbegründung müssen nicht generiert werden.
- WebGPU/F16/Pufferprüfung vor dem Download. Anschliessend erzeugt der echte Dialogweg eine Antwort zu Kochs Sohn. Erst nach einer vollständigen, passenden Antwort wird das Modell als bereit angezeigt.
- Maximal 45 Sekunden pro Gesprächsantwort; Abbruch beendet den Worker. Abgebrochene Fragen bleiben erhalten. Laden ist abbrechbar und auf drei Minuten begrenzt.
- Entwürfe je Figur, Notizen und bisherige Protokolle bleiben im Browser. Quellenfragen funktionieren ohne WebGPU.

## Testumgebung und Reichweite

Google Chrome 158.0.8127.89 auf diesem Mac, Apple-WebGPU. Normales Chrome ohne experimentelle WebGPU-Startflags für die Gemma- und abschliessenden Bedienungstests. Zusätzlich 390 × 844 CSS-Pixel; das ist eine Layoutprüfung, **kein Test auf einem physischen Handy**. Keine realen Windows- oder Chromebook-Geräte verfügbar. Dafür wird keine geprüfte Kompatibilität behauptet.

Modellkatalog: rund 3,4 GB benötigter Grafikspeicher, zusätzlich sonstiger Browser-/Systembedarf; beim ersten Start rund 2,7 GB Modelldownload. Kein Beleg, dass das Modell auf jedem Schulgerät passt. Der lokale Antworttest soll ungeeignete Geräte erkennen, kann aber keine gesamte Unterrichtsstunde vorwegnehmen.

## Tatsächliche Ergebnisse

`ui-tests.json`: echte erzeugte Antworten und ausdrücklich getrennte Quellenantworten, mit Laufzeiten und Status. Reload, Entwürfe je Figur, 390px-Layout, Antwortabbruch, Ladeabbruch und fehlendes WebGPU wurden geprüft. Keine Modellantwort wurde in diesen Tests gemockt.

`followups-final.json`: echte Nachfragen aller sechs Figuren auf Basis der gespeicherten Gespräche. Die Antworten werden vollständig dokumentiert, nicht nur als bestanden/nicht bestanden gezählt.

`initial-gemma-dialogues.json` und `followups-before-role-fix.json` dokumentieren auch Fehlversuche vor den Korrekturen. Die Qwen-Protokolle sind verworfene Alternativen, **keine erfolgreichen Prüfungen**. Insbesondere erfundene Angehörige, vertauschte Rettungsziele und ausweichende Antworten waren Gründe, diese Fassungen nicht zu verwenden.

Die finale Bedienung ist überprüft; die Antworten sind weiterhin Interpretationen. Auch die finale Fassung kann ausweichend antworten (etwa bei einer Gegenfrage an Biegler) oder einen Gedanken unvollständig entwickeln. Automatische Regeln prüfen nur bekannte Konflikte, nicht allgemeine Wahrheit oder Vollständigkeit. Die Lernaufgabe verlangt deshalb weiterhin Textprüfung. Ein fehlgeschlagener Entwurf wird nicht als überprüfte Wahrheit angezeigt.

Die Skripte in diesem Ordner sind die tatsächlich benutzten lokalen Playwright-Harnesses. Sie benötigen Playwright, Chrome und einen lokalen Server für `dist` auf Port 8774; die absoluten `/tmp`-Pfade bezeichnen ausschliesslich separate Testprofile und Ergebnisdateien, keine Schülerdaten.

Quellen: [WebLLM](https://webllm.mlc.ai/docs/user/basic_usage.html), [Modellpaket](https://huggingface.co/mlc-ai/gemma-4-E2B-it-q4f16_1-MLC). Figurenprofile und PDF-Fundstellen stammen aus der bestehenden Plattform.

## Prüfung der veröffentlichten Seite

GitHub Pages wurde aus Commit `cc50ad46c5b64ae715e23cda643d156ab2b99621` veröffentlicht; Workflow `47155361354`, Versuch 2, erfolgreich. Anschliessend wurde die öffentliche URL in normalem Chrome geöffnet und das echte Modell dort geladen. `live-test.json` dokumentiert den Ablauf: 67,769 Sekunden für Download/Initialisierung/Antworttest; Biegler 6,325 Sekunden, Nelson 6,991 Sekunden. Die vorangestellte Koch-Quellenantwort ist ausdrücklich keine Modellgenerierung. `live-chat.png` zeigt die tatsächlich veröffentlichte Gesprächsansicht.

Der Live-Test bestätigt den technischen Ablauf auf diesem Mac. Er belegt weder universelle Gerätekompatibilität noch vollständige argumentative Qualität: Die Biegler-Antwort ist knapp, die Nelson-Antwort sprachlich holprig. Die sechs Nachfragen in `followups-final.json` wurden zuvor mit derselben finalen Dialogfassung lokal geprüft.
