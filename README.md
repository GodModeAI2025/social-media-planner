# RedaktionsPlaner

Über „Weitere Kanalfassungen“ entstehen eigenständige Entwürfe. Änderungen an Text oder Bild heben eine Freigabe auf. Die Auswertung zählt lokale Zustände je Kampagne. Es findet keine automatische Veröffentlichung statt.

## Bedienung

Kalender und Pipeline öffnen denselben Beitrag. Wähle eine Fassung, prüfe Titel, Kanal, Text und Medienreferenz und gib erst danach frei. Der Verlauf zeigt Einzelstände. Exportiere den Bestand vor einem Zurücksetzen als JSON. Nur „Nachrichtenkanal offen“ bestätigt eine aufgebaute Direktverbindung. Für ein neues Angebot zuerst die alte Verbindung beenden. Im lokalen Chromium-Test werden die Daten manuell ohne externen STUN-Server ausgetauscht. Die Bedienung mit Tastatur und kleinen Bildschirmen wird durch angepasste Beschriftungen und Rückmeldungen unterstützt.

Vor dem Verwerfen eines Entwurfs und vor dem Löschen von Bildern und Hashtag-Gruppen steht eine Rückfrage. Die ICS-Ausgabe bricht lange Zeilen nach spätestens 75 UTF-8-Bytes um.

Der Beitragseditor gleicht Änderungen feldweise ab und verwirft veraltete Freigaben nach inhaltlichen Änderungen.

Auch frühere Beitragsfassungen schützen ihre Bilder. Teilen-Links übertragen Texte und Planungsdaten ohne Bilddateien und erfordern vor dem Zusammenführen eine Bestätigung. Der mobile Kalender zeigt alle sieben Wochentage mit einer Tagesliste zum Öffnen und Anlegen.

Die Tagesliste folgt dem lokal angezeigten Tag. Die Monatsnavigation bleibt auch am Monatsende im gewählten Folgemonat. Heute setzt zusätzlich die Tagesauswahl zurück.

## Browser testen

Wähle oben **Browser testen**. Der Test prüft, ob der Browser Testdaten für die Mediathek speichern, Dateien lesen und Inhalte für einen Freigabelink komprimieren kann.

Der WebRTC-Test verbindet zwei Endpunkte im selben Browser. Prüfe die Verbindung mit anderen Geräten und Netzwerken vor der gemeinsamen Sitzung separat.

**Bestanden** bedeutet, dass ein kurzer Funktionstest gelungen ist. Bei Einschränkungen findest du neben dem Ergebnis einen Hinweis. Nach einer Änderung der Einstellungen kannst du **Erneut testen** wählen. Die Speicherprobe nutzt eine eigene temporäre Datenbank.

Mit Node.js und Playwright lässt sich der Dialog in Chromium und WebKit über `node tests/browser-check.cjs` prüfen.

## Lokal öffnen

Die Datei `index.html` herunterladen und direkt in einem aktuellen Browser öffnen. Für den Start wird kein Server benötigt. Die Browserdaten hängen vom Profil und vom Speicherort ab. Dateistart und Website können getrennte Bestände haben. Vor einem Browserwechsel wichtige Daten separat sichern.

## Zusammenarbeit

Lokale Tabs und WebRTC sind getrennte Übertragungswege. Für WebRTC werden Verbindungsdaten manuell mit der Gegenstelle ausgetauscht. Je nach Netz sind ICE-Dienste erforderlich. Inhalte von Freigabelinks und Verbindungsdaten nur an die vorgesehenen Personen weitergeben. Das gemeinsame Website-Hosting bietet keine Isolation nach Unterverzeichnis.

WebMCP wird abhängig von der Browserunterstützung registriert. Die Offline-Funktionen arbeiten auch ohne diese Schnittstelle.

## Prüfung und Lizenz

Siehe [lokale Tests](docs/TESTS.md) und [Lizenz](LICENSE).
