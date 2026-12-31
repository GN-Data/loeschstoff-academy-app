/**
 * Hubarbeitsbühne 33/1 für die 3D-Ansicht der Fahrzeugkunde (Issue #10), gezeichnet aus Grundkörpern.
 * Maße in Metern: Länge 9,30 mit Arbeitskorb, Breite 2,51, Höhe 3,45; alles andere ist nach Fotos geschätzt.
 * x von der Front (-4,65) zum Korb (+4,65), y ab Straße, z zur Fahrerseite (+) und Beifahrerseite (-).
 * Stützen, Teleskoparm und Korb fahren nach einem Doppeltipp aus (RIG). Getrennte Teile wie beim Gerätewagen: base (Fahrgestell, Bühne), cladding (Fahrerhaus),
 * shell (Wände und Dach des Geräteaufbaus), inside (Innenräume), lining (Verkleidung innen), doors (Fahrerhaustüren und Rollläden).
 */
(function() {
  const { COLORS, DEG, plate, clip, rounded, loft, windings, lettering, dot, truckWheel } = window.Vehicle3D.kit;
  const RED = 0xd62b20;
  const YELLOW = 0xffc91c;
  const LIME = 0xe6ee2a; // Warnstreifen an Stützen und Korb
  const WHITE = 0xf1f4f6;
  const DARK = 0x2b323b;
  const SEAT = 0x3b444f;
  const GLASS = 0x6d8ba1;
  const GLINT = 0x9db6c7;
  const PURPLE = 0x3f2f63; // getönte Sonnenblende
  const BLUE = 0x2b7bff;
  const AMBER = 0xff9d1e;
  const LAMP = 0xfff3c4;
  const TAIL = 0xb3261e;
  const PRINT = '#FFC91C'; // Farbe der gelben Aufkleber
  const PALE = '#F4F6F8'; // Farbe der weißen Aufkleber
  const HALF = 1.25;
  const CAB = 1.2; // halbe Breite des Fahrerhauses
  const CAB_REAR = -2.87;
  const FRONT_AXLE = -3.3;
  const REAR_AXLE = 0.95;
  const TIRE = 0.447; // Radius bei 285/70 R19,5
  const DECK = 1.2; // Oberkante der Plattform
  const [DOOR0, DOOR1, DOOR_SILL, DOOR_TOP] = [-4.4, -3.28, 1.1, 2.56]; // Fahrerhaustür, das Scharnier sitzt vorn
  const [BOX0, BOX1, BOX_TOP] = [0.4, 2.1, 2.5]; // Geräteaufbau
  const [SHUT0, SHUT1, SHUT_LOW, SHUT_TOP] = [0.52, 1.98, 1.27, 2.32]; // Öffnung der Rollläden
  const BOOM = { at: [-2.6, 2.78, 0], tilt: 3.8 }; // Fußpunkt und Neigung des Teleskoparms
  const TURN = -0.9; // Mitte des Drehkranzes
  const LEGS = [[-2.4, 1], [-2.4, -1], [2.28, 1], [2.28, -1]]; // Stützen: x und Seite
  const [LIFT_LOW, LIFT_HIGH] = [[-0.5, 2.36], [0.95, 2.78]]; // Enden des Hubzylinders in Fahrstellung
  const HEAD = 6.56; // Gelenk am Kopf des Teleskoparms, x im Arm
  const BASKET = [3.66, 0.68]; // Gelenk am Korb in Fahrstellung

  // ---------- Hilfen ----------

  const rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

  // Kasten aus seinen Grenzen in x, y und z
  function block(b, [x0, x1], [y0, y1], [z0, z1], color) {
    return b.box(x1 - x0, y1 - y0, z1 - z0, color, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
  }

  // Kurze schräge Striche wie auf Riffelblech, gröber als chequer, weil die Flächen groß sind
  function tread(b, w, h, at, step = 0.1) {
    const [n, m] = [Math.max(1, Math.round(w / step)), Math.max(1, Math.round(h / step))];
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const [s, t, d] = [(i + 0.5) * w / n, (j + 0.5) * h / m, (i + j) % 2 ? 0.02 : -0.02];
      b.line(at(s - 0.02, t - d), at(s + 0.02, t + d), COLORS.aluDark);
    }
  }

  // Kasten aus Riffelblech, gemustert auf allen Seiten außer unten
  function treadBox(b, [x0, x1], [y0, y1], [z0, z1], step = 0.08) {
    block(b, [x0, x1], [y0, y1], [z0, z1], COLORS.steel);
    const e = 0.002;
    tread(b, x1 - x0, z1 - z0, (s, t) => [x0 + s, y1 + e, z0 + t], step);
    for (const z of [z0 - e, z1 + e]) tread(b, x1 - x0, y1 - y0, (s, t) => [x0 + s, y0 + t, z], step);
    for (const x of [x0 - e, x1 + e]) tread(b, z1 - z0, y1 - y0, (s, t) => [x, y0 + t, z0 + s], step);
  }

  // Aufkleber auf beiden Seiten an derselben Stelle, überall von links nach rechts lesbar; tilt ist die Neigung auf der Fahrerseite
  function sideDecal(b, w, h, paint, x, y, half, tilt = 0) {
    b.decal(w, h, paint, [x, y, half], [0, 0, tilt]).decal(w, h, paint, [x, y, -half], [0, 180, -tilt]);
  }

  // Platte quer zum Fahrzeug, Punkte in z/y, von x aus um thick nach vorn
  function cross(b, points, x, thick, color) {
    const shape = new b.T.Shape(points.map(([z, y]) => new b.T.Vector2(z, y)));
    return b.add(new b.T.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false }), color, [x, 0, 0], [0, -90, 0]);
  }

  // Schräge gelbe Streifen in einem Rechteck; draw zeichnet jedes Vieleck, lean ist die Neigung
  function warnStripes([u0, u1, v0, v1], step, lean, draw) {
    const span = Math.abs(lean) * (v1 - v0);
    for (let k = u0 - span; k < u1 + span; k += step * 2) {
      const points = clip(clip(rect(u0, u1, v0, v1), 1, lean, k + step + lean * v0), -1, -lean, -k - lean * v0);
      if (points.length > 2) draw(points);
    }
  }

  // Rohrrahmen aus Aluminium durch Eckpunkte
  function bars(b, points, size = 0.04, color = COLORS.alu) {
    points.slice(1).forEach((q, i) => {
      const p = points[i];
      const d = [0, 1, 2].map((k) => q[k] - p[k]);
      b.box(...d.map((v) => Math.abs(v) + size), color, [0, 1, 2].map((k) => (p[k] + q[k]) / 2));
    });
  }

  // ---------- Fahrerhaus ----------

  // Seitenscheibe mit dunklem Rand und Glanzstreifen
  function pane(b, z, points, glint) {
    const out = z * (CAB + 0.004);
    plate(b, rounded(points, 0.07), 0.014, DARK, [0, 0, out]);
    const [cx, cy] = [0, 1].map((k) => points.reduce((sum, p) => sum + p[k], 0) / points.length);
    plate(b, rounded(points.map(([x, y]) => [x + (x > cx ? -0.035 : 0.035), y + (y > cy ? -0.035 : 0.035)]), 0.05), 0.022, GLASS, [0, 0, out]);
    for (const [x, w] of glint) plate(b, [[x, 1.86], [x + w, 1.86], [x + w + 0.2, 2.38], [x + 0.2, 2.38]], 0.026, GLINT, [0, 0, out]);
  }

  // Fahrerhaustür mit Verkleidung innen; Ursprung ist hinge
  function drawCabDoor(target, z, hinge = [0, 0, 0]) {
    const b = target.empty();
    const out = z * (CAB + 0.004);
    plate(b, rect(DOOR0 + 0.004, DOOR1 - 0.004, DOOR_SILL + 0.004, DOOR_TOP - 0.004), 0.05, RED, [0, 0, z * (CAB - 0.025)]);
    pane(b, z, [[-4.33, 1.62], [-4.28, 2.47], [-3.36, 2.47], [-3.36, 1.76], [-3.8, 1.76], [-3.98, 1.62]], [[-4.0, 0.13], [-3.8, 0.04]]);
    // Türgriff mit Mulde und Zierstreifen
    plate(b, rounded(rect(-3.52, -3.34, 1.26, 1.43), 0.03), 0.02, COLORS.black, [0, 0, out]);
    b.box(0.045, 0.15, 0.04, DARK, [-3.39, 1.345, z * (CAB + 0.025)]);
    b.box(1.08, 0.03, 0.008, COLORS.crate, [-3.84, 1.13, out]);
    // Innenseite: dunkle Verkleidung mit Griff, Tasche und Scheibe
    const inside = z * (CAB - 0.056);
    block(b, [-4.32, -3.36], [1.72, 2.46], [inside - 0.006, inside + 0.006], GLASS);
    block(b, [-4.37, -3.31], [1.13, 1.7], [inside - 0.02, inside + 0.02], SEAT);
    b.box(0.5, 0.05, 0.05, DARK, [-3.85, 1.6, z * (CAB - 0.09)]).box(0.7, 0.16, 0.06, DARK, [-3.85, 1.25, z * (CAB - 0.095)]);
    b.model('stop-paddle', [-3.85, 1.35, z * (CAB - 0.13)], [0, z > 0 ? 180 : 0, -78 * z]);
    const text = (g, w, h) => {
      for (const [line, y] of [['WERKFEUERWEHR', 0], ['ISAR-AMPER-KLINIKUM', h * 0.58]]) {
        g.save();
        g.translate(line.length < 15 ? w * 0.1 : 0, y);
        lettering(line, '#D5DADF', '700')(g, line.length < 15 ? w * 0.8 : w, h * 0.4);
        g.restore();
      }
    };
    b.decal(0.34, 0.05, lettering('TGM 15.290', '#C9D0D6'), [-3.62, 1.56, z * (CAB + 0.012)], [0, z > 0 ? 0 : 180, 0]);
    b.decal(0.52, 0.12, text, [-3.95, 1.36, z * (CAB + 0.006)], [0, z > 0 ? 0 : 180, 0]);
    target.merge(b, hinge.map((value) => -value), [0, 0, 0]);
  }

  // Außenspiegel mit Weitwinkelspiegel darunter
  function drawMirror(b, z) {
    const at = z * (CAB + 0.2);
    const housing = (levels) => loft(b, levels.map(([y, w]) => rounded([[-0.08, -0.08], [0.06, -0.12], [0.06, 0.12], [-0.08, 0.08]], 0.06)
      .map(([x, q]) => [-4.5 + x * w, y, at - q * w * z])), DARK);
    housing([[1.98, 0.75], [2.03, 1], [2.42, 1], [2.48, 0.75]]);
    housing([[1.66, 0.75], [1.7, 0.95], [1.9, 0.95], [1.94, 0.75]]);
    b.box(0.008, 0.38, 0.17, GLASS, [-4.437, 2.225, at]).box(0.008, 0.18, 0.16, GLASS, [-4.44, 1.8, at]);
    b.tube([[-4.5, 2.47, at], [-4.5, 2.56, at - z * 0.03], [-4.48, 2.58, z * (CAB + 0.08)], [-4.44, 2.5, z * CAB]], 0.02, DARK);
    b.tube([[-4.5, 1.67, at], [-4.5, 1.6, at - z * 0.03], [-4.46, 1.58, z * CAB]], 0.025, DARK);
    b.box(0.2, 0.09, 0.06, DARK, [-4.46, 1.56, z * (CAB + 0.02)]);
  }

  // Rotes Fahrerhaus, innen hohl, mit Scheiben an der Rückwand
  function drawCab(b) {
    const body = [[-4.54, 0.98], [-4.6, 1.65], [-4.5, 2.3], [-4.38, 2.6], [-4.14, 2.74], [-2.97, 2.78], [CAB_REAR, 2.7], [CAB_REAR, 0.98]];
    const wide = CAB * 2 - 0.06;
    const middle = clip(body, -1, 0, 4.42);
    for (const part of [clip(body, 1, 0, -4.42), clip(middle, 0, -1, -2.58), clip(middle, 0, 1, 1.08), clip(body, -1, 0, 2.93)]) plate(b, part, wide, RED);
    // Außenhaut mit ausgesparter Tür
    const skin = [[-4.54, 1.02], [-4.6, 1.65], [-4.5, 2.3], [-4.4, 2.57], [CAB_REAR, 2.62], [CAB_REAR, 1.02]];
    const door = clip(clip(skin, -1, 0, -DOOR0), 1, 0, DOOR1);
    for (const part of [clip(skin, 1, 0, DOOR0), clip(skin, -1, 0, -DOOR1), clip(door, 0, -1, -DOOR_TOP), clip(door, 0, 1, DOOR_SILL)]) {
      for (const z of [-1, 1]) plate(b, part, 0.05, RED, [0, 0, z * (CAB - 0.025)]);
    }
    for (const z of [-1, 1]) {
      const out = z * (CAB + 0.006);
      // Sicke hinter der Tür, Regenleiste und heller Streifen an der Dachkante
      const groove = rounded(rect(-3.2, -3.08, 1.72, 2.46), 0.05);
      groove.forEach((p, i) => { const q = groove[(i + 1) % groove.length]; b.line([...p, out], [...q, out]); });
      b.box(1.62, 0.045, 0.03, DARK, [-3.69, 2.585, z * (CAB + 0.004)], [0, 0, 1]).box(1.5, 0.05, 0.02, WHITE, [-3.68, 2.665, z * (CAB - 0.024)], [0, 0, 1]);
      b.box(0.1, 0.07, 0.05, DARK, [-2.98, 2.52, z * (CAB + 0.02)]);
      drawMirror(b, z);
    }
    // Rampenspiegel an der Beifahrerseite
    b.box(0.34, 0.07, 0.12, DARK, [-3.84, 2.62, -CAB - 0.08], [12, 0, 0]);
    // Rückwand mit drei Scheiben und Sicken
    for (const [z, w] of [[-0.55, 0.36], [0, 0.6], [0.55, 0.36]]) {
      cross(b, rounded(rect(z - w / 2, z + w / 2, 1.95, 2.45), 0.06), CAB_REAR + 0.012, 0.012, DARK);
      cross(b, rounded(rect(z - w / 2 + 0.03, z + w / 2 - 0.03, 1.98, 2.42), 0.05), CAB_REAR + 0.018, 0.012, GLASS);
    }
    for (const y of [1.5, 1.62, 1.74]) b.line([CAB_REAR + 0.004, y, -0.95], [CAB_REAR + 0.004, y, 0.95]);
    // Ladedose hinter der Fahrertür
    b.box(0.08, 0.26, 0.16, COLORS.white, [CAB_REAR + 0.05, 1.42, CAB - 0.12]).cyl(0.03, 0.05, BLUE, [CAB_REAR + 0.05, 1.42, CAB - 0.02]);
  }

  // Glanzstreifen auf der Frontscheibe
  function drawShine(b) {
    for (const [z, w] of [[0.45, 0.13], [0.24, 0.04], [-0.6, 0.07]]) b.box(0.03, 0.64, w, GLINT, [-4.562, 2.1, z], [16, 0, -9]);
  }

  // Front mit Scheibe, Wischern, Grill, Schriftzug und Scheinwerfern hinter Gittern
  function drawFront(b) {
    const facing = [0, -90, 0];
    b.box(0.05, 0.74, 2.2, RED, [-4.575, 1.34, 0]);
    b.box(0.03, 0.72, 2.24, DARK, [-4.545, 2.1, 0], [0, 0, -9]).box(0.03, 0.66, 2.1, GLASS, [-4.557, 2.1, 0], [0, 0, -9]);
    for (const z of [-0.55, 0.45]) b.box(0.02, 0.028, 0.86, DARK, [-4.625, 1.82, z], [5, 0, -9]).box(0.03, 0.2, 0.035, DARK, [-4.625, 1.76, z + 0.34], [-30, 0, 0]);
    b.decal(1.7, 0.17, lettering('FEUERWEHR', PALE), [-4.608, 1.605, 0], facing);

    // Dunkler Grill mit Chromleiste, darunter weiße Reflexstreifen
    cross(b, rounded([[-0.8, 1.48], [0.8, 1.48], [0.68, 1.1], [-0.68, 1.1]], 0.04), -4.6, 0.03, DARK);
    cross(b, [[-0.84, 1.5], [0.84, 1.5], [0.79, 1.44], [0.16, 1.44], [0.1, 1.41], [-0.1, 1.41], [-0.16, 1.44], [-0.79, 1.44]], -4.625, 0.02, COLORS.steel);
    for (const y of [1.16, 1.21]) b.line([-4.632, y, -0.45], [-4.632, y, 0.45], COLORS.grey);
    b.decal(0.42, 0.1, lettering('MAN', '#E6EAEE', '900'), [-4.636, 1.32, 0], facing);
    for (const z of [-0.5, 0.5]) b.box(0.02, 0.04, 0.15, BLUE, [-4.638, 1.17, z]);
    for (const s of [-1, 1]) {
      const strip = [[0, 1.045], [0.72, 1.045], [1.06, 1.2], [1.06, 1.14], [0.74, 0.995], [0, 0.995]].map(([z, y]) => [z * s, y]);
      cross(b, s > 0 ? strip : strip.reverse(), -4.602, 0.008, WHITE);
    }

    // Weiße Stoßstange, seitlich herumgezogen, mit leerem Schild und Abschleppösen
    const bumper = rounded([[-4.65, -1.12], [-4.5, -1.25], [-4.42, -1.25], [-4.42, 1.25], [-4.5, 1.25], [-4.65, 1.12]], 0.14);
    const shape = new b.T.Shape(bumper.map(([x, z]) => new b.T.Vector2(x, z)));
    b.add(new b.T.ExtrudeGeometry(shape, { depth: 0.56, bevelEnabled: false }), WHITE, [0, 0.98, 0], [90, 0, 0]);
    b.box(0.02, 0.1, 1.0, COLORS.black, [-4.648, 0.9, 0]);
    for (const y of [0.87, 0.9, 0.93]) b.line([-4.66, y, -0.49], [-4.66, y, 0.49], COLORS.grey);
    b.box(0.02, 0.12, 0.54, DARK, [-4.65, 0.71, 0]).box(0.02, 0.105, 0.52, COLORS.white, [-4.655, 0.71, 0]).box(0.022, 0.105, 0.04, BLUE, [-4.656, 0.71, -0.24]);
    b.box(0.02, 0.1, 0.62, COLORS.steel, [-4.645, 0.55, 0]);
    for (let z = -0.24; z < 0.3; z += 0.08) b.cyl(0.011, 0.006, DARK, [-4.657, 0.55, z], [0, 90, 0]);
    for (const s of [-1, 1]) {
      b.box(0.04, 0.15, 0.05, DARK, [-4.66, 0.72, s * 0.5]).ring(0.035, 0.012, COLORS.steel, [-4.67, 0.6, s * 0.5], [0, 90, 0]);
      for (const y of [0.62, 0.78]) b.cyl(0.022, 0.012, DARK, [-4.655, y, s * 0.64], [0, 90, 0]);
      // Scheinwerfer um die Ecke, davor das Schutzgitter
      cross(b, rounded(rect(s > 0 ? 0.7 : -1.1, s > 0 ? 1.1 : -0.7, 0.47, 0.83), 0.05), -4.64, 0.03, DARK);
      b.box(0.03, 0.1, 0.32, LAMP, [-4.664, 0.74, s * 0.9]).box(0.03, 0.07, 0.3, COLORS.crate, [-4.664, 0.57, s * 0.9]).box(0.09, 0.32, 0.02, DARK, [-4.48, 0.66, s * 1.246]);
      const [x, z] = [-4.69, s * 1.15];
      for (let i = 0; i <= 5; i++) b.line([x, 0.46 + i * 0.076, s * 0.69], [x, 0.46 + i * 0.076, z]);
      for (let i = 0; i <= 7; i++) b.line([x, 0.46, s * (0.69 + i * 0.066)], [x, 0.84, s * (0.69 + i * 0.066)]);
      for (const y of [0.46, 0.59, 0.72, 0.84]) b.line([x, y, z], [-4.52, y, s * 1.27]).line([-4.52, y, s * 1.27], [-4.43, y, s * 1.27]);
      for (const q of [-4.52, -4.43]) b.line([q, 0.46, s * 1.27], [q, 0.84, s * 1.27]);
      // Rote Ecke neben dem Grill mit weißem Streifen
      b.box(0.03, 0.05, 0.12, WHITE, [-4.6, 1.17, s * 1.13]);
      for (const y of [1.3, 1.4, 1.5]) b.line([-4.604, y, s * 1.03], [-4.604, y - 0.02, s * 1.1]);
    }

    // Getönte Sonnenblende: Schale vor der Dachkante, an den Enden nach hinten gezogen
    const visor = [[-4.64, 2.42], [-4.65, 2.48], [-4.6, 2.62], [-4.46, 2.75], [-4.26, 2.82], [-4.18, 2.8], [-4.42, 2.68], [-4.52, 2.54], [-4.57, 2.42]];
    const stations = Array.from({ length: 17 }, (_, i) => i / 8 - 1);
    loft(b, stations.map((s) => visor.map(([x, y]) => [x + 0.13 * s ** 6, y - 0.03 * s ** 2, s * (CAB - 0.03)])), PURPLE);
    b.merge(b.empty().decal(0.27, 0.1, lettering('33/1', PRINT, '800'), [0, 0, 0], facing), [-4.66, 2.545, -0.66], [0, 0, -20]);
    for (const s of [-1, 1]) {
      b.box(0.08, 0.1, 0.2, BLUE, [-4.55, 2.62, s * 0.94], [0, 0, -45]).box(0.05, 0.06, 0.16, DARK, [-4.38, 2.77, s * 1.02], [0, s * 10, -30]);
      // Blaulicht auf dem Dach mit Schutzbügel
      const [x, z] = [-4.08, s * 0.86];
      b.cyl(0.095, 0.04, DARK, [x, 2.77, z], [90, 0, 0]).cyl(0.082, 0.17, BLUE, [x, 2.875, z], [90, 0, 0]);
      for (const y of [2.83, 2.87, 2.91]) b.ring(0.083, 0.003, COLORS.arrow, [x, y, z], [90, 0, 0]);
      b.ring(0.105, 0.008, COLORS.steel, [x, 2.97, z], [90, 0, 0]);
      for (const a of [45, 135, 225, 315]) b.cyl(0.006, 0.2, COLORS.steel, [x + Math.cos(a * DEG) * 0.105, 2.87, z + Math.sin(a * DEG) * 0.105], [90, 0, 0]);
    }
    // Vier Scheinwerfer auf der Blende
    for (const z of [-0.5, -0.36, -0.22, -0.08]) b.cyl(0.058, 0.07, COLORS.steel, [-4.42, 2.85, z], facing).cyl(0.048, 0.08, DARK, [-4.425, 2.85, z], facing).box(0.02, 0.07, 0.02, DARK, [-4.4, 2.78, z]);
  }

  // Weißer Radlauf mit Einstieg und Trittstufen
  function drawCabSteps(b) {
    for (const s of [-1, 1]) {
      const z = s * (CAB - 0.005);
      const arch = new b.T.Shape();
      const [cx, cy] = [FRONT_AXLE, TIRE + 0.03];
      arch.moveTo(cx + 0.68, 0.36);
      arch.absarc(cx, cy, 0.68, 0, Math.PI, false);
      arch.lineTo(cx - 0.68, 0.36);
      arch.lineTo(cx - 0.55, 0.36);
      arch.absarc(cx, cy, 0.55, Math.PI, 0, true);
      arch.lineTo(cx + 0.55, 0.36);
      b.add(new b.T.ExtrudeGeometry(arch, { depth: 0.12, bevelEnabled: false, curveSegments: 20 }), WHITE, [0, 0, z - 0.06]);
      b.box(1.08, 0.66, 0.03, DARK, [cx, 0.74, s * 0.8]).box(0.03, 0.05, 0.08, AMBER, [cx + 0.66, 0.62, s * (CAB + 0.07)]);
      block(b, [-4.04, -3.92], [0.42, 1.06], [z - 0.05, z + 0.05], WHITE);
      block(b, [-4.44, -4.0], [0.42, 1.06], [s * (CAB - 0.16) - 0.02, s * (CAB - 0.16) + 0.02], WHITE);
      for (const y of [0.78, 0.46]) {
        b.box(0.4, 0.04, 0.2, COLORS.steel, [-4.2, y, s * (CAB - 0.06)]);
        for (let i = 0; i < 6; i++) for (const q of [-0.05, 0.03]) b.add(new b.T.CircleGeometry(0.014, 12), DARK, [-4.36 + i * 0.064, y + 0.023, s * (CAB - 0.06) + q], [-90, 0, 0], false);
      }
      // Kotflügel hinter dem Rad
      b.box(0.04, 0.44, 0.34, WHITE, [-2.66, 0.62, s * 1.02], [0, 0, 14]);
    }
  }

  // Verkleidung innen, nur bei „Durchblick“ durchsichtig: Windschutzscheibe mit dunklem Himmel, Decke und Stirnwände der Gerätefächer
  function drawLining(b) {
    b.box(0.012, 0.86, 2.28, SEAT, [-4.41, 2.14, 0]).box(0.012, 0.66, 2.1, GLASS, [-4.4, 2.07, 0]).box(1.4, 0.012, 2.26, COLORS.crate, [-3.68, 2.57, 0]);
    const [x0, x1] = [BOX0 + 0.05, BOX1 - 0.05];
    b.box(x1 - x0, 0.02, 2.36, COLORS.alu, [(x0 + x1) / 2, 2.4, 0]);
    for (const x of [x0, x1]) b.box(0.01, 1.14, 2.36, COLORS.alu, [x, 1.8, 0]);
  }

  // ---------- Fahrgestell und Plattform ----------

  // Stütze mit Kasten aus Riffelblech, gestreiftem Rohr und dem Träger, der sie nach außen schiebt
  function drawSupport(b, x, s) {
    const z = s * (HALF - 0.14);
    treadBox(b, [x - 0.14, x + 0.14], [1.02, 1.66], [z - 0.13, z + 0.13]);
    b.cyl(0.1, 0.56, RED, [x, 0.76, z], [90, 0, 0]).box(0.085, 0.17, 1.9, RED, [x + s * 0.045, 1.14, s * 0.15]);
    // Streifen folgen der Rundung des Rohrs und steigen zu beiden Seiten an
    const radius = 0.1025;
    for (let k = 0; k < 3; k++) for (const turn of [-1, 1]) {
      const [positions, normals] = [[], []];
      const point = (i, up) => {
        const a = (s * 90 + turn * (6 + i * 12)) * DEG;
        return [[Math.cos(a), 0, Math.sin(a)], [x + Math.cos(a) * radius, 0.53 + k * 0.145 + i * 0.018 + up, z + Math.sin(a) * radius]];
      };
      for (let i = 0; i < 6; i++) {
        const [p, q, qu, pu] = [point(i, 0), point(i + 1, 0), point(i + 1, 0.072), point(i, 0.072)];
        for (const [normal, at] of turn > 0 ? [p, pu, qu, p, qu, q] : [p, qu, pu, p, q, qu]) {
          positions.push(...at);
          normals.push(...normal);
        }
      }
      const geometry = new b.T.BufferGeometry();
      geometry.setAttribute('position', new b.T.Float32BufferAttribute(positions, 3));
      geometry.setAttribute('normal', new b.T.Float32BufferAttribute(normals, 3));
      b.add(geometry, LIME, undefined, undefined, false);
    }
    b.cyl(0.014, 0.05, YELLOW, [x - 0.1, 1.0, z + s * 0.12], [90, 0, 0]);
  }

  // Stempel mit Teller, der aus der Stütze nach unten fährt
  function drawFoot(b, x, s) {
    const z = s * (HALF - 0.14);
    b.cyl(0.075, 0.6, COLORS.steel, [x, 0.73, z], [90, 0, 0]);
    b.cyl(0.16, 0.05, DARK, [x, 0.42, z], [90, 0, 0], { front: 0.12 }).cyl(0.2, 0.05, RED, [x, 0.37, z], [90, 0, 0]);
  }

  // Fahrgestell, Räder, Plattform aus Riffelblech und Seitenschutz
  function drawChassis(b) {
    for (const z of [-0.4, 0.4]) b.box(7.1, 0.26, 0.09, DARK, [-0.4, 0.82, z]);
    b.cyl(0.3, 0.95, DARK, [-1.2, 0.76, -0.72], [0, 90, 0]).box(0.5, 0.36, 0.5, COLORS.black, [-1.75, 0.78, 0.85]).box(0.44, 0.4, 0.4, COLORS.crate, [-1.05, 0.78, 0.88]);
    for (const x of [-1.52, -0.88]) b.ring(0.302, 0.012, COLORS.steel, [x, 0.76, -0.72], [0, 90, 0]);
    // Plattform vor und unter dem Geräteaufbau
    block(b, [-2.12, BOX1], [1.02, DECK], [-HALF, HALF], COLORS.steel);
    tread(b, BOX0 + 2.12, HALF * 2, (s, t) => [-2.12 + s, DECK + 0.002, -HALF + t]);
    for (const z of [-1, 1]) tread(b, BOX1 + 2.12, 0.18, (s, t) => [-2.12 + s, 1.02 + t, z * (HALF + 0.002)]);
    tread(b, HALF * 2, 0.18, (s, t) => [-2.122, 1.02 + t, -HALF + s]);
    for (const s of [-1, 1]) {
      truckWheel(b, FRONT_AXLE, s * 1.05, s, false, TIRE);
      truckWheel(b, REAR_AXLE, s * 1.08, s, true, TIRE);
      truckWheel(b, REAR_AXLE, s * 0.77, s, true, TIRE);
      // Schwarzer Kotflügel hinten mit Schmutzfänger und Leuchte
      const fender = [];
      for (const [r, back] of [[0.56, false], [0.525, true]]) for (let i = 0; i <= 14; i++) {
        const a = (back ? 14 - i : i) * (196 / 14) * DEG - 8 * DEG;
        fender.push([REAR_AXLE + Math.cos(a) * r, TIRE + 0.01 + Math.sin(a) * r]);
      }
      plate(b, fender, 0.42, DARK, [0, 0, s * 1.03]);
      b.box(0.02, 0.36, 0.4, COLORS.black, [REAR_AXLE + 0.57, 0.36, s * 1.03]).box(0.06, 0.05, 0.05, AMBER, [REAR_AXLE - 0.62, 0.84, s * 1.16]);
    }
    // Querträger der Stützen
    for (const x of [-2.4, 2.28]) b.box(0.2, 0.2, 2.0, DARK, [x, 1.14, 0]);
    for (const s of [-1, 1]) {
      treadBox(b, [-2.28, -2.13], [1.0, 1.3], [s * 0.94 - 0.14, s * 0.94 + 0.14]);
      treadBox(b, [2.36, 2.48], [0.98, 1.24], [s * 0.94 - 0.14, s * 0.94 + 0.14]);
    }
    // Seitenschutz mit Reflexstreifen: Fahrerseite eine Leiste, Beifahrerseite zwei und ein roter Kasten
    const guard = (x0, x1, s) => {
      block(b, [x0, x1], [0.5, 0.68], [s * 1.2 - 0.025, s * 1.2 + 0.025], RED);
      block(b, [x0, x1], [0.6, 0.66], [s * 1.23 - 0.004, s * 1.23 + 0.004], WHITE);
      for (const x of [x0 + 0.12, x1 - 0.12]) b.box(0.05, 0.4, 0.04, DARK, [x, 0.8, s * 1.12]);
    };
    guard(-2.05, 0.26, 1);
    guard(-2.05, -0.2, -1);
    block(b, [-0.16, 0.24], [0.42, 1.02], [-1.2, -1.0], RED);
    block(b, [-0.18, 0.26], [0.56, 0.62], [-1.212, -1.2], WHITE);
    warnStripes([-0.14, 0.22, 0.43, 0.52], 0.07, 0.7, (points) => plate(b, points, 0.006, LIME, [0, 0, -1.204]));
    block(b, [-0.95, 0.24], [0.92, 1.02], [1.0, 1.14], RED);
    // Luftfilter mit Ansaugung hinter dem Fahrerhaus, Beifahrerseite
    b.cyl(0.21, 0.34, DARK, [-2.66, 1.72, -0.82]).ring(0.16, 0.012, COLORS.grey, [-2.66, 1.72, -0.995]).cyl(0.07, 0.03, COLORS.grey, [-2.66, 1.72, -1.0]);
    b.cyl(0.07, 0.24, DARK, [-2.66, 2.0, -0.78], [90, 0, 0]).cyl(0.14, 0.05, DARK, [-2.66, 2.12, -0.78], [90, 0, 0]);
    b.box(0.3, 0.5, 1.1, DARK, [-2.66, 1.2, 0.1]).tube([[-2.66, 1.72, -0.62], [-2.66, 1.66, -0.3], [-2.66, 1.4, -0.1]], 0.07, DARK);
  }

  // Heckplattform mit Haltern und Leuchten
  function drawTail(b) {
    const [x0, x1, y] = [2.5, 3.42, 1.16];
    treadBox(b, [x0, x1], [1.06, y], [-1.14, 1.14], 0.1);
    treadBox(b, [x1 - 0.05, x1], [0.76, 1.06], [-1.14, 1.14], 0.1);
    for (const z of [-1, 1]) b.box(0.08, 0.06, 0.3, DARK, [x1 + 0.02, y - 0.02, z * 0.98]).box(0.3, 0.06, 0.08, DARK, [x1 - 0.1, y - 0.02, z * 1.15]);
    // Zwei Halter aus Aluminium auf der Fahrerseite
    for (const x of [2.68, 3.16]) {
      block(b, [x - 0.08, x + 0.08], [y, y + 0.015], [0.32, 1.02], COLORS.alu);
      block(b, [x + 0.07, x + 0.08], [y, y + 0.11], [0.32, 1.02], COLORS.alu);
      for (const z of [0.36, 0.86, 0.98]) b.box(0.12, 0.05, 0.05, DARK, [x - 0.01, y + 0.04, z]);
    }
    for (const s of [-1, 1]) {
      // Rückleuchte und Halterung unter der Plattform
      b.box(0.1, 0.12, 0.42, DARK, [3.3, 0.68, s * 0.86]).box(0.02, 0.1, 0.24, TAIL, [3.36, 0.68, s * 0.9]).box(0.022, 0.1, 0.12, AMBER, [3.36, 0.68, s * 1.03]).box(0.02, 0.03, 0.2, 0xff6a5c, [3.366, 0.7, s * 0.9]);
      for (const z of [0.68, 1.0]) b.box(0.04, 0.4, 0.03, DARK, [3.28, 0.9, s * z]);
      b.box(0.08, 0.3, 0.16, COLORS.black, [2.98, 0.9, s * 0.7]);
    }
    b.box(0.014, 0.11, 0.52, COLORS.white, [3.37, 0.56, 0.6]).box(0.016, 0.11, 0.04, BLUE, [3.372, 0.56, 0.84]);
    for (const z of [0.98, 1.06]) b.cyl(0.035, 0.05, BLUE, [2.9, 0.86, z]);
    b.box(0.1, 0.12, 1.7, DARK, [3.2, 0.5, 0]);
    // Roter Pfosten, auf dem der Teleskoparm in Fahrstellung liegt
    b.box(0.16, 1.5, 0.16, RED, [2.28, 2.0, 0]).box(0.3, 0.05, 0.34, RED, [2.28, 1.27, 0]).box(0.2, 0.06, 0.26, COLORS.steel, [2.28, 2.78, 0]);
    for (const z of [-0.13, 0.13]) b.box(0.18, 0.18, 0.025, RED, [2.28, 1.38, z]).box(0.16, 0.14, 0.03, COLORS.steel, [2.28, 2.85, z * 1.7]);
  }

  // ---------- Hubarbeitsbühne ----------

  // Schwarze Schläuche auf der Haspel, rote Ringe mit Speichen davor und dahinter
  function drawReel(b) {
    const g = b.empty();
    const coil = g.empty();
    windings(coil, 0.46, 0.26, COLORS.black, 0.033);
    g.merge(coil);
    for (let r = 0.14; r < 0.46; r += 0.05) for (const s of [-1, 1]) g.ring(r, 0.024, COLORS.black, [0, 0, s * 0.12]);
    for (const s of [-1, 1]) {
      g.ring(0.57, 0.026, RED, [0, 0, s * 0.19]).cyl(0.13, 0.04, RED, [0, 0, s * 0.18]);
      for (let i = 0; i < 12; i++) g.box(0.46, 0.028, 0.03, RED, [Math.cos(i * 30 * DEG) * 0.34, Math.sin(i * 30 * DEG) * 0.34, s * 0.19], [0, 0, i * 30]);
    }
    for (let i = 0; i < 12; i++) g.cyl(0.012, 0.38, RED, [Math.cos((i * 30 + 15) * DEG) * 0.57, Math.sin((i * 30 + 15) * DEG) * 0.57, 0]);
    // Zulauf aus Metall in der Mitte
    g.cyl(0.045, 0.16, YELLOW, [0, 0, 0.26]).cyl(0.06, 0.05, COLORS.steel, [0, 0, 0.32]);
    g.tube([[0, 0, 0.3], [-0.2, 0.0, 0.3], [-0.26, 0.05, 0.3], [-0.24, 0.24, 0.29], [-0.1, 0.27, 0.24]], 0.03, COLORS.steel);
    b.merge(g, [-0.62, 2.42, 0.62]);
    b.box(0.2, 0.2, 0.3, RED, [-0.62, 2.42, 0.32]);
  }

  // Drehkranz mit rotem Oberteil und schrägem Hauptarm, darauf der Notruf 112
  function drawTurret(b) {
    b.cyl(0.42, 0.3, DARK, [TURN, DECK + 0.15, 0], [90, 0, 0]).cyl(0.47, 0.06, RED, [TURN, 1.53, 0], [90, 0, 0]);
    for (let i = 0; i < 24; i++) b.cyl(0.013, 0.03, DARK, [TURN + Math.cos(i * 15 * DEG) * 0.44, 1.49, Math.sin(i * 15 * DEG) * 0.44], [90, 0, 0], { seg: 8 });
    plate(b, [[-1.3, 1.56], [-0.5, 1.56], [-0.42, 1.95], [-0.5, 2.3], [-0.8, 2.3]], 0.56, RED);
    treadBox(b, [-1.02, -0.72], [1.57, 1.86], [0.3, 0.46]);
    treadBox(b, [-1.05, -0.65], [1.57, 1.8], [-0.62, -0.3]);
    // Hauptarm: Punkte entlang (u) und quer (v), oben mit rundem Ende
    const [from, to] = [[-0.86, 1.72], [-2.6, 2.98]];
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const [dx, dy] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
    const tilt = Math.atan2(dy, -dx) / DEG;
    const at = (u, v) => [from[0] + dx * u + dy * v, from[1] + dy * u - dx * v];
    const wide = (u) => 0.31 - 0.11 * u / length;
    const band = (u0, u1) => [at(u0, -wide(u0)), at(u1, -wide(u1)), at(u1, wide(u1)), at(u0, wide(u0))];
    const end = [-90, -60, -30, 0, 30, 60, 90].map((a) => at(length + Math.cos(a * DEG) * 0.2, Math.sin(a * DEG) * 0.2));
    for (const z of [-1, 1]) {
      const p = [0, 0, z * 0.32];
      plate(b, [at(0, -0.31), ...end, at(0, 0.31)], 0.05, RED, p);
      plate(b, band(0.5, 0.95), 0.056, WHITE, p);
      plate(b, [at(1.72, -wide(1.72)), ...end, at(1.72, wide(1.72))], 0.056, WHITE, p);
      b.cyl(0.075, 0.04, COLORS.steel, [to[0], to[1], z * 0.36]).cyl(0.045, 0.05, COLORS.crate, [to[0], to[1], z * 0.36]);
      dot(b, 0.045, DARK, [...at(0.72, 0), z * 0.35], z);
    }
    b.cyl(0.05, 0.7, COLORS.steel, [to[0], to[1], 0]);
    plate(b, [at(0, -0.25), at(1.6, -0.17), at(1.6, -0.12), at(0, -0.2)], 0.6, RED);
    plate(b, [at(0, 0.25), at(1.3, 0.19), at(1.3, 0.14), at(0, 0.2)], 0.6, RED);
    // Hörer im Kreis und die Nummer
    const call = (g, w, h) => {
      g.strokeStyle = g.fillStyle = PALE;
      g.lineWidth = h * 0.09;
      g.beginPath();
      g.arc(h * 0.5, h * 0.5, h * 0.43, 0, Math.PI * 2);
      g.stroke();
      g.lineWidth = h * 0.13;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(h * 0.7, h * 0.4, h * 0.28, 1.7, 3.6);
      g.stroke();
      for (const [x, y] of [[0.44, 0.3], [0.68, 0.68]]) g.fillRect(h * x - h * 0.02, h * y - h * 0.07, h * 0.15, h * 0.14);
      g.translate(h * 1.12, h * 0.08);
      lettering('112', PALE, '900')(g, w - h * 1.14, h * 0.84);
    };
    sideDecal(b, 0.68, 0.23, call, ...at(1.335, 0), 0.349, -tilt);
  }

  // Hubzylinder unter dem Arm: Rohr am Drehkranz und Kolbenstange am Arm, beide entlang x
  const LIFT_LENGTH = Math.hypot(LIFT_HIGH[0] - LIFT_LOW[0], LIFT_HIGH[1] - LIFT_LOW[1]);
  function drawLiftTube(b) {
    b.cyl(0.075, LIFT_LENGTH * 0.88, RED, [LIFT_LENGTH * 0.44, 0, 0], [0, 90, 0]).cyl(0.085, 0.05, RED, [LIFT_LENGTH * 0.88, 0, 0], [0, 90, 0]).cyl(0.06, 0.6, RED, [0, 0, 0]);
  }
  function drawLiftRod(b) {
    b.cyl(0.045, LIFT_LENGTH - 0.02, COLORS.steel, [-LIFT_LENGTH / 2 + 0.01, 0, 0], [0, 90, 0]).cyl(0.055, 0.46, COLORS.steel, [0, 0, 0]);
  }

  // Stück des Teleskoparms von x0 bis x1, im Querschnitt um d kleiner als der äußere Kasten
  function boomPart(b, x0, x1, d) {
    const section = (x) => [[0.23, 0.18], [0.23, -0.18], [-0.05, -0.2], [-0.23, -0.1], [-0.23, 0.1], [-0.05, 0.2]].map(([y, z]) => [x, y * (1 - d), z * (1 - d)]);
    loft(b, [section(x0), section(x1)], RED);
  }

  // Halter mit Rollen für den Schlauch
  function hoseRoller(b, x) {
    b.box(0.05, 0.26, 0.02, RED, [x, 0.3, 0.15]).box(0.05, 0.02, 0.12, RED, [x, 0.24, 0.1]).cyl(0.035, 0.1, DARK, [x, HOSE - 0.075, 0.1]).cyl(0.03, 0.1, DARK, [x, HOSE + 0.07, 0.1]);
  }

  // Äußerer Kasten des Teleskoparms mit Schriftzug; x läuft im Arm vom Drehpunkt zum Korb
  const HOSE = 0.36; // Höhe des Schlauchs über der Mitte des Arms
  function drawBoom(b) {
    boomPart(b, 0.15, 5.5, 0);
    boomPart(b, 5.48, 5.56, -0.08);
    // Fußstück mit schwarzem Gummi, liegt vor dem Drehpunkt hinter dem Fahrerhaus
    plate(b, [[-0.2, 0.12], [0.3, 0.22], [0.7, 0.22], [0.55, -0.25], [0.1, -0.36], [-0.2, -0.3]], 0.5, RED);
    b.box(0.5, 0.05, 0.4, DARK, [-0.02, -0.36, 0], [0, 0, -8]).box(0.012, 0.18, 0.3, WHITE, [-0.206, -0.08, 0]);
    for (const z of [-1, 1]) {
      b.box(4.6, 0.045, 0.008, WHITE, [3.15, 0.195, z * 0.186], [0, 0, 0]);
      for (let x = 0.9; x < 5.4; x += 0.75) b.line([x, 0.17, z * 0.192], [x, 0.22, z * 0.192], COLORS.grey);
    }
    sideDecal(b, 1.65, 0.2, lettering('FEUERWEHR', PALE), 4.05, 0.055, 0.203);
    // Lasche für den Hubzylinder
    for (const z of [-1, 1]) plate(b, [[3.2, -0.05], [4.0, -0.05], [3.75, -0.3], [3.42, -0.3]], 0.02, RED, [0, 0, z * 0.21]);
    for (const x of [3.7, 5.4]) hoseRoller(b, x);
  }

  // Ausfahrbares Teil i des Teleskoparms (0 bis 2), eingefahren steckt es im vorigen; am letzten sitzt der Kopf mit dem Gelenk zum Korbarm
  function drawBoomStage(b, i) {
    const [end, d] = [[5.72, 0.12], [5.88, 0.24], [6.02, 0.36]][i];
    boomPart(b, end - REACH - 0.3, end, d);
    boomPart(b, end - 0.04, end, d - 0.09);
    if (i < 2) { hoseRoller(b, end - 0.08); return; }
    plate(b, [[5.98, 0.14], [6.25, 0.2], [6.62, 0.12], [6.72, -0.02], [6.6, -0.14], [6.0, -0.15]], 0.22, RED);
    b.cyl(0.06, 0.28, COLORS.steel, [HEAD, 0.0, 0]).cyl(0.04, 0.26, COLORS.steel, [6.2, -0.02, 0]).cyl(0.048, 0.16, COLORS.steel, [6.02, HOSE + 0.015, 0.1], [0, 90, 0]);
  }

  // Graues Steuerpult mit schwarzer Haube, gleich am Bedienstand und im Korb; Ursprung unten in der Mitte, breit entlang z
  function drawConsole(b, p, height, tilt = 0) {
    const g = b.empty();
    loft(g, [[0, 1 - height], [height * 0.8, 0.95], [height, 1]].map(([y, w]) => rounded(rect(-0.13 * w, 0.13 * w, -0.24 * w, 0.24 * w), 0.05).map(([x, z]) => [x, y, z])), COLORS.grey);
    loft(g, [[height, 1], [height + 0.08, 1.04], [height + 0.14, 0.9], [height + 0.17, 0.6]].map(([y, w]) => rounded(rect(-0.18 * w, 0.2 * w, -0.29 * w, 0.29 * w), 0.09).map(([x, z]) => [x, y, z])), SEAT);
    b.merge(g, p, [0, 0, tilt]);
  }

  // Bedienstand auf der Beifahrerseite: rote Schutzkabine, darin der Sitz mit Blick nach hinten, davor Steuerpult und Aufstieg
  function drawOperator(b) {
    const [front, back, out, inner] = [-1.78, -1.24, -0.98, -0.42];
    const side = [[front, 1.82], [back, 1.82], [back, 2.95], [-1.42, 3.16], [front, 3.08]];
    // Außenseite und Front mit Scheibe, unten weiße Dreiecke
    plate(b, side, 0.03, RED, [0, 0, out]);
    plate(b, rounded([[front + 0.07, 2.42], [back - 0.06, 2.42], [back - 0.06, 2.9], [-1.44, 3.08], [front + 0.07, 3.0]], 0.05), 0.04, GLASS, [0, 0, out]);
    plate(b, [[-1.62, 2.44], [-1.55, 2.44], [-1.42, 2.95], [-1.49, 2.95]], 0.044, GLINT, [0, 0, out]);
    plate(b, [[front + 0.01, 1.84], [back - 0.01, 1.84], [front + 0.01, 2.34]], 0.036, WHITE, [0, 0, out]);
    cross(b, rect(out, inner, 1.82, 3.08), front + 0.03, 0.03, RED);
    cross(b, rounded(rect(out + 0.07, inner - 0.07, 2.36, 2.98), 0.05), front + 0.002, 0.012, GLASS);
    cross(b, [[-0.82, 2.4], [-0.74, 2.4], [-0.6, 2.92], [-0.68, 2.92]], front - 0.008, 0.004, GLINT);
    cross(b, [[out + 0.01, 1.84], [inner - 0.2, 1.84], [out + 0.01, 2.3]], front + 0.002, 0.01, WHITE);
    b.box(0.38, 0.03, inner - out, RED, [-1.6, 3.115, (out + inner) / 2], [0, 0, 12]).box(0.55, 0.04, inner - out, RED, [-1.52, 1.82, (out + inner) / 2]);
    for (const y of [1.9, 2.1, 2.35, 2.6, 2.85]) b.cyl(0.01, 0.01, DARK, [back - 0.03, y, out - 0.02], undefined, { seg: 8 });
    // Sitz in der Kabine: Lehne vorn an der Scheibe, Blick nach hinten zum Korb
    const [seat, z] = [-1.36, -0.7];
    loft(b, [[1.96, 0.94], [2.02, 1], [2.13, 1], [2.17, 0.9]].map(([y, w]) => rounded(rect(-0.25 * w, 0.25 * w, -0.21 * w, 0.21 * w), 0.08).map(([p, q]) => [seat + p, y, z + q])), DARK);
    loft(b, [[2.13, 1], [2.45, 0.97], [2.7, 0.8], [2.76, 0.55]].map(([y, w]) => rounded(rect(-0.07, 0.07, -0.21 * w, 0.21 * w), 0.05).map(([p, q]) => [seat - 0.2 + p - (y - 2.13) * 0.12, y, z + q])), DARK);
    b.box(0.5, 0.05, 0.36, RED, [seat, 1.93, z]).box(0.4, 0.14, 0.3, RED, [-1.2, 1.82, -0.6]);
    // Roter Rohrrahmen von der Kabine zum Pult, Stütze auf der Trittfläche
    b.tube([[-1.5, 2.3, -0.95], [-1.5, 1.98, -0.95], [-1.42, 1.9, -0.95], [-0.72, 1.9, -0.95], [-0.56, 1.96, -0.95], [-0.5, 2.1, -0.95], [-0.5, 2.42, -0.95], [-0.5, 2.5, -0.88], [-0.5, 2.5, -0.45]], 0.024, RED);
    b.tube([[-0.5, 1.68, -0.45], [-0.5, 2.0, -0.45], [-0.5, 2.44, -0.45], [-0.5, 2.62, -0.4]], 0.024, RED);
    b.box(0.72, 0.04, 0.05, RED, [-0.86, 2.4, -0.4]);
    // Steuerpult mit Haube zum Sitz geneigt, daneben rotes Bedienfeld, Bildschirm und Sprechanlage
    drawConsole(b, [-0.52, 2.5, -0.7], 0.08, 18);
    b.box(0.06, 0.2, 0.22, RED, [-0.62, 2.74, -0.33]).box(0.02, 0.09, 0.15, DARK, [-0.66, 2.78, -0.33]).box(0.05, 0.14, 0.18, DARK, [-0.8, 2.52, -0.36]).box(0.05, 0.14, 0.1, COLORS.alu, [-1.02, 2.5, -0.36]);
    for (const q of [-0.41, -0.36, -0.31, -0.26]) b.cyl(0.01, 0.02, COLORS.arrow, [-0.66, 2.68, q], [0, 90, 0], { seg: 8 });
    // Trittfläche am Drehkranz mit Leiter
    treadBox(b, [-1.18, -0.4], [1.62, 1.68], [-1.0, -0.62], 0.08);
    b.box(0.4, 0.05, 0.3, RED, [-0.85, 1.6, -0.5]);
    for (const x of [-1.0, -0.56]) b.box(0.03, 0.3, 0.05, COLORS.alu, [x, 1.47, -0.98]);
    b.box(0.47, 0.03, 0.08, COLORS.alu, [-0.78, 1.33, -0.98]);
  }

  // Treppe auf der Plattform und Haltebügel zum Bedienstand, sie drehen nicht mit
  function drawStairs(b) {
    for (const q of [-1.18, -0.92]) b.box(1.3, 0.07, 0.03, COLORS.alu, [-1.29, 1.38, q]).box(0.34, 0.07, 0.03, COLORS.alu, [-0.5, 1.29, q], [0, 0, -34]);
    for (const x of [-1.84, -1.49, -1.14, -0.76, -0.5]) b.box(0.13, 0.025, 0.24, COLORS.steel, [x, x > -0.54 ? 1.3 : 1.4, -1.05]);
    for (const x of [-1.79, -0.94]) b.cyl(0.015, 0.17, DARK, [x, 1.28, -1.05], [90, 0, 0]);
    b.tube([[0.12, DECK, -1.16], [0.12, 1.68, -1.16], [0.17, 1.76, -1.16], [0.25, 1.76, -1.16], [0.3, 1.68, -1.16], [0.3, DECK, -1.16]], 0.018, COLORS.steel);
  }

  // Korbarm vom Kopf des Teleskoparms nach vorn unten, dann senkrecht zum Korb
  function drawJib(b) {
    const outer = [[4.06, 3.32], [4.12, 3.06], [3.72, 2.42], [3.71, 0.78], [3.62, 0.66], [3.5, 0.72], [3.48, 2.42], [3.86, 3.08], [3.92, 3.3]];
    plate(b, rounded(outer, 0.06), 0.24, RED);
    // Kante aus Blech und Warnstreifen nach hinten
    const slope = Math.atan2(0.64, 0.4) / DEG;
    b.box(0.76, 0.012, 0.23, COLORS.alu, [3.925, 2.74, 0], [0, 0, slope]);
    const g = b.empty();
    warnStripes([-0.105, 0.105, -0.36, 0.36], 0.12, 0.8, (points) => plate(g, points, 0.006, LIME));
    b.merge(b.empty().merge(g, [0.008, 0, 0], [0, 90, 0]), [3.93, 2.735, 0], [0, 0, slope - 90]);
    for (const z of [-1, 1]) {
      b.box(0.26, 0.09, 0.006, WHITE, [3.72, 2.66, z * 0.123], [0, 0, slope]).cyl(0.03, 0.02, COLORS.steel, [3.6, 2.4, z * 0.125]);
      for (const y of [2.1, 1.75, 1.4, 1.05]) dot(b, 0.012, DARK, [3.53, y, z * 0.121], z);
    }
    b.box(0.12, 0.34, 0.16, DARK, [3.6, 1.55, 0.21]).box(0.02, 0.05, 0.08, COLORS.white, [3.6, 1.58, 0.292]);
    for (const y of [1.68, 1.42]) b.cyl(0.035, 0.05, COLORS.alu, [3.52, y, 0.24], [0, 90, 0]);
    b.box(0.3, 0.16, 0.34, RED, [3.68, 0.68, 0]).cyl(0.045, 0.4, COLORS.steel, [3.66, 0.68, 0]).box(0.12, 0.09, 0.16, DARK, [3.47, 0.95, 0]);
  }

  // Arbeitskorb aus Aluminium mit Bedienpult, Türen, Warnstreifen und Leuchten
  function drawBasket(b) {
    const [x0, x1, z0, z1, y0, y1] = [3.78, 4.61, -0.86, 0.86, 0.74, 1.84];
    treadBox(b, [x0, x1], [y0, y0 + 0.05], [z0, z1], 0.1);
    for (const z of [z0, z1]) for (const x of [x0, x1]) bars(b, [[x, y0, z], [x, y1, z]], 0.05);
    // Geländer: oben ringsum, in der Mitte je Seite zwei Holme
    bars(b, [[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], 0.045);
    for (const y of [1.12, 1.48]) for (const z of [z0, z1]) bars(b, [[x0, y, z], [x1, y, z]], 0.035);
    for (const y of [1.12, 1.48]) bars(b, [[x0, y, z0], [x0, y, z1]], 0.035);
    for (const z of [-0.3, 0.3]) bars(b, [[x0, y0, z], [x0, y1, z]], 0.035);
    // Heckseite: links geschlossenes Blech, rechts Tür mit Holmen
    b.box(0.02, 0.46, 0.8, COLORS.alu, [x1 + 0.006, 1.56, 0.43]);
    for (const [y, z] of [[1.4, 0.1], [1.4, 0.76], [1.72, 0.1], [1.72, 0.76], [1.56, 0.43]]) b.cyl(0.011, 0.01, DARK, [x1 + 0.02, y, z], [0, 90, 0], { seg: 8 });
    bars(b, [[x1, y0, 0.02], [x1, y1, 0.02]], 0.05);
    bars(b, [[x1, y0, -0.06], [x1, y1, -0.06]], 0.035);
    for (const y of [1.0, 1.24, 1.48]) bars(b, [[x1, y, -0.06], [x1, y, z0]], 0.035);
    bars(b, [[x1, 1.0, 0.02], [x1, 1.0, z1]], 0.035);
    // Haltebügel an der Tür und zwei Trittstufen an der Beifahrerseite
    for (const z of [-0.02, -0.8]) b.tube([[x1 + 0.02, 1.74, z], [x1 + 0.09, 1.7, z], [x1 + 0.09, 1.42, z], [x1 + 0.02, 1.38, z]], 0.017, COLORS.alu);
    for (const y of [1.0, 1.3, 1.6]) {
      b.box(0.5, 0.03, 0.12, COLORS.steel, [4.2, y, z0 - 0.07]);
      for (let i = 0; i < 6; i++) b.add(new b.T.CircleGeometry(0.013, 10), DARK, [4.0 + i * 0.08, y + 0.018, z0 - 0.07], [-90, 0, 0], false);
    }
    // Pult mit grauer Haube, Steigrohr mit Ventil für das Hohlstrahlrohr
    drawConsole(b, [4.42, 1.62, 0.42], 0.3);
    b.box(0.08, 0.1, 0.1, BLUE, [4.3, 1.6, 0.42]).box(0.06, 0.7, 0.06, DARK, [4.42, 1.3, 0.5]);
    b.cyl(0.035, 0.5, COLORS.steel, [4.48, 1.03, 0.16], [90, 0, 0]).cyl(0.05, 0.08, COLORS.steel, [4.48, 1.28, 0.16], [90, 0, 0]).ring(0.05, 0.012, YELLOW, [4.54, 1.18, 0.16], [0, 90, 0]);
    // Warnstreifen unten ringsum, rote Lappen und Rückleuchten
    const g = b.empty();
    g.box(z1 - z0 + 0.06, 0.13, 0.02, RED);
    for (const s of [-1, 1]) warnStripes(s > 0 ? [0, 0.88, -0.06, 0.06] : [-0.88, 0, -0.06, 0.06], 0.13, s * 0.9, (points) => plate(g, points, 0.026, LIME));
    b.merge(g, [x1 + 0.03, 0.77, 0], [0, 90, 0]);
    for (const z of [-1, 1]) {
      const end = b.empty().box(x1 - x0 + 0.05, 0.13, 0.02, RED);
      warnStripes([-0.42, 0.42, -0.06, 0.06], 0.13, z * 0.9, (points) => plate(end, points, 0.026, LIME));
      b.merge(end, [(x0 + x1) / 2, 0.77, z * 0.89]);
      b.box(0.012, 0.13, 0.3, RED, [x1 + 0.02, 0.64, z * 0.66]);
      b.box(0.04, 0.28, 0.13, DARK, [x1 + 0.03, 0.99, z * 0.77]).box(0.02, 0.12, 0.1, TAIL, [x1 + 0.046, 1.05, z * 0.77]).box(0.02, 0.06, 0.1, AMBER, [x1 + 0.046, 0.95, z * 0.77]).box(0.02, 0.05, 0.1, COLORS.white, [x1 + 0.046, 0.89, z * 0.77]);
    }
    b.tube([[4.0, 0.66, 0.12], [4.3, 0.64, 0.14], [4.48, 0.66, 0.16], [4.48, 0.8, 0.16]], 0.035, COLORS.steel);
  }

  // ---------- Stützen, Teleskoparm und Korb ausfahren ----------

  const REACH = 0.9; // Weg je Teil des Teleskoparms, etwa die halbe Höhe
  const FOOT_GAP = 0.345; // Teller über der Straße in Fahrstellung
  const RISE = 0.14; // so hoch schweben die Reifen
  const MAST_AT = 0.34; // Zeitpunkt, ab dem sich der Mast hebt

  // Punkt um deg Grad um den Ursprung gedreht
  const spin = ([x, y], deg) => [x * Math.cos(deg * DEG) - y * Math.sin(deg * DEG), x * Math.sin(deg * DEG) + y * Math.cos(deg * DEG)];

  // Lage aller Teile zur Zeit t (0 Fahrstellung, 1 ausgefahren): erst die Stützen nach außen und auf den Boden, dann hebt sich
  // das Fahrzeug, danach richtet sich der Arm auf, dreht zur Fahrerseite, fährt aus und klappt den Korbarm nach vorn
  function poseAt(t) {
    const phase = (from, to) => { const k = Math.max(0, Math.min(1, (t - from) / (to - from))); return k * k * (3 - 2 * k); };
    const rise = phase(0.27, 0.34) * RISE;
    return {
      out: phase(0, 0.16) * 1.2, down: phase(0.15, 0.28) * FOOT_GAP + rise, rise,
      up: phase(MAST_AT, 0.78) * 40, swing: phase(0.46, 0.86) * -25, reach: phase(0.56, 1) * REACH, jib: phase(0.42, 0.96) * 93
    };
  }

  // Schlauch: von der Haspel über die Rollen, in einer Schlaufe um den Kopf und am Korbarm hinunter; er folgt der Lage des Arms
  function drawHose(b, t = 0) {
    const { up, jib, reach } = poseAt(t);
    const onBoom = (x, y) => { const [p, q] = spin([x, y], BOOM.tilt + up); return [BOOM.at[0] - TURN + p, BOOM.at[1] + q]; };
    const head = onBoom(HEAD + reach * 3, 0);
    const rest = spin([HEAD, 0], BOOM.tilt).map((v, i) => v + BOOM.at[i]);
    const swung = (x, y, deg) => spin([x - rest[0], y - rest[1]], deg).map((v, i) => v + head[i]);
    const basket = swung(...BASKET, jib);
    b.tube([
      [-0.62 - TURN, 2.86, 0.6], [...onBoom(3.7, HOSE), 0.1], [...onBoom(5.64 + reach, HOSE), 0.1], [...onBoom(6.1 + reach * 3, 0.38), 0.1],
      [...swung(4.02, 3.41, up), 0.12], [...swung(4.3, 3.36, up), 0.17], [...swung(4.42, 3.16, (up + jib) / 2), 0.2], [...swung(4.24, 2.86, jib), 0.2],
      [...swung(3.84, 2.4, jib), 0.17], [...swung(3.63, 2.12, jib), 0.16], [...swung(3.6, 1.6, jib), 0.16], [...swung(3.6, 0.9, jib), 0.16], [...swung(3.68, 0.62, jib), 0.14],
      [basket[0] + 0.29, basket[1] - 0.1, 0.12]
    ], 0.036, COLORS.black);
  }

  // Zeichnung in Fahrzeugmaßen, verschoben auf ihr Gelenk
  const hung = (draw, x, y = 0) => (b) => { const g = b.empty(); draw(g); b.merge(g, [-x, -y, 0]); };
  const [JIB_X, JIB_Y] = spin([HEAD, 0], BOOM.tilt).map((v, i) => v + BOOM.at[i]);

  // Bewegliche Teile, Eltern zuerst: at ist das Gelenk im Elternteil, turn die Drehung in Fahrstellung,
  // touch die Fläche zum Antippen ('box' großzügig, 'shape' genau), live wird bei jeder Bewegung neu gezeichnet
  const RIG_NODES = [
    ...LEGS.flatMap(([x, s], i) => [
      { id: `leg${i}`, draw: (b) => drawSupport(b, x, s), touch: 'box' },
      { id: `foot${i}`, parent: `leg${i}`, draw: (b) => drawFoot(b, x, s) }
    ]),
    { id: 'turret', at: [TURN, 0, 0], draw: hung((b) => { drawReel(b); drawTurret(b); drawOperator(b); }, TURN), touch: 'shape' },
    { id: 'tube', parent: 'turret', at: [LIFT_LOW[0] - TURN, LIFT_LOW[1], 0], turn: Math.atan2(LIFT_HIGH[1] - LIFT_LOW[1], LIFT_HIGH[0] - LIFT_LOW[0]) / DEG, draw: drawLiftTube },
    { id: 'rod', parent: 'tube', at: [LIFT_LENGTH, 0, 0], draw: drawLiftRod },
    { id: 'boom', parent: 'turret', at: [BOOM.at[0] - TURN, BOOM.at[1], 0], turn: BOOM.tilt, draw: drawBoom, touch: 'box' },
    ...[0, 1, 2].map((i) => ({ id: `stage${i}`, parent: i ? `stage${i - 1}` : 'boom', draw: (b) => drawBoomStage(b, i), touch: 'shape' })),
    { id: 'jib', parent: 'stage2', at: [HEAD, 0, 0], turn: -BOOM.tilt, draw: hung(drawJib, JIB_X, JIB_Y), touch: 'shape' },
    { id: 'basket', parent: 'jib', at: [BASKET[0] - JIB_X, BASKET[1] - JIB_Y, 0], draw: hung(drawBasket, ...BASKET), touch: 'box' },
    { id: 'hose', parent: 'turret', draw: drawHose, live: true }
  ];

  // Stellt alle Teile auf die Zeit t und liefert, wie weit das Fahrzeug angehoben ist
  function moveRig(nodes, t) {
    const { out, down, rise, up, swing, reach, jib } = poseAt(t);
    LEGS.forEach(([, s], i) => {
      nodes.get(`leg${i}`).position.z = s * out;
      nodes.get(`foot${i}`).position.y = -down;
    });
    nodes.get('turret').rotation.y = swing * DEG;
    nodes.get('boom').rotation.z = (BOOM.tilt + up) * DEG;
    for (const i of [0, 1, 2]) nodes.get(`stage${i}`).position.x = reach;
    // Der Korbarm hängt am Arm und der Korb bleibt waagerecht
    nodes.get('jib').rotation.z = (jib - BOOM.tilt - up) * DEG;
    nodes.get('basket').rotation.z = -jib * DEG;
    // Hubzylinder zeigt immer auf seine Lasche am Arm
    const [x, y] = spin([LIFT_HIGH[0] - BOOM.at[0], LIFT_HIGH[1] - BOOM.at[1]], up).map((v, i) => v + BOOM.at[i] - LIFT_LOW[i]);
    nodes.get('tube').rotation.z = Math.atan2(y, x);
    nodes.get('rod').position.x = Math.hypot(x, y);
    return rise;
  }

  // Dauer in Sekunden; ab mastAt hebt sich der Mast. Ausschnitte: legsBox mit Stützen, box mit ausgefahrenem Mast
  const RIG = { nodes: RIG_NODES, move: moveRig, seconds: 9, mastAt: MAST_AT, legsBox: [-4.65, 4.65, 0, 3.5, -2.3, 2.3], box: [-4.65, 6.6, 0, 10.4, -2.45, 4.2] };

  // Alle beweglichen Teile in Fahrstellung, für das Vorschaubild
  function drawRig(b, parent) {
    for (const { id, at, turn = 0, draw } of RIG_NODES.filter((node) => node.parent === parent)) {
      const g = b.empty();
      draw(g);
      drawRig(g, id);
      b.merge(g, at, [0, 0, turn]);
    }
  }

  // Fahrerhaus, nur bei „Durchblick“ durchsichtig
  function drawCladding(b) {
    drawCab(b);
    drawFront(b);
  }

  // Alles, was fest steht und nie durchsichtig wird
  function drawBase(b) {
    for (const draw of [drawCabSteps, drawChassis, drawTail, drawStairs]) draw(b);
    drawShutterFrames(b);
    drawAttached(b);
  }

  // ---------- Geräteaufbau ----------

  // Halterungen der Krankentrage am Aufbau
  function drawAttached(b) {
    // Aluminiumrahmen vorn und hinten
    bars(b, [[BOX0 - 0.05, 1.24, -1.18], [BOX0 - 0.05, 1.66, -1.18], [BOX0 - 0.05, 1.66, -0.7], [BOX0 - 0.05, 1.24, -0.7], [BOX0 - 0.05, 1.24, -1.18]], 0.035);
    for (const z of [-1.02, -0.86]) bars(b, [[BOX0 - 0.05, 1.24, z], [BOX0 - 0.05, 1.66, z]], 0.025);
    for (const z of [-0.5, 0.5]) {
      bars(b, [[BOX1 + 0.06, 1.42, z - 0.26], [BOX1 + 0.06, 2.12, z - 0.26], [BOX1 + 0.06, 2.12, z + 0.26], [BOX1 + 0.06, 1.42, z + 0.26], [BOX1 + 0.06, 1.42, z - 0.26]], 0.045);
      bars(b, [[BOX1 + 0.06, 1.42, z + 0.14], [BOX1 + 0.06, 2.12, z + 0.14]], 0.03);
      for (const y of [1.5, 2.04]) b.cyl(0.03, 0.1, COLORS.steel, [BOX1 + 0.05, y, z - 0.3], [0, 90, 0]);
    }
  }

  // Rahmen, Regenleiste und Griff neben den Rollläden
  function drawShutterFrames(b) {
    for (const z of [-1, 1]) {
      const out = z * (HALF - 0.01);
      for (const x of [SHUT0 - 0.02, SHUT1 + 0.02]) block(b, [x - 0.02, x + 0.02], [SHUT_LOW, SHUT_TOP + 0.02], [out - 0.02, out + 0.02], DARK);
      b.box(BOX1 - BOX0 + 0.04, 0.05, 0.06, COLORS.alu, [(BOX0 + BOX1) / 2, SHUT_TOP + 0.05, z * (HALF + 0.015)]);
      b.tube([[2.05, 1.55, z * HALF], [2.05, 1.57, z * (HALF + 0.05)], [2.05, 1.82, z * (HALF + 0.05)], [2.05, 1.84, z * HALF]], 0.014, DARK);
    }
  }

  // Wände und Dach des Geräteaufbaus mit Öffnungen für die Rollläden
  function drawShell(b) {
    for (const z of [-1, 1]) {
      const wall = (points) => plate(b, points, 0.05, RED, [0, 0, z * (HALF - 0.025)]);
      wall(rect(BOX0, SHUT0 - 0.04, DECK, BOX_TOP));
      wall(rect(SHUT1 + 0.04, BOX1, DECK, BOX_TOP));
      wall(rect(SHUT0 - 0.04, SHUT1 + 0.04, DECK, SHUT_LOW));
      wall(rect(SHUT0 - 0.04, SHUT1 + 0.04, SHUT_TOP, BOX_TOP));
    }
    const wide = HALF * 2 - 0.1;
    b.box(0.04, BOX_TOP - DECK, wide, RED, [BOX0 + 0.02, (BOX_TOP + DECK) / 2, 0]).box(0.04, BOX_TOP - DECK, wide, RED, [BOX1 - 0.02, (BOX_TOP + DECK) / 2, 0]);
    b.box(BOX1 - BOX0 - 0.08, 0.04, wide, RED, [(BOX0 + BOX1) / 2, BOX_TOP - 0.02, 0]);
    // Heckkante mit Leuchten, 33/1 und zwei Luken auf dem Dach
    b.box(0.03, 0.05, 2.2, COLORS.alu, [BOX1 + 0.012, BOX_TOP - 0.03, 0]);
    for (const z of [-1, 1]) {
      for (const [q, color] of [[0.92, DARK], [0.55, AMBER], [0.3, AMBER]]) b.box(0.03, 0.045, 0.2, color, [BOX1 + 0.03, BOX_TOP - 0.03, z * q]);
      b.box(0.012, 0.03, 0.16, BLUE, [BOX1 + 0.05, BOX_TOP - 0.03, z * 0.92]);
      b.box(0.16, 0.015, 0.05, DARK, [1.3, BOX_TOP + 0.01, z * 0.7]);
    }
    b.decal(0.24, 0.09, lettering('33/1', PRINT, '800'), [BOX1 + 0.004, 2.37, 1.02], [0, 90, 0]);
    b.line([1.25, BOX_TOP + 0.003, -1.1], [1.25, BOX_TOP + 0.003, 1.1]);
  }

  // Boden und Trennwand der Gerätefächer und Einrichtung des Fahrerhauses aus js/vehicle-models-hab.js
  function drawInside(b) {
    b.model('room-hab', [-3.7, 1.1, 0]);
    const [x0, x1] = [BOX0 + 0.05, BOX1 - 0.05];
    b.box(x1 - x0, 0.02, 2.36, DARK, [(x0 + x1) / 2, 1.23, 0]).box(x1 - x0, 1.1, 0.02, COLORS.alu, [(x0 + x1) / 2, 1.78, 0]);
  }

  // Rollladen auf der Seite z; dy verschiebt ihn zum Scharnier
  function drawShutter(b, z, dy = 0) {
    const [mid, out] = [(SHUT0 + SHUT1) / 2, z * (HALF + 0.004)];
    b.box(SHUT1 - SHUT0, SHUT_TOP - SHUT_LOW, 0.02, COLORS.steel, [mid, (SHUT_TOP + SHUT_LOW) / 2 - dy, z * (HALF - 0.008)]);
    for (let y = SHUT_LOW + 0.09; y < SHUT_TOP - 0.02; y += 0.055) b.line([SHUT0, y - dy, out], [SHUT1, y - dy, out], COLORS.aluDark);
  }

  // Griffleiste unten am Rollladen auf der Seite z
  function drawShutterBar(b, z) {
    b.box(SHUT1 - SHUT0, 0.07, 0.03, COLORS.alu, [(SHUT0 + SHUT1) / 2, SHUT_LOW + 0.035, z * (HALF - 0.004)]);
    b.box(0.36, 0.045, 0.03, DARK, [(SHUT0 + SHUT1) / 2, SHUT_LOW + 0.05, z * (HALF + 0.02)]).cyl(0.028, 0.04, DARK, [(SHUT0 + SHUT1) / 2, SHUT_LOW + 0.05, z * (HALF + 0.02)]);
  }

  // ---------- Bewegliche Teile und Leuchten ----------

  // Rollladen, der nach oben läuft (t von 0 bis 1)
  const shutterDoors = (z) => [
    { draw: (b) => drawShutter(b, z, SHUT_TOP), hinge: [0, SHUT_TOP, 0], move: (object, t) => { object.scale.y = 1 - 0.95 * t; } },
    { draw: (b) => drawShutterBar(b, z), hinge: [0, 0, 0], move: (object, t) => { object.position.y = t * (SHUT_TOP - SHUT_LOW - 0.1); } }
  ];
  const DOORS = {
    Kabine: [1, -1].map((z) => {
      const hinge = [DOOR0, 0, z * CAB];
      return { draw: (b) => drawCabDoor(b, z, hinge), hinge, move: (object, t) => { object.rotation.y = -z * t * 75 * DEG; } };
    }),
    G1: shutterDoors(1),
    G2: shutterDoors(-1),
    Außen: [] // ohne Tür, die Geräte sind immer zu sehen
  };

  // Leuchten, die mit dem Blaulicht angehen; turn: Gruppe 0 und 1 blitzen im Wechsel
  const BLINK = { color: 0x2a7dff, core: 0xc4e4ff, turn: 0 };
  const REARWARD = { size: [0.02, 0.04, 0.19], shine: 0.5, color: 0xff9d0a, core: 0xffe9a8, turn: 1, offset: 0.06 };
  const BEACONS = [1, -1].flatMap((z) => [
    { at: [-4.08, 2.875, z * 0.86], size: [0.13, 0.17, 0.13], shine: 1.3, ...BLINK, tap: true, offset: -0.05 },
    { at: [-4.62, 2.62, z * 0.94], size: [0.05, 0.08, 0.2], shine: 0.9, ...BLINK, offset: -0.08 },
    { at: [-4.652, 1.17, z * 0.5], size: [0.02, 0.04, 0.15], shine: 0.6, ...BLINK, offset: -0.06 },
    { at: [-4.683, 0.74, z * 0.9], size: [0.02, 0.1, 0.32], shine: 0.9, color: 0xffe07a, core: 0xfffbe8, turn: 1, offset: -0.08 },
    { at: [BOX1 + 0.058, BOX_TOP - 0.03, z * 0.92], size: [0.02, 0.04, 0.17], shine: 0.6, ...BLINK, offset: 0.06 },
    ...[0.55, 0.3].map((q) => ({ at: [BOX1 + 0.05, BOX_TOP - 0.03, z * q], ...REARWARD }))
  ]);

  // Frontscheibe, hinter der nach einem Tipp die Besatzung winkt: Form, Glanz der dunklen Scheibe, Platz zwischen den Schultern, Größe und Innenraum
  const CREW = {
    screen: (b) => b.box(0.03, 0.66, 2.1, GLASS, [-4.567, 2.1, 0], [0, 0, -9]),
    shine: drawShine,
    at: [-4.08, 1.96, 0], scale: 1, seats: [0.52, -0.52], half: 1.14, low: -0.55, high: 0.65
  };

  window.Vehicle3D.addVehicle('hab', { crew: CREW, doors: DOORS, beacons: BEACONS, rig: RIG, base: drawBase, cladding: drawCladding, shell: drawShell, inside: drawInside, lining: drawLining });

  // Ganzes Fahrzeug mit geschlossenen Türen, nur für das Vorschaubild in der Auswahl
  window.Vehicle3D.addModels({
    'vehicle-hab'(b) {
      drawBase(b);
      drawCladding(b);
      drawShine(b);
      drawRig(b);
      drawShell(b);
      b.model('bay-hab-outside', [0, 0, 0]);
      for (const z of [1, -1]) {
        drawCabDoor(b, z);
        drawShutter(b, z);
        drawShutterBar(b, z);
      }
    }
  });
})();
