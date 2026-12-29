/**
 * Geräte und Bauformen für G2 und Klappfach des Gerätewagens 59/1 für die 3D-Ansicht der Fahrzeugkunde.
 * Aufbau und Regeln: siehe Kopf von js/vehicle-models-rc4.js.
 */
(function() {
  const { COLORS, DEG, plate, chequer } = window.Vehicle3D.kit;
  const EXTINGUISHER = 0xd8281f;
  const CASE = 0xf2c81b; // Gelb des Stromerzeugers
  const BLUE = 0x1f6fe0;
  const AMBER = 0xffa51e;
  const RUST = 0xa8432c; // Rotbraun der Absperrstangen und Tüllen
  const WOOD = 0xb98a55;
  const GREEN = 0x4f8a3c;
  const OLIVE = 0x4c5b3a;
  const PAINT = 0xd62b20; // Rot des Fahrzeugs
  const DARK = 0x3a424c;

  // Feuerlöscher mit gewölbtem Kopf, Armatur, Aufkleber und blauem Gurt; Höhe der Flasche h
  function extinguisher(b, radius, h) {
    const { T } = b;
    b.cyl(radius, h, EXTINGUISHER, [0, 0, 0], [90, 0, 0], { seg: 32 });
    b.add(new T.SphereGeometry(radius, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.7, 1), EXTINGUISHER, [0, h / 2, 0], undefined, false);
    b.cyl(radius * 0.96, 0.02, COLORS.black, [0, -h / 2 - 0.01, 0], [90, 0, 0], { seg: 32 });
    const top = h / 2 + radius * 0.7;
    b.cyl(0.02, 0.05, COLORS.black, [0, top + 0.015, 0], [90, 0, 0]).box(0.035, 0.03, 0.13, COLORS.black, [0, top + 0.05, 0.02]);
    b.box(0.026, 0.014, 0.15, COLORS.black, [0, top + 0.085, 0.035], [-12, 0, 0]).box(0.02, 0.022, 0.012, COLORS.yellow, [0.02, top + 0.055, 0.05]);
    return top;
  }

  // Gebogener Aufkleber auf einer Flasche, Bogen in Grad um die Vorderseite
  function sticker(b, radius, h, y, color, arc = 80) {
    b.add(new b.T.CylinderGeometry(radius + 0.001, radius + 0.001, h, 16, 1, true, -arc / 2 * DEG, arc * DEG), color, [0, y, 0], undefined, false);
  }

  // Stiel entlang y mit runden Enden
  function pole(b, radius, y0, y1, color, x = 0, z = 0) {
    b.cyl(radius, y1 - y0, color, [x, (y0 + y1) / 2, z], [90, 0, 0], { seg: 12 });
    b.add(new b.T.SphereGeometry(radius, 12, 8), color, [x, y0, z], undefined, false);
  }

  // Feuerpatsche: Stiel unten, oben Tülle mit Gummilappen
  function beater(b, x, z) {
    pole(b, 0.015, -0.5, 0.24, WOOD, x, z);
    b.cyl(0.021, 0.1, RUST, [x, 0.25, z], [90, 0, 0], { seg: 14 }).box(0.09, 0.03, 0.022, RUST, [x, 0.305, z]);
    for (const i of [-1, 0, 1]) b.box(0.07, 0.2, 0.007, COLORS.black, [x + i * 0.034, 0.4, z + i * 0.006], [0, 0, -i * 8]);
  }

  // Schaufel: Holzstiel unten, dunkles spitzes Blatt oben
  function shovel(b, x, z, turn = 0) {
    const part = b.empty();
    pole(part, 0.016, -0.52, 0.2, WOOD);
    part.cyl(0.02, 0.12, COLORS.black, [0, 0.2, 0], [90, 0, 0], { seg: 14 });
    plate(part, [[-0.1, 0.25], [0.1, 0.25], [0.115, 0.4], [0.07, 0.49], [0, 0.53], [-0.07, 0.49], [-0.115, 0.4]], 0.008, COLORS.black, [0, 0, -0.012], [-6, 0, 0]);
    part.box(0.012, 0.16, 0.012, 0x4a525c, [0, 0.32, 0.008]);
    b.merge(part, [x, 0, z], [0, turn, 0]);
  }

  // Roter Besenkopf ohne Stiel, Borsten unten
  function broomHead(b, y, z) {
    b.box(0.42, 0.045, 0.085, COLORS.red, [0, y, z]).box(0.4, 0.07, 0.075, COLORS.darkRed, [0, y - 0.055, z], undefined);
    for (let i = 0; i < 22; i++) b.line([-0.195 + i * 0.0186, y - 0.025, z + 0.039], [-0.197 + i * 0.0188, y - 0.09, z + 0.041], 0xff8a7c);
    b.cyl(0.024, 0.055, COLORS.red, [0, y + 0.04, z], [55, 0, 0], { seg: 16 }).cyl(0.016, 0.057, COLORS.black, [0, y + 0.041, z + 0.001], [55, 0, 0], { seg: 16 });
  }

  // Wasserabzieher ohne Stiel: weiße Schiene mit Tülle und heller Gummilippe
  function squeegeeHead(b, y, z) {
    b.box(0.46, 0.03, 0.03, COLORS.white, [0, y, z]).box(0.47, 0.03, 0.012, 0xc9d1d8, [0, y - 0.028, z]);
    b.cyl(0.02, 0.08, COLORS.white, [0, y + 0.045, z + 0.01], [70, 0, 0], { seg: 14 }).cyl(0.013, 0.082, COLORS.black, [0, y + 0.0455, z + 0.0105], [70, 0, 0], { seg: 14 });
  }

  // Absperrstange mit offener Öse, Länge 1 m
  function stake(b, x, z) {
    b.cyl(0.006, 1, RUST, [x, 0, z], [90, 0, 0], { seg: 8 });
    b.tube([[x, 0.5, z], [x - 0.03, 0.5, z], [x - 0.035, 0.49, z], [x - 0.035, 0.37, z], [x - 0.028, 0.355, z], [x, 0.355, z]], 0.005, RUST);
  }

  // Stütze des Stab-Fast-Systems: gelbes Rohr, unten Kralle, oben schwenkbare Fußplatte; daneben Ratsche und Gurt in der Farbe color
  function strut(b, color) {
    b.box(0.052, 0.62, 0.052, COLORS.yellow, [0, -0.02, 0]).box(0.056, 0.05, 0.056, COLORS.black, [0, -0.35, 0]).box(0.03, 0.05, 0.03, COLORS.steel, [0, -0.39, 0]);
    plate(b, [[-0.03, -0.4], [0.03, -0.4], [0.024, -0.44], [0.004, -0.47], [-0.024, -0.445]], 0.05, DARK, [0, 0, 0]);
    plate(b, [[-0.03, 0.25], [0.03, 0.25], [0.045, 0.3], [0.026, 0.36], [0.026, 0.42], [-0.02, 0.42], [-0.028, 0.35], [-0.045, 0.3]], 0.064, COLORS.yellow, [0, 0, 0]);
    for (const [x, y] of [[0, 0.39], [0.012, 0.32], [-0.02, 0.28]]) b.cyl(0.009, 0.074, COLORS.steel, [x, y, 0], undefined, { seg: 12 });
    b.tube([[-0.07, 0.4, 0], [-0.045, 0.43, 0], [0, 0.443, 0], [0.045, 0.43, 0], [0.07, 0.4, 0]], 0.012, COLORS.black);
    // Gurt links mit rotem Stück und Haken, rechts Ratsche und Rolle
    b.box(0.006, 0.24, 0.04, color, [-0.042, 0.14, 0]).box(0.006, 0.2, 0.04, 0xd9706a, [-0.042, -0.08, 0]).box(0.006, 0.18, 0.04, color, [-0.042, -0.27, 0]);
    b.tube([[-0.045, 0.02, 0], [-0.07, 0.01, 0], [-0.075, -0.02, 0], [-0.055, -0.035, 0]], 0.006, COLORS.steel);
    b.box(0.006, 0.62, 0.04, color, [0.04, -0.06, 0]).box(0.034, 0.15, 0.05, BLUE, [0.062, -0.12, 0], [0, 0, 5]).cyl(0.03, 0.056, BLUE, [0.066, -0.2, 0], undefined, { seg: 18 }).cyl(0.014, 0.064, COLORS.steel, [0.066, -0.2, 0], undefined, { seg: 14 });
    b.cyl(0.046, 0.045, color, [0.078, 0.2, 0], undefined, { seg: 26 }).ring(0.032, 0.003, DARK, [0.078, 0.2, 0.024]).ring(0.018, 0.003, DARK, [0.078, 0.2, 0.024]);
    b.cyl(0.005, 0.1, COLORS.steel, [0.005, -0.21, 0.032], [90, 0, 12], { seg: 8 });
  }

  // Leitkegel mit weißen Streifen und schwarzer Fußplatte, Spitze oben; y ist die Unterkante
  function cone(b, y) {
    b.box(0.29, 0.03, 0.29, COLORS.black, [0, y + 0.015, 0]);
    // Von unten sieht man in den hohlen Kegel
    b.cyl(0.105, 0.004, COLORS.orange, [0, y - 0.001, 0], [90, 0, 0], { seg: 28 }).cyl(0.085, 0.004, 0xb8480f, [0, y - 0.003, 0], [90, 0, 0], { seg: 28 });
    const radius = (t) => 0.105 - t * 0.075;
    for (const [t0, t1, color] of [[0, 0.3, COLORS.orange], [0.3, 0.48, COLORS.white], [0.48, 0.66, COLORS.orange], [0.66, 0.82, COLORS.white], [0.82, 1, COLORS.orange]]) {
      b.add(new b.T.CylinderGeometry(radius(t1), radius(t0), (t1 - t0) * 0.45, 28), color, [0, y + 0.03 + (t0 + t1) / 2 * 0.45, 0]);
    }
  }

  // Griffleiste eines Auszugs: zwei schwarze Griffe und roter Knopf
  function pullBar(b, x, y, z) {
    b.box(0.34, 0.06, 0.02, COLORS.steel, [x, y, z]).box(0.03, 0.03, 0.03, COLORS.red, [x, y, z + 0.02]);
    for (const side of [-1, 1]) b.box(0.12, 0.04, 0.03, COLORS.black, [x + side * 0.085, y, z + 0.02]);
  }

  // Aufgeklappte Trittklappe, Rollladenkasten und Griffstange; nur in der eigenen Ansicht des G2, am Fahrzeug gehören sie zur Karosserie
  function bayFront(b) {
    b.box(1.27, 0.03, 0.46, PAINT, [0, -0.02, 0.84]).box(1.17, 0.006, 0.4, COLORS.steel, [0, -0.002, 0.85]);
    chequer(b, 1.15, 0.38, (s, t) => [s - 0.575, 0.003, t + 0.66]);
    for (const x of [-0.4, 0, 0.4]) b.box(0.07, 0.04, 0.06, COLORS.black, [x, -0.01, 0.62]);
    b.box(1.36, 0.12, 0.08, COLORS.alu, [0, 2.2, 0.6]);
    b.cyl(0.016, 1.26, COLORS.yellow, [0, 2.1, 0.65], [0, 90, 0]);
    for (const x of [-0.58, -0.2, 0.2, 0.58]) b.box(0.05, 0.07, 0.05, COLORS.black, [x, 2.11, 0.63]).box(0.028, 0.02, 0.01, AMBER, [x, 2.13, 0.66]);
  }

  // Eckprofile und Boden von G1 und G2; front zeichnet Trittklappe, Rollladenkasten und Griffstange dazu
  function bayFrame(b, front) {
    for (const x of [-0.625, 0.625]) b.box(0.05, 2.13, 0.06, COLORS.alu, [x, 1.065, 0.57]).box(0.04, 1.6, 0.04, COLORS.alu, [x, 1.33, -0.4]);
    // Unten ist das Fach flacher, dahinter liegt der Fahrzeugrahmen
    b.box(1.28, 0.02, 0.76, COLORS.steel, [0, 0.01, 0.21]).box(1.28, 0.02, 0.44, COLORS.alu, [0, 0.51, -0.38]).box(1.28, 0.51, 0.02, COLORS.alu, [0, 0.255, -0.17]);
    chequer(b, 0.88, 0.2, (s, t) => [s - 0.6, 0.022, t + 0.36]);
    if (front) bayFront(b);
  }
  Object.assign(window.Vehicle3D.kit, { bayFrame, extinguisher, sticker, cone }); // auch für js/vehicle-models-g1.js und js/vehicle-models-mzf.js

  window.Vehicle3D.addModels({
    // Innenausbau des G2: Profile, Böden, Auszüge und die rote Verkleidung unten rechts; front zeichnet Trittklappe und Rollladenkasten dazu
    'bay-g2'(b, front = false) {
      const z = 0.57;
      bayFrame(b, front);
      for (const y of [0.64, 1.02]) {
        b.box(1.2, 0.05, 0.05, COLORS.alu, [0, y, z]).line([-0.6, y, z + 0.026], [0.6, y, z + 0.026], COLORS.aluDark);
        for (const x of [-0.6, 0.27, 0.6]) b.box(0.035, 0.04, 1.1, COLORS.alu, [x, y, 0]);
      }
      // Unten: Schiene des Stromerzeugers und rote Verkleidung mit Knopf
      b.box(0.62, 0.05, 0.7, COLORS.steel, [-0.03, 0.05, 0.18]);
      pullBar(b, -0.03, 0.055, 0.54);
      b.box(0.3, 0.52, 0.69, COLORS.alu, [0.45, 0.28, 0.185]).box(0.29, 0.5, 0.012, PAINT, [0.45, 0.28, 0.537]).cyl(0.014, 0.025, COLORS.steel, [0.36, 0.36, 0.55]);
      // Halter für Stativ und Faltsignale, der Abgasschlauch liegt darunter auf der Verkleidung
      for (const x of [0.33, 0.56]) b.box(0.006, 0.3, 0.9, COLORS.steel, [x, 0.84, 0.05]);
      b.box(0.23, 0.006, 0.9, COLORS.steel, [0.445, 0.83, 0.05]);
      b.box(0.21, 0.006, 0.76, COLORS.alu, [0.445, 0.685, 0.17]).box(0.21, 0.05, 0.006, COLORS.alu, [0.445, 0.71, 0.55]);
      for (const x of [0.343, 0.547]) b.box(0.006, 0.09, 0.76, COLORS.alu, [x, 0.73, 0.17]);
      // Oben: Tablett mit Griffleiste und Rückwand der Feuerlöscher, Boden der Mitte, Ablage für die blaue Kiste
      b.box(0.44, 0.03, 1.05, COLORS.steel, [-0.38, 1.065, 0.03]);
      for (let i = 0; i < 6; i++) b.box(0.012, 0.028, 0.17, i % 2 ? COLORS.red : COLORS.yellow, [-0.158, 1.065, -0.4 + i * 0.17]);
      pullBar(b, -0.38, 1.075, 0.565);
      b.box(0.035, 0.52, 0.035, COLORS.alu, [-0.44, 1.34, 0.48]).box(0.035, 0.52, 0.035, COLORS.alu, [-0.44, 1.34, -0.36]).box(0.035, 0.035, 0.84, COLORS.alu, [-0.44, 1.585, 0.06]);
      b.box(0.29, 0.012, 0.8, COLORS.steel, [0, 1.052, 0.15]);
      b.box(0.44, 0.02, 0.86, COLORS.steel, [0.39, 1.475, 0.12]).box(0.035, 0.44, 0.035, COLORS.alu, [0.185, 1.26, 0.5]).box(0.035, 0.44, 0.035, COLORS.alu, [0.185, 1.26, -0.28]);
      // Ladehalterungen der Warnblitzleuchten und Bedienung des Lichtmasts, fest verbaut
      for (let i = 0; i < 4; i++) b.box(0.03, 0.09, 0.09, COLORS.black, [-0.462, 1.155 + i * 0.125, 0.4]);
      b.box(0.03, 0.16, 0.07, COLORS.black, [0.605, 1.56, 0.5]).box(0.02, 0.05, 0.05, COLORS.red, [0.6, 1.42, 0.57]);
    },

    // Klappfach hinter dem rechten Hinterrad: dunkler Rahmen, Rohr für die Leitkegel, Halter für die Keile
    'bay-flap'(b, front = false) {
      for (const x of [-0.66, 0.66]) b.box(0.04, x < 0 ? 0.24 : 0.5, 0.05, COLORS.black, [x, x < 0 ? 0.38 : 0.25, 0.27]);
      b.box(0.95, 0.04, 0.05, COLORS.black, [0.2, 0.02, 0.27]).box(0.5, 0.04, 0.05, COLORS.black, [-0.46, 0.14, 0.27], [0, 0, -36]);
      b.box(1.36, 0.03, 0.56, COLORS.black, [0, 0.5, 0]).box(0.96, 0.02, 0.54, COLORS.black, [0.2, 0.01, 0]).box(1.3, 0.48, 0.02, 0x232a33, [0, 0.25, -0.28]);
      // Eckiges Rohr für die Leitkegel, vorn offen
      for (const y of [0.075, 0.425]) b.box(0.36, 0.012, 0.52, 0x4a525c, [0.44, y, 0]);
      for (const x of [0.26, 0.62]) b.box(0.012, 0.36, 0.52, 0x4a525c, [x, 0.25, 0]);
      b.box(0.36, 0.02, 0.12, COLORS.black, [-0.06, 0.05, 0.1]);
      if (front) {
        // Hochgeklappte Klappe mit Gasfeder
        plate(b, [[-0.68, 0], [0.68, 0], [0.68, -0.52], [-0.28, -0.52], [-0.68, -0.21]], 0.03, PAINT, [0, 0.52, 0.29], [-125, 0, 0]);
        b.cyl(0.013, 0.3, COLORS.black, [-0.62, 0.55, 0.36], [-30, 0, 0]).cyl(0.007, 0.22, COLORS.steel, [-0.62, 0.42, 0.29], [-60, 0, 0]);
      }
    },

    // Schaumlöscher mit langem Schlauch
    'extinguisher-foam'(b) {
      const top = extinguisher(b, 0.085, 0.36);
      sticker(b, 0.085, 0.2, 0.02, COLORS.white, 90);
      sticker(b, 0.0855, 0.03, 0.095, COLORS.red, 60);
      b.tube([[-0.02, top + 0.05, -0.02], [-0.09, top + 0.06, 0], [-0.13, 0.12, 0.02], [-0.11, 0, 0.04], [-0.1, -0.1, 0.03]], 0.011, COLORS.black).cyl(0.016, 0.12, COLORS.red, [-0.1, -0.14, 0.03], [90, 0, 0]);
      b.ring(0.087, 0.006, BLUE, [0, -0.11, 0], [90, 0, 0]).ring(0.087, 0.006, BLUE, [0, 0.13, 0], [90, 0, 0]);
    },

    // Pulverlöscher, kleiner, mit kurzer Schlauchleitung
    'extinguisher-powder'(b) {
      const top = extinguisher(b, 0.075, 0.33);
      sticker(b, 0.075, 0.13, -0.01, COLORS.white, 100);
      sticker(b, 0.0755, 0.028, 0.035, BLUE, 90);
      b.tube([[0.02, top + 0.05, -0.02], [0.08, top + 0.05, 0], [0.105, 0.1, 0.02], [0.095, 0.01, 0.03]], 0.01, COLORS.black).cyl(0.013, 0.07, COLORS.black, [0.094, -0.03, 0.03], [90, 0, 0]);
      b.ring(0.077, 0.006, BLUE, [0, -0.11, 0], [90, 0, 0]);
    },

    // CO2-Löscher: schlanke Flasche mit schwarzem Schneerohr
    'extinguisher-co2'(b) {
      const top = extinguisher(b, 0.062, 0.46);
      sticker(b, 0.062, 0.14, 0.02, COLORS.grey, 100);
      b.tube([[0.02, top + 0.05, 0], [0.075, top + 0.04, 0], [0.1, 0.14, 0.01], [0.1, 0.04, 0.02]], 0.009, COLORS.black);
      b.add(new b.T.CylinderGeometry(0.018, 0.036, 0.24, 20), COLORS.black, [0.1, -0.08, 0.02]);
      b.ring(0.064, 0.006, BLUE, [0, -0.13, 0], [90, 0, 0]);
    },

    // Vier Warnblitzleuchten übereinander: rotes Gehäuse mit Griff, gelbe Linse; im Vorschaubild eine
    'flash-lights'(b, preview = false) {
      for (let i = 0; i < (preview ? 1 : 4); i++) {
        const y = preview ? 0 : (i - 1.5) * 0.125;
        b.box(0.12, 0.085, 0.085, EXTINGUISHER, [0.065, y, 0]).box(0.05, 0.1, 0.1, COLORS.black, [0.135, y, 0]).box(0.07, 0.02, 0.03, COLORS.darkRed, [0.06, y + 0.052, 0]);
        b.add(new b.T.SphereGeometry(0.06, 24, 16).scale(1.25, 0.86, 1.05), AMBER, [-0.055, y, 0], undefined, false);
        for (const x of [-0.09, -0.055, -0.02]) b.ring(0.05 + (x === -0.055 ? 0.007 : 0), 0.0025, 0xffd27a, [x, y, 0], [0, 90, 0]);
        b.tube([[0.0, y + 0.045, 0.045], [-0.08, y + 0.03, 0.062], [-0.135, y, 0.03], [-0.08, y - 0.03, 0.062], [0.0, y - 0.045, 0.045]], 0.004, COLORS.steel);
      }
    },

    // Fest verbaute Kabeltrommel: graues rundes Gehäuse, Spiralkabel und weiße Verteilerdose mit blauer Steckdose
    'fixed-reel'(b) {
      b.cyl(0.19, 0.13, COLORS.grey, [0, 0, 0], undefined, { seg: 44 }).cyl(0.165, 0.18, COLORS.grey, [0, 0, 0], undefined, { seg: 44, front: 0.15 });
      b.cyl(0.13, 0.004, 0x7d8a97, [0, 0, 0.091], undefined, { seg: 40 }).cyl(0.062, 0.012, COLORS.black, [0, 0, 0.096], undefined, { seg: 30 });
      b.box(0.12, 0.1, 0.1, COLORS.grey, [0.14, 0.13, 0], [0, 0, 35]).box(0.03, 0.1, 0.14, COLORS.black, [-0.15, 0.16, 0], [0, 0, 40]);
      for (let i = 0; i < 12; i++) b.ring(0.018, 0.005, COLORS.steel, [-0.12 + i * 0.026, -0.2 - Math.sin(i / 11 * Math.PI) * 0.012, 0.03], [0, 90, 0]);
      b.box(0.1, 0.13, 0.08, COLORS.white, [0.23, -0.05, 0.06]).cyl(0.033, 0.03, COLORS.white, [0.23, -0.06, 0.11]).cyl(0.026, 0.034, BLUE, [0.23, -0.06, 0.113]);
    },

    // Leere blaue Kunststoffkiste mit Grifflöchern
    'blue-crate'(b) {
      const [w, h, d] = [0.38, 0.2, 0.56];
      b.box(w, 0.01, d, BLUE, [0, -h / 2, 0]);
      for (const s of [-1, 1]) {
        b.box(0.01, h, d, BLUE, [s * w / 2, 0, 0]).box(0.03, 0.02, d + 0.03, BLUE, [s * w / 2, h / 2, 0]).box(w + 0.03, 0.02, 0.03, BLUE, [0, h / 2, s * d / 2]);
        b.box(w, h - 0.07, 0.01, BLUE, [0, -0.035, s * d / 2]);
        for (const x of [-1, 1]) b.box(0.12, 0.07, 0.01, BLUE, [x * 0.13, h / 2 - 0.035, s * d / 2]).box(0.01, h - 0.02, 0.016, 0x1a5cc0, [x * 0.12, -0.01, s * (d / 2 + 0.006)]);
      }
    },

    // Abstützsystem in langer gelber Tasche mit schwarzen Seiten und Trageband
    'support-bag'(b, preview = false) {
      for (const [x, z] of [[0.03, -0.052], [-0.03, 0.052]]) {
        const bag = b.empty();
        bag.box(0.23, 0.98, 0.07, COLORS.black, [0, 0, 0]).box(0.2, 0.96, 0.014, COLORS.yellow, [0, 0, 0.04]).box(0.2, 0.96, 0.014, COLORS.yellow, [0, 0, -0.04]);
        for (const y of [-0.28, 0.2]) bag.box(0.24, 0.04, 0.1, COLORS.black, [0, y, 0]);
        bag.box(0.14, 0.2, 0.004, COLORS.foil, [0, 0.33, 0.048]).box(0.05, 0.16, 0.004, COLORS.red, [0.02, 0.33, 0.051]).line([-0.116, -0.49, 0.01], [-0.116, 0.49, 0.01], COLORS.steel);
        b.merge(bag, [x, 0, z], [0, 0, 0]);
      }
      // Trageschlaufe der oberen Tasche
      b.tube([[-0.06, 0.2, 0.1], [-0.06, 0.1, 0.13], [-0.06, -0.04, 0.145], [-0.06, -0.18, 0.13], [-0.06, -0.28, 0.1]], 0.011, COLORS.black);
      if (preview) b.model('support-content', [0, 0, 0]);
    },

    // Inhalt der Stab-Fast-Taschen: drei Stützen, Sicherungskeil und Hakenmesser
    'support-content'(b) {
      [0xcdc2a0, 0x3fae62, 0x3b86b8].forEach((color, i) => {
        const part = b.empty();
        strut(part, color);
        b.merge(part, [0.3 + i * 0.22, 0, 0.05], [0, 0, 0]);
      });
      // Sicherungskeil, zusammengeklappt: schwarzes Profil mit Metallblock und Gabel
      b.box(0.075, 0.42, 0.05, DARK, [0.93, 0.18, 0.05]).box(0.08, 0.1, 0.06, COLORS.grey, [0.93, -0.06, 0.05]).box(0.06, 0.05, 0.03, COLORS.black, [0.93, 0.4, 0.05]);
      for (const s of [-1, 1]) b.box(0.013, 0.08, 0.05, COLORS.steel, [0.93 + s * 0.033, 0.42, 0.05]);
      b.cyl(0.008, 0.08, COLORS.steel, [0.93, 0.44, 0.05], [0, 90, 0], { seg: 10 });
      // Hakenmesser: gelbes Rohr, rote Spitze und schwarzer Bügel mit Zähnen
      const pry = b.empty();
      pry.cyl(0.012, 0.42, COLORS.yellow, [0, -0.02, 0], [90, 0, 0], { seg: 14 }).box(0.03, 0.07, 0.02, COLORS.yellow, [0, 0.2, 0]).box(0.02, 0.012, 0.03, COLORS.yellow, [-0.01, -0.232, 0]);
      plate(pry, [[-0.012, 0.22], [0.014, 0.22], [0.02, 0.3], [0.004, 0.285], [-0.012, 0.28]], 0.012, COLORS.red, [0, 0, 0]);
      pry.tube([[0, 0.215, 0.012], [0.05, 0.19, 0.012], [0.082, 0.13, 0.012], [0.082, 0.07, 0.012]], 0.011, COLORS.black).box(0.03, 0.035, 0.02, COLORS.black, [0.072, 0.055, 0.012], [0, 0, 20]).cyl(0.007, 0.03, COLORS.steel, [0, 0.215, 0.01], undefined, { seg: 10 });
      b.merge(pry, [1.04, 0.13, 0.05], [0, 0, 0]);
    },

    // Vier Feuerpatschen; im Vorschaubild eine
    'fire-beaters'(b, preview = false) {
      if (preview) beater(b, 0, 0);
      else for (let i = 0; i < 4; i++) beater(b, (i % 2 - 0.5) * 0.09, (i < 2 ? -1 : 1) * 0.022);
    },

    // Drei Schaufeln; im Vorschaubild eine
    shovels(b, preview = false) {
      if (preview) shovel(b, 0, 0);
      else for (const i of [-1, 0, 1]) shovel(b, i * 0.045, i * 0.022);
    },

    // Drei Aluminiumstiele mit weißem Griff; im Vorschaubild einer
    'alu-handles'(b, preview = false) {
      for (const i of preview ? [0] : [-1, 0, 1]) {
        pole(b, 0.013, -0.5, 0.42, COLORS.steel, i * 0.04);
        b.cyl(0.018, 0.17, COLORS.white, [i * 0.04, -0.42, 0], [90, 0, 0], { seg: 14 }).cyl(0.017, 0.05, COLORS.white, [i * 0.04, 0.25, 0], [90, 0, 0], { seg: 14 });
        b.cyl(0.011, 0.07, COLORS.grey, [i * 0.04, 0.45, 0], [90, 0, 0], { seg: 12 });
      }
    },

    // Lange Brechstange mit Meißelspitze und gebogener Klaue
    crowbar(b) {
      b.cyl(0.014, 0.92, COLORS.black, [0, -0.02, 0], [90, 0, 0], { seg: 8 }).cyl(0.004, 0.08, COLORS.steel, [0, -0.52, 0], [90, 0, 0], { seg: 8, front: 0.014 });
      b.tube([[0, 0.43, 0], [0, 0.48, 0.005], [0, 0.515, 0.03], [0, 0.52, 0.07]], 0.014, COLORS.black).box(0.045, 0.014, 0.05, COLORS.steel, [0, 0.513, 0.09], [12, 0, 0]);
    },

    // Sieben rotbraune Absperrstangen; im Vorschaubild drei
    'barrier-stakes-7'(b, preview = false) {
      if (preview) for (const x of [-0.11, 0, 0.11]) stake(b, x, 0);
      else for (let i = 0; i < 7; i++) stake(b, (i - 3) * 0.028, (i % 2) * 0.02);
    },

    // Drei Wasserabzieher ohne Stiel übereinander
    'squeegee-heads'(b, preview = false) {
      for (const i of preview ? [0] : [-1, 0, 1]) squeegeeHead(b, i * 0.1, 0);
    },

    // Vier rote Besenköpfe ohne Stiel; im Vorschaubild einer
    'broom-heads'(b, preview = false) {
      if (preview) broomHead(b, 0.02, 0);
      else for (let i = 0; i < 4; i++) broomHead(b, i < 2 ? -0.05 : 0.09, (i % 2 - 0.5) * 0.095);
    },

    // Rot-weißes Absperrband auf blauem Abroller
    'tape-dispenser'(b) {
      b.cyl(0.075, 0.075, COLORS.white, [0, 0, 0], [0, 90, 0], { seg: 32 }).cyl(0.03, 0.079, COLORS.black, [0, 0, 0], [0, 90, 0]);
      for (let i = 0; i < 4; i++) b.add(new b.T.CylinderGeometry(0.0756, 0.0756, 0.076, 10, 1, true, i * 90 * DEG, 45 * DEG).rotateZ(Math.PI / 2), COLORS.red, [0, 0, 0], undefined, false);
      for (const x of [-0.05, 0.05]) b.tube([[x, 0, 0], [x, 0.09, 0.03], [x, 0.12, 0.09], [x, 0.06, 0.13], [x, -0.03, 0.12]], 0.008, BLUE);
      b.cyl(0.012, 0.11, BLUE, [0, 0.12, 0.09], [0, 90, 0]).cyl(0.01, 0.11, BLUE, [0, 0, 0], [0, 90, 0]);
    },

    // Kleine Axt: grüner Kopf mit blanker Schneide, Holzstiel
    'small-axe'(b) {
      b.tube([[0, -0.3, 0], [0.008, -0.15, 0], [0, 0.02, 0], [0, 0.17, 0]], 0.017, WOOD);
      plate(b, [[-0.045, 0.11], [0.03, 0.115], [0.1, 0.075], [0.105, 0.21], [0.03, 0.175], [-0.045, 0.175]], 0.034, GREEN, [0, 0, 0]);
      plate(b, [[0.09, 0.08], [0.125, 0.065], [0.13, 0.22], [0.095, 0.205]], 0.014, COLORS.steel, [0, 0, 0]);
    },

    // Ein zusammengelegtes Dreibeinstativ mit Aufnahme oben
    'tripod-single'(b) {
      b.cyl(0.02, 0.96, COLORS.steel, [0, 0, 0], [90, 0, 0]).cyl(0.03, 0.05, COLORS.black, [0, 0.36, 0], [90, 0, 0]);
      for (let i = 0; i < 3; i++) {
        const a = (i * 120 + 30) * DEG;
        b.cyl(0.013, 0.84, COLORS.yellow, [Math.cos(a) * 0.036, -0.06, Math.sin(a) * 0.036], [90, 0, 0], { seg: 12 });
      }
      b.cyl(0.045, 0.02, COLORS.steel, [0, 0.47, 0], [90, 0, 0]).cyl(0.022, 0.05, COLORS.alu, [0, 0.5, 0], [90, 0, 0]);
    },

    // Zwei zusammengelegte Faltsignale nebeneinander
    'folded-signs'(b) {
      for (const x of [-0.05, 0.05]) {
        b.cyl(0.036, 0.62, COLORS.red, [x, 0, 0], [-90, 0, 0], { front: 0.046, seg: 10 }).cyl(0.03, 0.03, COLORS.white, [x, 0.32, 0], [90, 0, 0], { seg: 10 });
        b.tube([[x - 0.026, 0.31, 0.01], [x - 0.022, 0.375, 0.01], [x + 0.022, 0.375, 0.01], [x + 0.026, 0.31, 0.01]], 0.004, COLORS.steel).cyl(0.01, 0.06, COLORS.steel, [x, 0.35, 0], [90, 0, 0]);
      }
    },

    // Abgasschlauch: gewellter Metallschlauch mit Anschluss und Holzgriff
    'exhaust-hose'(b) {
      b.cyl(0.036, 0.82, COLORS.grey, [0, -0.04, 0], [90, 0, 0], { seg: 20 });
      for (let i = 0; i < 26; i++) b.ring(0.037, 0.006, i % 2 ? COLORS.steel : COLORS.grey, [0, -0.43 + i * 0.031, 0], [90, 0, 0]);
      b.cyl(0.046, 0.1, COLORS.black, [0, 0.41, 0], [90, 0, 0], { seg: 24 }).cyl(0.034, 0.102, 0x1b2430, [0, 0.4115, 0], [90, 0, 0], { seg: 24 });
      b.cyl(0.007, 0.06, COLORS.steel, [-0.065, 0.41, 0], [0, 90, 0]).cyl(0.014, 0.13, WOOD, [-0.15, 0.41, 0], [0, 90, 0]);
    },

    // Großer Stromerzeuger im gelben Gehäuse mit Lüftungsschlitzen, Abgasöffnung und Steckerfeld
    'generator-case'(b) {
      const { T } = b;
      const [w, h, d] = [0.56, 0.46, 0.7];
      const shape = new T.Shape();
      const [x, y, r] = [w / 2, h / 2, 0.05];
      shape.moveTo(-x, -y).lineTo(x, -y).lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y).lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r).lineTo(-x, -y);
      b.add(new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -d / 2), CASE);
      const f = d / 2;
      b.tube([[-x, -y, f + 0.01], [-x, y - 0.06, f + 0.01], [-x + 0.06, y, f + 0.01], [x - 0.06, y, f + 0.01], [x, y - 0.06, f + 0.01], [x, -y, f + 0.01]], 0.014, CASE);
      // Klappe links, Lüftungsfeld rechts mit Abgasöffnung
      for (const [p, q] of [[[-0.21, 0.19], [-0.05, 0.19]], [[-0.05, 0.19], [-0.05, 0.06]], [[-0.05, 0.06], [-0.13, 0.03]], [[-0.13, 0.03], [-0.21, 0.03]], [[-0.21, 0.03], [-0.21, 0.19]], [[-0.27, 0.02], [0.27, 0.02]]]) b.line([...p, f + 0.003], [...q, f + 0.003]);
      for (const py of [0.17, 0.06]) b.box(0.025, 0.03, 0.01, COLORS.black, [-0.215, py, f + 0.004]);
      for (let i = 0; i < 5; i++) for (const px of [0.035, 0.13, 0.215]) b.box(0.075, 0.012, 0.006, COLORS.black, [px, 0.07 + i * 0.026, f + 0.002]);
      b.cyl(0.026, 0.03, COLORS.black, [0.14, 0.125, f + 0.01]);
      // Anschlüsse, Schilder und Schalter
      b.box(0.15, 0.09, 0.006, 0xc9a20e, [-0.14, -0.13, f + 0.002]).cyl(0.016, 0.03, BLUE, [-0.165, -0.125, f + 0.015]).cyl(0.012, 0.03, COLORS.steel, [-0.115, -0.125, f + 0.015]);
      for (const py of [-0.09, -0.16]) b.box(0.045, 0.04, 0.01, COLORS.black, [0.2, py, f + 0.004]);
      b.box(0.075, 0.045, 0.003, COLORS.white, [-0.01, -0.17, f + 0.002]);
      for (const px of [-0.22, 0.22]) b.box(0.05, 0.03, d - 0.05, COLORS.black, [px, -y - 0.015, 0]);
    },

    // Ausgießer für den Kanister: olivgrüner Anschluss mit biegsamem Metallrohr
    'fuel-spout'(b) {
      b.cyl(0.034, 0.045, OLIVE, [0, 0.12, 0], [90, 0, 0]).box(0.03, 0.05, 0.02, OLIVE, [0.035, 0.145, 0], [0, 0, -20]).cyl(0.016, 0.05, OLIVE, [0, 0.075, 0], [90, 0, 0]);
      b.tube([[0, 0.06, 0], [0.005, -0.02, 0], [0.03, -0.09, 0], [0.07, -0.14, 0]], 0.011, COLORS.steel);
      for (let i = 0; i < 8; i++) b.ring(0.012, 0.003, COLORS.grey, [0.002 + i * i * 0.0009, 0.045 - i * 0.021, 0], [90, 0, 0]);
      b.cyl(0.013, 0.04, OLIVE, [0.08, -0.155, 0], [60, 90, 0]);
    },

    // Fünf ineinander gesteckte Leitkegel; im Vorschaubild einer
    'traffic-cones'(b, preview = false) {
      const stack = b.empty();
      for (let i = 0; i < (preview ? 1 : 5); i++) cone(stack, i * 0.034);
      b.merge(stack, [0, preview ? -0.24 : -0.31, 0], [0, 0, 0]);
    },

    // Steuerung der Ladebordwand: gewölbter schwarzer Kasten mit blauer Bildtafel, vier Hebeln und Schutzhaube
    'lift-control'(b) {
      b.box(0.3, 0.2, 0.12, COLORS.black, [0, -0.02, 0]).box(0.28, 0.23, 0.1, COLORS.black, [0, -0.02, 0]);
      b.box(0.25, 0.185, 0.012, 0x1f7fd0, [0, -0.02, 0.06]);
      for (const x of [-0.07, 0.07]) b.box(0.05, 0.05, 0.12, COLORS.black, [x, -0.15, -0.01]);
      for (const x of [-1, 1]) for (const y of [0.035, -0.055]) b.cyl(0.016, 0.05, COLORS.black, [x * 0.16, y, 0.02], [0, 90, 0]).box(0.022, 0.034, 0.07, COLORS.steel, [x * 0.185, y, 0.045]);
      // Vier Bilder: Schaltkasten und Ladebordwand in vier Stellungen, darüber der Aufbau der Wand
      const line = (from, to) => b.line([...from, 0.067], [...to, 0.067], COLORS.white);
      const frame = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].forEach((p, i, all) => line(p, all[(i + 1) % 4]));
      [[-0.11, -0.035, 40], [0.015, -0.035, 0], [-0.11, -0.085, -25], [0.015, -0.085, 90]].forEach(([x, y, turn]) => {
        frame(x, y, 0.038, 0.02);
        const [px, py] = [x + 0.055, y + 0.004];
        line([px, py], [px + 0.034 * Math.cos(turn * DEG), py + 0.034 * Math.sin(turn * DEG)]);
        line([px, py], [px + 0.045, py]);
      });
      frame(0.01, 0.015, 0.045, 0.045);
      line([0.01, 0.015], [0.055, 0.06]);
      for (const y of [-0.098, -0.104]) line([-0.1, y], [0.1, y]);
      // Schutzhaube
      b.box(0.48, 0.02, 0.17, DARK, [0, 0.13, 0.03]);
      for (const s of [-1, 1]) b.box(0.07, 0.02, 0.17, DARK, [s * 0.262, 0.108, 0.03], [0, 0, s * -40]).box(0.02, 0.09, 0.17, DARK, [s * 0.285, 0.045, 0.03]);
    },

    // Zwei gelbe Unterlegkeile übereinander; im Vorschaubild einer schräg
    'wheel-chocks'(b, preview = false) {
      for (const y of preview ? [0] : [-0.11, 0.11]) {
        const part = b.empty();
        // Gewölbte Lauffläche mit zwei länglichen Löchern, dahinter Bodenplatte und Rückwand
        plate(part, [[-0.075, -0.1], [0.075, -0.1], [0.075, 0.1], [-0.075, 0.1]], 0.012, COLORS.ochre, [0, 0, 0.03], [-16, 0, 0], [[-0.027, 0, 0.017, 0.045], [0.027, 0, 0.017, 0.045]]);
        for (const x of [-0.07, 0, 0.07]) part.box(0.012, 0.19, 0.018, COLORS.ochre, [x, 0, 0.038], [-16, 0, 0]);
        part.box(0.15, 0.2, 0.008, COLORS.ochre, [0, 0, -0.06]).box(0.15, 0.01, 0.12, COLORS.ochre, [0, -0.1, 0]);
        b.merge(part, [0, y, 0], [0, 0, 0]);
      }
    }
  });
})();
