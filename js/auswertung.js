/* HeLP-Feedback (Forms-Variante) – Auswertung der Excel-Dateien aus Microsoft Forms.
   Die Dateien werden nur im Browser gelesen und nirgendwohin übertragen. */
(function () {
  const H = window.HELP;
  const { h, SKALA, KEINE_ANGABE, ARTEN, datumDe } = H;
  const app = document.getElementById("app");

  /* Spalten, die Forms selbst anlegt und die keine Fragen sind */
  const META = /^(id|startzeit|start time|fertigstellungszeit|completion time|e-?mail|name|zeitpunkt der letzten änderung|uhrzeit der letzten änderung|letzte änderung|last modified time|punkte gesamt|gesamtpunktzahl|total points|quizfeedback|quiz feedback|sprache|language)$/i;
  const META_PRAEFIX = /^(punkte|points|feedback) [–-] /i;
  const START = /^(startzeit|start time)$/i;
  const VERANSTALTUNG = /^veranstaltung/i;
  const SONSTIGES = /^sonstig/i;

  let datensaetze = [];      // {vid, art, veranstaltung, datum, werte: {schluessel: wert}}
  let fragenListe = [];      // {schluessel, typ, text, optionen, art:Set, sonstigesFuer}
  let auswahl = new Set();
  let beispiel = false;

  /* Gespeicherter Stand: je Formular die zuletzt geladene Tabelle (nur in diesem Browser) */
  const SPEICHER = "help-fb-auswertung-v1";
  let tabellen = {};         // schluessel -> {zeilen, datei, geladen, n}
  function standLaden() {
    try { const t = JSON.parse(localStorage.getItem(SPEICHER) || "null"); if (t && typeof t === "object") tabellen = t; } catch (e) { tabellen = {}; }
  }
  function standSichern() {
    try { localStorage.setItem(SPEICHER, JSON.stringify(tabellen)); return true; }
    catch (e) { H.toast("Der Stand konnte in diesem Browser nicht gespeichert werden. Die Auswertung funktioniert trotzdem."); return false; }
  }
  function standLoeschen() {
    try { localStorage.removeItem(SPEICHER); } catch (e) { /* egal */ }
    tabellen = {};
  }
  function artErmitteln(zeilen, datei) {
    const z = {};
    (zeilen[0] || []).forEach((k) => { const vf = vorlagenFrage(String(k || "").trim()); if (vf) z[vf.vorlage] = (z[vf.vorlage] || 0) + 1; });
    const a = Object.entries(z).sort((x, y) => y[1] - x[1])[0];
    return a ? a[0] : "datei:" + datei;
  }
  function allesAufbauen() {
    datensaetze = []; fragenListe = [];
    Object.values(tabellen).forEach((t) => tabelleUebernehmen(t.zeilen, t.datei));
    auswahl = new Set(veranstaltungen().map((v) => v.vid));
  }
  function zeitDe(iso) {
    const d = new Date(iso);
    return isNaN(d) ? "" : d.toLocaleDateString("de-DE") + ", " + d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) + " Uhr";
  }

  const norm = (s) => String(s == null ? "" : s).toLowerCase().replace(/[„“"'’‚‘]/g, "").replace(/\s+/g, " ").replace(/[.?!:\s]+$/, "").trim();

  /* Alle Fragen aus den Vorlagen, zum Wiedererkennen der Spalten */
  const VORLAGEN_FRAGEN = [];
  window.HELP_VORLAGEN.forEach((v) => v.fragen.forEach((f) => {
    if (f.typ !== "abschnitt") VORLAGEN_FRAGEN.push(Object.assign({ vorlage: v.vorlage }, f));
  }));
  const SKALA_TEXTE = new Map([...SKALA, KEINE_ANGABE].map((s) => [norm(s.t), s.w]));

  function vorlagenFrage(kopf) {
    const kandidaten = [kopf];
    // Likert-Spalten heißen "Titel.Aussage": Teile nach einem Punkt ohne Leerzeichen probieren
    for (let i = 0; i < kopf.length; i++) if (kopf[i] === "." && kopf[i + 1] && kopf[i + 1] !== " ") kandidaten.push(kopf.slice(i + 1));
    for (const k of kandidaten) {
      const n = norm(k);
      if (n.length < 4) continue;
      const treffer = VORLAGEN_FRAGEN.find((f) => {
        const t = norm(f.text);
        return t === n || (n.length >= 30 && (t.startsWith(n) || n.startsWith(t)));
      });
      if (treffer) return treffer;
    }
    return null;
  }

  /* ---------- Startansicht ---------- */
  function start() {
    if (!beispiel && !Object.keys(tabellen).length) standLaden();
    beispiel = false;
    if (Object.keys(tabellen).length) { allesAufbauen(); zeigen(); return; }
    app.innerHTML = "";
    app.appendChild(h("div", { class: "seite-kopf" }, h("div", null, [
      h("h1", { text: "Auswertung" }),
      h("p", { text: "Ergebnisse aus Microsoft Forms als Diagramme ansehen und als PDF-Bericht speichern." })
    ])));
    app.appendChild(h("div", { class: "karte", style: "margin-bottom:16px" }, [
      h("h2", { text: "So geht’s" }),
      h("ol", { class: "schritte" }, [
        h("li", null, ["In Forms das Formular öffnen › ", h("strong", { text: "Antworten" }), " › ", h("strong", { text: "In Excel öffnen" }), "."]),
        h("li", null, ["In Excel ", h("strong", { text: "Datei › Kopie herunterladen" }), " (oder in Teams bei der Datei ", h("strong", { text: "… › Herunterladen" }), ")."]),
        h("li", null, "Die Datei hier ablegen. Mehrere Dateien (z. B. Hospitation und Informationsvormittag) können Sie gleichzeitig ablegen. Die Auswertung merkt sich den Stand in diesem Browser.")
      ])
    ]));
    app.appendChild(ablage());
    app.appendChild(h("div", { style: "text-align:center;margin-top:16px" },
      h("button", { class: "knopf leise", text: "Beispieldaten ansehen", onclick: beispielLaden })));
  }

  function ablage() {
    const input = h("input", { type: "file", multiple: true, accept: ".xlsx,.csv", hidden: true,
      onchange: (e) => { dateienLaden([...e.target.files]); e.target.value = ""; } });
    const zone = h("div", { class: "ablage", role: "button", tabindex: "0",
      onclick: () => input.click(),
      onkeydown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.click(); } },
      ondragover: (e) => { e.preventDefault(); zone.classList.add("aktiv"); },
      ondragleave: () => zone.classList.remove("aktiv"),
      ondrop: (e) => { e.preventDefault(); zone.classList.remove("aktiv"); dateienLaden([...e.dataTransfer.files]); }
    }, [h("strong", { text: "Excel-Datei aus Forms hierher ziehen" }), h("div", { text: "oder klicken zum Auswählen (.xlsx)" }), input]);
    return zone;
  }

  /* ---------- Einlesen ---------- */
  async function dateienLaden(dateien) {
    beispiel = false;
    const fehler = [], neu = [];
    for (const d of dateien) {
      try {
        let zeilen;
        if (/\.csv$/i.test(d.name)) zeilen = csvLesen((await H.dateiLesen(d)).replace(/^\uFEFF/, ""));
        else zeilen = await window.XLSX_MINI.xlsxLesen(await d.arrayBuffer());
        const n = zeilen.slice(1).filter((z) => z.some((x) => String(x).trim() !== "")).length;
        if (!n) { fehler.push(`${d.name}: keine Antworten gefunden`); continue; }
        const key = artErmitteln(zeilen, d.name);
        // Die neue Datei ersetzt den bisherigen Stand dieses Formulars (sie enthält ohnehin alle Antworten)
        tabellen[key] = { zeilen, datei: d.name, geladen: new Date().toISOString(), n };
        neu.push(`${ARTEN[key] || d.name}: ${n} Antworten`);
      } catch (e) {
        fehler.push(`${d.name}: ${e.message || "konnte nicht gelesen werden"}`);
      }
    }
    if (fehler.length) H.toast(fehler.join(" · "));
    else if (neu.length) H.toast("Aktualisiert: " + neu.join(" · "));
    if (!Object.keys(tabellen).length) { start(); return; }
    standSichern();
    allesAufbauen();
    zeigen();
  }

  function csvLesen(text) {
    const kopf = text.slice(0, Math.max(0, text.indexOf("\n")) || text.length);
    const trenn = [",", ";", "\t"].sort((a, b) => kopf.split(b).length - kopf.split(a).length)[0];
    const zeilen = []; let zeile = [], feld = "", inQ = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (inQ) { if (c === '"') { if (text[i + 1] === '"') { feld += '"'; i++; } else inQ = false; } else feld += c; }
      else if (c === '"') inQ = true;
      else if (c === trenn) { zeile.push(feld); feld = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; zeile.push(feld); zeilen.push(zeile); zeile = []; feld = ""; }
      else feld += c;
    }
    if (feld || zeile.length) { zeile.push(feld); zeilen.push(zeile); }
    return zeilen;
  }

  function tabelleUebernehmen(zeilen, dateiname) {
    if (zeilen.length < 2) return 0;
    const kopf = zeilen[0].map((x) => String(x || "").trim());
    const daten = zeilen.slice(1).filter((z) => z.some((x) => String(x).trim() !== ""));
    const iStart = kopf.findIndex((k) => START.test(k));
    const iVer = kopf.findIndex((k) => VERANSTALTUNG.test(k));

    // Spalten einordnen
    const spalten = [];
    let letzteAuswahl = null;
    const zaehlArt = {};
    kopf.forEach((k, i) => {
      if (!k || i === iVer || META.test(k) || META_PRAEFIX.test(k)) return;
      const werte = daten.map((z) => z[i]).filter((w) => String(w).trim() !== "");
      if (SONSTIGES.test(k) && letzteAuswahl) { spalten.push({ i, sonstigesFuer: letzteAuswahl }); return; }
      const vf = vorlagenFrage(k);
      let s;
      if (vf) {
        s = { i, schluessel: vf.id, typ: vf.typ, text: vf.text, optionen: vf.optionen ? vf.optionen.slice() : null };
        zaehlArt[vf.vorlage] = (zaehlArt[vf.vorlage] || 0) + 1;
      } else {
        s = Object.assign({ i, schluessel: "k:" + norm(k), text: k, unbekannt: true }, typErkennen(werte));
      }
      spalten.push(s);
      if (s.typ === "einfach" || s.typ === "mehrfach") letzteAuswahl = s;
    });
    const art = Object.entries(zaehlArt).sort((a, b) => b[1] - a[1])[0];
    const artKey = art ? art[0] : "sonstige";

    // Fragenliste ergänzen
    spalten.forEach((s) => {
      if (s.sonstigesFuer) { s.schluessel = s.sonstigesFuer.schluessel + "__sonstiges"; return; }
      let f = fragenListe.find((x) => x.schluessel === s.schluessel);
      if (!f) { f = { schluessel: s.schluessel, typ: s.typ, text: s.text, optionen: s.optionen, unbekannt: !!s.unbekannt, arten: new Set() }; fragenListe.push(f); }
      f.arten.add(artKey);
      if (s.typ === "mehrfach" || s.typ === "einfach") s.frage = f;
    });

    // Datensätze
    let n = 0;
    daten.forEach((z) => {
      const roh = iVer >= 0 ? String(z[iVer] || "").trim() : "";
      const veranstaltung = roh || dateiname.replace(/\.(xlsx|csv)$/i, "");
      let datum = null;
      const m = /(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(veranstaltung);
      if (m) datum = `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
      else if (iStart >= 0) { const d = startDatum(z[iStart]); if (d) datum = d; }
      const werte = {};
      spalten.forEach((s) => {
        const w = z[s.i];
        if (w === undefined || String(w).trim() === "") return;
        const t = String(w).trim();
        if (s.sonstigesFuer) { werte[s.schluessel] = t; return; }
        if (s.typ === "skala") { const v = SKALA_TEXTE.get(norm(t)); if (v !== undefined) werte[s.schluessel] = v; }
        else if (s.typ === "mehrfach") werte[s.schluessel] = t.split(";").map((x) => x.trim()).filter(Boolean);
        else werte[s.schluessel] = t;
        if (s.unbekannt) werte["roh:" + s.schluessel] = t;
      });
      datensaetze.push({ vid: artKey + "|" + veranstaltung, art: artKey, veranstaltung, datum, werte });
      n++;
    });
    // Optionen unbekannter Auswahlfragen um tatsächlich gewählte Antworten ergänzen
    fragenListe.forEach((f) => {
      if (f.typ !== "einfach" && f.typ !== "mehrfach") return;
      const alle = new Set(f.optionen || []);
      datensaetze.forEach((d) => { const w = d.werte[f.schluessel]; (Array.isArray(w) ? w : w ? [w] : []).forEach((x) => alle.add(x)); });
      f.optionen = [...alle];
    });
    return n;
  }

  function startDatum(w) {
    if (typeof w === "number") { const d = window.XLSX_MINI.excelDatum(w); return d ? d.toISOString().slice(0, 10) : null; }
    const t = String(w);
    let m = /(\d{4})-(\d{2})-(\d{2})/.exec(t); if (m) return `${m[1]}-${m[2]}-${m[3]}`;
    m = /(\d{1,2})\.(\d{1,2})\.(\d{2,4})/.exec(t); if (m) return `${m[3].length === 2 ? "20" + m[3] : m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
    m = /(\d{1,2})\/(\d{1,2})\/(\d{2,4})/.exec(t); if (m) return `${m[3].length === 2 ? "20" + m[3] : m[3]}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}`;
    return null;
  }

  /* Fragenart für Spalten erkennen, die nicht aus den Vorlagen stammen */
  function typErkennen(werte) {
    if (!werte.length) return { typ: "freitext" };
    const texte = werte.map((w) => String(w).trim());
    if (texte.every((t) => SKALA_TEXTE.has(norm(t)))) return { typ: "skala" };
    if (texte.some((t) => /;\s*$/.test(t) || (t.includes(";") && t.length < 200))) return { typ: "mehrfach", optionen: [] };
    const verschieden = new Set(texte);
    const kurz = texte.every((t) => t.length <= 60);
    if (kurz && verschieden.size <= 8 && texte.length >= verschieden.size * 2) return { typ: "einfach", optionen: [] };
    return { typ: "freitext" };
  }

  /* ---------- Berechnung ---------- */
  function veranstaltungen() {
    const m = new Map();
    datensaetze.forEach((d) => {
      if (!m.has(d.vid)) m.set(d.vid, { vid: d.vid, art: d.art, titel: d.veranstaltung, datum: d.datum, n: 0 });
      const v = m.get(d.vid); v.n++;
      if (d.datum && (!v.datum || d.datum < v.datum)) v.datum = d.datum;
    });
    return [...m.values()].sort((a, b) => (b.datum || "").localeCompare(a.datum || ""));
  }

  function skalaWerte(f, rueck) {
    const z = { 4: 0, 3: 0, 2: 0, 1: 0, 0: 0 };
    rueck.forEach((a) => { const w = a.werte[f.schluessel]; if (typeof w === "number") z[w]++; });
    const n = z[4] + z[3] + z[2] + z[1];
    return { z, n, ka: z[0], zust: n ? (z[4] + z[3]) / n : null };
  }

  function auswahlWerte(f, rueck) {
    const zaehl = new Map((f.optionen || []).map((o) => [o, 0]));
    let n = 0; const sonst = [];
    rueck.forEach((a) => {
      const w = a.werte[f.schluessel];
      const s = a.werte[f.schluessel + "__sonstiges"];
      if (s) sonst.push(s);
      if (w === undefined || (Array.isArray(w) && !w.length)) return;
      n++;
      (Array.isArray(w) ? w : [w]).forEach((o) => zaehl.set(o, (zaehl.get(o) || 0) + 1));
    });
    return { zaehl, n, sonst };
  }

  const pz = (x) => (x == null ? "–" : Math.round(x * 100) + " %");

  /* ---------- Anzeige ---------- */
  function zeigen() {
    app.innerHTML = "";
    const alle = veranstaltungen();
    const ausgew = alle.filter((v) => auswahl.has(v.vid));
    const rueck = datensaetze.filter((d) => auswahl.has(d.vid));
    const arten = new Set(ausgew.map((v) => v.art));

    const titel = ausgew.length === 1 ? ausgew[0].titel : `${ausgew.length} Veranstaltungen`;
    const daten = ausgew.map((v) => v.datum).filter(Boolean).sort();
    const zeitraum = daten.length ? (daten[0] === daten[daten.length - 1] ? datumDe(daten[0]) : `${datumDe(daten[0])} – ${datumDe(daten[daten.length - 1])}`) : "";
    app.appendChild(h("div", { class: "druck-kopf" }, [
      h("div", null, [h("div", { style: "font-size:9pt;color:#666", text: "HeLP-Feedback · Auswertung" + (beispiel ? " · BEISPIELDATEN" : "") }), h("strong", { style: "font-size:15pt", text: titel }), h("div", { style: "font-size:9pt;color:#666", text: [zeitraum, `${rueck.length} Rückmeldungen`].filter(Boolean).join(" · ") })]),
      h("img", { src: "img/help-logo.png", alt: "HeLP" })
    ]));

    app.appendChild(h("div", { class: "seite-kopf nicht-drucken" }, [
      h("div", null, [h("h1", { text: "Auswertung" }), h("p", { text: beispiel ? "Erfundene Beispieldaten zur Ansicht." : `${datensaetze.length} Rückmeldungen aus ${alle.length} Veranstaltung(en) geladen.` })]),
      h("div", { class: "leiste" }, [
        beispiel
          ? h("button", { class: "knopf leise", text: "Beispieldaten schließen", onclick: () => { beispiel = false; datensaetze = []; fragenListe = []; start(); } })
          : null,
        h("button", { class: "knopf", text: "Tabelle für Excel", disabled: !rueck.length, onclick: () => csvExport(rueck) }),
        h("button", { class: "knopf primaer", text: "PDF-Bericht", disabled: !rueck.length, onclick: () => window.print() })
      ])
    ]));
    if (beispiel) app.appendChild(h("div", { class: "hinweis warnung", style: "margin-bottom:16px", text: "Beispieldaten: Alle Zahlen und Texte auf dieser Seite sind erfunden und dienen nur der Ansicht." }));

    // Gespeicherter Stand je Formular
    if (!beispiel) {
      const aktualisieren = ablage(); aktualisieren.style.padding = "14px";
      aktualisieren.querySelector("strong").textContent = "Neue Excel-Datei hierher ziehen";
      app.appendChild(h("section", { class: "karte nicht-drucken stand", style: "margin-bottom:16px" }, [
        h("div", { class: "stand-kopf" }, [
          h("h2", { text: "Gespeicherter Stand", style: "margin:0" }),
          h("button", { class: "knopf klein leise", text: "Stand löschen", onclick: async () => {
            if (!(await H.rueckfrage("Den gespeicherten Stand in diesem Browser löschen?\n\nDie Antworten in Forms bleiben erhalten. Sie können die Excel-Dateien jederzeit neu ablegen.", "Löschen", "pink"))) return;
            standLoeschen(); datensaetze = []; fragenListe = []; auswahl.clear(); start();
          } })
        ]),
        h("ul", { class: "stand-liste" }, Object.entries(tabellen).map(([k, t]) => h("li", null, [
          h("strong", { text: ARTEN[k] || t.datei }),
          h("span", { text: `${t.n} Antworten` }),
          h("span", { class: "stand-zeit", text: "geladen " + zeitDe(t.geladen) })
        ]))),
        h("p", { style: "font-size:.85rem;color:var(--ink-2);margin:10px 0", text: "Zum Aktualisieren nur die Excel-Datei des Formulars ablegen, das neue Antworten hat. Die anderen bleiben gespeichert. Der Stand gilt nur in diesem Browser." }),
        aktualisieren
      ]));
    }

    // Veranstaltungen wählen
    const vliste = h("div", { class: "vliste" });
    alle.forEach((v) => vliste.appendChild(h("label", null, [
      h("input", { type: "checkbox", checked: auswahl.has(v.vid), onchange: (e) => { e.target.checked ? auswahl.add(v.vid) : auswahl.delete(v.vid); zeigen(); } }),
      h("div", null, [h("div", { class: "vname", text: v.titel }), h("div", { class: "vmeta", text: [ARTEN[v.art] || "Veranstaltung", datumDe(v.datum)].filter(Boolean).join(" · ") })]),
      h("span", { class: "marke anzahl", text: String(v.n) })
    ])));
    const artenAlle = [...new Set(alle.map((v) => v.art))];
    app.appendChild(h("details", { class: "karte nicht-drucken", style: "margin-bottom:20px", open: alle.length > 1 }, [
      h("summary", { style: "cursor:pointer;font-weight:600", text: `Veranstaltungen (${ausgew.length} von ${alle.length} ausgewählt)` }),
      h("div", { style: "margin-top:12px", class: "raster" }, [
        alle.length > 1 ? h("div", { class: "leiste" }, [
          h("button", { class: "knopf klein", text: "Alle", onclick: () => { auswahl = new Set(alle.map((v) => v.vid)); zeigen(); } }),
          ...(artenAlle.length > 1 ? artenAlle.map((k) => h("button", { class: "knopf klein leise", text: "Nur " + (ARTEN[k] || k), onclick: () => { auswahl = new Set(alle.filter((v) => v.art === k).map((v) => v.vid)); zeigen(); } })) : [])
        ]) : null,
        vliste
      ])
    ]));

    if (!ausgew.length) { app.appendChild(h("div", { class: "karte leer", text: "Bitte wählen Sie mindestens eine Veranstaltung aus." })); return; }

    const fragen = fragenListe.filter((f) => [...f.arten].some((a) => arten.has(a)));
    const basis = (f) => rueck.filter((d) => f.arten.has(d.art));
    const skala = fragen.filter((f) => f.typ === "skala");
    const auswahlF = fragen.filter((f) => f.typ === "einfach" || f.typ === "mehrfach");
    const frei = fragen.filter((f) => f.typ === "freitext");

    const sum = skala.map((f) => skalaWerte(f, basis(f))).reduce((s, w) => ({ z: s.z + w.z[4] + w.z[3], n: s.n + w.n }), { z: 0, n: 0 });
    const empf = skala.find((f) => f.schluessel === "empfehlung");
    const kz = [[String(rueck.length), "Rückmeldungen"], [String(ausgew.length), ausgew.length === 1 ? "Veranstaltung" : "Veranstaltungen"], [sum.n ? pz(sum.z / sum.n) : "–", "Zustimmung über alle Aussagen"]];
    if (empf) kz.push([pz(skalaWerte(empf, basis(empf)).zust), "würden einen Besuch empfehlen"]);
    app.appendChild(h("div", { class: "kennzahlen" }, kz.map(([w, l]) => h("div", { class: "kennzahl" }, [h("div", { class: "wert", text: w }), h("div", { class: "label", text: l })]))));

    if (skala.length) {
      const karte = h("section", { class: "karte", style: "margin-bottom:16px" }, [
        h("h2", { text: "Aussagen" })
      ]);
      const raster = h("div", { class: "kreise" });
      skala.forEach((f) => raster.appendChild(skalaKreis(f, skalaWerte(f, basis(f)))));
      karte.appendChild(raster);
      karte.appendChild(skalaTabelle(skala, basis));
      app.appendChild(karte);
    }
    if (auswahlF.length) {
      app.appendChild(h("h2", { text: "Auswahlfragen", style: "margin:28px 0 12px" }));
      const raster = h("div", { class: "raster", style: "grid-template-columns:repeat(auto-fit,minmax(340px,1fr));align-items:start;margin-bottom:16px" });
      auswahlF.forEach((f) => raster.appendChild(auswahlKarte(f, auswahlWerte(f, basis(f)))));
      app.appendChild(raster);
    }
    if (frei.length) {
      app.appendChild(h("h2", { text: "Freitexte", style: "margin:28px 0 12px" }));
      const raster = h("div", { class: "raster" });
      frei.forEach((f) => raster.appendChild(freitextKarte(f, basis(f))));
      app.appendChild(raster);
    }
  }

  /* Ringdiagramm je Aussage: Anteile der vier Antworten, in der Mitte die Zustimmung */
  function skalaKreis(f, w) {
    const karte = h("div", { class: "kreis-karte ergebnis" });
    karte.appendChild(h("h3", null, [h("span", { text: f.text }), h("span", { class: "n", text: `n = ${w.n}` })]));
    if (!w.n) { karte.appendChild(h("div", { class: "leer", style: "padding:8px", text: "Keine Antworten." })); return karte; }
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 120 120");
    svg.setAttribute("class", "kreis");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", SKALA.map((s) => `${s.t}: ${w.z[s.w]}`).join(", ") + `. Zustimmung ${pz(w.zust)}`);
    const R = 50, r = 31, cx = 60, cy = 60;
    const punkt = (rad, winkel) => [cx + rad * Math.sin(winkel), cy - rad * Math.cos(winkel)];
    let start = 0;
    const teile = SKALA.filter((s) => w.z[s.w] > 0);
    teile.forEach((s) => {
      const anteil = w.z[s.w] / w.n;
      const pfad = document.createElementNS(NS, "path");
      if (teile.length === 1) {
        pfad.setAttribute("d", `M ${cx} ${cy - R} A ${R} ${R} 0 1 1 ${cx - 0.01} ${cy - R} L ${cx - 0.01} ${cy - r} A ${r} ${r} 0 1 0 ${cx} ${cy - r} Z`);
      } else {
        const ende = start + anteil * 2 * Math.PI;
        const gross = anteil > 0.5 ? 1 : 0;
        const [x1, y1] = punkt(R, start), [x2, y2] = punkt(R, ende), [x3, y3] = punkt(r, ende), [x4, y4] = punkt(r, start);
        pfad.setAttribute("d", `M ${x1} ${y1} A ${R} ${R} 0 ${gross} 1 ${x2} ${y2} L ${x3} ${y3} A ${r} ${r} 0 ${gross} 0 ${x4} ${y4} Z`);
        start = ende;
      }
      pfad.setAttribute("fill", `var(--s${s.w})`);
      pfad.setAttribute("stroke", "#fff");
      pfad.setAttribute("stroke-width", "2");
      tooltip(pfad, `${s.t}: ${w.z[s.w]} (${Math.round(anteil * 100)} %)`);
      svg.appendChild(pfad);
    });
    const t1 = document.createElementNS(NS, "text");
    t1.setAttribute("x", "60"); t1.setAttribute("y", "62"); t1.setAttribute("class", "kreis-wert");
    t1.textContent = pz(w.zust);
    const t2 = document.createElementNS(NS, "text");
    t2.setAttribute("x", "60"); t2.setAttribute("y", "76"); t2.setAttribute("class", "kreis-label");
    t2.textContent = "Zustimmung";
    svg.append(t1, t2);
    const liste = h("ul", { class: "kreis-liste" }, SKALA.map((s) => h("li", null, [
      h("i", { style: `background:var(--s${s.w})` }),
      h("span", { text: s.t }),
      h("strong", { text: `${Math.round((w.z[s.w] / w.n) * 100)} %` }),
      h("small", { text: `(${w.z[s.w]})` })
    ])));
    karte.appendChild(h("div", { class: "kreis-inhalt" }, [svg, liste]));
    if (w.ka) karte.appendChild(h("div", { class: "kreis-ka", text: `Zusätzlich ${w.ka}× „kann ich nicht beurteilen“ (nicht im Diagramm)` }));
    return karte;
  }

  function skalaTabelle(skala, basis) {
    const kopf = h("tr", null, [h("th", { text: "Aussage" }), ...SKALA.map((s) => h("th", { text: s.t })), h("th", { text: "k. A." }), h("th", { text: "Zustimmung" })]);
    const zeilen = skala.map((f) => { const w = skalaWerte(f, basis(f)); return h("tr", null, [h("td", { text: f.text }), ...SKALA.map((s) => h("td", { text: String(w.z[s.w]) })), h("td", { text: String(w.ka) }), h("td", { text: pz(w.zust) })]); });
    return h("details", { class: "tabelle-auf" }, [h("summary", { text: "Als Tabelle anzeigen" }), h("div", { style: "overflow-x:auto" }, h("table", { class: "tabelle" }, [h("thead", null, kopf), h("tbody", null, zeilen)]))]);
  }

  function auswahlKarte(f, w) {
    const karte = h("section", { class: "karte ergebnis" });
    karte.appendChild(h("h3", null, [h("span", { text: f.text }), h("span", { class: "n", text: `n = ${w.n}` })]));
    karte.appendChild(h("p", { style: "font-size:.85rem;color:var(--ink-2);margin:-4px 0 12px", text: f.typ === "mehrfach" ? "Mehrfachnennung möglich. Prozent bezogen auf alle, die die Frage beantwortet haben." : "Eine Antwort möglich." }));
    if (!w.n) { karte.appendChild(h("div", { class: "leer", style: "padding:8px", text: "Keine Antworten." })); return karte; }
    const max = Math.max(1, ...w.zaehl.values());
    const balken = h("div", { class: "balken" });
    const eintraege = [...w.zaehl.entries()];
    if (f.typ === "mehrfach") eintraege.sort((a, b) => b[1] - a[1]);
    eintraege.forEach(([o, z]) => {
      const fuell = h("div", { class: "fuellung", style: `width:${(z / max) * 75}%` });
      tooltip(fuell, `${o}: ${z} (${Math.round((z / w.n) * 100)} %)`);
      balken.append(h("div", { text: o }), h("div", { class: "spur" }, [z ? fuell : null, h("span", { class: "zahl", text: `${z} · ${Math.round((z / w.n) * 100)} %` })]));
    });
    karte.appendChild(balken);
    if (w.sonst.length) {
      karte.appendChild(h("div", { style: "font-size:.85rem;font-weight:600;margin:14px 0 6px", text: "Angaben zu „Sonstiges“" }));
      karte.appendChild(h("ul", { class: "texte" }, w.sonst.map((t) => h("li", { text: t }))));
    }
    const u = umschalter(f); if (u) karte.appendChild(u);
    return karte;
  }

  /* Bei Fragen, die nicht aus den Vorlagen stammen, kann die Darstellung umgeschaltet werden */
  function umschalter(f) {
    if (!f.unbekannt) return null;
    const ziel = f.typ === "freitext" ? "einfach" : "freitext";
    return h("button", { class: "knopf klein leise nicht-drucken", style: "margin-top:10px", text: ziel === "freitext" ? "Als Textliste anzeigen" : "Als Diagramm anzeigen", onclick: () => {
      f.typ = ziel;
      datensaetze.forEach((d) => {
        const roh = d.werte["roh:" + f.schluessel];
        if (roh === undefined) return;
        d.werte[f.schluessel] = roh;
      });
      if (ziel === "einfach") { const o = new Set(); datensaetze.forEach((d) => { const w = d.werte[f.schluessel]; if (w) o.add(w); }); f.optionen = [...o]; }
      zeigen();
    } });
  }

  function freitextKarte(f, rueck) {
    const texte = rueck.map((a) => a.werte[f.schluessel]).filter((t) => typeof t === "string" && t.trim());
    const karte = h("section", { class: "karte ergebnis" });
    karte.appendChild(h("h3", null, [h("span", { text: f.text }), h("span", { class: "n", text: `${texte.length} Antworten` })]));
    if (!texte.length) { karte.appendChild(h("div", { class: "leer", style: "padding:8px", text: "Keine Antworten." })); const u0 = umschalter(f); if (u0) karte.appendChild(u0); return karte; }
    const GRENZE = 6;
    const liste = h("ul", { class: "texte" }, texte.map((t, i) => h("li", { class: i >= GRENZE ? "zu" : null, text: t.trim() })));
    karte.appendChild(liste);
    if (texte.length > GRENZE) {
      const k = h("button", { class: "knopf klein leise mehr nicht-drucken", text: `Alle ${texte.length} anzeigen`, onclick: () => { liste.querySelectorAll(".zu").forEach((li) => li.classList.remove("zu")); k.remove(); } });
      karte.appendChild(k);
    }
    const u = umschalter(f); if (u) karte.appendChild(u);
    return karte;
  }

  let tipEl;
  function tooltip(el, text) {
    el.addEventListener("mouseenter", () => { if (!tipEl) { tipEl = h("div", { class: "tip", role: "tooltip" }); document.body.appendChild(tipEl); } tipEl.textContent = text; tipEl.hidden = false; });
    el.addEventListener("mousemove", (e) => { if (tipEl) { tipEl.style.left = e.clientX + 12 + "px"; tipEl.style.top = e.clientY - 34 + "px"; } });
    el.addEventListener("mouseleave", () => { if (tipEl) tipEl.hidden = true; });
  }

  function csvExport(rueck) {
    const arten = new Set(rueck.map((d) => d.art));
    const fragen = fragenListe.filter((f) => [...f.arten].some((a) => arten.has(a)));
    const skalaText = (w) => w === 0 ? KEINE_ANGABE.t : (SKALA.find((s) => s.w === w) || {}).t || "";
    const zelle = (v) => { const s = String(v == null ? "" : v); return /[";\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const spalten = [];
    fragen.forEach((f) => { spalten.push(f); if (rueck.some((d) => d.werte[f.schluessel + "__sonstiges"])) spalten.push({ sonst: f }); });
    const kopf = ["Veranstaltung", "Art", "Datum", ...spalten.map((s) => s.sonst ? s.sonst.text + " (Sonstiges)" : s.text)];
    const zeilen = rueck.map((d) => [d.veranstaltung, ARTEN[d.art] || "", datumDe(d.datum), ...spalten.map((s) => {
      if (s.sonst) return d.werte[s.sonst.schluessel + "__sonstiges"] || "";
      const w = d.werte[s.schluessel];
      if (w === undefined) return "";
      if (s.typ === "skala") return skalaText(w);
      return Array.isArray(w) ? w.join("; ") : w;
    })]);
    const csv = "\uFEFF" + [kopf, ...zeilen].map((z) => z.map(zelle).join(";")).join("\r\n");
    H.herunterladen(`help-feedback-auswertung-${new Date().toISOString().slice(0, 10)}.csv`, csv, "text/csv;charset=utf-8");
  }

  /* ---------- Beispieldaten ---------- */
  function beispielLaden() {
    datensaetze = []; fragenListe = [];
    const zz = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const texte = {
      ueberrascht: ["Wie ruhig und konzentriert die Lernenden selbstständig gearbeitet haben.", "Dass die Lehrkraft kaum vorne stand.", "Die Klarheit der HeLP-Pläne."],
      gefehlt: ["Ein Blick in die Leistungsfeststellung.", "Mehr Zeit für Fragen an die Lernenden."],
      hilfe: ["Vorlagen für HeLP-Pläne.", "Ein Folgetermin mit unserem Kollegium."]
    };
    const skalaZufall = (bias) => { const r = zz(); if (r < 0.05) return 0; const x = r + bias; return x > 0.75 ? 4 : x > 0.42 ? 3 : x > 0.2 ? 2 : 1; };
    [["hospitation", "12.11.2026 · Hospitation IGS Musterstadt (Beispiel)", 9], ["hospitation", "03.12.2026 · Hospitation BBS Beispielstadt (Beispiel)", 7], ["infovormittag", "10.12.2026 · Informationsvormittag (Beispiel)", 16]].forEach(([vk, titel, n]) => {
      const b = H.vorlageNachSchluessel(vk);
      b.fragen.forEach((f) => {
        if (f.typ === "abschnitt") return;
        let q = fragenListe.find((x) => x.schluessel === f.id);
        if (!q) { q = { schluessel: f.id, typ: f.typ, text: f.text, optionen: f.optionen ? f.optionen.concat(f.sonstiges ? ["Sonstiges"] : []) : null, arten: new Set() }; fragenListe.push(q); }
        q.arten.add(vk);
      });
      const m = /(\d{2})\.(\d{2})\.(\d{4})/.exec(titel);
      for (let i = 0; i < n; i++) {
        const w = {};
        b.fragen.forEach((f) => {
          if (f.bedingung && w[f.bedingung.frage] !== f.bedingung.wert) return;
          if (f.typ === "skala") w[f.id] = skalaZufall(f.id === "ho_besprechung" ? -0.15 : 0.12);
          else if (f.typ === "einfach") { if (zz() < 0.9 || f.pflicht) w[f.id] = f.optionen[Math.floor(zz() * zz() * f.optionen.length)]; }
          else if (f.typ === "mehrfach") { const a = f.optionen.filter(() => zz() < 0.35); if (a.length) w[f.id] = a; }
          else if (f.typ === "freitext" && zz() < 0.45 && texte[f.id]) w[f.id] = texte[f.id][Math.floor(zz() * texte[f.id].length)];
        });
        datensaetze.push({ vid: vk + "|" + titel, art: vk, veranstaltung: titel, datum: `${m[3]}-${m[2]}-${m[1]}`, werte: w });
      }
    });
    beispiel = true;
    auswahl = new Set(veranstaltungen().map((v) => v.vid));
    zeigen();
  }

  start();
})();
