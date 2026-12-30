/**
 * Geräte und Bauform für Fahrerraum und Mannschaftsraum des Mehrzweckfahrzeugs 11/1 für die 3D-Ansicht der Fahrzeugkunde.
 * Aufbau und Regeln: siehe Kopf von js/vehicle-models-rc4.js. x läuft von der Front (-) zur Trennwand (+), z zur Fahrerseite (+).
 */
(function() {
  const { COLORS, plate, chequer, cloth, rounded, lettering, vest, gasDetector, cord, radioKeys, radioTop } = window.Vehicle3D.kit;
  const PAINT = 0xd62b20;
  const DARK = 0x2b323b;
  const TRIM = 0x59636f; // graue Verkleidung
  const SEAT = 0x46536a;
  const SEAT_LIGHT = 0x5d6c86;
  const GLASS = 0x9db6c7;
  const WOOD = 0xc98f45;
  const CABLE = 0xf28a1c;
  const CEE = 0x1f6fd0; // Blau der Kupplung
  const JACK = 0x3f83a8;
  const ORANGE = 0xf0581e;
  const BLUE = 0x1f6fc0;
  const AMBER = 0xffa51e;
  const NEON = 0xe2ec2f;
  const YELLOW = { color: 0xf4c81e, pocket: 0xe0b012, inner: 0x9c7a10 };
  const RED = { color: 0xcf2a24, pocket: 0xb01f1b, inner: 0x6e1412 };
  const WHITE = { color: 0xf0ede4, pocket: 0xd9d5ca, inner: 0x98958c };
  const SAFETY = { color: NEON, pocket: 0xcdd720, inner: 0x8d9418 };

  // ---------- Einbauten ----------

  // Blech mit Riffelstrichen auf der Vorderseite, Mitte p, Größe w × h
  function sheet(b, w, h, p, r) {
    const part = b.empty();
    part.box(w, h, 0.012, COLORS.steel, [0, 0, 0]);
    chequer(part, w, h, (s, t) => [s - w / 2, t - h / 2, 0.0075], 0.075);
    b.merge(part, p, r);
  }

  // Sitzplatz mit Lehne und Kopfstütze, Mitte der Sitzfläche bei x, z; way 1 blickt nach hinten, -1 nach vorn
  function seat(b, x, z, way, w = 0.46) {
    b.box(0.46, 0.13, w - 0.01, SEAT, [x, 0.42, z]).box(0.4, 0.014, w - 0.12, SEAT_LIGHT, [x + way * 0.02, 0.487, z]);
    const back = b.empty();
    back.box(0.12, 0.6, w - 0.01, SEAT, [0, 0.3, 0]).box(0.014, 0.5, w - 0.14, SEAT_LIGHT, [way * 0.062, 0.3, 0]);
    for (const q of [-0.05, 0.05]) back.cyl(0.006, 0.1, COLORS.steel, [0, 0.63, q], [90, 0, 0], { seg: 8 });
    back.box(0.09, 0.18, 0.26, TRIM, [0, 0.75, 0]).box(0.07, 0.2, 0.22, TRIM, [0, 0.75, 0]);
    b.merge(back, [x - way * 0.24, 0.46, z], [0, 0, way * 7]);
  }

  // Durchgehende Zweier- oder Dreierbank auf schwarzem Gestell
  function bench(b, x, places, way) {
    const [middle, length] = [(places[0] + places[places.length - 1]) / 2, places[0] - places[places.length - 1] + 0.47];
    b.box(0.46, 0.13, length, SEAT, [x, 0.42, middle]);
    const back = b.empty();
    back.box(0.12, 0.6, length, SEAT, [0, 0.3, 0]);
    for (const z of places) {
      b.box(0.4, 0.014, 0.44, SEAT_LIGHT, [x + way * 0.02, 0.487, z]);
      back.box(0.014, 0.5, 0.44, SEAT_LIGHT, [way * 0.062, 0.3, z - middle]);
      for (const q of [-0.05, 0.05]) back.cyl(0.006, 0.1, COLORS.steel, [0, 0.63, z - middle + q], [90, 0, 0], { seg: 8 });
      back.box(0.09, 0.18, 0.26, TRIM, [0, 0.75, z - middle]).box(0.07, 0.2, 0.22, TRIM, [0, 0.75, z - middle]);
    }
    b.merge(back, [x - way * 0.24, 0.46, middle], [0, 0, way * 7]);
    for (const z of [places[0] + 0.12, places[places.length - 1] - 0.12]) b.box(0.36, 0.34, 0.03, COLORS.black, [x, 0.18, z]).box(0.42, 0.02, 0.06, COLORS.black, [x, 0.015, z]);
    // Gurtschlösser
    for (const z of places.slice(1)) b.box(0.05, 0.07, 0.03, COLORS.black, [x - way * 0.14, 0.51, z + 0.235]).box(0.03, 0.012, 0.026, COLORS.red, [x - way * 0.14, 0.55, z + 0.235]);
  }

  // Alukiste aus Riffelblech, oben offen mit glattem Rand; Ursprung unten in der Mitte
  function crate(b, w, h, d) {
    b.box(w, 0.01, d, COLORS.steel, [0, 0.02, 0]);
    for (const s of [-1, 1]) {
      sheet(b, d, h, [s * (w / 2 - 0.006), 0.015 + h / 2, 0], [0, s * 90, 0]);
      sheet(b, w, h, [0, 0.015 + h / 2, s * (d / 2 - 0.006)], [0, s > 0 ? 0 : 180, 0]);
      b.box(0.02, 0.012, d, COLORS.alu, [s * (w / 2 - 0.004), 0.015 + h, 0]).box(w, 0.012, 0.02, COLORS.alu, [0, 0.015 + h, s * (d / 2 - 0.004)]);
    }
  }

  // Fest verbauter Funkhörer mit Anzeige und Tasten, liegt mit der Rückseite auf z = 0
  function handset(b, p, r, screen = 0x54626e) {
    const part = b.empty();
    part.box(0.062, 0.2, 0.02, COLORS.black, [0, 0, 0.01]).box(0.056, 0.19, 0.026, DARK, [0, 0, 0.03]).box(0.042, 0.045, 0.004, screen, [0, 0.055, 0.044]);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) part.box(0.01, 0.009, 0.004, COLORS.grey, [(i - 1) * 0.014, 0.018 - j * 0.017, 0.044]);
    b.merge(part, p, r);
  }

  // Telefonhörer in seiner Halterung
  function receiver(b, p, r) {
    const part = b.empty();
    part.box(0.06, 0.2, 0.02, COLORS.black, [0, 0, 0.01]).box(0.04, 0.15, 0.024, DARK, [0, 0, 0.05]);
    for (const s of [-1, 1]) part.box(0.054, 0.055, 0.04, DARK, [0, s * 0.085, 0.036]);
    b.merge(part, p, r);
  }

  // Lageplan an der Trennwand: frei gezeichnete Flächen und Wege, kein echter Plan
  function drawMap(b, x) {
    b.box(0.012, 0.98, 1.72, COLORS.white, [x, 1.0, 0]);
    const spots = [[0.62, 1.32, 5], [0.5, 1.22, -12], [0.36, 1.34, 20], [0.2, 1.26, -8], [0.05, 1.36, 14], [-0.1, 1.24, -18], [-0.2, 1.38, 6], [0.42, 1.42, 0], [0.12, 1.12, 10], [-0.3, 1.14, -10], [-0.44, 1.3, 16], [-0.42, 1.42, -6]];
    for (const [z, y, turn] of spots) b.box(0.004, 0.035, 0.1, 0x6fa84f, [x - 0.008, y, z], [turn, 0, 0]).box(0.004, 0.06, 0.03, 0x8fbf6d, [x - 0.008, y - 0.02, z + 0.04], [turn, 0, 0]);
    b.tube([[x - 0.008, 1.05, 0.7], [x - 0.008, 1.28, 0.56], [x - 0.008, 1.18, 0.24], [x - 0.008, 1.3, 0], [x - 0.008, 1.17, -0.24], [x - 0.008, 1.45, -0.5]], 0.004, COLORS.grey);
    b.box(0.004, 0.3, 0.16, 0xe3e8ec, [x - 0.008, 1.29, -0.68]);
    for (let i = 0; i < 6; i++) b.line([x - 0.012, 1.4 - i * 0.04, -0.62], [x - 0.012, 1.4 - i * 0.04, -0.74], COLORS.grey);
    for (const [z, y] of [[0.75, 1.44], [0.3, 1.44], [-0.55, 1.05], [-0.8, 1.44]]) b.cyl(0.014, 0.01, PAINT, [x - 0.012, y, z], [0, 90, 0], { seg: 12 });
  }

  // Tisch mit Holzkante und verchromtem Fuß, an der Wand das Pult mit den vier Funkhörern
  function drawTable(b) {
    const top = [[-0.3, 0.87], [-0.3, 0.02], [-0.17, -0.1], [0.17, -0.1], [0.3, 0.02], [0.3, 0.87]];
    const flat = (points, thick, color, y) => plate(b, points.map(([x, z]) => [x, -z]).reverse(), thick, color, [0.63, y, 0], [-90, 0, 0]);
    flat(top, 0.034, WOOD, 0.715);
    flat(top.map(([x, z]) => [x * 0.96, 0.4 + (z - 0.4) * 0.97]), 0.006, COLORS.white, 0.734);
    b.cyl(0.028, 0.7, COLORS.steel, [0.63, 0.35, 0.06], [90, 0, 0], { seg: 20 }).cyl(0.07, 0.012, COLORS.steel, [0.63, 0.016, 0.06], [90, 0, 0], { seg: 24 });
    for (const [x, z, w] of [[0.7, 0.33, 0.26], [0.6, 0.55, 0.22]]) b.box(w, 0.003, 0.17, 0xe7ecf0, [x, 0.739, z]);
    b.box(0.1, 0.004, 0.03, 0x4c7fc4, [0.66, 0.741, 0.27]);
    // Unterschrank und schräges Pult
    b.box(0.56, 0.5, 0.2, DARK, [0.63, 0.45, 0.77]);
    const desk = b.empty();
    desk.box(0.6, 0.27, 0.02, TRIM, [0, 0, 0]);
    handset(desk, [0.23, 0.01, 0.01]);
    handset(desk, [0.12, 0.01, 0.01]);
    handset(desk, [-0.01, 0.01, 0.01], undefined, 0xf0b27c);
    receiver(desk, [-0.17, 0.01, 0.01]);
    for (const x of [0.23, 0.12, -0.01]) cord(desk, [x, -0.09, 0.04], [x - 0.07, -0.11, 0.035], 0.03);
    cord(desk, [-0.17, -0.1, 0.04], [-0.26, 0.08, 0.02], 0.1);
    for (const x of [-0.09, -0.26]) desk.cyl(0.012, 0.02, COLORS.black, [x, 0.09, 0.02], undefined, { seg: 12 });
    b.merge(desk, [0.63, 0.86, 0.79], [0, 180, 0]).box(0.6, 0.27, 0.05, DARK, [0.63, 0.86, 0.83]);
    // Halterung des analogen Handfunkgeräts an der Seite des Pults
    b.box(0.012, 0.15, 0.08, COLORS.black, [0.324, 0.79, 0.78]).box(0.07, 0.012, 0.08, COLORS.black, [0.285, 0.715, 0.78]);
  }

  // Aktenschrank an der Schiebetür: eine Schublade, zwei Türen
  function drawCabinet(b) {
    b.box(0.34, 0.98, 0.62, 0xc3c9cf, [1.37, 0.51, -0.55]).box(0.36, 0.02, 0.64, 0xdfe3e7, [1.37, 1.01, -0.55]);
    for (const [y, h] of [[0.9, 0.17], [0.6, 0.4], [0.22, 0.34]]) b.box(0.012, h, 0.58, 0xd5dade, [1.196, y, -0.55]).cyl(0.014, 0.02, COLORS.steel, [1.182, y + h * 0.3, -0.34], [0, 90, 0], { seg: 14 });
  }

  // Mannschaftsraum: Bänke gegenüber, Tisch, Schrank und Lageplan; am ganzen Fahrzeug zeichnet ihn der Innenraum
  function drawRoom(b) {
    b.box(1.88, 0.02, 1.76, COLORS.steel, [0.62, -0.005, 0]);
    chequer(b, 1.8, 1.7, (s, t) => [-0.28 + s, 0.008, -0.85 + t], 0.08);
    b.box(1.2, 0.012, 0.14, DARK, [0.44, 0.012, -0.8]);
    bench(b, 0, [0.61, 0.14, -0.33], 1);
    bench(b, 1.18, [0.61, 0.14], -1);
    drawMap(b, 1.535);
    drawCabinet(b);
    drawTable(b);
  }

  // Seitenwand der Fahrerseite mit zwei Fenstern, nur in der eigenen Ansicht
  function drawWall(b) {
    sheet(b, 1.84, 0.6, [0.62, 0.3, 0.885], [0, 180, 0]);
    b.box(1.88, 0.12, 0.03, PAINT, [0.62, 0.66, 0.89]).box(1.88, 0.1, 0.03, PAINT, [0.62, 1.42, 0.89]);
    for (const x of [-0.27, 0.62, 1.51]) b.box(0.09, 0.7, 0.03, PAINT, [x, 1.05, 0.89]);
    b.box(1.8, 0.68, 0.008, GLASS, [0.62, 1.05, 0.895]);
  }

  // Konsole zwischen den Vordersitzen, von hinten nach vorn ansteigend: Schalter, Hörer, roter Schlüsselkasten, Ablage und offenes Fach
  function drawConsole(b) {
    b.box(0.36, 0.42, 0.3, DARK, [-0.96, 0.21, 0]);
    const top = b.empty();
    top.box(0.4, 0.016, 0.31, TRIM, [0, 0, 0]);
    for (let i = 0; i < 9; i++) top.box(0.045, 0.014, 0.022, COLORS.black, [-0.165, 0.014, 0.125 - i * 0.031]).box(0.018, 0.003, 0.016, i % 3 === 1 ? 0xf0b429 : 0x3fae6a, [-0.155, 0.0225, 0.125 - i * 0.031]);
    for (let i = 0; i < 3; i++) top.box(0.045, 0.014, 0.022, COLORS.black, [-0.1, 0.014, 0.12 - i * 0.027]).box(0.018, 0.003, 0.016, i ? 0x3fae6a : 0xf0b429, [-0.09, 0.0225, 0.12 - i * 0.027]);
    top.box(0.05, 0.016, 0.05, 0xd9d5c8, [-0.1, 0.014, 0.015]).box(0.045, 0.014, 0.03, DARK, [-0.04, 0.014, 0.01]).cyl(0.009, 0.004, 0x58b4e8, [-0.045, 0.023, 0.01], [90, 0, 0], { seg: 14 });
    handset(top, [0.03, 0.008, 0.1], [-90, 0, 90]);
    receiver(top, [0, 0.008, -0.11], [-90, 0, 90]);
    // Roter Metallkasten mit elektronischem Schließzylinder
    top.box(0.13, 0.05, 0.12, PAINT, [0.1, 0.03, 0]).cyl(0.017, 0.045, COLORS.steel, [0.13, 0.075, -0.015], [90, 0, 0], { front: 0.015, seg: 20 });
    b.merge(top, [-0.95, 0.44, 0], [0, 0, -5]);
    // Ablage mit Feuchttüchern, dahinter das offene Fach
    for (const [x, w] of [[-0.7, 0.16], [-0.555, 0.13]]) {
      b.box(w, 0.012, 0.3, DARK, [x, 0.25, 0]);
      for (const s of [-1, 1]) b.box(w, 0.16, 0.012, x < -0.6 ? DARK : COLORS.steel, [x, 0.33, s * 0.15]).box(0.012, 0.16, 0.3, x < -0.6 ? DARK : COLORS.steel, [x + s * w / 2, 0.33, 0]);
    }
    b.box(0.28, 0.24, 0.24, DARK, [-0.63, 0.12, 0]);
    b.box(0.1, 0.05, 0.19, COLORS.white, [-0.7, 0.38, 0.03]).box(0.055, 0.008, 0.08, 0x8ccf4d, [-0.7, 0.409, 0.03]);
    // Halterungen der drei Handfunkgeräte an der Vorderkante
    b.box(0.04, 0.05, 0.3, COLORS.black, [-1.155, 0.3, 0]);
  }

  // Fahrerraum mit Armaturenbrett, Sitzen, Konsole und dem offenen Staufach im Fußraum
  function drawCockpit(b) {
    const floor = 0x4a525c;
    b.box(0.17, 0.02, 1.76, floor, [-1.435, -0.005, 0]).box(0.61, 0.02, 1.76, floor, [-0.625, -0.005, 0]).box(0.42, 0.02, 1.1, floor, [-1.14, -0.005, 0.33]).box(0.42, 0.02, 0.13, floor, [-1.14, -0.005, -0.815]);
    // Staufach: rote Karosserie, schwarze Klappe hochgestellt
    b.box(0.42, 0.012, 0.54, PAINT, [-1.14, -0.19, -0.485]);
    for (const s of [-1, 1]) b.box(0.012, 0.18, 0.54, s < 0 ? DARK : PAINT, [-1.14 + s * 0.214, -0.1, -0.485]).box(0.42, 0.18, 0.012, s < 0 ? DARK : PAINT, [-1.14, -0.1, -0.485 + s * 0.274]);
    b.box(0.06, 0.05, 0.1, PAINT, [-1.14, -0.16, -0.42]);
    b.box(0.014, 0.42, 0.54, COLORS.black, [-1.375, 0.21, -0.485], [0, 0, 6]).box(0.006, 0.34, 0.46, DARK, [-1.363, 0.21, -0.485], [0, 0, 6]);
    // Vordersitze mit Kasten
    for (const z of [-0.47, 0.47]) b.box(0.36, 0.34, 0.36, DARK, [-0.66, 0.17, z]);
    seat(b, -0.66, 0.47, -1, 0.5);
    seat(b, -0.66, -0.47, -1, 0.5);
    drawConsole(b);
    // Armaturenbrett mit Mittelkonsole, Lüftern und Handschuhfach
    b.box(0.16, 0.26, 1.74, TRIM, [-1.47, 0.62, 0]).box(0.2, 0.04, 1.76, DARK, [-1.46, 0.765, 0]).box(0.16, 0.5, 0.36, DARK, [-1.45, 0.26, 0]);
    b.box(0.008, 0.13, 0.4, SEAT, [-1.387, 0.59, -0.5]).box(0.012, 0.018, 0.08, COLORS.black, [-1.383, 0.63, -0.5]);
    for (const z of [-0.8, -0.08, 0.08, 0.8]) b.cyl(0.04, 0.012, COLORS.black, [-1.387, 0.69, z], [0, 90, 0], { seg: 20 });
    for (const z of [-0.1, 0, 0.1]) b.cyl(0.026, 0.02, COLORS.black, [-1.38, 0.59, z], [0, 90, 0], { seg: 18 });
    b.box(0.01, 0.05, 0.22, COLORS.black, [-1.367, 0.4, 0]).box(0.05, 0.1, 0.3, DARK, [-1.42, 0.83, 0.47]);
    // Lenkrad und Schalthebel
    const wheel = b.empty();
    wheel.ring(0.185, 0.014, COLORS.black, [0, 0, 0]).cyl(0.055, 0.03, DARK, [0, 0, 0], undefined, { seg: 22 }).box(0.34, 0.03, 0.014, DARK, [0, 0, 0]).box(0.03, 0.17, 0.014, DARK, [0, -0.09, 0]);
    b.merge(wheel, [-1.24, 0.74, 0.47], [-28, 90, 0]).tube([[-1.4, 0.66, 0.47], [-1.25, 0.735, 0.47]], 0.024, DARK);
    b.tube([[-1.37, 0.5, 0.13], [-1.28, 0.56, 0.12]], 0.012, DARK).cyl(0.024, 0.05, COLORS.black, [-1.27, 0.57, 0.12], [90, 0, 0], { seg: 16 });
  }

  // Geöffnete Beifahrertür mit Fenster, Armlehne und Türtasche; Innenseite zeigt nach hinten
  function drawDoor(b) {
    const part = b.empty();
    part.box(1, 0.78, 0.05, PAINT, [0, 0.26, 0]).box(0.94, 0.7, 0.02, TRIM, [0, 0.28, 0.03]);
    for (const x of [-0.475, 0.475]) part.box(0.05, 0.72, 0.05, PAINT, [x, 1.0, 0]);
    part.box(1, 0.05, 0.05, PAINT, [0, 1.36, 0]).box(0.9, 0.68, 0.01, GLASS, [0, 1.0, 0]);
    part.box(0.5, 0.05, 0.07, DARK, [0.1, 0.44, 0.06]).box(0.1, 0.035, 0.02, COLORS.steel, [0.32, 0.55, 0.045]).cyl(0.09, 0.012, DARK, [-0.3, 0.26, 0.042], undefined, { seg: 26 });
    part.box(0.62, 0.15, 0.012, TRIM, [0.12, 0.09, 0.15]).box(0.62, 0.012, 0.11, TRIM, [0.12, 0.02, 0.1]);
    for (const x of [-0.19, 0.43]) part.box(0.012, 0.15, 0.11, TRIM, [x, 0.09, 0.1]);
    b.merge(part, [-1.36, 0, -1.42], [0, 90, 0]);
  }

  // ---------- Geräte ----------

  // Zusammengerollte Weste mit Leuchtstreifen, Klettfläche und Trageschlaufe, liegt entlang x
  function rolled(b, { color }, w = 0.28) {
    cloth(b, [w, 0.1, 0.12], color, [0, 0, 0], { r: [0, 4, 0] });
    cloth(b, [w * 0.6, 0.07, 0.11], color, [-w * 0.12, 0.045, 0.012], { r: [0, -10, 8] });
    for (const [from, to, paint] of [[0.35, 0.5, NEON], [0.5, 0.6, COLORS.foil], [0.6, 0.75, NEON]]) cloth(b, [w, 0.1, 0.12], paint, [0, 0, 0], { from, to, r: [0, 4, 0] });
    b.box(0.09, 0.03, 0.006, COLORS.black, [-0.05, 0.05, 0.072], [-20, -8, 6]);
    b.tube([[-0.08, 0.07, 0.04], [-0.06, 0.06, 0.085], [-0.01, 0.0, 0.095], [0.03, 0.03, 0.08], [0.02, 0.07, 0.05]], 0.005, color);
  }

  // Analoges Handfunkgerät: Lautsprecher mit Querrippen, glatter Akku, zwei Drehknöpfe und lange Antenne
  function analogRadio(b) {
    b.box(0.066, 0.075, 0.042, COLORS.black, [0, 0.038, 0]).box(0.06, 0.105, 0.04, DARK, [0.002, -0.052, 0]).box(0.008, 0.045, 0.026, DARK, [-0.036, 0.025, 0]);
    for (const y of [0.06, 0.053, 0.043, 0.036, 0.026, 0.019]) b.box(0.05, 0.003, 0.004, TRIM, [0.002, y, 0.0215]);
    b.cyl(0.0095, 0.022, DARK, [-0.02, 0.086, 0], [90, 0, 0], { seg: 14 }).cyl(0.009, 0.026, DARK, [0, 0.088, 0], [90, 0, 0], { seg: 14 });
    b.cyl(0.0085, 0.03, COLORS.black, [0.022, 0.09, 0], [90, 0, 0], { seg: 12 }).cyl(0.006, 0.15, COLORS.black, [0.022, 0.165, 0], [90, 0, 0], { seg: 12 }).cyl(0.007, 0.014, DARK, [0.022, 0.24, 0], [90, 0, 0], { seg: 12 });
    b.cyl(0.003, 0.004, ORANGE, [0.024, 0.077, 0.015], [90, 0, 0], { seg: 8 });
  }

  // Digitales Handfunkgerät mit farbigem Tastenfeld; am Stecker rechts hängt das Lautsprecher-Mikrofon
  function digitalRadio(b, x, front) {
    const part = b.empty();
    part.box(0.066, 0.075, 0.034, COLORS.black, [0, 0.038, 0]).box(0.058, 0.09, 0.032, COLORS.black, [0.002, -0.044, 0]);
    part.box(0.05, 0.046, 0.003, DARK, [0.002, 0.026, 0.018]).box(0.041, 0.034, 0.003, 0xb9c2b2, [0.002, 0.026, 0.02]);
    for (let i = 0; i < 4; i++) part.box(0.002, 0.009, 0.003, TRIM, [i * 0.004 - 0.004, 0.064, 0.018]);
    part.box(0.05, 0.084, 0.004, front, [0.002, -0.044, 0.0165]);
    radioKeys(part, -0.002, 0.0195);
    radioTop(part);
    cord(part, [0.047, 0.088, 0], [0.06, -0.02, 0.012], -0.02);
    part.box(0.034, 0.055, 0.022, DARK, [0.058, -0.048, 0.012]).cyl(0.007, 0.004, AMBER, [0.058, -0.032, 0.024], undefined, { seg: 14 });
    for (let i = 0; i < 3; i++) part.box(0.02, 0.0025, 0.003, TRIM, [0.058, -0.05 - i * 0.007, 0.0235]);
    b.merge(part, [x, 0, 0], [0, 0, 0]);
  }

  // Blauer Stempelwagenheber, liegt auf der Seite: links die Auflage, rechts die Fußplatte, oben die Pumpe
  function jack(b, color) {
    b.cyl(0.042, 0.17, color, [0, 0, 0], [0, 90, 0], { seg: 26 }).cyl(0.032, 0.03, color, [-0.095, 0, 0], [0, 90, 0], { seg: 22 }).cyl(0.02, 0.025, COLORS.steel, [-0.12, 0, 0], [0, 90, 0], { seg: 18 });
    b.box(0.012, 0.075, 0.05, color, [-0.137, 0, 0]);
    for (const s of [-1, 1]) b.box(0.03, 0.014, 0.05, color, [-0.15, s * 0.034, 0], [0, 0, s * -30]);
    b.box(0.022, 0.13, 0.11, color, [0.095, 0.012, 0]).box(0.075, 0.055, 0.002, COLORS.white, [0.025, 0, 0.0425]).box(0.02, 0.03, 0.003, DARK, [0.01, 0, 0.043]).box(0.025, 0.02, 0.003, DARK, [0.042, 0.005, 0.043]);
    b.cyl(0.016, 0.1, color, [0.04, 0.055, 0.01], [0, 90, 0], { seg: 16 }).cyl(0.007, 0.06, COLORS.steel, [-0.035, 0.055, 0.01], [0, 90, 0], { seg: 10 });
    b.box(0.07, 0.028, 0.03, color, [-0.07, 0.05, 0.01], [0, 0, 28]).cyl(0.014, 0.04, color, [-0.075, 0.068, 0.01], undefined, { seg: 14 });
  }

  // Legt die Weste einer Führungskraft an: zusammengerollt im Fahrzeug, im Vorschaubild ausgebreitet
  const roleVest = (colors) => (b, preview = false) => (preview ? vest(b, false, colors) : rolled(b, colors));

  Object.assign(window.Vehicle3D.kit, { sheet, cabSeat: seat, handset, digitalRadio, jack }); // auch für js/vehicle-models-hab.js

  window.Vehicle3D.addModels({
    // Mannschaftsraum und Fahrerraum für das ganze Fahrzeug; den Fahrerraum sieht man dort nur bei „Durchblick“
    'room-mzf'(b) {
      drawRoom(b);
      drawCockpit(b);
    },

    // Fahrerraum und Mannschaftsraum ohne Dach; am Fahrzeug (alone = false) zeichnet js/vehicle-body-mzf.js den Raum
    'bay-mzf-cab'(b, alone = false) {
      if (!alone) return;
      drawRoom(b);
      drawWall(b);
      drawCockpit(b);
      drawDoor(b);
    },

    // Kleine Kiste unter der Zweierbank: vorn Klappgriff, Spannverschluss und Schild
    'crate-mzf-cable'(b) {
      const front = 0.18;
      crate(b, 0.32, 0.24, front * 2);
      b.box(0.13, 0.05, 0.006, COLORS.alu, [0.05, 0.2, front + 0.003]).tube([[0, 0.21, front + 0.006], [0, 0.175, front + 0.022], [0.1, 0.175, front + 0.022], [0.1, 0.21, front + 0.006]], 0.006, COLORS.black);
      b.box(0.12, 0.06, 0.004, 0xe9e4c8, [0.05, 0.11, front + 0.002]).box(0.03, 0.05, 0.012, COLORS.steel, [-0.11, 0.13, front + 0.006]).box(0.014, 0.05, 0.014, COLORS.red, [-0.11, 0.14, front + 0.018]);
    },

    // Größere Kiste für die Warnwesten unter der Dreierbank
    'crate-mzf-vests'(b) {
      crate(b, 0.4, 0.26, 0.36);
    },

    // Drei digitale Handfunkgeräte nebeneinander: schwarz, orange (Repeater) und blau (Gruppenführer)
    'hand-radios-3'(b) {
      [DARK, ORANGE, BLUE].forEach((front, i) => digitalRadio(b, i * 0.125 - 0.14, front));
    },

    // Analoges Handfunkgerät
    'hand-radio-analog': analogRadio,

    // Weste Gruppenführer mit CO-Warngerät an der Brust, hängt über der Lehne
    'vest-group-leader'(b, preview = false) {
      vest(b);
      if (preview) gasDetector(b, [0.4, -0.16, 0.08], [0, 0, 0], 2.2);
      else gasDetector(b, [0.155, 0.155, 0.036], [0, 0, 0], 1.1);
    },

    'vest-incident-commander': roleVest(YELLOW),
    'vest-platoon-leader': roleVest(RED),
    'vest-breathing-control': roleVest(WHITE),

    // Sieben Warnwesten, gefaltet übereinander; im Vorschaubild eine ausgebreitet
    'safety-vests-7'(b, preview = false) {
      if (preview) { vest(b, false, SAFETY); return; }
      for (let i = 0; i < 7; i++) {
        const [p, r] = [[(i % 2) * 0.008 - 0.004, i * 0.023 - 0.07, 0], [0, (i % 3 - 1) * 4, 0]];
        cloth(b, [0.21, 0.026, 0.23], NEON, p, { r });
        cloth(b, [0.21, 0.026, 0.23], COLORS.foil, p, { from: 0.1, to: 0.4, r });
      }
    },

    // Einspeisekabel: orange Leitung in Ringen, dunkler Schutzkontaktstecker, blaue Kupplung, blaues Klettband
    'feed-cable'(b) {
      const coil = [];
      for (let i = 0; i <= 200; i++) {
        const [a, wave] = [i * Math.PI / 20, i * 0.31];
        coil.push([Math.cos(a) * (0.112 + 0.013 * Math.sin(wave)), Math.sin(a) * (0.112 + 0.013 * Math.cos(wave * 1.3)), 0.024 * Math.sin(wave * 0.9)]);
      }
      b.tube(coil, 0.0065, CABLE);
      b.box(0.03, 0.05, 0.075, 0x27408f, [-0.082, -0.082, 0], [0, 0, 45]);
      // Stecker im Ring
      b.tube([[0.03, 0.105, 0.02], [0.05, 0.05, 0.035], [0.03, 0.0, 0.035]], 0.0065, CABLE);
      const plug = b.empty();
      plug.cyl(0.02, 0.045, DARK, [0, 0, 0], [90, 0, 0], { seg: 18 }).cyl(0.011, 0.04, DARK, [0, 0.04, 0], [90, 0, 0], { seg: 14 });
      for (const s of [-1, 1]) plug.cyl(0.0028, 0.022, COLORS.steel, [s * 0.009, -0.033, 0], [90, 0, 0], { seg: 8 });
      b.merge(plug, [0.015, -0.035, 0.035], [0, 0, -25]);
      // Kupplung mit Klappdeckel
      b.tube([[0, -0.115, 0.02], [0.06, -0.11, 0.035], [0.1, -0.075, 0.04]], 0.0065, CABLE);
      const socket = b.empty();
      socket.cyl(0.018, 0.035, COLORS.grey, [0, -0.045, 0], [90, 0, 0], { seg: 16 }).cyl(0.023, 0.06, CEE, [0, 0, 0], [90, 0, 0], { seg: 20 }).cyl(0.03, 0.035, CEE, [0, 0.045, 0], [90, 0, 0], { seg: 20 }).box(0.055, 0.01, 0.055, CEE, [0, 0.068, 0.006], [12, 0, 0]);
      b.merge(socket, [0.115, -0.03, 0.042], [0, 0, -20]);
    },

    'bottle-jack-blue'(b) { jack(b, JACK); }
  });
})();
