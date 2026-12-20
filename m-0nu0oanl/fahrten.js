// Slater Mobil – Fahrten & Belege: antippen, fertig. Übergabe an den Mac als Datei „Handy_….json“ (iCloud → Elektro Slater → Mobil → Eingang).
// Adressen, Kennzeichen und Arbeitgeber trägt der Nutzer selbst ein – sie stehen nie im Programm (liegt im Internet). (User, 20.12.2026)
(function () {
  "use strict";
  const S = window.SLM; const { $, $$, esc, uid, dialog, frage, toast, rq, store, DB, dDE, zahl } = S;
  const ART = {
    arbeit: { i: "🏢", t: "Zur Arbeit", k: "arbeit" }, kunde: { i: "🔧", t: "Zum Kunden", k: "firma" }, material: { i: "🛒", t: "Material holen", k: "firma" },
    essen: { i: "🍽", t: "Essen mit Kunde", k: "firma" }, privat: { i: "🏠", t: "Privat", k: "privat" }, sonst: { i: "📍", t: "Andere Firmenfahrt", k: "firma" },
  };
  const SPALTE = { firma: "geschäftlich", arbeit: "Wohnung/Arbeit", privat: "privat" };
  const LAEDEN = ["OBI", "Hornbach", "Bauhaus", "Rexel", "Würth", "Hilti"];
  const ZWECK = { kunde: ["Elektroarbeiten", "Aufmaß / Angebot", "E-Check", "Reparatur", "Material liefern"], material: ["Material einkaufen", "Ware umtauschen"], essen: ["Besprechung Auftrag", "Besprechung Angebot", "Abnahme"], sonst: ["Steuerberaterin", "Post / Bank", "Kurs"] };
  const BELEG = {
    material: { i: "🛒", t: "Material / Werkzeug", ort: "Laden" }, essen: { i: "🍽", t: "Essen mit Kunden", ort: "Restaurant und Ort" }, tanken: { i: "⛽", t: "Tanken", ort: "Tankstelle" },
    parken: { i: "🅿️", t: "Parken / Maut", ort: "Wo?" }, werkstatt: { i: "🔩", t: "Werkstatt / Reifen", ort: "Werkstatt" }, sonst: { i: "📦", t: "Etwas anderes", ort: "Laden / Firma" },
  };
  const F_KEY = "slm-fahrt", KM_KEY = "slm-km";
  const cfg = () => JSON.parse(localStorage.getItem(F_KEY) || "null"), cfgPut = (c) => localStorage.setItem(F_KEY, JSON.stringify(c));
  // Zwei Wege: „einfach“ = nur Firmenfahrten (0,30 €/km), kein Tacho, nichts Privates · „genau“ = lückenlos mit Tacho (User, 20.12.2026)
  const genau = () => (cfg() || {}).modus === "genau";
  const kmMerk = () => JSON.parse(localStorage.getItem(KM_KEY) || "{}"), kmPut = (z, km) => { const m = kmMerk(); m[z.toLowerCase()] = km; localStorage.setItem(KM_KEY, JSON.stringify(m)); };
  const p2 = (n) => String(n).padStart(2, "0");
  const tag = (d = new Date()) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`, zeit = (d = new Date()) => `${p2(d.getHours())}:${p2(d.getMinutes())}`;
  const num = (s) => { const n = parseFloat(String(s || "").trim().replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".")); return isFinite(n) ? n : 0; };
  const km = (n) => zahl(n, 0), r1 = (n) => Math.round(n);
  const eur = (n) => Number(n || 0).toLocaleString("de-DE", { style: "currency", currency: "EUR" });

  const N_KEY = "slm-notiz", notizen = () => JSON.parse(localStorage.getItem(N_KEY) || "[]"), notizPut = (l) => localStorage.setItem(N_KEY, JSON.stringify(l));
  // Arbeitstage: nur hin oder nur zurück zählt als halber Tag
  const arbeitTage = (l) => { const t = {}; l.forEach((f) => { if (f.art === "arbeit") t[f.datum] = Math.min(1, (t[f.datum] || 0) + 0.5); }); return Object.values(t).reduce((a, b) => a + b, 0); };
  const alleF = async () => (await rq(store("fahrten").getAll())).sort((a, b) => a.nr - b.nr);
  const alleB = async () => (await rq(store("belege").getAll())).sort((a, b) => b.erstellt.localeCompare(a.erstellt));
  const put = (n, o) => { o.rev = (o.rev || 0) + 1; o.geaendert = new Date().toISOString(); return rq(store(n, "readwrite").put(o)); };
  const gueltig = (l) => l.filter((f) => !f.storno);
  const tachoVon = (l) => { const g = gueltig(l); const t = g.filter((f) => f.kmE != null); return t.length ? t[t.length - 1].kmE : cfg().startKm || 0; };
  const offen = (o) => (o.rev || 0) > (o.sent || 0);

  // ---------- Einrichten ----------
  async function einrichten() {
    const c = cfg() || {}, neu = !cfg();
    const ok = await dialog(`<p class="frage">🚐 Fahrtenbuch einrichten</p><p class="muted">Nur einmal. Bleibt auf diesem Gerät und geht nur über deine iCloud an deinen Mac. <b>Fahrten bitte nur auf EINEM Gerät eintragen, am besten am iPhone.</b> Sonst stimmt der Tacho nicht.</p>
      <label>Was willst du eintragen?</label><div class="fb-wahl"><button type="button" class="fb-chip ${c.modus === "genau" ? "" : "on"}" data-m="einfach"><b>👍 Nur Firmenfahrten</b><small>Einfach. Alles andere zählt automatisch als privat.</small></button><button type="button" class="fb-chip ${c.modus === "genau" ? "on" : ""}" data-m="genau"><b>📒 Alle Fahrten, lückenlos</b><small>Auch privat, mit Tacho. Nur wenn deine Steuerberaterin das möchte.</small></button></div>
      ${neu ? `<label>Kilometerstand jetzt (steht am Tacho)<input data-c="startKm" inputmode="numeric" placeholder="z. B. 123456"></label>` : ""}
      <label>Kennzeichen<input data-c="kennz" value="${esc(c.kennz || "")}" placeholder="M-AB 123"></label>
      <label>Zuhause (Straße, Ort)<input data-c="heim" value="${esc(c.heim || "")}" placeholder="Musterstr. 1, München"></label>
      <label>Arbeitgeber<input data-c="ag" value="${esc(c.ag || "")}" placeholder="Name"></label>
      <label>Adresse Arbeitgeber<input data-c="agOrt" value="${esc(c.agOrt || "")}" placeholder="Straße, Ort"></label>
      <label>Kilometer zur Arbeit (eine Strecke)<input data-c="agKm" inputmode="decimal" value="${c.agKm || ""}" placeholder="z. B. 12"></label>
      <div class="btns"><button class="btn volt big" data-x="ok">Speichern</button><button class="btn" data-v="">Abbrechen</button></div>`, (dl, zu) => {
      let modus = c.modus || "einfach"; $$("[data-m]", dl).forEach((b) => (b.onclick = () => { modus = b.dataset.m; $$("[data-m]", dl).forEach((x) => x.classList.toggle("on", x === b)); }));
      $('[data-x="ok"]', dl).onclick = () => {
        const n = { ...c, modus }; $$("[data-c]", dl).forEach((i) => (n[i.dataset.c] = i.value.trim())); n.agKm = r1(num(n.agKm));
        if (neu) { n.startKm = r1(num(n.startKm)); n.startDatum = tag(); if (!n.startKm) return toast("Bitte den Kilometerstand eintragen"); n.tachos = [{ datum: tag(), km: n.startKm }]; }
        if (!n.heim) return toast("Bitte deine Adresse eintragen"); cfgPut(n); zu("ok");
      };
    });
    return ok === "ok";
  }

  // ---------- Fahrten speichern ----------
  // Tachostände des Jahres: gefahren = letzter − erster, Rest ohne Firma und Arbeitsweg = privat (automatisch)
  function jahresKm(j, firma, arbeit) { const t = ((cfg() || {}).tachos || []).filter((x) => x.datum.startsWith(j) || x.datum.startsWith(`${+j + 1}-01`)); if (t.length < 2) return null; const alle = t[t.length - 1].km - t[0].km; return { alle, privat: Math.max(0, alle - firma - arbeit) }; }
  async function fahrtNeu(o) {
    const l = await alleF(), a = tachoVon(l);
    const f = { id: uid(), nr: (l.length ? l[l.length - 1].nr : 0) + 1, kmA: genau() ? a : null, kmE: genau() ? a + o.km : null, erstellt: new Date().toISOString(), verlauf: [], buch: false, kennz: cfg().kennz || "", ...o };
    await put("fahrten", f); return f;
  }
  const ort = (l) => { const g = gueltig(l), x = g[g.length - 1]; return x && x.datum === tag() ? x.ziel : cfg().heim; };
  const unterwegs = (l) => { const g = gueltig(l), x = g[g.length - 1]; return x && x.datum === tag() && x.ziel && x.ziel !== cfg().heim ? x : null; };

  // Arbeitsweg: ein Tipp für die ganze Woche. Offene Tage werden vor jeder anderen Fahrt abgefragt, damit die Reihenfolge (Tacho) stimmt.
  function feiertage(j) { // München
    const a = j % 19, b = Math.floor(j / 100), k = j % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(k / 4), m = k % 4, q = (32 + 2 * e + 2 * i - h - m) % 7, n = Math.floor((a + 11 * h + 22 * q) / 451);
    const x = h + q - 7 * n + 114, o = new Date(j, Math.floor(x / 31) - 1, (x % 31) + 1), plus = (t) => tag(new Date(o.getFullYear(), o.getMonth(), o.getDate() + t));
    return [`${j}-01-01`, `${j}-01-06`, plus(-2), plus(1), `${j}-05-01`, plus(39), plus(50), plus(60), `${j}-08-15`, `${j}-10-03`, `${j}-11-01`, `${j}-12-25`, `${j}-12-26`];
  }
  function offeneTage(l, bis = tag()) {
    const c = cfg(); if (!c || !c.ag || !c.agKm) return [];
    const letzte = gueltig(l).slice(-1)[0], ab = [c.startDatum, genau() && letzte && letzte.datum].filter(Boolean).sort().pop(), hat = new Set(gueltig(l).filter((f) => f.art === "arbeit").map((f) => f.datum)), out = [];
    for (let d = new Date(ab + "T12:00"), n = 0; tag(d) <= bis && n < 400; d.setDate(d.getDate() + 1), n++) { const t = tag(d); if (d.getDay() % 6 && !hat.has(t) && t > (c.arbeitBis || "")) out.push(t); }
    return out;
  }
  async function arbeitswoche(l, zwischen, bis = tag()) {
    const c = cfg(), tage = offeneTage(l, bis); if (!tage.length) return false;
    const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"], frei = new Set([...new Set(tage.map((t) => +t.slice(0, 4)))].flatMap(feiertage)), an = new Set(tage.filter((t) => !frei.has(t) && (t < bis || (bis === tag() ? new Date().getHours() >= 12 : true))));
    const v = await dialog(`<p class="frage">🏢 An welchen Tagen warst du bei ${esc(c.ag)}?</p><p class="muted">${zwischen && genau() ? "Kurz vorher, damit der Tacho stimmt. " : ""}Zu Hause gearbeitet, Urlaub oder krank? Tag antippen, dann ist er aus.</p>
      <div class="fb-tage">${tage.map((t, i) => `${i === 0 || t.slice(0, 7) !== tage[i - 1].slice(0, 7) ? `<h4>${new Date(t + "T12:00").toLocaleDateString("de-DE", { month: "long", year: "numeric" })}</h4>${"<i></i>".repeat(new Date(t + "T12:00").getDay() - 1)}` : i && new Date(t + "T12:00").getDay() <= new Date(tage[i - 1] + "T12:00").getDay() && new Date(t + "T12:00").getDay() > 1 ? "<i></i>".repeat(new Date(t + "T12:00").getDay() - 1) : ""}<button type="button" class="fb-chip ${an.has(t) ? "on" : ""}" data-t="${t}"><b>${WT[new Date(t + "T12:00").getDay()]}</b><small>${t.slice(8)}.${t.slice(5, 7)}.</small>${frei.has(t) ? "<small>Feiertag</small>" : ""}</button>`).join("")}</div><p class="fb-vor"></p>
      <div class="btns"><button class="btn volt big" data-x="ok"></button><button class="btn" data-v="">Abbrechen</button></div>`, (dl, zu) => {
      const z = () => { $('[data-x="ok"]', dl).textContent = an.size ? `✓ ${an.size} ${an.size > 1 ? "Tage" : "Tag"} eintragen` : "Keinen Tag eintragen"; $(".fb-vor", dl).innerHTML = `${an.size} × ${2 * c.agKm} km = <b>${an.size * 2 * c.agKm} km</b>`; };
      $$("[data-t]", dl).forEach((b) => (b.onclick = () => { an.has(b.dataset.t) ? an.delete(b.dataset.t) : an.add(b.dataset.t); b.classList.toggle("on", an.has(b.dataset.t)); z(); })); z();
      $('[data-x="ok"]', dl).onclick = () => zu("ok");
    });
    if (v !== "ok") return null;
    const ziel = [c.ag, c.agOrt].filter(Boolean).join(", ");
    let nr = l.length ? l[l.length - 1].nr : 0, a = tachoVon(l); const jetzt = new Date().toISOString(), sp = store("fahrten", "readwrite");
    await Promise.all(tage.filter((x) => an.has(x)).flatMap((t) => [false, true].map((rueck) => { const f = { id: uid() + nr, nr: ++nr, kmA: genau() ? a : null, kmE: genau() ? a + c.agKm : null, erstellt: jetzt, geaendert: jetzt, rev: 1, verlauf: [], buch: false, kennz: c.kennz || "", art: "arbeit", kl: "arbeit", datum: t, zeit: "", zweck: "Weg zur Arbeit", kunde: "", km: c.agKm, start: rueck ? ziel : c.heim, ziel: rueck ? c.heim : ziel, rueck }; a += c.agKm; return rq(sp.put(f)); })));
    const letzterOffen = tage.includes(bis) && !an.has(bis) && !frei.has(bis); cfgPut({ ...cfg(), arbeitBis: letzterOffen ? tag(new Date(new Date(bis + "T12:00").getTime() - 864e5)) : bis });
    if (an.size) toast(`✓ ${an.size} Arbeitstage eingetragen`); return true;
  }

  async function eintragen(art, vor = {}) {
    if (!cfg() && !(await einrichten())) return;
    if (genau() && !vor.notiz && notizen().length) { const n = notizen().length, w = await frage(`⏳ Erst noch ${n === 1 ? "eine gemerkte Fahrt" : n + " gemerkte Fahrten"} ergänzen`, "Die Reihenfolge muss stimmen, sonst passt der Tacho nicht.", [["ja", "Ja, jetzt ergänzen", "volt big"], ["", "Abbrechen"]]); if (w === "ja") await notizAuf(notizen()[0].id); return; }
    if (!vor.einzeln) { const bis = vor.datum || tag(), alle = await alleF(), tage = offeneTage(alle, bis);
      if (art === "arbeit" && cfg().ag && cfg().agKm && !vor.km) { if (tage.length) { if (await arbeitswoche(alle)) S.route(); return; } if ((await frage("Heute schon eingetragen", "Alle Arbeitstage bis heute sind erledigt.", [["", "OK", "volt"], ["mehr", "Trotzdem eine Fahrt eintragen"]])) !== "mehr") return; }
      else if (genau() && art !== "arbeit" && tage.some((t) => t < bis) && (await arbeitswoche(alle, true, bis)) === null) return; }
    const c = cfg(), l = await alleF(), tacho = tachoVon(l), von = ort(l), A = ART[art];
    if (art === "arbeit" && !(c.ag && c.agKm)) { toast("Bitte zuerst Arbeitgeber und Kilometer eintragen", 3500); if (!(await einrichten())) return; return eintragen(art, vor); }
    const d = { weg: vor.weg || "beide", km: vor.km || (art === "arbeit" ? c.agKm : 0), ziel: vor.ziel || (art === "arbeit" ? [c.ag, c.agOrt].filter(Boolean).join(", ") : ""), zweck: vor.zweck || (art === "arbeit" ? "Weg zur Arbeit" : (ZWECK[art] || [""])[0]), kunde: vor.kunde || "", datum: vor.datum || tag(), zeit: vor.zeit || zeit() };
    const chips = (n, arr, on) => `<div class="fb-chips" data-g="${n}">${arr.map((x) => { const [v, t] = Array.isArray(x) ? x : [x, x]; return `<button type="button" class="fb-chip ${v === on ? "on" : ""}" data-w="${esc(v)}">${esc(t)}</button>`; }).join("")}</div>`;
    const res = await dialog(`<p class="frage">${A.i} ${art === "arbeit" ? esc(c.ag) : A.t}</p><p class="muted">Von: ${esc(von)}</p>${vor.text ? `<p class="naechst">📝 <span>„${esc(vor.text)}“</span></p>` : ""}
      ${art === "kunde" ? `<label>Kunde<input data-d="kunde" autocomplete="off" placeholder="Name tippen" value="${esc(d.kunde)}"></label><div class="fb-treffer"></div>` : ""}
      ${art === "material" ? `<label>Laden</label>${chips("laden", LAEDEN, "")}` : ""}
      ${art === "privat" ? "" : `<label>${art === "essen" ? "Restaurant und Adresse" : art === "kunde" ? "Adresse" : "Ziel (Name, Straße, Ort)"}<input data-d="ziel" autocomplete="off" value="${esc(d.ziel)}"></label>`}
      ${art === "material" || art === "essen" ? `<label>${art === "essen" ? "Mit wem? (Name, Firma)" : "Für welchen Kunden? (wenn du es weißt)"}<input data-d="kunde" autocomplete="off" value="${esc(d.kunde)}"></label><div class="fb-treffer"></div>` : ""}
      ${ZWECK[art] ? `<label>Wofür?<input data-d="zweck" value="${esc(d.zweck)}"></label>${chips("zweck", ZWECK[art], d.zweck)}` : ""}
      <label>Strecke</label>${chips("weg", [["beide", "↔︎ hin und zurück"], ["hin", "→ nur hin"]], d.weg)}
      <label>Kilometer, eine Strecke<input data-d="km" inputmode="decimal" class="fb-km" value="${d.km || ""}" placeholder="0"></label>
      <p class="fb-vor"></p>
      <details class="fb-mehr" ${vor.datum ? "open" : ""}><summary>Andere Zeit? (vergessen einzutragen)</summary><div class="grid2"><label>Datum<input type="date" data-d="datum" value="${d.datum}" max="${tag()}"></label><label>Abfahrt<input type="time" data-d="zeit" value="${d.zeit}"></label></div></details>
      <div class="btns"><button class="btn volt big" data-x="ok">✓ Eintragen</button><button class="btn" data-v="">Abbrechen</button></div>`, (dl, zu) => {
      const feld = (n) => $(`[data-d="${n}"]`, dl);
      const vorschau = () => { const k = r1(num(d.km)) * (d.weg === "beide" ? 2 : 1); $(".fb-vor", dl).innerHTML = !genau() ? (k ? `zusammen <b>${km(k)} km</b>` : "") : k ? `Tacho: ${km(tacho)} → <b>${km(tacho + k)} km</b>` : `Tacho: ${km(tacho)} km`; };
      const kmVor = () => { const m = kmMerk()[(d.ziel || "").toLowerCase()]; if (m && !num(feld("km").value)) { d.km = m; feld("km").value = m; vorschau(); } };
      $$("[data-d]", dl).forEach((i) => (i.oninput = () => { d[i.dataset.d] = i.value; if (i.dataset.d === "kunde") treffer(); vorschau(); }));
      const treffer = () => { const b = $(".fb-treffer", dl); if (!b) return; const t = S.kundenSuche(d.kunde); b.innerHTML = t.map((k, i) => `<button type="button" class="btn sm" data-i="${i}">👤 ${esc(S.kName(k))}<small>${esc(k.ort || "")}</small></button>`).join("");
        $$("[data-i]", b).forEach((x) => (x.onclick = () => { const k = t[+x.dataset.i]; d.kunde = feld("kunde").value = S.kName(k); if (art === "kunde") { d.ziel = feld("ziel").value = [k.strasse, [k.plz, k.ort].filter(Boolean).join(" ")].filter(Boolean).join(", "); kmVor(); } b.innerHTML = ""; })); };
      if (feld("ziel")) feld("ziel").onchange = kmVor;
      $$(".fb-chips", dl).forEach((g) => $$("button", g).forEach((b) => (b.onclick = () => { $$("button", g).forEach((x) => x.classList.toggle("on", x === b)); const v = b.dataset.w;
        if (g.dataset.g === "weg") d.weg = v; else if (g.dataset.g === "zweck") d.zweck = feld("zweck").value = v; else { const m = Object.keys(kmMerk()).find((x) => x.startsWith(v.toLowerCase())); d.ziel = feld("ziel").value = v; if (m) { d.km = kmMerk()[m]; feld("km").value = d.km; } } vorschau(); })));
      vorschau(); kmVor();
      $('[data-x="ok"]', dl).onclick = () => {
        d.km = r1(num(d.km)); if (!d.km) { feld("km").focus(); return toast("Wie viele Kilometer?"); }
        if (A.k === "firma") { if (!d.ziel.trim()) { feld("ziel").focus(); return toast("Bitte das Ziel eintragen"); } if ((art === "kunde" || art === "essen") && !d.kunde.trim()) { feld("kunde").focus(); return toast("Bitte den Namen eintragen"); } }
        const letzte = gueltig(l).slice(-1)[0]; if (genau() && letzte && d.datum < letzte.datum) return toast(`Geht nur ab dem ${dDE(letzte.datum)}, sonst passt der Tacho nicht`, 4500);
        zu("ok");
      };
    });
    if (res !== "ok") return;
    const ziel = art === "privat" ? d.ziel || "privat" : d.ziel.trim(), gem = { art, kl: A.k, datum: d.datum, zweck: art === "privat" ? "Privatfahrt" : d.zweck, kunde: d.kunde.trim(), km: d.km };
    if (ziel !== "privat") kmPut(ziel, d.km);
    await fahrtNeu({ ...gem, zeit: d.zeit, start: von, ziel });
    if (d.weg === "beide") await fahrtNeu({ ...gem, zeit: "", start: ziel, ziel: von, rueck: true });
    if (vor.notiz) notizPut(notizen().filter((n) => n.id !== vor.notiz));
    toast(`✓ ${d.km * (d.weg === "beide" ? 2 : 1)} km eingetragen`); S.sag("Eingetragen");
    if (art === "material" || art === "essen") { const b = await frage("📷 Beleg gleich fotografieren?", "Dann ist alles zusammen erledigt.", [["ja", "📷 Ja", "volt big"], ["", "Später"]]); if (b === "ja") return belegNeu(art, { ort: ziel, kunde: gem.kunde, datum: d.datum }); }
    S.route();
  }
  async function heim(f) {
    const k = await dialog(`<p class="frage">🏠 Zurück nach Hause</p><p class="muted">Von: ${esc(f.ziel)}</p><label>Kilometer<input class="fb-km" inputmode="decimal" value="${f.km}"></label><div class="btns"><button class="btn volt big" data-x="ok">✓ Eintragen</button><button class="btn" data-v="">Abbrechen</button></div>`, (dl, zu) => { $('[data-x="ok"]', dl).onclick = () => { const n = r1(num($("input", dl).value)); n ? zu(n) : toast("Wie viele Kilometer?"); }; });
    if (!k) return; await fahrtNeu({ art: f.art, kl: f.kl, datum: tag(), zeit: zeit(), zweck: f.zweck, kunde: f.kunde, km: +k, start: f.ziel, ziel: cfg().heim, rueck: true }); toast("✓ Eingetragen"); S.route();
  }
  async function abgleich() {
    if (!genau()) {
      const t = (cfg().tachos || []), v = await dialog(`<p class="frage">🔢 Tacho notieren</p><p class="muted">Nur ab und zu, zum Beispiel am 31. Dezember. Die App nimmt dann alles, was du nicht eingetragen hast, als privat.</p>${t.length ? `<p>${t.slice(-4).map((x) => `${dDE(x.datum)}: <b>${km(x.km)} km</b>`).join("<br>")}</p>` : ""}<label>Kilometerstand jetzt<input class="fb-km" inputmode="numeric"></label><div class="btns"><button class="btn volt big" data-x="ok">✓ Speichern</button><button class="btn" data-v="">Abbrechen</button></div>`, (dl, zu) => { $('[data-x="ok"]', dl).onclick = () => { const n = r1(num($("input", dl).value)); n ? (t.length && n < t[t.length - 1].km ? toast("Das ist weniger als beim letzten Mal") : zu(n)) : toast("Bitte den Kilometerstand eintragen"); }; });
      if (v) { cfgPut({ ...cfg(), tachos: [...t.filter((x) => x.datum !== tag()), { datum: tag(), km: +v }], cfgOffen: true }); toast("✓ Notiert"); S.route(); } return;
    }
    const l = await alleF(), soll = tachoVon(l);
    const v = await dialog(`<p class="frage">🔢 Was steht am Tacho?</p><p class="muted">Die App rechnet mit ${km(soll)} km.</p><label>Kilometerstand jetzt<input class="fb-km" inputmode="numeric" placeholder="${soll}"></label><div class="btns"><button class="btn volt big" data-x="ok">Vergleichen</button><button class="btn" data-v="">Abbrechen</button></div>`, (dl, zu) => { $('[data-x="ok"]', dl).onclick = () => { const n = r1(num($("input", dl).value)); n ? zu(n) : toast("Bitte den Kilometerstand eintragen"); }; });
    if (!v) return; const diff = +v - soll;
    if (!diff) return toast("✓ Passt genau");
    if (diff > 0) {
      if (diff > 3000) return frage("Das passt nicht", `Es wären ${km(diff)} km Unterschied. Bitte die Zahl prüfen.`, [["", "OK", "volt"]]);
      if ((await frage(`${km(diff)} km fehlen`, "War das privat? Dann trägt die App sie als Privatfahrt ein, damit keine Lücke bleibt. War eine Firmenfahrt dabei, brich ab und trag sie zuerst ein.", [["ja", "🏠 Ja, privat eintragen", "volt big"], ["", "Abbrechen"]])) !== "ja") return;
      await fahrtNeu({ art: "privat", kl: "privat", datum: tag(), zeit: "", zweck: "Privatfahrt (Tacho-Abgleich)", kunde: "", km: diff, start: cfg().heim, ziel: cfg().heim }); toast("✓ Lücke geschlossen"); return S.route();
    }
    const f = gueltig(l).slice(-1)[0];
    if (!f || f.km + diff < 1) return frage("Das passt nicht", "Der Tacho ist niedriger als eingetragen. Bitte die letzten Fahrten prüfen.", [["", "OK", "volt"]]);
    if ((await frage(`${km(-diff)} km zu viel`, `Letzte Fahrt von ${f.km} auf ${f.km + diff} km ändern? Der alte Wert bleibt im Verlauf sichtbar.`, [["ja", "Ja, ändern", "volt big"], ["", "Abbrechen"]])) !== "ja") return;
    await aendern(f, { km: f.km + diff, kmE: +v }, "Tacho-Abgleich"); toast("✓ Geändert"); S.route();
  }
  const aendern = (f, neu, grund) => { const alt = {}; for (const k of Object.keys(neu)) alt[k] = f[k]; f.verlauf.push({ am: new Date().toISOString(), grund, alt }); Object.assign(f, neu); f.buch = false; return put("fahrten", f); };

  async function fahrtOeffnen(id) {
    const l = await alleF(), f = l.find((x) => x.id === id); if (!f) return; const letzte = gueltig(l).slice(-1)[0], istLetzte = !genau() || (letzte && letzte.id === id);
    const v = await dialog(`<p class="frage">${ART[f.art].i} Fahrt Nr. ${f.nr}</p><p class="muted">${dDE(f.datum)} ${f.zeit}${f.kmE != null ? ` · Tacho ${km(f.kmA)} → ${km(f.kmE)}` : ""}</p>${f.storno ? `<p class="naechst">Gelöscht (bleibt zur Kontrolle sichtbar)</p>` : `
      <label>Art<select data-d="art">${Object.entries(ART).map(([k, a]) => `<option value="${k}" ${k === f.art ? "selected" : ""}>${a.i} ${a.t}</option>`).join("")}</select></label>
      <label>Start<input data-d="start" value="${esc(f.start)}"></label><label>Ziel<input data-d="ziel" value="${esc(f.ziel)}"></label><label>Zweck<input data-d="zweck" value="${esc(f.zweck)}"></label><label>Kunde / Person<input data-d="kunde" value="${esc(f.kunde)}"></label>
      ${istLetzte ? `<label>Kilometer<input data-d="km" inputmode="decimal" value="${f.km}"></label>` : `<p class="muted">Die ${f.km} km lassen sich nur bei der letzten Fahrt ändern, sonst passt der Tacho nicht mehr.</p>`}`}
      ${f.verlauf.length ? `<p class="muted" style="font-size:13px">Verlauf: ${f.verlauf.map((x) => `${dDE(x.am)} ${esc(x.grund)} (vorher: ${esc(Object.values(x.alt).join(", "))})`).join(" · ")}</p>` : ""}
      <div class="btns">${f.storno ? "" : `<button class="btn volt" data-x="ok">Änderung speichern</button>${istLetzte ? `<button class="btn danger" data-v="weg">🗑 Fahrt löschen</button>` : ""}`}<button class="btn" data-v="">Schließen</button></div>`, (dl, zu) => {
      const b = $('[data-x="ok"]', dl); if (b) b.onclick = async () => {
        const neu = {}; $$("[data-d]", dl).forEach((i) => { const k = i.dataset.d, w = k === "km" ? r1(num(i.value)) : i.value.trim(); if (w !== f[k]) neu[k] = w; });
        if ("km" in neu) { if (!neu.km) return toast("Wie viele Kilometer?"); if (f.kmA != null) neu.kmE = f.kmA + neu.km; } if (neu.art) neu.kl = ART[neu.art].k;
        if (Object.keys(neu).length) await aendern(f, neu, "geändert"); zu("ok");
      };
    });
    if (v === "weg") { await aendern(f, { storno: true }, "gelöscht"); toast("Gelöscht"); }
    if (v) S.route();
  }

  // ---------- Ansage, ganz frei: „War mit Herrn Müller im Café Luitpold essen, 10 Kilometer, fahre jetzt zurück“ ----------
  const ZW = { ein: 1, eine: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12, fünfzehn: 15, zwanzig: 20, dreißig: 30, vierzig: 40, fünfzig: 50 };
  function ansage(text) {
    const t = text.trim().replace(/(^|\s)([a-zäöüß]+)(?=\s*(?:km|kilometer))/gi, (m, a, b) => (ZW[b.toLowerCase()] ? a + ZW[b.toLowerCase()] : m)), s = t.toLowerCase(), c = cfg() || {}, v = {};
    let m = s.match(/(\d+(?:[.,]\d+)?)\s*(?:km|kilometer)/); if (m) v.km = r1(num(m[1]));
    if (/nur hin|einfache strecke/.test(s)) v.weg = "hin";
    const NAME = "([A-ZÄÖÜ][\\wäöüß-]+(?:\\s(?!Und|Kilometer|Essen)[A-ZÄÖÜ][\\wäöüß-]+)?)";
    const person = () => { const x = t.match(new RegExp("(?:[Kk]und(?:e|en|in)|[Hh]err(?:n)?|[Ff]rau|[Ff]amilie|[Ff]irma|[Mm]it)\\s+(?:dem |der |den )?(?:[Kk]unden? |[Kk]undin |[Hh]errn? |[Ff]rau |[Ff]amilie )?" + NAME)); return x ? x[1] : ""; };
    const gl = (x) => String(x || "").toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/(.)\1+/g, "$1");
    // nur eindeutig und genau passende Kunden übernehmen – sonst steht ein falscher Name in der Steuer
    const voll = (n) => { const w = gl(n).split(/\s+/).filter(Boolean), tr = n ? S.kundenSuche(n).filter((k) => { const t = gl([k.firma, k.vorname, k.name].join(" ")).split(/\s+/); return w.every((x) => t.includes(x)); }) : [], k = tr.length === 1 && tr[0]; return k ? { kunde: S.kName(k), ziel: [k.strasse, [k.plz, k.ort].filter(Boolean).join(" ")].filter(Boolean).join(", ") } : { kunde: n || "" }; };
    if (/\bess(en|e)\b|gegessen|mittag|restaurant|café|cafe|kaffee|gasthaus|wirtshaus|gaststätte|bewirtung/.test(s)) {
      const o = t.match(new RegExp("((?:[Rr]estaurant|[Cc]af[ée]|[Gg]asthaus|[Ww]irtshaus|[Gg]aststätte)\\s+" + NAME + ")")) || t.match(new RegExp("(?:[Bb]eim|[Ii]m|[Zz]um|[Ii]n der)\\s+" + NAME));
      return ["essen", { ...v, kunde: voll(person()).kunde, ziel: o ? o[1] : "" }];
    }
    const laden = LAEDEN.find((x) => s.includes(x.toLowerCase()));
    if (laden || /material|baumarkt|großhändler/.test(s)) { const f = t.match(new RegExp("[Ff]ür\\s+(?:den |die |das )?(?:[Kk]unden? |[Kk]undin |[Hh]errn? |[Ff]rau |[Ff]amilie )?" + NAME)), n = f ? f[1] : person(); return ["material", { ...v, ...(laden ? { ziel: laden } : {}), kunde: n && n !== laden ? voll(n).kunde : "" }]; }
    if (/\bprivat/.test(s)) return [genau() ? "privat" : "unnoetig", v];
    if (/\b(zur|auf) (die )?arbeit\b|\bins büro\b|\bzum dienst\b/.test(s) || (c.ag && new RegExp("\\b" + c.ag.toLowerCase().split(/\s+/)[0].replace(/[^\wäöüß]/g, "") + "\\b").test(s))) return ["arbeit", v];
    const z = ["e-check", "aufmaß", "angebot", "reparatur", "reklamation"].find((x) => s.includes(x)); if (z) v.zweck = { "e-check": "E-Check", aufmaß: "Aufmaß / Angebot", angebot: "Aufmaß / Angebot", reparatur: "Reparatur", reklamation: "Reklamation / Nachbesserung" }[z];
    const p = person(); if (p || /kund/.test(s)) return ["kunde", { ...v, ...voll(p) }];
    if (/(nach hause|heim|zurück)/.test(s)) return ["heim", v];
    return ["", v];
  }
  async function ansageLos(text, n) {
    const [a, v] = ansage(text), l = await alleF(), weg = unterwegs(l), zus = n ? { notiz: n.id, text, datum: n.datum, zeit: n.zeit } : { text };
    if (a === "unnoetig") return frage("🏠 Privat musst du nicht eintragen", "Du trägst nur Firmenfahrten ein. Privates lässt du einfach weg.", [["", "Super", "volt"]]);
    if (a === "heim" && weg && !n) return heim(weg);
    let art = a === "heim" ? "" : a;
    if (!art) art = await dialog(`<p class="frage">Was für eine Fahrt war das?</p><p class="muted">„${esc(text)}“</p><div class="kacheln">${Object.entries(ART).filter(([k]) => k !== "privat" || genau()).map(([k, x]) => `<button class="kachel" data-v="${k}"><span>${x.i}</span><b>${x.t}</b></button>`).join("")}</div><div class="btns"><button class="btn" data-v="">Abbrechen</button></div>`);
    if (art) await eintragen(art, { ...v, ...zus, einzeln: art === "arbeit" });
  }
  async function notizAuf(id) {
    const n = notizen().find((x) => x.id === id); if (!n) return;
    const w = await frage(`⏳ ${dDE(n.datum)}, ${n.zeit} Uhr`, `„${esc(n.text)}“`, [["ja", "✓ Jetzt ergänzen", "volt big"], ["weg", "🗑 War nichts, löschen", "danger"], ["", "Später"]]);
    if (w === "weg") { notizPut(notizen().filter((x) => x.id !== id)); S.route(); } if (w === "ja") await ansageLos(n.text, n);
  }

  // ---------- Was fehlt noch? ----------
  async function pruefung() {
    const l = await alleF(), g = gueltig(l), b = await alleB(), P = [], o = offeneTage(l), ohneNr = g.filter((f) => f.kl === "firma" && !f.rueck && !/\d/.test(f.ziel)), n = notizen();
    if (n.length) P.push([`${n.length} gemerkte Fahrt${n.length > 1 ? "en" : ""} ergänzen`, () => notizAuf(n[0].id)]);
    const heuteMT = tag().slice(5), jw = heuteMT >= "12-28" || heuteMT <= "01-15";
    if (jw && !genau() && !(cfg().tachos || []).some((x) => { const m = x.datum.slice(5); return (m >= "12-28" || m <= "01-15") && Math.abs(new Date(x.datum) - new Date(tag())) < 25 * 864e5; })) P.push(["🔢 Jahresende: Tacho notieren", abgleich]);
    if (genau() ? o.length > 5 : jw && o.length) P.push([`${o.length} Arbeitstage noch offen`, async () => { if (await arbeitswoche(l)) S.route(); }]);
    const e = b.filter((x) => x.entwurf); if (e.length) P.push([`${e.length} Beleg${e.length > 1 ? "e" : ""} ausfüllen`, () => (location.hash = "belege")]);
    ohneNr.slice(0, 3).forEach((f) => P.push([`${dDE(f.datum)}: Adresse fehlt bei „${esc(f.ziel)}“`, () => fahrtOeffnen(f.id)]));
    g.filter((f) => f.art === "essen" && !f.rueck && !b.some((x) => x.art === "essen" && x.datum === f.datum)).slice(0, 2).forEach((f) => P.push([`${dDE(f.datum)}: Essen ohne Bewirtungsbeleg`, () => belegNeu("essen", { ort: f.ziel, kunde: f.kunde, datum: f.datum })]));
    const alt = l.filter(offen).concat(b.filter((x) => offen(x) && !x.entwurf)).filter((x) => Date.now() - new Date(x.geaendert) > 7 * 864e5); if (alt.length) P.push(["Seit über einer Woche nicht an den Mac gesendet", senden]);
    return P;
  }

  // ---------- Seite Fahrten ----------
  async function fahrtenSeite(el) {
    if (!cfg()) {
      el.innerHTML = `<h1>🚐 Fahrten</h1><div class="card"><p>Antippen, fertig: Arbeit, Kunde, Material holen, Essen mit Kunde oder privat. Dein Mac macht daraus eine Excel-Liste für die Steuer.</p><button class="btn volt big puls" data-a="ein">Einrichten (1 Minute)</button></div>`;
      $('[data-a="ein"]', el).onclick = async () => { if (await einrichten()) S.route(); }; return;
    }
    const c = cfg(), l = await alleF(), g = gueltig(l), j = tag().slice(0, 4), mon = tag().slice(0, 7), weg = unterwegs(l);
    const tage = offeneTage(l), at = arbeitTage(g.filter((f) => f.datum.startsWith(j)));
    const sum = (k, p) => g.filter((f) => f.kl === k && f.datum.startsWith(p)).reduce((s, f) => s + f.km, 0), buch = l.filter((f) => !f.buch).length, offenListe = await pruefung();
    el.innerHTML = `<div class="row"><h1 class="grow">🚐 Fahrten</h1><a class="btn sm" href="#fahrtinfo">❓ So geht's</a></div><p class="muted">${esc(c.kennz || "Auto")} · ${genau() ? `Tacho <b>${km(tachoVon(l))} km</b>` : "nur Firmenfahrten, Privates lässt du weg"}</p>
      ${weg ? `<button class="btn ok big" data-a="heim">🏠 Zurück nach Hause</button>` : ""}
      ${tage.length > 1 ? `<button class="btn big ${genau() ? "volt puls" : ""}" data-a="woche">🏢 ${tage.length} Arbeitstage offen<small class="fb-kl">${genau() ? "" : "jetzt, freitags oder am Jahresende"}</small></button>` : ""}
      <div class="kacheln">${["arbeit", "kunde", "material", "essen", ...(genau() ? ["privat"] : []), "sonst"].map((k) => `<button class="kachel ${k === "kunde" ? "volt" : ""}" data-art="${k}"><span>${ART[k].i}</span><b>${k === "arbeit" ? esc(c.ag || ART[k].t) : ART[k].t}</b></button>`).join("")}</div>
      <div class="card sprech"><label>🎤 Oder einfach erzählen<textarea class="fb-sag" rows="3" placeholder="„War mit Herrn Müller im Café Central essen, 10 Kilometer, fahre jetzt zurück“"></textarea></label><p class="hinweis">Ins Feld tippen, dann 🎤 auf der Tastatur. Keine Zeit? „Nur merken“, die App fragt später nach.</p><div class="grid2"><button class="btn" data-a="merken">⏳ Nur merken</button><button class="btn volt" data-a="sagen">✓ Eintragen</button></div></div>
      ${offenListe.length ? `<div class="card fb-entw"><h3>👉 Das fehlt noch</h3>${offenListe.map(([t], i) => `<button class="btn" data-p="${i}">${t}</button>`).join("")}</div>` : l.length ? `<p class="okk fb-ok">✓ Alles vollständig</p>` : ""}
      ${await sendeKarte()}
      ${buch && genau() ? `<a class="btn big" href="#fahrtenbuch">✍️ Ins Papierbuch übertragen (${buch})</a>` : ""}
      <div class="card"><h3>Kilometer</h3><table class="fb-tab"><tr><th></th><th>Monat</th><th>${j}</th></tr>${[["firma", "🔧 Firma"], ["arbeit", "🏢 Arbeit"], ...(genau() ? [["privat", "🏠 Privat"]] : [])].map(([k, t]) => `<tr><td>${t}</td><td>${km(sum(k, mon))}</td><td>${km(sum(k, j))}</td></tr>`).join("")}<tr><td>📅 Arbeitstage</td><td></td><td>${zahl(at, at % 1 ? 1 : 0)}</td></tr>${(() => { const x = !genau() && jahresKm(j, sum("firma", j), sum("arbeit", j)); return x ? `<tr><td>🏠 Privat (Rest)</td><td></td><td>${km(x.privat)}</td></tr><tr><td>🔢 Gefahren laut Tacho</td><td></td><td>${km(x.alle)}</td></tr>` : ""; })()}</table>${!genau() && !jahresKm(j, 0, 0) ? `<p class="muted" style="font-size:13px">Privat rechnet die App selbst aus, sobald du am Jahresende den Tacho notierst.</p>` : ""}
        <div class="row"><button class="btn sm" data-a="tacho">🔢 ${genau() ? "Tacho vergleichen" : "Tacho notieren"}</button><button class="btn sm" data-a="ein">⚙️ Einstellungen</button></div></div>
      <div class="card"><h3>Letzte Fahrten</h3>${l.length ? `<ul class="liste">${l.slice(-40).reverse().map((f) => `<li><a href="#" data-f="${f.id}" class="${f.storno ? "fb-weg" : ""}"><div><b>${ART[f.art].i} ${esc(f.rueck ? "Rückfahrt" : f.kunde || f.ziel || f.zweck)}</b><small>${dDE(f.datum)} ${f.zeit} · ${esc(f.zweck)}${f.verlauf.length ? " · geändert" : ""}</small></div><b>${f.km} km</b></a></li>`).join("")}</ul>` : `<p class="muted">Noch keine Fahrt.</p>`}</div>`;
    $$("[data-art]", el).forEach((b) => (b.onclick = () => eintragen(b.dataset.art)));
    $$("[data-f]", el).forEach((a) => (a.onclick = (e) => { e.preventDefault(); fahrtOeffnen(a.dataset.f); }));
    const wo = $('[data-a="woche"]', el); if (wo) wo.onclick = async () => { if (await arbeitswoche(await alleF())) S.route(); };
    if (weg) $('[data-a="heim"]', el).onclick = () => heim(weg);
    $('[data-a="tacho"]', el).onclick = abgleich; $('[data-a="ein"]', el).onclick = async () => { if (await einrichten()) S.route(); };
    const sg = $(".fb-sag", el), leer = () => { if (sg.value.trim()) return false; sg.focus(); toast("Bitte erst etwas sagen oder tippen"); return true; };
    $('[data-a="sagen"]', el).onclick = () => { if (leer()) return; const t = sg.value.trim(); sg.value = ""; sg.blur(); ansageLos(t); };
    $('[data-a="merken"]', el).onclick = () => { if (leer()) return; notizPut([...notizen(), { id: uid(), text: sg.value.trim(), datum: tag(), zeit: zeit() }]); toast("⏳ Gemerkt, mit Datum und Uhrzeit"); S.route(); };
    $$("[data-p]", el).forEach((b) => (b.onclick = () => offenListe[+b.dataset.p][1]()));
    sendeKnopf(el);
  }

  // ---------- Papierbuch: Zeile für Zeile wie im Fahrtenbuch 222 ----------
  async function buchSeite(el) {
    const l = (await alleF()).filter((f) => !f.buch && !f.storno), f = l[0];
    el.innerHTML = `<a href="#fahrten">‹ Fahrten</a><h1>✍️ Ins Papierbuch</h1>${f ? `<p class="muted">Noch ${l.length} ${l.length > 1 ? "Zeilen" : "Zeile"}. Abschreiben, dann „Steht im Buch“. Am besten jeden Abend, nicht erst am Monatsende.</p>
      <div class="card fb-buch">${[["Datum", dDE(f.datum)], ["Fahrzeit", f.zeit ? "ab " + f.zeit : f.rueck ? "Rückfahrt" : "deine übliche Zeit"], ["Route und Ziel", f.kl === "privat" ? "–" : `${f.start} → ${f.ziel}`], ["Zweck, Person", f.kl === "firma" ? [f.zweck, f.kunde].filter(Boolean).join(", ") : f.kl === "arbeit" ? "Arbeitsweg" : "Privatfahrt"], ["km-Stand Beginn", km(f.kmA)], ["Gefahrene km", `${f.km} bei „${f.kl === "firma" ? "gesch." : f.kl === "arbeit" ? "Wohn./Arbeit" : "privat"}“`], ["km-Stand Ende", km(f.kmE)]].map(([a, b]) => `<div><small>${a}</small><b>${esc(b)}</b></div>`).join("")}</div>
      ${f.verlauf.length ? `<p class="naechst">⚠️ <span>Diese Fahrt wurde in der App geändert. Steht sie schon im Buch, dort sauber durchstreichen und neu schreiben.</span></p>` : ""}<button class="btn volt big" data-a="ok">✓ Steht im Buch – nächste</button>` : `<div class="card"><h3>✅ Alles übertragen</h3><p class="muted">Dein Papierbuch ist auf dem Stand der App.</p></div>`}`;
    if (f) $('[data-a="ok"]', el).onclick = async () => { f.buch = true; const r = f.rev; await rq(store("fahrten", "readwrite").put(f)); f.rev = r; S.route(); };
    for (const x of (await alleF()).filter((y) => y.storno && !y.buch)) { x.buch = true; await rq(store("fahrten", "readwrite").put(x)); }
  }

  // ---------- Belege ----------
  async function belegNeu(art, vor = {}, alt = null) {
    if (!art) art = await dialog(`<p class="frage">📷 Was für ein Beleg?</p><div class="kacheln">${Object.entries(BELEG).map(([k, b]) => `<button class="kachel" data-v="${k}"><span>${b.i}</span><b>${b.t}</b></button>`).join("")}</div><div class="btns"><button class="btn" data-v="">Abbrechen</button></div>`);
    if (!art) return; const X = BELEG[art], d = alt ? { ...alt } : { id: uid(), art, datum: vor.datum || tag(), betrag: "", trinkgeld: "", ort: vor.ort || "", kunde: vor.kunde || "", was: "", anlass: "", bezahlt: "privat", fotos: [], unterschrift: "" }, blobs = [], w = (n) => (d[n] ? esc(typeof d[n] === "number" ? zahl(d[n]) : d[n]) : "");
    if (alt) for (const id of alt.fotos) { const p = await DB.foto(id); if (p) blobs.push(p.blob); }
    const res = await dialog(`<p class="frage">${X.i} ${X.t}</p>
      <div class="fb-fotos"></div><label class="btn volt big">📷 Beleg fotografieren<input type="file" accept="image/*" capture="environment" hidden data-foto></label><label class="btn sm" style="margin-top:8px">🖼 Aus Fotos oder Dateien<input type="file" accept="image/*,application/pdf" multiple hidden data-foto></label><p class="muted" style="font-size:13px;margin:6px 0 0">Langer Zettel? Einfach mehrere Fotos, von oben nach unten.</p>
      <div class="grid2"><label>Betrag €${art === "essen" ? " (Rechnung)" : ""}<input data-d="betrag" inputmode="decimal" value="${w("betrag")}" placeholder="0,00"></label><label>Datum<input type="date" data-d="datum" value="${d.datum}" max="${tag()}"></label></div>
      ${art === "essen" ? `<label>Trinkgeld €<input data-d="trinkgeld" inputmode="decimal" value="${w("trinkgeld")}" placeholder="0,00"></label>` : ""}
      <label>${X.ort}<input data-d="ort" value="${esc(d.ort)}"></label>
      <label>${art === "essen" ? "Wer war dein Gast? (Vor- und Nachname)" : "Für welchen Kunden? (wenn du es weißt)"}<input data-d="kunde" autocomplete="off" value="${esc(d.kunde)}"></label><div class="fb-treffer"></div>
      ${art === "essen" ? `<label>Anlass (genau!)<input data-d="anlass" value="${w("anlass")}" placeholder="z. B. Besprechung Elektroinstallation Küche"></label><p class="muted" style="font-size:13px">„Geschäftsessen“ allein reicht dem Finanzamt nicht. Dich selbst und deine Firma trägt die App automatisch ein. Auf den Zettel musst du nichts schreiben.</p>` : `<label>Was war es?<input data-d="was" value="${w("was")}" placeholder="z. B. Dübel und Kabel"></label>`}
      <label>Bezahlt mit</label><div class="fb-chips" data-g="bez"><button type="button" class="fb-chip ${d.bezahlt === "privat" ? "on" : ""}" data-w="privat">👛 privat / bar</button><button type="button" class="fb-chip ${d.bezahlt === "firma" ? "on" : ""}" data-w="firma">💳 Geschäftskonto</button></div>
      ${art === "essen" ? `<label>Unterschrift (mit dem Finger)</label><canvas class="fb-unt" width="900" height="260"></canvas><button type="button" class="btn sm" data-x="leer">Unterschrift löschen</button>` : ""}
      <div class="btns"><button class="btn volt big" data-x="ok">✓ Fertig</button><button class="btn" data-x="spaeter">⏳ Foto speichern, später ausfüllen</button><button class="btn" data-v="">Abbrechen</button></div>`, (dl, zu) => {
      const zeig = () => { $(".fb-fotos", dl).innerHTML = blobs.map((b, i) => `<div>${b.type === "application/pdf" ? `<span class="fb-pdf">📄 PDF</span>` : `<img src="${URL.createObjectURL(b)}" alt="">`}<button type="button" data-w="${i}">✕</button></div>`).join(""); $$(".fb-fotos button", dl).forEach((x) => (x.onclick = () => { blobs.splice(+x.dataset.w, 1); zeig(); })); };
      $$("[data-foto]", dl).forEach((i) => (i.onchange = async () => { for (const f of [...i.files]) blobs.push(f.type === "application/pdf" ? f : await S.verkleinern(f, 2000)); i.value = ""; zeig(); })); zeig();
      $$("[data-d]", dl).forEach((i) => (i.oninput = () => { d[i.dataset.d] = i.value; if (i.dataset.d === "kunde") { const letzt = d.kunde.split(",").pop().trim(), t = S.kundenSuche(letzt), b = $(".fb-treffer", dl); b.innerHTML = t.map((k, n) => `<button type="button" class="btn sm" data-i="${n}">👤 ${esc(S.kName(k))}</button>`).join(""); $$("[data-i]", b).forEach((x) => (x.onclick = () => { d.kunde = i.value = [...d.kunde.split(",").slice(0, -1).map((y) => y.trim()), S.kName(t[+x.dataset.i])].filter(Boolean).join(", "); b.innerHTML = ""; })); } }));
      $$('[data-g="bez"] button', dl).forEach((b) => (b.onclick = () => { d.bezahlt = b.dataset.w; $$('[data-g="bez"] button', dl).forEach((x) => x.classList.toggle("on", x === b)); }));
      const cv = $(".fb-unt", dl); let strich = false;
      if (cv) { const g = cv.getContext("2d"); g.lineWidth = 6; g.lineCap = g.lineJoin = "round"; g.strokeStyle = "#111"; const pos = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * cv.width, ((e.clientY - r.top) / r.height) * cv.height]; };
        let an = false; cv.onpointerdown = (e) => { e.preventDefault(); an = strich = true; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } g.beginPath(); g.moveTo(...pos(e)); }; cv.onpointermove = (e) => { if (an) { g.lineTo(...pos(e)); g.stroke(); } }; cv.onpointerup = cv.onpointercancel = () => (an = false);
        $('[data-x="leer"]', dl).onclick = () => { g.clearRect(0, 0, cv.width, cv.height); strich = false; }; }
      if (cv && d.unterschrift) { const im = new Image(); im.onload = () => { cv.getContext("2d").drawImage(im, 0, 0); strich = true; }; im.src = d.unterschrift; }
      $('[data-x="spaeter"]', dl).onclick = () => { if (!blobs.length) return toast("Bitte zuerst den Beleg fotografieren"); d.betrag = Math.round(num(d.betrag) * 100) / 100; d.trinkgeld = Math.round(num(d.trinkgeld) * 100) / 100; if (cv && strich) d.unterschrift = cv.toDataURL("image/png"); d.entwurf = true; zu("ok"); };
      const fehlt = (n, t) => { const f = $(`[data-d="${n}"]`, dl); f.focus(); toast(t, 3200); };
      $('[data-x="ok"]', dl).onclick = () => {
        if (!blobs.length) return toast("Bitte zuerst den Beleg fotografieren"); d.betrag = Math.round(num(d.betrag) * 100) / 100; d.trinkgeld = Math.round(num(d.trinkgeld) * 100) / 100;
        if (!d.betrag) return fehlt("betrag", "Bitte den Betrag eintragen"); if (!d.ort.trim()) return fehlt("ort", "Bitte eintragen: " + X.ort);
        if (art === "essen") { if (!d.kunde.trim()) return fehlt("kunde", "Wer war dabei?"); if (d.anlass.trim().length < 8) return fehlt("anlass", "Bitte den Anlass genau eintragen"); if (!strich) return toast("Bitte unterschreiben"); d.unterschrift = cv.toDataURL("image/png"); }
        d.entwurf = false; zu("ok");
      };
    });
    if (res !== "ok") return; const fertig = new Date().toISOString(); d.fotos = []; if (alt) for (const id of alt.fotos) await DB.fotoDel(id);
    for (const b of blobs) { const id = uid(); await DB.fotoPut({ id, blob: b }); d.fotos.push(id); }
    await put("belege", { ...d, erstellt: d.erstellt || fertig }); toast(d.entwurf ? "✓ Foto gespeichert, Rest später" : "✓ Beleg fertig"); location.hash === "#belege" ? S.route() : (location.hash = "belege");
  }
  async function belegSeite(el) {
    const l = await alleB(), entw = l.filter((b) => b.entwurf);
    el.innerHTML = `<div class="row"><h1 class="grow">📷 Belege</h1><a class="btn sm" href="#fahrtinfo/bewirtung">❓ So geht's</a></div><p class="muted">Fotografieren, Betrag eintippen, fertig. Dein Mac legt den Beleg in den richtigen Ordner.</p><button class="btn volt big" data-a="neu">📷 Neuer Beleg</button>${entw.length ? `<div class="card fb-entw"><h3>⏳ Noch ausfüllen (${entw.length})</h3><p class="muted">Am besten noch am selben Tag, Essen mit Kunden spätestens nach 10 Tagen.</p>${entw.map((b) => `<button class="btn big" data-e="${b.id}">${BELEG[b.art].i} ${esc(b.ort || BELEG[b.art].t)} · ${dDE(b.datum)}</button>`).join("")}</div>` : ""}${await sendeKarte()}
      <div class="card"><h3>Meine Belege</h3>${l.length ? `<ul class="liste">${l.filter((b) => !b.entwurf).slice(0, 60).map((b) => `<li><a href="#" data-b="${b.id}"><div><b>${BELEG[b.art].i} ${esc(b.ort)}</b><small>${dDE(b.datum)}${b.kunde ? " · " + esc(b.kunde) : ""}</small></div><div style="text-align:right"><b>${eur(b.betrag + b.trinkgeld)}</b>${offen(b) ? `<small>noch hier</small>` : `<small style="color:var(--ok)">✓ gesendet</small>`}</div></a></li>`).join("")}</ul>` : `<p class="muted">Noch kein Beleg.</p>`}</div>
      <p class="muted" style="font-size:13px">💡 Auch nach dem Senden bleibt alles auf diesem Handy gespeichert. Das Papier trotzdem aufheben und abheften.</p>`;
    $('[data-a="neu"]', el).onclick = () => belegNeu();
    $$("[data-e]", el).forEach((x) => (x.onclick = () => { const b = l.find((y) => y.id === x.dataset.e); belegNeu(b.art, {}, b); }));
    $$("[data-b]", el).forEach((a) => (a.onclick = async (e) => {
      e.preventDefault(); const b = l.find((x) => x.id === a.dataset.b), u = []; for (const id of b.fotos) u.push(await S.fotoURL(id));
      const v = await dialog(`<p class="frage">${BELEG[b.art].i} ${esc(b.ort)} · ${eur(b.betrag + b.trinkgeld)}</p><p class="muted">${dDE(b.datum)} ${esc([b.kunde, b.anlass || b.was].filter(Boolean).join(" · "))}</p>${u.filter(Boolean).map((x) => `<img class="bigimg" src="${x}" alt="">`).join("")}<div class="btns">${offen(b) && !b.sent ? `<button class="btn danger" data-v="weg">🗑 Löschen</button>` : ""}<button class="btn" data-v="">Schließen</button></div>`);
      if (v === "weg" && (await frage("Beleg wirklich löschen?", "", [["ja", "Ja, löschen", "danger"], ["", "Nein"]])) === "ja") { for (const id of b.fotos) await DB.fotoDel(id); await rq(store("belege", "readwrite").delete(b.id)); S.route(); }
    }));
    sendeKnopf(el);
  }

  // ---------- An den Mac ----------
  async function offene() { return { f: (await alleF()).filter(offen), b: (await alleB()).filter((x) => offen(x) && !x.entwurf) }; }
  async function sendeKarte() { const { f, b } = await offene(), tz = !!(cfg() || {}).cfgOffen, n = f.length + b.length + tz; return n ? `<button class="btn big fb-send" data-a="send">📤 An den Mac senden<small>${[f.length && `${f.length} Fahrt${f.length > 1 ? "en" : ""}`, b.length && `${b.length} Beleg${b.length > 1 ? "e" : ""}`, tz && "Tachostand"].filter(Boolean).join(", ")}</small></button>` : `<p class="okk fb-ok">✓ Alles gesendet</p>${(await alleF()).length + (await alleB()).length ? `<button class="btn sm fb-nochmal" data-a="nochmal">🔁 Unsicher? Alles nochmal senden</button>` : ""}`; }
  function sendeKnopf(el) { const b = $('[data-a="send"]', el); if (b) b.onclick = senden; const n = $('[data-a="nochmal"]', el); if (n) n.onclick = allesNochmal; }
  // Zur Sicherheit: alles noch einmal schicken. Der Mac erkennt Bekanntes und legt nichts doppelt an.
  async function allesNochmal() {
    if ((await frage("🔁 Alles nochmal an den Mac senden?", "Das schadet nie: Was schon da ist, legt der Mac nicht doppelt ab. Gut, wenn du unsicher bist.", [["ja", "Ja, alles senden", "volt big"], ["", "Abbrechen"]])) === "ja") senden(true);
  }
  async function senden(alles) {
    const aF = await alleF(), aB = (await alleB()).filter((x) => !x.entwurf), { f, b } = alles === true ? { f: aF, b: aB } : await offene(); toast("Wird vorbereitet …"); const alsURL = (x) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(x); });
    const belege = []; for (const x of b) { const bilder = []; for (const id of x.fotos) { const p = await DB.foto(id); if (p) bilder.push(await alsURL(p.blob)); } belege.push({ ...x, bilder }); }
    const c = cfg(), jetzt = new Date(), name = `Handy_${tag(jetzt)}_${zeit(jetzt).replace(":", "-")}_${uid().slice(-4)}.json`;
    const file = new File([JSON.stringify({ format: "slater-handy-v1", erstellt: jetzt.toISOString(), auto: c && { kennz: c.kennz, startKm: c.startKm, startDatum: c.startDatum, agKm: c.agKm, ag: c.ag, modus: c.modus || "einfach", tachos: c.tachos || [] }, fahrten: f, belege, alle: { fahrten: aF.map((x) => x.id), belege: aB.map((x) => x.id) } })], name, { type: "application/json" });
    // Der Teilen-Dialog braucht einen frischen Fingertipp (iOS) – darum ein zweiter Knopf, wenn das Vorbereiten gedauert hat
    const ok = await dialog(`<p class="frage">📤 An den Mac senden</p><ol class="fb-schritte"><li>Auf <b>„Senden“</b> tippen.</li><li><b>„In Dateien sichern“</b> wählen.</li><li>Ordner <b>iCloud Drive → Elektro Slater → Mobil → Eingang</b>, dann <b>Sichern</b>.</li></ol><p class="muted">Beim nächsten Mal ist der Ordner schon gewählt.</p><div class="btns"><button class="btn volt big" data-x="los">📤 Senden</button><button class="btn" data-v="">Abbrechen</button></div>`, (dl, zu) => {
      $('[data-x="los"]', dl).onclick = async () => { try { if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file] }); else { const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = name; a.click(); } zu("ok"); } catch (e) { if (e.name !== "AbortError") toast("Hat nicht geklappt, bitte nochmal"); } };
    });
    if (ok !== "ok") return;
    if ((await frage("Hast du auf „Sichern“ getippt?", "Dann holt der Mac die Datei von selbst ab.", [["ja", "✓ Ja, gesichert", "volt big"], ["", "Nein, nochmal"]])) !== "ja") return;
    for (const x of f) { x.sent = x.rev; await rq(store("fahrten", "readwrite").put(x)); } for (const x of b) { x.sent = x.rev; await rq(store("belege", "readwrite").put(x)); }
    if (cfg() && cfg().cfgOffen) cfgPut({ ...cfg(), cfgOffen: false });
    toast("✓ Erledigt"); S.route();
  }
  Object.assign(S.seiten, { fahrten: fahrtenSeite, belege: belegSeite, fahrtenbuch: buchSeite });
  S._test = { ansage, num };
})();
