# Einrichtung HeLP-Feedback mit Microsoft Forms

Diese Variante braucht **kein Power Automate Premium**. Die Bezeichnungen der Menüpunkte können je nach Forms-Version leicht abweichen. Forms sammelt die Antworten, das Tool erzeugt Links, QR-Codes und Aushänge und wertet die Excel-Dateien aus.

Dauer: etwa 60 Minuten für alle drei Formulare.

---

## Teil A: Formulare im Teams-Team anlegen

Legen Sie die Formulare **im Team** an, nicht in Ihrem persönlichen Forms. Dann können alle Mitglieder des Teams die Formulare bearbeiten und die Ergebnisse sehen, und die Formulare bleiben erhalten, wenn jemand die Schule verlässt.

1. In Teams im Kanal oben auf **+** › **Forms** › die Option für ein **freigegebenes Formular** wählen, das das Team bearbeiten kann.
2. Name, z. B. `HeLP-Feedback Hospitation` › **Speichern**. Das Formular öffnet sich als Registerkarte.
3. Titel, Beschreibung und Fragen aus Teil B übernehmen.
4. Für die beiden anderen Formulare wiederholen.

Optional: Unter **Design** das HeLP-Logo als Bild in den Titel einfügen (`img/help-logo.png`).

### Einstellungen (jedes Formular)
Oben rechts **…** › **Einstellungen**:
- **Jeder kann antworten** (sonst können Externe nicht teilnehmen)
- **Dankesnachricht anpassen:** `Vielen Dank für Ihre Rückmeldung!`

---

## Teil B: Fragen

### Wichtig für die Auswertung
- **Fragetexte genau übernehmen** (am besten kopieren). Die Auswertung erkennt die Fragen am Text und weiß dann, wie sie dargestellt werden. Geänderte oder neue Fragen werden auch ausgewertet, die Darstellung errät das Tool dann aus den Antworten.
- **Frage 1 heißt immer `Veranstaltung`.** Sie wird über den Link automatisch ausgefüllt und ordnet jede Antwort einer Veranstaltung zu.
- **Skala-Fragen** als Fragetyp **Auswahl** mit genau diesen fünf Antworten in dieser Reihenfolge:
  1. `trifft zu`
  2. `trifft eher zu`
  3. `trifft eher nicht zu`
  4. `trifft nicht zu`
  5. `kann ich nicht beurteilen`

  Tipp: Erste Skala-Frage anlegen, dann über das Symbol **Frage kopieren** duplizieren und nur den Text ändern.
- **Nicht den Fragetyp „Likert“ verwenden.** Forms kürzt dessen Spaltennamen in der Excel-Datei teilweise ab, dann lassen sich die Aussagen nicht mehr zuordnen.
- **„Sonstiges“ als normale Antwort** anlegen, nicht über „Option ‚Sonstige‘ hinzufügen“. Direkt danach die Textfrage `Sonstiges, und zwar:` einfügen. Die Auswertung ordnet sie der Frage davor zu.
- Lange Textantworten: bei der Textfrage den Schalter **Lange Antwort** einschalten.
### Formular 1: Interne Fortbildung zu HeLP

- **Titel:** Rückmeldung zur Fortbildung
- **Beschreibung:** Vielen Dank, dass Sie an der Fortbildung teilgenommen haben. Ihre Rückmeldung hilft dem HeLP-Team, die nächsten Fortbildungen gezielt weiterzuentwickeln. Das Ausfüllen dauert etwa 3 Minuten und ist anonym.

