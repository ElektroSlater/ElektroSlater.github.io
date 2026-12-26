// Slater Mobil – Aufmaß beim Kunden (Sprache, Fotos, Räume) + Lernkarten. Läuft offline auf iPad und iPhone.
// Daten bleiben auf dem Gerät (IndexedDB). Übergabe ans Büro als Datei über iCloud Drive → Elektro Slater → Mobil → Eingang.
(function () {
  "use strict";
  const D = window.D;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const zahl = (n, d = 2) => (n == null || isNaN(n) ? "–" : Number(n).toLocaleString("de-DE", { minimumFractionDigits: d, maximumFractionDigits: d }));
  const eur = (n) => Number(n || 0).toLocaleString("de-DE", { style: "currency", currency: "EUR" });
  const heute = () => new Date().toISOString().slice(0, 10);
  const dDE = (iso) => (iso ? iso.slice(0, 10).split("-").reverse().join(".") : "");
  const uhr = (t) => new Date(t).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
  const KAT = {}; D.katalog.forEach((g) => g.items.forEach((it) => (KAT[it.k] = { ...it, gruppe: g.gruppe, icon: g.icon })));
  const FARBEN = ["#2f6fdb", "#1f9d55", "#c2410c", "#8e44ad", "#b7791f", "#0e8a9a", "#c0392b", "#4a5568", "#d53f8c", "#2c7a7b", "#6b46c1", "#975a16"];

  // ---------- Einstellungen & Kunden (klein → localStorage) ----------
  const E_KEY = "slm-einst", K_KEY = "slm-kunden";
  const einst = () => Object.assign({ sprache: true, gesehen: false }, JSON.parse(localStorage.getItem(E_KEY) || "{}"));
  const preiseBuero = () => kundenBuero().preise || null; // kommen privat über iCloud mit der Kundenliste
  const einstSpeichern = (e) => localStorage.setItem(E_KEY, JSON.stringify(e));
  const kundenBuero = () => JSON.parse(localStorage.getItem(K_KEY) || '{"kunden":[]}');
  const kName = (k) => (k ? (k.firma ? k.firma : [k.vorname, k.name].filter(Boolean).join(" ")) : "");

  // ---------- Datenbank: Projekte (Aufmaße) + Fotos ----------
  let db;
  const dbOpen = () => new Promise((res, rej) => { const r = indexedDB.open("slater-mobil", 2); r.onupgradeneeded = () => { for (const n of ["projekte", "fotos", "fahrten", "belege"]) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n, { keyPath: "id" }); }; r.onsuccess = () => { db = r.result; db.onversionchange = () => db.close(); res(); }; r.onerror = () => rej(r.error); });
  const rq = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const st = (n, m = "readonly") => db.transaction(n, m).objectStore(n);
  const DB = {
    alle: () => rq(st("projekte").getAll()), get: (id) => rq(st("projekte").get(id)),
    put: (p) => { p.geaendert = new Date().toISOString(); return rq(st("projekte", "readwrite").put(p)); },
    del: (id) => rq(st("projekte", "readwrite").delete(id)),
    foto: (id) => rq(st("fotos").get(id)), fotoPut: (f) => rq(st("fotos", "readwrite").put(f)), fotoDel: (id) => rq(st("fotos", "readwrite").delete(id)),
  };
  const urlCache = {};
  async function fotoURL(id) { if (urlCache[id]) return urlCache[id]; const f = await DB.foto(id); if (!f) return ""; return (urlCache[id] = URL.createObjectURL(f.blob)); }
  async function verkleinern(file, max = 1600) {
    try {
      const bmp = await createImageBitmap(file); const f = Math.min(1, max / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas"); c.width = Math.round(bmp.width * f); c.height = Math.round(bmp.height * f);
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      return await new Promise((res) => c.toBlob(res, "image/jpeg", 0.82));
    } catch (e) { return file; }
  }

  // ---------- kleine Oberfläche ----------
  function toast(t, ms = 2400) { const d = document.createElement("div"); d.className = "toast"; d.textContent = t; document.body.appendChild(d); requestAnimationFrame(() => d.classList.add("on")); setTimeout(() => { d.classList.remove("on"); setTimeout(() => d.remove(), 300); }, ms); }
  function dialog(html, onMount) {
    return new Promise((res) => {
      const bg = document.createElement("div"); bg.className = "dlg-bg"; bg.innerHTML = `<div class="dlg">${html}</div>`; document.body.appendChild(bg);
      const zu = (v) => { bg.remove(); res(v); };
      bg.addEventListener("click", (e) => { if (e.target === bg) zu(null); });
      $$("[data-v]", bg).forEach((b) => (b.onclick = () => zu(b.dataset.v)));
      if (onMount) onMount($(".dlg", bg), zu);
    });
  }
  const frage = (titel, text, knoepfe) => dialog(`<p class="frage">${titel}</p>${text ? `<p class="muted">${text}</p>` : ""}<div class="btns">${knoepfe.map(([v, t, c]) => `<button class="btn ${c || ""}" data-v="${v}">${t}</button>`).join("")}</div>`);
  function sag(text) {
    if (!einst().sprache || !window.speechSynthesis) return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = "de-DE"; u.rate = 1.05; speechSynthesis.speak(u); } catch (e) { /* egal */ }
  }

  // ---------- Raum-Zustand: alles wird aus den Einträgen berechnet (darum lässt sich jede Ansage verschieben) ----------
  function raumStand(p, raumId) {
    const r = { mass: {}, items: {}, frei: [], notiz: [], fotos: [], plan: {}, n: 0 };
    for (const e of p.eintraege) {
      if (e.raumId !== raumId) continue; r.n++;
      const d = e.d || {};
      Object.assign(r.mass, d.mass || {});
      for (const [k, q] of Object.entries(d.items || {})) { r.items[k] = (r.items[k] || 0) + q; if (r.items[k] <= 0) delete r.items[k]; }
      (d.frei || []).forEach((f) => { const x = r.frei.find((y) => y.text === f.text); if (x) x.menge += f.menge; else r.frei.push({ ...f }); });
      (d.notiz || []).forEach((t) => r.notiz.push(t));
      if (e.fotoId) r.fotos.push(e.planFotoId || e.fotoId);
      if (e.plan) for (const m of e.plan.marks || []) if (!istOe(m.t) && !istMb(m.t)) for (const t of kombiTeile(m)) r.plan[t] = (r.plan[t] || 0) + 1;
    }
    return r;
  }
  const massText = (m) => { const t = []; if (m.l) t.push(`Länge ${zahl(m.l)} m`); if (m.b) t.push(`Breite ${zahl(m.b)} m`); if (m.h) t.push(`Höhe ${zahl(m.h)} m`); return t.join(" · "); };
  const flaeche = (m) => (m.l && m.b ? m.l * m.b : null);
  function deltaText(d) {
    const t = [];
    if (d.mass) { if (d.mass.l) t.push(`Länge ${zahl(d.mass.l)} m`); if (d.mass.b) t.push(`Breite ${zahl(d.mass.b)} m`); if (d.mass.h) t.push(`Höhe ${zahl(d.mass.h)} m`); }
    for (const [k, q] of Object.entries(d.items || {})) t.push(`${q > 0 ? q : "minus " + -q} ${KAT[k].eh === "m" ? "Meter " : "× "}${KAT[k].n}`);
    (d.frei || []).forEach((f) => t.push(`${f.menge} × ${f.text}`));
    (d.notiz || []).forEach((n) => t.push(`Notiz: ${n}`));
    return t.join(", ");
  }

  // ---------- Sprach-Erkennung (deutsche Ansage → Raum, Maße, Mengen) ----------
  const B = "(?:^|[^a-zäöüß])", E = "(?=$|[^a-zäöüß])";
  const ZAHLW = { eins: 1, ein: 1, eine: 1, einen: 1, einer: 1, zwei: 2, zwo: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12, dreizehn: 13, vierzehn: 14, fünfzehn: 15, sechzehn: 16, siebzehn: 17, achtzehn: 18, neunzehn: 19, zwanzig: 20, dreißig: 30, vierzig: 40, fünfzig: 50 };
  const WORT = [
    [/au(ss|ß)en ?-?steckdose/, "sdaus"], [/usb/, "sdusb"],
    [/(dreifach|3[- ]?fach|dreier)[- ]?steckdose/, "sd3"], [/(doppel|zweifach|2[- ]?fach|zweier)[- ]?steckdose/, "sd2"],
    [/steckdose\w* (tauschen|austauschen|erneuern|wechseln)/, "sdtausch"], [/steckdose/, "sd1"],
    [/herd|kochfeld/, "herd"], [/spülmaschine|geschirrspüler|waschmaschine|trockner|dunstab(zug|zugshaube)?|abzugshaube|dunsthaube|backofen|mikrowelle/, "geraet"],
    [/fi[- ]?schalter|fehlerstrom|rcd/, "rcd"], [/fi[- ]?ls/, "fils"], [/brandschutzschalter|afdd/, "afdd"], [/überspannung/, "uesp"],
    [/unterverteil|neuer verteiler/, "uv"], [/zählerschrank/, "zs"], [/stromkreis/, "sk"], [/potentialausgleich/, "pa"],
    [/schalter\w* (tauschen|austauschen|wechseln)/, "schtausch"], [/wechselschalt/, "schw"], [/kreuzschalt/, "schk"], [/taster|stromstoß/, "taster"],
    [/dimmer/, "dimmer"], [/bewegungsmelder|präsenzmelder/, "bwm"], [/schalter/, "sch1"],
    [/einbauspot|einbaustrahler|downlight|spots?\b/, "spot"], [/led[- ]?(leiste|streifen|band)/, "ledleiste"], [/netzteil|trafo/, "trafo"],
    [/au(ss|ß)en(leuchte|lampe|licht)/, "aussenl"], [/(licht|lampen|decken|wand)?auslass|auslässe|deckenlicht|lichtpunkt|brennstelle/, "auslass"], [/lampe|leuchte/, "lampe"],
    [/(netzwerk|lan|daten)[- ]?(dose|anschluss|anschlüsse|dosen|kabel)?/, "lan"], [/netzwerkschrank|patchpanel/, "nwschrank"],
    [/rauch(warn)?melder/, "rauch"], [/wallbox|ladestation|ladesäule/, "wallbox"], [/durchlauferhitzer/, "dlh"], [/klingel|sprechanlage/, "klingel"],
    [/durchbruch|kernbohrung/, "durchbruch"],
    [/roll(l)?(a|ä)den|jalousie|raffstore/, { frei: "Rollladen-/Jalousieantrieb anschließen" }], [/heizung|thermostat/, { frei: "Heizung / Thermostat anschließen" }],
    [/tv|fernseh|antennen|sat[- ]?dose/, { frei: "TV-/Antennendose" }], [/telefon(dose)?|tae/, { frei: "Telefondose (TAE)" }], [/kühlschrank|gefrier/, { frei: "Steckdose Kühlgerät" }],
  ];
  // Reihenfolge = Auswahl-Liste beim „+ Raum“ (Wohnung von vorne nach hinten, dann Keller/Außen)
  const RAUM_LISTE = ["Flur", "Diele", "Wohnzimmer", "Esszimmer", "Küche", "Speisekammer", "Bad", "Gäste-WC", "WC", "Schlafzimmer", "Kinderzimmer", "Arbeitszimmer", "Gästezimmer", "Ankleide", "Abstellraum", "Hauswirtschaftsraum", "Hobbyraum", "Keller", "Heizungsraum", "Waschküche", "Werkstatt", "Garage", "Dachboden", "Treppenhaus", "Balkon", "Terrasse", "Garten", "Außen", "Verteiler", "Büro", "Laden"];
  const RAUMWORTE = [...new Set([...RAUM_LISTE, ...D.raeume, "HWR", "Speis", "Gang", "Eingang", "Partyraum", "Fitnessraum", "Spielzimmer", "Wintergarten", "Carport", "Technikraum", "Lager"])];
  function zahlenNormal(t) {
    t = t.toLowerCase().replace(/(\d)\.(\d)/g, "$1,$2");
    t = t.replace(new RegExp(B.slice(0, -1) + ")(" + Object.keys(ZAHLW).sort((a, b) => b.length - a.length).join("|") + ")" + E, "g"), (m, w) => m.slice(0, m.length - w.length) + ZAHLW[w]);
    t = t.replace(/(\d)\s*komma\s*(\d)/g, "$1,$2");
    t = t.replace(/(\d+)\s*(?:meter|m)\s*(\d{1,2})(?!\d|,|\s*(?:mal|x|×|stück)|\s*[a-zäöüß-]*(?:steck|schalt|dose|lass|melder|spot|leuchte|lampe|leiste|roll|netz|lan\b|herd|taster|dimmer|anschl))/g, (m, a, b) => `${a},${b.padStart(2, "0")} meter`);
    t = t.replace(/(\d+(?:,\d+)?)\s*(?:zentimeter|cm)/g, (m, a) => `${zahl(parseFloat(a.replace(",", ".")) / 100)} meter`);
    return t;
  }
  const num = (s) => parseFloat(String(s).replace(",", "."));
  function raumAmAnfang(seg) {
    const s = seg.replace(/^(jetzt|so|okay|ok|und|dann|weiter)\s+/g, "").replace(/^(wir sind (jetzt )?|ich bin (jetzt )?)?(im|in der|in dem|ins|in|raum|zimmer|das ist (das|die|der)|hier ist (das|die|der)|es kommt (das|die|der)|jetzt kommt (das|die|der)|nächster raum:?)\s+/, "");
    for (const r of RAUMWORTE.slice().sort((a, b) => b.length - a.length)) {
      const rl = r.toLowerCase().replace(/[-]/g, "[- ]?");
      const m = s.match(new RegExp("^" + rl + "\\s*(\\d+)\\s*$")) || s.match(new RegExp("^" + rl + E));
      if (m) return { name: r + (m[1] ? " " + m[1] : ""), rest: s.slice(m[0].length) };
    }
    const m = s.match(/^([a-zäöüß]+zimmer)(?=$|[^a-zäöüß])/); if (m) return { name: m[1][0].toUpperCase() + m[1].slice(1), rest: s.slice(m[0].length) };
    return null;
  }
  // Ergebnis: Liste von Stücken {raum?, kunde?, d:{mass, items, frei, notiz}}
  function verstehe(text) {
    const teile = zahlenNormal(text).split(/[;\n]|\.(?=\s|$)|,(?!\d)|\s+und\s+(?=\d|[a-zäöüß]+zimmer|im |in der )|\s+dann\s+/).map((s) => s.trim()).filter(Boolean);
    const stuecke = []; let akt = { d: { mass: {}, items: {}, frei: [], notiz: [] } }; stuecke.push(akt);
    for (let seg of teile) {
      seg = seg.replace(/^(und|also|äh|ähm)\s+/, "");
      const km = seg.match(/^(?:der |die )?kunde(?:in)?(?: ist| heißt)?\s+(.+)/); if (km) { akt.kunde = km[1].replace(/(^|\s)([a-zäöü])/g, (x, a, b) => a + b.toUpperCase()); continue; }
      const rw = raumAmAnfang(seg);
      if (rw) { akt = { raum: rw.name, d: { mass: {}, items: {}, frei: [], notiz: [] } }; stuecke.push(akt); seg = rw.rest.trim(); if (!seg) continue; }
      const d = akt.d; let erkannt = false;
      const X = "(\\d+(?:,\\d+)?)";
      const mal = seg.match(new RegExp(X + "\\s*(?:meter|m)?\\s*(?:mal|x|×)\\s*" + X)); if (mal) { d.mass.l = num(mal[1]); d.mass.b = num(mal[2]); erkannt = true; seg = seg.replace(mal[0], " "); }
      const dim = [["l", "(?:länge)", "(?:lang)"], ["b", "(?:breite|tiefe)", "(?:breit|tief)"], ["h", "(?:raumhöhe|deckenhöhe|höhe)", "(?:hoch)"]];
      for (const [k, nomen, adj] of dim) {
        const m1 = seg.match(new RegExp(X + "\\s*(?:meter|m)?\\s*" + adj + E)) || seg.match(new RegExp(nomen + "\\s*(?:ist|von|:|beträgt)?\\s*" + X));
        if (m1) { d.mass[k] = num(m1[1]); erkannt = true; seg = seg.replace(m1[0], " "); }
      }
      const neg = /(weg|entfernen|minus|abziehen|weniger|zurücknehmen)/.test(seg);
      for (let n = 0, weiter = true; weiter && n < 20; n++) {
        weiter = false;
        for (const [re, key] of WORT) {
          const m = seg.match(re); if (!m) continue;
          let start = m.index - seg.slice(0, m.index).match(/[a-zäöüß-]*$/)[0].length, ende = m.index + m[0].length;
          ende += seg.slice(ende).match(/^[a-zäöüß-]*/)[0].length;
          const vor = seg.slice(0, start).match(/(\d+(?:,\d+)?)\s*(?:stück|x|×|meter|m)?\s*(?:[a-zäöüß-]+\s+)?$/);
          let q = 1;
          if (vor) { q = num(vor[1]); start -= vor[0].length; }
          else { const nach = seg.slice(ende).match(/^\s*(?::|=)?\s*(\d+(?:,\d+)?)(?!\s*(?:mal|x|×))/); if (nach && !seg.slice(ende + nach[0].length).match(/^\s*[a-zäöüß-]*(steck|schalt|dose|lass|melder|spot|leuchte|lampe|roll|netz|herd|taster|dimmer)/)) { q = num(nach[1]); ende += nach[0].length; } }
          if (neg) q = -Math.abs(q);
          if (typeof key === "string") d.items[key] = (d.items[key] || 0) + q; else { const f = d.frei.find((x) => x.text === key.frei); if (f) f.menge += q; else d.frei.push({ text: key.frei, menge: q }); }
          seg = seg.slice(0, start) + " " + seg.slice(ende); erkannt = weiter = true; break;
        }
      }
      const rest = seg.replace(/\b(und|also|noch|bitte|dann|da|hier|neue?n?|weg|weniger|stück|meter)\b/g, " ").trim();
      if (rest.replace(/[^a-zäöüß]/g, "").length > 3) d.notiz.push(rest.replace(/\s+/g, " ").replace(/^\w/, (c) => c.toUpperCase()));
    }
    return stuecke.filter((s, i) => i === 0 ? s.kunde || nichtLeer(s.d) : true);
  }
  const APPLE_MOBIL = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const nichtLeer = (d) => Object.keys(d.mass).length || Object.keys(d.items).length || d.frei.length || d.notiz.length;

  // ---------- Router ----------
  let projekt = null, aktRaum = null;
  async function route() {
    const [name, arg] = (location.hash.slice(1) || "home").split("/");
    $$(".top nav a").forEach((a) => a.classList.toggle("on", a.dataset.n === name || (name === "projekt" && a.dataset.n === "home") || (name === "pruefen" && a.dataset.n === "home")));
    const main = $("#main"); main.innerHTML = ""; window.scrollTo(0, 0); $$(".unten").forEach((x) => x.remove());
    const v = { home, projekt: projektSeite, pruefen: pruefSeite, lernen, hilfe, einst: einstSeite, sicher: sicherSeite, geraete: geraeteListe }[name] || window.SLM.seiten[name] || (GER.seiten[name] ? (x, a) => geraetSeite(x, name, a) : home);
    $$(".top nav a").forEach((a) => a.dataset.n === "geraete" && a.classList.toggle("on", name === "geraete" || (!!GER.seiten[name] && name !== "automasse")));
    await v(main, arg ? decodeURIComponent(arg) : undefined);
  }

  // ---------- Werkzeuge für fahrten.js (Fahrten & Belege) ----------
  window.SLM = { $, $$, esc, uid, dialog, frage, toast, sag, rq, store: (n, w) => st(n, w), DB, dDE, zahl, verkleinern, fotoURL, kName, route: () => route(), kundenSuche: (q) => kundenSuche(q), seiten: {} };

  // ---------- Geräte-Anleitungen (aus der Büro-App, geraete.js) ----------
  const GER = { seiten: {} };
  window.App = { esc, register: (n, v) => (GER.seiten[n] = v), refresh: () => route(), all: () => [], get: () => null, settings: () => ({ geraet: {}, firma: {}, steuer: {} }), kundeName: () => "", toast: (t) => alert(t), go: (h) => (location.hash = h), eur: (n) => String(n), dDE: (d) => dDE(d) };
  const GERAETE = [
    ["fahrtinfo", "📘", "Fahrtenbuch & Belege", "Was trage ich ein? Mit Beispielen"],
    ["duspol", "⚡", "Spannungsprüfer DUSPOL", "Spannung, Phase, FI, Drehfeld, Durchgang"],
    ["anleitung", "📟", "METRALINE MF", "Prüfgerät einstellen und messen"],
    ["echeck", "✅", "E-Check Schritt für Schritt", "Alle Messungen mit dem METRALINE"],
    ["peaktech", "📡", "Leitungssucher PeakTech", "Leitung, Sicherung, Kabelbruch finden"],
    ["ortung", "🔍", "Wand-Scanner (D-tect)", "Rohre, Holz und Leitungen orten"],
    ["fehlersuche", "🕵️", "Fehlersuche", "FI fliegt raus? So findest du den Fehler"],
    ["bx4", "📌", "Hilti BX 4", "Nägel und Zubehör"],
  ];
  function geraeteListe(el) {
    el.innerHTML = `<h1>🧰 Geräte-Anleitungen</h1><p class="muted">Zum Nachlesen vor Ort. Geht auch ohne Internet, nur die Videos brauchen Empfang.</p><div class="kacheln">${GERAETE.filter(([n]) => GER.seiten[n]).map(([n, i, t, s]) => `<a class="kachel" href="#${n}"><span>${i}</span><b>${t}</b><small>${s}</small></a>`).join("")}</div>`;
  }
  function bildGross(b) {
    const r = b.getBoundingClientRect(); const d = document.createElement("div"); d.className = "gross" + (r.width > r.height * 1.1 ? " quer" : "");
    d.innerHTML = `<div></div><button>✕ Schließen</button>`;
    const k = b.cloneNode(true); ["style", "class", "width", "height"].forEach((x) => k.removeAttribute(x)); d.firstChild.append(k);
    const zu = () => { d.remove(); window.removeEventListener("hashchange", zu); };
    d.onclick = zu; window.addEventListener("hashchange", zu); document.body.append(d);
  }
  async function geraetSeite(el, name, arg) {
    el.innerHTML = `${name === "automasse" ? `<a href="#home">‹ Start</a>` : `<a href="#geraete">‹ Alle Geräte</a>`}<div class="geraete"></div>`;
    const g = $(".geraete", el); await GER.seiten[name].render(g, arg);
    // Links auf Seiten, die es nur im Büro gibt, ausblenden
    const putzen = () => { $$("img", g).forEach((x) => { x.hidden = true; }); $$('[data-a="pdf"]', g).forEach((x) => (x.hidden = true)); $$('a[href^="#"]', g).forEach((a) => { const z = a.getAttribute("href").slice(1).split("/")[0]; if (z && !GER.seiten[z]) a.hidden = true; }); };
    const tipp = () => $$("svg", g).forEach((b) => {
      if (b.dataset.gr || b.closest("a, button") || b.parentElement.closest("svg")) return;
      b.dataset.gr = 1; if (b.getBoundingClientRect().width < 200) return;
      b.classList.add("gross-ok"); b.addEventListener("click", () => bildGross(b));
      b.insertAdjacentHTML("afterend", `<small class="gross-tipp">🔍 Antippen für großes Bild</small>`);
    });
    const alles = () => { putzen(); tipp(); };
    alles(); new MutationObserver(alles).observe(g, { childList: true, subtree: true });
  }

  // ---------- Start ----------
  async function home(el) {
    const liste = (await DB.alle()).sort((a, b) => b.geaendert.localeCompare(a.geaendert));
    const kb = kundenBuero();
    el.innerHTML = `<h1>Guten Tag 👋</h1><p class="muted">Aufmaß beim Kunden – Raum für Raum per Sprache, mit Fotos. Danach schickst du alles ans Büro.</p>
      <div class="kacheln"><a class="kachel volt" href="#" data-a="neu"><span>📐</span><b>Neues Aufmaß</b><small>Kunde wählen, los geht's</small></a>
      <a class="kachel" href="#fahrten"><span>🚐</span><b>Fahrt eintragen</b><small>Arbeit, Kunde, OBI, privat</small></a>
      <a class="kachel" href="#belege"><span>📷</span><b>Beleg fotografieren</b><small>Einkauf, Tanken, Essen</small></a>
      <a class="kachel" href="#automasse"><span>📏</span><b>Passt mein Auto?</b><small>Garage, Waschanlage, Baustelle</small></a>
      <a class="kachel" href="#geraete"><span>🧰</span><b>Geräte-Anleitungen</b><small>Duspol, METRALINE, PeakTech …</small></a>
      <a class="kachel" href="#lernen"><span>📚</span><b>Lernen</b><small>Karteikarten & Quiz</small></a>
      <a class="kachel sicher" href="#sicher"><span>⚡</span><b>Vor dem Arbeiten</b><small>Freischalten – Checkliste, 2 Minuten</small></a></div>
      <div class="card"><h3>Meine Aufmaße</h3>${liste.length ? `<ul class="liste">${liste.map((p) => `<li><a href="#projekt/${p.id}"><div><b>${esc(p.kunde.name || "Ohne Namen")}</b><small>${dDE(p.datum)} · ${p.raeume.length} Räume · ${p.eintraege.length} Einträge</small></div>${p.gesendet ? '<span class="badge ok">✓ im Büro</span>' : '<span class="badge warn">noch nicht gesendet</span>'}</a></li>`).join("")}</ul>` : `<p class="muted">Noch keins. Tippe auf „Neues Aufmaß“.</p>`}</div>
      <div class="card"><h3>👥 Kunden aus dem Büro</h3><p class="muted">${kb.kunden.length ? `${kb.kunden.length} Kunden, Stand ${dDE(kb.stand)}.` : "Noch nicht geladen."} Die Liste legt die Büro-App am Mac automatisch in iCloud Drive → Elektro Slater → Mobil.</p>
        <label class="btn">🔄 Kunden aus dem Büro laden<input type="file" accept=".json,application/json" hidden data-a="kunden"></label></div>
      ${!einst().gesehen ? `<a class="btn volt big puls" href="#hilfe">❓ Zuerst: Kurze Anleitung (2 Min.)</a>` : `<a class="btn big" href="#hilfe">❓ Anleitung ansehen</a>`}`;
    $('[data-a="neu"]', el).onclick = async (e) => { e.preventDefault(); const p = await neuesProjekt(); if (p) location.hash = "projekt/" + p.id; };
    $('[data-a="kunden"]', el).onchange = (e) => kundenLaden(e.target.files[0]);
  }
  async function kundenLaden(file, still) {
    if (!file) return;
    try {
      const d = JSON.parse(await file.text()); if (d.format !== "slater-kunden-v1") throw new Error("Falsche Datei");
      localStorage.setItem(K_KEY, JSON.stringify({ stand: d.stand, kunden: d.kunden, preise: d.preise || null })); toast(`✓ ${d.kunden.length} Kunden${d.preise ? " + Preise" : ""} geladen`); if (!still) route();
    } catch (e) { frage("Das ist nicht die Kundenliste", "Bitte die Datei „Kunden für iPad und iPhone.json“ aus iCloud Drive → Elektro Slater → Mobil wählen.", [["ok", "OK", "volt"]]); }
  }
  const normName = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").replace(/(.)\1+/g, "$1").replace(/h(?=[^aeiouy]|$)/g, "").replace(/[^a-z0-9 ]/g, "");
  function aehnlich(a, b) { a = normName(a); b = normName(b); if (!a || !b) return false; if (b.includes(a) || a.includes(b)) return true; if (Math.abs(a.length - b.length) > 2) return false; let d = 0; for (let i = 0, j = 0; i < a.length || j < b.length; i++, j++) { if (a[i] !== b[j]) { d++; if (a[i + 1] === b[j]) j--; else if (a[i] === b[j + 1]) i--; } if (d > 2) return false; } return true; }
  function kundenSuche(q) {
    q = q.toLowerCase().replace(/^(herr|frau|familie|firma)\s+/, "").trim(); if (q.length < 2) return [];
    const w = q.split(/\s+/);
    const alle = kundenBuero().kunden;
    const genau = alle.filter((k) => { const s = [k.firma, k.vorname, k.name, k.strasse, k.ort, k.nr].join(" ").toLowerCase(); return w.every((x) => s.includes(x)); });
    if (genau.length) return genau.slice(0, 6);
    return alle.filter((k) => w.every((x) => [k.firma, k.vorname, k.name].filter(Boolean).some((t) => String(t).split(/\s+/).some((y) => aehnlich(x, y))))).slice(0, 6);
  }
  const kundeUebernehmen = (k) => ({ bueroId: k.id, nr: k.nr, name: kName(k), anrede: k.anrede || "", strasse: k.strasse || "", plz: k.plz || "", ort: k.ort || "", tel: k.tel || "", mail: k.mail || "", notiz: k.notiz || "" });
  async function neuesProjekt() {
    return dialog(`<p class="frage">Für welchen Kunden?</p><p class="muted">Namen tippen oder 🎤 auf der Tastatur und sprechen – Kunden aus dem Büro erscheinen darunter.</p>
      ${kundenBuero().kunden.length ? `<p class="muted" style="font-size:13px">👥 ${kundenBuero().kunden.length} Kunden aus dem Büro geladen (Stand ${dDE(kundenBuero().stand)}).</p>` : `<div class="naechst" style="font-size:14px">⚠️ <span><b>Kundenliste fehlt</b> auf diesem Gerät – sonst werden Büro-Kunden nicht gefunden. <label class="btn sm" style="margin-top:6px">🔄 Jetzt laden<input type="file" accept=".json,application/json" hidden data-a="kl"></label></span></div>`}
      <input class="kq" placeholder="z. B. Müller" autocomplete="off" enterkeyhint="search"><div class="treffer" style="margin-top:8px"></div>
      <div class="btns"><button class="btn volt" data-x="neu">+ Neuer Kunde (nur Name)</button><button class="btn" data-v="">Abbrechen</button></div>`, (dl, zu) => {
      const inp = $(".kq", dl), tr = $(".treffer", dl);
      const zeig = () => { const t = kundenSuche(inp.value); tr.innerHTML = t.map((k, i) => `<button class="btn" style="width:100%;justify-content:flex-start;margin:4px 0" data-i="${i}">👤 <b>${esc(kName(k))}</b>&nbsp;<span class="muted">${esc([k.strasse, k.ort].filter(Boolean).join(", "))}</span></button>`).join("") || (inp.value.length > 1 && kundenBuero().kunden.length ? `<p class="muted">Kein Kunde aus dem Büro gefunden – dann „Neuer Kunde“.</p>` : "");
        $$("[data-i]", tr).forEach((b) => (b.onclick = async () => zu(await anlegen(kundeUebernehmen(t[+b.dataset.i]))))); };
      inp.oninput = zeig; setTimeout(() => inp.focus(), 200);
      inp.addEventListener("keydown", async (ev) => { if (ev.key !== "Enter") return; ev.preventDefault(); const t = kundenSuche(inp.value); if (t.length === 1) zu(await anlegen(kundeUebernehmen(t[0]))); else if (!t.length && inp.value.trim()) { inp.blur(); toast(kundenBuero().kunden.length ? "Kein Büro-Kunde gefunden – unten „+ Neuer Kunde“" : "Kundenliste fehlt – oben „Jetzt laden“"); } else inp.blur(); });
      const kl = $('[data-a="kl"]', dl); if (kl) kl.onchange = async (ev) => { await kundenLaden(ev.target.files[0], true); zu(null); setTimeout(() => $('[data-a="neu"]') && $('[data-a="neu"]').click(), 300); };
      $('[data-x="neu"]', dl).onclick = async () => zu(await anlegen({ name: inp.value.trim() }));
    });
  }
  async function anlegen(kunde) {
    const p = { id: uid(), datum: heute(), kunde, raeume: [], eintraege: [], notiz: "", geprueft: false, gesendet: null };
    await DB.put(p); return p;
  }

  // ---------- Aufmaß-Seite ----------
  function schritte(p) {
    const s1 = !!p.kunde.name, s2 = p.raeume.length > 0, s3 = p.eintraege.length > 0, s4 = !!p.geprueft, s5 = !!p.gesendet;
    const fertig = [s1, s2, s3, s4, s5]; const jetzt = fertig.indexOf(false);
    return { fertig, jetzt };
  }
  const SCHRITT = ["Kunde", "Raum wählen", "Sprechen & Fotos", "Rundgang prüfen", "Ans Büro"];
  const NAECHST = [
    "Trag zuerst den <b>Kunden</b> ein (oben).",
    "Geh in den ersten Raum und tippe auf <b>„+ Raum“</b>.",
    "Tippe ins <b>Sprechfeld</b>, dann auf 🎤 der Tastatur und sag z. B. „Länge 4,20, Breite 3,80, 5 Steckdosen“. Danach <b>Übernehmen</b>.",
    "Alle Räume erfasst? Dann unten <b>„Rundgang prüfen“</b>.",
    "Auf der Prüf-Seite <b>„An Büro senden“</b> tippen.",
  ];
  async function projektSeite(el, id) {
    const p = await DB.get(id); if (!p) { location.hash = "home"; return; }
    if ((p.eintraege || []).some((e) => e.plan && e.planFotoId && (e.plan.symV || 0) < SYM_V)) { el.innerHTML = `<div class="card"><h3>🎨 Bilder werden mit den neuen Symbolen neu gezeichnet …</h3><p class="muted">Nur einmal, dauert ein paar Sekunden.</p></div>`; const n = await bilderErneuern(p); if (n) toast(`🎨 ${n} Bild${n > 1 ? "er" : ""} mit neuen Symbolen erneuert`); }
    projekt = p; if (!aktRaum || !p.raeume.find((r) => r.id === aktRaum)) aktRaum = p.aktRaum && p.raeume.find((r) => r.id === p.aktRaum) ? p.aktRaum : (p.raeume[0] || {}).id;
    const speichern = () => { p.aktRaum = aktRaum; p.geprueft = false; return DB.put(p); };
    const zeichne = async () => {
      const sch = schritte(p); const raum = p.raeume.find((r) => r.id === aktRaum);
      const rs = raum ? raumStand(p, raum.id) : null;
      el.innerHTML = `
        <div class="schritte">${SCHRITT.map((t, i) => `<div class="schritt ${sch.fertig[i] ? "fertig" : ""} ${i === sch.jetzt ? "jetzt" : ""}" data-s="${i}"><b>${sch.fertig[i] ? "✓" : i + 1}</b>${t}</div>`).join("")}</div>
        ${sch.jetzt >= 0 ? `<div class="naechst">👉 <span><b>Nächster Schritt:</b> ${NAECHST[sch.jetzt]}</span></div>` : ""}
        <div class="card kunde-karte"><div class="row"><div class="grow"><h3>👤 ${esc(p.kunde.name || "Kunde fehlt")}${p.kunde.bueroId ? ` <span class="badge ok">✓ aus dem Büro ${esc(p.kunde.nr || "")}</span>` : p.kunde.name ? ' <span class="badge">neu</span>' : ""}</h3>
          <small class="muted">${esc([p.kunde.strasse, [p.kunde.plz, p.kunde.ort].filter(Boolean).join(" ")].filter(Boolean).join(", ") || "Adresse optional")} · ${dDE(p.datum)}</small></div><button class="btn sm" data-a="kunde">Ändern</button></div></div>
        <div class="raeume">${p.raeume.map((r) => { const n = p.eintraege.filter((e) => e.raumId === r.id).length; return `<button class="raum-chip ${r.id === aktRaum ? "on" : ""}" style="${r.id === aktRaum ? `background:${r.farbe};border-color:#fff` : `border-color:${r.farbe}`}" data-r="${r.id}">${esc(r.name)}<i>${n || ""}</i></button>`; }).join("")}<button class="raum-chip add ${p.raeume.length ? "" : "puls"}" data-a="raum">+ Raum</button></div>
        ${raum ? `<div class="raum-banner" style="background:${raum.farbe}"><div><span class="rn">📍 ${esc(raum.name)}</span><small>${massText(rs.mass) || "noch keine Maße"}${flaeche(rs.mass) ? ` · ${zahl(flaeche(rs.mass), 1)} m²` : ""}</small></div><button class="btn sm" data-a="raum">Raum wechseln</button></div>
        <div class="zwei"><div>
          <div class="card sprech"><h3>🎤 Sprechen</h3>
            <textarea class="diktat" placeholder="Hier tippen → 🎤 auf der Tastatur → sprechen&#10;z. B. „Länge 4,20, Breite 3,80, Höhe 2,50, 5 Steckdosen, 2 Lichtauslässe“"></textarea>
            <p class="hinweis">🎤 = das Mikrofon <b>unten auf der Tastatur</b>. Zum Stoppen nochmal drauftippen (oder auf „Übernehmen“).<br>Alles landet in <b style="color:${raum.farbe}">${esc(raum.name)}</b>. Neuer Raum? Einfach mit dem Raumnamen anfangen: „Kinderzimmer, 3 Steckdosen“.</p>
            <div class="row">${!APPLE_MOBIL && (window.webkitSpeechRecognition || window.SpeechRecognition) ? `<button class="btn mic" data-a="mic">🎤</button>` : ""}<button class="btn" data-a="leeren">✕ Neu anfangen</button><button class="btn volt grow" data-a="ok">✔ Übernehmen</button></div>
            ${p.eintraege.some((x) => x.raumId === raum.id && !x.fotoId) ? `<button class="btn sm" data-a="letzte" style="margin-top:8px">↶ Letzte Eingabe rückgängig</button>` : ""}</div>
          <div class="card"><h3>➕ Antippen statt sprechen</h3><div class="zaehler">${["sd1", "sd2", "sd3", "sch1", "schw", "auslass", "spot", "lan", "rauch", "herd"].map((k) => `<div class="zaehl ${rs.items[k] ? "an" : ""}"><span>${esc(KAT[k].n)}</span><span class="z"><button data-z="${k}" data-d="-1">−</button><b>${rs.items[k] || 0}</b><button data-z="${k}" data-d="1">+</button></span></div>`).join("")}</div></div>
        </div><div>
          <div class="card"><h3>📋 ${esc(raum.name)} – erfasst</h3>${rs.n ? `<div class="erfasst">${rs.mass.l ? `<div><span>Länge</span><b>${zahl(rs.mass.l)} m</b></div>` : ""}${rs.mass.b ? `<div><span>Breite</span><b>${zahl(rs.mass.b)} m</b></div>` : ""}${rs.mass.h ? `<div><span>Höhe</span><b>${zahl(rs.mass.h)} m</b></div>` : ""}
            ${Object.entries(rs.items).map(([k, q]) => `<div><span>${esc(KAT[k].n)}</span><b>${zahl(q, q % 1 ? 1 : 0)}${KAT[k].eh === "m" ? " m" : ""}</b></div>`).join("")}${rs.frei.map((f) => `<div><span>${esc(f.text)}</span><b>${f.menge}</b></div>`).join("")}</div>
            ${rs.notiz.length ? `<p class="muted">📝 ${rs.notiz.map(esc).join(" · ")}</p>` : ""}` : `<p class="muted">Noch nichts – sprich oder tippe links.</p>`}</div>
          <div class="card"><h3>📷 Fotos ${esc(raum.name)}</h3><div class="fotos">${rs.fotos.map((f) => { const e = p.eintraege.find((x) => x.planFotoId === f || x.fotoId === f); return `<div class="foto-k"><button class="foto-x" data-fx="${e ? e.id : ""}" aria-label="Foto löschen">✕</button><img data-foto="${f}" alt="">${e && e.plan ? `<span>✏️${e.wand ? " Wand " + e.wand : ""}</span>` : `<span class="neu">✏️ einzeichnen</span>`}</div>`; }).join("")}</div>${rs.fotos.length ? `<p class="muted" style="margin:8px 0 0">Foto antippen → <b>✏️ Einzeichnen</b>: Steckdosen & Schalter an die richtige Stelle schieben.</p>` : `<p class="muted">Unten auf „📷 Foto“ tippen – am besten jede Wand einzeln.</p>`}</div>
          <div class="card"><h3>🕑 Verlauf <small class="muted">– antippen zum Verschieben/Löschen</small></h3><ul class="eintraege">${p.eintraege.filter((e) => e.raumId === raum.id).slice().reverse().map((e) => `<li data-e="${e.id}"><span class="zeit">${uhr(e.zeit)}</span>${e.fotoId ? `<img data-foto="${e.planFotoId || e.fotoId}" alt="">` : ""}<span class="was">${esc(e.text)}<small>${esc(e.plan ? "✏️ " + planText(e) : deltaText(e.d || {}))}</small></span></li>`).join("")}</ul></div>
        </div></div>` : `<div class="card leer-raum"><p style="font-size:40px;margin:0">🚪</p><h2>Geh in den ersten Raum</h2><p class="muted">und tippe auf „+ Raum“. Alles, was du dann sagst oder fotografierst, gehört zu diesem Raum.</p><button class="btn volt big puls" data-a="raum">+ Ersten Raum wählen</button></div>`}
        <div class="card"><h3>📝 Allgemeine Notiz</h3><textarea class="pnotiz" rows="2" style="width:100%" placeholder="Zählerschrank, Netzform, Wünsche, Termin …">${esc(p.notiz)}</textarea></div>
        <div class="card"><button class="btn sm danger" data-a="del">Aufmaß löschen</button></div>`;
      $$(".unten").forEach((x) => x.remove());
      document.body.insertAdjacentHTML("beforeend", `<div class="unten">${raum ? `<button class="btn" data-a="wandneu">📐 Wand</button><button class="btn" data-a="deckeneu">💡 Decke</button><label class="btn"><span>📷 Foto</span><input type="file" accept="image/*" capture="environment" hidden data-a="foto"></label><label class="btn"><span>🖼 Aus Fotos</span><input type="file" accept="image/*" multiple hidden data-a="galerie"></label>` : ""}<a class="btn ${sch.jetzt === 3 ? "volt puls" : ""}" href="#pruefen/${p.id}">✅ Rundgang prüfen</a></div>`);
      // Ereignisse
      $$("[data-r]", el).forEach((b) => (b.onclick = () => { aktRaum = b.dataset.r; speichern(); zeichne(); const r = p.raeume.find((x) => x.id === aktRaum); sag(r.name); }));
      $$('[data-a="raum"]', el).forEach((b) => (b.onclick = async () => { const r = await raumWaehlen(p); if (r) { aktRaum = r.id; await speichern(); zeichne(); sag(`Jetzt ${r.name}`); } }));
      $$("[data-s]", el).forEach((b) => (b.onclick = () => { const i = +b.dataset.s; if (i === 0) $('[data-a="kunde"]', el).click(); else if (i === 1) $('[data-a="raum"]', el).click(); else if (i === 2) { const t = $(".diktat", el); if (t) t.focus(); } else location.hash = "pruefen/" + p.id; }));
      $('[data-a="kunde"]', el).onclick = async () => { if (await kundeBearbeiten(p)) { await DB.put(p); zeichne(); } };
      $(".pnotiz", el).onchange = (e) => { p.notiz = e.target.value; DB.put(p); };
      $('[data-a="del"]', el).onclick = async () => { if ((await frage("Aufmaß wirklich löschen?", p.gesendet ? "Es ist schon im Büro angekommen." : "⚠️ Es wurde noch NICHT ans Büro gesendet!", [["ja", "Löschen", "danger"], ["", "Abbrechen"]])) === "ja") { for (const e of p.eintraege) { if (e.fotoId) await DB.fotoDel(e.fotoId); if (e.planFotoId) await DB.fotoDel(e.planFotoId); } await DB.del(p.id); location.hash = "home"; } };
      const ga = $('.unten [data-a="galerie"]'); const fi = $('.unten [data-a="foto"]');
      if (fi && ga) ga.onchange = (e) => fi.onchange(e);
      if (fi) fi.onchange = async (e) => {
        const dateien = [...e.target.files]; e.target.value = ""; if (!dateien.length) return;
        for (const file of dateien) { const blob = await verkleinern(file); const fid = uid(); await DB.fotoPut({ id: fid, projektId: p.id, blob }); p.eintraege.push({ id: uid(), zeit: Date.now(), raumId: aktRaum, text: "📷 Foto", fotoId: fid, d: {} }); }
        await speichern(); const r = p.raeume.find((x) => x.id === aktRaum); toast(`📷 ${dateien.length > 1 ? dateien.length + " Fotos" : "Foto"} → ${r.name}`); sag(`${dateien.length > 1 ? dateien.length + " Fotos" : "Foto"} ${r.name}`); zeichne();
      };
      const dn = $('.unten [data-a="deckeneu"]'); if (dn) dn.onclick = async () => { const alt = p.eintraege.find((x) => x.raumId === aktRaum && x.deckeDaten); const e = alt || (await deckeDialog(p, aktRaum)); if (!e) return; await speichern(); await editorSchleife(p, e); await speichern(); zeichne(); };
      const wn = $('.unten [data-a="wandneu"]'); if (wn) wn.onclick = async () => { const e = await wandDialog(p, aktRaum); if (!e) return; await speichern(); await editorSchleife(p, e); await speichern(); zeichne(); };
      if (!raum) return;
      const ta = $(".diktat", el);
      $('[data-a="ok"]', el).onclick = async () => { const mb2 = $('[data-a="mic"]', el); if (mb2 && mb2._sr) { try { mb2._sr.abort(); } catch (e) { /* egal */ } mb2._sr = null; mb2.classList.remove("an"); } ta.blur(); const t = ta.value.trim(); if (!t) { ta.focus(); return toast("Erst ins Feld tippen und sprechen 🎤"); } if (await verarbeiten(p, t)) { ta.value = ""; await speichern(); zeichne(); } };
      $('[data-a="leeren"]', el).onclick = () => { ta.value = ""; ta.focus(); toast("Feld geleert – neu sprechen"); };
      const lz = $('[data-a="letzte"]', el); if (lz) lz.onclick = async () => {
        const e = p.eintraege.filter((x) => x.raumId === aktRaum && !x.fotoId).pop(); if (!e) return;
        if ((await frage("Letzte Eingabe rückgängig?", `„${esc(e.text)}“<br><small>${esc(deltaText(e.d || {}))}</small>`, [["ja", "↶ Ja, entfernen", "volt"], ["", "Abbrechen"]])) !== "ja") return;
        p.eintraege = p.eintraege.filter((x) => x.id !== e.id); await speichern(); toast("Entfernt"); zeichne();
      };
      ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $('[data-a="ok"]', el).click(); } });
      const mb = $('[data-a="mic"]', el); if (mb) mb.onclick = () => hoeren(mb, ta, () => $('[data-a="ok"]', el).click());
      $$("[data-z]", el).forEach((b) => (b.onclick = async () => {
        const k = b.dataset.z, d = +b.dataset.d; if (d < 0 && !(raumStand(p, aktRaum).items[k] > 0)) return;
        p.eintraege.push({ id: uid(), zeit: Date.now(), raumId: aktRaum, text: `${d > 0 ? "＋" : "−"} ${KAT[k].n} (angetippt)`, d: { items: { [k]: d } } }); await speichern(); zeichne();
      }));
      $$("[data-fx]", el).forEach((b) => (b.onclick = async (ev) => {
        ev.stopPropagation(); const e = p.eintraege.find((x) => x.id === b.dataset.fx); if (!e) return;
        if ((await frage("Foto löschen?", e.plan ? "Die Einzeichnung auf diesem Foto wird mit gelöscht." : "Das Foto wird von diesem Gerät gelöscht.", [["ja", "🗑 Ja, Foto löschen", "danger"], ["", "Abbrechen"]])) !== "ja") return;
        p.eintraege = p.eintraege.filter((x) => x.id !== e.id); if (e.fotoId) await DB.fotoDel(e.fotoId); if (e.planFotoId) await DB.fotoDel(e.planFotoId);
        await speichern(); toast("Foto gelöscht"); zeichne();
      }));
      $$("[data-e]", el).forEach((li) => (li.onclick = () => eintragMenue(p, li.dataset.e).then((x) => { if (x) { speichern(); zeichne(); } })));
      for (const img of $$("img[data-foto]", el)) { img.src = await fotoURL(img.dataset.foto); if (img.closest(".fotos")) img.parentNode.onclick = () => { const e = p.eintraege.find((x) => x.fotoId === img.dataset.foto || x.planFotoId === img.dataset.foto); eintragMenue(p, e.id).then((x) => { if (x) { speichern(); zeichne(); } }); }; }
    };
    await zeichne();
  }

  // Raum wählen / neu anlegen
  async function raumWaehlen(p, titel = "Welcher Raum?") {
    const v = await dialog(`<p class="frage">${titel}</p>${p.raeume.length ? `<p class="muted">Schon angelegt:</p><div class="raum-wahl">${p.raeume.map((r) => `<button data-v="id:${r.id}" style="border-color:${r.farbe};border-width:2px">${esc(r.name)}</button>`).join("")}</div><p class="muted" style="margin-top:14px">Neuer Raum:</p>` : ""}
      <div class="raum-wahl">${RAUM_LISTE.map((r) => `<button data-v="neu:${esc(r)}">${esc(r)}</button>`).join("")}<button data-v="eigen" style="color:var(--volt)">✏️ Eigener Name</button></div><div class="btns"><button class="btn" data-v="">Abbrechen</button></div>`);
    if (!v) return null;
    if (v.startsWith("id:")) return p.raeume.find((r) => r.id === v.slice(3));
    let name = v === "eigen" ? prompt("Name des Raums (z. B. Kinderzimmer 2):") : v.slice(4); if (!name) return null;
    return raumNeu(p, name);
  }
  function raumNeu(p, name) {
    const gleich = p.raeume.filter((r) => r.name === name || r.name.startsWith(name + " ")).length;
    const r = { id: uid(), name: gleich ? `${name} ${gleich + 1}` : name, farbe: FARBEN[p.raeume.length % FARBEN.length] };
    p.raeume.push(r); return r;
  }
  const raumFinden = (p, name) => p.raeume.find((r) => r.name.toLowerCase() === name.toLowerCase());

  // Ansage verarbeiten – mit Sicherheitsfragen, wenn es nach einem neuen Raum aussieht
  async function verarbeiten(p, text) {
    const stuecke = verstehe(text); const gesagt = [];
    if (!stuecke.length) { await frage("Nicht verstanden 🤔", `„${esc(text)}“ – ich habe darin keine Maße oder Mengen erkannt. Als Notiz speichern?`, [["n", "Ja, als Notiz", "volt"], ["", "Nein"]]).then((v) => { if (v) { p.eintraege.push({ id: uid(), zeit: Date.now(), raumId: aktRaum, text, d: { notiz: [text] } }); gesagt.push("Notiz gespeichert"); } }); sag(gesagt.join(". ")); return !!gesagt.length; }
    for (const s of stuecke) {
      if (s.kunde && !p.kunde.bueroId) {
        const t = kundenSuche(s.kunde);
        if (t.length) { const v = await frage(`Meinst du ${esc(kName(t[0]))}?`, esc([t[0].strasse, t[0].ort].filter(Boolean).join(", ")) + " – aus deinem Büro", [["ja", "Ja, genau", "volt"], ["neu", `Nein – neuer Kunde „${esc(s.kunde)}“`], ["", "Abbrechen"]]); if (v === "ja") p.kunde = kundeUebernehmen(t[0]); else if (v === "neu") p.kunde.name = s.kunde; }
        else p.kunde.name = p.kunde.name || s.kunde.replace(/^\w/, (c) => c.toUpperCase());
        gesagt.push(`Kunde ${p.kunde.name}`);
      }
      if (s.raum) { let r = raumFinden(p, s.raum) || raumNeu(p, s.raum); aktRaum = r.id; }
      const d = s.d; if (!nichtLeer(d)) { if (s.raum) gesagt.push(`Jetzt ${p.raeume.find((r) => r.id === aktRaum).name}`); continue; }
      if (!aktRaum) { const r = await raumWaehlen(p, "In welchem Raum bist du?"); if (!r) return false; aktRaum = r.id; }
      let raum = p.raeume.find((r) => r.id === aktRaum);
      // Sicherung: Raum nicht genannt, aber Maße/Mengen sind schon da → nachfragen
      if (!s.raum) {
        const rs = raumStand(p, aktRaum);
        const doppelMass = Object.keys(d.mass).filter((k) => rs.mass[k]);
        const doppelItem = Object.keys(d.items).filter((k) => rs.items[k] > 0 && d.items[k] > 0);
        if (doppelMass.length || doppelItem.length) {
          const was = doppelMass.length ? `<b>${esc(raum.name)}</b> hat schon Maße (${massText(rs.mass)}).` : `<b>${esc(raum.name)}</b> hat schon ${doppelItem.map((k) => `${rs.items[k]} × ${esc(KAT[k].n)}`).join(", ")}.`;
          sag(`Achtung. ${raum.name} hat schon Werte. Bist du in einem neuen Raum?`);
          const v = await frage("⚠️ Bist du noch im " + esc(raum.name) + "?", was + " Du sagst gerade: „" + esc(deltaText(d)) + "“", [["neu", "🚪 Nein – neuer Raum", "volt"], [doppelMass.length ? "ersetzen" : "dazu", doppelMass.length ? `Ja – Maße im ${esc(raum.name)} ändern` : `Ja – im ${esc(raum.name)} dazuzählen`], ["", "Abbrechen"]]);
          if (!v) return false;
          if (v === "neu") { const r = await raumWaehlen(p, "In welchem Raum bist du jetzt?"); if (!r) return false; aktRaum = r.id; raum = r; }
        }
      }
      p.eintraege.push({ id: uid(), zeit: Date.now(), raumId: aktRaum, text, d });
      gesagt.push(`${raum.name}: ${deltaText(d)}`);
    }
    if (gesagt.length) { sag(gesagt.join(". ").replace(/×/g, "") + ". Gespeichert."); toast("✓ " + gesagt.join(" · ")); }
    return true;
  }

  // Spracheingabe per Knopf (falls das Gerät es kann) – sonst Diktat über die Tastatur
  function hoeren(btn, ta, fertig) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return;
    if (btn._sr) { try { btn._sr.abort(); } catch (e) { /* egal */ } btn._sr = null; btn.classList.remove("an"); return; }
    setTimeout(() => { if (btn._sr === sr) { try { sr.abort(); } catch (e) { /* egal */ } btn._sr = null; btn.classList.remove("an"); } }, 20000);
    const sr = new SR(); sr.lang = "de-DE"; sr.interimResults = true; sr.continuous = false; btn._sr = sr;
    const vorher = ta.value ? ta.value + " " : ""; btn.classList.add("an");
    sr.onresult = (e) => { ta.value = vorher + [...e.results].map((r) => r[0].transcript).join(" "); };
    sr.onerror = () => toast("Mikrofon geht nicht – bitte 🎤 auf der Tastatur nutzen");
    sr.onend = () => { btn.classList.remove("an"); btn._sr = null; if (ta.value.trim() && ta.value !== vorher) fertig(); };
    try { sr.start(); } catch (e) { btn.classList.remove("an"); btn._sr = null; }
  }

  async function eintragMenue(p, eid) {
    const e = p.eintraege.find((x) => x.id === eid); if (!e) return false;
    const raum = p.raeume.find((r) => r.id === e.raumId);
    const v = await dialog(`<p class="frage">${uhr(e.zeit)} · ${esc(raum ? raum.name : "")}</p>${e.fotoId ? `<img class="bigimg" data-gross>${e.plan ? `<p class="muted">${planText(e)}</p>` : ""}` : `<p>„${esc(e.text)}“</p><p class="muted">${esc(deltaText(e.d || {}))}</p>`}
      <div class="btns">${e.fotoId ? `<button class="btn volt" data-v="zeichnen">✏️ ${e.plan ? "Einzeichnung bearbeiten" : "Steckdosen & Schalter einzeichnen"}</button>` : ""}<button class="btn ${e.fotoId ? "" : "volt"}" data-v="schieb">↪︎ In anderen Raum verschieben</button><button class="btn danger" data-v="del">🗑 Löschen</button><button class="btn" data-v="">Schließen</button></div>`, async (dl) => { const i = $("[data-gross]", dl); if (i) i.src = await fotoURL(e.planFotoId || e.fotoId); });
    if (v === "zeichnen") { await editorSchleife(p, e); return true; }
    if (v === "schieb") { const r = await raumWaehlen(p, "Verschieben nach …"); if (!r) return false; e.raumId = r.id; toast(`↪︎ nach ${r.name} verschoben`); return true; }
    if (v === "del") { p.eintraege = p.eintraege.filter((x) => x.id !== eid); if (e.fotoId) await DB.fotoDel(e.fotoId); if (e.planFotoId) await DB.fotoDel(e.planFotoId); toast("Gelöscht"); return true; }
    return false;
  }


  // ---------- Einzeichnen: Symbole aufs Wandfoto schieben, Höhe, Stift, Wand 1–4 ----------
  // [Schlüssel, Kürzel, Name, Farbe, Schrift, Gruppe, Standardhöhe cm]
  const SYM = [
    ["oe_tuer", "🚪", "Tür 90", "#ffffff", "#111", "🚪 Türen & Fenster", ""], ["oe_tuer100", "🚪", "Tür 100", "#ffffff", "#111", "🚪 Türen & Fenster", ""], ["oe_tuer2", "🚪🚪", "Doppeltür 180", "#ffffff", "#111", "🚪 Türen & Fenster", ""],
    ["oe_balkon", "⇥", "Balkon-/Terrassentür", "#cfe8ff", "#111", "🚪 Türen & Fenster", ""], ["oe_fenster", "▭", "Fenster", "#cfe8ff", "#111", "🚪 Türen & Fenster", ""], ["oe_fenster2", "▭▭", "Fenster breit", "#cfe8ff", "#111", "🚪 Türen & Fenster", ""],
    ["sd1", "SD", "Steckdose", "#ffd23c", "#111", "Steckdosen", "30"], ["sd2", "2×", "Doppel-Steckdose", "#ffd23c", "#111", "Steckdosen", "30"], ["sd3", "3×", "3-fach-Steckdose", "#ffd23c", "#111", "Steckdosen", "30"],
    ["sdusb", "USB", "Steckdose + USB", "#ffd23c", "#111", "Steckdosen", "30"], ["sdklapp", "KD", "Steckd. Klappdeckel", "#ffd23c", "#111", "Steckdosen", "30"], ["sdaus", "IP", "Außensteckdose", "#ffb020", "#111", "Steckdosen", "30"],
    ["sdcee", "CEE", "CEE / Kraftsteckdose", "#ff6b4a", "#fff", "Steckdosen", "30"], ["sdarb", "AP", "Arbeitsplatte (Küche)", "#ffd23c", "#111", "Steckdosen", "115"],
    ["sch1", "S", "Schalter", "#2f6fdb", "#fff", "Schalter", "105"], ["schw", "W", "Wechselschalter", "#2f6fdb", "#fff", "Schalter", "105"], ["schk", "K", "Kreuzschalter", "#2f6fdb", "#fff", "Schalter", "105"],
    ["schs", "SS", "Serienschalter", "#2f6fdb", "#fff", "Schalter", "105"], ["taster", "T", "Taster", "#2f6fdb", "#fff", "Schalter", "105"], ["dimmer", "D", "Dimmer", "#2f6fdb", "#fff", "Schalter", "105"],
    ["rs", "RS", "Rollladen-/Jalousieschalter", "#2f6fdb", "#fff", "Schalter", "105"], ["knx", "KNX", "Smart-/KNX-Taster", "#2f6fdb", "#fff", "Schalter", "105"], ["kontroll", "KS", "Schalter m. Kontroll-L.", "#2f6fdb", "#fff", "Schalter", "105"],
    ["auslass", "L", "Decken-Auslass", "#ffffff", "#111", "Licht", ""], ["wandl", "WL", "Wandleuchte", "#ffffff", "#111", "Licht", "200"], ["spot", "•", "Einbauspot", "#ffffff", "#111", "Licht", ""],
    ["ledleiste", "LED", "LED-Leiste", "#ffffff", "#111", "Licht", ""], ["aussenl", "AL", "Außenleuchte", "#ffffff", "#111", "Licht", "200"], ["bwm", "BM", "Bewegungsmelder", "#9b59b6", "#fff", "Licht", "220"], ["praes", "PM", "Präsenzmelder (Decke)", "#9b59b6", "#fff", "Licht", ""], ["pendel", "P", "Pendelleuchte", "#ffffff", "#111", "Licht", ""],
    ["lan", "LAN", "Netzwerkdose", "#1f9d55", "#fff", "Daten & TV", "30"], ["tv", "TV", "TV/Antenne", "#1f9d55", "#fff", "Daten & TV", "30"], ["sat", "SAT", "SAT-Dose", "#1f9d55", "#fff", "Daten & TV", "30"],
    ["tae", "TAE", "Telefon (TAE)", "#1f9d55", "#fff", "Daten & TV", "30"], ["wlan", "AP", "WLAN-Access-Point", "#1f9d55", "#fff", "Daten & TV", ""], ["lsp", "LS", "Lautsprecher", "#1f9d55", "#fff", "Daten & TV", ""], ["leer", "LD", "Leerdose / Leerrohr", "#1f9d55", "#fff", "Daten & TV", "30"],
    ["herd", "H", "Herdanschluss 400 V", "#ff6b4a", "#fff", "Geräte", "30"], ["backofen", "BO", "Backofen", "#ff6b4a", "#fff", "Geräte", "30"], ["spuel", "GS", "Spülmaschine", "#ff6b4a", "#fff", "Geräte", "30"],
    ["dunst", "DA", "Dunstabzug", "#ff6b4a", "#fff", "Geräte", "210"], ["kuehl", "KÜ", "Kühlschrank", "#ff6b4a", "#fff", "Geräte", "30"], ["wm", "WM", "Waschmaschine", "#ff6b4a", "#fff", "Geräte", "30"], ["tr", "TR", "Trockner", "#ff6b4a", "#fff", "Geräte", "30"],
    ["dlh", "DLH", "Durchlauferhitzer", "#ff6b4a", "#fff", "Geräte", ""], ["klima", "KL", "Klimagerät", "#ff6b4a", "#fff", "Geräte", "220"], ["lueft", "LÜ", "Lüfter", "#ff6b4a", "#fff", "Geräte", ""], ["wallbox", "WB", "Wallbox", "#ff6b4a", "#fff", "Geräte", "120"],
    ["rollo", "R", "Rollladen-/Jalousiemotor", "#8e8e8e", "#fff", "Sonstiges", ""], ["thermo", "TH", "Thermostat / Raumregler", "#8e8e8e", "#fff", "Sonstiges", "150"], ["klingel", "KT", "Klingeltaster", "#8e8e8e", "#fff", "Sonstiges", "130"],
    ["sprech", "SP", "Sprechanlage", "#8e8e8e", "#fff", "Sonstiges", "150"], ["gong", "G", "Gong", "#8e8e8e", "#fff", "Sonstiges", ""], ["abzw", "AD", "Abzweigdose", "#8e8e8e", "#fff", "Sonstiges", "30"], ["uv", "UV", "Unterverteiler", "#8e8e8e", "#fff", "Sonstiges", "160"],
    ["rauch", "RM", "Rauchmelder", "#c0392b", "#fff", "Sicherheit", ""], ["kamera", "CAM", "Kamera", "#c0392b", "#fff", "Sicherheit", ""], ["alarm", "AM", "Alarm-Melder", "#c0392b", "#fff", "Sicherheit", ""], ["fenstk", "FK", "Fensterkontakt", "#c0392b", "#fff", "Sicherheit", ""],
  ];
  // Deckenansicht: Möbel, Tür und Fenster von oben – nur zur Orientierung, werden nicht gezählt
  const MB_GRUPPE = "🛋 Möbel & Tür";
  SYM.push(["mb_esstisch", "", "Esstisch", "#c8a46e", "#111", MB_GRUPPE, ""], ["mb_couchtisch", "", "Couchtisch", "#c8a46e", "#111", MB_GRUPPE, ""], ["mb_sofa", "", "Sofa", "#8fa3b8", "#111", MB_GRUPPE, ""], ["mb_bett", "", "Bett", "#dfe6ee", "#111", MB_GRUPPE, ""],
    ["mb_kueche", "", "Küchenzeile / Insel", "#e8e8e8", "#111", MB_GRUPPE, ""], ["mb_schreib", "", "Schreibtisch", "#c8a46e", "#111", MB_GRUPPE, ""], ["mb_tuer", "", "Tür (von oben)", "#ffffff", "#111", MB_GRUPPE, ""], ["mb_fenster", "", "Fenster (von oben)", "#cfe8ff", "#111", MB_GRUPPE, ""]);
  const istMb = (t) => String(t).startsWith("mb_");
  const SYM_GRUPPEN = [...new Set(SYM.map((x) => x[5]))].filter((g) => g !== MB_GRUPPE);
  const DECKE_GRUPPEN = ["Licht", MB_GRUPPE, "Sicherheit", "Daten & TV"];
  // Kombination: Rahmen mit frei wählbaren Einsätzen (Wunsch User 19.12.2026)
  SYM.push(["kombisd", "K", "Kombination (Rahmen)", "#ffffff", "#111", "Steckdosen", "30"], ["kombi", "K", "Kombination (Rahmen)", "#ffffff", "#111", "Schalter", "105"]);
  const istKombi = (t) => t === "kombi" || t === "kombisd";
  // Fertige, gängige Kombinationen (von oben nach unten bzw. von links nach rechts) – nur reinziehen
  const KOMBI_VOR = {
    kv_s_sd: ["kombi", ["sch1", "sd1"], false, "Schalter + Steckdose"],
    kv_w_sd: ["kombi", ["schw", "sd1"], false, "Wechsel + Steckdose"],
    kv_ss_sd: ["kombi", ["sch1", "sch1", "sd1"], false, "2 Schalter + Steckdose"],
    kv_ser_sd: ["kombi", ["schs", "sd1"], false, "Serienschalter + Steckdose"],
    kv_s_rs_sd: ["kombi", ["sch1", "rs", "sd1"], false, "Schalter + Jalousie + Steckdose"],
    kv_ss_rs_sd: ["kombi", ["sch1", "sch1", "rs", "sd1"], false, "2 Schalter + Jalousie + Steckdose"],
    kv_ww: ["kombi", ["schw", "schw"], false, "2 Wechsel untereinander"],
    kv_sss: ["kombi", ["sch1", "sch1", "sch1"], false, "3 Schalter untereinander"],
    kv_sd4: ["kombisd", ["sd1", "sd1", "sd1", "sd1"], true, "4-fach Steckdose"],
    kv_sd_lan: ["kombisd", ["sd1", "lan"], true, "Steckdose + LAN"],
    kv_sd2_lan: ["kombisd", ["sd1", "sd1", "lan"], true, "2 Steckdosen + LAN"],
    kv_tv: ["kombisd", ["sd1", "sd1", "sat", "lan"], true, "TV-Ecke: 2 Steckd. + SAT + LAN"],
    kv_bett: ["kombi", ["sch1", "sd1", "sdusb"], true, "Bett: Schalter + Steckd. + USB"],
  };
  SYM.push(...Object.entries(KOMBI_VOR).map(([k, v]) => [k, "K", v[3], "#ffffff", "#111", v[0] === "kombi" ? "Schalter" : "Steckdosen", ""]));
  const KOMBI_EIN = [["sch1", "Schalter"], ["schw", "Wechsel"], ["schk", "Kreuz"], ["taster", "Taster"], ["dimmer", "Dimmer"], ["schs", "Serienschalter"], ["rs", "Jalousie"], ["knx", "KNX"], ["sd1", "Steckdose"], ["sdusb", "Steckd.+USB"], ["sdklapp", "Klappdeckel"], ["lan", "LAN"], ["sat", "SAT"], ["tv", "TV"], ["tae", "Telefon"], ["leer", "Blind/Leer"]];
  const kombiTeile = (m) => (istKombi(m.t) ? m.ein || [] : [m.t]);
  const SYMK = Object.fromEntries(SYM.map((x) => [x[0], x]));
  const kombiName = (t) => (KOMBI_EIN.find((x) => x[0] === t) || [t, SYMK[t] ? SYMK[t][2] : t])[1];
  const kombiText = (m) => `Kombination ${(m.ein || []).length}-fach ${m.quer ? "waagrecht" : "senkrecht"} (${(m.ein || []).map(kombiName).join(", ") || "leer"})`;
  const istOe = (t) => String(t).startsWith("oe_");
  const OE_DEF = { oe_tuer: { b: 90, hh: 201, br: 0 }, oe_tuer100: { b: 100, hh: 201, br: 0 }, oe_tuer2: { b: 180, hh: 201, br: 0 }, oe_balkon: { b: 100, hh: 220, br: 0 }, oe_fenster: { b: 120, hh: 130, br: 90 }, oe_fenster2: { b: 200, hh: 130, br: 90 } };
  const istFenster = (t) => t === "oe_fenster" || t === "oe_fenster2";
  const HOEHEN = [["", "–"], ["30", "30 cm"], ["105", "105 (Schalter)"], ["115", "115 (Küche)"], ["120", "120"], ["130", "130"], ["150", "150"], ["160", "160"], ["200", "200"], ["210", "210"], ["220", "220"]];
  const planText = (e) => { const z = {}; (e.plan.marks || []).filter((m) => !istOe(m.t) && !istMb(m.t)).forEach((m) => { if (istKombi(m.t)) { const rk = `Rahmen ${(m.ein || []).length}-fach`; z[rk] = (z[rk] || 0) + 1; } kombiTeile(m).forEach((t) => (z[t] = (z[t] || 0) + 1)); }); return (e.deckeDaten ? "Decke: " : "") + (e.wand ? `Wand ${e.wand}${e.plan.b ? ` (${mDE(e.plan.b)} × ${mDE(e.plan.hw || "?")} m)` : ""}: ` : "") + Object.entries(z).map(([t, n]) => `${n}× ${SYMK[t] ? SYMK[t][2] : t}`).join(", "); };
  const planDetail = (e) => (e.plan.marks || []).filter((m) => !istMb(m.t)).map((m) => `${istKombi(m.t) ? kombiText(m) : SYMK[m.t] ? SYMK[m.t][2] : m.t}${m.name ? ` „${m.name}“` : ""}${m.links != null ? ` ${m.links} cm v. ${e.deckeDaten ? "Wand 4" : "links"}` : ""}${e.deckeDaten && m.hBer != null ? `, ${m.hBer} cm v. Wand 1` : ""}${m.h ? `, ${m.h} cm hoch` : ""}`).join("; ");
  const SYM_GR = { k: [0.42, "klein"], m: [0.6, "mittel"], g: [0.85, "groß"] };
  const symR = (W) => W * 0.028 * (SYM_GR[einst().symGr] || SYM_GR.k)[0];
  // ---------- Symbole wie echte Dosen/Schalter (Frontansicht). Einheit: 1 = halbe Rahmenbreite ----------
  // Teile: ["p", Pfad, Füllung, Linie, Linienbreite] · ["t", Text, Farbe, Größe, y]
  const _kr = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const _re = (x, y, w, h, rr = 0) => (rr ? `M${x + rr} ${y}h${w - 2 * rr}a${rr} ${rr} 0 0 1 ${rr} ${rr}v${h - 2 * rr}a${rr} ${rr} 0 0 1 ${-rr} ${rr}h${-(w - 2 * rr)}a${rr} ${rr} 0 0 1 ${-rr} ${-rr}v${-(h - 2 * rr)}a${rr} ${rr} 0 0 1 ${rr} ${-rr}Z` : `M${x} ${y}h${w}v${h}h${-w}Z`);
  const RAHMEN = "#f5f5f2", EINS = "#e4e4de", RAND = "#8f8f88", LOCH = "#1d1d1d";
  const _schuko = (cx, f = 1) => [["p", _kr(cx, 0, 0.7 * f), EINS, RAND, 0.06], ["p", _kr(cx - 0.29 * f, 0, 0.11 * f) + _kr(cx + 0.29 * f, 0, 0.11 * f), LOCH], ["p", _re(cx - 0.13 * f, -0.7 * f, 0.26 * f, 0.13 * f) + _re(cx - 0.13 * f, 0.57 * f, 0.26 * f, 0.13 * f), "#9b9b94"]];
  const _wippe = (cx, w = 1.24) => [["p", _re(cx - w / 2, -0.74, w, 1.48, 0.1), "#ffffff", RAND, 0.06]];
  const _pfeilHoch = (cx, cy, s) => `M${cx} ${cy - s}L${cx + s} ${cy + s * 0.6}L${cx - s} ${cy + s * 0.6}Z`;
  const _pfeilRunter = (cx, cy, s) => `M${cx} ${cy + s}L${cx + s} ${cy - s * 0.6}L${cx - s} ${cy - s * 0.6}Z`;
  const _txt = (t, c = "#333", g = 0.55, y = 0.2) => ["t", t, c, g, y];
  // [Rahmen-Fächer (1 = einfach), Teile, ohne Rahmen?]
  const GLYPH = {
    kombi: [0.7, [["p", _re(-0.62, -0.95, 1.24, 1.9, 0.15), "#ffffff", "#333", 0.07], ["p", _re(-0.42, -0.8, 0.84, 0.46, 0.08) + _re(-0.42, -0.23, 0.84, 0.46, 0.08) + _re(-0.42, 0.34, 0.84, 0.46, 0.08), "#e3eaf3", "#555", 0.05]], true],
    kombisd: [0.7, [["p", _re(-0.62, -0.95, 1.24, 1.9, 0.15), "#ffffff", "#333", 0.07], ["p", _re(-0.42, -0.8, 0.84, 0.46, 0.08) + _re(-0.42, -0.23, 0.84, 0.46, 0.08) + _re(-0.42, 0.34, 0.84, 0.46, 0.08), "#fff3c4", "#555", 0.05]], true],
    herd: [1, [["p", _kr(0, 0, 0.62), "#ffffff", "#333", 0.07], ["p", [0, 1, 2, 3, 4].map((i) => _kr(Math.sin((i * 2 * Math.PI) / 5) * 0.36, -Math.cos((i * 2 * Math.PI) / 5) * 0.36, 0.1)).join(""), "#333"], ["p", _kr(0, 0, 0.09), "#2e9e4f"]]],
    sd1: [1, _schuko(0)], sd2: [2, [..._schuko(-1), ..._schuko(1)]], sd3: [3, [..._schuko(-2), ..._schuko(0), ..._schuko(2)]],
    sdarb: [2, [..._schuko(-1), ..._schuko(1)]],
    sdusb: [2, [..._schuko(-1), ["p", _re(0.45, -0.6, 1.1, 1.2, 0.1), EINS, RAND, 0.06], ["p", _re(0.7, -0.38, 0.6, 0.2) + _re(0.7, 0.18, 0.6, 0.2), LOCH]]],
    sdklapp: [1, [..._schuko(0, 0.85), ["p", _re(-0.82, -0.92, 1.64, 0.3, 0.08), "#d0d0ca", RAND, 0.05]]],
    sdaus: [1, [["p", _re(-0.9, -0.9, 1.8, 1.8, 0.2), "#7d8389"], ..._schuko(0, 0.78), ["p", _re(-0.82, -0.94, 1.64, 0.32, 0.08), "#9aa1a8", "#5b6066", 0.05]]],
    sdcee: [1, [["p", _kr(0, 0, 0.82), "#d63b2f", "#7a1d16", 0.07], ["p", [[0, -0.45], [0.43, -0.14], [0.27, 0.37], [-0.27, 0.37], [-0.43, -0.14]].map(([x, y]) => _kr(x, y, 0.1)).join("") + _kr(0, 0.02, 0.13), LOCH]]],
    sch1: [1, _wippe(0)],
    schw: [1, [..._wippe(0), ["p", _pfeilHoch(0, -0.3, 0.2) + _pfeilRunter(0, 0.3, 0.2), "#7a7a74"]]],
    schk: [1, [..._wippe(0), ["p", "M-0.28 -0.28L0.28 0.28M0.28 -0.28L-0.28 0.28", "none", "#7a7a74", 0.12]]],
    schs: [1, [["p", _re(-0.64, -0.74, 0.62, 1.48, 0.08) + _re(0.02, -0.74, 0.62, 1.48, 0.08), "#ffffff", RAND, 0.06]]],
    taster: [1, [..._wippe(0), ["p", _kr(0, 0, 0.2), "none", "#4a90d9", 0.09]]],
    kontroll: [1, [..._wippe(0), ["p", _re(-0.14, -0.6, 0.28, 0.16, 0.05), "#ff8a1e"]]],
    dimmer: [1, [["p", _kr(0, 0, 0.62), "#ffffff", RAND, 0.07], ["p", "M0 -0.55L0 -0.25", "none", "#555", 0.1]]],
    rs: [1, [["p", _re(-0.64, -0.74, 0.62, 1.48, 0.08) + _re(0.02, -0.74, 0.62, 1.48, 0.08), "#ffffff", RAND, 0.06], ["p", _pfeilHoch(-0.33, 0, 0.17) + _pfeilRunter(0.33, 0, 0.17), "#555"]]],
    knx: [1, [["p", [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => _re(a * 0.36 - 0.3, b * 0.36 - 0.3, 0.6, 0.6, 0.06)).join(""), "#ffffff", RAND, 0.05], ["p", [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => _kr(a * 0.36, b * 0.36, 0.06)).join(""), "#4a90d9"]]],
    auslass: [1, [["p", _re(-0.36, -0.9, 0.72, 0.16, 0.06), "#9b9b94", "#333", 0.05], ["p", "M0 -0.74L0 -0.42", "none", "#333", 0.08], ["p", "M-0.78 0.32C-0.72 -0.12 -0.42 -0.42 0 -0.44C0.42 -0.42 0.72 -0.12 0.78 0.32Z", "#fff3b0", "#333", 0.07], ["p", _kr(0, 0.46, 0.16), "#ffe066", "#333", 0.04]], true],
    spot: [1, [["p", _kr(0, 0, 0.72), "#c9c9c3", "#555", 0.07], ["p", _kr(0, 0, 0.42), "#fff6b8", "#888", 0.05]], true],
    wandl: [1, [["p", _re(-0.2, 0.18, 0.4, 0.74, 0.12), "#c9c9c3", "#333", 0.06], ["p", "M0 0.2L0 -0.08", "none", "#333", 0.09], ["p", "M-0.74 -0.86L0.74 -0.86L0.42 -0.06L-0.42 -0.06Z", "#fff3b0", "#333", 0.07], ["p", _re(-0.62, -0.9, 1.24, 0.09, 0.04), "#ffe066"]], true],
    ledleiste: [1, [["p", _re(-1, -0.18, 2, 0.36, 0.1), "#fff3b0", "#333", 0.07], ["p", [-0.7, -0.35, 0, 0.35, 0.7].map((x) => _kr(x, 0, 0.07)).join(""), "#e0a800"]], true],
    aussenl: [1, [["p", _re(-0.44, -0.56, 0.88, 1.06, 0.05), "#fff3b0", "#222", 0.08], ["p", _kr(0, -0.04, 0.18), "#ffe066"], ["p", "M0 -0.56L0 0.5M-0.44 -0.04L0.44 -0.04", "none", "#555", 0.05], ["p", "M-0.62 -0.54L0 -0.95L0.62 -0.54Z", "#333"], ["p", _re(-0.54, 0.5, 1.08, 0.16, 0.04), "#333"]], true],
    bwm: [1, [["p", _re(-0.8, -0.8, 1.6, 1.6, 0.2), RAHMEN, RAND, 0.06], ["p", "M-0.5 0.25A0.5 0.5 0 0 1 0.5 0.25Z", "#ece2ff", "#9b59b6", 0.07], ["p", _kr(-0.2, 0.05, 0.06) + _kr(0, -0.05, 0.06) + _kr(0.2, 0.05, 0.06), "#9b59b6"]], true],
    praes: [1, [["p", _kr(0, 0, 0.8), RAHMEN, "#9b59b6", 0.08], ["p", _kr(0, 0, 0.36), "#ece2ff", "#9b59b6", 0.06], ["p", _kr(0, 0, 0.1), "#9b59b6"]], true],
    lan: [1, [["p", _re(-0.55, -0.42, 1.1, 0.84, 0.06), LOCH], ["p", _re(-0.2, 0.42, 0.4, 0.12), LOCH], ["p", _re(-0.4, -0.3, 0.8, 0.1), "#c9a227"]]],
    tv: [1, [["p", _kr(0, -0.38, 0.27) + _kr(0, 0.38, 0.27), EINS, RAND, 0.07], ["p", _kr(0, -0.38, 0.07) + _kr(0, 0.38, 0.07), LOCH]]],
    sat: [1, [["p", _kr(0, -0.5, 0.22) + _kr(0, 0, 0.22) + _kr(0, 0.5, 0.22), EINS, RAND, 0.06], ["p", _kr(0, -0.5, 0.06) + _kr(0, 0, 0.06) + _kr(0, 0.5, 0.06), LOCH]]],
    tae: [1, [["p", _re(-0.55, -0.32, 0.45, 0.7, 0.05) + _re(0.1, -0.32, 0.45, 0.7, 0.05), LOCH], _txt("TAE", "#666", 0.26, 0.7)]],
    wlan: [1, [["p", _kr(0, 0, 0.82), "#ffffff", "#1f9d55", 0.07], ["p", "M-0.42 -0.05A0.6 0.6 0 0 1 0.42 -0.05M-0.25 0.12A0.36 0.36 0 0 1 0.25 0.12", "none", "#1f9d55", 0.09], ["p", _kr(0, 0.32, 0.08), "#1f9d55"]], true],
    lsp: [1, [["p", _kr(0, 0, 0.82), "#e9e9e4", "#555", 0.07], ["p", _kr(0, 0, 0.55) + _kr(0, 0, 0.3), "none", "#888", 0.05], ["p", _kr(0, 0, 0.1), "#555"]], true],
    leer: [1, [["p", _re(-0.6, -0.6, 1.2, 1.2, 0.1), EINS, RAND, 0.06]]],
    rauch: [1, [["p", _kr(0, 0, 0.85), "#ffffff", "#c0392b", 0.08], ["p", _kr(0, 0, 0.55), "none", "#bbb", 0.05], ["p", _kr(0.3, -0.3, 0.09), "#e53935"]], true],
    kamera: [1, [["p", "M-0.75 -0.1A0.75 0.75 0 0 0 0.75 -0.1Z", "#ffffff", "#333", 0.07], ["p", _re(-0.85, -0.3, 1.7, 0.22, 0.05), "#ddd", "#333", 0.06], ["p", _kr(0, 0.18, 0.2), "#222"]], true],
    // Deckenansicht: Möbel & Tür nur zur Orientierung (werden nicht gezählt)
    mb_esstisch: [2.2, [["p", [[-1.3, -1.25], [0, -1.25], [1.3, -1.25], [-1.3, 1.25], [0, 1.25], [1.3, 1.25]].map(([x, y]) => _kr(x, y, 0.32)).join(""), "#d9c7a8", "#7a5c33", 0.07], ["p", _re(-1.9, -0.85, 3.8, 1.7, 0.15), "#c8a46e", "#7a5c33", 0.1], _txt("Esstisch", "#6b5232", 0.3, 0.68)], true],
    mb_couchtisch: [1.4, [["p", _re(-1.3, -0.7, 2.6, 1.4, 0.15), "#c8a46e", "#7a5c33", 0.1], _txt("Tisch", "#3d2b12", 0.4, 0.14)], true],
    mb_sofa: [2.4, [["p", _re(-2.3, -1, 4.6, 2, 0.3), "#8fa3b8", "#45566a", 0.1], ["p", _re(-1.9, -0.45, 3.8, 1.25, 0.15), "#b5c4d4"], _txt("Sofa", "#1e2a36", 0.45, 0.35)], true],
    mb_bett: [1.8, [["p", _re(-1.7, -2.1, 3.4, 4.2, 0.2), "#dfe6ee", "#5a6672", 0.1], ["p", _re(-1.45, -1.9, 1.3, 0.7, 0.15) + _re(0.15, -1.9, 1.3, 0.7, 0.15), "#ffffff", "#8a96a2", 0.06], _txt("Bett", "#2a333c", 0.5, 0.6)], true],
    mb_kueche: [2.6, [["p", _re(-2.5, -0.75, 5, 1.5, 0.08), "#e8e8e8", "#555", 0.1], ["p", _kr(-1.4, 0, 0.32) + _kr(-0.6, 0, 0.32), "none", "#555", 0.07], ["p", _re(0.6, -0.45, 1.3, 0.9, 0.12), "#cfd8dc", "#555", 0.06], _txt("Küche", "#333", 0.38, 0.55)], true],
    mb_schreib: [1.7, [["p", _re(-1.6, -0.8, 3.2, 1.6, 0.1), "#c8a46e", "#7a5c33", 0.1], ["p", _kr(0, 1.25, 0.38), "#8fa3b8", "#45566a", 0.06], _txt("Schreibt.", "#3d2b12", 0.36, 0.12)], true],
    mb_tuer: [1.1, [["p", "M-1 0.95L-1 -1.05", "none", "#333", 0.16], ["p", "M-1 -1.05A2 2 0 0 1 1 0.95", "none", "#888", 0.06], ["p", "M-1.1 0.95L1.1 0.95", "none", "#333", 0.2], _txt("Tür", "#333", 0.42, 0.55)], true],
    mb_fenster: [1.3, [["p", _re(-1.2, -0.22, 2.4, 0.44), "#cfe8ff", "#3b7dbf", 0.08], ["p", "M0 -0.22L0 0.22", "none", "#3b7dbf", 0.06], _txt("Fenster", "#1d4f80", 0.36, 0.75)], true],
    pendel: [1, [["p", "M0 -0.95L0 -0.45", "none", "#333", 0.07], ["p", "M-0.7 0.3L-0.25 -0.45L0.25 -0.45L0.7 0.3Z", "#fff3b0", "#333", 0.07], ["p", _kr(0, 0.42, 0.14), "#ffe066"]], true],
    uv: [1, [["p", _re(-0.85, -0.95, 1.7, 1.9, 0.08), "#ffffff", "#555", 0.07], ["p", [-0.55, -0.3, -0.05, 0.2, 0.45].map((x) => _re(x - 0.1, -0.5, 0.2, 0.55, 0.03)).join(""), "#2f6fdb"]], true],
  };
  // alles andere: Rahmen mit kurzem Namen (Geräteanschluss usw.)
  function glyphVon(t) {
    if (GLYPH[t]) return GLYPH[t];
    const s = SYMK[t] || ["", "?", "", "#ccc", "#111"];
    return [1, [["p", _re(-0.62, -0.62, 1.24, 1.24, 0.12), s[3], "#333", 0.05], _txt(s[1], s[4], s[1].length > 2 ? 0.42 : 0.6, s[1].length > 2 ? 0.15 : 0.21)]];
  }
  // Maße des Symbols in Einheiten (halbe Breite / halbe Höhe)
  const glyphMass = (t) => { const g = glyphVon(t); return { hw: g[0], hh: 1 }; };
  function glyphSvgTeile(t, r) {
    const [n, teile, ohne] = glyphVon(t); const s = SYMK[t] || ["", "?", "", "#ccc"];
    const rahmen = ohne ? "" : `<path d="${_re(-n, -1, 2 * n, 2, 0.22)}" fill="${RAHMEN}" stroke="${s[3]}" stroke-width="0.14"/>`;
    return `<g transform="scale(${r})">${rahmen}${teile.map((x) => (x[0] === "p" ? `<path d="${x[1]}" fill="${x[2] || "none"}"${x[3] ? ` stroke="${x[3]}" stroke-width="${x[4]}" stroke-linecap="round"` : ""}/>` : `<text y="${x[4]}" text-anchor="middle" font-size="${x[3]}" font-weight="800" fill="${x[2]}" font-family="Inter, Arial, sans-serif">${esc(x[1])}</text>`)).join("")}</g>`;
  }
  // kleines Bild für die Symbol-Leiste unten
  const glyphIcon = (t) => { const g = glyphVon(t); const w = g[0]; return `<svg viewBox="${-w - 0.15} -1.15 ${2 * w + 0.3} 2.3" width="${Math.min(60, 30 * (w + 0.15) / 1.15)}" height="30">${glyphSvgTeile(t, 1)}</svg>`; };
  function glyphCanvas(ctx, t, x, y, r) {
    const [n, teile, ohne] = glyphVon(t); const s = SYMK[t] || ["", "?", "", "#ccc"];
    ctx.save(); ctx.translate(x, y); ctx.scale(r, r); ctx.lineCap = "round";
    if (!ohne) { const p = new Path2D(_re(-n, -1, 2 * n, 2, 0.22)); ctx.fillStyle = RAHMEN; ctx.fill(p); ctx.lineWidth = 0.14; ctx.strokeStyle = s[3]; ctx.stroke(p); }
    for (const x2 of teile) {
      if (x2[0] === "p") { const p = new Path2D(x2[1]); if (x2[2] && x2[2] !== "none") { ctx.fillStyle = x2[2]; ctx.fill(p); } if (x2[3]) { ctx.lineWidth = x2[4]; ctx.strokeStyle = x2[3]; ctx.stroke(p); } }
      else { ctx.fillStyle = x2[2]; ctx.font = `800 ${x2[3]}px Inter, Arial, sans-serif`; ctx.textAlign = "center"; ctx.fillText(x2[1], 0, x2[4]); }
    }
    ctx.restore();
  }
  // Möbel in echter Größe: [Breite in cm, Breite des Bildes in Einheiten]
  const MB_CM = { mb_esstisch: [180, 3.8], mb_couchtisch: [110, 2.6], mb_sofa: [220, 4.6], mb_bett: [180, 3.4], mb_kueche: [280, 5], mb_schreib: [140, 3.2], mb_tuer: [90, 2], mb_fenster: [120, 2.4] };
  function symRFuer(m, plan, W) {
    const mb = MB_CM[m.t]; if (!mb || !plan || !plan.b) return symR(W) * (plan && plan.decke ? 1.6 : 1);
    const k = plan.kal || KAL0, pxCm = ((k.r - k.l) * W) / (plan.b * 100); return (mb[0] * pxCm) / mb[1];
  }
  // ---------- Kombination zeichnen ----------
  const KP = 2.2;
  function kombiMass(m) {
    const ein = m.ein && m.ein.length ? m.ein : [null]; const k = ein.length; const wmax = Math.max(...ein.map((t) => (t ? glyphVon(t)[0] : 1)));
    const pq = wmax * 2 + 0.25; return m.quer ? { ein, k, wmax, p: pq, hw: (k * pq) / 2 + 0.15, hh: 1.25 } : { ein, k, wmax, p: KP, hw: wmax + 0.3, hh: (k * KP) / 2 + 0.15 };
  }
  function kombiTeileSvg(m, r) {
    const q = kombiMass(m); let s = `<path d="${_re(-q.hw * r, -q.hh * r, 2 * q.hw * r, 2 * q.hh * r, 0.3 * r)}" fill="#ffffff" stroke="#333" stroke-width="${0.12 * r}"/>`;
    q.ein.forEach((t, i) => { const o = (i - (q.k - 1) / 2) * q.p * r; s += `<g transform="translate(${m.quer ? o : 0},${m.quer ? 0 : o})">${t ? glyphSvgTeile(t, r) : `<g transform="scale(${r})"><path d="${_re(-0.8, -0.8, 1.6, 1.6, 0.2)}" fill="none" stroke="#999" stroke-width="0.1" stroke-dasharray="0.25"/><text y="0.4" text-anchor="middle" font-size="1.2" font-weight="800" fill="#999" font-family="Inter, Arial, sans-serif">+</text></g>`}</g>`; });
    return s;
  }
  const kombiIcon = (k) => { const v = KOMBI_VOR[k]; const fm = { t: v[0], ein: v[1], quer: v[2] }; const q = kombiMass(fm); const hpx = 34, wpx = Math.min(64, (hpx * q.hw) / q.hh); return `<svg viewBox="${-q.hw - 0.1} ${-q.hh - 0.1} ${2 * q.hw + 0.2} ${2 * q.hh + 0.2}" width="${Math.round(wpx)}" height="${hpx}">${kombiTeileSvg(fm, 1)}</svg>`; };
  function kombiSvg(m, W, H, sel, plan) {
    const x = m.x * W, y = m.y * H, r = symRFuer(m, plan, W), q = kombiMass(m), HW = q.hw * r, HH = q.hh * r, F = "Inter, Arial, sans-serif";
    const aw = Math.max(HW * 1.15, W * 0.03), ah = Math.max(HH * 1.1, W * 0.03);
    return `<g data-m="${m.id}" transform="translate(${x},${y})"><rect x="${-aw}" y="${-ah}" width="${2 * aw}" height="${2 * ah}" fill="transparent"/>${sel ? `<rect x="${-HW - r * 0.3}" y="${-HH - r * 0.3}" width="${2 * HW + r * 0.6}" height="${2 * HH + r * 0.6}" rx="${r * 0.4}" fill="rgba(255,210,60,.25)" stroke="#ffd23c" stroke-width="${r * 0.16}"/>` : ""}${kombiTeileSvg(m, r)}${m.g ? `<circle cx="${HW + r * 0.2}" cy="${-HH}" r="${r * 0.5}" fill="${GRUPPE_FARBE[m.g]}" stroke="#111" stroke-width="${r * 0.08}"/><text x="${HW + r * 0.2}" y="${-HH + r * 0.21}" text-anchor="middle" font-size="${r * 0.6}" font-weight="900" fill="#111" font-family="${F}">${m.g}</text>` : ""}${m.h ? `<rect x="${-r * 1.2}" y="${HH + r * 0.25}" width="${r * 2.4}" height="${r * 0.85}" rx="${r * 0.2}" fill="#111"/><text y="${HH + r * 0.9}" text-anchor="middle" font-size="${r * 0.62}" font-weight="700" fill="#fff" font-family="${F}">${m.h} cm</text>` : ""}</g>`;
  }
  function kombiCanvas(ctx, m, x, y, r) {
    const q = kombiMass(m); ctx.save(); const p = new Path2D(_re(x - q.hw * r, y - q.hh * r, 2 * q.hw * r, 2 * q.hh * r, 0.3 * r)); ctx.fillStyle = "#ffffff"; ctx.fill(p); ctx.lineWidth = 0.12 * r; ctx.strokeStyle = "#333"; ctx.stroke(p); ctx.restore();
    q.ein.forEach((t, i) => { const o = (i - (q.k - 1) / 2) * q.p * r; if (t) glyphCanvas(ctx, t, x + (m.quer ? o : 0), y + (m.quer ? 0 : o), r); });
    ctx.textAlign = "center";
    if (m.g) { ctx.beginPath(); ctx.arc(x + q.hw * r + r * 0.2, y - q.hh * r, r * 0.5, 0, Math.PI * 2); ctx.fillStyle = GRUPPE_FARBE[m.g]; ctx.fill(); ctx.lineWidth = r * 0.08; ctx.strokeStyle = "#111"; ctx.stroke(); ctx.fillStyle = "#111"; ctx.font = `900 ${r * 0.6}px Inter, Arial, sans-serif`; ctx.fillText(m.g, x + q.hw * r + r * 0.2, y - q.hh * r + r * 0.21); }
    if (m.h) { ctx.fillStyle = "#111"; ctx.fillRect(x - r * 1.2, y + q.hh * r + r * 0.25, r * 2.4, r * 0.85); ctx.fillStyle = "#fff"; ctx.font = `700 ${r * 0.62}px Inter, Arial, sans-serif`; ctx.fillText(m.h + " cm", x, y + q.hh * r + r * 0.9); }
    return q;
  }
  function symSvg(m, W, H, sel, plan) {
    if (istKombi(m.t)) return kombiSvg(m, W, H, sel, plan);
    const x = m.x * W, y = m.y * H, r = symRFuer(m, plan, W), hw = glyphMass(m.t).hw * r, F = "Inter, Arial, sans-serif";
    // unsichtbare Fläche zum Antippen bleibt groß genug für den Finger
    return `<g data-m="${m.id}" transform="translate(${x},${y})"><rect x="${-Math.max(hw * 1.5, W * 0.03)}" y="${-Math.max(r * 1.6, W * 0.03)}" width="${2 * Math.max(hw * 1.5, W * 0.03)}" height="${2 * Math.max(r * 1.6, W * 0.03)}" fill="transparent"/>${sel ? `<rect x="${-hw - r * 0.35}" y="${-r * 1.35}" width="${2 * hw + r * 0.7}" height="${r * 2.7}" rx="${r * 0.4}" fill="rgba(255,210,60,.25)" stroke="#ffd23c" stroke-width="${r * 0.16}"/>` : ""}${glyphSvgTeile(m.t, r)}${m.g ? `<circle cx="${hw + r * 0.2}" cy="${-r * 1.05}" r="${r * 0.5}" fill="${GRUPPE_FARBE[m.g]}" stroke="#111" stroke-width="${r * 0.08}"/><text x="${hw + r * 0.2}" y="${-r * 0.84}" text-anchor="middle" font-size="${r * 0.6}" font-weight="900" fill="#111" font-family="${F}">${m.g}</text>` : ""}${m.h ? `<rect x="${-r * 1.2}" y="${r * 1.3}" width="${r * 2.4}" height="${r * 0.85}" rx="${r * 0.2}" fill="#111"/><text y="${r * 1.95}" text-anchor="middle" font-size="${r * 0.62}" font-weight="700" fill="#fff" font-family="${F}">${m.h} cm</text>` : ""}${m.name ? `<text y="${r * (m.h ? 2.9 : 1.95)}" text-anchor="middle" font-size="${r * 0.7}" font-weight="800" fill="#111" stroke="#fff" stroke-width="${r * 0.22}" paint-order="stroke" font-family="${F}">${esc(m.name)}</text>` : ""}</g>`;
  }
  // Öffnung (Tür/Fenster) als Rechteck in Bild-Anteilen; m.x = Mitte, Unterkante = Brüstung
  function oeRect(plan, m) {
    if (!plan.b || !plan.hw) return null; const k = plan.kal || KAL0;
    const w = (m.b / (plan.b * 100)) * (k.r - k.l), h = (m.hh / (plan.hw * 100)) * (k.u - k.o), unten = yAusCm(plan, m.br || 0);
    return { x: m.x - w / 2, y: unten - h, w, h };
  }
  const oeLinks = (plan, m) => { const lg = lage(plan, m); return lg.links == null ? null : Math.round(lg.links - m.b / 2); };
  function oeSvg(plan, m, W, H, sel) {
    const r = oeRect(plan, m); if (!r) return ""; const fen = istFenster(m.t) || m.t === "oe_balkon";
    const x = r.x * W, y = r.y * H, w = r.w * W, h = r.h * H;
    return `<g data-m="${m.id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fen ? "#cfe8ff" : "#ffffff"}" stroke="${sel ? "#ffd23c" : "#8a9096"}" stroke-width="${W * (sel ? 0.006 : 0.004)}"/>${fen ? `<line x1="${x + w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y + h}" stroke="#fff" stroke-width="${W * 0.004}"/>` : `<circle cx="${x + w - W * 0.012}" cy="${yAusCm(plan, 105) * H}" r="${W * 0.004}" fill="#8a9096"/>`}<text x="${x + w / 2}" y="${y + W * 0.03}" font-size="${W * 0.02}" font-weight="800" text-anchor="middle" fill="#333" font-family="Inter, Arial, sans-serif">${esc(SYMK[m.t][2].replace(/ \d+$/, ""))} ${m.b}${fen && !String(m.t).includes("balkon") ? ` · Br. ${m.br}` : ""}</text></g>`;
  }
  function linealSvg(plan, W, H) {
    if (!plan.b) return ""; const k = plan.kal || KAL0, B = plan.b * 100; let t = "";
    const yb = Math.min(H - 2, k.u * H + W * 0.01);
    for (let cm = 0; cm <= B + 0.1; cm += 10) { const x = xAusCm(plan, cm) * W, lang = cm % 50 === 0; t += `<line x1="${x}" y1="${yb}" x2="${x}" y2="${yb - W * (lang ? 0.022 : 0.011)}" stroke="#ffd23c" stroke-width="${W * (lang ? 0.0025 : 0.0015)}"/>`; if (cm % 50 === 0) t += `<text x="${x}" y="${yb - W * 0.026}" font-size="${W * 0.016}" font-weight="800" text-anchor="middle" fill="#ffd23c" stroke="#000" stroke-width="${W * 0.003}" paint-order="stroke" font-family="Inter, Arial, sans-serif">${cm}</text>`; }
    if (plan.hw) { const Hh = plan.hw * 100, xl = Math.max(2, k.l * W + W * 0.004); for (let cm = 0; cm <= Hh + 0.1; cm += 10) { const y = yAusCm(plan, cm) * H, lang = cm % 50 === 0; t += `<line x1="${xl}" y1="${y}" x2="${xl + W * (lang ? 0.02 : 0.01)}" y2="${y}" stroke="#ffd23c" stroke-width="${W * (lang ? 0.0025 : 0.0015)}"/>`; if (lang && cm) t += `<text x="${xl + W * 0.024}" y="${y + W * 0.006}" font-size="${W * 0.015}" font-weight="800" fill="#ffd23c" stroke="#000" stroke-width="${W * 0.003}" paint-order="stroke" font-family="Inter, Arial, sans-serif">${cm}</text>`; } }
    return `<g pointer-events="none">${t}</g>`;
  }
  function liveMass(plan, m, W, H) {
    const lg = lage(plan, m); if (lg.links == null) return "";
    let txt, x, y;
    if (istOe(m.t)) { const r = oeRect(plan, m); txt = `↔ ${oeLinks(plan, m)} cm bis ${istFenster(m.t) ? "Fenster" : "Tür"}${istFenster(m.t) ? ` · Brüstung ${m.br}` : ""}`; x = r.x * W + (r.w * W) / 2; y = r.y * H - W * 0.02; }
    else if (istMb(m.t)) return "";
    else { txt = plan.decke ? `↔ ${lg.links} cm v. Wand 4 · ↕ ${lg.hoehe} cm v. Wand 1` : `↔ ${lg.links} cm${lg.hoehe != null ? ` · ↕ ${lg.hoehe} cm` : ""}`; x = m.x * W; y = m.y * H - W * 0.075; }
    const fs = W * 0.026, bw = txt.length * fs * 0.55 + fs;
    // Pfeil von der linken Wandkante bis zum Objekt
    const k = plan.kal || KAL0, xl = k.l * W, xo = istOe(m.t) ? oeRect(plan, m).x * W : m.x * W, ya = Math.max(fs * 2, y + fs * 0.9);
    return `<g pointer-events="none"><line x1="${xl}" y1="${ya}" x2="${xo}" y2="${ya}" stroke="#ffd23c" stroke-width="${W * 0.003}" stroke-dasharray="${W * 0.008}"/><rect x="${x - bw / 2}" y="${y - fs * 1.1}" width="${bw}" height="${fs * 1.5}" rx="${fs * 0.3}" fill="#ffd23c"/><text x="${x}" y="${y}" font-size="${fs}" font-weight="900" text-anchor="middle" fill="#111" font-family="Inter, Arial, sans-serif">${txt}</text></g>`;
  }
  function zeichneAufCanvas(ctx, plan, W, H) {
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (const st of plan.striche || []) { ctx.strokeStyle = "#ff2d2d"; ctx.lineWidth = W * 0.006; ctx.beginPath(); st.forEach(([x, y], i) => (i ? ctx.lineTo(x * W, y * H) : ctx.moveTo(x * W, y * H))); ctx.stroke(); }
    for (const m of (plan.marks || []).filter((q) => istOe(q.t))) {
      const rr = oeRect(plan, m); if (!rr) continue; const fen = istFenster(m.t) || m.t === "oe_balkon";
      ctx.fillStyle = fen ? "#cfe8ff" : "#ffffff"; ctx.fillRect(rr.x * W, rr.y * H, rr.w * W, rr.h * H); ctx.lineWidth = W * 0.004; ctx.strokeStyle = "#8a9096"; ctx.strokeRect(rr.x * W, rr.y * H, rr.w * W, rr.h * H);
      ctx.fillStyle = "#333"; ctx.font = `800 ${W * 0.02}px Inter, Arial, sans-serif`; ctx.textAlign = "center"; ctx.fillText(`${SYMK[m.t][2].replace(/ \d+$/, "")} ${m.b} · ${oeLinks(plan, m)} cm v. l.`, rr.x * W + (rr.w * W) / 2, rr.y * H + W * 0.03);
    }
    for (const m of (plan.marks || []).filter((q) => !istOe(q.t)).sort((a, b) => istMb(b.t) - istMb(a.t))) {
      const s = SYMK[m.t] || ["", "?", "", "#ccc", "#111"]; const x = m.x * W, y = m.y * H, r = symRFuer(m, plan, W);
      const r2 = symRFuer(m, plan, W); const hw = glyphMass(m.t).hw * r2; void s; if (istMb(m.t)) { glyphCanvas(ctx, m.t, x, y, r2); continue; }
      if (istKombi(m.t)) { const q = kombiCanvas(ctx, m, x, y, r); const lk = lage(plan, m); if (lk.links != null) { const bw = r * 3.2, yy = y - q.hh * r - r * 1.3; ctx.fillStyle = "rgba(0,0,0,.75)"; ctx.fillRect(x - bw / 2, yy - r * 0.7, bw, r * 0.95); ctx.fillStyle = "#00e5ff"; ctx.font = `700 ${r * 0.68}px Inter, Arial, sans-serif`; ctx.textAlign = "center"; ctx.fillText("↔ " + lk.links + " cm", x, yy); } continue; }
      glyphCanvas(ctx, m.t, x, y, r); ctx.textAlign = "center";
      if (m.g) { ctx.beginPath(); ctx.arc(x + hw + r * 0.2, y - r * 1.05, r * 0.5, 0, Math.PI * 2); ctx.fillStyle = GRUPPE_FARBE[m.g]; ctx.fill(); ctx.lineWidth = r * 0.08; ctx.strokeStyle = "#111"; ctx.stroke(); ctx.fillStyle = "#111"; ctx.font = `900 ${r * 0.6}px Inter, Arial, sans-serif`; ctx.fillText(m.g, x + hw + r * 0.2, y - r * 0.84); }
      if (m.h) { ctx.fillStyle = "#111"; ctx.fillRect(x - r * 1.2, y + r * 1.3, r * 2.4, r * 0.85); ctx.fillStyle = "#fff"; ctx.font = `700 ${r * 0.62}px Inter, Arial, sans-serif`; ctx.fillText(m.h + " cm", x, y + r * 1.95); }
      if (m.name) { ctx.font = `800 ${r * 0.7}px Inter, Arial, sans-serif`; ctx.lineWidth = r * 0.22; ctx.strokeStyle = "#fff"; ctx.strokeText(m.name, x, y + r * (m.h ? 2.9 : 1.95)); ctx.fillStyle = "#111"; ctx.fillText(m.name, x, y + r * (m.h ? 2.9 : 1.95)); }
      const lg = lage(plan, m); if (istMb(m.t)) continue;
      if (lg.links != null) { const tx = plan.decke && lg.hoehe != null ? `↔ ${lg.links} · ↕ ${lg.hoehe} cm` : "↔ " + lg.links + " cm"; const bw = plan.decke ? r * 5.4 : r * 3.2; ctx.fillStyle = "rgba(0,0,0,.75)"; ctx.fillRect(x - bw / 2, y - r * 2.15, bw, r * 0.95); ctx.fillStyle = "#00e5ff"; ctx.font = `700 ${r * 0.68}px Inter, Arial, sans-serif`; ctx.fillText(tx, x, y - r * 1.45); }
    }
  }

  // ---------- Lichtgruppen: welche Schalter schalten welche Lampe → Aus-/Wechsel-/Kreuzschaltung ----------
  const SCHALT_T = ["sch1", "schw", "schk", "schs", "taster", "dimmer", "knx", "kontroll", "bwm", "praes"];
  const istSchaltM = (m) => SCHALT_T.includes(m.t) || (istKombi(m.t) && (m.ein || []).some((t) => SCHALT_T.includes(t)));
  const kombiStd = (m) => ((m.ein || []).some((t) => SCHALT_T.includes(t) || t === "rs") ? 105 : (m.ein || []).length ? 30 : m.t === "kombi" ? 105 : 30);
  const LICHT_T = ["auslass", "wandl", "spot", "ledleiste", "aussenl", "pendel"];
  const GRUPPEN_BUCHST = ["A", "B", "C", "D", "E", "F"];
  // Automatisch: normale Lichtschalter und Leuchten eines Raums gehören zu „Licht A“ (Hauptlicht) – änderbar per Antippen
  const AUTO_T = ["sch1", "schw", "schk", "schs", "taster", "dimmer", "auslass", "spot", "ledleiste"];
  const GRUPPE_FARBE = { A: "#ff2d95", B: "#00c2ff", C: "#ff9f1a", D: "#7cff4f", E: "#b388ff", F: "#ffe14d" };
  function schaltungVon(n) {
    if (n <= 0) return { art: "kein Schalter eingezeichnet", kurz: "–", key: "" };
    if (n === 1) return { art: "Ausschaltung", kurz: "1× Ausschalter", key: "sch1" };
    if (n === 2) return { art: "Wechselschaltung", kurz: "2× Wechselschalter", key: "schw" };
    return { art: n === 3 ? "Kreuzschaltung" : "Kreuzschaltung (oder Taster + Stromstoßschalter)", kurz: `2× Wechsel- + ${n - 2}× Kreuzschalter`, key: n === 3 ? "schk" : "taster" };
  }
  function lichtGruppen(p, raumId) {
    const g = {};
    for (const e of p.eintraege) if (e.raumId === raumId && e.plan) for (const m of e.plan.marks || []) if (m.g) {
      const x = (g[m.g] = g[m.g] || { lichter: 0, schalter: 0, orte: [], namen: [] });
      if (LICHT_T.includes(m.t)) { x.lichter++; if (m.name && !x.namen.includes(m.name)) x.namen.push(m.name); } else if (istSchaltM(m)) { x.schalter++; x.orte.push(`Wand ${e.wand || "?"}${m.links != null ? ` ${m.links} cm v. l.` : ""}`); }
    }
    return Object.entries(g).sort().map(([b, x]) => ({ b, ...x, ...schaltungVon(x.schalter) }));
  }
  const gruppenText = (gr) => gr.map((x) => `Licht ${x.b}${x.namen && x.namen.length ? ` (${x.namen.join(", ")})` : ""}: ${x.lichter} Leuchte(n), ${x.schalter} Schaltstelle(n) → ${x.art} (${x.kurz})`).join("\n");

  // Welche Schaltung brauche ich? (Erklärung für Lernen + Anklemmplan)
  const SCHALT_INFO = `<div class="card schalt-info"><h3>💡 Welche Schaltung brauche ich?</h3>
    <p class="muted">Entscheidend ist: <b>Von wie vielen Stellen</b> soll <b>dieselbe Lampe</b> geschaltet werden?</p>
    <table class="si-tab"><tr><th>Stellen</th><th>Schaltung</th><th>Du brauchst</th><th>Typisch</th></tr>
      <tr><td><b>1</b></td><td>Ausschaltung</td><td>1 Ausschalter</td><td>Bad, Abstellraum, WC</td></tr>
      <tr><td><b>2</b></td><td>Wechselschaltung</td><td>2 Wechselschalter</td><td>Flur (2 Türen), Wohnzimmer, Schlafzimmer (Tür + Bett)</td></tr>
      <tr><td><b>3</b></td><td>Kreuzschaltung</td><td>2 Wechsel- + 1 Kreuzschalter (in der Mitte)</td><td>Treppenhaus, langer Flur</td></tr>
      <tr><td><b>4 und mehr</b></td><td>Stromstoßschaltung</td><td>Taster + Stromstoßschalter im Verteiler</td><td>großer Flur, viele Türen</td></tr></table>
    <ul>
      <li><b>2 Ausschalter im Raum?</b> Ja – aber nur, wenn jeder eine <b>andere</b> Lampe schaltet (z. B. Deckenlicht + Spiegelleuchte). Für <b>dieselbe</b> Lampe von 2 Stellen geht das <b>nicht</b> → dann 2 Wechselschalter.</li>
      <li><b>Tipp:</b> Ein Wechselschalter funktioniert auch als Ausschalter (eine Klemme bleibt frei). Viele Elektriker setzen darum überall Wechselschalter.</li>
      <li><b>Serienschalter</b> = 2 Wippen in einem Schalter → 2 verschiedene Lampen (z. B. Decke + Spots) von <b>einer</b> Stelle.</li>
    </ul>
    <h3>🔆 Dimmer</h3>
    <ul>
      <li><b>1 Stelle:</b> Dimmer statt Ausschalter einsetzen.</li>
      <li><b>2 Stellen:</b> An einer Stelle ein <b>Dimmer mit Wechselfunktion</b> (Wechsel-Dimmer), an der anderen ein normaler Wechselschalter. Gedimmt wird nur am Dimmer, die andere Stelle schaltet nur an/aus.</li>
      <li><b>Bequemer:</b> Tast-Dimmer mit <b>Nebenstellen</b> (Taster) – dann kann man von jeder Stelle dimmen. Geht auch für 3 und mehr Stellen.</li>
      <li><b>LED:</b> Nur dimmbare LED-Lampen und einen <b>LED-geeigneten Dimmer</b> verwenden (Mindestlast beachten). Sonst flackert es.</li>
      <li>Ein Dimmer braucht oft eine <b>tiefe Schalterdose</b> und manchmal einen <b>Neutralleiter (N)</b> – vorher in die Anleitung schauen.</li>
    </ul></div>`;
  // Anklemmpläne (Skizzen) – Klemmen am Einsatz nach Herstellerangabe prüfen
  function anklemmSvg(art) {
    const ad = (x1, y1, x2, y2, f, d) => `<path d="M${x1} ${y1} ${d || `L${x2} ${y2}`}" stroke="${f}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    const sch = (x, y, t, kl) => `<rect x="${x - 55}" y="${y - 45}" width="110" height="90" rx="12" fill="#1b2028" stroke="#2f6fdb" stroke-width="3"/><text x="${x}" y="${y - 52}" fill="#fff" font-size="15" font-weight="800" text-anchor="middle">${t}</text>${kl.map(([kx, ky, n]) => `<circle cx="${x + kx}" cy="${y + ky}" r="9" fill="#ffd23c"/><text x="${x + kx}" y="${y + ky + 5}" font-size="12" font-weight="800" text-anchor="middle" fill="#111">${n}</text>`).join("")}`;
    const lampe = (x, y) => `<circle cx="${x}" cy="${y}" r="34" fill="#fff8d0" stroke="#111" stroke-width="3"/><path d="M${x - 24} ${y - 24} L${x + 24} ${y + 24} M${x + 24} ${y - 24} L${x - 24} ${y + 24}" stroke="#111" stroke-width="3"/><text x="${x}" y="${y + 58}" fill="#fff" font-size="14" font-weight="700" text-anchor="middle">Leuchte</text>`;
    const netz = `<text x="20" y="70" fill="#a0522d" font-size="15" font-weight="800">L (braun)</text><text x="20" y="100" fill="#4c9aff" font-size="15" font-weight="800">N (blau)</text><text x="20" y="130" fill="#9acd32" font-size="15" font-weight="800">PE (gn-ge)</text>`;
    const legende = (t) => `<text x="20" y="${art === "kreuz" ? 395 : 365}" fill="#cfd3d8" font-size="13">${t}</text>`;
    if (art === "aus") return `<svg viewBox="0 0 720 380" class="ak" font-family="Inter, Arial, sans-serif"><rect width="720" height="380" rx="14" fill="#14171b"/><text x="20" y="34" fill="#ffd23c" font-size="18" font-weight="800">Ausschaltung – 1 Schaltstelle</text>${netz}
      ${ad(110, 65, 300, 210, "#a0522d", "L250 65 L250 230 L300 230")}${sch(355, 240, "Ausschalter", [[-40, 0, "L"], [40, 0, "↑"]])}${ad(395, 240, 580, 150, "#111", "L470 240 L470 150 L546 150")}
      ${lampe(580, 150)}${ad(110, 95, 580, 116, "#4c9aff", "L520 95 L560 120")}${ad(130, 125, 600, 180, "#9acd32", "L600 125 L600 118")}
      <text x="470" y="275" fill="#ccc" font-size="13">Schalterdraht (z. B. schwarz)</text>${legende("Schalter unterbricht immer L (Außenleiter), nie N. PE an Leuchte, bei Metallteilen auch an Schalter.")}</svg>`;
    if (art === "wechsel") return `<svg viewBox="0 0 720 380" class="ak" font-family="Inter, Arial, sans-serif"><rect width="720" height="380" rx="14" fill="#14171b"/><text x="20" y="34" fill="#ffd23c" font-size="18" font-weight="800">Wechselschaltung – 2 Schaltstellen</text>${netz}
      ${ad(110, 65, 140, 250, "#a0522d", "L130 65 L130 250 L145 250")}${sch(200, 250, "Wechsel 1", [[-45, 0, "L"], [40, -22, "1"], [40, 22, "2"]])}
      ${ad(240, 228, 430, 228, "#111")}${ad(240, 272, 430, 272, "#8a8a8a")}<text x="335" y="218" fill="#ddd" font-size="13" text-anchor="middle">Korrespondierende (z. B. schwarz + grau)</text>
      ${sch(470, 250, "Wechsel 2", [[-40, -22, "1"], [-40, 22, "2"], [45, 0, "L"]])}${ad(515, 250, 620, 150, "#111", "L560 250 L560 150 L586 150")}${lampe(620, 150)}
      ${ad(110, 95, 620, 116, "#4c9aff", "L600 95 L610 116")}<text x="560" y="300" fill="#ccc" font-size="13">Schalterdraht → Leuchte</text>
      ${legende("„L“ = Hauptklemme (oft „P“ oder farbig). L rein an Wechsel 1, L raus an Wechsel 2. 1↔1 und 2↔2 verbinden.")}</svg>`;
    return `<svg viewBox="0 0 760 410" class="ak" font-family="Inter, Arial, sans-serif"><rect width="760" height="410" rx="14" fill="#14171b"/><text x="20" y="34" fill="#ffd23c" font-size="18" font-weight="800">Kreuzschaltung – 3 Schaltstellen</text>${netz}
      ${ad(110, 65, 110, 260, "#a0522d", "L120 65 L120 260 L125 260")}${sch(180, 260, "Wechsel 1", [[-45, 0, "L"], [40, -22, "1"], [40, 22, "2"]])}
      ${ad(220, 238, 335, 238, "#111")}${ad(220, 282, 335, 282, "#8a8a8a")}
      ${sch(380, 260, "Kreuz", [[-45, -22, "1"], [-45, 22, "2"], [45, -22, "3"], [45, 22, "4"]])}
      ${ad(425, 238, 540, 238, "#111")}${ad(425, 282, 540, 282, "#8a8a8a")}
      ${sch(580, 260, "Wechsel 2", [[-40, -22, "1"], [-40, 22, "2"], [45, 0, "L"]])}${ad(625, 260, 690, 140, "#111", "L660 260 L660 140 L656 140")}${lampe(690, 140)}
      ${ad(110, 95, 690, 106, "#4c9aff", "L670 95 L680 106")}
      <text x="280" y="225" fill="#ddd" font-size="12" text-anchor="middle">Korresp.</text><text x="485" y="225" fill="#ddd" font-size="12" text-anchor="middle">Korresp.</text>
      ${legende("Kreuzschalter sitzt immer ZWISCHEN den beiden Wechselschaltern: rein an 1/2, raus an 3/4. Ab 4 Stellen: Taster + Stromstoßschalter.")}</svg>`;
  }
  async function anklemmDialog(start) {
    const arten = [["aus", "Ausschaltung"], ["wechsel", "Wechselschaltung"], ["kreuz", "Kreuzschaltung"]];
    return dialog(`<p class="frage">🔌 So wird angeklemmt</p><details class="si-auf"><summary>💡 Welche Schaltung brauche ich? (Aus / Wechsel / Kreuz / Dimmer)</summary>${SCHALT_INFO}</details><div class="row ak-tabs">${arten.map(([k, t]) => `<button class="btn sm" data-ak="${k}">${t}</button>`).join("")}</div><div class="ak-bild"></div>
      <p class="muted" style="font-size:14px">⚠️ Vorher freischalten (5 Sicherheitsregeln). Klemmenbezeichnung am Einsatz kann je Hersteller abweichen (L/P, 1/2 oder ↑↓) – Aufdruck auf dem Einsatz gilt. Korrespondierende Adern beidseitig gleich kennzeichnen.</p><div class="btns"><button class="btn" data-v="">Schließen</button></div>`, (dl) => {
      const zeig = (k) => { $(".ak-bild", dl).innerHTML = anklemmSvg(k); $$("[data-ak]", dl).forEach((b) => b.classList.toggle("volt", b.dataset.ak === k)); };
      $$("[data-ak]", dl).forEach((b) => (b.onclick = () => zeig(b.dataset.ak))); zeig(start || "wechsel");
    });
  }
  const artKey = (n) => (n <= 1 ? "aus" : n === 2 ? "wechsel" : "kreuz");
  const KAL0 = { l: 0.03, r: 0.97, o: 0.04, u: 0.96 };
  // Abstand von links / Höhe über Boden in cm (aus Lasermaß + Hilfslinien an Wandkanten, Decke, Boden)
  function lage(plan, m) {
    const k = plan.kal || KAL0, o = {};
    if (plan.b && k.r > k.l) o.links = Math.round(((m.x - k.l) / (k.r - k.l)) * plan.b * 100);
    if (plan.hw && k.u > k.o) o.hoehe = Math.round(((k.u - m.y) / (k.u - k.o)) * plan.hw * 100);
    return o;
  }
  const mDE = (v) => (v ? String(v).replace(".", ",") : "");
  // ---------- Installationszonen (DIN 18015-3) + Bad-Schutzbereiche (DIN VDE 0100-701) ----------
  const oeffnungenCm = (plan) => [...(plan.oeffW || []), ...(plan.marks || []).filter((m) => istOe(m.t)).map((m) => ({ x: oeLinks(plan, m), b: m.b })).filter((o) => o.x != null)];
  const istBad = (name) => /bad|dusch|wc/i.test(name || "");
  // cm ↔ Bildkoordinate über Hilfslinien
  const xAusCm = (plan, cm) => { const k = plan.kal || KAL0; return k.l + (cm / (plan.b * 100)) * (k.r - k.l); };
  const yAusCm = (plan, cm) => { const k = plan.kal || KAL0; return k.u - (cm / (plan.hw * 100)) * (k.u - k.o); };
  function zonenPruefung(plan, m, bad) {
    const out = []; if (!plan.b || !plan.hw || istOe(m.t)) return out;
    const lg = lage(plan, m); if (lg.links == null || lg.hoehe == null) return out;
    const B = plan.b * 100, Hh = plan.hw * 100, h = lg.hoehe, x = lg.links;
    const waag = (h >= 15 && h <= 45) || (h >= Hh - 45 && h <= Hh - 15) || (h >= 90 && h <= 120);
    const senk = (x >= 10 && x <= 30) || (x >= B - 30 && x <= B - 10) || oeffnungenCm(plan).some((o) => (x >= o.x - 30 && x <= o.x - 10) || (x >= o.x + o.b + 10 && x <= o.x + o.b + 30));
    const geraet = !["auslass", "spot", "praes", "rauch", "kamera", "alarm", "lsp", "wlan", "ledleiste"].includes(m.t);
    if (geraet) out.push(waag || senk ? { ok: true, t: `✅ in Installationszone${waag ? " (waagerecht)" : ""}${senk ? " (senkrecht)" : ""}` } : { ok: false, t: "⚠️ außerhalb der Installationszonen – Leitung nur senkrecht/waagerecht aus einer Zone führen (DIN 18015-3)" });
    if (bad && plan.wanne) {
      const w = plan.wanne, xl = Math.min(w.l, w.r), xr = Math.max(w.l, w.r);
      const k = plan.kal || KAL0, cmProX = (k.r - k.l) / B;
      const in1 = m.x >= xl && m.x <= xr && h <= 225;
      const in2 = !in1 && m.x >= xl - 60 * cmProX && m.x <= xr + 60 * cmProX && h <= 225;
      const sdOderSch = m.t.startsWith("sd") || SCHALT_T.includes(m.t) || m.t === "rs" || istKombi(m.t);
      if (in1) out.push({ ok: false, t: sdOderSch ? "⛔ Bereich 1 – hier keine Steckdose/Schalter (nur SELV ≤ 12 V AC)" : "⚠️ Bereich 1 – nur Betriebsmittel für Bereich 1 (min. IPX4), Herstellerangabe" });
      else if (in2) out.push({ ok: false, t: sdOderSch ? "⛔ Bereich 2 (60 cm) – keine Steckdose/Schalter (Ausnahme: Rasier-Trenntrafo, SELV)" : "⚠️ Bereich 2 – mind. IPX4" });
      else if (sdOderSch) out.push({ ok: true, t: "✅ außerhalb Bereich 1 und 2 (FI 30 mA für alle Bad-Stromkreise)" });
    }
    return out;
  }
  function zonenSvg(plan, W, H, bad) {
    if (!plan.b || !plan.hw) return "";
    const k = plan.kal || KAL0, B = plan.b * 100, Hh = plan.hw * 100;
    const band = (y1cm, y2cm) => { const a = yAusCm(plan, y2cm) * H, b = yAusCm(plan, y1cm) * H; return `<rect x="${k.l * W}" y="${a}" width="${(k.r - k.l) * W}" height="${b - a}" fill="rgba(62,207,122,.18)" stroke="rgba(62,207,122,.6)" stroke-width="${W * 0.0015}"/>`; };
    const spalte = (x1cm, x2cm) => { const a = xAusCm(plan, x1cm) * W, b = xAusCm(plan, x2cm) * W; return `<rect x="${a}" y="${k.o * H}" width="${b - a}" height="${(k.u - k.o) * H}" fill="rgba(62,207,122,.18)" stroke="rgba(62,207,122,.6)" stroke-width="${W * 0.0015}"/>`; };
    let z = band(15, 45) + band(Hh - 45, Hh - 15) + band(90, 120) + spalte(10, 30) + spalte(B - 30, B - 10);
    for (const o of oeffnungenCm(plan)) { if (o.x - 30 > 0) z += spalte(Math.max(0, o.x - 30), o.x - 10); if (o.x + o.b + 30 < B) z += spalte(o.x + o.b + 10, o.x + o.b + 30); }
    z += `<text x="${k.l * W + 6}" y="${yAusCm(plan, 47) * H}" font-size="${W * 0.018}" fill="#3ecf7a" font-weight="800">ZW-u 15–45 cm</text><text x="${k.l * W + 6}" y="${yAusCm(plan, 122) * H}" font-size="${W * 0.018}" fill="#3ecf7a" font-weight="800">ZW-m 90–120 cm</text><text x="${k.l * W + 6}" y="${yAusCm(plan, Hh - 13) * H}" font-size="${W * 0.018}" fill="#3ecf7a" font-weight="800">ZW-o 15–45 cm unter Decke</text>`;
    if (bad && plan.wanne) {
      const w = plan.wanne, xl = Math.min(w.l, w.r) * W, xr = Math.max(w.l, w.r) * W, y225 = yAusCm(plan, 225) * H, yb = k.u * H, d60 = (60 / B) * (k.r - k.l) * W;
      z += `<rect x="${xl - d60}" y="${y225}" width="${xr - xl + 2 * d60}" height="${yb - y225}" fill="rgba(255,159,26,.22)" stroke="#ff9f1a" stroke-width="${W * 0.002}"/><rect x="${xl}" y="${y225}" width="${xr - xl}" height="${yb - y225}" fill="rgba(255,45,45,.28)" stroke="#ff2d2d" stroke-width="${W * 0.003}"/>
        <text x="${(xl + xr) / 2}" y="${y225 + W * 0.03}" font-size="${W * 0.022}" fill="#fff" font-weight="900" text-anchor="middle">Bereich 1</text><text x="${xl - d60 / 2}" y="${y225 + W * 0.03}" font-size="${W * 0.018}" fill="#ffb347" font-weight="900" text-anchor="middle">Ber. 2</text><text x="${xr + d60 / 2}" y="${y225 + W * 0.03}" font-size="${W * 0.018}" fill="#ffb347" font-weight="900" text-anchor="middle">Ber. 2</text>`;
    }
    return `<g pointer-events="none">${z}</g>`;
  }


  // ---------- Wand-Skizze aus Lasermaßen: hellgraue Wand, brauner Boden, weiße Tür, Fenster – maßstabsgetreu ----------
  const OEFF = { tuer: "Tür", fenster: "Fenster", wanne: "Wanne/Dusche", kamin: "Kamin/Schornstein", vorsprung: "Vorsprung/Vorsatzschale", aussparung: "Aussparung (Heizung)", nische: "Nische/Möbel" };
  const OEFF_KURZ = (a) => OEFF[a].split(/[ /]/)[0];
  const TIEF_ARTEN = ["kamin", "vorsprung", "aussparung"];
  function zahlCm(v) { if (v == null || v === "") return null; const n = parseFloat(String(v).replace(",", ".")); if (isNaN(n)) return null; return n < 10 ? Math.round(n * 100) : n >= 1000 ? Math.round(n / 10) : Math.round(n); } // < 10 = Meter, 10–999 = cm, ab 1000 = mm
  // „Breite 4,20 Höhe 2,50 Tür 80 von links 90 breit, Fenster 2,10 von links 1,20 breit Brüstung 90 Höhe 1,30“
  function wandVerstehen(text) {
    const t = zahlenNormal(text).replace(/(\d+(?:,\d+)?)\s*meter\s*(?:große[nr]?|tiefe[nr]?)?\s*(vorsprung|ecke)(?![a-zäöüß])/g, "$2 tiefe $1").replace(/(?<![a-zäöüß])(rechts|links)\s+(?:(?:ist|sind|noch|da|gibt es)\s+)*(?:(?:eine?|ein|1)\s+)?(ecke|vorsprung|kamin|schornstein|schacht|vorsatzschale|aussparung|nische)/g, "$2 $1"); const X = "(\\d+(?:,\\d+)?)"; const out = { oeff: [] };
    const teile = t.split(/(?<![a-zäöüß])(?=(?:türe|tür|fenster|badewanne|wanne|dusche|nische|schrank|kamin|schornstein|vorsprung|vorsatzschale|vorsatz|schacht|pfeiler|ecke|aussparung|heizungsnische|heizkörpernische)(?![a-zäöüß]))/);
    for (const seg of teile) {
      const art = /^tür/.test(seg) ? "tuer" : /^fenster/.test(seg) ? "fenster" : /^(badewanne|wanne|dusche)/.test(seg) ? "wanne" : /^(nische|schrank)/.test(seg) ? "nische" : /^(kamin|schornstein)/.test(seg) ? "kamin" : /^(vorsprung|vorsatz|schacht|pfeiler|ecke)/.test(seg) ? "vorsprung" : /^(aussparung|heizungsnische|heizkörpernische)/.test(seg) ? "aussparung" : null;
      const wert = (re) => { const m = seg.match(re); return m ? zahlCm(m[1]) : null; };
      if (!art) {
        const b = wert(new RegExp("(?:breite|breit|länge|lang)\\s*(?:ist|von|:)?\\s*" + X)) || wert(new RegExp(X + "\\s*(?:meter|m)?\\s*(?:breit|lang)")); if (b) out.b = b;
        const h = wert(new RegExp("(?:raumhöhe|deckenhöhe|höhe|hoch)\\s*(?:ist|von|:)?\\s*" + X)) || wert(new RegExp(X + "\\s*(?:meter|m)?\\s*hoch")); if (h) out.hw = h;
        const n = seg.match(/wand\s*(\d)/); if (n) out.wand = n[1];
        continue;
      }
      const o = { art };
      o.x = wert(new RegExp(X + "\\s*(?:meter|m|cm|zentimeter)?\\s*(?:von links|vom linken|ab links|links)")) ?? wert(new RegExp("(?:abstand|von links|ab)\\s*" + X));
      const rechts = wert(new RegExp(X + "\\s*(?:meter|m|cm)?\\s*(?:von rechts|vom rechten|ab rechts)")); if (rechts != null) o.vonRechts = rechts;
      o.b = wert(new RegExp(X + "\\s*(?:meter|m|cm)?\\s*breit")) ?? wert(new RegExp("breite\\s*" + X));
      o.h = wert(new RegExp(X + "\\s*(?:meter|m|cm)?\\s*hoch")) ?? wert(new RegExp("höhe\\s*" + X));
      o.br = wert(new RegExp("brüstung\\s*" + X)) ?? wert(new RegExp(X + "\\s*(?:meter|m|cm)?\\s*brüstung")) ?? wert(new RegExp("(?:unterkante|über dem boden|ab boden)\\s*" + X));
      o.t = wert(new RegExp("(?:tiefe|steht|vorsprung von)\\s*(?:ist|von)?\\s*" + X)) ?? wert(new RegExp(X + "\\s*(?:meter|m|cm|zentimeter)?\\s*(?:tief(?!e)|vor(?![a-zäöüß])|raus|vorsprung)"));
      if (o.x == null && !o.vonRechts && /(?<![a-zäöüß])(rechts|rechten)(?![a-zäöüß])/.test(seg)) o.rand = "r";
      if (o.x == null && /(?<![a-zäöüß])(links|linken)(?![a-zäöüß])/.test(seg) && !/von links/.test(seg)) o.x = 0;
      out.oeff.push(o);
    }
    return out;
  }
  function wandStandard(o) {
    if (o.art === "tuer") { o.b = o.b || 90; o.h = o.h || 201; o.br = 0; }
    else if (o.art === "fenster") { o.b = o.b || 120; o.h = o.h || 130; o.br = o.br ?? 90; }
    else if (o.art === "wanne") { o.b = o.b || 170; o.h = o.h || 60; o.br = 0; }
    else if (o.art === "kamin") { o.b = o.b || 50; o.h = o.h || null; o.br = 0; o.t = o.t || 30; }
    else if (o.art === "vorsprung") { o.b = o.b || 60; o.h = o.h || null; o.br = 0; o.t = o.t || 15; }
    else if (o.art === "aussparung") { o.b = o.b || 100; o.h = o.h || 60; o.br = o.br ?? 15; o.t = o.t || 10; }
    else { o.b = o.b || 100; o.h = o.h || 200; o.br = o.br || 0; }
    return o;
  }
  // Tür und Fenster aus dem Wand-Fenster werden verschiebbare Symbole (mit Live-Maßen)
  const BEWEGLICH = ["tuer", "fenster"];
  function oeZurueck(e, plan) {
    if (!e.wandDaten) return; const ids = new Set();
    for (const m of plan.marks) if (m.oid) { ids.add(m.oid); const o = e.wandDaten.oeff.find((q) => q.id === m.oid); if (o) { o.x = oeLinks(plan, m); o.b = m.b; o.h = m.hh; o.br = m.br; } }
    e.wandDaten.oeff = e.wandDaten.oeff.filter((o) => !BEWEGLICH.includes(o.art) || !o.id || ids.has(o.id));
    e.text = `📐 Wand ${e.wandDaten.wand} – ${mDE(e.wandDaten.b / 100)} × ${mDE(e.wandDaten.hw / 100)} m${e.wandDaten.oeff.length ? ", " + e.wandDaten.oeff.map((o) => OEFF[o.art]).join(", ") : ""}`;
  }
  async function wandBild(w) {
    const B = w.b, Hh = w.hw, PX = 1600, sk = (PX - 160) / B; const Wp = PX, Hp = Math.round(Hh * sk + 170);
    const c = document.createElement("canvas"); c.width = Wp; c.height = Hp; const g = c.getContext("2d");
    const L = 90, T = 70, R = L + B * sk, U = T + Hh * sk; const X = (cm) => L + cm * sk, Y = (cm) => U - cm * sk;
    g.fillStyle = "#1b1f24"; g.fillRect(0, 0, Wp, Hp);
    g.fillStyle = "#d9dcdf"; g.fillRect(L, T, R - L, U - T);                                   // Wand hellgrau
    g.fillStyle = "#8b5a2b"; g.fillRect(L - 10, U, R - L + 20, 26);                             // Boden braun
    g.strokeStyle = "#6c7177"; g.lineWidth = 3; g.strokeRect(L, T, R - L, U - T);
    g.strokeStyle = "rgba(0,0,0,.08)"; g.lineWidth = 1; for (let cm = 50; cm < B; cm += 50) { g.beginPath(); g.moveTo(X(cm), T); g.lineTo(X(cm), U); g.stroke(); }
    for (const o of (w.oeff || []).filter((q) => !BEWEGLICH.includes(q.art))) {
      const x1 = X(o.x || 0), x2 = X((o.x || 0) + o.b), y1 = Y((o.br || 0) + (o.h || Hh)), y2 = Y(o.br || 0);
      if (o.art === "tuer") { g.fillStyle = "#ffffff"; g.fillRect(x1, y1, x2 - x1, y2 - y1); g.strokeStyle = "#9aa0a6"; g.lineWidth = 6; g.strokeRect(x1, y1, x2 - x1, y2 - y1); g.fillStyle = "#9aa0a6"; g.beginPath(); g.arc(x2 - 26, Y(105), 7, 0, 7); g.fill(); }
      else if (o.art === "fenster") { g.fillStyle = "#cfe8ff"; g.fillRect(x1, y1, x2 - x1, y2 - y1); g.strokeStyle = "#ffffff"; g.lineWidth = 10; g.strokeRect(x1, y1, x2 - x1, y2 - y1); g.lineWidth = 6; g.beginPath(); g.moveTo((x1 + x2) / 2, y1); g.lineTo((x1 + x2) / 2, y2); g.stroke(); }
      else if (o.art === "wanne") { g.fillStyle = "#eef7ff"; g.fillRect(x1, y1, x2 - x1, y2 - y1); g.strokeStyle = "#7fb2d9"; g.lineWidth = 5; g.strokeRect(x1, y1, x2 - x1, y2 - y1); }
      else if (o.art === "kamin" || o.art === "vorsprung") {
        g.fillStyle = o.art === "kamin" ? "#cdbfae" : "#e6e8ea"; g.fillRect(x1, y1, x2 - x1, y2 - y1);
        g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(x1, y1, 10, y2 - y1); g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(x2 - 10, y1, 10, y2 - y1);
        if (o.art === "kamin") { g.save(); g.beginPath(); g.rect(x1, y1, x2 - x1, y2 - y1); g.clip(); g.strokeStyle = "rgba(140,60,40,.35)"; g.lineWidth = 3; for (let d = -Hh * sk; d < (x2 - x1) + Hh * sk; d += 26) { g.beginPath(); g.moveTo(x1 + d, y2); g.lineTo(x1 + d + (y2 - y1), y1); g.stroke(); } g.restore(); }
        g.strokeStyle = o.art === "kamin" ? "#a0522d" : "#7d8389"; g.lineWidth = 4; g.strokeRect(x1, y1, x2 - x1, y2 - y1);
      }
      else if (o.art === "aussparung") { g.fillStyle = "#b4b9bf"; g.fillRect(x1, y1, x2 - x1, y2 - y1); g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 8; g.strokeRect(x1 + 4, y1 + 4, x2 - x1 - 8, y2 - y1 - 8); }
      else { g.fillStyle = "rgba(120,120,120,.35)"; g.fillRect(x1, y1, x2 - x1, y2 - y1); }
      g.fillStyle = o.art === "kamin" ? "#6b2e14" : "#333"; g.font = "700 22px Inter, Arial, sans-serif"; g.textAlign = "center"; g.fillText(`${OEFF_KURZ(o.art)} ${o.b}`, (x1 + x2) / 2, Math.max(y1 + 30, T + 30));
      if (o.t && TIEF_ARTEN.includes(o.art)) { g.font = "600 19px Inter, Arial, sans-serif"; g.fillText(`${o.art === "aussparung" ? "↧" : "↥"} ${o.t} cm ${o.art === "aussparung" ? "tief" : "vor"}`, (x1 + x2) / 2, Math.max(y1 + 56, T + 56)); }
      g.fillStyle = "#ffd23c"; g.font = "700 20px Inter, Arial, sans-serif"; g.fillText(`${o.x || 0}`, (L + x1) / 2, U + 56); g.strokeStyle = "#ffd23c"; g.lineWidth = 2; g.beginPath(); g.moveTo(L, U + 36); g.lineTo(x1, U + 36); g.stroke();
    }
    g.fillStyle = "#ffd23c"; g.font = "800 28px Inter, Arial, sans-serif"; g.textAlign = "center"; g.fillText(`${mDE(B / 100)} m`, (L + R) / 2, T - 24);
    g.save(); g.translate(L - 44, (T + U) / 2); g.rotate(-Math.PI / 2); g.fillText(`${mDE(Hh / 100)} m`, 0, 0); g.restore();
    g.fillStyle = "#9aa0a6"; g.font = "700 22px Inter, Arial, sans-serif"; g.textAlign = "left"; g.fillText("links", L, U + 90); g.textAlign = "right"; g.fillText("rechts", R, U + 90);
    const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.9));
    return { blob, kal: { l: L / Wp, r: R / Wp, o: T / Hp, u: U / Hp } };
  }
  async function wandDialog(p, raumId, alt, nr) {
    const gegen = nr ? p.eintraege.find((x) => x.raumId === raumId && x.wandDaten && x.wandDaten.wand === String(((+nr + 1) % 4) + 1)) : null; // 1↔3, 2↔4
    const w = alt ? JSON.parse(JSON.stringify(alt.wandDaten)) : { wand: nr || String(Math.min(4, p.eintraege.filter((x) => x.raumId === raumId && x.wandDaten).length + 1)), b: gegen && +nr <= 4 ? gegen.wandDaten.b : null, hw: (gegen || p.eintraege.find((x) => x.raumId === raumId && x.wandDaten)) ? (gegen || p.eintraege.find((x) => x.raumId === raumId && x.wandDaten)).wandDaten.hw : raumStand(p, raumId).mass.h ? Math.round(raumStand(p, raumId).mass.h * 100) : null, oeff: [] };
    const raumN = (p.raeume.find((r) => r.id === raumId) || {}).name || "";
    const ok = await dialog(`<p class="frage">📐 Wand-Skizze · ${esc(raumN)}</p>
      <p class="muted" style="font-size:14px">Mit dem Laser messen und hier sprechen, z. B.: „Breite 4,20 Höhe 2,50, Tür 80 von links 90 breit, Fenster 2,10 von links 1,20 breit Brüstung 90, Kamin 3 Meter von links 50 breit 30 tief“</p>
      <textarea class="wd-diktat" rows="3" style="width:100%" placeholder="Hier tippen → 🎤 der Tastatur → sprechen"></textarea><button class="btn sm" data-x="lesen" style="margin:6px 0 10px">✔ Übernehmen</button>
      <div class="wd-meldung"></div><div class="wd-form"></div>
      <div class="btns"><button class="btn volt" data-x="ok">Wand zeichnen → Schalter einsetzen</button><button class="btn" data-v="">Abbrechen</button></div>`, (dl, zu) => {
      const form = () => {
        $(".wd-form", dl).innerHTML = `<div class="grid2"><label>Wand Nr.<select data-w="wand">${["1", "2", "3", "4", "5", "6"].map((n) => `<option ${w.wand === n ? "selected" : ""}>${n}</option>`).join("")}</select></label><span></span><label>Breite (m)<input data-w="b" inputmode="decimal" value="${w.b ? mDE(w.b / 100) : ""}" placeholder="z. B. 4,20"></label><label>Höhe (m)<input data-w="hw" inputmode="decimal" value="${w.hw ? mDE(w.hw / 100) : ""}" placeholder="z. B. 2,50"></label></div>
          ${w.oeff.map((o, i) => `<div class="wd-oe"><b>${OEFF_KURZ(o.art)}</b><label>ab links (cm)<input data-o="${i}" data-k="x" inputmode="decimal" value="${o.x ?? ""}"></label><label>Breite<input data-o="${i}" data-k="b" inputmode="decimal" value="${o.b ?? ""}"></label><label>Höhe<input data-o="${i}" data-k="h" inputmode="decimal" value="${o.h ?? ""}" placeholder="${["kamin", "vorsprung"].includes(o.art) ? "bis Decke" : ""}"></label>${o.art === "fenster" || o.art === "aussparung" ? `<label>${o.art === "fenster" ? "Brüstung" : "ab Boden"}<input data-o="${i}" data-k="br" inputmode="decimal" value="${o.br ?? ""}"></label>` : ""}${TIEF_ARTEN.includes(o.art) ? `<label>${o.art === "aussparung" ? "Tiefe" : "steht vor"}<input data-o="${i}" data-k="t" inputmode="decimal" value="${o.t ?? ""}"></label>` : ""}<button class="btn sm danger" data-del="${i}">✕</button></div>`).join("")}
          <div class="row" style="margin-top:8px">${Object.entries(OEFF).map(([k, t]) => `<button class="btn sm" data-neu="${k}">+ ${t}</button>`).join("")}</div>`;
        $$("[data-w]", dl).forEach((i) => (i.oninput = i.onchange = () => { w[i.dataset.w] = i.dataset.w === "wand" ? i.value : zahlCm(i.value); }));
        $$("[data-o]", dl).forEach((i) => (i.oninput = i.onchange = () => { i.classList.toggle("fehlt", !i.value && i.dataset.k === "x"); w.oeff[+i.dataset.o][i.dataset.k] = zahlCm(i.value); if (i.dataset.k === "x" && w.oeff[+i.dataset.o][i.dataset.k] != null && w.oeff[+i.dataset.o].x < 10 && i.value.indexOf(",") < 0) w.oeff[+i.dataset.o].x = Math.round(parseFloat(i.value)); }));
        // iPad: Enter springt ins nächste Feld; Werte vor jedem Neuaufbau übernehmen
        const felder = $$(".wd-form input", dl);
        felder.forEach((i) => (i.onfocus = () => { const v0 = i.value; if (!v0) return; i.select(); setTimeout(() => { if (i.value === v0 && document.activeElement === i) try { i.setSelectionRange(0, v0.length); } catch (e) { /* egal */ } }, 0); }));
        // Enter: ist alles Nötige da → Wand zeichnen (zurück zur Skizze), sonst ins nächste leere Pflichtfeld
        // Wand ändern: Enter = übernehmen und zurück zur Skizze. Neue Wand: Enter = nächstes Feld, im letzten Feld zeichnen.
        felder.forEach((i, n) => (i.onkeydown = (ev) => {
          if (ev.key !== "Enter") return; ev.preventDefault(); sichern();
          if (!alt && felder[n + 1]) { felder[n + 1].focus(); return; }
          if (!alt && i.dataset.w) { i.blur(); return; } // neue Wand: nach Breite/Höhe erst Tür/Fenster hinzufügen können
          const leer = felder.find((f) => !f.value && (f.dataset.w === "b" || f.dataset.w === "hw" || f.dataset.k === "x"));
          if (leer) { leer.focus(); return; }
          i.blur(); $('[data-x="ok"]', dl).click();
        }));
        const sichern = () => $$(".wd-form input, .wd-form select", dl).forEach((i) => i.dispatchEvent(new Event("change")));
        $$("[data-del]", dl).forEach((b) => (b.onclick = () => { sichern(); w.oeff.splice(+b.dataset.del, 1); form(); }));
        $$("[data-neu]", dl).forEach((b) => (b.onclick = () => { sichern(); w.oeff.push(wandStandard({ art: b.dataset.neu, x: null })); form(); }));
      };
      form();
      const meld = (html, ok) => { const m = $(".wd-meldung", dl); m.innerHTML = html ? `<div class="${ok ? "wd-ok" : "wd-fehler"}">${html}</div>` : ""; if (html) m.scrollIntoView({ block: "nearest", behavior: "smooth" }); };
      $('[data-x="lesen"]', dl).onclick = () => {
        const r = wandVerstehen($(".wd-diktat", dl).value); if (r.b) w.b = r.b; if (r.hw) w.hw = r.hw; if (r.wand) w.wand = r.wand;
        r.oeff.forEach((o) => { wandStandard(o); if (o.vonRechts != null && w.b && o.b) o.x = w.b - o.vonRechts - o.b; if (o.rand === "r" && w.b) o.x = w.b - o.b; delete o.rand; w.oeff.push(o); });
        $(".wd-diktat", dl).value = ""; form();
        const erk = [r.b && `Breite ${mDE(r.b / 100)} m`, r.hw && `Höhe ${mDE(r.hw / 100)} m`, ...r.oeff.map((o) => `${OEFF[o.art]}${o.x != null ? ` ${o.x} cm von links` : " ⚠️ Abstand von links fehlt"}${o.b ? `, ${o.b} breit` : ""}`)].filter(Boolean);
        meld(erk.length ? `✓ Verstanden: ${erk.join(" · ")}${r.oeff.some((o) => o.x == null) ? "<br>👉 Bitte den Abstand unten ins rot markierte Feld tippen." : ""}` : "Nichts erkannt – sag z. B. „Breite 4,20 Höhe 2,50“ oder tippe die Werte unten ein.", erk.length && !r.oeff.some((o) => o.x == null));
        $$('[data-k="x"]', dl).forEach((i) => { if (!i.value) i.classList.add("fehlt"); });
      };
      $('[data-x="ok"]', dl).onclick = () => {
        $$("input", dl).forEach((i) => i.dispatchEvent(new Event("change")));
        if (!w.b || !w.hw) { $$('[data-w="b"], [data-w="hw"]', dl).forEach((i) => { if (!i.value) i.classList.add("fehlt"); }); return meld("⚠️ Bitte <b>Breite und Höhe</b> der Wand eintippen. Die grauen Zahlen sind nur Beispiele."); }
        const fehlt = w.oeff.findIndex((o) => o.x == null);
        if (fehlt >= 0) { const i = $(`[data-o="${fehlt}"][data-k="x"]`, dl); if (i) { i.classList.add("fehlt"); i.focus(); } return meld(`⚠️ <b>${OEFF[w.oeff[fehlt].art]}:</b> Abstand von links fehlt (in cm, von der linken Wandkante bis zur ${w.oeff[fehlt].art === "tuer" ? "Tür" : "Kante"}). Nicht gemessen? Dann die ${OEFF[w.oeff[fehlt].art]} mit ✕ entfernen.`); }
        zu(true);
      };
    });
    if (!ok) return null;
    const bild = await wandBild(w);
    let e = alt;
    if (!e) { e = { id: uid(), zeit: Date.now(), raumId, text: "", d: {}, plan: { marks: [], striche: [] } }; p.eintraege.push(e); }
    const fid = e.fotoId || uid(); delete urlCache[fid]; await DB.fotoPut({ id: fid, projektId: p.id, blob: bild.blob });
    e.fotoId = fid; e.wandDaten = w; e.wand = w.wand; e.text = `📐 Wand ${w.wand} – ${mDE(w.b / 100)} × ${mDE(w.hw / 100)} m${w.oeff.length ? ", " + w.oeff.map((o) => OEFF[o.art]).join(", ") : ""}`;
    e.plan = e.plan || { marks: [], striche: [] }; e.plan.b = w.b / 100; e.plan.hw = w.hw / 100; e.plan.kal = bild.kal; e.plan.oeffW = (w.oeff || []).filter((o) => o.art !== "wanne" && !BEWEGLICH.includes(o.art)).map((o) => ({ x: o.x, b: o.b }));
    e.plan.marks = (e.plan.marks || []).filter((m) => !m.oid); e.plan.bildV = 26;
    for (const o of w.oeff || []) if (BEWEGLICH.includes(o.art)) { o.id = o.id || uid(); const tuer = o.art === "tuer"; e.plan.marks.push({ id: uid(), oid: o.id, t: tuer ? (o.b >= 150 ? "oe_tuer2" : "oe_tuer") : "oe_fenster", x: xAusCm(e.plan, (o.x || 0) + o.b / 2), y: yAusCm(e.plan, tuer ? 0 : o.br || 0), b: o.b, hh: o.h || (tuer ? 201 : 130), br: tuer ? 0 : o.br || 0 }); }
    const wn = w.oeff.find((o) => o.art === "wanne"); if (wn) e.plan.wanne = { l: bild.kal.l + (wn.x / w.b) * (bild.kal.r - bild.kal.l), r: bild.kal.l + ((wn.x + wn.b) / w.b) * (bild.kal.r - bild.kal.l) }; else delete e.plan.wanne;
    return e;
  }
  // ---------- Deckenansicht: Raum von oben (Wand 1 unten, 2 rechts, 3 oben, 4 links) ----------
  async function deckeBild(dd) {
    const L0 = dd.l, B0 = dd.b, PX = 1600, sk = Math.min((PX - 260) / L0, 1100 / B0); const Wp = PX, Hp = Math.round(B0 * sk + 230);
    const c = document.createElement("canvas"); c.width = Wp; c.height = Hp; const g = c.getContext("2d");
    const L = Math.round((Wp - L0 * sk) / 2), T = 105, R = L + L0 * sk, U = T + B0 * sk; const X = (cm) => L + cm * sk, Y = (cm) => U - cm * sk;
    g.fillStyle = "#1b1f24"; g.fillRect(0, 0, Wp, Hp);
    g.fillStyle = "#f1efe9"; g.fillRect(L, T, R - L, U - T);
    g.strokeStyle = "rgba(0,0,0,.07)"; g.lineWidth = 1;
    for (let cm = 50; cm < L0; cm += 50) { g.beginPath(); g.moveTo(X(cm), T); g.lineTo(X(cm), U); g.stroke(); }
    for (let cm = 50; cm < B0; cm += 50) { g.beginPath(); g.moveTo(L, Y(cm)); g.lineTo(R, Y(cm)); g.stroke(); }
    g.setLineDash([14, 10]); g.strokeStyle = "rgba(255,120,0,.55)"; g.lineWidth = 3; g.beginPath(); g.moveTo(X(L0 / 2), T); g.lineTo(X(L0 / 2), U); g.moveTo(L, Y(B0 / 2)); g.lineTo(R, Y(B0 / 2)); g.stroke(); g.setLineDash([]);
    g.fillStyle = "rgba(255,120,0,.85)"; g.beginPath(); g.arc(X(L0 / 2), Y(B0 / 2), 9, 0, 7); g.fill(); g.font = "700 22px Inter, Arial, sans-serif"; g.textAlign = "left"; g.fillText("Raummitte", X(L0 / 2) + 14, Y(B0 / 2) - 12);
    g.strokeStyle = "#5b6168"; g.lineWidth = 16; g.strokeRect(L - 8, T - 8, R - L + 16, U - T + 16);
    g.fillStyle = "#ffd23c"; g.font = "800 30px Inter, Arial, sans-serif"; g.textAlign = "center";
    g.fillText(`Wand 1 · ${mDE(L0 / 100)} m`, (L + R) / 2, U + 52); g.fillText("Wand 3", (L + R) / 2, T - 30);
    g.save(); g.translate(L - 42, (T + U) / 2); g.rotate(-Math.PI / 2); g.fillText(`Wand 4 · ${mDE(B0 / 100)} m`, 0, 0); g.restore();
    g.save(); g.translate(R + 42, (T + U) / 2); g.rotate(Math.PI / 2); g.fillText("Wand 2", 0, 0); g.restore();
    g.fillStyle = "#9aa0a6"; g.font = "600 21px Inter, Arial, sans-serif"; g.fillText("Decke von unten gesehen – wie ein Grundriss", (L + R) / 2, U + 88);
    const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.9));
    return { blob, kal: { l: L / Wp, r: R / Wp, o: T / Hp, u: U / Hp } };
  }
  async function deckeDialog(p, raumId, alt) {
    const rs = raumStand(p, raumId), raumN = (p.raeume.find((r) => r.id === raumId) || {}).name || "";
    const dd = alt ? { ...alt.deckeDaten } : { l: rs.mass.l ? Math.round(rs.mass.l * 100) : null, b: rs.mass.b ? Math.round(rs.mass.b * 100) : null };
    const ok = await dialog(`<p class="frage">💡 Decke · ${esc(raumN)}</p>
      <p class="muted" style="font-size:14px">Der Raum wird von oben gezeichnet. Dann setzt du die Lampen genau dorthin, wo sie hinkommen – z. B. in die Raummitte oder über den Esstisch. Die App zeigt den Abstand zu den Wänden.</p>
      <div class="decke-skizze"><div>Wand 3</div><div><span>Wand 4</span><b>Raum</b><span>Wand 2</span></div><div>Wand 1</div></div>
      <p class="muted" style="font-size:13px">Tipp: <b>Wand 1</b> ist die Wand, die du als erstes gezeichnet hast (meist mit der Tür). Wand 2 rechts davon, Wand 3 gegenüber, Wand 4 links.</p>
      <div class="grid2"><label>Länge (Wand 1, m)<input data-d="l" inputmode="decimal" value="${dd.l ? mDE(dd.l / 100) : ""}" placeholder="z. B. 4,20"></label><label>Breite (Wand 4, m)<input data-d="b" inputmode="decimal" value="${dd.b ? mDE(dd.b / 100) : ""}" placeholder="z. B. 3,80"></label></div>
      <div class="wd-meldung"></div>
      <div class="btns"><button class="btn volt" data-x="ok">Decke zeichnen → Lampen setzen</button><button class="btn" data-v="">Abbrechen</button></div>`, (dl, zu) => {
      $('[data-x="ok"]', dl).onclick = () => {
        $$("[data-d]", dl).forEach((i) => (dd[i.dataset.d] = zahlCm(i.value)));
        if (!dd.l || !dd.b) { $$("[data-d]", dl).forEach((i) => { if (!i.value) i.classList.add("fehlt"); }); $(".wd-meldung", dl).innerHTML = `<div class="wd-fehler">⚠️ Bitte <b>Länge und Breite</b> des Raums eintippen. Die grauen Zahlen sind nur Beispiele.</div>`; return; }
        zu(true);
      };
    });
    if (!ok) return null;
    const bild = await deckeBild(dd); dd.kal = bild.kal;
    let e = alt;
    if (!e) { e = { id: uid(), zeit: Date.now(), raumId, text: "", d: {}, plan: { marks: [], striche: [] } }; p.eintraege.push(e); }
    const fid = e.fotoId || uid(); delete urlCache[fid]; await DB.fotoPut({ id: fid, projektId: p.id, blob: bild.blob });
    e.fotoId = fid; e.deckeDaten = dd; e.wand = ""; e.text = `💡 Decke – ${mDE(dd.l / 100)} × ${mDE(dd.b / 100)} m`;
    e.plan = e.plan || { marks: [], striche: [] }; e.plan.decke = true; e.plan.b = dd.l / 100; e.plan.hw = dd.b / 100; e.plan.kal = bild.kal;
    return e;
  }
  // Welche Schalter schalten diese Licht-Gruppe? (aus den Wand-Skizzen des Raums)
  function schalterOrte(p, e, plan, g) {
    const o = [];
    for (const e2 of p.eintraege) { if (e2.raumId !== e.raumId) continue; const pl = e2 === e ? plan : e2.plan; if (!pl) continue; for (const m of pl.marks || []) if (m.g === g && SCHALT_T.includes(m.t)) o.push(`${SYMK[m.t][2]} ${e2.deckeDaten ? "(Decke)" : `Wand ${e2.wand || "?"}`}${m.links != null && !e2.deckeDaten ? `, ${m.links} cm v. l.` : ""}`); }
    return o;
  }
  // Editor öffnen; Tipp auf eine andere Wandnummer speichert und springt zu dieser Wand (gibt es sie noch nicht: Maße eingeben)
  async function editorSchleife(p, e) {
    let r = await planEditor(p, e);
    for (;;) {
      if (r === "neu") { r = await planEditor(p, e); continue; }
      if (r && r.wand) {
        await DB.put(p);
        let z = p.eintraege.find((x) => x.raumId === e.raumId && x.wandDaten && x.wandDaten.wand === r.wand);
        if (!z) { z = await wandDialog(p, e.raumId, null, r.wand); if (!z) return true; await DB.put(p); }
        e = z; r = await planEditor(p, e); continue;
      }
      return r;
    }
  }
  // Ältere Wand-Skizzen: Tür/Fenster waren fest ins Bild gezeichnet → beim Öffnen in verschiebbare Symbole umwandeln (19.12.2026)
  async function oeMigrieren(p, e) {
    const w = e.wandDaten; if (!w || !Array.isArray(w.oeff)) return;
    const marks = (e.plan && e.plan.marks) || []; const da = new Set(marks.filter((m) => m.oid).map((m) => m.oid));
    const fehlen = w.oeff.filter((o) => BEWEGLICH.includes(o.art) && (!o.id || !da.has(o.id)));
    // Wand-Bilder aus älteren Versionen haben Tür/Fenster fest eingezeichnet → einmal neu zeichnen (ohne Tür/Fenster), auch wenn Symbole schon da sind
    const altesBild = !(e.plan && e.plan.bildV >= 26);
    if (!fehlen.length && !altesBild) return;
    const bild = await wandBild(w); const fid = e.fotoId || uid(); delete urlCache[fid]; await DB.fotoPut({ id: fid, projektId: p.id, blob: bild.blob }); e.fotoId = fid;
    e.plan = e.plan || { marks: [], striche: [] }; e.plan.b = w.b / 100; e.plan.hw = w.hw / 100; e.plan.kal = bild.kal; e.plan.bildV = 26;
    for (const o of fehlen) { o.id = o.id || uid(); const tuer = o.art === "tuer"; e.plan.marks.push({ id: uid(), oid: o.id, t: tuer ? (o.b >= 150 ? "oe_tuer2" : "oe_tuer") : "oe_fenster", x: xAusCm(e.plan, (o.x || 0) + o.b / 2), y: yAusCm(e.plan, tuer ? 0 : o.br || 0), b: o.b, hh: o.h || (tuer ? 201 : 130), br: tuer ? 0 : o.br || 0 }); }
  }
  // Fertiges Bild (Foto + Symbole) zeichnen und speichern – auch zum Erneuern alter Bilder mit neuen Symbolen
  async function planBacken(p, e, bild, plan, wand, zonen, decke, bad) {
    const c = document.createElement("canvas"); c.width = bild.naturalWidth; c.height = bild.naturalHeight; const ctx = c.getContext("2d"); ctx.drawImage(bild, 0, 0);
    if (zonen && plan.b && plan.hw) { const zs = zonenSvg(plan, c.width, c.height, bad); if (zs) { const img2 = new Image(); img2.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${c.width} ${c.height}" width="${c.width}" height="${c.height}">${zs}</svg>`); await new Promise((r) => { img2.onload = img2.onerror = r; }); try { ctx.drawImage(img2, 0, 0); } catch (x) { /* egal */ } } }
    zeichneAufCanvas(ctx, plan, c.width, c.height);
    if (decke) { const gr = {}; plan.marks.filter((m) => m.g && LICHT_T.includes(m.t)).forEach((m) => { (gr[m.g] = gr[m.g] || []).push(m.name || SYMK[m.t][2]); }); const zeilen = Object.keys(gr).sort().map((g) => { const so = schalterOrte(p, e, plan, g); return `Licht ${g}: ${[...new Set(gr[g])].join(", ")} → ${so.length ? so.length + " Schalter (" + schaltungVon(so.length).art + ")" : "noch kein Schalter"}`; });
      if (zeilen.length) { const fs = c.width * 0.016; ctx.font = `700 ${fs}px Inter, Arial, sans-serif`; ctx.textAlign = "left"; const bw = Math.max(...zeilen.map((z) => ctx.measureText(z).width)) + fs * 1.4; const y0 = fs * 1.6, x0 = c.width - bw; ctx.fillStyle = "rgba(0,0,0,.78)"; ctx.fillRect(x0, 0, bw, zeilen.length * fs * 1.5 + fs * 0.9); zeilen.forEach((z, i) => { ctx.fillStyle = GRUPPE_FARBE[z[6]] || "#fff"; ctx.fillText(z, x0 + fs * 0.7, y0 + i * fs * 1.5); }); } }
    const kopfT = decke ? `Decke · ${mDE(plan.b)} × ${mDE(plan.hw)} m` : [wand && "Wand " + wand, plan.b && `${mDE(plan.b)} m breit`, plan.hw && `${mDE(plan.hw)} m hoch`].filter(Boolean).join(" · ");
    if (kopfT) { const r = c.width * 0.03; ctx.font = `800 ${r * 1.1}px Inter, Arial, sans-serif`; const tw = ctx.measureText(kopfT).width; ctx.fillStyle = "rgba(0,0,0,.65)"; ctx.fillRect(0, 0, tw + r * 1.4, r * 2.1); ctx.fillStyle = "#ffd23c"; ctx.textAlign = "left"; ctx.fillText(kopfT, r * 0.7, r * 1.45); }
    const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.85));
    const pid = e.planFotoId || uid(); delete urlCache[pid]; await DB.fotoPut({ id: pid, projektId: p.id, blob }); e.planFotoId = pid;
    plan.symV = SYM_V;
  }
  const SYM_V = 28;
  // Normhöhen (DIN 18015-3): eigene Vorgabe des Symbols, sonst Steckdosen-Linie 30 / Schalter-Linie 105 – nächstgelegene gewinnt
  function hoeheZiel(t, h, max, m) {
    const std = m && istKombi(m.t) ? kombiStd(m) : +((SYMK[t] || [])[6] || 0); const ziele = [...new Set([std, 30, 105].filter((v) => v > 0))];
    let best = null; for (const v of ziele) if (Math.abs(h - v) <= max && (best == null || Math.abs(h - v) < Math.abs(h - best))) best = v; return best;
  }
  function normHoehen(plan) {
    for (const m of plan.marks || []) {
      if (!m.h || istOe(m.t)) continue; const std = +((SYMK[m.t] || [])[6] || 0); let ist = +m.h;
      // Reparatur Version 27: Schalter 105 → 115, Klingel 130 → 115, Wallbox 120 → 105 zurück auf die Vorgabe
      if ((plan.symV || 0) < 28 && (ist === 115 || ist === 105) && std && std !== ist && Math.abs(std - ist) <= 15) ist = std;
      const z = hoeheZiel(m.t, ist, 15, m); const neu = z != null ? z : ist;
      if (String(neu) !== String(m.h)) { m.h = String(neu); m.y = yAusCm(plan, neu); }
    }
  }
  // Ältere Einzeichnungen: Bild mit den aktuellen Symbolen neu zeichnen (Normhöhen einrasten inklusive)
  async function bilderErneuern(p) {
    let n = 0;
    for (const e of p.eintraege || []) {
      if (!e.plan || !e.planFotoId || !e.fotoId || (e.plan.symV || 0) >= SYM_V) continue;
      try {
        if (e.wandDaten) await oeMigrieren(p, e);
        const f = await DB.foto(e.fotoId); if (!f) continue;
        const url = URL.createObjectURL(f.blob); const bild = new Image(); bild.src = url; await new Promise((r) => { bild.onload = bild.onerror = r; });
        const plan = e.plan, decke = !!e.deckeDaten; if (decke) plan.decke = true;
        if (e.wandDaten && plan.hw) normHoehen(plan);
        plan.marks.forEach((m) => { const lg = lage(plan, m); m.links = lg.links; m.hBer = lg.hoehe; });
        const bad = istBad((p.raeume.find((r) => r.id === e.raumId) || {}).name);
        await planBacken(p, e, bild, plan, e.wand || '', !decke && !!(plan.b && plan.hw), decke, bad);
        URL.revokeObjectURL(url); n++;
      } catch (err) { console.warn('Bild erneuern', err); }
    }
    if (n) await DB.put(p);
    return n;
  }
  async function planEditor(p, e) {
    try { await oeMigrieren(p, e); } catch (err) { console.warn("Migration Tür/Fenster", err); }
    const f = await DB.foto(e.fotoId); if (!f) return false;
    const url = URL.createObjectURL(f.blob); const bild = new Image(); bild.src = url; await new Promise((r) => { bild.onload = bild.onerror = r; });
    const W = 1000, H = Math.round((1000 * bild.naturalHeight) / bild.naturalWidth) || 750;
    const plan = JSON.parse(JSON.stringify(e.plan || { marks: [], striche: [] })); let wand = e.wand || "";
    const decke = !!e.deckeDaten; if (decke) { plan.decke = true; if (!plan.b) { plan.b = e.deckeDaten.l / 100; plan.hw = e.deckeDaten.b / 100; plan.kal = e.deckeDaten.kal; } }
    const bad = istBad((p.raeume.find((r) => r.id === e.raumId) || {}).name);
    // Vorhandene Teile, die knapp neben der Standardhöhe sitzen (z. B. 100 statt 105, 25 statt 30), einrasten
    if (e.wandDaten && plan.hw) normHoehen(plan);
    let werkzeug = (plan.marks || []).length ? "zeiger" : decke ? "auslass" : "sd1", sel = null, verlauf = [], messen = false, zonen = !decke && !!(e.plan && e.plan.b && e.plan.hw), wanneModus = false; if (!plan.kal) plan.kal = { ...KAL0 };
    const merken = () => { verlauf.push(JSON.stringify(plan)); if (verlauf.length > 40) verlauf.shift(); };
    return new Promise((fertig) => {
      const d = document.createElement("div"); d.className = "pe"; document.body.appendChild(d);
      d.innerHTML = `<div class="pe-top"><button class="btn sm" data-a="abbr">Abbrechen</button>${decke ? `<span class="pe-titel">💡 Decke (von oben)</span><button class="btn sm" data-a="dmass">📐 Raummaße</button>` : `<span class="pe-wand">Wand: ${["", "1", "2", "3", "4", "5", "6"].map((w) => `<button data-w="${w}">${w || "–"}</button>`).join("")}</span>${e.wandDaten ? `<button class="btn sm" data-a="wmass">📐 Maße/Tür</button>` : `<button class="btn sm" data-a="mess">📏 Wand vermessen</button>`}<button class="btn sm" data-a="zonen">🧭 Zonen</button>`}<button class="btn sm" data-a="undo">↶</button><button class="btn sm volt" data-a="ok">✔ Fertig</button></div>
        <div class="pe-hilfe">${decke ? "1. Lampe oder Möbel unten wählen → 2. in den Raum tippen → 3. verschieben. Lampe antippen = Name (z. B. Esstisch), Licht-Buchstabe, in die Raummitte." : `1. Symbol unten wählen → 2. auf die ${e.wandDaten ? "Wand" : "Foto-Stelle"} tippen → 3. mit Finger/Stift verschieben. Antippen = Höhe, Licht-Gruppe, löschen.`}</div>
        <div class="pe-mitte"><div class="pe-buehne"><div class="pe-wrap"><img src="${url}" alt=""><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"></svg></div></div>
          <div class="pe-zoom"><button data-z="1.4" title="Vergrößern">🔍＋</button><button data-z="0.714" title="Verkleinern">🔍−</button><button data-a="hand" title="Ansicht verschieben (Bild bewegen)">🔍↔</button><button data-a="symgr" title="Symbolgröße">⚪ ${(SYM_GR[einst().symGr] || SYM_GR.k)[1]}</button></div>
          <div class="pe-sel"></div></div>
        <div class="pe-gr">${(decke ? DECKE_GRUPPEN : SYM_GRUPPEN).map((g) => `<button data-g="${esc(g)}">${esc(g)}</button>`).join("")}</div>
        <div class="pe-pal"></div>`;
      const svg = $("svg", d), selBox = $(".pe-sel", d);
      // Hinweis „weiter wischen“, solange unten noch etwas versteckt ist (iPad zeigt keinen Scrollbalken)
      const mehrPruefen = (box) => { const mehr = box.scrollHeight - box.clientHeight - box.scrollTop > 6; d.classList.toggle(box === selBox ? "sel-mehr" : "pal-mehr", mehr); };
      selBox.addEventListener("scroll", () => mehrPruefen(selBox)); new MutationObserver(() => requestAnimationFrame(() => mehrPruefen(selBox))).observe(selBox, { childList: true, subtree: true });
      const palBox = $(".pe-pal", d); palBox.addEventListener("scroll", () => mehrPruefen(palBox)); new MutationObserver(() => requestAnimationFrame(() => mehrPruefen(palBox))).observe(palBox, { childList: true });
      window.addEventListener("resize", () => { mehrPruefen(selBox); mehrPruefen(palBox); });
      let gruppe = decke ? "Licht" : SYM_GRUPPEN[0];
      // Wand so groß wie möglich + Zoom + Hand zum Verschieben
      const buehne = $(".pe-buehne", d), pimg = $(".pe-wrap img", d); let zoom = 1, hand = false;
      const passen = () => { const bw = buehne.clientWidth - 12, bh = buehne.clientHeight - 12; const basis = Math.max(120, Math.min(bw, bh * (W / H))); pimg.style.width = Math.round(basis * zoom) + "px"; buehne.classList.toggle("gross", zoom > 1.01); };
      // Beim Drehen des iPads mehrfach neu einpassen (iOS meldet die neue Größe manchmal verspätet)
      const beiGroesse = () => { passen(); setTimeout(passen, 120); setTimeout(passen, 450); }; window.addEventListener("resize", beiGroesse); window.addEventListener("orientationchange", beiGroesse); setTimeout(passen, 0);
      if (window.ResizeObserver) { let rw = 0, rh = 0; new ResizeObserver(() => { const w = buehne.clientWidth, h = buehne.clientHeight; if (Math.abs(w - rw) > 2 || Math.abs(h - rh) > 2) { rw = w; rh = h; passen(); } }).observe(buehne); }
      $$("[data-z]", d).forEach((b) => (b.onclick = () => { zoom = Math.min(4, Math.max(1, zoom * +b.dataset.z)); if (zoom < 1.05) zoom = 1; passen(); }));
      $('[data-a="symgr"]', d).onclick = (ev) => { const e2 = einst(); const r = ["k", "m", "g"]; e2.symGr = r[(r.indexOf(e2.symGr || "k") + 1) % 3]; einstSpeichern(e2); ev.currentTarget.textContent = "⚪ " + SYM_GR[e2.symGr][1]; zeichne(); toast("Symbole: " + SYM_GR[e2.symGr][1]); };
      $('[data-a="hand"]', d).onclick = (ev) => { hand = !hand; svg.style.pointerEvents = hand ? "none" : ""; ev.currentTarget.classList.toggle("on", hand); toast(hand ? "🔍↔ Ansicht verschieben – Teile sind jetzt gesperrt. Zum Weiterarbeiten nochmal 🔍↔ tippen" : "✏️ Einzeichnen / Verschieben"); };
      const palette = () => {
        $(".pe-pal", d).innerHTML = `<button data-t="zeiger" title="Nur verschieben">👆<small>Nur verschieben</small></button><button data-t="stift" title="Stift">✏️<small>Stift / Kringel</small></button>` + SYM.filter((x) => x[5] === gruppe).map(([k, l, n, bg, fg]) => `<button data-t="${k}">${istOe(k) ? `<i style="background:${bg};color:${fg}">${esc(l)}</i>` : `<i class="gl">${KOMBI_VOR[k] ? kombiIcon(k) : glyphIcon(k)}</i>`}<small>${esc(n)}</small></button>`).join("");
        $$("[data-g]", d).forEach((b) => b.classList.toggle("on", b.dataset.g === gruppe));
        // nochmal antippen = abwählen → „Nur verschieben“ (Tippen setzt dann nichts Neues) – Wunsch User 19.12.2026
        $$("[data-t]", d).forEach((b) => (b.onclick = () => { if (hand) { hand = false; svg.style.pointerEvents = ""; const hb = $('[data-a="hand"]', d); if (hb) hb.classList.remove("on"); } werkzeug = werkzeug === b.dataset.t && b.dataset.t !== "zeiger" ? "zeiger" : b.dataset.t; sel = null; if (werkzeug === "zeiger") toast("👆 Nur verschieben: Teil antippen und ziehen – es wird nichts Neues gesetzt"); zeichne(); }));
      };
      const zeichne = () => {
        const k = plan.kal, sw = W * (messen ? 0.005 : 0.0025), fa = messen ? "#00e5ff" : "rgba(0,229,255,.55)";
        const linien = !e.wandDaten && !decke && (messen || plan.b || plan.hw) ? `<g class="pe-kal">${[["l", k.l, "v"], ["r", k.r, "v"], ["o", k.o, "h"], ["u", k.u, "h"]].map(([n, v, a]) => (a === "v" ? `<line data-k="${n}" x1="${v * W}" y1="0" x2="${v * W}" y2="${H}" stroke="${fa}" stroke-width="${sw}" stroke-dasharray="${W * 0.012}"/>` : `<line data-k="${n}" x1="0" y1="${v * H}" x2="${W}" y2="${v * H}" stroke="${fa}" stroke-width="${sw}" stroke-dasharray="${W * 0.012}"/>`) + (messen ? (a === "v" ? `<circle cx="${v * W}" cy="${H / 2}" r="${W * 0.018}" fill="#00e5ff"/>` : `<circle cx="${W / 2}" cy="${v * H}" r="${W * 0.018}" fill="#00e5ff"/>`) : "")).join("")}${messen ? `<text x="${k.l * W + 8}" y="${H * 0.5 - W * 0.03}" font-size="${W * 0.022}" fill="#00e5ff" font-weight="800">Wandkante</text><text x="${W / 2}" y="${k.u * H - 8}" font-size="${W * 0.022}" fill="#00e5ff" font-weight="800" text-anchor="middle">Boden</text><text x="${W / 2}" y="${k.o * H + W * 0.03}" font-size="${W * 0.022}" fill="#00e5ff" font-weight="800" text-anchor="middle">Decke</text>` : ""}</g>` : "";
        const wanneL = (messen && bad) || wanneModus ? (plan.wanne ? [plan.wanne.l, plan.wanne.r] : []).map((v) => `<line x1="${v * W}" y1="0" x2="${v * W}" y2="${H}" stroke="#ff9f1a" stroke-width="${W * 0.004}"/><circle cx="${v * W}" cy="${H * 0.7}" r="${W * 0.016}" fill="#ff9f1a"/>`).join("") : "";
        svg.innerHTML = (zonen ? zonenSvg(plan, W, H, bad) : "") + linien + wanneL + (plan.striche || []).map((st) => `<polyline points="${st.map(([x, y]) => `${x * W},${y * H}`).join(" ")}" fill="none" stroke="#ff2d2d" stroke-width="${W * 0.006}" stroke-linecap="round" stroke-linejoin="round"/>`).join("") + plan.marks.filter((m) => istOe(m.t)).map((m) => oeSvg(plan, m, W, H, m.id === sel)).join("") + linealSvg(plan, W, H) + plan.marks.filter((m) => !istOe(m.t)).sort((a, b) => istMb(b.t) - istMb(a.t)).map((m) => symSvg(m, W, H, m.id === sel, plan)).join("") + (sel && plan.marks.find((m) => m.id === sel) ? liveMass(plan, plan.marks.find((m) => m.id === sel), W, H) : "");
        $$("[data-t]", d).forEach((b) => b.classList.toggle("on", b.dataset.t === werkzeug));
        $$("[data-w]", d).forEach((b) => b.classList.toggle("on", b.dataset.w === wand));
        if ($('[data-a="mess"]', d)) $('[data-a="mess"]', d).classList.toggle("volt", messen); if ($('[data-a="zonen"]', d)) $('[data-a="zonen"]', d).classList.toggle("volt", zonen);
        if (messen) {
          selBox.innerHTML = `<b>📏 Laser-Maße dieser Wand:</b> Breite <input class="pe-in" data-mf="b" inputmode="decimal" placeholder="z. B. 4,20" value="${mDE(plan.b)}"> m · Höhe <input class="pe-in" data-mf="hw" inputmode="decimal" placeholder="2,50" value="${mDE(plan.hw)}"> m<span class="muted" style="flex-basis:100%">Dann die blauen Linien auf Wandkanten links/rechts, Decke und Boden schieben. Fertig? Nochmal „📏“ tippen.</span>${bad ? `<span style="flex-basis:100%"><b>🛁 Bad:</b> <button data-a="wanne">${plan.wanne ? "Wanne/Dusche neu setzen" : "Wanne/Dusche markieren"}</button> <span class="muted">→ dann die 2 orangen Linien auf die Außenkanten von Wanne/Duschtasse schieben.</span></span>` : ""}`;
          const wb = $('[data-a="wanne"]', selBox); if (wb) wb.onclick = () => { merken(); plan.wanne = { l: 0.35, r: 0.65 }; zonen = true; zeichne(); };
          $$("[data-mf]", selBox).forEach((i) => (i.onchange = () => { const v = parseFloat(i.value.replace(",", ".")); plan[i.dataset.mf] = v > 0 ? v : null; zeichne(); }));
          return;
        }
        const m = plan.marks.find((x) => x.id === sel); const lg = m ? lage(plan, m) : {};
        if (m && istOe(m.t)) {
          const fen = istFenster(m.t);
          const knoepfe = (feld, werte) => werte.map((v) => `<button data-of="${feld}" data-ov="${v}" class="${m[feld] === v ? "on" : ""}">${v}</button>`).join("");
          selBox.innerHTML = `<b>${esc(SYMK[m.t][2].replace(/ \d+$/, ""))} ${m.b}</b> · <span class="pe-lage">↔ ${oeLinks(plan, m)} cm von links</span>${fen ? ` · <span class="pe-lage">↕ Brüstung ${m.br} cm</span>` : ""} <span class="muted">(mit dem Finger schieben)</span><button data-a="mdel" class="rot">🗑 Löschen</button>
            <div class="pe-gruppe">Breite: ${knoepfe("b", fen ? [60, 80, 100, 120, 150, 200, 250] : [70, 80, 90, 100, 120, 180])}<button data-a="oeig" data-f="b">✏️</button></div>
            <div class="pe-gruppe">Höhe: ${knoepfe("hh", fen ? [60, 100, 120, 130, 150, 200] : [201, 211, 220, 226])}<button data-a="oeig" data-f="hh">✏️</button>${fen ? ` · Brüstung: ${knoepfe("br", [0, 50, 80, 90, 100, 120])}<button data-a="oeig" data-f="br">✏️</button>` : ""}</div>
            <div class="pe-gruppe">Abstand von links genau: <button data-a="oeig" data-f="links">✏️ ${oeLinks(plan, m)} cm eintippen</button></div>`;
          $$("[data-of]", selBox).forEach((b) => (b.onclick = () => { merken(); m[b.dataset.of] = +b.dataset.ov; zeichne(); }));
          $$('[data-a="oeig"]', selBox).forEach((b) => (b.onclick = () => {
            const f = b.dataset.f; const alt = f === "links" ? oeLinks(plan, m) : m[f];
            const v = prompt(f === "links" ? "Abstand von der linken Wandkante bis zur Öffnung (cm):" : f === "b" ? "Breite (cm):" : f === "hh" ? "Höhe (cm):" : "Brüstungshöhe (cm):", alt); const n = parseFloat(String(v || "").replace(",", ".")); if (!(n >= 0)) return;
            merken(); if (f === "links") { m.x = xAusCm(plan, n + m.b / 2); } else m[f] = Math.round(n); zeichne();
          }));
          $('[data-a="mdel"]', selBox).onclick = () => { merken(); plan.marks = plan.marks.filter((x) => x.id !== sel); sel = null; zeichne(); };
          return;
        }
        if (m && decke) {
          const licht = LICHT_T.includes(m.t);
          const NAMEN = ["Decke Mitte", "Esstisch", "Sofa", "Couchtisch", "Bett", "Küche", "Insel", "Schreibtisch", "Spiegel", "Eingang"];
          selBox.innerHTML = `<b>${esc(SYMK[m.t][2])}${m.name ? ` „${esc(m.name)}“` : ""}</b>${!istMb(m.t) && lg.links != null ? ` · <span class="pe-lage">↔ ${lg.links} cm von Wand 4</span> · <span class="pe-lage">↕ ${lg.hoehe} cm von Wand 1</span>` : ""}<button data-a="mitte">⊕ In die Raummitte</button><button data-a="mdel" class="rot">🗑 Löschen</button>
            ${licht ? `<div class="pe-gruppe">Name: ${NAMEN.map((n) => `<button data-nm="${n}" class="${m.name === n ? "on" : ""}">${n}</button>`).join("")}<button data-a="nmeig">✏️ eigener</button>${m.name ? `<button data-nm="">–</button>` : ""}</div>` : ""}`;
          $$("[data-nm]", selBox).forEach((b) => (b.onclick = () => { merken(); m.name = b.dataset.nm || undefined; zeichne(); }));
          const ne = $('[data-a="nmeig"]', selBox); if (ne) ne.onclick = () => { const v = prompt("Name der Lampe (z. B. „über dem Esstisch“):", m.name || ""); if (v == null) return; merken(); m.name = v.trim() || undefined; zeichne(); };
          $('[data-a="mitte"]', selBox).onclick = () => { merken(); const k = plan.kal || KAL0; m.x = (k.l + k.r) / 2; m.y = (k.o + k.u) / 2; if (LICHT_T.includes(m.t) && !m.name) m.name = "Decke Mitte"; zeichne(); };
        } else
        selBox.innerHTML = m ? `<b>${esc(istKombi(m.t) ? kombiText(m) : SYMK[m.t][2])}</b>${lg.links != null ? ` · <span class="pe-lage">↔ ${lg.links} cm von links</span>` : ""}${lg.hoehe != null ? ` · <span class="pe-lage">↕ ${lg.hoehe} cm über Boden</span> <button data-a="hset">als Höhe</button>` : ""} · Höhe: ${HOEHEN.map(([h, t]) => `<button data-h="${h}" class="${(m.h || "") === h ? "on" : ""}">${t}</button>`).join("")}<button data-a="mdel" class="rot">🗑 Löschen</button>` : "";
        $$("[data-h]", selBox).forEach((b) => (b.onclick = () => { merken(); m.h = b.dataset.h; if (e.wandDaten && m.h) m.y = yAusCm(plan, +m.h); zeichne(); }));
        if (m && istKombi(m.t)) {
          const ein = m.ein || [];
          selBox.insertAdjacentHTML("afterbegin", `<div class="pe-kbox"><div class="pe-ktitel">🧩 Rahmen ${ein.length}-fach – <b>1. antippen, was hinein soll</b> (kommt ${m.quer ? "rechts" : "unten"} dazu):</div>
            <div class="pe-kwahl">${KOMBI_EIN.map(([t, n]) => `<button data-ke="${t}"><i class="gl">${glyphIcon(t)}</i><small>${esc(n)}</small></button>`).join("")}</div>
            <div class="pe-ktitel">2. Im Rahmen (${m.quer ? "von links nach rechts" : "von oben nach unten"}) – antippen = herausnehmen:</div>
            <div class="pe-kdrin">${ein.map((t, i) => `<button data-kx="${i}" title="herausnehmen"><i class="gl">${glyphIcon(t)}</i><small>${i + 1}. ${esc(kombiName(t))} ✕</small></button>`).join("") || `<span class="muted">noch leer – oben antippen</span>`}<button data-a="kquer" class="pe-kdreh">${m.quer ? "↕ senkrecht stellen" : "↔ waagrecht stellen"}</button></div></div>`);
          selBox.scrollTop = 0;
          const neuH = () => { if (e.wandDaten && plan.hw) { const z = kombiStd(m); m.h = String(z); m.y = yAusCm(plan, z); } };
          $$("[data-ke]", selBox).forEach((b) => (b.onclick = () => { if ((m.ein || []).length >= 5) { toast("Mehr als 5-fach gibt es nicht – zweiten Rahmen setzen"); return; } merken(); m.ein = [...(m.ein || []), b.dataset.ke]; neuH(); zeichne(); }));
          $$("[data-kx]", selBox).forEach((b) => (b.onclick = () => { merken(); m.ein = (m.ein || []).filter((_, i) => i !== +b.dataset.kx); neuH(); zeichne(); }));
          $('[data-a="kquer"]', selBox).onclick = () => { merken(); m.quer = !m.quer; zeichne(); };
        }
        if (m && !decke) { const zp = zonenPruefung(plan, m, bad); if (zp.length) selBox.insertAdjacentHTML("beforeend", `<div class="pe-zone">${zp.map((x) => `<span class="${x.ok ? "z-ok" : "z-no"}">${x.t}</span>`).join("")}</div>`); }
        if (m && (istSchaltM(m) || LICHT_T.includes(m.t))) {
          const gr = m.g ? lichtGruppen(p, e.raumId).find((x) => x.b === m.g) : null;
          // aktuelle (noch nicht gespeicherte) Zeichnung mitzählen
          let n = 0; if (m.g) { n = plan.marks.filter((x) => x.g === m.g && istSchaltM(x)).length; for (const e2 of p.eintraege) if (e2 !== e && e2.raumId === e.raumId && e2.plan) n += (e2.plan.marks || []).filter((x) => x.g === m.g && istSchaltM(x)).length; }
          selBox.insertAdjacentHTML("beforeend", `<div class="pe-gruppe">💡 ${LICHT_T.includes(m.t) ? "Diese Leuchte ist" : "Dieser Schalter schaltet"} Licht: ${GRUPPEN_BUCHST.map((b) => `<button data-gr="${b}" class="${m.g === b ? "on" : ""}" style="border-color:${GRUPPE_FARBE[b]}">${b}</button>`).join("")}<button data-gr="">–</button>${m.g ? ` <b>→ ${schaltungVon(n).art}</b> (${n} Schaltstelle${n === 1 ? "" : "n"}) <button data-a="ak">🔌 Anklemmplan</button>` : ` <span class="muted">Leuchte und ihre Schalter mit demselben Buchstaben verbinden.</span>`}</div>`);
          if (m.g) {
            const alle = [...plan.marks, ...p.eintraege.filter((e2) => e2 !== e && e2.raumId === e.raumId && e2.plan).flatMap((e2) => e2.plan.marks || [])].filter((x) => x.g === m.g);
            const zahl = (t) => alle.filter((x) => x.t === t).length, hin = [];
            if (n >= 2 && zahl("sch1") >= 1) hin.push(`⚠️ ${zahl("sch1")}× Ausschalter bei ${n} Schaltstellen für Licht ${m.g}: Für dieselbe Lampe von ${n} Stellen brauchst du ${n === 2 ? "2 Wechselschalter" : n === 3 ? "2 Wechsel- + 1 Kreuzschalter" : "Taster + Stromstoßschalter"}. Soll es eine andere Lampe sein? Dann einen anderen Buchstaben wählen.`);
            if (n === 1 && zahl("schw") === 1) hin.push("ℹ️ Nur 1 Schaltstelle: Ein Ausschalter reicht. Der Wechselschalter geht aber auch.");
            if (n >= 2 && zahl("dimmer") >= 1) hin.push(`🔆 Dimmer bei ${n} Stellen: ${n === 2 ? "Wechsel-Dimmer + 1 Wechselschalter" : "Tast-Dimmer mit Nebenstellen (Taster)"}. LED-geeigneten Dimmer nehmen.`);
            if (decke && LICHT_T.includes(m.t)) { const so = schalterOrte(p, e, plan, m.g); selBox.insertAdjacentHTML("beforeend", `<div class="pe-schalter">🔘 <b>Licht ${m.g} wird geschaltet von:</b> ${so.length ? so.map(esc).join(" · ") : `<span class="muted">noch keinem Schalter. In der Wand-Skizze den Schalter antippen und auch <b>${m.g}</b> wählen.</span>`}</div>`); }
            if (hin.length) selBox.insertAdjacentHTML("beforeend", `<div class="pe-hinweis">${hin.map((h) => `<div>${h}</div>`).join("")}<button data-a="sinfo">💡 Welche Schaltung?</button></div>`);
            const si = $('[data-a="sinfo"]', selBox); if (si) si.onclick = () => anklemmDialog(artKey(n));
          }
          $$("[data-gr]", selBox).forEach((b) => (b.onclick = () => { merken(); m.g = b.dataset.gr || undefined; zeichne(); }));
          const ak = $('[data-a="ak"]', selBox); if (ak) ak.onclick = () => anklemmDialog(artKey(n));
          void gr;
        }
        const hs = $('[data-a="hset"]', selBox); if (hs) hs.onclick = () => { merken(); m.h = String(Math.round(lg.hoehe / 5) * 5); zeichne(); };
        const md = $('[data-a="mdel"]', selBox); if (md) md.onclick = () => { merken(); plan.marks = plan.marks.filter((x) => x.id !== sel); sel = null; zeichne(); };
      };
      const pos = (ev) => { const r = svg.getBoundingClientRect(); return [Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height))]; };
      let drag = null, strich = null, bewegt = false, linie = null;
      const raumMarks = () => [...plan.marks, ...p.eintraege.filter((e2) => e2 !== e && e2.raumId === e.raumId && e2.plan).flatMap((e2) => e2.plan.marks || [])];
      const hauptGruppe = () => { const z = {}; raumMarks().forEach((x) => x.g && (z[x.g] = (z[x.g] || 0) + 1)); return Object.keys(z).sort((a, b) => z[b] - z[a])[0] || "A"; };
      if (!raumMarks().some((x) => x.g)) plan.marks.forEach((x) => { if (AUTO_T.includes(x.t)) x.g = "A"; });
      svg.addEventListener("pointerdown", (ev) => {
        ev.preventDefault(); svg.setPointerCapture(ev.pointerId); const [x, y] = pos(ev); bewegt = false;
        if (messen && bad && plan.wanne) { const dl = Math.abs(x - plan.wanne.l), dr = Math.abs(x - plan.wanne.r); if (Math.min(dl, dr) < 0.04) { merken(); linie = dl < dr ? "wl" : "wr"; return; } }
        if (messen) { const k = plan.kal; const ab = [["l", Math.abs(x - k.l)], ["r", Math.abs(x - k.r)], ["o", Math.abs(y - k.o)], ["u", Math.abs(y - k.u)]].sort((a, b) => a[1] - b[1])[0]; if (ab[1] < 0.08) { merken(); linie = ab[0]; } return; }
        let g = ev.target.closest("[data-m]");
        if (!g && werkzeug !== "stift") { // nichts direkt getroffen: nächstes vorhandenes Teil in Fingernähe suchen (19.12.2026)
          const tol = 0.035; let best = null, bd = 1e9;
          for (const m of plan.marks) {
            if (istOe(m.t)) { const r = oeRect(plan, m); if (r && x >= r.x - 0.01 && x <= r.x + r.w + 0.01 && y >= r.y - 0.01 && y <= r.y + r.h + 0.01) { const dd = Math.abs(x - m.x) * 0.5; if (dd < bd) { bd = dd; best = m; } } continue; }
            const dd = Math.hypot(x - m.x, (y - m.y) * (H / W)); if (dd < tol && dd < bd) { bd = dd; best = m; }
          }
          if (best) g = svg.querySelector(`[data-m="${best.id}"]`) || { dataset: { m: best.id } };
        }
        const gm = g && plan.marks.find((m) => m.id === g.dataset.m);
        if (g && werkzeug !== "stift" && (werkzeug === "zeiger" || !(gm && istMb(gm.t) && !istMb(werkzeug) && werkzeug !== sel))) { merken(); sel = g.dataset.m; drag = plan.marks.find((m) => m.id === sel); zeichne(); return; }
        if (werkzeug === "zeiger") { sel = null; zeichne(); return; } // Nur verschieben: daneben tippen = abwählen, nichts Neues
        if (werkzeug === "stift") { merken(); strich = [[x, y]]; plan.striche.push(strich); return; }
        if (istOe(werkzeug)) {
          if (!plan.b || !plan.hw) { toast("Für Türen/Fenster erst die Wandmaße: „📏 Wand vermessen“ (Breite + Höhe)"); messen = true; zeichne(); return; }
          merken(); const d0 = OE_DEF[werkzeug]; const m = { id: uid(), t: werkzeug, x, y: yAusCm(plan, 0), b: d0.b, hh: d0.hh, br: d0.br };
          plan.marks.push(m); sel = m.id; drag = m; werkzeug = "zeiger"; toast(`${istFenster(m.t) ? "Fenster" : "Tür"} gesetzt – zum Verschieben einfach antippen und ziehen`); zeichne(); return;
        }
        merken(); const m = { id: uid(), t: werkzeug, x, y, h: decke ? "" : (SYMK[werkzeug] || [])[6] || "" };
        if (KOMBI_VOR[m.t]) { const v = KOMBI_VOR[m.t]; m.t = v[0]; m.ein = [...v[1]]; if (v[2]) m.quer = true; }
        else if (istKombi(m.t)) { m.ein = [m.t === "kombi" ? "sch1" : "sd1"]; setTimeout(() => toast("🧩 Kombination gesetzt – im Feld daneben antippen, was hinein soll"), 300); }
        if (istKombi(m.t) && !decke) m.h = String(kombiStd(m));
        if (e.wandDaten && m.h) m.y = yAusCm(plan, +m.h);
        const kam = e.wandDaten && (e.wandDaten.oeff || []).find((o) => { const lg = lage(plan, m); return o.art === "kamin" && lg.links != null && lg.links >= o.x - 10 && lg.links <= o.x + o.b + 10; });
        if (kam) setTimeout(() => toast("⚠️ Kamin/Schornstein: dort nicht schlitzen, bohren oder Dosen setzen – Leitung daneben führen"), 1600);
        if (AUTO_T.includes(m.t)) { m.g = hauptGruppe(); const n = raumMarks().filter((x) => x.g === m.g && SCHALT_T.includes(x.t)).length + (SCHALT_T.includes(m.t) ? 1 : 0); if (SCHALT_T.includes(m.t)) toast(`💡 Licht ${m.g}: ${n} Schalter → ${schaltungVon(n).art}${n >= 2 && [...raumMarks(), m].some((x) => x.g === m.g && x.t === "sch1") ? " – dafür Wechselschalter nehmen!" : ""}`); }
        plan.marks.push(m); sel = m.id; drag = m; zeichne();
      });
      svg.addEventListener("pointermove", (ev) => {
        if (linie) { const [x, y] = pos(ev); if (linie === "wl") plan.wanne.l = x; else if (linie === "wr") plan.wanne.r = x; else plan.kal[linie] = linie === "l" || linie === "r" ? x : y; zeichne(); return; }
        if (!drag && !strich) return; const [x, y] = pos(ev); bewegt = true;
        if (drag && istOe(drag.t)) { drag.x = x; if (istFenster(drag.t) && plan.hw) { const k = plan.kal || KAL0; const mitteCm = ((k.u - y) / (k.u - k.o)) * plan.hw * 100; drag.br = Math.max(0, Math.round((mitteCm - drag.hh / 2) / 5) * 5); if (Math.abs(drag.br - 90) <= 15) drag.br = 90; } zeichne(); return; }
        if (drag) { drag.x = x; drag.y = y; if (e.wandDaten && plan.hw) { const lg = lage(plan, drag); if (lg.hoehe != null && drag.h) { let hc = Math.max(0, Math.round(lg.hoehe / 5) * 5); const z = hoeheZiel(drag.t, lg.hoehe, 25, drag); if (z != null) { hc = z; drag.y = yAusCm(plan, z); } drag.h = String(hc); } } zeichne(); } else { strich.push([x, y]); zeichne(); }
      });
      const los = () => { linie = null; drag = null; if (strich && strich.length < 2) plan.striche.pop(); strich = null; };
      svg.addEventListener("pointerup", los); svg.addEventListener("pointercancel", los);
      $$("[data-g]", d).forEach((b) => (b.onclick = () => { gruppe = b.dataset.g; palette(); zeichne(); }));
      palette();
      let naechsteWand = null;
      $$("[data-w]", d).forEach((b) => (b.onclick = () => {
        // Wand-Skizze: andere Nummer = diese Wand speichern und zur anderen springen
        if (e.wandDaten && b.dataset.w && b.dataset.w !== wand) { naechsteWand = b.dataset.w; $('[data-a="ok"]', d).onclick(); return; }
        wand = b.dataset.w; zeichne();
      }));
      $('[data-a="undo"]', d).onclick = () => { if (!verlauf.length) return; const alt = JSON.parse(verlauf.pop()); plan.marks = alt.marks; plan.striche = alt.striche; plan.kal = alt.kal; plan.wanne = alt.wanne; sel = null; zeichne(); };
      if ($('[data-a="mess"]', d)) $('[data-a="mess"]', d).onclick = () => { messen = !messen; sel = null; zeichne(); };
      if ($('[data-a="dmass"]', d)) $('[data-a="dmass"]', d).onclick = async () => { e.plan = plan; const r = await deckeDialog(p, e.raumId, e); if (!r) return; zu("neu"); };
      if ($('[data-a="wmass"]', d)) $('[data-a="wmass"]', d).onclick = async () => { e.plan = plan; oeZurueck(e, plan); const r = await wandDialog(p, e.raumId, e); if (!r) return; zu("neu"); };
      if ($('[data-a="zonen"]', d)) $('[data-a="zonen"]', d).onclick = () => { if (!plan.b || !plan.hw) { toast("Erst „📏 Wand vermessen“: Breite + Höhe eintragen"); messen = true; zeichne(); return; } zonen = !zonen; zeichne(); };
      const zu = (v) => { window.removeEventListener("resize", beiGroesse); window.removeEventListener("orientationchange", beiGroesse); d.remove(); URL.revokeObjectURL(url); fertig(naechsteWand && v === true ? { wand: naechsteWand } : v); };
      $('[data-a="abbr"]', d).onclick = () => zu(false);
      $('[data-a="ok"]', d).onclick = async () => {
        plan.marks.forEach((m) => { const lg = lage(plan, m); m.links = lg.links; m.hBer = lg.hoehe; });
        oeZurueck(e, plan);
        e.plan = plan; e.wand = wand;
        if (!plan.marks.length && !plan.striche.length) { if (e.planFotoId) await DB.fotoDel(e.planFotoId); delete e.plan; delete e.planFotoId; return zu(true); }
        await planBacken(p, e, bild, plan, wand, zonen, decke, bad);
        toast(`✏️ Gespeichert: ${planText(e)}`); zu(true);
      };
      zeichne();
    });
  }

  async function kundeBearbeiten(p) {
    const k = { ...p.kunde };
    return dialog(`<p class="frage">👤 Kunde</p>${kundenBuero().kunden.length ? `<label>Mit Kunde aus dem Büro verknüpfen<input class="kq" placeholder="Name …" autocomplete="off" value="${esc(k.bueroId ? "" : k.name || "")}"></label><div class="treffer"></div><hr style="border-color:var(--line)">` : `<div class="naechst" style="font-size:14px">⚠️ <span>Kundenliste aus dem Büro fehlt. <label class="btn sm">🔄 Laden<input type="file" accept=".json,application/json" hidden data-a="kl2"></label></span></div>`}
      <label>Name<input data-k="name"></label><div class="grid2"><label>Straße<input data-k="strasse"></label><label>Ort<input data-k="ort"></label><label>PLZ<input data-k="plz" inputmode="numeric"></label><label>Telefon<input data-k="tel" type="tel"></label></div>
      <label>Notiz<input data-k="notiz" placeholder="Klingel, Parken, Hund …"></label>
      <div class="btns"><button class="btn volt" data-x="ok">Speichern</button><button class="btn" data-v="">Abbrechen</button></div>`, (dl, zu) => {
      const fill = () => $$("[data-k]", dl).forEach((i) => (i.value = k[i.dataset.k] || "")); fill();
      $$("[data-k]", dl).forEach((i) => (i.oninput = () => { k[i.dataset.k] = i.value; if (i.dataset.k === "name" && k.bueroId) { delete k.bueroId; delete k.nr; } }));
      const kl2 = $('[data-a="kl2"]', dl); if (kl2) kl2.onchange = async (ev) => { await kundenLaden(ev.target.files[0], true); zu(false); setTimeout(() => $('[data-a="kunde"]') && $('[data-a="kunde"]').click(), 300); };
      const q = $(".kq", dl); if (q) q.oninput = () => { const t = kundenSuche(q.value); $(".treffer", dl).innerHTML = t.map((x, i) => `<button class="btn sm" style="margin:4px 4px 0 0" data-i="${i}">👤 ${esc(kName(x))} · ${esc(x.ort || "")}</button>`).join(""); $$("[data-i]", dl).forEach((b) => (b.onclick = () => { Object.assign(k, kundeUebernehmen(t[+b.dataset.i])); fill(); toast("✓ Kunde aus dem Büro übernommen"); })); };
      if (q && q.value) q.oninput();
      $('[data-x="ok"]', dl).onclick = () => { p.kunde = k; zu(true); };
    });
  }

  // ---------- Rundgang prüfen + Senden ----------
  async function pruefSeite(el, id) {
    const p = await DB.get(id); if (!p) { location.hash = "home"; return; }
    const zeilen = p.raeume.map((r) => { const rs = raumStand(p, r.id); const w = [];
      if (!rs.mass.l || !rs.mass.b) w.push("keine Länge/Breite"); if (!rs.mass.h) w.push("keine Höhe"); if (!Object.keys(rs.items).length && !rs.frei.length) w.push("nichts gezählt"); if (!rs.fotos.length) w.push("kein Foto");
      const gruppe = (k) => (k.startsWith("sd") ? "sd" : ["sch1", "schw", "taster", "dimmer"].includes(k) ? "sch" : k);
      const vergl = {}; for (const [k, n] of Object.entries(rs.plan)) { const g = gruppe(k); (vergl[g] = vergl[g] || { p: 0, s: 0 }).p += n; }
      for (const [k, n] of Object.entries(rs.items)) { const g = gruppe(k); if (vergl[g]) vergl[g].s += n; }
      const GN = { sd: "Steckdosen", sch: "Schalter" };
      for (const [g, v] of Object.entries(vergl)) if (v.p !== v.s && (KAT[g] || GN[g])) w.push(`${GN[g] || KAT[g].n}: ${v.p} eingezeichnet, ${v.s} gesprochen`);
      for (const e of p.eintraege) if (e.raumId === r.id && e.plan && !e.deckeDaten) for (const m of e.plan.marks || []) { const z = zonenPruefung(e.plan, m, istBad(r.name)).filter((x) => !x.ok && x.t.startsWith("⛔")); if (z.length) w.push(`${SYMK[m.t] ? SYMK[m.t][2] : m.t} (Wand ${e.wand || "?"}): ${z[0].t.replace("⛔ ", "")}`); }
      const lg = lichtGruppen(p, r.id);
      const lgHtml = lg.length ? `<div class="pr-licht">${lg.map((x) => `<div><span class="badge" style="background:${GRUPPE_FARBE[x.b]};color:#111">Licht ${x.b}</span> ${x.lichter} Leuchte(n) · ${x.schalter} Schaltstelle(n) → <b>${x.art}</b> <button class="btn sm" data-ak="${artKey(x.schalter)}">🔌 Anklemmen</button>${x.lichter === 0 ? ' <span class="muted">· Leuchte an der Decke (nicht eingezeichnet)</span>' : ""}</div>`).join("")}</div>` : "";
      return `<li>${lgHtml ? "" : ""}<div class="row"><span class="badge" style="background:${r.farbe};color:#fff">${esc(r.name)}</span><span class="grow">${massText(rs.mass) || ""} ${Object.entries(rs.items).map(([k, q]) => `· ${q}× ${esc(KAT[k].n)}`).join(" ")} ${rs.frei.map((f) => `· ${f.menge}× ${esc(f.text)}`).join(" ")} · 📷 ${rs.fotos.length}</span></div>${lgHtml}${w.length ? `<div class="warn">⚠️ ${w.join(", ")}</div>` : `<div class="okk">✓ vollständig</div>`}</li>`; }).join("");
    const sum = angebotSumme(p);
    el.innerHTML = `<a href="#projekt/${p.id}">‹ zurück zum Aufmaß</a><h1>✅ Rundgang prüfen</h1><p class="muted">${esc(p.kunde.name || "Kunde fehlt!")} · ${dDE(p.datum)} – schau kurz drüber, bevor du gehst.</p>
      ${!p.kunde.name ? `<div class="naechst">⚠️ <span><b>Kunde fehlt</b> – bitte im Aufmaß oben eintragen.</span></div>` : ""}
      <div class="card"><ul class="liste pruef">${zeilen || "<li>Noch keine Räume.</li>"}</ul><p class="muted">Fehlt ein Raum? Zurück und „+ Raum“. Etwas im falschen Raum? Im Verlauf antippen → verschieben.</p></div>
      <div class="card"><h3>Für den Kunden (optional)</h3><div class="row"><button class="btn" data-a="bericht">📄 Aufmaß-Bericht (PDF)</button>${sum ? `<button class="btn" data-a="angebot">💶 Schnell-Angebot (PDF) · ${eur(sum.netto)}</button>` : ""}</div>
        <p class="muted">${sum ? "Das Schnell-Angebot ist ein unverbindlicher Richtpreis aus deinen Büro-Preisen. Das ausführliche Angebot machst du am Mac." : "💶 Schnell-Angebot: Deine Preise sind noch nicht auf diesem Gerät. Startseite → „🔄 Kunden aus dem Büro laden“ – die Preise kommen privat über deine iCloud mit."}</p></div>
      <div class="card"><h3>📤 Ans Büro senden</h3><ol><li>Tippe auf <b>„An Büro senden“</b>.</li><li>Wähle <b>„In Dateien sichern“</b>.</li><li>Ordner: <b>iCloud Drive → Elektro Slater → Mobil → Eingang</b> → <b>Sichern</b>.</li></ol><p class="muted">Der Mac holt es von dort automatisch ab und ordnet es dem Kunden zu${p.kunde.bueroId ? ` (${esc(p.kunde.nr || "")} – schon verknüpft ✓)` : ""}.</p>
        ${p.gesendet ? `<p class="okk">✓ Zuletzt gesendet: ${new Date(p.gesendet).toLocaleString("de-DE")}</p>` : ""}</div>`;
    document.body.insertAdjacentHTML("beforeend", `<div class="unten"><a class="btn" href="#projekt/${p.id}">‹ Aufmaß</a><button class="btn volt ${p.gesendet ? "" : "puls"}" data-a="senden">📤 An Büro senden</button></div>`);
    if (!p.geprueft) { p.geprueft = true; await DB.put(p); }
    $$("[data-ak]", el).forEach((b) => (b.onclick = () => anklemmDialog(b.dataset.ak)));
    $('[data-a="bericht"]', el).onclick = () => drucke(p, "bericht");
    if ($('[data-a="angebot"]', el)) $('[data-a="angebot"]', el).onclick = () => drucke(p, "angebot");
    $('[data-a="senden"]').onclick = () => senden(p);
  }
  async function senden(p) {
    toast("Datei wird vorbereitet …");
    const fotos = [];
    const alsURL = (blob) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });
    for (const e of p.eintraege) if (e.fotoId) {
      const f = await DB.foto(e.planFotoId || e.fotoId); if (!f) continue;
      fotos.push({ id: e.fotoId, raumId: e.raumId, wand: e.wand || "", eingezeichnet: !!e.planFotoId, plan: e.plan || null, text: e.plan ? planText(e) + " – " + planDetail(e) : "", data: await alsURL(f.blob) });
      if (e.planFotoId) { const o = await DB.foto(e.fotoId); if (o) fotos.push({ id: e.fotoId + "-orig", raumId: e.raumId, wand: e.wand || "", original: true, data: await alsURL(o.blob) }); }
    }
    const raeume = p.raeume.map((r) => { const rs = raumStand(p, r.id); return { id: r.id, name: r.name, farbe: r.farbe, mass: rs.mass, items: rs.items, frei: rs.frei, notiz: rs.notiz, fotos: rs.fotos, plan: rs.plan, lichtgruppen: lichtGruppen(p, r.id), lichtText: gruppenText(lichtGruppen(p, r.id)) }; });
    const daten = { format: "slater-aufmass-v1", erstellt: new Date().toISOString(), geraet: /iPad/.test(navigator.userAgent) ? "iPad" : /iPhone/.test(navigator.userAgent) ? "iPhone" : "Gerät", projekt: { id: p.id, datum: p.datum, kunde: p.kunde, notiz: p.notiz, raeume, eintraege: p.eintraege }, fotos };
    const name = `Aufmass_${(p.kunde.name || "Kunde").replace(/[^\wäöüÄÖÜß-]+/g, "_")}_${p.datum}.json`;
    const file = new File([JSON.stringify(daten)], name, { type: "application/json" });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: name });
      else { const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = name; a.click(); }
      p.gesendet = new Date().toISOString(); await DB.put(p);
      await frage("📤 Gesendet?", "Wenn du „In Dateien sichern“ → Elektro Slater → Mobil → Eingang gewählt hast, ist es im Büro. Der Mac zeigt es unter „Aufnahme vor Ort“.", [["ok", "OK", "volt"]]); route();
    } catch (e) { if (e.name !== "AbortError") toast("Senden abgebrochen"); }
  }

  // ---------- Schnell-Angebot + Bericht (Druck → PDF) ----------
  const preis = (k) => { const pb = preiseBuero(); return pb && pb.ep[k] != null ? pb.ep[k] : 0; };
  function angebotSumme(p) { const pb = preiseBuero(); if (!pb) return null; let n = 0; for (const r of p.raeume) { const rs = raumStand(p, r.id); for (const [k, q] of Object.entries(rs.items)) n += preis(k) * q; } if (p.raeume.length) n += +pb.anfahrt || 0; return { netto: Math.round(n * 100) / 100 }; }
  async function drucke(p, art) {
    const F = D.firma, s = preiseBuero() || { anfahrt: 0, kleinunternehmer: true, gueltig: 30 }; const kopf = `<div class="dk-kopf"><div><img src="img/logo-slater.png" alt=""><div style="font-weight:800;margin-top:4px">${esc(F.name)}</div><div class="klein">${esc(F.inhaber)} · ${esc(F.titel)}</div></div><div class="abs">${esc(F.strasse)} · ${esc(F.plz)} ${esc(F.ort)}<br>${esc(F.tel)} · ${esc(F.mail)}<br>${esc(F.web)}</div></div>
      <div><b>${esc(p.kunde.name || "")}</b><br>${esc(p.kunde.strasse || "")}<br>${esc([p.kunde.plz, p.kunde.ort].filter(Boolean).join(" "))}</div><p style="text-align:right">München, ${dDE(heute())}</p>`;
    let body = "";
    if (art === "angebot") {
      let n = 0, pos = 0; const z = [];
      for (const r of p.raeume) { const rs = raumStand(p, r.id); const it = Object.entries(rs.items); if (!it.length && !rs.frei.length) continue; z.push(`<tr class="titel"><td colspan="5">${esc(r.name)}</td></tr>`);
        for (const [k, q] of it) { const ep = preis(k); n += ep * q; z.push(`<tr><td>${++pos}</td><td>${esc(KAT[k].t)}</td><td class="r">${zahl(q, q % 1 ? 1 : 0)} ${KAT[k].eh || "Stk"}</td><td class="r">${eur(ep)}</td><td class="r">${eur(ep * q)}</td></tr>`); }
        for (const f of rs.frei) z.push(`<tr><td>${++pos}</td><td>${esc(f.text)}</td><td class="r">${f.menge} Stk</td><td class="r" colspan="2">nach Aufwand</td></tr>`); }
      if (z.length) { n += +s.anfahrt || 0; z.push(`<tr><td>${++pos}</td><td>Anfahrtspauschale inkl. Werkstattwagen</td><td class="r">1 psch</td><td class="r">${eur(s.anfahrt)}</td><td class="r">${eur(s.anfahrt)}</td></tr>`); }
      body = `${kopf}<h1>Kurzangebot (Richtpreis)</h1><p>Vielen Dank für das Gespräch vor Ort. Auf Grundlage der Besichtigung vom ${dDE(p.datum)} biete ich Ihnen unverbindlich an:</p>
        <table><thead><tr><th>Pos.</th><th>Leistung</th><th class="r">Menge</th><th class="r">EP</th><th class="r">Gesamt</th></tr></thead><tbody>${z.join("")}<tr class="summe"><td></td><td>${s.kleinunternehmer ? "Gesamtbetrag" : "Summe netto"}</td><td></td><td></td><td class="r">${eur(n)}</td></tr>${s.kleinunternehmer ? "" : `<tr><td></td><td>zzgl. 19 % USt</td><td></td><td></td><td class="r">${eur(n * 0.19)}</td></tr><tr class="summe"><td></td><td>Gesamt brutto</td><td></td><td></td><td class="r">${eur(n * 1.19)}</td></tr>`}</tbody></table>
        ${s.kleinunternehmer ? `<p class="klein">Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.</p>` : ""}<p class="klein">Unverbindlicher Richtpreis nach Besichtigung. Das ausführliche, verbindliche Angebot erhalten Sie in Kürze. Positionen „nach Aufwand“ werden nach tatsächlichem Aufwand abgerechnet. Gültig ${s.gueltig || 30} Tage.</p><p>Mit freundlichen Grüßen<br><b>${esc(F.inhaber)}</b> · ${esc(F.name)}</p>`;
    } else {
      const rz = []; for (const r of p.raeume) { const rs = raumStand(p, r.id); const imgs = []; for (const f of rs.fotos.slice(0, 6)) imgs.push(`<img src="${await fotoURL(f)}">`);
        rz.push(`<div class="raum"><h3 style="border-left:5px solid ${r.farbe};padding-left:8px">${esc(r.name)}</h3><table><tbody>${rs.mass.l || rs.mass.b || rs.mass.h ? `<tr><td>Maße</td><td>${massText(rs.mass)}${flaeche(rs.mass) ? ` · Fläche ${zahl(flaeche(rs.mass), 1)} m²` : ""}</td></tr>` : ""}${Object.entries(rs.items).map(([k, q]) => `<tr><td>${esc(KAT[k].n)}</td><td>${zahl(q, q % 1 ? 1 : 0)} ${KAT[k].eh || "Stk"}</td></tr>`).join("")}${rs.frei.map((f) => `<tr><td>${esc(f.text)}</td><td>${f.menge}</td></tr>`).join("")}${rs.notiz.length ? `<tr><td>Notiz</td><td>${rs.notiz.map(esc).join("; ")}</td></tr>` : ""}</tbody></table>${imgs.length ? `<div class="fotos-d">${imgs.join("")}</div>` : ""}</div>`); }
      body = `${kopf}<h1>Aufmaß / Besichtigung</h1><p>Besichtigung am ${dDE(p.datum)} – erfasste Räume und Wünsche:</p>${rz.join("")}${p.notiz ? `<p><b>Hinweise:</b> ${esc(p.notiz)}</p>` : ""}<p class="klein">Grundlage für Ihr Angebot. Bitte prüfen Sie, ob alles vollständig ist.</p>`;
    }
    $("#druck").innerHTML = `<div class="dk">${body}</div>`;
    await Promise.all($$("#druck img").map((i) => (i.complete ? 1 : new Promise((r) => { i.onload = i.onerror = r; }))));
    setTimeout(() => window.print(), 200);
  }

  // ---------- Vor dem Arbeiten: Freischalten ----------
  const SICHER = [
    ["🔎", "Stromkreis gefunden", "Radio, Lampe oder Steckdosentester einstecken, LS ausschalten – geht es aus? Oder mit dem Stromkreisfinder. <b>Der Beschriftung im Verteiler nicht trauen.</b>"],
    ["🔒", "Ausgeschaltet und gesperrt", "LS aus und <b>Sicherungssperre mit Schloss</b> drauf. Bei Herd/Drehstrom: alle 3 LS."],
    ["🪧", "Schild hängt – Kunde weiß Bescheid", "„Nicht einschalten – es wird gearbeitet“. Dem Kunden sagen, dass er nichts einschaltet."],
    ["✅", "Prüfer vorher getestet", "Zweipoliger Spannungsprüfer (Duspol) an einer Steckdose, die <b>sicher Spannung hat</b>. Kein Phasenprüfer-Schraubendreher."],
    ["📏", "Alle Adern in der Dose gemessen", "<b>L–N, L–PE, N–PE</b> – an jeder Ader in der Dose, nicht nur an der Steckdose. Durchgeschleifte Leitungen und fremde Stromkreise!"],
    ["🔁", "Prüfer nachher nochmal getestet", "Wieder an der bekannten Steckdose. Nur so weißt du, dass der Prüfer die ganze Zeit funktioniert hat."],
    ["🛡", "Nachbarteile abgedeckt", "Steht in der Nähe noch etwas unter Spannung? Abdecken oder mit freischalten."],
  ];
  const SICHER_FALLEN = ["<b>Altbau / Nullung (TN-C):</b> Der N oder PEN kann Spannung haben, obwohl der LS aus ist – N nie ohne Messen auftrennen.",
    "<b>Zweiter Verteiler</b> (Keller, Garage, Unterverteiler) – Stromkreis kommt von woanders.",
    "<b>PV-Anlage, Batteriespeicher, USV, Notstrom</b> – Spannung von der anderen Seite.",
    "<b>Der FI schützt nicht immer:</b> L und N gleichzeitig angefasst = kein Auslösen.",
    "<b>Wechselschaltung:</b> Korrespondierende Drähte können je nach Schalterstellung Spannung haben."];
  const SICHER_KARTEN = [
    ["Woran erkennst du sicher den richtigen Stromkreis?", "Verbraucher (Radio, Lampe, Tester) einstecken und den LS ausschalten – oder Stromkreisfinder. Die Beschriftung im Verteiler ist oft falsch, besonders im Altbau.", "DIN VDE 0105-100 – Freischalten"],
    ["Wie lauten die 5 Sicherheitsregeln?", "1. Freischalten. 2. Gegen Wiedereinschalten sichern. 3. Spannungsfreiheit allpolig feststellen. 4. Erden und kurzschließen. 5. Benachbarte, unter Spannung stehende Teile abdecken oder abschranken.", "DIN VDE 0105-100"],
    ["Womit sicherst du einen LS gegen Wiedereinschalten?", "Sicherungssperre (Clip mit Schloss) + Warnschild „Nicht einschalten“ + Kunde informieren. Nur ausschalten reicht nicht.", "DIN VDE 0105-100"],
    ["Warum testest du den Spannungsprüfer VOR und NACH dem Messen?", "Vorher: Funktioniert er? Nachher: Hat er die ganze Zeit funktioniert? Ein kaputter Prüfer zeigt „keine Spannung“ – das ist lebensgefährlich.", "DIN EN 61243-3 (zweipolige Spannungsprüfer)"],
    ["Darf man mit dem Phasenprüfer-Schraubendreher Spannungsfreiheit feststellen?", "Nein. Nur mit einem zweipoligen Spannungsprüfer. Der Phasenprüfer zeigt je nach Schuhwerk und Boden nichts an.", "DIN EN 61243-3"],
    ["Welche Leiter misst du in der Dose?", "Jede Ader: L–N, L–PE, N–PE. Auch fremde, durchgeschleifte Leitungen in derselben Dose.", "DIN VDE 0105-100"],
    ["Warum ist der N im Altbau gefährlich?", "Bei Nullung oder gemeinsamem N mehrerer Stromkreise kann der N Spannung führen, obwohl dein LS aus ist. N nie ohne Messen auftrennen.", "DIN VDE 0100-410"],
    ["Was machst du, wenn du unsicher bist, welcher Stromkreis es ist?", "Großzügig abschalten: ganze FI-Gruppe oder Hauptschalter. Kurz unbequem – aber du gehst sicher nach Hause.", ""],
    ["Woher kann trotz ausgeschaltetem LS Spannung kommen?", "Zweiter Verteiler, falsch beschriftete Sicherung, gemeinsamer N, PV-Anlage, Batteriespeicher, USV/Notstrom, Drehstrom mit mehreren LS.", ""],
  ];
  async function sicherSeite(el) {
    const ok = new Set();
    const zeig = () => {
      const fertig = ok.size === SICHER.length;
      el.innerHTML = `<a href="#home">‹ Start</a><h1>⚡ Vor dem Arbeiten</h1><p class="muted">Jedes Mal – auch bei „nur schnell eine Steckdose“. Tippe jeden Punkt an, wenn er erledigt ist.</p>
        <div class="fortschritt"><i style="width:${Math.round((ok.size / SICHER.length) * 100)}%"></i></div>
        <div class="sk-liste">${SICHER.map(([ic, t, info], i) => `<button class="sk-punkt ${ok.has(i) ? "ok" : ""}" data-i="${i}"><span class="sk-box">${ok.has(i) ? "✓" : i + 1}</span><span><b>${ic} ${t}</b><small>${info}</small></span></button>`).join("")}</div>
        ${fertig ? `<div class="sk-fertig">✅ Alles erledigt – <b>jetzt</b> darfst du arbeiten.<br><small>Kein Hudeln. Bei Zweifel: lieber nochmal messen.</small></div>` : `<div class="sk-stopp">✋ Noch ${SICHER.length - ok.size} offen – <b>Hände weg</b> von den Drähten.</div>`}
        <div class="card"><h3>⚠️ Fallen – hier sterben auch Erfahrene</h3><ul>${SICHER_FALLEN.map((x) => `<li>${x}</li>`).join("")}</ul>
        <div class="naechst" style="font-size:14px">💡 <span><b>Unsicher?</b> Dann die ganze FI-Gruppe oder den Hauptschalter ausschalten. Kein Profi lacht über jemanden, der zu viel abgeschaltet hat.</span></div></div>
        <div class="card"><h3>🧰 Immer dabei</h3><ul><li>Zweipoliger Spannungsprüfer (Duspol o. ä.)</li><li>2–3 Sicherungssperren + Schloss</li><li>Schild „Nicht einschalten“</li><li>Stromkreisfinder</li><li>VDE-Werkzeug – nur als Reserve, kein Ersatz fürs Freischalten</li></ul>
        <p class="muted" style="font-size:13px">Pluspunkt beim Kunden: falsche Beschriftung im Verteiler gleich korrigieren.</p></div>
        <div class="row" style="gap:10px;margin-bottom:30px"><button class="btn grow" data-a="neu">↻ Neu starten</button><a class="btn grow" href="#lernen/sicher">📚 Lernkarten</a></div>`;
      $$(".sk-punkt", el).forEach((b) => (b.onclick = () => { const i = +b.dataset.i; ok.has(i) ? ok.delete(i) : ok.add(i); const y = window.scrollY; zeig(); window.scrollTo(0, y); if (ok.size === SICHER.length) toast("✅ Sicher freigeschaltet"); }));
      $('[data-a="neu"]', el).onclick = () => { ok.clear(); zeig(); window.scrollTo(0, 0); };
    };
    zeig();
  }

  // ---------- Lernen ----------
  const L = D.lern; const YT = (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
  const STAT_KEY = "slm-lern";
  const stat = () => JSON.parse(localStorage.getItem(STAT_KEY) || "{}");
  function lernKarten() {
    const kap = {}; Object.entries(L.kap).forEach(([k, t]) => (kap[k] = { t, karten: [] }));
    L.karten.forEach((k) => { const m = L.meta[k.t] || { k: 9 }; (kap[m.k] = kap[m.k] || { t: L.kap[9], karten: [] }).karten.push({ f: k.t, a: k.a, m }); });
    kap.sicher = { t: "⚡ Freischalten in der Praxis", karten: SICHER_KARTEN.map(([f, a, n]) => ({ f, a, m: { n } })) };
    kap.smart = { t: "🏡 Smart Home & Netzwerk", karten: L.smart.map((k) => ({ f: k.t, a: k.a, m: k })) };
    kap.kunde = { t: "🙅 Was Kunden wollen – was du sagst", karten: L.darfNicht.map(([f, a]) => ({ f, a, m: {} })) };
    kap.spick = { t: "⚡ Spickzettel Normen", karten: L.spick.flatMap((g) => g.e.map(([f, a, n]) => ({ f, a, m: { n, v: f.replace(/[„“?]/g, "") } }))) };
    Object.values(kap).forEach((g) => g.karten.forEach((c) => (c.id = c.f)));
    return Object.fromEntries(Object.entries(kap).filter(([, g]) => g.karten.length));
  }
  async function lernen(el, arg) {
    const kap = lernKarten(), s = stat();
    if (!arg) {
      const alle = Object.values(kap).flatMap((g) => g.karten); const gew = alle.filter((c) => s[c.id] === "ok").length;
      el.innerHTML = `<h1>📚 Lernen</h1><p class="muted">Erst die Frage lesen und selbst überlegen – dann „Antwort zeigen“. Mit Skizze, Norm, Buchseite und Video-Link.</p>
        <div class="card"><b>${gew} von ${alle.length} Karten gewusst</b><div class="fortschritt"><i style="width:${Math.round((gew / alle.length) * 100)}%"></i></div>
        <div class="row" style="margin-top:10px"><a class="btn volt grow" href="#lernen/mix">🎲 Quiz: Schwächen zuerst</a></div></div>
        <div class="kap-liste">${Object.entries(kap).map(([k, g]) => { const n = g.karten.filter((c) => s[c.id] === "ok").length; return `<a href="#lernen/${k}"><span>${esc(g.t)}</span><span class="badge ${n === g.karten.length ? "ok" : ""}">${n}/${g.karten.length}</span></a>`; }).join("")}
        <a href="#sicher"><span>⚡ Checkliste: Vor dem Arbeiten (Freischalten)</span><span class="badge">abhaken</span></a><a href="#lernen/buch"><span>📖 Dein DIN-Handbuch – Leseplan</span><span class="badge">Seiten</span></a><a href="#lernen/anklemmen"><span>🔌 Schaltungen anklemmen (Aus/Wechsel/Kreuz)</span><span class="badge">Skizzen</span></a></div>`;
      return;
    }
    if (arg === "anklemmen") {
      el.innerHTML = `<a href="#lernen">‹ Lernen</a><h1>🔌 Schaltungen anklemmen</h1><p class="muted">Vorher freischalten (5 Sicherheitsregeln). Klemmen-Aufdruck am Einsatz gilt (L/P, 1/2, ↑↓).</p>${SCHALT_INFO}${["aus", "wechsel", "kreuz"].map((k) => `<div class="card ak-karte">${anklemmSvg(k)}</div>`).join("")}
        <div class="card"><h3>Merksätze</h3><ul><li>Der Schalter unterbricht immer <b>L</b>, nie N.</li><li><b>Wechsel:</b> L rein an Hauptklemme Schalter 1 – Hauptklemme Schalter 2 zur Leuchte – dazwischen 2 Korrespondierende.</li><li><b>Kreuz:</b> immer zwischen zwei Wechselschaltern; rein 1/2, raus 3/4.</li><li>Ab 4 Schaltstellen meist <b>Taster + Stromstoßschalter</b> (einfacher zu verdrahten).</li><li>Korrespondierende Adern beidseitig gleich farbig/beschriftet – spart Fehlersuche.</li></ul>
        <p>▶ <a href="${YT("Wechselschaltung anschließen")}" target="_blank" rel="noopener">Video: Wechselschaltung anschließen</a><br>▶ <a href="${YT("Kreuzschaltung anschließen")}" target="_blank" rel="noopener">Video: Kreuzschaltung anschließen</a></p></div>`;
      return;
    }
    if (arg === "buch") {
      const zeilen = (p) => L.buch.flatMap((g) => g.e).filter((e) => e.p === p).filter((e, i, a) => a.findIndex((x) => x.n === e.n) === i);
      el.innerHTML = `<a href="#lernen">‹ Lernen</a><h1>📖 Leseplan DIN-Handbuch</h1>${[1, 2].map((p) => `<div class="card"><h3>${p === 1 ? "Zuerst lesen" : "Danach"}</h3><ul class="liste">${zeilen(p).map((e) => `<li style="padding:10px 0"><b>S. ${e.s}</b> · ${esc(e.n)} – ${esc(e.t)}<br><small class="muted">${esc(e.w || "")}</small></li>`).join("")}</ul></div>`).join("")}`;
      return;
    }
    let karten = arg === "mix" ? Object.values(kap).flatMap((g) => g.karten).sort((a, b) => (s[a.id] === "ok") - (s[b.id] === "ok") || Math.random() - 0.5) : (kap[arg] || {}).karten;
    if (!karten) { location.hash = "lernen"; return; }
    let i = 0, offen = false;
    const zeig = () => {
      const c = karten[i]; const m = c.m || {}; const bild = m.img && L.bilder[m.img];
      el.innerHTML = `<a href="#lernen">‹ Lernen</a> <span class="muted">· ${arg === "mix" ? "Quiz" : esc(kap[arg].t)} · Karte ${i + 1} von ${karten.length}</span>
        <div class="card lk"><div class="frage">${esc(c.f)}</div>
        ${offen ? `<div class="antwort">${esc(c.a)}</div>${bild ? `<div class="bild">${bild}</div>` : ""}<div class="quelle">${m.n ? `📜 <b>Norm:</b> ${esc(m.n)}<br>` : ""}${m.s ? `📖 <b>Dein Buch:</b> DIN-Normen-Handbuch S. ${m.s}<br>` : ""}${m.v ? `▶ <a href="${YT(m.v)}" target="_blank" rel="noopener">Video: „${esc(m.v)}“</a><br>` : ""}${m.v2 ? `▶ <a href="${YT(m.v2)}" target="_blank" rel="noopener">Video: „${esc(m.v2)}“</a><br>` : ""}${m.l ? `🔗 <a href="${m.l[1]}" target="_blank" rel="noopener">${esc(m.l[0])}</a>` : ""}</div>` : `<p class="muted" style="margin-top:auto">Erst überlegen …</p>`}</div>`;
      document.body.insertAdjacentHTML("beforeend", `<div class="unten">${offen ? `<button class="btn" data-a="nochmal">↻ Nochmal</button><button class="btn ok" data-a="gewusst">✔ Gewusst</button>` : `<button class="btn" data-a="zurueck" ${i ? "" : "disabled"}>‹</button><button class="btn volt" data-a="zeigen">Antwort zeigen</button>`}</div>`);
      const weiter = (v) => { const st2 = stat(); st2[c.id] = v; localStorage.setItem(STAT_KEY, JSON.stringify(st2)); $$(".unten").forEach((x) => x.remove()); if (i < karten.length - 1) { i++; offen = false; zeig(); window.scrollTo(0, 0); } else { toast("🎉 Kapitel fertig!"); location.hash = "lernen"; } };
      const b = (a) => $(`.unten [data-a="${a}"]`);
      if (b("zeigen")) b("zeigen").onclick = () => { $$(".unten").forEach((x) => x.remove()); offen = true; zeig(); };
      if (b("zurueck")) b("zurueck").onclick = () => { $$(".unten").forEach((x) => x.remove()); i = Math.max(0, i - 1); zeig(); };
      if (b("gewusst")) b("gewusst").onclick = () => weiter("ok");
      if (b("nochmal")) b("nochmal").onclick = () => weiter("nochmal");
    };
    zeig();
  }

  // ---------- Anleitung (Schritt für Schritt) ----------
  const SLIDES = [
    ["Willkommen", "So funktioniert Slater Mobil", `<p>Mit der App nimmst du beim Kunden <b>Raum für Raum</b> alles auf: Maße, Steckdosen, Licht, Fotos – am liebsten <b>per Sprache</b>. Danach schickst du alles mit einem Knopf ins Büro an den Mac. Dort wird daraus das Angebot.</p><p>Die App führt dich: Oben siehst du immer <b>5 Schritte</b>. Der gelbe Kasten ist dran, und darunter steht, was du als Nächstes tun sollst.</p><div class="mock"><b>1 Kunde · 2 Raum · 3 Sprechen & Fotos · 4 Prüfen · 5 Ans Büro</b></div>`],
    ["Einmalig", "Vorbereiten (5 Minuten)", `<ol><li>iPad/iPhone: <b>Einstellungen → Allgemein → Tastatur → Diktierfunktion: EIN</b>. Dann hat die Tastatur ein 🎤.</li><li><b>Ton an</b> (Seitenschalter), damit die App dir antworten kann.</li><li>Am Mac legst du Kunden wie immer an. Die Büro-App legt die Kundenliste automatisch in <b>iCloud Drive → Elektro Slater → Mobil</b>.</li><li>Hier in der App auf der Startseite: <b>„🔄 Kunden aus dem Büro laden“</b> → diese Datei wählen. Am besten jeden Morgen kurz.</li></ol>`],
    ["Schritt 1", "Kunde wählen", `<ol><li>Startseite → <b>„📐 Neues Aufmaß“</b>.</li><li>Namen tippen oder sprechen, z. B. „Müller“.</li><li>Darunter erscheint der Kunde aus dem Büro mit Adresse → <b>antippen</b>. Fertig, er ist verknüpft (grünes „✓ aus dem Büro“).</li><li>Neuer Kunde? <b>„+ Neuer Kunde“</b> – der Mac legt ihn später an.</li></ol><p class="muted">Tipp: Du kannst auch im Sprechfeld sagen „Kunde Müller“ – die App fragt: „Meinst du Herrn Müller, Hauptstraße 5?“</p>`],
    ["Schritt 2 – ganz wichtig", "Immer ZUERST den Raum", `<p>Bevor du in einem Raum etwas sagst oder fotografierst: <b>Raum antippen</b>.</p><ol><li>Tippe auf <b>„+ Raum“</b> → z. B. <b>Wohnzimmer</b>.</li><li>Oben steht jetzt groß und farbig <b>📍 WOHNZIMMER</b>.</li><li>Alles, was du jetzt sagst oder fotografierst, kommt ins Wohnzimmer.</li></ol><p>Noch schneller: Fang den Satz mit dem Raum an – „<b>Kinderzimmer</b>, 3 Steckdosen“. Dann wechselt die App von selbst.</p>`],
    ["Schritt 3", "Sprechen", `<ol><li>Tippe ins Feld <b>„🎤 Sprechen“</b>.</li><li>Tippe auf <b>🎤 unten auf der Tastatur</b> und sprich.</li><li>Fertig? Auf <b>„✔ Übernehmen“</b>.</li></ol><p>Beispiele, die die App versteht:</p><div class="bsp">„Länge 4,20, Breite 3,80, Höhe 2,50“</div><div class="bsp">„4 mal 3,80, Raumhöhe 2,45“</div><div class="bsp">„5 Steckdosen, 2 Doppelsteckdosen, 1 Wechselschaltung, 3 Lichtauslässe“</div><div class="bsp">„2 Netzwerkdosen, Rauchmelder, 4 Rollläden“</div><div class="bsp">„Kinderzimmer, 3 Steckdosen, 1 Schalter“</div><p>Die App <b>antwortet dir</b>: „Wohnzimmer: 5 Steckdosen gespeichert.“ Was sie nicht kennt, speichert sie als Notiz.</p>`],
    ["Schritt 3", "Fotos", `<ol><li>Unten <b>„📷 Foto“</b> tippen → Foto machen → <b>„Foto verwenden“</b>.</li><li>Das Foto landet im Raum, der oben farbig steht.</li></ol><p>Gute Fotos: Zählerschrank (mit Typenschild), Unterverteiler offen, Wand mit gewünschten Dosen, Leitungswege, Besonderheiten.</p>`],
    ["Wand-Skizze", "Wo kommt was hin? 📐", `<ol><li>Unten <b>„📐 Wand“</b> tippen.</li><li>Mit dem Laser messen und sprechen: <div class="bsp">„Breite 4,20 Höhe 2,50, Tür 30 von links 90 breit, Fenster 2,10 von links 1,20 breit Brüstung 90“</div> → <b>Übernehmen</b> → <b>Wand zeichnen</b>.</li><li>Die App zeichnet die Wand maßstabsgetreu: grau, Boden braun, Tür weiß, Fenster blau.</li><li>Unten Gruppe wählen (Steckdosen, Schalter, Licht, Daten & TV …) → Symbol antippen → auf die Wand tippen → mit Finger oder Apple Pencil hinschieben.</li><li>Symbol antippen: <b>Höhe</b> (30 / 105 / 115 cm …), Abstand von links wird angezeigt.</li><li><b>🧭 Zonen</b> zeigt die Installationszonen (DIN 18015-3), im Bad die Schutzbereiche – mit Warnung.</li></ol>`],
    ["Licht & Schalter", "Wechselschaltung planen 💡", `<ol><li>Lampe antippen → <b>Licht A</b>.</li><li>Jeden Schalter, der diese Lampe schalten soll, antippen → ebenfalls <b>Licht A</b> (auch an anderen Wänden).</li><li>Die App sagt dir: 1 Schalter = Ausschaltung, 2 = <b>Wechselschaltung</b>, 3 = Kreuzschaltung.</li><li><b>🔌 Anklemmplan</b> zeigt dir, welche Ader auf welche Klemme kommt.</li></ol><p>Auch auf Fotos kannst du Symbole einzeichnen: Foto antippen → <b>✏️ Einzeichnen</b>. Mit <b>📏 Wand vermessen</b> werden daraus cm-Angaben.</p>`],
    ["Korrigieren", "Versprochen? Falsches Foto?", `<ul><li><b>✕ Neu anfangen</b> leert das Sprechfeld.</li><li><b>↶ Letzte Eingabe rückgängig</b> nimmt die letzte übernommene Ansage zurück.</li><li>Jedes Foto hat oben rechts ein <b>✕</b> zum Löschen (mit Sicherheitsfrage).</li></ul>`],
    ["Sicherheit", "Raum vergessen? Kein Problem", `<p>Die App passt auf:</p><ul><li>Sie <b>sagt dir nach jeder Ansage</b>, in welchem Raum sie speichert.</li><li>Hat der Raum schon Maße oder Steckdosen, <b>fragt sie</b>: „⚠️ Bist du noch im Wohnzimmer?“ → <b>„Nein – neuer Raum“</b>.</li><li>Trotzdem falsch? Im <b>Verlauf</b> den Eintrag oder das Foto antippen → <b>„In anderen Raum verschieben“</b>.</li></ul>`],
    ["Schritt 4 + 5", "Prüfen und ans Büro senden", `<ol><li>Unten <b>„✅ Rundgang prüfen“</b>: Du siehst alle Räume, Fehlendes ist rot (z. B. „keine Höhe“).</li><li>Optional fürs Gespräch: <b>Aufmaß-Bericht</b> oder <b>Schnell-Angebot</b> als PDF zeigen oder mailen.</li><li><b>„📤 An Büro senden“</b> → <b>„In Dateien sichern“</b> → <b>iCloud Drive → Elektro Slater → Mobil → Eingang</b> → <b>Sichern</b>. Das iPad merkt sich den Ordner.</li><li>Am Mac erscheint es unter <b>„Aufnahme vor Ort“</b> beim richtigen Kunden. Dort: Material, Rexel, Angebot.</li></ol>`],
    ["Profi-Auftritt", "Beim Kunden", `<ul><li>Sag am Anfang: <b>„Ich nehme kurz alles auf – Raum für Raum. Das Angebot bekommen Sie bis …“</b></li><li>Sprich ruhig und deutlich. Geht auch leise mit Kopfhörer-Mikrofon.</li><li>Am Ende den <b>Aufmaß-Bericht</b> zeigen: „Habe ich alles?“ – das wirkt sehr professionell.</li><li>Nach dem Termin: <b>sofort senden</b>, solange du alles im Kopf hast.</li></ul>`],
  ];
  function hilfe(el) {
    let i = 0;
    const zeig = () => {
      const [nr, t, h] = SLIDES[i];
      el.innerHTML = `<div class="card slide"><span class="nr">${esc(nr)} · ${i + 1}/${SLIDES.length}</span><h1>${esc(t)}</h1>${h}</div><div class="punkte">${SLIDES.map((_, j) => `<i class="${j === i ? "on" : ""}"></i>`).join("")}</div>`;
      $$(".unten").forEach((x) => x.remove());
      document.body.insertAdjacentHTML("beforeend", `<div class="unten"><button class="btn" data-a="z" ${i ? "" : "disabled"}>‹ Zurück</button><button class="btn volt" data-a="w">${i < SLIDES.length - 1 ? "Weiter ›" : "✔ Verstanden – los geht's"}</button></div>`);
      $('.unten [data-a="z"]').onclick = () => { i--; zeig(); window.scrollTo(0, 0); };
      $('.unten [data-a="w"]').onclick = () => { if (i < SLIDES.length - 1) { i++; zeig(); window.scrollTo(0, 0); } else { const e = einst(); e.gesehen = true; einstSpeichern(e); location.hash = "home"; } };
    };
    zeig();
  }

  function einstSeite(el) {
    const e = einst();
    const pb = preiseBuero(), kb = kundenBuero();
    el.innerHTML = `<h1>⚙️ Einstellungen</h1><p class="muted" style="margin-top:-6px">App-Version <b>38</b> (26.12.2026) – steht hier eine kleinere Zahl: App ganz schließen und neu öffnen.</p><div class="card"><h3>💶 Preise fürs Schnell-Angebot</h3><p class="muted">${pb ? `Aus deinem Büro, Stand ${dDE(kb.stand)} · Anfahrt ${eur(pb.anfahrt)} · ${pb.kleinunternehmer ? "Kleinunternehmer (keine USt)" : "mit 19 % USt"}.` : "Noch keine Preise auf diesem Gerät."} Preise änderst du am Mac (Einstellungen → Preise). Sie kommen mit „🔄 Kunden aus dem Büro laden“ – privat über deine iCloud, nicht übers Internet.</p></div>
      <div class="card"><h3>🔒 PIN</h3><p class="muted">Die App fragt beim Öffnen und nach ${SPERR_MIN} Minuten Pause nach deiner PIN.</p><button class="btn" data-a="pinneu">PIN ändern</button></div>
      <div class="card"><label class="row"><input type="checkbox" data-e="sprache"> App sagt nach jeder Ansage, was sie gespeichert hat</label></div>
      <div class="card"><h3>Gut zu wissen</h3><p class="muted">Alle Aufmaße und Fotos bleiben nur auf diesem Gerät, bis du sie ans Büro sendest. Die App funktioniert ohne Internet. Speicher: <span class="spe">…</span></p></div>`;
    $$("[data-e]", el).forEach((i) => { const k = i.dataset.e; if (i.type === "checkbox") i.checked = !!e[k]; else i.value = String(e[k]).replace(".", ","); i.onchange = () => { const x = einst(); x[k] = i.type === "checkbox" ? i.checked : parseFloat(i.value.replace(",", ".")) || 0; einstSpeichern(x); toast("Gespeichert"); }; });
    $('[data-a="pinneu"]', el).onclick = async () => { localStorage.removeItem(PIN_KEY); await sperre(); };
    if (navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then((s) => { $(".spe", el).textContent = `${Math.round(s.usage / 1e6)} MB belegt`; });
  }

  // ---------- PIN-Sperre (schützt die App, falls iPad/iPhone in falsche Hände gerät) ----------
  const PIN_KEY = "slm-pin", SPERR_MIN = 5;
  async function pinHash(pin, salt) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + ":" + pin)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); }
  let gesperrt = false;
  function sperre() {
    if (gesperrt) return Promise.resolve(); gesperrt = true;
    return new Promise((fertig) => {
      const gesp = JSON.parse(localStorage.getItem(PIN_KEY) || "null");
      let modus = gesp ? "pruefen" : "neu", erst = "", ein = "", fehl = 0, wartenBis = 0;
      const d = document.createElement("div"); d.className = "sperre"; document.body.appendChild(d); document.body.classList.add("gesperrt");
      const titel = () => (modus === "pruefen" ? "PIN eingeben" : modus === "neu" ? "Lege deine PIN fest" : "PIN noch einmal");
      const zeig = (msg = "", fehler = false) => {
        d.innerHTML = `<div class="sp-box"><img src="img/logo-slater.png" alt=""><h2>🔒 ${titel()}</h2><p class="${fehler ? "sp-fehler" : "muted"}">${msg || (modus === "neu" ? "4 Ziffern, die nur du kennst. Du brauchst sie bei jedem Öffnen." : modus === "wieder" ? "Zur Sicherheit bitte wiederholen." : "&nbsp;")}</p>
          <div class="pin-punkte">${[0, 1, 2, 3].map((i) => `<i class="${i < ein.length ? "on" : ""}"></i>`).join("")}</div>
          <div class="pin-tasten">${["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map((k) => (k ? `<button data-k="${k}">${k}</button>` : "<span></span>")).join("")}</div>
          ${modus === "pruefen" ? `<button class="sp-link" data-a="vergessen">PIN vergessen?</button>` : ""}</div>`;
        $$("[data-k]", d).forEach((b) => (b.onclick = () => taste(b.dataset.k)));
        const v = $('[data-a="vergessen"]', d); if (v) v.onclick = vergessen;
      };
      const auf = () => { d.remove(); document.body.classList.remove("gesperrt"); document.removeEventListener("keydown", tast); gesperrt = false; fertig(); };
      async function taste(k) {
        if (Date.now() < wartenBis) return zeig(`Bitte ${Math.ceil((wartenBis - Date.now()) / 1000)} Sekunden warten.`, true);
        if (k === "⌫") ein = ein.slice(0, -1); else if (ein.length < 4) ein += k;
        zeig(); if (ein.length < 4) return;
        const pin = ein; ein = "";
        if (modus === "neu") { erst = pin; modus = "wieder"; return zeig(); }
        if (modus === "wieder") {
          if (pin !== erst) { modus = "neu"; return zeig("Die beiden PINs waren verschieden – bitte neu festlegen.", true); }
          const salt = uid(); localStorage.setItem(PIN_KEY, JSON.stringify({ salt, h: await pinHash(pin, salt) })); toast("🔒 PIN gespeichert"); return auf();
        }
        const g = JSON.parse(localStorage.getItem(PIN_KEY) || "null");
        if (g && (await pinHash(pin, g.salt)) === g.h) return auf();
        fehl++; if (fehl >= 5) wartenBis = Date.now() + 30000 * Math.pow(2, fehl - 5);
        if (navigator.vibrate) navigator.vibrate(200);
        zeig(fehl >= 5 ? "Falsch. Zu viele Versuche – kurz warten." : `Falsche PIN (${fehl}. Versuch).`, true);
      }
      const tast = (e) => { if (/^\d$/.test(e.key)) taste(e.key); else if (e.key === "Backspace") taste("⌫"); };
      document.addEventListener("keydown", tast);
      async function vergessen() {
        const v = await frage("PIN vergessen?", "Aus Sicherheitsgründen kann man die PIN nicht anzeigen. Du kannst die App auf diesem Gerät <b>zurücksetzen</b>: Dann werden alle Aufmaße, Fotos und die Kundenliste auf diesem Gerät gelöscht (was schon im Büro ist, bleibt dort). Danach legst du eine neue PIN fest.", [["los", "Gerät zurücksetzen", "danger"], ["", "Abbrechen"]]);
        if (v !== "los") return;
        if ((await frage("Wirklich alles auf diesem Gerät löschen?", "Noch nicht gesendete Aufmaße sind dann weg.", [["ja", "Ja, alles löschen", "danger"], ["", "Abbrechen"]])) !== "ja") return;
        try { db && db.close(); } catch (e) { /* egal */ }
        await new Promise((r) => { const q = indexedDB.deleteDatabase("slater-mobil"); q.onsuccess = q.onerror = q.onblocked = r; });
        [PIN_KEY, K_KEY, E_KEY].forEach((k) => localStorage.removeItem(k)); location.hash = "home"; location.reload();
      }
      zeig();
    });
  }
  let wegSeit = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") wegSeit = Date.now();
    else if (wegSeit && Date.now() - wegSeit > SPERR_MIN * 60000) sperre();
  });

  // ---------- Start ----------
  window.addEventListener("hashchange", route);
  dbOpen().then(sperre).then(() => { try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { /* egal */ } route(); });
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    const hatteSW = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register("sw.js").then((r) => r.update()).catch(() => {});
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (hatteSW && !window.__neuGeladen) { window.__neuGeladen = true; location.reload(); } });
  }
  window.__mobil = { verstehe }; // zum Testen
})();
