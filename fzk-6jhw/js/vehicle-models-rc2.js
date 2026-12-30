/**
 * Geräte des Rollcontainers RC2 für die 3D-Ansicht der Fahrzeugkunde.
 * Aufbau und Regeln: siehe Kopf von js/vehicle-models-rc4.js.
 */
(function() {
  const { COLORS, DEG, coil } = window.Vehicle3D.kit;
  const BLUE = 0x2467bd;
  const TARP = 0xf7bd12; // Gelb der Plane
  const TARP_DARK = 0xd99f0c;
  const PUMP = 0xb9c1c7;
  const OLIVE = 0x5d6b50;
  const OLIVE_DARK = 0x46523d;
  const BAG = 0xb4552f;
  const BAG_DARK = 0x8a3c20;
  const ZINC = 0xbcc7cf;
  const CORD = 0x5d5a58; // Grau des gerippten Saugschlauchs

  // Storz-Kupplung mit zwei Knaggen, Öffnung nach +z
  function coupling(b, r, p, turn = [0, 0, 0]) {
    const part = b.empty();
    part.cyl(r, 0.03, COLORS.steel, [0, 0, 0]).cyl(r * 0.82, 0.05, COLORS.grey, [0, 0, -0.03]).cyl(r * 0.62, 0.006, COLORS.black, [0, 0, 0.016]);
    part.ring(r * 0.68, r * 0.09, COLORS.alu, [0, 0, 0.017]);
    for (const side of [-1, 1]) part.box(r * 0.55, r * 0.26, 0.022, COLORS.steel, [0, side * r * 0.86, 0.022]);
    b.merge(part, p, turn);
  }

  // Kopf des Wasserabziehers: weiße Schiene mit schwarzer Gummilippe oben und Tülle unten
  function squeegeeHead(b) {
    b.box(0.5, 0.035, 0.035, COLORS.white, [0, 0, 0]).box(0.52, 0.05, 0.014, COLORS.black, [0, 0.04, 0]).cyl(0.02, 0.06, COLORS.white, [0, -0.04, 0], [90, 0, 0], { seg: 14 }).cyl(0.013, 0.062, COLORS.black, [0, -0.0405, 0], [90, 0, 0], { seg: 14 });
  }

  // Wasserabzieher: Kopf oben, Stiel mit blauen Griffen bis low nach unten
  function squeegee(b, low = -0.7) {
    b.cyl(0.013, 0.6 - low, COLORS.steel, [0, (0.6 + low) / 2, 0], [90, 0, 0], { seg: 14 });
    b.cyl(0.018, 0.12, 0x2f7fd0, [0, low + 0.06, 0], [90, 0, 0], { seg: 14 }).cyl(0.019, 0.09, 0x2f7fd0, [0, 0.5, 0], [90, 0, 0], { seg: 14 });
    const head = b.empty();
    squeegeeHead(head);
    b.merge(head, [0, 0.64, 0]);
  }

  Object.assign(window.Vehicle3D.kit, { squeegee, squeegeeHead }); // auch für js/vehicle-models-g2.js und js/vehicle-models-lf.js

  // Flacher, runder Stoffkörper um die Hochachse: unten Radius r0, oben r1, in der Tiefe auf flat gestaucht
  function sack(b, r0, r1, h, flat, color, p) {
    b.add(new b.T.CylinderGeometry(r1, r0, h, 28).scale(1, 1, flat), color, p);
  }

  // Weicher Stoffbeutel um die Hochachse; rows sind Querschnitte [Höhe, halbe Breite, halbe Tiefe, Faltentiefe, Welle in der Höhe]
  function pouch(b, rows, color) {
    const [sides, steps, positions, index] = [48, 5, [], []];
    const curve = (k, t) => { // glatter Übergang zwischen den Querschnitten
      const at = (i) => rows[Math.min(rows.length - 1, Math.max(0, i))][k];
      const [i, u] = [Math.floor(t), t % 1];
      const [p, q, m, n] = [at(i), at(i + 1), (at(i + 1) - at(i - 1)) / 2, (at(i + 2) - at(i)) / 2];
      return p + u * m + u * u * (3 * (q - p) - 2 * m - n) + u * u * u * (2 * (p - q) + m + n);
    };
    const last = (rows.length - 1) * steps;
    for (let i = 0; i <= last; i++) {
      const [y, w, d, fold, wave] = [0, 1, 2, 3, 4].map((k) => curve(k, i / steps));
      for (let k = 0; k < sides; k++) {
        const a = k / sides * Math.PI * 2;
        const pleat = 1 + fold * Math.cos(a * 7 + 0.6);
        const [c, q] = [Math.cos(a), Math.sin(a)];
        positions.push(Math.sign(c) * Math.abs(c) ** 0.85 * w * pleat, y + wave * Math.sin(a * 2 + 0.9), q * d * pleat);
        const [p, next] = [i * sides + k, i * sides + (k + 1) % sides];
        if (i < last) index.push(p, p + sides, next, next, p + sides, next + sides);
      }
    }
    const geometry = new b.T.BufferGeometry();
    geometry.setAttribute('position', new b.T.Float32BufferAttribute(positions, 3));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    return b.add(geometry, color, undefined, undefined, false);
  }

  // Leinenbeutel mit Mehrzweckleine, Höhe 0,24 m: unten breit mit zwei Zipfeln, oben gerafft,
  // davor Gurt mit Steckschnalle, rote Leine mit Kausche und Karabiner
  function ropeBag(b, p) {
    const bag = b.empty();
    pouch(bag, [[-0.119, 0.05, 0.001, 0, 0], [-0.118, 0.095, 0.009, 0, 0], [-0.106, 0.089, 0.024, 0, 0], [-0.075, 0.077, 0.042, 0, 0], [-0.02, 0.068, 0.049, 0, 0], [0.03, 0.063, 0.045, 0.02, 0], [0.058, 0.053, 0.036, 0.07, 0],
      [0.074, 0.043, 0.027, 0.13, 0], [0.09, 0.048, 0.03, 0.17, 0.003], [0.112, 0.062, 0.038, 0.16, 0.009], [0.117, 0.058, 0.034, 0.16, 0.009], [0.108, 0.046, 0.026, 0.15, 0.007]], BAG);
    pouch(bag, [[0.115, 0.056, 0.032, 0.16, 0.009], [0.1, 0.042, 0.024, 0.15, 0.006], [0.09, 0.001, 0.001, 0, 0]], BAG_DARK); // dunkle Öffnung
    for (const [x, y, u, v] of [[-0.03, 0.055, -0.042, 0.02], [0.036, 0.055, 0.046, 0.01], [-0.05, -0.066, -0.076, -0.102], [0.05, -0.066, 0.078, -0.102]]) bag.line([x, y, 0.043], [u, v, v < 0 ? 0.028 : 0.046], BAG_DARK);
    bag.line([-0.086, -0.108, 0.02], [0.086, -0.108, 0.024], BAG_DARK);
    // Gurt schräg über die Vorderseite, in der Mitte die Steckschnalle, unten das lose Ende
    const strap = b.empty();
    strap.box(0.024, 0.03, 0.004, COLORS.black, [0, 0.036, -0.003]).box(0.03, 0.036, 0.01, COLORS.black, [0, 0.008, 0.002]).box(0.018, 0.022, 0.003, 0x4a525c, [0, 0.01, 0.0085]);
    strap.box(0.034, 0.008, 0.012, COLORS.black, [0, -0.015, 0.002]).box(0.024, 0.034, 0.005, COLORS.black, [0, -0.035, 0.001]);
    bag.merge(strap, [0.012, 0.018, 0.05], [-4, 0, 28]);
    // Leine als offene Schlaufe, beide Enden laufen links in die Kausche; kurze Striche zeigen das Geflecht
    const loop = [[-0.05, -0.02, 0.058], [-0.036, -0.002, 0.056], [-0.036, 0.014, 0.056], [-0.05, 0.03, 0.052], [-0.052, 0.048, 0.046], [-0.036, 0.064, 0.042], [-0.004, 0.071, 0.045], [0.03, 0.06, 0.054], [0.046, 0.034, 0.06], [0.04, 0.006, 0.064], [0.016, -0.012, 0.064], [-0.012, -0.018, 0.062], [-0.05, -0.02, 0.06]];
    bag.tube(loop, 0.0075, COLORS.red);
    const curve = new b.T.CatmullRomCurve3(loop.map((q) => new b.T.Vector3(...q)), false, 'catmullrom', 0.3);
    for (let i = 1; i < 34; i++) {
      const [q, t] = [curve.getPointAt(i / 34), curve.getTangentAt(i / 34)];
      const [nx, ny] = [-t.y * 0.005, t.x * 0.005];
      bag.line([q.x - nx - t.x * 0.003, q.y - ny - t.y * 0.003, q.z + 0.006], [q.x + nx + t.x * 0.003, q.y + ny + t.y * 0.003, q.z + 0.006], COLORS.darkRed);
    }
    bag.tube([[-0.018, -0.011, 0.066], [-0.042, -0.01, 0.065], [-0.058, -0.021, 0.063], [-0.044, -0.033, 0.063], [-0.018, -0.028, 0.066]], 0.0042, COLORS.steel);
    bag.tube([[-0.05, -0.02, 0.066], [-0.064, -0.032, 0.066], [-0.084, -0.07, 0.06], [-0.083, -0.083, 0.058], [-0.07, -0.082, 0.058], [-0.054, -0.052, 0.062]], 0.0045, COLORS.grey, true);
    bag.cyl(0.006, 0.012, COLORS.steel, [-0.059, -0.062, 0.061], [90, 0, -28], { seg: 10 });
    b.merge(bag, p, [0, 0, 0]);
  }

  // Zusammengelegte Wathose: gefaltetes Paket mit Stiefeln und Hosenträgern
  function foldedWaders(b, x) {
    for (const [y, w] of [[-0.075, 0.26], [-0.04, 0.25], [-0.005, 0.235]]) b.box(w, 0.032, 0.2, y === -0.04 ? OLIVE_DARK : OLIVE, [x, y, -0.03]);
    for (const side of [-1, 1]) {
      b.cyl(0.042, 0.15, OLIVE, [x + side * 0.055, 0.05, -0.05]).box(0.078, 0.05, 0.1, OLIVE_DARK, [x + side * 0.055, 0.045, 0.07]);
      b.box(0.082, 0.018, 0.13, COLORS.black, [x + side * 0.055, 0.014, 0.06]);
      b.box(0.02, 0.1, 0.004, COLORS.black, [x + side * 0.1, -0.04, 0.074]);
    }
  }

  // Ganze Wathose, nur für das Vorschaubild
  function standingWaders(b) {
    sack(b, 0.185, 0.19, 0.42, 0.55, OLIVE, [0, 0.32, 0]);
    sack(b, 0.194, 0.194, 0.03, 0.56, OLIVE_DARK, [0, 0.525, 0]);
    for (const side of [-1, 1]) {
      b.cyl(0.09, 0.52, OLIVE, [side * 0.095, -0.1, 0], [90, 0, 0], { front: 0.075 });
      b.cyl(0.078, 0.24, OLIVE_DARK, [side * 0.1, -0.46, 0], [90, 0, 0]).box(0.12, 0.085, 0.26, OLIVE_DARK, [side * 0.1, -0.57, 0.06]);
      b.box(0.125, 0.022, 0.27, COLORS.black, [side * 0.1, -0.615, 0.06]);
      b.tube([[side * 0.12, 0.52, 0.09], [side * 0.115, 0.68, 0.07], [side * 0.09, 0.76, 0], [side * 0.05, 0.68, -0.07], [side * 0.03, 0.52, -0.09]], 0.012, COLORS.black);
      b.box(0.04, 0.03, 0.02, COLORS.black, [side * 0.12, 0.555, 0.092]);
    }
  }

  // Zusammengelegter Wasserschlucker: Paket aus gelben Planenteilen
  function foldedRamp(b) {
    for (let i = 0; i < 4; i++) b.box(0.5 - i * 0.02, 0.011, 0.24, i % 2 ? TARP_DARK : TARP, [i * 0.008, -0.02 + i * 0.013, 0], [0, 0, i % 2 ? 1 : -1]);
    b.box(0.1, 0.004, 0.1, COLORS.red, [-0.08, 0.03, 0.02], [0, 20, 0]);
  }

  // Aufgestellter Wasserschlucker, nur für das Vorschaubild: durchgehend gelbe Plane mit zwei Wänden über Eck, vorn die heruntergeklappte Rampe
  function openRamp(b) {
    // Wandstück von a nach c (Grundriss x, z)
    const wall = (a, c, color) => b.box(Math.hypot(c[0] - a[0], c[1] - a[1]), 0.3, 0.008, color,
      [(a[0] + c[0]) / 2, 0.15, (a[1] + c[1]) / 2], [0, -Math.atan2(c[1] - a[1], c[0] - a[0]) / DEG, 0]);
    // Liegende Fläche aus Grundrisspunkten
    const floor = (points, y, color) => {
      const shape = new b.T.Shape();
      points.forEach(([x, z], i) => (i ? shape.lineTo(x, -z) : shape.moveTo(x, -z)));
      b.add(new b.T.ExtrudeGeometry(shape, { depth: 0.006, bevelEnabled: false }), color, [0, y, 0], [-90, 0, 0]);
    };
    for (const side of [-1, 1]) {
      wall([0, -0.42], [side * 0.36, -0.06], TARP);
      wall([side * 0.36, -0.06], [side * 0.72, 0.3], TARP);
    }
    floor([[-0.36, -0.06], [-0.72, 0.3], [0.72, 0.3], [0.36, -0.06]], 0.012, TARP);
    floor([[0, -0.42], [-0.36, -0.06], [0.36, -0.06]], 0.006, TARP);
    // Knick, an dem die Rampe klappt
    b.box(0.72, 0.004, 0.006, TARP_DARK, [0, 0.018, -0.06]);
    // Aufkleber an der rechten Wand: gelb, die obere linke Hälfte rot
    const red = new b.T.Shape();
    red.moveTo(-0.065, -0.06);
    red.lineTo(-0.065, 0.06);
    red.lineTo(0.065, 0.06);
    b.box(0.14, 0.13, 0.004, 0xffe11a, [0.17, 0.17, -0.243], [0, -45, 0]);
    b.add(new b.T.ExtrudeGeometry(red, { depth: 0.003, bevelEnabled: false }), COLORS.red, [0.168, 0.17, -0.241], [0, -45, 0]);
  }

  // Gerippter Saugschlauch entlang der Punkte: Rohr mit eng gesetzten Ringen
  function ribbedHose(b, points, radius, closed = false) {
    const { T } = b;
    b.tube(points, radius, CORD, closed);
    const curve = new T.CatmullRomCurve3(points.map((q) => new T.Vector3(...q)), closed, 'catmullrom', 0.3);
    const count = Math.round(curve.getLength() / 0.012);
    for (let i = 0; i <= count; i++) {
      const turn = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), curve.getTangentAt(i / count)));
      b.ring(radius, 0.0035, 0x7c7875, curve.getPointAt(i / count).toArray(), [turn.x / DEG, turn.y / DEG, turn.z / DEG]);
    }
  }

  window.Vehicle3D.addModels({
    // Wasserschlucker: gelbe Plane, im Fach zusammengelegt
    'water-ramp'(b, preview = false) {
      if (!preview) {
        foldedRamp(b);
        return;
      }
      // Das Bild zeigt Geräte fast von der Seite. Flach am Boden wirkt die Rampe so umgedreht, deshalb ist sie zum Betrachter gekippt.
      const ramp = b.empty();
      openRamp(ramp);
      b.merge(ramp, [0, 0, 0], [37, 49, -19]);
    },

    // Kugelabsperrhahn: Gehäuse mit B-Kupplung an beiden Enden, oben der Hebel
    'ball-valve'(b) {
      b.cyl(0.044, 0.13, PUMP, [0, 0, 0], [0, 90, 0]).add(new b.T.SphereGeometry(0.052, 24, 16), PUMP, [0, 0, 0], [0, 0, 0], false);
      for (const side of [-1, 1]) coupling(b, 0.058, [side * 0.085, 0, 0], [0, side * 90, 0]);
      b.cyl(0.018, 0.03, COLORS.steel, [0, 0.055, 0], [90, 0, 0]).box(0.15, 0.01, 0.024, COLORS.grey, [0.055, 0.073, 0]);
    },

    // Tauchpumpe TP8: hohes Alugehäuse mit Siebfuß, seitlichem Abgang, Kabelbund und Personenschutzschalter
    'submersible-pump-large'(b) {
      b.cyl(0.128, 0.09, 0x5a646f, [0, -0.23, 0], [90, 0, 0]);
      for (let i = 0; i < 4; i++) b.ring(0.129, 0.0035, PUMP, [0, -0.262 + i * 0.022, 0], [90, 0, 0]);
      for (let i = 0; i < 28; i++) b.box(0.005, 0.09, 0.004, PUMP, [Math.sin(i * 90 / 7 * DEG) * 0.13, -0.23, Math.cos(i * 90 / 7 * DEG) * 0.13], [0, i * 90 / 7, 0]);
      b.cyl(0.132, 0.014, PUMP, [0, -0.28, 0], [90, 0, 0]).cyl(0.133, 0.05, PUMP, [0, -0.165, 0], [90, 0, 0]);
      b.cyl(0.126, 0.27, PUMP, [0, -0.01, 0], [90, 0, 0], { front: 0.13 }).cyl(0.12, 0.07, COLORS.steel, [0, 0.155, 0], [90, 0, 0]).cyl(0.108, 0.014, PUMP, [0, 0.196, 0], [90, 0, 0]);
      b.cyl(0.05, 0.006, COLORS.red, [0.082, 0.02, 0.096], [0, 40, 0]);
      // Griff und Kabelabgang
      b.tube([[-0.02, 0.2, -0.06], [-0.02, 0.26, -0.055], [-0.02, 0.285, -0.03], [-0.02, 0.285, 0.03], [-0.02, 0.26, 0.055], [-0.02, 0.2, 0.06]], 0.011, COLORS.black);
      // Druckabgang mit Kupplung nach oben
      b.tube([[-0.08, -0.03, 0.02], [-0.14, 0.02, 0.02], [-0.165, 0.09, 0.02]], 0.04, PUMP);
      coupling(b, 0.05, [-0.168, 0.15, 0.02], [-90, 0, 0]);
      // Kabelbund mit weißem Schutzschalter und rotem Stecker
      b.tube(coil(0.055, 0.17, 5, 0.05).map(([x, y, z]) => [x - 0.22, y + 0.02, z - 0.07]), 0.009, COLORS.black);
      b.tube([[0.05, 0.2, 0], [0.05, 0.27, 0.01], [-0.05, 0.3, 0.03], [-0.14, 0.27, 0.03], [-0.2, 0.2, -0.03]], 0.008, COLORS.black);
      b.box(0.068, 0.13, 0.05, COLORS.white, [-0.215, 0.05, 0.085]).box(0.046, 0.05, 0.006, COLORS.yellow, [-0.215, 0.05, 0.112]);
      b.cyl(0.02, 0.05, COLORS.white, [-0.215, 0.135, 0.085], [90, 0, 0]).cyl(0.032, 0.07, COLORS.red, [-0.215, -0.045, 0.085], [90, 0, 0]);
    },

    // Tauchpumpe TP4: schmale Edelstahlpumpe mit Sieb unten, Griff und Kupplung oben, daneben das Kabel
    'submersible-pump-small'(b) {
      b.cyl(0.08, 0.24, 0xa59c86, [0, 0, 0], [90, 0, 0]).cyl(0.084, 0.035, COLORS.steel, [0, -0.13, 0], [90, 0, 0]);
      b.cyl(0.076, 0.05, COLORS.black, [0, -0.168, 0], [90, 0, 0]).cyl(0.08, 0.022, COLORS.steel, [0, -0.19, 0], [90, 0, 0]).cyl(0.084, 0.016, COLORS.steel, [0, 0.125, 0], [90, 0, 0]);
      for (let i = 0; i < 16; i++) b.cyl(0.005, 0.004, PUMP, [Math.sin(i * 22.5 * DEG) * 0.077, -0.162, Math.cos(i * 22.5 * DEG) * 0.077], [0, i * 22.5, 0], { seg: 8 });
      coupling(b, 0.036, [-0.035, 0.175, 0.01], [-90, 0, 0]);
      b.tube([[0.03, 0.13, 0.035], [0.03, 0.19, 0.03], [0.03, 0.2, 0], [0.03, 0.19, -0.03], [0.03, 0.13, -0.035]], 0.008, COLORS.steel);
      b.box(0.05, 0.035, 0.004, COLORS.white, [0.01, 0.02, 0.079]);
      // Kabelbund mit Personenschutzschalter
      b.tube(coil(0.035, 0.15, 5, 0.09).map(([x, y, z]) => [x + 0.122, y, z]), 0.008, COLORS.black);
      b.cyl(0.024, 0.09, COLORS.grey, [0.115, -0.05, 0.068], [80, 0, 0]).cyl(0.012, 0.03, COLORS.yellow, [0.115, -0.105, 0.077], [80, 0, 0]);
    },

    // Wassersauger: Edelstahlbehälter, blaues Mittelteil, schwarzer Kopf, Fahrgestell mit Schiebegriff und Kabel.
    // Im Fach zeigt der Griff nach vorn, im Vorschaubild die Seite mit Schalter und Saugstutzen.
    'wet-vacuum'(b, preview = false) {
      const v = b.empty();
      v.cyl(0.185, 0.3, COLORS.steel, [0, -0.25, 0], [90, 0, 0], { seg: 36 });
      for (const y of [-0.375, -0.17, -0.15, -0.125]) v.ring(0.187, 0.005, COLORS.grey, [0, y, 0], [90, 0, 0]);
      // Rot-weißer Warnstreifen
      for (let i = 0; i < 16; i++) v.box(0.076, 0.055, 0.006, i % 2 ? COLORS.red : COLORS.white, [Math.sin(i * 22.5 * DEG) * 0.185, -0.28, Math.cos(i * 22.5 * DEG) * 0.185], [0, i * 22.5, 0]);
      v.cyl(0.192, 0.24, BLUE, [0, 0.01, 0], [-90, 0, 0], { front: 0.205, seg: 36 });
      v.cyl(0.207, 0.16, COLORS.black, [0, 0.21, 0], [-90, 0, 0], { front: 0.17, seg: 36 }).cyl(0.13, 0.03, 0x4a525c, [0, 0.295, 0], [90, 0, 0]);
      for (const x of [-0.198, 0.198]) v.box(0.03, 0.13, 0.07, COLORS.black, [x, 0.09, 0]);
      // Bedienseite: Schalterfeld, Steckverbindung und Saugstutzen
      v.box(0.19, 0.075, 0.02, BLUE, [0, 0.245, -0.175], [15, 0, 0]).cyl(0.024, 0.03, COLORS.black, [-0.03, 0.24, -0.192], [15, 0, 0]).box(0.012, 0.045, 0.012, BLUE, [-0.03, 0.24, -0.21], [15, 0, 30]);
      v.box(0.11, 0.17, 0.04, COLORS.black, [0, 0.09, -0.195]).cyl(0.04, 0.05, COLORS.black, [0, 0.05, -0.22]).cyl(0.026, 0.006, 0x14181d, [0, 0.05, -0.247]);
      // Rückseite: Ablauf der Pumpe mit Kupplung
      coupling(v, 0.045, [0.03, -0.085, 0.215]);
      v.box(0.09, 0.06, 0.004, COLORS.white, [-0.07, 0.235, 0.188], [-13, 0, 0]);
      // Fahrgestell: Schiebegriff, Räder und Querrohr
      v.tube([[-0.2, -0.36, 0.17], [-0.225, -0.05, 0.215], [-0.24, 0.2, 0.235], [-0.225, 0.36, 0.235], [-0.16, 0.405, 0.235], [0, 0.41, 0.235], [0.16, 0.405, 0.235], [0.225, 0.36, 0.235], [0.24, 0.2, 0.235], [0.225, -0.05, 0.215], [0.2, -0.36, 0.17]], 0.015, COLORS.black);
      v.cyl(0.011, 0.46, COLORS.black, [0, -0.36, 0.17], [0, 90, 0]);
      for (const side of [-1, 1]) {
        v.cyl(0.075, 0.035, 0x3a3f45, [side * 0.235, -0.36, 0.17], [0, 90, 0]).cyl(0.035, 0.04, COLORS.grey, [side * 0.235, -0.36, 0.17], [0, 90, 0]);
        v.tube([[side * 0.2, -0.36, 0.17], [side * 0.195, -0.37, 0], [side * 0.12, -0.375, -0.17]], 0.01, COLORS.black);
        v.cyl(0.032, 0.022, COLORS.grey, [side * 0.12, -0.403, -0.17], [0, 90, 0]).box(0.035, 0.03, 0.03, COLORS.steel, [side * 0.12, -0.37, -0.17]);
      }
      // Kabel um den Griff gewickelt, Stecker hängt vorn
      for (let i = 0; i < 5; i++) v.tube([[-0.245, 0.17 - i * 0.022, 0.2], [-0.2, 0.15 - i * 0.026, 0.262], [0, 0.135 - i * 0.027, 0.275], [0.2, 0.15 - i * 0.024, 0.262], [0.245, 0.175 - i * 0.022, 0.2], [0, 0.165 - i * 0.022, 0.222]], 0.006, COLORS.black, true);
      v.cyl(0.02, 0.13, COLORS.black, [0.02, 0.26, 0.275], [72, 0, 0]).box(0.026, 0.05, 0.012, COLORS.grey, [0.02, 0.27, 0.294], [-15, 0, 0]);
      b.merge(v, [0, 0, 0], [0, preview ? 200 : 0, 0]);
    },

    // Vier Wasserabzieher: zwei mit der Lippe nach oben, zwei mit der Lippe nach unten; im Vorschaubild ein einzelner
    squeegees(b, preview = false) {
      if (preview) { squeegee(b, 0.05); return; }
      for (const [x, y, z, turn] of [[-0.055, 0.02, 0, 0], [-0.02, 0, 0.045, 0], [0.05, 0.05, 0, 180], [0.085, 0.03, 0.045, 180]]) {
        const part = b.empty();
        squeegee(part);
        b.merge(part, [x, y, z], [0, 0, turn]);
      }
    },

    // Metallkiste mit rundem Ausschnitt, darin der gerippte Saugschlauch; im Vorschaubild liegen Saugrohre und Bodensaugdüse davor
    'vacuum-kit'(b, preview = false) {
      // Vorderwand aus Eckstücken um die runde Öffnung
      const { T } = b;
      const shape = new T.Shape();
      [[-0.15, -0.18], [0.15, -0.18], [0.21, -0.12], [0.21, 0.17], [-0.21, 0.17], [-0.21, -0.12]].forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
      const hole = new T.Path();
      hole.absarc(0, 0, 0.12, 0, Math.PI * 2, true);
      shape.holes.push(hole);
      b.add(new T.ExtrudeGeometry(shape, { depth: 0.006, bevelEnabled: false, curveSegments: 20 }), ZINC, [0, 0, 0.095]);
      b.box(0.42, 0.29, 0.006, ZINC, [0, 0.025, -0.098]).box(0.3, 0.006, 0.2, ZINC, [0, -0.177, 0]);
      for (const side of [-1, 1]) b.box(0.006, 0.29, 0.2, ZINC, [side * 0.207, 0.025, 0]).box(0.085, 0.006, 0.2, ZINC, [side * 0.18, -0.15, 0], [0, 0, side * 45]);
      // Deckel mit Tragegriff
      b.box(0.42, 0.006, 0.2, ZINC, [0, 0.17, 0]).box(0.36, 0.03, 0.14, ZINC, [0, 0.186, 0]);
      b.tube([[-0.055, 0.2, 0], [-0.055, 0.215, 0.03], [0, 0.216, 0.035], [0.055, 0.215, 0.03], [0.055, 0.2, 0]], 0.005, COLORS.steel).cyl(0.01, 0.08, COLORS.black, [0, 0.217, 0.035], [0, 90, 0]);
      // Saugschlauch: Bögen aus dicht gesetzten Ringen
      b.cyl(0.115, 0.004, 0x23282e, [0, 0, -0.05]);
      const loop = [];
      for (let i = 0; i < 12; i++) loop.push([Math.cos(i * 30 * DEG) * 0.092, Math.sin(i * 30 * DEG) * 0.092, 0.045]);
      ribbedHose(b, loop, 0.02, true);
      ribbedHose(b, [[-0.06, -0.075, 0.06], [-0.062, -0.02, 0.08], [-0.03, 0.03, 0.085], [0.02, 0.045, 0.085], [0.055, 0.02, 0.08], [0.06, -0.05, 0.05]], 0.02);
      b.cyl(0.016, 0.14, COLORS.steel, [0.0, -0.03, 0.02], [0, 90, 35]);
      if (!preview) return;
      for (const z of [0.19, 0.24]) b.cyl(0.017, 0.46, COLORS.steel, [-0.03, -0.163, z], [0, 90, 0]).cyl(0.02, 0.05, COLORS.grey, [0.19, -0.163, z], [0, 90, 0]);
      b.box(0.34, 0.035, 0.07, COLORS.black, [0.02, -0.162, 0.34]).box(0.34, 0.008, 0.012, COLORS.grey, [0.02, -0.176, 0.38]);
      b.tube([[0.02, -0.15, 0.34], [0.02, -0.12, 0.32], [0.02, -0.1, 0.27]], 0.019, COLORS.black);
    },

    // Vier Beutel mit Mehrzweckleinen, zwei vorn und zwei dahinter; im Vorschaubild einer
    'rope-bags'(b, preview = false) {
      if (preview) { ropeBag(b, [0, 0, 0]); return; }
      for (const x of [-0.088, 0.088]) for (const z of [-0.07, 0.07]) ropeBag(b, [x, 0, z]);
    },

    // Ein einzelner Beutel mit Mehrzweckleine
    'utility-rope': (b) => ropeBag(b, [0, 0, 0]),

    // Zwei zusammengelegte Wathosen; im Vorschaubild eine ganze
    waders(b, preview = false) {
      if (preview) standingWaders(b);
      else for (const x of [-0.145, 0.145]) foldedWaders(b, x);
    }
  });
})();