| Nr. | Fragetext (genau so übernehmen) | Fragetyp in Forms | Antwortmöglichkeiten | Pflicht |
|---|---|---|---|---|
| 1 | Veranstaltung | Text | – (wird über den Link ausgefüllt) | nein |
| 2 | Die Ziele der Fortbildung waren mir von Beginn an klar. | Auswahl | Skala (siehe unten) | nein |
| 3 | Die Inhalte passen zu meinen Bildungsgängen und Klassen. | Auswahl | Skala (siehe unten) | nein |
| 4 | Ich kann in den nächsten acht Wochen mindestens ein HeLP-Element in meinem Unterricht umsetzen. | Auswahl | Skala (siehe unten) | nein |
| 5 | Ich weiß, wo ich Material und Unterstützung für HeLP finde. | Auswahl | Skala (siehe unten) | nein |
| 6 | Input und eigene Arbeitszeit standen in einem guten Verhältnis. | Auswahl | Skala (siehe unten) | nein |
| 7 | Das gezeigte Material (z. B. HeLP-Pläne, Arbeitsmaterialien) war für mich hilfreich. | Auswahl | Skala (siehe unten) | nein |
| 8 | Wie sicher fühlen Sie sich, einen eigenen HeLP-Plan zu erstellen? | Auswahl | Ich kann sofort starten. · Mit etwas Unterstützung. · Ich brauche noch viel Unterstützung. · Das kann ich mir noch nicht vorstellen. | nein |
| 9 | Welche Unterstützung wünschen Sie sich als Nächstes? | Auswahl, **Mehrere Antworten** an | Vorlagen und Material · Hospitation bei Kolleg:innen · Teamzeit im Bildungsgang · Beratung durch das HeLP-Team · Vertiefungsfortbildung · Sonstiges | nein |
| 10 | Sonstiges, und zwar: | Text | – | nein |
| 11 | Was setzen Sie als Erstes um, und in welcher Klasse? | Text, **Lange Antwort** an | – | nein |
| 12 | Was war unklar oder hat Ihnen gefehlt? | Text, **Lange Antwort** an | – | nein |
| 13 | Welche Hürde sehen Sie für die Umsetzung in Ihrem Bildungsgang? | Text, **Lange Antwort** an | – | nein |

### Formular 2: Extern: Hospitation im Unterricht

- **Titel:** Rückmeldung zur Hospitation
- **Beschreibung:** Vielen Dank für Ihren Besuch an der BBS II Kaiserslautern. Ihre Rückmeldung hilft uns, Besuche zu HeLP gezielt weiterzuentwickeln. Das Ausfüllen dauert etwa 3 Minuten und ist anonym.

| Nr. | Fragetext (genau so übernehmen) | Fragetyp in Forms | Antwortmöglichkeiten | Pflicht |
|---|---|---|---|---|
| 1 | Veranstaltung | Text | – (wird über den Link ausgefüllt) | nein |
| 2 | Ihre Rolle | Auswahl | Lehrkraft · Schulleitung · Studienseminar · Sonstige | nein |
| 3 | In welchen Schulformen unterrichten Sie? | Auswahl, **Mehrere Antworten** an | BVJ · BF 1 · BF 2 · HBF · BGY · Berufsschule · Fachschule · BOS · sonstige | nein |
| 4 | Ich konnte nachvollziehen, wie die Lernenden mit dem HeLP-Plan arbeiten. | Auswahl | Skala (siehe unten) | nein |
| 5 | Die Rolle der Lehrkraft im Unterricht war für mich erkennbar. | Auswahl | Skala (siehe unten) | nein |
| 6 | Vor- und Nachbesprechung haben meine Fragen geklärt. | Auswahl | Skala (siehe unten) | nein |
| 7 | Mir ist klar geworden, wie die Phasen Einführung, Erarbeitung, Konsolidierung und Leistungsfeststellung in HeLP aufeinander aufbauen. | Auswahl | Skala (siehe unten) | nein |
| 8 | Das gezeigte Material (z. B. HeLP-Pläne, Arbeitsmaterialien) war für mich hilfreich. | Auswahl | Skala (siehe unten) | nein |
| 9 | Ich sehe konkrete Möglichkeiten, Elemente von HeLP an meine Schule zu übertragen. | Auswahl | Skala (siehe unten) | nein |
| 10 | Ich würde Kolleg:innen einen Besuch empfehlen. | Auswahl | Skala (siehe unten) | nein |
| 11 | Welche Elemente möchten Sie übernehmen? | Auswahl, **Mehrere Antworten** an | Lernpläne · Lernaufgaben mit Vertiefungen · Raumkonzept · Lehrkraft als Lernbegleitung · Bewertungskonzept · Sonstiges | nein |
| 12 | Sonstiges, und zwar: | Text | – | nein |
| 13 | Welche Beobachtung hat Sie am meisten überrascht? | Text, **Lange Antwort** an | – | nein |
| 14 | Was hätten Sie gern noch gesehen oder gefragt? | Text, **Lange Antwort** an | – | nein |
| 15 | Was würde Ihnen bei der Umsetzung an Ihrer Schule helfen? | Text, **Lange Antwort** an | – | nein |

