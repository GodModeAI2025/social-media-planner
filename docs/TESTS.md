# Testplan — RedaktionsPlaner

## 1. Automatisierte Vorabprüfung
- Extraktion aller `<script>`-Blöcke aus `index.html` und Syntax-Prüfung per `new Function(code)` (0 Fehler).
- Prüfung auf 0 externe `http://`/`https://`-Referenzen in `<script>` oder `<link>`.

## 2. Manuelle Funktions- & Akzeptanztests
| ID | Szenario | Erwartetes Ergebnis |
|---|---|---|
| F-01 | Erststart im Browser | Beispieldaten erscheinen sofort; Kalender zeigt geplanten Content. |
| F-02 | Neuen Beitrag im Composer anlegen | Zeichenzähler zählt live; ab Limit erscheint Warnfarbe; Vorschau aktualisiert sich sofort. |
| F-03 | Beitrag im Kalender auf anderes Datum ziehen | `scheduledDate` wird aktualisiert und nach Neuladen (F5) beibehalten. |
| F-04 | Kanban-Karte von *Entwurf* nach *Review* ziehen | Status ändert sich, Zähler im Spaltenkopf und Analytics-Diagramm passen sich an. |
| F-05 | Bild in Mediathek hochladen & an Beitrag anhängen | Bild erscheint als Thumbnail in Mediathek und in der Post-Vorschau; bleibt nach Reload erhalten. |
| F-06 | ICS-, CSV- und JSON-Export | Downloads starten ohne Fehler; ICS enthält `BEGIN:VCALENDAR` und `VEVENT`. |
| F-07 | Multi-Tab-Kollaboration | Zwei Tabs mit gleichem Raum-Code öffnen; Kommentar oder neuer Post in Tab A erscheint sofort in Tab B. |
| F-08 | URL-Hash-Snapshot | Link kopieren und in neuem Tab öffnen; Daten werden sauber eingelesen. |
| F-09 | Druckvorschau (`Cmd/Ctrl+P`) | Navigation/Buttons ausgeblendet, Redaktionsplan sauber druckbar. |

## Kanalvarianten und Freigabe

Über „Weitere Kanalfassungen“ entstehen eigenständige Entwürfe. Änderungen an Text oder Bild heben eine Freigabe auf. Die Auswertung zählt lokale Zustände je Kampagne. Es findet keine automatische Veröffentlichung statt.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Der Chromium-Test koppelt zwei isolierte Browserkontexte per WebRTC ohne externe ICE-Server. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Speicherfehler in RedaktionsPlaner sichtbar machen

Die Anwendung meldet fehlgeschlagene Schreibvorgänge und weist vor dem Verlassen auf ungesicherte Änderungen hin. Ein Testdouble simuliert die gleichzeitige Verweigerung von IndexedDB und localStorage.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Gelöschte Beiträge bei der Synchronisierung ausblenden

Die WebMCP-Registrierung beschreibt Eingabe und Ausgabe. Testdoubles prüfen beide API-Profile, Vorrang bei gleichzeitiger Verfügbarkeit und Betrieb ohne Schnittstelle. Löschmarken verhindern das Wiederauftauchen beim Abgleich mit einem älteren Stand. Bei parallelem Bearbeiten und Löschen bleibt eine lokale Konfliktkopie abrufbar. Die Prüfung umfasst Tabs, WebRTC und Wiederverbindung.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Freigaben und vollständige Beitragsversionen zuordnen

Kalender und Pipeline öffnen denselben Beitrag. Wähle eine Fassung, prüfe Titel, Kanal, Text und Medienreferenz und gib erst danach frei. Der Verlauf zeigt Einzelstände. Exportiere den Bestand vor einem Zurücksetzen als JSON. Die Bedienung mit Tastatur und kleinen Bildschirmen wird durch angepasste Beschriftungen und Rückmeldungen unterstützt.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Der Chromium-Test koppelt zwei isolierte Browserkontexte per WebRTC ohne externe ICE-Server. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Rollen und Verbindungszustände im WebRTC-Dialog erklären

Kalender und Pipeline öffnen denselben Beitrag. Wähle eine Fassung, prüfe Titel, Kanal, Text und Medienreferenz und gib erst danach frei. Der Verlauf zeigt Einzelstände. Exportiere den Bestand vor einem Zurücksetzen als JSON. Nur „Nachrichtenkanal offen“ bestätigt eine aufgebaute Direktverbindung. Für ein neues Angebot zuerst die alte Verbindung beenden. Im lokalen Chromium-Test werden die Daten manuell ohne externen STUN-Server ausgetauscht. Die Bedienung mit Tastatur und kleinen Bildschirmen wird durch angepasste Beschriftungen und Rückmeldungen unterstützt.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Der Chromium-Test koppelt zwei isolierte Browserkontexte per WebRTC ohne externe ICE-Server. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Ungesicherte Entwürfe schützen und Kalenderzeilen falten

Vor dem Verwerfen eines Entwurfs und vor dem Löschen von Bildern und Hashtag-Gruppen steht eine Rückfrage. Die ICS-Ausgabe bricht lange Zeilen nach spätestens 75 UTF-8-Bytes um.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Der Chromium-Test koppelt zwei isolierte Browserkontexte per WebRTC ohne externe ICE-Server. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Gleichzeitige Beitragsänderungen abgleichen

