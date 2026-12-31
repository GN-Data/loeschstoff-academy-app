/**
 * Mehrzweckfahrzeug 11/1 für die 3D-Ansicht der Fahrzeugkunde (Issue #10), gezeichnet aus Grundkörpern.
 * Maße in Metern: Länge 5,80 mit Trittstufe, Breite 1,93, Höhe 2,55 mit Blaulicht; alles andere ist nach Fotos geschätzt.
 * x von der Front (-2,9) zum Heck (+2,9), y ab Straße, z zur Fahrerseite (+) und Beifahrerseite (-).
 * Getrennte Teile wie beim Gerätewagen: base (Fahrgestell, Grill, Heckrahmen), cladding (Vorderteil), shell (Seitenwände und Dach hinten),
 * inside (Innenraum), lining (Verkleidung innen), doors (Türen des Fahrerraums, Schiebetür und Hecktüren).
 */
(function() {
  const { COLORS, DEG, plate, chequer, clip, rounded, loft, lettering, dot, tire } = window.Vehicle3D.kit;
  const RED = 0xd62b20;
  const YELLOW = 0xffc91c; // Streifen an den Seiten
  const LIME = 0xe6ee2a; // Warnstreifen am Heck
  const WHITE = 0xf1f4f6;
  const DARK = 0x2b323b;
  const GLASS = 0x465361; // getönte Scheiben
  const SCREEN = 0x5f7a8e; // Windschutzscheibe
  const GLINT = 0x7f95a6;
  const BLUE = 0x2b7bff;
  const AMBER = 0xff9d1e;
  const LAMP = 0xe9f0f4;
  const PRINT = '#FFC91C'; // Farbe der gelben Aufkleber
  const FRONT_AXLE = -1.96;
  const REAR_AXLE = 1.59;
  const TIRE = 0.348; // Radius bei 225/70 R15
  const ARCH = 0.41; // Radius der Radläufe
  const PILLAR = -0.6; // hier endet das Vorderteil
  const COWL = -1.7; // bis hier ist das Vorderteil massiv, dahinter liegt der Fahrerraum
  const REAR = 2.53; // Ebene der Hecktüren
  const SILL = 0.42;
  const FLOOR = 0.62;
  const RAIL = 2.2; // Dachrinne
  const BELT = 0.86; // Sicke unter den Türgriffen
  const PARTITION = 1.28; // Trennwand zwischen Mannschaftsraum und Heck
  const [DOOR0, DOOR1, DOOR_TOP] = [-0.5, 0.82, 2.1]; // Schiebetür
  const LEAF = [0.6, 2.13, 0.8]; // Hecktüren: Unterkante, Oberkante, halbe Breite

  // ---------- Form der Karosserie ----------

  // Wert zwischen den Stützstellen [Stelle, Wert]
  function between(table, at) {
    if (at <= table[0][0]) return table[0][1];
    for (let i = 1; i < table.length; i++) {
      const [[a, from], [c, to]] = [table[i - 1], table[i]];
      if (at <= c) return from + (to - from) * (at - a) / (c - a);
    }
    return table[table.length - 1][1];
  }

  const SIDE = [[0.3, 0.935], [0.6, 0.955], [0.9, 0.9665], [1.3, 0.955], [2.2, 0.868], [2.4, 0.85]]; // halbe Breite je Höhe
  const INSET = [[-2.82, 0.42], [-2.79, 0.32], [-2.72, 0.225], [-2.62, 0.15], [-2.48, 0.09], [-2.3, 0.045], [-2.05, 0.015], [-1.8, 0], [2.3, 0], [2.42, 0.015], [2.49, 0.04], [REAR, 0.065]]; // Rundung an Front und Heck
  const TOP = [[-2.82, 0.93], [-2.79, 0.985], [-2.72, 1.04], [-2.6, 1.115], [-2.4, 1.21], [-2.1, 1.335], [-1.9, 1.405], [-1.84, 1.45], [-1.3, 2.05], [-1.2, 2.14], [-1.1, 2.21], [-0.95, 2.28], [-0.75, 2.325], [PILLAR, 2.34], [1.2, 2.355], [2.4, 2.335], [REAR, 2.325]]; // Oberkante in der Mitte
  const EDGE = [[-2.82, 0.045], [-2.6, 0.08], [-1.9, 0.07], [-1.84, 0.05], [-1.2, 0.06], [-0.9, 0.12], [REAR, 0.12]]; // Höhe der Rundung zwischen Dach und Seite
  const CROWN = 0.035; // Wölbung quer zur Fahrt

  const half = (x, y) => between(SIDE, y) - between(INSET, x);
  const shoulder = (x) => between(TOP, x) - CROWN - between(EDGE, x);

  // Höhe von Haube, Scheibe und Dach an der Stelle x, z
  function top(x, z) {
    const [w, r] = [half(x, shoulder(x)), between(EDGE, x)];
    const t = Math.max(0, Math.min(1, (Math.abs(z) - w + r * 1.4) / (r * 1.4)));
    return between(TOP, x) - CROWN * Math.min(1, (z / w) ** 2) - r * (1 - Math.sqrt(1 - t * t));
  }

  // Querschnitt bei x ab der Höhe y0
  function section(x, y0) {
    const [high, r] = [shoulder(x), between(EDGE, x)];
    const w = half(x, high);
    const levels = [y0, y0 + (high - y0) * 0.4, y0 + (high - y0) * 0.75, high];
    if (high > 1.4 && y0 < 1) levels.splice(1, 2, 0.9, 1.3);
    const side = levels.map((y) => [x, y, half(x, y)]);
    for (const a of [30, 60, 90]) {
      const z = w - r * 1.4 * (1 - Math.cos(a * DEG));
      side.push([x, top(x, z), z]);
    }
    side.push([x, top(x, w * 0.45), w * 0.45]);
    return [...side, [x, top(x, 0), 0], ...side.map(([a, y, z]) => [a, y, -z]).reverse()];
  }

  // Wie loft, aber mit weichen Übergängen entlang des Körpers; nur die beiden Enden bleiben kantig
  function smooth(b, sections, color) {
    const n = sections[0].length;
    const positions = sections.flat(2);
    const index = [];
    for (let s = 0; s < sections.length - 1; s++) for (let i = 0; i < n; i++) {
      const [p, q] = [s * n + i, s * n + (i + 1) % n];
      index.push(p, q, p + n, q, q + n, p + n);
    }
    const end = (sections.length - 1) * n;
    const caps = [];
    for (let i = 1; i < n - 1; i++) caps.push(0, i + 1, i, end, end + i, end + i + 1);
    const corner = (i) => new b.T.Vector3().fromArray(positions, i * 3);
    let volume = 0;
    for (const list of [index, caps]) for (let i = 0; i < list.length; i += 3) volume += corner(list[i]).dot(corner(list[i + 1]).cross(corner(list[i + 2])));
    for (const list of [index, caps]) {
      const geometry = new b.T.BufferGeometry();
      geometry.setAttribute('position', new b.T.Float32BufferAttribute(positions, 3));
      geometry.setIndex(volume < 0 ? [...list].reverse() : list);
      geometry.computeVertexNormals();
      b.add(list === caps ? geometry.toNonIndexed() : geometry, color, undefined, undefined, list === index);
    }
  }

  // Blech, das der Karosserie folgt: Vieleck points in der Ebene u/v, surface(u, v, off) liefert den Punkt im Raum.
  // us und vs sind die Knickstellen der Form, off der Abstand zur Karosserie, holes sind ausgeschnittene Vielecke.
  function sheet(b, points, surface, [us, vs], color, { off = 0.004, thick = 0.02, holes = [] } = {}) {
    const { T } = b;
    const [positions, normals] = [[], []];
    const vector = (u, v, o) => new T.Vector3(...surface(u, v, o));
    // Dreieck in der Reihenfolge ausgeben, die zur Richtung out passt
    const face = (corners, directions, out) => {
      const turn = corners[1].clone().sub(corners[0]).cross(corners[2].clone().sub(corners[0])).dot(out) < 0;
      for (const i of turn ? [0, 2, 1] : [0, 1, 2]) {
        positions.push(...corners[i].toArray());
        normals.push(...directions[i].toArray());
      }
    };
    const normalAt = (u, v, o) => {
      const e = 0.002;
      const n = vector(u + e, v, o).sub(vector(u - e, v, o)).cross(vector(u, v + e, o).sub(vector(u, v - e, o))).normalize();
      return n.dot(vector(u, v, o + 0.01).sub(vector(u, v, o))) < 0 ? n.negate() : n;
    };
    // Flächen außen und innen, an den Knickstellen geteilt
    const contours = [points, ...holes];
    const flat = contours.flat();
    const asVectors = contours.map((list) => list.map(([u, v]) => new T.Vector2(u, v)));
    let pieces = T.ShapeUtils.triangulateShape(asVectors[0], asVectors.slice(1)).map((corners) => corners.map((i) => flat[i]));
    [us, vs].forEach((cuts, axis) => cuts.forEach((cut) => {
      const [a, c] = axis ? [0, 1] : [1, 0];
      pieces = pieces.flatMap((piece) => [clip(piece, a, c, cut), clip(piece, -a, -c, -cut)]).filter((piece) => piece.length > 2);
    }));
    for (const piece of pieces) for (let i = 1; i < piece.length - 1; i++) {
      const corners = [piece[0], piece[i], piece[i + 1]];
      if (Math.abs(T.ShapeUtils.area(corners.map(([x, y]) => ({ x, y })))) < 1e-7) continue;
      for (const [o, sign] of [[off, 1], [off - thick, -1]]) {
        const directions = corners.map(([u, v]) => normalAt(u, v, o).multiplyScalar(sign));
        face(corners.map(([u, v]) => vector(u, v, o)), directions, directions[0]);
      }
    }
    // Schmale Kanten ringsum
    contours.forEach((list, k) => {
      const ccw = (T.ShapeUtils.area(asVectors[k]) > 0) === (k === 0) ? 1 : -1;
      list.forEach(([u0, v0], i) => {
        const [u1, v1] = list[(i + 1) % list.length];
        const stops = [0, 1];
        for (const cut of us) if ((cut - u0) * (cut - u1) < 0) stops.push((cut - u0) / (u1 - u0));
        for (const cut of vs) if ((cut - v0) * (cut - v1) < 0) stops.push((cut - v0) / (v1 - v0));
        stops.sort((p, q) => p - q);
        for (let s = 0; s < stops.length - 1; s++) {
          const at = (t, o) => vector(u0 + (u1 - u0) * t, v0 + (v1 - v0) * t, o);
          const [p, q, pi, qi] = [at(stops[s], off), at(stops[s + 1], off), at(stops[s], off - thick), at(stops[s + 1], off - thick)];
          const length = Math.hypot(u1 - u0, v1 - v0) || 1;
          const [mu, mv] = [(u0 + u1) / 2, (v0 + v1) / 2];
          const out = vector(mu + ccw * (v1 - v0) / length * 0.01, mv - ccw * (u1 - u0) / length * 0.01, off).sub(vector(mu, mv, off)).normalize();
          face([p, q, pi], [out, out, out], out);
          face([q, qi, pi], [out, out, out], out);
        }
      });
    });
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
    return b.add(geometry, color);
  }

  const knots = (...tables) => tables.flatMap((table) => table.map(([at]) => at));
  const SIDE_CUTS = [knots(INSET), knots(SIDE)];
  const TOP_CUTS = [knots(TOP), [-0.8, -0.7, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.7, 0.8]];

  // Blech an der Seite z, Punkte in x/y
  function panel(b, z, points, color, options) {
    return sheet(b, points, (x, y, off) => [x, y, z * (half(x, y) + off)], SIDE_CUTS, color, options);
  }

  // Blech auf Haube, Scheibe oder Dach, Punkte in x/z
  function cover(b, points, color, options) {
    return sheet(b, points, (x, z, off) => [x, top(x, z) + off, z], TOP_CUTS, color, options);
  }

  // Tuschestrich auf der Seite z durch mehrere Punkte
  function seam(b, z, points, off = 0.008, color = undefined) {
    const at = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    points.slice(1).forEach((q, i) => {
      // Unterteilt, damit der Strich der Wölbung folgt
      const steps = Math.ceil(Math.hypot(q[0] - points[i][0], q[1] - points[i][1]) / 0.15);
      for (let k = 0; k < steps; k++) {
        const [from, to] = [k, k + 1].map((n) => at(points[i], q, n / steps)).map(([x, y]) => [x, y, z * (half(x, y) + off)]);
        b.line(from, to, color);
      }
    });
  }

  // Platte quer zum Fahrzeug, Punkte in z/y, von x aus um thick nach vorn
  function cross(b, points, x, thick, color) {
    const shape = new b.T.Shape(points.map(([z, y]) => new b.T.Vector2(z, y)));
    return b.add(new b.T.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false }), color, [x, 0, 0], [0, -90, 0]);
  }

  const rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

  // Halbkreis des Radlaufs um die Achse, von vorn nach hinten oder zurück
  function archLine(axle, radius, y0, back = false) {
    const start = Math.asin((TIRE - y0) / radius);
    const line = Array.from({ length: 15 }, (_, i) => {
      const a = Math.PI + start - (Math.PI + 2 * start) * i / 14;
      return [axle + Math.cos(a) * radius, TIRE + Math.sin(a) * radius];
    });
    return back ? line.reverse() : line;
  }

  // ---------- Außen ----------

  // Seitenscheibe mit Gummirand und Glanzstreifen
  function pane(b, z, points, glint = [], off = 0.004) {
    panel(b, z, rounded(points, 0.07), DARK, { off: off + 0.006, thick: 0.012 });
    const [cx, cy] = [0, 1].map((k) => points.reduce((sum, p) => sum + p[k], 0) / points.length);
    panel(b, z, rounded(points.map(([x, y]) => [x + Math.sign(cx - x) * 0.03, y + Math.sign(cy - y) * 0.03]), 0.05), GLASS, { off: off + 0.011, thick: 0.01 });
    for (const [x, w] of glint) panel(b, z, [[x, 1.46], [x + w, 1.46], [x + w + 0.2, 1.93], [x + 0.2, 1.93]], GLINT, { off: off + 0.014, thick: 0.004 });
  }

  // Türgriff mit Mulde
  function handle(b, z, x, y) {
    b.box(0.2, 0.05, 0.02, COLORS.black, [x, y - 0.012, z * (half(x, y) + 0.004)]).box(0.23, 0.032, 0.03, DARK, [x, y, z * (half(x, y) + 0.024)]);
  }

  // Oberkante der Tür zum Fahrerraum: steigt entlang der Scheibe an und läuft dann unter dem Dach
  const CAB_TOP = [[-1.66, 1.42], [-1.2, 1.99], [-1.1, 2.06], [-0.68, 2.06], [-0.64, 2.02]];
  // Umriss dieser Tür, um d kleiner
  const cabDoor = (d = 0) => [[-1.48 + d, 0.46 + d], [-0.68 - d, 0.46 + d], [-0.64 - d, 0.5 + d], ...[...CAB_TOP].reverse().map(([x, y], i) => [x + (i < 2 ? -d : d), y - d]), [-1.66 + d, 0.98], [-1.59 + d, 0.76]];

  // Umriss der Windschutzscheibe, um d kleiner
  function screen(d) {
    const [low, high] = [-1.82 + d * 0.7, -1.225 - d * 0.7];
    const [wide, narrow] = [half(low, shoulder(low)) - 0.05 - d, half(high, shoulder(high)) - 0.055 - d];
    return rounded([[low, -wide], [low, wide], [high, narrow], [high, -narrow]], 0.08);
  }

  // Glanzstreifen auf der Frontscheibe
  function drawShine(b) {
    for (const [z, w] of [[0.38, 0.1], [0.2, 0.035], [-0.42, 0.06]]) cover(b, [[-1.7, z], [-1.7, z + w], [-1.34, z + w + 0.14], [-1.34, z + 0.14]], GLINT, { off: 0.018, thick: 0.004 });
  }

  // Haube, Scheibe und Dach des Fahrerraums, seitlich mit den Öffnungen für die Türen
  function drawNose(b) {
    const stations = [...new Set([...knots(TOP, INSET).filter((x) => x <= PILLAR), COWL, -1.65, -1.5])].sort((p, q) => p - q);
    const roofEdge = (x) => between(CAB_TOP, x) + 0.012;
    // Beide Hälften laufen am Stoß knapp unter der anderen aus, sonst zieht sich ein Strich über die Scheibe
    const sunk = (x, y0) => section(x, y0).map(([px, y, z]) => [px, y - 0.003, z - Math.sign(z) * 0.003]);
    smooth(b, [...stations.filter((x) => x <= COWL).map((x) => section(x, 0.8)), sunk(COWL + 0.02, 0.8)], RED);
    smooth(b, [sunk(COWL - 0.02, roofEdge(COWL)), ...stations.filter((x) => x >= COWL).map((x) => section(x, roofEdge(x)))], RED);
    // Windschutzscheibe mit Gummirand und Wischern
    cover(b, screen(0), DARK, { off: 0.008, thick: 0.02 });
    cover(b, screen(0.035), SCREEN, { off: 0.014, thick: 0.02 });
    for (const z of [-0.32, 0.36]) b.tube([[-1.85, 1.47, z - 0.28], [-1.8, top(-1.8, z) + 0.035, z - 0.1], [-1.77, top(-1.77, z) + 0.035, z + 0.32]], 0.009, DARK);
    cover(b, rounded([[-1.985, -0.43], [-1.985, 0.43], [-1.9, 0.43], [-1.9, -0.43]], 0.03), DARK, { off: 0.008, thick: 0.02 });
    for (let z = -0.38; z < 0.4; z += 0.04) b.line([-1.97, top(-1.97, z) + 0.01, z], [-1.915, top(-1.915, z) + 0.01, z], COLORS.grey);
    // Fugen der Motorhaube
    for (const z of [-1, 1]) {
      const at = (x, w) => [x, top(x, w) + 0.004, z * w];
      const edge = [[-2.73, 0.6], [-2.6, 0.66], [-2.4, 0.735], [-2.1, 0.8], [-1.9, 0.83]];
      edge.slice(1).forEach((p, i) => b.line(at(...edge[i]), at(...p)));
    }

    for (const z of [-1, 1]) {
      // Seite mit Radlauf und Öffnung für die Tür
      const side = [[-2.44, 0.6], [-2.37, 0.52], ...archLine(FRONT_AXLE, ARCH, SILL + 0.02), [PILLAR, SILL], [PILLAR, 2.08], [-1.12, 2.08], [-1.22, 2.01], [-1.71, 1.41], [-1.71, BELT], [-2.44, BELT]];
      panel(b, z, side, RED, { off: 0.003, thick: 0.03, holes: [cabDoor()] });
      // Blinker, Luftschlitze und Schmutzfänger
      b.box(0.13, 0.06, 0.03, AMBER, [-1.83, 0.99, z * (half(-1.83, 0.99) + 0.008)]);
      for (const y of [0.94, 0.98, 1.02]) panel(b, z, [[-2.33, y - 0.012], [-2.1, y - 0.004], [-2.1, y + 0.012], [-2.31, y + 0.006]], DARK, { off: 0.006, thick: 0.01 });
      b.box(0.02, 0.22, 0.2, COLORS.black, [-1.52, 0.34, z * 0.83]);
      // Klarglas-Scheinwerfer um die Ecke
      const lens = [[-2.8, 0.815], [-2.8, 0.915], [-2.7, 0.985], [-2.52, 1.045], [-2.43, 1.045], [-2.44, 0.93], [-2.52, 0.835]];
      panel(b, z, lens, DARK, { off: 0.01, thick: 0.02 });
      panel(b, z, lens.map(([x, y]) => [-2.62 + (x + 2.62) * 0.93, 0.925 + (y - 0.925) * 0.86]), LAMP, { off: 0.016, thick: 0.01 });
      for (const x of [-2.71, -2.6]) b.cyl(0.042, 0.012, COLORS.steel, [x, 0.905, z * (half(x, 0.905) + 0.012)], [0, z * (x < -2.65 ? 52 : 32) * -1 + (z < 0 ? 180 : 0), 0]);
      panel(b, z, [[-2.5, 0.9], [-2.5, 1.02], [-2.455, 1.02], [-2.46, 0.93]], AMBER, { off: 0.019, thick: 0.004 });
    }
    slanted(b, 1.26, 0.2, lettering('FEUERWEHR', PRINT, '900'), -2.27, 0, 0.02);
    slanted(b, 0.19, 0.08, lettering('11/1', PRINT, '800'), -1.36, -0.56, 0.032);
  }

  // Aufkleber auf Haube oder Scheibe, von vorn lesbar
  function slanted(b, w, h, paint, x, z, off) {
    const angle = Math.atan2(top(x + 0.05, z) - top(x - 0.05, z), 0.1);
    b.merge(b.empty().decal(w, h, paint, [0, 0, 0], [0, -90, 0]), [x - Math.sin(angle) * off, top(x, z) + Math.cos(angle) * off, z], [0, 0, angle / DEG - 90]);
  }

  // Schwarzer Außenspiegel am dreieckigen Fuß
  function drawMirror(b, z) {
    const [x, out] = [-1.6, z * 1.12];
    loft(b, [[1.33, 0.75], [1.37, 0.95], [1.5, 1], [1.62, 0.98], [1.67, 0.8]].map(([y, w]) =>
      rounded([[-0.09, -0.1], [0.05, -0.12], [0.05, 0.12], [-0.09, 0.09]], 0.05).map(([p, q]) => [x + p * w, y, out + z * q * w])), DARK);
    b.box(0.008, 0.27, 0.19, SCREEN, [x + 0.052, 1.5, out]);
    for (const y of [1.42, 1.53]) b.tube([[x - 0.01, y, z * 1.04], [x - 0.03, y - 0.01, z * 0.97], [x - 0.05, y - 0.02, z * 0.9]], 0.018, DARK);
    panel(b, z, [[-1.72, 1.37], [-1.72, 1.41], [-1.52, 1.62], [-1.49, 1.37]], DARK, { off: 0.018, thick: 0.02 });
  }

  // Grill mit Stern und Frontblitzern, weiße Stoßstange und leeres Kennzeichenschild
  function drawFront(b) {
    const g = b.empty();
    cross(g, rounded([[-0.62, 0.17], [-0.6, 0.185], [0.6, 0.185], [0.62, 0.17], [0.5, -0.01], [-0.5, -0.01]], 0.03), 0, 0.03, DARK);
    // Waben als versetzte kurze Striche
    for (let row = 0; row < 6; row++) for (let z = -0.55 + (row % 2) * 0.025; z < 0.56; z += 0.05) {
      const y = 0.012 + row * 0.028;
      if (Math.abs(z) > 0.49 + y * 0.5) continue;
      g.line([-0.032, y, z], [-0.032, y + 0.014, z], COLORS.grey).line([-0.032, y + 0.014, z], [-0.032, y + 0.028, z + 0.025], COLORS.grey).line([-0.032, y + 0.014, z], [-0.032, y + 0.028, z - 0.025], COLORS.grey);
    }
    g.cyl(0.095, 0.03, DARK, [-0.03, 0.09, 0], [0, 90, 0]).ring(0.095, 0.011, COLORS.steel, [-0.05, 0.09, 0], [0, 90, 0]);
    for (const a of [90, 210, 330]) g.box(0.014, 0.09, 0.016, COLORS.steel, [-0.052, 0.09 + Math.sin(a * DEG) * 0.045, Math.cos(a * DEG) * 0.045], [90 - a, 0, 0]);
    for (const z of [-0.3, 0.3]) g.box(0.03, 0.045, 0.16, COLORS.black, [-0.04, 0.09, z]).box(0.01, 0.022, 0.13, BLUE, [-0.057, 0.094, z]);
    b.merge(g, [-2.818, 0.797, 0], [0, 0, -7]);
    // Stoßstange, seitlich bis zum Radlauf herumgezogen
    const plan = INSET.filter(([x]) => x <= -2.4).map(([x]) => x).concat(-2.36);
    smooth(b, [[0.33, -0.02], [0.36, 0.035], [0.46, 0.065], [0.62, 0.075], [0.75, 0.07], [0.795, 0.03]].map(([y, reach]) => {
      const side = [...plan].reverse().map((x) => [x - reach * Math.min(1, (-2.36 - x) / 0.3), y, between(SIDE, y) - between(INSET, x) + 0.012 + Math.min(0, reach) * 2]);
      return [...side, [-2.835 - reach, y, 0.25], [-2.835 - reach, y, -0.25], ...side.map(([x, h, z]) => [x, h, -z]).reverse()];
    }), WHITE);
    for (const y of [0.6, 0.66, 0.72]) b.line([-2.914, y, -0.5], [-2.914, y, 0.5], COLORS.grey);
    b.box(0.02, 0.12, 0.54, DARK, [-2.905, 0.5, 0]).box(0.02, 0.105, 0.52, COLORS.white, [-2.91, 0.5, 0]).box(0.022, 0.105, 0.04, BLUE, [-2.911, 0.5, -0.24]);
    for (const z of [-1, 1]) b.box(0.02, 0.035, 0.15, DARK, [-2.87, 0.45, z * 0.56], [0, z * 17, 0]);
  }

  // Rad mit gelochter Stahlfelge
  function wheel(b, x, side) {
    const z = side * 0.8;
    tire(b, [x, TIRE, z], TIRE, 0.112, DARK);
    const face = z + side * 0.1;
    b.cyl(0.222, 0.03, COLORS.steel, [x, TIRE, face], undefined, { seg: 40 }).ring(0.212, 0.013, COLORS.steel, [x, TIRE, face + side * 0.017]);
    b.cyl(0.105, 0.03, COLORS.crate, [x, TIRE, face + side * 0.022]).cyl(0.05, 0.035, COLORS.steel, [x, TIRE, face + side * 0.04]);
    for (let i = 0; i < 14; i++) {
      const a = i * 360 / 14 * DEG;
      dot(b, 0.017, DARK, [x + Math.cos(a) * 0.165, TIRE + Math.sin(a) * 0.165, face + side * 0.015], side);
      if (i < 6) dot(b, 0.012, DARK, [x + Math.cos(i * 60 * DEG) * 0.078, TIRE + Math.sin(i * 60 * DEG) * 0.078, face + side * 0.038], side);
    }
  }

  // Fahrgestell, Räder und dunkle Radkästen
  function drawChassis(b) {
    b.box(0.72, 0.4, 1.3, DARK, [-2.04, 0.62, 0]).box(1.08, 0.03, 1.3, DARK, [-1.14, 0.435, 0]).box(3.1, 0.18, 1.24, DARK, [0.93, FLOOR - 0.11, 0]).box(1.7, 0.18, 1.82, DARK, [0.25, FLOOR - 0.11, 0]).box(0.44, 0.18, 1.7, DARK, [2.28, FLOOR - 0.11, 0]);
    for (const side of [-1, 1]) for (const axle of [FRONT_AXLE, REAR_AXLE]) {
      wheel(b, axle, side);
      const inner = archLine(axle, ARCH - 0.004, 0.44);
      plate(b, [...inner, ...archLine(axle, ARCH + 0.03, 0.44, true)], 0.3, COLORS.black, [0, 0, side * 0.75]);
      plate(b, [...archLine(axle, ARCH + 0.02, 0.44)], 0.02, COLORS.black, [0, 0, side * 0.62]);
    }
    for (const z of [-1, 1]) b.box(0.02, 0.2, 0.2, COLORS.black, [2.03, 0.32, z * 0.82]);
  }

  // Heckrahmen mit Rückleuchten, Stoßstange, Trittstufe und Anhängerkupplung
  function drawTail(b) {
    const heights = [0.6, 0.9, 1.3, RAIL];
    for (const z of [-1, 1]) {
      const post = [...heights.map((y) => [half(REAR, y), y]), [LEAF[2] - 0.02, RAIL], [LEAF[2] - 0.02, 0.6]].map(([q, y]) => [z * q, y]);
      cross(b, z > 0 ? post : post.reverse(), REAR, 0.05, RED);
      for (const [y0, y1, color] of [[0.68, 0.79, 0xb3261e], [0.79, 0.93, 0xf3d9d6], [0.93, 1.1, 0xd0281d]]) {
        panel(b, z, rect(2.4, REAR, y0, y1), color, { off: 0.012, thick: 0.02 });
        b.box(0.02, y1 - y0, 0.085, color, [REAR + 0.01, (y0 + y1) / 2, z * 0.868]);
      }
      // Gelbe Leuchte auf der Dachecke
      b.box(0.1, 0.02, 0.16, DARK, [2.36, top(2.36, 0.64) + 0.005, z * 0.64]).box(0.08, 0.045, 0.13, AMBER, [2.36, top(2.36, 0.64) + 0.035, z * 0.64]);
    }
    cross(b, [[-0.8, LEAF[1]], [0.8, LEAF[1]], [0.8, RAIL], [-0.8, RAIL]], REAR, 0.05, RED);
    // Weiße Stoßstange mit Rückstrahlern und Schutzblech
    smooth(b, [[0.36, 0.02], [0.4, 0.09], [0.52, 0.11], [0.585, 0.1], [0.6, 0.07]].map(([y, reach]) => {
      const side = [[2.06, 0.945], [2.3, 0.945], [2.44, 0.93], [2.5 + reach * 0.4, 0.9], [REAR + reach, 0.78]].map(([x, z]) => [x, y, z + Math.min(0, reach - 0.06) * 0.3]);
      return [...side, ...side.map(([x, h, z]) => [x, h, -z]).reverse()];
    }), WHITE);
    b.box(0.09, 0.012, 1.1, COLORS.steel, [REAR + 0.05, 0.604, 0]);
    for (const z of [-1, 1]) b.box(0.012, 0.035, 0.1, COLORS.red, [REAR + 0.108, 0.5, z * 0.7]);
    // Schwarze Trittstufe mit Noppen, davor die Kupplung
    const step = rounded(rect(2.66, 2.9, -0.64, 0.64), 0.09);
    const shape = new b.T.Shape(step.map(([x, z]) => new b.T.Vector2(x, z)));
    b.add(new b.T.ExtrudeGeometry(shape, { depth: 0.035, bevelEnabled: false }), COLORS.black, [0, 0.335, 0], [90, 0, 0]);
    for (let i = 0; i < 4; i++) for (let k = 0; k < 20; k++) b.add(new b.T.CircleGeometry(0.009, 8), COLORS.steel, [2.695 + i * 0.055, 0.337, -0.57 + k * 0.06 + (i % 2) * 0.03], [-90, 0, 0], false);
    for (const z of [-0.42, 0.42]) b.box(0.36, 0.04, 0.05, DARK, [2.56, 0.31, z]);
    b.box(0.07, 0.06, 0.8, DARK, [2.6, 0.4, 0]).box(0.09, 0.09, 0.1, COLORS.black, [2.66, 0.41, -0.06]).cyl(0.03, 0.05, COLORS.black, [2.67, 0.4, 0.08], [0, 90, 0]);
  }

  // Blaulichtbalken und Antennen vorn, hinten die Rundumleuchte mit Kamera und Arbeitsscheinwerfer
  function drawRoofLights(b) {
    const [x, y] = [-0.72, 2.42];
    b.box(0.2, 0.03, 0.5, DARK, [x, 2.335, 0]).box(0.27, 0.025, 1.3, DARK, [x, 2.355, 0]).box(0.29, 0.13, 0.2, COLORS.black, [x, y + 0.005, 0]);
    const oval = rounded(rect(-0.145, 0.145, -0.065, 0.065), 0.06);
    for (const z of [-1, 1]) {
      smooth(b, [[0.1, 1], [0.56, 1], [0.63, 0.9], [0.67, 0.55]].map(([q, w]) => oval.map(([p, h]) => [x + p * w, y + 0.005 + h * (0.4 + 0.6 * w), z * q])), BLUE);
      for (const q of [0.24, 0.4, 0.54]) b.line([x - 0.146, y - 0.05, z * q], [x - 0.146, y + 0.055, z * q]);
    }
    for (const [ax, z, h] of [[-0.98, 0.1, 0.24], [0.1, -0.45, 0.2]]) b.cyl(0.018, 0.03, DARK, [ax, top(ax, z) + 0.01, z], [90, 0, 0]).line([ax, top(ax, z), z], [ax + 0.05, top(ax, z) + h, z]);
    // Rote Konsole am Heck
    b.box(0.22, 0.09, 0.2, RED, [2.42, 2.355, 0]).cyl(0.07, 0.03, DARK, [2.38, 2.41, 0], [90, 0, 0]).cyl(0.066, 0.12, BLUE, [2.38, 2.485, 0], [90, 0, 0]).cyl(0.05, 0.012, COLORS.arrow, [2.38, 2.548, 0], [90, 0, 0]);
    for (const h of [2.45, 2.48, 2.51]) b.ring(0.067, 0.003, COLORS.arrow, [2.38, h, 0], [90, 0, 0]);
    b.box(0.05, 0.1, 0.18, DARK, [2.545, 2.31, 0], [0, 0, 12]).box(0.012, 0.075, 0.15, 0xfff3c4, [2.572, 2.304, 0], [0, 0, 12]);
    b.box(0.07, 0.06, 0.09, COLORS.crate, [2.5, 2.43, -0.03]).box(0.01, 0.04, 0.06, COLORS.black, [2.538, 2.43, -0.03]);
  }

  // Alles, was fest steht und nie durchsichtig wird
  function drawBase(b) {
    drawFront(b);
    drawChassis(b);
    drawTail(b);
    drawRoofLights(b);
  }

  // Gelbe Fächer an der Seite, auf der Tür endet nichts davon
  function drawStripes(b, z) {
    const flags = [
      [[0.92, 1.22], [1.86, 1.16], [1.86, 1.3]], [[0.94, 1.19], [1.86, 0.98], [1.86, 1.1]],
      [[1.9, 1.155], [2.44, 1.12], [2.44, 1.285], [1.9, 1.3]], [[1.93, 0.97], [2.44, 0.92], [2.44, 1.07], [1.91, 1.1]], [[2.03, 0.8], [2.39, 0.74], [2.39, 0.87], [2.0, 0.92]],
      [[2.3, 1.36], [2.44, 1.36], [2.44, 1.52], [2.315, 1.52]], [[2.33, 1.62], [2.44, 1.62], [2.44, 1.78], [2.35, 1.78]], [[2.37, 1.88], [2.44, 1.88], [2.44, 2.12]]
    ];
    for (const points of flags) panel(b, z, points, YELLOW, { off: 0.008, thick: 0.006 });
  }

  // Seitenwände und Dach hinter dem Fahrerraum
  function drawShell(b) {
    for (const z of [-1, 1]) {
      const outline = [[PILLAR, SILL], ...archLine(REAR_AXLE, ARCH, SILL + 0.02), [2.44, 0.5], [REAR, 0.6], [REAR, RAIL], [PILLAR, RAIL]];
      // Öffnung der Schiebetür nur auf der Beifahrerseite
      panel(b, z, outline, RED, { off: 0.003, thick: 0.035, holes: z < 0 ? [rect(DOOR0, DOOR1, 0.5, DOOR_TOP)] : [] });
      if (z > 0) {
        seam(b, z, [[DOOR1, 0.44], [DOOR1, 2.18]]);
        pane(b, z, [[-0.44, 1.37], [-0.44, 2.01], [0.72, 2.01], [0.72, 1.37]], [[-0.3, 0.12], [-0.13, 0.04]]);
        seam(b, z, [[PILLAR, BELT], [1.2, BELT]]);
        // Ladedose hinter der Fahrertür
        panel(b, z, rounded(rect(-0.44, -0.33, 0.92, 1.05), 0.02), RED, { off: 0.016, thick: 0.014 });
        b.box(0.07, 0.07, 0.03, COLORS.white, [-0.385, 0.95, 0.985]);
      }
      pane(b, z, [[0.92, 1.37], [0.92, 2.01], [2.24, 2.01], [2.24, 1.37]], [[1.15, 0.12], [1.33, 0.04]]);
      drawStripes(b, z);
      seam(b, z, [[PILLAR, RAIL - 0.03], [REAR - 0.08, RAIL - 0.03]]);
    }
    // Laufschiene der Schiebetür
    panel(b, -1, rect(0.84, 1.72, 1.115, 1.145), COLORS.crate, { off: 0.018, thick: 0.014 });
    b.box(0.05, 0.06, 0.03, COLORS.black, [1.75, 1.1, -0.985]);
    const stations = [PILLAR, 0, 0.6, 1.2, 1.8, 2.3, 2.4, 2.49, REAR + 0.02];
    smooth(b, stations.map((x) => {
      const [low, ...rest] = section(Math.min(x, REAR), RAIL - 0.04);
      return [low, ...rest].map(([, y, z]) => [x, y, z]);
    }), RED);
    // Dachrinne
    for (const z of [-1, 1]) panel(b, z, rect(PILLAR, REAR, RAIL - 0.012, RAIL + 0.01), RED, { off: 0.018, thick: 0.02 });
  }

  // Wandverkleidung innen mit den Scheiben, im Fahrerraum Scheibe, Himmel und Stirnwand; nur bei „Durchblick“ durchsichtig
  function drawLining(b) {
    const strip = (x0, x1, color) => {
      const [y0, y1] = [x0, x1].map((x) => between(CAB_TOP, x));
      plate(b, [[x0, y0 - 0.008], [x1, y1 - 0.008], [x1, y1 + 0.004], [x0, y0 + 0.004]], 1.68, color);
    };
    strip(-1.65, -1.2, SCREEN);
    strip(-1.2, -1.1, COLORS.crate);
    strip(-1.1, -0.68, COLORS.crate);
    b.box(0.01, 0.6, 1.76, DARK, [COWL + 0.028, 1.1, 0]);
    for (const [z, x0, windows] of [[1, PILLAR + 0.02, [[-0.44, 0.72], [0.92, 2.24]]], [-1, DOOR1 + 0.02, [[0.92, 2.24]]]]) {
      panel(b, z, rect(x0, REAR - 0.06, FLOOR, 2.14), COLORS.crate, { off: -0.036, thick: 0.01 });
      for (const [from, to] of windows) panel(b, z, rounded(rect(from, to, 1.37, 2.01), 0.07), GLASS, { off: -0.05, thick: 0.01 });
    }
  }

  // Leerer Innenraum: Boden, Trennwand zum Heck, zwei Sitzbänke mit Tisch und Fahrerraum
  function drawInside(b) {
    b.box(REAR - PILLAR - 0.04, 0.02, 1.8, COLORS.steel, [(REAR + PILLAR) / 2, FLOOR, 0]);
    chequer(b, 1.15, 1.7, (s, t) => [PARTITION + 0.05 + s, FLOOR + 0.012, -0.85 + t], 0.08);
    // Schweller unter den Türen des Fahrerraums, dahinter die Trennwand zum Heck
    for (const z of [-1, 1]) b.box(0.9, 0.17, 0.12, DARK, [-1.05, 0.53, z * 0.86]);
    b.box(0.03, 1.52, 1.68, COLORS.crate, [PARTITION, 1.4, 0]);
    b.model('room-mzf', [-0.28, FLOOR + 0.01, 0]); // Bänke, Tisch, Schrank und Fahrerraum aus js/vehicle-models-mzf-kabine.js
  }

  // ---------- Türen ----------

  // Schiebetür auf der Beifahrerseite
  function drawSlidingDoor(b) {
    const z = -1;
    panel(b, z, rounded(rect(DOOR0 + 0.008, DOOR1 - 0.008, 0.508, DOOR_TOP - 0.008), 0.05), RED, { off: 0.004, thick: 0.05 });
    pane(b, z, [[-0.4, 1.37], [-0.4, 2.01], [0.72, 2.01], [0.72, 1.37]], [[-0.22, 0.12], [-0.05, 0.04]]);
    handle(b, z, -0.33, 1.22);
    seam(b, z, [[DOOR0 + 0.02, BELT], [DOOR1 - 0.02, BELT]]);
    panel(b, z, rounded(rect(-0.42, 0.74, 0.58, 1.3), 0.05), COLORS.crate, { off: -0.05, thick: 0.01 });
    panel(b, z, rounded(rect(-0.38, 0.7, 1.4, 1.98), 0.05), GLASS, { off: -0.05, thick: 0.01 });
  }

  // Hecktür mit Warnstreifen; side 1 ist die linke Tür auf der Fahrerseite, Ursprung ist hinge
  function drawRearDoor(target, side, hinge = [0, 0, 0]) {
    const b = target.empty();
    const [y0, y1, wide] = LEAF;
    const out = REAR + 0.045;
    const face = (points, x, thick, color) => {
      const list = points.map(([q, y]) => [side * q, y]);
      cross(b, side > 0 ? list : list.reverse(), x, thick, color);
    };
    const glass = [[0.075, 1.35], [0.715, 1.35], [0.69, 1.96], [0.075, 1.96]];
    face(rect(0.004, wide, y0 + 0.01, y1 - 0.005), out, 0.05, RED);
    // Streifen steigen zur Mitte an; Scheibe und Griffleisten bleiben frei
    for (const [q0, q1, v0, v1] of [[0.01, 0.79, 1.99, 2.115], [0.01, 0.055, 1.33, 1.99], [0.735, 0.79, 1.33, 1.99], [0.01, 0.79, 0.87, 1.33], [0.01, 0.79, 0.625, 0.87]]) {
      for (let k = 0.45; k < 3; k += 0.33) {
        const points = clip(clip(rect(q0, q1, v0, v1), 0.95, 1, k + 0.165), -0.95, -1, -k);
        if (points.length > 2) face(points, out + 0.004, 0.004, LIME);
      }
    }
    face(rounded(glass, 0.07), out + 0.008, 0.012, DARK);
    face(rounded(glass.map(([q, y]) => [q + (q < 0.4 ? 0.025 : -0.025), y + (y < 1.6 ? 0.025 : -0.025)]), 0.05), out + 0.012, 0.012, GLASS);
    for (const [q, w] of [[0.13, 0.09], [0.26, 0.03]]) face([[q, 1.42], [q + w, 1.42], [q + w + 0.18, 1.9], [q + 0.18, 1.9]], out + 0.014, 0.003, GLINT);
    // Scharniere außen
    for (const y of [1.6, 0.7]) b.box(0.03, 0.08, 0.11, RED, [out + 0.006, y, side * (wide - 0.03)]).cyl(0.012, 0.09, RED, [out + 0.01, y, side * (wide + 0.02)], [90, 0, 0]);
    if (side > 0) {
      // Vertiefung mit leerem Kennzeichenschild
      face(rounded(rect(0.07, 0.72, 0.68, 0.87), 0.03), out + 0.016, 0.012, RED);
      b.box(0.012, 0.11, 0.52, COLORS.white, [out + 0.018, 0.77, 0.41]).box(0.014, 0.11, 0.04, BLUE, [out + 0.019, 0.77, 0.65]);
    } else {
      b.box(0.014, 0.09, 0.19, RED, [out + 0.006, 1.17, -0.17]).box(0.03, 0.035, 0.25, DARK, [out + 0.03, 1.18, -0.15]);
      b.decal(0.17, 0.085, lettering('11/1', PRINT, '800'), [out + 0.018, 1.87, -0.56], [0, 90, 0]);
    }
    b.box(0.014, 0.07, 0.03, DARK, [out + 0.012, 0.93, side * 0.035]);
    // Innenseite mit Riffelblech
    const inner = REAR - 0.012;
    face(rounded(glass, 0.07), inner, 0.012, GLASS);
    face(rounded(rect(0.1, 0.72, 0.68, 1.26), 0.06), inner, 0.01, COLORS.steel);
    chequer(b, 0.56, 0.52, (s, t) => [inner - 0.012, 0.71 + t, side * (0.13 + s)], 0.07);
    target.merge(b, hinge.map((value) => -value), [0, 0, 0]);
  }

  // Innenseite der Tür zum Fahrerraum: schwarze Verkleidung mit Griff, Lautsprecher, Ablage und Klappe; negatives off liegt weiter innen
  function drawCabLining(b, z) {
    const at = (x, y, off) => [x, y, z * (half(x, y) + off)];
    const [TRIM, RAISED, GRIP] = [COLORS.black, 0x424c58, 0x20262d];
    // Scheibe mit Gummirand und Steg zum Dreiecksfenster
    panel(b, z, rounded([[-1.6, 1.35], [-1.14, 1.97], [-0.73, 1.97], [-0.73, 1.42]], 0.06), DARK, { off: -0.046, thick: 0.008 });
    panel(b, z, rounded([[-1.53, 1.41], [-1.275, 1.745], [-1.275, 1.41]], 0.03), GLASS, { off: -0.05, thick: 0.008 });
    panel(b, z, rounded([[-1.235, 1.41], [-1.235, 1.8], [-1.13, 1.935], [-0.765, 1.935], [-0.765, 1.45]], 0.04), GLASS, { off: -0.05, thick: 0.008 });
    // Verkleidung, unten vorn für den Radlauf ausgeschnitten, darüber der gewölbte obere Teil
    panel(b, z, rounded([[-1.38, 0.53], [-0.72, 0.53], [-0.7, 1.4], [-1.59, 1.33], [-1.57, 0.98], [-1.46, 0.78]], 0.05), TRIM, { off: -0.046, thick: 0.012 });
    panel(b, z, rounded([[-1.6, 1.12], [-1.27, 1.11], [-0.69, 1.25], [-0.69, 1.45], [-1.6, 1.36]], 0.03), RAISED, { off: -0.05, thick: 0.045 });
    seam(b, z, [[-1.03, 1.24], [-0.96, 1.29], [-0.86, 1.32], [-0.7, 1.335]], -0.098);
    // Zuziehgriff mit Türöffner in der Mulde
    panel(b, z, rounded([[-1.38, 1.24], [-1.17, 1.22], [-1.15, 1.32], [-1.36, 1.345]], 0.03), GRIP, { off: -0.094, thick: 0.006 });
    b.tube([[-1.01, 1.185, -0.085], [-1.1, 1.27, -0.145], [-1.17, 1.33, -0.13], [-1.27, 1.345, -0.115], [-1.37, 1.325, -0.11], [-1.36, 1.25, -0.11], [-1.25, 1.235, -0.11], [-1.14, 1.25, -0.125]].map((p) => at(...p)), 0.014, GRIP);
    b.box(0.09, 0.022, 0.014, COLORS.steel, at(-1.28, 1.29, -0.108));
    // Lautsprecher
    b.cyl(0.078, 0.014, RAISED, at(-1.47, 0.99, -0.062)).cyl(0.066, 0.018, GRIP, at(-1.47, 0.99, -0.064));
    for (const q of [-0.045, -0.0225, 0, 0.0225, 0.045]) {
      const h = Math.sqrt(0.064 ** 2 - q * q);
      seam(b, z, [[-1.47 + q, 0.99 - h], [-1.47 + q, 0.99 + h]], -0.076, COLORS.grey);
      seam(b, z, [[-1.47 - h, 0.99 + q], [-1.47 + h, 0.99 + q]], -0.076, COLORS.grey);
    }
    // Ablage: Vorderwand, Boden und Enden
    panel(b, z, rounded([[-1.36, 0.73], [-0.715, 0.8], [-0.715, 0.99], [-1.36, 0.9]], 0.02), RAISED, { off: -0.17, thick: 0.012 });
    panel(b, z, [[-1.36, 0.73], [-0.715, 0.8], [-0.715, 0.812], [-1.36, 0.742]], RAISED, { off: -0.056, thick: 0.12 });
    panel(b, z, [[-1.36, 0.73], [-1.345, 0.732], [-1.345, 0.902], [-1.36, 0.9]], RAISED, { off: -0.056, thick: 0.12 });
    panel(b, z, [[-0.73, 0.8], [-0.715, 0.8], [-0.715, 0.99], [-0.73, 0.988]], RAISED, { off: -0.056, thick: 0.12 });
    // Klappe darunter mit zwei Drehverschlüssen
    panel(b, z, rounded([[-1.34, 0.55], [-0.735, 0.55], [-0.735, 0.775], [-1.34, 0.71]], 0.04), RAISED, { off: -0.056, thick: 0.012 });
    for (const [x, y] of [[-1.25, 0.665], [-0.82, 0.71]]) b.cyl(0.022, 0.008, GRIP, at(x, y, -0.071)).box(0.008, 0.036, 0.008, COLORS.grey, at(x, y, -0.077));
  }

  // Tür zum Fahrerraum mit Scheibe, Spiegel und Schrift, Ursprung ist hinge; vests: beim Beifahrer stecken zwei Westen in der Ablage
  function drawCabDoor(target, z, hinge = [0, 0, 0], vests = z < 0) {
    const b = target.empty();
    panel(b, z, cabDoor(0.006), RED, { off: 0.004, thick: 0.05 });
    pane(b, z, [[-1.6, 1.37], [-1.6, 1.44], [-1.13, 1.99], [-0.72, 1.99], [-0.72, 1.37]], [[-1.16, 0.1], [-1.03, 0.035]]);
    panel(b, z, rect(-1.26, -1.225, 1.39, 1.86), DARK, { off: 0.02, thick: 0.01 });
    handle(b, z, -0.82, 1.22);
    drawMirror(b, z);
    seam(b, z, [[-1.6, BELT], [-0.66, BELT]]);
    const doorText = (g, w, h) => {
      for (const [text, y] of [['WERKFEUERWEHR', 0], ['ISAR-AMPER-KLINIKUM', h * 0.58]]) {
        g.save();
        g.translate(0, y);
        lettering(text, '#D5DADF', '700')(g, text.length < 15 ? w * 0.8 : w, h * 0.4);
        g.restore();
      }
    };
    b.decal(0.46, 0.1, doorText, [-1.24, 1.08, z * 0.974], [0, z > 0 ? 0 : 180, 0]);
    drawCabLining(b, z);
    if (vests) b.model('vest-platoon-leader', [-0.89, 0.93, z * 0.86], [0, 0, 0]).model('vest-breathing-control', [-1.19, 0.89, z * 0.86], [0, 0, 0]);
    target.merge(b, hinge.map((value) => -value), [0, 0, 0]);
  }

  Object.assign(window.Vehicle3D.kit, { drawCabDoorMzf: drawCabDoor }); // auch für js/vehicle-models-mzf-kabine.js

  const DOORS = {
    // Beide Türen des Fahrerraums gehen zusammen auf
    Kabine: [1, -1].map((z) => {
      const hinge = [-1.64, 0, z * 0.95];
      return { draw: (b) => drawCabDoor(b, z, hinge), hinge, move: (object, t) => { object.rotation.y = -z * t * 70 * DEG; } };
    }),
    // Schiebetür: erst ein Stück nach außen, dann an der Schiene nach hinten
    Schiebetür: [{ draw: drawSlidingDoor, hinge: [0, 0, 0], move: (object, t) => { object.position.set(1.27 * Math.max(0, t - 0.12) / 0.88, 0, -0.09 * Math.min(1, t / 0.15)); } }],
    GR: [1, -1].map((side) => {
      const hinge = [REAR + 0.045, 0, side * (LEAF[2] + 0.015)];
      return { draw: (b) => drawRearDoor(b, side, hinge), hinge, move: (object, t) => { object.rotation.y = -side * t * 112 * DEG; } };
    })
  };

  // Leuchten, die mit dem Blaulicht angehen; turn: Gruppe 0 und 1 blitzen im Wechsel
  const BLINK = { color: 0x2a7dff, core: 0xc4e4ff, turn: 0 };
  const BEACONS = [
    ...[1, -1].flatMap((z) => [
      { at: [-0.72, 2.425, z * 0.37], size: [0.3, 0.12, 0.5], shine: 1.3, ...BLINK, tap: true, offset: -0.1 },
      { at: [-2.885, 0.88, z * 0.3], size: [0.02, 0.025, 0.14], shine: 0.5, ...BLINK, offset: -0.06 },
      { at: [-2.765, 0.9, z * 0.66], size: [0.04, 0.07, 0.14], shine: 0.8, color: 0xffe07a, core: 0xfffbe8, turn: 1, offset: -0.1 },
      { at: [2.36, 2.37, z * 0.64], size: [0.085, 0.05, 0.135], shine: 0.5, color: 0xff9d0a, core: 0xffe9a8, turn: 1, offset: 0.06 }
    ]),
    { at: [2.38, 2.485, 0], size: [0.1, 0.12, 0.1], shine: 0.9, ...BLINK, tap: true, offset: 0.02 }
  ];

  // Frontscheibe, hinter der nach einem Tipp die Besatzung winkt: Form, Glanz der dunklen Scheibe, Platz zwischen den Schultern, Größe und Innenraum
  const CREW = {
    screen: (b) => cover(b, screen(0.035), SCREEN, { off: 0.026, thick: 0.004 }),
    shine: drawShine,
    at: [-1.02, 1.63, 0], scale: 0.9, seats: [0.46, -0.46], half: 0.98, low: -0.4, high: 0.75, front: 0.9
  };

  window.Vehicle3D.addVehicle('mzf', { crew: CREW, doors: DOORS, beacons: BEACONS, base: drawBase, cladding: drawNose, shell: drawShell, inside: drawInside, lining: drawLining });

  // Ganzes Fahrzeug mit geschlossenen Türen, nur für das Vorschaubild in der Auswahl
  window.Vehicle3D.addModels({
    'vehicle-mzf'(b) {
      drawBase(b);
      drawNose(b);
      drawShine(b);
      drawShell(b);
      drawSlidingDoor(b);
      for (const z of [1, -1]) drawCabDoor(b, z);
      for (const side of [1, -1]) drawRearDoor(b, side);
    }
  });
})();