### Formular 3: Extern: Informationsvormittag

- **Titel:** Rückmeldung zum Informationsvormittag
- **Beschreibung:** Vielen Dank für Ihren Besuch an der BBS II Kaiserslautern. Ihre Rückmeldung hilft uns, Besuche zu HeLP gezielt weiterzuentwickeln. Das Ausfüllen dauert etwa 3 Minuten und ist anonym.

| Nr. | Fragetext (genau so übernehmen) | Fragetyp in Forms | Antwortmöglichkeiten | Pflicht |
|---|---|---|---|---|
| 1 | Veranstaltung | Text | – (wird über den Link ausgefüllt) | nein |
| 2 | Ihre Rolle | Auswahl | Lehrkraft · Schulleitung · Studienseminar · Sonstige | nein |
| 3 | In welchen Schulformen unterrichten Sie? | Auswahl, **Mehrere Antworten** an | BVJ · BF 1 · BF 2 · HBF · BGY · Berufsschule · Fachschule · BOS · sonstige | nein |
| 4 | Die Einführung hat mir einen klaren Überblick über HeLP gegeben. | Auswahl | Skala (siehe unten) | nein |
| 5 | Ich habe verstanden, wie die Räumlichkeiten das selbstgesteuerte Lernen unterstützen. | Auswahl | Skala (siehe unten) | nein |
| 6 | Einführung, Besichtigung und Austausch standen in einem guten Verhältnis. | Auswahl | Skala (siehe unten) | nein |
| 7 | Meine Fragen wurden beantwortet. | Auswahl | Skala (siehe unten) | nein |
| 8 | Das gezeigte Material (z. B. HeLP-Pläne, Arbeitsmaterialien) war für mich hilfreich. | Auswahl | Skala (siehe unten) | nein |
| 9 | Ich sehe konkrete Möglichkeiten, Elemente von HeLP an meine Schule zu übertragen. | Auswahl | Skala (siehe unten) | nein |
| 10 | Ich würde Kolleg:innen einen Besuch empfehlen. | Auswahl | Skala (siehe unten) | nein |
| 11 | Haben Sie am Unterrichtsbesuch teilgenommen? | Auswahl | ja · nein | ja |
| | **Neuer Abschnitt „Unterrichtsbesuch“** | Abschnitt | | |
| 12 | Ich konnte nachvollziehen, wie die Lernenden mit dem HeLP-Plan arbeiten. | Auswahl (Abschnitt nur bei „ja“) | Skala (siehe unten) | nein |
| 13 | Die Rolle der Lehrkraft im Unterricht war für mich erkennbar. | Auswahl (Abschnitt nur bei „ja“) | Skala (siehe unten) | nein |
| | **Neuer Abschnitt „Rückblick“** | Abschnitt | | |
| 14 | Welcher Teil war für Sie am wertvollsten? | Auswahl | Einführung · Räumlichkeiten · Unterrichtsbesuch · Austausch | nein |
| 15 | Welche Beobachtung hat Sie am meisten überrascht? | Text, **Lange Antwort** an | – | nein |
| 16 | Was hätten Sie gern noch gesehen oder gefragt? | Text, **Lange Antwort** an | – | nein |
| 17 | Was würde Ihnen bei der Umsetzung an Ihrer Schule helfen? | Text, **Lange Antwort** an | – | nein |

### Verzweigung beim Informationsvormittag
Die Fragen 12 und 13 sollen nur erscheinen, wenn jemand am Unterrichtsbesuch teilgenommen hat.

1. Vor Frage 12 **Neuen Abschnitt hinzufügen**, Titel `Unterrichtsbesuch`. Fragen 12 und 13 in diesen Abschnitt.
2. Vor Frage 14 einen weiteren Abschnitt `Rückblick` mit den Fragen 14 bis 17.
3. Bei Frage 11 auf **…** › **Verzweigung hinzufügen**:
   - `ja` › **Abschnitt Unterrichtsbesuch**
   - `nein` › **Abschnitt Rückblick**
4. Am Ende des Abschnitts „Unterrichtsbesuch“ bleibt „Zum nächsten Abschnitt wechseln“ eingestellt.

---

