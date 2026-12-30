/**
 * Geräte und Bauformen der Beifahrerseite des Löschfahrzeugs 41/1 (G2, G4, G6 und Klappfach) für die 3D-Ansicht der Fahrzeugkunde.
 * Aufbau und Regeln: siehe Kopf von js/vehicle-models-rc4.js.
 */
(function() {
  const { COLORS, DEG, coil, plate, chequer, rounded, loft, band, coupling, hoseRoll, part, block, slide, latch, openBox, recessedGrip, beltFront, beltMark, flapFloor, hollowNozzle, lettering } = window.Vehicle3D.kit;
  const DARK = 0x2b323b;
  const RED = 0xd62b20;
  const IRON = 0x3b3f45; // dunkles Eisen der Schachthaken
  const ORANGE = 0xf4601c; // Gehäuse der Motorgeräte
  const NEON = 0xdbe52c;
  const HOSE = 0xece6d6;
  const WOOD = 0xc99657;
  const ROPE = 0xe6d8b8;
  const REEL = 0x2b6ea3; // blaue Kabeltrommeln
  const PANEL = 0x1f55b5; // blaues Bedienfeld
  const PLUG = 0x2f86d6; // blaue Steckdosen
  const POWER = 0xf2cf1d; // Gelb des Stromerzeugers
  const FOAM = 0xd9e04a; // Schaummittelkanister
  const STRAP = 0x2456c8;
  const SHEET = 0xe4e8ec;
  const OLIVE = 0x66705a;
  const CAN = 0x5f7040; // Kraftstoffkanister
  const CAN_DARK = 0x46542f;

  // ---------- Bausteine ----------

  // Zeichnet eine Bauform der Beifahrerseite: x zählt wie u von hinten nach vorn (x = u - 4,34), +z zeigt nach außen
  const mirrored = (draw) => (b) => part(b, [0, 0, 0], [0, 180, 0], draw);

  // Kabeltrommel mit blauen Seitenscheiben, Holzgriff und Gestell; Achse entlang x, Mitte bei 0
  function blueReel(b, p, box = false) {
    part(b, p, [0, 0, 0], (g) => {
      const [w, r] = [0.36, 0.17];
      for (const s of [-1, 1]) {
        g.cyl(r, 0.01, REEL, [s * w / 2, 0, 0], [0, 90, 0], { seg: 36 }).cyl(0.03, 0.03, REEL, [s * w / 2, 0, 0], [0, 90, 0]);
        g.tube([[s * (w / 2 + 0.02), -0.2, -0.13], [s * (w / 2 + 0.02), 0.0, -0.03], [s * (w / 2 + 0.02), 0.2, 0], [s * (w / 2 + 0.02), 0.0, 0.03], [s * (w / 2 + 0.02), -0.2, 0.13]], 0.011, REEL);
      }
      g.cyl(0.125, w - 0.02, COLORS.black, [0, 0, 0], [0, 90, 0]);
      for (let i = 0; i < 13; i++) g.ring(0.13, 0.013, i % 2 ? 0x2f3740 : COLORS.black, [(i - 6) * 0.026, 0, 0], [0, 90, 0]);
      g.cyl(0.016, w + 0.05, WOOD, [0, 0.21, 0], [0, 90, 0]);
      for (const z of [-0.13, 0.13]) g.cyl(0.01, w + 0.05, REEL, [0, -0.2, z], [0, 90, 0]);
      // Kleine Wicklung des Anschlusskabels links mit Stecker
      g.cyl(0.075, 0.06, REEL, [-w / 2 - 0.05, 0, 0], [0, 90, 0]);
      for (let i = 0; i < 3; i++) g.ring(0.085, 0.012, COLORS.black, [-w / 2 - 0.03 - i * 0.022, 0, 0], [0, 90, 0]);
      g.cyl(0.032, 0.09, OLIVE, [-w / 2 - 0.04, 0.15, 0.03], [70, 0, 0]).cyl(0.036, 0.02, 0x7d876f, [-w / 2 - 0.04, 0.165, 0.075], [70, 0, 0]);
      // Blauer Haltegurt, wahlweise dazu die fest verbaute Deltabox
      band(g, [[0.04, -0.17, 0.06], [0.04, -0.05, 0.145], [0.04, 0.08, 0.13], [0.04, 0.2, 0.03]], 0.035, 0.006, STRAP);
      if (box) {
        g.box(0.2, 0.11, 0.12, COLORS.white, [0, 0.17, -0.12]);
        for (const s of [-1, 1]) g.cyl(0.04, 0.035, PLUG, [s * 0.115, 0.17, -0.12], [0, s * 90, 0]);
      }
    });
  }

  // Motorsäge ohne Schwert nach +x: orange Haube, weißes Unterteil, schwarzer Bügel und Griff hinten
  function motorBody(b) {
    loft(b, [[-0.12, 0.1, 0.13], [-0.1, 0.16, 0.16], [0.06, 0.17, 0.17], [0.1, 0.1, 0.14]].map(([x, h, d]) => rounded([[-d / 2, -0.03], [d / 2, -0.03], [d / 2, h - 0.03], [-d / 2, h - 0.03]], 0.025).map(([z, y]) => [x, y, z])), ORANGE);
    b.box(0.26, 0.06, 0.18, COLORS.white, [0, -0.055, 0]);
    for (let i = 0; i < 7; i++) b.box(0.006, 0.07, 0.004, COLORS.black, [-0.05 + i * 0.016, 0.05, 0.089]);
    b.tube([[-0.1, -0.05, 0], [-0.2, -0.06, 0], [-0.27, -0.02, 0], [-0.25, 0.05, 0], [-0.16, 0.09, 0], [-0.1, 0.08, 0]], 0.018, DARK);
    b.tube([[0.03, -0.05, 0.1], [0.035, 0.1, 0.12], [0.03, 0.2, 0.08], [0.03, 0.21, -0.06], [0.035, 0.12, -0.12], [0.03, -0.05, -0.1]], 0.014, DARK);
    b.cyl(0.024, 0.012, DARK, [-0.06, 0.14, 0], [-90, 0, 0]).cyl(0.022, 0.015, DARK, [-0.07, -0.01, 0.09]);
  }

  // Storz-Rohrstück zwischen zwei Kupplungen entlang x
  function pipePiece(b, length, r, ring, color = COLORS.steel) {
    b.cyl(r, length, color, [0, 0, 0], [0, 90, 0]);
    for (const s of [-1, 1]) coupling(b, ring, [s * (length / 2 + 0.012), 0, 0], [0, s * 90, 0]);
  }

  // Schachthaken: ovaler Griff quer zum Rundstahl, unten eine Pfeilspitze
  function manholeHook(b, p) {
    part(b, p, [0, 0, 0], (g) => {
      const oval = [];
      for (const s of [1, -1]) for (let i = 0; i <= 6; i++) {
        const t = (-90 + i * 30) * DEG;
        oval.push([s * (0.03 + Math.cos(t) * 0.042), 0.16 + s * Math.sin(t) * 0.042, 0]);
      }
      g.tube(oval, 0.008, IRON, true).cyl(0.008, 0.2, IRON, [0, 0.018, 0], [90, 0, 0]);
      g.cyl(0.022, 0.05, IRON, [0, -0.1, 0], [90, 0, 0], { front: 0.002, seg: 4 });
    });
  }

  // Kette aus Eisengliedern entlang der Punkte, jedes zweite Glied um 90 Grad gedreht
  function ironChain(b, points) {
    const step = 0.021;
    let [rest, n] = [0, 0];
    for (let i = 1; i < points.length; i++) {
      const [a, c] = [points[i - 1], points[i]];
      const d = c.map((v, k) => v - a[k]);
      const length = Math.hypot(...d);
      const turn = Math.atan2(-d[0], d[1]) / DEG;
      for (; rest < length; rest += step, n++) {
        const at = a.map((v, k) => v + d[k] * rest / length);
        part(b, at, [0, 0, turn], (g) => part(g, [0, 0, 0], [0, n % 2 ? 90 : 0, 0], (h) => h.tube([[-0.007, -0.009, 0], [-0.007, 0.009, 0], [0, 0.015, 0], [0.007, 0.009, 0], [0.007, -0.009, 0], [0, -0.015, 0]], 0.0026, COLORS.steel, true)));
      }
      rest -= length;
    }
  }

  // Mehrzweckstrahlrohr BM mit rotem Stützkrümmer, Spitze nach -y
  function bmNozzle(b, p, r) {
    part(b, p, r, (g) => {
      g.cyl(0.042, 0.09, COLORS.steel, [0, -0.035, 0], [90, 0, 0], { front: 0.036 }).cyl(0.033, 0.14, RED, [0, -0.15, 0], [90, 0, 0], { front: 0.031 }).cyl(0.0335, 0.03, COLORS.black, [0, -0.14, 0], [90, 0, 0]).cyl(0.034, 0.02, COLORS.steel, [0, -0.225, 0], [90, 0, 0], { front: 0.026 }).cyl(0.02, 0.09, COLORS.steel, [0, -0.29, 0], [90, 0, 0], { front: 0.014 }).cyl(0.024, 0.025, DARK, [0, -0.335, 0], [90, 0, 0]);
      coupling(g, 0.066, [0, 0.03, 0], [90, 0, 0]);
      g.cyl(0.02, 0.05, COLORS.steel, [0.045, -0.03, 0], [0, 90, 0]).tube([[0.07, -0.03, 0], [0.09, -0.06, 0], [0.105, -0.15, 0]], 0.009, COLORS.steel).add(new g.T.SphereGeometry(0.014, 12, 8), COLORS.steel, [0.106, -0.155, 0], undefined, false);
      // Krümmer mit langem schwarzem Hebel
      g.tube([[0, 0.05, 0], [0, 0.1, 0], [-0.02, 0.14, 0], [-0.07, 0.17, 0], [-0.1, 0.18, 0]], 0.045, RED);
      coupling(g, 0.066, [-0.125, 0.19, 0], [0, -90, 15]);
      g.tube([[0.0, 0.16, 0], [0.03, 0.24, 0], [0.05, 0.33, 0]], 0.012, DARK).add(new g.T.SphereGeometry(0.022, 14, 10), DARK, [0.052, 0.345, 0], undefined, false);
    });
  }

  // Gelbgrüner Schaummittelkanister, breite Seite nach vorn, Ursprung unten in der Mitte
  function foamCan(b, z) {
    part(b, [0, 0, z], [0, 0, 0], (g) => {
      const cut = (w, d, y, r = 0.03) => rounded([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], r).map(([x, q]) => [x, y, q]);
      loft(g, [cut(0.35, 0.15, 0), cut(0.365, 0.165, 0.015), cut(0.365, 0.165, 0.33), cut(0.33, 0.15, 0.37), cut(0.3, 0.1, 0.385)], FOAM);
      for (const s of [-1, 1]) for (const [a, c] of [[[-0.12, 0.29], [0.12, 0.05]], [[-0.12, 0.05], [0.12, 0.29]], [[-0.14, 0.31], [0.14, 0.31]], [[-0.14, 0.03], [0.14, 0.03]]]) g.line([...a, s * 0.084], [...c, s * 0.084], 0x8f9626);
      g.tube([[-0.07, 0.38, 0], [-0.05, 0.42, 0], [0.09, 0.42, 0], [0.11, 0.38, 0]], 0.014, FOAM).cyl(0.034, 0.045, COLORS.yellow, [-0.12, 0.4, 0], [-90, 0, 0]).ring(0.038, 0.004, COLORS.yellow, [-0.12, 0.385, 0], [90, 0, 0]);
    });
  }

  // Rolle eines Schlauchs hochkant im Fach, Achse entlang x, mit Kupplung vorn und blauem Gurt
  function slotHose(b, x, color) {
    part(b, [x, 0, 0], [0, 90, 0], (g) => {
      g.cyl(0.21, 0.085, color, [0, 0, 0], undefined, { seg: 40 });
      const edge = color === NEON ? 0x9aa516 : 0xc3bba6;
      for (const s of [-1, 1]) for (let q = 0.05; q < 0.2; q += 0.022) g.ring(q, 0.003, edge, [0, 0, s * 0.043]);
    });
    coupling(b, 0.045, [x, 0.13, 0.19], [-20, 0, 0]);
    band(b, [[x, 0.26, 0.17], [x, 0.18, 0.225], [x, 0.0, 0.235], [x, -0.16, 0.225], [x, -0.24, 0.24], [x + 0.01, -0.27, 0.26]], 0.028, 0.005, STRAP);
    b.box(0.042, 0.03, 0.012, COLORS.steel, [x, 0.14, 0.24]);
  }

  // Hohlstrahlrohr im Halter: Strahlkopf nach hinten, Kupplung nach vorn
  const heldNozzle = (b, p) => hollowNozzle(b, p, [0, 90, 0], { grip: COLORS.black });

  // Auszugswand entlang z mit Bodenblech und zwei schwarzen Griffen vorn; side ist die Seite, auf der die Geräte hängen
  function wallSlide(b, height, side, d = 0.6, foot = 0.16) {
    const x = -side * foot / 2;
    b.box(0.01, height, d, SHEET, [x, height / 2 + 0.01, 0]).box(foot, 0.012, d, DARK, [0, 0.012, 0]);
    for (const y of [0.14, height * 0.5]) b.tube([[x, y - 0.06, d / 2], [x, y - 0.05, d / 2 + 0.03], [x, y + 0.05, d / 2 + 0.03], [x, y + 0.06, d / 2]], 0.008, DARK);
    for (const y of [0.05, height - 0.04]) for (const z of [-d / 2 + 0.05, d / 2 - 0.05]) b.cyl(0.006, 0.004, COLORS.grey, [x + side * 0.007, y, z], [0, side * 90, 0], { seg: 10 });
  }

  // Olivgrüner Stahlkanister, schmale Seite nach vorn (+z): umlaufende Naht, Sicken auf den breiten Seiten, drei Griffe, Verschluss mit Bügel hinten
  function jerryCan(b, labels) {
    const [w, d] = [0.155, 0.32];
    const cut = (y, k, q = 0) => rounded([[-w / 2 * k, -d / 2 + q], [w / 2 * k, -d / 2 + q], [w / 2 * k, d / 2 - q], [-w / 2 * k, d / 2 - q]], 0.03).map(([x, z]) => [x, y, z]);
    loft(b, [cut(-0.21, 0.9, 0.012), cut(-0.195, 1), cut(0.13, 1), cut(0.165, 0.9, 0.02), cut(0.175, 0.75, 0.035)], CAN);
    b.tube([[0, 0.17, d / 2 - 0.03], [0, 0.14, d / 2 + 0.001], [0, -0.19, d / 2 + 0.001], [0, -0.212, d / 2 - 0.02]], 0.005, CAN_DARK);
    for (const s of [-1, 1]) {
      const x = s * (w / 2 + 0.002);
      for (const [p, q] of [[[-0.15, -0.11], [0.09, 0.11]], [[-0.15, 0.11], [0.09, -0.11]]]) b.tube([[x, p[0], p[1]], [x, q[0], q[1]]], 0.007, CAN_DARK);
      b.tube([[x, -0.17, -0.125], [x, 0.11, -0.125], [x, 0.11, 0.125], [x, -0.17, 0.125]], 0.005, CAN_DARK, true);
    }
    for (const x of [-0.045, 0, 0.045]) b.tube([[x, 0.165, 0.11], [x, 0.21, 0.095], [x, 0.215, 0.0], [x, 0.2, -0.05], [x, 0.17, -0.06]], 0.011, CAN);
    b.cyl(0.03, 0.05, CAN, [0, 0.185, -0.105], [-60, 0, 0]).cyl(0.034, 0.018, CAN_DARK, [0, 0.205, -0.118], [-60, 0, 0]).box(0.05, 0.012, 0.09, CAN_DARK, [0, 0.222, -0.09], [12, 0, 0]);
    if (labels) [['NOTSTROM', -0.04], ['SUPERBENZIN', 0.04]].forEach(([text, x], i) => {
      b.box(0.034, 0.24, 0.003, 0xf4c81a, [x, -0.02, d / 2 + 0.001]).decal(0.2, 0.02, lettering(text, '#1d242b', '700'), [x, -0.02, d / 2 + 0.004], [0, 0, i ? -90 : 90]);
    });
  }

  Object.assign(window.Vehicle3D.kit, { manholeHook, ironChain }); // auch für Schachthaken anderer Fahrzeuge

  window.Vehicle3D.addModels({
    // ---------- Bauformen, Ursprung in der Fahrzeugmitte auf der Straße ----------

    // G2: Riffelblech unten, blaues Bedienfeld des Lichtmasts, orange Ladedose und Spiralkabel, Führungen der Auszüge
    'bay-lf-g2': mirrored((b) => {
      const [z0, z1] = [0.04, 1.2];
      block(b, [-0.78, 0.8], [0.46, 0.5], [z1 + 0.005, z1 + 0.02], COLORS.steel);
      for (const x of [-0.25, 0.42]) block(b, [x - 0.03, x + 0.03], [0.465, 0.5], [0.3, z1], COLORS.grey);
      for (const y of [1.16, 2.02]) for (const x of [-0.77, 0.79]) block(b, [x - 0.012, x + 0.012], [y - 0.01, y + 0.02], [0.45, z1], COLORS.grey);
      chequer(b, 1.4, 0.6, (u, v) => [-0.7 + u, 0.55 + v, 0.042], 0.1);
      b.box(0.14, 0.18, 0.05, ORANGE, [-0.45, 0.95, 0.07]);
      b.tube(coil(0.028, 0.028, 12, 0.5).map(([x, y, z]) => [z + 0.1, 0.62 + y, 0.09 + x]), 0.005, COLORS.black);
      // Bedienfeld mit Kippschalter und farbigen Tastern
      b.box(0.065, 0.33, 0.17, PANEL, [0.755, 1.77, 1.08]).box(0.004, 0.13, 0.1, 0xf3ecc8, [0.721, 1.8, 1.09]).box(0.012, 0.012, 0.055, DARK, [0.755, 1.895, 1.185], [-15, 0, 0]);
      [RED, ORANGE, 0x2aa35a, COLORS.white, COLORS.white].forEach((color, i) => b.cyl(i ? 0.012 : 0.009, 0.016, color, [0.755, 1.85 - i * 0.045, 1.172]));
      // Kleine Taster des Trittbretts darunter und der herabhängende Gurt des Rollladens
      b.box(0.04, 0.12, 0.012, PANEL, [0.77, 1.42, 1.19]).cyl(0.011, 0.014, RED, [0.77, 1.445, 1.2]).cyl(0.011, 0.014, 0x2aa35a, [0.77, 1.4, 1.2]);
      b.box(0.035, 0.5, 0.005, STRAP, [0.765, 2.25, 1.2]);
      // Pfosten aus Aluprofil mit Nut, weiße Verteilerdose mit Kabel an der linken Wand
      for (const x of [-0.765, 0.765]) for (const z of [0.42, 0.75]) b.box(0.03, 1.4, 0.04, COLORS.alu, [x, 1.86, z]).box(0.034, 1.4, 0.01, DARK, [x, 1.86, z]);
      b.box(0.05, 0.12, 0.09, COLORS.white, [-0.75, 1.58, 0.9]).cyl(0.02, 0.004, COLORS.grey, [-0.723, 1.6, 0.9], [0, 90, 0]).tube([[-0.755, 1.64, 0.9], [-0.76, 1.9, 0.88], [-0.76, 2.5, 0.88]], 0.007, ORANGE);
      chequer(b, 0.5, 0.35, (u, v) => [-0.778, 1.2 + v, 0.65 + u], 0.07);
      // Zusammengerolltes Rollo oben mit blauen Gurten
      b.cyl(0.035, 1.35, COLORS.alu, [-0.05, 2.545, 0.72], [0, 90, 0]);
      for (const x of [-0.6, 0.5]) b.cyl(0.037, 0.05, STRAP, [x, 2.545, 0.72], [0, 90, 0]);
    }),

    // Auszüge des G2; Ursprung unten in der Mitte
    'slide-lf-g2-top'(b) {
      slide(b, 1.5, 0.12, 0.72);
      for (const [x, w, d] of [[-0.57, 0.34, 0.66], [0.03, 0.42, 0.7], [0.5, 0.45, 0.7]]) part(b, [x, 0.012, 0], [0, 0, 0], (g) => { openBox(g, w, 0.13, d); recessedGrip(g, [0, 0.08, d / 2 + 0.01], 0.12); });
    },
    'slide-lf-g2-middle'(b) {
      slide(b, 1.5, 0.09, 1.2);
      part(b, [-0.52, 0.012, 0.36], [0, 0, 0], (g) => openBox(g, 0.44, 0.17, 0.44));
      part(b, [-0.09, 0.012, 0.2], [0, 0, 0], (g) => { openBox(g, 0.38, 0.22, 0.78); recessedGrip(g, [0, 0.12, 0.4], 0.17); });
      part(b, [0.45, 0.012, -0.24], [0, 0, 0], (g) => openBox(g, 0.32, 0.13, 0.17));
    },
    // Auszug des Stromerzeugers
    'slide-lf-g2-bottom': (b) => b.box(1.14, 0.03, 0.6, COLORS.steel, [0, 0.02, 0]).box(1.16, 0.05, 0.02, COLORS.alu, [0, 0.03, 0.3]),

    // G4: Trennwand, fest verbauter Schaummitteltank mit Abgang und Schlauch, Rahmen der Kanister
    'bay-lf-g4': mirrored((b) => {
      const [z0, z1] = [0.64, 1.2];
      block(b, [-1.555, -1.535], [1.15, 2.6], [z0, z1], COLORS.steel);
      block(b, [-2.01, -1.555], [1.975, 1.99], [z0, z1], COLORS.steel);
      block(b, [-2.01, -1.555], [1.96, 2.01], [z1 - 0.012, z1], COLORS.alu);
      latch(b, [-1.78, 1.985, z1]);
      b.box(0.4, 0.4, 0.44, 0xc9c6bb, [-1.785, 2.2, 0.93]).cyl(0.055, 0.06, COLORS.steel, [-1.75, 2.43, 0.95], [90, 0, 0]).cyl(0.068, 0.03, COLORS.steel, [-1.75, 2.475, 0.95], [90, 0, 0]);
      b.line([-1.985, 2.02, 1.151], [-1.585, 2.02, 1.151]).box(0.07, 0.035, 0.003, COLORS.yellow, [-1.94, 2.375, 1.152]);
      // Abgang unten am Tank mit hellem Schlauch
      b.cyl(0.02, 0.08, COLORS.steel, [-1.7, 1.93, 0.95], [90, 0, 0]);
      coupling(b, 0.045, [-1.68, 1.88, 1.0]);
      b.tube([[-1.7, 1.88, 0.95], [-1.82, 1.9, 0.98], [-1.84, 1.8, 1.0], [-1.72, 1.74, 1.02], [-1.65, 1.78, 1.0], [-1.67, 1.86, 0.98]], 0.013, 0xe9dfb6);
      for (const x of [-1.98, -1.59]) b.box(0.012, 0.02, 0.52, DARK, [x, 1.165, 0.92]);
      b.box(0.4, 0.02, 0.012, DARK, [-1.785, 1.165, 1.18]);
    }),

    // G6: Schnellangriffshaspel mit Strahlrohr hinter dem Bügel, Zwischenboden, Fächer der Schläuche und Ablage darüber
    'bay-lf-g6': mirrored((b) => {
      const [z0, z1] = [0.58, 1.2];
      block(b, [-3.29, -2.41], [1.985, 2.0], [z0, z1], COLORS.steel);
      block(b, [-3.29, -2.41], [1.97, 2.02], [z1 - 0.012, z1], COLORS.alu);
      latch(b, [-2.95, 1.995, z1]);
      block(b, [-2.66, -2.648], [2.0, 2.6], [z0, z1 - 0.05], COLORS.steel);
      // Haspel mit schwarzem formstabilem Schlauch
      b.cyl(0.235, 0.012, COLORS.steel, [-3.24, 2.28, 0.86], [0, 90, 0], { seg: 40 }).cyl(0.235, 0.012, COLORS.steel, [-2.71, 2.28, 0.86], [0, 90, 0], { seg: 40 }).cyl(0.17, 0.52, COLORS.black, [-2.975, 2.28, 0.86], [0, 90, 0]);
      for (let i = 0; i < 9; i++) b.ring(0.2, 0.026, i % 2 ? 0x2f3740 : COLORS.black, [-3.2 + i * 0.056, 2.28, 0.86], [0, 90, 0]);
      for (const [y, z] of [[2.42, 1.13], [2.3, 1.17], [2.17, 1.19]]) b.box(0.58, 0.025, 0.012, COLORS.steel, [-2.975, y, z]);
      for (const x of [-3.27, -2.68]) plate(b, [[0.95, 2.02], [1.2, 2.14], [1.12, 2.45], [1.06, 2.45]], 0.008, COLORS.steel, [x, 0, 0], [0, -90, 0]);
      // Strahlrohr am Schlauch, bleibt angeschlossen
      hollowNozzle(b, [-2.93, 2.49, 1.1], [0, 0, -8], { head: RED, lever: RED, grip: RED, loop: true });
      // Vier Schlauchfächer aus dunklen Platten, darüber die Ablage aus Riffelblech
      for (let i = 0; i < 5; i++) block(b, [-3.2 + i * 0.122 - 0.005, -3.2 + i * 0.122 + 0.005], [1.08, 1.7], [z0, z1 - 0.06], 0x5b3f38);
      block(b, [-3.2, -2.71], [1.7, 1.712], [z0, z1 - 0.04], COLORS.alu);
      block(b, [-3.2, -2.71], [1.7, 1.78], [z1 - 0.05, z1 - 0.04], COLORS.alu);
      chequer(b, 0.49, 0.08, (u, v) => [-3.2 + u, 1.7 + v, z1 - 0.039], 0.05);
      chequer(b, 1.0, 0.36, (u, v) => [-3.27 + u, 1.084, 0.62 + v], 0.1);
      // Ablage rechts oben für Schaumaufsatz und Hydroschild
      part(b, [-2.51, 2.0, 1.03], [0, 0, 0], (g) => openBox(g, 0.22, 0.12, 0.24));
      }),

    'slide-lf-g6-extinguishers': (b) => wallSlide(b, 0.86, 1, 0.6, 0.24),
    'slide-lf-g6-left'(b) {
      wallSlide(b, 1.42, -1);
      b.box(0.064, 0.18, 0.07, SHEET, [0.042, 0.31, 0.01]).box(0.034, 0.004, 0.055, DARK, [0.049, 0.402, 0.01]).box(0.006, 0.22, 0.13, SHEET, [0.074, 0.32, 0.01]); // Halterung der Schachthaken
      for (const [y, z] of [[1.24, 0.18], [0.94, -0.08], [0.64, 0.18]]) b.box(0.07, 0.012, 0.05, SHEET, [0.04, y - 0.07, z]).box(0.012, 0.07, 0.05, SHEET, [0.068, y - 0.1, z]);
    },
    'slide-lf-g6-right'(b) {
      wallSlide(b, 1.3, 1);
      b.box(0.13, 0.15, 0.008, SHEET, [0, 0.1, 0.06]).box(0.13, 0.15, 0.008, SHEET, [0, 0.1, -0.24]).box(0.008, 0.15, 0.3, SHEET, [0.068, 0.1, -0.09]);
    },

    // Klappfach: Boden aus Riffelblech, Rückwand, Blindkupplung und roter Drucktaster
    'bay-lf-flap-right': mirrored((b) => {
      flapFloor(b, -1);
      coupling(b, 0.05, [-2.42, 0.9, 0.77]);
      b.box(0.09, 0.07, 0.09, COLORS.crate, [-2.93, 0.735, 1.11]).cyl(0.042, 0.04, RED, [-2.93, 0.785, 1.11], [-90, 0, 0], { front: 0.034 });
    }),

    // ---------- G2, obere Schublade ----------

    // Rettungssäge: Motorsäge mit Führungsschiene und hellem Tiefenbegrenzer; Schwert nach +x
    'rescue-saw'(b) {
      motorBody(b);
      plate(b, rounded([[0.08, -0.045], [0.4, -0.045], [0.45, 0], [0.4, 0.04], [0.08, 0.04]], 0.035), 0.008, COLORS.grey, [0, 0, 0.055]);
      for (let i = 0; i < 11; i++) for (const y of [-0.048, 0.043]) b.box(0.016, 0.01, 0.012, DARK, [0.14 + i * 0.028, y, 0.055]);
      // Heller Tiefenbegrenzer mit Schlitz und schwarzem Sterngriff, läuft über das ganze Schwert
      plate(b, rounded([[0.1, -0.062], [0.4, -0.062], [0.45, 0], [0.4, 0.056], [0.1, 0.056]], 0.045), 0.012, COLORS.white, [0, 0, 0.072]);
      b.box(0.24, 0.007, 0.003, COLORS.black, [0.28, 0.0, 0.079]).cyl(0.02, 0.02, COLORS.black, [0.27, 0, 0.088], undefined, { seg: 6 }).box(0.05, 0.12, 0.05, COLORS.white, [0.1, 0, 0.06]);
    },

    // Säbelsäge im Koffer: langer schwarzer Koffer mit grauen Verschlüssen, lang entlang x, Griff vorn
    'sabre-saw-case'(b, preview = false) {
      part(b, [0, 0, 0], preview ? [30, -20, 0] : [0, 0, 0], (g) => {
        g.box(0.54, 0.08, 0.16, DARK, [0, -0.042, 0]).box(0.54, 0.06, 0.16, 0x39434d, [0, 0.032, 0]).box(0.46, 0.012, 0.1, DARK, [0, 0.066, 0]);
        for (const x of [-0.17, 0.17]) g.box(0.06, 0.055, 0.014, COLORS.grey, [x, 0, 0.084]);
        g.tube([[-0.07, 0.0, 0.08], [-0.065, 0, 0.115], [0.065, 0, 0.115], [0.07, 0, 0.08]], 0.011, COLORS.black);
        for (let i = 0; i < 6; i++) g.line([-0.2 + i * 0.08, 0.073, -0.04], [-0.2 + i * 0.08, 0.073, 0.04], COLORS.grey);
        g.box(0.1, 0.03, 0.003, COLORS.yellow, [0.0, 0.035, 0.082]);
      });
    },

    // Dreibeinstativ zusammengeschoben: gelbe Rohre mit Kopf, liegt entlang y
    'tripod-folded'(b, preview = false) {
      if (preview) { b.model('tripod-single', [0, 0, 0]); return; }
      for (let i = 0; i < 3; i++) {
        const [x, z] = [Math.cos(i * 2.094) * 0.035, Math.sin(i * 2.094) * 0.035];
        b.cyl(0.015, 0.5, COLORS.yellow, [x, -0.02, z], [90, 0, 0]).cyl(0.018, 0.04, DARK, [x, -0.28, z], [90, 0, 0]);
      }
      b.cyl(0.05, 0.05, DARK, [0, 0.23, 0], [90, 0, 0]).cyl(0.016, 0.06, COLORS.steel, [0, 0.28, 0], [90, 0, 0]);
    },

    // Zwei Helmsets hintereinander; im Vorschaubild eines
    'forestry-helmets-2'(b, preview = false) {
      for (const p of preview ? [[0, 0, 0]] : [[-0.235, 0, 0], [0.235, 0.1, 0.33]]) b.model('forestry-helmet', p);
    },

    // ---------- G2, mittlere Schublade ----------

    // Trennschleifer: orange Haube, weißes Unterteil, runde Trennscheibe unter orangem Schutz; Scheibe nach +x
    'cutoff-saw'(b) {
      motorBody(b);
      b.box(0.3, 0.05, 0.025, COLORS.white, [0.22, 0.0, 0.05], [0, 0, 6]);
      b.cyl(0.165, 0.006, 0x4a4f55, [0.32, 0.02, 0.08], undefined, { seg: 44 });
      for (let i = 0; i < 22; i++) b.line([0.32 + Math.cos(i * 0.2856) * 0.15, 0.02 + Math.sin(i * 0.2856) * 0.15, 0.084], [0.32 + Math.cos(i * 0.2856) * 0.165, 0.02 + Math.sin(i * 0.2856) * 0.165, 0.084], COLORS.grey);
      const arc = Array.from({ length: 13 }, (_, i) => [0.32 + Math.cos((10 + i * 14) * DEG) * 0.18, 0.02 + Math.sin((10 + i * 14) * DEG) * 0.18]);
      plate(b, [...arc, [0.32, 0.0]], 0.05, ORANGE, [0, 0, 0.082]);
      b.cyl(0.035, 0.07, COLORS.steel, [0.32, 0.02, 0.085]).cyl(0.014, 0.08, DARK, [0.32, 0.02, 0.09], undefined, { seg: 6 });
    },

    // Zwei Kabeltrommeln hintereinander, die vordere mit fest verbauter Deltabox; im Vorschaubild diese
    'cable-reels-blue-2'(b, preview = false) {
      blueReel(b, [0, 0, preview ? 0 : 0.17], true);
      if (!preview) blueReel(b, [0, 0, -0.19]);
    },

    // Deltabox: weißer Verteiler mit drei blauen Steckdosen und Kabel
    'delta-box'(b) {
      plate(b, rounded([[-0.075, -0.06], [0.075, -0.06], [0.06, 0.055], [-0.06, 0.055]], 0.012), 0.11, COLORS.white);
      b.cyl(0.036, 0.035, PLUG, [0, 0.07, 0], [-90, 0, 0]).cyl(0.04, 0.012, PLUG, [0, 0.092, 0], [-90, 0, 0]);
      for (const s of [-1, 1]) b.cyl(0.034, 0.03, PLUG, [s * 0.082, -0.005, 0], [0, s * 90, 0]).cyl(0.038, 0.012, PLUG, [s * 0.1, -0.005, 0], [0, s * 90, 0]);
      b.box(0.05, 0.03, 0.002, COLORS.crate, [0, -0.02, 0.056]).tube([[0.02, -0.04, -0.055], [0.06, -0.05, -0.09], [0.13, -0.045, -0.06], [0.14, -0.05, 0.03], [0.09, -0.052, 0.08]], 0.008, COLORS.black);
    },

    // Zusammengeklappte Transportkarre: Aluschaufel, zwei Räder mit roten Felgen, Griffrohre und rote Spanngummis; Griff oben
    'hand-truck'(b) {
      plate(b, rounded([[-0.19, -0.27], [0.19, -0.27], [0.16, -0.02], [-0.16, -0.02]], 0.05), 0.014, COLORS.alu, [0, 0, 0], undefined, [[-0.085, -0.15, 0.05, 0.075], [0.085, -0.15, 0.05, 0.075]]);
      for (const s of [-1, 1]) {
        b.cyl(0.08, 0.035, COLORS.black, [s * 0.095, -0.13, -0.03]).cyl(0.05, 0.038, RED, [s * 0.095, -0.13, -0.03]).cyl(0.016, 0.042, DARK, [s * 0.095, -0.13, -0.03]);
        b.tube([[s * 0.13, -0.03, 0], [s * 0.12, 0.06, 0.005], [s * 0.105, 0.12, 0.005], [s * 0.105, 0.34, 0.005]], 0.013, COLORS.steel);
        b.tube([[s * 0.03, 0.02, 0.01], [s * 0.05, 0.18, 0.012], [s * 0.05, 0.33, 0.012]], 0.005, RED);
      }
      b.box(0.24, 0.07, 0.035, DARK, [0, 0.02, 0]).box(0.25, 0.045, 0.035, DARK, [0, 0.35, 0.005]);
    },

    // Zwei Kraftstoffkanister hochkant nebeneinander, schmale Seite nach vorn, der linke mit gelben Aufklebern; im Vorschaubild einer
    'fuel-canisters-2'(b, preview = false) {
      if (preview) part(b, [0, 0, 0], [0, 58, 0], (g) => jerryCan(g, true));
      else for (const s of [-1, 1]) part(b, [s * 0.088, 0, 0], [0, 0, 0], (g) => jerryCan(g, s < 0));
    },

    // ---------- G2, unten ----------

    // Stromerzeuger 11 kVA: gelber Rohrrahmen mit Dach, links Schalttafel mit Steckdosen, Mitte gelbes Gitter, rechts roter Motor
    'generator-11'(b) {
      const [w, h, d] = [1.08, 0.58, 0.5];
      for (const s of [-1, 1]) b.tube([[-w / 2 + 0.08, -h / 2, s * d / 2], [-w / 2 + 0.03, -h / 2 + 0.06, s * d / 2], [-w / 2, h / 2 - 0.08, s * d / 2], [-w / 2 + 0.07, h / 2, s * d / 2], [w / 2 - 0.07, h / 2, s * d / 2], [w / 2, h / 2 - 0.08, s * d / 2], [w / 2 - 0.03, -h / 2 + 0.06, s * d / 2], [w / 2 - 0.08, -h / 2, s * d / 2]], 0.021, POWER, true);
      b.box(w - 0.1, 0.02, d, POWER, [0, h / 2 + 0.004, 0]).box(w - 0.08, 0.03, d, COLORS.steel, [0, -h / 2 - 0.01, 0]);
      for (const x of [-0.05, 0.05]) for (const z of [0.05, 0.1]) b.box(0.05, 0.004, 0.02, 0xb59a10, [x, h / 2 + 0.016, z]);
      b.box(0.9, 0.36, 0.3, DARK, [0, 0.02, -0.04]);
      // Schalttafel
      b.box(0.36, 0.36, 0.05, 0xd8b622, [-0.28, 0.07, 0.17]).box(0.28, 0.07, 0.02, DARK, [-0.27, 0.2, 0.2]).box(0.16, 0.022, 0.004, COLORS.white, [-0.27, 0.175, 0.212]);
      b.box(0.09, 0.09, 0.02, DARK, [-0.4, 0.08, 0.2]).box(0.07, 0.07, 0.004, COLORS.white, [-0.4, 0.08, 0.212]);
      for (const [x, y, r, color] of [[-0.27, 0.08, 0.04, OLIVE], [-0.17, 0.08, 0.04, OLIVE], [-0.25, -0.04, 0.048, OLIVE], [-0.15, -0.045, 0.036, PLUG]]) b.cyl(r, 0.06, color, [x, y, 0.215]).cyl(r * 1.12, 0.016, color, [x, y, 0.245]);
      b.box(0.07, 0.03, 0.01, DARK, [-0.4, -0.02, 0.2]);
      // Gelbes Schutzgitter mit Schlitzen
      b.box(0.24, 0.26, 0.06, POWER, [0.05, 0.13, 0.19]);
      for (let i = 0; i < 8; i++) b.box(0.18, 0.012, 0.004, 0x5d4f0c, [0.05, 0.03 + i * 0.027, 0.222]);
      // Motor und Batterie
      b.box(0.2, 0.17, 0.12, COLORS.steel, [0.28, 0.08, 0.15]).box(0.1, 0.05, 0.006, COLORS.white, [0.28, 0.13, 0.213]).box(0.15, 0.24, 0.2, RED, [0.42, 0.02, 0.08]).cyl(0.07, 0.26, COLORS.black, [0.32, 0.23, 0.08], [0, 90, 0]);
      for (let i = 0; i < 5; i++) b.line([0.19, 0.02 + i * 0.03, 0.212], [0.37, 0.02 + i * 0.03, 0.212], COLORS.grey);
      b.box(0.23, 0.17, 0.13, COLORS.black, [0.01, -0.2, 0.17]).box(0.07, 0.05, 0.004, COLORS.white, [0.01, -0.2, 0.237]);
      b.tube(coil(0.018, 0.018, 10, 0.46).map(([x, y, z]) => [z + 0.2, y - 0.09 - Math.abs(z) * 0.08, 0.24 + x]), 0.005, COLORS.black);
      b.cyl(0.07, 0.2, POWER, [-0.38, -0.16, 0.05]);
    },

    // Scheinwerferbrücke: verzinkter Rohrrahmen mit zwei schwarzen Halogenstrahlern, aufgewickeltem Kabel, unten Steckdosen; lang entlang x
    'light-bridge-steel'(b) {
      const [w, h, d] = [0.62, 0.5, 0.2];
      for (const s of [-1, 1]) b.tube([[-w / 2, -h / 2, s * d / 2], [-w / 2 + 0.01, h / 2 - 0.12, s * d / 2], [-w / 2 + 0.07, h / 2, s * d / 2], [w / 2 - 0.07, h / 2, s * d / 2], [w / 2 - 0.01, h / 2 - 0.12, s * d / 2], [w / 2, -h / 2, s * d / 2]], 0.014, COLORS.steel);
      b.box(w, 0.05, d * 0.8, COLORS.steel, [0, -h / 2 + 0.02, 0]).cyl(0.012, d, COLORS.steel, [0, h / 2, 0]);
      for (const x of [-0.15, 0.15]) {
        b.box(0.28, 0.2, 0.09, COLORS.black, [x, 0.05, 0.02]).box(0.24, 0.16, 0.006, 0xf4eec2, [x, 0.05, 0.068]);
        for (let i = 0; i < 9; i++) b.box(0.012, 0.19, 0.05, DARK, [x - 0.12 + i * 0.03, 0.05, -0.05]);
      }
      for (let i = 0; i < 3; i++) b.tube([[-0.28, 0.12 - i * 0.02, 0.09], [0, 0.16 - i * 0.02, 0.1], [0.28, 0.12 - i * 0.02, 0.09], [0.285, 0.0, 0.09], [0, -0.06 - i * 0.015, 0.1], [-0.285, 0.0, 0.09]], 0.01, COLORS.black, true);
      for (const [x, color] of [[-0.24, COLORS.white], [-0.08, PLUG], [0.06, COLORS.white], [0.25, COLORS.white]]) b.box(0.07, 0.08, 0.06, COLORS.crate, [x, -0.17, 0.04]).cyl(0.026, 0.05, color, [x, -0.11, 0.05], [-70, 0, 0]);
      b.cyl(0.035, 0.12, OLIVE, [0.22, 0.03, 0.13], [0, 70, 20]);
      b.tube([[-0.24, -0.1, 0.06], [-0.18, -0.03, 0.08], [-0.1, -0.05, 0.06]], 0.006, ORANGE);
    },

    // ---------- G4 ----------

    // Drei Schaummittelkanister hintereinander mit blauem Gurt; im Vorschaubild einer; Ursprung unten in der Mitte
    'foam-cans-3'(b, preview = false) {
      if (preview) { part(b, [0, 0, 0], [0, -30, 0], (g) => foamCan(g, 0)); return; }
      for (const z of [-0.17, 0, 0.17]) foamCan(b, z);
      beltFront(b, -0.19, 0.19, 0.17, 0.26);
      for (const s of [-1, 1]) b.box(0.006, 0.045, 0.5, STRAP, [s * 0.187, 0.17, 0.01]);
    },

    // Wassersauger auf blauer Karre: Edelstahlkessel, schwarzer Motorkopf mit Kupplung, darüber die schwarze Wanne mit Saugschlauch
    'wet-vacuum-trolley'(b) {
      b.cyl(0.185, 0.42, COLORS.steel, [0, -0.29, 0], [90, 0, 0], { seg: 40 });
      for (const y of [-0.14, -0.3, -0.46]) b.ring(0.186, 0.006, COLORS.grey, [0, y, 0], [90, 0, 0]);
      loft(b, [[-0.08, 0.37, 0.37], [0.0, 0.4, 0.38], [0.22, 0.4, 0.36], [0.28, 0.32, 0.3]].map(([y, w, d]) => rounded([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], 0.09).map(([x, z]) => [x, y, z])), DARK);
      coupling(b, 0.052, [0, 0.0, 0.2]);
      b.box(0.3, 0.05, 0.02, COLORS.black, [0, 0.14, 0.185]);
      for (const x of [-0.12, -0.04, 0.06, 0.13]) b.box(0.05, 0.035, 0.003, COLORS.white, [x, 0.14, 0.197]);
      // Blaue Holme mit grauem Bügel, unten Achse und zwei Räder
      for (const s of [-1, 1]) b.tube([[s * 0.21, -0.56, 0.02], [s * 0.215, -0.1, 0.08], [s * 0.215, 0.22, 0.1]], 0.014, PLUG).cyl(0.085, 0.035, COLORS.black, [s * 0.235, -0.53, 0.06], [0, 90, 0]).cyl(0.045, 0.038, COLORS.crate, [s * 0.235, -0.53, 0.06], [0, 90, 0]);
      b.tube([[-0.215, 0.2, 0.1], [-0.22, 0.34, 0.12], [-0.17, 0.4, 0.14], [0.17, 0.4, 0.14], [0.22, 0.34, 0.12], [0.215, 0.2, 0.1]], 0.02, COLORS.grey);
      b.box(0.42, 0.02, 0.3, DARK, [0, -0.52, 0.02]);
      beltFront(b, -0.2, 0.2, -0.36, 0.195);
      // Wanne mit Zubehör
      loft(b, [[0.4, 0.3, 0.24], [0.66, 0.4, 0.34], [0.665, 0.43, 0.37], [0.68, 0.43, 0.37]].map(([y, w, d]) => rounded([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], 0.04).map(([x, z]) => [x, y, z - 0.03])), 0x39434d);
      for (let i = 0; i < 4; i++) b.ring(0.13 - i * 0.012, 0.014, i % 2 ? COLORS.grey : COLORS.black, [0, 0.69 + i * 0.012, -0.03], [90, 0, 0]);
    },

    // ---------- G6 ----------

    // Fünf Seilschlauchhalter: heller Strick mit Holzknebel; im Vorschaubild einer
    'rope-hose-holders-5'(b, preview = false) {
      const holder = (g) => {
        g.tube([[-0.12, 0, 0], [-0.04, 0.035, 0.01], [0.07, 0.03, 0.01], [0.13, 0, 0], [0.07, -0.03, 0.005], [-0.04, -0.03, 0.005], [-0.12, 0, 0]], 0.008, ROPE);
        g.cyl(0.013, 0.1, WOOD, [-0.13, 0, 0], [90, 0, 0]).ring(0.014, 0.004, ROPE, [-0.13, 0, 0], [90, 0, 0]);
        g.tube([[0.12, 0, 0], [0.17, 0.02, 0.0], [0.21, 0, 0], [0.17, -0.02, 0.0], [0.12, 0, 0]], 0.007, ROPE);
      };
      if (preview) holder(b);
      else for (let i = 0; i < 5; i++) part(b, [(i % 3 - 1) * 0.045, (i % 2) * 0.012, (i - 2) * 0.05], [90, 0, i % 2 ? 175 : 5], holder);
    },

    // Vier Rollschläuche hochkant nebeneinander, abwechselnd hell und gelb; im Vorschaubild einer
    'hose-rolls-4'(b, preview = false) {
      if (preview) hoseRoll(b, 0.18, 0.07, HOSE, 0.05);
      else [HOSE, NEON, HOSE, NEON].forEach((color, i) => slotHose(b, (i - 1.5) * 0.122, color));
    },

    // Schaumaufsatz für das Hohlstrahlrohr: roter Zylinder, schwarzer Ring, breiter heller Rand oben
    'foam-attachment'(b) {
      b.cyl(0.07, 0.19, RED, [0, -0.02, 0], [-90, 0, 0]).cyl(0.075, 0.05, DARK, [0, 0.085, 0], [-90, 0, 0], { front: 0.095 }).cyl(0.105, 0.035, COLORS.steel, [0, 0.13, 0], [-90, 0, 0]).cyl(0.085, 0.004, DARK, [0, 0.149, 0], [-90, 0, 0]).ring(0.095, 0.01, COLORS.alu, [0, 0.148, 0], [90, 0, 0]);
      for (let i = 0; i < 12; i++) b.box(0.014, 0.036, 0.008, COLORS.grey, [Math.sin(i * 0.5236) * 0.106, 0.13, Math.cos(i * 0.5236) * 0.106], [0, i * 30, 0]);
      b.cyl(0.05, 0.03, COLORS.steel, [0, -0.13, 0], [90, 0, 0]).box(0.06, 0.05, 0.003, COLORS.white, [0, 0.0, 0.071]);
      b.tube([[0.08, 0.09, 0.02], [0.115, 0.03, 0.02], [0.1, -0.05, 0.02], [0.065, -0.06, 0.02]], 0.007, DARK);
    },

    // Hydroschild C: rotes Rohr mit C-Kupplung oben, Griff und halbrunde Prallplatte unten
    'hydro-shield'(b) {
      b.cyl(0.03, 0.28, RED, [0, 0.02, 0], [90, 0, 0]);
      coupling(b, 0.05, [0, 0.175, 0], [-90, 0, 0]);
      b.tube([[0.028, 0.1, 0], [0.065, 0.07, 0], [0.065, -0.04, 0], [0.028, -0.07, 0]], 0.009, RED);
      const half = Array.from({ length: 17 }, (_, i) => [Math.cos(i / 16 * Math.PI) * 0.125, Math.sin(i / 16 * Math.PI) * 0.12]);
      plate(b, [...half, [-0.125, -0.03], [0.125, -0.03]], 0.008, RED, [0, -0.125, 0], [90, 0, 0]);
      b.cyl(0.04, 0.02, COLORS.steel, [0, -0.112, 0], [90, 0, 0]);
    },

    // Drei Hohlstrahlrohre C in ihren Haltern übereinander, Kupplung vorn; im Vorschaubild eines
    'hollow-nozzles-c-3'(b, preview = false) {
      if (preview) hollowNozzle(b, [0, 0, 0], [0, 0, 0], { grip: COLORS.black });
      else for (const [y, z] of [[0.3, 0.13], [0, -0.13], [-0.3, 0.13]]) heldNozzle(b, [0, y, z]);
    },

    // Zumischer Z4 R: rotes Rohr mit Dosierknopf und seitlichem Ansauganschluss, Kupplungen an beiden Enden; entlang y
    'foam-inductor'(b) {
      b.cyl(0.036, 0.2, RED, [0, 0.06, 0], [90, 0, 0]).cyl(0.036, 0.16, RED, [0, -0.11, 0], [90, 0, 0], { front: 0.027 });
      coupling(b, 0.056, [0, 0.185, 0], [-90, 0, 0]);
      coupling(b, 0.05, [0, -0.21, 0], [90, 0, 0]);
      b.cyl(0.03, 0.05, COLORS.steel, [0, 0.05, 0.05]).cyl(0.022, 0.012, DARK, [0, 0.05, 0.08]).cyl(0.03, 0.05, DARK, [-0.055, 0.07, 0], [0, -90, 0]);
      for (let i = 0; i < 6; i++) b.box(0.012, 0.012, 0.05, DARK, [-0.06, 0.07 + Math.sin(i * 1.047) * 0.03, Math.cos(i * 1.047) * 0.03], [0, 90, 0]);
      b.cyl(0.02, 0.06, COLORS.steel, [0.05, 0.03, 0], [0, 90, 0]).box(0.04, 0.07, 0.003, COLORS.white, [0, -0.06, 0.036]);
    },

    // Zwei Schachthaken, an den Griffen mit einer Kette verbunden, wie in der Halterung; im Vorschaubild nebeneinander
    'manhole-hooks-chain-2'(b, preview = false) {
      const spread = preview ? 0.1 : 0.014;
      for (const s of [-1, 1]) manholeHook(b, [s * spread, 0, s * 0.012]);
      if (preview) ironChain(b, [[-0.1, 0.12, 0.014], [-0.055, 0.02, 0.014], [-0.03, -0.1, 0.014], [0, -0.14, 0.014], [0.03, -0.1, 0.014], [0.055, 0.02, 0.014], [0.1, 0.12, 0.026]]);
      else ironChain(b, [[-0.024, 0.12, -0.012], [-0.024, -0.23, 0], [0, -0.265, 0], [0.024, -0.23, 0], [0.024, 0.12, 0.012]]);
    },

    // Zwei Mehrzweckstrahlrohre BM mit rotem Stützkrümmer übereinander; im Vorschaubild eines
    'nozzles-bm-2'(b, preview = false) {
      if (preview) bmNozzle(b, [0, 0, 0], [0, 0, 30]);
      else for (const y of [0.2, -0.2]) bmNozzle(b, [0, y, 0], [0, 0, 42]);
    },

    // Kugelabsperrhahn C mit Übergangsstück auf D: kleines Ventil mit Hebel, entlang x
    'ball-valve-c-d'(b) {
      pipePiece(b, 0.09, 0.026, 0.045);
      b.add(new b.T.SphereGeometry(0.036, 18, 12), COLORS.steel, [0, 0, 0], undefined, false);
      b.cyl(0.012, 0.03, COLORS.grey, [0, 0.045, 0], [90, 0, 0]).tube([[0, 0.062, 0], [0.03, 0.066, 0], [0.06, 0.085, 0], [0.11, 0.09, 0]], 0.009, COLORS.steel).add(new b.T.SphereGeometry(0.014, 12, 8), COLORS.steel, [0.115, 0.09, 0], undefined, false).cyl(0.028, 0.03, COLORS.grey, [0.085, 0, 0], [0, 90, 0]);
      coupling(b, 0.032, [0.11, 0, 0], [0, 90, 0]);
    },

    // Wasserhahn der Hygienearmatur: verchromter Hahn mit Knebel an einer Storz-Kupplung
    'hygiene-tap'(b) {
      coupling(b, 0.045, [-0.075, 0, 0], [0, -90, 0]);
      b.cyl(0.02, 0.07, COLORS.steel, [-0.03, 0, 0], [0, 90, 0]).cyl(0.018, 0.05, COLORS.steel, [0.01, 0.015, 0], [90, 0, 0]);
      b.tube([[0.0, 0, 0], [0.05, 0.005, 0], [0.085, -0.01, 0], [0.09, -0.06, 0]], 0.013, COLORS.alu).cyl(0.015, 0.02, COLORS.grey, [0.09, -0.068, 0], [90, 0, 0]);
      b.cyl(0.008, 0.035, COLORS.grey, [0.01, 0.055, 0], [90, 0, 0]).box(0.075, 0.012, 0.014, COLORS.steel, [0.01, 0.075, 0]);
      for (const s of [-1, 1]) b.add(new b.T.SphereGeometry(0.01, 10, 8), COLORS.steel, [0.01 + s * 0.037, 0.075, 0], undefined, false);
    },

    // Handkurbel der Schnellangriffshaspel: Vierkantarm mit hellem Drehgriff
    'hand-crank'(b) {
      b.box(0.3, 0.026, 0.014, COLORS.steel, [0, 0, 0]).cyl(0.02, 0.05, COLORS.grey, [-0.14, 0, -0.02]).cyl(0.018, 0.13, COLORS.white, [0.14, 0.075, 0], [90, 0, 0]).cyl(0.02, 0.012, COLORS.grey, [0.14, 0.145, 0], [90, 0, 0]);
      b.cyl(0.012, 0.1, COLORS.steel, [-0.14, -0.06, 0], [90, 0, 0]);
    }
  });
})();
