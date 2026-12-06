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
  const dbOpen = () => new Promise((res, rej) => { const r = indexedDB.open("slater-mobil", 1); r.onupgradeneeded = () => { r.result.createObjectStore("projekte", { keyPath: "id" }); r.result.createObjectStore("fotos", { keyPath: "id" }); }; r.onsuccess = () => { db = r.result; res(); }; r.onerror = () => rej(r.error); });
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
    const r = { mass: {}, items: {}, frei: [], notiz: [], fotos: [], n: 0 };
    for (const e of p.eintraege) {
      if (e.raumId !== raumId) continue; r.n++;
      const d = e.d || {};
      Object.assign(r.mass, d.mass || {});
      for (const [k, q] of Object.entries(d.items || {})) { r.items[k] = (r.items[k] || 0) + q; if (r.items[k] <= 0) delete r.items[k]; }
      (d.frei || []).forEach((f) => { const x = r.frei.find((y) => y.text === f.text); if (x) x.menge += f.menge; else r.frei.push({ ...f }); });
      (d.notiz || []).forEach((t) => r.notiz.push(t));
      if (e.fotoId) r.fotos.push(e.fotoId);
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
    t = t.toLowerCase().replace(/(\d)\s*komma\s*(\d)/g, "$1,$2").replace(/(\d)\.(\d)/g, "$1,$2");
    t = t.replace(new RegExp(B.slice(0, -1) + ")(" + Object.keys(ZAHLW).sort((a, b) => b.length - a.length).join("|") + ")" + E, "g"), (m, w) => m.slice(0, m.length - w.length) + ZAHLW[w]);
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
    const v = { home, projekt: projektSeite, pruefen: pruefSeite, lernen, hilfe, einst: einstSeite }[name] || home;
    await v(main, arg ? decodeURIComponent(arg) : undefined);
  }

  // ---------- Start ----------
  async function home(el) {
    const liste = (await DB.alle()).sort((a, b) => b.geaendert.localeCompare(a.geaendert));
    const kb = kundenBuero();
    el.innerHTML = `<h1>Guten Tag 👋</h1><p class="muted">Aufmaß beim Kunden – Raum für Raum per Sprache, mit Fotos. Danach schickst du alles ans Büro.</p>
      <div class="kacheln"><a class="kachel volt" href="#" data-a="neu"><span>📐</span><b>Neues Aufmaß</b><small>Kunde wählen, los geht's</small></a>
      <a class="kachel" href="#lernen"><span>📚</span><b>Lernen</b><small>Karteikarten & Quiz</small></a></div>
      <div class="card"><h3>Meine Aufmaße</h3>${liste.length ? `<ul class="liste">${liste.map((p) => `<li><a href="#projekt/${p.id}"><div><b>${esc(p.kunde.name || "Ohne Namen")}</b><small>${dDE(p.datum)} · ${p.raeume.length} Räume · ${p.eintraege.length} Einträge</small></div>${p.gesendet ? '<span class="badge ok">✓ im Büro</span>' : '<span class="badge warn">noch nicht gesendet</span>'}</a></li>`).join("")}</ul>` : `<p class="muted">Noch keins. Tippe auf „Neues Aufmaß“.</p>`}</div>
      <div class="card"><h3>👥 Kunden aus dem Büro</h3><p class="muted">${kb.kunden.length ? `${kb.kunden.length} Kunden, Stand ${dDE(kb.stand)}.` : "Noch nicht geladen."} Die Liste legt die Büro-App am Mac automatisch in iCloud Drive → Elektro Slater → Mobil.</p>
        <label class="btn">🔄 Kunden aus dem Büro laden<input type="file" accept=".json,application/json" hidden data-a="kunden"></label></div>
      ${!einst().gesehen ? `<a class="btn volt big puls" href="#hilfe">❓ Zuerst: Kurze Anleitung (2 Min.)</a>` : `<a class="btn big" href="#hilfe">❓ Anleitung ansehen</a>`}`;
    $('[data-a="neu"]', el).onclick = async (e) => { e.preventDefault(); const p = await neuesProjekt(); if (p) location.hash = "projekt/" + p.id; };
    $('[data-a="kunden"]', el).onchange = (e) => kundenLaden(e.target.files[0]);
  }
  async function kundenLaden(file) {
    if (!file) return;
    try {
      const d = JSON.parse(await file.text()); if (d.format !== "slater-kunden-v1") throw new Error("Falsche Datei");
      localStorage.setItem(K_KEY, JSON.stringify({ stand: d.stand, kunden: d.kunden, preise: d.preise || null })); toast(`✓ ${d.kunden.length} Kunden${d.preise ? " + Preise" : ""} geladen`); route();
    } catch (e) { frage("Das ist nicht die Kundenliste", "Bitte die Datei „Kunden für iPad und iPhone.json“ aus iCloud Drive → Elektro Slater → Mobil wählen.", [["ok", "OK", "volt"]]); }
  }
  function kundenSuche(q) {
    q = q.toLowerCase().replace(/^(herr|frau|familie|firma)\s+/, "").trim(); if (q.length < 2) return [];
    const w = q.split(/\s+/);
    return kundenBuero().kunden.filter((k) => { const s = [k.firma, k.vorname, k.name, k.strasse, k.ort, k.nr].join(" ").toLowerCase(); return w.every((x) => s.includes(x)); }).slice(0, 6);
  }
  const kundeUebernehmen = (k) => ({ bueroId: k.id, nr: k.nr, name: kName(k), anrede: k.anrede || "", strasse: k.strasse || "", plz: k.plz || "", ort: k.ort || "", tel: k.tel || "", mail: k.mail || "", notiz: k.notiz || "" });
  async function neuesProjekt() {
    return dialog(`<p class="frage">Für welchen Kunden?</p><p class="muted">Namen tippen oder 🎤 auf der Tastatur und sprechen – Kunden aus dem Büro erscheinen darunter.</p>
      <input class="kq" placeholder="z. B. Müller" autocomplete="off"><div class="treffer" style="margin-top:8px"></div>
      <div class="btns"><button class="btn volt" data-x="neu">+ Neuer Kunde (nur Name)</button><button class="btn" data-v="">Abbrechen</button></div>`, (dl, zu) => {
      const inp = $(".kq", dl), tr = $(".treffer", dl);
      const zeig = () => { const t = kundenSuche(inp.value); tr.innerHTML = t.map((k, i) => `<button class="btn" style="width:100%;justify-content:flex-start;margin:4px 0" data-i="${i}">👤 <b>${esc(kName(k))}</b>&nbsp;<span class="muted">${esc([k.strasse, k.ort].filter(Boolean).join(", "))}</span></button>`).join("") || (inp.value.length > 1 && kundenBuero().kunden.length ? `<p class="muted">Kein Kunde aus dem Büro gefunden – dann „Neuer Kunde“.</p>` : "");
        $$("[data-i]", tr).forEach((b) => (b.onclick = async () => zu(await anlegen(kundeUebernehmen(t[+b.dataset.i]))))); };
      inp.oninput = zeig; setTimeout(() => inp.focus(), 200);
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
            <div class="row">${!APPLE_MOBIL && (window.webkitSpeechRecognition || window.SpeechRecognition) ? `<button class="btn mic" data-a="mic">🎤</button>` : ""}<button class="btn volt grow" data-a="ok">✔ Übernehmen</button></div></div>
          <div class="card"><h3>➕ Antippen statt sprechen</h3><div class="zaehler">${["sd1", "sd2", "sd3", "sch1", "schw", "auslass", "spot", "lan", "rauch", "herd"].map((k) => `<div class="zaehl ${rs.items[k] ? "an" : ""}"><span>${esc(KAT[k].n)}</span><span class="z"><button data-z="${k}" data-d="-1">−</button><b>${rs.items[k] || 0}</b><button data-z="${k}" data-d="1">+</button></span></div>`).join("")}</div></div>
        </div><div>
          <div class="card"><h3>📋 ${esc(raum.name)} – erfasst</h3>${rs.n ? `<div class="erfasst">${rs.mass.l ? `<div><span>Länge</span><b>${zahl(rs.mass.l)} m</b></div>` : ""}${rs.mass.b ? `<div><span>Breite</span><b>${zahl(rs.mass.b)} m</b></div>` : ""}${rs.mass.h ? `<div><span>Höhe</span><b>${zahl(rs.mass.h)} m</b></div>` : ""}
            ${Object.entries(rs.items).map(([k, q]) => `<div><span>${esc(KAT[k].n)}</span><b>${zahl(q, q % 1 ? 1 : 0)}${KAT[k].eh === "m" ? " m" : ""}</b></div>`).join("")}${rs.frei.map((f) => `<div><span>${esc(f.text)}</span><b>${f.menge}</b></div>`).join("")}</div>
            ${rs.notiz.length ? `<p class="muted">📝 ${rs.notiz.map(esc).join(" · ")}</p>` : ""}` : `<p class="muted">Noch nichts – sprich oder tippe links.</p>`}</div>
          <div class="card"><h3>📷 Fotos ${esc(raum.name)}</h3><div class="fotos">${rs.fotos.map((f) => `<img data-foto="${f}" alt="">`).join("")}</div>${rs.fotos.length ? "" : `<p class="muted">Unten auf „📷 Foto“ tippen.</p>`}</div>
          <div class="card"><h3>🕑 Verlauf <small class="muted">– antippen zum Verschieben/Löschen</small></h3><ul class="eintraege">${p.eintraege.filter((e) => e.raumId === raum.id).slice().reverse().map((e) => `<li data-e="${e.id}"><span class="zeit">${uhr(e.zeit)}</span>${e.fotoId ? `<img data-foto="${e.fotoId}" alt="">` : ""}<span class="was">${esc(e.text)}<small>${esc(deltaText(e.d || {}))}</small></span></li>`).join("")}</ul></div>
        </div></div>` : `<div class="card leer-raum"><p style="font-size:40px;margin:0">🚪</p><h2>Geh in den ersten Raum</h2><p class="muted">und tippe auf „+ Raum“. Alles, was du dann sagst oder fotografierst, gehört zu diesem Raum.</p><button class="btn volt big puls" data-a="raum">+ Ersten Raum wählen</button></div>`}
        <div class="card"><h3>📝 Allgemeine Notiz</h3><textarea class="pnotiz" rows="2" style="width:100%" placeholder="Zählerschrank, Netzform, Wünsche, Termin …">${esc(p.notiz)}</textarea></div>
        <div class="card"><button class="btn sm danger" data-a="del">Aufmaß löschen</button></div>`;
      $$(".unten").forEach((x) => x.remove());
      document.body.insertAdjacentHTML("beforeend", `<div class="unten">${raum ? `<label class="btn"><span>📷 Foto</span><input type="file" accept="image/*" capture="environment" hidden data-a="foto"></label>` : ""}<a class="btn ${sch.jetzt === 3 ? "volt puls" : ""}" href="#pruefen/${p.id}">✅ Rundgang prüfen</a></div>`);
      // Ereignisse
      $$("[data-r]", el).forEach((b) => (b.onclick = () => { aktRaum = b.dataset.r; speichern(); zeichne(); const r = p.raeume.find((x) => x.id === aktRaum); sag(r.name); }));
      $$('[data-a="raum"]', el).forEach((b) => (b.onclick = async () => { const r = await raumWaehlen(p); if (r) { aktRaum = r.id; await speichern(); zeichne(); sag(`Jetzt ${r.name}`); } }));
      $$("[data-s]", el).forEach((b) => (b.onclick = () => { const i = +b.dataset.s; if (i === 0) $('[data-a="kunde"]', el).click(); else if (i === 1) $('[data-a="raum"]', el).click(); else if (i === 2) { const t = $(".diktat", el); if (t) t.focus(); } else location.hash = "pruefen/" + p.id; }));
      $('[data-a="kunde"]', el).onclick = async () => { if (await kundeBearbeiten(p)) { await DB.put(p); zeichne(); } };
      $(".pnotiz", el).onchange = (e) => { p.notiz = e.target.value; DB.put(p); };
      $('[data-a="del"]', el).onclick = async () => { if ((await frage("Aufmaß wirklich löschen?", p.gesendet ? "Es ist schon im Büro angekommen." : "⚠️ Es wurde noch NICHT ans Büro gesendet!", [["ja", "Löschen", "danger"], ["", "Abbrechen"]])) === "ja") { for (const e of p.eintraege) if (e.fotoId) await DB.fotoDel(e.fotoId); await DB.del(p.id); location.hash = "home"; } };
      const fi = $('.unten [data-a="foto"]'); if (fi) fi.onchange = async (e) => {
        const dateien = [...e.target.files]; e.target.value = ""; if (!dateien.length) return;
        for (const file of dateien) { const blob = await verkleinern(file); const fid = uid(); await DB.fotoPut({ id: fid, projektId: p.id, blob }); p.eintraege.push({ id: uid(), zeit: Date.now(), raumId: aktRaum, text: "📷 Foto", fotoId: fid, d: {} }); }
        await speichern(); const r = p.raeume.find((x) => x.id === aktRaum); toast(`📷 ${dateien.length > 1 ? dateien.length + " Fotos" : "Foto"} → ${r.name}`); sag(`${dateien.length > 1 ? dateien.length + " Fotos" : "Foto"} ${r.name}`); zeichne();
      };
      if (!raum) return;
      const ta = $(".diktat", el);
      $('[data-a="ok"]', el).onclick = async () => { const mb2 = $('[data-a="mic"]', el); if (mb2 && mb2._sr) { try { mb2._sr.abort(); } catch (e) { /* egal */ } mb2._sr = null; mb2.classList.remove("an"); } ta.blur(); const t = ta.value.trim(); if (!t) { ta.focus(); return toast("Erst ins Feld tippen und sprechen 🎤"); } if (await verarbeiten(p, t)) { ta.value = ""; await speichern(); zeichne(); } };
      ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $('[data-a="ok"]', el).click(); } });
      const mb = $('[data-a="mic"]', el); if (mb) mb.onclick = () => hoeren(mb, ta, () => $('[data-a="ok"]', el).click());
      $$("[data-z]", el).forEach((b) => (b.onclick = async () => {
        const k = b.dataset.z, d = +b.dataset.d; if (d < 0 && !(raumStand(p, aktRaum).items[k] > 0)) return;
        p.eintraege.push({ id: uid(), zeit: Date.now(), raumId: aktRaum, text: `${d > 0 ? "＋" : "−"} ${KAT[k].n} (angetippt)`, d: { items: { [k]: d } } }); await speichern(); zeichne();
      }));
      $$("[data-e]", el).forEach((li) => (li.onclick = () => eintragMenue(p, li.dataset.e).then((x) => { if (x) { speichern(); zeichne(); } })));
      for (const img of $$("img[data-foto]", el)) { img.src = await fotoURL(img.dataset.foto); if (img.closest(".fotos")) img.onclick = () => { const e = p.eintraege.find((x) => x.fotoId === img.dataset.foto); eintragMenue(p, e.id).then((x) => { if (x) { speichern(); zeichne(); } }); }; }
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
    const v = await dialog(`<p class="frage">${uhr(e.zeit)} · ${esc(raum ? raum.name : "")}</p>${e.fotoId ? `<img class="bigimg" data-gross>` : `<p>„${esc(e.text)}“</p><p class="muted">${esc(deltaText(e.d || {}))}</p>`}
      <div class="btns"><button class="btn volt" data-v="schieb">↪︎ In anderen Raum verschieben</button><button class="btn danger" data-v="del">🗑 Löschen</button><button class="btn" data-v="">Schließen</button></div>`, async (dl) => { const i = $("[data-gross]", dl); if (i) i.src = await fotoURL(e.fotoId); });
    if (v === "schieb") { const r = await raumWaehlen(p, "Verschieben nach …"); if (!r) return false; e.raumId = r.id; toast(`↪︎ nach ${r.name} verschoben`); return true; }
    if (v === "del") { p.eintraege = p.eintraege.filter((x) => x.id !== eid); if (e.fotoId) await DB.fotoDel(e.fotoId); toast("Gelöscht"); return true; }
    return false;
  }

  async function kundeBearbeiten(p) {
    const k = { ...p.kunde };
    return dialog(`<p class="frage">👤 Kunde</p>${kundenBuero().kunden.length ? `<label>Im Büro suchen<input class="kq" placeholder="Name …" autocomplete="off"></label><div class="treffer"></div><hr style="border-color:var(--line)">` : ""}
      <label>Name<input data-k="name"></label><div class="grid2"><label>Straße<input data-k="strasse"></label><label>Ort<input data-k="ort"></label><label>PLZ<input data-k="plz" inputmode="numeric"></label><label>Telefon<input data-k="tel" type="tel"></label></div>
      <label>Notiz<input data-k="notiz" placeholder="Klingel, Parken, Hund …"></label>
      <div class="btns"><button class="btn volt" data-x="ok">Speichern</button><button class="btn" data-v="">Abbrechen</button></div>`, (dl, zu) => {
      const fill = () => $$("[data-k]", dl).forEach((i) => (i.value = k[i.dataset.k] || "")); fill();
      $$("[data-k]", dl).forEach((i) => (i.oninput = () => { k[i.dataset.k] = i.value; if (i.dataset.k === "name" && k.bueroId) { delete k.bueroId; delete k.nr; } }));
      const q = $(".kq", dl); if (q) q.oninput = () => { const t = kundenSuche(q.value); $(".treffer", dl).innerHTML = t.map((x, i) => `<button class="btn sm" style="margin:4px 4px 0 0" data-i="${i}">👤 ${esc(kName(x))} · ${esc(x.ort || "")}</button>`).join(""); $$("[data-i]", dl).forEach((b) => (b.onclick = () => { Object.assign(k, kundeUebernehmen(t[+b.dataset.i])); fill(); toast("✓ Kunde aus dem Büro übernommen"); })); };
      $('[data-x="ok"]', dl).onclick = () => { p.kunde = k; zu(true); };
    });
  }

  // ---------- Rundgang prüfen + Senden ----------
  async function pruefSeite(el, id) {
    const p = await DB.get(id); if (!p) { location.hash = "home"; return; }
    const zeilen = p.raeume.map((r) => { const rs = raumStand(p, r.id); const w = [];
      if (!rs.mass.l || !rs.mass.b) w.push("keine Länge/Breite"); if (!rs.mass.h) w.push("keine Höhe"); if (!Object.keys(rs.items).length && !rs.frei.length) w.push("nichts gezählt"); if (!rs.fotos.length) w.push("kein Foto");
      return `<li><div class="row"><span class="badge" style="background:${r.farbe};color:#fff">${esc(r.name)}</span><span class="grow">${massText(rs.mass) || ""} ${Object.entries(rs.items).map(([k, q]) => `· ${q}× ${esc(KAT[k].n)}`).join(" ")} ${rs.frei.map((f) => `· ${f.menge}× ${esc(f.text)}`).join(" ")} · 📷 ${rs.fotos.length}</span></div>${w.length ? `<div class="warn">⚠️ ${w.join(", ")}</div>` : `<div class="okk">✓ vollständig</div>`}</li>`; }).join("");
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
    $('[data-a="bericht"]', el).onclick = () => drucke(p, "bericht");
    if ($('[data-a="angebot"]', el)) $('[data-a="angebot"]', el).onclick = () => drucke(p, "angebot");
    $('[data-a="senden"]').onclick = () => senden(p);
  }
  async function senden(p) {
    toast("Datei wird vorbereitet …");
    const fotos = [];
    for (const e of p.eintraege) if (e.fotoId) { const f = await DB.foto(e.fotoId); if (f) fotos.push({ id: e.fotoId, raumId: e.raumId, data: await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(f.blob); }) }); }
    const raeume = p.raeume.map((r) => { const rs = raumStand(p, r.id); return { id: r.id, name: r.name, farbe: r.farbe, mass: rs.mass, items: rs.items, frei: rs.frei, notiz: rs.notiz, fotos: rs.fotos }; });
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

  // ---------- Lernen ----------
  const L = D.lern; const YT = (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
  const STAT_KEY = "slm-lern";
  const stat = () => JSON.parse(localStorage.getItem(STAT_KEY) || "{}");
  function lernKarten() {
    const kap = {}; Object.entries(L.kap).forEach(([k, t]) => (kap[k] = { t, karten: [] }));
    L.karten.forEach((k) => { const m = L.meta[k.t] || { k: 9 }; (kap[m.k] = kap[m.k] || { t: L.kap[9], karten: [] }).karten.push({ f: k.t, a: k.a, m }); });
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
        <a href="#lernen/buch"><span>📖 Dein DIN-Handbuch – Leseplan</span><span class="badge">Seiten</span></a></div>`;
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
    el.innerHTML = `<h1>⚙️ Einstellungen</h1><div class="card"><h3>💶 Preise fürs Schnell-Angebot</h3><p class="muted">${pb ? `Aus deinem Büro, Stand ${dDE(kb.stand)} · Anfahrt ${eur(pb.anfahrt)} · ${pb.kleinunternehmer ? "Kleinunternehmer (keine USt)" : "mit 19 % USt"}.` : "Noch keine Preise auf diesem Gerät."} Preise änderst du am Mac (Einstellungen → Preise). Sie kommen mit „🔄 Kunden aus dem Büro laden“ – privat über deine iCloud, nicht übers Internet.</p></div>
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
  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
  window.__mobil = { verstehe }; // zum Testen
})();
