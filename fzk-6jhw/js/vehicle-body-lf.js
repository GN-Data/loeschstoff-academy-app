/**
 * Löschfahrzeug 41/1 für die 3D-Ansicht der Fahrzeugkunde (Issue #10), gezeichnet aus Grundkörpern.
 * Maße in Metern: Länge 8,68 mit den Haspeln am Heck (7,70 ohne), Breite 2,53, Höhe 3,35, Reifen 305/70 R22,5; alles andere ist nach Fotos geschätzt.
 * x von der Front (-4,34) zu den Haspeln (+4,34), y ab Straße, z zur Fahrerseite (+) und Beifahrerseite (-).
 * Getrennte Teile wie beim Gerätewagen: base (Fahrgestell, Rahmen), cladding (Fahrerhaus, Dachkästen), shell (Wände und Dach des Aufbaus),
 * inside (leere Gerätefächer und Kabine), lining (Verkleidung innen), doors (Kabinentüren, Rollläden und Klappen).
 */
(function() {
  const { COLORS, DEG, plate, clip, rounded, loft, lettering, dot, truckWheel } = window.Vehicle3D.kit;
  const RED = 0xd62b20;
  const LIME = 0xf0ee22; // Leuchtgelb der Streifen und Schriftzüge
  const WHITE = 0xf1f4f6;
  const DARK = 0x2b323b;
  const SEAT = 0x3b444f;
  const GLASS = 0x6d8ba1;
  const GLINT = 0x9db6c7;
  const BLUE = 0x2b7bff;
  const AMBER = 0xff9d1e;
  const LAMP = 0xfff3c4;
  const TAIL = 0xb3261e;
  const PRINT = '#F0EE22'; // Farbe der gelben Aufkleber
  const PALE = '#F6EE8E'; // Schriftzug an der Front
  const HALF = 1.265; // halbe Breite des Aufbaus
  const CAB = 1.21; // halbe Breite des Fahrerhauses
  const CAB_REAR = -0.98;
  const CAB_TOP = 2.78;
  const FRONT_AXLE = -2.86;
  const REAR_AXLE = 1.38;
  const TIRE = 0.49;
  const [BOX, REAR, TOP] = [-0.89, 3.36, 2.95]; // Aufbau
  const SHUT_TOP = 2.62;
  // Türen der Kabine: vorn, hinten, unten, oben; die Scharniere sitzen vorn
  const CAB_DOORS = { front: [-4.06, -2.86, 1.0, 2.66], rear: [-2.18, -1.3, 0.88, 2.66] };
  // Rollläden an den Seiten: Anfang, Ende, Unterkante; die Fächer liegen auf beiden Seiten gleich.
  // Über der Höhe wall fehlt die Rückwand, dort reichen Auszüge quer durch das Fahrzeug
  const LOCKERS = [
    { names: ['G1', 'G2'], x0: -0.8, x1: 0.78, y0: 0.46, back: 0.02, wall: 1.28 },
    { names: ['G3', 'G4'], x0: 0.84, x1: 2.02, y0: 1.15, back: 0.62 },
    { names: ['G5', 'G6'], x0: 2.08, x1: 3.3, y0: 1.07, back: 0.56, wall: 2.18 }
  ];
  const GR = { half: 0.5, y0: 1.07 }; // Rollladen am Heck
  const PUMP = 2.3; // Vorderwand des Pumpenraums
  const flapBounds = (s) => ({ x0: 2.1, x1: s > 0 ? 3.02 : 2.9, y0: 0.53, y1: 1.0 }); // Klappfächer hinter den Hinterrädern; rechts kürzer, weil dahinter zwei Abgänge liegen

  const FLOOR = 2.76; // begehbares Dach, liegt tiefer als die rote Dachkante
  // Dachkästen aus Riffelblech, side ist die Fahrzeugseite; der Deckel dreht sich um die äußere Kante und nimmt die Leiter mit
  const ROOF_BOXES = {
    'Dachbox links': { side: 1, x0: -0.84, x1: 2.2 },
    'Dachbox rechts': { side: -1, x0: -0.84, x1: 3.26 }
  };
  const [BOX_IN, BOX_OUT, LID] = [0.58, 1.2, 3.02]; // Kasten innen und außen, Höhe des Deckels

  // ---------- Hilfen ----------

  const rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

  // Kasten aus seinen Grenzen in x, y und z
  function block(b, [x0, x1], [y0, y1], [z0, z1], color) {
    return b.box(x1 - x0, y1 - y0, z1 - z0, color, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
  }

  // Kurze schräge Striche wie auf Riffelblech
  function tread(b, w, h, at, step = 0.1, color = COLORS.aluDark) {
    const [n, m] = [Math.max(1, Math.round(w / step)), Math.max(1, Math.round(h / step))];
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const [s, t, d] = [(i + 0.5) * w / n, (j + 0.5) * h / m, (i + j) % 2 ? 0.02 : -0.02];
      b.line(at(s - 0.02, t - d), at(s + 0.02, t + d), color);
    }
  }

  // Platte quer zum Fahrzeug, Punkte in z/y, von x aus um thick nach vorn
  function cross(b, points, x, thick, color) {
    const shape = new b.T.Shape(points.map(([z, y]) => new b.T.Vector2(z, y)));
    return b.add(new b.T.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false }), color, [x, 0, 0], [0, -90, 0]);
  }

  // Aufkleber auf beiden Seiten an derselben Stelle, überall von links nach rechts lesbar
  function sideDecal(b, w, h, paint, x, y, half) {
    b.decal(w, h, paint, [x, y, half]).decal(w, h, paint, [x, y, -half], [0, 180, 0]);
  }

  // Gitterrost: schwarze oder verzinkte Trittstufe mit Löchern, Mitte p, Maße [Länge, Höhe, Tiefe]
  function grating(b, [w, h, d], p, color, hole, [nx, nz]) {
    b.box(w, h, d, color, p);
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const [x, z] = [p[0] + ((i + 0.5) / nx - 0.5) * w * 0.94, p[2] + ((j + 0.5) / nz - 0.5) * d * 0.9];
      b.add(new b.T.CircleGeometry(Math.min(w / nx, d / nz) * 0.3, 10), hole, [x, p[1] + h / 2 + 0.003, z], [-90, 0, 0], false);
    }
  }

  // ---------- Fahrerhaus ----------

  // Seitenscheibe mit dunklem Gummirand und Glanzstreifen, z ist die Fahrzeugseite
  function pane(b, z, points, glint = []) {
    const out = z * (CAB + 0.004);
    plate(b, rounded(points, 0.09), 0.016, DARK, [0, 0, out]);
    const [cx, cy] = [0, 1].map((k) => points.reduce((sum, p) => sum + p[k], 0) / points.length);
    plate(b, rounded(points.map(([x, y]) => [x + (x > cx ? -0.032 : 0.032), y + (y > cy ? -0.032 : 0.032)]), 0.07), 0.024, GLASS, [0, 0, out]);
    for (const [x, w] of glint) plate(b, [[x, 2.02], [x + w, 2.02], [x + w + 0.2, 2.5], [x + 0.2, 2.5]], 0.028, GLINT, [0, 0, out]);
  }

  // Gelbe Streifen der Kabine: zwei spitze Keile und die Leiter aus neun Feldern am hinteren Ende
  const WEDGES = [[[-2.71, 1.5], [-1.3, 1.7], [-1.3, 1.86]], [[-2.83, 1.45], [-1.35, 1.5], [-1.33, 1.625]]];
  const LADDER = Array.from({ length: 9 }, (_, i) => {
    const [y0, y1] = [0.92 + i * 0.2, 1.075 + i * 0.2];
    const left = (y) => -1.46 + (y - 0.92) * 0.235;
    return [[left(y0), y0], [-1.02, y0], [-1.02, y1], [left(y1), y1]];
  });

  // Streifen zwischen x0 und x1 auf der Seite z
  function cabStripes(b, z, x0, x1) {
    for (const shape of [...WEDGES, ...LADDER]) {
      const part = clip(clip(shape, 1, 0, x1), -1, 0, -x0);
      if (part.length > 2) plate(b, part, 0.012, LIME, [0, 0, z * (CAB + 0.004)]);
    }
  }

  // Muldengriff mit schwarzem Bügel
  function doorHandle(b, z, x) {
    const out = z * (CAB + 0.004);
    plate(b, rounded(rect(x - 0.11, x + 0.05, 1.35, 1.52), 0.04), 0.012, 0xb9231a, [0, 0, out]);
    b.box(0.23, 0.045, 0.045, DARK, [x - 0.03, 1.435, z * (CAB + 0.026)]).cyl(0.012, 0.01, COLORS.steel, [x + 0.065, 1.435, z * (CAB + 0.05)]);
  }

  // Kabinentür name auf der Seite z mit Verkleidung innen; Ursprung ist hinge
  function drawCabDoor(target, name, z, hinge = [0, 0, 0]) {
    const b = target.empty();
    const [x0, x1, y0, y1] = CAB_DOORS[name];
    const front = name === 'front';
    const [mid, inside] = [(x0 + x1) / 2, z * (CAB - 0.056)];
    plate(b, rect(x0 + 0.004, x1 - 0.004, y0 + 0.004, y1 - 0.004), 0.05, RED, [0, 0, z * (CAB - 0.025)]);
    for (const y of [1.76, 1.6]) b.line([x0, y, z * (CAB + 0.002)], [x1, y, z * (CAB + 0.002)]);
    if (front) {
      pane(b, z, [[-4.02, 1.87], [-3.98, 2.6], [-3.78, 2.6], [-3.75, 1.87]]);
      pane(b, z, [[-3.7, 1.95], [-3.7, 2.6], [-2.95, 2.6], [-2.95, 1.95]], [[-3.5, 0.13], [-3.3, 0.04]]);
      const text = (g, w, h) => {
        for (const [line, y, wide] of [['WERKFEUERWEHR', 0, 0.82], ['ISAR-AMPER-KLINIKUM', h * 0.58, 1]]) {
          g.save();
          g.translate(w * (1 - wide) / 2, y);
          lettering(line, '#E6EAEE', '700')(g, w * wide, h * 0.42);
          g.restore();
        }
      };
      b.decal(0.54, 0.12, text, [-3.36, 1.68, z * (CAB + 0.006)], [0, z > 0 ? 0 : 180, 0]);
    } else {
      pane(b, z, [[-2.09, 1.9], [-2.09, 2.6], [-1.4, 2.6], [-1.4, 1.9]], [[-1.95, 0.13], [-1.75, 0.04]]);
      cabStripes(b, z, x0 + 0.006, x1 - 0.006);
    }
    doorHandle(b, z, x1 - 0.1);
    // Innenseite: dunkle Verkleidung mit Scheibe, Armlehne und Ablage
    block(b, [x0 + 0.1, x1 - 0.1], [1.93, 2.58], [inside - 0.006, inside + 0.006], GLASS);
    block(b, [x0 + 0.04, x1 - 0.04], [y0 + 0.05, 1.88], [inside - 0.015, inside + 0.015], SEAT);
    b.box((x1 - x0) * 0.5, 0.05, 0.05, DARK, [mid, 1.7, z * (CAB - 0.09)]).box((x1 - x0) * 0.7, 0.18, 0.06, DARK, [mid, y0 + 0.2, z * (CAB - 0.095)]);
    target.merge(b, hinge.map((value) => -value), [0, 0, 0]);
  }

  // Hauptspiegel mit Weitwinkelspiegel darunter, oben am geraden Arm, unten am gebogenen Rohr
  function drawMirror(b, z) {
    const [x, at] = [-4.27, z * (CAB + 0.2)];
    const housing = (levels) => loft(b, levels.map(([y, w]) => rounded([[-0.09, -0.09], [0.05, -0.12], [0.05, 0.12], [-0.09, 0.09]], 0.07)
      .map(([px, q]) => [x + px * w, y, at - q * w * z])), DARK);
    housing([[2.2, 0.8], [2.25, 1], [2.68, 1], [2.74, 0.8]]);
    housing([[1.96, 0.8], [2.0, 1], [2.14, 1], [2.18, 0.85]]);
    b.box(0.008, 0.42, 0.18, GLASS, [x + 0.053, 2.465, at]).box(0.008, 0.13, 0.18, GLASS, [x + 0.053, 2.07, at]);
    b.tube([[x, 2.7, at - z * 0.04], [x + 0.08, 2.72, z * (CAB + 0.1)], [x + 0.26, 2.7, z * (CAB - 0.02)]], 0.02, DARK);
    b.tube([[x, 1.97, at], [x + 0.02, 1.9, at - z * 0.03], [x + 0.2, 1.78, z * (CAB + 0.09)], [x + 0.36, 1.68, z * (CAB + 0.05)]], 0.018, DARK);
    plate(b, rounded(rect(x + 0.26, x + 0.46, 1.58, 1.72), 0.04), 0.09, DARK, [0, 0, z * (CAB + 0.045)]);
  }

  // Doppelkabine: vorn und oben massiv, innen hohl; ausgespart sind die vier Türen
  function drawCab(b) {
    const wide = CAB * 2 - 0.06;
    const front = [[-4.25, 0.98], [-4.28, 1.4], [-4.27, 1.8], [-4.09, 2.62], [-4.06, 2.62], [-4.06, 0.98]];
    plate(b, front, wide, RED);
    plate(b, rect(-4.06, CAB_REAR, 0.9, 1.02), wide, RED);
    block(b, [CAB_REAR - 0.05, CAB_REAR], [0.9, 2.64], [-wide / 2, wide / 2], RED);
    // Dach mit runden Kanten, vorn über der Scheibe abfallend
    const roof = (x, high, k = 1) => {
      const [half, low] = [CAB * k, 2.62];
      return rounded([[-half, low], [half, low], [half, high], [-half, high]], 0.1).map(([z, y]) => [x, y, z]);
    };
    loft(b, [roof(-4.13, 2.665, 0.985), roof(-4.08, 2.72, 0.995), roof(-3.92, 2.77), roof(-3.7, CAB_TOP), roof(CAB_REAR, CAB_TOP)], RED);
    tread(b, 2.6, 2.1, (s, t) => [-3.65 + s, CAB_TOP + 0.002, t - 1.05], 0.13, 0x9c2018);
    // Außenhaut um die Türen
    const skin = [[-4.24, 0.98], [-4.275, 1.4], [-4.265, 1.8], [-4.08, 2.66], [CAB_REAR, 2.66], [CAB_REAR, 0.88], [-2.3, 0.88], [-2.3, 0.98]];
    const [[f0, f1, fy, ft], [r0, r1, ry]] = Object.values(CAB_DOORS);
    const parts = [
      clip(skin, 1, 0, f0), clip(clip(skin, -1, 0, -f1), 1, 0, r0), clip(skin, -1, 0, -r1),
      rect(f0, f1, ft, 2.67), rect(f0, f1, 0.98, fy), rect(r0, r1, ft, 2.67), rect(r0, r1, 0.87, ry)
    ];
    for (const z of [-1, 1]) {
      const out = z * (CAB + 0.004);
      for (const part of parts) plate(b, part, 0.05, RED, [0, 0, z * (CAB - 0.025)]);
      for (const y of [1.76, 1.6]) b.line([f1, y, z * (CAB + 0.002)], [r0, y, z * (CAB + 0.002)]).line([r1, y, z * (CAB + 0.002)], [CAB_REAR, y, z * (CAB + 0.002)]);
      // Feste Scheibe zwischen den Türen, Streifen, Regenleiste und Ecke zur Front
      pane(b, z, [[-2.79, 1.95], [-2.79, 2.6], [-2.25, 2.6], [-2.25, 1.95]], [[-2.72, 0.09]]);
      cabStripes(b, z, f1 + 0.01, r0 - 0.006);
      cabStripes(b, z, r1 + 0.006, CAB_REAR);
      b.box(3.02, 0.03, 0.025, 0xb9231a, [-2.52, 2.69, z * (CAB + 0.004)]);
      plate(b, rounded([[-4.26, 1.0], [-4.13, 1.0], [-4.13, 1.74], [-4.275, 1.74]], 0.05), 0.03, RED, [0, 0, z * (CAB + 0.006)]);
      b.line([-4.1, 1.0, out], [-4.1, 1.85, out]);
      drawMirror(b, z);
    }
    // Ladedose mit Deckel neben der hinteren Tür, Fahrerseite
    plate(b, rounded(rect(-2.55, -2.4, 1.62, 1.79), 0.02), 0.02, COLORS.steel, [0, 0, CAB + 0.006]);
    plate(b, rounded(rect(-2.53, -2.42, 1.64, 1.77), 0.015), 0.03, COLORS.grey, [0, 0, CAB + 0.006]);
    // Rampenspiegel und Kamera an der Beifahrerseite
    b.merge(b.empty().box(0.42, 0.07, 0.15, DARK, [0, 0, 0]).box(0.38, 0.012, 0.12, GLASS, [0, -0.04, 0]), [-3.35, 2.66, -CAB - 0.1], [14, 0, 0]);
    b.box(0.22, 0.07, 0.1, DARK, [-2.82, CAB_TOP + 0.02, -CAB + 0.1]);
    // Lüftung und Sicken an der Rückwand
    for (const y of [1.2, 1.35, 1.5, 2.2, 2.35, 2.5]) b.line([CAB_REAR + 0.003, y, -1.0], [CAB_REAR + 0.003, y, 1.0]);
  }

  const [SCREEN_AT, SCREEN_TILT] = [[-4.19, 2.2, 0], [0, 0, -12.4]]; // Mitte und Neigung der Frontscheibe

  // Dunkler Streifen oben und Glanzstreifen auf der Frontscheibe
  function drawShine(b) {
    const g = b.empty();
    cross(g, rounded(rect(-1.09, 1.09, 0.2, 0.37), 0.08), -0.016, 0.016, SEAT);
    for (const [z, w] of [[0.5, 0.15], [0.26, 0.045], [-0.62, 0.08]]) g.box(0.02, 0.5, w, GLINT, [-0.022, -0.08, z], [16, 0, 0]);
    b.merge(g, SCREEN_AT, SCREEN_TILT);
  }

  // Front mit Scheibe, drei Wischern, Grill mit Frontblitzern und weißer Stoßstange
  function drawFront(b) {
    const facing = [0, -90, 0];
    // Große Frontscheibe mit schwarzem Rand
    const screen = b.empty();
    cross(screen, rounded(rect(-1.15, 1.15, -0.4, 0.42), 0.13), 0, 0.02, DARK);
    cross(screen, rounded(rect(-1.09, 1.09, -0.35, 0.37), 0.1), -0.012, 0.016, GLASS);
    screen.decal(0.3, 0.12, lettering('41/1', PRINT, '800'), [-0.047, 0.275, -0.86], facing);
    for (const z of [-0.95, -0.2, 0.52]) {
      screen.box(0.02, 0.022, 0.62, DARK, [-0.04, -0.3, z + 0.2], [7, 0, 0]).box(0.025, 0.03, 0.34, DARK, [-0.045, -0.39, z + 0.42], [14, 0, 0]);
    }
    b.merge(screen, SCREEN_AT, SCREEN_TILT);
    // Rote Front: Fuge unter der Scheibe, Klappenscharniere, Schriftzug
    b.box(0.03, 0.05, 2.3, 0xb9231a, [-4.275, 1.765, 0]);
    for (const z of [-0.5, 0.75]) b.box(0.04, 0.07, 0.3, DARK, [-4.29, 1.765, z]);
    b.decal(1.62, 0.19, lettering('FEUERWEHR', PALE), [-4.288, 1.625, 0], facing);

    // Dunkler Grill mit Lamellen, Gitter in der Mitte und Markenschriftzug
    cross(b, rounded([[-0.8, 1.5], [-0.25, 1.5], [-0.12, 1.46], [0.12, 1.46], [0.25, 1.5], [0.8, 1.5], [0.76, 1.08], [-0.76, 1.08]], 0.04), -4.28, 0.025, COLORS.black);
    for (let i = 0; i < 6; i++) b.box(0.03, 0.022, 1.5 - (5 - i) * 0.012, COLORS.panel, [-4.31, 1.115 + i * 0.066, 0], [0, 0, 20]);
    for (let z = -0.42; z < 0.43; z += 0.06) b.line([-4.327, 1.1, z], [-4.327, 1.47, z], COLORS.grey);
    b.decal(0.6, 0.12, lettering('MAN', '#E6EAEE', '900'), [-4.334, 1.35, 0], facing);
    for (const s of [-1, 1]) b.box(0.05, 0.1, 0.24, DARK, [-4.325, 1.19, s * 0.6]).box(0.03, 0.075, 0.21, BLUE, [-4.345, 1.19, s * 0.6]);
    block(b, [-4.26, -4.1], [0.94, 1.08], [-1.1, 1.1], DARK);

    // Weiße Stoßstange, um die Ecken gezogen, unten zurückspringend
    const ring = (y, dx, k) => rounded([[-4.34 + dx, -1.06 * k], [-4.22 + dx, -1.245 * k], [-3.98, -1.245 * k], [-3.98, 1.245 * k], [-4.22 + dx, 1.245 * k], [-4.34 + dx, 1.06 * k]], 0.16).map(([x, z]) => [x, y, z]);
    loft(b, [ring(0.33, 0.05, 0.975), ring(0.4, 0.005, 1), ring(0.92, 0, 1), ring(0.98, 0.035, 0.985)], WHITE);
    for (const [z0, z1] of [[-0.98, -0.4], [-0.36, 0.36], [0.4, 0.98]]) tread(b, z1 - z0, 0.1, (s, t) => [-4.28 + t, 0.983, z0 + s], 0.07);
    b.line([-4.342, 0.55, -1.0], [-4.342, 0.55, 1.0]);
    // Leeres Schild in seinem Feld, zwei Trittroste, Schäkel
    for (const s of [-1, 1]) b.line([-4.343, 0.58, s * 0.39], [-4.343, 0.92, s * 0.39]);
    b.box(0.02, 0.14, 0.58, DARK, [-4.342, 0.72, 0]).box(0.02, 0.12, 0.55, COLORS.white, [-4.348, 0.72, 0]).box(0.022, 0.12, 0.045, BLUE, [-4.349, 0.72, -0.25]);
    for (const s of [-1, 1]) {
      cross(b, rounded(rect(s > 0 ? 0.05 : -0.55, s > 0 ? 0.55 : -0.05, 0.42, 0.51), 0.03), -4.336, 0.02, DARK);
      for (let i = 0; i < 8; i++) for (const y of [0.448, 0.482]) b.cyl(0.009, 0.004, COLORS.grey, [-4.358, y, s * (0.1 + i * 0.057)], [0, 90, 0], { seg: 8 });
      b.box(0.06, 0.12, 0.05, DARK, [-4.35, 0.79, s * 0.6]).ring(0.042, 0.014, COLORS.steel, [-4.385, 0.68, s * 0.6], [0, 90, 0]).cyl(0.016, 0.13, COLORS.steel, [-4.385, 0.73, s * 0.6]);
      for (const y of [0.64, 0.86]) b.cyl(0.024, 0.01, DARK, [-4.344, y, s * 0.77], [0, 90, 0]);
      // Doppelscheinwerfer mit Blinker um die Ecke, darunter der Nebelscheinwerfer
      cross(b, rounded(rect(s > 0 ? 0.82 : -1.13, s > 0 ? 1.13 : -0.82, 0.65, 0.86), 0.03), -4.316, 0.026, DARK);
      for (const q of [0.905, 1.03]) b.cyl(0.058, 0.02, LAMP, [-4.345, 0.755, s * q], [0, 90, 0]).cyl(0.03, 0.026, COLORS.white, [-4.347, 0.755, s * q], [0, 90, 0]);
      b.box(0.012, 0.2, 0.17, AMBER, [-4.272, 0.755, s * 1.19], [0, s * 53, 0]);
      b.box(0.03, 0.075, 0.26, COLORS.crate, [-4.33, 0.45, s * 0.86]).box(0.034, 0.05, 0.22, COLORS.steel, [-4.333, 0.45, s * 0.86]);
      b.box(0.05, 0.18, 0.012, AMBER, [-4.12, 0.75, s * 1.247]);
    }

    // Blaulichter, vier Dachscheinwerfer und Begrenzungsleuchten
    for (const s of [-1, 1]) beacon(b, [-3.74, CAB_TOP, s * 0.93]);
    for (const z of [-0.36, -0.12, 0.12, 0.36]) b.cyl(0.075, 0.07, COLORS.steel, [-3.95, 2.86, z], facing).cyl(0.062, 0.08, LAMP, [-3.955, 2.86, z], facing).box(0.03, 0.08, 0.03, DARK, [-3.93, 2.78, z]);
    for (const s of [-1, 1]) b.box(0.05, 0.03, 0.13, AMBER, [-4.06, 2.735, s * 1.05]);
    // Frontspiegel vorn an der Beifahrerseite
    const pod = [[-0.18, 0.3], [-0.14, 0.7], [-0.04, 1], [0.08, 0.95], [0.15, 0.55], [0.18, 0.25]];
    loft(b, pod.map(([q, w]) => Array.from({ length: 14 }, (_, i) => [-4.42 + 0.1 * w * Math.cos(i * Math.PI / 7), 2.76 + 0.06 * w * Math.sin(i * Math.PI / 7) + q * 0.35, -1.12 + q])), DARK);
    b.tube([[-4.4, 2.78, -1.1], [-4.28, 2.8, -1.1], [-4.1, 2.74, -1.08]], 0.02, DARK);
  }

  // Rundum-Blaulicht mit schwarzem Fuß, p ist die Mitte am Boden
  function beacon(b, [x, y, z]) {
    b.cyl(0.125, 0.05, DARK, [x, y + 0.025, z], [90, 0, 0]).cyl(0.108, 0.19, BLUE, [x, y + 0.145, z], [-90, 0, 0], { front: 0.1 }).cyl(0.092, 0.02, COLORS.arrow, [x, y + 0.247, z], [90, 0, 0]);
    for (const q of [0.09, 0.14, 0.19]) b.ring(0.106, 0.003, COLORS.arrow, [x, y + q, z], [90, 0, 0]);
  }

  // Weißer Radlauf vorn, Einstieg mit drei Stufen und Trittstufe unter der hinteren Tür
  function drawCabSteps(b) {
    for (const s of [-1, 1]) {
      const z = s * CAB;
      const [cx, cy] = [FRONT_AXLE, TIRE + 0.02];
      // Radlauf: oben flach, nach hinten gerundet
      const outer = [[cx - 0.7, 0.32], [cx - 0.67, 0.9], [cx - 0.5, 1.24], [cx + 0.36, 1.24], [cx + 0.58, 1.02], [cx + 0.7, 0.6], [cx + 0.7, 0.42]];
      const arch = Array.from({ length: 19 }, (_, i) => { const a = (-8 + i * 196 / 18) * DEG; return [cx + Math.cos(a) * 0.59, cy + Math.sin(a) * 0.6]; });
      plate(b, [...rounded(outer, 0.09), ...arch], 0.13, WHITE, [0, 0, z - s * 0.02]);
      b.line([cx - 0.68, 0.88, z + s * 0.047], [cx - 0.5, 0.98, z + s * 0.047]).line([cx + 0.36, 1.23, z + s * 0.047], [cx + 0.34, 1.0, z + s * 0.047]);
      b.box(1.1, 0.8, 0.03, DARK, [cx, 0.86, s * 0.8]).box(0.05, 0.08, 0.03, AMBER, [cx + 0.655, 0.56, z + s * 0.05]);
      b.box(0.02, 0.42, 0.3, COLORS.black, [cx + 0.66, 0.42, s * 1.02], [0, 0, 8]);
      // Rote Einstiegswand mit drei schwarzen Stufen
      block(b, [-3.98, -3.54], [0.36, 0.99], [s * (CAB - 0.27) - 0.02, s * (CAB - 0.27) + 0.02], RED);
      for (const y of [0.94, 0.65, 0.36]) grating(b, [0.46, 0.035, 0.25], [-3.76, y, s * (CAB - 0.12)], DARK, COLORS.grey, [7, 4]);
      // Verzinkte Trittstufe unter der hinteren Tür mit schwarzer Wange
      grating(b, [0.94, 0.03, 0.28], [-1.62, 0.43, s * (CAB - 0.1)], COLORS.steel, COLORS.aluDark, [16, 4]);
      b.box(0.96, 0.1, 0.02, DARK, [-1.62, 0.38, s * (CAB + 0.04)]);
      for (const x of [-2.0, -1.24]) b.box(0.05, 0.4, 0.05, DARK, [x, 0.6, s * (CAB - 0.24)]);
      // Dunkler Tritt zwischen Kabine und Aufbau
      grating(b, [0.32, 0.04, 0.42], [-0.96, 0.42, s * (CAB - 0.17)], DARK, COLORS.grey, [5, 7]);
    }
    // Batteriekasten auf der Fahrerseite, Auspufftopf und Ansaugung auf der Beifahrerseite
    block(b, [-2.02, -1.22], [0.5, 0.68], [0.72, 1.1], DARK);
    block(b, [-2.0, -1.24], [0.68, 0.7], [0.74, 1.12], COLORS.steel);
    b.cyl(0.17, 0.84, DARK, [-1.62, 0.68, -0.86], [0, 90, 0]);
    for (const x of [-1.95, -1.3]) b.ring(0.172, 0.012, COLORS.grey, [x, 0.68, -0.86], [0, 90, 0]);
    b.cyl(0.05, 0.03, COLORS.steel, [-1.06, 0.93, -CAB + 0.02]).box(0.16, 0.2, 0.06, DARK, [-1.06, 0.93, -CAB + 0.05]);
  }

  // Verkleidung innen, nur bei „Durchblick“ durchsichtig: Himmel, Rückwand und Scheibe der Kabine, Decken der Gerätefächer und des Pumpenraums
  function drawLining(b) {
    b.box(3.0, 0.012, 2.28, COLORS.crate, [-2.54, 2.612, 0]).box(0.012, 1.56, 2.28, COLORS.crate, [CAB_REAR - 0.03, 1.83, 0]);
    b.box(0.012, 1.58, 2.28, SEAT, [-4.052, 1.82, 0]).box(0.012, 0.62, 2.1, GLASS, [-4.044, 2.24, 0]);
    const roof = SHUT_TOP + 0.02;
    for (const { x0, x1, back } of LOCKERS) for (const s of [-1, 1]) {
      b.box(x1 - x0 + 0.02, 0.02, HALF - 0.05 - back, COLORS.alu, [(x0 + x1) / 2, roof, s * (back + HALF - 0.05) / 2]);
    }
    b.box(REAR - 0.05 - PUMP, 0.02, GR.half * 2 + 0.02, COLORS.alu, [(PUMP + REAR - 0.05) / 2, roof, 0]);
  }

  // ---------- Fahrgestell und Unterbau ----------

  function drawChassis(b) {
    // Rahmen vor und hinter G1 und G2, dazwischen reichen die Fächer bis zur Fahrzeugmitte
    for (const z of [-0.42, 0.42]) b.box(3.0, 0.24, 0.09, DARK, [-2.4, 0.78, z]).box(2.36, 0.24, 0.09, DARK, [2.04, 0.78, z]);
    for (const s of [-1, 1]) {
      truckWheel(b, FRONT_AXLE, s * 1.06, s, false, TIRE, true);
      truckWheel(b, REAR_AXLE, s * 1.1, s, true, TIRE, true);
      truckWheel(b, REAR_AXLE, s * 0.79, s, true, TIRE, true);
      // Weißes Radlaufblech unter G3 und G4 mit eckigem Ausschnitt
      const [x0, x1, z] = [0.81, 2.05, s * (HALF - 0.02)];
      const cut = [[REAR_AXLE + 0.6, 0.42], [REAR_AXLE + 0.58, 0.72], [REAR_AXLE + 0.3, 1.02], [REAR_AXLE - 0.3, 1.02], [REAR_AXLE - 0.55, 0.78], [REAR_AXLE - 0.545, 0.42]];
      plate(b, [[x0, 0.42], [x0, 1.12], [x1, 1.12], [x1, 0.42], ...rounded(cut, 0.12)], 0.05, WHITE, [0, 0, z]);
      b.box(0.13, 0.04, 0.03, AMBER, [x0 + 0.12, 1.06, s * (HALF + 0.012)]);
      b.box(1.14, 0.5, 0.03, DARK, [REAR_AXLE, 0.86, s * 0.92]).box(0.02, 0.44, 0.56, COLORS.black, [REAR_AXLE + 0.62, 0.45, s * 0.96]);
      drawFlapBox(b, s);
      // Begrenzungsleuchten hinten, Saugeingang mit Blinddeckel und Kette
      b.box(0.15, 0.05, 0.03, AMBER, [3.25, 0.99, s * (HALF - 0.01)]);
      b.tube([[3.2, 0.96, s * 0.55], [3.2, 0.9, s * 0.62], [3.2, 0.87, s * 0.78], [3.2, 0.87, s * 1.02]], 0.05, COLORS.steel);
      if (s < 0) b.tube([[3.035, 0.94, -0.55], [3.035, 0.87, -0.68], [3.035, 0.86, -1.0]], 0.045, COLORS.steel);
      for (const x of s < 0 ? [3.2, 3.035] : [3.2]) {
        b.cyl(0.075, 0.09, COLORS.alu, [x, 0.87, s * 1.07]).ring(0.076, 0.012, COLORS.steel, [x, 0.87, s * 1.09]).cyl(0.055, 0.02, COLORS.grey, [x, 0.87, s * 1.12]).cyl(0.02, 0.02, DARK, [x, 0.87, s * 1.135]);
        b.tube([[x, 0.86, s * 1.14], [x + 0.03, 0.75, s * 1.14], [x + 0.06, 0.78, s * 1.08]], 0.006, COLORS.steel);
      }
    }
    // Boden des Aufbaus unter G1 und G2, schwarze Schürze und Auspuff mit Blende
    b.box(1.66, 0.06, HALF * 2 - 0.06, DARK, [-0.03, 0.41, 0]).box(2.5, 0.06, HALF * 2 - 0.1, DARK, [2.08, 1.01, 0]);
    b.cyl(0.055, 0.3, COLORS.grey, [-0.35, 0.3, 1.02], [20, 0, 0]).cyl(0.045, 0.02, DARK, [-0.35, 0.248, 1.166], [20, 0, 0]);
    // Heck: Rahmen mit Anhängekupplung, Steckdosen, Schäkeln und dem Träger der beiden Haspeln
    const x = 3.3;
    for (const s of [-1, 1]) {
      b.box(0.1, 0.52, 0.08, DARK, [x, 0.79, s * 0.46]);
      b.tube([[x + 0.06, 0.86, s * 0.33], [x + 0.08, 0.76, s * 0.33], [x + 0.08, 0.74, s * 0.28], [x + 0.06, 0.86, s * 0.25]], 0.018, COLORS.black);
      cross(b, rounded(rect(s > 0 ? 0.12 : -0.27, s > 0 ? 0.27 : -0.12, 0.89, 1.0), 0.03), x + 0.055, 0.02, COLORS.black);
      b.cyl(0.035, 0.05, COLORS.grey, [x + 0.07, 0.95, s * 0.2], [0, 90, 0]);
      b.box(0.02, 0.06, 0.1, TAIL, [x - 0.04, 0.72, s * 0.9]);
      // Kanal für den Abgasschlauch, außen offen
      for (const y of [0.605, 0.72]) b.box(0.14, 0.008, 0.7, COLORS.steel, [x - 0.06, y, s * 0.86]);
      for (const q of [-0.13, 0.01]) b.box(0.008, 0.115, 0.7, COLORS.steel, [x + q, 0.662, s * 0.86]);
      tread(b, 0.7, 0.11, (u, v) => [x + 0.012, 0.605 + v, s * 0.86 - 0.35 + u], 0.09);
    }
    b.box(0.05, 0.22, 0.84, DARK, [x, 0.91, 0]).box(0.16, 0.12, 0.2, COLORS.black, [x + 0.08, 0.82, 0]).cyl(0.03, 0.2, COLORS.steel, [x + 0.12, 0.84, 0], [90, 0, 0]).tube([[x + 0.12, 0.72, 0.02], [x + 0.18, 0.64, -0.04], [x + 0.2, 0.6, -0.08]], 0.018, DARK);
    b.box(0.13, 0.17, 2.16, DARK, [x + 0.16, 0.5, 0]);
    for (const z of [-0.92, -0.17, 0.17, 0.92]) {
      b.box(0.1, 0.025, 0.17, COLORS.black, [x + 0.27, 0.57, z]).box(0.1, 0.025, 0.17, COLORS.black, [x + 0.27, 0.44, z]);
      for (const q of [-0.04, 0.04]) b.cyl(0.013, 0.07, COLORS.steel, [x + 0.27, 0.61, z + q], [90, 0, 0]).box(0.02, 0.012, 0.07, COLORS.steel, [x + 0.27, 0.64, z + q], [0, 30, 0]);
    }
    // Schräge Führungen für die Haspeln
    for (const s of [-1, 1]) for (const q of [0, 0.2]) cross(b, [[s * (0.52 + q), 0.4], [s * (0.72 + q), 0.4], [s * (0.72 - q * 0.9), 0.64], [s * (0.6 - q * 0.5), 0.64]], x + 0.36 - q * 0.3, 0.02, COLORS.black);
  }

  // Leeres Klappfach hinter dem Hinterrad, Seite s, innen Riffelblech
  function drawFlapBox(b, s) {
    const { x0, x1, y0, y1 } = flapBounds(s);
    const deep = s * 0.72;
    const outline = [[x0, y0], [x0, y1], [x1, y1], [x1, y0 + 0.17], [x1 - 0.42, y0]];
    plate(b, outline, 0.02, COLORS.steel, [0, 0, deep]);
    tread(b, x1 - x0 - 0.1, y1 - y0 - 0.2, (u, v) => [x0 + 0.05 + u, y0 + 0.17 + v, deep + s * 0.012], 0.09);
    const z = (deep + s * (HALF - 0.05)) / 2;
    const depth = HALF - 0.05 - 0.72;
    b.box(x1 - x0 - 0.42, 0.02, depth, COLORS.steel, [(x0 + x1 - 0.42) / 2, y0 + 0.012, z]).box(Math.hypot(0.42, 0.17), 0.02, depth, COLORS.steel, [x1 - 0.21, y0 + 0.097, z], [0, 0, Math.atan2(0.17, 0.42) / DEG]);
    b.box(0.02, y1 - y0, depth, COLORS.alu, [x0 + 0.01, (y0 + y1) / 2, z]).box(0.02, y1 - y0 - 0.17, depth, COLORS.alu, [x1 - 0.01, (y0 + 0.17 + y1) / 2, z]);
    // Gummirahmen und Leuchten hinter dem Fach
    b.box(x1 - x0 + 0.02, 0.025, 0.03, DARK, [(x0 + x1) / 2, y1 + 0.01, s * (HALF - 0.03)]).box(0.03, 0.3, 0.04, DARK, [x1 + 0.02, 0.85, s * (HALF - 0.06)]).box(0.012, 0.1, 0.03, AMBER, [x1 + 0.04, 0.87, s * (HALF - 0.05)]);
  }

  // Klappe des Klappfachs auf der Seite s, sie geht nach unten auf und hat innen Riffelblech; dy und dz verschieben sie zum Scharnier
  function drawFlap(b, s, dy = 0, dz = 0) {
    const { x0, x1, y0, y1 } = flapBounds(s);
    const at = (offset) => s * (HALF + offset) - dz;
    const outline = (d) => [[x0 + d, y0 + d - dy], [x0 + d, y1 - d - dy], [x1 - d, y1 - d - dy], [x1 - d, y0 + 0.17 - dy], [x1 - 0.42 - d * 0.4, y0 + d - dy]];
    plate(b, outline(0.004), 0.03, RED, [0, 0, at(-0.018)]);
    plate(b, outline(0.03), 0.008, COLORS.steel, [0, 0, at(-0.037)]);
    tread(b, x1 - x0 - 0.12, y1 - y0 - 0.23, (u, v) => [x0 + 0.06 + u, y0 + 0.19 + v - dy, at(-0.043)], 0.08);
    tread(b, x1 - x0 - 0.5, 0.12, (u, v) => [x0 + 0.05 + u, y0 + 0.05 + v - dy, at(-0.043)], 0.08);
    plate(b, rounded(rect(x0 + 0.38, x0 + 0.52, y1 - 0.12 - dy, y1 - 0.05 - dy), 0.015), 0.012, DARK, [0, 0, at(0.002)]);
    b.box(0.09, 0.02, 0.012, COLORS.grey, [x0 + 0.45, y1 - 0.075 - dy, at(0.009)]);
  }

  // ---------- Aufbau ----------

  // Rahmen um die Rollläden, Regenleiste und schwarze Schwellen
  function drawFrames(b) {
    for (const s of [-1, 1]) {
      const out = s * (HALF - 0.012);
      for (const { x0, x1, y0 } of LOCKERS) {
        for (const x of [x0 - 0.012, x1 + 0.012]) block(b, [x - 0.012, x + 0.012], [y0, SHUT_TOP], [out - 0.018, out + 0.018], COLORS.alu);
        block(b, [x0 - 0.024, x1 + 0.024], [y0 - 0.06, y0], [out - 0.025, out + 0.025], DARK);
      }
      block(b, [BOX, REAR], [SHUT_TOP, SHUT_TOP + 0.035], [s * HALF - 0.03, s * HALF + 0.03], DARK);
      block(b, [BOX, REAR], [SHUT_TOP + 0.036, SHUT_TOP + 0.048], [s * HALF - 0.012, s * HALF + 0.012], LIME);
    }
    const x = REAR - 0.012;
    for (const s of [-1, 1]) block(b, [x - 0.018, x + 0.018], [GR.y0, SHUT_TOP - 0.02], [s * (GR.half + 0.012) - 0.012, s * (GR.half + 0.012) + 0.012], COLORS.alu);
    block(b, [x - 0.03, x + 0.035], [GR.y0 - 0.07, GR.y0], [-GR.half - 0.02, GR.half + 0.02], DARK);
    block(b, [x - 0.03, x + 0.04], [SHUT_TOP - 0.03, SHUT_TOP + 0.005], [-GR.half - 0.03, GR.half + 0.03], DARK);
  }

  // Wände und Dach des Aufbaus mit Öffnungen für die Rollläden
  function drawShell(b) {
    const inner = HALF - 0.05;
    for (const s of [-1, 1]) {
      const wall = (x0, x1, y0, y1) => plate(b, rect(x0, x1, y0, y1), 0.05, RED, [0, 0, s * (HALF - 0.025)]);
      wall(BOX, REAR, SHUT_TOP, TOP);
      const [a, c, e] = LOCKERS;
      wall(BOX, a.x0 - 0.024, 0.4, SHUT_TOP);
      wall(a.x1 + 0.024, c.x0 - 0.024, 0.42, SHUT_TOP);
      wall(c.x1 + 0.024, e.x0 - 0.024, 0.53, SHUT_TOP);
      wall(e.x1 + 0.024, REAR, 1.01, SHUT_TOP);
      // Umfeldleuchten in ihren Ausschnitten und die Naht in der Mitte
      for (const x of [-0.42, 3.06]) {
        const out = s * (HALF + 0.004);
        plate(b, rounded(rect(x - 0.15, x + 0.15, 2.73, 2.89), 0.015), 0.012, DARK, [0, 0, out]);
        plate(b, rounded(rect(x - 0.1, x + 0.11, 2.755, 2.865), 0.02), 0.03, COLORS.alu, [0, 0, out]);
        for (const q of [-0.06, -0.02, 0.02, 0.06]) b.line([x + q, 2.76, s * (HALF + 0.021)], [x + q, 2.86, s * (HALF + 0.021)], COLORS.grey);
      }
      b.line([1.5, SHUT_TOP + 0.05, s * (HALF + 0.001)], [1.5, TOP, s * (HALF + 0.001)]);
    }
    // Stirnwand, begehbares Dach aus Riffelblech und rote Heckwand um den Rollladen, links über der Leiter ausgeschnitten
    block(b, [BOX, BOX + 0.03], [0.4, 2.8], [-inner, inner], RED);
    for (const s of [-1, 1]) block(b, [BOX, BOX + 0.03], [2.8, TOP], s > 0 ? [0.5, inner] : [-inner, -0.5], RED);
    block(b, [BOX + 0.03, REAR - 0.04], [FLOOR - 0.03, FLOOR], [-inner, inner], COLORS.steel);
    tread(b, REAR - BOX - 0.1, 1.1, (u, v) => [BOX + 0.05 + u, FLOOR + 0.003, v - 0.55], 0.12);
    tread(b, 1.0, 0.6, (u, v) => [2.25 + u, FLOOR + 0.003, 0.58 + v], 0.12);
    b.line([0.75, FLOOR + 0.003, -0.56], [0.75, FLOOR + 0.003, 0.56]).line([2.24, FLOOR + 0.003, -0.56], [2.24, FLOOR + 0.003, 1.18]);
    for (const s of [-1, 1]) block(b, [BOX + 0.03, REAR - 0.04], [FLOOR, TOP - 0.01], [s * inner - 0.004, s * inner + 0.004], COLORS.alu);
    block(b, [REAR - 0.04, REAR], [1.0, TOP], [-inner, -GR.half - 0.024], RED);
    block(b, [REAR - 0.04, REAR], [1.0, 2.79], [GR.half + 0.024, inner], RED);
    block(b, [REAR - 0.045, REAR + 0.004], [2.79, 2.8], [GR.half + 0.024, inner], COLORS.steel);
    block(b, [REAR - 0.04, REAR], [SHUT_TOP, TOP], [-GR.half - 0.024, GR.half + 0.024], RED);
    drawRear(b);
  }

  // Heckwand: Warnstreifen, Leuchten, leeres Schild, Funkrufname, Aufstiegsleiter, Blaulicht und Kamera
  function drawRear(b) {
    const x = REAR;
    const [z0, z1, y0, y1] = [GR.half + 0.04, HALF - 0.02, 1.02, TOP - 0.02];
    for (const s of [-1, 1]) {
      // Streifen steigen auf beiden Seiten zur Mitte an
      for (let k = y0 - 0.1; k < y1 + z1; k += 0.3) {
        const part = clip(clip(rect(z0, z1, y0, s > 0 ? 2.77 : y1), 0.8, 1, k + 0.15 + 0.8 * z0), -0.8, -1, -k - 0.8 * z0);
        if (part.length > 2) cross(b, part.map(([z, y]) => [z * s, y]), x + 0.008, 0.008, LIME);
      }
      // Rückleuchten oben und unten
      for (const [y, colors] of [[2.34, [COLORS.white, TAIL, AMBER]], [1.52, [TAIL, COLORS.white, AMBER]]]) {
        cross(b, rounded(rect(s * 1.12 - 0.08, s * 1.12 + 0.08, y - 0.19, y + 0.19), 0.03), x + 0.03, 0.04, DARK);
        colors.forEach((color, i) => b.box(0.03, 0.105, 0.115, color, [x + 0.035, y - 0.115 + i * 0.115, s * 1.12]));
      }
    }
    // Rechts der Funkrufname, das leere Kennzeichenschild mit Leuchte und ein Deckel
    b.box(0.006, 0.12, 0.27, RED, [x + 0.012, 2.82, -0.92]).decal(0.23, 0.09, lettering('41/1', PRINT, '800'), [x + 0.018, 2.82, -0.92], [0, 90, 0]);
    b.box(0.02, 0.24, 0.36, DARK, [x + 0.015, 2.12, -0.78]).box(0.02, 0.21, 0.33, COLORS.white, [x + 0.02, 2.12, -0.78]).box(0.022, 0.21, 0.04, BLUE, [x + 0.021, 2.12, -0.63]).box(0.05, 0.035, 0.28, DARK, [x + 0.025, 2.3, -0.78]);
    b.cyl(0.05, 0.02, COLORS.crate, [x + 0.012, 1.3, -0.92], [0, 90, 0]);
    // Mitte: Blaulicht auf rotem Sockel, Heckscheinwerfer und Kamera
    block(b, [x - 0.24, x + 0.03], [2.72, TOP + 0.01], [-0.15, 0.15], RED);
    beacon(b, [x - 0.14, TOP + 0.01, 0]);
    b.box(0.03, 0.12, 0.19, DARK, [x + 0.04, 2.83, 0]).box(0.02, 0.085, 0.155, COLORS.alu, [x + 0.055, 2.83, 0]).box(0.08, 0.08, 0.1, COLORS.white, [x + 0.04, 2.7, 0]).cyl(0.018, 0.02, DARK, [x + 0.085, 2.69, 0], [0, 90, 0]);
    // Aufstieg links: Leiter mit sieben Sprossen, schwarzes Feld dahinter und zwei Haltebügel über der Dachkante
    b.box(0.01, 0.34, 0.3, DARK, [x + 0.012, 2.52, 0.86]);
    const [l0, l1, out] = [0.7, 1.0, x + 0.13];
    for (const z of [l0, l1]) b.box(0.05, 2.05, 0.028, COLORS.alu, [out, 1.97, z]);
    for (let i = 0; i < 7; i++) b.box(0.04, 0.03, l1 - l0, COLORS.steel, [out, 1.0 + i * 0.283, (l0 + l1) / 2]);
    grating(b, [0.13, 0.03, l1 - l0 + 0.06], [out - 0.02, 2.985, (l0 + l1) / 2], COLORS.steel, DARK, [2, 6]);
    for (const y of [1.45, 2.2]) for (const z of [l0, l1]) b.box(0.13, 0.05, 0.02, COLORS.grey, [x + 0.065, y, z]);
    for (const z of [0.52, 1.17]) b.tube([[x + 0.01, 2.7, z], [x + 0.13, 2.72, z], [x + 0.15, 2.85, z], [x + 0.1, 3.06, z], [x - 0.05, 3.1, z], [x - 0.3, 3.08, z], [x - 0.36, TOP, z]], 0.02, COLORS.steel);
  }

  // Dachkästen ohne Deckel: Wände aus Riffelblech, zur Mitte hin Verschlüsse und Leuchten
  function drawRoofBoxes(b) {
    for (const { side, x0, x1 } of Object.values(ROOF_BOXES)) {
      const [mid, long, y, h] = [(x0 + x1) / 2, x1 - x0, (FLOOR + LID) / 2, LID - FLOOR];
      for (const z of [BOX_IN, BOX_OUT]) b.box(long, h, 0.016, COLORS.alu, [mid, y, side * z]);
      for (const x of [x0, x1]) b.box(0.016, h, BOX_OUT - BOX_IN, COLORS.alu, [x, y, side * (BOX_IN + BOX_OUT) / 2]);
      tread(b, long, h - 0.03, (u, v) => [x0 + u, FLOOR + 0.02 + v, side * (BOX_IN - 0.01)], 0.09);
      tread(b, 0.56, h - 0.03, (u, v) => [x1 + 0.01, FLOOR + 0.02 + v, side * (BOX_IN + 0.03 + u)], 0.09);
      for (const x of [x0 + 0.12, mid, x1 - 0.12]) b.box(0.05, 0.06, 0.02, COLORS.grey, [x, LID - 0.05, side * (BOX_IN - 0.018)]).box(0.07, 0.012, 0.03, COLORS.steel, [x, LID - 0.07, side * (BOX_IN - 0.03)]);
      for (const x of [x0 + 0.42, x1 - 0.42]) b.box(0.2, 0.055, 0.025, DARK, [x, LID - 0.12, side * (BOX_IN - 0.018)]).box(0.17, 0.035, 0.03, COLORS.white, [x, LID - 0.12, side * (BOX_IN - 0.021)]);
    }
  }

  // Deckel eines Dachkastens mit Haltern für die Leiter; Ursprung an der äußeren Kante bei x = 0
  function drawLid(b, { side, x0, x1 }) {
    const [mid, long, wide] = [(x0 + x1) / 2, x1 - x0 + 0.02, BOX_OUT - BOX_IN + 0.02];
    const z = -side * (wide / 2 - 0.01);
    b.box(long, 0.022, wide, COLORS.alu, [mid, 0.012, z]).box(long, 0.05, 0.012, COLORS.alu, [mid, -0.005, -side * (wide - 0.004)]);
    tread(b, long - 0.06, wide - 0.06, (u, v) => [x0 + 0.03 + u, 0.025, z - wide / 2 + 0.03 + v], 0.12);
    // Rahmen der Leiter, vorn über dem Fahrerhaus
    const front = -1.5;
    for (const q of [0.03, 0.59]) b.box(x1 - front - 0.1, 0.03, 0.035, COLORS.steel, [(front + x1 - 0.1) / 2, 0.04, -side * q]);
    for (const x of [front, x0 + 0.05, x1 - 0.1]) b.box(0.05, 0.03, 0.6, COLORS.steel, [x, 0.04, -side * 0.31]);
    for (const x of [front, x0 + 0.05]) for (const q of [0.02, 0.6]) b.box(0.045, 0.2, 0.02, COLORS.steel, [x, 0.13, -side * q]);
    b.box(x0 + 0.05 - front, 0.03, 0.02, COLORS.steel, [(front + x0 + 0.05) / 2, 0.23, -side * 0.02]);
    // Gasdruckfeder innen am Deckel
    b.cyl(0.012, 0.4, DARK, [x0 + 0.25, -0.012, -side * 0.3], [0, 90, 0]);
  }

  const MAST = [-0.92, 0]; // Platz des Lichtmasts vor dem Wasserwerfer
  const MAST_STEP = 0.7; // so weit fährt jedes der drei Rohre aus dem vorigen, wie beim Gerätewagen

  // Fester Teil des Lichtmasts: Kragen im Dach, rote Querstange und ihre Füße
  function drawMastBase(b) {
    const [x, z] = MAST;
    b.cyl(0.05, 0.24, COLORS.steel, [x, 2.86, z], [90, 0, 0]).cyl(0.06, 0.03, COLORS.grey, [x, 2.95, z], [90, 0, 0]);
    b.box(0.05, 0.05, 1.0, RED, [x - 0.1, 2.94, z]);
    for (const s of [-1, 1]) b.box(0.07, 0.24, 0.05, RED, [x - 0.1, 2.88, z + s * 0.46]);
  }

  // Ausfahrbares Rohr mit Kragen, steckt eingefahren im Aufbau
  function drawMastPart(b, radius) {
    const [x, z] = MAST;
    b.cyl(radius, 0.95, COLORS.crate, [x, 2.42, z], [90, 0, 0]).cyl(radius + 0.008, 0.05, COLORS.steel, [x, 2.87, z], [90, 0, 0]);
  }

  // Kopf des Lichtmasts: Kasten aus Riffelblech und zwei schwarze Strahler nach hinten
  function drawMastHead(b) {
    const [x, y] = [MAST[0] - 0.02, 3.02];
    b.cyl(0.036, 0.1, COLORS.grey, [MAST[0], 2.94, 0], [90, 0, 0]).box(0.06, 0.05, 0.5, RED, [x, y - 0.06, 0]).box(0.2, 0.19, 0.15, COLORS.alu, [x - 0.02, y + 0.05, 0]);
    tread(b, 0.2, 0.15, (u, v) => [x - 0.12 + u, y + 0.147, v - 0.075], 0.06);
    tread(b, 0.15, 0.19, (u, v) => [x + 0.082, y - 0.045 + v, u - 0.075], 0.06);
    for (const s of [-1, 1]) {
      const z = s * 0.29;
      b.box(0.05, 0.23, 0.34, COLORS.black, [x + 0.04, y + 0.03, z]).box(0.012, 0.18, 0.29, DARK, [x + 0.068, y + 0.03, z]);
      b.box(0.014, 0.08, 0.1, COLORS.white, [x + 0.072, y + 0.055, z]).box(0.016, 0.04, 0.045, LAMP, [x + 0.075, y + 0.055, z]);
      for (let i = 0; i < 9; i++) b.box(0.09, 0.2, 0.012, COLORS.black, [x - 0.03, y + 0.03, z - 0.14 + i * 0.035]);
      b.tube([[x, y + 0.14, z - 0.09], [x, y + 0.19, z - 0.07], [x, y + 0.19, z + 0.07], [x, y + 0.14, z + 0.09]], 0.012, COLORS.black);
    }
  }

  // Schriftzug oben auf beiden Seiten
  function drawTitle(b) {
    sideDecal(b, 2.56, 0.23, lettering('WERKFEUERWEHR', PRINT), 1.4, 2.81, HALF + 0.006);
  }

  // Leere Gerätefächer aus Aluminium mit Lichtleisten, dazu die Einrichtung der Kabine aus js/vehicle-models-lf-kabine.js
  function drawInside(b) {
    b.model('room-lf', [-2.54, 1.045, 0]);
    const roof = SHUT_TOP + 0.02;
    for (const { x0, x1, y0, back, wall = roof } of LOCKERS) for (const s of [-1, 1]) {
      const [mid, z, depth] = [(x0 + x1) / 2, s * (back + HALF - 0.05) / 2, HALF - 0.05 - back];
      const [w, h] = [x1 - x0 + 0.02, roof - y0];
      b.box(w, 0.02, depth, COLORS.steel, [mid, y0 - 0.01, z]).box(w, wall - y0, 0.02, COLORS.alu, [mid, (wall + y0) / 2, s * back]);
      for (const x of [x0 - 0.01, x1 + 0.01]) b.box(0.02, h, depth, COLORS.steel, [x, y0 + h / 2, z]);
      tread(b, w - 0.04, depth, (u, v) => [x0 + 0.01 + u, y0 + 0.002, z - depth / 2 + v], 0.1);
      b.box(w - 0.2, 0.025, 0.03, LAMP, [mid, SHUT_TOP - 0.03, s * (HALF - 0.09)]);
    }
    // Pumpenraum am Heck
    const [from, w] = [PUMP, GR.half * 2 + 0.02];
    const mid = (from + REAR - 0.05) / 2;
    const long = REAR - 0.05 - from;
    b.box(long, 0.02, w, COLORS.steel, [mid, GR.y0 - 0.01, 0]).box(0.02, roof - GR.y0, w, COLORS.alu, [from, (roof + GR.y0) / 2, 0]);
    for (const s of [-1, 1]) b.box(long, 2.18 - GR.y0, 0.02, COLORS.alu, [mid, (2.18 + GR.y0) / 2, s * (GR.half + 0.02)]); // darüber liegen die Saugschläuche quer
    b.box(0.03, 0.025, w - 0.2, LAMP, [REAR - 0.1, SHUT_TOP - 0.05, 0]);
  }

  // Fahrerhaus und Dachkästen, nur bei „Durchblick“ durchsichtig
  function drawCladding(b) {
    for (const draw of [drawCab, drawFront, drawRoofBoxes]) draw(b);
  }

  // Alles, was fest steht und nie durchsichtig wird
  function drawBase(b) {
    for (const draw of [drawCabSteps, drawChassis, drawFrames, drawMastBase]) draw(b);
  }

  // ---------- Bewegliche Teile und Leuchten ----------

  // Rollladen der Breite w und Höhe h, Ursprung oben in der Mitte, Außenseite nach +z
  function drawShutter(b, w, h) {
    b.box(w, h, 0.02, COLORS.steel, [0, -h / 2, -0.012]);
    for (let y = 0.05; y < h - 0.03; y += 0.05) b.line([-w / 2, -y, 0], [w / 2, -y, 0], COLORS.aluDark);
  }

  // Griffstange unten am Rollladen mit schwarzen Haltern
  function drawShutterBar(b, w, h) {
    b.cyl(0.014, w + 0.02, COLORS.alu, [0, 0.055 - h, 0.045], [0, 90, 0]).box(w, 0.03, 0.026, COLORS.alu, [0, 0.015 - h, 0]);
    for (const k of [-0.43, 0, 0.43]) b.box(0.05, 0.08, 0.055, DARK, [w * k, 0.065 - h, 0.036]);
  }

  // Zeichnung, die mit der Außenseite in Richtung turn zeigt (Grad um die Hochachse)
  const faced = (draw, turn, ...size) => (b) => { const g = b.empty(); draw(g, ...size); b.merge(g, [0, 0, 0], [0, turn, 0]); };

  // Rollladen, der nach oben läuft (t von 0 bis 1); place ist die Mitte der Oberkante
  const shutterDoors = (place, turn, w, h) => [
    { draw: faced(drawShutter, turn, w, h), hinge: place, move: (object, t) => { object.scale.y = 1 - 0.96 * t; } },
    { draw: faced(drawShutterBar, turn, w, h), hinge: place, move: (object, t) => { object.position.y = place[1] + t * (h - 0.12); } }
  ];
  const flapDoor = (s) => ({
    draw: (b) => drawFlap(b, s, flapBounds(s).y0, s * HALF), hinge: [0, flapBounds(s).y0, s * HALF], move: (object, t) => { object.rotation.x = s * t * 88 * DEG; }
  });
  // Deckel eines Dachkastens; was darauf und daran liegt, dreht sich mit: [Bereich, Gerät, Lage] aus data/vehicle-lf-*.js
  const lidDoors = (box, loads) => {
    const hinge = [0, LID, box.side * BOX_OUT];
    const move = (object, t) => { object.rotation.x = box.side * t * 78 * DEG; };
    return [
      { draw: (b) => drawLid(b, box), hinge, move },
      ...loads.map(([load, model, p, turn]) => ({ draw: (b) => b.model(model, p.map((value, i) => value - hinge[i]), turn), hinge, move, load }))
    ];
  };
  const DOORS = {
    'Dachbox links': lidDoors(ROOF_BOXES['Dachbox links'], [['Dach', 'section-ladders-4', [0.1, 3.155, 0.89], [0, 0, 0]]]),
    'Dachbox rechts': lidDoors(ROOF_BOXES['Dachbox rechts'], [
      ['Dach', 'extension-ladder-3', [0.92, 3.225, -0.91], [0, 0, 0]],
      ['Dachbox rechts', 'fire-beaters-fan-4', [1.2, 2.985, -0.89], [90, 0, -90]],
      ['Dachbox rechts', 'ceiling-hook', [1.3, 3.07, -0.52], [0, 0, 90]]
    ]),
    Dach: [],
    Lichtmast: [
      ...[0.045, 0.036, 0.027].map((radius, i) => ({ solid: true, draw: (b) => drawMastPart(b, radius), hinge: [0, 0, 0], move: (object, t) => { object.position.y = t * MAST_STEP * (i + 1); object.visible = t > 0.005; } })),
      {
        solid: true, draw: drawMastHead, hinge: [0, 0, 0], move: (object, t) => { object.position.y = t * MAST_STEP * 3; },
        lamps: [-1, 1].map((s) => ({ at: [MAST[0] + 0.06, 3.05, s * 0.29], size: [0.02, 0.18, 0.29], shine: 1.3, color: 0xffe07a, core: 0xfffbe8, offset: 0.05 }))
      }
    ],
    // Alle vier Türen gehen zusammen auf, dahinter liegt ein gemeinsamer Raum
    Kabine: Object.entries(CAB_DOORS).flatMap(([name, [x0]]) => [1, -1].map((z) => {
      const hinge = [x0, 0, z * CAB];
      return { draw: (b) => drawCabDoor(b, name, z, hinge), hinge, move: (object, t) => { object.rotation.y = -z * t * 78 * DEG; } };
    })),
    ...Object.fromEntries(LOCKERS.flatMap(({ names, x0, x1, y0 }) => names.map((name, i) => {
      const s = i ? -1 : 1;
      return [name, shutterDoors([(x0 + x1) / 2, SHUT_TOP, s * HALF], i * 180, x1 - x0, SHUT_TOP - y0)];
    }))),
    // Beide Haspeln hängen am Heck. Geht das GR auf, stehen sie abgenommen daneben; Lage wie rest der Haspeln in data/vehicle-lf-gr.js
    GR: [
      ...shutterDoors([REAR, SHUT_TOP - 0.02, 0], 90, GR.half * 2, SHUT_TOP - 0.02 - GR.y0),
      ...[['hose-reel-loaded', 0.63], ['hose-reel-water', -0.63]].map(([model, z]) => ({
        draw: (b) => b.model(model, [0, 0, 0], [0, -90, 0]), hinge: [3.88, 0.36, z], load: 'GR',
        move: (object, t) => {
          const off = t > 0.005;
          object.position.set(...(off ? [4.34, 0, Math.sign(z) * 1.65] : [3.88, 0.36, z]));
          object.rotation.y = off ? Math.PI : 0;
        }
      }))
    ],
    Unterbau: [],
    'Klappfach links': [flapDoor(1)],
    'Klappfach rechts': [flapDoor(-1)]
  };

  // Leuchten, die mit dem Blaulicht angehen; turn: Gruppe 0 und 1 blitzen im Wechsel
  const BLINK = { color: 0x2a7dff, core: 0xc4e4ff, turn: 0 };
  const BEACONS = [
    ...[1, -1].flatMap((z) => [
      { at: [-3.74, CAB_TOP + 0.15, z * 0.93], size: [0.2, 0.2, 0.2], shine: 1.4, ...BLINK, tap: true, offset: -0.05 },
      { at: [-4.362, 1.19, z * 0.6], size: [0.02, 0.075, 0.21], shine: 0.8, ...BLINK, offset: -0.06 },
      { at: [-4.36, 0.755, z * 0.97], size: [0.02, 0.11, 0.24], shine: 0.9, color: 0xffe07a, core: 0xfffbe8, turn: 1, offset: -0.08 }
    ]),
    { at: [REAR - 0.14, TOP + 0.155, 0], size: [0.2, 0.2, 0.2], shine: 1.4, ...BLINK, tap: true, offset: 0.05 }
  ];

  // Frontscheibe, hinter der nach einem Tipp die Besatzung winkt: Form, Glanz der dunklen Scheibe, Platz zwischen den Schultern, Größe und Innenraum
  const CREW = {
    screen: (b) => {
      const g = b.empty();
      cross(g, rounded(rect(-1.09, 1.09, -0.35, 0.37), 0.1), -0.03, 0.014, GLASS);
      b.merge(g, SCREEN_AT, SCREEN_TILT);
    },
    shine: drawShine,
    at: [-3.66, 2.05, 0], scale: 1.05, seats: [0.52, -0.52], half: 1.12, low: -0.55, high: 0.62
  };

  window.Vehicle3D.addVehicle('lf', { crew: CREW, doors: DOORS, beacons: BEACONS, base: drawBase, cladding: drawCladding, shell: drawShell, title: drawTitle, inside: drawInside, lining: drawLining });

  // Ganzes Fahrzeug mit geschlossenen Türen, nur für das Vorschaubild in der Auswahl
  window.Vehicle3D.addModels({
    'vehicle-lf'(b) {
      drawBase(b);
      drawCladding(b);
      drawShine(b);
      drawShell(b);
      drawTitle(b);
      for (const leaves of Object.values(DOORS)) for (const { draw, hinge } of leaves) {
        const g = b.empty();
        draw(g);
        b.merge(g, hinge);
      }
      b.model('bay-lf-roof').model('hose-bridges-4', [-2.27, 2.89, 0]).model('water-cannon-lf', [0.1, FLOOR, 0]);
    }
  });
})();
