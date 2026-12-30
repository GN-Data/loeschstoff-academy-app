/**
 * Geräte und Bauformen des Löschfahrzeugs 41/1 für die 3D-Ansicht der Fahrzeugkunde.
 * Aufbau und Regeln: siehe Kopf von js/vehicle-models-rc4.js.
 */
(function() {
  const { COLORS, DEG, plate, chequer, cloth, rounded, loft, lettering } = window.Vehicle3D.kit;
  const DARK = 0x2b323b;
  const RUBBER = 0x3a3533; // Gummilappen der Feuerpatschen
  const RED = 0xd62b20;
  const BRICK = 0xc4553f; // Borsten der Kehrbesen
  const WOOD = 0xc99657;
  const ZINC = 0xaab5be;
  const BLUE = 0x2f73c4;
  const RUST = 0x7a4a3c; // Grundierung der Abschleppstange
  const FILM = 0xcfd8df; // Folie der eingeschweißten Kleidung

  const rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

  // ---------- Leitern ----------

  // Leiterteil entlang x, flach liegend: zwei Holme mit Löchern, rote Sprossen, wahlweise rote Kappen am Ende
  function ladder(b, x0, x1, width, y, caps = true) {
    for (const s of [-1, 1]) {
      b.box(x1 - x0, 0.066, 0.026, COLORS.steel, [(x0 + x1) / 2, y, s * width / 2]);
      for (let x = x0 + 0.3; x < x1 - 0.1; x += 0.56) b.box(0.03, 0.026, 0.03, DARK, [x, y, s * width / 2]);
      if (caps) for (const x of [x0, x1]) b.box(0.03, 0.074, 0.034, RED, [x, y, s * width / 2]);
    }
    for (let x = x0 + 0.16; x < x1 - 0.08; x += 0.28) {
      b.box(0.034, 0.03, width - 0.03, COLORS.steel, [x, y, 0]).box(0.038, 0.034, width - 0.17, RED, [x, y, 0]);
    }
  }

  // Vier Steckleiterteile: hinten zwei übereinander, vorn zwei darüber geschoben; Mitte bei x = 0
  function sectionLadders(b, length, shift) {
    for (const y of [-0.04, 0.035]) {
      ladder(b, -shift / 2 - length / 2, -shift / 2 + length / 2, 0.5, y);
      ladder(b, shift / 2 - length / 2, shift / 2 + length / 2, 0.43, y + 0.004);
    }
  }

  // Dreiteilige Schiebeleiter der Länge length mit zwei Stützstangen, hinten ragen die Dorne heraus
  function extensionLadder(b, length) {
    const half = length / 2;
    [[0.55, 0], [0.48, 0.07], [0.41, 0.14]].forEach(([w, y], i) => ladder(b, -half + i * 0.05, half - 0.1 + i * 0.05, w, y - 0.11));
    for (const s of [-1, 1]) {
      const z = s * 0.245;
      b.cyl(0.02, length * 0.42, COLORS.black, [half - length * 0.21, 0.095, z], [0, 90, 0]).cyl(0.019, length * 0.56, COLORS.steel, [-half + length * 0.3, 0.095, z], [0, 90, 0]);
      b.box(0.016, 0.12, 0.09, COLORS.steel, [half - 0.02, 0.07, z]).cyl(0.045, 0.014, COLORS.steel, [half + 0.02, 0.095, z], [0, 90, 0]).cyl(0.02, 0.08, COLORS.steel, [half + 0.065, 0.095, z], [0, 90, 0], { front: 0.003 });
      // Laufrollen am Kopf
      b.cyl(0.04, 0.03, COLORS.black, [-half + 0.06, -0.1, s * 0.225]);
    }
    b.cyl(0.012, 0.5, COLORS.steel, [half - 0.02, 0.05, 0]);
    // Zugseile
    for (const z of [-0.06, 0.02, 0.06]) b.tube([[-half + 0.2, 0.075, z], [0, 0.07, z * 1.6], [half - 0.5, 0.075, z]], 0.006, COLORS.white);
  }

  // ---------- Stiele und Werkzeuge, Höhe entlang y ----------

  // Holzstiel mit rundem Ende
  function handle(b, y0, y1, p = [0, 0], color = WOOD, radius = 0.016) {
    b.cyl(radius, y1 - y0, color, [p[0], (y0 + y1) / 2, p[1]], [90, 0, 0], { seg: 12 });
    b.add(new b.T.SphereGeometry(radius, 12, 8), color, [p[0], y0, p[1]], undefined, false);
  }

  // Kopien von draw nebeneinander; im Vorschaubild nur eine mit kurzem Stiel, damit der Kopf groß genug ist
  function several(b, preview, places, draw) {
    for (const [x, y, z, turn = 0] of preview ? [[0, 0, 0]] : places) {
      const part = b.empty();
      draw(part, preview ? 0.05 : undefined);
      b.merge(part, [x, y, z], [0, turn, 0]);
    }
  }

  // Kehrbesen: Holzleiste mit roten Borsten oben, Stiel unten
  function broom(b, low = -0.75) {
    handle(b, low, 0.62);
    b.box(0.42, 0.05, 0.09, WOOD, [0, 0.62, 0]).box(0.41, 0.1, 0.08, BRICK, [0, 0.69, 0]);
    for (let i = 0; i < 26; i++) for (const z of [-0.043, 0.043]) {
      const x = -0.2 + i * 0.016;
      b.line([x, 0.65, z], [x * 1.08 + (i % 3 - 1) * 0.008, 0.77, z * 1.25], i % 2 ? 0x8f3526 : 0xe58a76);
    }
  }

  // Rote Schaufel: spitzes gewölbtes Blatt oben
  function redShovel(b, low = -0.72) {
    handle(b, low, 0.34);
    b.cyl(0.021, 0.16, RED, [0, 0.38, 0], [90, 0, 0], { seg: 14 });
    const blade = [[-0.1, 0.44], [0.1, 0.44], [0.125, 0.56], [0.11, 0.66], [0.05, 0.75], [0, 0.78], [-0.05, 0.75], [-0.11, 0.66], [-0.125, 0.56]];
    plate(b, rounded(blade, 0.03), 0.01, RED, [0, 0, -0.006]);
    b.line([0, 0.46, 0.002], [0, 0.72, 0.002]);
  }

  // Dunghaken: vier lange gebogene Zinken an schwarzer Tülle
  function dungHook(b, low = -0.75) {
    handle(b, low, 0.5);
    b.cyl(0.02, 0.12, DARK, [0, 0.54, 0], [90, 0, 0], { seg: 14 });
    for (const x of [-0.085, -0.03, 0.03, 0.085]) {
      b.tube([[0, 0.58, 0], [x * 0.8, 0.63, 0], [x, 0.68, 0.03], [x * 1.05, 0.69, 0.1], [x * 1.05, 0.64, 0.19], [x, 0.6, 0.24]], 0.008, DARK);
    }
  }

  // Wasserabzieher: Aluminiumstiel mit blauen Griffen, weiße Schiene und schwarze Gummilippe oben
  function squeegee(b, low = -0.7) {
    handle(b, low, 0.62, [0, 0], COLORS.steel, 0.013);
    b.cyl(0.018, 0.12, BLUE, [0, low + 0.06, 0], [90, 0, 0], { seg: 14 }).cyl(0.019, 0.09, BLUE, [0, 0.5, 0], [90, 0, 0], { seg: 14 });
    b.box(0.5, 0.035, 0.035, COLORS.white, [0, 0.64, 0]).box(0.52, 0.05, 0.014, COLORS.black, [0, 0.68, 0]);
  }

  // Feuerpatsche: Fächer aus Gummilappen oben, rote Tülle, Holzstiel unten
  function beater(b, low = -0.95) {
    handle(b, low, 0.42);
    b.cyl(0.024, 0.13, RED, [0, 0.45, 0], [90, 0, 0], { seg: 16 }).box(0.05, 0.035, 0.03, RED, [0.02, 0.45, 0.02]).cyl(0.012, 0.05, COLORS.steel, [0.02, 0.45, 0.04]);
    plate(b, [[-0.03, 0.5], [0.03, 0.5], [0.08, 0.62], [-0.08, 0.62]], 0.014, RED);
    const fan = Array.from({ length: 13 }, (_, i) => { const a = (62 + i * 56 / 12) * DEG; return [Math.cos(a) * 0.56, 0.44 + Math.sin(a) * 0.56]; });
    plate(b, [[-0.075, 0.6], [0.075, 0.6], ...fan], 0.007, RUBBER, [0, 0, -0.004]);
    for (let i = 1; i < 12; i++) { const a = (62 + i * 56 / 12) * DEG; b.line([Math.cos(a) * 0.2, 0.44 + Math.sin(a) * 0.2, 0.001], [Math.cos(a) * 0.55, 0.44 + Math.sin(a) * 0.55, 0.001], COLORS.black); }
  }

  // ---------- Taschen und Kleidung ----------

  // Schwarze Packtasche des Hitzeschutzanzugs, liegt flach: Reißverschluss, zwei Griffe, Anhänger ohne Text
  function suitBag(b, p, turn) {
    const part = b.empty();
    part.add(new b.T.SphereGeometry(1, 26, 16).scale(0.25, 0.115, 0.23), COLORS.black, [0, 0, 0], undefined, false);
    cloth(part, [0.44, 0.17, 0.4], DARK, [0, -0.015, 0]);
    part.tube([[-0.17, 0.085, 0.02], [0, 0.117, 0], [0.17, 0.085, 0.01]], 0.005, COLORS.yellow);
    for (const s of [-1, 1]) part.tube([[-0.08, 0.1, s * 0.07], [-0.05, 0.135, s * 0.09], [0.05, 0.135, s * 0.09], [0.08, 0.1, s * 0.07]], 0.009, COLORS.black);
    part.box(0.05, 0.004, 0.09, COLORS.white, [0.07, 0.115, 0.13], [22, 20, 0]);
    b.merge(part, p, [0, turn, 0]);
  }

  // Eingeschweißtes Kleidungspaket mit Größenzettel
  function clothesPack(b, p, size, turn = 0) {
    const part = b.empty();
    cloth(part, [0.25, 0.08, 0.27], 0x39424d, [0, 0, 0]);
    cloth(part, [0.27, 0.03, 0.29], FILM, [0, -0.028, 0]);
    part.box(0.13, 0.004, 0.17, COLORS.white, [0.01, 0.044, -0.02], [0, 6, 0]);
    part.decal(0.06, 0.08, lettering(size, '#2b323b', '700'), [0.01, 0.048, -0.02], [-90, 0, 0]);
    for (const s of [-1, 1]) part.line([s * 0.1, 0.045, -0.11], [s * 0.06, 0.05, 0.12], COLORS.white);
    b.merge(part, p, [0, turn, 0]);
  }

  // Schlauchbrücke: zwei rote Rampen mit weißen Enden und der Mittelsteg, dazwischen zwei Rinnen
  function hoseBridge(b, length, p) {
    const part = b.empty();
    const ramp = (s) => [[s * 0.115, 0], [s * 0.3, 0], [s * 0.3, 0.012], [s * 0.15, 0.09], [s * 0.115, 0.09]];
    for (const [shape, inset] of [[ramp(1), 0], [ramp(-1), 0], [[[-0.045, 0], [0.045, 0], [0.032, 0.09], [-0.032, 0.09]], 0]]) {
      plate(part, shape, length - inset, RED, [0, 0, 0], [0, 90, 0]);
      for (const s of [-1, 1]) plate(part, shape.map(([x, y]) => [x * 1.002, y * 1.01]), 0.07, COLORS.white, [s * (length / 2 - 0.034), 0, 0], [0, 90, 0]);
    }
    for (const x of [-0.25, 0.25]) for (const s of [-1, 1]) part.box(0.07, 0.01, 0.08, COLORS.white, [x * length, 0.02, s * 0.08]);
    b.merge(part, p);
  }

  window.Vehicle3D.addModels({
    // ---------- Bauformen ----------

    // Dach: Wanne der Schlauchbrücken auf dem Fahrerhaus und Fuß des Wasserwerfers; Ursprung in der Fahrzeugmitte auf der Straße
    'bay-lf-roof'(b) {
      for (const [x0, x1, half] of [[-3.32, -2.42, 0.34], [-2.4, -1.22, 0.36]]) {
        const [mid, long, y] = [(x0 + x1) / 2, x1 - x0, 2.79];
        b.box(long, 0.012, half * 2, COLORS.steel, [mid, y, 0]);
        for (const s of [-1, 1]) b.box(long, 0.07, 0.012, COLORS.steel, [mid, y + 0.03, s * half]).box(0.012, 0.07, half * 2, COLORS.steel, [mid + s * long / 2, y + 0.03, 0]);
      }
    },

    // Dachkasten links innen: Trennblech zum Fach des Schaumrohrs
    'bay-lf-box-left'(b) {
      b.box(3.0, 0.008, 0.58, COLORS.steel, [0.68, 2.785, 0.89]).box(0.014, 0.2, 0.56, COLORS.alu, [1.36, 2.89, 0.89]);
      chequer(b, 0.54, 0.18, (u, v) => [1.351, 2.8 + v, 0.62 + u], 0.06);
    },

    // Dachkasten rechts innen: Boden aus Blech
    'bay-lf-box-right'(b) {
      b.box(4.06, 0.008, 0.58, COLORS.steel, [1.21, 2.785, -0.89]);
    },

    // ---------- Dach ----------

    'section-ladders-4': (b, preview = false) => {
      if (!preview) { sectionLadders(b, 2.7, 1.6); return; }
      const part = b.empty();
      ladder(part, -0.8, 0.8, 0.5, 0);
      for (const x of [0, 0.62]) b.merge(part, [x, 0, 0], [90, 90, 0]);
    },

    'extension-ladder-3': (b, preview = false) => {
      if (!preview) { extensionLadder(b, 5.7); return; }
      const part = b.empty();
      extensionLadder(part, 2.0);
      b.merge(part, [0, 0, 0], [-90, 62, 0]);
    },

    // Vier Schlauchbrücken, je zwei übereinander, mit schwarzem Spanngummi; im Vorschaubild eine
    'hose-bridges-4'(b, preview = false) {
      if (preview) { hoseBridge(b, 0.85, [0, 0, 0]); return; }
      for (const y of [-0.09, 0]) { hoseBridge(b, 0.84, [-0.6, y, 0]); hoseBridge(b, 1.1, [0.46, y, 0]); }
      for (const x of [-0.6, 0.46]) b.tube([[x, 0.02, -0.34], [x + 0.02, 0.1, -0.14], [x, 0.1, 0.14], [x + 0.02, 0.02, 0.34]], 0.007, COLORS.black);
    },

    // Wasserwerfer auf dem Dach: Steigrohr hinten, Zuleitung mit Kupplungen, Klappe, Doppelbogen, Strahlrohr nach vorn; Ursprung am Fuß
    'water-cannon-lf'(b) {
      // Sockel aus Riffelblech mit seitlichem Abgang
      plate(b, [[-0.17, 0], [0.17, 0], [0.1, 0.2], [-0.1, 0.2]], 0.24, COLORS.steel, [0, 0, 0]);
      for (const s of [-1, 1]) chequer(b, 0.24, 0.18, (u, v) => [u - 0.12, v + 0.01, s * 0.122], 0.05);
      b.cyl(0.062, 0.05, COLORS.steel, [-0.02, 0.1, 0.15]).ring(0.062, 0.01, COLORS.grey, [-0.02, 0.1, 0.17]).cyl(0.045, 0.02, DARK, [-0.02, 0.1, 0.17]);
      // Zuleitung vom Steigrohr
      b.box(0.17, 0.012, 0.17, ZINC, [0.8, 0.006, 0]).tube([[0.8, 0, 0], [0.8, 0.12, 0], [0.76, 0.2, 0], [0.66, 0.24, 0], [0.55, 0.25, 0]], 0.05, ZINC);
      b.cyl(0.05, 0.5, COLORS.steel, [0.33, 0.25, 0], [0, 90, 0]).cyl(0.056, 0.13, COLORS.black, [0.37, 0.25, 0], [0, 90, 0]);
      for (const x of [0.52, 0.47, 0.25, 0.2]) b.cyl(0.07, 0.03, COLORS.steel, [x, 0.25, 0], [0, 90, 0]);
      for (const x of [0.495, 0.225]) for (let i = 0; i < 3; i++) b.box(0.05, 0.02, 0.03, ZINC, [x, 0.25 + Math.cos(i * 120 * DEG) * 0.072, Math.sin(i * 120 * DEG) * 0.072], [i * 120, 0, 0]);
      // Gehäuse mit Absperrhebel und blauem Stellkasten
      b.cyl(0.075, 0.17, ZINC, [0.07, 0.26, 0], [0, 90, 0]).cyl(0.062, 0.2, ZINC, [0, 0.3, 0], [90, 0, 0]).cyl(0.08, 0.03, COLORS.steel, [0, 0.4, 0], [90, 0, 0]);
      b.box(0.1, 0.07, 0.06, BLUE, [0.1, 0.3, -0.13]).cyl(0.012, 0.14, COLORS.steel, [0.1, 0.28, -0.08]).box(0.18, 0.014, 0.02, COLORS.steel, [0.16, 0.37, -0.09], [0, 20, -12]);
      // Doppelbogen und Strahlrohr mit schwarzem Kopf
      b.tube([[0, 0.4, 0], [0, 0.46, 0.02], [0.02, 0.5, 0.08], [0, 0.52, 0.13], [-0.09, 0.52, 0.13], [-0.16, 0.51, 0.08], [-0.22, 0.5, 0.02], [-0.3, 0.5, 0]], 0.05, ZINC);
      b.cyl(0.062, 0.06, COLORS.steel, [0.0, 0.51, 0.12], [90, 0, 0]);
      b.cyl(0.052, 0.12, COLORS.steel, [-0.36, 0.5, 0], [0, -90, 0]).cyl(0.056, 0.12, COLORS.black, [-0.47, 0.5, 0], [0, -90, 0], { front: 0.072 }).ring(0.066, 0.008, COLORS.orange, [-0.47, 0.5, 0], [0, 90, 0]).cyl(0.052, 0.01, DARK, [-0.532, 0.5, 0], [0, 90, 0]);
      // Gebogener Handgriff nach hinten
      b.tube([[-0.04, 0.5, 0.17], [0.06, 0.49, 0.2], [0.16, 0.44, 0.21], [0.26, 0.36, 0.21], [0.36, 0.34, 0.21], [0.42, 0.4, 0.21], [0.43, 0.46, 0.21]], 0.015, COLORS.steel);
      b.cyl(0.021, 0.13, COLORS.black, [0.435, 0.52, 0.21], [90, 0, 0]);
    },

    // ---------- Dachkasten links ----------

    // Zwei Packtaschen mit Hitzeschutzanzügen; im Vorschaubild der Anzug
    'heat-suits-2'(b, preview = false) {
      if (!preview) { suitBag(b, [-0.27, 0, 0], 6); suitBag(b, [0.27, 0, 0], -8); return; }
      const silver = 0xc7d0d8;
      const oval = (y, w, d, x = 0) => Array.from({ length: 16 }, (_, i) => [x + Math.cos(i * Math.PI / 8) * w, y, Math.sin(i * Math.PI / 8) * d]);
      loft(b, [oval(-0.12, 0.17, 0.11), oval(0, 0.185, 0.12), oval(0.25, 0.2, 0.12), oval(0.42, 0.2, 0.11), oval(0.5, 0.12, 0.09)], silver);
      loft(b, [oval(0.44, 0.17, 0.12), oval(0.52, 0.13, 0.12), oval(0.68, 0.13, 0.13), oval(0.8, 0.115, 0.11), oval(0.86, 0.06, 0.06)], silver);
      b.box(0.2, 0.09, 0.03, DARK, [0, 0.68, 0.125]).box(0.18, 0.07, 0.034, 0xe0a83a, [0, 0.68, 0.127]);
      for (const s of [-1, 1]) {
        loft(b, [oval(-0.78, 0.075, 0.08, s * 0.1), oval(-0.45, 0.085, 0.09, s * 0.095), oval(-0.08, 0.1, 0.11, s * 0.085)], silver);
        cloth(b, [0.12, 0.07, 0.25], COLORS.alu, [s * 0.1, -0.8, 0.04]);
        b.tube([[s * 0.18, 0.42, 0], [s * 0.27, 0.25, 0.01], [s * 0.3, 0.05, 0.03], [s * 0.3, -0.06, 0.05]], 0.055, silver);
        cloth(b, [0.08, 0.15, 0.08], COLORS.yellow, [s * 0.3, -0.12, 0.055]);
      }
      for (const y of [-0.6, -0.35, 0.1, 0.32]) b.line([-0.14, y, 0.12], [0.12, y + 0.03, 0.125], COLORS.grey);
    },

    // Graue Hygienekiste mit Deckel, 0,4 × 0,3 m
    'hygiene-box'(b) {
      loft(b, [[-0.1, 0.94], [0.06, 1]].map(([y, k]) => rounded(rect(-0.2 * k, 0.2 * k, -0.15 * k, 0.15 * k), 0.03).map(([x, z]) => [x, y, z])), COLORS.grey);
      b.box(0.42, 0.022, 0.32, COLORS.crate, [0, 0.07, 0]).box(0.38, 0.012, 0.28, 0x9aa5ae, [0, 0.083, 0]);
      for (const s of [-1, 1]) b.box(0.05, 0.05, 0.014, COLORS.crate, [s * 0.12, 0.05, 0.162]).box(0.014, 0.03, 0.12, DARK, [s * 0.2, 0.02, 0]);
      b.box(0.2, 0.004, 0.075, COLORS.white, [0, 0.091, 0.03]).decal(0.17, 0.028, lettering('HYGIENE', '#2b323b', '700'), [0, 0.095, 0.03], [-90, 0, 0]);
    },

    // Sechs eingeschweißte Kleidungspakete; im Vorschaubild eines
    'spare-clothes-6'(b, preview = false) {
      if (preview) { clothesPack(b, [0, 0, 0], 'L'); return; }
      ['L', 'M', 'XL', 'M', 'L', 'S'].forEach((size, i) => clothesPack(b, [(i % 3 - 1) * 0.27, 0.02 + (i % 2) * 0.01, i < 3 ? -0.13 : 0.13], size, (i % 3 - 1) * 5));
    },

    // Kombinationsschaumrohr: Edelstahlrohr mit schwarzen Ringen und Griff, schwarzer Kopf mit Manometer; Öffnung unten
    'foam-pipe-combi'(b) {
      b.cyl(0.105, 0.36, COLORS.steel, [0, -0.12, 0], [90, 0, 0], { seg: 32 });
      for (const y of [-0.3, 0.06]) b.ring(0.106, 0.014, COLORS.black, [0, y, 0], [90, 0, 0]);
      b.cyl(0.095, 0.01, DARK, [0, -0.302, 0], [90, 0, 0]).cyl(0.112, 0.03, COLORS.black, [0, 0.08, 0], [90, 0, 0]);
      b.cyl(0.095, 0.07, COLORS.black, [0, 0.125, 0], [-90, 0, 0], { front: 0.05 }).cyl(0.05, 0.12, DARK, [0, 0.2, 0], [90, 0, 0]).cyl(0.036, 0.1, COLORS.black, [0, 0.3, 0], [90, 0, 0]).cyl(0.045, 0.04, COLORS.grey, [0, 0.36, 0], [90, 0, 0]);
      b.cyl(0.034, 0.02, COLORS.grey, [0.05, 0.2, 0.055], [0, 30, 0]).cyl(0.027, 0.024, COLORS.white, [0.05, 0.2, 0.057], [0, 30, 0]);
      b.tube([[0.03, 0.3, 0.03], [0.07, 0.36, 0.03], [0.09, 0.42, 0.02]], 0.012, COLORS.grey).cyl(0.014, 0.13, COLORS.black, [-0.11, 0.2, 0.02], [0, 90, 0]);
      b.tube([[0.1, 0.03, 0], [0.155, 0.02, 0], [0.165, -0.08, 0], [0.155, -0.2, 0], [0.1, -0.21, 0]], 0.014, COLORS.black);
      b.tube([[-0.05, 0.16, 0.02], [-0.16, 0.12, 0.04], [-0.2, -0.02, 0.04], [-0.14, -0.1, 0.05]], 0.006, COLORS.black);
      b.box(0.07, 0.05, 0.004, RED, [-0.035, -0.02, 0.103], [0, -18, 0]).box(0.05, 0.04, 0.004, COLORS.white, [0.03, -0.24, 0.103], [0, 16, 0]);
    },

    // ---------- Dachkasten rechts ----------

    // Verbindungsteil der Steckleiter: Trittfläche aus Riffelblech zwischen zwei Holmen mit roten Kappen und Knebelschrauben
    'ladder-connector'(b) {
      b.box(0.24, 0.012, 0.42, COLORS.alu, [0, 0.05, 0]);
      chequer(b, 0.24, 0.42, (u, v) => [u - 0.12, 0.058, v - 0.21], 0.05);
      for (const s of [-1, 1]) {
        b.box(0.34, 0.066, 0.03, COLORS.steel, [0, 0.03, s * 0.225]);
        for (const t of [-1, 1]) {
          b.box(0.055, 0.17, 0.03, COLORS.steel, [t * 0.155, -0.05, s * 0.225], [0, 0, t * 9]).box(0.06, 0.035, 0.036, RED, [t * 0.17, -0.145, s * 0.225], [0, 0, t * 9]);
          b.cyl(0.009, 0.07, COLORS.grey, [t * 0.155, -0.02, s * 0.265]).box(0.08, 0.014, 0.014, COLORS.steel, [t * 0.155, -0.02, s * 0.3], [0, 0, 30]);
        }
      }
    },

    // Mobile Halterung des Wasserwerfers: vier Beine, zusammengelegt auf einer Platte; im Vorschaubild aufgeklappt
    'monitor-stand'(b, preview = false) {
      const leg = (p, turn) => {
        const part = b.empty();
        part.box(0.62, 0.03, 0.035, COLORS.steel, [0.36, 0, 0]).box(0.05, 0.05, 0.05, ZINC, [0.66, 0, 0]).cyl(0.012, 0.08, COLORS.grey, [0.62, -0.03, 0], [90, 0, 0]).cyl(0.026, 0.012, DARK, [0.62, -0.075, 0], [90, 0, 0]);
        b.merge(part, p, [0, turn, 0]);
      };
      if (preview) for (const turn of [45, 135, 225, 315]) leg([0, 0, 0], turn);
      else {
        for (const z of [-0.075, -0.025, 0.025, 0.075]) leg([-0.36, 0.02, z], 0);
        b.box(0.5, 0.01, 0.2, COLORS.alu, [0, -0.045, 0]);
      }
      const x = preview ? 0 : -0.36;
      b.cyl(0.09, 0.04, ZINC, [x, 0.01, 0], [90, 0, 0]).cyl(0.06, 0.08, COLORS.steel, [x, 0.05, 0], [90, 0, 0]).cyl(0.075, 0.02, COLORS.grey, [x, 0.095, 0], [90, 0, 0]);
      b.box(0.03, 0.05, 0.03, DARK, [x + 0.085, 0.05, 0.03]).ring(0.022, 0.005, COLORS.steel, [x + 0.09, 0.09, 0.05]);
    },

    // Zwei Kehrbesen, gegenläufig; im Vorschaubild einer
    'brooms-red-2'(b, preview = false) {
      if (preview) several(b, true, [], broom);
      else { broom(b); const other = b.empty(); broom(other); b.merge(other, [0.06, -0.05, 0.03], [0, 0, 180]); }
    },

    // Drei rote Schaufeln; im Vorschaubild eine
    'shovels-red-3': (b, preview = false) => several(b, preview, [[0, 0, 0], [0.045, -0.04, 0.035], [-0.05, 0.03, -0.035]], redShovel),

    // Spaten mit T-Griff, Blatt oben
    'spade-t'(b, preview = false) {
      const low = preview ? 0 : -0.5;
      handle(b, low, 0.28);
      b.cyl(0.018, 0.13, WOOD, [0, low, 0], [0, 90, 0], { seg: 14 }).cyl(0.021, 0.2, COLORS.grey, [0, 0.27, 0], [90, 0, 0], { seg: 14 });
      plate(b, rounded([[-0.09, 0.35], [0.09, 0.35], [0.085, 0.6], [0.05, 0.63], [-0.05, 0.63], [-0.085, 0.6]], 0.02), 0.009, 0x77838e);
      b.line([0, 0.36, 0.006], [0, 0.55, 0.006]);
    },

    // Zwei Dunghaken; im Vorschaubild einer
    'dung-hooks-2': (b, preview = false) => several(b, preview, [[-0.03, 0, 0], [0.04, -0.03, 0.03, 180]], dungHook),

    // Drei Wasserabzieher; im Vorschaubild einer
    'squeegees-blue-3': (b, preview = false) => several(b, preview, [[0, 0, 0], [0.035, -0.06, 0.04], [-0.04, 0.05, -0.03]], squeegee),

    // Abstützstange für das gekippte Fahrerhaus: verzinktes Rohr
    'cab-support-pole'(b) {
      b.cyl(0.022, 1.5, ZINC, [0, 0, 0], [90, 0, 0], { seg: 18 });
      for (const s of [-1, 1]) b.cyl(0.018, 0.012, DARK, [0, s * 0.748, 0], [90, 0, 0]).ring(0.022, 0.004, COLORS.grey, [0, s * 0.73, 0], [90, 0, 0]);
      for (const y of [-0.5, -0.1, 0.32]) b.line([-0.014, y, 0.018], [0.012, y + 0.05, 0.02], COLORS.grey);
    },

    // Abschleppstange mit Öse an beiden Enden
    'tow-bar'(b) {
      b.cyl(0.026, 1.6, RUST, [0, 0, 0], [90, 0, 0], { seg: 18 }).cyl(0.028, 0.06, BLUE, [0, -0.6, 0], [90, 0, 0], { seg: 18 });
      for (const s of [-1, 1]) b.cyl(0.032, 0.07, RUST, [0, s * 0.8, 0], [90, 0, 0]).ring(0.042, 0.017, RUST, [0, s * 0.875, 0]);
    },

    // Mobile Anschlageinrichtung in langer schwarzer Packtasche mit Trageriemen
    'anchor-bag'(b) {
      const at = (y, w, d) => Array.from({ length: 16 }, (_, i) => [Math.cos(i * Math.PI / 8) * w, y, Math.sin(i * Math.PI / 8) * d]);
      loft(b, [at(-0.7, 0.05, 0.04), at(-0.66, 0.095, 0.07), at(-0.3, 0.11, 0.08), at(0.1, 0.105, 0.075), at(0.5, 0.1, 0.075), at(0.67, 0.08, 0.06), at(0.7, 0.04, 0.03)], COLORS.black);
      for (const y of [-0.28, 0.3]) loft(b, [at(y - 0.02, 0.113, 0.084), at(y + 0.02, 0.113, 0.084)], DARK);
      b.tube([[0.1, 0.3, 0.02], [0.19, 0.18, 0.04], [0.2, -0.12, 0.04], [0.1, -0.28, 0.02]], 0.012, DARK).tube([[-0.02, -0.7, 0], [0.03, -0.75, 0.02], [0.0, -0.78, 0.0]], 0.007, COLORS.orange);
      b.line([0.0, -0.62, 0.075], [0.01, 0.62, 0.068], 0x5b6672).box(0.05, 0.07, 0.004, COLORS.white, [0.05, 0.05, 0.073], [0, 25, 0]);
    },

    // Vier Feuerpatschen am Deckel; im Vorschaubild eine
    'fire-beaters-fan-4'(b, preview = false) {
      if (preview) { several(b, true, [], beater); return; }
      [[-0.2, 0.62, 0, 0], [-0.07, 0.42, 0.012, 0], [0.07, -0.42, 0.012, 180], [0.2, -0.62, 0, 180]].forEach(([x, y, z, turn]) => {
        const part = b.empty();
        beater(part);
        b.merge(part, [x, y, z], [0, 0, turn]);
      });
    },

    // Einreißhaken: zwei lange Holzstangen, eine mit schwarzem Haken und Spitze, eine zum Verlängern; Spitze oben
    'ceiling-hook'(b, preview = false) {
      const low = preview ? -0.1 : -1.5;
      for (const [x, top] of [[0, 1.25], [0.07, 1.2]]) b.cyl(0.021, top - low, WOOD, [x, (top + low) / 2, 0], [90, 0, 0], { seg: 14 });
      b.cyl(0.026, 0.16, DARK, [0, 1.3, 0], [90, 0, 0]).cyl(0.02, 0.2, DARK, [0, 1.47, 0], [-90, 0, 0], { front: 0.002 });
      b.tube([[0, 1.36, 0], [0, 1.4, 0.05], [0, 1.44, 0.11], [0, 1.4, 0.15], [0, 1.32, 0.14]], 0.011, DARK).ring(0.018, 0.005, COLORS.steel, [0, 1.25, 0.04]);
      b.cyl(0.025, 0.14, ZINC, [0.07, 1.16, 0], [90, 0, 0]).cyl(0.018, 0.09, ZINC, [0.07, 1.24, 0], [90, 0, 0]);
    }
  });
})();
