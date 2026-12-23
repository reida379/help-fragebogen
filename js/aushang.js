/* HeLP-Feedback (Forms-Variante) – Link, QR-Code und Aushang je Veranstaltung */
(function () {
  const H = window.HELP;
  const { h, ARTEN } = H;
  const CFG = H.CFG;
  const PLATZ = CFG.platzhalter || "VERANSTALTUNG";
  const KEYS = ["fortbildung", "hospitation", "infovormittag"];
  const app = document.getElementById("app");
  const heute = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

  const zustand = { art: H.speicher.get("help-fb-art") || "hospitation", titel: "", datum: heute() };
  if (!KEYS.includes(zustand.art)) zustand.art = "hospitation";

  function basisLink(art) {
    return ((CFG.formsLinks && CFG.formsLinks[art]) || H.speicher.get("help-fb-link-" + art) || "").trim();
  }
  function linkPruefen(l) {
    if (!l) return "fehlt";
    // Forms-Adressen: forms.office.com, forms.microsoft.com, forms.cloud.microsoft (auch mit Länderkürzel davor)
    if (!/^https:\/\/([a-z0-9-]+\.)?forms\.(office\.com|microsoft\.com|cloud\.microsoft)\//i.test(l)) return "Das ist kein Link zu Microsoft Forms.";
    if (!l.includes(PLATZ)) return `Im Link fehlt der Platzhalter ${PLATZ}. Bitte den vorausgefüllten Link neu erzeugen und dabei ins Feld „Veranstaltung“ genau ${PLATZ} schreiben.`;
    return null;
  }
  function wert() {
    const t = zustand.titel.replace(/["\\]/g, "").trim();
    return [H.datumDe(zustand.datum), t].filter(Boolean).join(" · ");
  }
  function fertigerLink() {
    const b = basisLink(zustand.art);
    if (linkPruefen(b)) return null;
    return b.split(PLATZ).join(encodeURIComponent(wert()));
  }

  let ausgabe;
  function aufbauen() {
    app.innerHTML = "";
    app.appendChild(h("div", { class: "seite-kopf" }, h("div", null, [
      h("h1", { text: "QR-Code & Aushang" }),
      h("p", { text: "Für jede Veranstaltung einen eigenen Link erzeugen. Der Name der Veranstaltung steht dann schon im Formular und erscheint später in der Auswertung." })
    ])));

    const artWahl = h("div", { class: "typwahl" }, KEYS.map((k) => h("button", {
      type: "button", "aria-pressed": String(zustand.art === k), text: ARTEN[k],
      onclick: () => { zustand.art = k; H.speicher.set("help-fb-art", k); aufbauen(); }
    })));
    const titel = h("input", { class: "eingabe", id: "titel", value: zustand.titel, maxlength: "80", placeholder: "z. B. Hospitation IGS Musterstadt", oninput: (e) => { zustand.titel = e.target.value; ausgabeZeichnen(); } });
    const datum = h("input", { class: "eingabe", id: "datum", type: "date", value: zustand.datum, onchange: (e) => { zustand.datum = e.target.value; ausgabeZeichnen(); } });

    const fehler = linkPruefen(basisLink(zustand.art));
    const ausConfig = !!(CFG.formsLinks && CFG.formsLinks[zustand.art]);
    const linkFeld = h("textarea", { class: "textfeld", rows: "3", style: "min-height:70px;font-size:.85rem", placeholder: "https://forms.office.com/Pages/ResponsePage.aspx?id=…&r…=VERANSTALTUNG", value: ausConfig ? "" : H.speicher.get("help-fb-link-" + zustand.art) || "" });
    const linkKarte = ausConfig ? null : h("section", { class: "karte" }, [
      h("h2", { text: fehler ? `Formular „${ARTEN[zustand.art]}“ verbinden` : `Formular „${ARTEN[zustand.art]}“` }),
      fehler === "fehlt"
        ? h("p", { style: "color:var(--ink-2)", text: "Einmalig nötig: den vorausgefüllten Link aus Forms hier einfügen. Er wird in diesem Browser gemerkt. Dauerhaft für alle trägt man ihn in config.js ein." })
        : h("p", { class: fehler ? "hinweis fehler" : "hinweis", text: fehler || "Verbunden. Der Link ist in diesem Browser gespeichert." }),
      (function () {
        const inhalt = [
      h("ol", { class: "schritte", style: "margin-bottom:12px" }, [
            h("li", null, ["In Forms oben rechts ", h("strong", { text: "…" }), " › ", h("strong", { text: "Vorab ausgefüllten Link abrufen" }), "."]),
            h("li", null, ["Ins Feld ", h("strong", { text: "Veranstaltung" }), " genau ", h("code", { text: PLATZ }), " schreiben, sonst nichts ausfüllen."]),
            h("li", null, [h("strong", { text: "Link abrufen" }), " › kopieren › hier einfügen."])
          ]),
          linkFeld,
          h("div", { class: "leiste", style: "margin-top:10px" }, [h("button", { class: "knopf primaer klein", text: "Link übernehmen", onclick: () => {
            const l = linkFeld.value.trim();
            const f = linkPruefen(l);
            if (f) { H.toast(f === "fehlt" ? "Bitte zuerst den Link einfügen." : f); return; }
            H.speicher.set("help-fb-link-" + zustand.art, l);
            H.toast("Formular verbunden.");
            aufbauen();
          } })])

        ];
        return fehler ? h("div", null, inhalt) : h("details", null, [h("summary", { style: "cursor:pointer;color:var(--ink-2);font-size:.9rem", text: "Anderen Link verwenden" }), h("div", { style: "margin-top:12px" }, inhalt)]);
      })()
    ]);

    ausgabe = h("aside", { class: "editor-seite" });
    app.appendChild(h("div", { class: "editor-layout" }, [
      h("div", { class: "raster" }, [
        h("section", { class: "karte" }, [
          h("h2", { text: "Veranstaltung" }),
          h("div", { class: "raster", style: "gap:14px" }, [
            h("div", { class: "feld" }, [h("span", { text: "Formular" }), artWahl]),
            h("div", { class: "felder" }, [
              h("label", { class: "feld" }, [h("span", { text: "Titel" }), titel]),
              h("label", { class: "feld" }, [h("span", { text: "Datum" }), datum])
            ])
          ])
        ]),
        linkKarte
      ]),
      ausgabe
    ]));
    ausgabeZeichnen();
  }

  function ausgabeZeichnen() {
    const link = fertigerLink();
    ausgabe.replaceChildren();
    if (!link) {
      ausgabe.appendChild(h("section", { class: "karte leer", text: "Sobald das Formular verbunden ist, erscheinen hier Link und QR-Code." }));
      return;
    }
    if (!zustand.titel.trim()) {
      ausgabe.appendChild(h("section", { class: "karte leer", text: "Bitte einen Titel für die Veranstaltung eingeben." }));
      return;
    }
    const feldLink = h("input", { class: "eingabe", readonly: true, value: link, "aria-label": "Link zum Formular", onfocus: (e) => e.target.select() });
    ausgabe.appendChild(h("section", { class: "karte" }, [
      h("h2", { text: "Link und QR-Code" }),
      h("p", { style: "font-size:.85rem;color:var(--ink-2)" }, ["Im Formular steht vorausgefüllt: ", h("strong", { text: wert() })]),
      h("div", { class: "qr-box", html: H.qrSvg(link) }),
      h("div", { class: "linkfeld", style: "margin-top:12px" }, [feldLink, h("button", { class: "knopf klein", text: "Kopieren", onclick: () => kopieren(link, feldLink) })]),
      h("div", { class: "leiste", style: "margin-top:10px" }, [
        h("button", { class: "knopf klein primaer", text: "Aushang drucken", onclick: () => aushang(link) }),
        h("button", { class: "knopf klein", text: "QR-Code als Bild", onclick: () => qrPng(link) }),
        h("a", { class: "knopf klein leise", href: link, target: "_blank", rel: "noopener", text: "Testen" })
      ])
    ]));
  }

  async function kopieren(text, feld) {
    try { await navigator.clipboard.writeText(text); H.toast("Link kopiert."); }
    catch (e) { feld.focus(); feld.select(); try { document.execCommand("copy"); H.toast("Link kopiert."); } catch (x) { H.toast("Bitte den Link markieren und kopieren."); } }
  }

  function dateiName() {
    return ("qr-" + zustand.datum + "-" + zustand.titel).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "-").replace(/-+$/, "").slice(0, 60);
  }

  function qrPng(link) {
    const qr = window.qrcode(0, "M"); qr.addData(link); qr.make();
    const m = qr.getModuleCount(), n = m + 8, zelle = Math.max(4, Math.floor(1200 / n)), groesse = zelle * n;
    const c = document.createElement("canvas"); c.width = c.height = groesse;
    const x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, groesse, groesse); x.fillStyle = "#000";
    for (let r = 0; r < m; r++) for (let s = 0; s < m; s++) if (qr.isDark(r, s)) x.fillRect((s + 4) * zelle, (r + 4) * zelle, zelle, zelle);
    c.toBlob((b) => H.herunterladen(dateiName() + ".png", b), "image/png");
  }

  function aushang(link) {
    const a = document.getElementById("aushang");
    a.replaceChildren(
      h("img", { class: "a-logo", src: "img/help-logo.png", alt: "HeLP" }),
      h("h1", { text: "Ihre Rückmeldung ist uns wichtig" }),
      h("p", { class: "a-sub", text: wert() }),
      h("div", { class: "a-qr", html: H.qrSvg(link) }),
      h("p", { class: "a-text", text: "QR-Code scannen · etwa 3 Minuten · anonym" }),
      h("img", { class: "a-schule", src: "img/schullogo.png", alt: CFG.schule || "" })
    );
    document.body.classList.add("aushang-modus");
    const ende = () => { document.body.classList.remove("aushang-modus"); window.removeEventListener("afterprint", ende); };
    window.addEventListener("afterprint", ende);
    setTimeout(() => window.print(), 150);
  }

  aufbauen();
})();
