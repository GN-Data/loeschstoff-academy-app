/**
 * Geräte und Bauform für G1 des Gerätewagens 59/1 mit Schwenkwand für die 3D-Ansicht der Fahrzeugkunde.
 * Aufbau und Regeln: siehe Kopf von js/vehicle-models-rc4.js.
 */
(function() {
  const { COLORS, DEG, plate, chequer, bayFrame, windings } = window.Vehicle3D.kit;
  const PAINT = 0xd62b20; // Rot des Fahrzeugs
  const LIME = 0xb9d532;
  const SAW = 0xf26a1b; // Orange der Motorsäge und ihres Zubehörs
  const NAVY = 0x24408f; // Dunkelblau des Rettungssatzes
  const DARK = 0x4a525c;
  const WOOD = 0xc99a5f;
  const BLOCK = 0xa98d68; // Holz der Unterbauklötze
  const STRAP = 0x2456c8;
  const WINCH = 0xf08a1d;
  const GREEN = 0x4f8a3c;

  // Stiel oder Rohr entlang y
  function rod(b, radius, y0, y1, color, x = 0, z = 0, seg = 14) {
    return b.cyl(radius, y1 - y0, color, [x, (y0 + y1) / 2, z], [90, 0, 0], { seg });
  }

  // Rot-gelber Warnstreifen entlang z auf der Seite x
  function stripe(b, x, y, z0, z1) {
    const count = Math.round((z1 - z0) / 0.1);
    const step = (z1 - z0) / count;
    for (let i = 0; i < count; i++) b.box(0.012, 0.035, step, i % 2 ? COLORS.yellow : COLORS.red, [x, y, z0 + (i + 0.5) * step]);
  }

  // Rettungszylinder: stehender Kolben mit Krone, daneben der Bediengriff mit Schlauch; Länge h
  function ram(b, h, radius, color, wheel) {
    rod(b, radius, -h / 2, h / 2 - 0.05, color, 0, 0, 28);
    rod(b, radius * 1.12, h * 0.12, h * 0.34, color, 0, 0, 28);
    rod(b, radius * 1.1, -h / 2, -h / 2 + 0.06, color, 0, 0, 28);
    rod(b, radius * 0.7, h / 2 - 0.05, h / 2 - 0.02, COLORS.steel, 0, 0, 20);
    for (const turn of [0, 90]) b.box(radius * 1.7, 0.035, 0.02, COLORS.steel, [0, h / 2 - 0.005, 0], [0, turn, 0]);
    b.box(0.13, 0.05, 0.05, color, [0.085, h * 0.23, 0]);
    rod(b, 0.03, h * 0.23 - 0.06, h * 0.23 - 0.025, wheel, 0.13, 0, 18);
    rod(b, 0.02, h * 0.23 - 0.18, h * 0.23 - 0.06, COLORS.black, 0.13);
    b.tube([[0.13, h * 0.23 - 0.18, 0], [0.125, h * 0.23 - 0.26, 0.01], [0.12, h * 0.23 - 0.32, 0]], 0.011, COLORS.steel);
    rod(b, 0.019, h * 0.23 - 0.42, h * 0.23 - 0.31, COLORS.black, 0.12);
    rod(b, 0.013, h * 0.23 - 0.45, h * 0.23 - 0.42, COLORS.steel, 0.12);
  }

  // Aufgerollte Rundschlinge: flacher Ring mit Umwicklung
  function sling(b, x, y, z, color, size = 0.1) {
    b.add(new b.T.TorusGeometry(size, 0.03, 8, 26).scale(1, 0.72, 1), color, [x, y, z], [80, 0, 0], false);
    b.add(new b.T.TorusGeometry(size * 0.62, 0.024, 8, 22).scale(1, 0.72, 1), color, [x + 0.01, y + 0.022, z], [84, 0, 14], false);
    b.box(0.045, 0.05, 0.08, COLORS.foil, [x + size * 0.85, y + 0.012, z]);
  }

  // Schäkel in U-Form mit Bolzen, Bogen oben
  function shackle(b, x, y, z, size, color) {
    const r = size * 0.32;
    b.ring(r, size * 0.09, color, [x, y, z], [0, 0, 0], Math.PI);
    for (const s of [-1, 1]) rod(b, size * 0.09, y - size * 0.55, y, color, x + s * r, z, 12).add(new b.T.SphereGeometry(size * 0.15, 12, 10), color, [x + s * r, y - size * 0.55, z], undefined, false);
    b.cyl(size * 0.08, size * 1.05, COLORS.steel, [x + size * 0.04, y - size * 0.55, z], [0, 90, 0], { seg: 12 }).box(size * 0.08, size * 0.2, size * 0.2, COLORS.steel, [x + size * 0.55, y - size * 0.55, z]);
  }

  // Schlanker roter Werkzeugkoffer, hochkant; grip ist die Seite des Griffs
  function redCase(b) {
    b.box(0.1, 0.26, 0.34, COLORS.red, [0, 0, 0]).box(0.07, 0.29, 0.32, COLORS.red, [0, 0, 0]);
    for (let i = 0; i < 5; i++) b.box(0.106, 0.012, 0.3, COLORS.darkRed, [0, -0.09 + i * 0.045, 0]);
    b.box(0.008, 0.27, 0.345, COLORS.darkRed, [0, 0, 0]);
    b.tube([[0, 0.135, -0.07], [0, 0.17, -0.06], [0, 0.175, 0], [0, 0.17, 0.06], [0, 0.135, 0.07]], 0.011, COLORS.black);
    b.box(0.045, 0.02, 0.004, COLORS.white, [0, -0.02, 0.172]);
  }

  // Schwarze Stofftasche mit gerundeten Kanten und Gurt
  function pouch(b, w, h, d) {
    b.box(w, h - 0.04, d, COLORS.black, [0, 0, 0]).box(w - 0.04, h, d - 0.03, COLORS.black, [0, 0, 0]).box(w - 0.05, h - 0.06, d + 0.012, DARK, [0, 0, 0]);
  }

  window.Vehicle3D.addModels({
    // Innenausbau des G1 ohne Schwenkwand: Regal hinten, Fach für das Seil links und Drehplatte des Rettungssatzes
    'bay-g1'(b, front = false) {
      bayFrame(b, front);
      // Regal: Pfosten, Böden mit Profil davor
      for (const x of [-0.59, 0.59]) b.box(0.04, 1.42, 0.04, COLORS.alu, [x, 0.71, 0]);
      for (const y of [0.62, 1.0]) {
        b.box(1.16, 0.045, 0.045, COLORS.alu, [0, y, 0]).line([-0.58, y, 0.024], [0.58, y, 0.024], COLORS.aluDark);
        b.box(1.18, 0.015, 0.56, COLORS.steel, [0, y + 0.02, -0.29]);
      }
      // Podest der Koffer, daneben die Rückseite der Schublade des G2
      b.box(0.28, 0.02, 0.34, COLORS.alu, [-0.44, 0.685, -0.18]);
      for (const x of [-0.57, -0.31]) b.box(0.025, 0.05, 0.3, COLORS.alu, [x, 0.655, -0.18]);
      b.box(0.86, 0.15, 0.02, COLORS.steel, [0.14, 0.83, -0.1]);
      chequer(b, 0.84, 0.13, (s, t) => [s - 0.28, 0.765 + t, -0.088]);
      // Oben links Blechwanne, rechts Gestell über der Kiste
      b.box(0.58, 0.015, 0.5, COLORS.steel, [-0.3, 1.4, -0.26]).box(0.58, 0.075, 0.015, COLORS.steel, [-0.3, 1.43, -0.005]).box(0.035, 0.4, 0.035, COLORS.alu, [-0.03, 1.21, -0.02]);
      chequer(b, 0.56, 0.06, (s, t) => [s - 0.58, 1.4 + t, 0.004]);
      b.box(0.42, 0.035, 0.035, COLORS.alu, [0.2, 1.26, -0.02]).box(0.42, 0.015, 0.5, COLORS.steel, [0.2, 1.255, -0.27]).box(0.035, 0.26, 0.035, COLORS.alu, [0.4, 1.14, -0.02]);
      // Halter links an der Wand für die Bügelsäge, Tasche für das Seil und gelber Griff
      b.box(0.02, 0.28, 0.5, COLORS.steel, [-0.5, 0.76, 0.28]).box(0.1, 0.02, 0.5, COLORS.steel, [-0.55, 0.63, 0.28]);
      chequer(b, 0.48, 0.26, (s, t) => [-0.489, 0.63 + t, 0.04 + s]);
      for (const z of [0.02, 0.5]) b.box(0.03, 0.02, 0.05, COLORS.black, [-0.61, 1.5, z]);
      b.tube([[-0.6, 1.02, 0.53], [-0.55, 1.03, 0.53], [-0.54, 1.12, 0.53], [-0.55, 1.23, 0.53], [-0.6, 1.24, 0.53]], 0.013, COLORS.yellow);
      // Rote Haken des Spineboards an der rechten Wand
      for (const z of [-0.35, 0.2]) b.tube([[0.63, 1.94, z], [0.57, 1.94, z], [0.55, 1.98, z]], 0.012, COLORS.red);
      // Blechwinkel der Klötze und Drehplatte des Rettungssatzes mit Warnstreifen
      b.box(0.44, 0.04, 0.38, COLORS.steel, [-0.37, 0.035, 0.3]);
      b.box(0.72, 0.03, 0.46, DARK, [0.26, 0.05, 0.3]);
      for (let i = 0; i < 7; i++) b.box(0.1, 0.035, 0.012, i % 2 ? COLORS.yellow : COLORS.red, [-0.04 + i * 0.1, 0.05, 0.535]);
      // Rauchmelder unter dem Dach
      b.cyl(0.05, 0.03, COLORS.white, [0, 2.1, -0.1], [90, 0, 0], { seg: 24 });
    },

    // Schwenkwand des G1, um 90 Grad aufgeschwenkt: Säule, Rahmen, Rückwand der Werkzeuge und Köcher
    'bay-g1-swing'(b) {
      b.cyl(0.028, 1.05, DARK, [0.6, 1.14, 0.55], [90, 0, 0], { seg: 18 });
      b.box(0.42, 0.05, 0.06, DARK, [0.35, 0.655, 0.58]).box(0.06, 0.05, 0.86, DARK, [0.47, 0.655, 1.01]);
      // Rahmen aus Profilen
      for (const z of [0.57, 1.45]) {
        b.box(0.04, 0.95, 0.04, COLORS.alu, [0.11, 1.155, z]).box(0.04, 0.95, 0.04, COLORS.alu, [0.45, 1.155, z]);
        for (const y of [0.7, 1.08]) b.box(0.32, 0.04, 0.04, COLORS.alu, [0.28, y, z]);
      }
      for (const y of [0.7, 1.08]) b.box(0.04, 0.04, 0.86, COLORS.alu, [0.11, y, 1.01]).line([0.089, y, 0.59], [0.089, y, 1.43], COLORS.aluDark);
      b.box(0.04, 0.04, 0.86, COLORS.alu, [0.45, 1.62, 1.01]);
      b.box(0.36, 0.012, 0.86, COLORS.steel, [0.28, 0.72, 1.01]).box(0.36, 0.012, 0.86, COLORS.steel, [0.28, 1.1, 1.01]);
      b.box(0.012, 0.92, 0.92, COLORS.steel, [0.474, 1.16, 1.01]);
      for (const y of [0.74, 1.58]) for (const z of [0.59, 1.43]) b.cyl(0.01, 0.006, COLORS.grey, [0.482, y, z], [0, 90, 0], { seg: 10 });
      // Köcher für Spalthammer, Halligan-Tool und Axt, Absätze der Rettungszylinder und Warnstreifen
      b.box(0.15, 0.02, 0.92, COLORS.steel, [0.55, 0.7, 1.01]);
      for (const [z, w] of [[1.36, 0.2], [0.69, 0.2]]) {
        b.box(0.012, 0.16, w, COLORS.steel, [0.615, 0.79, z]);
        for (const s of [-1, 1]) b.box(0.13, 0.16, 0.012, COLORS.steel, [0.55, 0.79, z + s * w / 2]);
      }
      b.box(0.12, 0.05, 0.12, COLORS.steel, [0.55, 0.735, 1.17]).box(0.12, 0.17, 0.12, COLORS.steel, [0.55, 0.795, 0.9]);
      stripe(b, 0.628, 0.7, 0.55, 1.47);
      // Blaue Gurte und Klettbänder
      for (const [z, y] of [[1.17, 1.13], [0.9, 1.15]]) b.box(0.012, 0.03, 0.2, STRAP, [0.612, y, z]);
      // Boden der Tasche an der Stirnseite
      b.box(0.5, 0.03, 0.14, COLORS.alu, [0.31, 0.68, 1.54]).box(0.44, 0.03, 0.012, STRAP, [0.3, 1.0, 1.618]);
    },

    // Spalthammer: grün-schwarzer Stiel, Kopf unten
    'splitting-maul'(b) {
      rod(b, 0.019, -0.4, 0.2, LIME);
      rod(b, 0.021, 0.18, 0.45, COLORS.black);
      for (const y of [0.05, 0.32]) b.box(0.012, 0.05, 0.043, y > 0.2 ? LIME : COLORS.black, [0, y, 0]);
      plate(b, [[-0.09, 0.035], [0.04, 0.035], [0.1, 0.012], [0.1, -0.012], [0.04, -0.035], [-0.09, -0.035]], 0.055, DARK, [0, -0.4, 0]);
    },

    // Halligan-Tool: Stange, unten Klaue, oben Querkopf mit Schneide und Dorn
    'halligan'(b) {
      rod(b, 0.013, -0.3, 0.32, COLORS.steel, 0, 0, 8);
      for (let i = 0; i < 9; i++) b.ring(0.014, 0.003, COLORS.grey, [0, -0.2 + i * 0.03, 0], [90, 0, 0]);
      b.box(0.05, 0.06, 0.045, COLORS.steel, [0, 0.34, 0]).box(0.13, 0.05, 0.02, COLORS.steel, [0.07, 0.345, 0], [0, 0, -8]);
      b.cyl(0.004, 0.13, COLORS.red, [-0.08, 0.345, 0], [0, 90, 0], { front: 0.018, seg: 12 });
      for (const s of [-1, 1]) b.box(0.018, 0.12, 0.012, COLORS.steel, [s * 0.016, -0.35, 0.008], [8, 0, s * -4]);
    },

    // Langer schwarzer Rettungszylinder
    'rescue-ram-long'(b) {
      ram(b, 0.62, 0.05, COLORS.black, COLORS.red);
      b.box(0.06, 0.05, 0.004, COLORS.white, [0, -0.04, 0.05]);
    },

    // Kurzer silberner Rettungszylinder
    'rescue-ram-short'(b) {
      ram(b, 0.48, 0.05, COLORS.steel, COLORS.grey);
    },

    // Axt mit langem hellem Stiel, Griff rot, Kopf unten
    'axe-long'(b) {
      rod(b, 0.018, -0.36, 0.2, WOOD);
      b.tube([[0, 0.18, 0], [0, 0.28, 0], [0.004, 0.35, 0], [0.018, 0.4, 0]], 0.02, COLORS.red);
      plate(b, [[-0.045, 0.035], [0.02, 0.03], [0.11, 0.06], [0.125, 0], [0.11, -0.065], [0.02, -0.03], [-0.045, -0.035]], 0.032, COLORS.black, [0, -0.36, 0]);
      b.box(0.012, 0.115, 0.018, COLORS.steel, [0.118, -0.362, 0]);
    },

    // Werkzeugtasche, schwarz-grün mit Dreieck
    'tool-bag'(b) {
      b.box(0.37, 0.5, 0.12, COLORS.black, [0, 0, 0]).box(0.35, 0.52, 0.1, COLORS.black, [0, 0, 0]);
      plate(b, [[-0.17, -0.1], [0.17, -0.1], [0.17, 0.05], [0.1, 0.05], [0.06, 0.2], [-0.06, 0.2], [-0.1, 0.05], [-0.17, 0.05]], 0.006, LIME, [0, 0, 0.062]);
      plate(b, [[-0.075, 0], [0.075, 0], [0, 0.15]], 0.006, COLORS.white, [0, -0.02, 0.067]);
      plate(b, [[-0.028, 0.025], [0.028, 0.025], [0, 0.085]], 0.006, LIME, [0, -0.02, 0.071]);
      b.box(0.35, 0.04, 0.006, 0xe9f2a0, [0, -0.14, 0.062]).box(0.35, 0.05, 0.006, COLORS.foil, [0, -0.205, 0.062]);
      b.tube([[-0.06, 0.255, 0], [-0.05, 0.3, 0], [0.05, 0.3, 0], [0.06, 0.255, 0]], 0.012, LIME);
    },

    // Bereitstellungsplane, hell, zusammengelegt und hochkant
    'staging-sheet'(b) {
      for (const [x, w] of [[-0.028, 0.03], [0.004, 0.034], [0.034, 0.024]]) b.box(w, 0.76, 0.12, 0xe9e6da, [x, 0, 0]);
      b.line([-0.012, -0.38, 0.061], [-0.012, 0.38, 0.061]).line([0.021, -0.38, 0.061], [0.021, 0.38, 0.061]).box(0.004, 0.76, 0.122, LIME, [-0.012, 0, 0]);
      for (const y of [-0.33, 0.33]) b.ring(0.01, 0.004, COLORS.grey, [0.033, y, 0.061], [0, 0, 0]);
    },

    // Großer Bolzenschneider mit roten Griffen, waagerecht
    'bolt-cutter'(b) {
      for (const s of [-1, 1]) {
        b.tube([[-0.24, s * 0.02, 0], [-0.1, s * 0.045, 0], [0.1, s * 0.06, 0], [0.28, s * 0.05, 0]], 0.014, COLORS.red);
        b.tube([[0.27, s * 0.05, 0], [0.36, s * 0.044, 0], [0.44, s * 0.04, 0]], 0.019, s > 0 ? STRAP : COLORS.red);
        plate(b, [[-0.42, 0.004], [-0.36, 0.04], [-0.28, 0.045], [-0.22, 0.03], [-0.22, 0.004]].map(([x, y]) => [x, y * s]), 0.022, COLORS.black);
      }
      for (const x of [-0.31, -0.245]) b.cyl(0.013, 0.034, COLORS.steel, [x, 0, 0]);
    },

    // Zehn Rundschlingen in vier Farben; im Vorschaubild drei
    'round-slings'(b, preview = false) {
      const [brown, grey, yellow] = [0xa9753f, 0xb9c2ca, 0xe9c52a];
      if (preview) {
        sling(b, -0.14, -0.03, 0.02, brown);
        sling(b, 0.14, -0.03, 0, yellow);
        sling(b, 0, 0.05, -0.02, GREEN);
        return;
      }
      const colors = [yellow, GREEN, yellow, GREEN, yellow, GREEN, yellow, brown, brown, grey];
      colors.forEach((color, i) => sling(b, -0.27 + (i % 4) * 0.18 + (i > 7 ? 0.08 : 0), -0.05 + Math.floor(i / 4) * 0.055, (i % 2 - 0.5) * 0.07, color, 0.095));
    },

    // Acht Schäkel in vier Größen; im Vorschaubild drei
    'shackles'(b, preview = false) {
      const list = preview ? [[-0.12, 0.13, COLORS.grey], [0.03, 0.09, COLORS.steel], [0.14, 0.06, COLORS.steel]]
        : [[-0.24, 0.12, COLORS.grey], [-0.13, 0.12, COLORS.grey], [-0.02, 0.11, 0x9a6b2f], [0.07, 0.08, COLORS.steel], [0.14, 0.08, COLORS.steel], [0.21, 0.08, COLORS.steel], [0.27, 0.05, COLORS.steel], [0.32, 0.05, COLORS.steel]];
      for (const [x, size, color] of list) shackle(b, x, 0, 0, size, color);
    },

    // Kettensäge mit Bügel, hinterem Griff und orangem Schwertschutz nach rechts
    'chainsaw'(b) {
      b.box(0.25, 0.15, 0.15, SAW, [-0.22, 0, 0]).box(0.21, 0.05, 0.13, COLORS.foil, [-0.22, -0.09, 0]).box(0.17, 0.05, 0.12, SAW, [-0.24, 0.09, 0]);
      b.box(0.07, 0.12, 0.155, DARK, [-0.12, -0.01, 0]).cyl(0.05, 0.02, COLORS.foil, [-0.25, 0, 0.08], undefined, { seg: 22 });
      for (let i = 0; i < 5; i++) b.line([-0.29 + i * 0.02, -0.035, 0.0915], [-0.29 + i * 0.02, 0.035, 0.0915]);
      b.tube([[-0.33, 0.07, 0], [-0.42, 0.075, 0], [-0.46, 0.02, 0], [-0.44, -0.07, 0], [-0.33, -0.095, 0]], 0.017, COLORS.black);
      b.tube([[-0.16, -0.1, 0.09], [-0.15, 0.06, 0.1], [-0.15, 0.17, 0.06], [-0.15, 0.18, -0.05], [-0.16, 0.08, -0.1], [-0.17, -0.08, -0.09]], 0.014, COLORS.black);
      plate(b, [[-0.045, 0], [0.045, 0], [0.055, 0.11], [-0.055, 0.11]], 0.014, COLORS.black, [-0.085, 0.09, 0], [0, 90, 0]);
      plate(b, [[-0.1, -0.045], [0.38, -0.05], [0.43, -0.03], [0.45, 0], [0.43, 0.03], [0.38, 0.05], [-0.1, 0.045]], 0.03, SAW, [0, -0.03, 0.03]);
      b.line([-0.02, -0.03, 0.046], [0.38, -0.03, 0.046], COLORS.darkRed);
    },

    // Kombikanister für Kraftstoff und Kettenöl
    'combi-can'(b) {
      b.box(0.17, 0.2, 0.15, SAW, [-0.06, -0.02, 0]).box(0.09, 0.17, 0.15, SAW, [0.08, -0.035, 0]).box(0.24, 0.03, 0.03, SAW, [0, 0.12, 0]);
      for (const x of [-0.11, 0.1]) b.box(0.03, 0.08, 0.03, SAW, [x, 0.085, 0]);
      for (const [x, y] of [[-0.05, 0.095], [0.06, 0.065]]) rod(b, 0.024, y - 0.02, y + 0.02, COLORS.black, x, 0.045);
      b.line([0.03, -0.12, 0.076], [0.03, 0.05, 0.076]).box(0.09, 0.07, 0.003, COLORS.white, [-0.065, -0.02, 0.077]);
    },

    // Zusammengelegte Schnittschutzhose, grün mit orangem Streifen
    'saw-trousers'(b) {
      b.box(0.32, 0.035, 0.24, GREEN, [0, -0.025, 0]).box(0.31, 0.035, 0.23, GREEN, [0, 0.01, 0]).box(0.3, 0.02, 0.22, 0x3f7230, [0, 0.036, 0]);
      b.box(0.06, 0.003, 0.22, SAW, [0.07, 0.047, 0]).box(0.09, 0.003, 0.05, COLORS.black, [-0.08, 0.047, 0.06]);
      b.line([-0.155, -0.007, 0.121], [0.155, -0.007, 0.121]);
    },

    // Forsthelm mit Gittervisier und Gehörschutz
    'forestry-helmet'(b) {
      const { T } = b;
      b.add(new T.SphereGeometry(0.115, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.92, 1.05, 1.12), SAW, [0, 0, 0], undefined, false);
      b.box(0.17, 0.012, 0.06, SAW, [0, 0.004, 0.13], [10, 0, 0]).box(0.05, 0.004, 0.11, COLORS.white, [0, 0.12, 0.01]);
      for (const s of [-1, 1]) b.cyl(0.043, 0.04, SAW, [s * 0.115, -0.05, 0], [0, 90, 0], { seg: 20 }).cyl(0.035, 0.05, COLORS.black, [s * 0.108, -0.05, 0], [0, 90, 0], { seg: 20 }).box(0.012, 0.06, 0.02, COLORS.black, [s * 0.115, 0, 0]);
      // Visier aus Gitterlinien in schwarzem Rahmen
      const at = (a, y) => [Math.sin(a) * 0.125, y, Math.cos(a) * 0.125 + 0.03];
      for (let i = 0; i < 12; i++) b.line(at(-1.1 + i * 0.2, -0.02), at(-1.1 + i * 0.2, -0.13), COLORS.black);
      for (let j = 0; j < 6; j++) for (let i = 0; i < 11; i++) b.line(at(-1.1 + i * 0.2, -0.02 - j * 0.022), at(-0.9 + i * 0.2, -0.02 - j * 0.022), COLORS.black);
      for (const y of [-0.01, -0.135]) b.tube([-1.15, -0.6, 0, 0.6, 1.15].map((a) => at(a, y)), 0.007, COLORS.black);
    },

    // Bügelsäge: oranger Bügel, gerades Sägeblatt
    'bow-saw'(b) {
      b.tube([[-0.37, -0.1, 0], [-0.37, 0.05, 0], [-0.33, 0.13, 0], [-0.2, 0.15, 0], [0.18, 0.12, 0], [0.32, 0.05, 0], [0.37, -0.1, 0]], 0.014, SAW);
      b.box(0.74, 0.022, 0.004, COLORS.steel, [0, -0.11, 0]);
      for (let i = 0; i < 24; i++) b.line([-0.35 + i * 0.03, -0.121, 0], [-0.335 + i * 0.03, -0.131, 0]).line([-0.335 + i * 0.03, -0.131, 0], [-0.32 + i * 0.03, -0.121, 0]);
      b.box(0.022, 0.09, 0.02, COLORS.red, [-0.34, -0.03, 0.012], [0, 0, -14]);
    },

    // Aufgerolltes Abschleppseil aus Stahl mit Schlaufe
    'tow-cable'(b) {
      for (let i = 0; i < 4; i++) b.ring(0.15 - i * 0.012, 0.011, i % 2 ? COLORS.grey : 0x7b8793, [0, 0, (i - 1.5) * 0.02], [0, 0, i * 20]);
      b.tube([[0.05, 0.13, 0.035], [0.03, 0.2, 0.04], [0.07, 0.25, 0.04], [0.11, 0.2, 0.04], [0.09, 0.12, 0.035]], 0.011, COLORS.grey);
      for (const [x, y, turn] of [[-0.135, 0, 0], [0.12, -0.06, 25]]) b.box(0.07, 0.05, 0.09, COLORS.black, [x, y, 0], [0, 0, turn]);
    },

    // Umlenkrolle des Greifzugs mit Haken, liegt auf der Seite
    'pulley-block'(b) {
      b.cyl(0.115, 0.025, WINCH, [0, 0, 0.032], undefined, { seg: 30 }).cyl(0.115, 0.025, WINCH, [0, 0, -0.032], undefined, { seg: 30 });
      b.cyl(0.095, 0.045, COLORS.grey, [0, 0, 0], undefined, { seg: 26 }).cyl(0.026, 0.1, COLORS.steel, [0, 0, 0], undefined, { seg: 16 });
      b.box(0.06, 0.12, 0.09, WINCH, [0, 0.12, 0]).cyl(0.018, 0.06, WINCH, [0, 0.2, 0], [90, 0, 0]);
      b.tube([[0, 0.22, 0], [0.045, 0.25, 0], [0.06, 0.3, 0], [0.02, 0.345, 0], [-0.035, 0.33, 0], [-0.045, 0.295, 0]], 0.018, WINCH);
      b.cyl(0.012, 0.09, COLORS.steel, [0.06, 0.05, 0], undefined, { seg: 10 });
    },

    // Kantenreiter: gelber Winkel aus Stahl mit Führungen für das Seil
    'edge-rider'(b) {
      b.box(0.12, 0.09, 0.4, COLORS.yellow, [0, -0.02, 0]).box(0.2, 0.09, 0.09, COLORS.yellow, [0.04, -0.02, 0.17]);
      for (const z of [-0.14, -0.03, 0.08]) plate(b, [[-0.03, 0], [0.03, 0], [0.012, 0.06], [-0.03, 0.06]], 0.03, COLORS.yellow, [-0.03, 0.025, z]);
      b.box(0.005, 0.03, 0.3, COLORS.ochre, [0.061, -0.02, -0.03]);
    },

    // Blaue Kiste, gefüllt mit roten Spanngurten
    'strap-crate'(b) {
      b.model('blue-crate', [0, 0, 0]);
      b.box(0.34, 0.09, 0.52, COLORS.darkRed, [0, 0, 0]);
      for (const [x, z, r] of [[-0.08, 0.16, 0.075], [0.09, 0.12, 0.065], [-0.05, -0.02, 0.07], [0.09, -0.06, 0.07], [-0.07, -0.18, 0.07], [0.08, -0.2, 0.06]]) {
        b.cyl(r, 0.05, COLORS.red, [x, 0.07, z], [78, 0, x * 90], { seg: 22 });
        b.ring(r * 0.6, 0.005, COLORS.darkRed, [x, 0.097, z], [78, 0, 0]).box(0.05, 0.02, 0.07, COLORS.steel, [x + 0.05, 0.1, z + 0.04], [0, 30, 0]);
      }
    },

    // Schwarze Rolltasche mit dem Hebekissen-Satz
    'lifting-bag-kit'(b) {
      pouch(b, 0.27, 0.32, 0.36);
      for (const y of [0.02, -0.07]) plate(b, [[0, -0.035], [0, 0.035], [-0.045, 0]], 0.004, COLORS.white, [-0.04, y, 0.19]);
      b.tube([[0.07, -0.1, 0.185], [0.07, -0.09, 0.205], [0.07, 0.08, 0.205], [0.07, 0.09, 0.185]], 0.01, COLORS.grey);
      b.line([-0.12, 0.12, 0.187], [0.12, 0.12, 0.187], LIME).box(0.02, 0.06, 0.004, LIME, [0.11, 0.09, 0.19]);
      for (const x of [-0.09, 0.09]) b.cyl(0.025, 0.03, DARK, [x, -0.15, 0.17], [0, 90, 0], { seg: 16 });
      b.box(0.28, 0.03, 0.372, STRAP, [0, -0.06, 0]);
    },

    // Orange Blechkiste des Greifzugs, hochkant
    'winch-case'(b) {
      b.box(0.19, 0.33, 0.38, WINCH, [0, 0, 0]).box(0.196, 0.02, 0.386, 0xd97712, [0, 0.12, 0]);
      b.tube([[-0.05, 0.05, 0.19], [-0.05, 0.03, 0.21], [0.05, 0.03, 0.21], [0.05, 0.05, 0.19]], 0.008, WINCH);
      b.box(0.11, 0.06, 0.004, 0xd97712, [0, 0.05, 0.192]).box(0.06, 0.025, 0.004, COLORS.white, [0, 0.085, 0.193]);
      for (const s of [-1, 1]) b.box(0.025, 0.025, 0.392, DARK, [s * 0.085, -0.155, 0]);
    },

    // THL-Kiste: gelochte Aluminiumkiste mit schwarzem Griffbrett und rotem Tuch
    'thl-box'(b) {
      const [w, h, d] = [0.36, 0.18, 0.44];
      b.box(w, 0.012, d, COLORS.steel, [0, -h / 2, 0]).box(w - 0.03, 0.05, d - 0.03, COLORS.red, [0, h / 2 - 0.035, 0]);
      for (const s of [-1, 1]) b.box(0.01, h, d, COLORS.steel, [s * w / 2, 0, 0]).box(w, h, 0.01, COLORS.steel, [0, 0, s * d / 2]).box(w + 0.02, 0.014, 0.018, COLORS.alu, [0, h / 2, s * d / 2]).box(0.018, 0.014, d, COLORS.alu, [s * w / 2, h / 2, 0]);
      for (const y of [-0.07, 0.065]) for (let i = 0; i < 11; i++) b.cyl(0.006, 0.002, DARK, [-0.15 + i * 0.03, y, d / 2 + 0.006], undefined, { seg: 8 });
      b.box(0.25, 0.085, 0.008, COLORS.black, [0, -0.005, d / 2 + 0.008]);
      b.tube([[-0.06, 0.03, d / 2 + 0.01], [-0.05, 0.03, d / 2 + 0.035], [0.05, 0.03, d / 2 + 0.035], [0.06, 0.03, d / 2 + 0.01]], 0.01, COLORS.black);
      b.box(0.035, 0.004, d - 0.02, COLORS.black, [0, h / 2 + 0.004, 0]);
    },

    // Splitterschutz-Set: rote Tasche mit dunkler Polsterung
    'splinter-set'(b) {
      b.box(0.035, 0.42, 0.5, COLORS.red, [-0.02, 0, 0]).box(0.03, 0.44, 0.52, DARK, [0.016, -0.01, 0]);
      b.box(0.004, 0.36, 0.44, COLORS.darkRed, [-0.039, -0.01, 0]).box(0.01, 0.07, 0.1, COLORS.black, [-0.042, 0.17, 0]);
      b.tube([[-0.02, 0.21, -0.07], [-0.02, 0.25, -0.05], [-0.02, 0.25, 0.05], [-0.02, 0.21, 0.07]], 0.01, COLORS.black);
    },

    // Koffer des Akkuschraubers, rund gewölbt
    'drill-case'(b) {
      redCase(b);
      b.cyl(0.035, 0.003, COLORS.black, [0, 0.07, 0.171], undefined, { seg: 18 });
    },

    // Koffer des Winkelschleifers mit gezeichneter Trennscheibe
    'grinder-case'(b) {
      redCase(b);
      b.cyl(0.036, 0.003, COLORS.white, [0, 0.07, 0.171], undefined, { seg: 20 }).cyl(0.011, 0.005, COLORS.black, [0, 0.07, 0.172], undefined, { seg: 14 });
    },

    // Schwelleraufsatz: dunkle Stahlplatte mit gezackter Kante und Aufnahme
    'sill-adapter'(b) {
      plate(b, [[-0.17, 0.15], [0.17, 0.15], [0.17, -0.06], [0.13, -0.1], [0.1, -0.07], [0.06, -0.12], [0.02, -0.08], [-0.03, -0.14], [-0.07, -0.09], [-0.11, -0.13], [-0.17, -0.08]], 0.02, DARK, [0, 0, 0]);
      b.box(0.26, 0.02, 0.05, DARK, [0, 0.07, 0.03]).box(0.02, 0.17, 0.05, DARK, [-0.12, 0.02, 0.03]).box(0.02, 0.17, 0.05, DARK, [0.12, 0.02, 0.03]);
      b.cyl(0.05, 0.05, COLORS.black, [0, 0, 0.03], undefined, { seg: 24 }).cyl(0.036, 0.054, DARK, [0, 0, 0.031], undefined, { seg: 20 });
    },

    // Spineboard: gelbes Tragebrett mit Grifflöchern, liegt entlang x
    'spineboard'(b) {
      const [l, h] = [0.58, 0.19];
      const holes = [];
      for (let i = 0; i < 6; i++) for (const s of [-1, 1]) holes.push([-0.45 + i * 0.18, s * 0.145, 0.055, 0.019]);
      for (const x of [-0.3, 0.1]) for (const s of [-1, 1]) holes.push([x, s * 0.05, 0.03, 0.014]);
      plate(b, [[-l, -0.1], [-l + 0.07, -h], [l - 0.05, -h], [l, -h + 0.06], [l, h - 0.06], [l - 0.05, h], [-l + 0.07, h], [-l, 0.1]], 0.04, COLORS.yellow, undefined, undefined, holes);
    },

    // Kopffixierung in schwarzer Tasche mit Gurt
    'head-immobilizer'(b) {
      pouch(b, 0.29, 0.36, 0.12);
      b.box(0.045, 0.37, 0.142, COLORS.black, [0.05, 0, 0], [0, 0, 24]).box(0.1, 0.05, 0.004, COLORS.foil, [-0.07, 0.09, 0.069]);
      b.tube([[0.1, -0.16, 0.05], [0.11, -0.24, 0.05], [0.1, -0.3, 0.045]], 0.011, COLORS.black);
      b.line([-0.13, -0.09, 0.068], [0.12, -0.09, 0.068], COLORS.grey);
    },

    // Gurtsystem für das Spineboard: schwarzer Längsgurt mit farbigen Quergurten
    'spider-straps'(b) {
      b.box(0.05, 0.46, 0.02, COLORS.black, [0, 0, 0]);
      [[0.17, COLORS.red], [0.06, COLORS.yellow], [-0.05, GREEN], [-0.17, COLORS.black]].forEach(([y, color]) => {
        b.box(0.32, 0.035, 0.014, color, [0, y, 0.012]);
        for (const s of [-1, 1]) b.box(0.05, 0.045, 0.02, COLORS.black, [s * 0.14, y, 0.016]);
      });
      for (const s of [-1, 1]) b.box(0.035, 0.18, 0.012, COLORS.black, [s * 0.06, 0.24, 0.004], [0, 0, s * -36]);
    },

    // Stab-Pack: gestapelte Unterbauklötze und Keile aus Holz
    'stab-pack'(b) {
      for (const [x, z, rows] of [[-0.115, 0.05, 5], [0.115, -0.03, 4]]) {
        for (let i = 0; i < rows; i++) {
          b.box(0.2, 0.042, 0.25, BLOCK, [x, -0.14 + i * 0.044, z]);
          b.line([x - 0.09, -0.14 + i * 0.044, z + 0.126], [x + 0.08, -0.136 + i * 0.044, z + 0.126], 0x6f5638);
        }
        const y = -0.14 + rows * 0.044;
        for (const s of [-1, 1]) {
          plate(b, [[-0.1, -0.022], [0.1, -0.022], [0.1, 0.05], [-0.1, 0.012]], 0.11, BLOCK, [x, y, z + s * 0.06], [0, s > 0 ? 0 : 180, 0]);
          b.tube([[x - 0.035, y + 0.035, z + s * 0.06], [x - 0.035, y + 0.065, z + s * 0.06], [x + 0.035, y + 0.065, z + s * 0.06], [x + 0.035, y + 0.035, z + s * 0.06]], 0.004, COLORS.steel);
        }
      }
    },

    // Aggregat des Rettungssatzes: graues Gestell mit zwei blauen Schlauchhaspeln und Elektropumpe
    'hydraulic-unit'(b) {
      b.box(0.64, 0.02, 0.4, COLORS.grey, [0, -0.21, 0]);
      for (const x of [-0.3, 0, 0.3]) for (const z of [-0.18, 0.18]) rod(b, 0.012, -0.2, 0.2, COLORS.grey, x, z, 12);
      for (const z of [-0.18, 0.18]) b.box(0.66, 0.035, 0.03, COLORS.grey, [0, 0.205, z]);
      for (const x of [-0.31, 0.31]) b.box(0.03, 0.035, 0.38, COLORS.grey, [x, 0.205, 0]);
      // Haspeln links, dazwischen heller Schlauch
      windings(b, 0.13, 0.22, COLORS.foil, 0.016, -0.15);
      for (const z of [-0.12, 0.12]) {
        b.cyl(0.165, 0.014, NAVY, [-0.15, 0, z], undefined, { seg: 34 }).cyl(0.05, 0.02, COLORS.black, [-0.15, 0, z], undefined, { seg: 20 });
        for (let i = 0; i < 18; i++) {
          const a = i / 18 * Math.PI * 2;
          b.line([-0.15 + Math.cos(a) * 0.07, Math.sin(a) * 0.07, z + 0.008], [-0.15 + Math.cos(a) * 0.155, Math.sin(a) * 0.155, z + 0.008], 0x5a78c8);
        }
      }
      b.tube([[-0.29, 0.08, 0.1], [-0.33, 0.13, 0.13], [-0.32, 0.22, 0.13], [-0.27, 0.27, 0.12]], 0.013, NAVY);
      // Pumpe rechts: Ölwanne, Motor mit Rippen, Ventilblock
      b.box(0.25, 0.1, 0.28, COLORS.grey, [0.16, -0.14, 0]).cyl(0.09, 0.03, COLORS.steel, [0.16, -0.08, 0], [90, 0, 0], { seg: 24 }).cyl(0.075, 0.2, COLORS.grey, [0.16, 0.03, 0], [90, 0, 0], { seg: 24 });
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2;
        b.box(0.012, 0.17, 0.02, COLORS.grey, [0.16 + Math.cos(a) * 0.078, 0.03, Math.sin(a) * 0.078], [0, -a / DEG + 90, 0]);
      }
      b.box(0.05, 0.17, 0.06, COLORS.steel, [0.26, -0.01, 0.13]);
      for (const y of [-0.06, -0.01, 0.04]) b.tube([[0.24, y, 0.14], [0.17, y + 0.01, 0.15], [0.09, y, 0.14], [0.04, y - 0.01, 0.12]], 0.008, COLORS.foil);
      b.box(0.07, 0.3, 0.012, COLORS.grey, [0.02, 0, 0.17]);
    },

    // Spreizer: blauer Körper, helle Arme nach rechts, Griff links
    'rescue-spreader'(b) {
      b.cyl(0.055, 0.2, COLORS.steel, [-0.08, 0, 0], [0, 90, 0], { seg: 26 }).cyl(0.032, 0.12, NAVY, [-0.24, 0, 0], [0, 90, 0], { seg: 18 }).cyl(0.045, 0.025, COLORS.steel, [-0.18, 0, 0], [0, 90, 0], { seg: 18 });
      b.cyl(0.055, 0.12, NAVY, [0.08, 0, 0], [0, 90, 0], { seg: 4, front: 0.09 });
      for (const s of [-1, 1]) {
        plate(b, [[0.1, 0.01], [0.13, 0.07], [0.2, 0.09], [0.29, 0.065], [0.34, 0.012], [0.31, 0.005], [0.25, 0.03], [0.17, 0.035]].map(([x, y]) => [x, y * s]), 0.035, COLORS.steel);
      }
      b.tube([[0.03, 0.04, -0.055], [0.03, 0.12, -0.06], [0.03, 0.13, 0], [0.03, 0.12, 0.06], [0.03, 0.04, 0.055]], 0.011, COLORS.steel);
      b.box(0.012, 0.115, 0.115, COLORS.black, [-0.06, 0, 0]);
    },

    // Schere: schwarzer Körper, roter Bügel, gebogene Messer
    'rescue-cutter'(b) {
      b.cyl(0.055, 0.17, COLORS.steel, [-0.12, 0, 0], [0, 90, 0], { seg: 26 }).cyl(0.04, 0.05, COLORS.red, [-0.23, 0, 0], [0, 90, 0], { seg: 10 }).cyl(0.024, 0.1, COLORS.black, [-0.3, 0, 0], [0, 90, 0], { seg: 14 });
      b.box(0.17, 0.11, 0.1, COLORS.black, [0.05, 0, 0]);
      for (const s of [-1, 1]) plate(b, [[0.1, 0], [0.12, 0.055], [0.2, 0.075], [0.29, 0.05], [0.34, 0.015], [0.27, 0.02], [0.2, 0.025], [0.15, 0]].map(([x, y]) => [x, y * s]), 0.022, COLORS.steel, [0, 0, s * 0.012]);
      b.cyl(0.024, 0.07, COLORS.steel, [0.13, 0, 0], undefined, { seg: 16 });
      b.tube([[-0.05, 0.03, 0.06], [-0.03, 0.1, 0.09], [0, 0.125, 0.05], [0, 0.125, -0.05], [-0.03, 0.1, -0.09], [-0.05, 0.03, -0.06]], 0.013, COLORS.red);
    }
  });
})();
