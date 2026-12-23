/* HeLP-Feedback – gemeinsame Funktionen */
(function () {
  const CFG = window.HELP_CONFIG || {};

  const SKALA = [
    { w: 4, t: "trifft zu" },
    { w: 3, t: "trifft eher zu" },
    { w: 2, t: "trifft eher nicht zu" },
    { w: 1, t: "trifft nicht zu" }
  ];
  const KEINE_ANGABE = { w: 0, t: "kann ich nicht beurteilen" };

  const TYPEN = {
    skala: "Skala (trifft zu … trifft nicht zu)",
    einfach: "Auswahl (eine Antwort)",
    mehrfach: "Auswahl (mehrere Antworten)",
    freitext: "Freitext",
    abschnitt: "Zwischenüberschrift"
  };
  const ARTEN = {
    fortbildung: "Interne Fortbildung",
    hospitation: "Hospitation",
    infovormittag: "Informationsvormittag",
    sonstige: "Sonstige Veranstaltung"
  };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  /* Element bauen: h("div", {class: "x", onclick: fn}, [kinder]) */
  function h(tag, attrs, kinder) {
    const e = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v == null || v === false) continue;
        if (k.startsWith("on") && typeof v === "function") e.addEventListener(k.slice(2), v);
        else if (k === "html") e.innerHTML = v;
        else if (k === "text") e.textContent = v;
        else if (k === "value") e.value = v;
        else if (k in e && typeof v !== "string") e[k] = v;
        else e.setAttribute(k, v === true ? "" : v);
      }
    }
    (Array.isArray(kinder) ? kinder : kinder == null ? [] : [kinder]).forEach((c) => {
      if (c == null || c === false) return;
      e.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return e;
  }

  function zufall(n) {
    const z = "abcdefghjkmnpqrstuvwxyz23456789";
    let s = "";
    const a = new Uint32Array(n);
    (window.crypto || window.msCrypto).getRandomValues(a);
    for (let i = 0; i < n; i++) s += z[a[i] % z.length];
    return s;
  }

  const KUERZEL = { fortbildung: "fb", hospitation: "hosp", infovormittag: "info", sonstige: "va" };
  function neueVeranstaltungsId(vorlage, datum) {
    const k = KUERZEL[vorlage] || "va";
    const d = (datum || new Date().toISOString().slice(0, 10)).replace(/[^0-9-]/g, "");
    return `${k}-${d}-${zufall(4)}`;
  }
  function neueFrageId() { return "f_" + zufall(6); }
  function gueltigeId(id) { return typeof id === "string" && /^[a-z0-9][a-z0-9-]{2,60}$/.test(id); }

  function datumDe(iso) {
    if (!iso) return "";
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
    return m ? `${m[3]}.${m[2]}.${m[1]}` : iso;
  }

  function jsonLesen(text) {
    return JSON.parse(String(text).replace(/^\uFEFF/, ""));
  }

  /* Prüft eine Fragebogen-Datei grob auf Gültigkeit. Gibt eine Fehlermeldung oder null zurück. */
  function bogenPruefen(b) {
    if (!b || typeof b !== "object") return "Die Datei enthält keinen Fragebogen.";
    if (b.format !== "help-feedback/1") return "Die Datei ist kein HeLP-Feedback-Fragebogen.";
    if (!Array.isArray(b.fragen)) return "Im Fragebogen fehlen die Fragen.";
    const ids = new Set();
    for (const f of b.fragen) {
      if (!f || !f.id || !TYPEN[f.typ]) return "Eine Frage hat ein ungültiges Format.";
      if (ids.has(f.id)) return `Die Frage-ID „${f.id}“ kommt doppelt vor.`;
      ids.add(f.id);
    }
    if (b.art === "veranstaltung" && !gueltigeId(b.veranstaltung && b.veranstaltung.id))
      return "Die Veranstaltung hat keine gültige ID.";
    return null;
  }

  /* Ist eine Frage bei den aktuellen Antworten sichtbar? */
  function sichtbar(frage, antworten) {
    const b = frage.bedingung;
    if (!b || !b.frage) return true;
    const a = antworten[b.frage];
    return Array.isArray(a) ? a.includes(b.wert) : a === b.wert;
  }

  function teilnahmeLink(id) {
    const basis = location.href.replace(/[?#].*$/, "").replace(/[^/]*$/, "");
    return `${basis}?v=${encodeURIComponent(id)}`;
  }

  /* Fragebogen über den Flow laden. Ergebnis: {status: "aktiv"|"beendet"|"fehlt", bogen} */
  async function bogenLaden(id) {
    if (!CFG.flowLaden) throw new Error("ohne-flow");
    const url = CFG.flowLaden + (CFG.flowLaden.includes("?") ? "&" : "?") + "id=" + encodeURIComponent(id);
    const r = await fetch(url, { method: "GET", cache: "no-store" });
    if (r.status === 404 || r.status === 400) return { status: "fehlt" };
    const text = await r.text();
    if (r.status !== 200 && r.status !== 410) throw new Error("HTTP " + r.status);
    let bogen = jsonLesen(text);
    // Falls Power Automate die Datei als Binärobjekt ({"$content": "<base64>"}) liefert
    if (bogen && typeof bogen["$content"] === "string") {
      const bytes = Uint8Array.from(atob(bogen["$content"]), (c) => c.charCodeAt(0));
      bogen = jsonLesen(new TextDecoder("utf-8").decode(bytes));
    }
    return { status: r.status === 410 ? "beendet" : "aktiv", bogen };
  }

  /* Antwort über den Flow speichern */
  async function antwortSenden(daten) {
    if (!CFG.flowSpeichern) throw new Error("ohne-flow");
    const body = new URLSearchParams({ daten: JSON.stringify(daten) });
    const r = await fetch(CFG.flowSpeichern, { method: "POST", body });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return true;
  }

  function herunterladen(dateiname, inhalt, typ) {
    const blob = inhalt instanceof Blob ? inhalt : new Blob([inhalt], { type: typ || "application/json;charset=utf-8" });
    const a = h("a", { href: URL.createObjectURL(blob), download: dateiname });
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  function dateiLesen(datei) {
    return new Promise((ok, fehler) => {
      const r = new FileReader();
      r.onload = () => ok(r.result);
      r.onerror = () => fehler(r.error);
      r.readAsText(datei, "utf-8");
    });
  }

  const speicher = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* egal */ } }
  };

  let toastTimer;
  function toast(text) {
    let t = document.querySelector(".toast");
    if (!t) { t = h("div", { class: "toast", role: "status" }); document.body.appendChild(t); }
    t.textContent = text;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 3200);
  }

  function qrSvg(text) {
    const qr = window.qrcode(0, "M");
    qr.addData(text);
    qr.make();
    return qr.createSvgTag({ cellSize: 8, margin: 32, scalable: true, alt: "QR-Code zum Fragebogen" });
  }

  /* Rückfrage als Dialog in der Seite (statt confirm). Ergebnis: Promise<boolean> */
  function rueckfrage(text, jaText, jaKlasse) {
    return new Promise((ok) => {
      const d = h("dialog", { style: "max-width:460px" });
      const fertig = (w) => { d.close(); d.remove(); ok(w); };
      d.appendChild(h("div", { style: "padding:22px 22px 18px;background:#fff" }, [
        ...String(text).split("\n\n").map((t) => h("p", { text: t })),
        h("div", { class: "leiste", style: "justify-content:flex-end;margin-top:16px" }, [
          h("button", { class: "knopf leise", type: "button", text: "Abbrechen", onclick: () => fertig(false) }),
          h("button", { class: "knopf " + (jaKlasse || "primaer"), type: "button", text: jaText || "OK", onclick: () => fertig(true) })
        ])
      ]));
      d.addEventListener("cancel", (e) => { e.preventDefault(); fertig(false); });
      document.body.appendChild(d);
      d.showModal();
    });
  }

  function vorlageNachSchluessel(k) {
    return (window.HELP_VORLAGEN || []).find((v) => v.vorlage === k);
  }

  window.HELP = {
    CFG, SKALA, KEINE_ANGABE, TYPEN, ARTEN,
    esc, h, zufall, neueVeranstaltungsId, neueFrageId, gueltigeId, datumDe, jsonLesen,
    bogenPruefen, sichtbar, teilnahmeLink, bogenLaden, antwortSenden, herunterladen, dateiLesen,
    speicher, toast, qrSvg, vorlageNachSchluessel, rueckfrage
  };
})();
