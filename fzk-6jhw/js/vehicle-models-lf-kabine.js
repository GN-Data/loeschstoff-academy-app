/**
 * Kabine des Löschfahrzeugs 41/1 (Fahrerhaus und Mannschaftskabine) mit ihren Geräten für die 3D-Ansicht der Fahrzeugkunde.
 * Maße der Kabine: x längs, vorn negativ, y ab Kabinenboden, z Fahrerseite positiv. Aufbau und Regeln: siehe Kopf von js/vehicle-models-rc4.js.
 */
(function() {
  const { COLORS, DEG, plate, chequer, rounded, loft, lettering, cloth, cabSeat, handset, digitalRadio, vest, ropeBag, redRopeBag, mask, woolBlanket, openSign, part, block } = window.Vehicle3D.kit;
  const DARK = 0x2b323b;
  const TRIM = 0x4a545f; // Verkleidung der Kabine
  const SEAT = 0x3b444f;
  const PAD = 0x323a44; // schwarzes Kunstleder
  const PAD_LIGHT = 0x46505c;
  const NEON = 0xdbe52c;
  const RAIL = 0xf0cf1f; // gelbe Haltestangen und Kanten
  const RED = 0xd62b20;
  const VEST_RED = 0xc62a2f;
  const BLUE = 0x2563c9;
  const LAMP = 0xf2c81e;
  const OVERALL = 0xf08a3c;
  const LEATHER = 0xdcdad3; // Arbeitshandschuhe
  const LEATHER_LIGHT = 0xded6c2; // Hülle der Faltsignale
  const SCREEN = 0x8fa3a8;

  // ---------- Kabine ----------

  // Vorderseite aus Riffelblech bei x, zeigt nach way
  function tread(b, x, way, [y0, y1], [z0, z1]) {
    chequer(b, z1 - z0, y1 - y0, (u, v) => [x + way * 0.002, y0 + v, z0 + u], 0.07);
  }

  // Netz an der Decke: vier Ecken oben, in der Mitte durchhängend
  function net(b, [x, y, z], w = 0.3, d = 0.22, drop = 0.15) {
    const at = (s, t) => [x + (s - 0.5) * d, y - drop * (1 - Math.abs(2 * s - 1) ** 2.5) * (1 - Math.abs(2 * t - 1) ** 2.5), z + (t - 0.5) * w];
    const steps = Array.from({ length: 9 }, (_, i) => i / 8);
    for (let i = 0; i < 7; i++) {
      b.tube(steps.map((t) => at(i / 6, t)), 0.0022, COLORS.black);
      b.tube(steps.map((s) => at(s, i / 6)), 0.0022, COLORS.black);
    }
    for (const s of [0, 1]) for (const t of [0, 1]) b.cyl(0.008, 0.02, COLORS.steel, at(s, t), [90, 0, 0], { seg: 10 });
  }

  // Armaturenbrett mit Lenkrad, Anzeigen, Schaltern und Tablet
  function drawDash(b) {
    b.box(0.32, 0.62, 2.2, TRIM, [-1.32, 0.32, 0]).box(0.36, 0.06, 2.22, DARK, [-1.31, 0.65, 0]).box(0.06, 0.17, 0.5, DARK, [-1.13, 0.74, 0.66]);
    for (const z of [0.56, 0.76]) b.cyl(0.06, 0.012, COLORS.black, [-1.097, 0.74, z], [0, 90, 0], { seg: 24 }).ring(0.06, 0.004, COLORS.steel, [-1.09, 0.74, z], [0, 90, 0]).box(0.004, 0.04, 0.004, RED, [-1.088, 0.755, z], [30, 0, 0]);
    // Schräges Schalterfeld in der Mitte
    part(b, [-1.12, 0.46, 0.16], [0, 90, 0], (g) => {
      g.box(0.56, 0.36, 0.06, DARK);
      for (let i = 0; i < 4; i++) g.cyl(0.024, 0.02, COLORS.black, [i * 0.11 - 0.2, 0.12, 0.036], undefined, { seg: 18 }).box(0.004, 0.02, 0.004, COLORS.white, [i * 0.11 - 0.2, 0.128, 0.047]);
      for (let i = 0; i < 10; i++) for (const y of [0.045, 0]) g.box(0.032, 0.038, 0.012, i === 2 && y ? RED : COLORS.black, [i * 0.05 - 0.225, y, 0.034]);
      g.box(0.3, 0.06, 0.012, COLORS.black, [-0.08, -0.1, 0.034]).box(0.12, 0.022, 0.004, 0xb9bf9a, [-0.08, -0.095, 0.042]);
    });
    b.box(0.012, 0.2, 0.7, DARK, [-1.154, 0.42, -0.68]).box(0.012, 0.022, 0.12, COLORS.black, [-1.146, 0.48, -0.68]);
    for (const z of [-0.2, -1.0, 1.0]) b.box(0.012, 0.1, 0.14, COLORS.black, [-1.152, 0.56, z]);
    // Tablet auf seinem Halter und Funkhörer
    b.tube([[-1.2, 0.68, -0.2], [-1.12, 0.8, -0.2]], 0.014, COLORS.black);
    part(b, [-1.08, 0.86, -0.2], [0, 90, 0], (g) => part(g, [0, 0, 0], [-25, 0, 0], (h) => h.box(0.32, 0.22, 0.02, COLORS.black).box(0.28, 0.18, 0.004, 0x54626e, [0, 0, 0.011]).sheen(0.2, 0.18, [0.02, 0, 0.014], [0, 0, 0])));
    handset(b, [-1.12, 0.66, -0.46], [0, 90, 0]);
    // Lenkrad auf seiner Säule
    b.tube([[-1.16, 0.5, 0.66], [-0.95, 0.78, 0.66]], 0.035, DARK);
    part(b, [-0.93, 0.8, 0.66], [-42, 90, 0], (g) => {
      g.ring(0.23, 0.017, COLORS.black).cyl(0.07, 0.035, DARK);
      for (const a of [90, 200, 340]) g.box(0.2, 0.04, 0.02, DARK, [Math.cos(a * DEG) * 0.13, Math.sin(a * DEG) * 0.13, 0], [0, 0, a]);
    });
  }

  // Lochwand hinter den Sitzen mit Querträger, Rohr und Ladegerät, zeigt nach vorn
  function drawPegboard(b) {
    const x = -0.12;
    const [z0, z1, y0, y1] = [-0.46, 0.5, 0.74, 1.12];
    b.box(0.012, y1 - y0, z1 - z0, COLORS.foil, [x, (y0 + y1) / 2, (z0 + z1) / 2]);
    for (let i = 0; i < 27; i++) for (let j = 0; j < 10; j++) b.box(0.002, 0.012, 0.012, TRIM, [x - 0.007, y0 + 0.03 + j * 0.036, z0 + 0.03 + i * 0.0348]);
    for (const z of [z0 + 0.012, z1 - 0.012]) for (const y of [y0 + 0.012, y1 - 0.012]) b.cyl(0.006, 0.005, COLORS.grey, [x - 0.008, y, z], [0, 90, 0], { seg: 10 });
    b.box(0.04, 0.09, 2.2, COLORS.alu, [x, 0.69, 0]).cyl(0.02, 2.2, COLORS.steel, [x, 1.17, 0]);
    for (const z of [-0.44, 0.02, 0.48]) b.cyl(0.027, 0.05, COLORS.steel, [x, 1.17, z]);
    // Halter der Anhaltestäbe, Ladehalter der Funkgeräte und fest verbautes Ladegerät
    b.box(0.03, 0.02, 0.16, COLORS.steel, [x - 0.02, 0.92, -0.37]);
    for (const z of [-0.2, -0.075, 0.235]) b.box(0.03, 0.09, 0.075, COLORS.black, [x - 0.02, 0.88, z]);
    b.box(0.035, 0.17, 0.11, COLORS.black, [x - 0.025, 0.98, 0.085]).box(0.004, 0.03, 0.06, COLORS.grey, [x - 0.044, 1.02, 0.085]).box(0.004, 0.012, 0.05, COLORS.white, [x - 0.044, 0.93, 0.085]);
    b.box(0.03, 0.05, 0.13, COLORS.black, [x - 0.02, 0.86, 0.4]);
  }

  // Beifahrersitz: Sitzfläche und Kopfstütze am Gestell, dazwischen steckt das Atemschutzgerät
  function drawMaskSeat(b, z) {
    b.box(0.48, 0.13, 0.5, SEAT, [-0.6, 0.42, z]).box(0.42, 0.014, 0.4, TRIM, [-0.62, 0.487, z]);
    for (const s of [-1, 1]) b.box(0.03, 0.9, 0.03, DARK, [-0.25, 0.86, z + s * 0.17]);
    b.box(0.025, 0.04, 0.37, DARK, [-0.25, 0.6, z]);
    headrest(b, [-0.3, 1.27, z], -1);
  }

  // Schwarze Kopfstütze mit eingeprägtem Kreis, unten schmaler; zeigt nach way
  function headrest(b, p, way) {
    part(b, p, [0, way * 90, 0], (g) => {
      plate(g, rounded([[-0.09, -0.13], [0.09, -0.13], [0.095, -0.04], [0.13, 0.02], [0.13, 0.15], [-0.13, 0.15], [-0.13, 0.02], [-0.095, -0.04]], 0.025), 0.07, PAD);
      g.ring(0.045, 0.003, PAD_LIGHT, [0, 0.05, 0.037]);
    });
  }

  // Offenes Ablagefach an der Decke über dem Beifahrersitz, Klappe nach oben geschwenkt; Öffnung zeigt nach hinten
  function drawCeilingBox(b) {
    const [x0, x1] = [-1.2, -0.98];
    const [y0, y1] = [1.38, 1.53];
    const [z0, z1] = [-0.95, -0.4];
    block(b, [x0, x1], [y0, y0 + 0.012], [z0, z1], TRIM);
    block(b, [x0, x0 + 0.012], [y0, y1], [z0, z1], TRIM);
    block(b, [x0, x1], [y1 - 0.012, y1], [z0, z1], TRIM);
    for (const z of [z0, z1]) block(b, [x0, x1], [y0, y1], [z - 0.006, z + 0.006], TRIM);
    block(b, [x1 - 0.012, x1], [y0, y0 + 0.035], [z0, z1], DARK);
    b.box(0.08, 0.012, z1 - z0, DARK, [x1 + 0.035, y1 + 0.012, (z0 + z1) / 2], [0, 0, 12]).box(0.02, 0.012, 0.08, COLORS.grey, [x1 + 0.065, y1 + 0.02, (z0 + z1) / 2], [0, 0, 12]);
  }

  // Fahrerhaus: Boden, Armaturenbrett, Sitze, Kiste der Westen und die Lochwand
  function drawFront(b) {
    b.box(1.54, 0.02, 2.26, DARK, [-0.74, -0.01, 0]);
    drawDash(b);
    cabSeat(b, -0.56, 0.68, -1, 0.5);
    b.box(0.4, 0.34, 0.42, DARK, [-0.56, 0.18, 0.68]).box(0.4, 0.34, 0.42, DARK, [-0.6, 0.18, -0.68]);
    drawMaskSeat(b, -0.68);
    drawPegboard(b);
    drawCeilingBox(b);
    // Absatz aus Riffelblech unter der Lochwand
    b.box(0.24, 0.13, 2.24, COLORS.alu, [-0.12, 0.065, 0]);
    tread(b, -0.24, -1, [0, 0.13], [-1.12, 1.12]);
    chequer(b, 2.24, 0.24, (u, v) => [-0.24 + v, 0.132, u - 1.12], 0.07);
    // Alukiste der Funktionswesten, oben offen, davor die graue Box
    const [x, z, w, d, h] = [-0.6, -0.16, 0.44, 0.44, 0.42];
    b.box(d, 0.012, w, COLORS.steel, [x, 0.28, z]);
    for (const s of [-1, 1]) {
      b.box(0.012, h, w, COLORS.alu, [x + s * d / 2, h / 2, z]).box(d, h, 0.012, COLORS.alu, [x, h / 2, z + s * w / 2]);
      b.box(0.022, 0.022, w + 0.03, COLORS.black, [x + s * d / 2, h, z]).box(d + 0.03, 0.022, 0.022, COLORS.black, [x, h, z + s * w / 2]);
      chequer(b, d, h - 0.02, (u, v) => [x - d / 2 + u, v, z + s * (w / 2 + 0.007)], 0.06);
      chequer(b, w, h - 0.02, (u, v) => [x + s * (d / 2 + 0.007), v, z - w / 2 + u], 0.06);
    }
    b.box(0.13, 0.3, 0.34, COLORS.crate, [-0.9, 0.17, -0.16]).box(0.006, 0.27, 0.31, COLORS.foil, [-0.968, 0.17, -0.16]).cyl(0.014, 0.03, COLORS.steel, [-0.98, 0.17, -0.03], [0, 90, 0]);
    // Schwarze Umhängemappe der Atemschutzüberwachung, Leuchtstreifen und blaue Mappe hinter der Kiste, gelbe Mappe daneben
    b.box(0.045, 0.27, 0.36, COLORS.black, [-0.31, 0.145, -0.16], [0, 0, -6]).box(0.006, 0.1, 0.36, DARK, [-0.335, 0.215, -0.16], [0, 0, -6]).box(0.008, 0.03, 0.05, COLORS.grey, [-0.337, 0.175, -0.16], [0, 0, -6]);
    b.tube([[-0.3, 0.26, -0.33], [-0.31, 0.3, -0.35], [-0.33, 0.2, -0.36], [-0.34, 0.06, -0.3], [-0.345, 0.04, -0.12], [-0.34, 0.1, 0.02], [-0.31, 0.28, 0.02]], 0.01, COLORS.black);
    b.box(0.012, 0.05, 0.38, NEON, [-0.268, 0.27, -0.16], [0, 0, -6]).box(0.014, 0.018, 0.38, COLORS.foil, [-0.268, 0.27, -0.16], [0, 0, -6]);
    b.box(0.016, 0.28, 0.32, BLUE, [-0.246, 0.15, -0.16], [0, 0, -6]).box(0.36, 0.24, 0.018, NEON, [-0.62, 0.13, -0.425], [6, 0, 0]);
    // Wählhebel mit grünem Streifen
    b.box(0.2, 0.16, 0.13, DARK, [-0.72, 0.09, 0.27]).box(0.15, 0.012, 0.09, COLORS.black, [-0.72, 0.176, 0.27]).box(0.12, 0.004, 0.018, 0x35d07f, [-0.72, 0.184, 0.3]).tube([[-0.74, 0.17, 0.25], [-0.76, 0.28, 0.25]], 0.01, DARK).cyl(0.022, 0.05, COLORS.black, [-0.762, 0.3, 0.25], [90, 0, 0], { seg: 16 });
    // Schale der Ladestation, dahinter blaue Kleinteile
    b.box(0.13, 0.008, 0.2, COLORS.steel, [-0.33, 0.006, 0.21]);
    for (const s of [-1, 1]) b.box(0.006, 0.055, 0.2, COLORS.alu, [-0.33 + s * 0.065, 0.028, 0.21]).box(0.13, 0.055, 0.006, COLORS.alu, [-0.33, 0.028, 0.21 + s * 0.1]);
    b.box(0.03, 0.09, 0.12, 0x2b8fc4, [-0.225, 0.18, 0.16]).box(0.032, 0.02, 0.12, COLORS.white, [-0.226, 0.18, 0.16]).box(0.07, 0.08, 0.09, BLUE, [-0.2, 0.172, 0.3]).box(0.05, 0.05, 0.06, COLORS.black, [-0.24, 0.17, 0.3]);
  }

  // Offene Truhe einer Sitzbank zwischen x0 und x1 mit Riffelblech auf der Seite way und Trennwänden bei parts
  function drawChest(b, [x0, x1], [y0, y1], [z0, z1], way, parts) {
    block(b, [x0, x1], [y0, y0 + 0.012], [z0, z1], COLORS.steel);
    for (const x of [x0, x1]) block(b, [x - 0.008, x + 0.008], [y0, y1], [z0, z1], COLORS.alu);
    for (const z of [z0, z1, ...parts]) block(b, [x0, x1], [y0, y1], [z - 0.006, z + 0.006], COLORS.alu);
    tread(b, way > 0 ? x1 + 0.009 : x0 - 0.009, way, [y0, y1], [z0, z1]);
  }

  // Vordere Bank: Truhe, darunter zwei Öffnungen für die Leinen, Lehnen mit Kopfstützen und Konsolen an beiden Türen
  function drawBenchFront(b) {
    const [x0, x1] = [0.17, 0.52];
    drawChest(b, [x0, x1], [0.2, 0.42], [-0.76, 0.76], 1, [-0.02]);
    // Blende unter der Truhe mit den Öffnungen
    for (const [z0, z1] of [[-1.13, -0.74], [-0.05, 0.05], [0.74, 1.13]]) block(b, [x1 - 0.012, x1 + 0.006], [0, 0.2], [z0, z1], COLORS.alu);
    // Alukante unten vor den Leinen, mit abgeschrägten Ecken der Öffnungen
    block(b, [x1 - 0.012, x1 + 0.006], [0, 0.05], [-0.74, 0.74], COLORS.alu);
    block(b, [x1 - 0.02, x1 + 0.01], [0.048, 0.056], [-0.74, 0.74], COLORS.steel);
    tread(b, x1 + 0.006, 1, [0, 0.05], [-0.74, 0.74]);
    for (const [z, s] of [[-0.74, 1], [-0.05, -1], [0.05, 1], [0.74, -1]]) for (const [y, t] of [[0.05, 1], [0.2, -1]]) plate(b, [[0, 0], [s * 0.035, 0], [0, t * 0.035]], 0.018, COLORS.alu, [x1 - 0.003, y, z], [0, -90, 0]);
    block(b, [0.02, 0.03], [0, 0.2], [-1.12, 1.12], DARK);
    for (const s of [-1, 1]) {
      const [z0, z1] = s > 0 ? [0.77, 1.13] : [-1.13, -0.77];
      block(b, [0.0, x1], [0.2, 0.42], [z0, z1], COLORS.alu);
      tread(b, x1 + 0.004, 1, [0, 0.42], [z0, z1]);
      chequer(b, z1 - z0, 0.5, (u, v) => [0.01 + v, 0.422, z0 + u], 0.07);
      // Gelbe Haltestange am Einstieg
      b.cyl(0.017, 1.05, RAIL, [0.56, 0.93, s * 1.08], [90, 0, 0]);
      for (const y of [0.4, 1.46]) b.cyl(0.022, 0.05, COLORS.black, [0.56, y, s * 1.08], [90, 0, 0]);
    }
    // Lehnen: Schienen hinter den Atemschutzgeräten und Kopfstützen
    block(b, [0.0, 0.17], [0.4, 0.43], [-0.76, 0.76], COLORS.steel);
    b.box(0.03, 0.05, 2.2, DARK, [-0.06, 1.1, 0]);
    for (const z of [-0.5, 0, 0.5]) {
      for (const s of [-1, 1]) b.box(0.025, 0.9, 0.025, DARK, [-0.05, 0.86, z + s * 0.13]);
      headrest(b, [-0.01, 1.32, z], 1);
      // Rückenpolster zwischen den Geräten
      for (const s of [-1, 1]) if (Math.abs(z + s * 0.21) < 0.72) b.box(0.04, 0.24, 0.065, PAD, [0.0, 0.78, z + s * 0.215]);
    }
  }

  // Hintere Bank: durchgehende Truhe, vier Rückenpolster und die weiße Magnettafel mit der Karte
  function drawBenchBack(b) {
    drawChest(b, [1.1, 1.46], [0.02, 0.43], [-1.1, 1.1], -1, [-0.78]);
    b.box(0.012, 1.56, 2.28, COLORS.crate, [1.5, 0.78, 0]);
    for (const z of [-0.81, -0.27, 0.27, 0.81]) {
      b.box(0.055, 0.17, 0.5, PAD, [1.466, 0.86, z]);
      for (const s of [-1, 0, 1]) b.box(0.004, 0.15, 0.006, PAD_LIGHT, [1.437, 0.86, z + s * 0.12]);
    }
    b.box(0.01, 0.46, 1.2, COLORS.white, [1.49, 1.22, 0]);
    // Karte als Liniennetz ohne Orte
    const roads = [[[-0.3, 0.1], [-0.12, 0.02], [0.05, 0.06], [0.3, -0.02]], [[-0.2, -0.14], [-0.12, 0.02], [-0.06, 0.16]], [[0.05, 0.06], [0.1, -0.12], [0.24, -0.16]], [[0.05, 0.06], [0.12, 0.17]], [[-0.12, 0.02], [0.1, -0.12]]];
    for (const road of roads) for (let i = 1; i < road.length; i++) b.line([1.484, 1.2 + road[i - 1][1], road[i - 1][0]], [1.484, 1.2 + road[i][1], road[i][0]]);
    for (const [y, z, color] of [[1.36, -0.52, 0x2fa56b], [1.28, -0.52, COLORS.white], [1.38, 0.5, RED], [1.06, 0.52, BLUE]]) b.cyl(0.018, 0.01, color, [1.482, y, z], [0, 90, 0], { seg: 18 });
  }

  // Mannschaftskabine: Gummiboden mit gelben Kanten, beide Bänke, Ladestationen und die graue Kiste über den Funkgeräten
  function drawRear(b) {
    b.box(1.5, 0.02, 2.26, DARK, [0.75, -0.01, 0]);
    chequer(b, 2.14, 0.54, (u, v) => [0.55 + v, 0.001, u - 1.07], 0.09);
    for (const s of [-1, 1]) b.box(0.58, 0.012, 0.045, RAIL, [0.81, 0.004, s * 1.11]);
    drawBenchFront(b);
    drawBenchBack(b);
    // Fensterbank und graue Kiste ohne Deckel auf der Fahrerseite
    b.box(0.3, 0.02, 0.1, COLORS.alu, [0.16, 0.93, 1.09]).box(0.02, 0.14, 0.4, COLORS.alu, [0.01, 0.88, 0.94]);
    const [x, y, z, w, h, d] = [0.15, 0.95, 0.94, 0.34, 0.17, 0.26];
    b.box(d, 0.01, w, COLORS.crate, [x, y, z]);
    for (const s of [-1, 1]) b.box(0.01, h, w, COLORS.crate, [x + s * d / 2, y + h / 2, z]).box(d, h, 0.01, COLORS.crate, [x, y + h / 2, z + s * w / 2]).box(0.026, 0.016, w + 0.02, COLORS.crate, [x + s * d / 2, y + h, z]).box(d + 0.02, 0.016, 0.026, COLORS.crate, [x, y + h, z + s * w / 2]);
    // Halter der drei Funkgeräte an der Konsole
    for (const s of [-1, 0, 1]) b.box(0.06, 0.05, 0.08, COLORS.black, [0.24, 0.445, 0.955 + s * 0.115]);
    // Einmalhandschuhe und Feuchttücher neben dem Einstieg, nur zu sehen
    b.box(0.06, 0.2, 0.12, COLORS.white, [1.06, 0.11, 1.04]).box(0.062, 0.06, 0.122, BLUE, [1.06, 0.19, 1.04]).box(0.05, 0.1, 0.13, 0x9ccf6a, [1.06, 0.27, 1.04], [0, 0, 8]);
  }

  // Netze an der Decke, je Platz [x, z]
  function drawNets(b, places) {
    for (const [x, z] of places) net(b, [x, 1.55, z]);
  }

  // Sitzpolster als Deckel der Truhe, Scharnier hinten; w quer, d tief, n Felder
  function lid(b, w, d, n) {
    b.box(w, 0.018, d, DARK, [0, 0.009, d / 2]);
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * w / n - w / 2;
      b.box(w / n - 0.012, 0.055, d + 0.02, PAD, [x, 0.045, d / 2 + 0.01]);
      for (const s of [-1, 0, 1]) b.box(0.008, 0.004, d - 0.03, PAD_LIGHT, [x + s * w / n * 0.26, 0.074, d / 2]);
    }
  }

  // ---------- Geräte ----------

  // Wärmebildkamera: schwarzer Kopf mit Display, roter und weißer Griff in der schwarzen Ladestation; Display zeigt nach +z
  function thermalCamera(b) {
    b.box(0.13, 0.05, 0.14, COLORS.black, [0, 0.025, 0]).box(0.1, 0.03, 0.11, DARK, [0, 0.06, 0]).cyl(0.004, 0.004, 0x4ade80, [0.045, 0.035, 0.071], undefined, { seg: 8 });
    part(b, [0, 0.07, -0.005], [-12, 0, 0], (g) => {
      plate(g, rounded([[-0.032, 0], [0.032, 0], [0.036, 0.15], [-0.036, 0.15]], 0.012), 0.05, RED, [0, 0, 0]);
      for (const s of [-1, 1]) plate(g, rounded([[-0.03, 0], [0.026, 0], [0.018, 0.07], [0.028, 0.14], [-0.018, 0.14], [-0.024, 0.07]], 0.01), 0.012, COLORS.white, [s * 0.038, 0, 0], [0, 90, 0]);
      g.box(0.03, 0.05, 0.012, COLORS.black, [0, 0.07, 0.028]);
      part(g, [0, 0.205, 0.0], [-18, 0, 0], (h) => {
        plate(h, rounded([[-0.075, -0.055], [0.075, -0.055], [0.08, 0.055], [-0.08, 0.055]], 0.022), 0.1, COLORS.black, [0, 0, -0.02]);
        plate(h, rounded([[-0.068, -0.048], [0.068, -0.048], [0.072, 0.048], [-0.072, 0.048]], 0.018), 0.012, DARK, [0, 0, 0.034]);
        h.box(0.1, 0.07, 0.004, SCREEN, [0, 0.004, 0.042]).sheen(0.07, 0.07, [0.01, 0.004, 0.046], [0, 0, 0]);
        for (const x of [-0.03, 0, 0.03]) h.box(0.016, 0.007, 0.006, x ? COLORS.grey : 0x4ade80, [x, -0.041, 0.041]);
        // Optik auf der Rückseite
        h.cyl(0.035, 0.03, DARK, [0, 0, -0.08]).cyl(0.026, 0.01, 0x55677a, [0, 0, -0.098]);
      });
    });
    // Trageband an der Seite
    b.tube([[0.055, 0.22, 0.01], [0.085, 0.16, 0.03], [0.08, 0.07, 0.05], [0.06, 0.13, 0.05]], 0.005, COLORS.black);
  }

  // Gelbe LED-Handlampe mit schwarzem Gummiband, Ursprung unten in der Mitte; tilt dreht den Kopf: 0 leuchtet nach oben, 90 nach vorn (+z)
  function handLamp(b, tilt = 0) {
    const ring = (w, d, y, r = 0.016) => rounded([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], r).map(([x, z]) => [x, y, z]);
    const circle = (r, y, n = 12) => Array.from({ length: n }, (_, i) => [Math.sin((i + 0.5) / n * Math.PI * 2) * r, y, Math.cos((i + 0.5) / n * Math.PI * 2) * r]);
    // Griff mit Griffmulden, unten rund, Gummiband und Aufkleberfeld
    loft(b, [ring(0.052, 0.044, 0), ring(0.062, 0.054, 0.008), ring(0.062, 0.054, 0.15), ring(0.05, 0.05, 0.175)], LAMP);
    loft(b, [ring(0.066, 0.058, 0.058), ring(0.068, 0.06, 0.064), ring(0.068, 0.06, 0.092), ring(0.066, 0.058, 0.098)], COLORS.black);
    plate(b, [[-0.02, 0.045], [0.02, 0.045], [0.012, 0.112], [-0.012, 0.112]], 0.006, COLORS.black, [0, 0, 0.031]);
    b.box(0.034, 0.03, 0.002, COLORS.white, [0, 0.028, 0.0275]);
    for (const s of [-1, 1]) for (const y of [0.11, 0.13, 0.15]) b.box(0.003, 0.012, 0.03, 0xd9ae12, [s * 0.0315, y, 0]);
    // Gelenk mit schwarzen Kappen
    b.cyl(0.02, 0.058, LAMP, [0, 0.178, 0], [0, 90, 0], { seg: 20 });
    for (const s of [-1, 1]) b.cyl(0.015, 0.006, COLORS.black, [s * 0.031, 0.178, 0], [0, 90, 0], { seg: 18 });
    // Kopf: schwarzer Kragen mit Schalter, kantiger gelber Ring und Glas
    part(b, [0, 0.178, 0], [tilt, 0, 0], (g) => {
      loft(g, [circle(0.024, 0.012), circle(0.045, 0.028), circle(0.053, 0.05), circle(0.053, 0.056)], COLORS.black);
      loft(g, [circle(0.055, 0.054), circle(0.06, 0.062), circle(0.058, 0.088), circle(0.052, 0.098)], LAMP);
      g.cyl(0.046, 0.004, COLORS.white, [0, 0.099, 0], [-90, 0, 0], { seg: 28 }).cyl(0.022, 0.002, 0xfff3bf, [0, 0.102, 0], [-90, 0, 0], { seg: 20 }).ring(0.034, 0.0015, COLORS.grey, [0, 0.102, 0], [90, 0, 0]);
      g.cyl(0.014, 0.012, LAMP, [0.052, 0.038, 0], [0, 90, 0], { seg: 16 }).cyl(0.009, 0.018, COLORS.black, [0.053, 0.038, 0], [0, 90, 0], { seg: 14 });
    });
  }

  // Handlampe in ihrer schwarzen, vorn abgeschrägten Ladestation
  function chargedLamp(b, z) {
    part(b, [0, 0, z], [0, 0, 0], (g) => {
      plate(g, [[-0.06, 0], [0.07, 0], [0.07, 0.02], [0.03, 0.075], [-0.06, 0.075]], 0.1, COLORS.black, [0, 0, 0], [0, -90, 0]);
      g.box(0.05, 0.016, 0.002, COLORS.white, [0, 0.012, 0.071]).cyl(0.004, 0.003, 0x4ade80, [0.03, 0.045, 0.053], [-54, 0, 0], { seg: 8 });
      part(g, [0, 0.022, -0.012], [0, 0, 0], (h) => handLamp(h));
    });
  }

  // Gefaltete Funktionsweste mit zwei Leuchtstreifen
  function foldedVest(b, color, [x, y, z], turn = 0, k = 1) {
    part(b, [x, y, z], [0, turn, 0], (g) => {
      cloth(g, [0.36 * k, 0.05, 0.32], color, [0, 0, 0]);
      for (const s of [-1, 1]) {
        cloth(g, [0.362 * k, 0.053, 0.322], NEON, [0, 0, 0], { from: s * 0.5 - 0.17, to: s * 0.5 + 0.17 });
        cloth(g, [0.364 * k, 0.056, 0.324], COLORS.foil, [0, 0, 0], { from: s * 0.5 - 0.06, to: s * 0.5 + 0.06 });
      }
    });
  }

  // Zusammengelegtes Faltsignal in heller Hülle mit grünem Streifen und schwarzer Schlaufe, liegt entlang x
  function signRoll(b, [x, y, z]) {
    b.cyl(0.036, 0.52, LEATHER_LIGHT, [x, y, z], [0, 90, 0], { front: 0.031, seg: 16 }).cyl(0.0372, 0.03, 0x4fd08a, [x - 0.2, y, z], [0, 90, 0], { seg: 16 });
    b.ring(0.036, 0.004, COLORS.black, [x - 0.12, y, z], [0, 90, 0]).tube([[x - 0.13, y + 0.036, z], [x - 0.1, y + 0.062, z], [x - 0.06, y + 0.036, z]], 0.005, COLORS.black);
    for (const s of [-1, 1]) b.cyl(0.006, 0.05, COLORS.steel, [x + 0.28, y + s * 0.012, z], [0, 90, 0], { seg: 8 });
    b.cyl(0.024, 0.02, RED, [x + 0.265, y, z], [0, 90, 0], { seg: 14 });
  }

  // Arbeitshandschuh aus Leder mit grauer Stulpe, liegt in der Ebene z = 0, Finger nach +x
  function glove(b) {
    plate(b, rounded([[-0.17, -0.062], [-0.02, -0.052], [0.05, -0.05], [0.06, 0.05], [-0.02, 0.05], [-0.17, 0.062]], 0.012), 0.022, COLORS.grey);
    plate(b, rounded([[-0.05, -0.053], [0.06, -0.05], [0.06, 0.05], [-0.05, 0.053]], 0.012), 0.025, LEATHER);
    const finger = (w, l) => rounded([[0, -w], [l, -w], [l, w], [0, w]], w * 0.95);
    for (const [k, l] of [[-0.038, 0.075], [-0.0125, 0.092], [0.013, 0.088], [0.038, 0.065]]) plate(b, finger(0.0125, l), 0.022, LEATHER, [0.04, k, 0]);
    plate(b, finger(0.014, 0.1), 0.022, LEATHER, [-0.01, -0.04, 0], [0, 0, -34]);
    b.box(0.004, 0.1, 0.027, 0x8d8675, [-0.05, 0, 0]);
  }

  // Ein Paar Arbeitshandschuhe flach übereinander; y ist die Unterseite
  function workGloves(b, [x, y, z], turn = 0) {
    for (const i of [0, 1]) part(b, [x + i * 0.012, y + 0.014 + i * 0.026, z], [-90, 0, turn + i * 7], glove);
  }

  // Warnblinkleuchte für die Lochwand: oben oranges und weißes Lampenfeld, unten schwarzes Gehäuse
  function wallFlasher(b) {
    plate(b, rounded([[-0.055, -0.13], [0.055, -0.13], [0.065, 0.02], [0.065, 0.14], [-0.065, 0.14], [-0.065, 0.02]], 0.012), 0.05, COLORS.black);
    b.box(0.112, 0.075, 0.018, COLORS.orange, [0, 0.092, 0.028]).box(0.112, 0.04, 0.016, COLORS.white, [0, 0.03, 0.027]);
    for (let i = 0; i < 6; i++) b.box(0.108, 0.003, 0.002, 0xc75a12, [0, 0.063 + i * 0.012, 0.038]);
    for (let i = 0; i < 5; i++) b.box(0.003, 0.036, 0.002, COLORS.grey, [i * 0.022 - 0.044, 0.03, 0.036]);
    b.box(0.09, 0.08, 0.02, DARK, [0, -0.06, 0.026]).box(0.03, 0.012, 0.006, COLORS.grey, [0, -0.04, 0.038]);
    for (const s of [-1, 1]) b.tube([[s * 0.03, 0.0, 0.03], [s * 0.062, 0.005, 0.03], [s * 0.082, 0.0, 0.012], [s * 0.084, -0.11, 0.006], [s * 0.07, -0.12, 0.0]], 0.004, COLORS.steel).box(0.018, 0.016, 0.012, COLORS.black, [s * 0.045, -0.002, 0.03]);
  }

  // Tafel der Atemschutzüberwachung: gelbe Platte mit Griffloch, drei Kurzzeitwecker, Uhr und eingeklemmtes Formular
  function controlBoard(b) {
    plate(b, rounded([[-0.16, -0.125], [0.16, -0.125], [0.16, 0.125], [-0.16, 0.125]], 0.01), 0.008, RAIL, [0, 0, 0], undefined, [[0, 0.092, 0.048, 0.014]]);
    for (const y of [0.07, 0.0, -0.07]) {
      plate(b, rounded([[-0.023, -0.023], [0.023, -0.023], [0.023, 0.023], [-0.023, 0.023]], 0.007), 0.014, COLORS.white, [-0.129, y, 0.01]);
      b.cyl(0.017, 0.012, RED, [-0.129, y, 0.022], undefined, { seg: 20 }).box(0.006, 0.03, 0.006, 0xa81f1a, [-0.129, y, 0.029]);
    }
    b.box(0.046, 0.032, 0.01, COLORS.black, [0.1, 0.096, 0.008]).box(0.034, 0.014, 0.002, 0xb9c2a2, [0.1, 0.1, 0.014]);
    // Klemmschiene, Formular in drei Farben und Stift
    b.box(0.215, 0.012, 0.012, COLORS.steel, [0.038, 0.066, 0.009]).box(0.22, 0.158, 0.002, COLORS.white, [0.04, -0.018, 0.005]).box(0.21, 0.009, 0.002, RED, [0.04, 0.052, 0.006]);
    for (const [x, color] of [[-0.012, 0xf3c3c8], [0.049, 0xf6ec9f], [0.11, 0xbfe0f2]]) b.box(0.057, 0.12, 0.002, color, [x, -0.026, 0.0062]);
    for (let i = 0; i < 6; i++) b.line([-0.065, 0.02 - i * 0.02, 0.008], [0.145, 0.02 - i * 0.02, 0.008], COLORS.grey);
    b.cyl(0.005, 0.075, RED, [-0.09, 0.0, 0.01], [90, 0, 0], { seg: 10 }).cyl(0.0055, 0.03, COLORS.black, [-0.09, 0.045, 0.01], [90, 0, 0], { seg: 10 });
  }

  // Ladestation mit Mehrgasmessgerät, die Anzeige zeigt nach oben und vorn
  function gasStation(b) {
    loft(b, [[1, 0], [1, 0.025], [0.8, 0.045]].map(([k, y]) => rounded([[-0.05, -0.045], [0.05, -0.045], [0.05, 0.045], [-0.05, 0.045]], 0.012).map(([x, z]) => [x * k, y, z * k])), COLORS.black);
    part(b, [0, 0.1, 0], [-20, 0, 0], (g) => {
      plate(g, rounded([[-0.034, -0.06], [0.034, -0.06], [0.04, 0], [0.036, 0.055], [-0.036, 0.055], [-0.04, 0]], 0.014), 0.036, COLORS.black);
      plate(g, rounded([[-0.028, -0.052], [0.028, -0.052], [0.032, 0], [0.029, 0.047], [-0.029, 0.047], [-0.032, 0]], 0.01), 0.008, TRIM, [0, 0, 0.019]);
      // Oben drei helle Sensoröffnungen, in der Mitte die Tasten, unten die Anzeige
      for (const [x, y, w] of [[-0.02, 0.031, 0.013], [0, 0.038, 0.017], [0.02, 0.031, 0.013]]) g.box(w, w, 0.005, COLORS.steel, [x, y, 0.024]).box(w * 0.75, 0.002, 0.002, DARK, [x, y, 0.027]);
      for (const x of [-0.017, 0, 0.017]) g.box(0.014, 0.017, 0.004, DARK, [x, 0.007, 0.024]);
      g.box(0.044, 0.036, 0.004, 0xb9b98a, [0, -0.026, 0.024]).line([-0.018, -0.026, 0.027], [0.018, -0.026, 0.027]).line([0, -0.012, 0.027], [0, -0.04, 0.027]);
      g.box(0.02, 0.01, 0.026, 0x35d07f, [0.018, 0.056, 0]).box(0.016, 0.06, 0.012, COLORS.steel, [0, 0.02, -0.024]);
    });
  }

  // Schutzanzug in Folie: oranger Packen mit Begleitblatt
  function packedSuit(b, y, label) {
    cloth(b, [0.3, 0.05, 0.27], OVERALL, [0, y, 0]);
    if (label) b.box(0.17, 0.003, 0.2, COLORS.white, [-0.02, y + 0.026, 0], [0, 6, 0]).box(0.168, 0.004, 0.05, BLUE, [-0.03, y + 0.026, -0.07], [0, 6, 0]).box(0.05, 0.004, 0.07, OVERALL, [0.0, y + 0.0265, 0.03], [0, 6, 0]);
  }

  Object.assign(window.Vehicle3D.kit, { handLamp }); // für die Handlampen der anderen Fahrzeuge

  window.Vehicle3D.addModels({
    // Ganze Kabine, wie man sie durch die Türen sieht, mit geschlossenen Bänken
    'room-lf'(b) {
      drawFront(b);
      drawRear(b);
      b.model('lid-lf-bench-1', [0.17, 0.42, 0], [0, 90, 0]).model('lid-lf-bench-2', [1.46, 0.43, 0], [0, -90, 0]);
      drawNets(b, [[0.12, -0.5], [0.12, 0.0], [0.12, 0.5], [-0.5, -0.3], [-0.5, 0.3]]);
    },

    // Fahrerhaus ohne Dach und Türen
    'bay-lf-cab-front'(b, alone = false) {
      if (alone) drawFront(b);
    },

    // Mannschaftskabine ohne Dach und Türen, die Netze hängen an zwei dünnen Stangen statt an der Decke
    'bay-lf-cab-rear'(b, alone = false) {
      if (!alone) return;
      drawRear(b);
      for (const x of [0.01, 0.23]) b.cyl(0.006, 1.5, COLORS.grey, [x, 1.556, 0]);
      drawNets(b, [[0.12, -0.5], [0.12, 0.0], [0.12, 0.5]]);
    },

    // Sitzpolster der vorderen und der hinteren Bank als Deckel
    'lid-lf-bench-1'(b) {
      lid(b, 1.52, 0.35, 3);
    },
    'lid-lf-bench-2'(b) {
      lid(b, 2.2, 0.36, 4);
    },

    // Zwei Anhaltestäbe schräg nebeneinander wie an der Lochwand; im Vorschaubild einer
    'stop-paddles-rack-2'(b, preview = false) {
      if (preview) b.model('stop-paddle', [0, 0, 0]);
      else [[-0.045, 0, 6], [0.045, 0.03, -4]].forEach(([x, z, turn]) => b.model('stop-paddle', [x, 0, z], [0, 0, turn]));
    },

    // Drei Handfunkgeräte an der Lochwand: blau, orange und mit Abstand das schwarze beim Fahrer
    'hand-radios-lf-3'(b) {
      digitalRadio(b, -0.2, BLUE);
      digitalRadio(b, -0.075, COLORS.orange);
      digitalRadio(b, 0.235, DARK);
    },

    // Drei schwarze Handfunkgeräte nebeneinander
    'hand-radios-black-3'(b) {
      for (const x of [-0.125, -0.01, 0.105]) digitalRadio(b, x, DARK);
    },

    'flasher-wall': wallFlasher,

    'gas-detector-station': gasStation,

    // Sieben Funktionswesten: am Platz gefaltet übereinander, im Vorschaubild drei ausgebreitet
    'function-vests-7'(b, preview = false) {
      if (preview) {
        [[-0.3, 0, -0.08, BLUE], [0.3, 0, -0.08, COLORS.white], [0, -0.04, 0.06, VEST_RED]].forEach(([x, y, z, color]) => part(b, [x, y, z], [0, 0, 0], (g) => vest(g, false, { color, pocket: color, inner: 0x5b2226 })));
        return;
      }
      [COLORS.white, COLORS.white, COLORS.white, COLORS.white, NEON, BLUE, VEST_RED].forEach((color, i) => foldedVest(b, color, [(i % 2) * 0.012, i * 0.026 - 0.09, 0], i % 2 ? 4 : -3));
    },

    // Drei Atemschutzgeräte in den Lehnen der Sitzbank; im Vorschaubild eines
    'breathing-apparatus-seats-3'(b, preview = false) {
      for (const x of preview ? [0] : [-0.5, 0, 0.5]) b.model('breathing-apparatus', [x, 0, 0]);
    },

    // Sieben Feuerwehrleinen: vier im dunklen Beutel, drei in der roten Tasche mit Fluchthaube; im Vorschaubild je eine
    'rescue-ropes-7'(b, preview = false) {
      if (preview) {
        ropeBag(b, -0.12, 0);
        redRopeBag(b, 0.12);
        return;
      }
      for (const x of [-0.62, -0.455, -0.29, -0.125]) ropeBag(b, x, 0, { turn: x * 40 });
      for (const x of [0.17, 0.36, 0.55]) redRopeBag(b, x);
    },

    // Drei Handlampen hintereinander in ihren Ladestationen; im Vorschaubild eine
    'hand-lamps-charger-3'(b, preview = false) {
      if (preview) part(b, [0, 0, 0], [0, -62, 0], (g) => handLamp(g, 80));
      else for (const z of [-0.13, 0, 0.13]) chargedLamp(b, z);
    },

    'thermal-camera': thermalCamera,

    'scba-control-board': controlBoard,

    // Drei Ersatzgläser für den Brandmelder: klare quadratische Scheiben mit zwei roten Bogenstücken, aufgefächert
    'alarm-spare-glass'(b) {
      for (const [x, y, z, turn] of [[-0.05, -0.012, 0, 20], [0.05, -0.012, 0.005, -20], [0, 0.012, 0.01, 0]]) part(b, [x, y, z], [0, 0, turn], (g) => {
        g.box(0.09, 0.09, 0.003, 0xd3e6ee).sheen(0.05, 0.08, [0.004, 0, 0.0025], [0, 0, 0]);
        for (const s of [-1, 1]) g.tube([-40, -20, 0, 20, 40].map((a) => [s * Math.cos(a * DEG) * 0.017, Math.sin(a * DEG) * 0.017, 0.003]), 0.0035, RED);
      });
    },

    // Atemschutzmasken in Folie, je eine in den drei Netzen; im Vorschaubild eine
    'masks-net-3'(b, preview = false) {
      for (const x of preview ? [0] : [-0.5, 0, 0.5]) part(b, [x, 0, 0], preview ? [0, 0, 0] : [-70, 0, 0], (g) => {
        mask(g);
        if (preview) return;
        // Folie mit Falten um die Maske
        for (const s of [-1, 1]) g.tube([[s * 0.1, -0.12, 0.02], [s * 0.13, 0, 0.04], [s * 0.1, 0.12, 0.03]], 0.004, COLORS.foil).tube([[-0.1, s * 0.12, 0.03], [0, s * 0.135, 0.05], [0.1, s * 0.12, 0.02]], 0.004, COLORS.foil);
      });
    },

    // Vier Faltsignale „Feuerwehr“: je zwei liegen in einer Hälfte der Bank; im Vorschaubild eines aufgestellt
    'folded-signs-4'(b, preview = false) {
      if (preview) {
        openSign(b);
        part(b, [0.56, 0, 0], [0, 0, 90], (g) => signRoll(g, [0, 0, 0]));
      } else for (const x of [-0.42, 0.42]) for (const z of [-0.115, -0.035]) signRoll(b, [x, 0, z]);
    },

    // Vier Paar Arbeitshandschuhe gestapelt; im Vorschaubild ein Paar
    'work-gloves-4'(b, preview = false) {
      if (preview) for (const s of [-1, 1]) part(b, [s * 0.085, 0, 0], s > 0 ? [0, 0, 84] : [0, 180, 84], glove);
      else for (let i = 0; i < 4; i++) workGloves(b, [0, i * 0.045 - 0.09, 0], i % 2 ? 6 : -5);
    },

    // Neun Warnwesten zusammen in Folie; im Vorschaubild eine ausgebreitet
    'safety-vests-bag-9'(b, preview = false) {
      if (preview) {
        vest(b, false, { color: NEON, pocket: 0xc9d322, inner: 0x7f8a1c });
        return;
      }
      cloth(b, [0.36, 0.13, 0.26], NEON, [0, 0, 0]);
      for (const x of [-0.4, 0.15, 0.55]) cloth(b, [0.364, 0.134, 0.264], COLORS.foil, [0, 0, 0], { from: x - 0.09, to: x + 0.09 });
      b.tube([[-0.19, 0.03, 0.1], [-0.08, 0.075, 0.12], [0.06, 0.07, 0.125], [0.19, 0.02, 0.1]], 0.003, COLORS.white);
    },

    // Großer Bolzenschneider: lange rote Griffrohre ohne Kunststoffgriffe, dunkler Kopf mit Stahllasche, waagerecht
    'bolt-cutter-tubes'(b) {
      for (const s of [-1, 1]) {
        b.tube([[-0.2, s * 0.03, 0], [-0.1, s * 0.045, 0], [0.44, s * 0.066, 0]], 0.014, RED);
        b.box(0.05, 0.034, 0.03, RED, [-0.19, s * 0.03, 0], [0, 0, s * 8]);
        plate(b, [[-0.42, 0.003], [-0.4, 0.034], [-0.335, 0.036], [-0.2, 0.046], [-0.2, 0.012], [-0.3, 0.003]].map(([x, y]) => [x, y * s]), 0.024, DARK);
        for (const x of [-0.36, -0.195]) b.cyl(0.011, 0.034, COLORS.steel, [x, s * (x < -0.3 ? 0.02 : 0.034), 0], undefined, { seg: 14 });
        b.cyl(0.006, 0.012, RED, [-0.06, s * 0.03, 0], [90, 0, 0]);
      }
      b.box(0.045, 0.075, 0.03, COLORS.steel, [-0.36, 0, 0]);
    },

    // Bügelsäge: grauer Rohrbügel, gerades Sägeblatt
    'bow-saw-steel'(b) {
      b.tube([[-0.38, -0.105, 0], [-0.35, -0.03, 0], [-0.31, 0.06, 0], [-0.24, 0.1, 0], [0.18, 0.115, 0], [0.3, 0.07, 0], [0.37, -0.02, 0], [0.385, -0.1, 0]], 0.014, 0xa39c92);
      b.box(0.75, 0.024, 0.004, COLORS.steel, [0, -0.11, 0]);
      for (let i = 0; i < 24; i++) b.line([-0.35 + i * 0.03, -0.122, 0], [-0.335 + i * 0.03, -0.132, 0]).line([-0.335 + i * 0.03, -0.132, 0], [-0.32 + i * 0.03, -0.122, 0]);
      for (const s of [-1, 1]) b.cyl(0.008, 0.03, COLORS.grey, [s * 0.378, -0.105, 0]);
    },

    // Zwei orange Warnblinkleuchten: eine schmale mit schwarzen Klappbeinen, eine breite mit grauem Bügel; waagerecht, Lampe bei +x
    'flashers-orange-2'(b, preview = false) {
      const gap = preview ? 0.085 : 0.055;
      const slim = (g) => {
        plate(g, rounded([[-0.1, -0.026], [0.1, -0.026], [0.1, 0.026], [-0.1, 0.026]], 0.014), 0.026, COLORS.orange, [0, 0, 0.006]);
        plate(g, rounded([[-0.1, -0.026], [0.1, -0.026], [0.1, 0.026], [-0.1, 0.026]], 0.014), 0.014, COLORS.black, [0, 0, -0.014]);
        g.box(0.045, 0.04, 0.004, COLORS.white, [0.062, 0, 0.02]).cyl(0.012, 0.004, COLORS.steel, [0.062, 0, 0.023], undefined, { seg: 16 });
        for (const s of [-1, 1]) g.box(0.13, 0.008, 0.012, COLORS.black, [-0.045, s * 0.032, -0.004]);
        g.box(0.01, 0.07, 0.012, COLORS.black, [-0.11, 0, -0.004]);
      };
      const wide = (g) => {
        plate(g, rounded([[-0.1, -0.042], [0.1, -0.042], [0.1, 0.042], [-0.1, 0.042]], 0.01), 0.04, COLORS.orange);
        g.box(0.062, 0.07, 0.006, 0xf4ded4, [0.063, 0, 0.022]);
        for (const r of [0.01, 0.018, 0.026]) g.ring(r, 0.0015, COLORS.grey, [0.063, 0, 0.026]);
        g.box(0.09, 0.05, 0.003, 0xe88a2a, [-0.035, 0, 0.021]).tube([[0.02, 0.05, 0], [-0.1, 0.054, 0], [-0.125, 0.04, 0], [-0.125, -0.04, 0], [-0.1, -0.054, 0], [0.02, -0.05, 0]], 0.007, TRIM);
      };
      for (const [draw, s] of [[slim, 1], [wide, -1]]) part(b, preview ? [-s * gap, 0, 0] : [0, s * gap, 0], [0, 0, preview ? 90 : 0], draw);
    },

    // Kleiner Bolzenschneider mit roten Griffen, waagerecht
    'bolt-cutter-small'(b) {
      for (const s of [-1, 1]) {
        b.tube([[-0.13, s * 0.012, 0], [-0.05, s * 0.028, 0], [0.08, s * 0.036, 0]], 0.009, RED).tube([[0.08, s * 0.036, 0], [0.24, s * 0.03, 0]], 0.013, COLORS.black);
        plate(b, [[-0.23, 0.003], [-0.2, 0.024], [-0.15, 0.028], [-0.115, 0.018], [-0.115, 0.003]].map(([x, y]) => [x, y * s]), 0.016, COLORS.black);
      }
      for (const x of [-0.17, -0.13]) b.cyl(0.008, 0.024, COLORS.steel, [x, 0, 0], undefined, { seg: 14 });
    },

    // Kleines rotes Brecheisen mit gebogener Klaue, waagerecht
    'crowbar-small'(b) {
      b.tube([[-0.26, -0.03, 0], [-0.18, 0, 0], [0.2, 0, 0], [0.26, -0.01, 0], [0.285, -0.05, 0], [0.27, -0.09, 0]], 0.011, RED);
      b.box(0.05, 0.008, 0.028, RED, [-0.275, -0.036, 0], [0, 0, 22]);
      for (const s of [-1, 1]) b.box(0.035, 0.009, 0.009, RED, [0.258, -0.106, s * 0.008], [0, 0, 60]);
    },

    // Zwei Rollen rot-weißes Absperrband nebeneinander, liegen flach
    'barrier-tapes-flat-2'(b) {
      for (const x of [-0.065, 0.065]) {
        for (let i = 0; i < 10; i++) b.box(0.012, 0.068, 0.004, RED, [x + Math.sin(i * 36 * DEG) * 0.058, 0, Math.cos(i * 36 * DEG) * 0.058], [0, i * 36, 0]);
        b.cyl(0.058, 0.066, COLORS.white, [x, 0, 0], [90, 0, 0], { seg: 30 }).cyl(0.03, 0.068, DARK, [x, 0, 0], [90, 0, 0], { seg: 24 }).ring(0.031, 0.003, COLORS.ochre, [x, 0.033, 0], [90, 0, 0]).ring(0.046, 0.0015, RED, [x, 0.033, 0], [90, 0, 0]);
      }
    },

    // Wolldecke, zusammengelegt
    'wool-blanket'(b) {
      woolBlanket(b, 0, 0);
    },

    // Breite gelbe Klebebandrolle
    'chemical-tape-1'(b) {
      b.cyl(0.06, 0.05, RAIL, [0, 0, 0], undefined, { seg: 32 }).cyl(0.04, 0.052, COLORS.foil, [0, 0, 0], undefined, { seg: 28 }).cyl(0.036, 0.054, DARK, [0, 0, 0], undefined, { seg: 28 }).sheen(0.04, 0.05, [0.01, 0.02, 0.062], [-20, 0, 0]);
    },

    // Offener Karton mit FFP2-Masken
    'ffp2-carton'(b) {
      const [w, h, d] = [0.24, 0.13, 0.15];
      b.box(w, 0.006, d, COLORS.white, [0, -h / 2, 0]);
      for (const s of [-1, 1]) b.box(w, h, 0.005, COLORS.white, [0, 0, s * d / 2]).box(0.005, h, d, COLORS.white, [s * w / 2, 0, 0]);
      b.box(w, 0.05, 0.004, COLORS.white, [0, h / 2 + 0.02, -d / 2 - 0.012], [-28, 0, 0]);
      b.box(w, 0.03, 0.002, BLUE, [0, -0.045, d / 2 + 0.004]).box(0.09, 0.02, 0.002, 0x7fc4de, [0.06, 0.03, d / 2 + 0.004]).decal(0.09, 0.034, lettering('FFP2', '#1f4fa0'), [-0.055, 0.02, d / 2 + 0.006]);
      // Masken, eine schaut heraus
      for (let i = 0; i < 5; i++) b.box(0.17, 0.09, 0.012, COLORS.foil, [0, -0.01, i * 0.024 - 0.05], [6, 0, 0]);
      plate(b, rounded([[-0.075, 0], [0.075, 0], [0.06, 0.06], [0, 0.085], [-0.06, 0.06]], 0.015), 0.008, COLORS.white, [0, 0.03, 0.02], [-10, 0, 0]);
      b.line([-0.05, 0.075, 0.018], [0.05, 0.075, 0.018]);
    },

    // Sechs verpackte Overalls übereinander; im Vorschaubild zwei
    'overalls-6'(b, preview = false) {
      const n = preview ? 2 : 6;
      for (let i = 0; i < n; i++) packedSuit(b, (i - (n - 1) / 2) * 0.052, i === n - 1);
    }
  });
})();
