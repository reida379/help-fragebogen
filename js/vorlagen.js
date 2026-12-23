/*
 * Mitgelieferte Fragebogen-Vorlagen.
 * Gleiche Fragen haben in allen Vorlagen dieselbe ID (z. B. "material", "transfer").
 * So lassen sie sich in der Auswertung über mehrere Veranstaltungen hinweg zusammenfassen.
 * Eigene Vorlagen erstellt das Team im Editor und legt sie als Datei im Teams-Ordner "Vorlagen" ab.
 */
(function () {
  const ROLLE = {
    id: "rolle", typ: "einfach", text: "Ihre Rolle",
    optionen: ["Lehrkraft", "Schulleitung", "Studienseminar", "Sonstige"]
  };
  const SCHULFORM = {
    id: "schulform", typ: "mehrfach", text: "In welchen Schulformen unterrichten Sie?",
    optionen: ["BVJ", "BF 1", "BF 2", "HBF", "BGY", "Berufsschule", "Fachschule", "BOS", "sonstige"]
  };
  const MATERIAL = {
    id: "material", typ: "skala",
    text: "Das gezeigte Material (z. B. HeLP-Pläne, Arbeitsmaterialien) war für mich hilfreich."
  };
  const TRANSFER = {
    id: "transfer", typ: "skala",
    text: "Ich sehe konkrete Möglichkeiten, Elemente von HeLP an meine Schule zu übertragen."
  };
  const EMPFEHLUNG = {
    id: "empfehlung", typ: "skala", text: "Ich würde Kolleg:innen einen Besuch empfehlen."
  };
  const HO_PLAN = {
    id: "ho_plan", typ: "skala",
    text: "Ich konnte nachvollziehen, wie die Lernenden mit dem HeLP-Plan arbeiten."
  };
  const HO_ROLLE = {
    id: "ho_rolle", typ: "skala",
    text: "Die Rolle der Lehrkraft im Unterricht war für mich erkennbar."
  };
  const FREITEXT_EXTERN = [
    { id: "ueberrascht", typ: "freitext", text: "Welche Beobachtung hat Sie am meisten überrascht?" },
    { id: "gefehlt", typ: "freitext", text: "Was hätten Sie gern noch gesehen oder gefragt?" },
    { id: "hilfe", typ: "freitext", text: "Was würde Ihnen bei der Umsetzung an Ihrer Schule helfen?" }
  ];
  const EXTERN_EINLEITUNG =
    "Vielen Dank für Ihren Besuch an der BBS II Kaiserslautern. Ihre Rückmeldung hilft uns, " +
    "Besuche zu HeLP gezielt weiterzuentwickeln. Das Ausfüllen dauert etwa 3 Minuten und ist anonym.";
  const ABSCHLUSS = "Vielen Dank für Ihre Rückmeldung!";

  const copy = (o) => JSON.parse(JSON.stringify(o));

  window.HELP_VORLAGEN = [
    {
      format: "help-feedback/1",
      art: "vorlage",
      vorlage: "fortbildung",
      name: "Interne Fortbildung zu HeLP",
      titel: "Rückmeldung zur Fortbildung",
      einleitung:
        "Vielen Dank, dass Sie an der Fortbildung teilgenommen haben. Ihre Rückmeldung hilft dem " +
        "HeLP-Team, die nächsten Fortbildungen gezielt weiterzuentwickeln. Das Ausfüllen dauert " +
        "etwa 3 Minuten und ist anonym.",
      abschluss: ABSCHLUSS,
      fragen: [
        { id: "abs_einschaetzung", typ: "abschnitt", text: "Ihre Einschätzung" },
        { id: "fb_ziele", typ: "skala", text: "Die Ziele der Fortbildung waren mir von Beginn an klar." },
        { id: "fb_passung", typ: "skala", text: "Die Inhalte passen zu meinen Bildungsgängen und Klassen." },
        { id: "fb_umsetzung", typ: "skala", text: "Ich kann in den nächsten acht Wochen mindestens ein HeLP-Element in meinem Unterricht umsetzen." },
        { id: "fb_wissen", typ: "skala", text: "Ich weiß, wo ich Material und Unterstützung für HeLP finde." },
        { id: "fb_zeit", typ: "skala", text: "Input und eigene Arbeitszeit standen in einem guten Verhältnis." },
        copy(MATERIAL),
        { id: "abs_unterstuetzung", typ: "abschnitt", text: "Ihr nächster Schritt" },
        {
          id: "fb_sicherheit", typ: "einfach",
          text: "Wie sicher fühlen Sie sich, einen eigenen HeLP-Plan zu erstellen?",
          optionen: ["Ich kann sofort starten.", "Mit etwas Unterstützung.", "Ich brauche noch viel Unterstützung.", "Das kann ich mir noch nicht vorstellen."]
        },
        {
          id: "fb_wunsch", typ: "mehrfach", sonstiges: true,
          text: "Welche Unterstützung wünschen Sie sich als Nächstes?",
          optionen: ["Vorlagen und Material", "Hospitation bei Kolleg:innen", "Teamzeit im Bildungsgang", "Beratung durch das HeLP-Team", "Vertiefungsfortbildung"]
        },
        { id: "abs_anmerkungen", typ: "abschnitt", text: "Ihre Anmerkungen" },
        { id: "fb_erstes", typ: "freitext", text: "Was setzen Sie als Erstes um, und in welcher Klasse?" },
        { id: "fb_unklar", typ: "freitext", text: "Was war unklar oder hat Ihnen gefehlt?" },
        { id: "fb_huerde", typ: "freitext", text: "Welche Hürde sehen Sie für die Umsetzung in Ihrem Bildungsgang?" }
      ]
    },
    {
      format: "help-feedback/1",
      art: "vorlage",
      vorlage: "hospitation",
      name: "Extern: Hospitation im Unterricht",
      titel: "Rückmeldung zur Hospitation",
      einleitung: EXTERN_EINLEITUNG,
      abschluss: ABSCHLUSS,
      fragen: [
        { id: "abs_person", typ: "abschnitt", text: "Zu Ihrer Person (freiwillig)" },
        copy(ROLLE),
        copy(SCHULFORM),
        { id: "abs_einschaetzung", typ: "abschnitt", text: "Ihre Einschätzung" },
        copy(HO_PLAN),
        copy(HO_ROLLE),
        { id: "ho_besprechung", typ: "skala", text: "Vor- und Nachbesprechung haben meine Fragen geklärt." },
        {
          id: "phasen", typ: "skala",
          text: "Mir ist klar geworden, wie die Phasen Einführung, Erarbeitung, Konsolidierung und Leistungsfeststellung in HeLP aufeinander aufbauen."
        },
        copy(MATERIAL),
        copy(TRANSFER),
        copy(EMPFEHLUNG),
        { id: "abs_uebertragung", typ: "abschnitt", text: "Übertragung" },
        {
          id: "elemente", typ: "mehrfach", sonstiges: true,
          text: "Welche Elemente möchten Sie übernehmen?",
          optionen: ["Lernpläne", "Lernaufgaben mit Vertiefungen", "Raumkonzept", "Lehrkraft als Lernbegleitung", "Bewertungskonzept"]
        },
        { id: "abs_anmerkungen", typ: "abschnitt", text: "Ihre Anmerkungen" },
        ...copy(FREITEXT_EXTERN)
      ]
    },
    {
      format: "help-feedback/1",
      art: "vorlage",
      vorlage: "infovormittag",
      name: "Extern: Informationsvormittag",
      titel: "Rückmeldung zum Informationsvormittag",
      einleitung: EXTERN_EINLEITUNG,
      abschluss: ABSCHLUSS,
      fragen: [
        { id: "abs_person", typ: "abschnitt", text: "Zu Ihrer Person (freiwillig)" },
        copy(ROLLE),
        copy(SCHULFORM),
        { id: "abs_einschaetzung", typ: "abschnitt", text: "Ihre Einschätzung" },
        { id: "iv_einfuehrung", typ: "skala", text: "Die Einführung hat mir einen klaren Überblick über HeLP gegeben." },
        { id: "iv_raeume", typ: "skala", text: "Ich habe verstanden, wie die Räumlichkeiten das selbstgesteuerte Lernen unterstützen." },
        { id: "iv_verhaeltnis", typ: "skala", text: "Einführung, Besichtigung und Austausch standen in einem guten Verhältnis." },
        { id: "iv_fragen", typ: "skala", text: "Meine Fragen wurden beantwortet." },
        copy(MATERIAL),
        copy(TRANSFER),
        copy(EMPFEHLUNG),
        { id: "abs_besuch", typ: "abschnitt", text: "Unterrichtsbesuch" },
        { id: "besuch", typ: "einfach", pflicht: true, text: "Haben Sie am Unterrichtsbesuch teilgenommen?", optionen: ["ja", "nein"] },
        Object.assign(copy(HO_PLAN), { bedingung: { frage: "besuch", wert: "ja" } }),
        Object.assign(copy(HO_ROLLE), { bedingung: { frage: "besuch", wert: "ja" } }),
        { id: "abs_wertvoll", typ: "abschnitt", text: "Rückblick" },
        {
          id: "iv_wertvoll", typ: "einfach", text: "Welcher Teil war für Sie am wertvollsten?",
          optionen: ["Einführung", "Räumlichkeiten", "Unterrichtsbesuch", "Austausch"]
        },
        { id: "abs_anmerkungen", typ: "abschnitt", text: "Ihre Anmerkungen" },
        ...copy(FREITEXT_EXTERN)
      ]
    }
  ];
})();