Der Beitragseditor gleicht Änderungen feldweise ab und verwirft veraltete Freigaben nach inhaltlichen Änderungen.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Der Chromium-Test koppelt zwei isolierte Browserkontexte per WebRTC ohne externe ICE-Server. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Historische Bilder schützen und mobile Tageslisten anbieten

Auch frühere Beitragsfassungen schützen ihre Bilder. Teilen-Links übertragen Texte und Planungsdaten ohne Bilddateien und erfordern vor dem Zusammenführen eine Bestätigung. Der mobile Kalender zeigt alle sieben Wochentage mit einer Tagesliste zum Öffnen und Anlegen.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Der Chromium-Test koppelt zwei isolierte Browserkontexte per WebRTC ohne externe ICE-Server. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Kalenderzellen dem lokalen Datum zuordnen

Die Tagesliste folgt dem lokal angezeigten Tag. Die Monatsnavigation bleibt auch am Monatsende im gewählten Folgemonat. Heute setzt zusätzlich die Tagesauswahl zurück.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Der Chromium-Test koppelt zwei isolierte Browserkontexte per WebRTC ohne externe ICE-Server. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Gespeicherte Beiträge in weiteren Dateitabs anzeigen

Eine neue Fassung erreicht die Pipeline im zweiten Fenster und den JSON-Export. Der Abgleich benutzt die vorhandenen Beiträge und ihre Historie. Bilder werden nicht als neue Nachrichten verteilt. Beide Browser öffnen die App direkt als Datei und an einem vollständig lokal abgefangenen gemeinsamen HTTPS-Ursprung.

## Lokaler Raum und Direktverbindung

Der lokale Raum behält seine eigene Anzeige. Zwei getrennte Browserkontexte tauschen zweimal Angebot und Antwort ohne externe ICE-Server aus. Geprüft werden beide Anzeigen bei Antwort, Übernahme, Abbruch und erneutem Aufbau. Chromium muss den echten Nachrichtenkanal öffnen. In WebKit belegt diese Probe den Signalaustausch und den manuellen Abbruch, keine erfolgreiche Datenübertragung.

### Planung und Freigabe

Zwei Karten werden auf „Geplant“ gezogen. Der Entwurf wechselt zur Prüfung, die zweite Karte bleibt ohne Änderung an Verlauf und Zeitstempel im Review. Beide Rückmeldungen nennen die fehlende Freigabe. Die Tastaturprobe auf 320 Pixel Breite wiederholt die Statuswahl, gibt den Beitrag frei, plant ihn und prüft nach einer Titeländerung die erneute Freigabepflicht. Beide beschrifteten SVG-Pfeile machen den ersten Wechsel rückgängig und stellen ihn wieder her.

## Wiederherstellung prüfen

Mit Node.js, Playwright und Chromium in einem frischen, isolierten Browserprofil ausführen. `CHROMIUM_PATH` kann auf eine lokale Chrome-Anwendung zeigen. Der Test lädt die echte HTML-Datei über einen abgefangenen Testursprung, betätigt die Bedienelemente, beendet den Renderer über `Page.crash` und öffnet die App in demselben Profil erneut.

```sh
node tests/session-crash.cjs
node tests/session-crash.cjs --webkit
node tests/session-crash.cjs --fallback
node tests/session-crash.cjs --conflict
node tests/session-crash.cjs --conflict --webkit
```

Geprüft wird die Wiederherstellung für den neuen Beitrag. In WebKit wird der Tab geschlossen. Mit der Option `--pages` wird die veröffentlichte Seite abgerufen und mit der lokalen Datei verglichen. `--fallback` simuliert vollen Zwischenspeicher und kontrolliert den Warnhinweis sowie die normale Speicherung. Anschließend wird die Web-Locks-API im Test deaktiviert. Die Prüfung kontrolliert die Wartefrist und versetzt die Zeit ausschließlich für den Wiederanlauf um 31 Sekunden. Im Konflikttest ist der schnelle Nachrichtenaustausch über BroadcastChannel testweise abgeschaltet. Tab A bricht während der Speicherung ab. Tab B speichert einen abweichenden Stand. Beim nächsten Start prüft der Test die aktive Fassung, den separaten JSON-Download der anderen Fassung, Abbruch und Bestätigung beim Verwerfen der Zwischenkopie. Ein zweiter Lauf hält die Datenbank bis zum Absturz in einem neutralen Tab besetzt. So prüft er auch das Zeitfenster vor Abschluss der normalen Speicherung.

## Quellen und Lizenztexte prüfen

Die beiden folgenden Läufe öffnen die Offline-Ansicht mit Touch beziehungsweise Tastatur, vergleichen die aufgeklappten Texte mit den Projektdateien und prüfen Escape, Fokusrückkehr und Linkziel. Das externe Ziel wird lokal abgefangen. Mit `--pages` als letztem Argument prüft der Test die öffentliche Seite und vergleicht die HTML-Datei byteweise.

```sh
node tests/licenses.cjs chromium
node tests/licenses.cjs webkit
```
