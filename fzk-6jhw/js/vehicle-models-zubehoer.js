/**
 * Einzelteile des Zubehörs (parts in data/vehicle-*.js) für die 3D-Ansicht der Fahrzeugkunde, zuerst für das Löschfahrzeug 41/1.
 * Jedes Teil liegt flach vor dem Betrachter: Breite entlang x, Höhe entlang y, vorn ist +z.
 * Aufbau und Regeln: siehe Kopf von js/vehicle-models-rc4.js.
 */
(function() {
  const { COLORS, DEG, coil, plate, cloth, rounded, loft, band, coupling, hoseRoll, part, lettering } = window.Vehicle3D.kit;
  const DARK = 0x2b323b;
  const RED = 0xd62b20;
  const BLUE = 0x2f5fc4;
  const ORANGE = 0xf4641c;
  const NEON = 0xdbe52c;
  const PURPLE = 0xb0308f; // Kennzeichnung der Kupplungen
  const WOOD = 0xc99657;
  const TOOL_YELLOW = 0xf6b21c;
  const CLEAR = 0xd3e2ea; // durchsichtiger Kunststoff
  const PLASTIC = 0x3b444e; // schwarzer Kunststoff mit sichtbaren Kanten
  const CHROME = 0xc7ced5;
  const GOLD = 0xc9a24a; // verzinkte Karabiner

  const UP = [90, 0, 0]; // dreht einen Zylinder auf die Höhe
  const ALONG = [0, 90, 0]; // dreht einen Zylinder auf die Breite
  // Abgerundetes Rechteck w × h mit Mitte (x, y)
  const round = (w, h, r, x = 0, y = 0) => rounded([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], r);
  // Punkte links und rechts gespiegelt
  const side = (points, s) => points.map(([x, y, ...rest]) => [x * s, y, ...rest]);

  // Geschlossenes Oval für ein Seil: halbe Breite rx, halbe Höhe ry, Lage z
  const oval = (rx, ry, y, z) => Array.from({ length: 20 }, (_, i) => [Math.cos(i * 18 * DEG) * rx, y + Math.sin(i * 18 * DEG) * ry, z + Math.sin(i * 36 * DEG) * 0.002]);

  // ---------- Handwerkzeug ----------

  // Schraubendreher mit Spitze unten: Griff schwarz mit farbigen Feldern; tip „flat“ oder „cross“
  function screwdriver(b, x, h, { color = TOOL_YELLOW, tip = 'flat' } = {}) {
    const grip = h * 0.42;
    const top = h / 2;
    const r = 0.012 + h * 0.022;
    b.cyl(r, grip * 0.72, DARK, [x, top - grip * 0.42, 0], UP).cyl(r * 0.86, grip * 0.14, 0x59636f, [x, top - grip * 0.05, 0], UP).cyl(r * 0.6, grip * 0.26, DARK, [x, top - grip * 0.86, 0], UP);
    for (const y of [0.27, 0.56]) for (const s of [-1, 1]) b.box(r * 0.6, grip * 0.22, r * 0.5, color, [x + s * r * 0.52, top - grip * y, r * 0.7]);
    b.cyl(r * 0.26, h - grip - 0.012, CHROME, [x, -h / 2 + (h - grip) / 2 + 0.012, 0], UP);
    if (tip === 'flat') plate(b, [[-r * 0.3, 0.014], [r * 0.3, 0.014], [r * 0.42, 0], [-r * 0.42, 0]], 0.003, COLORS.grey, [x, -h / 2, 0]);
    else b.cyl(r * 0.26, 0.014, COLORS.grey, [x, -h / 2 + 0.006, 0], [-90, 0, 0], { front: 0.001 });
  }

  // Backen der Zangen: Umriss der rechten Hälfte ab dem Gelenk nach oben
  const JAWS = {
    combi: [[0.001, 0], [0.026, 0.004], [0.027, 0.03], [0.02, 0.065], [0.013, 0.082], [0.001, 0.082], [0.004, 0.055], [0.001, 0.045]],
    cut: [[0, 0], [0.025, 0.004], [0.029, 0.026], [0.018, 0.05], [0.001, 0.056]],
    needle: [[0.001, 0], [0.022, 0.004], [0.019, 0.035], [0.008, 0.125], [0.001, 0.125]],
    round: [[0.002, 0], [0.022, 0.004], [0.02, 0.03], [0.012, 0.085], [0.004, 0.085]],
    pincer: [[0.002, 0], [0.022, 0], [0.042, 0.03], [0.04, 0.056], [0.012, 0.072], [0, 0.072], [0.018, 0.045]]
  };

  // Zange mit zwei farbigen Griffen, Backen oben; bent = Spitze nach rechts gekröpft
  function pliers(b, jaw, color, { bent = false } = {}) {
    for (const s of [-1, 1]) {
      b.tube(side([[0.012, 0.0, 0], [0.026, -0.022, 0], [0.036, -0.06, 0], [0.032, -0.12, 0], [0.022, -0.155, 0]], s), 0.0105, color);
      b.tube(side([[0.021, -0.016, 0], [0.036, -0.022, 0]], s), 0.012, color);
      const points = side(JAWS[jaw], s);
      plate(b, bent ? points.map(([x, y]) => [x + (y > 0.05 ? (y - 0.05) * 0.55 : 0), y]) : points, 0.014, s > 0 ? COLORS.steel : CHROME, [0, 0, s * 0.001]);
    }
    b.cyl(0.014, 0.02, COLORS.steel, [0, 0.012, 0]).cyl(0.006, 0.022, DARK, [0, 0.012, 0], undefined, { seg: 12 });
    // Greifzone und Schneiden
    if (!bent && (jaw === 'combi' || jaw === 'needle')) for (let i = 0; i < 5; i++) b.line([-0.009, 0.056 + i * 0.006, 0.009], [0.009, 0.056 + i * 0.006, 0.009], DARK);
  }

  // Verstellbare Rohrzange (Wasserpumpenzange) mit langen Griffen
  function pipePliers(b, color) {
    b.tube([[-0.01, 0, 0], [-0.03, -0.05, 0], [-0.034, -0.12, 0], [-0.026, -0.19, 0]], 0.0115, color).tube([[0.014, 0.01, 0], [0.034, -0.05, 0], [0.038, -0.12, 0], [0.032, -0.19, 0]], 0.0115, color);
    plate(b, [[-0.03, -0.03], [0.0, -0.035], [0.03, 0.03], [0.034, 0.075], [0.018, 0.115], [-0.022, 0.125], [-0.032, 0.112], [0.004, 0.092], [0.01, 0.065], [-0.012, 0.03]], 0.014, 0x7b858f);
    plate(b, [[0.024, -0.03], [0.036, 0.0], [0.004, 0.036], [-0.034, 0.062], [-0.056, 0.084], [-0.062, 0.07], [-0.044, 0.03], [-0.01, -0.01]], 0.015, CHROME, [0, 0, 0.006]);
    for (let i = 0; i < 6; i++) b.line([-0.026 + i * 0.005, 0.107 - i * 0.004, 0.0085], [-0.02 + i * 0.005, 0.117 - i * 0.004, 0.0085], DARK).line([-0.052 + i * 0.006, 0.076 - i * 0.005, 0.0145], [-0.046 + i * 0.006, 0.084 - i * 0.005, 0.0145], DARK);
    b.cyl(0.013, 0.026, COLORS.steel, [0.006, 0.012, 0.004]).cyl(0.006, 0.029, DARK, [0.006, 0.012, 0.004], undefined, { seg: 10 });
  }

  // Schlosserhammer: Kopf oben mit Bahn links und Finne rechts, Holzstiel mit farbigem Ende
  function hammer(b, end) {
    loft(b, [-0.16, -0.05, 0.1].map((y, i) => round([0.036, 0.034, 0.024][i], [0.026, 0.024, 0.018][i], 0.008).map(([x, z]) => [x, y, z])), WOOD);
    loft(b, [-0.165, -0.08].map((y) => round(0.0375, 0.0275, 0.008).map(([x, z]) => [x, y, z])), end);
    b.box(0.03, 0.03, 0.03, DARK, [0, 0.085, 0]);
    plate(b, [[-0.058, -0.017], [-0.02, -0.014], [0.02, -0.014], [0.066, -0.004], [0.066, 0.012], [0.02, 0.016], [-0.02, 0.016], [-0.058, 0.017]], 0.032, 0x4a525c, [0, 0.112, 0]);
    b.cyl(0.018, 0.012, 0x7b858f, [-0.062, 0.112, 0], ALONG);
  }

  // Ringschlüssel (ring = true) oder Gabelschlüssel mit zwei Enden, Länge h
  function wrench(b, x, h, ring) {
    const size = h * 0.075;
    plate(b, [[-size * 0.42, -h / 2 + size], [size * 0.42, -h / 2 + size], [size * 0.42, h / 2 - size], [-size * 0.42, h / 2 - size]], 0.006, CHROME, [x, 0, 0]);
    for (const s of [-1, 1]) {
      const r = size * (s > 0 ? 1.15 : 0.95);
      const y = s * (h / 2 - size);
      if (ring) b.ring(r * 0.8, r * 0.3, COLORS.steel, [x, y, 0]);
      else plate(b, [[-0.55, -1], [0.55, -1], [1.15, -0.2], [1.05, 0.75], [0.62, 1.05], [0.5, 0.1], [-0.5, 0.1], [-0.62, 1.05], [-1.05, 0.75], [-1.15, -0.2]].map(([u, v]) => [u * r, v * r * s]), 0.008, COLORS.steel, [x, y, 0]);
    }
  }

  // Innensechskantschlüssel als Winkel, Länge h
  const hexKey = (b, x, h, color = 0x6b747d, y = 0) => b.tube([[x, y - h / 2, 0], [x, y + h / 2 - 0.008, 0], [x + 0.004, y + h / 2, 0], [x + 0.012 + h * 0.2, y + h / 2, 0]], 0.0028 + h * 0.012, color);

  // Orange Schutzhülle oder Tasche mit dunkler Naht und Schlaufe
  function orangePouch(b, w, h) {
    plate(b, round(w, h, 0.02), 0.016, ORANGE);
    for (const s of [-1, 1]) b.box(0.006, h - 0.03, 0.018, DARK, [s * (w / 2 - 0.004), 0, 0]);
    b.box(w, 0.012, 0.02, DARK, [0, h / 2 - 0.03, 0]).tube([[-0.02, h / 2, 0], [-0.015, h / 2 + 0.03, 0], [0.015, h / 2 + 0.03, 0], [0.02, h / 2, 0]], 0.004, DARK);
  }

  // Trennscheibe: grauer Stahlkern mit geteiltem Rand
  function cuttingDisc(b, r, color, rim) {
    b.cyl(r, 0.006, color, [0, 0, 0], undefined, { seg: 44 }).cyl(r * 0.86, 0.008, COLORS.steel, [0, 0, 0], undefined, { seg: 40 }).cyl(r * 0.24, 0.01, rim, [0, 0, 0], undefined, { seg: 24 }).cyl(r * 0.1, 0.012, DARK, [0, 0, 0], undefined, { seg: 18 });
  }

  // Längshälfte der Schaufeltrage, Fußende bei +x: Rohrrahmen, drei Bleche mit Hammerschlag und drei offene Griffe; s = 1 obere, -1 untere Hälfte
  function scoopHalf(b, s) {
    const at = (points, z = 0) => points.map(([x, y]) => [x, y * s, z]);
    b.tube(at([[-0.815, 0.03], [-0.815, 0.15], [-0.79, 0.19], [-0.74, 0.208], [-0.6, 0.208], [0.36, 0.2]]), 0.013, COLORS.steel);
    b.tube(at([[0.36, 0.135], [0.7, 0.13], [0.77, 0.12], [0.81, 0.09], [0.82, 0.03]]), 0.012, COLORS.steel);
    // Bleche fassen außen um das Rohr, das mittlere ist an den Griffen ausgeschnitten; die Innenkante ist hell abgeschrägt
    const main = [[-0.415, 0.05], [0.345, 0.05], [0.345, 0.216]];
    for (const [x0, x1] of [[0.2, 0.33], [-0.08, 0.04], [-0.385, -0.255]]) main.push([x1, 0.216], [x1, 0.155], [x0, 0.155], [x0, 0.216]);
    main.push([-0.415, 0.216]);
    const sheets = [
      { outline: [[0.38, 0.022], [0.62, 0.022], [0.62, 0.147], [0.38, 0.147]], edge: 0.01, rail: 0.133, sleeves: [[0.38, 0.62]] },
      { outline: main, edge: 0.014, rail: 0.202, sleeves: [[0.33, 0.345], [0.04, 0.2], [-0.255, -0.08], [-0.415, -0.385]] },
      { outline: [[-0.68, 0.025], [-0.5, 0.025], [-0.5, 0.222], [-0.68, 0.222]], edge: 0.036, rail: 0.208, sleeves: [[-0.68, -0.5]] }
    ];
    for (const { outline, edge, rail, sleeves } of sheets) {
      const [x0, x1, y0] = [Math.min(...outline.map(([x]) => x)), Math.max(...outline.map(([x]) => x)), outline[0][1]];
      plate(b, outline.map(([x, y]) => [x, y * s]), 0.006, 0xb9c1c8, [0, 0, 0.012]);
      b.box(x1 - x0, edge, 0.003, 0xe3e8ec, [(x0 + x1) / 2, s * (y0 + edge / 2), 0.0165]);
      for (const [from, to] of sleeves) b.cyl(0.017, to - from, 0xb9c1c8, [(from + to) / 2, s * rail, 0], ALONG, { seg: 14 });
      // Hammerschlag: kurze versetzte Striche
      const top = outline === main ? 0.15 : rail - 0.02;
      for (let i = 0; x0 + 0.02 + i * 0.022 < x1 - 0.02; i++) for (let y = y0 + edge + 0.012 + (i * 7 % 5) * 0.006; y < top; y += 0.032) {
        const x = x0 + 0.02 + i * 0.022;
        b.line([x, s * y, 0.0165], [x + 0.01, s * (y + (i % 2 ? 0.004 : -0.004)), 0.0165], i % 3 ? 0x939da6 : 0xe6ebef);
      }
      for (const x of [x0 + 0.012, x1 - 0.012]) for (const y of [y0 + edge + 0.018, top - 0.004]) b.cyl(0.005, 0.004, COLORS.steel, [x, s * y, 0.017], undefined, { seg: 10 });
    }
    // Gelenkstück zwischen Fußteil und Mittelteil, außen steht der Riegel der Längenverstellung ab
    b.box(0.022, 0.085, 0.024, CHROME, [0.362, s * 0.168, 0]).box(0.034, 0.03, 0.018, COLORS.grey, [0.372, s * 0.205, 0.004]).cyl(0.004, 0.022, DARK, [0.378, s * 0.21, 0.004], undefined, { seg: 10 });
  }

  // Folienbeutel mit Elektroden: grauer Balken oben, farbiger Streifen rechts, wahlweise Kabel mit Stecker
  function electrodes(b, w, h, stripe, word, cable) {
    plate(b, [[-w / 2, -h / 2], [0, -h / 2 + 0.004], [w / 2, -h / 2], [w / 2 - 0.003, 0], [w / 2, h / 2], [0, h / 2 - 0.004], [-w / 2, h / 2], [-w / 2 + 0.003, 0]], 0.012, 0xf0f3f5);
    b.box(w * 0.78, h * 0.14, 0.002, COLORS.grey, [-w * 0.06, h * 0.34, 0.007]).box(w * 0.11, h * 0.84, 0.002, stripe, [w * 0.385, 0, 0.007]);
    part(b, [w * 0.385, 0, 0.0085], [0, 0, -90], (g) => g.decal(h * 0.5, w * 0.075, lettering(word, '#FFFFFF', '700'), [0, 0, 0]));
    for (let i = 0; i < 4; i++) b.box(w * (i % 2 ? 0.32 : 0.38), h * 0.018, 0.001, COLORS.grey, [-w * 0.24 + (i % 2 ? -0.004 : 0), h * (0.16 - i * 0.07), 0.0075]);
    // Figur der Zielgruppe
    b.cyl(0.006, 0.001, DARK, [w * 0.15, h * 0.08, 0.0075], undefined, { seg: 12 }).box(0.012, h * 0.17, 0.001, DARK, [w * 0.15, -h * 0.06, 0.0075]);
    for (const s of [-1, 1]) b.line([w * 0.15, h * 0.02, 0.0085], [w * 0.15 + s * 0.016, -h * 0.05, 0.0085]).line([w * 0.15 + s * 0.003, -h * 0.14, 0.0085], [w * 0.15 + s * 0.007, -h * 0.25, 0.0085]);
    if (!cable) return;
    for (const s of [-1, 1]) b.tube([[w * 0.36, h / 2, s * 0.003], [w * 0.3, h * 0.66, s * 0.003], [0, h * 0.8 + s * 0.004, s * 0.003], [-w * 0.45, h * 0.72 + s * 0.004, s * 0.003], [-w * 0.55, h * 0.62, s * 0.003]], 0.0025, COLORS.black);
    b.box(0.032, 0.028, 0.014, PLASTIC, [-w * 0.55, h * 0.56, 0]);
    for (let i = 0; i < 4; i++) b.box(0.005, 0.014, 0.008, PLASTIC, [-w * 0.55 - 0.012 + i * 0.008, h * 0.56 - 0.02, 0]);
  }

  // Aufgerolltes schwarzes Kabel; Enden rechts unten
  function cable(b, r, turns, radius = 0.007) {
    b.tube(coil(r, r * 0.8, turns, turns * 0.011), radius, COLORS.black);
  }

  // Karabiner aus Stahl, Öffnung rechts, Mitte bei (x, y)
  function carabiner(b, x, y, h, color = GOLD) {
    const w = h * 0.52;
    b.tube([[x - w / 2, y - h * 0.32, 0], [x - w / 2, y + h * 0.28, 0], [x - w * 0.1, y + h / 2, 0], [x + w * 0.42, y + h * 0.4, 0], [x + w / 2, y + h * 0.22, 0], [x + w * 0.36, y - h * 0.34, 0], [x, y - h / 2, 0], [x - w / 2, y - h * 0.32, 0]], h * 0.06, color);
    b.cyl(h * 0.085, h * 0.26, color, [x + w * 0.43, y - h * 0.05, 0], [90, 0, 4]);
  }

  // FFP2-Maske mit Ventil und zwei Gummibändern
  function ffpMask(b) {
    loft(b, [[1, 0], [0.9, 0.018], [0.55, 0.036], [0.12, 0.044]].map(([k, z]) => rounded([[-0.075, 0.012], [-0.03, 0.062], [0.03, 0.062], [0.075, 0.012], [0.05, -0.052], [-0.05, -0.052]], 0.02).map(([x, y]) => [x * k, y * k, z])), 0xf4f6f7);
    b.line([-0.066, 0.004, 0.012], [0.066, 0.004, 0.012], COLORS.grey).cyl(0.017, 0.012, 0xe2e7eb, [0.022, -0.02, 0.04]).box(0.045, 0.006, 0.004, COLORS.steel, [0, 0.052, 0.012], [-35, 0, 0]);
    for (const s of [-1, 1]) for (const y of [0.03, -0.03]) b.tube([[s * 0.062, y, 0.002], [s * 0.095, y * 1.5, -0.01], [s * 0.1, y * 2.1, -0.012], [s * 0.05, y * 2.3, -0.012]], 0.002, TOOL_YELLOW);
  }

  // Hängende Schlinge aus Gurtband zwischen zwei Punkten, flach zur Vorderseite
  const strap = (b, points, w, color) => band(b, points, w, 0.007, color, [0, 0, 1]);

  window.Vehicle3D.addModels({
    // Gelber B-Schlauch als runde Rolle
    'hose-b-roll': (b) => hoseRoll(b, 0.15, 0.1, NEON, 0.062),

    // ---------- Korbtrage ----------

    // Schaufeltrage aus Aluminium, der Länge nach teilbar: an beiden Enden ein Verschluss im Rohrbügel, Aufkleber am Kopfteil
    'scoop-stretcher'(b) {
      for (const s of [-1, 1]) scoopHalf(b, s);
      for (const x of [-0.815, 0.82]) {
        b.box(0.036, 0.09, 0.032, CHROME, [x, 0, 0]).box(0.039, 0.004, 0.035, DARK, [x, -0.005, 0]).box(0.03, 0.036, 0.006, COLORS.steel, [x, 0.022, 0.018]).cyl(0.008, 0.008, COLORS.grey, [x, 0.022, 0.022], undefined, { seg: 6 });
      }
      b.box(0.045, 0.024, 0.004, COLORS.white, [-0.457, 0.203, 0.013]);
      part(b, [-0.457, 0.203, 0.0155], [0, 0, 0], (g) => g.decal(0.043, 0.012, lettering('KOPFTEIL', '#C4231F', '700'), [0, 0, 0]));
    },

    // Rettungstuch rot: aufgenähte Gurte, blaue Schlaufen mit schwarzen Griffen und Fußtasche unten
    'rescue-cloth-red'(b) {
      cloth(b, [1.5, 0.62, 0.02], 0xcc2b2b, [0, 0, 0], { r: [0, 0, 0] });
      for (const y of [-0.14, 0.14]) b.box(1.46, 0.035, 0.004, 0x9c1f22, [0, y, 0.011]);
      for (const x of [-0.5, 0, 0.5]) {
        b.box(0.035, 0.6, 0.004, 0x9c1f22, [x, 0, 0.012]);
        for (const s of [-1, 1]) b.tube([[x - 0.06, s * 0.3, 0.004], [x - 0.05, s * 0.38, 0.004], [x + 0.05, s * 0.38, 0.004], [x + 0.06, s * 0.3, 0.004]], 0.011, BLUE).cyl(0.017, 0.08, COLORS.black, [x, s * 0.382, 0.004], ALONG);
      }
      b.tube([[0.74, -0.08, 0.004], [0.82, -0.06, 0.004], [0.82, 0.06, 0.004], [0.74, 0.08, 0.004]], 0.011, BLUE).cyl(0.017, 0.08, COLORS.black, [0.822, 0, 0.004], UP);
      plate(b, round(0.26, 0.5, 0.05, 0.58, 0), 0.008, 0xb42427, [0, 0, 0.014]);
    },

    // Älteres Rettungstuch: grauweißes Gewebe, zusammengelegt, mit Griffschlitzen am Rand
    'rescue-cloth-white'(b) {
      for (let i = 0; i < 3; i++) cloth(b, [0.62 - i * 0.02, 0.44 - i * 0.02, 0.016], i % 2 ? 0xd7dbd9 : 0xe6e9e7, [i * 0.008, i * 0.008, i * 0.017], { r: [0, 0, 0] });
      b.box(0.075, 0.4, 0.004, 0xc3c9c7, [-0.25, 0.016, 0.045]);
      for (const y of [-0.12, 0.016, 0.15]) plate(b, round(0.024, 0.085, 0.011, -0.25, y), 0.003, DARK, [0, 0, 0.0485]);
      b.line([-0.2, 0.05, 0.045], [0.28, 0.07, 0.045], COLORS.grey).line([-0.2, -0.09, 0.045], [0.27, -0.075, 0.045], COLORS.grey);
    },

    // Evakuierungsmatte: graubeige mit weißem Rand, rechts breites dunkelblaues Band mit Schlaufen, Gurt mit blauer Schnalle
    'evacuation-mat'(b) {
      plate(b, round(1.36, 0.56, 0.05), 0.03, 0xf0f1ee);
      plate(b, round(1.31, 0.51, 0.04), 0.036, 0xb9b3a3);
      b.box(0.16, 0.52, 0.04, 0x2a3d78, [0.52, 0, 0]);
      for (const y of [-0.17, 0, 0.17]) b.tube([[0.6, y - 0.05, 0.012], [0.71, y - 0.04, 0.02], [0.71, y + 0.04, 0.02], [0.6, y + 0.05, 0.012]], 0.012, BLUE);
      for (const x of [-0.42, -0.02]) b.box(0.05, 0.53, 0.042, 0xf0f1ee, [x, 0, 0]).box(0.085, 0.06, 0.054, BLUE, [x, 0.02, 0]).box(0.05, 0.02, 0.058, DARK, [x, 0.02, 0]);
      b.box(0.2, 0.14, 0.038, COLORS.white, [0.24, 0.1, 0]).box(0.2, 0.045, 0.039, BLUE, [0.24, 0.148, 0]);
      for (let i = 0; i < 3; i++) b.box(0.14 - i * 0.02, 0.008, 0.0395, COLORS.grey, [0.23, 0.1 - i * 0.025, 0]);
    },

    // Transportgehänge: oben ein D-Ring, zwei Arme, daran je zwei Gurte (schwarz und gelb) mit Karabinern
    'stretcher-sling'(b) {
      const RING = 0x9aa2aa;
      b.ring(0.045, 0.01, RING, [0, 0.42, 0]);
      for (const s of [-1, 1]) {
        strap(b, side([[0.0, 0.385, 0], [0.07, 0.27, 0], [0.17, 0.12, 0]], s), 0.045, 0x3b4a66);
        b.ring(0.032, 0.008, RING, [s * 0.185, 0.085, 0]);
        for (const [x, color] of [[0.085, COLORS.black], [0.29, TOOL_YELLOW]]) {
          strap(b, side([[0.185, 0.06, 0.004], [(0.185 + x) / 2, -0.12, 0.004], [x, -0.3, 0.004]], s), 0.034, color);
          b.box(0.045, 0.05, 0.018, DARK, [s * (x * 0.55 + 0.085), -0.13, 0.006], [0, 0, s * (x > 0.2 ? 16 : -16)]);
          carabiner(b, s * x, -0.365, 0.12);
        }
      }
    },

    // ---------- Handwerkzeug der Koffer ----------

    'pliers-combi-red': (b) => pliers(b, 'combi', RED),
    'pliers-combi-blue': (b) => pliers(b, 'combi', BLUE),
    'pliers-cut-red': (b) => pliers(b, 'cut', RED),
    'pliers-cut-blue': (b) => pliers(b, 'cut', BLUE),
    'pliers-needle': (b) => pliers(b, 'needle', BLUE),
    'pliers-needle-bent': (b) => pliers(b, 'needle', RED, { bent: true }),
    'pliers-round': (b) => pliers(b, 'round', RED),
    'pliers-pincer': (b) => pliers(b, 'pincer', RED),
    'pipe-pliers': (b) => pipePliers(b, RED),

    // Sätze von Schraubendrehern, nach Größe sortiert
    'screwdrivers-flat-4'(b) { [0.28, 0.25, 0.22, 0.19].forEach((h, i) => screwdriver(b, (i - 1.5) * 0.05, h)); },
    'screwdrivers-flat-5'(b) { [0.29, 0.26, 0.23, 0.2, 0.17].forEach((h, i) => screwdriver(b, (i - 2) * 0.048, h)); },
    'screwdrivers-cross-2'(b) { [0.25, 0.21].forEach((h, i) => screwdriver(b, (i - 0.5) * 0.055, h, { tip: 'cross' })); },
    'screwdriver-bit': (b) => screwdriver(b, 0, 0.2, { color: 0x1fa37a, tip: 'cross' }),

    // Schlüssel mit Quergriff: schwarz mit hellblauen Enden
    'key-t-handle'(b) {
      b.box(0.1, 0.028, 0.022, DARK, [0, 0.09, 0]).cyl(0.008, 0.18, CHROME, [0, -0.01, 0], UP);
      for (const s of [-1, 1]) b.box(0.02, 0.03, 0.024, 0x35a7c4, [s * 0.058, 0.09, 0]);
      b.box(0.022, 0.02, 0.02, 0x35a7c4, [0, 0.068, 0]);
    },
    // Dreikantschlüssel: Vierkantstab mit Querstift und dreieckiger Öffnung oben
    'triangle-key'(b) {
      b.box(0.016, 0.15, 0.012, 0x8b949c, [0, -0.02, 0]).cyl(0.006, 0.11, CHROME, [0, 0.045, 0.004], ALONG);
      plate(b, [[-0.017, 0], [0.017, 0], [0, 0.03]], 0.02, CHROME, [0, 0.052, 0.004], undefined, [[0, 0.01, 0.006, 0.006]]);
    },
    'hammer-black': (b) => hammer(b, DARK),
    'hammer-red': (b) => hammer(b, RED),
    'claw-bar'(b) {
      b.tube([[0.03, 0.115, 0], [0.012, 0.142, 0], [-0.012, 0.14, 0], [-0.02, 0.115, 0], [-0.012, 0.02, 0], [-0.01, -0.12, 0]], 0.0095, BLUE);
      plate(b, [[-0.014, -0.115], [-0.006, -0.115], [0.006, -0.15], [-0.022, -0.15]], 0.012, BLUE);
      plate(b, [[0.026, 0.12], [0.036, 0.112], [0.046, 0.085], [0.036, 0.085], [0.034, 0.1]], 0.018, BLUE);
    },
    // Spachtel mit Holzgriff
    'spatula'(b) {
      plate(b, [[-0.05, -0.1], [0.05, -0.1], [0.018, 0.0], [-0.018, 0.0]], 0.003, CHROME);
      loft(b, [[-0.005, 0.03], [0.05, 0.034], [0.1, 0.03]].map(([y, w]) => round(w, 0.02, 0.008).map(([x, z]) => [x, y, z])), WOOD);
      for (const y of [0.02, 0.07]) b.cyl(0.004, 0.022, COLORS.steel, [0, y, 0], undefined, { seg: 10 });
    },
    // Dünne Holzkeile zum Offenhalten
    'wood-wedges-6'(b) {
      for (let i = 0; i < 6; i++) plate(b, [[-0.022, -0.07], [0.022, -0.07], [0.022, 0.07], [0.014, 0.07]], 0.026, i % 2 ? 0xb9803f : WOOD, [(i % 3 - 1) * 0.062, i < 3 ? 0.08 : -0.08, 0], [0, 0, i % 2 ? 4 : -4]);
    },
    'wood-wedges-2'(b) {
      for (const s of [-1, 1]) part(b, [s * 0.045, 0, 0], [0, 0, s * 5], (g) => {
        plate(g, [[-0.032, -0.1], [0.032, -0.1], [0.032, 0.1], [0.022, 0.1]], 0.04, WOOD);
        for (const x of [0.004, 0.018]) g.line([x, -0.09, 0.0205], [x + 0.008, 0.05, 0.0205], 0x8a5a2c);
      });
    },
    // Öffnungsbleche: dünne, biegsame Stahlbleche
    'opening-sheets-2'(b) {
      for (const [x, z, turn] of [[-0.03, 0, 6], [0.03, 0.006, -5]]) part(b, [x, 0, z], [0, 0, turn], (g) => {
        plate(g, round(0.12, 0.2, 0.012), 0.003, CHROME);
        g.line([-0.045, 0.06, 0.002], [0.03, -0.07, 0.002], COLORS.white).line([-0.02, 0.07, 0.002], [0.045, -0.045, 0.002], COLORS.white);
      });
    },
    // Dietriche: gebogene Drähte am Ring
    'lock-picks-10'(b) {
      b.ring(0.02, 0.003, COLORS.steel, [0, 0.11, 0]);
      for (let i = 0; i < 10; i++) part(b, [0, 0.092, i % 2 * 0.004], [0, 0, (i - 4.5) * 9], (g) => g.tube([[0, 0, 0], [0, -0.13, 0], [0.008 + (i % 3) * 0.006, -0.135, 0], [0.008 + (i % 3) * 0.006, -0.152 - (i % 2) * 0.01, 0]], 0.0028, CHROME));
    },
    // Tasche mit dem Ziehwerkzeug: durchsichtige Front, gelber Rand, schwarzer Reißverschluss, darin der Ratschenschlüssel
    'puller-pouch'(b) {
      plate(b, round(0.36, 0.17, 0.03), 0.03, TOOL_YELLOW);
      plate(b, round(0.35, 0.16, 0.028), 0.036, DARK);
      plate(b, round(0.325, 0.135, 0.022), 0.04, CLEAR);
      b.cyl(0.02, 0.1, COLORS.steel, [-0.1, -0.03, 0.022], ALONG).cyl(0.0215, 0.035, COLORS.grey, [-0.09, -0.03, 0.022], ALONG);
      part(b, [0.05, 0.015, 0.03], [0, 0, 8], (g) => { g.box(0.12, 0.02, 0.008, CHROME, [0, 0, 0]); for (const s of [-1, 1]) g.ring(0.014, 0.006, COLORS.steel, [s * 0.066, 0, 0]); });
      b.box(0.014, 0.03, 0.006, DARK, [0.172, 0.07, 0.02]);
    },
    // Vollsichtbrille: klare Scheibe mit weichem Rahmen, weißen Lüftungsknöpfen und schwarzem Band
    'full-view-goggles'(b) {
      const shape = (k) => rounded([[-0.085, -0.03], [-0.03, -0.042], [0, -0.012], [0.03, -0.042], [0.085, -0.03], [0.085, 0.035], [-0.085, 0.035]], 0.02).map(([x, y]) => [x * k, y * k]);
      loft(b, [[1, -0.02], [1.02, 0], [0.96, 0.014]].map(([k, z]) => shape(k).map(([x, y]) => [x, y, z])), CLEAR);
      b.tube(shape(1.02).map(([x, y]) => [x, y, 0.002]), 0.005, 0xf0f5f8, true);
      for (const x of [-0.06, 0.06]) b.cyl(0.009, 0.016, COLORS.white, [x, 0.037, -0.004], UP);
      strap(b, [[-0.088, 0, -0.01], [-0.12, 0.03, -0.03], [-0.07, 0.075, -0.04], [0.07, 0.075, -0.04], [0.12, 0.03, -0.03], [0.088, 0, -0.01]], 0.018, COLORS.black);
    },
    // Sätze im blauen Werkzeugkoffer
    'ring-wrenches'(b) { for (let i = 0; i < 6; i++) wrench(b, (i - 2.5) * 0.042, 0.27 - i * 0.025, true); },
    'open-wrenches'(b) { for (let i = 0; i < 6; i++) wrench(b, (i - 2.5) * 0.042, 0.26 - i * 0.024, false); },
    'open-wrenches-2'(b) { for (let i = 0; i < 2; i++) part(b, [(i - 0.5) * 0.05, 0, 0], [0, 0, 0], (g) => { g.box(0.014, 0.13, 0.006, DARK, [0, 0, 0]); for (const s of [-1, 1]) plate(g, side([[0.007, 0], [0.018, 0.012], [0.017, 0.03], [0.009, 0.034], [0.008, 0.018], [-0.008, 0.018], [-0.009, 0.034], [-0.017, 0.03], [-0.018, 0.012], [-0.007, 0]], 1).map(([x, y]) => [x, s * (y + 0.06)]), 0.009, PLASTIC); }); },
    'bit-ratchet-set'(b) {
      plate(b, round(0.17, 0.1, 0.018), 0.036, RED);
      plate(b, round(0.155, 0.078, 0.014, 0, 0.005), 0.04, PLASTIC);
      for (let i = 0; i < 8; i++) for (const y of [-0.008, 0.026]) b.cyl(0.0045, 0.022, i % 3 ? CHROME : TOOL_YELLOW, [-0.06 + i * 0.017, y, 0.022], UP, { seg: 6 });
      b.box(0.06, 0.008, 0.012, 0xa31a14, [0, -0.047, 0.014]);
    },
    'cutter-knife'(b) {
      plate(b, [[-0.013, -0.075], [0.013, -0.075], [0.017, 0.02], [0.01, 0.055], [-0.012, 0.055], [-0.017, 0.0]], 0.02, 0x8d969e);
      plate(b, [[-0.01, 0.05], [0.008, 0.05], [0.012, 0.075], [-0.006, 0.09]], 0.003, CHROME).box(0.01, 0.022, 0.024, RED, [0, 0.015, 0.002]);
    },
    'insulating-tapes'(b) {
      [[-0.05, 0.03, COLORS.white], [0.03, 0.045, RED], [-0.035, -0.045, BLUE], [0.045, -0.035, TOOL_YELLOW]].forEach(([x, y, color], i) => b.ring(0.028, 0.012, color, [x, y, i * 0.004]).cyl(0.02, 0.018, 0xa9774a, [x, y, i * 0.004], undefined, { open: true }));
    },
    'hose-clamps'(b) {
      for (const [x, y, r] of [[0, 0, 0.05], [0.006, -0.008, 0.032], [-0.06, 0.05, 0.022]]) b.cyl(r, 0.012, CHROME, [x, y, 0], undefined, { open: true, seg: 30 }).box(0.022, 0.016, 0.018, COLORS.steel, [x + r * 0.75, y + r * 0.75, 0], [0, 0, -45]).cyl(0.006, 0.012, COLORS.grey, [x + r * 0.75 + 0.01, y + r * 0.75 - 0.012, 0], [90, 0, 45], { seg: 6 });
    },
    'folding-rule'(b) {
      for (let i = 0; i < 4; i++) b.box(0.036, 0.23, 0.0045, i % 2 ? 0xe8c14a : 0xf0cf62, [0, 0, i * 0.005]);
      for (let i = 0; i < 20; i++) b.line([-0.018, -0.1 + i * 0.0105, 0.018], [-0.018 + (i % 5 ? 0.007 : 0.014), -0.1 + i * 0.0105, 0.018], DARK);
      for (const y of [-0.105, 0.105]) b.cyl(0.007, 0.024, COLORS.steel, [0, y, 0.007], undefined, { seg: 14 });
    },
    'hex-keys'(b) { for (let i = 0; i < 7; i++) hexKey(b, (i - 3.4) * 0.024, 0.14 - i * 0.013); },
    'chisels-2'(b) {
      plate(b, [[-0.011, -0.1], [0.011, -0.1], [0.009, 0.1], [-0.009, 0.1]], 0.016, 0x59636f, [-0.03, 0, 0]);
      plate(b, [[-0.016, -0.115], [0.016, -0.115], [0.011, -0.085], [-0.011, -0.085]], 0.01, CHROME, [-0.03, 0, 0]);
      b.cyl(0.0095, 0.19, 0x59636f, [0.03, 0.005, 0], UP, { seg: 8 }).cyl(0.0095, 0.03, CHROME, [0.03, -0.1, 0], [-90, 0, 0], { front: 0.001, seg: 8 });
    },
    'pin-punches'(b) {
      for (let i = 0; i < 6; i++) b.cyl(0.0065, 0.07, 0x59636f, [(i - 2.5) * 0.022, 0.03, 0], UP, { seg: 8 }).cyl(0.0018 + i * 0.0005, 0.065, CHROME, [(i - 2.5) * 0.022, -0.035, 0], UP);
      b.box(0.15, 0.022, 0.02, RED, [0, 0.032, 0]);
    },
    'multimeter'(b) {
      plate(b, round(0.09, 0.17, 0.016), 0.034, TOOL_YELLOW);
      plate(b, round(0.078, 0.155, 0.012), 0.04, PLASTIC);
      b.box(0.06, 0.036, 0.004, 0xb9c9b0, [0, 0.048, 0.02]).decal(0.045, 0.024, lettering('0.00', '#1F2A33', '700'), [0, 0.048, 0.0225]);
      b.cyl(0.023, 0.012, DARK, [0, -0.012, 0.022]).box(0.006, 0.036, 0.006, COLORS.white, [0, -0.012, 0.029], [0, 0, -30]);
      for (const [x, color] of [[-0.024, COLORS.black], [0, COLORS.black], [0.024, RED]]) b.cyl(0.008, 0.008, color, [x, -0.06, 0.021]);
      b.tube([[0.024, -0.06, 0.028], [0.03, -0.1, 0.03], [0.075, -0.1, 0.02], [0.075, 0.0, 0.01]], 0.003, RED).cyl(0.006, 0.07, RED, [0.075, 0.035, 0.01], UP).tube([[0, -0.06, 0.028], [-0.01, -0.105, 0.03], [-0.07, -0.1, 0.02], [-0.07, 0.0, 0.01]], 0.003, COLORS.black).cyl(0.006, 0.07, COLORS.black, [-0.07, 0.035, 0.01], UP);
    },
    // Türöffnungskoffer 2: Schrauben, Bohrer, Bits, Lampe und Fräser
    'pull-screws-3'(b) {
      [-0.075, 0, 0.075].forEach((x, i) => {
        b.box(0.055, 0.2, 0.05, PLASTIC, [x, 0, 0]).box(0.056, 0.012, 0.051, COLORS.grey, [x, 0.07, 0]).box(0.026, 0.09, 0.002, 0x2fbf9b, [x, -0.02, 0.026]);
        part(b, [x, -0.02, 0.0275], [0, 0, 90], (g) => g.decal(0.05, 0.02, lettering(String(i + 1), '#123A30', '800'), [0, 0, 0]));
      });
    },
    'drill-bit-box'(b) {
      b.box(0.17, 0.1, 0.03, 0x24408f, [0, -0.04, 0]).box(0.17, 0.012, 0.03, 0x1b3170, [0, 0.012, 0]);
      for (let i = 0; i < 8; i++) b.cyl(0.0022 + i * 0.0006, 0.06 + i * 0.006, i % 2 ? COLORS.steel : GOLD, [-0.068 + i * 0.0195, 0.04 + i * 0.003, 0], UP, { seg: 8 });
      b.box(0.09, 0.045, 0.002, COLORS.white, [0, -0.045, 0.0155]);
    },
    'pocket-torch'(b) {
      b.cyl(0.013, 0.09, PLASTIC, [0, -0.01, 0], UP).cyl(0.017, 0.034, DARK, [0, 0.05, 0], [-90, 0, 0], { front: 0.0175 }).cyl(0.014, 0.004, 0xfff3b0, [0, 0.0685, 0], [-90, 0, 0]);
      for (let i = 0; i < 6; i++) b.ring(0.0135, 0.0015, COLORS.black, [0, -0.045 + i * 0.013, 0], UP);
      b.box(0.005, 0.05, 0.004, COLORS.steel, [0.0, -0.02, 0.016]).cyl(0.009, 0.006, DARK, [0, -0.058, 0], UP);
    },
    'milling-bits'(b) {
      [[-0.06, 0.12, 0.004], [-0.025, 0.08, 0.004]].forEach(([x, h, r]) => b.cyl(r, h, CHROME, [x, 0, 0], UP).cyl(r * 1.4, h * 0.35, GOLD, [x, -h * 0.35, 0], UP, { seg: 8 }));
      b.cyl(0.004, 0.06, CHROME, [0.015, 0.02, 0], UP).add(new b.T.SphereGeometry(0.013, 16, 12), 0xb06a5a, [0.015, -0.022, 0]);
      b.cyl(0.004, 0.06, CHROME, [0.055, 0.02, 0], UP).cyl(0.013, 0.034, 0xb06a5a, [0.055, -0.024, 0], [90, 0, 0], { front: 0.002 });
    },

    // ---------- Sägen und Trennschleifer ----------

    // Zwei flache orange Fällkeile aus Kunststoff
    'felling-wedges-2'(b) {
      for (const s of [-1, 1]) part(b, [s * 0.055, 0, 0], [0, 0, s * 4], (g) => {
        loft(g, [[-0.1, 0.004], [0.075, 0.026], [0.1, 0.028]].map(([y, d]) => round(0.08, d, 0.0015).map(([x, z]) => [x, y, z])), ORANGE);
        for (let i = 0; i < 4; i++) g.box(0.07, 0.005, 0.004, 0xc84a10, [0, -0.05 + i * 0.034, 0.005 + i * 0.0021]);
      });
    },
    'felling-wedges-alu-2'(b) {
      for (const s of [-1, 1]) part(b, [s * 0.05, 0, 0], [0, 0, s * 4], (g) => {
        loft(g, [[-0.1, 0.004], [0.08, 0.028], [0.1, 0.028]].map(([y, d]) => round(0.065, d, 0.0015).map(([x, z]) => [x, y, z])), CHROME);
        for (const x of [-0.016, 0.016]) g.line([x, -0.085, 0.004], [x, 0.07, 0.015], COLORS.grey);
      });
    },
    // Schwarzer Ausgießer des Kombikanisters mit Verschlusskappe
    'combi-spout'(b) {
      b.cyl(0.03, 0.03, PLASTIC, [0, -0.06, 0], UP).cyl(0.016, 0.1, PLASTIC, [0.0, 0.0, 0], UP).cyl(0.021, 0.035, DARK, [0, 0.06, 0], UP);
      for (let i = 0; i < 5; i++) b.ring(0.0165, 0.002, COLORS.black, [0, -0.03 + i * 0.016, 0], UP);
      b.tube([[0.028, -0.06, 0], [0.055, -0.03, 0], [0.06, 0.02, 0]], 0.003, COLORS.black).cyl(0.024, 0.024, PLASTIC, [0.062, 0.04, 0], UP);
    },
    'sabre-saw'(b) {
      const YELLOW = 0xf5b417;
      loft(b, [[-0.1, 0.045], [-0.08, 0.075], [0.02, 0.09], [0.05, 0.095]].map(([x, h]) => round(h, h * 0.8, h * 0.25).map(([y, z]) => [x, y + 0.02, z])), PLASTIC);
      loft(b, [[0.05, 0.095], [0.13, 0.095], [0.16, 0.07]].map(([x, h]) => round(h, h * 0.8, h * 0.25).map(([y, z]) => [x, y + 0.02, z])), YELLOW);
      b.tube([[0.14, 0.05, 0], [0.21, 0.055, 0], [0.235, 0.02, 0], [0.225, -0.06, 0], [0.18, -0.07, 0], [0.13, -0.02, 0]], 0.017, YELLOW).tube([[0.226, 0.045, 0], [0.24, 0.0, 0], [0.232, -0.05, 0]], 0.0185, PLASTIC).box(0.02, 0.03, 0.02, COLORS.black, [0.205, 0.028, 0]);
      b.box(0.09, 0.035, 0.004, DARK, [0.1, 0.025, 0.04]).cyl(0.015, 0.008, DARK, [0.02, 0.035, 0.038]);
      b.box(0.016, 0.075, 0.03, COLORS.grey, [-0.115, 0.01, 0]);
      const teeth = Array.from({ length: 19 }, (_, i) => [-0.29 + i * 0.01, i % 2 ? 0.004 : -0.002]);
      plate(b, [...teeth, [-0.11, 0.022], [-0.28, 0.022], [-0.295, 0.01]], 0.003, CHROME);
      b.tube([[0.225, -0.065, 0], [0.24, -0.1, 0], [0.18, -0.125, 0.01], [0.06, -0.11, 0.02], [-0.04, -0.125, 0.01], [0.04, -0.14, 0], [0.16, -0.13, 0]], 0.006, COLORS.black);
    },
    'ffp-masks-2'(b) { for (const s of [-1, 1]) part(b, [s * 0.055, s * 0.045, s * 0.03], [0, 0, s * -6], ffpMask); },
    'ffp-masks-4'(b) { for (let i = 0; i < 4; i++) part(b, [(i % 2 - 0.5) * 0.23, i < 2 ? 0.085 : -0.085, 0], [0, 0, i % 2 ? 5 : -5], ffpMask); },
    // Markierungsstift, weiß mit hellen Kappen
    'marker-pen'(b) {
      b.cyl(0.012, 0.09, 0xf0f3f5, [0, 0, 0], UP).cyl(0.0125, 0.034, 0xbfdce0, [0, 0.062, 0], UP).cyl(0.0125, 0.02, 0xbfdce0, [0, -0.055, 0], UP);
      b.box(0.012, 0.05, 0.002, RED, [0, 0.005, 0.0122]).box(0.004, 0.03, 0.006, 0xbfdce0, [0, 0.062, 0.014]);
    },
    'sabre-blades'(b) {
      for (const [y, w, x] of [[0.055, 0.24, 0], [0.02, 0.2, -0.02]]) b.box(w, 0.026, 0.01, COLORS.white, [x, y, 0]).box(w * 0.5, 0.027, 0.011, 0x2f8fd0, [x + w * 0.25, y, 0]).box(w * 0.16, 0.027, 0.011, RED, [x - w * 0.12, y, 0]);
      for (let k = 0; k < 3; k++) plate(b, [...Array.from({ length: 21 }, (_, i) => [-0.1 + i * 0.01, i % 2 ? 0.004 : 0]), [0.112, 0.006], [0.112, 0.014], [-0.09, 0.016], [-0.104, 0.008]], 0.003, k === 1 ? COLORS.grey : CHROME, [k * 0.008, -0.022 - k * 0.026, 0]);
    },
    // Trennscheibe mit Diamantsegmenten und Lochgruppen
    'diamond-disc'(b) {
      cuttingDisc(b, 0.165, 0x7b858f, COLORS.grey);
      for (let i = 0; i < 16; i++) { const a = i * 22.5 * DEG; b.line([Math.cos(a) * 0.14, Math.sin(a) * 0.14, 0.005], [Math.cos(a) * 0.166, Math.sin(a) * 0.166, 0.005], COLORS.black); }
      for (let i = 0; i < 5; i++) for (let k = -1; k < 2; k++) { const a = (i * 72 + k * 9) * DEG; b.cyl(0.0065, 0.01, DARK, [Math.cos(a) * 0.105, Math.sin(a) * 0.105, 0], undefined, { seg: 12 }); }
    },
    'cutting-discs'(b) {
      for (const [x, y, z] of [[-0.035, 0.015, 0], [0.035, -0.015, 0.012]]) part(b, [x, y, z], [0, 0, 0], (g) => { g.cyl(0.075, 0.005, 0x4a4f55, [0, 0, 0], undefined, { seg: 36 }).cyl(0.04, 0.006, 0xe8e4d4, [0, 0, 0], undefined, { seg: 28 }).cyl(0.034, 0.0065, BLUE, [0, 0, 0], undefined, { seg: 28 }).cyl(0.015, 0.008, CHROME, [0, 0, 0]).cyl(0.009, 0.009, DARK, [0, 0, 0]); });
    },
    // Grüne Hülle mit Gabelschlüssel und Stiftschlüssel für den Scheibenwechsel
    'disc-tools'(b) {
      part(b, [-0.02, 0.05, 0], [0, 0, 8], (g) => { g.box(0.016, 0.16, 0.007, CHROME, [0, 0, 0]); plate(g, [[-0.008, 0], [0.008, 0], [0.022, 0.018], [0.02, 0.04], [0.01, 0.046], [0.009, 0.022], [-0.009, 0.022], [-0.01, 0.046], [-0.02, 0.04], [-0.022, 0.018]], 0.009, CHROME, [0, 0.075, 0]); });
      part(b, [0.03, 0.045, 0.004], [0, 0, -7], (g) => { g.box(0.02, 0.17, 0.006, COLORS.grey, [0, 0, 0]); for (const s of [-1, 1]) g.cyl(0.004, 0.016, COLORS.steel, [s * 0.006, 0.076, 0.006], undefined, { seg: 10 }); });
      plate(b, round(0.12, 0.15, 0.012, 0, -0.045), 0.02, 0x2f9a57);
      b.box(0.12, 0.012, 0.022, 0x1f7440, [0, 0.022, 0]).cyl(0.007, 0.026, CHROME, [0, 0.004, 0], undefined, { seg: 14 });
    },
    // Orange Werkzeugtasche, davor Imbus, Kombischlüssel und Schraubendreher
    'cutoff-tool-pouch'(b) {
      part(b, [0, 0.03, -0.012], [0, 0, 0], (g) => orangePouch(g, 0.2, 0.14));
      hexKey(b, -0.075, 0.13, 0x59636f, -0.03);
      b.cyl(0.005, 0.12, CHROME, [0, -0.05, 0.01], UP).cyl(0.012, 0.075, CHROME, [0, 0.012, 0.01], ALONG).cyl(0.013, 0.02, COLORS.grey, [0, -0.105, 0.01], UP);
      part(b, [0.068, -0.045, 0.01], [0, 0, 0], (g) => g.cyl(0.012, 0.065, COLORS.darkRed, [0, 0.03, 0], UP).cyl(0.004, 0.08, CHROME, [0, -0.04, 0], UP));
    },

    // ---------- Stativ, Pumpe, Wassersauger, Saugkorb ----------

    // Drei Abspannseile, jedes mit Haken und Spanner
    'guy-ropes-3'(b) {
      [-0.13, 0, 0.13].forEach((x, i) => part(b, [x, 0, 0], [0, 0, (i - 1) * 4], (g) => {
        for (let k = 0; k < 3; k++) g.tube(oval(0.03 + k * 0.008, 0.068 + k * 0.008, 0, k * 0.006), 0.0042, k % 2 ? 0xd5dbe0 : COLORS.white, true);
        g.box(0.085, 0.02, 0.03, RED, [0, 0, 0.006]).tube([[0, 0.07, 0.01], [0, 0.1, 0.01], [0.014, 0.112, 0.01], [0.02, 0.095, 0.01]], 0.0045, COLORS.steel);
      }));
    },
    // Klappbarer Kantenschutz mit kurzer Rolle
    'edge-guard'(b) {
      for (const [y, turn] of [[0.05, -32], [-0.05, 32]]) part(b, [0, y, 0], [turn, 0, 0], (g) => { plate(g, round(0.26, 0.1, 0.012), 0.016, 0x59636f); for (const x of [-0.09, 0, 0.09]) g.line([x, -0.04, 0.009], [x, 0.04, 0.009], DARK); });
      for (const x of [-0.1, 0, 0.1]) b.cyl(0.013, 0.05, DARK, [x, 0, 0.026], ALONG);
      b.cyl(0.024, 0.19, COLORS.grey, [0, -0.005, 0.052], ALONG).cyl(0.018, 0.194, DARK, [0, -0.005, 0.052], ALONG);
    },
    // Stromkabel mit Personenschutzschalter und rotem Drehstromstecker
    'power-cable-prcd'(b) {
      part(b, [0, 0.05, 0], [0, 0, 0], (g) => cable(g, 0.12, 5));
      b.tube([[0.12, 0.04, 0.01], [0.12, -0.06, 0.02], [0.07, -0.1, 0.02], [0.03, -0.1, 0.02]], 0.007, COLORS.black).tube([[-0.05, -0.1, 0.02], [-0.09, -0.1, 0.02], [-0.11, -0.1, 0.02]], 0.007, COLORS.black);
      plate(b, round(0.1, 0.055, 0.014, -0.005, -0.1), 0.045, 0xe6eaed, [0, 0, 0.02]);
      b.box(0.045, 0.026, 0.004, COLORS.grey, [-0.018, -0.1, 0.0445]).cyl(0.007, 0.006, 0x2fa35a, [0.022, -0.09, 0.044]).cyl(0.007, 0.006, RED, [0.022, -0.111, 0.044]);
      b.cyl(0.02, 0.04, RED, [-0.12, -0.1, 0.02], ALONG).cyl(0.027, 0.045, RED, [-0.155, -0.1, 0.02], ALONG).cyl(0.03, 0.01, 0xa81a13, [-0.14, -0.1, 0.02], ALONG);
    },
    'c-hose-yellow': (b) => part(b, [0, 0, 0], [0, 0, 0], (g) => hoseRoll(g, 0.15, 0.055, NEON, 0.04)),
    // Grauer Saugschlauch mit Rippen, aufgerollt, schwarze Enden
    'suction-hose-grey'(b) {
      const points = coil(0.15, 0.15, 2.6, 0.09, 0.006);
      b.tube(points, 0.021, 0x8f989f);
      for (let i = 2; i < points.length - 2; i++) {
        const [p, q] = [points[i], points[i + 1]];
        for (const k of [0, 0.5]) b.ring(0.0212, 0.003, 0x6d767e, p.map((v, n) => v + (q[n] - v) * k), [0, 90, Math.atan2(q[1] - p[1], q[0] - p[0]) / DEG]);
      }
      const ends = [points[0], points[points.length - 1]];
      ends.forEach(([x, y, z], i) => b.cyl(0.026, 0.085, COLORS.black, [x, y + (i ? 0.03 : -0.03), z], UP));
    },
    // Gebogenes Handrohr aus Edelstahl mit schwarzem Griff
    'suction-hand-tube'(b) {
      b.tube([[-0.02, -0.2, 0], [-0.02, 0.0, 0], [-0.01, 0.1, 0], [0.05, 0.18, 0], [0.12, 0.2, 0]], 0.018, CHROME).cyl(0.022, 0.12, COLORS.black, [-0.02, -0.03, 0], UP).cyl(0.0225, 0.05, COLORS.black, [0.135, 0.203, 0], ALONG);
      b.cyl(0.021, 0.02, COLORS.steel, [-0.02, -0.2, 0], UP);
    },
    // Ausziehbares Saugrohr mit breiter Bodendüse
    'suction-tube-nozzle'(b) {
      b.cyl(0.018, 0.3, CHROME, [0, 0.17, 0], UP).cyl(0.021, 0.32, CHROME, [0, -0.12, 0], UP).box(0.05, 0.045, 0.05, PLASTIC, [0, 0.03, 0]).box(0.02, 0.02, 0.02, RED, [0, 0.03, 0.028]);
      b.cyl(0.026, 0.07, PLASTIC, [0, -0.29, 0.0], UP);
      plate(b, [[-0.19, 0], [0.19, 0], [0.17, 0.045], [0.04, 0.06], [-0.04, 0.06], [-0.17, 0.045]], 0.075, PLASTIC, [0, -0.38, 0]);
      b.box(0.39, 0.016, 0.085, CHROME, [0, -0.386, 0]);
      for (const s of [-1, 1]) b.cyl(0.018, 0.012, COLORS.black, [s * 0.2, -0.372, 0], ALONG);
    },
    // Schutzkorb für den Saugkorb: runder Drahtkorb mit offenem Boden und grünem Gummizug
    'strainer-guard'(b) {
      for (const [r, z] of [[0.17, 0], [0.165, 0.05], [0.12, 0.075]]) b.ring(r, 0.004, COLORS.steel, [0, 0, z]);
      b.ring(0.062, 0.005, 0x1f6b53, [0, 0, 0.055]);
      for (let i = 0; i < 40; i++) for (const s of [-1, 1]) {
        const at = (a, r, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
        const a = i * 9 * DEG;
        const t = s * 16 * DEG;
        b.line(at(a, 0.17, 0), at(a + t / 3, 0.165, 0.05), COLORS.grey).line(at(a + t / 3, 0.165, 0.05), at(a + t, 0.12, 0.075), COLORS.grey).line(at(a + t, 0.12, 0.075), at(a + t * 2, 0.062, 0.055), COLORS.grey);
      }
      for (let i = 0; i < 4; i++) b.cyl(0.0022, 0.33, COLORS.steel, [0, 0, 0], [90, 0, i * 45], { seg: 6 });
      b.ring(0.035, 0.0025, COLORS.steel, [0, 0, 0.003]).tube([[0.05, -0.036, 0.058], [0.075, -0.075, 0.075], [0.06, -0.1, 0.08]], 0.004, 0x1f6b53);
    },

    // ---------- Koffer mit Funk, Defibrillator, Leinen ----------

    'repeater-batteries-2'(b) {
      for (const p of [[-0.055, 0, 0], [0.055, 0, 0]]) part(b, p, [0, 0, 0], (g) => {
        plate(g, round(0.09, 0.15, 0.01), 0.05, COLORS.grey);
        g.box(0.092, 0.035, 0.052, BLUE, [0, 0.062, 0]).box(0.06, 0.05, 0.003, COLORS.white, [0, -0.02, 0.026]);
        for (const s of [-1, 1]) g.box(0.014, 0.012, 0.02, GOLD, [s * 0.022, 0.084, 0]);
      });
    },
    'repeater-speaker'(b) {
      plate(b, round(0.12, 0.12, 0.014), 0.05, PLASTIC);
      b.cyl(0.044, 0.006, DARK, [0, 0, 0.026], undefined, { seg: 32 });
      for (let i = -3; i <= 3; i++) { const w = Math.sqrt(0.0018 - (i * 0.0115) ** 2) * 2; b.box(w, 0.004, 0.003, 0x7b858f, [0, i * 0.0115, 0.03]); }
      for (const s of [-1, 1]) b.box(0.012, 0.03, 0.02, COLORS.steel, [s * 0.066, 0, -0.005]);
    },
    'repeater-handset'(b) {
      plate(b, rounded([[-0.03, -0.1], [0.03, -0.1], [0.026, -0.05], [0.026, 0.05], [0.03, 0.1], [-0.03, 0.1], [-0.026, 0.05], [-0.026, -0.05]], 0.012), 0.032, PLASTIC);
      b.box(0.038, 0.036, 0.003, 0x9fc4d6, [0, 0.03, 0.017]);
      for (let i = 0; i < 9; i++) b.box(0.01, 0.008, 0.004, COLORS.grey, [(i % 3 - 1) * 0.014, -0.012 - Math.floor(i / 3) * 0.013, 0.017]);
      for (const y of [0.082, -0.082]) for (let i = -1; i < 2; i++) b.box(0.026, 0.003, 0.003, DARK, [0, y + i * 0.007, 0.017]);
      const points = Array.from({ length: 91 }, (_, i) => { const a = i * 0.9; const t = i / 90; return [0.07 + Math.cos(a) * 0.011, -0.13 + t * 0.2, Math.sin(a) * 0.011]; });
      b.tube([[0, -0.1, 0], [0.01, -0.13, 0], [0.045, -0.15, 0], ...points], 0.0032, COLORS.black);
    },
    'repeater-charger'(b) {
      plate(b, round(0.15, 0.1, 0.012), 0.05, PLASTIC);
      b.box(0.1, 0.05, 0.004, COLORS.grey, [-0.012, 0.008, 0.026]).box(0.07, 0.006, 0.003, DARK, [-0.012, 0.018, 0.029]).box(0.07, 0.006, 0.003, DARK, [-0.012, 0.002, 0.029]);
      for (const [y, color] of [[0.02, 0x38b36a], [0, RED]]) b.cyl(0.005, 0.005, color, [0.058, y, 0.026]);
      b.tube([[-0.075, -0.03, 0], [-0.1, -0.035, 0], [-0.1, -0.075, 0], [0, -0.085, 0], [0.09, -0.08, 0]], 0.0045, COLORS.black);
    },
    // Dünne Stahlantenne mit Feder am schwarzen Fuß
    'repeater-antenna'(b) {
      b.cyl(0.02, 0.04, PLASTIC, [0, -0.19, 0], UP).cyl(0.026, 0.012, COLORS.steel, [0, -0.215, 0], UP).tube(Array.from({ length: 61 }, (_, i) => [Math.cos(i * 0.7) * 0.01, -0.17 + i * 0.0012, Math.sin(i * 0.7) * 0.01]), 0.0028, DARK);
      b.cyl(0.0035, 0.32, CHROME, [0, 0.06, 0], UP).add(new b.T.SphereGeometry(0.006, 12, 8), COLORS.black, [0, 0.222, 0], undefined, false);
    },
    'mains-cable'(b) {
      cable(b, 0.09, 4, 0.006);
      b.tube([[0.09, 0, 0.02], [0.095, -0.08, 0.02], [0.05, -0.105, 0.02]], 0.006, COLORS.black).cyl(0.017, 0.045, PLASTIC, [0.03, -0.106, 0.02], ALONG);
      for (const s of [-1, 1]) b.cyl(0.0028, 0.022, CHROME, [-0.002, -0.106 + s * 0.007, 0.02], ALONG, { seg: 8 });
    },
    'electrodes-adult': (b) => electrodes(b, 0.21, 0.17, RED, 'ERWACHSENE', true),
    'electrodes-child': (b) => electrodes(b, 0.22, 0.14, 0xf08aa0, 'KINDER', false),
    'safety-goggles-2': (b) => b.model('safety-goggles', [0, 0.045, 0]).model('safety-goggles', [0, -0.045, 0]),
    'defibrillator-batteries-2'(b) {
      for (const p of [[-0.02, 0.045, 0], [0.02, -0.045, 0]]) part(b, p, [0, 0, 0], (g) => {
        plate(g, round(0.1, 0.075, 0.01), 0.034, PLASTIC);
        g.box(0.07, 0.04, 0.003, COLORS.white, [-0.006, 0, 0.0175]).box(0.07, 0.01, 0.0035, RED, [-0.006, 0.015, 0.0176]).box(0.012, 0.05, 0.02, COLORS.grey, [0.054, 0, 0]);
        for (let i = 0; i < 4; i++) g.box(0.006, 0.006, 0.004, GOLD, [0.06, -0.015 + i * 0.01, 0.006]);
      });
    },
    // Bandschlinge, zum Bündel gelegt
    'tape-sling'(b) {
      for (let i = 0; i < 3; i++) strap(b, [[-0.09 + i * 0.012, 0.06, i * 0.006], [-0.1 + i * 0.012, -0.05, i * 0.006], [-0.03, -0.095 + i * 0.012, i * 0.006], [0.07 - i * 0.012, -0.06, i * 0.006], [0.09 - i * 0.012, 0.05, i * 0.006], [0.02, 0.1 - i * 0.012, i * 0.006], [-0.09 + i * 0.012, 0.06, i * 0.006]], 0.02, i % 2 ? 0x1f7fc0 : 0x2a96dc);
      b.box(0.05, 0.03, 0.02, COLORS.white, [0.08, 0, 0.008], [0, 0, 80]);
    },
    // Rettungsschere: abgewinkelte Klingen, unten stumpf, orange Griffe
    'rescue-scissors'(b) {
      for (const s of [-1, 1]) {
        b.tube(side([[0.004, -0.01, 0], [0.012, -0.04, 0], [0.042, -0.055, 0], [0.05, -0.09, 0], [0.03, -0.115, 0], [0.01, -0.1, 0], [0.008, -0.06, 0], [0.004, -0.01, 0]], s), 0.0065, ORANGE);
      }
      part(b, [0, 0, 0.002], [0, 0, 26], (g) => { plate(g, [[-0.011, -0.012], [0.01, -0.012], [0.009, 0.05], [0.004, 0.08], [-0.002, 0.08]], 0.004, CHROME); });
      part(b, [0, 0, -0.003], [0, 0, 18], (g) => { plate(g, [[-0.01, -0.012], [0.011, -0.012], [0.004, 0.082], [-0.004, 0.084], [-0.009, 0.05]], 0.004, COLORS.grey); });
      b.cyl(0.007, 0.014, COLORS.steel, [0, -0.002, 0], undefined, { seg: 14 });
    },

    // ---------- Gerätewagen 59/1 ----------

    // Metallbohrer im roten Kästchen
    'metal-drills'(b) {
      b.box(0.15, 0.05, 0.03, RED, [0, -0.045, 0]).box(0.152, 0.008, 0.032, COLORS.darkRed, [0, -0.02, 0]);
      for (let i = 0; i < 9; i++) {
        const [x, h, r] = [-0.062 + i * 0.0155, 0.05 + i * 0.008, 0.0015 + i * 0.0005];
        b.cyl(r, h, i % 2 ? COLORS.steel : 0x7b858f, [x, -0.02 + h / 2, 0], UP, { seg: 8 }).cyl(r, 0.006, COLORS.steel, [x, -0.017 + h, 0], [-90, 0, 0], { front: 0.0005, seg: 8 });
      }
    },
    'suction-tubes-2'(b) {
      for (const x of [-0.04, 0.04]) b.cyl(0.018, 0.42, CHROME, [x, 0, 0], UP).cyl(0.021, 0.05, CHROME, [x, 0.21, 0], UP).ring(0.021, 0.003, COLORS.grey, [x, 0.185, 0], UP);
    },
    'floor-nozzle'(b) {
      b.cyl(0.023, 0.13, CHROME, [0, 0.07, 0], UP);
      plate(b, [[-0.18, -0.035], [0.18, -0.035], [0.17, 0.01], [0.04, 0.03], [-0.04, 0.03], [-0.17, 0.01]], 0.08, 0x59636f, [0, 0, 0]);
      b.box(0.37, 0.014, 0.088, DARK, [0, -0.04, 0]);
      for (const s of [-1, 1]) b.cyl(0.02, 0.014, COLORS.black, [s * 0.19, -0.025, 0], ALONG);
    },
    'suction-hose-black'(b) {
      const points = coil(0.14, 0.14, 2.6, 0.09, 0.006);
      b.tube(points, 0.021, PLASTIC);
      for (let i = 2; i < points.length - 2; i++) b.ring(0.0212, 0.003, 0x59636f, points[i], [0, 90, Math.atan2(points[i + 1][1] - points[i][1], points[i + 1][0] - points[i][0]) / DEG]);
      const [x, y, z] = points[points.length - 1];
      b.tube([[x, y, z], [x + 0.01, y + 0.08, z], [x + 0.06, y + 0.15, z], [x + 0.12, y + 0.17, z]], 0.017, CHROME).cyl(0.021, 0.06, COLORS.black, [x + 0.004, y + 0.05, z], UP);
    },
    'chemical-suit-orange'(b) {
      cloth(b, [0.36, 0.28, 0.035], 0xf0701c, [0, 0, 0], { r: [0, 0, 0] });
      cloth(b, [0.33, 0.13, 0.02], 0xf0701c, [0, 0.055, 0.026], { r: [0, 0, 0] });
      b.box(0.012, 0.26, 0.004, COLORS.darkRed, [0.03, 0, 0.037]).line([-0.16, -0.04, 0.0185], [0.16, -0.045, 0.0185], COLORS.darkRed);
      cloth(b, [0.14, 0.1, 0.03], 0xe0610f, [-0.07, 0.08, 0.045], { r: [0, 0, 4] });
    },
    'under-suit-blue'(b) {
      cloth(b, [0.34, 0.24, 0.03], 0x3f62a8, [0, 0, 0], { r: [0, 0, 0] });
      cloth(b, [0.3, 0.11, 0.018], 0x4a70bb, [0, 0.045, 0.023], { r: [0, 0, 0] });
      b.box(0.3, 0.018, 0.004, 0x2d4a86, [0, -0.09, 0.017]).line([-0.14, -0.03, 0.017], [0.14, -0.035, 0.017], 0x2d4a86);
    },
    // Drei Erdnägel mit umgebogenem Kopf
    'ground-pegs-3'(b) {
      for (let i = 0; i < 3; i++) part(b, [(i - 1) * 0.05, 0, 0], [0, 0, (i - 1) * -4], (g) => g.cyl(0.007, 0.24, COLORS.steel, [0, -0.01, 0], UP, { seg: 10 }).cyl(0.007, 0.03, COLORS.steel, [0, -0.145, 0], [90, 0, 0], { front: 0.001, seg: 10 }).tube([[0, 0.105, 0], [0.002, 0.13, 0], [0.018, 0.138, 0], [0.03, 0.124, 0]], 0.0065, COLORS.steel));
    },
    // Schnittschutzhandschuhe, grau mit schwarzer Handfläche
    'cut-gloves'(b) {
      for (const s of [-1, 1]) part(b, [s * 0.07, 0, 0], [0, 0, s * -5], (g) => {
        const hand = side([[-0.035, -0.11], [0.035, -0.11], [0.038, -0.03], [0.07, 0.012], [0.062, 0.03], [0.042, 0.018], [0.042, 0.085], [0.024, 0.09], [0.022, 0.1], [0.004, 0.105], [0, 0.1], [-0.018, 0.098], [-0.022, 0.08], [-0.038, 0.076]], -s);
        plate(g, rounded(hand, 0.006), 0.022, 0x8d969e);
        plate(g, rounded(side([[-0.034, -0.06], [0.033, -0.06], [0.036, -0.02], [0.037, 0.075], [-0.034, 0.068]], -s), 0.012), 0.025, PLASTIC);
        for (const x of [-0.015, 0.003, 0.021]) g.line([-s * x, 0.03, 0.0135], [-s * x, 0.075, 0.0135], COLORS.grey);
        g.box(0.074, 0.02, 0.026, TOOL_YELLOW, [0, -0.102, 0]);
      });
    },
    // Vier Seile mit Karabiner zum Aufspannen der Wanne
    'basin-ropes-4'(b) {
      for (let i = 0; i < 4; i++) part(b, [(i - 1.5) * 0.1, 0, 0], [0, 0, 0], (g) => {
        for (let k = 0; k < 2; k++) g.tube(oval(0.024 + k * 0.009, 0.05 + k * 0.007, -0.02, k * 0.006), 0.0045, k ? 0xe8edf0 : COLORS.white, true);
        g.box(0.074, 0.016, 0.022, BLUE, [0, -0.02, 0.005]).tube([[0, 0.035, 0.008], [0, 0.055, 0.008]], 0.0045, COLORS.white);
        carabiner(g, 0, 0.085, 0.062, COLORS.steel);
      });
    }
  });
})();
