/**
 * Geräte und Bauform für die Gerätefächer der Hubarbeitsbühne 33/1 für die 3D-Ansicht der Fahrzeugkunde.
 * Aufbau und Regeln: siehe Kopf von js/vehicle-models-rc4.js.
 */
(function() {
  const { COLORS, DEG, plate, chequer, cloth, rounded, loft, band, ropeBag, flashLight, airBottle } = window.Vehicle3D.kit;
  const RED = 0xd8281f;
  const DARK = 0x2b323b;
  const IRON = 0x3a3536; // geschmiedeter dunkler Stahl
  const ORANGE = 0xff6a1c;
  const HOSE = 0xece6d6;
  const NEON = 0xdbe52c; // gelbe Schläuche
  const PURPLE = 0xa8328f; // Kennzeichnung der Kupplungen
  const ROPE = 0xf0e8d2;
  const ROPE_DARK = 0xc9bd9c;
  const CANVAS = 0xaab09b; // Tuch der Krankentrage
  const BLUE = 0x2f86d6; // Handräder der Atemluftflaschen
  const STRAP = 0x2456c8; // blaue Haltegurte
  const SHEET = 0xe4e8ec; // hell lackiertes Blech
  const FILM = 0xdfe8ee; // Folie
  const WOOD = 0xa9683a;

  // ---------- Bausteine ----------

  // Storz-Kupplung mit zwei Knaggen, Öffnung nach +z; band färbt den Ring dahinter
  function coupling(b, r, p, turn = [0, 0, 0], band = COLORS.grey) {
    const part = b.empty();
    part.cyl(r, 0.026, COLORS.steel, [0, 0, 0]).cyl(r * 0.84, 0.04, band, [0, 0, -0.028]).cyl(r * 0.66, 0.006, COLORS.black, [0, 0, 0.014]).ring(r * 0.72, r * 0.09, COLORS.alu, [0, 0, 0.015]);
    for (const s of [-1, 1]) part.box(r * 0.55, r * 0.26, 0.022, COLORS.steel, [0, s * r * 0.86, 0.02]);
    b.merge(part, p, turn);
  }

  // Handrad mit fünf Speichen und gewelltem Rand in der Ebene z
  function handwheel(b, z) {
    const rim = Array.from({ length: 20 }, (_, i) => {
      const a = i * 18 * DEG;
      const r = 0.045 + Math.cos(5 * a) * 0.006;
      return [Math.cos(a) * r, Math.sin(a) * r, z];
    });
    b.tube(rim, 0.0065, COLORS.steel, true).cyl(0.014, 0.018, COLORS.grey, [0, 0, z + 0.002]);
    for (let i = 0; i < 5; i++) b.box(0.036, 0.01, 0.007, COLORS.steel, [Math.cos(i * 72 * DEG) * 0.027, Math.sin(i * 72 * DEG) * 0.027, z], [0, 0, i * 72]);
  }

  // Ventil entlang +z: heller Hals, schwarze Mutter und Handrad
  function wheelValve(b, p, turn) {
    const part = b.empty();
    part.cyl(0.036, 0.018, COLORS.steel, [0, 0, 0.012]).cyl(0.026, 0.05, COLORS.steel, [0, 0, 0.04], undefined, { front: 0.018 }).cyl(0.019, 0.026, DARK, [0, 0, 0.076], undefined, { seg: 6 }).cyl(0.007, 0.03, COLORS.grey, [0, 0, 0.1]);
    handwheel(part, 0.114);
    b.merge(part, p, turn);
  }

  // Kugelhahn entlang +z: kegelförmige Nabe mit Schlitzschraube, runder Hebel mit Kugel am Ende, um swing gedreht
  function leverValve(b, p, turn, swing) {
    const part = b.empty();
    part.cyl(0.036, 0.05, RED, [0, 0, 0]).cyl(0.031, 0.012, COLORS.steel, [0, 0, 0.03]).cyl(0.031, 0.03, COLORS.steel, [0, 0, 0.05], undefined, { front: 0.019 }).cyl(0.012, 0.006, COLORS.grey, [0, 0, 0.066], undefined, { seg: 18 }).box(0.02, 0.003, 0.002, COLORS.black, [0, 0, 0.07], [0, 0, 40]);
    const lever = b.empty();
    lever.cyl(0.0115, 0.125, COLORS.steel, [0.078, 0, 0], [0, 90, 0], { front: 0.008, seg: 16 }).add(new b.T.SphereGeometry(0.0155, 18, 12), COLORS.steel, [0.15, 0, 0], undefined, false);
    part.merge(lever, [0, 0, 0.05], [0, -9, swing]);
    b.merge(part, p, turn);
  }

  // Verteiler: roter Körper, vorn der B-Eingang, hinten B-Abgang mit Übergangsstück auf C und zwei C-Abgänge
  function manifold(b, levers) {
    b.add(new b.T.SphereGeometry(0.075, 24, 16).scale(1, 0.72, 1), RED, [0, 0, 0], undefined, false);
    b.cyl(0.056, 0.1, RED, [0, 0, 0.06]);
    coupling(b, 0.068, [0, 0, 0.135]);
    for (const a of [-55, 0, 55]) {
      const arm = b.empty();
      const middle = a === 0;
      const reach = middle ? 0.15 : 0.13;
      arm.cyl(middle ? 0.05 : 0.044, reach, RED, [0, 0, reach / 2]);
      coupling(arm, middle ? 0.066 : 0.052, [0, 0, reach + 0.03]);
      if (middle) arm.cyl(0.056, 0.03, COLORS.steel, [0, 0, reach + 0.055], undefined, { front: 0.046 }); // Übergangsstück B-C
      if (middle) coupling(arm, 0.05, [0, 0, reach + 0.085]);
      if (levers) {
        // Flansch mit vier Schrauben vor der Kupplung
        const size = middle ? 0.108 : 0.092;
        arm.box(size, size * 0.92, 0.014, RED, [0, 0, reach - 0.012]).box(size, size * 0.92, 0.01, RED, [0, 0, reach + 0.003]);
        for (const x of [-1, 1]) for (const y of [-1, 1]) arm.cyl(0.005, 0.006, COLORS.grey, [x * size * 0.41, y * size * 0.37, reach + 0.01], undefined, { seg: 6 });
        leverValve(arm, [0, 0.045, reach * 0.55], [-90, 0, 0], a === 0 ? -72 : a > 0 ? -58 : -118);
      }
      else wheelValve(arm, [0, 0.025, reach * 0.55], [-62, 0, 0]);
      b.merge(arm, [0, 0, 0], [0, 180 - a, 0]);
    }
    if (levers) {
      // Aufgeschraubter Deckel in der Mitte, Rippe und Füße
      b.box(0.082, 0.03, 0.082, RED, [0, 0.045, 0.045]).box(0.092, 0.01, 0.092, RED, [0, 0.064, 0.045]).cyl(0.02, 0.002, 0xb01f18, [0, 0.07, 0.045], [90, 0, 0]);
      for (const x of [-1, 1]) for (const z of [-1, 1]) b.cyl(0.0055, 0.008, COLORS.grey, [x * 0.037, 0.072, 0.045 + z * 0.037], [90, 0, 0], { seg: 6 });
      b.cyl(0.066, 0.03, RED, [0, 0, 0.09]);
      for (const x of [-0.03, 0.03]) b.box(0.014, 0.04, 0.024, RED, [x, -0.062, 0.075]);
      b.box(0.014, 0.04, 0.024, RED, [0, -0.06, -0.07]);
      return;
    }
    // Tragegriff auf dem Körper
    b.cyl(0.009, 0.07, COLORS.steel, [0, 0.07, 0.02], [90, 0, 0]).cyl(0.01, 0.12, COLORS.steel, [0, 0.105, 0.02], [0, 90, 0]);
    b.box(0.05, 0.003, 0.03, COLORS.white, [0, 0.052, 0.035], [18, 0, 0]);
  }

  // Zeichnet ein Gerät um angle Grad nach vorn gekippt
  function tilted(b, draw, angle) {
    const part = b.empty();
    draw(part);
    b.merge(part, [0, 0, 0], [angle, 0, 0]);
  }

  // Aufgerollter Schlauch, Achse nach +z; die Kupplung liegt links oben an der Rolle
  function hoseRoll(b, r, w, color, couplingRadius, x = 0) {
    const edge = color === NEON ? 0x9aa516 : 0xc3bba6;
    b.cyl(r, w, color, [x, 0, 0], undefined, { seg: 36 }).cyl(0.026, w + 0.004, COLORS.grey, [x, 0, 0]);
    for (const s of [-1, 1]) for (let q = 0.045; q < r - 0.006; q += 0.02) b.ring(q, 0.003, edge, [x, 0, s * w / 2]);
    // Ende des Schlauchs läuft oben über die Rolle zur Kupplung
    const [px, py] = [x - r * 0.98, r * 0.62];
    b.box(r * 0.95, 0.012, w * 0.92, color, [x - r * 0.38, r * 0.97, 0], [0, 0, 8]);
    b.box(0.06, w * 0.5, w * 0.8, color, [px + 0.035, py + 0.03, 0], [0, 0, 20]);
    coupling(b, couplingRadius, [px - 0.03, py + 0.01, 0], [0, -90, 0], PURPLE);
  }

  // Feste Kiste aus Riffelblech mit schwarzem Klappgriff, Inhaltsschild und Nummer; Ursprung unten in der Mitte, dividers sind Trennbleche
  function crate(b, w, h, d, number, dividers = []) {
    b.box(w, 0.01, d, COLORS.steel, [0, 0.005, 0]);
    for (const s of [-1, 1]) b.box(0.008, h, d, COLORS.alu, [s * (w / 2 - 0.004), h / 2, 0]).box(w, h, 0.008, COLORS.alu, [0, h / 2, s * (d / 2 - 0.004)]);
    chequer(b, w, h, (u, v) => [u - w / 2, v, d / 2 + 0.001], 0.048);
    for (const s of [-1, 1]) chequer(b, d, h, (u, v) => [s * (w / 2 + 0.001), v, u - d / 2], 0.08);
    for (const z of dividers) b.box(w - 0.02, h * 0.8, 0.006, COLORS.steel, [0, h * 0.4, z]);
    // Griffmulde mit Bügel und Schrauben
    const [y, z] = [h - 0.075, d / 2];
    b.box(0.15, 0.1, 0.008, DARK, [0, y, z + 0.004]).box(0.11, 0.062, 0.004, 0x12161b, [0, y, z + 0.009]).box(0.106, 0.026, 0.014, DARK, [0, y + 0.006, z + 0.014]);
    for (const p of [-0.064, 0, 0.064]) for (const q of [-0.042, 0.042]) b.cyl(0.0045, 0.004, COLORS.steel, [p, y + q, z + 0.009], undefined, { seg: 8 });
    // Inhaltsschild, nur angedeutet, daneben die Nummer
    b.box(0.13, 0.055, 0.004, COLORS.white, [-0.01, y - 0.09, z + 0.004]);
    for (let i = 0; i < 4; i++) b.line([-0.065, y - 0.075 - i * 0.01, z + 0.007], [-0.02 - (i % 2) * 0.012, y - 0.075 - i * 0.01, z + 0.007], COLORS.grey);
    b.box(0.036, 0.042, 0.004, COLORS.white, [0.085, y - 0.08, z + 0.004]).decal(0.036, 0.042, (g, cw, ch) => {
      g.fillStyle = '#1B2430';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = `800 ${ch * 0.85}px sans-serif`;
      g.fillText(number, cw / 2, ch * 0.54);
    }, [0.085, y - 0.08, z + 0.0068]);
  }

  // Rote Tasche mit gerolltem Verschluss und schwarzem Schultergurt, liegt entlang z
  function rollBag(b, x, turn) {
    const part = b.empty();
    const oval = (w, h, z) => rounded([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], h * 0.45).map(([p, q]) => [p, q, z]);
    loft(part, [oval(0.17, 0.12, -0.17), oval(0.21, 0.17, -0.14), oval(0.215, 0.175, 0.06), oval(0.2, 0.1, 0.14), oval(0.2, 0.05, 0.17)], RED);
    part.cyl(0.026, 0.2, COLORS.darkRed, [0, 0, 0.18], [0, 90, 0]).box(0.04, 0.03, 0.02, DARK, [0, 0.0, 0.21]);
    part.tube([[-0.08, 0.05, -0.15], [-0.085, 0.1, -0.06], [-0.02, 0.115, 0.02], [0.06, 0.1, 0.08], [0.09, 0.02, 0.15]], 0.013, DARK);
    for (const z of [-0.1, 0.04]) part.box(0.222, 0.182, 0.018, DARK, [0, 0, z]);
    part.box(0.06, 0.04, 0.003, COLORS.white, [0.03, 0.0885, -0.03], [-90, 0, 0]);
    b.merge(part, [x, 0, 0], [0, turn, 0]);
  }

  // Höhensicherungsgerät: rotes Gehäuse, oben die Öse, unten Gurtband und großer Karabiner mit blauer Sicherung
  function fallArrester(b, x) {
    const body = rounded([[-0.05, 0.1], [0.05, 0.1], [0.07, 0.07], [0.075, 0], [0.05, -0.05], [-0.05, -0.05], [-0.075, 0], [-0.07, 0.07]], 0.02);
    plate(b, body, 0.075, RED, [x, 0.07, 0]);
    b.ring(0.022, 0.008, COLORS.steel, [x, 0.195, 0]).box(0.03, 0.03, 0.02, COLORS.steel, [x, 0.17, 0]);
    b.cyl(0.048, 0.004, COLORS.grey, [x, 0.092, 0.039]).cyl(0.012, 0.004, COLORS.white, [x, 0.068, 0.042]);
    for (let i = 0; i < 3; i++) b.line([x - 0.028, 0.12 - i * 0.012, 0.0415], [x + 0.028, 0.12 - i * 0.012, 0.0415]);
    b.box(0.03, 0.11, 0.01, COLORS.grey, [x, -0.035, 0]).box(0.034, 0.045, 0.014, 0x7fb6cc, [x, -0.065, 0]);
    b.ring(0.018, 0.005, COLORS.steel, [x, -0.105, 0]);
    b.tube([[x - 0.012, -0.125, 0], [x - 0.02, -0.18, 0], [x - 0.03, -0.25, 0], [x - 0.01, -0.285, 0], [x + 0.025, -0.27, 0], [x + 0.032, -0.23, 0], [x + 0.012, -0.17, 0], [x + 0.008, -0.125, 0]], 0.007, COLORS.steel, true);
    b.box(0.012, 0.05, 0.016, 0x2b62c4, [x + 0.018, -0.185, 0], [0, 0, 20]);
  }

  // Seilschlauchhalter: gebundenes Seil mit Schlaufe und Holzknebel
  function hoseRope(b, y) {
    const points = [[-0.17, 0.05, 0], [-0.13, 0.11, 0.006], [0, 0.13, 0], [0.13, 0.1, 0.006], [0.17, 0, 0], [0.12, -0.1, 0.006], [0, -0.12, 0], [-0.09, -0.09, 0.006], [-0.1, -0.02, 0.012], [-0.03, 0.04, 0.012], [0.05, 0.03, 0.014]];
    b.tube(points.map(([p, q, r]) => [p, q, r + y]), 0.009, ROPE);
    for (let i = 0; i < points.length - 1; i++) b.line([points[i][0], points[i][1], y + 0.012 + points[i][2]], [points[i][0] + 0.006, points[i][1] - 0.006, y + 0.012 + points[i][2]], ROPE_DARK);
    b.cyl(0.014, 0.12, WOOD, [0.06, 0.03, y + 0.014], [90, 20, 0]);
    b.ring(0.026, 0.008, ROPE, [-0.185, 0.03, y], [0, 0, 0]);
  }

  // Schlauchhalter: helles Gurtband mit dreieckigem Haken aus Stahl und dunklem Ende
  function hoseStrap(b, x) {
    plate(b, [[-0.018, -0.22], [0.018, -0.22], [0.02, 0.1], [-0.02, 0.1]], 0.006, ROPE, [x, 0, 0]);
    plate(b, [[-0.018, -0.3], [0.018, -0.3], [0.018, -0.22], [-0.018, -0.22]], 0.007, DARK, [x, 0, 0]);
    for (let i = 0; i < 5; i++) b.line([x - 0.017, 0.06 - i * 0.055, 0.0035], [x + 0.017, 0.05 - i * 0.055, 0.0035], ROPE_DARK);
    b.tube([[x - 0.05, 0.16, 0], [x + 0.05, 0.16, 0], [x + 0.055, 0.145, 0], [x + 0.025, 0.09, 0], [x - 0.025, 0.09, 0], [x - 0.055, 0.145, 0]], 0.006, COLORS.steel, true);
    b.box(0.045, 0.032, 0.006, COLORS.steel, [x, 0.118, 0.004]);
  }

  window.Vehicle3D.addModels({
    // ---------- Einbauten ----------

    // Gerätefach G1: Wände aus Blech, Zwischenboden für die oberen Kisten, unten links der Kasten der Krankentrage.
    // Ursprung unten in der Mitte, vorn ist der Rollladen
    'bay-hab-g1'(b) {
      const [w, h, d] = [1.58, 1.1, 1.1];
      b.box(w, 0.016, d, DARK, [0, 0.008, 0]).box(w, h, 0.012, COLORS.alu, [0, h / 2, -d / 2 + 0.006]);
      for (const s of [-1, 1]) {
        b.box(0.01, h, d, COLORS.alu, [s * (w / 2 - 0.005), h / 2, 0]).box(0.035, h, 0.035, COLORS.alu, [s * (w / 2 - 0.028), h / 2, -0.32]);
        for (const y of [0.42, 0.5]) b.box(0.02, 0.012, 0.8, COLORS.white, [s * (w / 2 - 0.02), y, 0.05]); // Lichtleisten
      }
      // Zwischenboden mit Profil vorn und Haltern des Unterflurhydrantenschlüssels
      b.box(1.5, 0.012, 1.0, COLORS.steel, [0.0, 0.55, 0.02]).box(1.44, 0.045, 0.03, COLORS.alu, [0.0, 0.535, 0.525]).line([-0.72, 0.535, 0.541], [0.72, 0.535, 0.541], COLORS.aluDark);
      for (const x of [-0.06, 0.12]) b.box(0.03, 0.07, 0.02, COLORS.alu, [x, 0.485, 0.47]);
      b.cyl(0.036, 0.78, COLORS.white, [0.06, 0.455, -0.06], undefined, { open: true });
      // Boden der unteren Kisten
      b.box(1.02, 0.024, 0.03, COLORS.alu, [0.2, 0.022, 0.525]);
      // Schwarzer Kasten der Krankentrage, vorn offen, mit Spanngurt
      const [x0, x1, y1] = [-0.72, -0.45, 0.27];
      for (const x of [x0, x1]) b.box(0.006, y1 - 0.02, 1.0, DARK, [x, (y1 + 0.02) / 2, 0.02]);
      b.box(x1 - x0, 0.006, 1.0, DARK, [(x0 + x1) / 2, 0.022, 0.02]).box(x1 - x0 + 0.02, 0.006, 1.0, COLORS.steel, [(x0 + x1) / 2, y1, 0.02]).box(x1 - x0, y1 - 0.02, 0.006, DARK, [(x0 + x1) / 2, (y1 + 0.02) / 2, -0.48]);
      b.tube([[x0 + 0.02, 0.24, 0.53], [x0 + 0.1, 0.16, 0.545], [x1 - 0.04, 0.05, 0.53]], 0.005, COLORS.black);
      for (const [x, y] of [[x0 + 0.03, 0.235], [x1 - 0.05, 0.06]]) b.cyl(0.011, 0.03, COLORS.steel, [x, y, 0.535], [0, 90, 40]);
      // Halter der Kupplungsschlüssel aus drei Aluprofilen
      for (const x of [-0.425, -0.387, -0.347, -0.309]) b.box(0.006, 0.12, 0.5, COLORS.alu, [x, 0.08, 0.27]);
    },

    // Kisten 1 bis 5 aus Riffelblech
    'crate-hab-1': (b) => crate(b, 0.36, 0.25, 0.86, 1),
    'crate-hab-2': (b) => crate(b, 0.51, 0.25, 0.86, 2),
    'crate-hab-3': (b) => crate(b, 0.51, 0.25, 0.86, 3),
    'crate-hab-4': (b) => crate(b, 0.5, 0.25, 0.86, 4),
    'crate-hab-5': (b) => crate(b, 0.5, 0.25, 0.86, 5, [0.21, -0.02]),

    // ---------- Kiste 1 bis 3 ----------

    // Elektrische Kettensäge: helles Gehäuse mit orangem Deckel, Schwert in oranger Hülle, Kabel am Griff
    'electric-chainsaw'(b) {
      const side = (points, depth, color, z = 0) => plate(b, rounded(points, 0.03), depth, color, [0, 0, z]);
      side([[-0.17, -0.07], [0.04, -0.075], [0.06, 0.02], [0.02, 0.075], [-0.12, 0.085], [-0.18, 0.02]], 0.13, 0xf1f3f0);
      side([[-0.12, -0.065], [0.05, -0.07], [0.065, 0.02], [0.03, 0.055], [-0.1, 0.05]], 0.03, ORANGE, 0.075);
      // Hinterer Griff als offener Bügel mit Schalter
      b.tube([[-0.15, 0.045, 0], [-0.24, 0.03, 0], [-0.35, -0.03, 0], [-0.37, -0.07, 0], [-0.33, -0.09, 0], [-0.14, -0.06, 0]], 0.022, 0xf1f3f0);
      b.tube([[-0.2, 0.045, 0], [-0.27, 0.022, 0], [-0.34, -0.02, 0]], 0.0245, DARK).box(0.05, 0.02, 0.018, ORANGE, [-0.23, 0.008, 0], [0, 0, 22]);
      // Vorderer Bügelgriff und Handschutz
      b.tube([[-0.05, -0.05, -0.08], [-0.05, 0.08, -0.085], [-0.045, 0.14, -0.04], [-0.045, 0.145, 0.05], [-0.05, 0.05, 0.085]], 0.014, DARK);
      plate(b, rounded([[-0.075, 0], [0.075, 0], [0.085, 0.1], [-0.085, 0.1]], 0.025), 0.012, DARK, [0.035, 0.08, 0], [0, 90, -12]);
      b.cyl(0.022, 0.03, DARK, [-0.09, 0.09, 0.02], [90, 0, 0]).cyl(0.008, 0.02, RED, [-0.14, 0.07, 0.045], [90, 0, 0]);
      side([[0.03, -0.055], [0.33, -0.05], [0.38, -0.01], [0.33, 0.035], [0.03, 0.03]], 0.026, ORANGE, 0.035);
      b.line([0.07, -0.01, 0.0495], [0.32, -0.01, 0.0495], COLORS.darkRed);
      // Kurzes Kabel mit Stecker
      b.tube([[-0.36, -0.06, 0], [-0.41, -0.09, 0.02], [-0.38, -0.13, 0.06], [-0.28, -0.12, 0.09], [-0.2, -0.11, 0.1]], 0.007, DARK).cyl(0.018, 0.05, DARK, [-0.17, -0.11, 0.1], [0, 90, 0]);
    },

    // Zubehör der Säge: Flasche Kettenöl, Karton mit Ersatzkette, orange Tasche mit Schlüssel
    'electric-chainsaw-content'(target) {
      const b = target.empty();
      const slab = (w, d, y) => rounded([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], 0.02).map(([x, z]) => [x - 0.24, y, z]);
      loft(b, [slab(0.11, 0.07, -0.1), slab(0.115, 0.075, -0.09), slab(0.115, 0.075, 0.05), slab(0.05, 0.045, 0.09)], COLORS.grey);
      b.cyl(0.027, 0.035, DARK, [-0.24, 0.105, 0], [90, 0, 0]).box(0.085, 0.09, 0.003, COLORS.white, [-0.24, -0.02, 0.038]).box(0.085, 0.022, 0.004, ORANGE, [-0.24, 0.015, 0.038]);
      b.box(0.12, 0.13, 0.045, 0xe6dcc3, [-0.07, -0.035, 0]).box(0.12, 0.03, 0.047, ORANGE, [-0.07, 0.015, 0]);
      for (let i = 0; i < 6; i++) b.cyl(0.006, 0.003, COLORS.grey, [-0.115 + i * 0.018, -0.045, 0.0235], undefined, { seg: 8 });
      plate(b, rounded([[-0.12, -0.1], [0.12, -0.1], [0.12, 0.08], [-0.12, 0.08]], 0.04), 0.014, ORANGE, [0.16, 0, 0]);
      b.box(0.02, 0.19, 0.017, DARK, [0.18, -0.01, 0]).box(0.24, 0.008, 0.016, DARK, [0.16, -0.094, 0]);
      b.cyl(0.006, 0.14, COLORS.steel, [0.1, 0, 0.014], [90, 0, 0]).cyl(0.013, 0.07, COLORS.steel, [0.1, -0.07, 0.016], [0, 90, 0]);
      target.merge(b, [0.02, -0.3, 0]); // unter der Säge
    },

    // Zwei rote Taschen mit Höhensicherungsgeräten; im Vorschaubild ein Gerät
    'fall-arresters-2'(b, preview = false) {
      if (preview) { fallArrester(b, 0); return; }
      rollBag(b, -0.115, 4);
      rollBag(b, 0.115, -5);
    },
    'fall-arresters-content'(b) {
      const part = b.empty();
      for (const x of [-0.12, 0.12]) fallArrester(part, x);
      b.merge(part, [0, -0.36, 0.05]); // unter den Taschen
    },

    // ---------- Kiste 4 ----------

    // Verteiler B-CBC mit Handrädern oder Kugelhähnen; im Vorschaubild nach vorn gekippt
    'manifold-wheels': (b, preview = false) => tilted(b, (g) => manifold(g, false), preview ? 40 : 0),
    'manifold-levers': (b, preview = false) => tilted(b, (g) => manifold(g, true), preview ? 40 : 0),

    // Rückflussverhinderer: Metallrohr mit B-Kupplung an beiden Enden, gerändeltem Ring, Pfeil und schwarzem Entlüftungsknopf
    'check-valve'(b) {
      b.cyl(0.05, 0.13, COLORS.steel, [0, 0, 0], [90, 0, 0]).cyl(0.057, 0.045, COLORS.grey, [0, 0.03, 0], [90, 0, 0]);
      for (let i = 0; i < 28; i++) b.line([Math.cos(i / 28 * 6.283) * 0.0575, 0.01, Math.sin(i / 28 * 6.283) * 0.0575], [Math.cos(i / 28 * 6.283) * 0.0575, 0.05, Math.sin(i / 28 * 6.283) * 0.0575], COLORS.aluDark);
      coupling(b, 0.068, [0, 0.1, 0], [-90, 0, 0]);
      coupling(b, 0.068, [0, -0.1, 0], [90, 0, 0]);
      b.cyl(0.017, 0.03, DARK, [0.03, 0.03, 0.06], [0, 26, 0]);
      plate(b, [[-0.004, -0.03], [0.004, -0.03], [0.004, 0.0], [0.011, 0.0], [0, 0.016], [-0.011, 0.0], [-0.004, 0.0]], 0.004, DARK, [-0.012, -0.022, 0.051]);
    },

    // Hohlstrahlrohr C: schwarzer Strahlkopf, Bügelgriff zum Öffnen, Pistolengriff und C-Kupplung hinten
    'hollow-nozzle-c'(b) {
      const g = b.empty();
      g.cyl(0.03, 0.12, COLORS.grey, [0, 0, 0]).cyl(0.045, 0.05, DARK, [0, 0, 0.09]).cyl(0.052, 0.03, DARK, [0, 0, 0.125]).cyl(0.034, 0.006, COLORS.steel, [0, 0, 0.141]).cyl(0.047, 0.014, RED, [0, 0, 0.06]);
      for (let i = 0; i < 12; i++) g.box(0.012, 0.012, 0.03, DARK, [Math.cos(i * 30 * DEG) * 0.05, Math.sin(i * 30 * DEG) * 0.05, 0.125], [0, 0, i * 30]);
      coupling(g, 0.05, [0, 0, -0.09], [0, 180, 0]);
      plate(g, rounded([[-0.018, 0], [0.02, 0], [0.004, -0.12], [-0.034, -0.115]], 0.012), 0.032, DARK, [0, -0.02, -0.015], [0, 90, 0]);
      g.tube([[-0.04, 0, 0.01], [-0.042, 0.06, -0.01], [-0.03, 0.09, -0.03], [0.03, 0.09, -0.03], [0.042, 0.06, -0.01], [0.04, 0, 0.01]], 0.01, DARK);
      b.merge(g, [0, 0, 0], [0, 90, 0]);
    },

    // Mehrzweckleine im orangen Beutel, das helle Seil hängt heraus; liegt entlang z
    'utility-rope'(b) {
      const oval = (r, y, z) => Array.from({ length: 14 }, (_, i) => [Math.cos(i / 14 * 6.283) * r, y + Math.sin(i / 14 * 6.283) * r * 0.9, z]);
      loft(b, [oval(0.05, 0, -0.19), oval(0.075, 0.004, -0.16), oval(0.08, 0, 0.02), oval(0.07, -0.004, 0.13), oval(0.03, 0, 0.18), oval(0.045, 0.004, 0.21)], ORANGE);
      b.ring(0.034, 0.007, ROPE, [0, 0, 0.18]).tube([[0.0, 0.034, 0.18], [0.03, 0.075, 0.12], [0.02, 0.09, 0.02], [-0.02, 0.09, -0.08], [-0.05, 0.05, -0.15], [-0.075, -0.01, -0.13]], 0.008, ROPE);
      for (const [x, z] of [[-0.03, -0.1], [0.035, -0.04], [-0.02, 0.07]]) b.line([x, 0.071, z], [x + 0.03, 0.066, z + 0.05], 0xc24a0c);
    },

    // ---------- Kiste 5 ----------

    // Feuerlöschdecke: weißer Stoff in durchsichtiger Folie mit grauem Etikett
    'fire-blanket'(b) {
      cloth(b, [0.38, 0.05, 0.26], COLORS.white, [0, -0.02, 0]);
      cloth(b, [0.37, 0.045, 0.25], COLORS.foil, [0, 0.018, 0]);
      plate(b, [[-0.13, -0.07], [0.06, -0.085], [0.08, 0.05], [-0.08, 0.085], [-0.15, 0.03]], 0.004, COLORS.grey, [0.01, 0.044, 0.01], [-90, 0, 0]);
      b.box(0.08, 0.004, 0.05, 0xf0492a, [-0.02, 0.048, 0.02], [0, 14, 0]);
      for (const [x, z] of [[-0.16, -0.08], [0.12, -0.09], [0.13, 0.08], [-0.15, 0.1]]) b.line([x, 0.043, z], [x + 0.05, 0.043, z + 0.02], FILM);
    },

    // Drei Seilschlauchhalter; im Vorschaubild einer
    'hose-ropes-3'(b, preview = false) {
      for (const z of preview ? [0] : [-0.026, 0, 0.026]) hoseRope(b, z);
    },

    // Zwei Schlauchhalter aus Gurtband; im Vorschaubild einer
    'hose-straps-2'(b, preview = false) {
      for (const x of preview ? [0] : [-0.065, 0.065]) hoseStrap(b, x);
    },

    'hose-b-20': (b) => hoseRoll(b, 0.15, 0.1, HOSE, 0.062),

    // Zwei C-Schläuche, einer hell und einer gelb, hintereinander
    'hoses-c-20'(b) {
      const roll = (color) => { const g = b.empty(); hoseRoll(g, 0.135, 0.065, color, 0.048); return g; };
      b.merge(roll(HOSE), [0.01, 0, 0.115]).merge(roll(NEON), [-0.01, 0, -0.115]);
    },

    // Kurzer C-Schlauch mit handgeschriebener Länge
    'hose-c-5'(b) {
      hoseRoll(b, 0.09, 0.07, HOSE, 0.046);
      const label = b.empty();
      label.decal(0.08, 0.05, (g, w, h) => {
        g.fillStyle = '#3B444F';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.font = `700 ${h * 0.8}px "Comic Sans MS", cursive, sans-serif`;
        g.fillText('5 m', w / 2, h * 0.55, w);
      }, [0, 0.0075, 0], [-90, 0, 0]);
      b.merge(label, [-0.034, 0.0873, 0], [0, 0, 8]);
    },

    // Gelbes Schlauchstück von etwa 2 m für den Korb, zusammengelegt, mit Kupplung
    'hose-c-basket'(b) {
      for (const [y, x] of [[-0.036, 0], [-0.012, 0.008], [0.012, -0.004], [0.036, 0]]) b.box(0.17, 0.02, 0.062, NEON, [x, y, 0]);
      for (const [x, y] of [[-0.085, 0.024], [0.09, 0], [-0.085, -0.024]]) b.cyl(0.022, 0.062, NEON, [x, y, 0]);
      b.cyl(0.03, 0.05, DARK, [0.11, 0.03, 0], [0, 90, 0]);
      coupling(b, 0.046, [0.155, 0.03, 0], [0, 90, 0], PURPLE);
      coupling(b, 0.046, [-0.12, -0.03, 0], [0, -90, 0], PURPLE);
    },

    // ---------- Lose Geräte ----------

    // Standrohr B: Rohr mit Fuß für den Unterflurhydranten, oben zwei B-Abgänge mit Handrädern
    'standpipe-b'(b) {
      b.cyl(0.036, 0.68, COLORS.steel, [0, -0.12, 0], [90, 0, 0]).cyl(0.05, 0.03, COLORS.grey, [0, -0.4, 0], [90, 0, 0]).cyl(0.058, 0.035, COLORS.steel, [0, -0.46, 0], [90, 0, 0]);
      for (const s of [-1, 1]) b.box(0.022, 0.04, 0.03, COLORS.steel, [s * 0.056, -0.45, 0]);
      // Haltering mit zwei Griffen
      b.cyl(0.055, 0.03, COLORS.steel, [0, 0.2, 0], [90, 0, 0]).cyl(0.045, 0.05, RED, [0, 0.24, 0], [90, 0, 0]);
      for (const s of [-1, 1]) {
        b.cyl(0.011, 0.13, COLORS.steel, [s * 0.1, 0.2, 0], [0, 90, 0]);
        const arm = b.empty();
        arm.cyl(0.046, 0.15, RED, [0, 0, 0.07]);
        wheelValve(arm, [0, 0, 0.145], [0, 0, 0]);
        b.merge(arm, [0, 0.25, 0], [-90, s * 32, 0]);
        coupling(b, 0.064, [s * 0.15, 0.33, 0], [0, s * 90, 0]);
        b.cyl(0.044, 0.08, RED, [s * 0.09, 0.33, 0], [0, 90, 0]);
      }
    },

    // Zusammengeklappte Krankentrage: Holme, Tuch dazwischen, schwarze Gurte und Füße; liegt entlang x
    'stretcher-folded'(b) {
      const edge = 0x7f8671; // Falten und Nähte im Tuch
      // Vier Holme, zu zweit nebeneinander; das Tuch ist um sie herumgewickelt
      for (const [y, z, shift] of [[0.028, 0.03, 0.006], [0.028, -0.03, -0.008], [-0.032, 0.03, -0.004], [-0.032, -0.03, 0.01]]) {
        b.cyl(0.0155, 0.95, COLORS.steel, [shift, y, z], [0, 90, 0], { seg: 18 });
        for (const s of [-1, 1]) {
          b.cyl(0.019, 0.012, COLORS.steel, [shift + s * 0.474, y, z], [0, 90, 0], { seg: 18 }).cyl(0.0235, 0.36, CANVAS, [shift + s * 0.268, y, z], [0, 90, 0], { seg: 18 });
          b.line([shift + s * 0.1, y + 0.0165, z + (z > 0 ? 0.0175 : -0.0175)], [shift + s * 0.44, y + 0.0165, z + (z > 0 ? 0.0175 : -0.0175)], edge);
          // Messingfarbene Nieten halten das Tuch an den Holmen
          for (const x of [0.4, 0.31]) b.cyl(0.0055, 0.004, 0xd0a23a, [shift + s * x, y + (y > 0 ? 0.023 : 0), z + (y > 0 ? 0 : Math.sign(z) * 0.023)], y > 0 ? [-90, 0, 0] : z > 0 ? undefined : [0, 180, 0], { seg: 12 });
        }
      }
      // Zusammengelegtes Tuch zwischen den Holmen und die Lage, die in der Mitte außen herumliegt
      cloth(b, [0.84, 0.085, 0.052], 0x979d88, [0, 0, 0]);
      cloth(b, [0.8, 0.034, 0.075], CANVAS, [0.01, 0.046, 0.002]);
      cloth(b, [0.38, 0.118, 0.118], CANVAS, [-0.015, 0.0, 0]);
      for (const [x, y, w] of [[-0.17, 0.018, 0.11], [-0.03, -0.022, 0.13], [0.05, 0.028, 0.1]]) b.line([x, y, 0.0605], [x + w, y + 0.012, 0.0605], edge);
      for (const [x, w] of [[-0.36, 0.13], [0.2, 0.16]]) b.line([x, 0.064, 0.012], [x + w, 0.063, -0.008], edge);
      // Zwei schwarze Gurte mit Klemmschnalle, die Enden hängen lose herab
      for (const x of [-0.14, 0.11]) {
        const loop = [[0, 0.065, 0.045], [0, 0.045, 0.063], [0, -0.045, 0.063], [0, -0.065, 0.045], [0, -0.065, -0.045], [0, -0.045, -0.063], [0, 0.045, -0.063], [0, 0.065, -0.045], [0, 0.065, 0.045]].map(([, y, z]) => [x, y, z]);
        for (let i = 1; i < loop.length; i++) {
          const [p, q] = [loop[i - 1], loop[i]];
          b.box(0.042, 0.005, Math.hypot(q[1] - p[1], q[2] - p[2]) + 0.004, DARK, [x, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], [Math.atan2(p[1] - q[1], q[2] - p[2]) / DEG, 0, 0]);
        }
        b.box(0.05, 0.034, 0.006, COLORS.steel, [x, 0.012, 0.068]).box(0.036, 0.008, 0.008, COLORS.grey, [x, 0.02, 0.071]).box(0.036, 0.007, 0.008, COLORS.black, [x, 0.004, 0.071]);
        band(b, [[x, 0.0, 0.072], [x + 0.004, -0.04, 0.078], [x + 0.014, -0.085, 0.072], [x + 0.01, -0.1, 0.076]], 0.03, 0.004, COLORS.black);
      }
      // Eingeklappte Füße: schwarze Bügel unter den Holmen
      for (const x of [-0.34, 0.33]) for (const z of [-0.03, 0.03]) {
        for (const s of [-1, 1]) b.box(0.008, 0.044, 0.026, DARK, [x + s * 0.024, -0.071, z]);
        b.box(0.056, 0.008, 0.026, DARK, [x, -0.093, z]).box(0.056, 0.008, 0.03, COLORS.steel, [x, -0.055, z]);
      }
    },

    // Zwei Kupplungsschlüssel: Hakenbogen und schwarzer Griff; im Vorschaubild einer
    'coupling-wrenches-2'(b, preview = false) {
      const arc = (r, from, to, n) => Array.from({ length: n }, (_, i) => { const a = (from + (to - from) * i / (n - 1)) * DEG; return [-0.1 + Math.cos(a) * r, -0.035 + Math.sin(a) * r]; });
      for (const z of preview ? [0] : [-0.038, 0.038]) {
        plate(b, [...arc(0.078, 10, 172, 14), [-0.188, -0.045], [-0.165, -0.05], ...arc(0.052, 168, 30, 12), [-0.045, -0.035], [-0.02, -0.03], [0.2, -0.03], [0.2, 0.002], [0.02, 0.002]], 0.01, COLORS.steel, [0, 0, z]);
        for (const [x, y] of [[-0.158, -0.02], [-0.1, 0.012]]) b.box(0.016, 0.016, 0.01, COLORS.steel, [x, y, z], [0, 0, 30]);
        plate(b, rounded([[0.06, -0.034], [0.215, -0.034], [0.215, 0.006], [0.06, 0.006]], 0.008), 0.018, DARK, [0, 0, z]);
      }
    },

    // Schlüssel für Unterflurhydranten: Quergriff mit flach geschmiedeter, schräg abgebogener Spitze zum Anheben des Deckels, langer Schaft, unten Vierkanthülse
    'underground-hydrant-key'(target, preview = false) {
      const b = target.empty();
      const r = 0.0115;
      b.cyl(r, 0.305, IRON, [0.0275, 0.42, 0], [0, 90, 0], { seg: 20 }).cyl(r + 0.0006, 0.004, IRON, [0.18, 0.42, 0], [0, 90, 0], { seg: 20 });
      // Abgebogenes Ende, das zu einer flachen Schneide ausläuft
      const cut = (x, y, w, h) => Array.from({ length: 14 }, (_, i) => [x + Math.sin(i / 14 * 6.283) * h * 0.62, y + Math.sin(i / 14 * 6.283) * h * 0.78, Math.cos(i / 14 * 6.283) * w]);
      b.add(new b.T.SphereGeometry(r, 18, 12), IRON, [-0.125, 0.42, 0], undefined, false);
      loft(b, [cut(-0.125, 0.42, r, r), cut(-0.147, 0.402, 0.012, 0.0095), cut(-0.168, 0.384, 0.013, 0.005), cut(-0.182, 0.371, 0.011, 0.0012)], IRON);
      // Schaft mit Schweißnaht am Quergriff, unten Absatz und Hülse mit Vierkant
      b.cyl(0.0105, 0.79, IRON, [0, 0.02, 0], [90, 0, 0], { seg: 20 }).ring(0.0115, 0.0035, IRON, [0, 0.407, 0], [90, 0, 0]).cyl(0.015, 0.014, IRON, [0, -0.37, 0], [90, 0, 0], { seg: 20 });
      const square = (s, y) => rounded([[-s, -s], [s, -s], [s, s], [-s, s]], 0.004).map(([x, z]) => [x, y, z]);
      loft(b, [square(0.0165, -0.375), square(0.019, -0.385), square(0.0225, -0.452)], IRON);
      b.box(0.028, 0.002, 0.028, 0x0d1014, [0, -0.4525, 0]).line([-0.0165, -0.392, 0.0205], [-0.019, -0.446, 0.0232], COLORS.grey);
      target.merge(b, [0, 0, 0], preview ? [-24, 0, -38] : [0, 0, 0]);
    },

    // ---------- Gerätefach G2 ----------

    // Bauform des G2: links das Gestell der Kiste 6 mit zwei Wannen darunter, rechts Kästen der Reserveflaschen, Ladehalter und Haken
    'bay-hab-g2'(b) {
      const [w, h, d] = [1.58, 1.1, 1.1];
      b.box(w, 0.016, d, DARK, [0, 0.008, 0]).box(w, h, 0.012, COLORS.alu, [0, h / 2, -d / 2 + 0.006]);
      for (const s of [-1, 1]) {
        b.box(0.01, h, d, COLORS.alu, [s * (w / 2 - 0.005), h / 2, 0]).box(0.035, h, 0.035, COLORS.alu, [s * (w / 2 - 0.028), h / 2, -0.32]);
        for (const y of [0.42, 0.5]) b.box(0.02, 0.012, 0.8, COLORS.white, [s * (w / 2 - 0.02), y, 0.05]); // Lichtleisten
      }
      // Gestell aus Aluprofilen, darauf fährt Kiste 6
      for (const z of [0.44, -0.46]) {
        for (const x of [-0.655, -0.165]) b.box(0.035, 0.5, 0.035, COLORS.alu, [x, 0.266, z]).line([x, 0.03, z + 0.0185], [x, 0.5, z + 0.0185], COLORS.aluDark);
        b.box(0.53, 0.05, 0.035, COLORS.alu, [-0.41, 0.525, z]).line([-0.67, 0.525, z + 0.0185], [-0.15, 0.525, z + 0.0185], COLORS.aluDark);
      }
      for (const x of [-0.655, -0.165]) b.box(0.03, 0.03, 0.9, COLORS.alu, [x, 0.535, 0]);
      // Zwei Wannen aus Riffelblech, die rechte mit weißem Boden und Halteblechen
      for (const [x0, x1, floor] of [[-0.64, -0.47, COLORS.steel], [-0.46, -0.18, COLORS.white]]) {
        b.box(x1 - x0, 0.012, 1.02, floor, [(x0 + x1) / 2, 0.024, 0.02]).box(x1 - x0, 0.055, 0.006, COLORS.alu, [(x0 + x1) / 2, 0.048, 0.53]);
        chequer(b, x1 - x0, 0.055, (u, v) => [x0 + u, 0.022 + v, 0.534], 0.04);
        for (const x of [x0, x1]) plate(b, [[-0.51, 0], [0.49, 0], [0.49, 0.26], [0.1, 0.26], [-0.51, 0.06]], 0.005, COLORS.alu, [x, 0.02, 0.02], [0, 90, 0]);
      }
      plate(b, rounded([[-0.03, 0], [0.03, 0], [0.03, 0.15], [-0.03, 0.15]], 0.02), 0.006, COLORS.alu, [-0.425, 0.03, 0.16]).box(0.05, 0.05, 0.008, RED, [-0.425, 0.165, 0.16]);
      b.box(0.085, 0.09, 0.006, COLORS.alu, [-0.225, 0.13, 0.02], [-20, 0, 0]);
      // Halter des Bolzenschneiders an der linken Wand
      for (const y of [0.2, 0.56]) b.box(0.05, 0.03, 0.05, COLORS.steel, [-0.755, y, 0.42]);
      // Schienen des Auszugs
      for (const x of [-0.12, 0.26]) b.box(0.03, 0.02, 1.04, COLORS.grey, [x, 0.026, 0]);
      // Zwei offene Blechkästen übereinander für die Reserveflaschen
      for (const y of [0.14, 0.385]) {
        for (const s of [-1, 1]) b.box(0.006, 0.225, 0.5, 0x6d757e, [0.505 + s * 0.12, y + 0.11, -0.27]);
        b.box(0.24, 0.006, 0.5, 0x6d757e, [0.505, y, -0.27]);
        for (const s of [-1, 1]) b.box(0.03, 0.03, 0.46, COLORS.black, [0.505 + s * 0.055, y + 0.016, -0.27], [0, 0, s * 25]);
        b.cyl(0.011, 0.24, COLORS.black, [0.505, y + 0.215, -0.06], [0, 90, 0]);
      }
      // Rote Ladehalter der Warnblitzleuchten
      for (const x of [0.42, 0.6]) {
        b.box(0.12, 0.03, 0.14, RED, [x, 0.032, 0.37]).box(0.12, 0.075, 0.012, RED, [x, 0.055, 0.435]).box(0.05, 0.02, 0.004, COLORS.black, [x, 0.06, 0.443]);
        for (const s of [-1, 1]) b.box(0.01, 0.1, 0.14, RED, [x + s * 0.057, 0.066, 0.37]);
      }
      // Haken des Ausgießers und Blechwinkel an der rechten Wand
      b.box(0.03, 0.02, 0.11, COLORS.steel, [0.765, 0.5, 0.36]).box(0.07, 0.07, 0.2, COLORS.steel, [0.745, 0.07, 0.4]);
    },

    'crate-hab-6': (b) => crate(b, 0.48, 0.25, 0.86, 6),

    // Auszug der Atemschutzgeräte: helles Blech, vorn und hinten ein Halteblech mit Rohrbügel, dazu die blauen Gurte
    'slide-hab'(b) {
      b.box(0.42, 0.02, 1.02, SHEET, [0, 0.05, 0]).box(0.42, 0.045, 0.012, SHEET, [0, 0.042, 0.51]);
      for (const s of [-1, 1]) b.box(0.012, 0.04, 1.02, SHEET, [s * 0.21, 0.06, 0]);
      b.cyl(0.013, 0.2, COLORS.steel, [0, 0.04, 0.535], [0, 90, 0]).box(0.05, 0.03, 0.03, COLORS.steel, [0.13, 0.04, 0.525]);
      for (const s of [-1, 1]) {
        const z = s * 0.45;
        b.tube([[-0.19, 0.06, z], [-0.19, 0.5, z], [-0.185, 0.66, z], [-0.14, 0.715, z], [0.14, 0.715, z], [0.185, 0.66, z], [0.19, 0.5, z], [0.19, 0.06, z]], 0.014, SHEET);
        for (const [y, t] of [[0.17, 0.2], [0.43, 0.2]]) {
          b.box(0.3, t, 0.008, SHEET, [0, y, z]);
          for (const x of [-0.11, 0, 0.11]) for (const q of [-0.05, 0.05]) b.cyl(0.0065, 0.007, COLORS.grey, [x, y + q, z + s * 0.006], s < 0 ? [0, 180, 0] : undefined, { seg: 10 });
        }
        for (const x of [-0.17, 0.17]) for (const y of [0.17, 0.43]) b.box(0.05, 0.03, 0.01, SHEET, [x, y, z]);
        // Blauer Gurt um das Gerät
        const [near, far] = [s * 0.44, s * 0.045];
        for (const x of [-0.186, 0.186]) b.box(0.005, 0.05, Math.abs(near - far), STRAP, [x, 0.37, (near + far) / 2]);
        b.box(0.372, 0.05, 0.005, STRAP, [0, 0.37, far]).box(0.05, 0.056, 0.012, COLORS.black, [0.05, 0.37, far]);
      }
    },

    // Große Reißverschlusstasche aus rotem Nylon mit den Fluchthauben, weich und schlaff, breite Tragegurte
    'escape-hood-bag-large'(b) {
      cloth(b, [0.46, 0.2, 0.34], RED, [0, 0, 0]);
      cloth(b, [0.36, 0.1, 0.27], RED, [0.01, 0.08, 0.005], { r: [0, 6, 0] });
      band(b, [[0.0, 0.03, -0.172], [0.012, 0.115, -0.11], [0, 0.132, 0], [0.014, 0.115, 0.11], [0, 0.03, 0.172]], 0.012, 0.004, COLORS.darkRed);
      for (const s of [-1, 1]) {
        band(b, [[s * 0.1, -0.07, 0.168], [s * 0.105, 0.03, 0.174], [s * 0.1, 0.13, 0.11], [s * 0.06, 0.172, 0.02], [s * 0.095, 0.132, -0.1], [s * 0.105, 0.02, -0.172], [s * 0.1, -0.07, -0.166]], 0.036, 0.005, 0xf0453a);
        b.line([s * 0.17, 0.07, 0.1], [s * 0.2, 0.02, 0.14], COLORS.darkRed).line([s * 0.15, 0.09, -0.05], [s * 0.2, 0.05, -0.02], COLORS.darkRed);
      }
      // Schultergurt mit schwarzer Schnalle, hängt vorn herab
      band(b, [[0.22, 0.02, 0.02], [0.226, 0.07, 0.09], [0.19, 0.05, 0.165], [0.17, -0.05, 0.182], [0.13, -0.09, 0.182]], 0.034, 0.005, 0xf0453a, [0, 1, 1]);
      b.box(0.045, 0.045, 0.01, COLORS.black, [0.187, 0.02, 0.18], [0, 20, 20]);
    },

    // Lange rote Tasche aus festem Tuch mit Fluchthauben, liegt entlang z, Klappe mit Naht oben
    'escape-hood-bag-long'(b) {
      const cut = (w, h, y, z) => rounded([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2 - 0.01, h * 0.28], [w * 0.2, h / 2], [-w * 0.2, h / 2], [-w / 2 + 0.01, h * 0.28]], 0.035).map(([x, q]) => [x, y + q, z]);
      loft(b, [cut(0.12, 0.13, -0.03, -0.31), cut(0.155, 0.2, 0, -0.285), cut(0.165, 0.225, 0.006, -0.08), cut(0.16, 0.215, 0, 0.12), cut(0.15, 0.19, -0.008, 0.26), cut(0.12, 0.12, -0.03, 0.3)], RED);
      // Naht der Klappe, umgeschlagene Ecke und Falten
      for (const x of [-0.028, 0.028]) b.line([x, 0.12, -0.2], [x, 0.109, 0.15], COLORS.darkRed);
      plate(b, [[-0.2, 0.02], [0.2, 0.03], [0.22, -0.045], [-0.12, -0.06]], 0.006, 0xc2241c, [0.085, 0.01, 0.0], [0, 90, 0]);
      for (const [y, z] of [[0.04, -0.2], [-0.04, 0.06], [0.03, 0.17]]) for (const s of [-1, 1]) b.line([s * 0.083, y, z], [s * 0.084, y - 0.03, z + 0.07], COLORS.darkRed);
      band(b, [[0, 0.115, -0.24], [0, 0.155, -0.14], [0, 0.155, 0.02], [0, 0.115, 0.12]], 0.03, 0.005, 0xf0453a);
    },

    // Drei Feuerwehrleinen im Leinenbeutel nebeneinander; im Vorschaubild eine
    'rescue-ropes-row-3'(b, preview = false) {
      for (const x of preview ? [0] : [-0.152, 0, 0.152]) ropeBag(b, x, 0);
    },

    // Gurtset der Krankentragenhalterung: orange Tasche mit schwarzer Einfassung, oben schauen drei gerollte Spanngurte heraus
    'stretcher-strap-set'(b) {
      const half = [[-0.105, -0.17], [0.115, -0.155], [0.1, 0.09], [-0.09, 0.09]];
      plate(b, rounded([[-0.085, 0.05], [0.095, 0.05], [0.055, 0.2], [-0.05, 0.2]], 0.012), 0.008, 0xf0600f, [0, 0, -0.02]);
      loft(b, [[1, -0.024], [1, 0.014], [0.86, 0.034]].map(([k, z]) => half.map(([x, y]) => [x * k, y * k, z])), ORANGE);
      for (let i = 0; i < 4; i++) {
        const [p, q] = [half[i], half[(i + 1) % 4]];
        b.box(Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.01, 0.014, 0.044, DARK, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, -0.004], [0, 0, Math.atan2(q[1] - p[1], q[0] - p[0]) / DEG]);
      }
      b.box(0.2, 0.024, 0.006, DARK, [0.004, 0.022, 0.034]).box(0.11, 0.05, 0.002, 0xe2560c, [0.0, -0.06, 0.0345]);
      // Gerollte Gurte mit Klemmschloss
      for (const [x, y, turn] of [[-0.035, 0.105, 4], [-0.038, 0.155, -4], [0.052, 0.145, 80]]) {
        const roll = b.empty();
        for (const k of [1, 0.72]) roll.tube(Array.from({ length: 12 }, (_, i) => [Math.cos(i * 30 * DEG) * 0.045 * k, Math.sin(i * 30 * DEG) * 0.021 * k, 0]), 0.0075, k === 1 ? ORANGE : 0xd9520c, true);
        roll.box(0.05, 0.014, 0.022, DARK, [0, 0, 0]).box(0.022, 0.016, 0.03, COLORS.steel, [0.045, 0.012, 0.002], [0, 0, 20]);
        b.merge(roll, [x, y, 0.004], [0, 0, turn]);
      }
    },

    // Zwei Atemschutzgeräte im Auszug: über Kopf, Rücken nach außen, Flaschenventil oben; im Vorschaubild ein stehendes Gerät
    'breathing-apparatus-racked-2'(b, preview = false) {
      if (preview) b.model('breathing-apparatus', [0, 0, 0]);
      else for (const s of [-1, 1]) b.model('breathing-apparatus', [0, 0, s * 0.235], [0, s > 0 ? 180 : 0, 180]);
    },

    // Zwei Warnblitzleuchten, stehen aufrecht in ihren Ladehaltern; im Vorschaubild eine
    'warning-lights-upright-2'(b, preview = false) {
      const lamp = b.empty();
      flashLight(lamp, 0);
      for (const x of preview ? [0] : [-0.09, 0.09]) b.merge(lamp, [x, 0, 0], [-90, 0, 72]);
    },

    // Zwei Reserveflaschen übereinander, liegen entlang z: dunkelblauer Überzug, Ventil mit blauem Handrad vorn; im Vorschaubild eine
    'spare-bottles-2'(b, preview = false) {
      for (const y of preview ? [0] : [-0.1225, 0.1225]) {
        airBottle(b, 0.082, 0.51, [0, y, 0.235], [-90, 0, 0]);
        b.box(0.022, 0.003, 0.3, COLORS.white, [0, y + 0.0825, -0.03]);
        b.cyl(0.018, 0.05, COLORS.steel, [0, y, 0.24]).cyl(0.013, 0.045, COLORS.steel, [0.026, y, 0.245], [0, 90, 0]).cyl(0.03, 0.03, BLUE, [0, y, 0.275], undefined, { front: 0.026, seg: 8 }).cyl(0.012, 0.003, COLORS.red, [0, y, 0.2915]);
      }
    },

    // Ausgießer für den Kraftstoffkanister: schwarzer Kopf mit Klemmhebel, biegsames Rohr aus Metall, Messingspitze
    'canister-spout'(b) {
      b.box(0.075, 0.03, 0.05, DARK, [0, 0.165, 0]).box(0.03, 0.022, 0.044, DARK, [-0.045, 0.178, 0], [0, 0, 28]).box(0.05, 0.014, 0.04, DARK, [0.045, 0.186, 0], [0, 0, 18]).cyl(0.014, 0.052, COLORS.steel, [0.03, 0.172, 0]).cyl(0.02, 0.05, DARK, [0, 0.13, 0], [90, 0, 0]);
      const path = (t) => [Math.sin(t * 1.5) * 0.018, 0.11 - t * 0.2, 0];
      for (let i = 0; i <= 26; i++) b.ring(0.0145, 0.0046, i % 2 ? COLORS.steel : COLORS.alu, path(i / 26), [90, 0, 0]);
      b.cyl(0.0125, 0.06, 0xb08a45, [0.016, -0.115, 0], [90, 0, -8], { front: 0.0145 }).cyl(0.01, 0.002, COLORS.black, [0.012, -0.146, 0], [90, 0, -8]);
    }
  });
})();
