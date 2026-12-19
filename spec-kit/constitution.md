# Verfassung (Constitution) — RedaktionsPlaner

1. **Zero-Dependency:** Keinerlei externe JavaScript-Bibliotheken, CSS-Frameworks, CDNs oder Webfonts. Alles steckt in einer einzigen `index.html`.
2. **Local-First & Datensouveränität:** Alle Entwürfe, Medien, Kommentare und Kampagnendaten liegen ausschließlich im Browser (`IndexedDB` + `localStorage`-Fallback).
3. **Datenschutz (Privacy-by-Design):** `<meta name="referrer" content="no-referrer">`, keine Telemetrie, keine Cookies, keine unangeforderten Netzwerkverbindungen.
4. **Lizenz- & Markenhygiene:** 100 % eigenständiger Code unter MIT-Lizenz. Keine geschützten Markennamen oder Markenlogos im Code oder UI (neutrale Kanalprofile mit exakten Zeichenlimits).
5. **Barrierefreiheit & Druckbarkeit:** Semantisches HTML5, Tastaturbedienbarkeit, native `<dialog>`-Elemente, hoher Kontrast (GodModeAI2025 House Design System) und `@media print`-Ansicht.
6. **Serverlose Kollaboration:** 4-Schichten-Modell (`BroadcastChannel`, WebRTC DataChannel SDP, URL-Hash-Snapshot, JSON-Merge) ohne zentralen Applikationsserver.
