# HeLP-Feedback (Forms-Variante)

Feedback nach internen HeLP-Fortbildungen, Hospitationen und Informationsvormittagen mit Microsoft Forms. Kein Power Automate Premium nötig.
BBS II Wirtschaft & Soziales Kaiserslautern.

| Teil | Wo | Aufgabe |
|---|---|---|
| Drei Formulare | Forms im Teams-Team | Antworten sammeln (je eins für Fortbildung, Hospitation, Informationsvormittag) |
| `aushang.html` | GitHub Pages | Link mit Veranstaltungsnamen, QR-Code, A4-Aushang |
| `auswertung.html` | GitHub Pages | Excel-Datei aus Forms als Diagramme, PDF-Bericht, Tabelle |

Einrichtung und alle Fragen: [docs/EINRICHTUNG.md](docs/EINRICHTUNG.md)

## Datenschutz
- Antworten liegen nur in Microsoft Forms der Schule. Die Auswertung liest die Excel-Datei im Browser und lädt nichts hoch.
- Keine Cookies, keine externen Schriften oder Bibliotheken. Im Browser werden nur die vorausgefüllten Links und der zuletzt geladene Stand der Auswertung gespeichert (localStorage). „Stand löschen“ in der Auswertung entfernt ihn.
- GitHub Pages wird von GitHub (USA) betrieben und protokolliert beim Aufruf die IP-Adresse. Teilnehmende rufen GitHub nicht auf, nur das Team. Bitte mit der/dem Datenschutzbeauftragten klären.

## Technik
HTML, CSS und JavaScript ohne Build-Schritt. Excel-Dateien werden mit einem eigenen kleinen Leser geöffnet (`js/xlsx.js`, braucht einen aktuellen Browser). QR-Codes: qrcode-generator von Kazuhiko Arase (MIT-Lizenz), `js/qrcode.js`.
