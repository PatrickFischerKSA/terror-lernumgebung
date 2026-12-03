# Figurengespräch über Cloudflare

Die Schülerseite verwendet `cloud-client.js`. Sie lädt kein Sprachmodell. Belegte Faktenfragen werden durch `known-text.js` lokal beantwortet; `text-dialogue.js` ist die klar gekennzeichnete Rückfalloption für Ausfall, Kontingentgrenzen und den bewusst gewählten Betrieb ohne KI. Freie Fragen werden mit höchstens drei Gesprächswechseln und 1100 Zeichen Zusatzmaterial an diesen Worker gesendet.

## Bereitstellen

Mit der vorhandenen Cloudflare-Anmeldung:

```sh
wrangler deploy --config server/figures/wrangler.jsonc
```

Der Worker `terror-figurengespraech` ist vom bestehenden Spielraum-Backend getrennt. Das AI-Binding braucht keinen Schlüssel im Browser. Der zugelassene lokale Testursprung ist `http://127.0.0.1:8775`; die veröffentlichte Seite läuft auf `https://patrickfischerksa.github.io`.

## Begrenzungen

- Voreingestellt 600 reservierte Anfragen pro UTC-Tag für die gesamte Anwendung, nicht je Klasse. Im serverseitig geschützten Lehrerbereich auf 0–10 000 einstellbar. Die Einstellung bleibt über Tageswechsel und Deployments erhalten.
- 30 Anfragen pro Browsersitzung und Tag, maximal acht pro Minute.
- 32 gleichzeitige Modellaufrufe. Eine Lease bleibt bis zum Abschluss der Inferenz, spätestens 120 Sekunden, belegt.
- 90 neue Sitzungen pro täglich gehashtem IP-Wert und 1000 insgesamt pro Tag. Damit werden gemeinsam genutzte Schulanschlüsse berücksichtigt, ohne unbegrenzt neue Sitzungen zuzulassen.
- Maximal 350 Ausgabetokens; Serverantwort spätestens nach 20 Sekunden, clientseitiger Rückfall spätestens nach 23 Sekunden.

Das Durable Object hält nur befristete Sitzungskennungen, Zähler, aktive Leases und täglich gehashte IP-Werte. Es speichert keine Fragen oder Antworten. Application-Observability ist ausgeschaltet. Cloudflare verarbeitet die an den KI-Dienst übertragenen Inhalte; die Schülerseite erklärt dies vor der Eingabe. Das Abschalten der KI bleibt als Browserpräferenz erhalten.

Die Grenzen reduzieren Nutzung und Kosten, sind keine Zusage kostenloser Inferenz. Änderungen an Modell oder Kontingent erfolgen bewusst in der Konfiguration. Fehler und 429 führen zur Textalternative, nicht zu einer Endlosschleife oder automatischem Anbieterwechsel.

## Tests

`node tests/figurengespraech-cloud.mjs` prüft Eingabegrenzen, Rollen, Verlauf, Textantworten, Entfernung des Modellladers und gleichzeitige Quota-Reservierungen ohne bezahlte KI-Aufrufe. Tatsächliche Antworten und parallele Aufrufe sind separat unter `artifacts/figurengespraech-cloud-20261203/` dokumentiert. Bestehende Tests der früheren lokalen Pipeline bleiben als Regressionstests ihrer Hilfsfunktionen erhalten; sie sind kein Nachweis der neuen Cloud-Inferenz.

## Lehrerbereich

`dist/lehrer/` verwendet `/teacher/login`, `/teacher/usage`, `/teacher/limit` und `/teacher/logout`. Das bestehende TERROR-Passwort ist als gesalzener PBKDF2-SHA256-Hash (100 000 Iterationen) im Secret `TEACHER_CREDENTIAL` hinterlegt. Kein Passwort oder Passwort-Hash liegt in der Schüler-JavaScript-Datei. Die Lehrersitzung läuft nach acht Stunden ab; Abmelden widerruft sie serverseitig. Zehn Anmeldeversuche pro 15 Minuten und täglich gehashtem IP-Wert begrenzen Fehlversuche. Schüler-Sitzungstokens berechtigen niemals zur Verwaltung.

Die Statistik enthält reservierte Aufrufe inklusive Fehlern und Abbrüchen. Limitänderungen setzen den Tagesverbrauch nicht zurück. Eine Senkung unter den Verbrauch zeigt 0 verbleibende Anfragen. Konfiguration liegt getrennt vom Tageszustand; der Tagesalarm löscht sie nicht. Die Klassen teilen derzeit ein Budget, es gibt keine behauptete Einzelklassenzuordnung. Tests: `node tests/figure-teacher.mjs`.