## Teil C: Vorausgefüllten Link einrichten (einmal je Formular)

1. Im Formular oben rechts **…** › **Vorab ausgefüllten Link abrufen** (je nach Version auch „Vorab ausgefüllte URL abrufen“).
2. **Vorab ausgefüllte Antworten aktivieren** einschalten.
3. In Frage 1 „Veranstaltung“ genau `VERANSTALTUNG` eintragen (Großbuchstaben, sonst nichts). Alle anderen Fragen leer lassen.
4. **Vorab ausgefüllten Link abrufen** › **Kopieren**.
5. Im Tool auf **QR-Code & Aushang** das Formular wählen und den Link einfügen. Er wird im Browser gemerkt.
   Damit er für alle im Team gilt: in `config.js` unter `formsLinks` eintragen (siehe Teil D).

Danach für jede Veranstaltung nur noch Titel und Datum eingeben. Das Tool ersetzt `VERANSTALTUNG` durch z. B. `15.01.2027 · Hospitation IGS Landstuhl`.

---

## Teil D: Tool auf GitHub Pages

1. Auf github.com ein **neues Repository** anlegen, z. B. `help-feedback`, Sichtbarkeit **Public**.
2. **Add file** › **Upload files** › den gesamten Inhalt dieses Ordners hineinziehen › **Commit changes**.
3. **Settings** › **Pages** › Source **Deploy from a branch** › Branch `main`, Ordner `/ (root)` › **Save**.
4. Nach etwa einer Minute erreichbar unter `https://<kontoname>.github.io/help-feedback/`.
5. **config.js** öffnen › Stift-Symbol › die drei vorausgefüllten Links eintragen › **Commit changes**.

Die Startseite lässt sich in Teams als Registerkarte anheften (**+** › **Website**).

---

## Ablauf für das Team

**Vor der Veranstaltung**
1. Tool › **QR-Code & Aushang** › Formular wählen › Titel und Datum eintragen.
2. **Aushang drucken** oder **QR-Code als Bild** in die Präsentation einfügen.

**Nach der Veranstaltung**
3. In Teams das Formular öffnen › **Antworten** › **In Excel öffnen**.
4. In Excel **Datei** › **Kopie herunterladen**.
5. Tool › **Auswertung** › Datei ablegen › Veranstaltungen auswählen › **PDF-Bericht** oder **Tabelle für Excel**.

**Befragung beenden:** Im Formular unter **…** › **Einstellungen** › **Antworten akzeptieren** ausschalten. Achtung: Das gilt für alle Veranstaltungen dieses Formulars. Meist ist es einfacher, das Formular offen zu lassen und alte Antworten in der Auswertung abzuwählen.

---

## Probelauf

1. Im Tool einen Link für „Test“ erzeugen und auf **Testen** klicken. Im Formular muss bei „Veranstaltung“ der Test-Titel stehen.
2. Zwei Testantworten abschicken.
3. Excel-Kopie herunterladen und in der Auswertung ablegen. Die Veranstaltung „Test“ muss mit zwei Rückmeldungen erscheinen.
4. In Forms unter **Antworten** › **…** › **Alle Antworten löschen** die Testantworten entfernen.

## Fehlersuche

| Beobachtung | Ursache und Lösung |
|---|---|
| „Im Link fehlt der Platzhalter“ | Beim Vorausfüllen nicht genau `VERANSTALTUNG` eingetragen, oder es wurde der normale statt des vorausgefüllten Links kopiert. Teil C wiederholen. |
| Im Formular steht bei „Veranstaltung“ nichts | „Vorab ausgefüllte Antworten aktivieren“ ist aus. Teil C Schritt 2. |
| Eine Skala-Frage erscheint in der Auswertung als Auswahlfrage | Die Antworten weichen von den fünf Skala-Antworten ab (Tippfehler, andere Reihenfolge spielt keine Rolle). In Forms korrigieren. |
| Eine Frage erscheint als Diagramm statt als Textliste (oder umgekehrt) | Fragetext wurde geändert, das Tool hat die Darstellung geraten. Unter der Karte auf **Als Textliste anzeigen** bzw. **Als Diagramm anzeigen** klicken. |
| Alle Antworten landen in einer Veranstaltung mit dem Dateinamen | Frage 1 heißt nicht `Veranstaltung`. |
