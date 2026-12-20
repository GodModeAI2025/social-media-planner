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

## WebMCP nutzen

Wähle oben **WebMCP**. Dort siehst du, ob dein Browser die Werkzeuge dieser App registriert hat. WebMCP ist eine experimentelle Schnittstelle für KI-Assistenten. Die App funktioniert auch ohne sie.

1. Öffne diese Seite in einem Browser mit WebMCP und nutze einen kompatiblen Assistenten für den aktuellen Tab.
2. Wähle **Beispiel kopieren**, schließe die Hilfe und füge den Text beim Assistenten ein. Je nach Anbieter können Anfragen und Ergebnisse verarbeitet werden.
3. Falls **Hier testen** angezeigt wird, kannst du die Leseabfrage direkt im Browser ohne KI-Assistenten ausführen. Die Schaltfläche ruft nur das registrierte Werkzeug dieser Seite auf.

- **Beiträge und Freigaben zählen** (`get_calendar_summary`) – „Wie viele Beiträge gibt es insgesamt und wie viele haben den Status ‚Freigegeben‘?“ Das Werkzeug meldet nur die beiden Zahlen. Texte und Bilder sind nicht enthalten.
- **Beitrag vorbereiten** (`create_draft_post`) – „Öffne den Editor für einen neuen Beitrag.“ Erst nach deiner Bestätigung öffnet sich der Editor. Du erstellst und speicherst den Beitrag selbst. Es wird nichts veröffentlicht.

[WebMCP in Chrome testen](https://developer.chrome.com/docs/ai/webmcp?hl=de#local_webmcp) · [WebMCP-Spezifikation](https://webmachinelearning.github.io/webmcp/)

Mit Node.js und Playwright prüft `node tests/webmcp-help.cjs` die Hilfe in Chromium und WebKit. Der Test simuliert die WebMCP-Schnittstellen und die Zwischenablage.

## Prüfung und Lizenz

Siehe [lokale Tests](docs/TESTS.md) und [Lizenz](LICENSE).

## Nach einem Tab-Absturz

Öffne dieselbe Seite im selben Browserprofil. Bei einer lokalen HTML-Datei verwende den bisherigen Speicherort. Wenn beim Absturz ein Speichervorgang ausstand, prüft die App die letzte Zwischenkopie. Passt sie zum gespeicherten Ausgangsstand, übernimmt die App die Änderung automatisch.

Sind inzwischen andere Änderungen gespeichert, bleibt der aktuelle Stand erhalten. Klicke **Zwischenstand als JSON sichern** und vergleiche die Datei mit dem aktuellen Inhalt, bevor du etwas verwirfst. **Hinweis schließen** blendet die Meldung vorübergehend aus. **Zwischenstand verwerfen** löscht die betreffende Kopie erst nach Bestätigung.

Die Zwischenkopie enthält die Daten der Beiträge und Verweise auf Medien. Die eigentlichen Mediendateien liegen separat in der lokalen Mediathek.

Diese Hilfe gilt für Änderungen, die in den Speichervorgang gelangt sind. Offene Dialogentwürfe können verloren gehen. Die Zwischenkopie liegt vorübergehend im lokalen Browserspeicher. Ist dieser voll oder gesperrt, beachte die Warnung. Ohne Web Locks kann nach einem Absturz eine Wartezeit von 30 Sekunden mit erneutem Öffnen nötig sein. Sichere wichtige Daten zusätzlich als Datei. Das Löschen der Browserdaten kann auch die Zwischenkopie entfernen.

## Quellen und Lizenzen

Über **Quellen & Lizenzen** findest du die Lizenztexte auch in der heruntergeladenen HTML-Datei. Das [Quellenverzeichnis](docs/QUELLEN.md) trennt eingebettete Bestandteile, Referenzen, Dienste und Prüfwerkzeuge. Die [Testanleitung](docs/TESTS.md) erklärt die Prüfungen zur Wiederherstellung und zur Offline-Ansicht.
