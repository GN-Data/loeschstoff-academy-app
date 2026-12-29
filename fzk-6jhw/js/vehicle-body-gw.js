/**
 * Gerätewagen 59/1 für die 3D-Ansicht der Fahrzeugkunde (Issue #10), gezeichnet aus Grundkörpern.
 * Maße in Metern: Länge 7,40, Breite 2,50, Höhe 3,35; alles andere ist nach Fotos geschätzt.
 * x von der Front (-3,7) zum Heck (+3,7), y ab Straße, z zur Fahrerseite (+) und Beifahrerseite (-).
 * Getrennte Teile, damit die Bühne sie getrennt bewegen oder durchsichtig machen kann:
 * base (Kabine, Fahrgestell, Vorderteil), doors (Rollladen und Klappen, die aufgehen), shell (Wände und Dach des GR), title (Schriftzug über beiden), inside (Innenraum des GR), lift (Ladebordwand).
 */
(function() {
  const { COLORS, DEG, chequer } = window.Vehicle3D.kit;
  const RED = 0xd62b20;
  const YELLOW = 0xffc91c; // Streifen, etwas wärmer als die Geräte
  const WHITE = 0xf1f4f6;
  const DARK = 0x2b323b;
  const GLASS = 0x6d8ba1;
  const GLINT = 0x9db6c7;
  const BLUE = 0x2b7bff;
  const AMBER = 0xff9d1e;
  const LAMP = 0xfff3c4;
  const PRINT = '#FFC91C'; // Farbe der gelben Aufkleber
  const HALF = 1.25; // halbe Breite des Aufbaus
  const CAB = 1.2; // halbe Breite der Kabine
  const [DOOR_FRONT, DOOR_REAR, DOOR_SILL, DOOR_TOP] = [-1.93, -1.12, 0.94, 2.36]; // hintere Kabinentüren, die Scharniere sitzen vorn
  // Gelbe Streifen der Kabine von der Fahrertür über die hintere Tür
  const STRIPES = [[[-2.28, 1.36], [-1.14, 1.5], [-1.14, 1.64]], [[-2.28, 1.33], [-1.14, 1.3], [-1.14, 1.45]]];
  const FRONT_AXLE = -2.42;
  const REAR_AXLE = 1.45;
  const TIRE = 0.408; // Radius bei 265/70 R17,5
  const BOX = -0.7; // hier beginnt der Aufbau
  const GR = 0.8; // hier beginnt der GR
  const REAR = 3.55;
  const TOP = 3.3;
  const SILL = 0.98; // Unterkante der Seitenwände
  const FLOOR = 1.05;
  const LIFT_HEIGHT = 2.1;

  // Umriss aus Punkten in der Ebene x/y, als Platte der Dicke depth mit der Mitte z
  function plate(b, points, depth, color, z = 0) {
    const shape = new b.T.Shape(points.map(([x, y]) => new b.T.Vector2(x, y)));
    return b.add(new b.T.ExtrudeGeometry(shape, { depth, bevelEnabled: false }), color, [0, 0, z - depth / 2]);
  }

  // Schneidet ein Vieleck an der Geraden a·x + b·y <= c ab
  function clip(points, a, b, c) {
    const out = [];
    points.forEach((p, i) => {
      const q = points[(i + 1) % points.length];
      const [dp, dq] = [a * p[0] + b * p[1] - c, a * q[0] + b * q[1] - c];
      if (dp <= 0) out.push(p);
      if (dp * dq < 0) out.push([p[0] + (q[0] - p[0]) * dp / (dp - dq), p[1] + (q[1] - p[1]) * dp / (dp - dq)]);
    });
    return out;
  }

  // Umriss mit runden Ecken, r ist der größte Radius
  function rounded(points, r) {
    const out = [];
    points.forEach((p, i) => {
      const before = points[(i + points.length - 1) % points.length];
      const after = points[(i + 1) % points.length];
      const toward = (q) => {
        const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const t = Math.min(0.45, r / length);
        return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      };
      const [from, to] = [toward(before), toward(after)];
      for (const t of [0, 0.33, 0.67, 1]) {
        out.push([0, 1].map((k) => (1 - t) ** 2 * from[k] + 2 * t * (1 - t) * p[k] + t * t * to[k]));
      }
    });
    return out;
  }

  // Gewölbter Körper durch mehrere Querschnitte mit gleich vielen Punkten [x, y, z], an beiden Enden geschlossen.
  // Der Umlaufsinn der Punkte ist egal: Das Vorzeichen des Rauminhalts zeigt, ob die Flächen nach innen weisen.
  function loft(b, sections, color) {
    const n = sections[0].length;
    const last = sections.length - 1;
    const positions = sections.flat(2);
    const index = [];
    for (let s = 0; s < last; s++) for (let i = 0; i < n; i++) {
      const [p, q] = [s * n + i, s * n + (i + 1) % n];
      index.push(p, q, p + n, q, q + n, p + n);
    }
    const end = last * n;
    for (let i = 1; i < n - 1; i++) index.push(0, i + 1, i, end, end + i, end + i + 1);
    const corner = (i) => new b.T.Vector3().fromArray(positions, index[i] * 3);
    let volume = 0;
    for (let i = 0; i < index.length; i += 3) volume += corner(i).dot(corner(i + 1).cross(corner(i + 2)));
    if (volume < 0) index.reverse();
    const geometry = new b.T.BufferGeometry();
    geometry.setAttribute('position', new b.T.Float32BufferAttribute(positions, 3));
    geometry.setIndex(index);
    const facets = geometry.toNonIndexed(); // ohne gemeinsame Ecken, sonst überstrahlt das Glanzlicht die Aufschrift
    facets.computeVertexNormals();
    return b.add(facets, color);
  }

  // Rechteck auf beiden Seiten des Fahrzeugs, bei halber Breite half
  function strips(b, x0, x1, y0, y1, color, half, thick = 0.012) {
    for (const z of [-1, 1]) b.box(x1 - x0, y1 - y0, thick, color, [(x0 + x1) / 2, (y0 + y1) / 2, z * half]);
  }

  // Reflexstreifen aus drei Linien auf beiden Seiten
  function reflex(b, x0, x1, y0, y1, half) {
    strips(b, x0, x1, y0, y1, YELLOW, half);
    const wide = x1 - x0 > y1 - y0;
    for (const z of [-1, 1]) for (const t of [0.33, 0.67]) {
      const out = z * (half + 0.007);
      if (wide) b.line([x0, y0 + (y1 - y0) * t, out], [x1, y0 + (y1 - y0) * t, out], COLORS.ochre);
      else b.line([x0 + (x1 - x0) * t, y0, out], [x0 + (x1 - x0) * t, y1, out], COLORS.ochre);
    }
  }

  // Zeichnung für einen Schriftzug, der die Fläche genau ausfüllt; so sieht er mit jeder Schrift des Geräts gleich breit aus
  function lettering(text, color, font = 'italic 900') {
    return (g, w, h) => {
      g.font = `${font} 100px "Arial Black", "Roboto", Arial, sans-serif`;
      const m = g.measureText(text);
      const width = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      const height = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      g.scale(w / width, h / height);
      g.fillStyle = color;
      g.fillText(text, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
      // Kräftiger nachziehen, weil nicht jedes Gerät eine sehr fette Schrift hat
      g.strokeStyle = color;
      g.lineWidth = 4;
      g.strokeText(text, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
    };
  }

  // Aufkleber auf beiden Seiten an derselben Stelle des Fahrzeugs, überall von links nach rechts lesbar
  function sideDecal(b, w, h, paint, x, y, half) {
    b.decal(w, h, paint, [x, y, half]).decal(w, h, paint, [x, y, -half], [0, 180, 0]);
  }

  // Gebäude des Klinikums als Strichzeichnung, Punkte auf einer Fläche von 1720 × 900
  function drawClinic(g, w, h) {
    const strokes = [
      // Linker Flügel mit Dach und Ziergiebel
      [18, 648, 48, 620, 142, 428, 285, 428], [48, 620, 48, 655], [48, 620, 375, 607], [335, 428, 558, 430],
      [230, 550, 217, 547, 217, 532, 230, 528, 236, 495, 268, 470, 286, 440, 288, 405, 308, 392, 328, 405, 336, 440, 360, 480, 385, 500, 388, 527, 398, 532, 396, 547, 383, 547, 387, 600],
      [300, 442, 302, 430, 310, 428, 318, 436, 318, 450, 310, 458, 302, 452, 300, 442],
      // Verbindungsbau und Türmchen
      [393, 595, 528, 590], [393, 595, 405, 850], [403, 730, 428, 706, 533, 704, 665, 630], [535, 698, 655, 628],
      [528, 545, 533, 704], [514, 533, 570, 473, 605, 490, 618, 525, 514, 533, 528, 548], [565, 462, 571, 455, 577, 462, 571, 470, 565, 462], [618, 525, 622, 612], [588, 553, 607, 555],
      [544, 560, 559, 560, 559, 583, 544, 583, 544, 560],
      // Spitzer Giebel
      [558, 430, 562, 350, 572, 300, 570, 290, 582, 250, 594, 288, 608, 310, 625, 375, 636, 430, 658, 465, 655, 505, 643, 508, 664, 540, 672, 545, 665, 630], [618, 370, 633, 370, 633, 388, 620, 388], [643, 508, 640, 440, 628, 395],
      [622, 664, 632, 652, 645, 664, 633, 677, 622, 664],
      // Hauptgebäude mit Dach, Mittelgiebel und Gauben
      [596, 293, 985, 300], [1035, 302, 1230, 305, 1275, 462, 1337, 528, 664, 540], [1320, 530, 1350, 847], [1230, 305, 1420, 208], [1275, 462, 1455, 402],
      [897, 430, 932, 418, 945, 395, 943, 372, 984, 340, 988, 305, 1000, 288, 1022, 288, 1038, 308, 1050, 332, 1095, 362, 1110, 400, 1098, 425, 1102, 510], [945, 435, 947, 510],
      [1000, 288, 997, 270, 1009, 262, 1021, 272, 1018, 288], [1005, 350, 1018, 343, 1028, 355, 1018, 370],
      [965, 407, 1068, 402, 1070, 445, 965, 450, 965, 407], [980, 532, 978, 478, 1012, 474, 1015, 532], [1036, 532, 1033, 474, 1068, 470, 1072, 532],
      [780, 443, 814, 490, 818, 525], [820, 443, 860, 487, 862, 517], [814, 490, 860, 487], [1145, 450, 1180, 485, 1183, 518], [1186, 442, 1230, 482, 1233, 515], [1180, 485, 1230, 482],
      // Torbogen
      [655, 885, 658, 800, 650, 740, 672, 737, 710, 706, 755, 697, 800, 706, 838, 737, 853, 737, 850, 800, 866, 877], [686, 877, 680, 745, 715, 718, 755, 711, 800, 720, 828, 745, 836, 877],
      [743, 684, 754, 673, 766, 684, 754, 696, 743, 684],
      // Turm mit geschweifter Haube
      [1480, 415, 1510, 837], [1735, 290, 1812, 828],
      [1452, 382, 1450, 300, 1437, 300, 1462, 262, 1455, 200, 1475, 150, 1500, 130, 1510, 90, 1540, 60, 1540, 35, 1552, 26, 1565, 35, 1580, 62, 1612, 85, 1630, 95, 1622, 118, 1645, 155, 1690, 185, 1698, 235, 1735, 290],
      [1475, 150, 1440, 172, 1420, 208, 1387, 288], [1450, 300, 1505, 297], [1455, 285, 1510, 272], [1452, 350, 1505, 345], [1700, 270, 1728, 268], [1700, 288, 1735, 287], [1688, 328, 1738, 326],
      [1555, 132, 1570, 122, 1586, 135, 1588, 160, 1566, 160], [1572, 215, 1570, 187, 1586, 187, 1588, 215]
    ];
    // Ganze Fenster als [x, y, Breite, Höhe], Turmfenster als offene Winkel [x, y, Breite, Höhe]
    const windows = [[78, 642, 34, 52], [134, 642, 32, 52], [192, 640, 34, 52], [258, 637, 40, 54], [328, 632, 42, 57], [195, 756, 34, 54], [265, 755, 42, 55], [352, 754, 40, 55],
      [280, 514, 32, 58], [323, 510, 32, 58], [410, 645, 34, 52], [456, 643, 34, 52], [500, 641, 28, 52], [436, 768, 34, 63], [508, 767, 38, 63], [572, 766, 38, 65],
      [897, 605, 48, 74], [1042, 600, 50, 77], [1143, 600, 48, 75], [1236, 598, 48, 77], [876, 743, 48, 75], [972, 741, 50, 77], [1060, 741, 44, 77], [1155, 740, 46, 79], [1248, 740, 48, 81]];
    const angles = [[1320, 475, 38, 36], [1420, 455, 30, 44], [1332, 602, 38, 66], [1410, 590, 46, 62], [1340, 738, 40, 78], [1426, 730, 44, 78],
      [1535, 421, 48, 65], [1660, 420, 46, 54], [1542, 570, 66, 74], [1670, 570, 62, 74], [1572, 723, 62, 80], [1695, 723, 62, 96], [135, 756, 32, 52]];
    // Der Turm rechts ist auf dem Foto durch den Blickwinkel zu breit
    const at = (x) => (x > 1340 ? 1340 + (x - 1340) * 0.8 : x);
    g.scale(w / 1720, h / 900);
    g.strokeStyle = g.fillStyle = PRINT;
    g.lineWidth = 11;
    g.lineJoin = g.lineCap = 'round';
    g.beginPath();
    for (const list of strokes) {
      for (let i = 0; i < list.length; i += 2) (i ? g.lineTo(at(list[i]), list[i + 1]) : g.moveTo(at(list[i]), list[i + 1]));
    }
    for (const [x, y, ww, hh] of windows) g.rect(x, y, ww, hh);
    for (const [x, y, ww, hh] of angles) {
      g.moveTo(at(x), y);
      g.lineTo(at(x + ww), y);
      g.lineTo(at(x + ww + 6), y + hh);
    }
    for (const x of [680, 725, 770]) {
      g.moveTo(x, 680);
      g.lineTo(x, 625);
      g.arc(x + 16, 620, 16, Math.PI, 0);
      g.lineTo(x + 34, 680);
      g.closePath();
    }
    g.stroke();
    // Turmuhr mit Kreuz
    for (const [r, from, to] of [[72, 0, 7], [62, 0.4, 5.9], [42, 0.9, 5.6]]) {
      g.beginPath();
      g.arc(at(1596), 290, r, from, to);
      g.stroke();
    }
    g.fillRect(at(1596) - 5, 260, 10, 58);
    g.fillRect(at(1596) - 22, 278, 44, 10);
  }

  // Kleiner runder Punkt ohne Tuscherand für Löcher und Schrauben, sichtbar zur Seite side
  function dot(b, radius, color, [x, y, z], side) {
    return b.add(new b.T.CircleGeometry(radius, 14), color, [x, y, z + side * 0.004], [0, side > 0 ? 0 : 180, 0], false);
  }

  // Reifen mit gerundeten Schultern und gleichmäßigem Umriss
  function tire(b, p) {
    const { T } = b;
    const shoulder = 0.035;
    const arc = (sign) => [0, 1, 2, 3, 4].map((i) => {
      const a = i * 22.5 * DEG;
      return new T.Vector2(TIRE - shoulder + Math.sin(a) * shoulder, sign * (0.13 - shoulder + Math.cos(a) * shoulder));
    });
    const profile = [new T.Vector2(0.2, -0.13), ...arc(-1), ...arc(1).reverse(), new T.Vector2(0.2, 0.13)];
    b.add(new T.LatheGeometry(profile, 72).rotateX(Math.PI / 2), DARK, p, undefined, false, true);
  }

  // Rad mit Felge, Lüftungslöchern und Radmuttern; dish: nach innen gewölbte Felge der Hinterachse
  function wheel(b, x, z, side, dish) {
    tire(b, [x, TIRE, z]);
    const face = z + side * 0.131;
    b.ring(0.3, 0.012, COLORS.black, [x, TIRE, face]);
    b.cyl(0.24, 0.01, COLORS.steel, [x, TIRE, face], undefined, { seg: 40 }).ring(0.232, 0.014, COLORS.steel, [x, TIRE, face + side * 0.004]);
    const holes = dish ? 8 : 6;
    const hub = dish ? 0.012 : 0.07;
    b.cyl(0.15, hub, dish ? COLORS.grey : COLORS.steel, [x, TIRE, face + side * hub / 2]).cyl(0.065, 0.05, dish ? DARK : COLORS.grey, [x, TIRE, face + side * hub]);
    for (let i = 0; i < holes; i++) {
      const a = (i + 0.5) * 360 / holes * DEG;
      dot(b, 0.026, DARK, [x + Math.cos(a) * 0.19, TIRE + Math.sin(a) * 0.19, face + side * 0.006], side);
      dot(b, 0.014, DARK, [x + Math.cos(a) * 0.112, TIRE + Math.sin(a) * 0.112, face + side * (hub + 0.002)], side);
    }
  }

  // Seitenscheibe mit dunklem Rand und Glanzstreifen; z ist die Fahrzeugseite
  function pane(b, z, points, glint) {
    const out = z * (CAB + 0.004);
    plate(b, rounded(points, 0.07), 0.014, DARK, out);
    const [cx, cy] = [0, 1].map((k) => points.reduce((sum, p) => sum + p[k], 0) / points.length);
    const inner = points.map(([x, y]) => [x + (x > cx ? -0.035 : 0.035), y + (y > cy ? -0.035 : 0.035)]);
    plate(b, rounded(inner, 0.05), 0.022, GLASS, out);
    for (const [x, w] of glint) plate(b, [[x, 1.75], [x + w, 1.75], [x + w + 0.18, 2.2], [x + 0.18, 2.2]], 0.026, GLINT, out);
  }

  // Hintere Kabinentür mit Warndreieck und Anhaltestab innen; Ursprung ist hinge
  function drawCabDoor(target, z, hinge = [0, 0, 0]) {
    const b = target.empty();
    const [x0, x1, out, inside] = [DOOR_FRONT + 0.004, DOOR_REAR - 0.004, z * (CAB + 0.004), z * (CAB - 0.056)];
    const flat = (px, py) => [px, py, z * (CAB - 0.062)];
    plate(b, [[x0, DOOR_SILL + 0.004], [x0, DOOR_TOP - 0.004], [x1, DOOR_TOP - 0.004], [x1, DOOR_SILL + 0.004]], 0.05, RED, z * (CAB - 0.025));
    pane(b, z, [[-1.86, 1.66], [-1.86, 2.28], [-1.18, 2.28], [-1.18, 1.66]], [[-1.7, 0.09], [-1.56, 0.03]]);
    plate(b, rounded([[-1.28, 1.24], [-1.28, 1.42], [-1.16, 1.42], [-1.16, 1.24]], 0.03), 0.02, COLORS.black, out);
    b.box(0.04, 0.15, 0.04, DARK, [-1.25, 1.33, z * (CAB + 0.025)]).box(0.66, 0.06, 0.008, YELLOW, [-1.47, 0.97, out]);
    for (const stripe of STRIPES) plate(b, clip(stripe, -1, 0, -x0), 0.012, YELLOW, out);
    // Innenseite mit Scheibe und Riffelblech
    b.box(0.62, 0.6, 0.012, GLASS, [-1.525, 1.98, inside]).box(0.7, 0.1, 0.03, DARK, [-1.525, 1.61, inside]).box(0.7, 0.48, 0.012, COLORS.steel, [-1.525, 1.27, inside]);
    chequer(b, 0.68, 0.46, (u, v) => flat(-1.865 + u, 1.04 + v));
    const turn = z > 0 ? 180 : 0;
    b.model('warning-triangle', [-1.42, 1.23, z * (CAB - 0.08)], [0, turn, 0]).model('stop-paddle', [-1.76, 1.33, z * (CAB - 0.09)], [0, turn, -20 * z]);
    target.merge(b, hinge.map((value) => -value), [0, 0, 0]);
  }

  // Dach, Türen und Seitenscheiben der Doppelkabine
  function drawCabSides(b) {
    const body = [[-3.62, 0.9], [-3.66, 1.6], [-3.56, 2.2], [-3.44, 2.5], [-3.2, 2.6], [-1, 2.6], [-0.92, 2.52], [-0.92, 0.9]];
    // Vorn massiv, dahinter hohl für die Mannschaftskabine: Dach, Boden und Rückwand
    const wide = CAB * 2 - 0.06;
    plate(b, clip(body, 1, 0, -2.97), wide, RED);
    plate(b, clip(clip(body, -1, 0, 2.97), 0, -1, -2.38), wide, RED);
    plate(b, clip(clip(body, -1, 0, 2.97), 0, 1, 0.985), wide, RED);
    plate(b, clip(body, -1, 0, 0.96), wide, RED);
    // Leicht eingezogene Außenhaut, damit die Dachkante gerundet wirkt; ausgespart sind die hinteren Türen
    const skin = [[-3.62, 0.9], [-3.66, 1.6], [-3.56, 2.2], [-3.46, 2.42], [-0.92, 2.42], [-0.92, 0.9]];
    const door = clip(clip(skin, -1, 0, -DOOR_FRONT), 1, 0, DOOR_REAR);
    for (const part of [clip(skin, 1, 0, DOOR_FRONT), clip(skin, -1, 0, -DOOR_REAR), clip(door, 0, -1, -DOOR_TOP), clip(door, 0, 1, DOOR_SILL)]) {
      for (const z of [-1, 1]) plate(b, part, 0.05, RED, z * (CAB - 0.025));
    }
    for (const z of [-1, 1]) {
      const out = z * (CAB + 0.004);
      pane(b, z, [[-3.4, 1.46], [-3.3, 2.28], [-2.42, 2.28], [-2.36, 1.7], [-2.62, 1.66], [-2.86, 1.5]], [[-2.95, 0.12], [-2.78, 0.04]]);
      pane(b, z, [[-2.28, 1.68], [-2.28, 2.28], [-2.02, 2.28], [-1.98, 1.68]], []);
      // Türfugen, Regenleiste und Griffe
      const seam = (points) => points.slice(1).forEach((p, i) => b.line([...points[i], z * (CAB + 0.006)], [...p, z * (CAB + 0.006)]));
      seam([[-3.53, 0.94], [-3.55, 1.55], [-3.42, 2.36], [-2.32, 2.36], [-2.32, 1.5], [-2.3, 1.06]]);
      b.box(2.4, 0.035, 0.03, DARK, [-2.13, 2.4, z * (CAB + 0.008)]);
      plate(b, rounded([[-2.56, 1.24], [-2.48, 1.42], [-2.36, 1.42], [-2.36, 1.22]], 0.03), 0.02, COLORS.black, out);
      b.box(0.04, 0.15, 0.04, DARK, [-2.4, 1.32, z * (CAB + 0.025)]);
      // Ecke zwischen Front und Tür mit Luftspalt
      plate(b, [[-3.63, 1.02], [-3.6, 1.02], [-3.585, 1.48], [-3.62, 1.48]], 0.012, DARK, out);

      // Hauptspiegel: schmales rotes Gehäuse zwischen schwarzen Kappen, unten am Fuß, oben am gebogenen Arm
      const housing = (levels, color) => {
        loft(b, levels.map(([y, w]) => rounded([[-0.075, -0.07], [0.06, -0.1], [0.06, 0.1], [-0.075, 0.07]], 0.06)
          .map(([x, q]) => [-3.36 + x * w, y, z * (CAB + 0.19) - q * w])), color);
      };
      housing([[1.7, 0.88], [1.8, 0.98], [2.1, 1], [2.24, 0.95]], RED);
      housing([[1.64, 0.7], [1.7, 0.9]], DARK);
      housing([[2.24, 0.97], [2.285, 0.75]], DARK);
      b.box(0.008, 0.46, 0.15, GLASS, [-3.297, 1.98, z * (CAB + 0.19)]);
      b.tube([[-3.36, 2.27, z * (CAB + 0.17)], [-3.38, 2.33, z * (CAB + 0.08)], [-3.42, 2.3, z * (CAB + 0.02)], [-3.43, 2.2, z * CAB]], 0.02, DARK);
      b.tube([[-3.36, 1.66, z * (CAB + 0.19)], [-3.4, 1.58, z * (CAB + 0.12)], [-3.47, 1.51, z * (CAB + 0.04)]], 0.03, DARK);
      plate(b, rounded([[-3.62, 1.42], [-3.6, 1.54], [-3.36, 1.55], [-3.28, 1.49], [-3.36, 1.42]], 0.05), 0.07, DARK, z * (CAB + 0.035));
      // Ansaugung hinter der Kabine
      b.box(0.09, 0.85, 0.24, DARK, [-0.87, 1.95, z * 1.02]);
      for (let y = 1.6; y < 2.35; y += 0.07) b.line([-0.9, y, z * 1.142], [-0.83, y + 0.03, z * 1.142], COLORS.grey);
    }

    // Reflexstreifen und gelbe Fächer
    reflex(b, -3.36, -1.0, 2.45, 2.54, CAB - 0.024);
    reflex(b, -3.5, -2.98, 0.94, 1.0, CAB + 0.004);
    for (const z of [-1, 1]) {
      const out = z * (CAB + 0.004);
      for (let i = 0; i < 9; i++) {
        const [y, w] = [0.95 + i * 0.158, 0.17 - Math.max(0, i - 3) * 0.022];
        plate(b, rounded([[-0.94 - w, y], [-0.94 - w, y + 0.135], [-0.94, y + 0.135], [-0.94, y]], 0.025), 0.012, YELLOW, out);
      }
      for (const stripe of STRIPES) plate(b, clip(stripe, 1, 0, DOOR_FRONT), 0.012, YELLOW, out);
    }
    const doorText = (g, w, h) => {
      const line = (text, y) => {
        g.save();
        g.translate(0, y);
        lettering(text, '#D5DADF', '700')(g, w, h * 0.4);
        g.restore();
      };
      line('WERKFEUERWEHR', 0);
      line('ISAR-AMPER-KLINIKUM', h * 0.58);
    };
    sideDecal(b, 0.52, 0.12, doorText, -3.06, 1.23, CAB + 0.006);
    sideDecal(b, 0.3, 0.05, lettering('TGL 12.250', '#E6EAEE'), -2.52, 1.52, CAB + 0.006);
  }

  // Front mit Scheibe, Wischern, Grill, Stoßstange und Scheinwerfern hinter Gittern
  function drawFront(b) {
    const facing = [0, -90, 0];
    const tilt = [0, 0, -10];
    // Rote Frontplatte mit runden Ecken und Wartungsklappe
    b.box(0.05, 0.86, 2.2, RED, [-3.65, 1.3, 0]);
    b.box(0.04, 0.17, 2.24, DARK, [-3.67, 1.705, 0]);
    for (const z of [-0.62, 0.62]) b.box(0.03, 0.07, 0.42, COLORS.black, [-3.695, 1.69, z]).box(0.03, 0.025, 0.32, DARK, [-3.715, 1.7, z]);
    b.box(0.03, 0.6, 2.24, DARK, [-3.62, 2.05, 0], tilt).box(0.03, 0.54, 2.1, GLASS, [-3.632, 2.05, 0], tilt);
    for (const [z, w] of [[0.4, 0.12], [0.2, 0.04], [-0.6, 0.06]]) b.box(0.03, 0.53, w, GLINT, [-3.637, 2.05, z], [16, 0, -10]);
    for (const z of [-0.55, 0.45]) {
      b.box(0.02, 0.028, 0.86, DARK, [-3.69, 1.81, z], [5, 0, -10]).box(0.03, 0.24, 0.035, DARK, [-3.7, 1.73, z + 0.34], [-30, 0, 0]);
    }

    // Dunkler Grill als Trapez mit Chromleiste, darunter das Lüftungsgitter
    const grille = (points, x, thick, color) => {
      const shape = new b.T.Shape(points.map(([q, y]) => new b.T.Vector2(q, y)));
      b.add(new b.T.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false }), color, [x, 0, 0], facing);
    };
    grille([[-0.78, 1.38], [0.78, 1.38], [0.66, 0.92], [-0.66, 0.92]], -3.675, 0.03, DARK);
    grille([[-0.82, 1.43], [-0.2, 1.4], [0.2, 1.4], [0.82, 1.43], [0.78, 1.37], [0.22, 1.33], [0.12, 1.26], [-0.12, 1.26], [-0.22, 1.33], [-0.78, 1.37]], -3.7, 0.025, COLORS.steel);
    grille([[-0.12, 1.385], [0.12, 1.385], [0.09, 1.285], [-0.09, 1.285]], -3.722, 0.01, COLORS.black);
    b.box(0.03, 0.16, 1.3, COLORS.black, [-3.69, 0.92, 0]);
    for (const y of [0.87, 0.92, 0.97]) b.line([-3.707, y, -0.62], [-3.707, y, 0.62], COLORS.grey);
    for (const z of [-0.26, 0.26]) b.box(0.02, 0.035, 0.16, COLORS.steel, [-3.71, 0.95, z]);
    b.decal(0.46, 0.1, lettering('MAN', '#E6EAEE', '900'), [-3.71, 1.15, 0], facing);
    b.decal(1.35, 0.14, lettering('FEUERWEHR', PRINT), [-3.68, 1.53, 0.02], facing);

    // Weiße Stoßstange, seitlich herumgezogen, mit Vertiefung und leerem Schild
    const bumper = rounded([[-3.7, -1.16], [-3.56, -1.24], [-3.16, -1.24], [-3.16, 1.24], [-3.56, 1.24], [-3.7, 1.16]], 0.12);
    const shape = new b.T.Shape(bumper.map(([x, z]) => new b.T.Vector2(x, z)));
    b.add(new b.T.ExtrudeGeometry(shape, { depth: 0.52, bevelEnabled: false }), WHITE, [0, 0.88, 0], [90, 0, 0]);
    b.box(0.03, 0.2, 1.06, COLORS.black, [-3.695, 0.5, 0]).box(0.02, 0.11, 0.5, COLORS.white, [-3.715, 0.65, 0]).box(0.022, 0.11, 0.04, BLUE, [-3.716, 0.65, -0.23]);
    for (const z of [-0.5, 0.5]) b.box(0.06, 0.17, 0.2, DARK, [-3.71, 0.58, z]).ring(0.03, 0.01, COLORS.steel, [-3.72, 0.45, z], [0, 90, 0]);
    for (const side of [-1, 1]) {
      // Scheinwerfer um die Ecke, davor das Schutzgitter
      b.box(0.03, 0.13, 0.4, DARK, [-3.69, 0.73, side * 0.92]).box(0.034, 0.07, 0.3, LAMP, [-3.692, 0.735, side * 0.92]);
      b.box(0.03, 0.08, 0.3, DARK, [-3.69, 0.5, side * 0.94]).box(0.24, 0.13, 0.02, DARK, [-3.4, 0.73, side * 1.236]);
      const grid = (from, to) => b.line([-3.735, from[1], side * from[0]], [-3.735, to[1], side * to[0]]);
      for (let i = 0; i <= 6; i++) grid([0.7, 0.42 + i * 0.065], [1.17, 0.42 + i * 0.065]);
      for (let i = 0; i <= 7; i++) grid([0.7 + i * 0.067, 0.42], [0.7 + i * 0.067, 0.81]);
      for (const y of [0.42, 0.55, 0.68, 0.81]) b.line([-3.735, y, side * 1.17], [-3.56, y, side * 1.27]).line([-3.56, y, side * 1.27], [-3.3, y, side * 1.27]);
      for (const x of [-3.56, -3.47, -3.38, -3.3]) b.line([x, 0.42, side * 1.27], [x, 0.81, side * 1.27]);
    }

    // Schwarze Sonnenblende: dünne Schale vor der Dachkante, an den Enden nach hinten gezogen und flacher
    const visor = [[-3.72, 2.31], [-3.71, 2.35], [-3.64, 2.47], [-3.52, 2.58], [-3.36, 2.64], [-3.28, 2.63], [-3.5, 2.52], [-3.6, 2.4], [-3.67, 2.31]];
    const stations = Array.from({ length: 17 }, (_, i) => i / 8 - 1);
    loft(b, stations.map((s) => visor.map(([x, y]) => [x + 0.13 * s ** 6, y - 0.03 * s ** 2 - (y - 2.31) * 0.3 * s ** 6, s * (CAB - 0.03)])), DARK);
    b.merge(b.empty().decal(0.3, 0.115, lettering('59/1', PRINT, '800'), [0, 0, 0], facing), [-3.695, 2.4, -0.68], [0, 0, -30]);
    // Blaulicht, Arbeitsscheinwerfer und vier Fernscheinwerfer
    for (const z of [-1, 1]) {
      b.box(0.34, 0.05, 0.56, DARK, [-3.2, 2.625, z * 0.88]).box(0.28, 0.12, 0.54, BLUE, [-3.2, 2.71, z * 0.88]).box(0.3, 0.02, 0.3, COLORS.arrow, [-3.2, 2.78, z * 0.88]);
      for (const q of [0.72, 0.88, 1.04]) b.line([-3.343, 2.655, z * q], [-3.343, 2.765, z * q]);
      b.box(0.02, 0.03, 0.13, COLORS.arrow, [-3.57, 2.48, z * 0.98], [0, 0, -45]);
    }
    for (const z of [-0.36, 0.5]) {
      b.box(0.07, 0.16, 0.15, DARK, [-3.5, 2.77, z]).box(0.02, 0.12, 0.11, LAMP, [-3.54, 2.77, z]).box(0.03, 0.1, 0.03, DARK, [-3.48, 2.66, z]);
    }
    for (const z of [-0.16, 0, 0.16, 0.32]) {
      b.cyl(0.072, 0.07, COLORS.steel, [-3.42, 2.78, z], facing).cyl(0.058, 0.08, LAMP, [-3.425, 2.78, z], facing).box(0.02, 0.08, 0.02, DARK, [-3.4, 2.68, z]);
    }
    // Rampenspiegel vorn an der Beifahrerseite: flaches ovales Gehäuse am kurzen Arm
    const pod = [[-0.17, 0.25], [-0.15, 0.6], [-0.08, 0.95], [0, 1], [0.08, 0.85], [0.14, 0.5], [0.16, 0.2]];
    loft(b, pod.map(([q, w]) => Array.from({ length: 16 }, (_, i) => [-3.84 + 0.085 * w * Math.cos(i * Math.PI / 8), 2.29 + 0.06 * w * Math.sin(i * Math.PI / 8), -1.13 + q])), DARK);
    b.tube([[-3.82, 2.31, -1.1], [-3.72, 2.35, -1.13], [-3.58, 2.33, -1.16]], 0.022, DARK);
  }

  // Weißer Unterbau der Kabine mit Radlauf und Einstiegen
  function drawCabSteps(b) {
    for (const side of [-1, 1]) {
      const z = side * (CAB - 0.005);
      const arch = new b.T.Shape();
      const [cx, cy] = [FRONT_AXLE, TIRE + 0.04];
      arch.moveTo(cx + 0.68, 0.34);
      arch.absarc(cx, cy, 0.68, 0, Math.PI, false);
      arch.lineTo(cx - 0.68, 0.34);
      arch.lineTo(cx - 0.5, 0.34);
      arch.absarc(cx, cy, 0.5, Math.PI, 0, true);
      arch.lineTo(cx + 0.5, 0.34);
      b.add(new b.T.ExtrudeGeometry(arch, { depth: 0.1, bevelEnabled: false, curveSegments: 20 }), WHITE, [0, 0, z - 0.05]);
      b.box(1, 0.62, 0.03, DARK, [cx, 0.75, side * 0.82]).cyl(0.03, 0.02, DARK, [cx - 0.42, 0.98, side * (CAB + 0.05)]);
      // Einstieg vorn: zwei schwarze Trittmulden
      b.box(0.36, 0.56, 0.06, WHITE, [-3.02, 0.62, side * (CAB - 0.05)]);
      b.box(0.34, 0.17, 0.07, DARK, [-3.03, 0.77, side * (CAB - 0.05)]).box(0.36, 0.16, 0.07, DARK, [-3.03, 0.48, side * (CAB - 0.05)]);
      b.box(0.36, 0.03, 0.14, COLORS.black, [-3.03, 0.68, side * (CAB - 0.03)]).box(0.38, 0.03, 0.16, COLORS.black, [-3.03, 0.4, side * (CAB - 0.02)]);
      // Einstieg hinten: zwei Stufen aus gelochtem Blech
      b.box(0.8, 0.54, 0.05, WHITE, [-1.34, 0.65, side * (CAB - 0.14)]).box(0.13, 0.54, 0.16, WHITE, [-0.985, 0.65, side * (CAB - 0.08)]);
      for (const [y, reach] of [[0.76, 0.02], [0.44, 0.04]]) {
        const step = side * (CAB - 0.06 + reach / 2);
        b.box(0.66, 0.05, 0.16, COLORS.steel, [-1.4, y, step]);
        for (let i = 0; i < 9; i++) dot(b, 0.012, DARK, [-1.68 + i * 0.07, y, step + side * 0.08], side);
        for (let i = 0; i < 9; i++) for (const q of [-0.035, 0.035]) b.add(new b.T.CircleGeometry(0.012, 12), DARK, [-1.68 + i * 0.07, y + 0.028, step + q], [-90, 0, 0], false);
      }
    }
  }

  const MAST = [-0.8, -0.72]; // Platz des Lichtmasts zwischen Kabine und Aufbau, Beifahrerseite
  const MAST_STEP = 0.7; // so weit fährt jedes der drei Rohre aus dem vorigen, zusammen gut 2 m über den Koffer

  // Festes Rohr des Lichtmasts
  function drawMastTube(b) {
    const [x, z] = MAST;
    b.cyl(0.055, 1.85, COLORS.grey, [x, 1.95, z], [90, 0, 0]).cyl(0.075, 0.1, COLORS.steel, [x, 2.84, z], [90, 0, 0]).box(0.05, 0.05, 0.2, COLORS.steel, [x + 0.06, 2.72, z]);
  }

  // Ausfahrbares Rohr mit Kragen, steckt eingefahren im festen
  function drawMastPart(b, radius) {
    const [x, z] = MAST;
    b.cyl(radius, 1.1, COLORS.crate, [x, 2.33, z], [90, 0, 0]).cyl(radius + 0.008, 0.05, COLORS.steel, [x, 2.86, z], [90, 0, 0]);
  }

  // Kopf des Lichtmasts mit zwei Scheinwerfern
  function drawMastHead(b) {
    const [x, z] = MAST;
    b.cyl(0.05, 0.1, COLORS.grey, [x, 2.93, z], [90, 0, 0]).box(0.15, 0.2, 0.17, DARK, [x, 3.07, z]);
    for (const side of [-1, 1]) {
      const lamp = z + side * 0.28;
      b.box(0.15, 0.32, 0.28, COLORS.crate, [x, 3.14, lamp]).cyl(0.02, 0.1, COLORS.steel, [x, 3.1, z + side * 0.12]);
      for (let i = 0; i < 7; i++) b.line([x - 0.077, 3.01 + i * 0.03, lamp - 0.11], [x - 0.077, 3.01 + i * 0.03, lamp + 0.11]);
    }
    b.tube([[x - 0.02, 3.0, z + 0.36], [x - 0.12, 2.86, z + 0.24], [x - 0.12, 2.78, z + 0.08], [x - 0.05, 2.8, z + 0.02]], 0.011, DARK);
  }

  const SHUTTER = [-0.53, 0.7]; // Breite der Rollläden
  const SHUTTER_TOP = 2.62;
  const STEP_HINGE = 0.43; // Scharnier der Trittklappe an ihrer Unterkante

  // Rahmen und Kasten der Rollläden auf beiden Seiten
  function drawShutterFrames(b) {
    const [x0, x1] = SHUTTER;
    for (const x of [x0 - 0.025, x1 + 0.025]) strips(b, x - 0.02, x + 0.02, 0.9, 2.66, COLORS.crate, HALF, 0.03);
    strips(b, x0 - 0.06, x1 + 0.06, 2.62, 2.73, COLORS.alu, HALF + 0.025, 0.06);
  }

  // Rollladen auf der Seite z; Ursprung am Fahrzeug, dy verschiebt ihn zum Scharnier
  function drawShutter(b, z, dy = 0) {
    const [x0, x1] = SHUTTER;
    const mid = (x0 + x1) / 2;
    const y0 = 0.92 - dy;
    const out = z * (HALF + 0.021);
    b.box(x1 - x0, SHUTTER_TOP - 0.92, 0.03, COLORS.steel, [mid, (SHUTTER_TOP + 0.92) / 2 - dy, z * (HALF + 0.004)]);
    for (let y = 0.98 - dy; y < 2.6 - dy; y += 0.045) b.line([x0, y, out], [x1, y, out], COLORS.aluDark);
    for (const x of [x0, x1]) b.line([x, y0, out], [x, SHUTTER_TOP - dy, out]);
  }

  // Griffstange unten am Rollladen auf der Seite z
  function drawShutterBar(b, z) {
    const [x0, x1] = SHUTTER;
    b.cyl(0.018, x1 - x0 + 0.06, YELLOW, [(x0 + x1) / 2, 0.93, z * (HALF + 0.06)], [0, 90, 0]);
    for (const x of [x0 + 0.05, -0.12, 0.27, x1 - 0.05]) b.box(0.06, 0.08, 0.07, DARK, [x, 0.95, z * (HALF + 0.04)]).box(0.03, 0.02, 0.01, AMBER, [x, 0.97, z * (HALF + 0.078)]);
  }

  // Trittklappe unter dem Rollladen auf der Seite z, innen Riffelblech; dy und dz verschieben sie zum Scharnier
  function drawStep(b, z, dy = 0, dz = 0) {
    const [x0, x1] = SHUTTER;
    const mid = (x0 + x1) / 2;
    const at = (offset) => z * (HALF + offset) - dz;
    const band = (from, to, y0, y1) => {
      b.box(to - from, y1 - y0, 0.012, YELLOW, [(from + to) / 2, (y0 + y1) / 2 - dy, at(0.008)]);
      if (to - from < y1 - y0) return;
      for (const k of [0.3, 0.7]) b.line([from, y0 + (y1 - y0) * k - dy, at(0.0145)], [to, y0 + (y1 - y0) * k - dy, at(0.0145)], COLORS.ochre);
    };
    b.box(x1 - x0 + 0.04, 0.46, 0.05, RED, [mid, 0.65 - dy, at(-0.02)]).box(x1 - x0 - 0.04, 0.4, 0.006, COLORS.steel, [mid, 0.65 - dy, at(-0.048)]);
    for (let i = 0; i < 20; i++) for (let j = 0; j < 7; j++) {
      const [x, y, d] = [x0 + 0.05 + i * 0.059, 0.48 + j * 0.056 - dy, (i + j) % 2 ? 0.013 : -0.013];
      b.line([x - 0.013, y - d, at(-0.052)], [x + 0.013, y + d, at(-0.052)], COLORS.aluDark);
    }
    band(x0, x1 + 0.01, 0.43, 0.485);
    band(x1 - 0.045, x1 + 0.01, 0.485, 0.86);
    const facing = [0, z > 0 ? 0 : 180, 0];
    b.decal(0.46, 0.055, lettering('www.kbo-iak.de', '#D5DADF', '600'), [-0.24, 0.55 - dy, at(0.009)], facing);
  }

  // Klappe hinter dem Hinterrad auf der Seite z, hinten abgeschrägt
  function drawRearFlap(b, z, dy = 0, dz = 0) {
    const move = (points) => points.map(([x, y]) => [x, y - dy]);
    const out = z * (HALF + 0.008) - dz;
    plate(b, move([[1.96, 0.43], [1.96, 0.95], [3.32, 0.95], [3.32, 0.74], [2.92, 0.43]]), 0.05, RED, z * (HALF - 0.02) - dz);
    plate(b, move([[1.98, 0.44], [1.98, 0.93], [2.035, 0.93], [2.035, 0.495], [2.9, 0.495], [3.25, 0.765], [3.25, 0.93], [3.305, 0.93], [3.305, 0.745], [2.915, 0.44]]), 0.012, YELLOW, out);
    b.box(0.11, 0.12, 0.02, DARK, [2.4, 0.62 - dy, out]).cyl(0.03, 0.03, COLORS.grey, [2.4, 0.63 - dy, out + z * 0.008]);
  }

  // Fahrgestell, Räder, untere Klappen und Heck
  function drawChassis(b) {
    for (const z of [-0.42, 0.42]) b.box(6.2, 0.22, 0.09, DARK, [0.2, 0.78, z]);
    b.box(0.3, 0.36, 0.5, DARK, [-0.8, 0.62, -0.95]).box(0.24, 0.3, 0.4, COLORS.black, [-0.8, 0.7, 0.9]);
    for (const side of [-1, 1]) {
      wheel(b, FRONT_AXLE, side * 1.05, side, false);
      wheel(b, REAR_AXLE, side * 1.08, side, true);
      wheel(b, REAR_AXLE, side * 0.77, side, true);
      // Weißer Radlauf hinten mit schrägen Schenkeln
      const z = side * (HALF - 0.02);
      const x = REAR_AXLE;
      plate(b, [[x - 0.46, 0.44], [x - 0.46, 0.95], [x + 0.47, 0.95], [x + 0.47, 0.44], [x + 0.43, 0.44], [x + 0.37, 0.86], [x - 0.36, 0.86], [x - 0.41, 0.44]], 0.05, WHITE, z);
      b.box(0.8, 0.4, 0.03, DARK, [x, 0.72, side * 0.9]).box(0.09, 0.035, 0.03, AMBER, [x - 0.02, 0.905, side * (HALF + 0.015)]);
      b.box(0.02, 0.42, 0.3, DARK, [x + 0.45, 0.45, side * 1.05]);
      // Schmutzfänger mit Halter, Rückleuchte und Abschleppöse
      b.box(0.03, 0.17, 0.32, DARK, [3.5, 0.4, side * 0.98]).box(0.04, 0.2, 0.34, COLORS.black, [3.48, 0.62, side * 0.98]);
      b.box(0.08, 0.14, 0.42, DARK, [3.52, 0.78, side * 1.0]).box(0.02, 0.1, 0.38, 0xb3261e, [3.565, 0.78, side * 1.0]);
      b.box(0.02, 0.025, 0.18, 0xff6a5c, [3.575, 0.805, side * 0.92]).box(0.02, 0.025, 0.18, 0xff6a5c, [3.575, 0.755, side * 0.92]).box(0.02, 0.05, 0.09, COLORS.steel, [3.575, 0.78, side * 1.13]);
      b.ring(0.035, 0.012, COLORS.steel, [3.52, 0.6, side * 0.32], [0, 90, 0], Math.PI).box(0.03, 0.05, 0.05, DARK, [3.5, 0.65, side * 0.32]);
    }
    // Leeres Kennzeichenschild links, Hubwerk der Ladebordwand und Unterfahrschutz
    b.box(0.014, 0.17, 0.32, COLORS.white, [3.52, 0.6, 1.0]).box(0.016, 0.17, 0.035, BLUE, [3.522, 0.6, 1.14]);
    b.box(0.12, 0.3, 1.3, DARK, [3.38, 0.66, 0]).cyl(0.055, 1.36, COLORS.black, [3.46, 0.84, 0]);
    b.box(0.1, 0.11, 1.12, COLORS.black, [3.48, 0.42, 0]).box(0.02, 0.03, 0.14, YELLOW, [3.535, 0.42, 0.42]);
    for (const side of [-1, 1]) {
      b.box(0.36, 0.1, 0.05, DARK, [3.42, 0.74, side * 0.64], [0, 0, 35]).cyl(0.05, 0.09, COLORS.black, [3.55, 0.9, side * 0.82]);
      b.box(0.05, 0.2, 0.03, RED, [3.58, 0.97, side * 0.72]).box(0.05, 0.2, 0.03, RED, [3.58, 0.97, side * 0.58]).cyl(0.02, 0.2, COLORS.steel, [3.58, 0.91, side * 0.65]);
    }
    // Bodenplatte des Aufbaus mit Aussparungen für G1 und G2
    b.box(REAR - BOX, 0.08, 0.84, DARK, [(REAR + BOX) / 2, 0.93, 0]);
    for (const z of [-0.81, 0.81]) b.box(REAR - 0.75, 0.08, 0.78, DARK, [(REAR + 0.75) / 2, 0.93, z]).box(0.12, 0.08, 0.78, DARK, [-0.64, 0.93, z]);
    b.box(0.03, 0.11, 2.46, RED, [REAR, 0.985, 0]).box(0.034, 0.05, 2.42, YELLOW, [REAR + 0.002, 0.965, 0]);
  }

  // Alles, was fest steht und nie durchsichtig wird
  function drawBase(b) {
    drawCabSides(b);
    drawFront(b);
    drawCabSteps(b);
    drawMastTube(b);
    drawChassis(b);
    // Vorderer Teil des Aufbaus: Kern mit Aussparungen für G1 und G2, oben für den Alkoven kürzer
    const mid = (GR + BOX) / 2;
    const [bay0, bay1, bayTop] = [-0.57, 0.74, 2.64];
    const inner = HALF - 0.04;
    const core = (x0, x1, y0, y1, z0, z1) => b.box(x1 - x0, y1 - y0, z1 - z0, RED, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
    core(BOX + 0.01, GR - 0.01, 1, 2.42, -0.04, 0.04);
    core(BOX + 0.01, 0.31, 2.42, TOP - 0.02, -0.04, 0.04);
    core(BOX - 0.004, BOX + 0.01, 1, TOP - 0.02, -inner, inner); // glatte Stirnwand
    for (const [z0, z1] of [[-inner, -0.04], [0.04, inner]]) {
      core(BOX + 0.01, bay0, 1, bayTop, z0, z1);
      core(bay1, GR - 0.01, 1, 2.42, z0, z1);
      core(BOX + 0.01, 0.31, bayTop, TOP - 0.02, z0, z1);
    }
    // Glatte Außenwände ohne Fuge zur Wand des GR, mit Öffnungen für G1 und G2; nur unter dem Schriftzug sitzt eine Naht
    const wall = (x0, x1, y0, y1, z) => b.add(new b.T.BoxGeometry(x1 - x0, y1 - y0, 0.04), RED, [(x0 + x1) / 2, (y0 + y1) / 2, z * (HALF - 0.02)], undefined, false);
    for (const z of [-1, 1]) {
      wall(BOX, bay0, 0.9, bayTop, z);
      wall(bay1, GR, 0.9, bayTop, z);
      wall(BOX, GR, bayTop, TOP, z);
      b.line([GR, SILL, z * (HALF + 0.001)], [GR, 2.72, z * (HALF + 0.001)]);
    }
    strips(b, BOX, -0.55, 0.4, 0.9, RED, HALF - 0.02, 0.04);
    strips(b, 0.72, 0.99, 0.44, 0.9, RED, HALF - 0.02, 0.04);
    b.box(GR - BOX, 0.03, HALF * 2, RED, [mid, TOP - 0.015, 0]);
    reflex(b, BOX + 0.01, BOX + 0.075, 0.42, TOP - 0.02, HALF + 0.004);
    reflex(b, BOX + 0.075, GR, TOP - 0.08, TOP - 0.02, HALF + 0.004);
    strips(b, 0.36, 0.6, TOP - 0.135, TOP - 0.095, DARK, HALF + 0.01, 0.03);
    drawShutterFrames(b);
    drawRearFlap(b, 1);
    // Ladedose vorn am Aufbau, Fahrerseite
    b.box(0.03, 0.2, 0.14, COLORS.steel, [BOX - 0.015, 1.3, 1.12]).box(0.05, 0.07, 0.07, BLUE, [BOX - 0.04, 1.27, 1.12]).box(0.03, 0.02, 0.02, 0x37d67a, [BOX - 0.03, 1.36, 1.09]);
  }

  // Seitenwände und Dach des GR, innen weiß
  function drawShell(b) {
    const mid = (GR + REAR) / 2;
    const length = REAR - GR;
    for (const z of [-1, 1]) {
      b.add(new b.T.BoxGeometry(length, TOP - SILL, 0.02), RED, [mid, (TOP + SILL) / 2, z * (HALF - 0.01)], undefined, false);
      b.box(length, TOP - FLOOR - 0.04, 0.012, WHITE, [mid, (TOP + FLOOR) / 2, z * (HALF - 0.027)]);
      // Kleine Umfeldleuchten an der Dachkante
      for (const x of [1.55, 2.65]) {
        b.box(0.26, 0.045, 0.03, DARK, [x, TOP - 0.115, z * (HALF + 0.012)]).box(0.22, 0.025, 0.01, COLORS.steel, [x, TOP - 0.115, z * (HALF + 0.028)]);
      }
      // Vier Schrauben unten am Heck
      for (const [x, y] of [[3.44, 1.1], [3.5, 1.1], [3.44, 1.15], [3.5, 1.15]]) dot(b, 0.016, COLORS.steel, [x, y, z * HALF], z);
    }
    b.box(length, 0.03, HALF * 2, RED, [mid, TOP - 0.015, 0]).box(length, 0.012, HALF * 2 - 0.08, WHITE, [mid, TOP - 0.036, 0]);
    reflex(b, GR, REAR - 0.02, TOP - 0.08, TOP - 0.02, HALF + 0.004);
    reflex(b, GR, REAR - 0.02, SILL, SILL + 0.07, HALF + 0.004);
    reflex(b, REAR - 0.085, REAR - 0.02, 1.2, TOP - 0.3, HALF + 0.004);
    // Klinikum auf beiden Seiten
    sideDecal(b, 2.14, 1.0, drawClinic, 2.12, 2.0, HALF + 0.012);
    sideDecal(b, 2.08, 0.19, lettering('Isar - Amper - Klinikum', PRINT, '800'), 2.12, 1.36, HALF + 0.012);

    // Rote Dachkante am Heck mit Leuchten und Kamera
    b.box(0.13, 0.13, HALF * 2, RED, [REAR + 0.035, TOP - 0.065, 0]);
    for (const z of [-1, 1]) {
      b.box(0.02, 0.05, 0.24, 0xff4a3c, [REAR + 0.105, TOP - 0.06, z * 1.0]);
      for (const q of [0.22, 0.42, 0.61, 0.79]) b.box(0.02, 0.04, 0.13, DARK, [REAR + 0.105, TOP - 0.06, z * q]).box(0.02, 0.022, 0.1, COLORS.steel, [REAR + 0.11, TOP - 0.06, z * q]);
      b.box(0.1, 0.18, 0.014, RED, [REAR - 0.03, TOP - 0.2, z * (HALF + 0.012)]);
    }
    b.cyl(0.055, 0.12, DARK, [REAR + 0.09, TOP - 0.05, 0], [0, 90, 0]);
    // Gelber Haltegriff am Heck, Beifahrerseite
    const rail = -HALF - 0.085;
    b.tube([[REAR - 0.02, 1.3, -HALF], [REAR + 0.02, 1.3, rail], [REAR + 0.02, 1.45, rail], [REAR + 0.02, 1.7, rail], [REAR + 0.02, 1.95, rail], [REAR + 0.02, 2.1, rail], [REAR - 0.02, 2.1, -HALF]], 0.016, YELLOW);
    for (const y of [1.3, 2.1]) b.box(0.1, 0.09, 0.016, YELLOW, [REAR - 0.05, y, -HALF - 0.012]);
  }

  // Schriftzug oben auf den Seiten; er läuft über den festen und den durchsichtigen Teil
  function drawTitle(b) {
    sideDecal(b, 2.9, 0.31, lettering('WERKFEUERWEHR', PRINT), 1.42, 2.95, HALF + 0.013);
  }

  // Innenraum des GR ohne Rollcontainer
  function drawInside(b) {
    const inner = HALF - 0.035;
    b.box(REAR - GR, 0.02, inner * 2, DARK, [(REAR + GR) / 2, FLOOR, 0]);
    for (const z of [-0.41, 0.41]) b.box(REAR - GR - 0.1, 0.008, 0.03, COLORS.steel, [(REAR + GR) / 2, FLOOR + 0.012, z]);
    // Stirnwand mit leerem Alkoven und drei blauen Gurten
    b.box(0.02, 1.36, inner * 2, WHITE, [GR + 0.01, FLOOR + 0.69, 0]).box(0.02, 0.1, inner * 2, WHITE, [GR + 0.01, TOP - 0.1, 0]);
    for (const z of [-1, 1]) b.box(0.02, 0.76, 0.16, WHITE, [GR + 0.01, 2.8, z * (inner - 0.08)]);
    b.box(0.46, 0.02, inner * 2 - 0.3, COLORS.steel, [GR - 0.23, 2.45, 0]).box(0.02, 0.7, inner * 2 - 0.3, COLORS.steel, [GR - 0.46, 2.8, 0]);
    for (const z of [-0.5, 0, 0.5]) b.box(0.006, 0.74, 0.045, BLUE, [GR + 0.024, 2.8, z]);
    // Lichtleisten und Rauchwarnmelder
    for (const z of [-1, 1]) b.box(REAR - GR - 0.4, 0.03, 0.03, LAMP, [(REAR + GR) / 2, TOP - 0.14, z * (inner - 0.03)]);
    b.cyl(0.055, 0.05, COLORS.white, [1.7, TOP - 0.07, 0], [90, 0, 0]);
    // Rote Kabelfernbedienung der Ladebordwand an der rechten Wand
    b.box(0.09, 0.2, 0.05, COLORS.red, [3.24, 2.74, -inner + 0.03]);
    for (const y of [2.68, 2.74, 2.8]) b.cyl(0.016, 0.02, DARK, [3.24, y, -inner + 0.06], undefined, { seg: 12 });
    b.tube([[3.24, 2.64, -inner + 0.03], [3.28, 2.52, -inner + 0.04], [3.38, 2.56, -inner + 0.04], [3.42, 2.72, -inner + 0.04], [3.44, 2.86, -inner + 0.02]], 0.01, DARK);
    b.cyl(0.04, 0.06, DARK, [3.44, 2.88, -inner + 0.03]);
    // Arbeitsscheinwerfer in den hinteren Ecken
    for (const z of [-1, 1]) b.box(0.07, 0.11, 0.11, DARK, [3.1, 2.92, z * (inner - 0.08)], [0, 0, 20]).box(0.02, 0.085, 0.085, LAMP, [3.138, 2.906, z * (inner - 0.08)], [0, 0, 20]);
  }

  // Geschlossene Ladebordwand; Ursprung am Scharnier unten in der Mitte, Außenseite nach +x
  function drawLift(b) {
    const half = HALF - 0.03;
    const top = 1.72; // Oberkante der gelb-roten Fläche
    b.box(0.05, LIFT_HEIGHT, half * 2, COLORS.alu, [0.025, LIFT_HEIGHT / 2, 0]);
    b.box(0.05, 0.16, half * 2 + 0.03, RED, [0.065, 0.08, 0], [0, 0, 12]).box(0.012, top - 0.17, half * 2 - 0.02, YELLOW, [0.055, (top + 0.17) / 2, 0]);
    b.box(0.014, 0.03, half * 2, RED, [0.056, top + 0.02, 0]);
    for (let y = top + 0.06; y < LIFT_HEIGHT - 0.02; y += 0.032) b.line([0.052, y, -half], [0.052, y, half], COLORS.aluDark);
    // Rillen der Ladefläche auf der Innenseite
    for (let z = -half + 0.1; z < half; z += 0.12) b.line([-0.002, 0.05, z], [-0.002, LIFT_HEIGHT - 0.05, z], COLORS.aluDark);
    // Rote Streifen, die zur Mitte ansteigen
    const [low, high, edge] = [0.19, top - 0.06, half - 0.1];
    for (let k = low + 0.1; k < high + edge; k += 0.29) {
      let points = [[0, low], [edge, low], [edge, high], [0, high]];
      points = clip(clip(points, 0.92, 1, k + 0.145), -0.92, -1, -k);
      if (points.length < 3) continue;
      for (const side of [-1, 1]) {
        const shape = new b.T.Shape((side > 0 ? points : [...points].reverse()).map(([q, y]) => new b.T.Vector2(q * side, y)));
        b.add(new b.T.ShapeGeometry(shape), RED, [0.064, 0, 0], [0, 90, 0]);
      }
    }
    // Warnflaggen mit grauer Klemme an beiden Seiten
    for (const side of [-1, 1]) {
      const z = side * (edge - 0.13);
      b.box(0.012, 0.4, 0.23, COLORS.white, [0.072, 1.02, z]).box(0.02, 0.05, 0.25, COLORS.crate, [0.076, 1.24, z]);
      for (const y of [0.93, 1.12]) b.box(0.004, 0.085, 0.22, COLORS.red, [0.08, y, z]);
    }
    b.box(0.006, 0.11, 0.24, 0x5a2a1c, [0.068, 1.57, -edge + 0.17]).decal(0.19, 0.075, lettering('59/1', PRINT, '800'), [0.074, 1.57, -edge + 0.17], [0, 90, 0]);
    b.decal(0.15, 0.08, lettering('GR', '#1B2430', '800'), [0.07, 0.25, edge - 0.11], [0, 90, 0]);
  }

  // Teile, die beim Öffnen eines Bereichs aufgehen, mit Scharnier und Bewegung (t von 0 bis 1)
  const bayDoors = (side) => [
    { draw: (b) => drawShutter(b, side, SHUTTER_TOP), hinge: [0, SHUTTER_TOP, 0], move: (object, t) => { object.scale.y = 1 - 0.97 * t; } },
    { draw: (b) => drawShutterBar(b, side), hinge: [0, 0, 0], move: (object, t) => { object.position.y = t * 1.62; } },
    { draw: (b) => drawStep(b, side, STEP_HINGE, side * HALF), hinge: [0, STEP_HINGE, side * HALF], move: (object, t) => { object.rotation.x = side * t * 90 * DEG; } }
  ];
  const DOORS = {
    G1: bayDoors(1),
    G2: bayDoors(-1),
    Kabine: [1, -1].map((z) => {
      const hinge = [DOOR_FRONT, 0, z * CAB];
      return { draw: (b) => drawCabDoor(b, z, hinge), hinge, move: (object, t) => { object.rotation.y = -z * t * 90 * DEG; } };
    }),
    Lichtmast: [
      ...[0.045, 0.036, 0.027].map((radius, i) => ({ draw: (b) => drawMastPart(b, radius), hinge: [0, 0, 0], move: (object, t) => { object.position.y = t * MAST_STEP * (i + 1); } })),
      {
        draw: drawMastHead, hinge: [0, 0, 0], move: (object, t) => { object.position.y = t * MAST_STEP * 3; },
        lamps: [-1, 1].map((side) => ({ at: [MAST[0] - 0.08, 3.14, MAST[1] + side * 0.28], size: [0.02, 0.27, 0.23], shine: 1.3, color: 0xffe07a, core: 0xfffbe8, offset: -0.05 }))
      }
    ],
    Klappfach: [
      { draw: (b) => drawRearFlap(b, -1, 0.95, -HALF), hinge: [0, 0.95, -HALF], move: (object, t) => { object.rotation.x = t * 115 * DEG; } }
    ]
  };

  // Leuchten, die mit dem Blaulicht angehen, links und rechts immer gleichzeitig; turn: Gruppe 0 und 1 blitzen im Wechsel.
  // Vorn Blaulichter auf dem Dach und im Kühlergrill, dazu die Scheinwerfer; am Heck in der Dachkante außen blau und dazwischen die gelbe Rückwarneinrichtung
  const BEACONS = [1, -1].flatMap((z) => {
    const blue = { color: 0x2a7dff, core: 0xc4e4ff };
    const rear = (q) => ({ at: [REAR + 0.112, TOP - 0.06, z * q], size: [0.02, 0.036, 0.12], shine: 0.5, offset: 0.06 });
    return [
      { at: [-3.2, 2.71, z * 0.88], size: [0.31, 0.15, 0.57], shine: 1.5, ...blue, turn: 0, tap: true, offset: -0.1 },
      { at: [-3.715, 0.95, z * 0.26], size: [0.02, 0.035, 0.16], shine: 0.6, ...blue, turn: 0, offset: -0.06 },
      { at: [-3.7, 0.735, z * 0.92], size: [0.03, 0.08, 0.31], shine: 0.9, color: 0xffe07a, core: 0xfffbe8, turn: 1, offset: -0.08 },
      { ...rear(0.79), ...blue, turn: 0 },
      ...[0.22, 0.42, 0.61].map((q) => ({ ...rear(q), color: 0xff9d0a, core: 0xffe9a8, turn: 1 }))
    ];
  });

  window.Vehicle3D.addVehicle('gw', {
    doors: DOORS, beacons: BEACONS, base: drawBase, shell: drawShell, title: drawTitle, inside: drawInside, lift: drawLift, hinge: [REAR + 0.02, FLOOR, 0], floor: FLOOR + 0.01
  });

  // Ganzes Fahrzeug mit geschlossener Ladebordwand, nur für das Vorschaubild in der Auswahl
  window.Vehicle3D.addModels({
    'vehicle-gw'(b) {
      drawBase(b);
      drawShell(b);
      drawTitle(b);
      for (const side of [1, -1]) {
        drawShutter(b, side);
        drawShutterBar(b, side);
        drawStep(b, side);
        drawCabDoor(b, side);
      }
      drawMastHead(b);
      drawRearFlap(b, -1);
      const lift = b.empty();
      drawLift(lift);
      b.merge(lift, [REAR + 0.02, FLOOR, 0], [0, 0, 0]);
    }
  });
})();
