# RedaktionsPlaner — Social-Media- & Content-Verwalter

**RedaktionsPlaner** ist eine eigenständige, zu 100 % im Browser lauffähige HTML-Only-Anwendung zur Planung, Erstellung, Freigabe und Auswertung von Social-Media- und Redaktionsbeiträgen. Kein Server, kein Account, kein Tracking, keine externen Bibliotheken.

## Abgedeckte Business-Anwendungskategorien (Top 100)
- Social-Media-Management & Publishing-Planung
- Redaktionskalender & Content-Marketing-Steuerung
- Team-Freigabe-Workflows (Review & Kommentare)
- Mediathek- & Hashtag-Verwaltung

## Hauptfunktionen
- **Redaktionskalender:** Interaktive Monats- und Wochenansicht mit Klick-Planung, Kanal-Farbcodierung, Status-Badges und Drag-and-Drop-Verschiebung auf andere Tage.
- **Post-Composer mit Live-Vorschau:** Parallele Zeichenzähler und realitätsnahe Vorschau für vier Kanalprofile:
  - *Business-Feed* (3.000 Zeichen)
  - *Microblog* (280 Zeichen)
  - *Visual-Feed* (2.200 Zeichen)
  - *Newsletter / Blog* (unbegrenzt)
- **Kampagnen-Pipeline (Kanban):** Beiträge per Drag-and-Drop durch die Phasen *Idee → Entwurf → Review → Geplant → Veröffentlicht* bewegen.
- **Mediathek & Hashtag-Sets:** Lokaler Bild-Upload (als DataURL/Blob in IndexedDB gespeichert) und wiederverwendbare Hashtag-Pakete mit 1-Klick-Einfügung.
- **Analytics & Export:** Kanalverteilung, Status-Übersicht, Export als **JSON** (vollständiges Backup/Merge), **CSV** (Tabellenkalkulation) und **ICS** (Kalender-Import).
- **4-Schichten P2P-Team-Review:** Live-Sync über `BroadcastChannel` (sofort zwischen Browser-Tabs), natives WebRTC-DataChannel (SDP Copy/Paste + konfigurierbare STUN/TURN-Server), komprimierte URL-Hash-Snapshots und verlustfreier JSON-Merge inkl. Review-Kommentaren.

## In einer Minute ausprobieren
1. `index.html` direkt per Doppelklick im Browser öffnen (oder statisch über GitHub Pages ausliefern).
2. Beispieldaten sind sofort geladen — wechsle zwischen *Kalender*, *Composer*, *Pipeline*, *Mediathek* und *Analytics*.
3. Für Team-Review: Klicke oben rechts auf **Kollaboration**, öffne die Seite in einem zweiten Tab und teste den sofortigen Live-Sync über `BroadcastChannel` oder verbinde zwei Geräte via WebRTC.

## Datenschutz & Lizenz
Alle Daten verbleiben lokal in der Browser-Datenbank (`IndexedDB` mit `localStorage`-Fallback). Keine Netzwerkaufrufe außer optionaler, explizit konfigurierter WebRTC-ICE-Verbindung. Veröffentlicht unter der **MIT-Lizenz** (siehe `LICENSE`).
