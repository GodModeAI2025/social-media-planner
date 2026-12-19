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
