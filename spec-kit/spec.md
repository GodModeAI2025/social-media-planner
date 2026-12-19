# Produktspezifikation — RedaktionsPlaner

## 1. Zielsetzung
Bereitstellung eines vollwertigen Redaktions- und Social-Media-Planers als einzelne HTML-Datei für Soloselbstständige, Marketing-Teams und Content-Creator.

## 2. User Stories
- **US-01:** Als Content-Manager möchte ich Beiträge in einem Monats- und Wochenkalender planen und per Drag-and-Drop verschieben.
- **US-02:** Als Autor möchte ich beim Schreiben sofort sehen, wie viele Zeichen je Kanalprofil (3.000 / 280 / 2.200 / unbegrenzt) verbraucht sind und wie der Beitrag in der Vorschau wirkt.
- **US-03:** Als Redaktionsleiter möchte ich Beiträge in einer 5-stufigen Kanban-Pipeline (*Idee → Entwurf → Review → Geplant → Veröffentlicht*) verwalten.
- **US-04:** Als Social-Media-Manager möchte ich Bilder lokal in einer Mediathek ablegen und wiederverwendbare Hashtag-Sets mit einem Klick einfügen.
- **US-05:** Als Reviewer möchte ich live mit Kolleg:innen über P2P-Kollaboration Kommentare hinterlassen und Beiträge freigeben.
- **US-06:** Als Nutzer möchte ich den Redaktionsplan als `.ics`-Kalender, `.csv`-Tabelle oder `.json`-Backup exportieren und ohne Datenverlust wieder importieren.

## 3. Datenmodell (`schemaVersion: 1`)
- `posts[]`: `{ id, title, content, channel, status, scheduledDate, scheduledTime, campaign, mediaId, comments: [{id, author, text, createdAt}], updatedAt }`
- `media[]`: `{ id, name, dataUrl, createdAt }`
- `hashtagSets[]`: `{ id, name, tags[] }`

## 4. Kollaborationsprotokoll
- Nachrichtenformat: `{ type: "SYNC_STATE", senderId, payload }`
- Konfliktlösung: Last-Write-Wins je Entität über `updatedAt`, Kommentare werden per ID-Union verlustfrei zusammengeführt.

## 5. Randfälle
- Überlange Texte werden im Composer farblich markiert (`--error`), bleiben aber speicherbar.
- Automatische Canvas-Verkleinerung auf max. 1200px Breite schützt das IndexedDB-Kontingent.
- Falls `IndexedDB` im Browser blockiert ist, greift nahtlos `localStorage`.
