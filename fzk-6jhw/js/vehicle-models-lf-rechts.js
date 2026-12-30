/**
 * Geräte und Bauformen der Beifahrerseite des Löschfahrzeugs 41/1 (G2, G4, G6 und Klappfach) für die 3D-Ansicht der Fahrzeugkunde.
 * Aufbau und Regeln: siehe Kopf von js/vehicle-models-rc4.js.
 */
(function() {
  const { COLORS, DEG, coil, plate, chequer, rounded, loft, band, coupling, hoseRoll, hoseRope, part, block, slide, latch, openBox, recessedGrip, beltFront, beltMark, flapFloor, hollowNozzle, lettering, manholeHook } = window.Vehicle3D.kit;
  const DARK = 0x2b323b;
  const RED = 0xd62b20;
  const ORANGE = 0xf4601c; // Gehäuse der Motorgeräte
  const NEON = 0xdbe52c;
  const HOSE = 0xece6d6;
  const WOOD = 0xc99657;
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

  // Rolle eines B-Schlauchs hochkant im Fach, Achse entlang x, mit Kupplung vorn und blauem Gurt
  function slotHose(b, x, color) {
    part(b, [x, 0, 0], [0, 90, 0], (g) => {
      g.cyl(0.21, 0.102, color, [0, 0, 0], undefined, { seg: 40 });
      const edge = color === NEON ? 0x9aa516 : 0xc3bba6;
      for (const s of [-1, 1]) for (let q = 0.05; q < 0.2; q += 0.022) g.ring(q, 0.003, edge, [0, 0, s * 0.0515]);
    });
    coupling(b, 0.056, [x, 0.13, 0.19], [-20, 0, 0]);
    band(b, [[x, 0.26, 0.17], [x, 0.18, 0.225], [x, 0.0, 0.235], [x, -0.16, 0.225], [x, -0.24, 0.24], [x + 0.01, -0.27, 0.26]], 0.028, 0.005, STRAP);
    b.box(0.042, 0.03, 0.012, COLORS.steel, [x, 0.14, 0.24]);
  }

  // Hohlstrahlrohr im Halter: Strahlkopf nach hinten, Kupplung nach vorn
  const heldNozzle = (b, p) => hollowNozzle(b, p, [0, 90, 0], { grip: COLORS.black });

  // Auszugswand entlang z bei x mit Rahmen, vorn unten der schwarze Griff und der runde Knopf; foot sind die Enden des Bodenblechs in x
  function wallSlide(b, height, x, foot, d = 0.6) {
    b.box(0.01, height, d, SHEET, [x, height / 2 + 0.01, 0]).box(foot[1] - foot[0], 0.012, d, DARK, [(foot[0] + foot[1]) / 2, 0.012, 0]);
    b.box(0.028, height, 0.014, COLORS.alu, [x, height / 2 + 0.01, d / 2]);
    b.tube([[x, 0.1, d / 2 + 0.005], [x, 0.115, d / 2 + 0.04], [x, 0.265, d / 2 + 0.04], [x, 0.28, d / 2 + 0.005]], 0.011, COLORS.black);
    b.cyl(0.021, 0.016, DARK, [x, 0.34, d / 2 + 0.014]).cyl(0.013, 0.012, COLORS.steel, [x, 0.34, d / 2 + 0.026]);
    for (const s of [-1, 1]) for (const y of [0.05, height - 0.04]) for (const z of [-d / 2 + 0.05, d / 2 - 0.05]) b.cyl(0.006, 0.004, COLORS.grey, [x + s * 0.007, y, z], [0, s * 90, 0], { seg: 10 });
  }

  // Heller gerippter Schlauch durch die Punkte
  function ribbedHose(b, points, r) {
    const curve = new b.T.CatmullRomCurve3(points.map((p) => new b.T.Vector3(...p)));
    b.tube(points, r, 0xe6d9a8);
    const n = Math.round(curve.getLength() / 0.017);
    for (let i = 1; i < n; i++) {
      const [p, q] = [curve.getPointAt((i - 0.22) / n), curve.getPointAt((i + 0.22) / n)];
      b.tube([p.toArray(), q.toArray()], r * 1.12, 0xd2c287);
    }
  }

  // Schnittschutzhose, flach ausgelegt mit umgeschlagenen Beinen: Bund oben (-z), zwei Beine, gesteppte Einlage, Latzträger; liegt in der Ebene x/z
  function sawTrousers(b, color, quilt, accent) {
    const cut = (z, x, w, h) => Array.from({ length: 20 }, (_, i) => { const a = i * 18 * DEG; return [x + Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.6 * w / 2, Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.8 * h / 2, z]; });
    loft(b, [cut(-0.21, 0, 0.25, 0.05), cut(-0.17, 0, 0.26, 0.055), cut(-0.09, 0, 0.3, 0.062), cut(-0.045, 0, 0.31, 0.06)], color);
    for (const s of [-1, 1]) {
      loft(b, [cut(-0.07, s * 0.075, 0.16, 0.062), cut(0.05, s * 0.088, 0.148, 0.064), cut(0.17, s * 0.1, 0.138, 0.06), cut(0.215, s * 0.104, 0.136, 0.05)], color);
      // Einlage mit Steppnähten, Streifen am Knie und Saum
      loft(b, [cut(-0.05, s * 0.077, 0.12, 0.07), cut(0.05, s * 0.088, 0.112, 0.072), cut(0.12, s * 0.095, 0.108, 0.069)], quilt);
      for (let i = 0; i < 5; i++) b.line([s * 0.078 - 0.05 + i * 0.003 * s, 0.0365, -0.035 + i * 0.032], [s * 0.078 + 0.05 + i * 0.003 * s, 0.0365, -0.035 + i * 0.032], color);
      loft(b, [cut(0.14, s * 0.097, 0.145, 0.068), cut(0.162, s * 0.099, 0.143, 0.067)], accent);
      loft(b, [cut(0.2, s * 0.103, 0.142, 0.056), cut(0.216, s * 0.104, 0.142, 0.054)], DARK);
      // Schräge Tasche und Träger
      b.line([s * 0.075, 0.03, -0.165], [s * 0.125, 0.027, -0.11], DARK);
      band(b, [[s * 0.06, 0.028, -0.2], [s * 0.085, 0.035, -0.26], [s * 0.03, 0.03, -0.3], [-s * 0.03, 0.036, -0.27]], 0.026, 0.004, accent, [1, 0, 0.3]);
    }
    // Bund mit Knopf, Schlitz und Warnzeichen
    loft(b, [cut(-0.215, 0, 0.256, 0.058), cut(-0.18, 0, 0.264, 0.062)], DARK);
    b.cyl(0.009, 0.006, COLORS.steel, [0, 0.032, -0.197], [90, 0, 0]).line([0.004, 0.033, -0.178], [0.004, 0.034, -0.07], DARK).line([0.004, 0.034, -0.07], [-0.004, 0.034, -0.05], DARK);
    b.box(0.034, 0.003, 0.034, COLORS.yellow, [-0.085, 0.034, -0.135]).box(0.02, 0.004, 0.006, DARK, [-0.085, 0.035, -0.135], [0, 35, 0]);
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
      // Taster des Trittbretts (rot und grün) an der rechten Wand darunter, der Gurt des Rollladens hängt daneben
      b.box(0.012, 1.42, 0.07, COLORS.alu, [0.776, 1.86, 1.15]).box(0.012, 0.15, 0.055, PANEL, [0.764, 1.42, 1.15]).box(0.003, 0.008, 0.035, COLORS.white, [0.757, 1.482, 1.15]);
      for (const [y, color] of [[1.45, RED], [1.395, 0x2aa35a]]) b.cyl(0.019, 0.006, COLORS.black, [0.756, y, 1.15], [0, -90, 0]).cyl(0.0145, 0.022, color, [0.746, y, 1.15], [0, -90, 0]);
      b.box(0.005, 0.95, 0.035, STRAP, [0.764, 2.05, 1.15]);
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

    // G4: Trennwand, Boden unter dem Auszug des Schaummitteltanks, Schläuche der Zumischanlage, Rahmen der Kanister
    'bay-lf-g4': mirrored((b) => {
      const [z0, z1] = [0.64, 1.2];
      block(b, [-1.555, -1.535], [1.15, 2.6], [z0, z1], COLORS.steel);
      block(b, [-2.01, -1.555], [1.975, 1.99], [z0, z1], COLORS.steel);
      // Füllanschluss mit Blindkupplung und Kette, zeigt nach vorn; Messinghahn dahinter
      b.cyl(0.026, 0.05, COLORS.steel, [-1.64, 1.885, 0.9], [0, 90, 0]).cyl(0.02, 0.1, COLORS.steel, [-1.64, 1.94, 0.86], [90, 0, 0]);
      b.cyl(0.03, 0.07, 0xb08a3c, [-1.63, 1.885, 0.95]);
      coupling(b, 0.044, [-1.63, 1.885, 1.0]);
      b.cyl(0.03, 0.012, 0xc9a24e, [-1.63, 1.885, 1.02]).cyl(0.011, 0.014, COLORS.steel, [-1.63, 1.885, 1.032]);
      ironChain(b, [[-1.6, 1.87, 1.03], [-1.585, 1.8, 1.03], [-1.61, 1.77, 1.03], [-1.63, 1.84, 1.035]]);
      // Dicker Schlauch vom Hahn mit Schelle nach links zur Wand, darunter hängt der dünne in einem Bogen durch; beide laufen an der linken Wand nach oben
      ribbedHose(b, [[-1.665, 1.89, 0.9], [-1.76, 1.885, 0.88], [-1.86, 1.86, 0.84], [-1.95, 1.875, 0.8], [-1.985, 1.93, 0.76], [-1.99, 1.975, 0.74]], 0.018);
      b.cyl(0.022, 0.016, COLORS.steel, [-1.682, 1.889, 0.897], [0, 90, 0]).box(0.014, 0.016, 0.014, COLORS.steel, [-1.682, 1.913, 0.897]);
      ribbedHose(b, [[-1.985, 1.86, 0.94], [-1.93, 1.835, 0.95], [-1.85, 1.77, 0.95], [-1.76, 1.725, 0.94], [-1.68, 1.75, 0.93], [-1.655, 1.83, 0.9], [-1.65, 1.89, 0.86]], 0.0115);
      b.cyl(0.018, 0.02, DARK, [-1.99, 1.86, 0.92], [0, 90, 0]).box(0.012, 0.05, 0.03, DARK, [-1.99, 1.9, 0.78]);
      for (const x of [-1.98, -1.59]) b.box(0.012, 0.02, 0.52, DARK, [x, 1.165, 0.92]);
      b.box(0.4, 0.02, 0.012, DARK, [-1.785, 1.165, 1.18]);
    }),

    // Auszug des Schaummitteltanks: Boden mit niedrigem Rand, Blende mit Griffleiste
    'slide-lf-g4-tank': (b) => slide(b, 0.42, 0.055, 0.52, { side: 0.03 }),

    // G6: Schnellangriffshaspel mit Strahlrohr hinter dem Bügel, Zwischenboden, Fächer der Schläuche und Ablage darüber
    'bay-lf-g6': mirrored((b) => {
      const [z0, z1] = [0.58, 1.2];
      block(b, [-3.29, -2.41], [1.985, 2.0], [z0, z1], COLORS.steel);
      block(b, [-3.29, -2.41], [1.97, 2.02], [z1 - 0.012, z1], COLORS.alu);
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
      part(b, [-2.575, 2.0, 1.1], [0, 0, 0], (g) => openBox(g, 0.145, 0.11, 0.15));
      b.box(0.17, 0.012, 0.2, DARK, [-2.455, 2.006, 0.88]).box(0.008, 0.2, 0.2, DARK, [-2.54, 2.1, 0.88]).box(0.05, 0.03, 0.02, COLORS.steel, [-2.515, 2.2, 0.9]);
      // Klemme der Handkurbel an der rechten Wand
      b.box(0.012, 0.03, 0.05, COLORS.black, [-2.1, 1.585, 1.11]).box(0.012, 0.045, 0.14, COLORS.steel, [-2.094, 1.5, 0.93]);
      }),

    // Auszugswand der beiden Feuerlöscher
    'slide-lf-g6-extinguishers': (b) => wallSlide(b, 0.86, -0.11, [-0.12, 0.12]),
    // Auszugswand mit Geräten auf beiden Seiten: links die Halter der Hohlstrahlrohre und Schachthaken, rechts der Blechkasten
    'slide-lf-g6-wall'(b) {
      const x = -0.015;
      wallSlide(b, 1.42, x, [-0.14, 0.14]);
      const left = (w, h, d, y, z, off) => b.box(w, h, d, SHEET, [x - off, y, z]);
      left(0.05, 0.18, 0.07, 0.31, 0.01, 0.032);
      left(0.006, 0.22, 0.12, 0.32, 0.01, 0.06);
      for (const [y, z] of [[1.24, 0.13], [0.94, -0.13], [0.64, 0.13]]) { left(0.075, 0.01, 0.05, y - 0.05, z, 0.04); left(0.01, 0.13, 0.05, y - 0.11, z, 0.012); }
      b.box(0.13, 0.15, 0.008, SHEET, [x + 0.075, 0.1, 0.06]).box(0.13, 0.15, 0.008, SHEET, [x + 0.075, 0.1, -0.24]).box(0.008, 0.15, 0.3, SHEET, [x + 0.143, 0.1, -0.09]);
    },

    // Klappfach: Boden aus Riffelblech, Rückwand und roter Drucktaster auf seinem Kasten
    'bay-lf-flap-right': mirrored((b) => {
      flapFloor(b, -1, 2.9);
      b.box(0.13, 0.13, 0.003, 0x6d747b, [-2.38, 0.87, 0.753]);
      part(b, [-2.755, 0.672, 1.16], [0, 0, -22], (g) => g.box(0.15, 0.008, 0.11, COLORS.steel, [0, 0, 0]).box(0.075, 0.032, 0.075, COLORS.black, [0, 0.02, 0]).box(0.077, 0.032, 0.077, COLORS.crate, [0, 0.052, 0]).cyl(0.034, 0.012, COLORS.white, [0, 0.073, 0], [-90, 0, 0]).cyl(0.04, 0.02, RED, [0, 0.088, 0], [-90, 0, 0]).cyl(0.04, 0.02, RED, [0, 0.108, 0], [-90, 0, 0], { front: 0.018 }));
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

    // Schnittschutzhosen der beiden Sägekisten; im Vorschaubild von vorn
    'saw-trousers-lf-green': (b, preview = false) => part(b, [0, 0, 0], preview ? [66, 0, 0] : [0, 0, 0], (g) => sawTrousers(g, 0x2e6b3a, 0x3f8549, ORANGE)),
    'saw-trousers-lf-black': (b, preview = false) => part(b, [0, 0, 0], preview ? [66, 0, 0] : [0, 0, 0], (g) => sawTrousers(g, 0x39424c, 0x566270, ORANGE)),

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

    // Schaummitteltank: heller Kunststoffbehälter mit Schweißnaht, oben der silberne Schraubdeckel; Ursprung unten in der Mitte
    'foam-tank'(b, preview = false) {
      part(b, [0, 0, 0], preview ? [16, -28, 0] : [0, 0, 0], (g) => {
        const [w, h, d] = [0.38, 0.42, 0.44];
        const cut = (y, k) => rounded([[-w / 2 * k, -d / 2 * k], [w / 2 * k, -d / 2 * k], [w / 2 * k, d / 2 * k], [-w / 2 * k, d / 2 * k]], 0.012).map(([x, z]) => [x, y, z]);
        loft(g, [cut(0, 1), cut(h - 0.012, 1), cut(h - 0.011, 1.025), cut(h, 1.025)], 0xcfccc0);
        g.line([-w / 2 + 0.004, 0.02, d / 2 + 0.001], [w / 2 - 0.004, 0.02, d / 2 + 0.001]);
        // Einfüllstutzen mit Kupplung und Deckel
        g.cyl(0.048, 0.04, 0xe3e1d8, [0.01, h + 0.02, 0.02], [90, 0, 0]).cyl(0.075, 0.028, COLORS.steel, [0.01, h + 0.05, 0.02], [90, 0, 0]).cyl(0.075, 0.022, COLORS.alu, [0.01, h + 0.078, 0.02], [90, 0, 0]).cyl(0.056, 0.05, COLORS.steel, [0.01, h + 0.112, 0.02], [90, 0, 0]);
        for (const s of [-1, 1]) g.box(0.03, 0.05, 0.02, COLORS.steel, [0.01 + s * 0.072, h + 0.065, 0.02]);
        // Aufkleber und Füllstand
        g.box(0.085, 0.035, 0.002, COLORS.yellow, [-0.12, h - 0.045, d / 2 + 0.002]).box(0.085, 0.016, 0.002, COLORS.white, [-0.12, h - 0.071, d / 2 + 0.002]);
        for (let i = 0; i < 6; i++) g.line([w / 2 - 0.03, 0.08 + i * 0.045, d / 2 + 0.001], [w / 2 - (i % 2 ? 0.045 : 0.055), 0.08 + i * 0.045, d / 2 + 0.001], COLORS.grey);
      });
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
      // Wanne mit Saugschlauch, C-Schlauch und Kugelabsperrhahn
      loft(b, [[0.4, 0.3, 0.24], [0.66, 0.4, 0.34], [0.665, 0.43, 0.37], [0.68, 0.43, 0.37]].map(([y, w, d]) => rounded([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], 0.04).map(([x, z]) => [x, y, z - 0.03])), 0x39434d);
      for (let i = 0; i < 3; i++) b.ring(0.15 - i * 0.004, 0.021, 0x8f989f, [i * 0.006, 0.67 + i * 0.028, -0.03], [90, 0, 0]);
      part(b, [-0.05, 0.75, -0.06], [-38, 0, 0], (g) => hoseRoll(g, 0.095, 0.05, NEON, 0.036));
      part(b, [0.1, 0.735, 0.03], [0, 35, 18], (g) => {
        g.cyl(0.026, 0.09, COLORS.steel, [0, 0, 0]);
        coupling(g, 0.036, [0, 0, 0.05]);
        coupling(g, 0.036, [0, 0, -0.05], [0, 180, 0]);
        g.box(0.012, 0.014, 0.1, COLORS.grey, [0, 0.04, 0.03]);
      });
    },

    // ---------- G6 ----------

    // Fünf Seilschlauchhalter, liegen übereinander; im Vorschaubild einer
    'rope-hose-holders-5'(b, preview = false) {
      if (preview) { hoseRope(b, 0); return; }
      const rope = b.empty();
      hoseRope(rope, 0);
      for (let i = 0; i < 5; i++) b.merge(rope, [(i % 2 - 0.5) * 0.02, i * 0.022, (i % 3 - 1) * 0.02], [-90, 0, i % 2 ? 180 : 0]);
    },

    // Vier Rollschläuche hochkant nebeneinander, abwechselnd hell und gelb; im Vorschaubild einer
    'hose-rolls-4'(b, preview = false) {
      if (preview) hoseRoll(b, 0.18, 0.1, HOSE, 0.062);
      else [HOSE, NEON, HOSE, NEON].forEach((color, i) => slotHose(b, (i - 1.5) * 0.122, color));
    },

    // Schaumaufsatz für das Hohlstrahlrohr: rotes Rohr mit schwarzem Kopf, Luftschlitzen und gerändeltem Ring mit Rastbolzen oben
    'foam-attachment'(b) {
      b.cyl(0.05, 0.075, DARK, [0, -0.09, 0], [90, 0, 0], { front: 0.045 }).cyl(0.048, 0.1, RED, [0, -0.005, 0], [90, 0, 0]).box(0.045, 0.045, 0.004, COLORS.white, [0, -0.005, 0.047]);
      b.cyl(0.052, 0.014, DARK, [0, 0.05, 0], [90, 0, 0]).cyl(0.044, 0.03, RED, [0, 0.07, 0], [90, 0, 0]).cyl(0.054, 0.012, DARK, [0, 0.09, 0], [90, 0, 0]);
      for (let i = 0; i < 6; i++) b.box(0.016, 0.036, 0.01, DARK, [Math.sin(i * 1.047 + 0.5) * 0.05, 0.07, Math.cos(i * 1.047 + 0.5) * 0.05], [0, i * 60 + 28.6, 0]);
      // Gerändelter Ring, innen offen
      b.cyl(0.064, 0.032, DARK, [0, 0.112, 0], [-90, 0, 0], { seg: 40 }).ring(0.057, 0.006, COLORS.grey, [0, 0.128, 0], [90, 0, 0]).cyl(0.049, 0.003, COLORS.black, [0, 0.129, 0], [-90, 0, 0]).cyl(0.036, 0.003, RED, [0, 0.131, 0], [-90, 0, 0]);
      for (let i = 0; i < 36; i++) { const a = i * 10 * DEG; b.line([Math.sin(a) * 0.0645, 0.099, Math.cos(a) * 0.0645], [Math.sin(a + 0.06) * 0.0645, 0.125, Math.cos(a + 0.06) * 0.0645], COLORS.grey); }
      b.cyl(0.006, 0.03, DARK, [0.045, 0.142, 0.03], [90, 0, 0]).cyl(0.009, 0.009, 0xb08a3c, [0.045, 0.16, 0.03], [90, 0, 0]);
    },

    // Hydroschild C: rotes Rohr mit C-Kupplung oben, kantiger Griff und halbrunde Prallplatte unten
    'hydro-shield'(b) {
      b.cyl(0.025, 0.25, RED, [0, 0.0, 0], [90, 0, 0]).cyl(0.027, 0.03, COLORS.grey, [0, 0.11, 0], [90, 0, 0]);
      coupling(b, 0.046, [0, 0.145, 0], [-90, 0, 0]);
      plate(b, [[0.022, 0.075], [0.058, 0.035], [0.058, -0.075], [0.022, -0.105], [0.022, -0.088], [0.046, -0.067], [0.046, 0.028], [0.022, 0.054]], 0.016, RED);
      const half = Array.from({ length: 17 }, (_, i) => [Math.cos(i / 16 * Math.PI) * 0.085, Math.sin(i / 16 * Math.PI) * 0.1]);
      plate(b, [...half, [-0.085, -0.03], [0.085, -0.03]], 0.008, RED, [0, -0.128, 0], [90, 0, 0]);
      b.box(0.05, 0.02, 0.004, 0xb01f18, [0, -0.122, 0.035], [90, 0, 0]);
      for (const [x, y] of [[0.012, 0.05], [-0.01, -0.03], [0.008, -0.08]]) b.box(0.012, 0.018, 0.003, COLORS.grey, [x, y, 0.0245]);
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

    // Handkurbel der Schnellangriffshaspel wie in ihrer Halterung: Vierkantarm waagerecht, rechts der weiße Drehgriff nach oben, links das Rohr nach unten
    'hand-crank'(b) {
      b.box(0.24, 0.028, 0.014, COLORS.steel, [0, 0, 0]).box(0.07, 0.016, 0.002, COLORS.white, [0.03, 0, 0.008]);
      b.cyl(0.0175, 0.125, 0xf1eee4, [0.1, 0.085, 0], [90, 0, 0]).cyl(0.0205, 0.012, 0xf1eee4, [0.1, 0.022, 0], [90, 0, 0]).cyl(0.0205, 0.012, 0xf1eee4, [0.1, 0.148, 0], [90, 0, 0]).cyl(0.008, 0.012, COLORS.grey, [0.1, 0.16, 0], [90, 0, 0]);
      b.cyl(0.0135, 0.15, COLORS.steel, [-0.112, -0.075, 0], [90, 0, 0]).cyl(0.0145, 0.004, COLORS.grey, [-0.112, -0.1, 0], [90, 0, 0]).cyl(0.009, 0.003, COLORS.black, [-0.112, -0.151, 0], [90, 0, 0]);
    }
  });
})();
