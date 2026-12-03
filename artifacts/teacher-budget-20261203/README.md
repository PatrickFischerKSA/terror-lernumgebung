# Lehrerbudget – 3. Dezember 2026

Die Übersicht ist in den bestehenden TERROR-Lehrerbereich eingebaut. Verbrauch, Restkontingent und Gesamtlimit stammen direkt aus demselben Durable Object, das die Anfragen begrenzt. Das Tagesbudget ist gemeinsam für alle Klassen; es wird keine Einzelklassenzuordnung behauptet. Automatische Aktualisierung alle 30 Sekunden bei sichtbarer Seite, zusätzlich manuell.

Anmeldung jetzt serverseitig statt bloss im Browser. Das bestehende Passwort liegt ausschliesslich als gesalzener PBKDF2-SHA256-Hash im Cloudflare-Secret. Sitzungen laufen nach acht Stunden ab und werden beim Abmelden widerrufen. Die öffentlichen Installationspakete bleiben unverändert öffentlich.

Tests: falsches Passwort, Zugriff ohne Anmeldung, Schüler-Sitzung gegen Lehrer-Endpunkte, gültige Anmeldung, Limitänderung, Neuladen, Wiederherstellen des ursprünglichen Limits, eine echte KI-Anfrage, korrekte Zählung und Restberechnung, Abmeldung und ungültig gewordenes Token. Die echte KI-Antwort wird dokumentiert, aber in diesem Test nicht inhaltlich bewertet. Keine Passwörter oder Sitzungstokens stehen in den Ergebnisdateien. Der Browser-Harness erhält das Passwort über die Umgebungsvariable TERROR_TEACHER_PASSWORD.

Zusätzlich automatisiert: ungültige Limits, Pause bei 0, unveränderter Verbrauch nach Limitänderung, persistente Einstellung nach Tageswechsel und Anmelderatenbegrenzung. Der Tageswechsel wird im Speichertest simuliert, nicht durch eine Wartezeit bis Mitternacht.

Das Limit wurde beim Live-Test kurz von 600 auf 601 erhöht und anschliessend wieder auf 600 gesetzt. Es wurde kein Verbrauch gelöscht. Änderungen gelten sofort und für kommende Tage. Null verbleibende Anfragen unterbrechen die Textalternative nicht.

Öffentliche Seite nach erfolgreichem GitHub-Pages-Lauf `47162924757` ebenfalls geprüft. Alle beschriebenen Browserprüfungen bestanden; Limit danach wieder 600. Der abschliessende echte Aufruf erhöhte den Zähler von 116 auf 117, verbleibend 483. Diese Werte sind eine Momentaufnahme; die Oberfläche liest den aktuellen Stand. Ergebnis: `published-ui.json`.
