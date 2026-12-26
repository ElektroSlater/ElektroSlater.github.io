// automatisch erzeugt (tools/mobil-geraete.py) – nicht von Hand ändern
// ---- anleitung-bilder.js
// Skizzen für die METRALINE-Anleitung (SVG). Bewusst einfache, klare Zeichnungen statt Fotos:
// Leitungsfarben wie am Gerät: rot = L, blau = N, grün = PE.
window.AnleitungBilder = (function () {
  const C = { L: "#e5484d", N: "#2f7fe0", PE: "#22a559", gn: "#7ac943", ink: "#1b2129", wand: "#efe9df", boden: "#c9a77c", metall: "#b9c0c8", kupfer: "#c8833f", txt: "#1b2129", warn: "#ff6b4a", ok: "#1f9d55" };
  const wrap = (inner, h = 460, bg = C.wand) => `<svg viewBox="0 0 800 ${h}" xmlns="http://www.w3.org/2000/svg" class="gsvg" font-family="Inter, sans-serif"><rect width="800" height="${h}" rx="14" fill="${bg}"/>${inner}</svg>`;
  const t = (x, y, s, { size = 15, w = 600, fill = C.txt, anchor = "start" } = {}) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${w}" fill="${fill}" text-anchor="${anchor}">${s}</text>`;
  const label = (x, y, s, col = C.ink) => { const w = s.length * 7.4 + 18; return `<g><rect x="${x}" y="${y - 15}" width="${w}" height="22" rx="11" fill="#fff" stroke="${col}" stroke-width="1.5"/>${t(x + 9, y + 1, s, { size: 12.5, fill: col })}</g>`; };
  const nr = (x, y, n) => `<circle cx="${x}" cy="${y}" r="13" fill="#ffd23c" stroke="#1a1400" stroke-width="1.5"/>${t(x, y + 5, n, { size: 14, w: 800, anchor: "middle", fill: "#1a1400" })}`;
  const kabel = (d, col, w = 4) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

  // METRALINE MF (vereinfacht): grüner Rahmen, Display, Buchsen oben L/N/PE
  function geraet(x, y, s = 1, { anzeige = ["Spannung", "U L-N  230 V"], buchsen = true } = {}) {
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <rect x="0" y="0" width="150" height="250" rx="22" fill="${C.gn}"/>
      <rect x="10" y="10" width="130" height="230" rx="16" fill="#20262d"/>
      <rect x="22" y="62" width="106" height="78" rx="4" fill="#dfe8f1"/><rect x="22" y="62" width="106" height="14" fill="${C.gn}"/>
      ${t(26, 73, anzeige[0], { size: 9.5, w: 700, fill: "#0b3d16" })}${anzeige.slice(1).map((z, i) => t(26, 92 + i * 14, z, { size: 10, w: 600, fill: "#1b2129" })).join("")}
      <rect x="28" y="22" width="22" height="16" rx="4" fill="#0e1215"/><rect x="64" y="20" width="22" height="34" rx="6" fill="#0e1215"/>${t(75, 42, "FUNC", { size: 6.5, fill: C.gn, anchor: "middle" })}<rect x="100" y="22" width="22" height="16" rx="4" fill="#0e1215"/>
      <circle cx="75" cy="192" r="22" fill="${C.gn}"/>${t(75, 195, "START", { size: 8, w: 800, fill: "#0b2a10", anchor: "middle" })}
      <rect x="66" y="152" width="18" height="14" rx="3" fill="#0e1215"/><rect x="66" y="219" width="18" height="12" rx="3" fill="#0e1215"/><rect x="38" y="185" width="14" height="16" rx="3" fill="#0e1215"/><rect x="98" y="185" width="14" height="16" rx="3" fill="#0e1215"/>
      <rect x="20" y="152" width="16" height="14" rx="3" fill="#0e1215"/><rect x="20" y="214" width="16" height="16" rx="3" fill="#0e1215"/>
      ${buchsen ? `<circle cx="38" cy="-2" r="8" fill="${C.L}" stroke="#111" stroke-width="2"/><circle cx="62" cy="-2" r="8" fill="${C.N}" stroke="#111" stroke-width="2"/><circle cx="88" cy="-2" r="8" fill="${C.PE}" stroke="#111" stroke-width="2"/><circle cx="112" cy="-2" r="8" fill="#8b939b" stroke="#111" stroke-width="2"/>` : ""}
    </g>`;
  }
  // Elektriker (stilisierte Figur, keine echte Person)
  function mann(x, y, s = 1, { arm = "vor" } = {}) {
    const armPfad = arm === "vor" ? "M58 92 L100 120 L128 112" : arm === "unten" ? "M58 92 L70 150 L78 185" : "M58 92 L95 70 L120 50";
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <circle cx="50" cy="40" r="22" fill="#e9c7a6"/><path d="M27 36 Q50 6 73 36 L73 30 Q50 0 27 30 Z" fill="#ffd23c"/><rect x="26" y="30" width="48" height="8" rx="3" fill="#e0b62a"/>
      <path d="M22 75 Q50 62 78 75 L84 190 L16 190 Z" fill="#2b3440"/><rect x="30" y="82" width="40" height="12" rx="2" fill="#ffd23c" opacity=".9"/>
      ${kabel(armPfad, "#2b3440", 15)}${kabel("M42 92 L20 140 L28 178", "#2b3440", 15)}
      <rect x="20" y="186" width="24" height="96" rx="8" fill="#3d4652"/><rect x="56" y="186" width="24" height="96" rx="8" fill="#3d4652"/>
      <rect x="14" y="276" width="34" height="12" rx="5" fill="#111"/><rect x="54" y="276" width="34" height="12" rx="5" fill="#111"/>
    </g>`;
  }
  function steckdose(x, y, s = 1, { adapter = false } = {}) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-38" y="-38" width="76" height="76" rx="10" fill="#fbfbf9" stroke="#bfc4c9" stroke-width="2"/><circle r="28" fill="#f1f1ee" stroke="#c9cdd1" stroke-width="2"/>
      <rect x="-4" y="-30" width="8" height="10" fill="${C.metall}"/><rect x="-4" y="20" width="8" height="10" fill="${C.metall}"/><circle cx="-11" r="4.5" fill="#333"/><circle cx="11" r="4.5" fill="#333"/>
      ${adapter ? `<circle r="24" fill="#1d1f22"/><rect x="-7" y="-4" width="14" height="40" rx="4" fill="#1d1f22"/>` : ""}</g>`;
  }
  function verteiler(x, y, { lsAnz = 6, fi = true, nGeloest = -1, pe = true, titel = "Unterverteilung" } = {}) {
    let g = `<g transform="translate(${x} ${y})"><rect width="300" height="300" rx="10" fill="#f7f7f4" stroke="#aeb5bd" stroke-width="3"/>${t(150, 24, titel, { size: 13, anchor: "middle", fill: "#55606c" })}<rect x="20" y="40" width="260" height="10" fill="#c3c9cf"/>`;
    let px = 30;
    if (fi) { g += `<rect x="${px}" y="54" width="54" height="84" rx="4" fill="#fff" stroke="#8b939b" stroke-width="2"/>${t(px + 27, 82, "FI", { size: 14, w: 800, anchor: "middle" })}${t(px + 27, 100, "30 mA", { size: 9, anchor: "middle", fill: "#55606c" })}<rect x="${px + 8}" y="108" width="12" height="8" fill="#ffd23c"/>${t(px + 32, 116, "T", { size: 9 })}`; px += 62; }
    for (let i = 0; i < lsAnz; i++) { g += `<rect x="${px}" y="54" width="28" height="84" rx="3" fill="#fff" stroke="#8b939b" stroke-width="2"/><rect x="${px + 8}" y="80" width="12" height="22" rx="2" fill="#2b3440"/>${t(px + 14, 128, "B16", { size: 8.5, anchor: "middle", fill: "#55606c" })}`; px += 33; }
    g += `<rect x="20" y="166" width="260" height="22" rx="3" fill="#dfe4ea"/>${t(28, 181, "N-Klemmen", { size: 10.5, fill: C.N })}`;
    for (let i = 0; i < 8; i++) { const dx = 110 + i * 21; g += `<rect x="${dx}" y="169" width="15" height="16" rx="2" fill="${i === nGeloest ? "#fff" : "#9fb8d6"}" stroke="${C.N}" stroke-width="1.5"/>`; }
    if (pe) { g += `<rect x="20" y="214" width="260" height="22" rx="3" fill="#dfe4ea"/>${t(28, 229, "PE-Schiene", { size: 10.5, fill: C.PE })}<rect x="110" y="220" width="160" height="10" rx="3" fill="${C.kupfer}"/>`; }
    for (let i = 0; i < 6; i++) g += kabel(`M${60 + i * 36} 300 L${60 + i * 36} 250`, "#8b939b", 5);
    return g + "</g>";
  }
  const krokodil = (x, y, col, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0 L26 -6 L44 -2 L26 4 Z" fill="${col}" stroke="#111" stroke-width="1"/><rect x="-16" y="-5" width="18" height="10" rx="3" fill="${col}"/></g>`;
  const pruefspitze = (x, y, col, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-40" y="-6" width="38" height="12" rx="5" fill="${col}"/><rect x="-2" y="-3" width="16" height="6" rx="2" fill="#8b939b"/><path d="M14 -1.5 L26 0 L14 1.5 Z" fill="#555"/></g>`;
  const warnDreieck = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -20 L22 18 L-22 18 Z" fill="#ffd23c" stroke="#1a1400" stroke-width="2.5" stroke-linejoin="round"/>${t(0, 13, "!", { size: 22, w: 900, anchor: "middle", fill: "#1a1400" })}</g>`;
  const durch = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="16" fill="none" stroke="${C.warn}" stroke-width="4"/><path d="M-11 -11 L11 11" stroke="${C.warn}" stroke-width="4"/></g>`;

  // ---------- Bilder ----------
  const B = {};
  B.zubehoer = () => wrap(`
    ${geraet(40, 70, 1.05)}${t(30, 40, "Buchsen oben:", { size: 14 })}${label(30, 352, "rot = L", C.L)}${label(118, 352, "blau = N", C.N)}${label(30, 382, "grün = PE", C.PE)}${label(130, 382, "grau = S", "#55606c")}${t(30, 418, "grau nur für Erdungsmessung", { size: 11.5, w: 500, fill: "#55606c" })}
    ${t(250, 40, "Dein Zubehör", { size: 17, w: 800 })}
    ${kabel("M260 85 C 330 60, 360 110, 430 85", C.L)}${kabel("M260 100 C 330 75, 360 125, 430 100", C.PE)}${kabel("M260 115 C 330 90, 360 140, 430 115", C.N)}${t(450, 105, "① 3 Messleitungen 1 m", { size: 14 })}
    <g transform="translate(272 175)"><rect x="-14" y="-18" width="44" height="36" rx="8" fill="#1d1f22"/>${kabel("M30 0 L90 0", "#1d1f22", 8)}${kabel("M90 0 L140 -16", C.L, 4)}${kabel("M90 0 L140 0", C.PE, 4)}${kabel("M90 0 L140 16", C.N, 4)}</g>${t(450, 180, "② Schuko-Messadapter (Steckdosen)", { size: 14 })}
    ${pruefspitze(300, 245, C.L, 0)}${pruefspitze(350, 245, C.PE, 0)}${pruefspitze(400, 245, C.N, 0)}${t(450, 250, "③ Prüfspitzen (aufstecken)", { size: 14 })}
    ${krokodil(270, 310, C.L)}${krokodil(325, 310, C.PE)}${krokodil(380, 310, C.N)}${t(450, 315, "④ Krokodilklemmen (aufstecken)", { size: 14 })}
    ${kabel("M262 370 C 300 350, 340 395, 380 370", "#1d1f22", 6)}<rect x="372" y="362" width="34" height="14" rx="6" fill="#1d1f22"/><circle cx="388" cy="369" r="4" fill="${C.L}"/>${t(450, 375, "⑤ Leitung mit Prüftaste (Start am Griff)", { size: 14 })}
    <circle cx="300" cy="425" r="22" fill="#2a3db0"/><circle cx="300" cy="425" r="10" fill="${C.PE}"/>${kabel("M322 425 C 350 405, 370 445, 410 425", C.PE, 3)}${t(450, 430, "⑥ 50-m-Trommel (Schutzleiter-Messung)", { size: 14 })}`);

  B.tasten = () => wrap(`
    ${t(30, 38, "Tasten am METRALINE MF", { size: 17, w: 800 })}
    <g transform="translate(120 60)"><rect width="560" height="360" rx="34" fill="${C.gn}"/><rect x="14" y="14" width="532" height="332" rx="26" fill="#20262d"/>
      <rect x="190" y="40" width="180" height="120" rx="6" fill="#dfe8f1"/><rect x="190" y="40" width="180" height="20" fill="${C.gn}"/>${t(198, 55, "Spannung", { size: 12, w: 700, fill: "#0b3d16" })}${t(198, 84, "U L-N   230 V", { size: 13 })}${t(198, 104, "U L-PE  230 V", { size: 13 })}${t(198, 124, "U N-PE    0 V", { size: 13 })}
      ${[[50, 50, "esc"], [50, 100, "set ⚙"], [50, 150, "light"], [440, 60, "FUNC ▲▼"], [440, 130, "ein/aus"]].map(([x, y, s]) => `<rect x="${x}" y="${y}" width="80" height="36" rx="8" fill="#0e1215"/>${t(x + 40, y + 23, s, { size: 12, fill: C.gn, anchor: "middle" })}`).join("")}
      ${[[50, 200, "? help"], [50, 250, "zero"], [50, 300, "save"]].map(([x, y, s]) => `<rect x="${x}" y="${y}" width="80" height="36" rx="8" fill="#0e1215"/>${t(x + 40, y + 23, s, { size: 12, fill: C.gn, anchor: "middle" })}`).join("")}
      <circle cx="280" cy="262" r="46" fill="${C.gn}"/>${t(280, 260, "START", { size: 15, w: 800, fill: "#0b2a10", anchor: "middle" })}${t(280, 278, "enter", { size: 11, fill: "#0b2a10", anchor: "middle" })}
      ${[[262, 186, "▲"], [262, 312, "▼"], [190, 248, "◀"], [334, 248, "▶"]].map(([x, y, s]) => `<rect x="${x}" y="${y}" width="36" height="30" rx="6" fill="#0e1215"/>${t(x + 18, y + 21, s, { size: 14, fill: C.gn, anchor: "middle" })}`).join("")}
    </g>
    ${t(30, 438, "FUNC = Messart · ▲▼ = Zeile · ◀▶ = Wert ändern · START = messen/bestätigen", { size: 13, w: 500 })}${t(30, 456, "save = speichern · zero = Messleitung abgleichen · ? = Hilfebild · (Anordnung vereinfacht)", { size: 13, w: 500 })}`, 472);

  B.ablauf = () => {
    const box = (x, y, w, n, titel, sub, col) => `<g><rect x="${x}" y="${y}" width="${w}" height="74" rx="12" fill="#fff" stroke="${col}" stroke-width="2.5"/>${nr(x + 22, y + 24, n)}${t(x + 44, y + 29, titel, { size: 14.5, w: 700 })}${t(x + 16, y + 56, sub, { size: 12, w: 500, fill: "#55606c" })}</g>`;
    return wrap(`
      ${t(30, 36, "Reihenfolge bei der Neuinstallation (DIN VDE 0100-600)", { size: 17, w: 800 })}
      <rect x="20" y="52" width="370" height="380" rx="14" fill="#e3ecf6"/>${t(36, 76, "SPANNUNGSFREI  (LS aus, gesichert)", { size: 13, w: 800, fill: C.N })}
      ${box(36, 90, 338, "1", "Besichtigen", "Checkliste im Prüfprotokoll abhaken", C.N)}
      ${box(36, 176, 338, "2", "Schutzleiter RPE", "Erdungsschiene ↔ jede Steckdose/Leuchte", C.N)}
      ${box(36, 262, 338, "3", "Isolation Riso 500 V", "im Verteiler je Stromkreis · Geräte ab!", C.N)}
      ${t(36, 368, "→ alle Steckdosen in EINER Runde, dann", { size: 12.5, w: 600, fill: "#334" })}${t(36, 388, "    alle Stromkreise im Verteiler.", { size: 12.5, w: 600, fill: "#334" })}
      <rect x="410" y="52" width="370" height="380" rx="14" fill="#fde9e4"/>${t(426, 76, "UNTER SPANNUNG  (LS + FI ein)", { size: 13, w: 800, fill: C.L })}
      ${box(426, 90, 338, "4", "Spannung + Zs je Steckdose", "Schuko-Adapter · Modus RCD (FI hält)", C.L)}
      ${box(426, 176, 338, "5", "FI-Test (Auto)", "1× je FI an einer Steckdose dahinter", C.L)}
      ${box(426, 262, 338, "6", "Drehfeld · Funktion", "Herd/CEE rechts · Prüftaste FI drücken", C.L)}
      ${box(426, 348, 338, "7", "Speichern → App → Protokoll", "L_ID am Gerät = Stromkreis-Nr.", C.ok)}`);
  };

  B.keller = () => wrap(`
    <rect x="0" y="250" width="800" height="210" fill="#d9d4ca"/><rect x="0" y="0" width="800" height="250" fill="${C.wand}"/>
    ${t(24, 36, "Wohnung (OG)", { size: 15, w: 800 })}${t(24, 278, "Keller · Hausanschlussraum", { size: 15, w: 800 })}<rect x="0" y="246" width="800" height="8" fill="#9a8f80"/>
    <g transform="translate(60 330)"><rect width="220" height="34" rx="4" fill="#cfd5db" stroke="#8b939b" stroke-width="2"/><rect x="12" y="10" width="196" height="14" rx="3" fill="${C.kupfer}"/>${[0, 1, 2, 3, 4].map((i) => `<circle cx="${30 + i * 40}" cy="17" r="5" fill="#7a4b1f"/>`).join("")}</g>
    ${kabel("M100 364 L100 392", "#6b8e23", 5)}${kabel("M140 364 L140 392", "#6b8e23", 5)}${label(60, 416, "Haupterdungsschiene / PAS")}${t(60, 446, "Leitungen zu Wasser · Heizung · Fundamenterder", { size: 11.5, w: 500, fill: "#55606c" })}
    ${krokodil(236, 336, C.PE, -20)}
    <circle cx="330" cy="330" r="34" fill="#2a3db0"/><circle cx="330" cy="330" r="14" fill="${C.PE}"/>${label(370, 300, "50-m-Trommel → blaue Buchse (N)", C.N)}
    ${kabel("M252 330 C 280 345, 300 345, 312 333", C.PE, 3)}${kabel("M350 304 C 430 260, 540 240, 580 150 S 630 40, 638 66", C.PE, 3)}
    ${geraet(600, 70, 0.62, { anzeige: ["Durchgang LowΩ", "R  0,18 Ω", "Grenzw. 1,0 Ω"] })}
    ${mann(470, 18, 0.72, { arm: "vor" })}${steckdose(420, 120, 0.7)}${pruefspitze(450, 118, C.L, 180)}
    ${kabel("M624 66 C 600 30, 520 90, 492 116", C.L, 3)}${label(630, 300, "rot = Prüfpunkt", C.L)}${label(630, 330, "blau = Schiene", C.N)}
    ${nr(60, 300, "1")}${t(80, 305, "Klemme an die Schiene (MPEC)", { size: 13 })}${nr(560, 40, "2")}${t(580, 45, "rot an PE-Kontakt (PCC)", { size: 13 })}${nr(560, 240, "3")}${t(580, 245, "START → Wert speichern", { size: 13 })}`);

  B.riso = () => wrap(`
    ${verteiler(40, 60, { fi: false, lsAnz: 6, nGeloest: 2, titel: "Alter Verteiler (nur LS)" })}
    ${t(40, 40, "Isolationsmessung je Stromkreis", { size: 17, w: 800 })}
    ${krokodil(142, 384, C.L, -90)}${kabel("M142 400 L142 440", C.L, 4)}${t(160, 426, "rot an L-Abgang (LS aus)", { size: 12 })}
    <rect x="196" y="225" width="15" height="16" rx="2" fill="#fff" stroke="${C.N}" stroke-width="2" stroke-dasharray="3 2"/>${t(150, 214, "N des Kreises gelöst", { size: 11, fill: C.N })}
    ${krokodil(322, 274, C.N, 0)}${t(232, 302, "blau an PE-Schiene", { size: 11, fill: C.N })}
    ${geraet(380, 150, 0.62, { anzeige: ["Isolationswiderst.", "R  >999 MΩ", "500 V · 1,0 MΩ"] })}
    ${kabel("M403 150 C 470 250, 440 450, 330 452 S 170 456, 142 440", C.L, 3)}${kabel("M418 150 C 420 130, 360 260, 342 274", C.N, 3)}${t(40, 486, "Zweimal messen: rot an L, dann rot an N – blau bleibt an PE", { size: 13, w: 700 })}
    <g transform="translate(530 60)"><rect width="250" height="380" rx="12" fill="#fff" stroke="${C.warn}" stroke-width="2.5"/>${warnDreieck(34, 34, 0.9)}${t(64, 40, "VORHER AB/AUS:", { size: 14, w: 800, fill: C.warn })}
      ${["Geschirrspüler, Waschmaschine", "Kühl-/Gefrierschrank", "Herd/Kochfeld: abklemmen!", "Durchlauferhitzer, Boiler", "LED-Leuchten/Trafos abklemmen", "Dimmer, Bewegungsmelder", "Smart-Home, USB-Steckdosen", "Rauchmelder 230 V, Klingeltrafo", "Überspannungsschutz (SPD)", "Brandschutzschalter (AFDD)", "Router, Heizungssteuerung"].map((s, i) => `${durch(26, 78 + i * 28, 0.5)}${t(44, 83 + i * 28, s, { size: 12, w: 500 })}`).join("")}
    </g>`, 500);

  B.steckdose = () => wrap(`
    ${t(30, 38, "Steckdose: Spannung + Schleifenimpedanz (FI löst nicht aus)", { size: 17, w: 800 })}
    ${steckdose(190, 220, 1.6, { adapter: true })}
    ${kabel("M190 280 C 190 340, 260 380, 330 360", "#1d1f22", 9)}${kabel("M330 360 C 400 350, 400 40, 473 52", C.L, 4)}${kabel("M330 363 C 406 354, 410 28, 492 50", C.N, 4)}${kabel("M330 366 C 412 358, 420 16, 511 50", C.PE, 4)}
    ${geraet(445, 60, 0.75, { anzeige: ["Schleifenimp. RCD", "Z   0,62 Ω", "Isc  371 A  OK"] })}
    ${mann(620, 130, 0.95, { arm: "unten" })}
    ${nr(60, 110, "1")}${t(80, 115, "Adapter einstecken", { size: 13 })}${nr(60, 380, "2")}${t(80, 385, "U L-N ≈ 230 V · N-PE ≈ 0 V", { size: 13 })}${nr(60, 420, "3")}${t(80, 425, "Modus RCD → START → save", { size: 13 })}`);

  B.fi = () => wrap(`
    ${verteiler(30, 70, { fi: true, lsAnz: 5, titel: "Unterverteilung mit FI" })}${t(30, 46, "FI-Prüfung (Auto) – einmal je FI", { size: 17, w: 800 })}
    ${steckdose(470, 140, 1.2, { adapter: true })}${kabel("M470 190 C 470 250, 520 190, 536 128", "#1d1f22", 8)}${kabel("M536 128 C 548 100, 580 110, 587 144", C.L, 3)}${kabel("M536 128 C 556 96, 598 104, 605 144", C.N, 3)}${kabel("M536 128 C 562 92, 616 100, 623 144", C.PE, 3)}${geraet(560, 150, 0.72, { anzeige: ["RCD Auto", "x1  23 ms   OK", "x5  11 ms   OK"] })}
    ${kabel("M330 150 C 380 150, 400 140, 430 140", "#8b939b", 3)}${t(352, 130, "löst aus", { size: 12, fill: C.warn })}
    ${nr(380, 330, "1")}${t(400, 335, "START – FI fliegt", { size: 13 })}${nr(380, 365, "2")}${t(400, 370, "FI wieder einschalten", { size: 13 })}${nr(380, 400, "3")}${t(400, 405, "Gerät misst weiter (6–8 Schritte)", { size: 13 })}${nr(380, 435, "4")}${t(400, 440, "Am Ende: save · Prüftaste T drücken", { size: 13 })}`);

  B.drehfeld = () => wrap(`
    ${t(30, 38, "Drehfeld am Herdanschluss / CEE-Dose (spannungsführend)", { size: 17, w: 800 })}
    <g transform="translate(120 80)"><rect width="220" height="220" rx="16" fill="#fbfbf9" stroke="#bfc4c9" stroke-width="3"/>${["L1", "L2", "L3", "N", "PE"].map((s, i) => `<rect x="${24 + i * 36}" y="80" width="28" height="44" rx="4" fill="#dfe4ea" stroke="#8b939b"/>${t(38 + i * 36, 146, s, { size: 12, anchor: "middle" })}`).join("")}${t(110, 40, "Herdanschlussdose", { size: 13, anchor: "middle", fill: "#55606c" })}</g>
    ${krokodil(158, 192, C.L, -90)}${krokodil(194, 192, C.N, -90)}${krokodil(230, 192, C.PE, -90)}
    ${kabel("M158 150 C 200 60, 400 60, 500 120", C.L, 3)}${kabel("M194 150 C 240 80, 420 80, 520 122", C.N, 3)}${kabel("M230 150 C 280 100, 440 100, 540 124", C.PE, 3)}
    ${geraet(470, 130, 0.72, { anzeige: ["Spannung", "U 1-2   400 V", "Folge   1-2-3"] })}
    ${t(120, 360, "rot → L1 · blau → L2 · grün → L3  (immer gleich anklemmen)", { size: 13 })}${t(120, 386, "„1-2-3“ = Rechtsdrehfeld = in Ordnung", { size: 13, fill: C.ok })}`);

  B.speichern = () => wrap(`
    ${t(30, 38, "Messung speichern (Taste save)", { size: 17, w: 800 })}
    <g transform="translate(40 70)"><rect width="330" height="250" rx="10" fill="#dfe8f1" stroke="#8b939b" stroke-width="2"/><rect width="330" height="30" rx="10" fill="${C.gn}"/>${t(14, 21, "Speicher  Nr. 12", { size: 14, w: 800, fill: "#0b3d16" })}
      ${[["Datum", "04.12.2026 10:30"], ["C_ID Kunde", "1"], ["O_ID Wohnung", "1"], ["L_ID Stromkr.", "3"], ["Funktion", "Isolationswiderst."], ["Ergebnis", ">999 MΩ  OK"]].map(([a, b], i) => `${t(16, 62 + i * 30, a, { size: 13, w: 500, fill: "#55606c" })}${t(150, 62 + i * 30, b, { size: 13, w: 700, fill: i === 3 ? C.L : C.txt })}`).join("")}</g>
    <g transform="translate(410 70)">${[["save", "Speicher-Fenster öffnen"], ["◀", "Nummern ändern (C_ID · O_ID · L_ID)"], ["▲▼", "Zeile wählen"], ["◀▶", "Zahl ändern → START (= Test)"], ["START", "NOCH EINMAL: speichern (Nr. schwarz)"], ["esc", "abbrechen, nichts speichern"]].map(([k, s], i) => `<rect x="0" y="${i * 42}" width="66" height="30" rx="7" fill="#20262d"/>${t(33, i * 42 + 20, k, { size: 12, w: 700, fill: C.gn, anchor: "middle" })}${t(80, i * 42 + 20, s, { size: 13 })}`).join("")}</g>
    ${t(40, 360, "C_ID = Kunde-ID aus der App · O_ID = Wohnung (meist 1) · L_ID = Stromkreis-Nr. aus dem Messplan", { size: 13, w: 600 })}
    ${t(40, 388, "Dann holt „⚡ Vom METRALINE laden“ alles nach Stromkreisen sortiert ins Prüfprotokoll.", { size: 13, w: 600 })}`);

  return { B, C };
})();

// ---- pruefung.js
// Prüfprotokoll nach DIN VDE 0100-600 (Errichtung) bzw. DIN VDE 0105-100 (Wiederholungsprüfung)
// – Messwerte von Hand oder Import aus der Gossen-Metrawatt-Software (CSV/TXT/XML-Export),
// – PDF mit kundenfreundlicher Zusammenfassung (Seite 1) und technischem Protokoll.
window.Pruefung = (function () {
  const A = () => window.App;

  const BESICHTIGEN = [
    "Auswahl der Betriebsmittel entsprechend den Anforderungen",
    "Schutz gegen elektrischen Schlag (Basis-/Fehlerschutz) vorhanden",
    "Brandabschottungen und Schutz gegen thermische Einflüsse",
    "Leitungen nach Strombelastbarkeit und Spannungsfall ausgewählt",
    "Schutz- und Überwachungseinrichtungen richtig ausgewählt und eingestellt",
    "Trenn- und Schaltgeräte vorhanden und richtig angeordnet",
    "Kennzeichnung von Stromkreisen, Schutzeinrichtungen, N- und PE-Leitern",
    "Leiterverbindungen fest und sachgerecht",
    "Schutzpotentialausgleich (Haupterdungsschiene) vorhanden",
    "Zugänglichkeit für Bedienung und Wartung",
    "Dokumentation / Stromlaufplan / Verteilerbeschriftung vorhanden",
  ];
  const ERPROBEN = [
    "Funktion der Fehlerstrom-Schutzeinrichtungen (Prüftaste)",
    "Funktion von Schaltern, Steuer- und Verriegelungseinrichtungen",
    "Drehfeld der Drehstromsteckdosen (Rechtsdrehfeld)",
    "Funktion von Not-Aus / Hauptschalter",
  ];

  function neu(kundeId) {
    const s = A().settings(); const k = A().get("kunden", kundeId);
    return {
      id: A().uid(), datum: A().today(), kundeId: kundeId || "", art: "Erstprüfung (DIN VDE 0100-600)",
      anlage: k ? [k.strasse, [k.plz, k.ort].filter(Boolean).join(" ")].filter(Boolean).join(", ") : "",
      anlagenteil: "Wohnung / Hausinstallation", netz: "TN-C-S", spannung: "230/400 V", frequenz: "50 Hz",
      zaehler: "", hauptschutz: "", erdung: "Fundamenterder",
      geraet: `${s.geraet.hersteller} ${s.geraet.typ}`.trim(), sn: s.geraet.sn, kalibriert: s.geraet.kalibriert,
      besichtigen: Object.fromEntries(BESICHTIGEN.map((_, i) => [i, "io"])),
      erproben: Object.fromEntries(ERPROBEN.map((_, i) => [i, "io"])),
      riso: "", rpeHaupt: "", kreise: [], maengel: "", ergebnis: "io", naechste: A().addDays(A().today(), 365 * 4),
      pruefer: s.firma.inhaber, bemerkung: "",
    };
  }
  const leererKreis = (n) => ({ nr: String(n), name: "", ort: "", leitung: "NYM-J", quer: "1,5", adern: "3", schutz: "LS", in: "16", char: "B",
    riso: "", rpe: "", zs: "", ik: "", rcdIn: "", rcdIdn: "30", ia: "", ta: "", ub: "", ok: "io" });

  // ---------- Import ----------
  // Spaltennamen der Metrawatt-Exporte (IZYTRONIQ / ETC / PC.doc) sind je Version unterschiedlich.
  // Deshalb: Erkennung über Schlüsselwörter; unbekannte Spalten werden im Dialog zugeordnet.
  const FELDER = {
    nr: ["stromkreis-nr", "stromkreis nr", "sk-nr", "nr", "kreis", "id", "position"],
    name: ["bezeichnung", "stromkreis", "name", "objekt", "beschreibung", "messpunkt"],
    ort: ["ort", "raum", "standort", "location"],
    in: ["in [a]", "nennstrom", "in", "bemessungsstrom", "ln"],
    char: ["charakteristik", "char", "typ ls", "auslösecharakteristik"],
    quer: ["querschnitt", "mm²", "mm2", "a [mm"],
    riso: ["riso", "r iso", "isolationswiderstand", "isolation"],
    rpe: ["rpe", "r pe", "rlo", "r lo", "schutzleiterwiderstand", "niederohm"],
    zs: ["zs", "zl-pe", "z l-pe", "schleifenimpedanz", "zloop", "zi", "z l-n"],
    ik: ["ik", "kurzschlussstrom", "ipsc", "ipfc"],
    rcdIdn: ["iδn", "idn", "i delta n", "nennfehlerstrom", "fi-nennfehlerstrom"],
    ia: ["ia", "auslösestrom", "iδ", "i delta"],
    ta: ["ta", "auslösezeit", "t a"],
    ub: ["ub", "uiδn", "berührungsspannung", "ul"],
  };
  function splitCSV(text) {
    const first = text.split(/\r?\n/).find((l) => l.trim()) || "";
    const sep = [";", "\t", ","].sort((a, b) => first.split(b).length - first.split(a).length)[0];
    const rows = []; let row = [], cur = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
      else if (ch === '"') q = true;
      else if (ch === sep) { row.push(cur.trim()); cur = ""; }
      else if (ch === "\n") { row.push(cur.trim()); rows.push(row); row = []; cur = ""; }
      else if (ch !== "\r") cur += ch;
    }
    if (cur || row.length) { row.push(cur.trim()); rows.push(row); }
    return rows.filter((r) => r.some((c) => c));
  }
  function parseXML(text) {
    const doc = new DOMParser().parseFromString(text, "application/xml");
    // Messungen/Stromkreise: Elemente mit vielen Kind-Elementen als Zeilen behandeln
    const cand = [...doc.querySelectorAll("*")].filter((e) => e.children.length >= 3 && [...e.children].every((c) => c.children.length === 0));
    if (!cand.length) return [];
    const keys = [...new Set(cand.flatMap((e) => [...e.children].map((c) => c.tagName)))];
    return [keys, ...cand.map((e) => keys.map((k) => (e.querySelector(":scope > " + CSS.escape(k)) || {}).textContent || ""))];
  }
  function guessMap(header) {
    const map = {};
    header.forEach((h, i) => {
      const l = h.toLowerCase().replace(/\s+/g, " ");
      for (const [f, keys] of Object.entries(FELDER)) {
        if (map[f] != null) continue;
        if (keys.some((k) => l === k || l.startsWith(k + " ") || l.startsWith(k + "[") || l.startsWith(k + "(") || (k.length > 3 && l.includes(k)))) { map[f] = i; break; }
      }
    });
    return map;
  }
  function rowsToKreise(rows, map) {
    const val = (r, f) => (map[f] != null ? (r[map[f]] || "").replace(/[^\d,.\-<>a-zA-Z ]/g, "").trim() : "");
    return rows.map((r, i) => {
      const k = leererKreis(i + 1);
      for (const f of Object.keys(FELDER)) { const v = val(r, f); if (v) k[f] = v; }
      if (map.name != null) k.name = r[map.name] || k.name;
      if (map.ort != null) k.ort = r[map.ort] || "";
      return k;
    });
  }
  async function importDialog(file) {
    const text = await file.text();
    const rows = /^\s*</.test(text) ? parseXML(text) : splitCSV(text);
    if (rows.length < 2) { A().toast("In der Datei wurden keine Messwerte gefunden."); return null; }
    // Kopfzeile = erste Zeile mit mindestens 3 erkannten Feldern
    let hi = rows.findIndex((r) => Object.keys(guessMap(r)).length >= 3); if (hi < 0) hi = 0;
    const header = rows[hi]; const data = rows.slice(hi + 1);
    const map = guessMap(header);
    const labels = { nr: "Nr.", name: "Bezeichnung", ort: "Ort/Raum", in: "In (A)", char: "Charakteristik", quer: "Querschnitt", riso: "Riso (MΩ)", rpe: "RPE (Ω)", zs: "Zs (Ω)", ik: "Ik (A)", rcdIdn: "IΔn (mA)", ia: "Ia (mA)", ta: "ta (ms)", ub: "UB (V)" };
    const opt = (sel) => `<option value="">– nicht vorhanden –</option>` + header.map((h, i) => `<option value="${i}" ${sel === i ? "selected" : ""}>${A().esc(h)}</option>`).join("");
    return A().modal(`<h2>Messwerte importieren</h2><p class="hint">${data.length} Zeilen aus <b>${A().esc(file.name)}</b>. Bitte prüfen, welche Spalte zu welchem Messwert gehört:</p>
      <div class="grid3">${Object.entries(labels).map(([f, l]) => `<label>${l}<select data-map="${f}">${opt(map[f])}</select></label>`).join("")}</div>
      <div class="row end"><button class="btn volt" id="imp-ok">Übernehmen</button></div>`, { wide: true, onMount: (el, close) => {
      el.querySelector("#imp-ok").onclick = () => {
        const m = {}; el.querySelectorAll("[data-map]").forEach((s) => { if (s.value !== "") m[s.dataset.map] = +s.value; });
        close(rowsToKreise(data, m));
      };
    } });
  }

  // ---------- Bewertung (Grenzwerte) ----------
  // Zs max ≈ U0 / Ia (Abschaltung 0,4 s); LS B: Ia = 5·In, C: 10·In; mit Faktor 2/3 (Betriebstemperatur)
  function zsMax(k) {
    const In = A().parseNum(k.in); if (!In) return null;
    const f = { B: 5, C: 10, D: 20, K: 14, Z: 3 }[String(k.char || "B").toUpperCase()] || 5;
    return Math.round((230 / (f * In)) * (2 / 3) * 100) / 100;
  }
  function bewertung(k) {
    const probs = [];
    const riso = A().parseNum(String(k.riso).replace(">", ""));
    if (k.riso && riso < 1) probs.push("Isolationswiderstand unter 1 MΩ");
    const rpe = A().parseNum(k.rpe); if (k.rpe && rpe > 1) probs.push("Schutzleiterwiderstand hoch");
    const zs = A().parseNum(k.zs), zm = zsMax(k); if (k.zs && zm && zs > zm) probs.push(`Schleifenimpedanz über ${A().num(zm)} Ω`);
    const ta = A().parseNum(k.ta); if (k.ta && ta > 300) probs.push("RCD-Auslösezeit über 300 ms");
    const ub = A().parseNum(k.ub); if (k.ub && ub > 50) probs.push("Berührungsspannung über 50 V");
    return probs;
  }

  // ---------- PDF ----------
  async function pdf(p) {
    const P = window.PDF; const k = A().get("kunden", p.kundeId); const s = A().settings();
    const doc = P.newDoc({ title: "Prüfprotokoll" });
    const ok = p.ergebnis === "io";
    const kreisProbs = p.kreise.map(bewertung);
    const anzProb = kreisProbs.filter((x) => x.length).length + p.kreise.filter((x) => x.ok === "nio").length;

    // Seite 1: Zusammenfassung für den Kunden
    let y = await P.kopf(doc, { titel: "Ihre Elektroanlage wurde geprüft", empf: P.empfaenger(k), info: [["Prüfdatum", A().dDE(p.datum)], ["Prüfart", p.art.split(" (")[0]], ["Anlage", (p.anlage || "").slice(0, 34)], ["Stromkreise", String(p.kreise.length)]] });
    doc.setFillColor(...(ok ? [228, 246, 233] : [255, 236, 230])); doc.roundedRect(P.PAGE.l, y, P.PAGE.r - P.PAGE.l, 30, 3, 3, "F");
    doc.setFillColor(...(ok ? [46, 160, 90] : [214, 72, 40])); doc.circle(P.PAGE.l + 14, y + 15, 8, "F");
    doc.setTextColor(255, 255, 255); doc.setFont("Inter", "bold"); doc.setFontSize(16); doc.setFontSize(ok ? 12 : 16); doc.text(ok ? "OK" : "!", P.PAGE.l + 14, y + (ok ? 19.3 : 20.5), { align: "center" }); doc.setFontSize(16);
    doc.setTextColor(...P.INK); doc.setFontSize(14); doc.text(ok ? "Alles in Ordnung" : "Mängel festgestellt", P.PAGE.l + 28, y + 12);
    doc.setFont("Inter", "normal"); doc.setFontSize(9.5);
    doc.text(doc.splitTextToSize(ok
      ? "Ihre Elektroinstallation entspricht bei der Prüfung den anerkannten Regeln der Technik (DIN VDE). Sie kann sicher weiter betrieben werden."
      : "Bei der Prüfung wurden Mängel festgestellt. Bitte lassen Sie diese zeitnah beheben – Details siehe unten.", 140), P.PAGE.l + 28, y + 18);
    y += 40;
    const tile = (x, t, v) => { doc.setDrawColor(...P.LINE); doc.roundedRect(x, y, 52, 22, 2, 2); doc.setFontSize(8); doc.setTextColor(...P.GREY); doc.text(t, x + 4, y + 7); doc.setFontSize(13); doc.setTextColor(...P.INK); doc.setFont("Inter", "bold"); doc.text(v, x + 4, y + 16); doc.setFont("Inter", "normal"); };
    tile(P.PAGE.l, "Geprüfte Stromkreise", String(p.kreise.length));
    tile(P.PAGE.l + 58, "Auffällige Messwerte", String(anzProb));
    tile(P.PAGE.l + 116, "Nächste Prüfung empfohlen", A().dDE(p.naechste) || "–");
    y += 32;
    doc.setFont("Inter", "bold"); doc.setFontSize(11); doc.text("Was wurde geprüft?", P.PAGE.l, y); doc.setFont("Inter", "normal"); y += 6;
    const erkl = [
      ["Besichtigen", "Sichtkontrolle von Verteiler, Leitungen, Steckdosen und Schaltern auf Schäden und richtige Auswahl."],
      ["Isolationswiderstand", "Zeigt, ob die Leitungen gut isoliert sind – wichtig gegen Brand und Stromschlag."],
      ["Schutzleiter", "Prüft, ob der grün-gelbe Schutzleiter überall durchgehend verbunden ist."],
      ["Schleifenimpedanz", "Stellt sicher, dass die Sicherung im Fehlerfall schnell genug abschaltet."],
      ["FI-Schutzschalter", "Prüft, ob der Lebensretter-Schalter rechtzeitig (in Millisekunden) auslöst."],
    ];
    for (const [t, d] of erkl) { doc.setFontSize(9); doc.setFont("Inter", "bold"); doc.text(t, P.PAGE.l, y); doc.setFont("Inter", "normal"); doc.setTextColor(...P.GREY); doc.text(doc.splitTextToSize(d, 120), 66, y); doc.setTextColor(...P.INK); y += 8; }
    if (p.maengel) { y += 2; doc.setFont("Inter", "bold"); doc.setFontSize(11); doc.text("Festgestellte Mängel / Empfehlungen", P.PAGE.l, y); doc.setFont("Inter", "normal"); y = P.para(doc, p.maengel, y + 6, { size: 9.5 }); }
    y = P.ensure(doc, y + 6, 12);
    doc.setFontSize(9); doc.text(`Geprüft am ${A().dDE(p.datum)} von ${p.pruefer}, ${s.firma.titel}`, P.PAGE.l, y);
    doc.text(`Messgerät: ${p.geraet}${p.sn ? ", Serien-Nr. " + p.sn : ""}${p.kalibriert ? ", kalibriert " + A().dDE(p.kalibriert) : ""}`, P.PAGE.l, y + 5);

    // Seite 2+: technisches Protokoll
    doc.addPage(); doc.setFillColor(...P.VOLT); doc.rect(0, 0, 210, 3.2, "F");
    await P.logo(doc, 158, 9, 32);
    y = 16; doc.setFont("Inter", "bold"); doc.setFontSize(14); doc.text("Prüfprotokoll Elektroinstallation", P.PAGE.l, y);
    doc.setFont("Inter", "normal"); doc.setFontSize(8.5); doc.setTextColor(...P.GREY); doc.text(p.art, P.PAGE.l, y + 5); doc.setTextColor(...P.INK);
    y += 12;
    const kv = [["Auftraggeber", A().kundeName(k)], ["Anlage", p.anlage], ["Anlagenteil", p.anlagenteil], ["Netzform", `${p.netz} · ${p.spannung} · ${p.frequenz}`],
      ["Erdung", p.erdung], ["Zähler-Nr.", p.zaehler], ["Hauptsicherung", p.hauptschutz], ["RPE Haupterdung", p.rpeHaupt ? p.rpeHaupt + " Ω" : ""], ["Messgerät", `${p.geraet} ${p.sn ? "SN " + p.sn : ""}`], ["Kalibriert am", `${A().dDE(p.kalibriert)}${A().settings().geraet.zertNr && A().settings().geraet.sn === p.sn ? " · Zertifikat " + A().settings().geraet.zertNr : ""}`]];
    doc.setFontSize(8.5);
    kv.forEach(([a, b], i) => { const x = i % 2 ? 108 : P.PAGE.l; const yy = y + Math.floor(i / 2) * 5; doc.setTextColor(...P.GREY); doc.text(a, x, yy); doc.setTextColor(...P.INK); doc.text(String(b || "–").slice(0, 46), x + 28, yy); });
    y += Math.ceil(kv.length / 2) * 5 + 4;
    const check = (titel, list, vals) => {
      doc.setFont("Inter", "bold"); doc.setFontSize(9.5); doc.text(titel, P.PAGE.l, y); doc.setFont("Inter", "normal"); y += 4.6;
      list.forEach((t, i) => { const v = vals[i] || "io"; doc.setFontSize(8); doc.text(t, P.PAGE.l + 2, y); doc.setFont("Inter", "bold"); doc.text(v === "io" ? "i. O." : v === "nio" ? "n. i. O." : "entfällt", P.PAGE.r, y, { align: "right" }); doc.setFont("Inter", "normal"); y += 3.9; });
      y += 2;
    };
    check("Besichtigen", BESICHTIGEN, p.besichtigen); check("Erproben", ERPROBEN, p.erproben);
    // Messtabelle
    const cols = [["Nr", 8], ["Stromkreis / Ort", 40], ["Leitung", 20], ["Schutz", 14], ["Riso MΩ", 13], ["RPE Ω", 12], ["Zs Ω", 12], ["Ik A", 12], ["IΔn mA", 12], ["ta ms", 11], ["UB V", 9], ["Erg.", 9]];
    const head = () => {
      doc.setFillColor(244, 245, 247); doc.rect(P.PAGE.l - 1, y - 3.6, 170, 5.4, "F");
      doc.setFont("Inter", "bold"); doc.setFontSize(6.8); let x = P.PAGE.l; cols.forEach(([t, w]) => { doc.text(t, x, y); x += w; }); doc.setFont("Inter", "normal"); y += 5;
    };
    y = P.ensure(doc, y + 2, 20); doc.setFont("Inter", "bold"); doc.setFontSize(9.5); doc.text("Messen", P.PAGE.l, y); y += 5; head();
    p.kreise.forEach((kr, i) => {
      if (y > 262) { doc.addPage(); y = 18; head(); }
      const probs = kreisProbs[i]; const bad = probs.length || kr.ok === "nio";
      const vals = [kr.nr, [kr.name, kr.ort].filter(Boolean).join(" · "), `${kr.leitung} ${kr.adern}×${kr.quer}`, `${kr.char}${kr.in}${kr.rcdIdn ? " FI" : ""}`, kr.riso, kr.rpe, kr.zs, kr.ik, kr.rcdIdn, kr.ta, kr.ub, bad ? "n.i.O." : "i.O."];
      doc.setFontSize(7); let x = P.PAGE.l;
      vals.forEach((v, j) => { if (j === 11) doc.setTextColor(...(bad ? [200, 60, 30] : [30, 130, 70])); doc.text(String(v || "–").slice(0, j === 1 ? 30 : 12), x, y); doc.setTextColor(...P.INK); x += cols[j][1]; });
      y += 4.4; doc.setDrawColor(236, 238, 241); doc.line(P.PAGE.l, y - 2.8, P.PAGE.r, y - 2.8);
      if (probs.length) { doc.setFontSize(6.5); doc.setTextColor(200, 60, 30); doc.text("→ " + probs.join(", "), P.PAGE.l + 8, y - 0.6); doc.setTextColor(...P.INK); y += 3.4; }
    });
    y = P.ensure(doc, y + 6, 40);
    doc.setFont("Inter", "bold"); doc.setFontSize(9.5); doc.text("Ergebnis", P.PAGE.l, y); doc.setFont("Inter", "normal"); y += 5;
    doc.setFontSize(9); doc.text(ok ? "Keine Mängel – die Anlage entspricht den anerkannten Regeln der Elektrotechnik." : "Mängel festgestellt – Anlage nach Beseitigung erneut prüfen.", P.PAGE.l, y);
    y += 5; doc.text(`Nächster Prüftermin (Empfehlung): ${A().dDE(p.naechste) || "–"}`, P.PAGE.l, y);
    if (p.bemerkung) y = P.para(doc, "Bemerkung: " + p.bemerkung, y + 5, { size: 8.5 });
    y = P.ensure(doc, y + 14, 20);
    doc.setDrawColor(...P.LINE); doc.line(P.PAGE.l, y, P.PAGE.l + 70, y); doc.line(110, y, P.PAGE.r, y);
    doc.setFontSize(7.5); doc.setTextColor(...P.GREY); doc.text(`München, ${A().dDE(p.datum)} · ${p.pruefer} (Prüfer)`, P.PAGE.l, y + 4); doc.text("Auftraggeber / Anlagenbetreiber", 110, y + 4);
    P.footer(doc);
    return doc.output("blob");
  }


  // ---------- Messplan: Laufzettel nur für den Prüfer (nicht für den Kunden) ----------
  async function messplan(p) {
    const P = window.PDF; const k = A().get("kunden", p.kundeId);
    const cid = k && window.Metraline ? window.Metraline.geraetNr(k) : "?";
    const doc = P.newDoc({ title: "Messplan", orientation: "landscape" });
    const W = 297, L = 12, R = W - 12;
    const balken = () => { doc.setFillColor(...P.VOLT); doc.rect(0, 0, W, 3.2, "F"); };
    balken();
    doc.setFont("Inter", "bold"); doc.setFontSize(16); doc.setTextColor(...P.INK); doc.text("Messplan – nur für mich", L, 14);
    doc.setFont("Inter", "normal"); doc.setFontSize(9); doc.setTextColor(...P.GREY);
    doc.text(`${k ? A().kundeName(k) : "Kunde?"} · ${p.anlage || ""} · ${A().dDE(p.datum)} · Gossen Metrawatt METRALINE MF`, L, 20);
    // Nummern-Kasten
    doc.setFillColor(255, 246, 214); doc.roundedRect(L, 24, R - L, 15, 2, 2, "F");
    doc.setFont("Inter", "bold"); doc.setFontSize(12); doc.setTextColor(...P.INK);
    doc.text(`Am Gerät beim Speichern:   C_ID = ${cid}   ·   O_ID = 1   ·   L_ID = Nr. aus der Tabelle`, L + 4, 31);
    doc.setFont("Inter", "normal"); doc.setFontSize(8.5);
    doc.text("save → ◀ → Zeile mit ▲▼, Zahl mit ◀▶ → START (= „Test“) → NOCH EINMAL START = gespeichert (Record wird schwarz). Kunde und Objekt bleiben stehen – nur L_ID ändern.", L + 4, 36);
    // Einstell-Leiste
    const einst = [["1  RPE  (spannungsfrei)", "FUNC: R Low · Modus LowΩ · Grenzwert 1,0 Ω · vorher zero mit Trommel · blau = Erdungsschiene, rot = PE-Kontakt"],
      ["2  Riso  (spannungsfrei)", "FUNC: Isolationswiderstand · Volt 500 V · Grenzwert 1,0 MΩ · Verbraucher ab! · rot = L bzw. N, blau = PE"],
      ["3  Zs  (unter Spannung)", "FUNC: Fehlerschleifenimpedanz · Modus RCD (mit FI) / Loop (ohne FI) · Typ wie LS · Strom = In · Schuko-Adapter"],
      ["4  FI  (unter Spannung)", "FUNC: RCD · Modus Auto · IΔn 30 mA · Typ wie Aufdruck (A,F G) · FI 4× wieder einschalten · danach Prüftaste"]];
    let y = 45; doc.setFontSize(8.3);
    for (const [a, b] of einst) { doc.setFont("Inter", "bold"); doc.text(a, L, y); doc.setFont("Inter", "normal"); doc.text(b, L + 42, y); y += 4.6; }
    // Tabelle
    y += 2;
    const cols = [["L_ID", 13], ["Stromkreis / Raum", 58], ["Schutz", 18], ["RPE Ω\n≤ 1,0", 26], ["Riso MΩ\n≥ 1,0", 26], ["Zs Ω  /  Isc A\nIsc ≥ Lim", 40], ["FI ta ms / Uc V\n≤ 300 / ≤ 50", 40], ["gespeichert am Gerät", 52]];
    const head = () => { doc.setFillColor(20, 26, 34); doc.rect(L, y, R - L, 9, "F"); doc.setFont("Inter", "bold"); doc.setFontSize(7.6); doc.setTextColor(255, 255, 255); let x = L + 2; for (const [c, w] of cols) { doc.text(c.split("\n"), x, y + 3.6); x += w; } const bx = x - cols[cols.length - 1][1]; doc.setFont("Inter", "normal"); doc.setFontSize(6.8); ["RPE", "Riso", "Zs", "FI"].forEach((t, n) => doc.text(t, bx + n * 12, y + 7.4)); y += 16; doc.setTextColor(...P.INK); };
    head();
    const kreise = p.kreise.slice(); while (kreise.length < 10) { const k2 = leererKreis(kreise.length + 1); k2.char = ""; k2.in = ""; k2.rcdIdn = ""; kreise.push(k2); }
    const kasten = (x, yy) => { doc.setDrawColor(120, 128, 138); doc.setLineWidth(0.3); doc.rect(x, yy - 3.4, 4, 4); };
    for (const kr of kreise) {
      if (y > 192) { doc.addPage(); balken(); y = 12; head(); }
      const zeile = 11;
      doc.setDrawColor(...P.LINE); doc.setLineWidth(0.2); doc.line(L, y + zeile - 3.5, R, y + zeile - 3.5);
      let x = L + 2;
      doc.setFont("Inter", "bold"); doc.setFontSize(12); doc.text(String(kr.nr || ""), x + 2, y + 1.5); x += cols[0][1];
      doc.setFontSize(9); doc.text(doc.splitTextToSize(kr.name || "_____________________", cols[1][1] - 4)[0], x, y); doc.setFont("Inter", "normal"); doc.setFontSize(7.5); doc.setTextColor(...P.GREY); doc.text(kr.ort || "", x, y + 3.6); doc.setTextColor(...P.INK); x += cols[1][1];
      doc.setFontSize(9); doc.text(`${kr.char || ""}${kr.in || ""}${kr.rcdIdn ? " · FI" : ""}`, x, y); x += cols[2][1];
      const wert = (v) => (v ? String(v) : "");
      const werte = [wert(kr.rpe), wert(kr.riso), [kr.zs, kr.ik].filter(Boolean).join("  /  "), [kr.ta, kr.ub].filter(Boolean).join("  /  ")];
      doc.setFont("Inter", "bold"); doc.setFontSize(9.5);
      werte.forEach((v, n) => { if (v) doc.text(v, x, y); else { doc.setDrawColor(190, 196, 204); doc.setLineWidth(0.3); doc.line(x, y + 1, x + cols[3 + n][1] - 6, y + 1); } x += cols[3 + n][1]; });
      ["RPE", "Riso", "Zs", "FI"].forEach((t, n) => kasten(x + n * 12, y + 0.5));
      y += zeile;
    }
    // Seite 2: Speichern + Geräte ab
    doc.addPage(); balken();
    doc.setFont("Inter", "bold"); doc.setFontSize(14); doc.text("Vor der Isolationsmessung: ab / aus", L, 14);
    const liste = (window.Anleitung && window.Anleitung.GERAETE_AB) || [];
    doc.setFont("Inter", "normal"); doc.setFontSize(9.5);
    let yy = 22; liste.concat(["Leuchten abklemmen, Lichtschalter EIN (sonst AUS + vermerken)", "Schonend: L+N gebrückt gegen PE messen", "Alter Verteiler: N des Kreises lösen – danach wieder fest!"]).forEach((t) => { kasten(L, yy); doc.text(t, L + 7, yy); yy += 6.4; });
    doc.setFont("Inter", "bold"); doc.setFontSize(14); doc.text("Reihenfolge", 160, 14);
    doc.setFont("Inter", "normal"); doc.setFontSize(9.5);
    yy = 22; ["Besichtigen, Fotos machen", "Trommel an Erdungsschiene, zero", "RPE an jeder Steckdose/Auslass (je L_ID höchster Wert speichern)", "Riso je Stromkreis im Verteiler (Verbraucher ab!)", "Alles wieder anklemmen, einschalten", "Jede Steckdose: Spannung ansehen + Zs (Modus RCD), ungünstigste speichern", "FI Auto je FI, danach Prüftaste", "Drehfeld Herd/CEE, Funktionsprüfung", "Zu Hause: USB → Prüfprotokoll → „Vom METRALINE laden“"].forEach((t, i) => { const l = doc.splitTextToSize(`${i + 1}. ${t}`, 120); doc.text(l, 160, yy); yy += l.length * 4.6 + 2.6; });
    return doc.output("blob");
  }

  return { BESICHTIGEN, ERPROBEN, neu, leererKreis, importDialog, bewertung, zsMax, pdf, messplan };
})();

// ---- views-duspol.js
// Ansicht: Benning DUSPOL digital (Art. 050263) – alle Funktionen mit Elektriker-Skizzen (Wunsch User 19.12.2026)
// Grundlage: BENNING Bedienungsanleitung DUSPOL digital 10/2015 (Kap. 1–14) und Datenblatt „DUSPOL-Spannungsprüfer“.
(function () {
  const A = window.App, { esc } = A;
  const C = { wand: "#eef1f4", linie: "#1b2129", rot: "#d9272e", rot2: "#a8171d", schwarz: "#24282e", blau: "#1f6feb", gruen: "#1f9d55", gelb: "#f2b705", grau: "#8b939b", haut: "#eebf98", jacke: "#33415c", jacke2: "#26314a" };
  const t = (x, y, s, { size = 14, w = 600, fill = C.linie, a = "start", rand = false } = {}) => `<text ${rand ? `paint-order="stroke" stroke="${C.wand}" stroke-width="6" stroke-linejoin="round"` : ""} x="${x}" y="${y}" font-size="${size}" font-weight="${w}" fill="${fill}" text-anchor="${a}">${s}</text>`;
  const zeilen = (x, y, arr, o = {}) => arr.map((s, i) => t(x, y + i * ((o.size || 14) + 5), s, o)).join("");
  const svg = (inner, h = 430) => `<svg viewBox="0 0 800 ${h}" xmlns="http://www.w3.org/2000/svg" class="gsvg" font-family="Inter, sans-serif" role="img"><rect width="800" height="${h}" rx="14" fill="${C.wand}"/>${inner}</svg>`;
  const punkt = (tx, ty, w, d) => { const r = (w * Math.PI) / 180; return [tx - d * Math.sin(r), ty + d * Math.cos(r)]; };
  const S = 0.92, HAND = 172; // Maßstab der Prüfgriffe, Griffstelle ab Spitze
  const finger = (an) => (an ? `<circle cx="0" cy="152" r="15" fill="none" stroke="${C.gelb}" stroke-width="4"/>` : "");
  const L1 = (tx, ty, w, { druck = false } = {}) => `<g transform="translate(${tx} ${ty}) rotate(${w}) scale(${S})"><path d="M-2 26 L0 0 L2 26 Z" fill="#cfd6dd" stroke="${C.linie}"/><path d="M-7 26 H7 L15 118 H-15 Z" fill="${C.rot}" stroke="${C.rot2}"/><rect x="-21" y="116" width="42" height="9" rx="3" fill="${C.rot}" stroke="${C.rot2}"/><rect x="-16" y="125" width="32" height="104" rx="10" fill="${C.schwarz}"/><circle cx="0" cy="152" r="10" fill="#4a515a" stroke="${C.rot}" stroke-width="2"/>${t(0, 92, "L1 −", { size: 11, w: 800, fill: "#fff", a: "middle" })}${finger(druck)}</g>`;
  const L2 = (tx, ty, w, { druck = false, vib = false, sensor = false, licht = false } = {}) => `<g transform="translate(${tx} ${ty}) rotate(${w}) scale(${S})">${licht ? `<path d="M14 46 L-30 -70 H70 Z" fill="${C.gelb}" opacity=".35"/>` : ""}<path d="M-2 26 L0 0 L2 26 Z" fill="#cfd6dd" stroke="${C.linie}"/><path d="M-7 26 H7 L12 52 L23 60 V118 H-19 V58 Z" fill="${C.rot}" stroke="${C.rot2}"/><rect x="-14" y="62" width="32" height="26" rx="2" fill="#f4f4f4"/><rect x="-14" y="90" width="32" height="22" rx="2" fill="#cfe0a5" stroke="#6b7a44"/>${t(0, 48, "L2 +", { size: 9, w: 800, fill: "#fff", a: "middle" })}<rect x="-23" y="116" width="48" height="9" rx="3" fill="${C.rot}" stroke="${C.rot2}"/><rect x="-17" y="125" width="36" height="112" rx="10" fill="${C.schwarz}"/><circle cx="1" cy="152" r="10" fill="#4a515a" stroke="${C.rot}" stroke-width="2"/>${finger(druck)}${vib ? [26, 33, 40].map((r) => `<path d="M${r} 170 q7 18 0 38 M${-r} 170 q-7 18 0 38" stroke="${C.blau}" stroke-width="3" fill="none"/>`).join("") : ""}${sensor ? `<path d="M30 60 q10 -8 20 0 M28 50 q14 -12 28 0" stroke="${C.blau}" stroke-width="3" fill="none"/>` : ""}</g>`;
  const arm = (x1, y1, x2, y2, knick) => { const mx = (x1 + x2) / 2 + knick[0], my = (y1 + y2) / 2 + knick[1]; return `<path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" stroke="${C.linie}" stroke-width="31" fill="none" stroke-linecap="round"/><path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" stroke="${C.jacke}" stroke-width="27" fill="none" stroke-linecap="round"/>`; };
  const hand = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="19" ry="17" fill="${C.haut}" stroke="${C.linie}" stroke-width="2"/><path d="M${x - 8} ${y - 12} v10 M${x} ${y - 14} v11 M${x + 8} ${y - 12} v10" stroke="#c08f68" stroke-width="2"/>`;
  // Elektriker: Oberkörper, Kopf bei (x,y). Arme gehen zu den Griffstellen.
  const mann = (x, y, unten) => `<path d="M${x - 62} ${unten} V${y + 92} Q${x - 60} ${y + 52} ${x - 18} ${y + 46} H${x + 18} Q${x + 60} ${y + 52} ${x + 62} ${y + 92} V${unten} Z" fill="${C.jacke}" stroke="${C.linie}" stroke-width="2"/><path d="M${x - 62} ${y + 140} H${x + 62}" stroke="${C.gelb}" stroke-width="10"/><path d="M${x - 14} ${y + 46} L${x} ${y + 66} L${x + 14} ${y + 46}" fill="#e9edf2" stroke="${C.linie}" stroke-width="1.5"/><rect x="${x - 11}" y="${y + 24}" width="22" height="24" fill="${C.haut}"/>
    <circle cx="${x}" cy="${y}" r="33" fill="${C.haut}" stroke="${C.linie}" stroke-width="2"/><path d="M${x - 35} ${y - 8} Q${x - 34} ${y - 42} ${x} ${y - 42} Q${x + 34} ${y - 42} ${x + 35} ${y - 8} Z" fill="${C.gelb}" stroke="${C.linie}" stroke-width="2"/><rect x="${x - 4}" y="${y - 12}" width="50" height="7" rx="3" fill="${C.gelb}" stroke="${C.linie}" stroke-width="1.5"/>
    <rect x="${x - 4}" y="${y - 3}" width="16" height="12" rx="4" fill="#dff1ff" stroke="${C.linie}" stroke-width="1.8"/><rect x="${x + 15}" y="${y - 3}" width="15" height="12" rx="4" fill="#dff1ff" stroke="${C.linie}" stroke-width="1.8"/><circle cx="${x + 6}" cy="${y + 3}" r="2" fill="${C.linie}"/><circle cx="${x + 23}" cy="${y + 3}" r="2" fill="${C.linie}"/><path d="M${x + 4} ${y + 19} q8 5 16 0" stroke="${C.linie}" stroke-width="2" fill="none"/>${t(x, y + 172, "SLATER", { size: 13, w: 800, fill: "#fff", a: "middle" })}`;
  // p1/p2 = { x, y, w(inkel), … } der Spitzen; null = Griff nicht gezeichnet
  const szene = ({ ziel = "", p1, p2, mx = 112, my = 150, h = 430 }) => {
    const g1 = p1 && punkt(p1.x, p1.y, p1.w, (p1.g || HAND) * S), g2 = p2 && punkt(p2.x, p2.y, p2.w, (p2.g || HAND + 4) * S);
    const e1 = p1 && punkt(p1.x, p1.y, p1.w, 228 * S), e2 = p2 && punkt(p2.x, p2.y, p2.w, 236 * S);
    return `${mann(mx, my, h)}${ziel}${e1 && e2 ? `<path d="M${e1[0]} ${e1[1]} C${e1[0] - 40} ${e1[1] + 120} ${e2[0] - 10} ${e2[1] + 90} ${e2[0]} ${e2[1]}" stroke="${C.schwarz}" stroke-width="6" fill="none"/>` : ""}
      ${p1 ? arm(mx + 46, my + 78, g1[0], g1[1], p1.k || [0, 26]) : ""}${p1 ? L1(p1.x, p1.y, p1.w, p1) : ""}${p1 ? hand(g1[0], g1[1]) : ""}
      ${p2 ? arm(mx + 20, my + 96, g2[0], g2[1], p2.k || [0, 40]) : ""}${p2 ? L2(p2.x, p2.y, p2.w, p2) : ""}${p2 ? hand(g2[0], g2[1]) : ""}
      ${[p1, p2].map((p, i) => { if (!p || !p.druck) return ""; const [bx, by] = punkt(p.x, p.y, p.w, 152 * S); return `<circle cx="${bx}" cy="${by}" r="12" fill="${C.gelb}" stroke="${C.linie}" stroke-width="2"/>${t(bx, by + 5, "●", { size: 11, a: "middle" })}`; }).join("")}`;
  };
  // Große Anzeige rechts: was man am Gerät sieht
  const anzeige = ({ led = [], blitz = false, ohm = "", dreh = "", lcd = "", ein = "", lcd2 = "", alle = false }) => {
    const x = 608, y = 64, on = (n) => alle || led.includes(n);
    return `<rect x="${x}" y="${y}" width="168" height="226" rx="14" fill="${C.rot}" stroke="${C.rot2}" stroke-width="2"/>${t(x + 84, y + 18, "DAS SIEHST DU", { size: 11, w: 800, fill: "#fff", a: "middle" })}<rect x="${x + 10}" y="${y + 26}" width="148" height="104" rx="6" fill="#f7f7f7"/>
      ${[400, 230, 120, 50].map((n, i) => `<rect x="${x + 20}" y="${y + 36 + i * 22}" width="13" height="13" rx="2" fill="${on(n) ? "#ff2b2b" : "#ead0d0"}" stroke="#b88"/>${t(x + 39, y + 48 + i * 22, n, { size: 13, w: on(n) ? 800 : 500, fill: on(n) ? C.linie : "#999" })}`).join("")}
      <path d="M${x + 122} ${y + 32} l-13 17 h8 l-5 14 l15 -19 h-8 l7 -12 Z" fill="${blitz || alle ? "#ff1f1f" : "#ddd"}"/><path d="M${x + 86} ${y + 82} l14 -8 v16 Z" fill="${dreh === "L" || alle ? "#0fae4b" : "#ddd"}"/>${t(x + 118, y + 88, "LR", { size: 12, w: 800, fill: "#777", a: "middle" })}<path d="M${x + 150} ${y + 82} l-14 -8 v16 Z" fill="${dreh === "R" || alle ? "#0fae4b" : "#ddd"}"/>${t(x + 118, y + 118, "Ω", { size: 21, w: 800, fill: ohm || alle ? "#f0a500" : "#ddd", a: "middle" })}${ohm === "blink" ? `<circle cx="${x + 118}" cy="${y + 111}" r="15" fill="none" stroke="#f0a500" stroke-width="2" stroke-dasharray="4 4"/>` : ""}
      <rect x="${x + 10}" y="${y + 138}" width="148" height="78" rx="6" fill="#cfe0a5" stroke="#6b7a44"/>${t(x + 150, y + 160, lcd2, { size: 14, w: 700, a: "end", fill: "#26301a" })}${t(x + 112, y + 203, lcd, { size: 36, w: 800, a: "end", fill: "#26301a" })}${t(x + 118, y + 203, ein, { size: 17, w: 800, fill: "#26301a" })}`;
  };
  const titel = (s) => t(22, 32, s, { size: 18, w: 800 });
  const dose = (x, y, r = 58) => `<rect x="${x - r - 10}" y="${y - r - 10}" width="${2 * r + 20}" height="${2 * r + 20}" rx="10" fill="#fff" stroke="${C.linie}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${r * 0.86}" fill="#f2f3f5" stroke="${C.grau}" stroke-width="2"/><rect x="${x - 8}" y="${y - r * 0.86}" width="16" height="17" rx="2" fill="#c9a24a" stroke="${C.linie}"/><rect x="${x - 8}" y="${y + r * 0.86 - 17}" width="16" height="17" rx="2" fill="#c9a24a" stroke="${C.linie}"/><circle cx="${x - 21}" cy="${y}" r="7" fill="${C.linie}"/><circle cx="${x + 21}" cy="${y}" r="7" fill="${C.linie}"/>`;
  const fi = (x, y, aus) => `<rect x="${x}" y="${y}" width="74" height="92" rx="5" fill="#fff" stroke="${C.linie}" stroke-width="2"/>${t(x + 37, y + 18, "FI 30 mA", { size: 12, w: 800, a: "middle" })}<rect x="${x + 22}" y="${y + 28}" width="30" height="40" rx="3" fill="#dfe3e8" stroke="${C.linie}"/><rect x="${x + 26}" y="${y + (aus ? 47 : 31)}" width="22" height="18" rx="2" fill="${aus ? C.gruen : C.rot}"/><circle cx="${x + 12}" cy="${y + 80}" r="5" fill="${C.gelb}" stroke="${C.linie}"/>${t(x + 42, y + 84, aus ? "AUS" : "EIN", { size: 13, w: 800, fill: aus ? C.gruen : C.rot })}`;
  const fuss = (arr, y = 322) => zeilen(540, y, arr, { size: 13.5, w: 600 });
  const merke = (s, y = 412) => `<rect x="0" y="${y - 22}" width="800" height="${430 - y + 22}" fill="${C.gelb}"/>${t(400, y, s, { size: 14.5, w: 800, a: "middle" })}`;

  const B = {
    test: () => svg(`${titel("Selbsttest: Spitzen zusammenhalten, Taste 3 Sekunden drücken")}${szene({ p1: { x: 402, y: 150, w: 72, k: [0, 10] }, p2: { x: 404, y: 152, w: 22, druck: true, k: [-10, 60] } })}<circle cx="403" cy="150" r="16" fill="none" stroke="${C.blau}" stroke-width="3"/>${t(425, 140, "Spitzen berühren sich", { size: 13, w: 700, fill: C.blau })}${t(425, 262, "Taste ca. 3 s", { size: 13, w: 700 })}${t(425, 280, "gedrückt halten", { size: 13, w: 700 })}${anzeige({ alle: true, lcd: "888", ein: "V", lcd2: "888 Hz" })}${fuss(["Alles muss leuchten,", "und es muss piepsen.", "Fehlt etwas: nicht benutzen!"])}${merke("Danach an einer Steckdose testen, die sicher Strom hat")}`),
    dose: () => svg(`${titel("Spannung messen: je eine Spitze in jedes Loch")}${szene({ ziel: dose(440, 150), p1: { x: 419, y: 150, w: 82, k: [0, 10] }, p2: { x: 461, y: 150, w: 32, k: [-10, 60] } })}${anzeige({ led: [50, 120, 230], lcd: "230", ein: "V~", lcd2: "50 Hz" })}${fuss(["LEDs bis 230 leuchten,", "Zahl und Hertz stehen", "in der Anzeige."])}${merke("Gerät schaltet sich ab 6 V von selbst ein · höchstens 30 Sekunden messen")}`),
    frei: () => svg(`${titel("Spannungsfrei? Immer alle Adern gegeneinander prüfen")}
      ${[["1", "L gegen N", -21, 0, 21, 0], ["2", "L gegen PE", -21, 0, 0, -42], ["3", "N gegen PE", 21, 0, 0, -42]].map(([n, s, ax, ay, bx, by], i) => { const x = 100 + i * 180; return `${dose(x, 160)}<path d="M${x + ax} ${160 + ay} Q${x + (ax + bx) / 2} ${160 + (ay + by) / 2 + (i ? -4 : 26)} ${x + bx} ${160 + by}" stroke="${C.rot}" stroke-width="5" fill="none"/><circle cx="${x + ax}" cy="${160 + ay}" r="9" fill="${C.rot}"/><circle cx="${x + bx}" cy="${160 + by}" r="9" fill="${C.rot}"/><circle cx="${x - 60}" cy="78" r="14" fill="${C.blau}"/>${t(x - 60, 83, n, { w: 800, fill: "#fff", a: "middle" })}${t(x, 252, s, { size: 16, w: 800, a: "middle" })}`; }).join("")}
      ${t(22, 292, "Und jedes Mal diese drei Anzeigen kontrollieren:", { size: 15, w: 800 })}${zeilen(30, 318, ["① Keine LED, Anzeige unter 1 V", "② Beide Tasten drücken: Griff vibriert NICHT", "③ Phasenprüfung: roter Blitz leuchtet NICHT"], { size: 14.5 })}
      ${anzeige({ lcd: "0.0", ein: "V" })}${merke("Erst wenn ALLES stumm bleibt, ist es spannungsfrei – danach Duspol nochmal testen!")}`),
    last: () => svg(`${titel("Echte Spannung oder nur „Geisterspannung“? Beide Tasten drücken")}${szene({ ziel: dose(440, 150), p1: { x: 419, y: 150, w: 82, druck: true, k: [0, 10] }, p2: { x: 461, y: 150, w: 32, druck: true, vib: true, k: [-10, 60] } })}${t(350, 372, "brrr … Griff vibriert", { size: 15, w: 800, fill: C.blau })}${anzeige({ led: [50, 120, 230], lcd: "230", ein: "V~", lcd2: "50 Hz" })}${fuss(["Echt: vibriert (ab ca. 200 V),", "Wert bleibt stehen.", "Geist: Wert fällt zusammen."])}${merke("Geisterspannung kommt oft von Leitungen, die neben stromführenden liegen")}`),
    fi: () => svg(`${titel("FI auslösen: L gegen Schutzkontakt, dann BEIDE Tasten")}${szene({ ziel: dose(440, 160), p1: { x: 440, y: 113, w: 78, druck: true, k: [0, -20] }, p2: { x: 461, y: 160, w: 30, druck: true, k: [-10, 60] } })}${t(515, 108, "L1 an den", { size: 12.5, w: 700 })}${t(515, 123, "Schutzkontakt", { size: 12.5, w: 700 })}${t(515, 168, "L2 ins Loch", { size: 12.5, w: 700, fill: C.rot })}${t(515, 183, "mit Phase", { size: 12.5, w: 700, fill: C.rot })}${fi(622, 70, false)}${t(659, 190, "▼", { size: 22, a: "middle" })}${fi(622, 200, true)}${t(706, 250, "klack!", { size: 16, w: 800, fill: C.gruen })}${fuss(["Der FI muss sofort fallen.", "Fällt er nicht: loslassen!"], 330)}${merke("Zeigt nur, DASS er auslöst. Zeit und Strom misst nur das METRALINE!")}`),
    phase: () => svg(`${titel("Wo ist die Phase (L)? Einpolig mit der Spitze L2")}${szene({ ziel: dose(440, 150), p1: { x: 318, y: 316, w: 96, k: [-14, 30] }, p2: { x: 461, y: 150, w: 34, druck: true, k: [-10, -10] } })}<circle cx="318" cy="316" r="17" fill="none" stroke="${C.rot}" stroke-width="3" stroke-dasharray="5 4"/>${t(346, 352, "Spitze L1 bleibt frei,", { size: 14, w: 800, fill: C.rot, rand: true })}${t(346, 370, "berührt nichts!", { size: 14, w: 800, fill: C.rot, rand: true })}${anzeige({ blitz: true, lcd: "0.0" })}${fuss(["Roter Blitz = hier ist L.", "Beide Griffe dabei fest", "in der Hand halten."])}${merke("Kein Blitz heißt NICHT spannungsfrei! Das geht nur zweipolig.")}`),
    dreh: () => svg(`${titel("Drehfeld prüfen: Spitze L1 an L1, Spitze L2 an L2")}${szene({ ziel: `<rect x="372" y="70" width="150" height="104" rx="6" fill="#fff" stroke="${C.linie}" stroke-width="2"/>${[["L1", "#8a5a2b"], ["L2", "#222"], ["L3", "#8b939b"]].map(([n, c], i) => `<rect x="${384 + i * 44}" y="116" width="36" height="46" rx="3" fill="#e4e7eb" stroke="${C.linie}"/><circle cx="${402 + i * 44}" cy="144" r="8" fill="#b9bfc6" stroke="${C.linie}"/><path d="M${402 + i * 44} 116 V80" stroke="${c}" stroke-width="7"/>${t(402 + i * 44, 130, n, { size: 12, w: 800, a: "middle" })}`).join("")}`, p1: { x: 402, y: 146, w: 80, k: [0, 14] }, p2: { x: 446, y: 146, w: 28, k: [-10, 60] } })}${anzeige({ led: [50, 120, 230, 400], dreh: "R", lcd: "400", ein: "V~", lcd2: "50 Hz" })}${fuss(["Grün nach rechts = Rechtsdrehfeld", "Grün nach links = Linksdrehfeld", "Danach Spitzen tauschen:", "Der Pfeil muss wechseln."], 318)}${merke("Beide Griffe fest umfassen · geht von 230 bis 900 V im geerdeten Drehstromnetz")}`),
    durch: () => svg(`${titel("Durchgang prüfen: zum Beispiel eine Schmelzsicherung")}${szene({ ziel: `<rect x="368" y="130" width="150" height="46" rx="8" fill="#f6f1e2" stroke="${C.linie}" stroke-width="2"/><rect x="360" y="126" width="26" height="54" rx="4" fill="#c7ced6" stroke="${C.linie}"/><rect x="500" y="126" width="26" height="54" rx="4" fill="#c7ced6" stroke="${C.linie}"/>${t(443, 158, "16 A", { size: 15, w: 800, a: "middle" })}${t(443, 112, "ausgebaut, spannungsfrei", { size: 13, w: 700, a: "middle", fill: C.gruen })}`, p1: { x: 372, y: 168, w: 72, k: [0, 14] }, p2: { x: 512, y: 178, w: 38, k: [-10, 50] } })}${anzeige({ ohm: "an", lcd: "", ein: "" })}${t(692, 258, "piiiep", { size: 22, w: 800, a: "middle", fill: "#26301a" })}${fuss(["Gelbes Ω + Piepton = Durchgang", "Still = unterbrochen"])}${merke("Piepst schon unter 100 kΩ! Ein guter Schutzleiter braucht die Messung mit dem METRALINE.")}`),
    klein: () => svg(`${titel("Kleine Spannungen: Batterie, Klingeltrafo, LED-Netzteil")}${szene({ ziel: `<rect x="448" y="86" width="26" height="10" rx="2" fill="#c7ced6" stroke="${C.linie}"/><rect x="432" y="96" width="58" height="112" rx="8" fill="#31405c" stroke="${C.linie}" stroke-width="2"/><rect x="432" y="96" width="58" height="28" rx="6" fill="#c98a2c"/>${t(461, 118, "+", { size: 22, w: 800, a: "middle", fill: "#fff" })}${t(461, 160, "1,5 V", { size: 15, w: 800, a: "middle", fill: "#fff" })}${t(461, 199, "−", { size: 24, w: 800, a: "middle", fill: "#fff" })}${t(500, 100, "Plus", { size: 13, w: 700 })}${t(500, 210, "Minus", { size: 13, w: 700 })}`, p2: { x: 461, y: 86, w: 76, k: [0, -10] }, p1: { x: 461, y: 209, w: 52, k: [0, 60] } })}${anzeige({ lcd: "1.5", ein: "V⎓", lcd2: "Lo U   +" })}${fuss(["1. Spitzen zusammenhalten", "2. Taste an L2 3-mal drücken", "3. „Lo U“ erscheint: messen", "4. + heißt: L2 liegt am Plus"], 318)}${merke("Misst 1,0 bis 11,9 V · bleibt 10 Sekunden an, danach neu starten")}`),
    bruch: () => svg(`${titel("Kabelbruch finden, ohne das Kabel zu öffnen")}${szene({ ziel: `<path d="M560 70 C470 70 470 150 400 150 S300 110 250 96" stroke="${C.linie}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M560 70 C470 70 470 150 400 150 S300 110 250 96" stroke="#f08a24" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M372 136 l10 14 l-6 4 l10 14" stroke="${C.rot}" stroke-width="4" fill="none"/>${t(384, 122, "Bruch", { size: 15, w: 800, fill: C.rot, a: "middle" })}${t(598, 112, "vom Stecker", { size: 12.5, w: 700, a: "end" })}${t(598, 128, "(Phase)", { size: 12.5, w: 700, a: "end" })}<path d="M450 56 H350" stroke="${C.blau}" stroke-width="4"/><path d="M362 48 L348 56 L362 64" stroke="${C.blau}" stroke-width="4" fill="none"/>${t(400, 78, "so fahren", { size: 12.5, w: 700, fill: C.blau, a: "middle" })}`, p2: { x: 516, y: 48, w: 30, druck: true, sensor: true, k: [-10, 50] } })}${anzeige({ ohm: "blink", lcd: "0.0" })}${fuss(["Gelbes Ω blinkt = Ader ist heil", "Blinken hört auf = hier ist", "der Bruch."])}${merke("Kabel muss eingesteckt sein und offen liegen · ab 230 V im geerdeten Netz")}`),
    ohm: () => svg(`${titel("Widerstand und Dioden")}
      <rect x="22" y="60" width="265" height="310" rx="12" fill="#fff" stroke="${C.grau}"/>${t(154, 88, "Widerstand", { size: 17, w: 800, a: "middle" })}<path d="M50 150 H105 M205 150 H258" stroke="${C.linie}" stroke-width="5"/><rect x="105" y="132" width="100" height="36" rx="10" fill="#e3c08f" stroke="${C.linie}" stroke-width="2"/>${[122, 142, 162, 186].map((x, i) => `<rect x="${x}" y="132" width="9" height="36" fill="${["#7a4a1c", "#111", "#f08a24", "#c9a24a"][i]}"/>`).join("")}${zeilen(40, 206, ["1. Spitzen zusammenhalten", "2. Taste an L2 1-mal drücken", "3. „kΩ“ erscheint", "4. messen: 0,1 bis 300 kΩ"], { size: 14.5 })}${t(40, 320, "„OL“ = größer als 300 kΩ", { size: 13.5, w: 600, fill: C.grau })}${t(40, 342, "oder kein Durchgang", { size: 13.5, w: 600, fill: C.grau })}
      <rect x="305" y="60" width="285" height="310" rx="12" fill="#fff" stroke="${C.grau}"/>${t(447, 88, "Diode", { size: 17, w: 800, a: "middle" })}<path d="M335 150 H560" stroke="${C.linie}" stroke-width="5"/><path d="M425 126 L470 150 L425 174 Z" fill="${C.linie}"/><path d="M470 124 V176" stroke="${C.linie}" stroke-width="6"/>${t(350, 132, "L2 +", { size: 14, w: 800, fill: C.rot })}${t(350, 194, "Anode", { size: 12.5 })}${t(548, 132, "L1 −", { size: 14, w: 800, a: "end" })}${t(552, 194, "Kathode (Ring)", { size: 12.5, a: "end" })}${zeilen(322, 226, ["1. Spitzen zusammenhalten", "2. Taste an L2 2-mal drücken", "3. „diod“ erscheint", "4. Wert 0,3 bis 2,0 V = gut"], { size: 14.5 })}${t(322, 328, "0,0 V = durchgebrannt", { size: 13.5, w: 600, fill: C.grau })}${t(322, 348, "umgedreht „OL“ = normal", { size: 13.5, w: 600, fill: C.grau })}
      ${anzeige({ lcd: "4.7", ein: "kΩ" })}${merke("Nur spannungsfrei! Kondensatoren vorher entladen")}`),
    licht: () => svg(`${titel("Taschenlampe: Licht genau an der Messstelle")}<rect x="345" y="50" width="182" height="300" fill="#2b3038"/>${szene({ ziel: `<rect x="372" y="78" width="140" height="80" rx="5" fill="#5a616b" stroke="#111"/>${[0, 1, 2].map((i) => `<circle cx="${402 + i * 40}" cy="118" r="11" fill="#8d949d" stroke="#111"/>`).join("")}`, p2: { x: 432, y: 180, w: 14, druck: true, licht: true, k: [-10, 40] } })}${anzeige({ lcd: "0.0" })}${fuss(["Spitzen offen lassen,", "Taste an L2 1 Sekunde drücken.", "Geht nach 10 s von selbst aus."])}${merke("Praktisch im dunklen Verteiler oder in der Abzweigdose")}`),
  };

  const geraet = () => svg(`${titel("Dein DUSPOL digital: zwei Griffe, zwei Tasten")}${L1(150, 60, 0)}${L2(330, 60, 0)}<path d="M150 272 C150 400 330 400 330 280" stroke="${C.schwarz}" stroke-width="7" fill="none"/>
    ${[["1", 150, 70, 60, 84], ["2", 150, 200, 60, 200], ["3", 330, 70, 420, 70], ["4", 347, 112, 420, 106], ["5", 330, 130, 420, 142], ["6", 330, 152, 420, 178], ["7", 331, 200, 420, 214], ["8", 331, 250, 420, 250]].map(([n, x1, y1, x2, y2]) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${C.blau}" stroke-width="2"/><circle cx="${x2}" cy="${y2}" r="13" fill="${C.blau}"/>${t(x2, y2 + 5, n, { w: 800, fill: "#fff", a: "middle" })}`).join("")}
    ${[["Spitze L1 (Minus)", 1], ["Taste am Griff L1: nur für die Last, zusammen mit 7", 2], ["Spitze L2 (Plus), auch für die Phasenprüfung", 3], ["Lampe und Kabelbruch-Sensor", 4], ["LEDs: 50 · 120 · 230 · 400 V, Blitz, Drehfeld, Ω", 5], ["Display: Wert, V oder kΩ, Hertz, + oder −", 6], ["Taste am Griff L2: schaltet alle Funktionen", 7], ["Vibrationsmotor (beide Tasten), hinten 2 × AAA", 8]].map(([s, n], i) => `<circle cx="462" cy="${63 + i * 40}" r="11" fill="${C.blau}"/>${t(462, 68 + i * 40, n, { size: 12, w: 800, fill: "#fff", a: "middle" })}${t(480, 68 + i * 40, s, { size: 12.3, w: 600 })}`).join("")}`, 400);

  const T = [
    { id: "start", t: "📋 Überblick" }, { id: "test", t: "1 Selbsttest", h: "Immer zuerst: Funktioniert mein Duspol?" }, { id: "dose", t: "2 Spannung messen", h: "Ist Spannung da, und wie viel?" }, { id: "frei", t: "3 Spannungsfrei?", h: "Spannungsfreiheit feststellen, die wichtigste Prüfung" },
    { id: "last", t: "4 Last / Vibration", h: "Echte Spannung von Geisterspannung unterscheiden" }, { id: "fi", t: "5 FI auslösen", h: "Fehlerstrom-Schutzschalter bewusst auslösen" }, { id: "phase", t: "6 Phase finden", h: "Welche Ader ist L?" }, { id: "dreh", t: "7 Drehfeld", h: "Dreht der Motor richtig herum?" },
    { id: "durch", t: "8 Durchgang", h: "Ist die Leitung oder Sicherung ganz?" }, { id: "klein", t: "9 Kleinspannung", h: "Spannungen unter 6 Volt" }, { id: "ohm", t: "10 Widerstand & Diode", h: "Widerstände und Dioden prüfen" }, { id: "bruch", t: "11 Kabelbruch", h: "Unterbrechung berührungslos finden" }, { id: "licht", t: "12 Lampe", h: "Messstelle beleuchten" }, { id: "video", t: "▶️ Videos" },
  ];
  const TEXT = {
    test: { s: ["Beide Spitzen aneinanderhalten.", "Die Taste am großen Griff <b>L2</b> etwa <b>3 Sekunden</b> gedrückt halten.", "Es piepst, alle LEDs laufen durch, Anzeige und Lampe leuchten.", "Dann an einer <b>bekannten Steckdose</b> prüfen: 230 V, roter Blitz, und mit beiden Tasten muss der Griff vibrieren."], w: "Vor UND nach jeder Prüfung testen. Fällt eine Anzeige aus, das Gerät nicht mehr benutzen.", wo: "Jedes Mal, bevor du etwas anfasst" },
    dose: { s: ["Nur an den isolierten Griffen halten, nie an den Spitzen.", "Spitze L1 und Spitze L2 in die beiden Löcher stecken. Die Reihenfolge ist bei Wechselspannung egal.", "Wert ablesen. <b>V~</b> ist Wechselspannung, <b>V⎓</b> ist Gleichspannung.", "Bei Gleichspannung zeigt <b>+ oder −</b>, was an der Spitze <b>L2</b> anliegt."], w: "Höchstens 30 Sekunden am Stück. Bis 1000 V Wechsel- und 1200 V Gleichspannung, in Anlagen CAT III 1000 V oder CAT IV 600 V.", wo: "Steckdose, Klemme, Herdanschluss, Verteiler, PV-Anlage" },
    frei: { s: ["Sicherung oder FI <b>ausschalten</b> und <b>gegen Wiedereinschalten sichern</b>.", "Duspol testen (Punkt 1).", "Alle Kombinationen prüfen: L–N, L–PE, N–PE. Bei Drehstrom auch L1–L2, L2–L3 und L1–L3.", "Jedes Mal auch <b>beide Tasten</b> drücken und die <b>Phase</b> prüfen.", "Duspol danach <b>noch einmal</b> an einer bekannten Spannung testen."], w: "Das ist Schritt 3 der fünf Sicherheitsregeln. Spannungsfrei ist es nur, wenn Anzeige, Phasenprüfung UND Vibration nichts melden. Die Phasenprüfung klappt nur im geerdeten Wechselstromnetz.", wo: "Vor jeder Arbeit an Dose, Schalter, Lampe, Verteiler" },
    last: { s: ["Beide Spitzen anlegen.", "<b>Beide Tasten gleichzeitig</b> drücken, je eine an jedem Griff.", "Bei echter Spannung ab etwa 200 V <b>vibriert</b> der Griff L2, und der Wert bleibt.", "Fällt der Wert stark ab, war es nur eine eingekoppelte „Geisterspannung“."], w: "Beide Tasten an L gegen PE lösen den FI aus! Das ist im Haus nicht immer erwünscht (Computer, Tiefkühltruhe).", wo: "Abgeschaltete Ader zeigt trotzdem 30 bis 100 V, lange Leitungen, Wechselschaltungen. Entlädt auch Kondensatoren." },
    fi: { s: ["Bescheid geben: Gleich ist der Strom weg. Computer vorher herunterfahren.", "Zuerst mit Punkt 6 das Loch mit der <b>Phase</b> suchen.", "Spitze L2 an die <b>Phase</b>, Spitze L1 an den <b>Schutzkontakt</b>. Es muss etwa 230 V anzeigen.", "<b>Beide Tasten</b> drücken: Ein FI mit 10 oder 30 mA muss sofort auslösen.", "FI wieder einschalten."], w: "Keine 230 V zwischen Phase und Schutzkontakt? Dann NICHT drücken, der Schutzleiter könnte unterbrochen sein, und Metallgehäuse könnten unter Spannung kommen. Löst der FI nicht sofort aus, loslassen und den Fehler suchen. Es ersetzt keine FI-Messung nach VDE, dafür ist dein METRALINE da.", wo: "Schnell sehen, ob eine Steckdose am FI hängt und an welchem" },
    phase: { s: ["<b>Beide Griffe</b> voll mit den Händen umfassen.", "Taste an L2 kurz drücken, die Anzeige zeigt 0,0. Das Gerät ist 10 Sekunden an.", "Nur die Spitze <b>L2</b> an die Ader halten. Die Spitze L1 berührt nichts.", "<b>Roter Blitz</b> = das ist die Phase."], w: "Geht nur im geerdeten Netz ab 230 V. Auf Leiter, Teppich oder mit Handschuhen kann die Anzeige ausbleiben. Darum nie als Beweis für „spannungsfrei“ nehmen.", wo: "L und N auseinanderhalten, geschaltete Ader am Lichtschalter finden" },
    dreh: { s: ["Beide Griffe voll umfassen.", "Spitze L1 an die erste, Spitze L2 an die zweite Phase. Es müssen etwa <b>400 V</b> angezeigt werden.", "Grüner Pfeil <b>►</b> = Rechtsdrehfeld, Pfeil <b>◄</b> = Linksdrehfeld.", "<b>Gegenprobe:</b> Spitzen tauschen, der Pfeil muss wechseln.", "Genauso L2–L3 und L3–L1 prüfen."], w: "Arbeit unter Spannung! Kein Pfeil heißt oft nur: schlechter Stand oder Handschuhe. CEE-Steckdosen müssen ein Rechtsdrehfeld haben.", wo: "CEE-Steckdose, Motor, Verteiler" },
    durch: { s: ["Stromkreis <b>spannungsfrei</b> machen und prüfen.", "Beide Spitzen an die Enden halten.", "<b>Piepton und gelbes Ω</b> = Verbindung ist da.", "Liegt doch Spannung an, schaltet das Gerät von selbst um und zeigt sie an."], w: "Es piepst bei allem unter 100 kΩ, also auch bei schlechten Verbindungen. Schutzleiter und Potenzialausgleich immer mit dem METRALINE messen.", wo: "Sicherung, Klingelleitung, Adern zuordnen, Schalter prüfen" },
    klein: { s: ["Spitzen kurz zusammenhalten.", "Die Taste an L2 <b>3-mal</b> drücken, bis <b>„Lo U“</b> erscheint.", "Innerhalb von 10 Sekunden messen.", "Ab 12 V schaltet das Gerät automatisch in den normalen Bereich."], w: "Ab 6 V geht es auch ohne diesen Schritt.", wo: "Batterie, Rauchmelder, Klingel, LED-Trafo, Thermostat" },
    ohm: { s: ["Alles <b>spannungsfrei</b> machen.", "Spitzen zusammenhalten und die Taste an L2 drücken: <b>1-mal</b> für Widerstand, <b>2-mal</b> für Diode.", "Innerhalb von 10 Sekunden messen."], w: "Für Widerstände unter 100 Ohm ist das Gerät zu grob. Dafür nimmst du ein Multimeter oder das METRALINE.", wo: "Heizelement grob prüfen, Fühler, Diode im Klingelkreis" },
    bruch: { s: ["Kabel einstecken. Die Phase muss auf der kaputten Ader liegen, sonst den Stecker umdrehen.", "Taste an L2 kurz drücken und den Griff L2 voll umfassen.", "Mit dem <b>Sensor oben am Gerät</b> vom Stecker aus am Kabel entlangfahren.", "Solange das gelbe Ω <b>blinkt</b>, ist die Ader heil. Hört es auf, ist dort der Bruch."], w: "Das Kabel steht unter Spannung. Bei beschädigter Isolierung nicht benutzen.", wo: "Kabeltrommel, Lichterkette, Verlängerung. Für Leitungen in der Wand nimmst du den PeakTech." },
    licht: { s: ["Spitzen frei lassen.", "Taste an L2 <b>1 Sekunde</b> drücken.", "Die Lampe geht nach 10 Sekunden von selbst aus."], w: "Das Display leuchtet bei Dunkelheit automatisch.", wo: "Dunkler Verteiler, Abzweigdose, Keller" },
  };
  const VIDEOS = [
    ["wVIfpk_bF5c", "BENNING DUSPOL digital – Spannungsprüfer", "BENNING (Hersteller)", "2:21", "Damit anfangen: kurz und vom Hersteller"],
    ["vRSu2ZG7t0o", "Der Duspol an der Steckdose: Messung, Frequenz, Phase, FI-Test, Störspannungen", "Andreas Blomberg", "10:17", "Passt zu den Punkten 2, 4, 5 und 6"],
    ["0fAXkTjcZYs", "Das Einschalten und der Selbsttest", "Andreas Blomberg", "1:33", "Passt zu Punkt 1"],
    ["XWMgZTKYtsw", "Kleinspannung messen mit dem Duspol digital", "Andreas Blomberg", "3:18", "Passt zu Punkt 9"],
    ["Thmqk7OqGZo", "Benning Duspol digital: Diese Funktion hat mich überzeugt", "ProofWood Technik", "15:16", "Ausführlicher Test des Geräts"],
  ];
  const videos = (n) => `<div class="dus-vid">${VIDEOS.slice(0, n).map(([id, ti, wer, dauer, zu]) => `<a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener"><span class="dus-play">▶</span><span><b>${esc(ti)}</b><small>${esc(wer)} · ${dauer} Min.</small><em>${esc(zu)}</em></span></a>`).join("")}</div>`;
  const KURZ = [["1", "Selbsttest", "Spitzen zusammen + Taste L2 3 s"], ["2", "Spannung", "nur anlegen, keine Taste"], ["4", "Last, Vibration", "beide Tasten"], ["5", "FI auslösen", "L gegen PE + beide Tasten"], ["6", "Phase", "Taste L2 kurz, nur Spitze L2 anlegen"], ["7", "Drehfeld", "an zwei Phasen anlegen, keine Taste"], ["8", "Durchgang", "nur anlegen, keine Taste"], ["9", "Kleinspannung", "Spitzen zusammen + 3-mal Taste L2"], ["10", "Widerstand", "Spitzen zusammen + 1-mal Taste L2"], ["10", "Diode", "Spitzen zusammen + 2-mal Taste L2"], ["11", "Kabelbruch", "Taste L2 kurz, Sensor ans Kabel"], ["12", "Lampe", "Taste L2 1 Sekunde, Spitzen offen"]];
  let tab = "start";

  A.register("duspol", { render(el, arg) {
    if (arg && T.some((x) => x.id === arg)) tab = arg;
    const i = Math.max(0, T.findIndex((x) => x.id === tab)), s = T[i], x = TEXT[s.id];
    let inhalt;
    if (s.id === "start") inhalt = `<div class="g-bild">${geraet()}</div>
      <div class="g-box warn"><b>Die 4 wichtigsten Regeln</b><ul class="g-list"><li>Nur an den isolierten Griffen halten. Die Metallspitzen nie berühren.</li><li>Vor und nach jeder Prüfung testen.</li><li>Höchstens 30 Sekunden am Stück an Spannung halten.</li><li>Spannungsfrei stellst du nur <b>zweipolig</b> fest, nie mit dem roten Blitz allein.</li></ul></div>
      <h3>Spickzettel: Welche Taste für was?</h3><div class="dus-kurz">${KURZ.map(([n, a, b]) => `<button data-t="${T.find((q) => q.t.startsWith(n + " ")).id}"><b>${esc(a)}</b><small>${esc(b)}</small></button>`).join("")}</div>
      <p class="muted">Das Gerät schaltet sich ab 6 V selbst ein und nach 10 Sekunden aus. Bei leeren Batterien zeigen die LEDs ab 50 V weiter Spannung an, das Display erst ab 90 V. Trotzdem bald neue einlegen: 2 × AAA, hinten im Griff L2.</p>
      <h3>Zum Anschauen</h3>${videos(2)}`;
    else if (s.id === "video") inhalt = `<p>Die Videos öffnen sich auf YouTube.</p>${videos(5)}<p class="muted">Ausgesucht nach Titel und Anbieter. Im Zweifel gilt immer die Bedienungsanleitung von BENNING.</p>`;
    else inhalt = `<div class="g-bild">${B[s.id]()}</div><h3>So geht's</h3><ol class="g-steps">${x.s.map((q) => `<li>${q}</li>`).join("")}</ol><div class="g-box info"><b>📍 Dafür brauchst du es</b>${x.wo}</div><div class="g-box warn"><b>⚠️ Aufpassen</b>${x.w}</div>`;
    el.innerHTML = `<header class="vh"><div><h2>⚡ Spannungsprüfer DUSPOL digital</h2><p class="muted">Dein zweipoliger Spannungsprüfer von Benning (050263): jede Funktion mit Bild.</p></div></header>
      <div class="g-tabs">${T.map((q) => `<button class="chip ${q.id === s.id ? "on" : ""}" data-t="${q.id}">${esc(q.t)}</button>`).join("")}</div>
      <div class="card g-card"><h3>${esc(s.h || s.t.replace(/^\S+ /, ""))}</h3><div class="g-text">${inhalt}</div>
      <div class="row wrap" style="margin-top:14px">${i ? `<button class="btn ghost" data-t="${T[i - 1].id}">‹ ${esc(T[i - 1].t)}</button>` : ""}<span class="grow"></span>${i < T.length - 1 ? `<button class="btn volt" data-t="${T[i + 1].id}">${esc(T[i + 1].t)} ›</button>` : ""}</div></div>
      <p class="muted"><small>Nach der Bedienungsanleitung BENNING DUSPOL digital (10/2015) und dem BENNING-Datenblatt. Skizzen vereinfacht. Nur für Elektrofachkräfte, maßgeblich ist die Anleitung, die deinem Gerät beiliegt.</small></p>`;
    el.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { tab = b.dataset.t; if (location.hash !== "#duspol") history.replaceState(null, "", "#duspol"); A.refresh(); window.scrollTo(0, 0); }));
  } });
})();

// ---- views-anleitung.js
// Ansicht: Anleitung METRALINE MF – Ablauf, Zubehör, Einrichten, Speichern, jede Messung mit Skizze, Grenzwerte, PDF-Spickzettel.
(function () {
  const A = window.App; const { esc } = A;
  const BI = () => window.AnleitungBilder.B;

  // ---------- Einstellungen je Messung (für Seite und PDF) ----------
  const EINST = [
    { m: "Nullabgleich Messleitungen", wann: "1× vor RPE, immer mit der Leitung/Trommel, die du benutzt", func: "Durchgang (R Low)", modus: "LowΩ", p: [["Grenzwert", "egal"]],
      an: "Rote Leitung (bzw. Prüftasten-Leitung) und blaue Leitung (mit Trommel) an den Enden zusammenklemmen", tun: "Taste zero → Symbol „zero“ erscheint. Bleibt gespeichert, bis du wieder zero drückst.", gut: "Anzeige ≈ 0,00 Ω", frei: true },
    { m: "Schutzleiter RPE (Niederohm)", wann: "Neuanlage: jede Steckdose, jeder Leuchtenauslass, Herd, Potentialausgleich", func: "Durchgang (R Low)", modus: "LowΩ", p: [["Grenzwert", "1,0 Ω"]],
      an: "Blau → Haupterdungsschiene/PAS (MPEC), z. B. über die 50-m-Trommel · Rot (Prüfspitze oder Prüftasten-Leitung) → PE-Kontakt am Prüfpunkt (PCC)", tun: "START (oder Taste am Griff) · je Stromkreis den höchsten Wert speichern", gut: "≤ 1 Ω (Richtwert). Neuanlage meist 0,1 – 0,6 Ω", frei: true },
    { m: "Isolationswiderstand Riso", wann: "Je Stromkreis im Verteiler, spannungsfrei, Verbraucher ab!", func: "Isolationswiderstand", modus: "—", p: [["Volt", "500 V"], ["Grenzwert", "1,0 MΩ"]],
      an: "Rot → Leiter (L-Abgang am LS, danach N des Kreises) · Blau → PE-Schiene. Grün bleibt frei.", tun: "START · Klemmen erst nach der Entladung lösen · L gegen PE und N gegen PE (oder L+N gebrückt gegen PE)", gut: "≥ 1 MΩ (Neuanlage meist „>999 MΩ“ – bei 500 V zeigt das Gerät bis 999 MΩ). SELV/PELV: 250 V, ≥ 0,5 MΩ", frei: true },
    { m: "Spannung / Polarität", wann: "Jede Steckdose nach dem Einschalten", func: "Spannung", modus: "—", p: [],
      an: "Schuko-Adapter in die Steckdose (oder L rot, N blau, PE grün an Klemmen)", tun: "Wert sofort ablesen, Speichern nicht nötig", gut: "U L-N ≈ 230 V · U L-PE ≈ 230 V · U N-PE ≈ 0 V (wenige Volt)", frei: false },
    { m: "Schleifenimpedanz Zs (mit FI)", wann: "Jeder Stromkreis an der entferntesten Steckdose", func: "Fehlerschleifenimpedanz", modus: "RCD (FI-Auslösesperre)", p: [["Typ", "B (wie LS)"], ["Zeit", "bei Typ B grau „5 In“ (= 5 × Nennstrom), bei C „10 In“ – nichts einstellen. Nur bei Schmelzsicherung gG: 0,4 s"], ["Curr", "16 A (LS-Nennstrom)"]],
      an: "Schuko-Adapter in die Steckdose", tun: "START · FI löst nicht aus · save (L_ID = Stromkreis-Nr.)", gut: "Isc ≥ Grenzwert (B16: 80 A) → OK-Symbol · Zs B16 ≤ 2,87 Ω, mit 2/3-Reserve ≤ 1,92 Ω", frei: false },
    { m: "Schleifenimpedanz Zs (ohne FI)", wann: "Alte Verteiler nur mit LS", func: "Fehlerschleifenimpedanz", modus: "Schleife (Loop)", p: [["Typ", "B/C/gG"], ["Zeit", "bei B/C grau „5 In“/„10 In“ – nichts einstellen · nur bei gG/NH: 0,4 s (Steckdosenkreise) bzw. 5 s (Zuleitungen)"], ["Curr", "LS-Nennstrom"]],
      an: "Schuko-Adapter oder Klemmen L/N/PE", tun: "START · Achtung: in FI-Kreisen löst Modus Loop den FI aus!", gut: "OK-Symbol / Isc ≥ Grenzwert", frei: false },
    { m: "Netzimpedanz L-N (optional)", wann: "Am Verteiler oder Herd, wenn Ik L-N gefragt ist", func: "Leitungsimpedanz", modus: "Leitung", p: [["Typ", "wie Sicherung"], ["Zeit", "bei B/C fest (grau), nur bei gG einstellbar"], ["Curr", "Nennstrom"]],
      an: "Schuko-Adapter oder Klemmen", tun: "START · save", gut: "OK-Symbol", frei: false },
    { m: "FI-Prüfung komplett", wann: "1× je FI an einer Steckdose dahinter", func: "RCD", modus: "Auto", p: [["IΔn", "30 mA"], ["Typ", "wie FI-Aufdruck: AC / A,F / B · G = normal, S = selektiv"]],
      an: "Schuko-Adapter in eine Steckdose hinter dem FI", tun: "START · FI fliegt 4× → jedes Mal wieder einschalten, Gerät misst weiter · am Ende save · danach Prüftaste T am FI drücken", gut: "x1 ≤ 300 ms · x5 ≤ 40 ms · x½ löst nicht aus · IΔ 15–30 mA · Uc ≤ 50 V", frei: false },
    { m: "FI Auslösezeit einzeln", wann: "Wenn nur ta gebraucht wird", func: "RCD", modus: "Zeit", p: [["IΔn", "30 mA"], ["Faktor", "x1"], ["Typ", "A,F G"], ["Pol.", "0°"]],
      an: "Schuko-Adapter", tun: "START · save", gut: "t ≤ 300 ms · Uc ≤ 50 V", frei: false },
    { m: "Berührungsspannung Uc (ohne Auslösen)", wann: "Grenzwert Uc einstellen (gilt dann für alle RCD-Messungen)", func: "RCD", modus: "Uc", p: [["IΔn", "30 mA"], ["Grenzwert", "50 V (25 V Sonderräume)"]],
      an: "Schuko-Adapter", tun: "START", gut: "Uc ≤ 50 V", frei: false },
    { m: "Drehfeld", wann: "Herd, CEE-Dosen, Durchlauferhitzer", func: "Spannung", modus: "—", p: [],
      an: "Rot → L1 · Blau → L2 · Grün → L3 (Klemmen in Herdanschlussdose / CEE) – immer in dieser Reihenfolge", tun: "Wert ablesen · ggf. save", gut: "Phasenfolge 1-2-3 = Rechtsdrehfeld · U je 400 V", frei: false },
  ];

  const GRENZ = [
    ["Schutzleiter RPE", "≤ 1 Ω (Richtwert); genau: R = Länge × 0,0121 Ω/m bei 1,5 mm² (20 m ≈ 0,24 Ω)"],
    ["Isolation Riso (bis 500 V)", "Prüfspannung 500 V DC · ≥ 1,0 MΩ"],
    ["Isolation SELV/PELV", "Prüfspannung 250 V DC · ≥ 0,5 MΩ"],
    ["Netzspannung", "230 V ± 10 % (207 – 253 V) · N-PE nahe 0 V"],
    ["Zs Leitungsschutz B10 / B13 / B16 / B20", "≤ 4,60 / 3,54 / 2,87 / 2,30 Ω (mit 2/3-Reserve: 3,07 / 2,36 / 1,92 / 1,53 Ω)"],
    ["Zs Leitungsschutz C16", "≤ 1,44 Ω (mit 2/3-Reserve 0,96 Ω)"],
    ["Abschaltzeit TN", "Endstromkreise ≤ 32 A: 0,4 s · Verteiler/Hauptleitung: 5 s"],
    ["FI 30 mA, Auslösezeit", "bei 1 × IΔn ≤ 300 ms (selektiv S: 130 – 500 ms) · bei 5 × IΔn ≤ 40 ms"],
    ["FI Auslösestrom IΔ", "zwischen 50 % und 100 % von IΔn (30-mA-FI: 15 – 30 mA)"],
    ["Berührungsspannung UB/Uc", "≤ 50 V (Sonderräume, Landwirtschaft: ≤ 25 V)"],
    ["Drehfeld", "rechts (1-2-3)"],
  ];

  const GERAETE_AB = ["Geschirrspüler, Waschmaschine, Trockner", "Kühl- und Gefrierschrank", "Herd/Kochfeld/Backofen: am Herdanschluss abklemmen (fest angeschlossen!)", "Durchlauferhitzer, Boiler, Untertischspeicher", "LED-Leuchten, Trafos, LED-Treiber: abklemmen", "Dimmer, elektronische Schalter, Bewegungsmelder", "Smart-Home-Aktoren, Rollladen-Steuerungen, USB-Steckdosen", "Rauchwarnmelder 230 V, Klingeltrafo, Hutschienen-Netzteile", "Überspannungsschutz (SPD) im Verteiler: Steckteile ziehen", "Brandschutzschalter (AFDD) und FI/LS mit Elektronik: aus bzw. nach Herstellerangabe", "Router, Heizungs- und Fußbodenheizungs-Regler, Wallbox"];

  // ---------- Abschnitte ----------
  const li = (arr) => `<ol class="g-steps">${arr.map((s) => `<li>${s}</li>`).join("")}</ol>`;
  const ul = (arr) => `<ul class="g-list">${arr.map((s) => `<li>${s}</li>`).join("")}</ul>`;
  const box = (cls, titel, html) => `<div class="g-box ${cls}"><b>${titel}</b>${html}</div>`;
  const einst = (i) => { const e = EINST[i]; return `<div class="g-set"><div class="g-set-h">${e.frei ? '<span class="badge">spannungsfrei</span>' : '<span class="badge st-abgelehnt">unter Spannung</span>'} <b>${esc(e.m)}</b></div>
    <table class="tbl g-tbl"><tr><th>FUNC</th><td>${esc(e.func)}</td></tr><tr><th>Modus</th><td>${esc(e.modus)}</td></tr>${e.p.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}<tr><th>Anschluss</th><td>${esc(e.an)}</td></tr><tr><th>Messen</th><td>${esc(e.tun)}</td></tr><tr><th>In Ordnung</th><td><b>${esc(e.gut)}</b></td></tr></table></div>`; };

  const kundenBeispiel = () => { const k = A.all("kunden").slice(-1)[0]; return k ? `<p>Beispiel aus deiner Kartei: <b>${esc(A.kundeName(k))}</b> hat ${esc(k.nr)} → am Gerät <b>Kunde-ID ${window.Metraline.geraetNr(k)}</b>.</p>` : ""; };
  const S = [
    { id: "start", t: "1 · Uhrzeit & Start", bild: "tasten", html: () => `
      <p class="g-lead">Das machst du <b>einmal</b>, bevor du das erste Mal misst. Die Uhr ist ab Werk falsch (z. B. 09/01/2024) – und das Datum steht in jeder Messung und später im Prüfprotokoll.</p>
      ${box("info", "Wichtig: „Test drücken“", "<p>Wenn im Display <b>„Test drücken“</b> oder <b>„Test“</b> steht, ist die große grüne Taste <b>START / enter</b> gemeint. Es gibt keine eigene Test-Taste.</p>")}
      ${box("ok", "Uhrzeit und Datum einstellen", li([
        "Gerät mit <b>ein/aus</b> einschalten (kurz drücken). Ein paar Sekunden warten, bis die Messanzeige da ist.",
        "Taste <b>set ⚙</b> drücken (oben, Zahnrad). Das Menü <b>Einstellungen</b> geht auf.",
        "Mit <b>▼</b> (Pfeil runter) so oft drücken, bis die Zeile <b>Datum/Uhrzeit</b> markiert ist.",
        "<b>START</b> (grüne Taste) drücken – jetzt siehst du Jahr, Monat, Tag, Stunde, Minute.",
        "Mit <b>▲▼</b> die Zeile wählen (z. B. <b>Jahr</b>).",
        "Mit <b>◀▶</b> den Wert ändern (▶ = höher, ◀ = niedriger) – z. B. Jahr auf 2026.",
        "Genauso Monat, Tag, Stunde und Minute einstellen.",
        "<b>START</b> drücken, um zu übernehmen, dann <b>esc</b> (oben rechts, ↵) so oft, bis die Messanzeige wieder da ist.",
        "<b>Kontrolle:</b> Taste <b>save</b> drücken – oben im Speicherfenster muss jetzt das richtige Datum und die richtige Uhrzeit stehen. Mit <b>esc</b> wieder raus."]))}
      ${box("info", "Gleich mit erledigen (im selben Menü set ⚙)", ul(["<b>Sprache</b>: Deutsch", "<b>Netzart</b>: TN (TT)", "<b>RCD-Standard</b>: EN 61008/EN 61009", "<b>ISC-Faktor</b>: 0,67 so lassen", "<b>Ausschaltzeit</b>: 10 min", "Alles Weitere steht im Reiter <b>Einrichten</b>."]))}
      ${box("warn", "Jedes Jahr kalibrieren lassen", "<p>Dein METRALINE ist am <b>30.11.2026</b> kalibriert (testo, Zertifikat 7749905). <b>Nächste Kalibrierung: 30.11.2027.</b> Das Datum steht auch auf dem Aufkleber am Gerät (Rekal.). Die App erinnert dich 2 Monate vorher auf der Übersicht. Zertifikat in der App unter Einstellungen → Messgerät & Kalibrierung hochladen. Hinweis: Das Datum, das die App aus dem Gerätespeicher liest, ist das Werksdatum – maßgeblich ist das Zertifikat.</p>")}
      ${box("info", "Akkus", "<p>6 × AA-Akkus. Laden mit dem Netzteil (Buchse oben). Während des Ladens nicht messen. Batteriesymbol oben rechts im Display beachten.</p>")}` },
    { id: "kunde", t: "2 · Kunde & Nummern", bild: "speichern", html: () => `
      <p class="g-lead">Im METRALINE kann man <b>nur Zahlen</b> eintragen – keine Namen, keine Adressen, kein „Küche“. Deshalb gibt dir die App einen <b>Messplan</b>: Dort steht neben jedem Stromkreis die Zahl, die du am Gerät einstellst. Du musst dir nichts merken.</p>
      ${box("ok", "Die drei Nummern – so einfach wie möglich", `<table class="tbl g-tbl">
        <tr><th>C_ID (Kunde)</th><td><b>Kunde-ID aus der App</b> (steht beim Kunden und oben im Messplan). Du selbst: Kunde 1.</td></tr>
        <tr><th>O_ID (Objekt)</th><td><b>Die Wohnung bzw. das Haus</b> – fast immer <b>1</b>. Nur bei mehreren Wohnungen desselben Kunden 2, 3 …</td></tr>
        <tr><th>L_ID (Ort)</th><td><b>Der Stromkreis</b> – die Nummer aus deinem Messplan, z. B. 1 = Küche Steckdosen, 2 = Bad, 3 = Wohnzimmer.</td></tr></table>
        <p>Kunde und Objekt stellst du <b>einmal</b> beim ersten Speichern ein – danach bleiben sie stehen. Unterwegs änderst du nur noch <b>L_ID</b>.</p>`)}
      ${box("info", "Vorher in der App (2 Minuten)", li([
        "Kunde anlegen oder öffnen – oben steht <b>⚡ Messgerät Kunde-ID</b> (K-1001 → 1).",
        "<b>Prüfprotokolle → + Prüfprotokoll</b>, Kunde wählen.",
        "Unter <b>Messen – Stromkreise</b> die Stromkreise eintragen: Bezeichnung = Küche Steckdosen, Bad, Licht Flur … Die <b>Nr.</b> vorne ist die L_ID fürs Gerät.",
        "Oben auf <b>📋 Messplan (für mich)</b> tippen → auf dem iPad offen lassen oder ausdrucken."]))}
      ${box("ok", "Am Gerät speichern – Schritt für Schritt", li([
        "Messung machen, die einen <b>Wert</b> ergibt (z. B. Fehlerschleifenimpedanz: START → „Z: 0.38 Ω“). <b>Spannung</b> lässt sich nicht speichern – das ist nur eine Live-Anzeige.",
        "Taste <b>save</b>. Oben steht „Speicher (leer)“ (= bisher nichts gespeichert) und <b>„Record: 1“ in Rot</b> (= wird gleich gespeichert).",
        "<b>◀</b> drücken → Nummern ändern (im Display „IDs ändern, Test drücken“).",
        "Mit <b>▲▼</b> die Zeile wählen, mit <b>◀▶</b> die Zahl ändern: <b>C_ID</b> = Kunde-ID · <b>O_ID</b> = 1 · <b>L_ID</b> = Stromkreis-Nr. aus dem Messplan.",
        "<b>START</b> drücken (= „Test“) → Nummern übernommen.",
        "<b>Noch einmal START</b> → jetzt ist es gespeichert: „Record 1“ wird <b>schwarz</b>. <b>Ohne dieses zweite START ist nichts gespeichert!</b>",
        "Nächster Stromkreis: messen → save → ◀ → nur <b>L_ID</b> ändern → START → START.",
        "Zu Hause: USB an den Mac, Gerät an → Prüfprotokoll öffnen → <b>⚡ Vom METRALINE laden</b>. Die Werte landen automatisch in der Zeile mit der gleichen Nr. (Küche, Bad …)."]))}
      ${kundenBeispiel()}
      ${box("warn", "Achtung", "<p>Löschst du am Gerät „alle“ Messungen, setzt es die Nummern zurück. Also erst in die App laden, dann löschen.</p>")}` },
    { id: "ablauf", t: "3 · Ablauf", bild: "ablauf", html: () => `
      <p class="g-lead">So geht ein Meister bei einer <b>fertigen Neuinstallation</b> vor: erst alles <b>spannungsfrei</b> in einem Rutsch, dann einschalten und alles <b>unter Spannung</b> in einem zweiten Rutsch. Nicht jede Steckdose einzeln komplett durchmessen – das kostet doppelt Zeit.</p>
      ${box("ok", "Deine Frage: 5 Steckdosen einzeln oder alles am Schluss?", `<p>Am Schluss, aber nach Messart sortiert:</p>${ul(["<b>Runde 1 (spannungsfrei):</b> mit der Trommel einmal durch die Wohnung – an jeder Steckdose/jedem Auslass RPE messen.", "<b>Runde 2 (spannungsfrei, im Verteiler):</b> Riso je Stromkreis.", "<b>Einschalten.</b>", "<b>Runde 3 (unter Spannung):</b> an jeder Steckdose Adapter rein → Spannung ansehen, Zs im Modus RCD. Die entfernteste Steckdose je Kreis speichern.", "<b>Runde 4:</b> FI-Test einmal je FI, Drehfeld am Herd/CEE, Funktionen prüfen.", "Wird ein Kreis schon während der Bauzeit eingeschaltet (Baustrom, Küche vorab), misst du <b>diesen</b> Kreis vor dem Einschalten."])}`)}
      ${box("info", "Speicher-Nummern (wichtig für die App)", ul(["<b>C_ID</b> = Kunde-ID aus der App", "<b>O_ID</b> = Wohnung/Objekt – meist 1", "<b>L_ID</b> = Stromkreis-Nr. aus dem Messplan (Küche, Bad …)", "Dann sortiert die App beim Laden alles automatisch in die richtigen Zeilen."]))}
      ${box("warn", "Sicherheit zuerst", ul(["5 Sicherheitsregeln vor allen spannungsfreien Messungen.", "Spannungsfreiheit <b>nur mit zweipoligem Spannungsprüfer</b> feststellen – nicht mit dem METRALINE (sagt der Hersteller ausdrücklich).", "Messleitungen ganz abrollen, nie aufgerollt messen. Leitungen mit Schäden nicht benutzen.", "Ertönt Daueralarm „Spannung an PE“: sofort aufhören, Fehler suchen."]))}` },

    { id: "zubehoer", t: "Zubehör", bild: "zubehoer", html: () => `${ul([
      "<b>Messleitungen (rot, blau, grün)</b>: in die gleichfarbigen Buchsen oben. Die <b>graue Buchse S</b> brauchst du nur für die Erdungsmessung mit Erdspießen (Wenner) – in der Wohnung nie.",
      "<b>Schuko-Messadapter</b> (schwarzer Stecker mit rot/blau/grün): für alles an Steckdosen – Spannung, Zs, FI. Der zweite Adapter mit 3 Stiften in einer Reihe ist ein Länderstecker (Italien) – brauchst du in Deutschland nicht.",
      "<b>Prüfspitzen</b>: auf die Messleitungen stecken – für PE-Kontakte, Klemmen, Leuchtenauslässe.",
      "<b>Krokodilklemmen</b>: aufstecken – für PE-Schiene, LS-Abgänge, Haupterdungsschiene.",
      "<b>Leitung mit Prüftaste</b> (schwarz, rote Spitze): kommt in die <b>rote Buchse (L)</b>. Die Taste am Griff startet die Messung – praktisch bei RPE, weil du nicht zum Gerät greifen musst.",
      "<b>50-m-Trommel</b>: verlängert die <b>blaue</b> Seite bis zur Haupterdungsschiene im Keller. Vor dem Messen ganz abwickeln und mit abgleichen (zero).",
      "<b>Netzteil</b>: lädt die 6 AA-Akkus. Nicht während des Ladens messen.",
    ])}` },

    { id: "einrichten", t: "Einrichten", bild: "tasten", html: () => `
      <p class="g-lead">Einmalig nach dem Auspacken. Taste <b>set ⚙</b> → mit <b>▲▼</b> Zeile wählen → <b>START</b> öffnen → mit <b>◀▶</b> ändern → <b>esc</b> zurück.</p>
      <table class="tbl g-tbl">${[["Sprache", "Deutsch"], ["Datum/Uhrzeit", "UNBEDINGT stellen – ab Werk falsch (z. B. 09/01/2024). Steht in jeder Messung und im Protokoll!"], ["Netzart", "TN (TT)"], ["RCD-Standard", "EN 61008/EN 61009"], ["ELV", "50 V AC / 120 V DC"], ["ISC-Faktor", "0,67 so lassen – das ist die 2/3-Reserve (Isc wird schon abgemindert angezeigt)"], ["Ausschaltzeit", "10 min"], ["Timeout Durchgang / Isolation", "1 min"], ["Startfunktion", "Letzte Funktion"], ["Summer", "Alle"], ["Geräteinformationen", "Seriennummer, Firmware, nächste Kalibrierung ansehen"]].map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join("")}</table>
      ${box("info", "„Millivolt einstellen“?", `<p>Musst du nicht – das Gerät ist kalibriert. Was du vor der Schutzleitermessung machst, ist der <b>Nullabgleich (zero)</b>: Der Widerstand deiner Messleitungen (und der 50-m-Trommel) wird abgezogen. Siehe Reiter „Schutzleiter“.</p>`)}
      ${box("info", "Grundbedienung", ul(["<b>FUNC</b>: Messart wählen. So heißen sie im Display: <b>Spannung</b>, Erdwiderstand, <b>R Low</b> (Durchgang), <b>Isolationswiderstand</b>, <b>Leitungsimpedanz</b>, <b>Fehlerschleifenimpedanz</b> (= Zs), <b>RCD</b>, EVSE.",
      "Im Display der Fehlerschleifenimpedanz: <b>Z</b> = Zs in Ω · <b>Isc</b> = Kurzschlussstrom Ik in A · <b>Lim</b> = Mindest-Isc, den der LS braucht (B16 → 80 A).",
      "Graue Felder sind fest und lassen sich nicht ändern. Beispiel: Bei Typ B steht bei Zeit grau „5 In“ = 5 × Nennstrom – das ist richtig so.", "<b>▲▼</b>: Zeile (Modus, Grenzwert, Typ …) · <b>◀▶</b>: Wert ändern – bleibt gespeichert.", "<b>?</b>: Hilfebild zum Anschließen (◀▶ blättern).", "Grünes Haken-Symbol im Statusfeld = bereit → <b>START</b>."]))}` },

    { id: "speichern", t: "Speichern & App", bild: "speichern", html: () => `${li([
      "Messung machen – Ergebnis steht im Display.",
      "Taste <b>save</b> drücken → die nächste Speicher-Nr. steht <b>rot</b> oben (z. B. „Record: 1“). Steht oben „Speicher (leer)“, heißt das nur: bisher ist noch nichts gespeichert.",
      "Im Fenster: <b>C_ID</b> = Kunde (Kunde-ID aus der App) · <b>O_ID</b> = Wohnung (meist 1) · <b>L_ID</b> = Stromkreis-Nr. aus dem Messplan.",
      "Nummern prüfen: mit <b>◀</b> in den ID-Editor → <b>▲▼</b> Kunde/Ort/Objekt wählen → <b>◀▶</b> Zahl ändern → <b>START</b>. Die IDs gelten auch für die nächsten Messungen.",
      "<b>START</b> (im Display „Test drücken“) → gespeichert, die Nummer wird schwarz. (esc = nicht speichern)",
      "Zu Hause: USB-Kabel an den Mac, Gerät einschalten → App → Prüfprotokolle → Protokoll öffnen → <b>⚡ Vom METRALINE laden</b>.",
      "Wenn alles in der App ist: Speicher am Gerät leeren: <b>save</b> → <b>▶</b> → <b>▼</b> „alle“ → <b>START</b>."])}
      ${box("info", "Ansehen", "<p><b>save</b> drücken ohne neue Messung → letzte Messung, mit <b>▲▼</b> blättern. Grün = bestanden, rot = nicht bestanden, schwarz = ohne Grenzwert.</p>")}` },

    { id: "hilfebilder", t: "Hilfebilder übersetzt", bild: null, html: () => `
      <p class="g-lead">Was die Kürzel in den <b>?</b>-Bildern bedeuten und wo du in der Wohnung wirklich anklemmst:</p>
      <table class="tbl g-tbl">${[
        ["R Low (Haus-Bild)", "<b>MPEC</b> = Haupterdungsschiene/Potentialausgleichsschiene im Keller → <b>blau</b> (über die Trommel). <b>PCC</b> = Prüfpunkt, z. B. Schutzkontakt der Steckdose, PE am Leuchtenauslass, Badewanne/Rohr → <b>rot</b>."],
        ["Isolationswiderstand", "„OFF“ = alles aus: LS aus, Verbraucher ab. <b>Rot</b> an einen Leiter (L, dann N), <b>blau</b> an PE. Grün frei."],
        ["Spannung / Leitungsimpedanz / Fehlerschleifenimpedanz / RCD", "Drei Möglichkeiten im Bild: <b>links</b> Schuko-Adapter in die Steckdose (der Normalfall), <b>Mitte</b> mit Prüfspitzen an L/N/PE, <b>rechts</b> mit Krokodilklemmen an Klemmen eines Geräts (z. B. Herdanschlussdose: rot an L, grün an PE, blau an N)."],
        ["Spezifischer Erdwiderstand Ro / Re", "Nur mit Erdspießen im Erdreich (Wenner) – für Erder-Planung, nicht für die Wohnung."],
        ["Linien L1/L2/L3/N/PE oben", "Das Netz im Haus. Gestrichelt = PE. Die Punkte zeigen, wo die Klemmen sitzen."],
      ].map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join("")}</table>` },

    { id: "rpe", t: "Schutzleiter (RPE)", bild: "keller", html: () => `${einst(0)}${einst(1)}
      ${box("info", "So machst du es mit der Trommel (Mehrfamilienhaus)", li(["Im Keller: Krokodilklemme der Trommel an die <b>Haupterdungsschiene</b> (blanke Stelle, gut Kontakt).", "Trommel <b>ganz abwickeln</b> bis zur Wohnung, Stecker in die <b>blaue Buchse</b>.", "Prüftasten-Leitung in die <b>rote Buchse</b>.", "<b>Nullabgleich:</b> Trommel-Ende und rote Spitze kurz zusammenhalten (geht nur, wenn das Ende bei dir ist – sonst vorher im Keller mit beiden Enden abgleichen) → <b>zero</b>.", "FUNC → R Low (Durchgang), Modus LowΩ, Grenzwert 1,0 Ω.", "An jeder Steckdose die rote Spitze an den <b>Schutzkontakt-Bügel</b> → Taste am Griff → Wert ablesen.", "Je Stromkreis den <b>höchsten</b> Wert speichern (L_ID = Stromkreis-Nr.)."]))}
      ${box("ok", "Alternativ in der Wohnung", "<p>Statt Keller: <b>PE-Schiene der Unterverteilung</b> als Bezug (blau dorthin). Dann zusätzlich einmal UV-PE-Schiene ↔ Haupterdungsschiene messen und speichern.</p>")}` },

    { id: "riso", t: "Isolation", bild: "riso", html: () => `${einst(2)}
      ${box("warn", "Damit nichts kaputtgeht: vorher ab/aus", ul(GERAETE_AB))}
      ${box("warn", "Warum?", "<p>500 V Gleichspannung zerstört Elektronik: Platinen von Geschirrspülern, Netzteile, LED-Treiber. Typischer Fehler: Herd vergessen → Brandgeruch. <b>Faustregel: Alles, was Elektronik hat, kommt ab.</b> Steckdosen-Geräte ausstecken, Festanschlüsse in der Dose abklemmen.</p>")}
      ${box("info", "Leuchten und Lichtschalter", ul(["Am besten: <b>Leuchten abklemmen</b> und <b>Lichtschalter EIN</b> – dann misst du die Leitung bis zum Auslass mit.", "Geht die Leuchte nicht ab: Lichtschalter <b>AUS</b>. Dann ist der Draht nach dem Schalter nicht mitgemessen – im Protokoll vermerken.", "Schonend: <b>L und N gebrückt gegen PE</b> messen (rot an L+N zusammen, blau an PE). Dann liegt zwischen L und N keine Spannung an den Geräten – SPD, Filter und Geräte mit PE-Anschluss trotzdem abklemmen."]))}
      ${box("info", "Alter Verteiler nur mit LS (ohne FI)", ul(["N-Leiter liegen alle auf einer N-Schiene. Um einen einzelnen Kreis zu messen, den <b>N dieses Kreises lösen</b> (auftrennen) – sonst misst du alle Kreise parallel.", "Schneller: erst die <b>ganze Anlage</b> auf einmal (alle LS aus, alle N gemeinsam). Ist der Wert gut (z. B. > 20 MΩ), reicht das. Ist er schlecht, Kreis für Kreis auftrennen und den Fehler suchen.", "Nach dem Messen: N wieder fest anklemmen, Verbraucher wieder anschließen!"]))}` },

    { id: "steckdose", t: "Steckdose", bild: "steckdose", html: () => `${einst(3)}${einst(4)}
      ${box("info", "Damit der FI nicht fliegt", "<p>Schleifenimpedanz immer im Modus <b>RCD</b> (Auslösesperre) – kleiner Prüfstrom. Modus <b>Schleife/Loop</b> nur in Kreisen ohne FI (alter Verteiler), sonst löst der FI aus.</p>")}${einst(5)}` },

    { id: "fi", t: "FI-Prüfung", bild: "fi", html: () => `${einst(7)}${einst(9)}${einst(8)}
      ${box("info", "Typ einstellen", ul(["Aufdruck auf dem FI ansehen: Symbol ∿ = AC, ∿ mit Halbwellen = A, F = Typ F, Gleichstrom-Symbol = B.", "Normaler FI = <b>G</b>. Mit „S“ im Kästchen = selektiv (Hauptverteiler) → Typ S, das Gerät wartet dann 30 s zwischen den Messungen.", "Jeden FI einzeln prüfen – an einer Steckdose, die wirklich hinter genau diesem FI hängt."]))}` },

    { id: "drehfeld", t: "Drehfeld", bild: "drehfeld", html: () => `${einst(10)}${box("warn", "Unter Spannung", "<p>Klemmen nur mit Krokodilklemmen bzw. Prüfspitzen an berührungssichere Stellen. Bei CEE-Dosen gibt es fertige Adapter – mit drei Prüfspitzen in die Kontakte geht es auch.</p>")}` },

    { id: "echeck", t: "E-Check Altbau", bild: "riso", html: () => `
      <p class="g-lead">Bei bewohnten Wohnungen umgekehrt anfangen: <b>erst das, was nichts abschaltet</b>, dann entscheiden, was du auftrennst.</p>
      ${li(["Besichtigen: Verteiler, Leitungen, Steckdosen, Bad, Potentialausgleich. Fotos machen.", "Kunden fragen: Was darf aus? Kühlschrank, Router, Heizung? Uhrzeit absprechen.", "An allen Steckdosen: Adapter → Spannung + Zs (mit FI: Modus RCD, ohne FI: Loop).", "FI-Test (Auto) je FI. Kein FI vorhanden → im Protokoll als Mangel/Empfehlung (Nachrüstung FI).", "RPE: Trommel zur Haupterdungsschiene, alle erreichbaren PE-Kontakte.", "Riso: Verbraucher ab (Liste im Reiter Isolation), alte Verteiler ggf. N auftrennen. Lieber L+N gegen PE messen.", "Alles wieder anschließen, N fest, Funktionsprüfung, Kunde einweisen.", "Daten in die App laden, Mängel in einfachen Worten ins Protokoll, nächste Prüfung eintragen."])}
      ${box("warn", "Nicht vergessen", ul(["Zählerplatz und Hausanschluss gehören dem Netzbetreiber – nur ansehen.", "Bei Fehlern gefährlicher Art (Spannung am PE, fehlender Schutzleiter): Stromkreis außer Betrieb, Kunde schriftlich informieren."]))}` },

    { id: "grenz", t: "Grenzwerte", bild: null, html: () => `<table class="tbl g-tbl">${GRENZ.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join("")}</table>
      <p class="hint">Richtwerte für TN-Netze 230/400 V nach DIN VDE 0100-600 / 0105-100. Im Zweifel gilt die Norm und die Herstellerangabe der Schutzeinrichtung.</p>` },
  ];

  // ---------- PDF-Spickzettel ----------
  async function spickzettel() {
    const P = window.PDF; const doc = P.newDoc({ title: "METRALINE MF – Einstellungen je Messung", orientation: "landscape" });
    const W = 297, L = 12, R = W - 12; let y = 0;
    const kopf = (titel) => { doc.setFillColor(...P.VOLT); doc.rect(0, 0, W, 3.2, "F"); doc.setFont("Inter", "bold"); doc.setFontSize(15); doc.setTextColor(...P.INK); doc.text(titel, L, 14); doc.setFont("Inter", "normal"); doc.setFontSize(8); doc.setTextColor(...P.GREY); doc.text("Gossen Metrawatt METRALINE MF · Elektro Slater · Spickzettel – Richtwerte, im Zweifel gilt die Norm", L, 19); y = 25; };
    const neu = (titel) => { doc.addPage(); kopf(titel); };
    kopf("METRALINE MF – So stellst du das Gerät für jede Messung ein");
    const cols = [["Messung", 40], ["FUNC → Modus", 34], ["Einstellungen", 46], ["Anschließen", 64], ["Messen", 54], ["In Ordnung wenn", 45]];
    const head = () => { doc.setFillColor(20, 26, 34); doc.rect(L, y, R - L, 7, "F"); doc.setFont("Inter", "bold"); doc.setFontSize(8); doc.setTextColor(255, 255, 255); let x = L + 2; for (const [c, w] of cols) { doc.text(c, x, y + 4.8); x += w; } y += 9; doc.setFont("Inter", "normal"); };
    head();
    for (const e of EINST) {
      const vals = [`${e.m}\n${e.frei ? "SPANNUNGSFREI" : "UNTER SPANNUNG"}`, `${e.func}\n→ ${e.modus}`, e.p.map(([k, v]) => `${k}: ${v}`).join("\n") || "–", e.an, `${e.tun}\nWann: ${e.wann}`, e.gut];
      doc.setFontSize(7.6);
      const lines = vals.map((v, i) => doc.splitTextToSize(v, cols[i][1] - 4));
      const h = Math.max(...lines.map((l) => l.length)) * 3.4 + 3;
      if (y + h > 200) { neu("METRALINE MF – Einstellungen (Fortsetzung)"); head(); }
      doc.setFillColor(...(e.frei ? [232, 240, 250] : [253, 236, 231])); doc.rect(L, y - 1, cols[0][1], h, "F");
      let x = L + 2;
      lines.forEach((l, i) => { doc.setFont("Inter", i === 0 || i === 5 ? "bold" : "normal"); doc.setTextColor(...P.INK); doc.text(l, x, y + 2.6); x += cols[i][1]; });
      y += h; doc.setDrawColor(...P.LINE); doc.line(L, y - 1, R, y - 1);
    }
    neu("Vor der Isolationsmessung: ab/aus – und der Ablauf");
    const spalte = (x, w, titel, items, col) => { let yy = y; doc.setFont("Inter", "bold"); doc.setFontSize(10.5); doc.setTextColor(...col); doc.text(titel, x, yy); yy += 6; doc.setFont("Inter", "normal"); doc.setFontSize(8.6); doc.setTextColor(...P.INK); items.forEach((it, i) => { const l = doc.splitTextToSize(`${i + 1}. ${it}`, w); doc.text(l, x, yy); yy += l.length * 3.9 + 1.2; }); return yy; };
    const strip = (s) => s.replace(/<[^>]+>/g, "");
    spalte(L, 85, "Geräte ab (sonst Schaden!)", GERAETE_AB.concat(["Leuchten abklemmen, Lichtschalter EIN (sonst AUS + vermerken)", "Schonend: L+N gebrückt gegen PE messen", "Alter Verteiler: N des Kreises lösen, danach wieder fest!"]), [200, 60, 40]);
    spalte(L + 95, 85, "Ablauf Neuinstallation", ["Besichtigen (Checkliste)", "Nullabgleich mit Trommel (zero)", "RPE: Haupterdungsschiene ↔ jede Steckdose/Auslass – je Kreis höchster Wert speichern", "Riso 500 V je Stromkreis im Verteiler", "Einschalten", "Jede Steckdose: Spannung + Zs (Modus RCD)", "FI Auto je FI, danach Prüftaste", "Drehfeld Herd/CEE, Funktionsprüfung", "USB an Mac → App → Vom METRALINE laden → Protokoll"], [30, 90, 200]);
    let y2 = spalte(L + 190, 83, "Speichern am Gerät", ["Zuerst Uhrzeit: set (Zahnrad) → ▼ Datum/Uhrzeit → START → ▲▼ Zeile, ◀▶ Wert → START → esc", "„Test drücken“ = grüne START-Taste", "Messung mit Wert (nicht Spannung) → save → Record rot", "◀ → IDs: C_ID = Kunde-ID (K-1001 → 1) · O_ID = Wohnung (1) · L_ID = Stromkreis-Nr. (▲▼ wählen, ◀▶ ändern)", "START = Nummern übernehmen", "NOCH EINMAL START = gespeichert (Record schwarz)", "Nach Übertragung: save → ▶ → ▼ alle → START = Speicher leeren"], [20, 120, 60]);
    y = Math.max(y2, 150) + 4; doc.setFont("Inter", "bold"); doc.setFontSize(10.5); doc.setTextColor(...P.INK); doc.text("Grenzwerte (TN 230/400 V)", L, y); y += 5; doc.setFontSize(8.2);
    GRENZ.forEach(([a, b]) => { doc.setFont("Inter", "bold"); doc.text(strip(a), L, y); doc.setFont("Inter", "normal"); doc.text(doc.splitTextToSize(b, 190), L + 70, y); y += 4.4; });
    return doc.output("blob");
  }

  // ---------- Ansicht ----------
  let tab = sessionStorage.getItem("anleitung") || "start";
  A.register("anleitung", { render(el, arg) {
    if (arg && S.some((s) => s.id === arg)) tab = arg;
    const draw = () => {
      sessionStorage.setItem("anleitung", tab);
      const s = S.find((x) => x.id === tab) || S[0];
      el.innerHTML = `<header class="vh"><div><h2>Anleitung METRALINE MF</h2><p class="muted">Einfach erklärt – vom Einschalten bis zum Prüfprotokoll. Skizzen statt Fotos, Farben wie am Gerät.</p></div>
        <div class="row wrap"><button class="btn volt" data-a="pdf">⤓ Spickzettel als PDF</button><a class="btn ghost" href="#pruefung">Prüfprotokolle</a></div></header>
        <div class="g-tabs">${S.map((x) => `<button class="chip ${x.id === tab ? "on" : ""}" data-t="${x.id}">${esc(x.t)}</button>`).join("")}</div>
        <div class="card g-card"><h3>${esc(s.t)}</h3>${s.bild ? `<div class="g-bild">${BI()[s.bild]()}</div>` : ""}<div class="g-text">${s.html()}</div></div>`;
      el.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { tab = b.dataset.t; draw(); el.scrollIntoView(); }));
      el.querySelector('[data-a="pdf"]').onclick = async () => { const blob = await spickzettel(); A.share(blob, "METRALINE_Spickzettel.pdf"); };
    };
    draw();
  } });

  window.Anleitung = { EINST, GRENZ, GERAETE_AB, spickzettel };
})();

// ---- views-echeck.js
// Wissen: „E-Check Schritt für Schritt“ (#echeck, #echeck/<nr>) – geführter Ablauf am eigenen Prüfprotokoll der App.
// Beispiel: normale 3-Zimmer-Wohnung, UV im Flur (7 Stromkreise, LS + FI), Kellerabteil mit Steckdosen + Waschmaschine.
// Reiter „Andere Fälle“ (#echeck/faelle): neue UV, Altbau ohne FI, Schmelzsicherungen, nur Erweiterung, Herd, Bad, Fehler.
// Jede Seite: große Nummer · Skizze Monteur mit METRALINE (wo hinmessen) · Original-Display (img/echeck/, aus der
// Kurzbedienungsanleitung METRALINE MF 3-447-225-01, 1/5.24) · Ausschnitt Prüfprotokoll (was eintragen / abhaken).
(function () {
  const A = window.App; const { esc } = A;
  const I = "img/echeck/";
  const yt = (q) => "https://www.youtube.com/results?search_query=" + encodeURIComponent(q);
  const rx = (q) => "https://www.rexel.de/search?text=" + encodeURIComponent(q);
  const C = { L: "#e5484d", N: "#2f7fe0", PE: "#22a559", gelb: "#f2c200", ink: "#1b2129", wand: "#efe9df", grau: "#cfd3d8", geraet: "#3cb54a" };

  // ---------- Beispiel-Wohnung ----------
  const KREISE = [
    ["1", "Küche – Steckdosen", "B16"], ["2", "Herd (400 V)", "B16 3-pol."], ["3", "Bad", "B16"], ["4", "Wohnzimmer", "B16"],
    ["5", "Schlaf- + Kinderzimmer", "B16"], ["6", "Licht ganze Wohnung", "B10"], ["7", "Keller: Steckdosen + Waschmaschine", "B16"],
  ];
  // Beispielwerte (so könnte es bei dir aussehen)
  const WERTE = {
    riso: [">999", ">999", ">999", ">999", ">999", ">999", ">999"],
    rpe: ["0,21", "0,18", "0,25", "0,32", "0,28", "0,15", "0,62"],
    zs: ["0,48", "0,41", "0,52", "0,61", "0,57", "0,66", "0,98"],
    ik: ["321", "376", "296", "253", "270", "233", "157"],
    rcdIdn: Array(7).fill("30"), ta: Array(7).fill("19,7"), ub: Array(7).fill("0,6"),
  };
  const SPALTEN = [["riso", "Riso MΩ"], ["rpe", "RPE Ω"], ["zs", "Zs Ω"], ["ik", "Ik A"], ["rcdIdn", "IΔn mA"], ["ta", "ta ms"], ["ub", "UB V"]];

  // ---------- Skizze: Monteur mit METRALINE ----------
  const svg = (inner, h = 280) => `<svg viewBox="0 0 440 ${h}" class="fz-karte" role="img" style="background:${C.wand};border-radius:10px">${inner}</svg>`;
  const tx = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 11}" font-weight="${o.w || 600}" fill="${o.fill || C.ink}" text-anchor="${o.a || "start"}">${s}</text>`;
  const kabel = (d, col, w = 3.5) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const klemme = (x, y, col) => `<rect x="${x - 5}" y="${y - 4}" width="10" height="8" rx="2" fill="${col}" stroke="#222"/>`;
  const nr = (x, y, n) => `<circle cx="${x}" cy="${y}" r="11" fill="#ffd23c" stroke="#1a1400" stroke-width="1.5"/>${tx(x, y + 4, n, { size: 12, w: 800, a: "middle" })}`;
  // Monteur steht links, hält das Gerät bei (100..170, 130..170)
  const werker = (gross = true) => `
    <circle cx="62" cy="62" r="20" fill="#f1c9a5" stroke="#333"/><path d="M40 58 Q62 30 84 58 Z" fill="${C.gelb}" stroke="#333"/><rect x="38" y="55" width="48" height="6" rx="3" fill="${C.gelb}" stroke="#333"/>
    <rect x="40" y="84" width="44" height="80" rx="12" fill="#2d4f7c" stroke="#223"/><rect x="46" y="96" width="32" height="20" rx="3" fill="#3a6aa3"/>
    <rect x="44" y="162" width="16" height="78" rx="6" fill="#2b3340"/><rect x="64" y="162" width="16" height="78" rx="6" fill="#2b3340"/>
    <rect x="40" y="236" width="24" height="10" rx="4" fill="#111"/><rect x="62" y="236" width="24" height="10" rx="4" fill="#111"/>
    <path d="M82 96 L112 132" stroke="#2d4f7c" stroke-width="12" stroke-linecap="round"/><path d="M44 100 L70 140 L100 146" stroke="#2d4f7c" stroke-width="12" stroke-linecap="round" fill="none"/>
    ${gross ? `<rect x="98" y="122" width="78" height="46" rx="9" fill="${C.geraet}" stroke="#155d22" stroke-width="2"/><rect x="118" y="128" width="38" height="28" rx="3" fill="#bfe3ff" stroke="#123"/>
    <circle cx="108" cy="146" r="6" fill="#1d3d20"/><circle cx="166" cy="146" r="5" fill="#1d3d20"/>${tx(137, 165, "METRALINE MF", { size: 6.5, w: 800, fill: "#fff", a: "middle" })}
    <circle cx="124" cy="122" r="3.5" fill="${C.L}"/><circle cx="137" cy="122" r="3.5" fill="${C.PE}"/><circle cx="150" cy="122" r="3.5" fill="${C.N}"/>` : ""}`;
  const ROT = [124, 120], BLAU = [150, 120], GRUEN = [137, 120];

  // Unterverteiler: FI + 7 LS, N- und PE-Schiene
  const uv = (x, y, o = {}) => {
    let s = `<rect x="${x}" y="${y}" width="170" height="128" rx="6" fill="#f7f7f5" stroke="#777" stroke-width="2"/>${tx(x + 85, y - 6, o.titel || "Unterverteiler (Flur)", { size: 10, a: "middle" })}`;
    s += `<rect x="${x + 8}" y="${y + 12}" width="30" height="40" rx="3" fill="#fff" stroke="#444"/>${tx(x + 23, y + 30, "FI", { size: 10, w: 800, a: "middle" })}${tx(x + 23, y + 44, o.fiAus ? "AUS" : "30mA", { size: 7.5, a: "middle", fill: o.fiAus ? C.L : C.ink })}`;
    for (let i = 0; i < 7; i++) { const lx = x + 44 + i * 17; s += `<rect x="${lx}" y="${y + 12}" width="14" height="40" rx="2" fill="#fff" stroke="#444"/><rect x="${lx + 3}" y="${y + (o.lsAus ? 34 : 20)}" width="8" height="10" rx="1" fill="${o.lsAus ? "#999" : "#4caf50"}"/>${tx(lx + 7, y + 62, String(i + 1), { size: 8, a: "middle" })}`; }
    s += `<rect x="${x + 10}" y="${y + 82}" width="150" height="8" rx="2" fill="${C.N}"/>${tx(x + 12, y + 79, "N-Schiene", { size: 7.5, fill: C.N })}`;
    s += `<rect x="${x + 10}" y="${y + 106}" width="150" height="8" rx="2" fill="url(#gg)"/>${tx(x + 12, y + 103, "PE-Schiene", { size: 7.5, fill: "#1a7a3c" })}`;
    return s;
  };
  const DEFS = `<defs><pattern id="gg" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${C.PE}"/><rect width="5" height="10" fill="#e8d21d"/></pattern></defs>`;
  const steckdose = (x, y, t = "") => `<rect x="${x}" y="${y}" width="56" height="56" rx="10" fill="#fff" stroke="#888" stroke-width="2"/><circle cx="${x + 28}" cy="${y + 28}" r="20" fill="#f3f3f3" stroke="#aaa"/><circle cx="${x + 20}" cy="${y + 28}" r="3.5" fill="#333"/><circle cx="${x + 36}" cy="${y + 28}" r="3.5" fill="#333"/><rect x="${x + 25}" y="${y + 7}" width="6" height="6" fill="${C.metall || "#b9c0c8"}"/><rect x="${x + 25}" y="${y + 43}" width="6" height="6" fill="#b9c0c8"/>${t ? tx(x + 28, y + 72, t, { size: 9, a: "middle" }) : ""}`;

  const SZENE = {
    buero: () => svg(`${werker(false)}<rect x="120" y="150" width="290" height="10" fill="#8a6a46"/><rect x="150" y="70" width="140" height="80" rx="6" fill="#222"/><rect x="156" y="76" width="128" height="66" fill="#e8f0ff"/>
      ${tx(220, 92, "Prüfprotokoll", { size: 10, a: "middle" })}${[0, 1, 2, 3, 4].map((i) => `<rect x="164" y="${98 + i * 8}" width="112" height="5" fill="${i === 0 ? C.gelb : "#c5d0e0"}"/>`).join("")}
      <rect x="310" y="96" width="70" height="54" rx="3" fill="#fff" stroke="#999"/>${tx(345, 112, "Prüfbogen", { size: 9, a: "middle" })}${tx(345, 126, "+ Messplan", { size: 9, a: "middle" })}${tx(345, 140, "drucken", { size: 9, a: "middle", fill: "#777" })}
      ${tx(220, 190, "Im Büro, 10 Minuten: Protokoll anlegen,", { size: 11, a: "middle" })}${tx(220, 206, "7 Stromkreise eintragen, Messplan drucken", { size: 11, a: "middle" })}`),
    besichtigen: () => svg(`${DEFS}${werker(false)}${uv(220, 40)}<circle cx="140" cy="80" r="18" fill="none" stroke="#333" stroke-width="4"/><path d="M153 93 L170 110" stroke="#333" stroke-width="6" stroke-linecap="round"/>
      ${tx(305, 200, "Nur ANSEHEN – noch nichts messen:", { size: 11, a: "middle" })}${tx(305, 216, "Abdeckung, Beschriftung, Klemmen, Brandspuren,", { size: 10, a: "middle", w: 500 })}${tx(305, 230, "Steckdosen, Schalter, Bad, Keller, Potentialausgleich", { size: 10, a: "middle", w: 500 })}`),
    abstecken: () => svg(`${werker(false)}
      <rect x="150" y="60" width="80" height="96" rx="8" fill="#fff" stroke="#777" stroke-width="2"/><circle cx="190" cy="112" r="26" fill="#dde6ee" stroke="#777" stroke-width="2"/>${tx(190, 174, "Waschmaschine", { size: 10, a: "middle" })}
      ${kabel("M230 120 C 250 120, 250 150, 262 150", "#333", 3)}<rect x="262" y="142" width="18" height="16" rx="3" fill="#333"/>${steckdose(300, 120)}${tx(285, 108, "Stecker", { size: 9, a: "middle" })}${tx(285, 120, "RAUS", { size: 10, w: 800, a: "middle", fill: C.L })}
      <line x1="390" y1="30" x2="390" y2="58" stroke="#333" stroke-width="2"/><path d="M370 58 L410 58 L400 78 L380 78 Z" fill="${C.gelb}" stroke="#333"/>
      <line x1="362" y1="34" x2="418" y2="86" stroke="${C.L}" stroke-width="4"/><line x1="418" y1="34" x2="362" y2="86" stroke="${C.L}" stroke-width="4"/>${tx(390, 100, "Lampe ab", { size: 10, a: "middle" })}
      ${tx(290, 214, "Alles ab, was Elektronik hat", { size: 12, a: "middle", w: 800 })}${tx(290, 232, "Liste unten auf dieser Seite", { size: 10, a: "middle", w: 500 })}`),
    frei: () => svg(`${DEFS}${werker(false)}${uv(220, 40, { fiAus: true, lsAus: false })}
      <path d="M112 134 L226 64" stroke="#f1c9a5" stroke-width="7" stroke-linecap="round"/><rect x="198" y="44" width="40" height="22" rx="4" fill="#fff" stroke="${C.L}" stroke-width="2"/>${tx(218, 59, "🔒 AUS", { size: 9, a: "middle", fill: C.L })}
      <rect x="330" y="186" width="18" height="60" rx="5" fill="#ffd400" stroke="#333"/><rect x="380" y="186" width="18" height="60" rx="5" fill="#ffd400" stroke="#333"/>${kabel("M339 186 C 339 160, 389 160, 389 186", "#333", 3)}${tx(364, 262, "zweipoliger Spannungsprüfer", { size: 9, a: "middle" })}
      ${tx(240, 200, "Hauptschalter / FI AUS,", { size: 11, a: "end" })}${tx(240, 216, "sichern, Schild dran,", { size: 11, a: "end" })}${tx(240, 232, "spannungsfrei prüfen", { size: 11, a: "end" })}`),
    hes: () => svg(`${DEFS}${werker()}
      <rect x="250" y="20" width="170" height="70" rx="6" fill="#f7f7f5" stroke="#777" stroke-width="2"/>${tx(335, 14, "Unterverteiler Wohnung", { size: 10, a: "middle" })}<rect x="262" y="62" width="146" height="8" rx="2" fill="url(#gg)"/>${tx(264, 58, "PE-Schiene UV", { size: 8, fill: "#1a7a3c" })}
      <rect x="190" y="208" width="230" height="56" rx="6" fill="#ddd6c8" stroke="#777"/>${tx(305, 202, "KELLER – Hausanschlussraum", { size: 10, a: "middle" })}
      <rect x="292" y="236" width="110" height="10" rx="2" fill="url(#gg)"/>${tx(296, 232, "Haupterdungsschiene (HES)", { size: 8.5, fill: "#1a7a3c" })}
      <circle cx="225" cy="236" r="22" fill="#c8833f" stroke="#7a4a1d" stroke-width="3"/><circle cx="225" cy="236" r="6" fill="#7a4a1d"/>${tx(225, 270, "50-m-Trommel", { size: 8.5, a: "middle" })}
      ${kabel(`M${BLAU[0]} ${BLAU[1]} C 190 90, 200 200, 210 220`, C.N)}${kabel("M240 230 C 270 228, 300 232, 320 238", C.N)}${klemme(320, 240, C.N)}
      ${kabel(`M${ROT[0]} ${ROT[1]} C 160 40, 300 40, 330 64`, C.L)}${klemme(330, 66, C.L)}
      ${nr(352, 252, "1")}${nr(344, 84, "2")}`),
    rpe: () => svg(`${DEFS}${werker()}${uv(250, 20, { titel: "UV Wohnung", fiAus: true })}
      ${kabel(`M${BLAU[0]} ${BLAU[1]} C 190 110, 250 160, 300 130`, C.N)}${klemme(300, 130, C.N)}
      ${steckdose(300, 190, "Steckdose im Raum")}${kabel(`M${ROT[0]} ${ROT[1]} C 150 230, 250 250, 322 205`, C.L)}<path d="M322 205 L328 199" stroke="#222" stroke-width="5"/>${tx(372, 205, "Prüfspitze an", { size: 9 })}${tx(372, 217, "Schutzkontakt-", { size: 9 })}${tx(372, 229, "Bügel", { size: 9 })}
      ${nr(282, 140, "1")}${nr(305, 186, "2")}`),
    riso: () => svg(`${DEFS}${werker()}${uv(230, 30, { fiAus: true, lsAus: false })}
      <path d="M247 62 L247 72 L262 72 L262 62" fill="none" stroke="#111" stroke-width="3"/>${tx(254, 84, "L+N", { size: 8, a: "middle", w: 800 })}${tx(254, 93, "Brücke", { size: 7, a: "middle" })}
      ${kabel(`M${ROT[0]} ${ROT[1]} C 170 40, 220 60, 252 70`, C.L)}${klemme(252, 72, C.L)}
      ${kabel(`M${BLAU[0]} ${BLAU[1]} C 200 180, 260 170, 300 140`, C.N)}${klemme(300, 140, C.N)}
      ${tx(320, 200, "FI AUS, alle LS EIN", { size: 11, a: "middle", w: 800 })}${tx(320, 216, "rot an FI-Abgang L+N gebrückt", { size: 10, a: "middle", w: 500 })}${tx(320, 230, "blau an PE-Schiene · 500 V", { size: 10, a: "middle", w: 500 })}
      ${nr(236, 66, "1")}${nr(318, 140, "2")}`),
    zs: () => svg(`${werker()}${steckdose(300, 90, "entfernteste Steckdose")}<rect x="270" y="108" width="32" height="20" rx="4" fill="#222"/>${tx(286, 100, "Adapter", { size: 9, a: "middle" })}
      ${kabel(`M${ROT[0]} ${ROT[1]} C 170 80, 240 110, 270 114`, C.L)}${kabel(`M${GRUEN[0]} ${GRUEN[1]} C 180 100, 240 118, 270 118`, C.PE)}${kabel(`M${BLAU[0]} ${BLAU[1]} C 200 120, 240 124, 270 122`, C.N)}
      ${tx(300, 200, "Strom ist wieder EIN", { size: 11, a: "middle", w: 800, fill: C.L })}${tx(300, 216, "Schuko-Adapter rein · Modus RCD", { size: 10, a: "middle", w: 500 })}${tx(300, 230, "(FI löst nicht aus)", { size: 10, a: "middle", w: 500 })}`),
    fi: () => svg(`${DEFS}${werker()}${steckdose(300, 150, "Steckdose hinter dem FI")}<rect x="270" y="168" width="32" height="20" rx="4" fill="#222"/>
      ${kabel(`M${ROT[0]} ${ROT[1]} C 170 150, 240 170, 270 174`, C.L)}${kabel(`M${GRUEN[0]} ${GRUEN[1]} C 180 160, 240 178, 270 178`, C.PE)}${kabel(`M${BLAU[0]} ${BLAU[1]} C 200 170, 240 184, 270 182`, C.N)}
      <rect x="320" y="30" width="44" height="60" rx="4" fill="#fff" stroke="#444" stroke-width="2"/>${tx(342, 56, "FI", { size: 12, w: 800, a: "middle" })}<rect x="332" y="64" width="20" height="14" rx="2" fill="#999"/>${tx(342, 104, "fliegt 4× → wieder EIN", { size: 9, a: "middle", fill: C.L })}
      <circle cx="390" cy="60" r="11" fill="#ffd23c" stroke="#333"/>${tx(390, 64, "T", { size: 11, w: 800, a: "middle" })}${tx(390, 84, "danach Prüftaste", { size: 8, a: "middle" })}`),
    drehfeld: () => svg(`${werker()}<rect x="300" y="70" width="110" height="80" rx="6" fill="#fff" stroke="#777" stroke-width="2"/>${tx(355, 64, "Herdanschlussdose", { size: 10, a: "middle" })}
      ${["L1", "L2", "L3", "N", "PE"].map((t, i) => `<rect x="${310 + i * 19}" y="100" width="14" height="22" rx="2" fill="#ddd" stroke="#555"/>${tx(317 + i * 19, 136, t, { size: 8, a: "middle" })}`).join("")}
      ${kabel(`M${ROT[0]} ${ROT[1]} C 200 60, 280 80, 317 100`, C.L)}${kabel(`M${BLAU[0]} ${BLAU[1]} C 220 70, 300 80, 336 100`, C.N)}${kabel(`M${GRUEN[0]} ${GRUEN[1]} C 210 40, 330 50, 355 100`, C.PE)}
      ${tx(300, 200, "rot → L1 · blau → L2 · grün → L3", { size: 11, a: "middle", w: 800 })}${tx(300, 216, "Anzeige 1-2-3 = Rechtsdrehfeld", { size: 10, a: "middle", w: 500 })}`),
    funktion: () => svg(`${werker(false)}<rect x="160" y="50" width="54" height="54" rx="8" fill="#fff" stroke="#888" stroke-width="2"/><rect x="172" y="62" width="30" height="30" rx="3" fill="#eee" stroke="#aaa"/>${tx(187, 120, "Lichtschalter", { size: 9, a: "middle" })}
      <rect x="240" y="50" width="54" height="54" rx="8" fill="#fff" stroke="#888" stroke-width="2"/><path d="M267 60 L280 74 L254 74 Z" fill="#666"/><path d="M267 96 L280 82 L254 82 Z" fill="#666"/>${tx(267, 120, "Rollo-Taster", { size: 9, a: "middle" })}
      <rect x="320" y="40" width="90" height="70" rx="4" fill="#cfe3f5" stroke="#777"/>${[0, 1, 2, 3, 4].map((i) => `<line x1="320" y1="${48 + i * 9}" x2="410" y2="${48 + i * 9}" stroke="#777"/>`).join("")}${tx(365, 126, "Rollo fährt auf/zu", { size: 9, a: "middle" })}
      ${tx(285, 190, "Alles einmal benutzen:", { size: 12, a: "middle", w: 800 })}${tx(285, 208, "Licht, Rollos, Herd, Waschmaschine läuft,", { size: 10, a: "middle", w: 500 })}${tx(285, 222, "Klingel, Bad-Lüfter", { size: 10, a: "middle", w: 500 })}`),
    fertig: () => svg(`${werker(false)}<rect x="170" y="60" width="160" height="100" rx="6" fill="#222"/><rect x="178" y="68" width="144" height="80" fill="#e8f0ff"/><rect x="150" y="160" width="200" height="8" rx="3" fill="#999"/>
      ${tx(250, 86, "⚡ Vom METRALINE laden", { size: 10, a: "middle", w: 800 })}${[0, 1, 2, 3].map((i) => `<rect x="190" y="${96 + i * 11}" width="120" height="7" fill="#9ccc9c"/>`).join("")}
      <rect x="360" y="110" width="56" height="34" rx="7" fill="${C.geraet}" stroke="#155d22" stroke-width="2"/>${kabel("M360 128 C 345 128, 345 150, 330 150", "#333", 3)}${tx(388, 160, "USB", { size: 9, a: "middle" })}
      ${tx(250, 210, "Zu Hause: USB an den Mac → Werte landen", { size: 11, a: "middle" })}${tx(250, 226, "automatisch in den richtigen Zeilen", { size: 11, a: "middle" })}`),
  };

  // ---------- Display-Nachzeichnung (wo die Kurzanleitung kein Bild hat) ----------
  const display = (titel, gross, klein, rechts) => `<svg viewBox="0 0 340 226" class="fz-karte" role="img" style="border-radius:6px">
    <rect width="340" height="226" fill="#dfe9ef"/><rect width="340" height="26" fill="#4cb05a"/>${tx(8, 18, titel, { size: 14, w: 700, fill: "#111" })}
    <rect x="196" y="26" width="144" height="168" fill="#a9bfe0"/>
    ${tx(10, 56, gross[0], { size: 17, w: 700, fill: "#333" })}${tx(150, 56, gross[1], { size: 18, w: 800, fill: "#222", a: "end" })}
    ${klein.map(([a, b], i) => tx(10, 100 + i * 26, a, { size: 13, w: 500, fill: "#555" }) + tx(150, 100 + i * 26, b, { size: 13, w: 500, fill: "#555", a: "end" })).join("")}
    ${rechts.map(([a, b], i) => tx(204, 80 + i * 20, a, { size: 12.5, w: 500, fill: "#111" }) + tx(334, 80 + i * 20, b, { size: 12.5, w: 500, fill: "#111", a: "end" })).join("")}
    <circle cx="214" cy="44" r="8" fill="${C.L}"/><circle cx="268" cy="44" r="8" fill="${C.PE}"/><circle cx="322" cy="44" r="8" fill="${C.N}"/>
    <rect y="194" width="340" height="32" fill="#9fd3a5"/><path d="M14 202 L14 218 L28 210 Z" fill="#2e9b42"/><path d="M200 210 l6 6 l12 -14" stroke="#2e9b42" stroke-width="4" fill="none"/>${tx(318, 216, "10:15", { size: 14, w: 500, fill: "#333", a: "end" })}
  </svg>`;

  // ---------- Ausschnitt aus deinem Prüfprotokoll ----------
  function protoTab(bis, hl) {
    // bis = Felder, die schon ausgefüllt sind; hl = Feld, das gerade eingetragen wird
    const cw = [26, 150, ...SPALTEN.map(() => 50)]; const W = cw.reduce((a, b) => a + b, 0) + 8; const rh = 22;
    let x = 4; const xs = cw.map((w) => { const r = x; x += w; return r; });
    let s = `<rect x="0" y="0" width="${W}" height="${30 + rh * 8 + 6}" rx="8" fill="#fff"/>${tx(8, 18, "Prüfprotokoll → Messen – Stromkreise", { size: 11, w: 800 })}`;
    const y0 = 26;
    const kopf = ["Nr", "Bezeichnung", ...SPALTEN.map((c) => c[1])];
    kopf.forEach((k, i) => { const on = SPALTEN[i - 2] && SPALTEN[i - 2][0] === hl; s += `<rect x="${xs[i]}" y="${y0}" width="${cw[i]}" height="${rh}" fill="${on ? "#ffd23c" : "#e9edf2"}" stroke="#c5ccd5"/>${tx(xs[i] + 4, y0 + 15, k, { size: 9.5, w: 700 })}`; });
    KREISE.forEach(([n, name], r) => {
      const y = y0 + rh * (r + 1);
      s += `<rect x="${xs[0]}" y="${y}" width="${cw[0]}" height="${rh}" fill="#fff" stroke="#dde2e8"/>${tx(xs[0] + 6, y + 15, n, { size: 10 })}`;
      s += `<rect x="${xs[1]}" y="${y}" width="${cw[1]}" height="${rh}" fill="#fff" stroke="#dde2e8"/>${tx(xs[1] + 4, y + 15, name.length > 26 ? name.slice(0, 25) + "…" : name, { size: 9.5, w: 500 })}`;
      SPALTEN.forEach(([k], j) => { const i = j + 2; const on = k === hl; const gef = bis.includes(k) || on;
        s += `<rect x="${xs[i]}" y="${y}" width="${cw[i]}" height="${rh}" fill="${on ? "#fff6cc" : "#fff"}" stroke="${on ? "#e0b400" : "#dde2e8"}"/>${gef ? tx(xs[i] + 4, y + 15, WERTE[k][r], { size: 10, w: on ? 800 : 500, fill: on ? "#0b5" : "#333" }) : ""}`; });
    });
    return `<svg viewBox="0 0 ${W} ${30 + rh * 8 + 8}" class="fz-karte" role="img">${s}</svg>`;
  }
  function protoListe(titel, zeilen, an) {
    const h = 34 + zeilen.length * 24;
    return `<svg viewBox="0 0 480 ${h}" class="fz-karte" role="img"><rect width="480" height="${h}" rx="8" fill="#fff"/>${tx(10, 20, titel, { size: 12, w: 800 })}
      ${zeilen.map((z, i) => { const y = 30 + i * 24; const on = an.includes(i); return `<rect x="6" y="${y}" width="468" height="22" rx="4" fill="${on ? "#fff6cc" : "#fafbfc"}" stroke="${on ? "#e0b400" : "#e4e8ee"}"/>${tx(12, y + 15, (z.length > 52 ? z.slice(0, 51) + "…" : z), { size: 10, w: 500 })}
        <rect x="384" y="${y + 3}" width="40" height="16" rx="3" fill="${on ? "#3ecf7a" : "#eef1f4"}"/>${tx(404, y + 15, "i. O.", { size: 9, w: 700, a: "middle", fill: on ? "#fff" : "#888" })}${tx(448, y + 15, "n.i.O.", { size: 9, a: "middle", fill: "#aaa" })}`; }).join("")}</svg>`;
  }
  function protoKopf(felder) {
    const h = 30 + Math.ceil(felder.length / 2) * 44;
    return `<svg viewBox="0 0 480 ${h}" class="fz-karte" role="img"><rect width="480" height="${h}" rx="8" fill="#fff"/>${tx(10, 20, "Prüfprotokoll – oben (Kopf)", { size: 12, w: 800 })}
      ${felder.map(([l, v, on], i) => { const x = 10 + (i % 2) * 234, y = 30 + Math.floor(i / 2) * 44; return `${tx(x, y + 10, l, { size: 9, w: 500, fill: "#667" })}<rect x="${x}" y="${y + 14}" width="224" height="24" rx="4" fill="${on ? "#fff6cc" : "#fafbfc"}" stroke="${on ? "#e0b400" : "#dde2e8"}"/>${tx(x + 6, y + 30, v, { size: 10.5, w: on ? 800 : 500, fill: on ? "#0b5" : "#333" })}`; }).join("")}</svg>`;
  }
  const BES = () => window.Pruefung.BESICHTIGEN; const ERP = () => window.Pruefung.ERPROBEN;

  // ---------- Geräte, die vor der Isolationsmessung ab müssen (Zusammenfassung aus „Anleitung Messgerät“) ----------
  const AB = [
    ["Stecker ziehen", "Waschmaschine (Keller), Trockner, Kühlschrank, Gefriertruhe, Geschirrspüler, Mikrowelle, Kaffeemaschine, Fernseher, Router, Ladegeräte, Steckdosenleisten – <b>alles raus aus allen Steckdosen</b>."],
    ["Lampen abklemmen", "Deckenlampen und LED-Leuchten mit Trafo/Treiber an der Wago abnehmen, <b>Lichtschalter danach auf EIN</b> – dann misst du die Leitung bis zum Auslass mit."],
    ["Festanschlüsse abklemmen", "Herd/Kochfeld an der Herdanschlussdose, Durchlauferhitzer/Boiler, Dunstabzug fest angeschlossen."],
    ["Elektronik in der Wand", "Dimmer, Bewegungsmelder, elektronische Rollladen-Schalter/Smart-Aktoren, USB-Steckdosen, Rauchmelder 230 V, Klingeltrafo, Hutschienen-Netzteile."],
    ["Im Verteiler", "Überspannungsschutz (SPD) – Steckteile ziehen. Brandschutzschalter (AFDD) nach Herstellerangabe."],
    ["Rollos", "Rollladen-Motoren bleiben dran (Wicklung verträgt die Messung, wenn L+N gebrückt sind). Elektronische Rollo-Steuerung/Zeitschaltuhr: abklemmen. Funktion prüfst du am Ende."],
    ["Heizung & Klima", "Fußbodenheizung: darf dran bleiben (L+N gebrückt). Klima, Wärmepumpe, Wallbox: am Reparaturschalter trennen – siehe Seite „Elektroheizung & Klima“."],
  ];

  // ---------- Die Schritte ----------
  const S = [
    { t: "Im Büro vorbereiten", zeit: "10 min", sz: "buero",
      disp: { img: "geraet", cap: "Dein METRALINE MF (Original-Foto Gossen Metrawatt). Akkus voll? Uhrzeit stimmt? (siehe „Anleitung Messgerät“ → 1 · Uhrzeit)" },
      proto: () => protoKopf([["Kunde", "Müller, 3-Zi-Whg.", false], ["Prüfdatum", "heute", false], ["Prüfart", "Wiederholungsprüfung / E-Check", true], ["Anlage / Adresse", "Musterstr. 1, 2. OG", false], ["Anlagenteil", "Wohnung + Keller, UV Flur", true], ["Messgerät · Serien-Nr.", "METRALINE MF · S240600594", false]]),
      tun: ["App → <b>Aufträge → Prüfprotokolle → + Prüfprotokoll</b>, Kunde wählen.", "<b>Prüfart:</b> normale bewohnte Wohnung ohne Umbau → „Wiederholungsprüfung / E-Check“ (DIN VDE 0105-100). Hast du etwas umgebaut (neue LS, FI, neue Leitung) → „Nach Änderung“ – siehe Reiter <a href=\"#echeck/faelle\">Andere Fälle</a>.", "Unter <b>Messen – Stromkreise</b> mit „+ 5 Stromkreise“ und „+ Stromkreis“ <b>so viele Zeilen wie LS im Verteiler</b> anlegen – im Beispiel 7: 1 Küche, 2 Herd, 3 Bad, 4 Wohnzimmer, 5 Schlaf-/Kinderzimmer, 6 Licht, 7 Keller. Weißt du die Kreise noch nicht: vor Ort nach der Verteiler-Beschriftung eintragen. Die Nr. vorne ist am Gerät die <b>L_ID</b>.", "<b>🖨 Prüfbogen vor Ort</b> und <b>📋 Messplan</b> drucken (oder auf dem iPad offen lassen). Wie die Nummern am METRALINE funktionieren: <a href=\"#echeck/0\"><b>Schritt 0</b></a>.", "Koffer: METRALINE, 3 Messleitungen, Schuko-Adapter, Prüfspitzen, Krokodilklemmen, Prüftasten-Leitung, <b>50-m-Trommel</b>, kurze Brücke (für L+N), zweipoliger Spannungsprüfer, Schloss + Schild „Nicht einschalten“."],
      eintragen: "Kopf ausfüllen (gelb). Messwerte kommen später." },

    { t: "Besichtigen", zeit: "10–15 min", sz: "besichtigen",
      disp: null,
      proto: () => protoListe("Prüfprotokoll → Besichtigen (11 Punkte)", BES(), BES().map((_, i) => i)),
      tun: ["Verteiler-Abdeckung ab (vorher <b>nur</b> ansehen, nichts anfassen): Klemmen fest? Brandspuren? Beschriftung da? Querschnitte passen zum LS (1,5 mm² → B16 bzw. B10, 2,5 mm² → B16/B20)?", "Ist der <b>FI</b> vor allen Stromkreisen? Typ (A/F/B) notieren.", "<b>N- und PE-Schiene:</b> getrennt? Eine Brücke <b>PE ↔ PE</b> (zwei PE-Schienen verbunden) ist normal – <b>drin lassen</b>. Eine Brücke <b>N ↔ PE</b> gehört im Unterverteiler <b>nicht</b> hin (nur dort, wo der PEN aufgeteilt wird, meist im Zählerschrank) → Foto machen, mir zeigen, nicht einfach entfernen.", "Steckdosen, Schalter, Abdeckungen: lose, gebrochen, verschmort? Bad: FI, Abstände. Keller: Feuchte, Leitungen geschützt?", "Netzform, Hauptsicherung (im Zählerschrank) und Zähler-Nr. notieren.", "<b>Fotos</b> vom Verteiler vorher – hilft beim Protokoll und bei Fragen."],
      eintragen: "Jeden der 11 Punkte auf <b>i. O.</b> tippen (oder n. i. O. + Mangel unten notieren). Netzform, Hauptsicherung, Zähler-Nr. im Kopf eintragen.", vid: ["E-Check Besichtigung Unterverteilung was prüfen"] },

    { t: "Abstecken & abklemmen – damit nichts kaputtgeht", zeit: "15 min", sz: "abstecken",
      disp: null, liste: true,
      proto: null,
      tun: ["Einmal durch die <b>ganze Wohnung + Keller</b> gehen, Liste unten abarbeiten.", "Im Keller: <b>Waschmaschine ausstecken</b>, auch alles andere an den Keller-Steckdosen.", "Kühlschrank zuletzt (Tür zu lassen – 1 Stunde ist kein Problem).", "Auf den Prüfbogen schreiben, <b>was du abgeklemmt hast</b> (z. B. „Herd, 3 Leuchten, SPD“) – damit du alles wieder dranmachst."],
      eintragen: "Noch nichts eintragen. Unter „Bemerkung (technisch)“ später: „Zur Isolationsmessung abgeklemmt: …“." },

    { t: "Freischalten", zeit: "5 min", sz: "frei",
      disp: null, proto: null,
      tun: ["<b>Hauptschalter der UV</b> aus (hat die UV keinen: die Sicherung für die Wohnung im Zählerschrank / SLS-Schalter).", "Gegen Wiedereinschalten sichern: Schloss oder Klebeband + Schild „Nicht einschalten – es wird gearbeitet“.", "Mit dem <b>zweipoligen Spannungsprüfer</b> spannungsfrei prüfen: an den Abgängen von FI und einem LS (L–N, L–PE). <b>Nicht</b> mit dem METRALINE (sagt der Hersteller).", "Alle <b>LS auf EIN</b> stellen – die Leitungen hängen so am FI-Ausgang zusammen, das spart gleich viel Zeit."],
      eintragen: "Nichts. Jetzt kommen die Messungen ohne Strom (Schritt 5–7).", vid: ["5 Sicherheitsregeln Elektrotechnik erklärt"] },

    { t: "Haupterdungsschiene im Keller ↔ UV (mit der Trommel)", zeit: "10 min", sz: "hes",
      disp: { img: "d-rlow", img2: "a-rlow", cap: "Original-Display „R Low“ – Hilfebild daneben: MPEC = Haupterdungsschiene (blau), PCC = Prüfpunkt (rot)." },
      einst: [["FUNC", "R Low"], ["Mode", "LowΩ"], ["Grenze", "1,0 Ω (◀▶)"], ["vorher", "zero (Nullabgleich mit Trommel)"]],
      proto: () => protoKopf([["Netzform", "TN-C-S", false], ["Hauptsicherung", "z. B. 3×35 A", false], ["Erdung", "Fundamenterder", false], ["RPE Haupterdung (Ω)", "0,35", true]]),
      tun: ["Im Keller die <b>Haupterdungsschiene</b> suchen: grün-gelbe Schiene mit dicken grün-gelben Leitungen (Fundamenterder, Wasser, Gas, Heizung), meist neben dem Hausanschlusskasten oder Zählerschrank.", "Trommel <b>ganz abwickeln</b>. Krokodilklemme der Trommel an eine <b>blanke Schraube</b> der Haupterdungsschiene ① – das ist dein <b>blauer</b> Anschluss.", "Trommel-Kabel hoch zur UV legen, Stecker in die <b>blaue Buchse (N)</b>. Rote Leitung in die <b>rote Buchse (L)</b>.", "<b>Nullabgleich:</b> Rote Spitze an das Ende der Trommel halten (oder vorher im Keller beide Enden zusammen) → Taste <b>zero</b> → Anzeige ≈ 0,00 Ω.", "FUNC drücken bis <b>R Low</b>, Mode <b>LowΩ</b>, Grenze <b>1,0 Ω</b>.", "Rote Krokodilklemme an die <b>PE-Schiene der UV</b> ② → <b>START</b>.", "Wert <b>auf den Prüfbogen schreiben</b> – dieser eine Wert wird von Hand eingetragen (nicht speichern, er gehört zu keinem Stromkreis)."],
      gut: "Gut: deutlich unter 1 Ω (meist 0,1–0,5 Ω). Rotes ✕ oder > 1 Ω → Klemmen prüfen, zero vergessen?",
      eintragen: "Wert ins Feld <b>RPE Haupterdung (Ω)</b> oben im Protokoll.", vid: ["Niederohmmessung Schutzleiter Haupterdungsschiene Messtrommel", "Gossen Metrawatt METRALINE MF R Low"] },

    { t: "Schutzleiter an jeder Steckdose (RPE)", zeit: "20–30 min", sz: "rpe",
      disp: { img: "d-rlow", cap: "Original-Display „R Low“. Beispielbild zeigt 100 Ω rot ✕ (= durchgefallen). Bei dir steht z. B. 0,25 Ω mit grünem ✓." },
      einst: [["FUNC", "R Low"], ["Mode", "LowΩ"], ["Grenze", "1,0 Ω"], ["vorher", "zero mit der kurzen Leitung"]],
      proto: () => protoTab([], "rpe"),
      tun: ["<b>Trommel weg</b> – jetzt kürzer und schneller: blaue Krokodilklemme an die <b>PE-Schiene der UV</b> ①.", "Rote Leitung: <b>Prüftasten-Leitung</b> (Taste am Griff = START). Bei langen Wegen (Keller) die Trommel als blaue Verlängerung nehmen und neu <b>zero</b>.", "In jeden Raum: rote Spitze an den <b>Schutzkontakt-Bügel</b> jeder Steckdose ② → Taste am Griff → ablesen. Auch Lampen-Auslässe (PE an der Wago), Herdanschlussdose, Bad-Potentialausgleich.", "Je Stromkreis nur den <b>höchsten</b> Wert speichern: save → L_ID = Stromkreis-Nr. → START → START.", "<b>Keller (Kreis 7):</b> alle Steckdosen + Waschmaschinen-Steckdose antippen, höchsten Wert speichern."],
      gut: "Gut: unter 1 Ω (Neuanlage meist 0,1–0,6 Ω). Je länger die Leitung, desto höher (20 m 1,5 mm² ≈ 0,24 Ω).",
      eintragen: "Spalte <b>RPE Ω</b> – je Stromkreis der höchste Wert. (Lädst du vom METRALINE, macht die App das selbst.)", vid: ["Schutzleiterprüfung Steckdose Prüfspitze Installationstester"] },

    { t: "Isolation – alle Kreise auf einmal (Riso)", zeit: "10 min", sz: "riso", bruecke: true,
      disp: { svg: () => display("Isolationswiderstand", ["R:", ">999MΩ"], [["U:", "512V"]], [["Spannung:", "500V"], ["Grenze:", "1.0MΩ"]]), cap: "Nachgezeichnet – die Kurzanleitung hat für Riso kein Displaybild. Bei 500 V zeigt dein Gerät bis 999 MΩ, darüber „>999MΩ“ (laut technischen Daten)." },
      einst: [["FUNC", "Isolationswiderstand"], ["Spannung", "500 V"], ["Grenze", "1,0 MΩ"], ["Leitungen", "rot + blau, grün frei"]],
      proto: () => protoTab(["rpe"], "riso"),
      tun: ["Strom ist noch <b>AUS</b> (Schritt 4), Geräte sind ab (Schritt 3). <b>FI bleibt AUS</b>, alle <b>LS EIN</b>.", "Am <b>Ausgang des FI</b> (unten) L1, L2, L3 und N mit der kurzen Brücke verbinden ① – rote Klemme drauf. <b>Wie und warum: siehe die gelbe Box oben mit Bild 1 und 2.</b>", "Blaue Klemme an die <b>PE-Schiene</b> ②. <b>Keine Brücke im Verteiler entfernen.</b>", "FUNC bis <b>Isolationswiderstand</b>, mit ▲▼/◀▶ <b>500 V</b> und Grenze <b>1,0 MΩ</b> → <b>START</b> (Gerät misst einige Sekunden).", "Erst loslassen, wenn die Messung fertig ist (Leitung wird entladen).", "<b>Wert gut</b> (z. B. >999 MΩ)? Dann gilt er für <b>alle 7 Kreise</b> – fertig, nächster Schritt.", "<b>Wert schlecht</b> (unter ca. 2 MΩ)? LS einzeln ausschalten und jedes Mal neu messen – wenn der Wert plötzlich gut ist, war der Fehler in diesem Kreis. Oder ein Gerät ist doch noch dran.", "<b>Herd (400 V):</b> wird über die gleiche Messung mitgemessen, wenn alle drei Außenleiter am FI-Ausgang gebrückt sind (4-poliger FI). Sonst L1+L2+L3+N am 3-poligen LS-Abgang gebrückt gegen PE extra messen.", "Speichern: save → L_ID = 1 (bei Gesamtmessung) → START → START."],
      gut: "Grenzwert ≥ 1 MΩ (VDE 0100-600). Gute Anlage: weit über 100 MΩ. Zwischen 1 und 10 MΩ: Feuchtigkeit/alte Leitung – im Protokoll vermerken.",
      eintragen: "Spalte <b>Riso MΩ</b>: bei der Gesamtmessung denselben Wert in <b>alle 7 Zeilen</b> (z. B. „>999“). Unter Bemerkung: „Riso L+N gegen PE, 500 V, Gesamtmessung am FI-Ausgang“.", vid: ["Isolationsmessung Unterverteilung L N gebrückt gegen PE", "Isolationswiderstand messen Elektroinstallation 500V"] },

    { t: "Zurückbauen & einschalten", zeit: "10 min", sz: "abstecken",
      disp: null, proto: null,
      tun: ["<b>Brücke am FI-Ausgang ab!</b> (Sonst Kurzschluss beim Einschalten.) Messleitungen ab.", "Alles, was du abgeklemmt hast, wieder fest anklemmen (Liste auf dem Prüfbogen abhaken): Herd, Lampen, SPD-Steckteile, Elektronik.", "Verteiler-Abdeckung drauf.", "Schloss ab, <b>Hauptschalter EIN, FI EIN</b>. LS sind schon EIN.", "Stecker wieder rein (Waschmaschine noch nicht einschalten)."],
      eintragen: "Nichts – ab jetzt wird <b>unter Spannung</b> gemessen." },

    { t: "An jeder Steckdose: Spannung + Schleifenimpedanz (Zs)", zeit: "20–30 min", sz: "zs", spannung: true,
      disp: { img: "d-zs-rcd", img2: "a-steckdose", cap: "Original-Display „Fehlerschleifenimpedanz RCD“. Oben rechts siehst du die Spannung live: L–N 229 V, L–PE 229 V, N–PE 1 V = Steckdose richtig angeschlossen. (Das Beispielbild ist ein Fehlerfall: 1,81 kΩ rot ✕ – bei dir steht z. B. 0,52 Ω grün ✓.)" },
      einst: [["FUNC", "Fehlerschleifenimpedanz"], ["Mode", "RCD (damit der FI nicht fliegt!)"], ["Typ", "B (wie dein LS)"], ["Strom", "16 A (bzw. 10 A für Kreis 6)"]],
      proto: () => protoTab(["rpe", "riso"], "zs"),
      tun: ["<b>Schuko-Adapter</b> an die drei Messleitungen, in die Steckdose.", "Erst <b>oben rechts</b> ablesen: L–PE ≈ 230 V, N–PE nahe 0 V, unten L–N ≈ 230 V. Stimmt das nicht → <b>gelbe Box oben</b>: Adapter nur umdrehen oder Steckdose reparieren.", "FUNC bis <b>Fehlerschleifenimpedanz</b>, Mode <b>RCD</b>, Typ <b>B</b>, Strom = LS-Nennstrom → <b>START</b>.", "<b>Z</b> = Zs, <b>Isc</b> = Kurzschlussstrom Ik. Grünes ✓ = Abschaltung klappt.", "Je Kreis an jeder Steckdose kurz Spannung ansehen, <b>Zs an der entferntesten Steckdose</b> messen und speichern (L_ID = Kreis-Nr.). Keller: die hinterste Steckdose.", "Licht (Kreis 6): an einem Lampen-Auslass mit Prüfspitzen/Klemmen (L rot, PE grün, N blau), Schalter EIN.", "Herd (Kreis 2): in der Herdanschlussdose jede Phase L1, L2, L3 gegen PE – höchsten Wert eintragen."],
      gut: "B16: Zs ≤ 2,87 Ω (mit Reserve ≤ 1,92 Ω), Isc ≥ 80 A · B10: Zs ≤ 4,60 Ω, Isc ≥ 50 A. Das Gerät rechnet die Reserve schon mit ein (ISC-Faktor 0,67).",
      eintragen: "Spalten <b>Zs Ω</b> und <b>Ik A</b> (= Isc im Display).", vid: ["Schleifenimpedanz messen Steckdose FI Auslösesperre", "Fehlerschleifenimpedanz Zs messen erklärt"] },

    { t: "FI prüfen (einmal je FI)", zeit: "5 min", sz: "fi",
      disp: { img: "d-rcd-auto", img2: "a-rcd", cap: "Original-Display „RCD Auto Test“: x1 = Auslösezeit bei 30 mA (19,7 ms), x5 = bei 150 mA, x½ = darf NICHT auslösen (>300ms), ◢ = Auslösestrom (30,0 mA), Uc = Berührungsspannung (0,6 V)." },
      einst: [["FUNC", "RCD"], ["Mode", "Auto"], ["IΔn", "30 mA"], ["Typ", "wie Aufdruck FI (A, F oder B) · G"]],
      proto: () => protoTab(["rpe", "riso", "zs", "ik"], "ta"),
      tun: ["Adapter in eine Steckdose <b>hinter dem FI</b> (z. B. Küche).", "FUNC bis <b>RCD</b>, Mode <b>Auto</b>, IΔn <b>30 mA</b>, Typ wie auf dem FI aufgedruckt → <b>START</b>.", "Der FI <b>fliegt mehrmals</b> – jedes Mal wieder einschalten, das Gerät misst dann weiter.", "Am Ende: save (L_ID = 1) → START → START.", "Danach die <b>Prüftaste T</b> am FI drücken → muss auslösen → wieder EIN.", "Hast du <b>2 FI</b> (empfohlen bei 7 Kreisen, damit nicht die ganze Wohnung dunkel wird): jeden FI an einer eigenen Steckdose prüfen."],
      gut: "x1 ≤ 300 ms · x5 ≤ 40 ms · x½ löst nicht aus · Auslösestrom 15–30 mA · Uc ≤ 50 V.",
      eintragen: "Spalten <b>IΔn</b> = 30, <b>ta</b> = x1-Wert (z. B. 19,7), <b>UB</b> = Uc (z. B. 0,6) – in alle Zeilen hinter diesem FI. Und bei <b>Erproben</b> Punkt 1 „Funktion FI (Prüftaste)“ auf i. O.", vid: ["FI Schutzschalter prüfen Installationstester Auto Test", "RCD Auslösezeit messen 30mA"] },

    { t: "Drehfeld & Funktion (Rollos, Licht, Herd)", zeit: "10 min", sz: "funktion",
      disp: null,
      proto: () => protoListe("Prüfprotokoll → Erproben (4 Punkte)", ERP(), [0, 1, 2, 3]),
      tun: ["<b>Herd:</b> in der Herdanschlussdose (bzw. bei angeschlossenem Herd vor dem Abdecken): rot → L1, blau → L2, grün → L3. FUNC <b>Spannung</b> → Drehfeld 1-2-3 = rechts, je 400 V.", "<b>Rollos</b> mit jedem Taster einmal ganz hoch und runter – fahren sie richtig herum? Endlagen ok?", "<b>Licht:</b> jeden Schalter, Wechsel-/Kreuzschaltung, Bewegungsmelder.", "Waschmaschine kurz starten, Kühlschrank läuft, Bad-Lüfter, Klingel.", "Hauptschalter der UV einmal aus/ein (Erproben 4)."],
      eintragen: "Bei <b>Erproben</b> alle 4 Punkte i. O. (Drehfeld, Funktion Schalter/Rollos, FI, Hauptschalter). Gibt es keine Drehstromdose/Not-Aus: „entfällt“.", vid: ["Drehfeld messen Herdanschluss Installationstester"] },

    { t: "Fertig: Werte laden, Protokoll abschließen", zeit: "10 min", sz: "fertig",
      disp: null,
      proto: () => protoTab(["rpe", "riso", "zs", "ik", "rcdIdn", "ta", "ub"], null),
      tun: ["Zu Hause: METRALINE per <b>USB an den Mac</b>, einschalten.", "Prüfprotokoll öffnen → <b>⚡ Vom METRALINE laden</b>. Die Werte springen anhand der L_ID in die richtigen Zeilen.", "Alles kontrollieren: Ist eine Zeile <b>rot ⚠️</b>, ist ein Grenzwert überschritten.", "Unten: <b>Ergebnis</b> „Keine Mängel“ oder „Mängel festgestellt“, <b>Mängel in einfachen Worten</b>, <b>Nächste Prüfung</b> (Wohnung privat: meist 4 Jahre).", "<b>💾 Beim Kunden ablegen</b> und <b>Kunden-PDF</b> erzeugen.", "Erst wenn alles in der App ist: Speicher am Gerät leeren."],
      eintragen: "Alle Spalten voll, Ergebnis, nächste Prüfung, Prüfer. Fertig." },
  ];

  // ---------- Andere Fälle ----------
  // s = Schritte der Hauptanleitung, die du brauchst (Nummern)
  const FAELLE = [
    { i: "🔌", t: "Nur eine Steckdose / Leitung dazu oder verlängert", s: [1, 3, 4, 6, 7, 8, 9, 10, 12], zeit: "20–30 min",
      art: "Nach Änderung/Instandsetzung", teil: "z. B. „Erweiterung: 1 Steckdose Wohnzimmer, Kreis 4“",
      tun: ["Du musst <b>nicht</b> die ganze Wohnung prüfen – nur den <b>geänderten Stromkreis</b>, und dass die Schutzmaßnahme dort wirkt.", "Im Protokoll <b>nur 1 Zeile</b>: den Stromkreis, an dem du gearbeitet hast.", "<b>RPE</b> an der neuen (und an der verlängerten) Steckdose – gegen die PE-Schiene der UV.", "<b>Riso</b> dieses Kreises: LS aus, am LS-Abgang L, dazu N des Kreises (wenn einzeln erreichbar) gebrückt gegen PE. Hängt der N an einer gemeinsamen N-Schiene: FI aus und alle Kreise dieses FI zusammen messen – ist der Wert gut, reicht das.", "Einschalten, an der <b>neuen Steckdose</b>: Spannung, <b>Zs</b> (Modus RCD), <b>FI-Test</b> (Auto oder nur Auslösezeit x1).", "Funktion: Steckdose mit Prüfgerät/Lampe testen, Abdeckung fest."],
      achtung: "Bei Verlängerung: Verbindung in einer Abzweigdose mit Wago, Dose zugänglich lassen (nicht zuputzen). Querschnitt nicht kleiner als vorher." },
    { i: "🆕", t: "Neuer Unterverteiler / Neuinstallation", s: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], zeit: "2–4 h",
      art: "Erstprüfung (DIN VDE 0100-600)", teil: "„Neuinstallation Wohnung, UV …“",
      tun: ["Alle 12 Schritte – <b>jede</b> Steckdose und jeder Lampen-Auslass bekommt eine RPE-Messung.", "<b>Riso besser je Stromkreis</b> statt Gesamtmessung: Neuanlage soll sauber dokumentiert sein. Vor dem Einbau der Geräte ist es am leichtesten (noch nichts angeschlossen).", "Zs an der <b>entferntesten</b> Steckdose jedes Kreises, FI-Test <b>je FI</b>.", "Drehfeld an Herd / CEE / Durchlauferhitzer.", "Stromlaufplan bzw. <b>Verteiler-Beschriftung</b> und Protokoll dem Kunden übergeben."],
      achtung: "Messung VOR dem ersten Einschalten (Schritt 5–7). Wird ein Kreis vorher schon gebraucht (Baustrom), diesen vorher messen." },
    { i: "🔁", t: "LS getauscht / FI nachgerüstet im bestehenden Verteiler", s: [1, 2, 4, 5, 7, 8, 9, 10, 12], zeit: "1–1,5 h",
      art: "Nach Änderung/Instandsetzung", teil: "„UV: neue LS + FI nachgerüstet“",
      tun: ["Alle Kreise, die jetzt hinter dem neuen FI hängen, gehören ins Protokoll.", "Wichtigster Punkt: <b>Jeder N muss zum gleichen FI wie sein L.</b> Hängt ein N an der falschen N-Schiene (anderer FI oder vor dem FI) → FI löst beim Einschalten oder unter Last aus.", "Test: Kreis einschalten, Verbraucher an → FI bleibt drin? Dann FI-Test (Auto).", "<b>Riso Gesamtmessung</b> je FI (Schritt 7). Ist sie schlecht, hilft sie dir gleich beim Finden: das ist oft der Grund, warum ein neuer FI „ständig fliegt“.", "<b>Zs je Kreis</b> an der entferntesten Steckdose – damit hast du gleich die Abschaltbedingung für die neuen LS.", "Klemmen nach Herstellerangabe angezogen (Drehmoment)."],
      achtung: "Sehr alte Leitungen (Stoff, Gummi) können nach FI-Einbau Fehler zeigen – das ist kein FI-Fehler, sondern die Leitung. Im Protokoll als Mangel vermerken." },
    { i: "🏚", t: "Alter Verteiler nur mit LS, ohne FI", s: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12], zeit: "1–1,5 h",
      art: "Wiederholungsprüfung / E-Check", teil: "„UV Altbau ohne Fehlerstrom-Schutzschalter“",
      tun: ["<b>Zs im Modus Loop</b> (Schleife) – es gibt keinen FI, der auslösen könnte. Ergebnis wie gewohnt in Zs / Ik.", "<b>Wichtig vor der Riso:</b> Ohne FI hängt die N-Schiene direkt am N der Zuleitung – und der ist im Zählerschrank mit PE verbunden. Ein 3-poliger Hauptschalter trennt den N nicht! Darum (spannungsfrei!) die <b>ankommende N-Ader an der N-Schiene lösen</b>, sonst zeigt N gegen PE immer 0 MΩ. Nach dem Messen wieder fest anklemmen.", "<b>Riso:</b> alle N liegen auf einer N-Schiene. Zuerst <b>alles auf einmal</b> messen: Hauptschalter aus, alle LS ein, alle L und die N-Schiene gebrückt gegen PE. Ist der Wert gut, fertig. Ist er schlecht: LS einzeln aus und N des Kreises lösen, bis der Fehler gefunden ist – danach N wieder fest!", "FI-Spalten (IΔn, ta, UB) bleiben leer bzw. „–“.", "Mangel/Empfehlung ins Protokoll: <b>„Kein Fehlerstrom-Schutzschalter (FI) vorhanden – Nachrüstung empfohlen, für Bad und Außensteckdosen dringend.“</b>"],
      achtung: "Alte Anlagen haben Bestandsschutz – du musst keinen FI einbauen, aber du musst den Kunden schriftlich informieren. Bei 2-adrigen Leitungen mit „Nullung“ (N und PE in der Steckdose gebrückt) misst N gegen PE natürlich 0 – nicht entfernen, als Mangel aufschreiben (siehe Seite „Start ins Business → Altbau & Pass auf!“)." },
    { i: "🔥", t: "Altbau mit Schmelzsicherungen (Schraubsicherungen)", s: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12], zeit: "1–1,5 h",
      art: "Wiederholungsprüfung / E-Check", teil: "„UV mit Schmelzsicherungen D/D0“",
      tun: ["Freischalten: <b>Sicherungen herausdrehen</b> (Kappe ab, Sicherung raus) – Spannungsfreiheit trotzdem zweipolig prüfen.", "Riso wie beim alten Verteiler (<b>ankommenden N an der N-Schiene lösen</b>, sonst misst du 0 MΩ): erst alles zusammen, bei schlechtem Wert einzeln suchen. Dazu Sicherungen wieder einsetzen, damit die Leitungen verbunden sind (Hauptschalter AUS!), oder am Sicherungsabgang messen.", "<b>Zs:</b> FUNC Fehlerschleifenimpedanz, Mode <b>Loop</b>, <b>Typ gG</b>, <b>Zeit 0,4 s</b> (Steckdosenkreise), <b>Strom</b> = Sicherungsgröße (10/16 A). Das Gerät rechnet den Grenzwert (Lim) selbst – grünes ✓ zählt.", "Sicherungen ansehen: richtige Größe zum Querschnitt? <b>Passeinsatz</b> vorhanden? Keine geflickten Sicherungen, keine Brandspuren an Sockeln.", "Im Protokoll: Char. = <b>gG</b>, In = 16 (bzw. 10)."],
      achtung: "Ohne FI: Empfehlung FI-Nachrüstung ins Protokoll. Schmelzsicherungen für Zuleitungen (5 s) und Endstromkreise (0,4 s) unterscheiden." },
    { i: "🍳", t: "Herd, Kochfeld oder Durchlauferhitzer angeschlossen (400 V)", s: [4, 5, 6, 7, 8, 9, 10, 11], zeit: "30 min",
      art: "Nach Änderung/Instandsetzung", teil: "„Anschluss Kochfeld, Kreis 2“",
      tun: ["RPE: PE-Klemme in der Herdanschlussdose / am Gerät gegen PE-Schiene.", "Riso: <b>vor</b> dem Anschließen des Geräts L1+L2+L3+N gebrückt gegen PE am 3-poligen LS. Gerät nicht mit 500 V messen.", "Nach dem Anschließen: <b>Zs je Phase</b> (L1-PE, L2-PE, L3-PE) mit Klemmen – höchsten Wert eintragen.", "<b>Drehfeld</b> rechts, 3× 400 V und je 230 V gegen N.", "Funktion: alle Platten kurz an. Durchlauferhitzer: erst Wasser durchlaufen lassen (entlüften), dann einschalten!"],
      achtung: "Durchlauferhitzer nie ohne Wasser einschalten (Heizspirale brennt durch). Leitungsquerschnitt nach Herstellerangabe (DLE 21 kW meist 4 mm²)." },
    { i: "🛁", t: "Bad saniert oder neue Leitung im Bad", s: [1, 2, 4, 5, 6, 7, 8, 9, 10, 12], zeit: "45 min",
      art: "Nach Änderung/Instandsetzung", teil: "„Badsanierung: Steckdosen, Licht, Lüfter“",
      tun: ["Alles im Bad über <b>FI 30 mA</b> – Pflicht (VDE 0100-701).", "Bereiche 0/1/2 eingehalten? Steckdosen mind. 60 cm von Wanne/Dusche (Bereich 2 Ende).", "<b>Schutzpotentialausgleich</b> (falls vorhanden, z. B. Metallwanne, Rohre): RPE gegen PE-Schiene messen und notieren.", "Leuchten und Lüfter mit passender IP-Schutzart.", "Normale Messungen RPE, Riso, Zs, FI an der Bad-Steckdose."],
      achtung: "Spiegelleuchten, Lüfter mit Nachlauf und elektronische Spiegel vor der Riso abklemmen." },
    { i: "⚠️", t: "Messwert schlecht – was jetzt?", s: [], zeit: "",
      art: "—", teil: "",
      tun: ["Ausführlich mit Ablauf und Bildern: <a href=\"#fehlersuche\"><b>🕵️ FI fliegt – Fehlersuche wie ein Profi</b></a>.", "<b>Riso zu klein</b> (unter 1 MΩ): Zuerst denken „ist noch ein Gerät dran?“ – Lampe, Herd, Rollo-Elektronik. Dann Kreis für Kreis trennen. Typisch: Feuchtigkeit in Außen-/Kellerdose, Nagel/Bohrloch in Leitung, verschmorte Klemme.", "<b>RPE zu groß</b> (über 1 Ω): zero vergessen? Klemme ohne Kontakt (Lack)? Sonst: lose PE-Klemme in Dose oder Wago.", "<b>Zs zu groß / rotes ✕</b>: lange Leitung, kleiner Querschnitt, schlechte Klemmstelle. Abhilfe: kleineren LS (B10) oder Leitung erneuern – Mangel ins Protokoll.", "<b>FI löst nicht aus / zu langsam</b>: FI tauschen, Kreis bis dahin als Mangel – Kunde sofort informieren.", "<b>Spannung am PE / Alarm</b>: sofort aufhören, Kreis aus, Fehler suchen. Gefährlicher Mangel → Kunde schriftlich, Kreis außer Betrieb."],
      achtung: "Gefährliche Mängel nie „mitnehmen“: Kreis abschalten, LS beschriften, Kunde unterschreiben lassen." },
  ];

  function faelle() {
    return `<div class="card"><h3>Welcher Fall ist es?</h3><p class="muted" style="margin:0">Die Nummern sind die Schritte aus der Hauptanleitung – antippen springt hin. Nicht genannte Schritte lässt du in diesem Fall weg.</p></div>
      ${FAELLE.map((f) => `<div class="card"><h3 style="font-size:20px">${f.i} ${esc(f.t)}</h3>
        ${f.s.length ? `<div class="ec-tabs" style="margin:6px 0 10px">${f.s.map((n) => `<a href="#echeck/${n}" title="${esc(S[n - 1].t)}">${n}</a>`).join("")}<span class="muted" style="align-self:center">${esc(f.zeit)}</span></div>` : ""}
        ${f.art !== "—" ? `<p style="margin:0 0 6px"><b>Prüfart im Protokoll:</b> ${esc(f.art)} · <b>Anlagenteil:</b> ${esc(f.teil)}</p>` : ""}
        <ol class="wa-ol ec-ol">${f.tun.map((x) => `<li>${x}</li>`).join("")}</ol>
        <div class="note warn"><b>Achtung:</b> ${f.achtung}</div></div>`).join("")}`;
  }

  // ---------- „L und N gebrückt“ erklärt (Schritt 7) ----------
  const BR_BRAUN = "#8b5a2b", BR_SCHWARZ = "#222", BR_GRAU = "#8a8f96";
  const BRUECKE_WO = () => `<svg viewBox="0 0 660 400" class="fz-karte" role="img" aria-label="So setzt du die Brücke am FI" style="background:${C.wand};border-radius:10px">${DEFS}
    ${tx(12, 22, "BILD 1 – Wo kommt die Brücke hin? (unten am FI, Strom ist AUS)", { size: 14, w: 800 })}
    <rect x="40" y="40" width="270" height="200" rx="10" fill="#fff" stroke="#555" stroke-width="2"/>${tx(175, 64, "FI-Schalter 4-polig  40 A / 30 mA", { size: 12, w: 700, a: "middle" })}
    <rect x="150" y="86" width="50" height="60" rx="6" fill="#eee" stroke="#666"/><rect x="160" y="118" width="30" height="22" rx="3" fill="#999"/>${tx(175, 162, "AUS", { size: 13, w: 800, a: "middle", fill: C.L })}
    ${[["L1", BR_BRAUN, 80], ["L2", BR_SCHWARZ, 140], ["L3", BR_GRAU, 200], ["N", C.N, 260]].map(([t, col, x]) => `
      <rect x="${x - 16}" y="186" width="32" height="40" rx="4" fill="#dcdcdc" stroke="#555"/><circle cx="${x}" cy="200" r="9" fill="#b9c0c8" stroke="#444"/><line x1="${x - 6}" y1="200" x2="${x + 6}" y2="200" stroke="#444" stroke-width="2.5"/>
      ${tx(x, 252, t, { size: 13, w: 800, a: "middle", fill: col === BR_GRAU ? "#555" : col })}
      <line x1="${x}" y1="226" x2="${x}" y2="232" stroke="${col}" stroke-width="7"/><path d="M${x} 258 L${x} 320" stroke="${col}" stroke-width="7"/>`).join("")}
    ${tx(175, 340, "Adern gehen weiter zu den Sicherungen (LS) – bleiben dran!", { size: 11, a: "middle", w: 500 })}
    <path d="M80 194 C 100 168, 120 168, 140 194 C 160 168, 180 168, 200 194 C 220 168, 240 168, 260 194" fill="none" stroke="#111" stroke-width="5"/>
    ${[80, 140, 200, 260].map((x) => `<rect x="${x - 7}" y="190" width="14" height="10" rx="2" fill="#111"/>`).join("")}
    ${nr(30, 178, "1")}${tx(18, 368, "① Brücke = kurzes Kabel mit 4 Krokodilklemmen auf die 4 Klemmschrauben unten am FI.", { size: 11.5, w: 700 })}${tx(18, 386, "Jetzt sind L1, L2, L3 und N miteinander verbunden.", { size: 11.5, w: 700 })}
    <rect x="500" y="40" width="130" height="90" rx="12" fill="${C.geraet}" stroke="#155d22" stroke-width="2"/><rect x="524" y="52" width="82" height="48" rx="4" fill="#bfe3ff" stroke="#123"/>${tx(565, 80, "Riso 500 V", { size: 11, w: 800, a: "middle" })}${tx(565, 120, "METRALINE MF", { size: 9, w: 800, a: "middle", fill: "#fff" })}
    <circle cx="530" cy="138" r="7" fill="${C.L}" stroke="#222"/><circle cx="565" cy="138" r="7" fill="${C.PE}" stroke="#222"/><circle cx="600" cy="138" r="7" fill="${C.N}" stroke="#222"/>
    ${kabel("M530 145 C 520 230, 300 130, 108 172", C.L, 4)}<rect x="100" y="166" width="16" height="12" rx="2" fill="${C.L}" stroke="#222"/>${nr(122, 156, "2")}
    <rect x="360" y="300" width="270" height="14" rx="3" fill="url(#gg)"/>${tx(365, 294, "PE-Schiene (grün-gelb) im Verteiler", { size: 11, w: 700, fill: "#1a7a3c" })}
    ${kabel("M600 145 C 640 240, 560 280, 520 304", C.N, 4)}<rect x="512" y="300" width="16" height="12" rx="2" fill="${C.N}" stroke="#222"/>${nr(540, 330, "3")}
    ${tx(565, 168, "grün bleibt frei", { size: 10, a: "middle", fill: "#1a7a3c" })}${nr(565, 186, "4")}
    ${tx(330, 220, "② ROT an die Brücke", { size: 12, w: 800, fill: C.L })}${tx(330, 238, "③ BLAU an die PE-Schiene", { size: 12, w: 800, fill: C.N })}${tx(330, 256, "④ Grün nicht anschließen", { size: 12, w: 800, fill: "#1a7a3c" })}
    ${tx(330, 276, "→ START drücken", { size: 12, w: 800 })}
  </svg>`;

  const BRUECKE_WARUM = () => {
    const panel = (x, ok) => {
      let s = `<rect x="${x}" y="40" width="310" height="300" rx="10" fill="#fff" stroke="${ok ? "#1f9d55" : C.L}" stroke-width="3"/>
        ${tx(x + 155, 66, ok ? "✅ RICHTIG: L + N zusammen gegen PE" : "❌ FALSCH: L gegen N", { size: 13, w: 800, a: "middle", fill: ok ? "#1f9d55" : C.L })}
        <line x1="${x + 30}" y1="110" x2="${x + 290}" y2="110" stroke="${BR_BRAUN}" stroke-width="6"/>${tx(x + 294, 114, "L", { size: 12, w: 800, fill: BR_BRAUN })}
        <line x1="${x + 30}" y1="170" x2="${x + 290}" y2="170" stroke="${C.N}" stroke-width="6"/>${tx(x + 294, 174, "N", { size: 12, w: 800, fill: C.N })}
        <line x1="${x + 30}" y1="230" x2="${x + 290}" y2="230" stroke="url(#gg)" stroke-width="7"/>${tx(x + 294, 234, "PE", { size: 11, w: 800, fill: "#1a7a3c" })}
        <rect x="${x + 196}" y="122" width="64" height="36" rx="5" fill="${ok ? "#e8f7ee" : "#fde3e1"}" stroke="#555"/>${tx(x + 228, 138, "Lampe /", { size: 9.5, w: 700, a: "middle" })}${tx(x + 228, 151, "Elektronik", { size: 9.5, w: 700, a: "middle" })}
        <line x1="${x + 228}" y1="110" x2="${x + 228}" y2="122" stroke="#555" stroke-width="2"/><line x1="${x + 228}" y1="158" x2="${x + 228}" y2="170" stroke="#555" stroke-width="2"/>`;
      if (ok) {
        s += `<line x1="${x + 50}" y1="110" x2="${x + 50}" y2="170" stroke="#111" stroke-width="5"/>${tx(x + 58, 144, "Brücke", { size: 10, w: 800 })}
          ${kabel(`M${x + 20} 300 L${x + 20} 140 L${x + 46} 140`, C.L, 4)}${kabel(`M${x + 120} 300 L${x + 120} 230`, C.N, 4)}
          ${tx(x + 228, 192, "hier: 0 Volt", { size: 11, w: 800, a: "middle", fill: "#1f9d55" })}
          <path d="M${x + 150} 118 L${x + 150} 222 M${x + 145} 215 L${x + 150} 224 L${x + 155} 215" stroke="${C.gelb}" stroke-width="3" fill="none"/><path d="M${x + 165} 178 L${x + 165} 222 M${x + 160} 215 L${x + 165} 224 L${x + 170} 215" stroke="${C.gelb}" stroke-width="3" fill="none"/>
          ${tx(x + 220, 262, "500 V zwischen den", { size: 10.5, w: 800, a: "middle" })}${tx(x + 220, 277, "Adern und PE = genau", { size: 10.5, w: 800, a: "middle" })}${tx(x + 220, 292, "da sitzen die Fehler", { size: 10.5, w: 600, a: "middle" })}`;
      } else {
        s += `${kabel(`M${x + 20} 300 L${x + 20} 110`, C.L, 4)}<rect x="${x + 112}" y="224" width="16" height="12" fill="#fff"/>${kabel(`M${x + 120} 300 L${x + 120} 240 Q${x + 120} 230 ${x + 128} 222 Q${x + 120} 214 ${x + 120} 206 L${x + 120} 170`, C.N, 4)}
          ${tx(x + 228, 196, "500 V direkt", { size: 11, w: 800, a: "middle", fill: C.L })}${tx(x + 228, 210, "auf die Elektronik!", { size: 11, w: 800, a: "middle", fill: C.L })}
          <path d="M${x + 260} 124 l8 -10 l-4 12 l9 -6" stroke="${C.L}" stroke-width="3" fill="none"/>
          ${tx(x + 220, 262, "Elektronik kann", { size: 10.5, w: 700, a: "middle" })}${tx(x + 220, 277, "kaputtgehen – und du misst", { size: 10.5, w: 700, a: "middle" })}${tx(x + 220, 292, "die Lampe, nicht die Leitung", { size: 10.5, w: 700, a: "middle" })}`;
      }
      s += `<circle cx="${x + 20}" cy="306" r="8" fill="${C.L}" stroke="#222"/><circle cx="${x + 120}" cy="306" r="8" fill="${C.N}" stroke="#222"/>${tx(x + 70, 330, "rote / blaue Messleitung", { size: 10, a: "middle" })}`;
      return s;
    };
    return `<svg viewBox="0 0 660 360" class="fz-karte" role="img" aria-label="Warum L und N brücken" style="background:${C.wand};border-radius:10px">${DEFS}
      ${tx(12, 24, "BILD 2 – Warum brücken?", { size: 14, w: 800 })}${panel(10, false)}${panel(340, true)}</svg>`;
  };

  const BRUECKE_KARTE = () => `<div class="card" style="border:2px solid #ffd23c;background:#1d2126">
    <h3 style="font-size:20px">❓ Was heißt „L und N gebrückt“? – einfach erklärt</h3>
    <p class="st-p" style="font-size:16px"><b>„Brücken“ heißt nur: zwei Klemmen mit einem kurzen Kabel verbinden.</b> Du verbindest unten am FI alle Außenleiter (L1, L2, L3) und den N miteinander. Dann misst du mit dem METRALINE <b>von diesem Bündel zur PE-Schiene</b>.</p>
    <div style="display:grid;gap:12px">${BRUECKE_WO()}${BRUECKE_WARUM()}</div>
    <h3 style="margin-top:14px">Warum macht man das?</h3>
    <ol class="wa-ol ec-ol">
      <li><b>Wo sind Isolationsfehler?</b> Fast immer zwischen einer Ader und dem <b>Schutzleiter/der Wand</b>: Nagel oder Bohrloch in der Leitung, Feuchtigkeit in der Kellerdose, angeschmorte Klemme. Genau diese Stelle prüfst du: <b>alle Adern gegen PE</b>.</li>
      <li><b>Zwischen L und N hängen deine Geräte</b>: Lampen, LED-Trafos, Dimmer, Bewegungsmelder, Rollo-Elektronik. Misst du L gegen N, bekommen die 500 V volle Kanne ab – sie können kaputtgehen, und das Ergebnis ist sowieso falsch (du misst die Lampe, nicht die Leitung).</li>
      <li><b>Mit der Brücke</b> sind L und N gleich – zwischen ihnen liegen <b>0 Volt</b>. Die Geräte merken nichts. Die 500 V liegen nur zwischen den Adern und PE.</li>
      <li><b>Und es spart Zeit:</b> Eine Messung statt vier (L1–PE, L2–PE, L3–PE, N–PE) – und mit LS auf EIN gleich für alle Stromkreise hinter dem FI.</li>
    </ol>
    <h3>So machst du es – Schritt für Schritt</h3>
    <ol class="wa-ol ec-ol">
      <li>Strom ist <b>AUS</b> (Schritt 4), Spannungsfreiheit mit dem zweipoligen Spannungsprüfer geprüft. <b>FI auf AUS</b>, alle Sicherungen (LS) auf <b>EIN</b>.</li>
      <li><b>Brücke</b> nehmen: kurzes Kabel mit 4 Krokodilklemmen (selbst gebaut aus Litze 1,5 mm² + 4 isolierten Krokodilklemmen, oder ein Stück abisolierte Ader).</li>
      <li>Klemmen auf die <b>4 Schrauben unten am FI</b> setzen: L1, L2, L3, N (unten = Abgang zu den Sicherungen). Die Adern, die dort drin sind, bleiben drin – du klemmst nichts ab.</li>
      <li>Hast du einen <b>2-poligen FI</b> (nur L und N): nur diese zwei verbinden.</li>
      <li><b>Rote</b> Messleitung mit Krokodilklemme an die Brücke, <b>blaue</b> an die PE-Schiene, <b>grüne</b> bleibt frei.</li>
      <li>METRALINE: FUNC → <b>Isolationswiderstand</b>, <b>500 V</b>, Grenze <b>1,0 MΩ</b> → <b>START</b>. Warten, bis der Wert steht.</li>
      <li><b>Ganz wichtig: Brücke wieder abnehmen</b>, bevor du einschaltest! Sonst ist das ein Kurzschluss.</li>
    </ol>
    <div class="note warn" style="font-size:15px"><b>❓ „Und L gegen N? Da kann doch auch ein Fehler sein!“</b><br>
      Richtig gedacht – aber die Norm (DIN VDE 0100-600) verlangt die Isolationsmessung zwischen den <b>aktiven Leitern (L, N) und PE</b> und erlaubt ausdrücklich, L und N dafür zu verbinden. Eine Pflichtmessung <b>L gegen N</b> gibt es in der aktuellen Fassung nicht mehr. Warum das okay ist:
      <ol class="wa-ol" style="margin-top:6px"><li><b>Gefährlich für Menschen ist ein Fehler gegen PE</b> (Gehäuse, Wand, Rohr) – genau den misst du.</li>
      <li>Ein Fehler <b>zwischen L und N</b> ist ein <b>Kurzschluss</b> – dann löst der <b>LS</b> sofort aus. Das ist kein Stromschlag-Risiko.</li>
      <li>In einer bewohnten Wohnung hängen zwischen L und N Lampen und Geräte – die Messung zeigt dann immer einen kleinen Wert und sagt nichts über die Leitung.</li></ol>
      <b>Wann misst du L gegen N trotzdem?</b> Bei einer <b>Neuinstallation, bevor Lampen und Geräte dran sind</b> (Leitungen „nackt“): Dann kurz rot an L, blau an N, 500 V – das kostet 10 Sekunden und findet z. B. eine Ader, die beim Einputzen angenagelt wurde. In der fertigen Wohnung beim E-Check: nicht nötig.</div>
    <div class="note"><b>Ohne Brücke geht es auch</b> – dann misst du einzeln: rot an L1, blau an PE → START. Dann L2, L3 und N genauso, je gegen PE. Das sind 4 Messungen, aber auch richtig. Nur <b>nie L gegen N</b> mit 500 V, solange Geräte dran sind.</div>
    <div class="row wrap"><a class="btn ghost sm" href="${rx("Krokodilklemme isoliert")}" target="_blank" rel="noopener">🛒 Krokodilklemmen bei Rexel</a><a class="btn ghost sm" href="${yt("Isolationsmessung L und N gebrückt gegen PE warum")}" target="_blank" rel="noopener">▶️ Video: L+N gebrückt messen</a><a class="btn ghost sm" href="${yt("Isolationswiderstand messen Unterverteilung FI")}" target="_blank" rel="noopener">▶️ Video: Isolation im Verteiler</a></div>
  </div>`;

  const bild = (src, cap) => `<img class="pb-thumb" src="${I + src}.jpg" alt="" data-pb="${I + src}.jpg" data-pbt="${esc(cap || "")}" style="width:100%;height:auto;object-fit:contain;border-radius:8px;background:#fff">`;
  // ---------- Spannungsanzeige oben rechts erklärt (Schritt 9) ----------
  // Online-Anzeige METRALINE: Zahl zwischen L und PE = U L–PE · zwischen PE und N = U N–PE · unten = U L–N
  const MON = (lpe, pen, ln, o = {}) => {
    const col = (b) => (b ? C.L : "#1b2129");
    return `<svg viewBox="0 0 230 84" width="230" height="84" style="width:230px;max-width:100%;height:auto;display:block;background:#a9bfe0;border-radius:8px">
      <circle cx="22" cy="30" r="13" fill="#fff" stroke="${C.L}" stroke-width="5"/><circle cx="22" cy="30" r="4" fill="#222"/>${tx(22, 12, "L", { size: 9, a: "middle" })}
      <circle cx="115" cy="30" r="13" fill="#fff" stroke="${C.PE}" stroke-width="5"/><circle cx="115" cy="30" r="4" fill="#222"/>${tx(115, 12, "PE", { size: 9, a: "middle" })}
      <circle cx="208" cy="30" r="13" fill="#fff" stroke="${C.N}" stroke-width="5"/><circle cx="208" cy="30" r="4" fill="#222"/>${tx(208, 12, "N", { size: 9, a: "middle" })}
      ${tx(70, 37, lpe, { size: 19, w: 600, a: "middle", fill: col(o.b1) })}${tx(162, 37, pen, { size: 19, w: 600, a: "middle", fill: col(o.b2) })}
      <line x1="18" y1="64" x2="80" y2="64" stroke="#333" stroke-width="2"/><line x1="150" y1="64" x2="212" y2="64" stroke="#333" stroke-width="2"/>${tx(115, 72, ln, { size: 19, w: 600, a: "middle", fill: col(o.b3) })}
    </svg>`;
  };
  const MON_ERKL = () => `<svg viewBox="0 0 660 230" class="fz-karte" role="img" aria-label="Spannungsanzeige erklärt" style="background:${C.wand};border-radius:10px">
    ${tx(12, 22, "So liest du die 3 Zahlen oben rechts (Schuko-Adapter steckt in der Steckdose)", { size: 13.5, w: 800 })}
    <g transform="translate(150,48) scale(1.6)">
      <rect x="-8" y="-6" width="246" height="96" rx="8" fill="#a9bfe0"/>
      <circle cx="22" cy="30" r="13" fill="#fff" stroke="${C.L}" stroke-width="5"/><circle cx="115" cy="30" r="13" fill="#fff" stroke="${C.PE}" stroke-width="5"/><circle cx="208" cy="30" r="13" fill="#fff" stroke="${C.N}" stroke-width="5"/>
      ${tx(22, 10, "L", { size: 9, a: "middle" })}${tx(115, 10, "PE", { size: 9, a: "middle" })}${tx(208, 10, "N", { size: 9, a: "middle" })}
      ${tx(70, 37, "229", { size: 19, a: "middle" })}${tx(162, 37, "1", { size: 19, a: "middle" })}<line x1="18" y1="64" x2="80" y2="64" stroke="#333" stroke-width="2"/><line x1="150" y1="64" x2="212" y2="64" stroke="#333" stroke-width="2"/>${tx(115, 72, "229", { size: 19, a: "middle" })}
    </g>
    <path d="M262 102 L180 140" stroke="${C.L}" stroke-width="2.5"/>${tx(10, 150, "① zwischen L und PE:", { size: 12, w: 800, fill: C.L })}${tx(10, 166, "L gegen Schutzleiter", { size: 11, w: 500 })}${tx(10, 182, "soll ≈ 230 V", { size: 12, w: 800 })}
    <path d="M410 102 L500 140" stroke="${C.N}" stroke-width="2.5"/>${tx(480, 150, "② zwischen PE und N:", { size: 12, w: 800, fill: C.N })}${tx(480, 166, "N gegen Schutzleiter", { size: 11, w: 500 })}${tx(480, 182, "soll ≈ 0 V (bis ca. 5 V)", { size: 12, w: 800 })}
    <path d="M334 186 L334 200" stroke="#333" stroke-width="2.5"/>${tx(334, 214, "③ unten (unter der Linie von L nach N): L gegen N – soll ≈ 230 V", { size: 12, w: 800, a: "middle" })}
  </svg>`;

  const FAELLE_U = [
    ["ok", "229", "1", "229", {}, "Alles richtig angeschlossen.", "Weitermessen: Zs (START)."],
    ["dreh", "1", "229", "229", { b1: 1, b2: 1 }, "Dein <b>Schuko-Messadapter vom METRALINE steckt andersherum</b> (oder die Phase liegt einfach im anderen Loch – beides dasselbe). Bei Schuko-Steckdosen ist das <b>erlaubt – kein Fehler</b>. Jeder Schuko-Stecker passt beidseitig rein, auch deiner.", "<b>Schuko-Adapter umdrehen</b> (180°) und neu einstecken. Dann stimmt die Anzeige. An der Steckdose <b>nichts</b> ändern, nichts tauschen."],
    ["stop", "229", "229", "0", { b2: 1, b3: 1 }, "<b>N fehlt</b> (unterbrochen): lose N-Klemme in der Steckdose, Wago oder Abzweigdose. Ein Gerät würde nicht laufen – und der N-Kontakt kann Spannung haben!", "Nicht messen. Kreis aus, N vom Verteiler bis zur Steckdose verfolgen (Klemmen der Dosen davor prüfen)."],
    ["stop", "?", "?", "229", { b1: 1, b2: 1 }, "<b>PE fehlt</b> (unterbrochen): Die Werte gegen PE springen oder sind komisch (z. B. 80 V oder 0). Lebensgefährlich bei Geräten mit Metallgehäuse.", "Nicht messen. Kreis aus, Schutzleiter suchen (Klemme in der Dose, Wago, PE-Schiene). Danach RPE messen."],
    ["stop", "0", "0", "0", { b1: 1, b3: 1 }, "<b>Keine Spannung</b>: LS aus, FI gefallen – oder L unterbrochen.", "LS/FI im Verteiler ansehen. Ist er an: L unterbrochen → Klemmen bis zur Steckdose prüfen."],
    ["warn", "229", "12", "217", { b2: 1 }, "<b>N–PE deutlich über 5–10 V</b>: Der N hat einen schlechten Kontakt (warm werdende Klemme) oder eine sehr lange Leitung mit viel Last.", "Merken und nach dem Messen die N-Klemmen im Kreis nachziehen. Bei über ca. 10 V gezielt suchen."],
  ];
  const ampelU = { ok: ["✅", "#1f9d55"], dreh: ["🔄", "#2f7fe0"], warn: ["⚠️", "#e0b400"], stop: ["⛔", C.L] };

  // Schuko-Messadapter mit rotem Punkt: richtig / andersherum
  const PUNKT = () => {
    const seite = (x, ok) => {
      const lx = ok ? x + 70 : x + 130; // Stift mit rotem Punkt
      return `<rect x="${x}" y="40" width="300" height="334" rx="12" fill="#fff" stroke="${ok ? "#1f9d55" : "#2f7fe0"}" stroke-width="3"/>
        ${tx(x + 150, 66, ok ? "✅ Roter Punkt auf der Phase" : "🔄 Roter Punkt auf dem N", { size: 13.5, w: 800, a: "middle", fill: ok ? "#1f9d55" : "#2f7fe0" })}
        <circle cx="${x + 100}" cy="160" r="66" fill="#f3f3f3" stroke="#999" stroke-width="3"/>
        <rect x="${x + 92}" y="96" width="16" height="12" fill="#b9c0c8"/><rect x="${x + 92}" y="212" width="16" height="12" fill="#b9c0c8"/>${tx(x + 100, 90, "PE", { size: 10, a: "middle", fill: "#1a7a3c" })}
        <circle cx="${x + 70}" cy="160" r="9" fill="#333"/><circle cx="${x + 130}" cy="160" r="9" fill="#333"/>
        ${tx(x + 70, 190, ok ? "L" : "N", { size: 13, w: 800, a: "middle", fill: ok ? "#8b5a2b" : C.N })}${tx(x + 130, 190, ok ? "N" : "L", { size: 13, w: 800, a: "middle", fill: ok ? C.N : "#8b5a2b" })}
        <circle cx="${lx}" cy="138" r="7" fill="${C.L}" stroke="#7a1010"/>
        <path d="M${lx + 10} 134 L${x + 200} 104" stroke="${C.L}" stroke-width="2"/>${tx(x + 204, 100, "roter Punkt", { size: 11, w: 800, fill: C.L })}${tx(x + 204, 114, "= rote Leitung (L)", { size: 10, w: 500 })}
        ${tx(x + 100, 246, "Steckdose von vorne – Phase links", { size: 10, a: "middle", w: 500 })}
        <g transform="translate(${x + 35},258)">${MON(ok ? "229" : "1", ok ? "1" : "229", "229", ok ? {} : { b1: 1, b2: 1 })}</g>
        ${tx(x + 150, 362, ok ? "Anzeige stimmt → messen" : "Anzeige verdreht → Adapter umdrehen", { size: 11.5, w: 800, a: "middle", fill: ok ? "#1f9d55" : "#2f7fe0" })}`;
    };
    return `<svg viewBox="0 0 640 386" class="fz-karte" role="img" aria-label="Roter Punkt am Schuko-Adapter" style="background:${C.wand};border-radius:10px">
      ${tx(12, 24, "Der rote Punkt am Schuko-Messadapter zeigt, welcher Stift an der roten Leitung (L) hängt", { size: 13, w: 800 })}${seite(10, true)}${seite(330, false)}</svg>`;
  };
  const SPANNUNG_KARTE = () => `<div class="card" style="border:2px solid #ffd23c;background:#1d2126">
    <h3 style="font-size:20px">❓ „Erst oben rechts ablesen“ – was heißt das, und was tun, wenn es nicht stimmt?</h3>
    <p class="st-p" style="font-size:16px">Sobald der Schuko-Adapter in der Steckdose steckt, zeigt dein METRALINE <b>oben rechts dauernd 3 Spannungen</b> an – ohne dass du START drückst. Das ist dein <b>3-Sekunden-Check</b>: Ist die Steckdose überhaupt richtig angeschlossen?</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;align-items:center">
      <figure style="margin:0;background:#23272d;border-radius:10px;padding:10px"><figcaption style="font-weight:700;color:#f2c200;margin-bottom:8px">📟 Original-Anzeige (Anleitung Gossen Metrawatt)</figcaption>${bild("monitor", "Spannungsanzeige oben rechts: 228 V L–PE, 2 V N–PE, 227 V L–N")}<p class="muted"><small>228 = L gegen PE · 2 = N gegen PE · 227 (unten) = L gegen N → alles richtig.</small></p></figure>
      <div>${MON_ERKL()}</div></div>
    <h3 style="margin-top:14px">🔴 Der rote Punkt am Schuko-Messadapter</h3>
    <p class="st-p" style="font-size:16px">Am Schuko-Stecker deines METRALINE ist auf einer Seite ein <b>roter Punkt</b>. Er markiert den Stift, der mit der <b>roten Messleitung (L)</b> verbunden ist. Das Gerät erwartet dort die <b>Phase</b>. Weil man einen Schuko-Stecker in beide Richtungen einstecken kann, sitzt der Punkt mal auf der Phase, mal auf dem N – das ist <b>Zufall, kein Fehler</b>.</p>
    ${PUNKT()}
    <ol class="wa-ol ec-ol"><li>Adapter einstecken, <b>oben rechts</b> schauen.</li><li>Steht <b>links (L–PE) ca. 230 V</b> und in der Mitte (N–PE) fast 0 → roter Punkt sitzt auf der Phase → <b>START</b>.</li><li>Steht es <b>verdreht</b> (links fast 0, Mitte 230 V) → Adapter rausziehen, <b>umdrehen</b>, wieder rein. Fertig.</li>
      <li>Du musst dir nicht merken, wo in der Steckdose die Phase ist – das sagt dir die Anzeige. Einmal ausprobieren, dann weißt du auch, ob der Punkt bei deinem Adapter genau so gemeint ist (Punkt auf der Phase = links 230 V).</li></ol>
    <h3 style="margin-top:14px">Warum nicht einfach weitermessen?</h3>
    <ol class="wa-ol ec-ol"><li>Bei der Schleifenimpedanz schickt das Gerät einen kurzen Prüfstrom <b>von L über den Schutzleiter zurück</b>. Dafür muss L wirklich am roten und PE wirklich am grünen Anschluss sein.</li>
      <li>Steckt der Adapter <b>andersherum</b>, misst das Gerät am falschen Kontakt → falscher Wert oder Fehlermeldung.</li>
      <li>Fehlt der <b>PE</b> oder der <b>N</b>, ist die Steckdose <b>gefährlich</b> – dann gibt es nichts zu messen, sondern etwas zu reparieren.</li></ol>
    <h3>Die Fälle – was du siehst und was du tust</h3>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th></th><th>Anzeige oben rechts</th><th>Was ist los?</th><th>Was tun?</th></tr></thead><tbody>
      ${FAELLE_U.map(([a, l, p, n, o, was, tun]) => `<tr><td style="font-size:24px">${ampelU[a][0]}</td><td>${MON(l, p, n, o)}</td><td>${was}</td><td><b style="color:${ampelU[a][1]}">${tun}</b></td></tr>`).join("")}
      <tr><td style="font-size:24px">🚨</td><td><b style="color:${C.L}">Gerät piept Alarm („Spannung an PE“)</b></td><td>Der <b>Schutzkontakt hat Spannung</b> – die Phase ist auf den Schutzleiter geklemmt. <b>Lebensgefahr</b>: Jedes Gerät mit Metallgehäuse steht unter Strom.</td><td><b style="color:${C.L}">Sofort Adapter raus, nichts anfassen, Kreis aus. Kunde informieren, erst nach Reparatur wieder einschalten.</b></td></tr>
      <tr><td style="font-size:24px">🕵️</td><td>${MON("229", "1", "229", {})}<small class="muted">sieht perfekt aus …</small></td><td>… aber der <b>FI fliegt</b>, sobald etwas eingesteckt wird: <b>N und PE in der Dose vertauscht</b>. Das zeigt die Spannungsanzeige <b>nicht</b>!</td><td>Strom aus, Riso N gegen PE (0 Ω = vertauscht/verbunden). Siehe <a href="#fehlersuche">Fehlersuche</a>.</td></tr>
    </tbody></table></div>
    <div class="note" style="font-size:15px"><b>🔄 „Muss ich die Steckdose drehen oder L und N tauschen?“</b><br>
      <b>Nein.</b> Bei einer <b>Schuko-Steckdose</b> ist es egal, in welchem Loch L und N liegen – der Stecker passt ja auch beidseitig rein. Du drehst nur deinen <b>Messadapter</b> um – das passiert dir ständig und ist völlig normal. Profis stecken einfach um, bis oben links (L–PE) 230 V steht. An der Steckdose änderst du nur etwas, wenn <b>PE oder N fehlt</b> oder <b>L am Schutzkontakt</b> liegt.<br>
      <b>Wo L und N doch richtig liegen müssen:</b> Lichtschalter müssen immer <b>L</b> schalten (nie den N – sonst ist die Lampe auch ausgeschaltet noch unter Spannung). Herd, Durchlauferhitzer und CEE-Dosen nach Klemmenbezeichnung (L1, L2, L3, N, PE).</div>
  </div>`;

  // ---------- Schritt 0: METRALINE vorbereiten – Nummern statt Namen ----------
  const D_SAVE = (titel, zeilen, fuss, o = {}) => `<svg viewBox="0 0 300 200" width="300" height="200" class="fz-karte" role="img" style="border-radius:6px">
    <rect width="300" height="200" fill="#dfe9ef"/><rect width="300" height="24" fill="#4cb05a"/>${tx(8, 17, titel, { size: 13, w: 700, fill: "#111" })}
    ${zeilen.map(([a, b, on, rot], i) => `<rect x="6" y="${32 + i * 28}" width="288" height="24" rx="3" fill="${on ? "#ffd23c" : "#eef3f6"}"/>${tx(14, 49 + i * 28, a, { size: 13, w: 600, fill: "#222" })}${tx(286, 49 + i * 28, b, { size: 14, w: 800, fill: rot ? C.L : "#111", a: "end" })}`).join("")}
    <rect y="172" width="300" height="28" fill="#9fd3a5"/>${tx(150, 191, fuss, { size: 11.5, w: 700, a: "middle", fill: "#1b2129" })}
  </svg>`;
  const ZUORDNUNG = () => `<svg viewBox="0 0 660 330" class="fz-karte" role="img" aria-label="Messplan und METRALINE" style="background:${C.wand};border-radius:10px">
    ${tx(12, 24, "Dein METRALINE kennt keine Namen – nur Nummern. Der Messplan übersetzt sie.", { size: 13.5, w: 800 })}
    <rect x="16" y="40" width="300" height="276" rx="6" fill="#fff" stroke="#999" stroke-width="2"/>${tx(30, 62, "📋 Messplan (aus der App gedruckt)", { size: 12, w: 800 })}
    ${tx(30, 84, "Kunde Müller → C_ID 12 · Wohnung → O_ID 1", { size: 10.5, w: 700, fill: "#555" })}
    ${KREISE.map(([n, name], i) => `<rect x="26" y="${94 + i * 30}" width="280" height="26" rx="4" fill="${n === "3" ? "#fff6cc" : "#fafbfc"}" stroke="${n === "3" ? "#e0b400" : "#e4e8ee"}"/>
      <rect x="30" y="${97 + i * 30}" width="40" height="20" rx="4" fill="#1b2129"/>${tx(50, 112 + i * 30, n, { size: 12, w: 800, a: "middle", fill: "#ffd23c" })}${tx(80, 112 + i * 30, name.length > 30 ? name.slice(0, 29) + "…" : name, { size: 11, w: 600 })}`).join("")}

    <path d="M306 167 C 360 167, 380 150, 420 150" stroke="#e0b400" stroke-width="4" fill="none"/><path d="M412 143 L424 150 L412 157 Z" fill="#e0b400"/>
    ${tx(368, 140, "Bad = 3", { size: 12, w: 800, a: "middle" })}
    <g transform="translate(430,60)"><rect x="-8" y="-8" width="222" height="160" rx="12" fill="${C.geraet}"/><g transform="scale(0.69)">${D_SAVE("Speichern", [["C_ID (Kunde)", "12"], ["O_ID (Wohnung)", "1"], ["L_ID (Stromkreis)", "3", true]], "START = übernehmen")}</g></g>
    ${tx(540, 236, "Am Gerät stellst du nur die Zahl ein:", { size: 11.5, w: 700, a: "middle" })}${tx(540, 254, "L_ID 3 = Bad", { size: 14, w: 800, a: "middle" })}
    ${tx(540, 282, "Zu Hause landet der Wert", { size: 11, w: 500, a: "middle" })}${tx(540, 298, "in Zeile 3 „Bad“ im Prüfprotokoll", { size: 11, w: 700, a: "middle" })}
  </svg>`;

  const NULL_STEP = {
    t: "METRALINE vorbereiten – Nummern statt Namen",
    html: () => `
      <div class="note" style="font-size:16px;border:2px solid #3ecf7a"><b>✅ Der einfachste Weg – so machen es die meisten Elektriker:</b> Prüfprotokolle → <b>🖨 Prüfbogen vor Ort</b> ausdrucken. Der Bogen steht genau in der <b>Reihenfolge, in der du arbeitest</b> (1 Besichtigen → 2 Abstecken/Freischalten → 3 Haupterdung → 4 Stromkreise von links nach rechts → 5 FI → 6 Erproben → 7 Sonderbereiche → 8 Mängel). Werte mit dem Kuli eintragen, zu Hause in die App tippen. <b>Im METRALINE speichern ist freiwillig</b> – alles darunter brauchst du nur, wenn du das willst.</div>
      <p class="st-p" style="font-size:16px">Dein METRALINE kann <b>keine Wörter</b> speichern – kein „Wohnzimmer“, kein „Bad“, kein „Herd“. Es speichert zu jeder Messung nur <b>drei Zahlen</b>. Die App übersetzt die Zahlen später zurück in Namen. Dafür brauchst du den <b>Messplan</b>.</p>
      <div class="tbl-wrap"><table class="tbl"><tbody>
        <tr><td style="width:120px"><b style="font-size:18px">C_ID</b></td><td><b>Kunde.</b> Steht beim Kunden in der App als „⚡ Messgerät Kunde-ID“ (Kundennummer ohne die 1000: K-1012 → <b>12</b>).</td><td><b>1× pro Kunde</b> einstellen</td></tr>
        <tr><td><b style="font-size:18px">O_ID</b></td><td><b>Wohnung / Objekt.</b> Fast immer <b>1</b>. Nur bei mehreren Wohnungen desselben Kunden 2, 3 …</td><td><b>1× pro Kunde</b></td></tr>
        <tr><td><b style="font-size:18px">L_ID</b></td><td><b>Stromkreis</b> = die Nummer der Zeile im Prüfprotokoll (1 Küche, 2 Herd, 3 Bad …).</td><td><b>Bei jeder Messung</b> auf den Kreis stellen, an dem du gerade misst</td></tr>
      </tbody></table></div>
      ${ZUORDNUNG()}
      <h3 style="margin-top:14px">🏢 Im Büro (5 Minuten, vor dem Termin)</h3>
      <ol class="wa-ol ec-ol">
        <li>Kunde in der App anlegen → oben steht seine <b>Kunde-ID</b> fürs Messgerät (z. B. 12).</li>
        <li>Prüfprotokoll anlegen, unter <b>Messen – Stromkreise</b> die Kreise eintragen: Nr. 1 Küche, 2 Herd, 3 Bad … (so wie die Sicherungen im Verteiler). Kennst du sie noch nicht: vor Ort nach der Verteiler-Beschriftung eintragen, oder auf den Prüfbogen schreiben.</li>
        <li>Im Prüfprotokoll <b>📋 Messplan (für mich)</b> drücken → drucken oder auf dem iPad offen lassen. Darauf steht: Kunde-ID, und welche Nummer welcher Stromkreis ist.</li>
        <li>Am METRALINE: <b>Speicher leer?</b> Taste <b>save</b> → oben „Speicher (leer)“. Sind noch alte Messungen drin: erst in die App laden, dann löschen (save → ▶ → ▼ „alle“ → START).</li>
        <li>Uhrzeit stimmt? (siehe <a href="#anleitung">Anleitung Messgerät → 1 · Uhrzeit</a>)</li></ol>
      <h3>📟 So speicherst du eine Messung – jedes Mal gleich</h3>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">
        <figure style="margin:0"><figcaption><b>① Messen, dann save</b></figcaption>${D_SAVE("Speichern", [["Record:", "5", false, true], ["C_ID", "12"], ["O_ID", "1"], ["L_ID", "2"]], "Record rot = noch nicht gespeichert")}</figure>
        <figure style="margin:0"><figcaption><b>② ◀ drücken, L_ID einstellen</b></figcaption>${D_SAVE("IDs ändern", [["C_ID", "12"], ["O_ID", "1"], ["L_ID", "3", true], ["", "▲▼ Zeile · ◀▶ Zahl"]], "START = Nummern übernehmen")}</figure>
        <figure style="margin:0"><figcaption><b>③ Noch einmal START</b></figcaption>${D_SAVE("Speichern", [["Record:", "5"], ["C_ID", "12"], ["O_ID", "1"], ["L_ID", "3"]], "Record schwarz = GESPEICHERT ✓")}</figure>
      </div>
      <p class="muted"><small>Displays nachgezeichnet (vereinfacht) – die Abläufe stehen ausführlich in <a href="#anleitung">Anleitung Messgerät → 2 · Kunde & Nummern</a>.</small></p>
      <ol class="wa-ol ec-ol">
        <li>Messung machen, Wert steht im Display.</li>
        <li>Taste <b>save</b> → oben steht eine Nummer in <b>Rot</b> („Record: 5“) = wird gleich gespeichert.</li>
        <li><b>◀</b> drücken → Nummern ändern. Mit <b>▲▼</b> die Zeile <b>L_ID</b> wählen, mit <b>◀▶</b> die Zahl des Stromkreises einstellen (aus dem Messplan). Beim allerersten Speichern beim Kunden auch <b>C_ID</b> und <b>O_ID</b> einstellen – danach bleiben sie stehen.</li>
        <li><b>START</b> → Nummern übernommen.</li>
        <li><b>Noch einmal START</b> → „Record“ wird <b>schwarz</b> = gespeichert. <b>Ohne das zweite START ist nichts gespeichert!</b></li>
        <li>Nächster Stromkreis: messen → save → ◀ → nur L_ID ändern → START → START.</li></ol>
      <h3>📌 Was speichere ich – und was nicht?</h3>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Messung</th><th>Speichern?</th><th>L_ID</th></tr></thead><tbody>
        <tr><td>Haupterdung (Keller ↔ UV)</td><td>Nein – auf den Prüfbogen schreiben, von Hand ins Feld „RPE Haupterdung“</td><td>–</td></tr>
        <tr><td>Schutzleiter RPE (Schritt 6)</td><td>Ja – je Kreis <b>nur den höchsten</b> Wert</td><td>Nr. des Kreises</td></tr>
        <tr><td>Isolation Riso (Schritt 7)</td><td>Ja. Bei der Gesamtmessung einmal mit L_ID 1 – in der App dann in alle Zeilen übertragen</td><td>1 (bzw. Kreis-Nr.)</td></tr>
        <tr><td>Spannung oben rechts</td><td>Nein – das ist nur eine Live-Anzeige</td><td>–</td></tr>
        <tr><td>Schleifenimpedanz Zs (Schritt 9)</td><td>Ja – an der entferntesten Steckdose je Kreis</td><td>Nr. des Kreises</td></tr>
        <tr><td>FI-Test Auto (Schritt 10)</td><td>Ja – einmal je FI. In der App ta/UB in alle Zeilen hinter diesem FI übertragen</td><td>Nr. des Kreises, an dem du gemessen hast</td></tr>
        <tr><td>Drehfeld (Schritt 11)</td><td>Nein – nur ansehen, bei Erproben abhaken</td><td>–</td></tr></tbody></table></div>
      <div class="note"><b>💡 Profi-Trick, damit du nie die falsche Nummer erwischst:</b> Geh in jeder Runde <b>Raum für Raum = Stromkreis für Stromkreis</b>. Bevor du den ersten Wert in einem neuen Kreis speicherst, schau auf den Messplan und stelle L_ID um. Auf dem Messplan hinter der Nummer einen Haken machen, wenn gespeichert.</div>
      <div class="note warn"><b>Plan B – ganz ohne Speichern:</b> Du darfst die Werte auch einfach <b>auf den Prüfbogen schreiben</b> und zu Hause von Hand ins Prüfprotokoll tippen. Das ist genauso gültig. Am Anfang ruhig <b>beides</b>: speichern <b>und</b> aufschreiben – dann fehlt nichts, wenn du ein START vergisst.</div>
      <h3>🏠 Zu Hause: Werte laden</h3>
      <ol class="wa-ol ec-ol"><li>METRALINE per USB an den Mac, einschalten.</li><li>App → Prüfprotokolle → dein Protokoll → <b>⚡ Vom METRALINE laden</b>.</li>
        <li>Die App zeigt die Messungen nach <b>L_ID</b> sortiert mit dem Namen aus deinem Protokoll („3 Bad“). Prüfen, Häkchen lassen → <b>Übernehmen</b>.</li>
        <li>Werte landen in der Zeile mit derselben Nummer. Gesamtwerte (Riso, FI) in die anderen Zeilen übertragen.</li>
        <li>Erst danach am Gerät den Speicher leeren.</li></ol>`,
  };

  const GESAMT = S.reduce((a, s) => a + parseInt(s.zeit), 0);

  function schritt0() {
    return `<div class="card ec-step"><div class="row" style="gap:16px;align-items:center;flex-wrap:wrap"><div class="ec-nr">0</div><div style="flex:1;min-width:220px"><h2 style="margin:0">${esc(NULL_STEP.t)}</h2><p class="muted" style="margin:4px 0 0">Vor dem ersten Schritt · einmal pro Kunde, ca. 5 min</p></div></div>
      ${NULL_STEP.html()}
      <div class="row" style="justify-content:flex-end;margin-top:14px"><a class="btn volt" href="#echeck/1">Weiter: Schritt 1 ›</a></div></div>`;
  }
  function schritt(i) {
    const s = S[i]; const n = i + 1;
    const dispHtml = s.disp ? (s.disp.svg ? s.disp.svg() : `<div style="display:grid;gap:8px;grid-template-columns:${s.disp.img2 ? "1fr 1fr" : "1fr"}">${bild(s.disp.img, s.disp.cap)}${s.disp.img2 ? bild(s.disp.img2, "Hilfebild am Gerät (Taste ?)") : ""}</div>`) : "";
    return `<div class="card ec-step">
      <div class="row" style="gap:16px;align-items:center;flex-wrap:wrap"><div class="ec-nr">${n}</div><div style="flex:1;min-width:220px"><h2 style="margin:0">${esc(s.t)}</h2><p class="muted" style="margin:4px 0 0">Schritt ${n} von ${S.length} · ca. ${esc(s.zeit)}</p></div></div>
      <div class="ec-grid">
        <figure><figcaption>🧑‍🔧 Wo du hinmisst</figcaption>${SZENE[s.sz]()}</figure>
        ${s.disp ? `<figure><figcaption>📟 So sieht dein METRALINE aus</figcaption>${dispHtml}<p class="muted"><small>${s.disp.cap}</small></p>
          ${s.einst ? `<table class="tbl" style="margin-top:6px"><tbody>${s.einst.map(([a, b]) => `<tr><td><b>${a}</b></td><td>${b}</td></tr>`).join("")}</tbody></table>` : ""}</figure>` : ""}
        ${s.proto ? `<figure><figcaption>📋 Das trägst du ins Prüfprotokoll ein</figcaption>${s.proto()}</figure>` : ""}
      </div>
      ${s.bruecke ? BRUECKE_KARTE() : ""}
      ${s.spannung ? SPANNUNG_KARTE() : ""}
      <h3>So geht's</h3><ol class="wa-ol ec-ol">${s.tun.map((x) => `<li>${x}</li>`).join("")}</ol>
      ${s.liste ? `<div class="ec-ab">${AB.map(([h, t]) => `<div><h4>☐ ${h}</h4><p>${t}</p></div>`).join("")}</div>` : ""}
      ${s.gut ? `<div class="note"><b>✅ In Ordnung, wenn:</b> ${s.gut}</div>` : ""}
      <div class="note warn"><b>📋 Ins Protokoll:</b> ${s.eintragen}</div>
      ${s.vid ? `<div class="row wrap">${s.vid.map((q) => `<a class="btn ghost sm" href="${yt(q)}" target="_blank" rel="noopener">▶️ ${esc(q)}</a>`).join("")}</div>` : ""}
      <div class="row" style="justify-content:space-between;margin-top:14px"><a class="btn ghost" href="#echeck/${i}">‹ Schritt ${i}</a>${i < S.length - 1 ? `<a class="btn volt" href="#echeck/${i + 2}">Weiter: Schritt ${i + 2} ›</a>` : `<a class="btn volt" href="#pruefung">📋 Zu den Prüfprotokollen</a>`}</div>
    </div>`;
  }

  function render(el) {
    const teil = (location.hash.split("/")[1] || "").trim();
    const faelleAn = teil === "faelle";
    const nullAn = teil === "0";
    const akt = teil === "alle" || faelleAn ? -1 : Math.min(Math.max((parseInt(teil) || 1) - 1, 0), S.length - 1);
    el.innerHTML = `<style>
      .ec-nr{width:84px;height:84px;border-radius:50%;background:#ffd23c;color:#1a1400;font-size:48px;font-weight:900;display:grid;place-items:center;flex:none;box-shadow:0 0 0 4px rgba(255,210,60,.25)}
      .ec-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px;margin:14px 0}
      .ec-grid figure{margin:0;background:#23272d;border-radius:10px;padding:10px} .ec-grid figcaption{font-weight:700;margin-bottom:8px;color:#f2c200}
      .ec-ol li{font-size:15.5px;line-height:1.5}
      .ec-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px} .ec-tabs a{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:20px;text-decoration:none;background:#2a2f36;color:#fff;border:2px solid #3a3f45}
      .ec-tabs a.on{background:#ffd23c;color:#1a1400;border-color:#ffd23c} .ec-tabs a.alle{width:auto;padding:0 14px;border-radius:23px;font-size:14px}
      .ec-ab{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin:10px 0} .ec-ab>div{background:#23272d;border-radius:10px;padding:10px 12px} .ec-ab h4{margin:0 0 6px;color:#f2c200} .ec-ab p{margin:0;line-height:1.45}
    </style>
    <header class="vh"><div><h2>✅ E-Check Schritt für Schritt</h2><p class="muted">Am Beispiel einer <b>ganz normalen 3-Zimmer-Wohnung</b>: Unterverteiler im Flur mit <b>7 Stromkreisen</b> (LS + FI), Kellerabteil mit Steckdosen und Waschmaschine. Du gehst genau dein <b>Prüfprotokoll</b> von oben nach unten durch – ca. <b>${Math.round(GESAMT / 60 * 10) / 10} Stunden</b> beim ersten Mal.</p></div>
      <div class="row wrap"><a class="btn volt" href="#echeck/faelle">🧩 Andere Fälle (Altbau, Erweiterung …)</a><a class="btn ghost" href="#anleitung">📖 Anleitung Messgerät</a><a class="btn ghost" href="#pruefung">📋 Prüfprotokolle</a><a class="btn ghost" href="#elheizung/echeck">🔥 Heizung & Klima prüfen</a></div></header>

    <div class="card wa-not"><h3>⚡ Die Reihenfolge, die Zeit spart</h3><p style="margin:0 0 6px">Nicht jede Steckdose komplett durchmessen, sondern <b>nach Messart</b> in Runden:</p>
      <ol class="wa-ol"><li><b>Ohne Strom</b> (Schritt 4–7): Haupterdung → Schutzleiter an allen Steckdosen → Isolation einmal am FI.</li><li><b>Einschalten</b> (Schritt 8).</li><li><b>Mit Strom</b> (Schritt 9–11): an allen Steckdosen Spannung + Zs → FI einmal → Funktion.</li></ol>
      <p class="muted" style="margin:6px 0 0"><small>Die Trommel brauchst du nur <b>einmal</b> (Keller ↔ UV). Danach misst du alles gegen die PE-Schiene der UV – kurze Leitung, viel schneller. Brücken im Verteiler bleiben drin, du klemmst im Verteiler nichts ab.</small></p></div>

    <div class="ec-tabs"><a href="#echeck/0" class="${nullAn ? "on" : ""}" title="METRALINE vorbereiten">0</a>${S.map((s, i) => `<a href="#echeck/${i + 1}" class="${i === akt && !nullAn ? "on" : ""}" title="${esc(s.t)}">${i + 1}</a>`).join("")}<a href="#echeck/alle" class="alle ${teil === "alle" ? "on" : ""}">Alle auf einer Seite</a><a href="#echeck/faelle" class="alle ${faelleAn ? "on" : ""}">🧩 Andere Fälle</a></div>
    ${faelleAn ? faelle() : nullAn ? schritt0() : akt < 0 ? schritt0() + S.map((_, i) => schritt(i)).join("") : schritt(akt)}
    <p class="muted"><small>Displaybilder: Original aus der Kurzbedienungsanleitung METRALINE MF (Gossen Metrawatt, 3-447-225-01, 1/5.24); Riso-Display nachgezeichnet. Werte im Protokoll = Beispiel. Grenzwerte nach DIN VDE 0100-600 / 0105-100 – im Zweifel gilt die Norm.</small></p>`;
    if (teil) window.scrollTo({ top: 0 });
  }

  A.register("echeck", { render });
})();

// ---- views-fehlersuche.js
// Wissen: „FI fliegt – Fehlersuche“ (#fehlersuche) – wie ein Profi schnell findet, warum der FI auslöst bzw. wo der
// Isolationsfehler sitzt: Fragen, Entscheidungsbaum, fester Ablauf (große Schritte), Halbierungsmethode, N-Fehler bei neuer UV,
// Leckstromzange, Top-Fehler „kann doch nicht sein“. Messungen mit METRALINE MF (siehe #anleitung, #echeck).
(function () {
  const A = window.App; const { esc } = A;
  const yt = (q) => "https://www.youtube.com/results?search_query=" + encodeURIComponent(q);
  const rx = (q) => "https://www.rexel.de/search?text=" + encodeURIComponent(q);
  const C = { L: "#e5484d", N: "#2f7fe0", PE: "#22a559", gelb: "#f2c200", ink: "#1b2129", wand: "#efe9df" };
  const tx = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 11}" font-weight="${o.w || 600}" fill="${o.fill || C.ink}" text-anchor="${o.a || "start"}">${s}</text>`;
  const box = (x, y, w, h, fill, stroke, zeilen, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="2"/>${zeilen.map((z, i) => tx(x + w / 2, y + 18 + i * 14 - (zeilen.length - 1) * 7 + h / 2 - 14, z, { size: o.size || 11, w: i === 0 ? 800 : 500, a: "middle", fill: o.fill })).join("")}`;
  const pfeil = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#555" stroke-width="2" marker-end="url(#pf)"/>`;
  const DEFS = `<defs><marker id="pf" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#555"/></marker><pattern id="gg2" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${C.PE}"/><rect width="5" height="10" fill="#e8d21d"/></pattern></defs>`;

  // ---------- Bild: Wann fliegt der FI? → Ursache ----------
  const BAUM = () => {
    const fall = [
      ["sofort beim Einschalten", "auch ohne Geräte", "Isolationsfehler L–PE", "oder N–PE-Schluss", "#fde3e1"],
      ["bei JEDEM Gerät,", "egal in welchem Raum", "N berührt PE irgendwo", "oder N am falschen FI", "#fde3e1"],
      ["nur bei einem", "bestimmten Gerät", "Gerät defekt", "(Heizstab, Pumpe, Kabel)", "#fff3cd"],
      ["ab und zu, nach Regen", "oder morgens", "Feuchtigkeit: außen,", "Keller, Bad", "#e3f0ff"],
      ["nachts / unregelmäßig", "ohne dass jemand da ist", "Kühltruhe-Abtauung, Uhr,", "Heizung, Pumpe", "#e3f0ff"],
      ["bei Gewitter oder wenn", "große Geräte schalten", "Überspannung / zu viel", "Ableitstrom auf 1 FI", "#e8f7ee"],
    ];
    const w = 150, gap = 12, x0 = 10;
    return `<svg viewBox="0 0 ${x0 * 2 + fall.length * (w + gap) - gap} 300" class="fz-karte" role="img" aria-label="Wann fliegt der FI" style="background:${C.wand};border-radius:10px">${DEFS}
      ${box(380, 12, 300, 46, "#ffd23c", "#a07c00", ["Der FI fliegt – WANN genau?", "Das ist die wichtigste Frage an den Kunden"], { size: 12 })}
      ${fall.map((f, i) => { const x = x0 + i * (w + gap); return `${pfeil(530, 58, x + w / 2, 92)}${box(x, 94, w, 62, "#fff", "#777", [f[0], f[1]], { size: 11 })}${pfeil(x + w / 2, 156, x + w / 2, 186)}${box(x, 188, w, 66, f[4], "#555", ["→ " + f[2], f[3]], { size: 11 })}`; }).join("")}
      ${tx(10, 288, "Wer die Frage „wann?“ sauber klärt, weiß oft schon, wo er suchen muss – bevor er einen Schraubenzieher anfasst.", { size: 12, w: 700 })}
    </svg>`;
  };

  // ---------- Bild: Halbierungsmethode ----------
  const HALB = () => {
    const dx = 95, y = 120;
    const dosen = ["Verteiler", "Dose 1", "Dose 2", "Dose 3", "Dose 4", "Dose 5", "Dose 6"];
    return `<svg viewBox="0 0 700 302" class="fz-karte" role="img" aria-label="Halbierungsmethode" style="background:${C.wand};border-radius:10px">${DEFS}
      ${tx(10, 22, "Halbierungsmethode: in der Mitte auftrennen, beide Hälften messen,", { size: 12.5, w: 800 })}${tx(10, 40, "die schlechte Hälfte wieder halbieren", { size: 12.5, w: 800 })}
      <line x1="40" y1="${y}" x2="${40 + 6 * dx}" y2="${y}" stroke="#444" stroke-width="5"/>
      ${dosen.map((d, i) => `<rect x="${40 + i * dx - 18}" y="${y - 18}" width="36" height="36" rx="${i ? 18 : 4}" fill="${i === 3 ? "#ffd23c" : "#fff"}" stroke="#444" stroke-width="2"/>${tx(40 + i * dx, y + 36, d, { size: 10.5, a: "middle" })}`).join("")}
      <path d="M${40 + 5 * dx - 30} ${y - 14} l10 -18 l8 12 l10 -16" stroke="${C.L}" stroke-width="3" fill="none"/>${tx(40 + 5 * dx - 14, y - 40, "Fehler (Nagel)", { size: 10, a: "middle", fill: C.L })}
      ${tx(40 + 3 * dx, y - 26, "① hier auf", { size: 11, w: 800, a: "middle" })}
      <rect x="40" y="186" width="${3 * dx}" height="26" rx="5" fill="#e8f7ee" stroke="#1f9d55"/>${tx(40 + 1.5 * dx, 204, "② Riso vorne: >999 MΩ ✓ – sauber", { size: 11, a: "middle", w: 700, fill: "#1f9d55" })}
      <rect x="${40 + 3 * dx}" y="186" width="${3 * dx}" height="26" rx="5" fill="#fde3e1" stroke="${C.L}"/>${tx(40 + 4.5 * dx, 204, "② Riso hinten: 0,2 MΩ ✕ – hier ist er", { size: 11, a: "middle", w: 700, fill: C.L })}
      <rect x="${40 + 4 * dx}" y="222" width="${2 * dx}" height="24" rx="5" fill="#fff6cc" stroke="#e0b400"/>${tx(40 + 5 * dx, 239, "③ Dose 5 auf → Rest messen", { size: 11, a: "middle", w: 700 })}
      ${tx(10, 274, "6 Dosen = höchstens 3 Mal auftrennen statt 6 Mal.", { size: 11.5, w: 700 })}${tx(10, 292, "Tipp: Zuerst die Dosen öffnen, an denen zuletzt gearbeitet oder gebohrt wurde.", { size: 11.5, w: 600 })}
    </svg>`;
  };

  // ---------- Bild: N am falschen FI (häufigster Fehler bei neuer UV) ----------
  const NFALSCH = () => `<svg viewBox="0 0 700 352" class="fz-karte" role="img" aria-label="N am falschen FI" style="background:${C.wand};border-radius:10px">${DEFS}
    ${tx(10, 22, "Häufigster Fehler beim neuen Verteiler: N eines Kreises auf der N-Schiene des ANDEREN FI", { size: 12, w: 800 })}
    ${[[40, "FI 1", "Kreise 1–3"], [370, "FI 2", "Kreise 4–6"]].map(([x, t, k]) => `<rect x="${x}" y="40" width="290" height="190" rx="8" fill="#fff" stroke="#777" stroke-width="2"/>
      <rect x="${x + 12}" y="52" width="48" height="56" rx="4" fill="#eee" stroke="#444"/>${tx(x + 36, 84, t, { size: 12, w: 800, a: "middle" })}${tx(x + 160, 70, k, { size: 11, a: "middle" })}
      ${[0, 1, 2].map((i) => `<rect x="${x + 80 + i * 60}" y="80" width="26" height="40" rx="3" fill="#fff" stroke="#444"/>`).join("")}
      <rect x="${x + 12}" y="160" width="266" height="10" rx="2" fill="${C.N}"/>${tx(x + 14, 154, "N-Schiene " + t, { size: 10, fill: C.N })}`).join("")}
    <path d="M556 120 L556 250 L210 250 L210 170" stroke="${C.N}" stroke-width="4" fill="none" stroke-dasharray="7 5"/>
    <path d="M556 120 L556 60" stroke="${C.L}" stroke-width="4"/>${tx(566, 64, "L Kreis 6", { size: 10, fill: C.L })}
    ${tx(350, 272, "N von Kreis 6 sitzt bei FI 1 → beide FI sehen einen „Fehlerstrom“", { size: 11.5, w: 700, a: "middle", fill: C.L })}${tx(350, 288, "→ einer fliegt, sobald Kreis 6 Strom zieht", { size: 11.5, w: 700, a: "middle", fill: C.L })}
    ${tx(350, 318, "Profi-Test vorher (Strom aus): Durchgang N-Schiene FI 1 ↔ N-Schiene FI 2", { size: 11.5, w: 800, a: "middle", fill: "#1f9d55" })}${tx(350, 336, "muss OFFEN sein (kein Wert)", { size: 11.5, w: 800, a: "middle", fill: "#1f9d55" })}
  </svg>`;

  // ---------- Leckstromzange ----------
  const ZANGE = () => `<svg viewBox="0 0 700 262" class="fz-karte" role="img" aria-label="Leckstromzange" style="background:${C.wand};border-radius:10px">${DEFS}
    ${tx(10, 22, "Leckstromzange um L UND N zusammen (nicht um PE): zeigt, wie viel Strom „verloren“ geht", { size: 12, w: 800 })}
    <line x1="40" y1="110" x2="660" y2="110" stroke="#8b5a2b" stroke-width="6"/><line x1="40" y1="130" x2="660" y2="130" stroke="${C.N}" stroke-width="6"/><line x1="40" y1="170" x2="660" y2="170" stroke="url(#gg2)" stroke-width="7"/>
    ${tx(664, 114, "L", { size: 12, w: 800 })}${tx(664, 134, "N", { size: 12, w: 800, fill: C.N })}${tx(664, 174, "PE", { size: 11, w: 800, fill: "#1a7a3c" })}
    <ellipse cx="240" cy="120" rx="34" ry="40" fill="none" stroke="#f2c200" stroke-width="10"/><rect x="214" y="40" width="52" height="40" rx="6" fill="#333"/>${tx(240, 66, "3,8 mA", { size: 12, w: 800, a: "middle", fill: "#7CFC00" })}
    ${tx(240, 210, "Stromkreis im Betrieb: 3,8 mA Ableitstrom", { size: 11, a: "middle", w: 700 })}
    <ellipse cx="500" cy="170" rx="24" ry="24" fill="none" stroke="#f2c200" stroke-width="8"/>${tx(500, 210, "oder nur um PE: was fließt über den Schutzleiter?", { size: 11, a: "middle", w: 700 })}
    ${tx(10, 234, "Ohne abzuschalten, im laufenden Betrieb, an jedem LS-Abgang nacheinander.", { size: 11, w: 600 })}${tx(10, 252, "Faustregel: Summe je FI unter ca. 9 mA (= 30 % von 30 mA).", { size: 11, w: 700 })}
  </svg>`;

  // ---------- Der feste Ablauf ----------
  const SCHRITTE = [
    { t: "Fragen statt suchen", zeit: "5 min", html: `<ul class="wa-ul">
      <li><b>Wann</b> fliegt er? Sofort beim Einschalten, bei einem Gerät, bei jedem Gerät, nachts, nach Regen, bei Gewitter? (Bild oben)</li>
      <li><b>Seit wann?</b> Was wurde <b>zuletzt geändert</b>: neue Lampe, Bild aufgehängt, Bad gefliest, neues Gerät, Handwerker da gewesen?</li>
      <li><b>Fliegt der FI oder ein LS?</b> FI = Fehlerstrom (Strom geht „verloren“, meist über PE). LS = Überlast oder Kurzschluss. Das sind zwei völlig verschiedene Suchen.</li>
      <li>Sofort wieder einschaltbar oder erst nach Minuten? Sofort nicht = fester Fehler (leichter zu finden). Später wieder = Feuchte oder Gerät, das abkühlt.</li></ul>` },
    { t: "Alle Geräte raus – liegt es am Gerät?", zeit: "5–10 min", html: `<ol class="wa-ol"><li>Alle Stecker ziehen (Waschmaschine, Kühlschrank, Herd am Herdschalter aus, Steckdosenleisten).</li>
      <li>FI einschalten. <b>Hält er jetzt?</b> → Es liegt mit hoher Wahrscheinlichkeit an einem <b>Gerät</b>. Geräte einzeln einstecken und einschalten, bis er fliegt. Fertig – das Gerät ist schuld (Heizstab, Pumpe, Netzteil, Kabel).</li>
      <li><b>Fliegt er trotzdem?</b> → Fehler in der <b>festen Installation</b>. Weiter mit Schritt 3.</li></ol>` },
    { t: "Welcher Stromkreis? – LS einzeln", zeit: "5 min", html: `<ol class="wa-ol"><li>Alle LS hinter dem FI aus. FI ein.</li>
      <li>LS <b>einen nach dem anderen</b> einschalten (jeweils kurz warten, Licht/Verbraucher in dem Kreis an).</li>
      <li>Fliegt der FI bei <b>einem bestimmten LS</b> → dieser Kreis hat einen <b>L–PE-Fehler</b> (oder ein festes Gerät darin). → Schritt 4.</li>
      <li>Fliegt er bei <b>jedem</b> Kreis, sobald dort Strom fließt → ganz typisch: <b>N berührt PE</b> irgendwo oder <b>N sitzt am falschen FI</b>. Der Fehler muss <b>nicht</b> in dem Kreis sein, den du gerade einschaltest – LS schalten nur L, der N ist immer verbunden! → Schritt 5.</li>
      <li>Fliegt er schon, wenn <b>alle LS aus</b> sind → Fehler zwischen FI und LS (Verteiler selbst) oder am N/PE im Verteiler. Verteiler genau ansehen.</li></ol>` },
    { t: "Kreis gefunden: mit Riso den Fehler eingrenzen", zeit: "10–30 min", html: `<ol class="wa-ol"><li>Freischalten, sichern, spannungsfrei prüfen. Alle Geräte und Lampen in diesem Kreis ab (siehe E-Check Schritt 3).</li>
      <li>METRALINE <b>Isolationswiderstand, 500 V</b>. Getrennt messen, damit du weißt, <b>welche Ader</b>: rot an <b>L</b> → blau PE. Dann rot an <b>N</b> (N dieses Kreises von der N-Schiene <b>abklemmen</b>!) → blau PE.</li>
      <li><b>L–PE schlecht</b> → beschädigte Leitung, Nagel/Schraube, verschmorte Klemme, feuchte Dose, gequetschte Ader.</li>
      <li><b>N–PE schlecht</b> (oft 0 Ω) → N und PE vertauscht/verbunden: Lampe, Steckdose, alte Nullungsbrücke, falsch belegte Abzweigdose.</li>
      <li>Jetzt <b>halbieren</b> (Bild unten): in der Mitte des Kreises eine Dose öffnen, Verbindung auftrennen, beide Seiten messen. Die schlechte Seite wieder halbieren – bis zur Dose oder zum Leitungsstück.</li>
      <li>Zwischen zwei Dosen in der Wand? Leitung mit dem <b>PeakTech-Leitungssucher</b> verfolgen und auf Bohrlöcher, Bilderhaken, Gardinenleisten, Fliesenbohrungen achten.</li></ol>` },
    { t: "N-Fehler finden (fliegt bei jedem Kreis)", zeit: "15–30 min", html: `<ol class="wa-ol"><li>Freischalten. <b>Alle N der Kreise</b> an der N-Schiene des FI lösen (Foto vorher – Reihenfolge merken!).</li>
      <li>Jeden N einzeln mit <b>Riso (oder Durchgang R Low)</b> gegen PE messen. Der N, der <b>0 Ω / sehr klein</b> zeigt, hat Verbindung zu PE → in diesem Kreis halbieren (Schritt 4).</li>
      <li>Zusätzlich jeden N gegen die <b>anderen N</b> messen (Durchgang). Sind zwei N miteinander verbunden, obwohl sie zu verschiedenen Kreisen gehören → <b>N-Brücke</b> in einer Abzweigdose (Altbau-Klassiker) oder Wechselschaltung/Treppenlicht mit N aus einem anderen Kreis.</li>
      <li>Bei zwei FI: jeder N muss auf der Schiene des FI liegen, an dem <b>sein</b> L hängt. Kontrolle: L und N kommen im selben Kabel aus der Wand – Kabel verfolgen, nicht raten.</li>
      <li>Alles wieder fest anklemmen, Riso der FI-Gruppe zur Kontrolle.</li></ol>` },
    { t: "Nichts Festes gefunden? Leckstrom messen", zeit: "15 min", html: `<ol class="wa-ol"><li>Alles eingeschaltet, Geräte dran, ganz normaler Betrieb.</li>
      <li><b>Leckstromzange</b> um <b>L und N</b> eines LS-Abgangs (nicht um PE) – Wert notieren. Jeden Kreis nacheinander. (Bild unten)</li>
      <li>Ein Kreis mit z. B. 8 mA → dort hängt ein Gerät mit hohem Ableitstrom (Waschmaschine, Herd, PC, viele LED-Treiber).</li>
      <li>Alle Kreise zusammen über ca. <b>9 mA</b> je FI → der FI ist „vorbelastet“ und fliegt schon bei kleinen Spitzen. Abhilfe: Kreise auf <b>mehr FI aufteilen</b> oder FI/LS-Kombi je Kreis.</li>
      <li>Gegenprobe mit dem METRALINE: <b>RCD → Mode Ramp</b> (Auslösestrom) mit allen Geräten an und mit allen Geräten aus. Löst er mit Geräten schon bei z. B. 12 mA statt 25 mA aus, fehlen dir 13 mA durch Ableitströme.</li></ol>` },
    { t: "Sporadisch? Den Fehler „fangen“", zeit: "über Tage", html: `<ul class="wa-ul"><li>Kunde soll aufschreiben: <b>Datum, Uhrzeit, Wetter, was lief gerade</b> (Waschmaschine, Herd, Licht außen).</li>
      <li>Nach Regen → Außensteckdose, Außenleuchte, Gartenpumpe, Kellerdose, Leitung in der Außenwand. Diese Kreise einzeln mit Riso messen – am besten <b>nach</b> Regen.</li>
      <li>Nachts → Kühltruhe (Abtauheizung), Zeitschaltuhr, Heizungspumpe, Boiler mit Nachtstrom.</li>
      <li>Verdächtigen Kreis vorübergehend auf einen <b>eigenen FI/LS</b> legen (z. B. FI/LS-Kombi) – fliegt dann nur noch der, hast du den Kreis.</li>
      <li>Gewitter/Schalthandlungen → Überspannungsschutz prüfen; bei vielen Geräten FI Typ „kurzzeitverzögert / superresistent“ (KV, SI) – nicht für Bad/außen ohne Prüfung der Vorgaben.</li></ul>` },
    { t: "Reparieren, messen, aufschreiben", zeit: "", html: `<ul class="wa-ul"><li>Fehler beheben (Klemme neu, Leitungsstück tauschen, N/PE richtig, Gerät aussortieren).</li>
      <li><b>Kontrollmessung</b>: Riso des Kreises, Zs, FI-Test (Auto).</li>
      <li>Kunde informieren: Was war es, was wurde gemacht. Foto vom Fehler (verschmorte Klemme, Nagel) – das erklärt die Rechnung.</li>
      <li>In der Rechnung: Fehlersuche nach Zeit (<b>+ Tätigkeiten & Stunden</b>). Vorher sagen: „Fehlersuche wird nach Aufwand berechnet.“</li></ul>` },
  ];

  // ---------- Top-Fehler ----------
  const TOP = [
    ["🔀", "N auf der Schiene des falschen FI", "Neuer Verteiler mit 2 FI: Ein N landet auf der anderen N-Schiene. FI fliegt, sobald der Kreis Strom zieht.", "Vor dem Einschalten: Durchgang N-Schiene FI 1 ↔ N-Schiene FI 2 muss offen sein."],
    ["🔗", "N-Brücke zwischen zwei Kreisen", "Altbau: Zwei Kreise teilen sich in einer Abzweigdose einen N. Ging ohne FI jahrelang gut – mit neuem FI nicht mehr.", "N einzeln lösen und gegeneinander auf Durchgang messen."],
    ["💡", "Wechsel-/Treppenlicht mit N aus anderem Kreis", "Licht geht, aber der N kommt aus einem Steckdosenkreis (anderer FI).", "Beim Einschalten des Lichts fliegt der „falsche“ FI."],
    ["🛁", "Lampe: N und PE vertauscht", "Badlampe, Spiegelleuchte, Außenleuchte – N auf die PE-Klemme gelegt. Licht geht, FI fliegt.", "Riso N–PE in diesem Kreis = 0 Ω."],
    ["🔌", "Alte „Nullung“ in der Steckdose", "Brücke von N zum Schutzkontakt aus der 2-Draht-Zeit ist noch drin, obwohl jetzt ein PE da ist.", "Steckdosen im Altbau öffnen, Brücke entfernen, PE anschließen."],
    ["🔩", "Nagel, Dübel, Schraube in der Leitung", "Bild aufgehängt, Gardinenleiste, Küchenschrank, Fliesenbohrung. Oft L–PE-Schluss, manchmal erst bei Feuchte.", "Kunde fragen „wo wurde zuletzt gebohrt?“ – dort zuerst öffnen."],
    ["🗜", "Gequetschte Ader", "Unter der Krallenschraube, dem Schalter-Tragring oder der Abdeckung eingeklemmt – Isolierung durchgedrückt.", "Frisch montierte Schalter/Steckdosen zuerst prüfen."],
    ["💧", "Feuchtigkeit", "Außensteckdose ohne Dichtung, Außenleuchte, Kellerdose, Bad-Lüfter, Dose unter der Spüle.", "Fliegt nach Regen oder morgens; Riso schwankt."],
    ["🔥", "Heizstab in Gerät", "Waschmaschine, Spülmaschine, Boiler, Herd/Backofen, Wasserkocher – Heizstab undicht oder feucht.", "Hält ohne Geräte → Gerät einzeln dazu."],
    ["🧊", "Kühltruhe / Kühlschrank", "Abtauheizung oder Kondenswasser – fliegt nachts oder unregelmäßig.", "Truhe über Nacht an eine andere, getrennte Dose (eigener FI)."],
    ["🖥", "Zu viel Ableitstrom auf einem FI", "Viele Netzteile, PCs, LED-Treiber, Fernseher auf einem 30-mA-FI.", "Leckstromzange: Summe über ca. 9 mA → aufteilen."],
    ["♨️", "Wärmepumpe, Wallbox, Klima, Frequenzumrichter", "Gleichfehlerströme – FI Typ A kann blind werden oder auslösen; Hersteller fordert oft Typ F oder B.", "Herstelleranleitung lesen, richtigen FI-Typ setzen."],
    ["⚡", "Überspannung / Gewitter", "Kurze Spitzen beim Gewitter oder wenn große Motoren schalten.", "SPD prüfen, ggf. FI kurzzeitverzögert (KV)."],
    ["🧯", "Der FI selbst", "Alter FI löst schon bei 10–15 mA aus oder hat innen einen Fehler.", "METRALINE RCD Ramp ohne Verbraucher: unter ca. 15 mA → FI tauschen."],
    ["🏡", "Gartenteich, Weihnachtsbeleuchtung, Außenpumpe", "Billige Außengeräte, Lichterketten im Regen.", "Saisonal fragen: „Hängt draußen etwas?“"],
  ];


  // ---------- Kaufempfehlung (Rexel-Nr. + Originalfoto von Rexel, abgerufen 10.12.2026) ----------
  const KAUF = [
    ["rx-4030192", "⭐ Leckstromzange: Fluke 368 FC", "Rexel 4030192 · Fluke-Nr. 4709907", "Misst Ableitströme ab wenigen µA, Zange 40 mm – passt um L+N eines Kreises im Verteiler. Speichert Werte, Fluke-Connect-App. <b>Meine Empfehlung für dich.</b>", "https://www.rexel.de/p/4030192"],
    ["rx-4030204", "Leckstromzange: Fluke 369 FC", "Rexel 4030204 · Fluke-Nr. 4709934", "Gleiche Zange, aber 61 mm Öffnung – nur nötig für dicke Zuleitungen (Gewerbe, Hauptverteiler).", "https://www.rexel.de/p/4030204"],
    ["rx-4041686", "⭐ Wärmebildkamera: testo 868s", "Rexel 4041686 · testo 0560 8684", "160 × 120 Pixel (mit Software-Verbesserung mehr), App aufs iPhone. Findet warme Klemmen im Verteiler, überlastete Leitungen, die Lage von Fußbodenheizung und Heizungsrohren. <b>Meine Empfehlung</b> – mehr Pixel als die Fluke für ähnliches Geld.", "https://www.rexel.de/p/4041686"],
    ["rx-4038076", "Wärmebildkamera: Fluke TiS20+", "Rexel 4038076 · Fluke-Nr. 5124518", "120 × 90 Pixel, sehr robust (2 m Fall), einfache Bedienung, Fluke-Connect.", "https://www.rexel.de/p/4038076"],
  ];
  const KAUF_KARTE = () => `<div class="card"><h3>🛒 Was ich dir zum Kaufen empfehle</h3>
    <p class="muted" style="margin:0 0 10px">Fotos und Nummern von Rexel (Stand 10.12.2026) – Bild antippen macht es groß. „Mein Preis“ siehst du, wenn du bei Rexel eingeloggt bist.</p>
    <div class="fs-top">${KAUF.map(([b, t, nr, txt, l]) => `<div><img class="pb-thumb" src="img/fehler/${b}.jpg" data-pb="img/fehler/${b}.jpg" data-pbt="${esc(t)}" data-pbl="${l}" alt="" style="width:100%;height:200px;object-fit:contain;background:#fff;border-radius:8px;margin-bottom:8px">
      <h4>${t}</h4><p><small class="muted">${nr}</small></p><p>${txt}</p><a class="btn ghost sm" href="${l}" target="_blank" rel="noopener">🛒 Bei Rexel ansehen</a></div>`).join("")}</div>
    <div class="note warn" style="margin-top:12px"><b>Und deine Voltcraft VC-523 Stromzange?</b> Für <b>Laststrom</b> ist sie gut (Wie viel zieht der Herd? Ist eine Phase überlastet? Welcher Kreis läuft gerade?). Für <b>Ableitströme</b> ist sie zu grob: Ihr kleinster Bereich zeigt in Schritten von etwa 0,01 A = <b>10 mA</b> an – ein FI fliegt aber schon bei 15–30 mA, und Ableitströme liegen bei 0,5–10 mA. Die siehst du damit nicht. Eine Leckstromzange zeigt <b>0,001 mA</b> genau und ist gegen Störfelder abgeschirmt. Tipp zum Prüfen: Lege deine VC-523 um L+N eines laufenden Kreises – zeigt sie 0,00 A, obwohl die Fluke dort z. B. 3,8 mA misst, weißt du, warum.</div>
    <div class="note" style="margin-top:12px"><b>Reihenfolge beim Kaufen:</b> 1. <b>Leckstromzange Fluke 368 FC</b> – spart dir bei „FI fliegt ab und zu“ die meiste Zeit. 2. <b>Wärmebildkamera testo 868s</b> – für Verteiler, Fußbodenheizung und als Verkaufsargument beim E-Check („wir schauen auch mit der Wärmebildkamera in Ihren Verteiler“). Dein METRALINE und der PeakTech-Leitungssucher decken den Rest ab.</div></div>`;

  function render(el) {
    el.innerHTML = `<style>
      .fs-nr{width:64px;height:64px;border-radius:50%;background:#ffd23c;color:#1a1400;font-size:36px;font-weight:900;display:grid;place-items:center;flex:none}
      .fs-top{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:10px} .fs-top>div{background:#23272d;border-radius:10px;padding:10px 12px} .fs-top h4{margin:0 0 6px;color:#f2c200} .fs-top p{margin:0 0 6px;line-height:1.45}
    </style>
    <header class="vh"><div><h2>🕵️ FI fliegt – Fehlersuche wie ein Profi</h2><p class="muted">Nicht zaubern, sondern <b>eingrenzen</b>: erst fragen, dann Geräte weg, dann Stromkreis, dann halbieren. So findest du fast jeden Fehler in unter einer Stunde.</p></div>
      <div class="row wrap"><a class="btn ghost" href="#echeck">✅ E-Check Schritt für Schritt</a><a class="btn ghost" href="#echeck/7">❓ L+N gebrückt</a><a class="btn ghost" href="#peaktech">📡 Leitungssucher</a></div></header>

    <div class="card wa-not"><h3>⚡ Die Profi-Regel in einem Satz</h3>
      <p style="font-size:16px;margin:0">Immer <b>vom Großen zum Kleinen</b>: <b>Gerät oder Installation?</b> → <b>welcher FI?</b> → <b>welcher LS?</b> → <b>L oder N?</b> → <b>welche Hälfte der Leitung?</b> → <b>welche Dose?</b> Jeder Schritt halbiert den Suchbereich. Wer gleich Dosen aufschraubt, „auf gut Glück“, verliert Stunden.</p></div>

    <div class="card"><h3>🌳 Wann fliegt der FI? → Wo du suchst</h3>${BAUM()}</div>

    <h3 class="wz-gruppe">🔢 Der Ablauf – Schritt für Schritt</h3>
    ${SCHRITTE.map((s, i) => `<div class="card"><div class="row" style="gap:14px;align-items:center"><div class="fs-nr">${i + 1}</div><div><h3 style="margin:0;font-size:20px">${esc(s.t)}</h3>${s.zeit ? `<p class="muted" style="margin:2px 0 0">ca. ${esc(s.zeit)}</p>` : ""}</div></div>
      <div style="margin-top:8px">${s.html}</div>
      ${i === 3 ? HALB() : ""}${i === 4 ? NFALSCH() : ""}${i === 5 ? ZANGE() : ""}</div>`).join("")}

    <div class="card"><h3>📟 Welche Messung mit dem METRALINE wofür</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Frage</th><th>Messung</th><th>So</th></tr></thead><tbody>
      <tr><td>Wo ist der Isolationsfehler?</td><td><b>Isolationswiderstand</b> 500 V</td><td>Strom aus, Geräte ab. L gegen PE, N gegen PE einzeln. Halbieren.</td></tr>
      <tr><td>Sind N und PE (oder zwei N) verbunden?</td><td><b>R Low</b> (Durchgang)</td><td>Strom aus. Zwischen N und PE bzw. N-Schiene FI 1 und FI 2 – muss offen sein.</td></tr>
      <tr><td>Ist der FI zu empfindlich / vorbelastet?</td><td><b>RCD → Ramp</b> (Auslösestrom)</td><td>Einmal mit allen Geräten aus, einmal mit allen an. Großer Unterschied = Ableitströme.</td></tr>
      <tr><td>Steckdose richtig angeschlossen?</td><td><b>Spannung</b> (oben rechts im Display)</td><td>L–N 230 V, L–PE 230 V, N–PE fast 0 V. N–PE deutlich über ein paar Volt = N-Problem.</td></tr>
      <tr><td>Welches Gerät / welcher Kreis leckt im Betrieb?</td><td><b>Leckstromzange</b> (extra Gerät)</td><td>Um L+N je Kreis, im laufenden Betrieb.</td></tr></tbody></table></div></div>

    <div class="card"><h3>🧰 Profi-Werkzeug für die Fehlersuche</h3><ul class="wa-ul">
      <li><b>METRALINE MF</b> (hast du): Riso, Durchgang, RCD-Ramp – damit findest du 80 % der Fehler.</li>
      <li><b>Leckstromzange</b> mit mA-Auflösung, z. B. <b>Fluke 368 FC / 369 FC</b> oder eine Hioki-Leckstromzange – findet Ableitströme ohne Abschalten. Größte Zeitersparnis bei „fliegt ab und zu“.</li>
      <li><b>PeakTech 3435 Leitungssucher</b> (hast du): Leitungsweg zwischen zwei Dosen finden, bevor du aufstemmst.</li>
      <li><b>Wärmebildkamera</b> (z. B. Fluke oder FLIR): heiße Klemmen und überlastete Kreise sieht man sofort.</li>
      <li><b>FI/LS-Kombi</b> als „Testkreis“: verdächtigen Kreis für ein paar Tage abtrennen.</li>
      <li>Wago-Klemmen, Abzweigdosen, ein Stück NYM – damit du den Fehler gleich beheben kannst.</li></ul>
      <div class="row wrap"><a class="btn ghost sm" href="${rx("Leckstromzange Fluke 369")}" target="_blank" rel="noopener">🛒 Leckstromzange bei Rexel</a><a class="btn ghost sm" href="${rx("FI/LS Schalter B16 30mA")}" target="_blank" rel="noopener">🛒 FI/LS-Kombi</a></div></div>

    ${KAUF_KARTE()}
    <h3 class="wz-gruppe">😱 „Das kann doch nicht sein“ – die Top-Fehler</h3>
    <div class="card"><div class="fs-top">${TOP.map(([i, t, w, f]) => `<div><h4>${i} ${esc(t)}</h4><p>${w}</p><p class="muted"><small><b>So erkennst du es:</b> ${f}</small></p></div>`).join("")}</div></div>

    <div class="card"><h3>🆕 Neuer Verteiler – der 5-Minuten-Check VOR dem ersten Einschalten</h3>
      <p class="st-p">Genau dein Fall „neuer UV, FI fliegt ständig“. Diese Messungen sparen dir die meiste Zeit, weil sie die typischen Umbau-Fehler finden, bevor der FI überhaupt fliegt:</p>
      <ol class="wa-ol"><li>Strom aus. <b>Durchgang</b> N-Schiene FI 1 ↔ N-Schiene FI 2: muss <b>offen</b> sein. Wenn nicht → irgendwo sind zwei N verbunden.</li>
        <li><b>Durchgang</b> jede N-Schiene ↔ PE-Schiene: muss offen sein. Wenn nicht → N-PE-Verbindung in einem Kreis.</li>
        <li><b>Riso</b> je FI-Gruppe, L+N gebrückt gegen PE (E-Check Schritt 7).</li>
        <li>Jedes Kabel prüfen: <b>L und N desselben Kabels</b> auf <b>denselben FI</b>. Kabel mit Nummern oder Klebeband markieren, wenn du den alten Verteiler ausbaust.</li>
        <li>Erst dann einschalten – <b>Kreis für Kreis</b>, nicht alle auf einmal.</li></ol></div>

    <div class="card"><h3>▶️ Videos</h3><div class="row wrap">
      ${["FI löst aus Fehlersuche Elektriker", "Isolationsfehler finden Halbierungsmethode", "Neutralleiter vertauscht zwei FI Fehler", "Leckstromzange Ableitstrom messen FI fliegt", "FI fliegt nachts Ursache", "Nullung Steckdose Altbau Brücke"].map((q) => `<a class="btn ghost sm" href="${yt(q)}" target="_blank" rel="noopener">▶️ ${esc(q)}</a>`).join("")}</div></div>
    <p class="muted"><small>Grundsätze nach DIN VDE 0100-600 / 0105-100 und gängiger Praxis. Vor jeder Arbeit: 5 Sicherheitsregeln.</small></p>`;
  }

  A.register("fehlersuche", { render });
})();

// ---- views-peaktech.js
// Ansicht: PeakTech 3435 Leitungssuchgerät (Sender + Empfänger) – verständliche Anleitung mit Männchen-Skizzen.
// Grundlage: PeakTech-Bedienungsanleitung 06/2020 (Kap. 5–10) und „Praxistipps bei Kabelbruch“ 09/2020.
(function () {
  const A = window.App; const { esc } = A;
  const C = { wand: "#efe9df", linie: "#1b2129", rot: "#e5484d", schwarz: "#222", blau: "#1f6feb", pt: "#1d8fd6", gruen: "#1f9d55", gelb: "#f2b705", grau: "#8b939b", kabel: "#a0612b", haut: "#f1c7a3" };
  const svg = (inner, h = 400) => `<svg viewBox="0 0 800 ${h}" xmlns="http://www.w3.org/2000/svg" class="gsvg" font-family="Inter, sans-serif"><rect width="800" height="${h}" rx="14" fill="${C.wand}"/>${inner}</svg>`;
  const t = (x, y, s, { size = 13, w = 600, fill = C.linie, a = "start" } = {}) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${w}" fill="${fill}" text-anchor="${a}">${s}</text>`;
  const nr = (x, y, n, c = C.blau) => `<circle cx="${x}" cy="${y}" r="12" fill="${c}"/>${t(x, y + 5, n, { size: 13, w: 800, fill: "#fff", a: "middle" })}`;
  // Sender (Transmitter) – flaches blaues Kästchen mit 2 Buchsen oben
  const sender = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-30" y="-46" width="60" height="92" rx="10" fill="${C.pt}" stroke="${C.linie}" stroke-width="1.5"/><rect x="-20" y="-30" width="40" height="28" rx="3" fill="#cfe6d2"/>${t(0, -11, "230V", { size: 9, w: 700, a: "middle" })}<circle cx="-12" cy="-50" r="5" fill="${C.rot}" stroke="${C.linie}"/><circle cx="12" cy="-50" r="5" fill="${C.schwarz}" stroke="${C.linie}"/><rect x="-22" y="10" width="18" height="9" rx="3" fill="#fff"/><circle cx="12" cy="30" r="6" fill="#fff"/>${t(0, 42, "SENDER", { size: 8, w: 800, fill: "#fff", a: "middle" })}</g>`;
  // Empfänger (Receiver) – länglich mit heller Spitze (Sensor)
  const empf = (x, y, rot = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-17" y="-48" width="34" height="96" rx="14" fill="${C.pt}" stroke="${C.linie}" stroke-width="1.5"/><path d="M-12 -46 Q0 -64 12 -46 Z" fill="#eee" stroke="${C.linie}"/><rect x="-11" y="-36" width="22" height="20" rx="2" fill="#cfe6d2"/><circle cx="-6" cy="-6" r="3" fill="${C.gelb}"/><circle cx="6" cy="-6" r="3" fill="${C.gelb}"/><circle cx="0" cy="6" r="4" fill="#fff"/></g>`;
  // Männchen: (x,y) = Füße Mitte; hand = Punkt, den die vordere Hand hält
  const mann = (x, y, hx, hy, { kappe = C.gelb } = {}) => `<g stroke="${C.linie}" stroke-width="5" stroke-linecap="round" fill="none">
    <path d="M${x - 14} ${y} L${x} ${y - 58} L${x + 14} ${y}"/><path d="M${x} ${y - 58} L${x} ${y - 118}"/>
    <path d="M${x} ${y - 104} L${hx} ${hy}"/><path d="M${x} ${y - 104} L${x - 22} ${y - 70}"/></g>
    <circle cx="${x}" cy="${y - 136}" r="17" fill="${C.haut}" stroke="${C.linie}" stroke-width="3"/><path d="M${x - 18} ${y - 140} Q${x} ${y - 164} ${x + 18} ${y - 140} Z" fill="${kappe}" stroke="${C.linie}" stroke-width="2"/>`;
  // Schuko-Steckdose von vorne (Schutzkontakt-Bügel oben/unten)
  const dose = (x, y, r = 30) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${C.linie}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${r * 0.72}" fill="#f2f2f2" stroke="${C.grau}"/><circle cx="${x - r * 0.32}" cy="${y}" r="${r * 0.11}" fill="${C.linie}"/><circle cx="${x + r * 0.32}" cy="${y}" r="${r * 0.11}" fill="${C.linie}"/><rect x="${x - r * 0.14}" y="${y - r * 0.72}" width="${r * 0.28}" height="${r * 0.16}" fill="${C.grau}"/><rect x="${x - r * 0.14}" y="${y + r * 0.56}" width="${r * 0.28}" height="${r * 0.16}" fill="${C.grau}"/>`;
  const leitung = (d, c) => `<path d="${d}" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const wellen = (x, y) => [10, 18, 26].map((r) => `<path d="M${x - r} ${y - r * 0.6} Q${x} ${y - r * 1.25} ${x + r} ${y - r * 0.6}" stroke="${C.gruen}" stroke-width="2" fill="none"/>`).join("");
  const lsAus = (x, y, txt = "LS AUS + gesperrt") => `<rect x="${x}" y="${y}" width="26" height="46" rx="3" fill="#fff" stroke="${C.linie}" stroke-width="1.5"/><rect x="${x + 8}" y="${y + 24}" width="10" height="14" fill="${C.rot}"/><rect x="${x + 6}" y="${y - 10}" width="14" height="12" rx="2" fill="${C.gelb}" stroke="${C.linie}"/>${t(x + 34, y + 28, txt, { size: 12, w: 700, fill: C.rot })}`;

  // ---------- Skizzen ----------
  const skGeraet = () => svg(`${t(24, 32, "Das Set: Sender (wird angeklemmt) + Empfänger (sucht die Wand ab)", { size: 17, w: 800 })}
    ${sender(190, 210, 2)}${nr(140, 98, "1", C.rot)}${nr(240, 98, "2", C.linie)}${nr(120, 180, "3")}${nr(110, 236, "4")}${nr(260, 268, "6")}
    ${t(190, 330, "SENDER (Transmitter)", { size: 14, w: 800, a: "middle" })}
    ${empf(560, 205, 0, 2)}${nr(600, 82, "7")}${nr(510, 150, "16")}${nr(500, 197, "8/9")}${nr(620, 197, "10")}${nr(610, 228, "11")}
    ${t(560, 330, "EMPFÄNGER (Receiver)", { size: 14, w: 800, a: "middle" })}
    ${t(24, 362, "1 rote Buchse · 2 schwarze Buchse · 3 Anzeige (Kanal, Spannung, Level) · 4 LEVEL-Taste (kurz: Stufe 1–3, lang: Licht) · 6 Ein/Aus", { size: 11.5, w: 500 })}
    ${t(24, 382, "7 Sensor-Spitze · 8 Licht/Ton · 9 ▲ ▼ Empfindlichkeit · 10 MODE (Auto ↔ Manuell) · 11 Ein/Aus · 15 NCV · 16 Anzeige", { size: 11.5, w: 500 })}`, 395);

  // A: Leitung/Dose in der Wand finden – spannungsfrei, rot an L, schwarz an PE
  const skLeitung = () => svg(`${t(24, 32, "A · Leitung, Dose oder Schalter in der Wand finden (spannungsfrei)", { size: 17, w: 800 })}
    <rect x="30" y="50" width="740" height="290" fill="#f7f2e8" stroke="${C.grau}"/>
    ${leitung("M110 300 V120 H560 V80", C.kabel)}<rect x="96" y="290" width="28" height="22" fill="none"/>
    ${dose(110, 300, 30)}${t(150, 330, "Steckdose", { size: 12, w: 700 })}
    ${sender(250, 290, .9)}
    ${leitung("M239 245 C220 230 120 260 100 300", C.rot)}${leitung("M261 245 C270 215 150 250 110 275", C.schwarz)}
    ${t(285, 250, "ROT → Loch mit L (Phase)", { size: 13, w: 800, fill: C.rot })}${t(285, 270, "SCHWARZ → Schutzkontakt-Bügel (PE)", { size: 13, w: 800 })}${t(285, 290, "Sender: Level 2–3", { size: 12, w: 600 })}
    ${t(140, 112, "Leitung in der Wand (unsichtbar)", { size: 12, w: 600, fill: C.kabel })}
    <circle cx="560" cy="72" r="14" fill="#fff" stroke="${C.linie}" stroke-width="1.5"/>${t(580, 76, "Abzweigdose?", { size: 12 })}
    ${empf(470, 168, 0, .9)}${wellen(470, 104)}${mann(660, 340, 470, 195)}${t(400, 160, "Spitze = Sensor", { size: 11, w: 700, a: "end", fill: C.gruen })}<path d="M403 156 L455 125" stroke="${C.gruen}" stroke-width="1.5"/>
    ${t(600, 360, "Empfänger an der Wand entlang:", { size: 12, w: 700, a: "middle" })}${t(600, 376, "lautester Ton = hier liegt die Leitung", { size: 12, w: 500, a: "middle" })}
    ${lsAus(40, 60)}`, 390);

  // B: Sicherung im Verteiler finden – unter Spannung, rot L, schwarz N
  const skSicherung = () => svg(`${t(24, 32, "B · Welche Sicherung gehört zur Steckdose? (unter Spannung!)", { size: 17, w: 800 })}
    ${dose(120, 250, 34)}${sender(250, 250, .9)}
    ${leitung("M239 205 C215 190 125 215 109 250", C.rot)}${leitung("M261 205 C275 175 155 230 131 250", C.schwarz)}
    ${t(60, 320, "ROT → L · SCHWARZ → N", { size: 13, w: 800 })}${t(60, 338, "(beide Löcher – NICHT an PE)", { size: 12, w: 600, fill: C.rot })}${t(60, 356, "Sender: LEVEL 1", { size: 13, w: 800, fill: C.blau })}
    ${t(60, 374, "Sender zeigt dann z. B. 230 V + ⚠", { size: 12, w: 500 })}
    <rect x="430" y="70" width="230" height="220" rx="8" fill="#fff" stroke="${C.linie}" stroke-width="2"/>${t(545, 90, "Verteiler", { size: 12, w: 700, a: "middle" })}
    ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${448 + i * 34}" y="110" width="26" height="60" rx="3" fill="${i === 3 ? "#d7f5e1" : "#f2f2f2"}" stroke="${C.linie}"/>`).join("")}
    ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${448 + i * 34}" y="190" width="26" height="60" rx="3" fill="#f2f2f2" stroke="${C.linie}"/>`).join("")}
    ${empf(565, 80, 180, .7)}${wellen(565, 72)}
    ${t(545, 310, "über die LS fahren: stärkstes Signal", { size: 12, w: 700, a: "middle" })}${t(545, 326, "= dein Stromkreis (grün)", { size: 12, w: 600, a: "middle", fill: C.gruen })}
    ${mann(730, 360, 590, 70)}`, 390);

  // C: Unterbrechung finden
  const skBruch = () => svg(`${t(24, 32, "C · Unterbrechung (Kabelbruch) finden – spannungsfrei", { size: 17, w: 800 })}
    <rect x="30" y="55" width="740" height="210" fill="#f7f2e8" stroke="${C.grau}"/>
    ${leitung("M90 120 H430", C.rot)}${leitung("M450 120 H720", C.rot)}<path d="M430 108 L440 132 M440 108 L450 132" stroke="${C.linie}" stroke-width="3"/>${t(440, 100, "Bruch", { size: 12, w: 800, a: "middle", fill: C.rot })}
    ${leitung("M90 150 H720", C.schwarz)}${leitung("M90 175 H720", "#2a9d3a")}
    ${t(600, 112, "gesuchte Ader", { size: 11, fill: C.rot })}${t(600, 145, "andere Adern", { size: 11 })}
    ${sender(70, 230, .7)}${leitung("M62 197 C60 160 70 130 90 120", C.rot)}${leitung("M78 197 C110 190 92 160 90 150", C.schwarz)}<path d="M90 150 V175" stroke="${C.schwarz}" stroke-width="3" stroke-dasharray="3 3"/>
    ${t(120, 215, "ROT → gesuchte Ader · SCHWARZ → PE", { size: 12, w: 800 })}${t(120, 233, "alle anderen Adern mit PE verbinden!", { size: 12, w: 700, fill: C.rot })}
    ${empf(300, 82, 180, .6)}${t(325, 75, "🔊 Ton", { size: 12, fill: C.gruen })}
    ${empf(560, 82, 180, .6)}${t(585, 75, "🔇 still", { size: 12, fill: C.grau })}
    ${pfeil2(390, 95, 520, 95)}
    ${t(40, 290, "Mit dem Empfänger der Leitung folgen. Wo der Ton aufhört, ist der Bruch.", { size: 13, w: 700 })}
    ${t(40, 310, "Vorher mit dem Multimeter: Unterbrechung muss hochohmig sein (über 100 kΩ).", { size: 12, w: 500 })}`, 330);
  function pfeil2(x1, y1, x2, y2) { return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${C.linie}" stroke-width="2" stroke-dasharray="6 5"/><path d="M${x2} ${y2} l-10 -6 v12 z" fill="${C.linie}"/>`; }

  // D: Leerrohr – Einziehband steckt fest
  const skRohr = () => svg(`${t(24, 32, "D · Wo hängt das Einziehband im Leerrohr fest?", { size: 17, w: 800 })}
    <rect x="30" y="55" width="740" height="180" fill="#f7f2e8" stroke="${C.grau}"/>
    <path d="M90 140 H700" stroke="#9aa3ad" stroke-width="22" stroke-linecap="round" opacity=".55"/>${leitung("M70 140 H420", "#555")}${t(560, 132, "Engstelle", { size: 12, w: 800, fill: C.rot, a: "middle" })}<path d="M430 128 L445 152 M445 128 L430 152" stroke="${C.rot}" stroke-width="3"/>
    ${t(250, 172, "Stahl-Einziehband / Kupferdraht im Rohr", { size: 12, a: "middle" })}
    ${sender(70, 210, .6)}${leitung("M63 183 C55 160 60 145 70 140", C.rot)}${leitung("M77 183 C110 200 140 200 150 215", C.schwarz)}${t(160, 220, "SCHWARZ → PE", { size: 12, w: 800 })}${t(105, 125, "ROT → Band", { size: 12, w: 800, fill: C.rot })}
    ${empf(330, 102, 180, .6)}
    ${t(40, 262, "Empfänger am Rohr entlang: Wo das Signal endet, endet das Band = dort ist die Engstelle.", { size: 13, w: 700 })}
    ${t(40, 282, "Leitungen, die schon im Rohr liegen: abklemmen und mit PE verbinden (sonst streut das Signal).", { size: 12, w: 500 })}`, 300);

  // ---------- Inhalte ----------
  const ol = (a) => `<ol class="g-steps">${a.map((x) => `<li>${x}</li>`).join("")}</ol>`;
  const box = (k, titel, html) => `<div class="note ${k === "warn" ? "warn" : ""}">${k === "warn" ? "⚠️" : "💡"} <b>${titel}</b><br>${html}</div>`;
  const anschluss = (rot, schwarz, spannung) => `<div class="tbl-wrap"><table class="tbl"><tbody><tr><td style="width:34%"><b style="color:${C.rot}">● ROT</b></td><td>${rot}</td></tr><tr><td><b>● SCHWARZ</b></td><td>${schwarz}</td></tr><tr><td><b>Stromkreis</b></td><td>${spannung}</td></tr></tbody></table></div>`;

  const T = [
    { id: "kurz", t: "⭐ Das Wichtigste", html: () => `
      <p class="g-lead">Der PeakTech 3435 ist ein <b>Sender/Empfänger-Set</b>. Der <b>Sender</b> schickt ein Signal (125 kHz) auf eine Leitung, der <b>Empfänger</b> „hört“ es durch die Wand. Er findet nur <b>Metall, das am Sender hängt</b>: Adern, Metallrohre, Einziehband.</p>
      ${box("info", "Deine Frage: Kommt Schwarz an den Schutzleiter?", `<b>Ja – wenn die Leitung spannungsfrei ist</b> (einpolig): Rot an die Ader, die du suchst, Schwarz an <b>PE</b> (Schutzkontakt-Bügel der Steckdose, geerdetes Rohr).<br><b>Nein – wenn die Leitung unter Spannung steht</b> (Sicherung finden): dann Rot an <b>L</b>, Schwarz an <b>N</b>. So steht es in der PeakTech-Anleitung.`)}
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Was willst du?</th><th>Methode</th><th>Rot</th><th>Schwarz</th><th>Spannung</th></tr></thead><tbody>
        <tr><td><b>Leitung, Dose, Schalter in der Wand finden</b></td><td>einpolig</td><td>Ader (L)</td><td>PE</td><td>❌ aus</td></tr>
        <tr><td><b>Welche Sicherung?</b></td><td>zweipolig</td><td>L</td><td>N</td><td>⚡ an</td></tr>
        <tr><td><b>Kabelbruch / Unterbrechung</b></td><td>einpolig</td><td>defekte Ader</td><td>PE (+ alle anderen Adern an PE)</td><td>❌ aus</td></tr>
        <tr><td><b>Kurzschluss zwischen 2 Adern</b></td><td>zweipolig</td><td>Ader 1</td><td>Ader 2</td><td>❌ aus</td></tr>
        <tr><td><b>Leitungen sortieren</b> (welche ist welche?)</td><td>zweipolig</td><td>Ader 1</td><td>Ader 2 (am anderen Ende verdrillt)</td><td>❌ aus</td></tr>
        <tr><td><b>Metall-Wasser-/Heizungsrohr</b></td><td>einpolig</td><td>Rohr</td><td>Potentialausgleich</td><td>Rohr vom PA trennen</td></tr>
        <tr><td><b>Engstelle im Leerrohr</b></td><td>einpolig</td><td>Einziehband</td><td>PE</td><td>❌ aus</td></tr>
        <tr><td><b>Bruch in Verlängerungskabel</b></td><td>ohne Sender</td><td colspan="2">Kabel in die Steckdose, Empfänger auf <b>NCV</b></td><td>⚡ an</td></tr>
      </tbody></table></div>
      <h4>Reichweite (laut Hersteller)</h4><ul><li><b>Einpolig:</b> bis ca. <b>2 m</b> – die beste Methode zum Suchen in der Wand.</li><li><b>Zweipolig:</b> nur ca. <b>0,5 m</b> – weil sich die Felder von Hin- und Rückleiter fast aufheben.</li><li><b>NCV</b> (berührungslos Spannung): ca. 0,4 m.</li><li><b>Level 1 → 3</b> am Sender: Reichweite ca. <b>×5</b>. Nah dran: Level 1 (genauer). Weit weg: Level 3.</li></ul>
      ${box("warn", "Was er NICHT kann", "Kunststoffrohre, Holz und leere Leerrohre findet er nicht – dafür brauchst du einen Radar-Wandscanner (siehe <a href=\"#ortung\">🔍 Ortungsgerät</a>).")}` },
    { id: "geraet", t: "🧰 Tasten & Anzeige", html: () => `
      <div class="g-bild">${skGeraet()}</div>
      <h4>Sender (Transmitter)</h4><ul>
        <li><b>Ein:</b> Ein/Aus kurz drücken. <b>Aus:</b> lang drücken. Schaltet nach ca. 1 Std. selbst ab.</li>
        <li><b>LEVEL kurz:</b> Sendestärke 1 · 2 · 3 (Balken in der Anzeige). <b>Lang:</b> Beleuchtung.</li>
        <li><b>Anzeige:</b> Kanal-Code, Sendestärke – und die <b>Spannung</b> (12–400 V), wenn Spannung anliegt, mit ⚠-Symbol.</li>
        <li><b>Max. 400 V</b> an den Buchsen · Messkategorie <b>CAT III 300 V</b> · 9-V-Block.</li></ul>
      <h4>Empfänger (Receiver)</h4><ul>
        <li><b>Ein:</b> kurz drücken, <b>aus:</b> lang. Schaltet nach ca. 5 Min. ohne Bedienung ab.</li>
        <li><b>MODE:</b> wechselt zwischen <b>Auto</b> („SIG“ in der Anzeige – 3 Spulen, egal wie du ihn hältst, zum groben Suchen) und <b>Manuell</b> („Sense“ – eine Spule, richtungsabhängig, zum genauen Orten).</li>
        <li><b>▲ / ▼:</b> Empfindlichkeit im manuellen Modus. <b>Weniger Balken = empfindlicher.</b></li>
        <li><b>Zahl in der Anzeige:</b> Signalstärke – je höher, desto näher bist du an der Leitung. <b>CODE</b> = welcher Sender.</li>
        <li><b>Licht-Taste kurz:</b> Beleuchtung · <b>lang:</b> Ton aus (Lautsprecher durchgestrichen).</li>
        <li><b>NCV:</b> berührungsloser Spannungsfinder – nur Balken, kein Zahlenwert.</li>
        <li><b>LED-Taste:</b> Taschenlampe an der Spitze (geht nach ca. 60 s aus).</li></ul>
      ${box("info", "Profi-Ablauf beim Suchen", "Erst im <b>Auto-Modus</b> grob suchen, wo es piept. Dann <b>MODE → Sense</b>, Empfindlichkeit mit ▼/▲ so einstellen, dass nur noch genau über der Leitung ein Ausschlag kommt. Empfänger dabei drehen: Die Spitze zeigt den Verlauf.")}` },
    { id: "a", t: "A · Leitung in der Wand", html: () => `
      <div class="g-bild">${skLeitung()}</div>
      ${anschluss("in das Loch der Steckdose, in dem vorher <b>L</b> war", "an den <b>Schutzkontakt-Bügel</b> (PE) – Krokodilklemme", "<b>muss AUS sein</b> – N und PE müssen aber angeschlossen bleiben")}
      <h4>Schritt für Schritt</h4>${ol([
        "<b>Vorher bei Spannung</b> mit dem Duspol prüfen: In welchem Loch der Steckdose ist <b>L</b>? Merken (z. B. Krepp „L“ daneben).",
        "<b>Freischalten</b>: LS aus, Sperre drauf, Spannungsfreiheit prüfen (⚡ Checkliste in Slater Mobil).",
        "<b>Schwarz</b> mit Krokodilklemme an den Schutzkontakt-Bügel. <b>Rot</b> mit Prüfspitze in das L-Loch.",
        "Sender einschalten, <b>Level 2–3</b>. In der Anzeige darf <b>keine Spannung</b> stehen. Steht eine da: sofort ab – falscher Stromkreis!",
        "Empfänger einschalten (Auto, „SIG“). Der Sensor sitzt <b>in der Spitze</b>: Spitze <b>zur Wand</b> halten, fast anlegen, und von der Steckdose weg langsam über die Wand fahren.",
        "Wo es am lautesten ist und die Zahl am höchsten, liegt die Leitung. Mit Bleistift markieren, weiter folgen.",
        "Für den genauen Punkt (z. B. vor dem Bohren): <b>MODE → Sense</b>, Empfindlichkeit runter, Level 1.",
        "Wird das Signal an einer Stelle stark und geht in mehrere Richtungen: dort ist meist eine <b>Abzweigdose</b>.",
      ])}
      ${box("warn", "Signal ist überall?", "Das Signal kann in Leitungen daneben „überspringen“ (parallel verlaufend oder gekreuzt). Hersteller-Tipp: die anderen Stromkreise in der Nähe ebenfalls ausschalten. Und: Level runter, Sense-Modus.")}` },
    { id: "b", t: "B · Sicherung finden", html: () => `
      <div class="g-bild">${skSicherung()}</div>
      ${anschluss("<b>L</b> (Phase) der Steckdose", "<b>N</b> (Neutralleiter) der Steckdose – nicht an PE", "<b>bleibt EIN</b> – hier wird unter Spannung gearbeitet")}
      <h4>Schritt für Schritt</h4>${ol([
        "Prüfleitungen erst <b>in den Sender</b> stecken, dann erst an die Steckdose. Nur Prüfspitzen mit Fingerschutz benutzen.",
        "Rot in L, Schwarz in N. Der Sender zeigt jetzt die Netzspannung (z. B. 230 V) und das ⚠-Symbol.",
        "Sender auf <b>LEVEL 1</b> stellen – sonst piepen mehrere Sicherungen.",
        "Am Verteiler: Empfänger mit der Spitze über die LS-Schalter führen. Höchste Zahl / lautester Ton = <b>deine Sicherung</b>.",
        "Nicht eindeutig? <b>MODE → Sense</b>, Empfindlichkeit ganz runter, Empfänger um <b>90° drehen</b> (die Spule im LS liegt je nach Hersteller anders).",
        "Zur Kontrolle: Diesen LS ausschalten – der Sender muss dann <b>0 V</b> anzeigen. Erst dann ist es sicher der richtige.",
      ])}
      ${box("warn", "Hier ist Spannung im Spiel", "Der Hersteller empfiehlt für die beste Genauigkeit, die Abdeckung des Verteilers abzunehmen und direkt an den Leitungen zu messen. Das ist Arbeiten in der Nähe aktiver Teile: nur mit Schutzausrüstung und Abstand. Meist reicht es, erst einmal <b>von außen über die Schalter</b> zu fahren – und mit dem Abschalten zu kontrollieren.")}` },
    { id: "c", t: "C · Kabelbruch & Kurzschluss", html: () => `
      <div class="g-bild">${skBruch()}</div>
      <h4>Unterbrechung finden</h4>${anschluss("an die <b>unterbrochene Ader</b>", "an <b>PE</b> (Schutzkontakt einer Steckdose in der Nähe)", "<b>AUS</b> – alle nicht benötigten Adern der Leitung mit <b>PE verbinden</b>")}
      ${ol(["Mit dem Multimeter prüfen: Die Unterbrechung muss <b>hochohmig</b> sein (über 100 kΩ).", "Alle anderen Adern der Leitung mit PE verbinden – sonst springt das Signal über (kapazitive Kopplung) und es piept auch hinter dem Bruch.", "Rot an die defekte Ader, Schwarz an PE. Bei langen Leitungen oder im Garten: Level 3.", "Mit dem Empfänger der Leitung folgen. <b>Wo der Ton aufhört</b>, ist der Bruch.", "Genauer geht es mit <b>zwei Sendern</b> (zweiter Sender von einem anderen Gerät): an jedes Ende einen, verschiedene Codes einstellen. An der Bruchstelle ist kein Code mehr zu sehen."])}
      ${box("warn", "Liegt die Leitung in Metall?", "In einem Metallrohr oder Metallkanal wird das Signal abgeschirmt – dann findet man den Bruch nicht.")}
      <h4>Kurzschluss zwischen zwei Adern</h4>${anschluss("an <b>Ader 1</b>", "an <b>Ader 2</b>", "<b>alle Adern AUS</b>")}
      ${ol(["Mit dem Multimeter messen: Der Kurzschluss muss <b>unter 20 Ω</b> haben. Mehr als 20 Ω → wie bei der Unterbrechung suchen.", "Rot an die eine, Schwarz an die andere Ader.", "Der Leitung folgen: <b>Hinter dem Kurzschluss</b> verschwindet das Signal.", "Zweipolig = nur ca. 0,5 m Reichweite – nah an der Wand bleiben."])}
      <h4>Bruch im Verlängerungskabel (ohne Sender)</h4>${ol(["Kabel in eine Steckdose mit Spannung stecken.", "Empfänger auf <b>NCV</b>.", "Am Kabel entlangfahren, bis das Signal aufhört – dort ist der Bruch.", "Stecker <b>um 180° drehen</b> und wiederholen – so prüfst du beide Adern."])}` },
    { id: "d", t: "D · Sortieren, Rohre, Leerrohr", html: () => `
      <h4>Leitungen sortieren (welches Kabel ist welches?)</h4>${anschluss("an eine Ader der Leitung", "an eine <b>andere Ader derselben Leitung</b>", "<b>AUS</b>")}
      ${ol(["Am <b>anderen Ende</b> die Adern dieser Leitung zusammendrehen (verdrillen).", "Am Anfang: Rot an eine Ader, Schwarz an eine andere Ader.", "Mit mehreren Sendern (max. 7) geht das gleichzeitig – jeder Sender braucht einen <b>eigenen Code</b>.", "Mit dem Empfänger an den Leitungsenden entlang: Der angezeigte <b>CODE</b> sagt dir, welche Leitung es ist."])}
      <h4>Code am Sender ändern (1–7)</h4>${ol(["Sender aus.", "<b>LEVEL gedrückt halten</b> und dabei <b>Ein/Aus</b> drücken.", "LEVEL mehrmals drücken, bis der gewünschte Code steht.", "Mit Ein/Aus ausschalten – beim nächsten Einschalten gilt der neue Code."])}
      <div class="g-bild">${skRohr()}</div>
      <h4>Engstelle im Leerrohr</h4>${anschluss("an das <b>Stahl-Einziehband</b> oder einen Kupferdraht im Rohr", "an <b>PE</b>", "Leitungen im Rohr abklemmen und mit PE verbinden")}
      <h4>Metall-Wasser- oder Heizungsrohr verfolgen</h4>${anschluss("an das <b>Rohr</b>", "an den <b>Potentialausgleich</b>", "Das Rohr muss <b>vom Potentialausgleich getrennt</b> sein, Heizung und Anlagen, die Spannung aufs Rohr bringen können, aus")}
      ${box("warn", "Nach der Messung", "Potentialausgleich und alle Brücken <b>wieder anklemmen</b> und prüfen! Ein vergessener Potentialausgleich ist gefährlich.")}
      <h4>Leitung im Garten / Erdreich</h4><ul><li>Leitung spannungsfrei, Rot an die Leitung (oder die Anschlussdose), Schwarz an PE.</li><li>Die Verbindung zum Schutzkontakt muss <b>mind. 2 m</b> von der gesuchten Leitung weg sein.</li><li>Level 3, Empfänger über den Boden führen. Bei langen Leitungen wird das Signal immer schwächer.</li></ul>` },
    { id: "tipps", t: "⚠️ Sicherheit & Tipps", html: () => `
      ${box("warn", "Sicherheit", "<ul><li>Max. <b>400 V</b> an den Sender, Messkategorie <b>CAT III 300 V</b> – nie im Hausanschlusskasten oder am Zähler (das ist CAT IV).</li><li>Messleitungen erst in den Sender stecken, dann an die Anlage. Beim Abbauen umgekehrt.</li><li>Prüfspitzen nie berühren, Leitungen vorher auf Schäden prüfen.</li><li>Batterie-Symbol an? Sofort 9-V-Block tauschen – sonst Fehlmessung.</li><li>Der Leitungssucher ist <b>kein Spannungsprüfer</b>. Spannungsfreiheit nur mit dem zweipoligen Spannungsprüfer feststellen.</li></ul>")}
      <h4>Wenn es nicht klappt</h4><div class="tbl-wrap"><table class="tbl"><tbody>
        <tr><td><b>Es piept überall</b></td><td>Level runter (1), MODE → Sense, Empfindlichkeit runter. Benachbarte Stromkreise ausschalten.</td></tr>
        <tr><td><b>Kaum Signal</b></td><td>Level 3. Bei einpolig: Schwarz wirklich an PE? Bei zweipolig: Reichweite ist nur 0,5 m – oder eine Verlängerung als Rückleiter nehmen, die mind. 2 m entfernt liegt.</td></tr>
        <tr><td><b>Signal geht hinter dem Bruch weiter</b></td><td>Andere Adern nicht an PE gelegt → das Signal springt über.</td></tr>
        <tr><td><b>Sicherung nicht eindeutig</b></td><td>Empfänger 90° drehen, Sense-Modus, minimale Empfindlichkeit. Zur Kontrolle den LS ausschalten.</td></tr>
        <tr><td><b>Leitung im Metallrohr</b></td><td>Wird abgeschirmt – nicht auffindbar.</td></tr>
      </tbody></table></div>
      <p class="hint">Quelle: PeakTech-Bedienungsanleitung 3435 (06/2020) und PeakTech-Praxistipps „Leitungsbruchsuche“. Bei Widerspruch gilt die Anleitung, die bei deinem Gerät liegt.</p>` },
  ];

  let tab = "kurz";
  A.register("peaktech", { render(el) {
    const s = T.find((x) => x.id === tab) || T[0];
    el.innerHTML = `<header class="vh"><div><h2>📡 Leitungssucher PeakTech 3435</h2><p class="muted">Dein Sender/Empfänger-Set – wo Rot und Schwarz hinkommen, mit Skizzen für die wichtigsten Fälle.</p></div></header>
      <div class="g-tabs">${T.map((x) => `<button class="chip ${x.id === tab ? "on" : ""}" data-t="${x.id}">${esc(x.t)}</button>`).join("")}</div>
      <div class="card g-card"><h3>${esc(s.t)}</h3><div class="g-text">${s.html()}</div></div>`;
    el.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { tab = b.dataset.t; A.refresh(); }));
  } });
})();

// ---- views-ortung.js
// Ansicht: Ortungsgeräte (Wandscanner) – Empfehlung der 3 besten Profi-Geräte, Anleitung mit Skizzen:
// Wand abscannen, Breite von Holz/Profil/Rohr bestimmen, Grenzen. Herstellerangaben Stand 12/2026 – Preise schwanken.
(function () {
  const A = window.App; const { esc } = A;
  const C = { wand: "#efe9df", linie: "#1b2129", holz: "#c8955a", rohr: "#2f7fe0", kabel: "#e5a400", rot: "#e5484d", gruen: "#1f9d55", grau: "#8b939b", dev: "#1f6feb" };
  const svg = (inner, h = 380) => `<svg viewBox="0 0 800 ${h}" xmlns="http://www.w3.org/2000/svg" class="gsvg" font-family="Inter, sans-serif"><rect width="800" height="${h}" rx="14" fill="${C.wand}"/>
    <defs><marker id="or-pf" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${C.linie}"/></marker></defs>${inner}</svg>`;
  const t = (x, y, s, { size = 13, w = 600, fill = C.linie, a = "start" } = {}) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${w}" fill="${fill}" text-anchor="${a}">${s}</text>`;
  const pfeil = (x1, y1, x2, y2, c = C.linie, w = 2) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${c}" stroke-width="${w}" fill="none" marker-end="url(#or-pf)"/>`;
  // Gerät von vorne (Scanner mit Display und Mittelkerbe)
  const geraet = (x, y, farbe = C.dev, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-38" y="-30" width="76" height="60" rx="10" fill="${farbe}" stroke="${C.linie}" stroke-width="1.5"/><rect x="-26" y="-22" width="52" height="30" rx="4" fill="#0d1117"/><path d="M-20 -2 Q-8 -16 0 -2 T 20 -2" stroke="#7ee787" stroke-width="2" fill="none"/><path d="M0 22 L-6 30 L6 30 Z" fill="${C.linie}"/><rect x="-6" y="-30" width="12" height="4" fill="#fff"/></g>`;

  // ---------- Skizzen ----------
  const skizzeAblauf = () => svg(`
    ${t(24, 32, "So scannst du eine Wand – immer kreuzweise", { size: 17, w: 800 })}
    <rect x="40" y="60" width="460" height="290" fill="#f8f4ec" stroke="${C.linie}" stroke-width="1.5"/>
    <rect x="120" y="60" width="26" height="290" fill="${C.holz}" opacity=".35"/>${t(122, 345, "Ständer", { size: 11, fill: "#7a5326" })}
    <path d="M40 230 H500" stroke="${C.rohr}" stroke-width="9" opacity=".35"/>${t(420, 222, "Rohr", { size: 11, fill: C.rohr })}
    <path d="M330 60 V350" stroke="${C.kabel}" stroke-width="4" opacity=".55" stroke-dasharray="2 0"/>${t(336, 80, "Leitung", { size: 11, fill: "#8a6100" })}
    ${[110, 160, 290].map((y, i) => `${pfeil(60, y, 480, y, C.gruen, 2.5)}${t(56, y - 6, `Bahn ${i + 1} →`, { size: 11, fill: C.gruen })}`).join("")}
    ${[220, 400].map((x) => pfeil(x, 75, x, 335, C.rot, 2.5)).join("")}${t(224, 92, "senkrecht ↓", { size: 11, fill: C.rot })}
    ${geraet(400, 160, C.dev, .75)}
    ${[[133, 110], [133, 160], [133, 290], [330, 110], [330, 160], [330, 290], [220, 230], [400, 230]].map(([x, y]) => `<path d="M${x - 6} ${y - 6} L${x + 6} ${y + 6} M${x + 6} ${y - 6} L${x - 6} ${y + 6}" stroke="${C.linie}" stroke-width="2.4"/>`).join("")}
    ${t(520, 80, "① Gerät flach an die Wand,", { size: 13 })}${t(538, 98, "einschalten, kalibrieren", { size: 13 })}
    ${t(520, 130, "② waagerecht langsam ziehen", { size: 13, fill: C.gruen })}${t(538, 148, "(ca. 10 cm pro Sekunde)", { size: 12, w: 500 })}
    ${t(520, 180, "③ dann senkrecht scannen", { size: 13, fill: C.rot })}${t(538, 198, "– Rohre & Leitungen laufen", { size: 12, w: 500 })}${t(538, 214, "  in beide Richtungen", { size: 12, w: 500 })}
    ${t(520, 248, "④ jeden Fund mit ✕ markieren", { size: 13 })}${t(538, 266, "(Bleistift / Malerkrepp)", { size: 12, w: 500 })}
    ${t(520, 300, "⑤ Punkte verbinden =", { size: 13 })}${t(538, 318, "Verlauf ist sichtbar", { size: 13 })}
    ${t(520, 340, "→ erst dann bohren", { size: 13, w: 800, fill: C.rot })}`);

  const skizzeBreite = () => svg(`
    ${t(24, 32, "Breite messen: von beiden Seiten anfahren, Kanten markieren", { size: 17, w: 800 })}
    <rect x="40" y="60" width="720" height="150" fill="#f8f4ec" stroke="${C.linie}" stroke-width="1.5"/>
    <rect x="330" y="60" width="140" height="150" fill="${C.holz}" opacity=".45"/>${t(400, 140, "Balken / Profil / Rohr", { size: 13, w: 700, a: "middle", fill: "#5c3d17" })}
    ${pfeil(80, 100, 310, 100, C.gruen, 3)}${t(80, 90, "① von LINKS: Gerät piept/zeigt an", { size: 12, fill: C.gruen })}
    ${pfeil(720, 175, 490, 175, C.rot, 3)}${t(720, 198, "② von RECHTS: wieder Anzeige", { size: 12, fill: C.rot, a: "end" })}
    <path d="M330 52 V218" stroke="${C.gruen}" stroke-width="3"/><path d="M470 52 V218" stroke="${C.rot}" stroke-width="3"/>
    ${t(330, 48, "Strich 1", { size: 12, a: "middle", fill: C.gruen })}${t(470, 48, "Strich 2", { size: 12, a: "middle", fill: C.rot })}
    <path d="M400 60 V210" stroke="${C.linie}" stroke-width="1.5" stroke-dasharray="6 5"/>
    <path d="M330 245 L470 245" stroke="${C.linie}" stroke-width="1.5" marker-start="url(#or-pf)" marker-end="url(#or-pf)"/>${t(400, 238, "Breite = Abstand der Striche", { size: 13, w: 800, a: "middle" })}
    ${t(400, 268, "Mitte = genau dazwischen (gestrichelt)", { size: 12, w: 500, a: "middle" })}
    <path d="M300 300 L330 300 M470 300 L500 300" stroke="${C.rot}" stroke-width="6" opacity=".5"/>${t(400, 306, "+ 2–3 cm Sicherheit je Seite", { size: 13, w: 700, a: "middle", fill: C.rot })}
    ${t(40, 345, "Schrauben in Holz/Profil: in die Mitte.   Bohren neben Rohr/Leitung: außerhalb der roten Sicherheit.", { size: 13, w: 600 })}`, 370);

  const skizzeTiefe = () => svg(`
    ${t(24, 32, "Von der Seite gesehen: was das Gerät in der Wand „sieht“", { size: 17, w: 800 })}
    <rect x="120" y="60" width="70" height="250" fill="#ddd2c0" stroke="${C.linie}"/>${t(155, 330, "Putz", { size: 12, a: "middle" })}
    <rect x="190" y="60" width="300" height="250" fill="#c9c2b6" stroke="${C.linie}"/>${t(340, 330, "Mauerwerk / Beton", { size: 12, a: "middle" })}
    ${geraet(80, 185, C.dev, .8)}
    ${[40, 80, 120, 160].map((r) => `<path d="M118 ${185 - r} A ${r} ${r} 0 0 1 118 ${185 + r}" transform="translate(${r * 0.2} 0)" stroke="${C.dev}" stroke-width="1.6" fill="none" opacity=".55"/>`).join("")}
    <rect x="150" y="100" width="28" height="9" rx="4" fill="${C.kabel}"/>${t(520, 108, "Leitung im Putz – 1–3 cm tief (wird sicher gefunden)", { size: 12 })}<path d="M180 104 L515 104" stroke="${C.grau}" stroke-dasharray="3 4"/>
    <circle cx="230" cy="185" r="14" fill="${C.rohr}" opacity=".8"/>${t(520, 189, "Kunststoffrohr mit Wasser – ca. 4–6 cm", { size: 12 })}<path d="M246 185 L515 185" stroke="${C.grau}" stroke-dasharray="3 4"/>
    <circle cx="250" cy="260" r="12" fill="#fff" stroke="${C.rohr}" stroke-width="3"/>${t(520, 264, "LEERES Kunststoffrohr – schwächer, langsam scannen", { size: 12 })}<path d="M264 260 L515 260" stroke="${C.grau}" stroke-dasharray="3 4"/>
    <circle cx="420" cy="140" r="7" fill="#555"/>${t(520, 144, "Bewehrung im Beton – bis ca. 20 cm (Radar)", { size: 12 })}<path d="M428 140 L515 140" stroke="${C.grau}" stroke-dasharray="3 4"/>`, 350);

  // ---------- Geräte ----------
  const G = [
    { platz: "🥇 Platz 1 – meine Empfehlung", n: "Bosch D-tect 200 C Professional", preis: "ca. 550–710 € (solo, L-BOXX) – 12-V-Akku extra, falls du keinen Bosch-12-V-Akku hast",
      url: "https://www.bosch-professional.com/de/de/products/wallscanner-d-tect-200-c-0601081600", farbe: "#1f6feb",
      kurz: "Radar-Wandscanner mit Farbdisplay. Findet Leitungen (auch stromführende), Kupfer, Eisen, Holz und <b>leere und wassergefüllte Kunststoffrohre</b>. Zeigt die Tiefe an.",
      gut: ["Bis ca. 200 mm in trockenem Beton, ca. 80 mm in anderen Wänden, ±5 mm genau", "Eigene Anzeige für Trockenbau: Ständerabstand Holz/Metall messen", "Leckage-Suche (feuchte Stellen) – hilfreich bei Bad und Heizung", "Screenshot/Dokumentation per USB-C bzw. Speicherkarte – fürs Kundenfoto", "Bosch-12-V-System, Service in jedem Fachhandel"],
      schlecht: ["Holz nur bis ca. 38 mm Tiefe (reicht für Trockenbau)", "kein unabhängiger Magazintest gefunden – aber im Handwerk weit verbreitet"],
      fuer: "Für dich als Elektriker die beste Mischung aus Leistung und Preis: Altbau, Neubau, Bad, Trockenbau." },
    { platz: "🥈 Platz 2 – Premium", n: "Hilti PS 85", preis: "ca. 1.300–1.800 € (Preis bei Hilti anfragen, abhängig vom Konto)",
      url: "https://www.hilti.de/c/CLS_MEA_TOOL_INSERT_7127/CLS_CONCRETE_SCANNERS_7127/r13801207", farbe: "#d2051e",
      kurz: "Robuster Wandscanner von Hilti mit mehreren Sensoren: Bewehrung, stromführende Leitungen, Holz, Metall- und Kunststoffrohre.",
      gut: ["Bis ca. 200 mm Ortungstiefe, großes Display", "Sehr robust, für Baustelle gebaut", "Scans auf SD-Karte exportierbar", "Hilti-Service: Reparatur 2 Jahre frei, lange Herstellergarantie", "Läuft mit Hilti-12-V-Akkus"],
      schlecht: ["Deutlich teurer als Bosch", "Ca. 1 kg – schwerer", "Lohnt sich vor allem, wenn du schon Hilti-12-V-Geräte hast"],
      fuer: "Wenn du viel in Beton bohrst und schon im Hilti-System bist." },
    { platz: "🥉 Platz 3 – Preis-Leistung", n: "Bosch D-tect 120 Professional", preis: "ca. 240–350 €",
      url: "https://www.bosch-professional.com/de/de/searchfrontend/?q=d-tect%20120", farbe: "#2f7fe0",
      kurz: "Der kleine Bruder: ebenfalls Radar, findet Leitungen, Metall, Holz und Kunststoffrohre bis ca. 120 mm.",
      gut: ["Einfache Bedienung mit 3 Tasten", "Punktmessung für schmale Stellen (z. B. zwischen Fliesenfugen, neben Türrahmen)", "Mittelpunkt-Suche für Ständer", "Günstiger Einstieg, trotzdem Profi-Linie"],
      schlecht: ["Weniger tief, kleineres Display", "Keine Dokumentation/Screenshots, keine Leckage-Suche"],
      fuer: "Wenn das Budget knapp ist – immer noch viel besser als ein einfacher Leitungssucher." },
  ];
  const geraetKarte = (g) => `<div class="card"><p class="muted" style="margin:0">${g.platz}</p><h3 style="margin:.2em 0">${esc(g.n)}</h3>
    <div style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap"><svg viewBox="-50 -45 100 90" width="110" height="100">${geraet(0, 0, g.farbe, 1)}</svg>
    <div style="flex:1;min-width:240px"><p>${g.kurz}</p><p><b>Preis:</b> ${esc(g.preis)}</p></div></div>
    <div class="tbl-wrap"><table class="tbl"><tbody><tr><td style="width:50%;vertical-align:top"><b>👍 Stärken</b><ul>${g.gut.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></td><td style="vertical-align:top"><b>👎 Schwächen</b><ul>${g.schlecht.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></td></tr></tbody></table></div>
    <div class="note">🎯 ${esc(g.fuer)}</div><p><a class="btn ghost sm" href="${g.url}" target="_blank" rel="noopener">Herstellerseite ›</a></p></div>`;

  const ol = (a) => `<ol class="g-steps">${a.map((x) => `<li>${x}</li>`).join("")}</ol>`;
  const T = [
    { id: "empf", t: "🏆 Die 3 besten Geräte", html: () => `
      <p class="g-lead"><b>Kurz gesagt:</b> Kauf den <b>Bosch D-tect 200 C</b>. Er findet Rohre, Holz und Leitungen mit Radar und zeigt dir die Breite und Tiefe – ohne 10.000 € zu kosten.</p>
      <div class="note">💡 Dein PeakTech-Leitungssucher bleibt nützlich: Er zeigt <b>Spannung</b> an. Der Radar-Scanner zeigt <b>wo und wie breit</b> etwas liegt – auch Rohre und Holz. Zusammen sind sie ein gutes Team. <a href="#peaktech">📡 Anleitung zu deinem PeakTech 3435 ›</a></div>
      ${G.map(geraetKarte).join("")}
      <h4>Warum Radar?</h4><p>Einfache Geräte (Induktiv/Kapazitiv) finden nur Metall oder Spannung. <b>Radar</b> sieht auch Kunststoff und Holz und kann die <b>Breite</b> darstellen – genau das, was du willst, damit du nicht mehr schätzen musst.</p>
      <p class="hint">Preise = Richtwerte aus Händlerlisten/Herstellerseiten (Stand Dezember 2026), sie schwanken. Als Kleinunternehmer zählt der Brutto-Preis als Ausgabe (Werkzeug).</p>` },
    { id: "scan", t: "🧭 So scannst du eine Wand", html: () => `
      <div class="g-bild">${skizzeAblauf()}</div>
      <h4>Schritt für Schritt</h4>${ol([
        "<b>Erst denken:</b> Wo laufen Leitungen normalerweise? (Installationszonen – waagerecht 15–45 cm unter der Decke / über dem Boden, senkrecht 10–30 cm neben Türen, Fenstern, Ecken.) Wo ist Bad, Küche, Heizkörper → Rohre?",
        "<b>Akku voll, Gerät einschalten</b>, richtigen Wandtyp einstellen (Beton, Mauerwerk, Trockenbau, Holz). Falscher Modus = falsche Tiefe.",
        "<b>Kalibrieren</b> an einer Stelle, an der sicher nichts ist (laut Anleitung). Das Gerät flach auflegen, nicht kippen.",
        "<b>Waagerecht</b> langsam über die Wand ziehen – ca. 10 cm pro Sekunde, immer ganz flach. Bahnen mit ca. 10–15 cm Abstand.",
        "<b>Dann senkrecht</b> scannen. Rohre und Leitungen können in beide Richtungen laufen – oder schräg (Altbau!).",
        "<b>Jeden Fund markieren</b>: mit Bleistift ein ✕ oder ein Stück Malerkrepp. Farbe auf dem Display beachten (z. B. gelb = Spannung, blau = Kunststoff, braun = Holz – je nach Gerät).",
        "<b>Punkte verbinden</b>: Jetzt siehst du den Verlauf. Bei wichtigen Stellen Foto machen (beim D-tect 200 C direkt Screenshot) – für dich und den Kunden.",
        "<b>Breite bestimmen</b> (nächster Reiter) und <b>Sicherheitsabstand</b> einhalten, erst dann bohren.",
        "<b>Kurz vor dem Bohren:</b> Stromkreis trotzdem freischalten, wenn du nahe an einer Leitung bist. Bei Wasser: wissen, wo der Haupthahn ist.",
      ])}
      <div class="g-bild">${skizzeTiefe()}</div>` },
    { id: "breite", t: "📏 Breite von Holz, Profil, Rohr", html: () => `
      <p class="g-lead">Das Gerät zeigt die Mitte gut – die <b>Breite</b> bekommst du, indem du das Objekt <b>von beiden Seiten anfährst</b>.</p>
      <div class="g-bild">${skizzeBreite()}</div>
      ${ol([
        "Von <b>links</b> langsam anfahren. Sobald das Gerät anzeigt: an der Mittelkerbe oben einen <b>Strich</b> ziehen.",
        "Von <b>rechts</b> anfahren. Wieder Anzeige: zweiter <b>Strich</b>.",
        "Abstand zwischen den Strichen messen = <b>Breite</b>. Genau dazwischen = <b>Mitte</b>.",
        "Das Ganze 20–30 cm höher und tiefer wiederholen. So siehst du, ob das Objekt gerade oder schräg läuft.",
        "<b>Trockenbau:</b> Ständer stehen meist alle <b>62,5 cm</b> (manchmal 41,7 cm). Hast du einen gefunden, findest du den nächsten schnell. Beim D-tect 200 C gibt es dafür eine Abstandsanzeige.",
        "<b>Rohre:</b> immer mit Sicherheitsabstand rechnen – mind. 2–3 cm je Seite, bei Heizungs- oder Gasrohren lieber mehr. Wenn unklar: woanders bohren.",
      ])}
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Was</th><th>Typische Breite</th><th>Tipp</th></tr></thead><tbody>
        <tr><td><b>Holzständer</b></td><td>6–8 cm (Altbau auch 10–12 cm)</td><td>Schraube in die Mitte</td></tr>
        <tr><td><b>Metall-CW-Profil</b></td><td>5 / 7,5 / 10 cm</td><td>Hohlraumdose neben dem Profil setzen</td></tr>
        <tr><td><b>Wasserrohr Kunststoff/Verbund</b></td><td>1,6–2,6 cm (+ Dämmung)</td><td>mit Dämmung wirkt es breiter</td></tr>
        <tr><td><b>Heizungsrohr</b></td><td>1,5–3 cm, oft paarweise (Vor- und Rücklauf)</td><td>zwei Rohre nebeneinander erwarten</td></tr>
        <tr><td><b>Leitung NYM</b></td><td>ca. 1 cm, oft mehrere nebeneinander</td><td>unter ca. 4 cm Abstand sieht das Gerät sie als eine</td></tr>
      </tbody></table></div>` },
    { id: "grenzen", t: "⚠️ Grenzen & Fehler", html: () => `
      <div class="note warn">⚠️ <b>Kein Gerät sieht alles.</b> Der Scanner senkt das Risiko stark – er ersetzt nicht Mitdenken, Installationszonen und Freischalten.</div>
      <h4>Wo die Geräte schlecht messen</h4><ul>
        <li><b>Nasse oder frische Wände</b> (neuer Putz, junger Beton, Estrich) – Radar wird gestört. Tiefe ist dann viel kleiner.</li>
        <li><b>Alu-Folie / Dampfsperre</b>, Metallgitter im Putz, Fliesen mit Metall-Glanz – das Gerät sieht nur das Metall.</li>
        <li><b>Leere Kunststoffrohre</b> und <b>Leerrohre</b> – schwächeres Signal: langsamer scannen, mehrfach.</li>
        <li><b>Fußbodenheizung / Wandheizung</b> – viele Rohre dicht nebeneinander. Lieber Plan vom Kunden holen.</li>
        <li><b>Ecken, Türrahmen, Heizkörper daneben</b> – Metall in der Nähe stört. D-tect 120: Punktmessung nutzen.</li>
        <li><b>Leitungen, die nicht unter Spannung stehen</b>, zeigt die Spannungs-Anzeige nicht – Radar sieht sie aber trotzdem als Objekt.</li>
      </ul>
      <h4>Profi-Regeln beim Bohren</h4>${ol([
        "Nie direkt <b>senkrecht über oder unter</b> einer Dose oder einem Schalter bohren – dort läuft fast immer eine Leitung.",
        "Im Bad und in der Küche zuerst an <b>Wasser</b> denken, an der Außenwand an <b>Heizung</b>.",
        "Bohrtiefe begrenzen (Tiefenanschlag) – nur so tief wie nötig.",
        "Erst klein vorbohren, bei Widerstand oder Metallgeräusch sofort stoppen.",
        "Funde kurz fotografieren – falls später etwas ist, hast du einen Nachweis.",
      ])}
      <p class="hint">Allgemeine Praxishinweise ohne Gewähr – maßgeblich ist die Bedienungsanleitung des Herstellers.</p>` },
  ];

  let tab = "empf";
  A.register("ortung", { render(el) {
    const s = T.find((x) => x.id === tab) || T[0];
    el.innerHTML = `<header class="vh"><div><h2>🔍 Ortungsgerät – Rohre, Holz & Leitungen finden</h2><p class="muted">Die 3 besten Profi-Wandscanner, und wie du damit eine Wand sicher abscannst – mit Skizzen.</p></div></header>
      <div class="g-tabs">${T.map((x) => `<button class="chip ${x.id === tab ? "on" : ""}" data-t="${x.id}">${esc(x.t)}</button>`).join("")}</div>
      <div class="card g-card"><h3>${esc(s.t)}</h3><div class="g-text">${s.html()}</div></div>`;
    el.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { tab = b.dataset.t; A.refresh(); }));
  } });
})();

// ---- views-bx4.js
// Material & Werkzeug: „BX 4 – Nägel & Zubehör“ (#bx4) – was ein Elektriker für das Hilti BX 4-22 Akku-Bolzensetzgerät wirklich braucht.
// Hilti-Nummern laut hilti.de (Stand 12/2026), Bilder img/bx/ (Hilti-Produktfotos). Allgemeine Info, vor dem Kauf im Hilti-Shop prüfen.
(function () {
  const A = window.App; const { esc } = A;
  const I = "img/bx/";
  const hilti = (q) => "https://www.hilti.de/search?q=" + encodeURIComponent(q);

  const TEILE = [
    { b: "xp", n: "Betonnagel X-P 20 B4 MX", nr: "2361538", top: true,
      wo: "Beton (Decke, Wand, Boden)",
      was: "Dein Standard-Nagel – er steckt immer im Magazin. Mit ihm schießt du alle Kabel- und Rohrhalter auf Beton fest – und auch Lochband oder kleine Bleche direkt.",
      tipp: "Kürzer: X-P 17 B4 MX (2361537) für sehr harten, alten Beton. Länger: X-P 24 B4 MX (2361539), wenn etwas Dickeres drunter ist. Zum Start reicht eine Packung X-P 20." },
    { b: "ekb", n: "Kabelbügel X-EKB MX (02)", nr: "2388251 (X-EKB 8 MX)", top: true,
      wo: "Einzelnes Kabel an Decke oder Wand",
      was: "Bügel vorne auf das Gerät stecken, über das Kabel halten, abdrücken – der Nagel aus dem Magazin schießt ihn fest. Fertig. Ersetzt Bohren, Dübeln und Schelle schrauben. Das ist der Hauptgrund, warum Elektriker eine BX kaufen.",
      tipp: "Größe nach dem Kabel wählen (Zahl = Kabeldurchmesser in mm). Für NYM-J 3×1,5 / 5×1,5 passt die kleine Größe – im Hilti-Shop alle Größen ansehen." },
    { b: "ech", n: "Sammelhalter X-ECH 15 MX (02) / X-ECH 30 MX (02)", nr: "2388249 (15) · 2388250 (30)", top: true,
      wo: "Mehrere Kabel zusammen (Bündel)",
      was: "Haken, in den du mehrere Kabel einlegst und oben zuklippst. Ideal für Kabelwege an der Rohdecke, im Keller oder in der Tiefgarage.",
      tipp: "15er für kleine Bündel (ein paar NYM), 30er für dicke Bündel. Die Kabel kann man später wieder herausnehmen und neue dazulegen." },
    { b: "eksc", n: "Rohrschelle X-EKS MX (02) für Leerrohr 16 · 20 · 25 · 32", nr: "2388241 (19–20) · 2388242 (25) – im Shop prüfen", top: true,
      wo: "Leerrohr / Flexrohr auf Rohdecke, Boden oder Wand",
      was: "Rohrschelle für Leerrohre – vorne aufstecken, abdrücken, Rohr einklipsen. Damit legst du auf der Rohdecke vor dem Estrich oder Beton blitzschnell die Leerrohre fest.",
      tipp: "Am meisten brauchst du Größe 20 (M20-Rohr), dann 25. Das Bild zeigt eine ähnliche Hilti-Rohrschelle (X-EKSC)." },
    { b: "ect", n: "Kabelbinderhalter X-ECT MX", nr: "285709", top: false,
      wo: "Überall, wo du einen Kabelbinder brauchst",
      was: "Sockel vorne aufstecken und festschießen, dann einen normalen Kabelbinder durchziehen. Gut für dicke Kabel, Kabelbündel oder Rohre, die nicht in einen Bügel passen.",
      tipp: "Hilti listet ihn für die BX 4-22 auf den Auslandsseiten – vor dem Kauf im deutschen Shop kurz prüfen." },
    { b: "xs", n: "Stahlnagel X-S 14 B4 MX", nr: "2361536", top: false,
      wo: "Stahl (Träger, Stahlprofile)",
      was: "Für Stahlträger und Stahlprofile – zum Beispiel in der Tiefgarage oder Halle. Mit diesem Nagel nimmt Hilti auch die Kabelbügel, Sammelhalter und Rohrschellen auf Stahl.",
      tipp: "Nur kaufen, wenn du wirklich auf Stahl befestigst. Für Wohnungen brauchst du ihn fast nie." },
  ];

  const ANWENDUNG = [
    ["Kabel einzeln an der Betondecke", "Kabelbügel X-EKB", "ekb"],
    ["Mehrere Kabel als Bündel (Keller, Tiefgarage)", "Sammelhalter X-ECH 15 / 30", "ech"],
    ["Leerrohr auf der Rohdecke vor dem Estrich", "Rohrschelle X-EKS 20 / 25", "eksc"],
    ["Dickes Kabel oder Rohr mit Kabelbinder", "Kabelbinderhalter X-ECT", "ect"],
    ["Lochband, Blechwinkel, Halteblech auf Beton", "Betonnagel X-P 20 B4 (ohne Halter)", "xp"],
    ["Alles davon auf einem Stahlträger", "Stahlnagel X-S 14 B4 + Halter", "xs"],
  ];


  // ---------- Skizzen (für Dummies) ----------
  const BETON = `<rect x="0" y="0" width="260" height="34" fill="#8a8f96"/><g stroke="#6b7078" stroke-width="2">${[10,40,70,100,130,160,190,220,250].map((x) => `<line x1="${x}" y1="0" x2="${x - 22}" y2="34"/>`).join("")}</g><text x="8" y="22" fill="#fff" font-size="13" font-weight="700">BETON-DECKE</text>`;
  const NAGEL = (x, y) => `<rect x="${x - 2}" y="${y - 22}" width="4" height="26" fill="#d9dde2" stroke="#444"/><rect x="${x - 6}" y="${y}" width="12" height="4" fill="#d9dde2" stroke="#444"/>`;
  const sk = (inhalt, h = 150) => `<svg viewBox="0 0 260 ${h}" class="bx-svg" role="img">${BETON}${inhalt}</svg>`;
  const SKIZZEN = [
    ["1 · Halter vorne aufstecken", sk(`<rect x="95" y="70" width="70" height="78" rx="8" fill="#d0021b"/><text x="130" y="115" fill="#fff" font-size="12" text-anchor="middle" font-weight="700">BX 4</text>
      <rect x="118" y="52" width="24" height="20" fill="#333"/><path d="M104 46 h52 v8 h-52z" fill="#bfc4ca" stroke="#555"/><text x="186" y="52" fill="#f2c200" font-size="12">← Halter</text>
      <path d="M200 92 l-30 -36" stroke="#f2c200" stroke-width="3" marker-end="url(#pf)"/><defs><marker id="pf" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8z" fill="#f2c200"/></marker></defs>`)],
    ["2 · Senkrecht an die Decke drücken", sk(`<rect x="95" y="78" width="70" height="70" rx="8" fill="#d0021b"/><rect x="118" y="44" width="24" height="34" fill="#333"/><path d="M104 36 h52 v8 h-52z" fill="#bfc4ca" stroke="#555"/>
      <text x="22" y="100" fill="#f2c200" font-size="12">senkrecht!</text><path d="M130 146 v-6" stroke="#f2c200" stroke-width="3"/><text x="168" y="120" fill="#f2c200" font-size="12">↑ fest drücken</text>`)],
    ["3 · Abdrücken – fertig", sk(`${NAGEL(130, 34)}<path d="M100 34 h60 v10 h-60z" fill="#bfc4ca" stroke="#555"/><circle cx="130" cy="56" r="12" fill="#3a3f45" stroke="#999"/><text x="130" y="60" fill="#fff" font-size="9" text-anchor="middle">Kabel</text>
      <text x="130" y="100" fill="#3ecf7a" font-size="14" text-anchor="middle" font-weight="700">✓ Nagel sitzt im Beton</text>`, 120)],
  ];
  const ARTEN = [
    ["ekb", "Kabelbügel X-EKB", "Ein Kabel liegt unter dem Bügel. Erst das Kabel an die Decke halten, Bügel drüber, abdrücken.", sk(`${NAGEL(70, 34)}${NAGEL(190, 34)}<path d="M60 38 h20 q0 30 30 30 h40 q30 0 30 -30 h20" fill="none" stroke="#bfc4ca" stroke-width="8"/><circle cx="130" cy="52" r="14" fill="#3a3f45"/><text x="130" y="56" fill="#fff" font-size="9" text-anchor="middle">NYM</text>`, 100)],
    ["ech", "Sammelhalter X-ECH", "Haken an die Decke schießen, dann mehrere Kabel einlegen und oben zuklippen. Später kann man Kabel dazulegen.", sk(`${NAGEL(130, 34)}<path d="M130 38 v12 h-50 v60 h100 v-40" fill="none" stroke="#bfc4ca" stroke-width="7"/>${[95,115,135,155].map((x) => `<circle cx="${x}" cy="98" r="9" fill="#3a3f45"/>`).join("")}${[105,125,145].map((x) => `<circle cx="${x}" cy="82" r="9" fill="#3a3f45"/>`).join("")}<text x="184" y="74" fill="#f2c200" font-size="11">← zuklippen</text>`, 125)],
    ["eksc", "Rohrschelle X-EKS", "Schelle an Decke/Boden schießen, dann das Leerrohr einfach von unten einklipsen.", sk(`${NAGEL(130, 34)}<path d="M104 38 h52 v8 h-52z" fill="#bfc4ca"/><path d="M100 48 a30 30 0 1 0 60 0" fill="none" stroke="#bfc4ca" stroke-width="7"/><circle cx="130" cy="66" r="22" fill="none" stroke="#9aa0a6" stroke-width="6" stroke-dasharray="6 4"/><text x="130" y="70" fill="#fff" font-size="10" text-anchor="middle">Leerrohr</text><text x="168" y="112" fill="#f2c200" font-size="11">↑ einklipsen</text>`, 120)],
    ["ect", "Kabelbinderhalter X-ECT", "Sockel an die Decke schießen, dann einen normalen Kabelbinder durchziehen und um Kabel oder Rohr schließen.", sk(`${NAGEL(130, 34)}<path d="M112 38 h36 v14 h-36z" fill="#bfc4ca"/><ellipse cx="130" cy="74" rx="34" ry="24" fill="none" stroke="#f2f2f2" stroke-width="4"/><circle cx="118" cy="74" r="11" fill="#3a3f45"/><circle cx="142" cy="74" r="11" fill="#3a3f45"/><text x="170" y="80" fill="#f2c200" font-size="11">Kabelbinder</text>`, 110)],
  ];

  function render(el) {
    el.innerHTML = `<header class="vh"><div><h2>📌 BX 4-22 – Nägel & Zubehör</h2><p class="muted">Was ein Elektriker für das Hilti BX 4-22 wirklich kauft – nur die 6 wichtigen Teile. Zeit sparen statt bohren und dübeln.</p></div>
      <div class="row wrap"><a class="btn ghost" href="#werkzeug">🔧 Mein Werkzeug</a></div></header>
      <div class="card bx-kopf"><img src="${I}bx4.jpg" alt="Hilti BX 4-22" loading="lazy"><div>
        <h3>Wofür die BX 4-22 gut ist – und wofür nicht</h3>
        <ul class="wa-ul">
          <li>✅ <b>Beton</b> (Decke, Wand, Boden) und <b>Stahl</b> – dafür ist sie gebaut. Ein Druck, fertig – kein Bohrloch, kein Staub, kein Dübel.</li>
          <li>❌ <b>Holz</b> – nicht nageln. Dafür Tacker oder Nagelschellen (siehe unten).</li>
          <li>⚠️ <b>Ziegel, Lochstein, Porenbeton, Putz</b> – hält oft nicht oder bricht aus. Dort lieber dübeln.</li>
          <li>💡 <b>So geht's:</b> Im Magazin steckt immer der Nagelstreifen (Beton: X-P B4, Stahl: X-S B4). Den Halter (Bügel, Schelle, Sammelhalter) steckst du vorne auf – ein Druck, und der Nagel schießt ihn fest. Ohne Halter nagelt sie direkt (z. B. Lochband).</li>
        </ul></div></div>


      <div class="card" id="bx-skizzen"><h3>✏️ So geht's – Skizzen für Dummies</h3>
        <p class="muted">Im Magazin steckt der Nagelstreifen. Den Halter steckst du vorne auf – dann drei Schritte:</p>
        <div class="bx-skz">${SKIZZEN.map(([t, g]) => `<figure>${g}<figcaption>${t}</figcaption></figure>`).join("")}</div>
        <h4 class="gw-gruppe">Die 4 Halter – so sieht es fertig an der Decke aus</h4>
        <div class="bx-skz">${ARTEN.map(([b, t, x, g]) => `<figure><div class="bx-skz-kopf"><img src="${I + b}.jpg" alt=""><b>${esc(t)}</b></div>${g}<figcaption>${esc(x)}</figcaption></figure>`).join("")}</div>
        <ul class="wa-ul"><li>⚠️ <b>Schutzbrille</b> tragen – es können Splitter fliegen.</li><li>Nicht näher als ein paar Zentimeter an den Betonrand und nicht in Fugen oder Risse setzen.</li><li>Gerät immer <b>senkrecht</b> halten – schräg prallt der Nagel ab.</li><li>Hält ein Nagel nicht (Beton zu hart): kürzeren Nagel X-P 17 nehmen.</li></ul>
        <div class="row wrap"><a class="btn ghost sm" href="https://www.youtube.com/results?search_query=${encodeURIComponent("Hilti BX 4-22 Kabelbügel Sammelhalter setzen")}" target="_blank" rel="noopener">▶️ Videos: BX 4 in Aktion</a><a class="btn ghost sm" href="https://www.youtube.com/results?search_query=${encodeURIComponent("Hilti BX 3 X-EKB X-ECH electrical fastening")}" target="_blank" rel="noopener">▶️ Videos: Hilti Elektro-Befestigung</a></div></div>
      <div class="card"><h3>🎯 Was will ich befestigen? → das kaufen</h3>
        <div class="st-wahl">${ANWENDUNG.map(([a, b, i]) => `<a class="st-wahl-z" href="#bx4" data-ziel="bx-${i}"><img src="${I + i}.jpg" alt="" loading="lazy"><span>${esc(a)}</span><b>→ ${esc(b)}</b></a>`).join("")}</div></div>

      <h3 class="wz-gruppe">🛒 Die 6 Teile, die ein Elektriker wirklich braucht</h3>
      <div class="gw-grid st-grid">${TEILE.map((x) => `<div class="gw-w st-karte" id="bx-${x.b}">
        <div class="st-bilder"><img src="${I + x.b}.jpg" alt="" loading="lazy"></div>
        <div><b>${esc(x.n)}</b> ${x.top ? `<span class="pill ok">zuerst kaufen</span>` : `<span class="pill">bei Bedarf</span>`}
          <p class="st-p"><small class="muted">Wo:</small> <b>${esc(x.wo)}</b></p>
          <p class="st-p">${esc(x.was)}</p>
          <p class="st-p muted">💡 ${esc(x.tipp)}</p>
          <div class="st-mine"><div><small class="muted">Hilti-Nr.:</small> <b>${esc(x.nr)}</b></div><a class="btn ghost sm" href="${hilti(x.n.split(" /")[0])}" target="_blank" rel="noopener">Hilti-Shop ↗</a></div>
        </div></div>`).join("")}</div>

      <div class="card"><h3>✅ Mein Einkaufszettel zum Start</h3>
        <ol class="wa-ol">
          <li><b>Betonnagel X-P 20 B4 MX</b> – 1 Packung (2361538)</li>
          <li><b>Kabelbügel X-EKB MX (02)</b> – kleine Größe für NYM</li>
          <li><b>Sammelhalter X-ECH 15 MX (02)</b> (2388249)</li>
          <li><b>Rohrschelle X-EKS 20 MX (02)</b> für M20-Leerrohr</li>
        </ol>
        <p class="muted"><small>Damit deckst du fast alles in Wohnung, Keller und Rohbau ab. Kabelbinderhalter und Stahlnägel erst, wenn ein Auftrag es braucht. <b>Nicht nötig:</b> magnetische Metallhalter (X-EKB-FE / X-ECH-FE), Steckdübel (X-EA) und spezielle Nägel für Fassade oder Trockenbau.</small></p></div>

      <div class="card" id="bx-holz"><h3>🪵 Auf Holz – nicht mit der BX</h3>
        <ul class="wa-ul">
          <li><b>NYM-Kabel auf Holz:</b> Nagelschellen aus Kunststoff (der Nagel ist schon drin, einfach einschlagen) oder Kabelschellen mit Schraube. Schnell und erlaubt.</li>
          <li><b>Dünne Kabel</b> (Klingeldraht, Netzwerk-, Lautsprecher- und Telefonkabel): Kabeltacker mit runden Klammern, z. B. <b>Arrow T25</b>.</li>
          <li>⚠️ <b>Keinen normalen Tacker auf NYM</b> – die spitzen Klammern drücken den Mantel ein oder schneiden ins Kabel.</li>
        </ul></div>
      <p class="muted"><small>Hilti-Nummern laut hilti.de, Stand 12/2026. Größen und Packungen vor dem Kauf im Hilti-Shop oder beim Hilti-Berater prüfen.</small></p>`;
    el.querySelectorAll("[data-ziel]").forEach((a) => (a.onclick = (ev) => { ev.preventDefault(); const z = el.querySelector("#" + a.dataset.ziel); if (z) { z.scrollIntoView({ behavior: "smooth", block: "center" }); z.classList.add("st-blink"); setTimeout(() => z.classList.remove("st-blink"), 1600); } }));
  }

  A.register("bx4", { render });
})();

// ---- views-fahrtinfo.js
// Anleitung „Fahrtenbuch & Belege“ mit Bildern: was trage ich wann ein? Läuft am Mac und in Slater Mobil (tools/mobil-geraete.py). (User, 20.12.2026)
// Allgemeine Hilfe, keine Steuerberatung. Keine persönlichen Daten: die Datei liegt auch online.
(function () {
  const A = window.App, { esc } = A;
  const F = { firma: "#2e9e5b", arbeit: "#2f6fde", privat: "#8a94a3" }, SP = { firma: "gesch.", arbeit: "Wohn./Arbeit", privat: "privat" };
  const TABS = [["start", "📋 So geht's"], ["faelle", "🚐 Beispiele Fahrten"], ["buch", "✍️ Papierbuch nötig?"], ["bewirtung", "🍽 Bewirtungsbeleg"], ["quittung", "🧾 Andere Belege"], ["papier", "📎 Lange Zettel & Abheften"], ["plan", "📅 Wann mache ich was?"], ["fehler", "⚠️ Fehler"]];
  let tab = "start", gruppe = "kunde";

  // ---------- Bilder ----------
  // Weg als Bild: Orte [Emoji, Name], Strecken [km, Spalte]
  function weg(orte, strecken) {
    const n = orte.length, b = 700, d = (b - 120) / (n - 1), X = (i) => 60 + i * d; let s = "";
    strecken.forEach(([k, sp], i) => { const x1 = X(i) + 42, x2 = X(i + 1) - 44, m = (x1 + x2) / 2; s += `<path d="M${x1} 62H${x2}" stroke="${F[sp]}" stroke-width="6" stroke-linecap="round"/><path d="M${x2 + 10} 62l-16 -10v20z" fill="${F[sp]}"/><rect x="${m - 34}" y="22" width="68" height="26" rx="13" fill="${F[sp]}"/><text x="${m}" y="40" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">${k} km</text><text x="${m}" y="90" text-anchor="middle" font-size="12.5" font-weight="600" fill="${F[sp]}">${SP[sp]}</text>`; });
    orte.forEach(([e, t], i) => { s += `<circle cx="${X(i)}" cy="62" r="34" fill="#fff" stroke="#1a1f27" stroke-width="3"/><text x="${X(i)}" y="74" text-anchor="middle" font-size="32">${e}</text><text x="${X(i)}" y="122" text-anchor="middle" font-size="15" font-weight="700" fill="#1a1f27">${esc(t)}</text>`; });
    return `<div class="g-bild"><svg class="gsvg" viewBox="0 0 ${b} 138" font-family="Inter, sans-serif"><rect width="${b}" height="138" rx="14" fill="#eef2f4"/>${s}</svg></div>`;
  }
  const zeilen = (z) => `<div class="fi-zeilen">${z.map(([r, zw, k, sp]) => `<div class="fi-z" style="border-left-color:${F[sp]}"><div><small>Route und Ziel</small><b>${esc(r)}</b></div><div><small>Zweck, Person</small><b>${esc(zw)}</b></div><div><small>km</small><b>${k} <em style="background:${F[sp]}">${SP[sp]}</em></b></div></div>`).join("")}</div>`;
  const box = (art, t, x) => `<div class="g-box ${art}"><b>${t}</b><p>${x}</p></div>`;
  const liste = (a) => `<ul class="g-list">${a.map((x) => `<li>${x}</li>`).join("")}</ul>`, schritte = (a) => `<ol class="g-steps">${a.map((x) => `<li>${x}</li>`).join("")}</ol>`;
  const H = ["🏠", "Zuhause"], K = ["🔧", "Kunde"], ZH = "Zuhause", MU = "Musterstr. 5, 80331 München";

  // ---------- Beispiele ----------
  const G = [["kunde", "🔧 Kunde"], ["einkauf", "🛒 Einkauf"], ["essen", "🍽 Essen"], ["arbeit", "🏢 Arbeit"], ["amt", "📍 Sonstiges"], ["privat", "🏠 Privat"]];
  const FAELLE = [
    { g: "kunde", t: "Zum Kunden und zurück", knopf: "🔧 Zum Kunden · hin und zurück", o: [H, K, H], s: [[12, "firma"], [12, "firma"]], z: [[`${ZH} → ${MU}`, "Elektroarbeiten Küche, Familie Muster", 12, "firma"], [`${MU} → ${ZH}`, "Rückfahrt Familie Muster", 12, "firma"]], n: "Hin und zurück sind immer <b>zwei Zeilen</b>. In der App reicht ein Tipp." },
    { g: "kunde", t: "Nur anschauen: Aufmaß oder Angebot", knopf: "🔧 Zum Kunden · „Aufmaß / Angebot“", o: [H, K, H], s: [[8, "firma"], [8, "firma"]], z: [[`${ZH} → ${MU}`, "Aufmaß für Angebot, Herr Muster", 8, "firma"]], n: "Zählt auch, wenn du den Auftrag <b>nicht</b> bekommst." },
    { g: "kunde", t: "Zwei Kunden hintereinander", knopf: "🔧 Kunde 1 · nur hin, dann 🔧 Kunde 2 · nur hin, dann 🏠 Zurück nach Hause", o: [H, ["🔧", "Kunde 1"], ["🔧", "Kunde 2"], H], s: [[10, "firma"], [6, "firma"], [14, "firma"]], z: [[`${ZH} → ${MU}`, "E-Check, Familie Muster", 10, "firma"], [`${MU} → Beispielweg 2, 80469 München`, "Reparatur, Frau Beispiel", 6, "firma"], [`Beispielweg 2 → ${ZH}`, "Rückfahrt Frau Beispiel", 14, "firma"]], n: "Jede Strecke ist eine eigene Zeile, weil jedes Ziel eine Adresse braucht." },
    { g: "kunde", t: "Kunde war nicht da", knopf: "🔧 Zum Kunden · Wofür? „Termin, Kunde nicht angetroffen“", o: [H, K, H], s: [[12, "firma"], [12, "firma"]], z: [[`${ZH} → ${MU}`, "Termin Familie Muster, nicht angetroffen", 12, "firma"]], n: "Zählt trotzdem. Schreib dazu, warum du dort warst." },
    { g: "kunde", t: "Reklamation oder Nacharbeit", knopf: "🔧 Zum Kunden · Wofür? „Reklamation / Nachbesserung“", o: [H, K, H], s: [[12, "firma"], [12, "firma"]], z: [[`${ZH} → ${MU}`, "Nachbesserung Schalter, Familie Muster", 12, "firma"]], n: "Auch wenn du kein Geld dafür bekommst: Es ist eine Firmenfahrt." },
    { g: "kunde", t: "Notfall in der Nacht", knopf: "🔧 Zum Kunden · Wofür? „Notdienst“", o: [H, K, H], s: [[9, "firma"], [9, "firma"]], z: [[`${ZH} → ${MU}`, "Notdienst Stromausfall, Frau Muster", 9, "firma"]], n: "Nach Mitternacht gilt das neue Datum. Keine Zeit? <b>„Nur merken“</b> antippen." },
    { g: "kunde", t: "Auf dem Rückweg noch privat einkaufen", knopf: "🔧 Kunde · nur hin, dann 🔧 oder 🏠 einzeln", o: [H, K, ["🛍", "Supermarkt"], H], s: [[12, "firma"], [3, "privat"], [11, "privat"]], z: [[`${ZH} → ${MU}`, "Elektroarbeiten, Familie Muster", 12, "firma"], ["–", "Privatfahrt", 14, "privat"]], n: "Liegt der Laden <b>direkt am Heimweg</b>, bleibt der Heimweg eine Firmenfahrt. Nur der <b>Umweg</b> ist privat. Im Zweifel privat, das ist die sichere Seite." },
    { g: "einkauf", t: "Zum Baumarkt, Material für einen Kunden", knopf: "🛒 Material holen · Laden antippen · Kunde dazu", o: [H, ["🛒", "Baumarkt"], H], s: [[5, "firma"], [5, "firma"]], z: [[`${ZH} → OBI, Beispielstr. 10, München`, "Material einkaufen für Familie Muster", 5, "firma"]], n: "Danach gleich <b>den Kassenzettel fotografieren</b>. Die App fragt dich." },
    { g: "einkauf", t: "Baumarkt, dann zum Kunden, dann heim", knopf: "🛒 Material · nur hin, 🔧 Kunde · nur hin, 🏠 Zurück nach Hause", o: [H, ["🛒", "Baumarkt"], K, H], s: [[5, "firma"], [9, "firma"], [12, "firma"]], z: [[`${ZH} → OBI, Beispielstr. 10`, "Material einkaufen für Familie Muster", 5, "firma"], [`OBI → ${MU}`, "Elektroarbeiten, Familie Muster", 9, "firma"], [`${MU} → ${ZH}`, "Rückfahrt Familie Muster", 12, "firma"]], n: "Der häufigste Fall: drei Strecken, drei Zeilen." },
    { g: "einkauf", t: "Großhändler, Werkzeug oder Vorrat", knopf: "🛒 Material holen · Kunde leer lassen", o: [H, ["🏬", "Großhändler"], H], s: [[11, "firma"], [11, "firma"]], z: [[`${ZH} → Großhändler, Beispielring 4`, "Abholung Kabel und Dosen, Vorrat", 11, "firma"]], n: "Kein Kunde dabei? Dann schreib, <b>was</b> du geholt hast." },
    { g: "einkauf", t: "Im Baumarkt auch Privates gekauft", knopf: "🛒 Material holen", o: [H, ["🛒", "Baumarkt"], H], s: [[5, "firma"], [5, "firma"]], z: [[`${ZH} → OBI, Beispielstr. 10`, "Material einkaufen für Familie Muster", 5, "firma"]], n: "War die Firma der Grund, bleibt es eine Firmenfahrt. <b>Aber an der Kasse trennen:</b> zwei Zettel, einer für die Firma, einer privat." },
    { g: "einkauf", t: "Ware umtauschen oder Reklamation", knopf: "🛒 Material holen · „Ware umtauschen“", o: [H, ["↩️", "Laden"], H], s: [[5, "firma"], [5, "firma"]], z: [[`${ZH} → OBI, Beispielstr. 10`, "Umtausch Leuchte, Familie Muster", 5, "firma"]], n: "Den Gutschrift-Zettel auch fotografieren." },
    { g: "essen", t: "Mit dem Kunden ins Café oder Restaurant", knopf: "🍽 Essen mit Kunde · danach Bewirtungsbeleg", o: [H, ["🍽", "Restaurant"], H], s: [[10, "firma"], [10, "firma"]], z: [[`${ZH} → Café Muster, Beispielplatz 1`, "Besprechung Auftrag Küche, Herr Muster", 10, "firma"]], n: "Auch ein Kaffee zählt. Aber nur <b>mit Bewirtungsbeleg</b>, siehe Reiter 🍽." },
    { g: "essen", t: "Vom Kunden zusammen zum Essen", knopf: "🔧 Kunde · nur hin, 🍽 Essen · nur hin, 🏠 Zurück nach Hause", o: [H, K, ["🍽", "Restaurant"], H], s: [[12, "firma"], [2, "firma"], [11, "firma"]], z: [[`${ZH} → ${MU}`, "Elektroarbeiten, Familie Muster", 12, "firma"], ["Musterstr. 5 → Gasthaus Muster", "Besprechung Auftrag Bad, Herr Muster", 2, "firma"], [`Gasthaus Muster → ${ZH}`, "Rückfahrt", 11, "firma"]], n: "Warst du 2 Stunden dort? Die Dauer muss nicht ins Buch. Wichtig sind Anlass und Namen." },
    { g: "essen", t: "Allein Mittag essen", knopf: "kein Beleg nötig", o: [K, ["🥪", "Imbiss"], K], s: [[1, "privat"], [1, "privat"]], z: [["–", "Privatfahrt", 2, "privat"]], n: "Allein essen ist <b>privat</b>, auch während der Arbeit. Bist du über 8 Stunden für die Firma unterwegs, kann es eine Pauschale geben: Steuerberaterin fragen." },
    { g: "arbeit", t: "Zur Hauptarbeit und zurück", knopf: "🏢 Arbeit · freitags oder am Jahresende, die Tage sind schon angekreuzt", o: [H, ["🏢", "Arbeit"], H], s: [[15, "arbeit"], [15, "arbeit"]], z: [["Zuhause → Arbeitgeber", "Arbeitsweg", 15, "arbeit"], ["Arbeitgeber → Zuhause", "Arbeitsweg", 15, "arbeit"]], n: "Gehört in deine <b>private</b> Steuer, nicht in die Firma. <b>Homeoffice, Urlaub, krank: Tag abwählen.</b>" },
    { g: "arbeit", t: "Nach der Arbeit direkt zum Kunden", knopf: "🏢 Arbeit „Trotzdem eine Fahrt“ · nur hin, 🔧 Kunde · nur hin, 🏠 Zurück", o: [H, ["🏢", "Arbeit"], K, H], s: [[15, "arbeit"], [9, "firma"], [12, "firma"]], z: [["Zuhause → Arbeitgeber", "Arbeitsweg", 15, "arbeit"], [`Arbeitgeber → ${MU}`, "Elektroarbeiten, Familie Muster", 9, "firma"], [`${MU} → ${ZH}`, "Rückfahrt Familie Muster", 12, "firma"]], n: "Der Arbeitsweg zählt an dem Tag nur <b>halb</b>, weil du nicht direkt heimgefahren bist. Die App rechnet das von selbst." },
    { g: "amt", t: "Zähler anmelden, Stadtwerke, Netzbetreiber", knopf: "📍 Andere Firmenfahrt", o: [H, ["⚡", "Netzbetreiber"], H], s: [[8, "firma"], [8, "firma"]], z: [[`${ZH} → Stadtwerke, Beispielstr. 1`, "Zähleranmeldung Familie Muster", 8, "firma"]], n: "Immer dazuschreiben, für welchen Kunden." },
    { g: "amt", t: "Steuerberaterin, Bank, Post, Handwerkskammer", knopf: "📍 Andere Firmenfahrt", o: [H, ["📮", "Post / Bank"], H], s: [[3, "firma"], [3, "firma"]], z: [[`${ZH} → Steuerbüro, Beispielstr. 3`, "Besprechung Jahresabschluss", 3, "firma"]], n: "Nur, wenn es um die <b>Firma</b> geht. Private Post ist privat." },
    { g: "amt", t: "Kurs, Messe, Schulung", knopf: "📍 Andere Firmenfahrt · „Kurs“", o: [H, ["🎓", "Kurs"], H], s: [[22, "firma"], [22, "firma"]], z: [[`${ZH} → Innung, Beispielstr. 8`, "Kurs DIN VDE 0100", 22, "firma"]], n: "Teilnahme-Bescheinigung in <b>09 Prüfungen & Kurse</b> ablegen. Parkschein fotografieren." },
    { g: "amt", t: "Messgerät zum Kalibrieren bringen", knopf: "📍 Andere Firmenfahrt", o: [H, ["📟", "Kalibrierung"], H], s: [[18, "firma"], [18, "firma"]], z: [[`${ZH} → Prüflabor, Beispielstr. 9`, "Messgerät zur Kalibrierung", 18, "firma"]], n: "" },
    { g: "amt", t: "Wertstoffhof, alte Kabel entsorgen", knopf: "📍 Andere Firmenfahrt", o: [H, ["♻️", "Wertstoffhof"], H], s: [[4, "firma"], [4, "firma"]], z: [[`${ZH} → Wertstoffhof, Beispielstr. 6`, "Entsorgung Altmaterial Familie Muster", 4, "firma"]], n: "Quittung über die Gebühr fotografieren." },
    { g: "amt", t: "Tanken, Waschen, Werkstatt, TÜV", knopf: "🏠 Privat (solange das Auto privat ist)", o: [H, ["⛽", "Tankstelle"], H], s: [[2, "privat"], [2, "privat"]], z: [["–", "Privatfahrt (Tanken)", 4, "privat"]], n: "Tankst du <b>unterwegs zum Kunden</b>, ist es keine Extra-Fahrt. Tankbeleg immer fotografieren." },
    { g: "privat", t: "Urlaub, Sport, Familie, Einkaufen", knopf: "🏠 Privat · nur Kilometer", o: [H, ["⚽", "privat"], H], s: [[20, "privat"], [20, "privat"]], z: [["–", "Privatfahrt", 40, "privat"]], n: "Kein Ziel, kein Grund nötig. Nur die Kilometer, damit <b>keine Lücke</b> im Tacho ist." },
    { g: "privat", t: "Jemand anderes fährt dein Auto", knopf: "🏠 Privat", o: [H, ["🚗", "unterwegs"], H], s: [[7, "privat"], [7, "privat"]], z: [["–", "Privatfahrt, gefahren von: Name", 14, "privat"]], n: "Im Papierbuch gibt es dafür die Spalte „Name Fahrer/in“." },
    { g: "privat", t: "Vergessen einzutragen", knopf: "🔢 Tacho vergleichen (nur beim genauen Weg)", o: [["❓", "109.200"], ["🔢", "109.260"]], s: [[60, "privat"]], z: [["–", "Privatfahrt (Tacho-Abgleich)", 60, "privat"]], n: "Weißt du noch, dass es ein Kunde war? Dann <b>zuerst die Firmenfahrt</b> mit dem richtigen Datum eintragen, erst danach den Rest als privat. <b>Nie etwas erfinden.</b>" },
  ];

  // ---------- Bewirtungsbeleg: Rechnung und Rückseite ----------
  const pkt = (n, x, y) => `<circle cx="${x}" cy="${y}" r="13" fill="#2f6fde"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${n}</text>`;
  const RECHNUNG = `<div class="g-bild"><svg class="gsvg" viewBox="0 0 700 520" font-family="Inter, sans-serif"><rect width="700" height="520" rx="14" fill="#dfe5e9"/>
    <path d="M40 24H310V476${Array.from({ length: 18 }, (_, i) => `l-15 ${i % 2 ? 10 : -10}`).join("")}Z" fill="#fff"/>
    <text x="175" y="58" text-anchor="middle" font-size="18" font-weight="800">Café Muster</text><text x="175" y="78" text-anchor="middle" font-size="12">Beispielplatz 1, 80331 München</text><path d="M60 92H290" stroke="#999" stroke-dasharray="4 4"/>
    <text x="60" y="116" font-size="13">21.12.2026</text><text x="290" y="116" text-anchor="end" font-size="13">Tisch 4</text>
    ${[["2 Schnitzel", "37,80"], ["1 Wasser", "3,90"], ["1 Apfelschorle", "4,40"], ["2 Cappuccino", "7,80"]].map(([a, b], i) => `<text x="60" y="${152 + i * 26}" font-size="14">${a}</text><text x="290" y="${152 + i * 26}" text-anchor="end" font-size="14">${b}</text>`).join("")}
    <path d="M60 250H290" stroke="#999" stroke-dasharray="4 4"/><text x="60" y="280" font-size="18" font-weight="800">Summe</text><text x="290" y="280" text-anchor="end" font-size="18" font-weight="800">53,90 €</text><text x="60" y="304" font-size="11.5">enthaltene MwSt …</text>
    <rect x="60" y="322" width="64" height="64" fill="#1a1f27"/><path d="M68 330h16v16h-16zM100 330h16v16h-16zM68 362h16v16h-16zM96 358h8v8h-8zM108 370h8v8h-8zM92 342h6v6h-6z" fill="#fff"/><text x="134" y="346" font-size="11.5">TSE-Signatur</text><text x="134" y="364" font-size="11.5">Beleg-Nr. 4711</text>
    <text x="60" y="424" font-size="13" font-style="italic" fill="#2f6fde">Trinkgeld 5,00 € erhalten</text><path d="M214 428q20 -18 34 0t30 -4" stroke="#2f6fde" stroke-width="2" fill="none"/>
    ${pkt(1, 40, 52)}${pkt(2, 40, 112)}${pkt(3, 40, 186)}${pkt(4, 40, 274)}${pkt(5, 40, 354)}${pkt(6, 40, 420)}
    <g font-size="15" fill="#1a1f27"><text x="340" y="46" font-size="19" font-weight="800">Das muss auf die Rechnung</text>
    ${[["Name und Adresse vom Restaurant", ""], ["Datum", ""], ["Jede Speise und jedes Getränk einzeln", "„Speisen und Getränke“ reicht nicht"], ["Summe mit Mehrwertsteuer", "über 250 €: auch dein Name und Adresse"], ["Gedruckt aus der Kasse, nicht von Hand", ""], ["Trinkgeld: vom Kellner bestätigen lassen", "kurz draufschreiben und unterschreiben"]].map(([a, b], i) => `${pkt(i + 1, 356, 86 + i * 68)}<text x="380" y="${91 + i * 68}" font-weight="700">${a}</text><text x="380" y="${111 + i * 68}" font-size="13" fill="#5d6673">${b}</text>`).join("")}</g></svg></div>`;
  const FORMULAR = `<div class="g-bild"><svg class="gsvg" viewBox="0 0 700 470" font-family="Inter, sans-serif"><rect width="700" height="470" rx="14" fill="#dfe5e9"/><rect x="36" y="20" width="628" height="430" rx="8" fill="#fff"/><text x="60" y="56" font-size="22" font-weight="800">Bewirtungsbeleg</text>
    ${[["Tag", "21.12.2026"], ["Ort", "Café Muster, Beispielplatz 1, München"], ["Teilnehmer", "ich selbst (Firma), Thomas Muster (Kunde)"], ["Anlass", "Besprechung Elektroinstallation Küche, Angebot 0012"], ["Betrag", "53,90 € + 5,00 € Trinkgeld = 58,90 €"]].map(([a, b], i) => `${pkt(i + 1, 72, 96 + i * 60)}<text x="98" y="${91 + i * 60}" font-size="13" fill="#5d6673">${a}</text><text x="98" y="${112 + i * 60}" font-size="17" font-weight="700" fill="#1b4ea3">${b}</text><path d="M98 ${122 + i * 60}H640" stroke="#d3d8dd"/>`).join("")}
    ${pkt(6, 72, 402)}<path d="M100 414q22 -34 34 -6t30 -8 26 6 40 -10" stroke="#1b4ea3" stroke-width="3" fill="none"/><path d="M98 424H330" stroke="#1a1f27"/><text x="98" y="440" font-size="12.5" fill="#5d6673">Deine Unterschrift</text></svg></div>`;
  const HANDY = (t) => `<div class="g-bild"><svg class="gsvg" viewBox="0 0 700 300" font-family="Inter, sans-serif"><rect width="700" height="300" rx="14" fill="#eef2f4"/>${t.map(([e, a, b], i) => { const x = 22 + i * 228; return `<rect x="${x}" y="20" width="200" height="206" rx="22" fill="#0f141b"/><rect x="${x + 10}" y="34" width="180" height="178" rx="12" fill="#18202a"/><text x="${x + 100}" y="110" text-anchor="middle" font-size="54">${e}</text><rect x="${x + 22}" y="150" width="156" height="42" rx="10" fill="#ffd23c"/><text x="${x + 100}" y="177" text-anchor="middle" font-size="${a.length > 16 ? 13 : 15}" font-weight="800" fill="#1a1400">${a}</text><circle cx="${x + 18}" cy="252" r="13" fill="#2f6fde"/><text x="${x + 18}" y="257" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${i + 1}</text><text x="${x + 40}" y="257" font-size="14" font-weight="600" fill="#1a1f27">${b}</text>${i < 2 ? `<path d="M${x + 206} 124h14m-7 -7 8 7 -8 7" stroke="#1a1f27" stroke-width="3" fill="none"/>` : ""}`; }).join("")}</svg></div>`;

  const zettel = (x, y, w, h, n) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="#b9c0c7"/>${Array.from({ length: n }, (_, i) => `<path d="M${x + 10} ${y + 18 + i * ((h - 30) / n)}h${w * (i % 3 ? 0.5 : 0.35)}M${x + w - 28} ${y + 18 + i * ((h - 30) / n)}h18" stroke="#8d96a1" stroke-width="2.5"/>`).join("")}`;
  const LANG = `<div class="g-bild"><svg class="gsvg" viewBox="0 0 700 430" font-family="Inter, sans-serif"><rect width="700" height="430" rx="14" fill="#dfe5e9"/>${zettel(90, 16, 130, 398, 26)}
    ${[[10, "1", "#2e9e5b"], [142, "2", "#2f6fde"], [274, "3", "#ee8a14"]].map(([y, n, c], i) => `<rect x="${70 - i * 4}" y="${y}" width="${170 + i * 8}" height="152" rx="8" fill="none" stroke="${c}" stroke-width="4" stroke-dasharray="10 6"/><circle cx="${58 - i * 4}" cy="${y + 76}" r="15" fill="${c}"/><text x="${58 - i * 4}" y="${y + 82}" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${n}</text>`).join("")}
    <g font-size="16" fill="#1a1f27"><text x="290" y="50" font-size="20" font-weight="800">Langer Zettel: mehrere Fotos</text><text x="290" y="92" font-weight="700" fill="#2e9e5b">Foto 1: oben</text><text x="290" y="114" font-size="14">Laden, Adresse, Datum</text><text x="290" y="170" font-weight="700" fill="#2f6fde">Foto 2: Mitte</text><text x="290" y="192" font-size="14">alle Sachen einzeln</text><text x="290" y="248" font-weight="700" fill="#ee8a14">Foto 3: unten</text><text x="290" y="270" font-size="14">Summe, Mehrwertsteuer, Kassen-Nummer</text>
    <rect x="290" y="304" width="380" height="92" rx="12" fill="#fff6d6"/><text x="306" y="334" font-weight="800">Die Fotos überlappen ein Stück.</text><text x="306" y="358" font-size="14">2 bis 3 Zeilen sind auf beiden Fotos.</text><text x="306" y="380" font-size="14">So sieht man, dass nichts fehlt.</text></g></svg></div>`;
  const KLEBEN = `<div class="g-bild"><svg class="gsvg" viewBox="0 0 700 400" font-family="Inter, sans-serif"><rect width="700" height="400" rx="14" fill="#dfe5e9"/><rect x="50" y="20" width="262" height="360" rx="4" fill="#fff" stroke="#8d96a1" stroke-width="2"/><circle cx="68" cy="155" r="8" fill="#dfe5e9" stroke="#8d96a1"/><circle cx="68" cy="245" r="8" fill="#dfe5e9" stroke="#8d96a1"/>
    <text x="180" y="46" text-anchor="middle" font-size="13" font-weight="700">Dezember 2026 · Material</text>${zettel(96, 62, 88, 150, 8)}${zettel(204, 62, 88, 110, 6)}${zettel(96, 232, 88, 120, 7)}${zettel(204, 192, 88, 160, 9)}
    ${[[96, 62], [204, 62], [96, 232], [204, 192]].map(([x, y]) => `<rect x="${x + 20}" y="${y - 7}" width="48" height="12" fill="#ffd23c" opacity=".85"/>`).join("")}
    <g font-size="15" fill="#1a1f27"><text x="340" y="50" font-size="20" font-weight="800">Nie den Zettel lochen!</text>${[["Zettel auf ein A4-Blatt kleben", "nur oben am Rand, wo nichts steht"], ["Das A4-Blatt lochen", "so geht keine Zahl kaputt"], ["Oben Monat und Thema draufschreiben", "zum Beispiel „Dezember, Material“"], ["Kein Klebeband über die Schrift", "sie verschwindet darunter"]].map(([a, b], i) => `${pkt(i + 1, 356, 96 + i * 72)}<text x="380" y="${100 + i * 72}" font-weight="700">${a}</text><text x="380" y="${120 + i * 72}" font-size="13.5" fill="#5d6673">${b}</text>`).join("")}</g></svg></div>`;

  const RECHNUNG_JAHR = `<div class="g-bild"><svg class="gsvg" viewBox="0 0 700 210" font-family="Inter, sans-serif"><rect width="700" height="210" rx="14" fill="#eef2f4"/><text x="30" y="36" font-size="16" font-weight="800" fill="#1a1f27">Beispiel für ein Jahr</text><text x="30" y="66" font-size="14" fill="#1a1f27">1. Januar: <tspan font-weight="800">100.000 km</tspan></text><text x="670" y="66" text-anchor="end" font-size="14" fill="#1a1f27">31. Dezember: <tspan font-weight="800">113.000 km</tspan></text>
    ${[[30, 148, "firma", "3.000 km", "Firma", "du trägst ein"], [178, 345, "arbeit", "7.000 km", "Arbeitsweg", "ein Tipp"], [523, 147, "privat", "3.000 km", "Rest = privat", "automatisch"]].map(([x, w, k, a, b, c]) => `<rect x="${x}" y="82" width="${w - 4}" height="62" rx="8" fill="${F[k]}"/><text x="${x + w / 2 - 2}" y="110" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">${a}</text><text x="${x + w / 2 - 2}" y="131" text-anchor="middle" font-size="13" fill="#fff">${b}</text><text x="${x + w / 2 - 2}" y="168" text-anchor="middle" font-size="13.5" font-weight="700" fill="#1a1f27">${c}</text>`).join("")}<text x="350" y="194" text-anchor="middle" font-size="13" fill="#5d6673">113.000 − 100.000 = 13.000 km gefahren</text></svg></div>`;

  const INHALT = {
    start: () => `<div class="card"><h3>Muss ich jede Fahrt eintragen? Nein!</h3>${weg([H, ["🥐", "Bäcker"], ["🚉", "Bahnhof"], H], [[1, "privat"], [3, "privat"], [3, "privat"]])}<p><b>Bäcker, Kind zum Bahnhof, Einkaufen, Sport: einfach weglassen.</b> Alles, was du nicht einträgst, zählt automatisch als privat.</p>${RECHNUNG_JAHR}${schritte(["<b>Einmal am Anfang:</b> Kilometerstand eintragen.", "<b>Das Jahr über:</b> nur Kunde, Material holen, Essen mit Kunde und andere Firmenfahrten.", "<b>Arbeitstage:</b> freitags mit einem Tipp oder alle zusammen am Jahresende. Urlaub, krank und Homeoffice antippen, dann sind sie aus.", "<b>Am 31. Dezember:</b> „Tacho notieren“. Den Rest rechnet die App."])}
      <table class="tbl g-tbl"><tr><th>👍 Einfach (Standard)</th><td>Nur Firmenfahrten. <b>0,30 € pro Kilometer</b>, hin und zurück. Kein Tacho, nichts Privates, kein Papierbuch</td></tr><tr><th>📒 Genau</th><td><b>Jede</b> Fahrt, auch zum Bäcker, ohne Lücke und mit Tacho. Dann zählt der Firmenanteil der echten Autokosten. Bringt oft mehr, macht aber viel Arbeit</td></tr></table>${box("info", "Umstellen", "In der App unter Fahrten → Einstellungen. Am besten nur zum 1. Januar wechseln und vorher die Steuerberaterin fragen.")}</div>
      <div class="card"><h3>In drei Schritten</h3>${HANDY([["🚐", "Fahrt eintragen", "Antippen oder erzählen"], ["📷", "Beleg", "Foto machen"], ["📤", "An den Mac", "Einmal pro Woche"]])}
      ${schritte(["<b>Fahrt:</b> Slater Mobil öffnen, „Fahrt eintragen“, Knopf antippen, Kilometer, fertig.", "<b>Beleg:</b> „Beleg fotografieren“. Keine Zeit? <b>„Foto speichern, später ausfüllen“</b>.", "<b>Senden:</b> Einmal pro Woche „An den Mac senden“. Der Mac macht daraus Excel und PDF und legt alles in den richtigen Ordner."])}</div>
      <div class="card"><h3>🎤 Am einfachsten: erzählen</h3><p>Ins Feld „Oder einfach erzählen“ tippen, dann 🎤 auf der Tastatur. Zum Beispiel:</p>${liste(["„Zum Kunden Müller, 24 Kilometer“", "„War bei OBI, Material für Familie Muster, 5 Kilometer“", "„War mit Herrn Müller im Café Central essen, 10 Kilometer, fahre jetzt zurück“", "„Fahre jetzt nach Hause“"])}
      ${box("info", "Die Kilometer sagst du für EINE Strecke", "Die App rechnet hin und zurück selbst. Sie zeigt dir alles noch einmal, bevor sie speichert.")}${box("ok", "Gerade keine Zeit?", "„Nur merken“ antippen. Die App merkt sich Datum, Uhrzeit und deinen Satz und fragt später, was noch fehlt.")}</div>
      ${box("warn", "Fahrten nur auf EINEM Gerät", "Am besten immer am iPhone. Trägst du am iPad und am iPhone ein, stimmt der Tacho nicht mehr. Belege und diese Anleitung gehen auf beiden.")}<div class="card"><h3>Was die App nicht kann</h3><p>Sie fährt <b>nicht von allein mit</b>. Die Kilometer liest du am Tacho ab oder du kennst sie. Beim zweiten Mal zum selben Ziel weiß die App sie schon.</p></div>
      <div class="card"><h3>Die drei Farben</h3>${weg([H, K, ["🏢", "Arbeit"], ["⚽", "Privat"]], [["", "firma"], ["", "arbeit"], ["", "privat"]].map(([, s], i) => [[12, 15, 8][i], s]))}${liste(["<b style='color:#2e9e5b'>Grün, geschäftlich:</b> für deine Firma", "<b style='color:#2f6fde'>Blau, Wohnung/Arbeit:</b> zu deiner Hauptarbeit, kommt in die private Steuer", "<b>Grau, privat:</b> alles andere"])}</div>`,
    faelle: () => `<div class="g-tabs fi-g">${G.map(([k, t]) => `<button class="chip ${k === gruppe ? "on" : ""}" data-g="${k}">${t}</button>`).join("")}</div>${FAELLE.filter((f) => f.g === gruppe).map((f) => `<div class="card"><h3>${f.t}</h3>${weg(f.o, f.s)}<p><b>In der App:</b> ${f.knopf}</p><p class="muted">So steht es im Fahrtenbuch:</p>${zeilen(f.z)}${f.n ? `<p class="fi-n">💡 ${f.n}</p>` : ""}</div>`).join("")}${gruppe === "privat" ? box("ok", "Beim einfachen Weg: alles hier weglassen", "Privates musst du nur beim genauen Weg eintragen.") : ""}<p class="hint">Namen, Adressen und Kilometer sind erfunden.</p>`,
    buch: () => `<div class="card"><h3>Nein! Beim einfachen Weg brauchst du es nicht</h3><p>Die App schreibt alles mit. Am Jahresende musst du <b>nichts abschreiben</b>:</p>${HANDY([["🔢", "31.12.: Tacho", "Tacho notieren"], ["📤", "Senden", "An den Mac"], ["🖨", "Ausdrucken", "Abheften in Fach 7"]])}${schritte(["Am Mac: <b>Finanzen → Fahrtenbuch → „PDF ansehen“</b>, dann drucken.", "Die Liste hinter das <b>Deckblatt 7 Fahrzeug</b> heften.", "Die Excel-Datei liegt schon in iCloud: Jahr → 07 Fahrzeug → Fahrtenbuch. Die bekommt die Steuerberaterin."])}
      ${box("warn", "Bitte nicht am Jahresende ins Papierbuch schreiben", "Ein Fahrtenbuch muss laufend geführt werden. Alles auf einmal nachzutragen erkennt das Finanzamt oft und lehnt es ab. Die Liste aus der App ist besser: Dort steht bei jeder Fahrt, wann du sie eingetragen hast.")}${box("info", "Was mache ich mit dem Papierbuch?", "Als Notizblock im Auto lassen, falls der Akku leer ist: Firmenfahrt kurz aufschreiben, abends in die App eintragen. Mehr nicht.")}</div>
      <div class="card"><h3>📒 Nur beim genauen Weg: So füllst du es aus</h3><p>Nur wenn deine Steuerberaterin ein lückenloses Fahrtenbuch möchte. In der App auf <b>„Ins Papierbuch übertragen“</b> tippen. Sie zeigt dir Zeile für Zeile, was du abschreibst.</p>
      ${zeilen([[`${ZH} → ${MU}`, "Elektroarbeiten Küche, Familie Muster", 12, "firma"]])}<table class="tbl g-tbl"><tr><th>Datum</th><td>Tag der Fahrt</td></tr><tr><th>Fahrzeit</th><td>Wann losgefahren, wann angekommen</td></tr><tr><th>Reiseroute und Ziel</th><td>Start und Ziel mit <b>Straße und Ort</b>. Privat: leer lassen</td></tr><tr><th>Zweck der Fahrt</th><td><b>Was</b> und <b>bei wem</b></td></tr><tr><th>km-Stand Beginn</th><td>Gleich wie das Ende der letzten Fahrt</td></tr><tr><th>Gefahrene km</th><td>In die richtige Spalte: gesch., Wohn./Arbeit oder privat</td></tr><tr><th>km-Stand Ende</th><td>Beginn + gefahrene km</td></tr><tr><th>Name Fahrer/in</th><td>Dein Name</td></tr><tr><th>Kosten</th><td>Tanken: Betrag und Liter</td></tr></table></div>
      ${box("warn", "Kugelschreiber, nicht radierbar", "Kein Bleistift, kein Radierstift. Verschrieben? Einmal durchstreichen, daneben neu schreiben. Nichts überkleben, keine Seite herausreißen.")}${box("warn", "Nicht erst am Jahresende", "Am besten jeden Abend, spätestens nach ein paar Tagen. Ein Buch, das auf einmal geschrieben wurde, kann das Finanzamt ablehnen.")}
      `,
    bewirtung: () => `<div class="card"><h3>1. Im Restaurant: Rechnung prüfen</h3><p>Sag beim Bezahlen: <b>„Bitte mit Bewirtungsbeleg.“</b></p>${RECHNUNG}</div>
      <div class="card"><h3>2. Am Handy: fotografieren</h3>${HANDY([["📷", "Foto", "Ganzer Zettel, scharf"], ["⏳", "Später ausfüllen", "Geht auch im Auto"], ["✍️", "Fertig", "Abends ergänzen"]])}<p>Du musst im Restaurant <b>nichts ausfüllen</b>. Foto machen, <b>„Foto speichern, später ausfüllen“</b>. Am selben Abend ergänzen, spätestens nach 10 Tagen.</p></div>
      <div class="card"><h3>3. Diese Angaben gehören dazu</h3>${FORMULAR}<p>Die PDF macht dein Mac von selbst: vorne dieses Blatt, dahinter das Foto. Sie liegt dann in <b>03 Ausgaben → Bewirtungsbelege</b>.</p></div>
      <div class="card"><h3>Der Anlass muss genau sein</h3><table class="tbl g-tbl"><tr><th>❌ Zu wenig</th><td>Geschäftsessen · Kundenpflege · Besprechung · Arbeitsessen</td></tr><tr><th>✅ Gut</th><td>Besprechung Elektroinstallation Küche, Angebot 0012<br>Abnahme E-Check und neuer Auftrag Keller<br>Planung Wallbox, Termin und Preis</td></tr></table></div>
      <div class="card"><h3>Muss der Name vom Kunden wirklich drauf?</h3><p><b>Ja.</b> Ein Deckname, Kürzel oder „Kunde“ reicht nicht, sonst zählt der ganze Beleg nicht.</p>${liste(["<b>Datenschutz:</b> Du darfst den Namen aufschreiben, weil das Steuergesetz ihn verlangt. Der Beleg bleibt bei dir, bei deiner Steuerberaterin und, wenn es prüft, beim Finanzamt.", "<b>Nicht laut sagen:</b> Im Restaurant nur das Foto machen, den Namen trägst du später ein.", "<b>Nicht tippen:</b> Im Feld „Wer war dabei?“ die ersten Buchstaben oder die Kundennummer eingeben, dann den Kunden <b>antippen</b>.", "<b>Nur das Nötige:</b> Name und Firma reichen. Keine Telefonnummer, nichts Persönliches."])}</div>
      <div class="card"><h3>Was zählt, was nicht?</h3><table class="tbl g-tbl"><tr><th>☕️ Kaffee mit Kunde im Café</th><td>✅ ja, mit Bewirtungsbeleg</td></tr><tr><th>🍽 Essen mit Kunde oder Architekt</th><td>✅ ja, 70 % zählen als Ausgabe</td></tr><tr><th>🥪 Allein gegessen</th><td>❌ privat</td></tr><tr><th>👨‍👩‍👧 Mit Familie, Geburtstag</th><td>❌ privat</td></tr><tr><th>🍫 Kaffee und Kekse bei dir im Büro</th><td>✅ ja, kleine Aufmerksamkeit, normaler Kassenzettel reicht</td></tr></table></div>
      ${box("warn", "Ohne Namen und Anlass zählt nichts", "Fehlt eins davon, streicht das Finanzamt den ganzen Beleg. Auch du selbst stehst als Teilnehmer drauf, das macht die App für dich.")}${box("info", "Papier aufheben", "Den Original-Zettel abheften (Fach 3 im Ordner). Kassenzettel verblassen, darum ist das Foto so wichtig.")}`,
    quittung: () => `<div class="card"><h3>Welcher Beleg kommt wohin?</h3><table class="tbl g-tbl"><tr><th>🛒 Material, Werkzeug</th><td>Foto, „Was war es?“ und für welchen Kunden</td></tr><tr><th>⛽ Tanken</th><td>Foto. Wird gesammelt, weil das Auto privat ist</td></tr><tr><th>🅿️ Parken, Maut</th><td>Foto. Beim Kundentermin zählt es als Ausgabe</td></tr><tr><th>🔩 Werkstatt, Reifen, TÜV</th><td>Foto. Kommt in 07 Fahrzeug → Werkstatt</td></tr><tr><th>📦 Online bestellt</th><td>Keine Fotos nötig: PDF-Rechnung in 03 Ausgaben legen</td></tr></table></div>
      <div class="card"><h3>So wird das Foto gut</h3>${schritte(["Zettel glatt auf einen dunklen Tisch legen.", "Von oben fotografieren, der <b>ganze</b> Zettel muss drauf sein.", "Datum, Laden und Summe müssen lesbar sein.", "Langer Zettel? Mehrere Fotos von oben nach unten, siehe Reiter 📎."])}</div>
      ${box("warn", "EC-Beleg ist keine Rechnung", "Der kleine Zettel vom Kartengerät reicht nicht. Du brauchst den Kassenzettel, auf dem steht, was du gekauft hast.")}${box("ok", "Privat oder Geschäftskonto?", "Tipp an, womit du bezahlt hast. Privat bezahlt: Die Ausgabe wird im Beleg-Check vorbereitet. Geschäftskonto: Der Beleg wird beim nächsten Kontoauszug von selbst zugeordnet.")}`,
    papier: () => `<div class="card"><h3>Muss ich alles fotografieren?</h3><p><b>Ja, den ganzen Zettel.</b> Nur oben und unten reicht nicht, weil jede gekaufte Sache einzeln zu sehen sein muss.</p>${LANG}<p>In der App tippst du für jedes Stück noch einmal auf <b>„Beleg fotografieren“</b>. Alle Fotos kommen zusammen in <b>eine PDF</b>.</p>
      ${box("ok", "Was darf fehlen?", "Reine Werbung ganz unten, Gutscheine und Punkte-Stände. Alles bis zur Summe, Mehrwertsteuer und Kassen-Nummer muss drauf sein.")}</div>
      <div class="card"><h3>Kleine Zettel abheften</h3>${KLEBEN}${liste(["<b>Sehr langer Zettel:</b> wie eine Ziehharmonika falten und nur das oberste Stück ankleben. Er lässt sich dann aufklappen.", "<b>Bewirtungsbeleg:</b> Die PDF vom Mac ausdrucken, den Original-Zettel auf die Rückseite kleben. Dann ist alles zusammen.", "<b>Reihenfolge:</b> nach Datum, das Neueste oben. Ein Blatt pro Monat reicht meistens."])}</div>
      <div class="card"><h3>Damit nichts verblasst</h3><p>Kassenzettel sind <b>Thermopapier</b>. Die Schrift kommt von Wärme, nicht von Tinte. Darum verblasst sie von selbst.</p><table class="tbl g-tbl"><tr><th>✅ Gleich fotografieren</th><td>Am besten noch im Laden. Das Foto verblasst nicht</td></tr><tr><th>✅ Wichtiges kopieren</th><td>Kopie oder Ausdruck zum Original heften, vor allem bei teurem Werkzeug wegen der Garantie</td></tr><tr><th>✅ Kühl und dunkel</th><td>Im geschlossenen Ordner, nicht im heißen Auto</td></tr><tr><th>❌ Textmarker</th><td>Die Schrift darunter verschwindet oft</td></tr><tr><th>❌ Klebeband auf der Schrift</th><td>Auch Kleber auf der Rückseite kann schaden: nur am oberen Rand kleben</td></tr><tr><th>❌ Handcreme, Geldbeutel, Sonne</th><td>Fett, Reibung und Hitze machen den Zettel unlesbar</td></tr><tr><th>❌ Weiche Klarsichthüllen</th><td>Manche ziehen die Schrift ab. Wenn Hülle, dann „dokumentenecht“</td></tr></table></div>
      ${box("warn", "Zettel schon verwischt oder verblasst?", "Schnell noch fotografieren, schräg gegen das Licht hilft oft. Nichts nachmalen! Im Laden nach einer zweiten Rechnung fragen, mit Datum und Betrag finden sie den Kauf meistens.")}
      ${box("info", "Papier wegwerfen?", "Nein, zur Sicherheit aufheben, Belege 8 Jahre. Foto und Papier zusammen sind die beste Lösung.")}`,
    plan: () => `<div class="card"><h3>Dein Plan fürs ganze Jahr</h3><table class="tbl g-tbl"><tr><th>🚐 Bei jeder Firmenfahrt</th><td>Antippen, erzählen oder „Nur merken“ (10 Sekunden)</td></tr><tr><th>🧾 Bei jedem Einkauf</th><td>Foto vom Zettel</td></tr><tr><th>🌙 Abends</th><td>Schauen, ob bei „Das fehlt noch“ etwas steht</td></tr><tr><th>📆 Freitag</th><td>„An den Mac senden“. Arbeitstage gleich mit eintragen (ein Tipp) oder später</td></tr><tr><th>🔢 Monatsende</th><td>Kontoauszug am Mac importieren</td></tr><tr><th>🎆 31. Dezember</th><td><b>„Tacho notieren“</b>, offene Arbeitstage eintragen, alles senden. Der Rest wird automatisch privat</td></tr><tr><th>📁 Januar</th><td>Fahrten-Liste (PDF) ausdrucken und hinter Deckblatt 7 heften. Excel und PDF an die Steuerberaterin</td></tr></table>
      ${box("ok", "Tipp: Erinnerung am iPhone", "App „Erinnerungen“ öffnen, „Fahrten senden“ anlegen, jeden Freitag um 16 Uhr wiederholen. Dann vergisst du es nicht.")}</div>
      <div class="card"><h3>Wann ist alles gut?</h3><p>In der App steht <b>„✓ Alles vollständig“</b> und <b>„✓ Alles gesendet“</b>. Steht dort „Das fehlt noch“, tippst du es an, und die App führt dich hin.</p></div>`,
    fehler: () => `<div class="card"><h3>Diese Fehler kosten Geld</h3><table class="tbl g-tbl"><tr><th>❌ „Kunde München“</th><td>✅ Name, Straße und Ort</td></tr><tr><th>❌ Rückfahrt vergessen</th><td>✅ „Hin und zurück“ antippen, beide Wege zählen</td></tr><tr><th>❌ Runde Zahlen: 10, 20, 50 km</th><td>✅ Echte Kilometer vom Tacho</td></tr><tr><th>❌ Alles am 31.12. geschrieben</th><td>✅ Jeden Tag oder jede Woche</td></tr><tr><th>❌ Homeoffice-Tage als Arbeitsweg</th><td>✅ Nur Tage, an denen du wirklich hingefahren bist</td></tr><tr><th>❌ Fahrt am Tag, an dem du krank warst</th><td>✅ Kurz mit dem Kalender vergleichen</td></tr><tr><th>❌ „Geschäftsessen“</th><td>✅ Worum ging es genau, mit wem?</td></tr><tr><th>❌ Tankbeleg aus Hamburg, im Buch steht München</th><td>✅ Belege und Fahrten müssen zusammenpassen</td></tr></table></div>
      ${box("warn", "Nie etwas erfinden", "Weißt du es nicht mehr, lass die Fahrt weg. Eine fehlende Fahrt kostet ein paar Euro. Eine erfundene kann das ganze Buch wertlos machen.")}<p class="hint">Allgemeine Hilfe, keine Steuerberatung. Im Zweifel deine Steuerberaterin fragen.</p>`,
  };
  A.register("fahrtinfo", { render(el, arg) {
    if (arg && INHALT[arg] && arg !== tab && !el.dataset.fi) tab = arg;
    const zeichne = () => {
      el.innerHTML = `<header class="vh"><div><h2>📘 Fahrtenbuch & Belege: So geht's</h2><p class="muted">Was trage ich wann ein? Mit Bildern und Beispielen für Elektriker.</p></div></header><div class="g-tabs">${TABS.map(([k, t]) => `<button class="chip ${k === tab ? "on" : ""}" data-t="${k}">${t}</button>`).join("")}</div><div class="fi">${INHALT[tab]()}</div>`;
      el.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { tab = b.dataset.t; zeichne(); })); el.querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => { gruppe = b.dataset.g; zeichne(); }));
    };
    zeichne();
  } });
  window.__FAHRTINFO = { FAELLE, TABS };
})();

// ---- views-automasse.js
// Ansicht „Passt mein Auto?“ (#automasse): Außenmaße des Ford Transit Custom L1 (Doppelkabine, 2022) mit Bild.
// Quellen: Fahrzeugschein Felder 18/19/20 (Länge 4972–5120, Breite ohne Spiegel 2032, Höhe 2075);
// Ford-Betriebsanleitung 08/2020 S. 383/384 (Breite mit Außenspiegeln 2290, Höhe „ohne Antenne“; Antenne vor der Waschanlage abnehmen).
// Spiegel angeklappt 2080: vom User am 26.12.2026 nachgemessen. Antenne: vom User am 26.12.2026 gemessen: Stab 55 cm lang, schräg nach hinten,
// Spitze 30 cm über dem Dach (änderbar: settings.automasse.antenne). Antennenfuß ca. 3 cm hoch, nur aus dem Foto geschätzt.
(function () {
  const A = window.App, { esc } = A;
  const M = { hoch: 207.5, breit: 203.2, spiegel: 229, spiegelZu: 208, lang: 497.2, langHaken: 512, stab: 55, antenne: 30, radstand: 293.3 };
  const MOBIL = !!window.SLM; // läuft auch in Slater Mobil (tools/mobil-geraete.py): dort ohne Druck und ohne Eingabefeld
  const m = (cm) => (Math.round(cm) / 100).toFixed(2).replace(".", ",") + " m";
  const ant = () => { const v = Number((A.settings().automasse || {}).antenne); return v > 0 ? v : M.antenne; };
  const auf = (cm) => Math.ceil(cm - 0.001); // Höhen immer aufrunden

  // Pfeilspitzen als Dreiecke (Safari kennt context-stroke bei Markern nicht überall)
  const pfeil = (x1, y1, x2, y2, f, k = 9) => { const w = Math.atan2(y2 - y1, x2 - x1), sp = (x, y, r) => `<path d="M${x} ${y}L${x + k * Math.cos(r + 0.42)} ${y + k * Math.sin(r + 0.42)}L${x + k * Math.cos(r - 0.42)} ${y + k * Math.sin(r - 0.42)}Z" fill="${f}"/>`; return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${f}" stroke-width="2.2"/>${sp(x1, y1, w)}${sp(x2, y2, w + Math.PI)}`; };
  const hilf = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#9aa3ae" stroke-width=".9" stroke-dasharray="4 3"/>`;
  const txt = (x, y, t, s, f = "#14181d", w = 800, a = "middle") => `<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" fill="${f}" text-anchor="${a}">${esc(t)}</text>`;
  const BLAU = "#1456c4", ROT = "#c62818", GRUEN = "#0b7a3e";

  // 1 Einheit = 1 cm, Boden bei y = B
  function vorne(zu) {
    const a = ant(), B = 290, X = 190, y = (h) => B - h, l = X - M.breit / 2, r = X + M.breit / 2, bs = zu ? M.spiegelZu : M.spiegel, sb = zu ? 13 : 20, sl = X - bs / 2, sr = X + bs / 2, d = y(M.hoch), t = d - a;
    return `<svg viewBox="0 0 400 382" class="am-svg" role="img" aria-label="Transit von vorne: ${m(bs)} breit mit ${zu ? "angeklappten" : "ausgeklappten"} Spiegeln, ${m(auf(M.hoch))} hoch ohne Antenne"><rect width="400" height="382" fill="#fff"/>
      <rect x="${l + 6}" y="${y(34)}" width="24" height="34" rx="4" fill="#22262b"/><rect x="${r - 30}" y="${y(34)}" width="24" height="34" rx="4" fill="#22262b"/>
      <path d="M${l + 2} ${y(28)} L${l} ${y(112)} Q${l + 2} ${y(126)} ${l + 8} ${y(134)} L${l + 21} ${y(192)} Q${l + 25} ${d} ${l + 46} ${d} L${r - 46} ${d} Q${r - 25} ${d} ${r - 21} ${y(192)} L${r - 8} ${y(134)} Q${r - 2} ${y(126)} ${r} ${y(112)} L${r - 2} ${y(28)} Q${r - 4} ${y(20)} ${r - 14} ${y(20)} L${l + 14} ${y(20)} Q${l + 4} ${y(20)} ${l + 2} ${y(28)}Z" fill="#dfe4ea" stroke="#3a424c" stroke-width="2"/>
      <path d="M${l + 17} ${y(130)} L${l + 30} ${y(188)} Q${X} ${y(196)} ${r - 30} ${y(188)} L${r - 17} ${y(130)} Q${X} ${y(121)} ${l + 17} ${y(130)}Z" fill="#8fa6bb" stroke="#3a424c" stroke-width="1.5"/>
      <path d="M${l + 5} ${y(100)} L${l + 42} ${y(91)} L${l + 40} ${y(74)} L${l + 8} ${y(82)}Z M${r - 5} ${y(100)} L${r - 42} ${y(91)} L${r - 40} ${y(74)} L${r - 8} ${y(82)}Z" fill="#fff" stroke="#3a424c" stroke-width="1.5"/>
      <path d="M${X - 50} ${y(92)} L${X + 50} ${y(92)} L${X + 40} ${y(54)} L${X - 40} ${y(54)}Z" fill="#4a535e"/><path d="M${X - 47} ${y(82)}H${X + 47}M${X - 45} ${y(73)}H${X + 45}M${X - 42} ${y(64)}H${X + 42}" stroke="#aab3bd" stroke-width="2"/>
      <rect x="${X - 26}" y="${y(46)}" width="52" height="11" rx="1.5" fill="#fff" stroke="#3a424c"/><path d="M${l + 10} ${y(50)}H${X - 44}M${X + 44} ${y(50)}H${r - 10}" stroke="#7b8590" stroke-width="2"/>
      ${zu ? "" : `<path d="M${l + 9} ${y(124)}L${sl + 14} ${y(120)}M${r - 9} ${y(124)}L${sr - 14} ${y(120)}" stroke="#22262b" stroke-width="6"/>`}
      <rect x="${sl}" y="${y(148)}" width="${sb}" height="33" rx="5" fill="#22262b"/><rect x="${sr - sb}" y="${y(148)}" width="${sb}" height="33" rx="5" fill="#22262b"/>
      <line x1="${X}" y1="${d}" x2="${X}" y2="${t}" stroke="${ROT}" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="20" y1="${B}" x2="384" y2="${B}" stroke="#3a424c" stroke-width="2"/>
      ${hilf(r - 40, d, 352, d)}${pfeil(346, B - 1, 346, d, BLAU)}<g transform="translate(366 ${(B + d) / 2}) rotate(-90)">${txt(0, 6, m(auf(M.hoch)) + " hoch", 21, BLAU)}</g>
      ${txt(X + 12, d - Math.max(a / 2, 9), `Antenne ${a} cm`, 15, ROT, 800, "start")}
      ${hilf(sl, y(114), sl, B + 34)}${hilf(sr, y(114), sr, B + 34)}${pfeil(sl, B + 26, sr, B + 26, GRUEN)}${txt(X, B + 50, zu ? `${m(bs)} Spiegel angeklappt` : `${m(bs)} Spiegel ausgeklappt`, 21, GRUEN)}
      ${txt(X, B + 72, `${m(M.breit)} nur das Blech, ohne Spiegel`, 15, "#4a535e", 600)}</svg>`;
  }
  // Wagen von der Seite, vorne links; Boden bei y = B, Stoßstange bei x = O
  function wagen(O, B) {
    const x = (v) => O + v, y = (h) => B - h, d = y(M.hoch);
    const rad = (v) => `<path d="M${x(v - 41)} ${y(28)}V${y(34)}A41 41 0 0 1 ${x(v + 41)} ${y(34)}V${y(28)}Z" fill="#3a424c"/><circle cx="${x(v)}" cy="${y(34)}" r="34" fill="#22262b"/><circle cx="${x(v)}" cy="${y(34)}" r="20" fill="#c3cad2"/><circle cx="${x(v)}" cy="${y(34)}" r="5" fill="#4a535e"/>`;
    return `<path d="M${x(494)} ${y(40)}H${x(506)}V${y(48)}" fill="none" stroke="#22262b" stroke-width="5"/><circle cx="${x(507)}" cy="${y(51)}" r="4.5" fill="#22262b"/>
      <path d="M${x(6)} ${y(28)} Q${x(-1)} ${y(52)} ${x(2)} ${y(78)} Q${x(5)} ${y(98)} ${x(24)} ${y(106)} L${x(84)} ${y(126)} L${x(140)} ${y(188)} Q${x(155)} ${d} ${x(185)} ${d} L${x(462)} ${d + 1} Q${x(482)} ${d + 2} ${x(486)} ${y(188)} L${x(495)} ${y(100)} L${x(497)} ${y(36)} Q${x(497)} ${y(28)} ${x(488)} ${y(28)}Z" fill="#dfe4ea" stroke="#3a424c" stroke-width="2"/>
      <path d="M${x(103)} ${y(130)} L${x(146)} ${y(180)} Q${x(150)} ${y(184)} ${x(158)} ${y(184)} L${x(202)} ${y(184)} L${x(202)} ${y(126)} L${x(106)} ${y(126)}Z M${x(218)} ${y(184)}H${x(318)}V${y(126)}H${x(218)}Z" fill="#8fa6bb" stroke="#3a424c" stroke-width="1.5"/>
      <path d="M${x(210)} ${y(194)}V${y(32)}M${x(326)} ${y(194)}V${y(32)}M${x(128)} ${y(124)}Q${x(138)} ${y(80)} ${x(150)} ${y(32)}M${x(326)} ${y(118)}H${x(484)}" fill="none" stroke="#7b8590" stroke-width="1.5"/>
      <path d="M${x(182)} ${y(112)}h18M${x(220)} ${y(112)}h18" stroke="#3a424c" stroke-width="5" stroke-linecap="round"/><path d="M${x(5)} ${y(92)}L${x(46)} ${y(108)}L${x(40)} ${y(92)}L${x(6)} ${y(80)}Z" fill="#fff" stroke="#3a424c" stroke-width="1.5"/><rect x="${x(484)}" y="${y(140)}" width="8" height="48" rx="2" fill="${ROT}"/>
      ${rad(101)}${rad(394)}<rect x="${x(112)}" y="${y(148)}" width="17" height="33" rx="5" fill="#22262b"/>`;
  }
  const stabWeite = (h) => Math.sqrt(Math.max(M.stab * M.stab - h * h, 0)); // wie weit der schräge Stab nach hinten reicht
  function seite() {
    const a = ant(), B = 290, O = 24, x = (v) => O + v, y = (h) => B - h, d = y(M.hoch);
    return `<svg viewBox="0 0 560 400" class="am-svg" role="img" aria-label="Transit von der Seite: ${m(M.lang)} lang, mit Anhängerkupplung bis ${m(M.langHaken)}"><rect width="560" height="400" fill="#fff"/>${wagen(O, B)}
      <line x1="${x(180)}" y1="${d}" x2="${x(180 + stabWeite(a))}" y2="${d - a}" stroke="${ROT}" stroke-width="3" stroke-linecap="round"/>
      <line x1="6" y1="${B}" x2="554" y2="${B}" stroke="#3a424c" stroke-width="2"/>
      ${hilf(x(0), y(60), x(0), B + 34)}${hilf(x(M.lang), y(30), x(M.lang), B + 34)}${pfeil(x(0), B + 26, x(M.lang), B + 26, GRUEN)}${txt(x(248), B + 48, m(M.lang) + " ohne Anhängerkupplung", 20, GRUEN)}
      ${hilf(x(0), B + 34, x(0), B + 82)}${hilf(x(M.langHaken), y(46), x(M.langHaken), B + 82)}${pfeil(x(0), B + 74, x(M.langHaken), B + 74, ROT)}${txt(x(256), B + 98, m(M.langHaken) + " mit Anhängerkupplung", 20, ROT)}</svg>`;
  }


  // Dach vergrößert, 1 cm = 4 Einheiten, Höhen ab Boden. Wölbung vorne ist nach den Fotos skizziert.
  function dach(mit) {
    const a = ant(), K = 4, X = (v) => (v - 130) * K, Y = (h) => (254 - h) * K, H = M.hoch, sp = H + a, w = 181 + Math.sqrt(Math.max(M.stab * M.stab - (sp - 205) * (sp - 205), 0));
    return `<svg viewBox="0 0 760 330" class="am-svg" role="img" aria-label="${mit ? `Dach mit Antenne: Spitze ${m(auf(sp))} über dem Boden` : `Dach ohne Antenne: ${m(auf(H))} über dem Boden`}"><rect width="760" height="330" fill="#fff"/>
      <path d="M0 330 L${X(152)} ${Y(190)} Q${X(162)} ${Y(199)} ${X(178)} ${Y(203)} Q${X(205)} ${Y(H)} ${X(240)} ${Y(H)} L760 ${Y(H)} L760 330Z" fill="#dfe4ea" stroke="#3a424c" stroke-width="3"/>
      <path d="M${X(133)} 330 L${X(152)} ${Y(187)} L${X(158)} ${Y(187)} L${X(147)} 330Z" fill="#8fa6bb"/>
      ${txt(X(270), Y(191), "Dach vom Transit", 20, "#4a535e", 700)}
      <path d="M${X(168)} ${Y(200.6)} Q${X(176)} ${Y(205)} ${X(181)} ${Y(206)} L${X(183)} ${Y(203.4)}Z" fill="#22262b" stroke="#22262b" stroke-width="2"/>
      ${mit ? `<line x1="${X(181)}" y1="${Y(205)}" x2="${X(w)}" y2="${Y(sp)}" stroke="#22262b" stroke-width="5" stroke-linecap="round"/><line x1="${X(181)}" y1="${Y(205)}" x2="${X(181 + (w - 181) * 0.24)}" y2="${Y(205 + (sp - 205) * 0.24)}" stroke="#22262b" stroke-width="11" stroke-linecap="round"/>
      <g transform="translate(${X((181 + w) / 2) - 14} ${Y((205 + sp) / 2) - 14}) rotate(${(-Math.atan2(sp - 205, w - 181) * 180) / Math.PI})">${txt(0, 0, `Stab ${M.stab} cm lang`, 21, ROT)}</g>
      ${hilf(X(w), Y(sp), X(312), Y(sp))}${pfeil(X(238), Y(H), X(238), Y(sp), ROT, 13)}${txt(X(241), Y(H + a / 2) + 8, `${a} cm hoch`, 24, ROT, 800, "start")}
      ${txt(752, Y(sp) - 10, `Spitze: ${m(auf(sp))} über dem Boden`, 24, ROT, 800, "end")}`
      : `<line x1="${X(183)}" y1="${Y(208)}" x2="${X(190)}" y2="${Y(219)}" stroke="#9aa3ae" stroke-width="1.5"/>${txt(X(136), Y(221), "Antennenfuß bleibt dran, ca. 3 cm", 20, "#4a535e", 700, "start")}
      <line x1="${X(196)}" y1="${Y(210)}" x2="760" y2="${Y(210)}" stroke="${GRUEN}" stroke-width="3" stroke-dasharray="12 7"/>${txt(752, Y(210) - 12, "Garage 2,10 m", 22, GRUEN, 800, "end")}`}
      ${txt(752, Y(H) + 30, `Dach: ${m(auf(H))} über dem Boden`, 24, BLAU, 800, "end")}</svg>`;
  }
  // Knick unten an der Rampe: Vorderräder schon unten, Hinterräder noch auf der Rampe → Dachmitte kommt höher über den Knick
  const knick = (p) => (M.radstand / 2) * Math.sin(Math.atan(p / 100) / 2);
  function rampe() {
    const p = 10, w = (Math.atan(p / 100) * 180) / Math.PI, B = 300, XK = 300, r = M.radstand / 2, c = r * Math.cos((w * Math.PI) / 360), vx = XK - r, vy = B;
    const hx = XK + r * Math.cos((w * Math.PI) / 180), hy = B - r * Math.sin((w * Math.PI) / 180), g = (Math.atan2(hy - vy, hx - vx) * 180) / Math.PI;
    return `<svg viewBox="0 0 640 350" class="am-svg" role="img" aria-label="Am Knick der Rampe kommt das Dach höher"><rect width="640" height="350" fill="#fff"/>
      <g transform="rotate(${g} ${vx} ${vy})">${wagen(vx - 101, B)}</g>
      <path d="M0 ${B}H${XK}L640 ${B - (640 - XK) * p / 100}V350H0Z" fill="#aeb6bf"/>
      <rect x="${XK - 12}" y="14" width="24" height="${B - 210 - 14}" fill="${ROT}"/>${txt(XK + 22, 36, "niedrige Decke", 20, ROT, 800, "start")}
      ${txt(XK + 22, 60, "hier kann das Dach anstoßen", 17, ROT, 700, "start")}${txt(XK, 335, "Knick am Ende der Rampe", 18)}${txt(630, 335, "Rampe", 18, "#14181d", 700, "end")}</svg>`;
  }

  const urteil = (h, schild) => schild < h ? ["am-nein", "Nein"] : schild - h < 8 ? ["am-knapp", `Knapp, nur ${String(Math.floor((schild - h) * 10) / 10).replace(".", ",")} cm Luft`] : ["am-ja", "Ja"];
  function garage() {
    const z = (s) => { const o = urteil(M.hoch, s), mit = urteil(M.hoch + ant(), s); return `<tr><td><b class="am-schild">${m(s)}</b></td><td><span class="am-u ${o[0]}">${o[1]}</span></td><td><span class="am-u ${mit[0]}">${mit[1]}</span></td></tr>`; };
    return `<div class="tbl-wrap"><table class="tbl am-tab"><thead><tr><th>Schild</th><th>Antenne ab</th><th>Antenne dran</th></tr></thead><tbody>${[190, 200, 210, 220, 230, 250].map(z).join("")}</tbody></table></div>`;
  }
  const zahlen = () => `<div class="kpis am-kpis"><div class="kpi"><small>Höhe ohne Antenne</small><b>${m(auf(M.hoch))}</b></div><div class="kpi"><small>Höhe mit Antenne</small><b>${m(auf(M.hoch + ant()))}</b></div><div class="kpi"><small>Breite, Spiegel ausgeklappt</small><b>${m(M.spiegel)}</b></div><div class="kpi"><small>Breite, Spiegel angeklappt</small><b>${m(M.spiegelZu)}</b></div><div class="kpi"><small>Länge ohne Anhängerkupplung</small><b>${m(M.lang)}</b></div><div class="kpi"><small>Länge mit Anhängerkupplung</small><b>${m(M.langHaken)}</b></div></div>`;

  function render(el) {
    el.innerHTML = `<header class="vh"><div><h2>📏 Passt mein Auto?</h2><p class="muted">Außenmaße von deinem Ford Transit Custom, für Garage, Waschanlage und Baustelle.</p></div>${MOBIL ? "" : `<div class="row wrap"><button class="btn volt" data-a="druck">🖨 Karte fürs Auto drucken</button></div>`}</header>
      ${zahlen()}
      <div class="am-bilder am-drei"><figure><figcaption>Spiegel ausgeklappt</figcaption>${vorne()}</figure><figure><figcaption>Spiegel angeklappt</figcaption>${vorne(true)}</figure><figure><figcaption>Von der Seite</figcaption>${seite()}</figure></div>
      <h3 class="ki-gruppe">Das Dach ganz nah</h3>
      <div class="am-bilder am-zwei"><figure><figcaption>Mit Antenne</figcaption>${dach(true)}</figure><figure><figcaption>Ohne Antenne (Stab abgeschraubt)</figcaption>${dach(false)}</figure></div>
      <div class="card"><h3>📡 Antenne</h3><p>Vorwärts legt sich der Stab nach hinten um. <b>Rückwärts kann er sich verhaken.</b> Vor einer niedrigen Einfahrt deshalb abschrauben.</p>
        ${MOBIL ? "" : `<div class="row wrap"><label class="am-ein">Spitze über dem Dach <input type="number" inputmode="decimal" min="1" max="80" step="0.5" value="${ant()}"> cm</label><button class="btn volt" data-a="antenne">Speichern</button></div>`}</div>
      <div class="card"><h3>🏠 Deine Garage, 2,10 m hoch</h3><p><b class="am-ja">Passt.</b> Du bist die Rampe schon gefahren, es bleiben knapp 3 cm Luft.</p>
        <ol class="wa-ol"><li><b>Am besten:</b> Antenne vorher abschrauben, dann berührt nichts.</li><li><b>Antenne vergessen?</b> Vorwärts biegt sie sich nach hinten weg. Rückwärts langsam fahren, da kann sie hängen bleiben.</li><li><b>Auto ganz leer oder etwas auf dem Dach?</b> Dann steht es höher: langsam fahren und schauen.</li></ol></div>
      <div class="card"><h3>⚠️ Fremde Garage mit Rampe</h3><p>Am Knick der Rampe kommt das Dach höher als auf ebenem Boden. Bei 10 % Gefälle sind das bis zu <b>${Math.round(knick(10))} cm</b>.</p><div class="am-bilder am-eins"><figure>${rampe()}</figure></div>
        <p>Bei einem Schild mit 2,10 m deshalb erst aussteigen und schauen, oder draußen parken.</p></div>
      <div class="card"><h3>🅿️ Garage und Parkhaus</h3>${garage()}<p class="muted">Bei „knapp“ in fremden Garagen lieber draußen bleiben: An der Rampe, an Rohren und an Lampen ist oft weniger Platz.</p></div>
      <div class="card"><h3>🚿 Waschanlage</h3><ol class="wa-ol"><li><b>Schild lesen:</b> Die Höhe muss über ${m(auf(M.hoch))} liegen, am besten ab 2,20 m.</li><li><b>Antenne abschrauben.</b> Das schreibt Ford so vor.</li><li><b>Spiegel anklappen.</b> Dann ist das Auto ${m(M.spiegelZu)} breit.</li><li><b>Scheibenwischer ausschalten.</b></li><li><b>Personal fragen</b>, ob Transporter und die Anhängerkupplung erlaubt sind.</li></ol></div>
      <div class="card"><h3>🚧 Baustelle auf der Autobahn</h3><p>Es zählt die Breite <b>mit</b> Spiegeln, also <b>${m(M.spiegel)}</b>. Steht auf dem Schild für die linke Spur 2,00 m, 2,10 m oder 2,20 m, dann <b>rechts fahren</b>.</p></div>
      <p class="muted"><small>Höhe, Länge und Breite ohne Spiegel: dein Fahrzeugschein. Breite mit Spiegeln: Ford-Betriebsanleitung. Antenne: von dir gemessen, der Fuß ist aus dem Foto geschätzt. Breite mit angeklappten Spiegeln: von dir gemessen. Das Bild ist eine Zeichnung mit deinen Maßen. Dachträger oder Ladung auf dem Dach kommen dazu.</small></p>`;
    if (MOBIL) return;
    el.querySelector('[data-a="antenne"]').onclick = async () => { const v = Number(el.querySelector(".am-ein input").value); if (el.querySelector(".am-ein input").value && !(v > 0 && v <= 80)) return A.toast("Bitte eine Zahl zwischen 1 und 80 eingeben"); const s = A.settings(); s.automasse = Object.assign({}, s.automasse, { antenne: v || 0 }); await A.saveSettings(); render(el); A.toast("Gespeichert"); };
    el.querySelector('[data-a="druck"]').onclick = () => window.KistenBild.druck("Passt mein Auto?", `<style>*{-webkit-print-color-adjust:exact;print-color-adjust:exact}.am-karte{border:2px solid #222;border-radius:4mm;padding:5mm;max-width:180mm}.am-karte h1{margin:0 0 3mm}.am-p{display:flex;gap:4mm;align-items:flex-end}.am-p div{flex:400}.am-p div:last-child{flex:560}.am-p svg{width:100%;display:block}.am-karte p{font-size:12pt;margin:2mm 0}</style>
      <div class="am-karte"><h1>Mein Transit: die Maße</h1><div class="am-p"><div>${vorne()}</div><div>${vorne(true)}</div><div>${seite()}</div></div>
      <p><b>Höhe:</b> ${m(auf(M.hoch))} ohne Antenne, ${m(auf(M.hoch + ant()))} mit Antenne</p><p><b>Garage 1,90 m und 2,00 m:</b> nein. <b>2,10 m:</b> sehr knapp, Antenne ab. Die eigene Garage passt.</p><p><b>Baustelle, linke Spur 2,00 bis 2,20 m:</b> nein, rechts fahren. Das Auto ist ${m(M.spiegel)} breit.</p><p><b>Waschanlage:</b> Antenne ab, Spiegel an, Wischer aus.</p></div>`);
  }
  window.AutoMasse = { M, vorne, seite, dach, rampe };
  A.register("automasse", { render });
})();
