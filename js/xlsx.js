/* Kleiner Excel-Leser (.xlsx) ohne externe Bibliothek.
   Liest das erste Tabellenblatt und gibt Zeilen als Arrays zurück.
   Nutzt DecompressionStream (Chrome, Edge, Firefox, Safari ab 16.4). */
(function () {
  async function entpacken(daten, methode) {
    if (methode === 0) return daten;
    if (methode !== 8) throw new Error("Unbekannte Kompression");
    const ds = new DecompressionStream("deflate-raw");
    const strom = new Blob([daten]).stream().pipeThrough(ds);
    return new Uint8Array(await new Response(strom).arrayBuffer());
  }

  /* ZIP-Verzeichnis lesen: { "pfad": async () => text } */
  function zipLesen(puffer) {
    const b = new Uint8Array(puffer), v = new DataView(puffer);
    let eocd = -1;
    for (let i = b.length - 22; i >= Math.max(0, b.length - 70000); i--) {
      if (v.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error("Keine Excel-Datei (.xlsx)");
    const anzahl = v.getUint16(eocd + 10, true);
    let p = v.getUint32(eocd + 16, true);
    const dateien = {};
    const dec = new TextDecoder("utf-8");
    for (let n = 0; n < anzahl; n++) {
      if (v.getUint32(p, true) !== 0x02014b50) break;
      const methode = v.getUint16(p + 10, true);
      const groesse = v.getUint32(p + 20, true);
      const nameLen = v.getUint16(p + 28, true), extraLen = v.getUint16(p + 30, true), kommLen = v.getUint16(p + 32, true);
      const lokal = v.getUint32(p + 42, true);
      const name = dec.decode(b.subarray(p + 46, p + 46 + nameLen));
      const start = lokal + 30 + v.getUint16(lokal + 26, true) + v.getUint16(lokal + 28, true);
      dateien[name] = async () => dec.decode(await entpacken(b.subarray(start, start + groesse), methode));
      p += 46 + nameLen + extraLen + kommLen;
    }
    return dateien;
  }

  const xml = (t) => new DOMParser().parseFromString(t, "application/xml");
  const kinder = (el, name) => [...el.getElementsByTagName("*")].filter((e) => e.localName === name);

  function spalteIndex(ref) {
    const m = /^([A-Z]+)/.exec(ref || "");
    if (!m) return -1;
    let n = 0;
    for (const c of m[1]) n = n * 26 + (c.charCodeAt(0) - 64);
    return n - 1;
  }

  async function xlsxLesen(puffer) {
    const z = zipLesen(puffer);
    const geteilt = [];
    if (z["xl/sharedStrings.xml"]) {
      const d = xml(await z["xl/sharedStrings.xml"]());
      kinder(d.documentElement, "si").forEach((si) => geteilt.push(kinder(si, "t").map((t) => t.textContent).join("")));
    }
    // Erstes Blatt über workbook.xml und Beziehungen bestimmen
    let pfad = "xl/worksheets/sheet1.xml";
    if (z["xl/workbook.xml"] && z["xl/_rels/workbook.xml.rels"]) {
      const wb = xml(await z["xl/workbook.xml"]());
      const blatt = kinder(wb.documentElement, "sheet")[0];
      const rid = blatt && (blatt.getAttribute("r:id") || [...blatt.attributes].find((a) => a.localName === "id")?.value);
      const rels = xml(await z["xl/_rels/workbook.xml.rels"]());
      const rel = kinder(rels.documentElement, "Relationship").find((r) => r.getAttribute("Id") === rid);
      if (rel) { const t = rel.getAttribute("Target").replace(/^\//, ""); pfad = t.startsWith("xl/") ? t : "xl/" + t; }
    }
    if (!z[pfad]) throw new Error("Tabellenblatt nicht gefunden");
    const blattXml = xml(await z[pfad]());
    const zeilen = [];
    kinder(blattXml.documentElement, "row").forEach((row) => {
      const zeile = [];
      kinder(row, "c").forEach((c, k) => {
        const idx = c.getAttribute("r") ? spalteIndex(c.getAttribute("r")) : k;
        const typ = c.getAttribute("t");
        const vEl = kinder(c, "v")[0];
        let wert = "";
        if (typ === "s") wert = geteilt[Number(vEl && vEl.textContent)] ?? "";
        else if (typ === "inlineStr") wert = kinder(c, "t").map((t) => t.textContent).join("");
        else if (typ === "b") wert = vEl && vEl.textContent === "1" ? "WAHR" : "FALSCH";
        else if (vEl) { const n = Number(vEl.textContent); wert = typ === "str" || isNaN(n) ? vEl.textContent : n; }
        zeile[idx] = wert;
      });
      for (let i = 0; i < zeile.length; i++) if (zeile[i] === undefined) zeile[i] = "";
      zeilen.push(zeile);
    });
    return zeilen;
  }

  /* Excel-Seriennummer in Datum umrechnen */
  function excelDatum(n) {
    if (typeof n !== "number") return null;
    const d = new Date(Math.round((n - 25569) * 86400000));
    return isNaN(d) ? null : d;
  }

  window.XLSX_MINI = { xlsxLesen, excelDatum };
})();
