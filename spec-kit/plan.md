# Technischer Umsetzungsplan — RedaktionsPlaner

## 1. Architektur
Einzeldatei `index.html` mit klar getrennten logischen Schichten:
- **CSS-Design-System:** GodModeAI2025 Tokens (`#613bd6`, `#f8f8fb`, `#ffffff`, `#221e32`), Responsive Grid, Druckstylesheet.
- **Persistenzschicht:** Asynchroner IndexedDB-Wrapper (`redaktionsplaner_db_v1`) mit automatischem Fallback auf `localStorage`.
- **Zustandsmanagement:** Zentrales State-Objekt mit Undo/Redo-Verlauf (bis 30 Schritte) und deterministischem Merge.
- **UI-Renderer:** 5 Ansichten (`calendar`, `composer`, `pipeline`, `library`, `analytics`), gesteuert über standardisierte Topbar-Tabs.
- **Kollaborationsmodul:** `BroadcastChannel`, `RTCPeerConnection` (manuelles SDP-Handshake + ICE-Konfiguration), `CompressionStream` URL-Hash-Snapshot.

## 2. Verwendete Web-APIs
- `IndexedDB` & `localStorage`
- `BroadcastChannel`
- `RTCPeerConnection` & `RTCDataChannel`
- `CompressionStream` / `DecompressionStream` (mit Base64-Fallback)
- `FileReader` & `HTMLCanvasElement` (Bild-Kompression für Mediathek)
- HTML5 Drag & Drop API
- `Blob` & `URL.createObjectURL` (JSON, CSV, ICS Export)
- Natives `<dialog>`-Element

## 3. Sicherheit & Datenschutz
- Strikte HTML-Escaping-Funktion `esc()` für alle Nutzereingaben gegen XSS.
- Kein `eval`, `referrer=no-referrer`.
