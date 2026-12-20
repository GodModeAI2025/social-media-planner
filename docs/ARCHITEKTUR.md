# Architektur & Datenfluss — RedaktionsPlaner

## Schichtenmodell
1. **Präsentation (UI):** Semantische HTML5-Views (`#view-calendar`, `#view-composer`, `#view-pipeline`, `#view-library`, `#view-analytics`) und native `<dialog>`-Modals für Kollaboration.
2. **Anwendungslogik:** Zustandsänderungen laufen zentral über `commit(mutator)`, welches den Undo-Stack aktualisiert, in IndexedDB persistiert, die Ansichten neu rendert und ein Update an die verbundenen Peers sendet.
3. **Kollaboration (4 Schichten):**
   - *Ebene 1:* `BroadcastChannel("redaktionsplaner_<room>")` synchronisiert mehrere Tabs desselben Browsers in Echtzeit (<5 ms).
   - *Ebene 2:* Natives WebRTC (`RTCPeerConnection`) mit `RTCDataChannel` ermöglicht direkte P2P-Verbindungen zwischen zwei Geräten per kopierbarem SDP-Offer/Answer und frei konfigurierbaren STUN/TURN-Servern.
   - *Ebene 3:* URL-Hash (`#snap=...`) komprimiert den Redaktionsplan (ohne große Bild-Blobs) mittels `CompressionStream("gzip")` in einen teilbaren Link.
   - *Ebene 4:* Nicht-destruktiver JSON-Merge vereint Beiträge anhand ihrer `id` und `updatedAt`-Zeitstempel sowie Kommentare als Vereinigungsmenge.
4. **Export-Schnittstellen:**
   - **ICS (RFC 5545):** Erzeugt valide `VEVENT`-Einträge für jeden geplanten Beitrag.
   - **CSV (UTF-8 mit BOM):** Direkt in Tabellenkalkulationen ohne Umlautfehler lesbar.
   - **JSON:** Vollständiges Projekt-Backup inkl. Mediathek.

## Unterbrechung während des Speicherns

Noch vor der asynchronen Übergabe speichert `pendingEdit` die letzte angenommene Änderung samt Ausgangsstand in einem eigenen Eintrag von `localStorage`. Jeder Tab verwendet eine zufällige Kennung unter `social-media-planner:pending:v1:`. Eine neuere Änderung ersetzt in demselben Tab die vorherige. Nach erfolgreicher Übergabe wird nur die zugehörige Zwischenkopie entfernt. Eine gesperrte oder volle Ablage führt zu einem sichtbaren Hinweis. Die Kopie ist wie die regulären Anwendungsdaten im vertrauenswürdigen Browserprofil lesbar.

Beim Start berücksichtigt die App nur verwaiste Einträge. Sie prüft den Besitz per Web Lock oder verwendet ohne diese API einen Zeitabstand von 30 Sekunden. Bereits vorhandene identische Daten brauchen keine erneute Übernahme. Für die automatische Wiederherstellung müssen geladener Stand, Ausgangsstand und aktuelle Daten innerhalb der IndexedDB-Schreibtransaktion übereinstimmen. Sonst bleibt der gespeicherte Stand bestehen und die Zwischenkopie kann als JSON gesichert werden. Die App verspricht keine Wiederherstellung vor dem Auslösen der Speicherlogik, bei Speichermangel oder nach Löschen der Website-Daten.
