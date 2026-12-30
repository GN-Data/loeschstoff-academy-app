/**
 * Geräte und Bauform für das Heck des Mehrzweckfahrzeugs 11/1 für die 3D-Ansicht der Fahrzeugkunde.
 * Aufbau und Regeln: siehe Kopf von js/vehicle-models-rc4.js.
 */
(function() {
  const { COLORS, DEG, plate, chequer, cloth, rounded, loft, lettering, extinguisher, sticker, cone } = window.Vehicle3D.kit;
  const NAVY = 0x26324a;
  const DARK = 0x2b323b;
  const PLASTIC = 0xdfe8ee; // durchsichtige Beutel
  const BAG = 0xc4202c; // Rot der Notfalltaschen
  const BAG_DARK = 0x9c1822;
  const NEON = 0xe2ec2f;
  const AMBER = 0xffa51e;
  const RIM = 0xe2491b; // Rahmen der Warnblitzleuchte
  const RED = 0xd8281f;
  const ORANGE = 0xf0602a; // Gurte
  const TAG = 0xffc91c;
  const WOOL = 0x8b8279;
  const BLUE = 0x1f7fd8;
  const TUBE = 0xd3dbe2;

  // ---------- Einbauten ----------

  // Blech mit Riffelstrichen auf der Vorderseite, Mitte p, Größe w × h
  function sheet(b, w, h, p, r = [0, 0, 0], step = 0.065) {
    const part = b.empty();
    part.box(w, h, 0.012, COLORS.steel, [0, 0, 0]);
    chequer(part, w, h, (s, t) => [s - w / 2, t - h / 2, 0.0075], step);
    b.merge(part, p, r);
  }

  // Bügelgriff aus rotem Rundstahl
  function grip(b, p, r) {
    b.merge(b.empty().tube([[-0.08, 0, 0], [-0.08, 0.025, 0.004], [0.08, 0.025, 0.004], [0.08, 0, 0]], 0.006, COLORS.red), p, r);
  }

  // ---------- Geräte ----------

  // Beutel mit dunkler Kleidung, obenauf ein weißes Blatt mit der Größe
  function clothesBag(b, [x, y, z], size, turn = 0) {
    const part = b.empty();
    cloth(part, [0.25, 0.066, 0.34], NAVY, [0, 0, 0]);
    plate(part, [[-0.085, -0.06], [0.085, -0.07], [0.09, 0.07], [-0.08, 0.075]], 0.003, COLORS.white, [0, 0.042, 0.03], [-90, 0, 0]);
    part.decal(0.05, 0.06, (g, w, h) => {
      g.fillStyle = '#1B2430';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = `700 ${h * 0.8}px sans-serif`;
      g.fillText(size, w / 2, h / 2, w);
    }, [0, 0.046, 0.03], [-90, 0, 0]);
    // Falten der Folie
    for (const [q, w] of [[-0.09, 0.05], [0.02, -0.04], [0.1, 0.03]]) part.line([q, 0.036, -0.14], [q + w, 0.036, -0.05], PLASTIC).line([q, 0.031, 0.12], [q + w, 0.02, 0.165], PLASTIC);
    cloth(part, [0.17, 0.03, 0.05], PLASTIC, [0, 0.012, -0.175]);
    b.merge(part, [x, y, z], [0, turn, 0]);
  }

  // Warnblitzleuchte, stehend: gelbe Riffelscheibe im roten Rahmen mit Drahtbügel, darunter das rot-schwarze Gehäuse;
  // legs klappt die beiden Standfüße aus
  function standingLight(b, legs) {
    // Gehäuse: roter Deckel mit schräger Fuge, darunter der schwarze Akkukasten
    const seam = [[-0.075, -0.136], [0.034, -0.106], [0.089, -0.099]];
    const top = [[0.088, -0.083], [0.079, -0.059], [0.062, -0.042], [0.036, -0.033], [-0.029, -0.035], [-0.06, -0.046], [-0.072, -0.06]];
    plate(b, rounded([[-0.072, -0.158], [0.086, -0.158], [0.086, -0.098], [0.034, -0.104], [-0.072, -0.134]], 0.006), 0.074, COLORS.black);
    plate(b, [...seam, ...top], 0.074, RED);
    plate(b, [[-0.066, -0.128], [0.03, -0.101], [0.03, -0.043], [-0.026, -0.043], [-0.054, -0.052], [-0.066, -0.066]], 0.08, RED);
    plate(b, [...seam, [0.09, -0.093], [0.034, -0.1], [-0.076, -0.13]], 0.084, RED);
    plate(b, [[-0.074, -0.158], [0.088, -0.158], [0.088, -0.153], [-0.074, -0.153]], 0.08, COLORS.black);
    // Schalter, Griffmulde und Taster
    b.box(0.02, 0.007, 0.03, COLORS.black, [0.071, -0.047, 0], [0, 0, -45]).box(0.024, 0.006, 0.034, COLORS.black, [-0.049, -0.041, 0], [0, 0, 20]);
    // Rahmen mit Hals und Gelenk
    b.cyl(0.088, 0.034, RIM, [0, 0.05, 0], undefined, { seg: 48 });
    b.box(0.056, 0.016, 0.05, RIM, [0.002, -0.032, 0]).box(0.028, 0.016, 0.022, AMBER, [0, 0.144, 0]);
    for (const x of [-0.007, 0, 0.007]) b.box(0.003, 0.017, 0.024, RIM, [x, 0.144, 0]);
    b.tube(rounded([[-0.013, 0.146], [-0.044, 0.163], [-0.042, 0.178], [0.042, 0.178], [0.044, 0.163], [0.013, 0.146]], 0.004).map(([x, y]) => [x, y, 0]), 0.003, COLORS.steel, true);
    // Scheibe auf beiden Seiten gewölbt
    const [radius, bulge] = [0.087, 0.031]; // der Rand steckt im Rahmen
    b.add(new b.T.SphereGeometry(radius, 40, 20).scale(1, 1, bulge / radius), AMBER, [0, 0.05, 0], undefined, false);
    const face = (r) => bulge * Math.sqrt(1 - (r / radius) ** 2);
    for (const s of [-1, 1]) {
      // Riffel, abwechselnd dunkel und hell
      for (let i = 0; i < 8; i++) b.ring(0.021 + i * 0.007, 0.001, i % 2 ? 0xffe08a : 0xc9720a, [0, 0.05, s * face(0.021 + i * 0.007)]);
      b.ring(0.077, 0.002, 0xffc33d, [0, 0.05, s * 0.018]).ring(0.086, 0.002, RIM, [0, 0.05, s * 0.017]);
      // Leuchtmittel hinter der Mitte
      b.add(new b.T.BoxGeometry(0.024, 0.024, 0.003), 0xe88a12, [0, 0.05, s * (face(0) - 0.001)], undefined, false).cyl(0.008, 0.003, 0xb85a08, [0, 0.05, s * face(0)], undefined, { seg: 20 }).cyl(0.004, 0.004, 0xfff0b8, [0, 0.05, s * (face(0) + 0.001)]);
      for (const angle of [90, 217, 323]) b.cyl(0.004, 0.004, COLORS.steel, [0.082 * Math.cos(angle * DEG), 0.05 + 0.082 * Math.sin(angle * DEG), s * 0.019]);
      b.cyl(0.005, 0.006, COLORS.black, [0.016, -0.052, s * 0.041]).cyl(0.002, 0.002, COLORS.steel, [0.016, -0.052, s * 0.045]);
      b.decal(0.08, 0.012, lettering('FEUERWEHR', '#1B2430', '700'), [-0.019, -0.083, s * 0.041], [0, s > 0 ? 0 : 180, 0]);
    }
    if (!legs) return;
    for (const s of [-1, 1]) {
      const leg = b.empty();
      leg.box(0.074, 0.011, 0.016, COLORS.black, [0.037, -0.012, 0], [0, 0, -16]).cyl(0.011, 0.016, COLORS.black, [0.074, -0.026, 0], [90, 0, 0]).cyl(0.013, 0.008, COLORS.black, [0, -0.002, 0], [90, 0, 0]);
      b.merge(leg, [0.007 + s * 0.05, -0.16, 0], [0, s > 0 ? -30 : 210, 0]);
    }
  }

  // Warnblitzleuchte liegend, Scheibe nach vorn (+z) und hochkant in der Ladehalterung
  function flashLight(b, x) {
    const light = b.empty();
    standingLight(light, false);
    b.merge(light, [x, 0, 0], [90, 90, 0]);
  }

  // Anhänger mit Kennung, leer
  function tag(b, p, r) {
    b.box(0.036, 0.062, 0.003, TAG, p, r);
  }

  // Flacher schwarzer Gurt durch die Punkte [x, y], 3,4 cm breit entlang z
  function strap(b, points) {
    const curve = new b.T.CatmullRomCurve3(points.map(([x, y]) => new b.T.Vector3(x, y, 0)));
    const steps = curve.getPoints(points.length * 3);
    for (let i = 1; i < steps.length; i++) {
      const [p, q] = [steps[i - 1], steps[i]];
      b.box(p.distanceTo(q) + 0.002, 0.004, 0.034, COLORS.black, [(p.x + q.x) / 2, (p.y + q.y) / 2, 0], [0, 0, Math.atan2(q.y - p.y, q.x - p.x) / DEG]);
    }
  }

  // Flaches Band der Breite w und Dicke t durch mehrere Punkte; side ist die Richtung, in der es breit ist
  function band(b, points, w, t, color, side = [1, 0, 0]) {
    const curve = new b.T.CatmullRomCurve3(points.map((q) => new b.T.Vector3(...q)), false, 'catmullrom', 0.4);
    const steps = points.length * 4;
    loft(b, Array.from({ length: steps + 1 }, (_, i) => {
      const along = curve.getTangentAt(i / steps);
      const across = new b.T.Vector3(...side).addScaledVector(along, -along.dot(new b.T.Vector3(...side))).normalize();
      const up = along.clone().cross(across);
      return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => curve.getPointAt(i / steps).addScaledVector(across, p * w / 2).addScaledVector(up, q * t / 2).toArray());
    }), color);
  }

  // Atemschutzmaske: große gewölbte Scheibe, schwarzer Gummirahmen mit Kopfbändern, rote Abdeckung vor dem Anschluss
  function mask(b) {
    const bulge = (x) => 0.062 * (1 - (x / 0.105) ** 2);
    const top = (x) => 0.088 - 0.012 * (x / 0.09) ** 2 - 0.02 * Math.abs(x / 0.09) ** 9;
    const bottom = (x) => -0.05 - 0.026 * Math.sin(Math.min(Math.abs(x) / 0.075, 1) * Math.PI) + 0.02 * Math.abs(x / 0.09) ** 4;
    // Fläche auf der Wölbung der Scheibe, begrenzt durch zwei Linien
    const patch = (from, to, high, low, color, lift) => {
      const [n, positions, index] = [18, [], []];
      for (let i = 0; i <= n; i++) {
        const x = from + (to - from) * i / n;
        positions.push(x, low(x), bulge(x) + lift, x, high(x), bulge(x) + lift);
        if (i < n) index.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
      }
      const geometry = new b.T.BufferGeometry();
      geometry.setAttribute('position', new b.T.Float32BufferAttribute(positions, 3));
      geometry.setIndex(index);
      geometry.computeVertexNormals();
      b.add(geometry, color, undefined, undefined, false);
    };
    // Dichtrahmen aus Gummi, nach hinten schmaler
    const xs = Array.from({ length: 13 }, (_, i) => -0.09 + i * 0.015);
    const outline = [...xs.map((x) => [x, top(x)]), ...[...xs].reverse().map((x) => [x, bottom(x)])];
    loft(b, [[1, 0], [1.02, -0.03], [0.86, -0.075]].map(([k, z]) => outline.map(([x, y]) => [x * k, y * k, z + (z ? 0 : bulge(x) - 0.003)])), COLORS.black);
    b.tube(outline.filter((_, i) => i % 2 === 0).map(([x, y]) => [x, y, bulge(x)]), 0.008, COLORS.black, true);
    // Scheibe, dahinter Innenmaske mit Ventil und Bänder, davor der Glanz
    patch(-0.088, 0.088, top, bottom, 0xc4d8e2, 0.001);
    for (const s of [-1, 1]) patch(s * 0.062 - 0.011, s * 0.062 + 0.011, top, bottom, 0x8fa3af, 0.002);
    patch(-0.05, 0.05, (x) => 0.042 - 0.075 * Math.abs(x / 0.05) ** 1.4, bottom, DARK, 0.003);
    for (const s of [-1, 1]) b.cyl(0.012, 0.003, COLORS.black, [s * 0.027, -0.024, bulge(0.027) + 0.004], [0, s * 28, 0], { seg: 18 }).ring(0.009, 0.0015, COLORS.grey, [s * 0.027, -0.024, bulge(0.027) + 0.006], [0, s * 28, 0]);
    for (const [x, w] of [[-0.055, 0.006], [-0.04, 0.003], [0.058, 0.004]]) patch(x - w, x + w, (q) => top(q) - 0.012, (q) => bottom(q) + 0.016, COLORS.white, 0.007);
    // Anschluss mit roter Abdeckung und Schlitzen
    b.cyl(0.038, 0.07, COLORS.black, [0, -0.085, 0.035], [18, 0, 0], { seg: 24 }).box(0.034, 0.026, 0.03, COLORS.black, [0, -0.052, 0.068], [18, 0, 0]);
    const cover = b.empty();
    plate(cover, [[-0.022, 0.04], [0.022, 0.04], [0.034, 0], [0.052, -0.036], [0.03, -0.044], [-0.03, -0.044], [-0.052, -0.036], [-0.034, 0]], 0.022, COLORS.red, [0, 0, 0]);
    for (const [x, y, h] of [[-0.036, -0.022, 0.022], [-0.024, -0.006, 0.05], [-0.012, 0, 0.06], [0, 0, 0.06], [0.012, 0, 0.06], [0.024, -0.006, 0.05], [0.036, -0.022, 0.022]]) cover.box(0.005, h, 0.002, 0x7a1510, [x, y, 0.0115], [0, 0, x * 400]);
    b.merge(cover, [0, -0.098, 0.08], [18, 0, 0]);
    // Stirnlappen, Kopfbänder mit Schnallen und Nackenplatte
    plate(b, [[-0.045, 0], [0.045, 0], [0.036, 0.034], [0.018, 0.042], [-0.018, 0.042], [-0.036, 0.034]], 0.008, COLORS.black, [0, 0.082, 0.028], [-38, 0, 0]);
    b.ring(0.014, 0.002, COLORS.grey, [0, 0.096, 0.024], [-38, 0, 0]);
    band(b, [[0, 0.112, 0.008], [0, 0.112, -0.05], [0, 0.06, -0.11]], 0.024, 0.004, COLORS.black);
    for (const s of [-1, 1]) {
      band(b, [[s * 0.088, 0.06, -0.02], [s * 0.088, 0.062, -0.07], [s * 0.03, 0.045, -0.115]], 0.018, 0.004, COLORS.black, [0, 1, 0]);
      band(b, [[s * 0.076, -0.042, -0.02], [s * 0.084, -0.03, -0.07], [s * 0.03, 0.01, -0.115]], 0.018, 0.004, COLORS.black, [0, 1, 0]);
      b.box(0.006, 0.026, 0.02, COLORS.steel, [s * 0.092, 0.06, -0.03]).box(0.006, 0.026, 0.02, COLORS.steel, [s * 0.082, -0.04, -0.03]);
    }
    b.box(0.08, 0.07, 0.006, COLORS.black, [0, 0.03, -0.116]);
  }

  // Atemschutzmaske liegt halb aufgerichtet auf ihrem Klarsichtbeutel; x und turn legen Platz und Drehung fest
  function maskBag(b, x, turn) {
    const part = b.empty();
    mask(part);
    b.merge(part, [x, 0.02, 0], [-52, turn, 0]);
    const bag = b.empty();
    cloth(bag, [0.2, 0.03, 0.2], PLASTIC, [0, -0.055, -0.01]);
    cloth(bag, [0.08, 0.045, 0.07], PLASTIC, [-0.07, -0.035, -0.095], { r: [0, 30, 16] });
    for (const [q, w] of [[-0.08, 0.03], [-0.02, 0.04], [0.06, -0.02]]) bag.line([q, -0.038, 0.05], [q + w, -0.039, 0.085], COLORS.grey);
    b.merge(bag, [x, 0, 0], [0, turn, 0]);
  }

  // Feuerwehrleine im Leinenbeutel, liegt entlang z: Leuchtstreifen, oben Karabinerhaken mit weiß-roter Leine; turn dreht den Haken zur Seite
  function ropeBag(b, x, y, { length = 0.32, turn = 0 } = {}) {
    const part = b.empty();
    const [r, end] = [0.072, length / 2];
    part.cyl(r, length - 0.03, NAVY, [0, 0, 0], undefined, { seg: 28 });
    for (const s of [-1, 1]) part.cyl(r - 0.012, 0.016, NAVY, [0, 0, s * (end - 0.007)], s < 0 ? [0, 180, 0] : undefined, { seg: 28 }).ring(r - 0.009, 0.01, NAVY, [0, 0, s * (end - 0.015)]);
    for (const z of [end - 0.055, 0.045 - end]) part.cyl(r + 0.0015, 0.042, NEON, [0, 0, z], undefined, { seg: 28 }).cyl(r + 0.0025, 0.014, COLORS.foil, [0, 0, z], undefined, { seg: 28 });
    // Schwarze Schlaufe um den Beutel, darin der Karabinerhaken aus Stahl
    const at = end - 0.12;
    part.ring(r + 0.002, 0.003, COLORS.black, [0, 0, at - 0.012]).ring(r + 0.002, 0.003, COLORS.black, [0, 0, at]).box(0.026, 0.004, 0.024, COLORS.black, [0, r + 0.018, at - 0.006]);
    for (const s of [-1, 1]) part.box(0.004, 0.02, 0.024, COLORS.black, [s * 0.012, r + 0.008, at - 0.006]);
    part.tube([[0.004, r + 0.01, at + 0.045], [0.024, r + 0.012, at + 0.01], [0.026, r + 0.012, at - 0.035], [0.006, r + 0.012, at - 0.056], [-0.016, r + 0.012, at - 0.04], [-0.017, r + 0.012, at - 0.016]], 0.0065, COLORS.steel);
    part.tube([[-0.017, r + 0.012, at - 0.018], [-0.002, r + 0.011, at + 0.042]], 0.004, COLORS.alu).ring(0.014, 0.005, COLORS.steel, [0, r + 0.011, at + 0.056], [90, 0, 0]);
    // Weiße Leine mit roten Kennfäden, über die Stirnseite in den Beutel
    const rope = [[0, r + 0.004, at + 0.05], [0.002, r + 0.02, at + 0.066], [0.006, r + 0.014, end - 0.03], [0.008, r + 0.002, end + 0.008], [0.008, r - 0.035, end + 0.014], [0.006, 0.012, end + 0.002]];
    part.tube(rope, 0.0085, COLORS.white);
    const path = new b.T.CatmullRomCurve3(rope.map((q) => new b.T.Vector3(...q)));
    for (let i = 2; i < 11; i++) {
      const p = path.getPointAt(i / 11);
      const lean = path.getTangentAt(i / 11);
      const fleck = (x, t) => [p.x + x, p.y + 0.0093 * lean.z + t * lean.y, p.z - 0.0093 * lean.y + t * lean.z];
      for (const q of [0, 0.0012]) part.line(fleck(i % 2 ? 0.001 + q : -0.001 - q, -0.004), fleck(i % 2 ? 0.004 + q : -0.004 - q, 0.004), COLORS.red);
    }
    // Gelbe Steckschnallen mit Gurt an beiden Seiten, Druckknöpfe vorne
    for (const s of [-1, 1]) {
      part.box(0.005, 0.018, 0.12, DARK, [s * (r + 0.004), 0, end - 0.075]).box(0.012, 0.026, 0.038, NEON, [s * (r + 0.007), 0, end - 0.085]).box(0.014, 0.014, 0.012, COLORS.black, [s * (r + 0.007), 0, end - 0.085]);
      part.cyl(0.007, 0.004, COLORS.black, [s * 0.036, 0.018, end + 0.002], undefined, { seg: 12 });
    }
    b.merge(part, [x, y, 0], [0, 0, turn]);
  }

  // Rolle rot-weißes Absperrband, Achse entlang y
  function tapeRoll(b, x, y, z) {
    const { T } = b;
    b.cyl(0.075, 0.07, COLORS.white, [x, y, z], [90, 0, 0], { seg: 32 }).cyl(0.03, 0.073, COLORS.black, [x, y, z], [90, 0, 0]);
    for (let i = 0; i < 4; i++) b.add(new T.CylinderGeometry(0.0756, 0.0756, 0.071, 10, 1, true, i * 90 * DEG, 45 * DEG), COLORS.red, [x, y, z], undefined, false);
  }

  // Blaue Haltescheibe des Abrollers mit vier Flügeln
  function tapeHolder(b, x, y, z, turn) {
    const part = b.empty();
    part.ring(0.028, 0.008, BLUE, [0, 0, 0]);
    for (const a of [0, 180]) {
      const wing = b.empty();
      wing.tube([[0.024, 0.014, 0], [0.09, 0.055, 0], [0.105, 0.03, 0], [0.105, -0.03, 0], [0.09, -0.055, 0], [0.024, -0.014, 0]], 0.0075, BLUE);
      part.merge(wing, [0, 0, 0], [0, 0, a]);
    }
    b.merge(part, [x, y, z], [-90, turn, 0]);
  }

  // Karton mit Einmalhandschuhen, liegt entlang z, Mitte in Höhe y; open zeigt den Handschuh in der Öffnung
  function gloveCarton(b, y = 0, open = true) {
    b.box(0.12, 0.07, 0.24, COLORS.white, [0, y, 0]).box(0.121, 0.012, 0.1, 0x2b4aa8, [0, y - 0.015, 0.04]).box(0.08, 0.012, 0.003, 0x2b4aa8, [0, y + 0.01, 0.121]);
    if (!open) return;
    b.box(0.05, 0.003, 0.11, 0x2b4aa8, [0, y + 0.036, -0.03]);
    cloth(b, [0.045, 0.03, 0.07], 0x5a72d8, [0, y + 0.045, -0.03]);
  }

  // Wolldecke mit hellen Streifen, einmal umgeschlagen
  function woolBlanket(b, x, y) {
    for (const q of [-0.019, 0.017]) {
      const size = [0.47, 0.044, 0.3];
      cloth(b, size, WOOL, [x, y + q, 0]);
      for (const [from, to] of [[-0.62, -0.52], [0.1, 0.16], [0.56, 0.66]]) cloth(b, size, COLORS.foil, [x, y + q, 0], { from, to });
    }
  }

  // Schlüssel für Überflurhydranten: links Ring mit Sechskant, dann Dreikant, Hakenbogen für die Kupplungen und Hebel mit Dreikantrohr
  function hydrantKey(b, color) {
    const { T } = b;
    // Umriss in Millimetern mit Löchern, mittig um z = 0
    const part = (points, holes, depth) => {
      const path = (list) => list.map(([x, y]) => new T.Vector2(x / 1000, y / 1000));
      const shape = new T.Shape(path(points));
      holes.forEach((hole) => shape.holes.push(new T.Path(path(hole))));
      b.add(new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false }).translate(0, 0, -depth / 2), color);
    };
    const circle = (radius, count, start = 0) => Array.from({ length: count }, (_, i) => [-210 + Math.cos(start + i / count * Math.PI * 2) * radius, -5 + Math.sin(start + i / count * Math.PI * 2) * radius]);
    part(circle(40, 32), [circle(29, 6, 0.2)], 0.026);
    part([[-178, 20], [-135, 20], [-118, 18], [-109, 9], [-102, 9], [-91, 16], [-78, 21], [-59, 22], [-40, 20], [-26, 13], [-18, 11], [52, 13], [207, 19], [239, 19], [249, 12], [250, 3], [245, -5], [228, -7],
      [-11, -14], [-25, -26], [-29, -19], [-40, -9], [-56, -6], [-72, -9], [-86, -19], [-94, -30], [-98, -39], [-94, -42], [-95, -46], [-103, -46], [-112, -38], [-110, -30], [-118, -23], [-135, -26], [-178, -26]],
    [[[-143, 12], [-143, -18], [-117, -2]]], 0.016);
    // Vertiefung im Hebel und Rohr quer dazu, innen dreikantig
    for (const s of [-1, 1]) {
      b.line([0.1, 0.009, s * 0.0085], [0.235, 0.013, s * 0.0085], COLORS.grey).line([0.1, -0.005, s * 0.0085], [0.235, -0.001, s * 0.0085], COLORS.grey);
      b.cyl(0.0085, 0.002, COLORS.black, [0.063, 0.003, s * 0.0355], [0, 0, 30], { seg: 3 });
    }
    b.cyl(0.013, 0.07, COLORS.grey, [0.063, 0.003, 0], undefined, { seg: 18 });
  }

  Object.assign(window.Vehicle3D.kit, { band, ropeBag, standingLight, flashLight, mask, woolBlanket }); // auch für js/vehicle-models-kabine.js, js/vehicle-models-hab.js und js/vehicle-models-lf-kabine.js

  window.Vehicle3D.addModels({
    // Ausbau im Heck: Ablage aus Riffelblech, darauf das Gestell aus Aluprofilen, unten Boden mit Seitenkästen und fest verbaute Halter.
    // Ursprung auf dem Ladeboden in der Mitte, vorn sind die Hecktüren
    'bay-mzf-rear'(b) {
      const front = 0.57;
      // Verkleidung der Wände, der Trennwand und des Bodens
      for (const s of [-1, 1]) sheet(b, 1.16, 0.7, [s * 0.86, 0.37, 0], [0, -s * 90, 0], 0.075);
      sheet(b, 1.7, 0.7, [0, 0.37, -0.59], undefined, 0.085);
      b.box(1.7, 0.02, 1.2, COLORS.steel, [0, 0.01, 0]).box(1.56, 0.016, 0.07, DARK, [0, 0.012, 0.575]);
      // Ablage mit Vorderkante
      const shelf = b.empty();
      shelf.box(1.72, 0.012, 1.16, COLORS.steel, [0, 0.774, 0]);
      chequer(shelf, 1.7, 1.14, (s, t) => [s - 0.85, 0.7815, t - 0.57], 0.08);
      sheet(shelf, 1.6, 0.055, [0, 0.752, 0.58], undefined, 0.05);
      b.merge(shelf);
      // Gestell für die Kisten
      for (const x of [-0.64, 0.64]) {
        for (const z of [front - 0.04, -0.42]) b.box(0.04, 0.72, 0.04, COLORS.alu, [x, 1.14, z]);
        for (const y of [0.8, 1.15]) b.box(0.036, 0.036, 0.92, COLORS.alu, [x, y, 0.055]);
        b.line([x, 0.79, front - 0.019], [x, 1.49, front - 0.019], COLORS.aluDark);
      }
      for (const [y, z] of [[0.8, front - 0.04], [1.15, front - 0.04], [1.15, -0.42], [0.8, -0.08]]) b.box(1.24, 0.036, 0.036, COLORS.alu, [0, y, z]).line([-0.62, y, z + 0.019], [0.62, y, z + 0.019], COLORS.aluDark);
      // Halter des Defibrillators
      b.box(0.29, 0.01, 0.26, COLORS.steel, [0.47, 0.788, 0.33]).box(0.29, 0.075, 0.008, COLORS.steel, [0.47, 0.82, 0.46]);
      for (const [x, h] of [[0.327, 0.13], [0.614, 0.1]]) b.box(0.008, h, 0.26, COLORS.steel, [x, 0.79 + h / 2, 0.33]);
      // Links auf der Ablage: Halter der Warndreiecke und Spannverschluss des Hydrantenschlüssels
      b.box(0.15, 0.075, 0.008, COLORS.steel, [-0.8, 0.82, 0.3]).box(0.008, 0.075, 0.5, COLORS.steel, [-0.732, 0.82, 0.05]);
      // Unten links: Boden mit Kante, Ladehalterungen der Warnblitzleuchten und Kasten mit Halter für die Leitkegel
      b.box(0.33, 0.05, 0.02, COLORS.steel, [-0.68, 0.045, 0.53]).box(0.3, 0.008, 0.55, DARK, [-0.69, 0.026, 0.24]);
      for (const x of [-0.755, -0.625]) b.box(0.09, 0.11, 0.05, COLORS.black, [x, 0.13, -0.02]);
      b.box(0.3, 0.2, 0.52, COLORS.steel, [-0.69, 0.12, -0.32]).box(0.012, 0.24, 1.1, COLORS.steel, [-0.525, 0.14, 0]);
      plate(b, [[-0.13, 0], [0.13, 0], [0.13, 0.16], [0.07, 0.16], [0.045, 0.1], [-0.045, 0.1], [-0.07, 0.16], [-0.13, 0.16]], 0.01, COLORS.steel, [-0.69, 0.22, -0.09]);
      // Unten rechts: Ablage, Ladegeräte der Handlampen, kleine graue Kiste und Wandhalter der Anhaltestäbe
      b.box(0.3, 0.09, 1.1, COLORS.steel, [0.7, 0.065, 0]);
      chequer(b, 0.28, 1.08, (s, t) => [0.56 + s, 0.111, t - 0.54], 0.07);
      for (const z of [0.4, 0.26]) b.box(0.13, 0.03, 0.12, COLORS.black, [0.68, 0.125, z]).box(0.05, 0.004, 0.03, COLORS.yellow, [0.655, 0.142, z + 0.045]);
      const crate = [[-0.13, 0, 0.012, 0.18], [0.13, 0, 0.012, 0.18], [0, -0.09, 0.26, 0.012], [0, 0.09, 0.26, 0.012]];
      for (const [x, z, w, d] of crate) b.box(w, 0.12, d, COLORS.crate, [0.69 + x, 0.17, -0.02 + z]).box(w + 0.014, 0.018, d + 0.014, COLORS.crate, [0.69 + x, 0.225, -0.02 + z]);
      for (const z of [0.38, 0.14]) b.box(0.012, 0.16, 0.1, COLORS.grey, [0.845, 0.52, z]).tube([[0.84, 0.44, z - 0.03], [0.79, 0.44, z - 0.03], [0.785, 0.44, z], [0.79, 0.44, z + 0.03], [0.84, 0.44, z + 0.03]], 0.005, COLORS.black);
    },

    // Herausnehmbare Wanne aus Riffelblech mit roten Griffen; Ursprung unten in der Mitte
    'tray-mzf'(b) {
      const [w, h, d] = [0.57, 0.24, 1.08];
      b.box(w, 0.012, d, COLORS.steel, [0, 0.036, 0]);
      for (const s of [-1, 1]) {
        sheet(b, d, h, [s * (w / 2 - 0.006), 0.03 + h / 2, 0], [0, s * 90, 0]);
        sheet(b, w, h, [0, 0.03 + h / 2, s * (d / 2 - 0.006)], [0, s > 0 ? 0 : 180, 0]);
        grip(b, [0, 0.03 + h - 0.012, s * (d / 2 + 0.004)]);
        for (const z of [-0.3, 0.3]) grip(b, [s * (w / 2 + 0.004), 0.03 + h - 0.012, z], [0, 90, 0]);
        b.box(0.05, 0.03, 0.04, COLORS.grey, [s * 0.22, 0.015, d / 2 - 0.02]);
      }
    },

    // Auszug: Boden mit Griff und dreieckigem Frontblech, Haltewand für Atemschutzgeräte und Feuerlöscher, hinten der Kasten der Leinen
    'slide-mzf'(b) {
      const d = 1.1;
      b.box(0.45, 0.04, d, COLORS.steel, [0, 0.03, 0]).box(0.02, 0.014, d, COLORS.grey, [-0.2, 0.007, 0]).box(0.02, 0.014, d, COLORS.grey, [0.2, 0.007, 0]);
      plate(b, [[-0.2, 0.05], [0.215, 0.05], [0.215, 0.2], [0.1, 0.5], [0.05, 0.5]], 0.008, COLORS.steel, [0, 0, d / 2 - 0.02]);
      for (const [x, y] of [[0.07, 0.46], [0.1, 0.34], [0.05, 0.2], [0.13, 0.09], [-0.1, 0.09]]) b.cyl(0.006, 0.006, COLORS.grey, [x, y, d / 2 - 0.013], undefined, { seg: 10 });
      // Schwarzer Griff
      b.box(0.27, 0.034, 0.02, COLORS.black, [0.01, 0.034, d / 2 + 0.008]).box(0.13, 0.016, 0.014, COLORS.black, [-0.04, 0.034, d / 2 + 0.036]);
      for (const x of [-0.1, 0.02]) b.box(0.014, 0.02, 0.03, COLORS.black, [x, 0.034, d / 2 + 0.025]);
      // Haltewand der Länge nach
      plate(b, [[-0.52, 0.05], [0.17, 0.05], [0.17, 0.42], [0.1, 0.52], [-0.05, 0.52], [-0.12, 0.44], [-0.4, 0.44], [-0.52, 0.3]], 0.012, COLORS.steel, [0.07, 0, 0], [0, 90, 0]);
      b.box(0.03, 0.035, 0.66, COLORS.alu, [0.09, 0.36, 0.17]);
      for (const z of [0.38, 0.1]) b.tube([[0.09, 0.2, z - 0.085], [0.19, 0.2, z - 0.085], [0.222, 0.2, z], [0.19, 0.2, z + 0.085], [0.09, 0.2, z + 0.085]], 0.007, COLORS.red);
      // Orangefarbene Gurte um die Atemschutzgeräte
      for (const [y, z0, z1] of [[0.44, -0.16, 0.16], [0.24, -0.16, 0.16], [0.47, 0.19, 0.51], [0.25, 0.19, 0.51]]) {
        b.box(0.005, 0.045, z1 - z0, ORANGE, [-0.262, y, (z0 + z1) / 2]);
        for (const z of [z0, z1]) b.box(0.33, 0.045, 0.005, ORANGE, [-0.097, y, z]);
        b.box(0.012, 0.055, 0.04, COLORS.black, [-0.266, y, z0 + 0.08]);
      }
      // Kasten aus Riffelblech, nach links offen, oben gepolstert
      const [z0, w] = [-0.36, 0.36];
      sheet(b, 0.44, 0.44, [0, 0.27, z0 + w / 2 - 0.006]);
      sheet(b, w, 0.44, [0.212, 0.27, z0], [0, 90, 0]);
      sheet(b, 0.44, 0.44, [0, 0.27, z0 - w / 2 + 0.006], [0, 180, 0]);
      sheet(b, w, 0.1, [-0.212, 0.1, z0], [0, -90, 0]);
      sheet(b, w, 0.1, [-0.212, 0.44, z0], [0, -90, 0]);
      b.box(0.44, 0.012, w, COLORS.steel, [0, 0.49, z0]).box(0.42, 0.02, w - 0.02, 0xc9cfd4, [0, 0.503, z0]);
      for (const s of [-1, 1]) b.box(0.012, 0.022, w, COLORS.black, [s * 0.219, 0.5, z0]).box(0.45, 0.022, 0.012, COLORS.black, [0, 0.5, z0 + s * w / 2]);
    },

    // Zehnmal Ersatzkleidung im Klarsichtbeutel; im Vorschaubild ein Beutel
    'spare-clothes'(b, preview = false) {
      if (preview) { clothesBag(b, [0, 0, 0], 'L'); return; }
      const sizes = ['M', 'L', 'S', 'XL'];
      for (let i = 0; i < 10; i++) {
        const [layer, place] = [Math.floor(i / 4), i % 4];
        clothesBag(b, [(place % 2 - 0.5) * 0.265, (layer - 1) * 0.062, (place < 2 ? 0.18 : -0.18) - (layer === 2 ? 0.02 : 0)], sizes[place], (i % 3 - 1) * 4);
      }
    },

    // Rote Tragetasche mit den Fluchthauben, liegt entlang z
    'escape-hood-bag'(b) {
      const arch = (w, h) => [...rounded([[-w / 2, -0.11], [w / 2, -0.11], [w / 2, h * 0.45], [w * 0.3, h], [-w * 0.3, h], [-w / 2, h * 0.45]], 0.07)];
      loft(b, [[-0.26, 0.26, 0.05], [-0.24, 0.31, 0.085], [-0.08, 0.33, 0.1], [0.1, 0.33, 0.1], [0.24, 0.31, 0.085], [0.26, 0.26, 0.05]].map(([z, w, h]) => arch(w, h).map(([x, y]) => [x, y, z])), RED);
      // Aufgesetzte Seitentasche vorn, Reißverschluss und Griffe
      loft(b, [[0.25, 0.25, 0.02], [0.285, 0.24, 0.015]].map(([z, w, h]) => arch(w, h).map(([x, y]) => [x, y, z])), COLORS.darkRed);
      b.box(0.012, 0.004, 0.42, COLORS.darkRed, [0, 0.102, 0]);
      for (const s of [-1, 1]) {
        b.tube([[s * 0.165, -0.06, -0.1], [s * 0.168, 0.05, -0.095], [s * 0.1, 0.13, -0.06], [s * 0.1, 0.13, 0.06], [s * 0.168, 0.05, 0.095], [s * 0.165, -0.06, 0.1]], 0.009, COLORS.darkRed);
      }
      b.box(0.11, 0.022, 0.05, COLORS.darkRed, [0, 0.125, 0]);
    },

    // Notfalltasche: rote Tasche mit Leuchtstreifen, zwei Trageriemen und Vortaschen
    'emergency-bag'(b) {
      loft(b, [[-0.13, 0.17, 0.44], [-0.1, 0.2, 0.47], [0.05, 0.2, 0.47], [0.1, 0.17, 0.45]].map(([y, d, w]) => rounded([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], 0.05).map(([x, z]) => [x, y, z])), BAG);
      loft(b, [[0.095, 0.185, 0.455], [0.12, 0.175, 0.44], [0.135, 0.13, 0.38]].map(([y, d, w]) => rounded([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], 0.05).map(([x, z]) => [x, y, z])), BAG_DARK);
      // Vortasche mit gelb-silbernem Streifen, seitliche Taschen
      b.box(0.36, 0.17, 0.03, BAG, [0.02, -0.03, 0.11]).box(0.362, 0.045, 0.034, NEON, [0.02, -0.055, 0.11]).box(0.362, 0.018, 0.036, COLORS.foil, [0.02, -0.055, 0.11]);
      for (const s of [-1, 1]) b.box(0.03, 0.17, 0.15, BAG, [s * 0.245, -0.03, 0]).box(0.034, 0.045, 0.152, NEON, [s * 0.245, -0.055, 0]).box(0.036, 0.018, 0.153, COLORS.foil, [s * 0.245, -0.055, 0]);
      b.tube([[-0.15, 0.05, 0.127], [0, 0.06, 0.128], [0.19, 0.05, 0.127]], 0.004, COLORS.black);
      // Trageriemen mit Griffstück
      for (const x of [-0.12, 0.12]) b.box(0.035, 0.26, 0.006, COLORS.black, [x, 0.0, 0.128]);
      b.tube([[-0.12, 0.12, 0.125], [-0.1, 0.165, 0.07], [0, 0.18, 0.04], [0.1, 0.165, 0.07], [0.12, 0.12, 0.125]], 0.011, COLORS.black);
      for (const x of [-0.19, -0.155]) b.box(0.022, 0.06, 0.004, NEON, [x, 0.03, 0.129], [0, 0, 8]);
      tag(b, [0.255, 0.05, 0.09], [0, 40, 0]);
    },

    // Notfallrucksack: liegende rote Tasche mit gelbem V, Tragegriff und CO-Warngerät am Anhänger
    'emergency-backpack'(b) {
      const outline = (w, d) => rounded([[-w / 2, d / 2], [w / 2, d / 2], [w * 0.4, -d / 2], [-w * 0.4, -d / 2]], 0.07);
      const body = (levels, color) => loft(b, levels.map(([y, k]) => outline(0.38 * k, 0.4 * k).map(([x, z]) => [x, y, z])), color);
      body([[-0.11, 0.92], [-0.09, 1], [0.035, 1]], BAG);
      body([[0.035, 1.015], [0.05, 1.015]], COLORS.black);
      body([[0.05, 1.01], [0.085, 0.98], [0.108, 0.86]], BAG);
      // V aus Leuchtstreifen auf dem Deckel, ein Streifen läuft vorn herunter
      for (const s of [-1, 1]) plate(b, s > 0 ? [[0, 0.155], [0.03, 0.155], [0.115, -0.15], [0.07, -0.15], [0, 0.09]] : [[0, 0.09], [-0.07, -0.15], [-0.115, -0.15], [-0.03, 0.155], [0, 0.155]], 0.006, NEON, [0, 0.109, 0], [90, 0, 0]);
      b.box(0.05, 0.05, 0.006, NEON, [0, 0.082, 0.192], [-30, 0, 0]).box(0.05, 0.13, 0.006, NEON, [0, -0.035, 0.202]);
      b.box(0.37, 0.035, 0.006, COLORS.black, [0, -0.005, 0.201]).tube([[-0.09, 0, 0.2], [-0.08, -0.03, 0.235], [0, -0.045, 0.245], [0.08, -0.03, 0.235], [0.09, 0, 0.2]], 0.013, COLORS.black);
      // Plombe, Anhänger und CO-Warngerät
      b.box(0.014, 0.05, 0.005, 0x35b44a, [0.012, 0.02, 0.21]).line([0.015, 0.03, 0.212], [0.1, -0.05, 0.215], 0x35b44a);
      tag(b, [0.1, -0.065, 0.214], [0, 0, 5]);
      b.box(0.05, 0.075, 0.026, DARK, [0.14, -0.08, 0.216]).box(0.05, 0.016, 0.028, COLORS.grey, [0.14, -0.05, 0.216]).box(0.03, 0.018, 0.003, 0xb9bf9a, [0.14, -0.082, 0.2305]);
    },

    // Defibrillator in der schwarzen Schutztasche mit Tragegriff, Sichtfenster und gelber Lasche.
    // Der Umhängegurt hängt seitlich herunter, im Vorschaubild liegt er ausgebreitet daneben
    'defibrillator'(b, preview = false) {
      const shell = (k, z) => rounded([[-0.118 * k, -0.14 * k], [0.118 * k, -0.14 * k], [0.106 * k, 0.14 * k], [-0.106 * k, 0.14 * k]], 0.05).map(([x, y]) => [x, y, z]);
      loft(b, [shell(0.86, -0.052), shell(0.98, -0.04), shell(1, -0.003)], DARK);
      loft(b, [shell(1, 0.003), shell(0.98, 0.036), shell(0.84, 0.056)], DARK);
      // Sichtfenster oben rechts, weißes Schild, gelbe Lasche mit Druckknopf unten links
      plate(b, rounded([[-0.017, -0.026], [0.017, -0.026], [0.017, 0.026], [-0.017, 0.026]], 0.008), 0.006, COLORS.grey, [0.058, 0.085, 0.056]);
      b.box(0.022, 0.04, 0.008, 0x12161b, [0.058, 0.085, 0.056]);
      b.box(0.1, 0.05, 0.004, COLORS.white, [0, 0.0, 0.058]).decal(0.086, 0.012, lettering('DEFIBRILLATOR', '#5B6673', '700'), [0, 0, 0.0608]);
      plate(b, rounded([[-0.03, -0.024], [0.022, -0.024], [0.022, 0.024], [-0.03, 0.024]], 0.02), 0.007, COLORS.black, [-0.084, -0.082, 0.056], [0, -14, 0]);
      plate(b, rounded([[-0.03, -0.018], [0.016, -0.018], [0.016, 0.018], [-0.03, 0.018]], 0.016), 0.01, TAG, [-0.084, -0.082, 0.056], [0, -14, 0]);
      b.cyl(0.006, 0.013, COLORS.black, [-0.084, -0.082, 0.057], [0, -14, 0]).box(0.02, 0.036, 0.075, TAG, [-0.108, -0.082, 0.01]);
      // Griff und Trageringe an seinen Enden
      b.tube([[-0.075, 0.13, 0], [-0.06, 0.158, 0], [0, 0.17, 0], [0.06, 0.158, 0], [0.075, 0.13, 0]], 0.009, COLORS.black).cyl(0.012, 0.09, COLORS.black, [0, 0.168, 0], [0, 90, 0], { seg: 14 });
      for (const q of [-1, 1]) b.ring(0.011, 0.003, COLORS.grey, [q * 0.1, 0.132, 0], [0, 45, 0]);
      if (preview) {
        strap(b, [[-0.105, 0.135], [-0.16, 0.16], [-0.215, 0.12], [-0.235, 0.03], [-0.225, -0.06], [-0.23, -0.14], [-0.19, -0.2], [-0.08, -0.215], [0.05, -0.215], [0.17, -0.2], [0.215, -0.13], [0.2, -0.04], [0.215, 0.05], [0.18, 0.13], [0.105, 0.135]]);
        plate(b, rounded([[-0.07, -0.006], [0.07, -0.006], [0.07, 0.006], [-0.07, 0.006]], 0.006), 0.05, COLORS.black, [-0.015, -0.215, 0]);
      } else for (const q of [-1, 1]) strap(b, [[q * 0.103, 0.132], [q * 0.121, 0.11], [q * 0.127, 0.03], [q * 0.13, -0.06], [q * 0.128, -0.138]]);
      // Ersatzakku in länglicher schwarzer Tasche, mit zwei Klettschlaufen hinten an die Trageringe geklettet
      const [y, z] = [0.108, -0.082];
      loft(b, [[-0.018, 0.92], [-0.012, 1], [0.012, 1], [0.018, 0.92]].map(([d, k]) => rounded([[-0.105 * k, -0.031 * k], [0.105 * k, -0.031 * k], [0.105 * k, 0.031 * k], [-0.105 * k, 0.031 * k]], 0.012).map(([p, q]) => [p, y + q, z + d])), DARK);
      b.box(0.05, 0.064, 0.004, COLORS.black, [-0.02, y, z - 0.018]).box(0.02, 0.03, 0.003, TAG, [0.03, y - 0.012, z - 0.02], [0, 0, 8]);
      for (const x of [-0.08, 0.08]) b.box(0.02, 0.068, 0.041, COLORS.black, [x, y, z]).tube([[x, y + 0.028, z], [x * 1.1, y + 0.044, -0.05], [x * 1.25, y + 0.03, -0.012], [x * 1.25, y + 0.016, 0]], 0.005, COLORS.black);
    },

    // Vier Rollen rot-weißes Absperrband, zwei davon mit blauem Abroller; im Vorschaubild eine
    'barrier-tape-red-white'(b, preview = false) {
      if (preview) {
        const part = b.empty();
        tapeRoll(part, 0, 0, 0);
        tapeHolder(part, 0, 0.044, 0, 20);
        b.merge(part, [0, 0, 0], [50, 0, 0]);
        return;
      }
      for (const [x, z] of [[-0.085, 0.03], [0.09, -0.03]]) {
        for (const y of [-0.037, 0.037]) tapeRoll(b, x, y, z);
        tapeHolder(b, x, 0.082, z, x < 0 ? 20 : -35);
      }
    },

    // Zwei oder drei Wolldecken übereinander
    'wool-blankets-2'(b) {
      for (const [y, x] of [[-0.038, 0], [0.038, 0.01]]) woolBlanket(b, x, y);
    },
    'wool-blankets-3'(b) {
      for (const [y, x] of [[-0.076, 0], [0, 0.01], [0.076, -0.006]]) woolBlanket(b, x, y);
    },

    // Zwei Warndreiecke in ihren roten Kunststoffhüllen, hochkant; im Vorschaubild eine Hülle
    'warning-triangle-cases-2'(b, preview = false) {
      for (const x of preview ? [0] : [-0.031, 0.031]) {
        loft(b, [[-0.028, 0.92], [-0.02, 1], [0.02, 1], [0.028, 0.92]].map(([q, k]) => rounded([[-0.225 * k, -0.07 * k], [0.225 * k, -0.07 * k], [0.225 * k, 0.07 * k], [-0.225 * k, 0.07 * k]], 0.02).map(([z, y]) => [x + q, y, z])), RED);
        b.line([x, 0.071, -0.21], [x, 0.071, 0.21], COLORS.darkRed).box(0.03, 0.006, 0.05, COLORS.darkRed, [x, 0.071, 0.14]);
      }
      b.box(0.003, 0.05, 0.1, COLORS.white, [preview ? 0.029 : 0.06, 0.01, -0.06]);
    },

    // Schlüssel für Überflurhydranten, dunkel oder rot lackiert
    'hydrant-key': (b) => hydrantKey(b, DARK),
    'hydrant-key-red': (b) => hydrantKey(b, RED),

    // Teleskopleiter, zusammengeschoben: zwei Alurohre mit schwarzen Gelenken, oben die Sprossen dicht übereinander
    'telescopic-ladder'(b) {
      for (const s of [-1, 1]) {
        b.cyl(0.032, 0.42, TUBE, [s * 0.19, -0.14, 0], [90, 0, 0], { seg: 20 }).cyl(0.036, 0.04, COLORS.black, [s * 0.19, -0.35, 0], [90, 0, 0], { seg: 20 });
        for (let i = 0; i < 9; i++) b.cyl(0.036 - i * 0.0012, 0.028, COLORS.black, [s * 0.19, 0.085 + i * 0.031, 0], [90, 0, 0], { seg: 20 });
        b.cyl(0.03, 0.02, COLORS.black, [s * 0.19, 0.36, 0], [90, 0, 0], { seg: 20 });
      }
      for (let i = 0; i < 9; i++) b.box(0.33, 0.024, 0.045, TUBE, [0, 0.085 + i * 0.031, 0]);
      b.box(0.34, 0.03, 0.05, TUBE, [0, -0.24, 0]).box(0.05, 0.24, 0.006, COLORS.red, [0.19, -0.12, 0.032]).box(0.3, 0.018, 0.05, COLORS.black, [0, 0.06, 0]);
      // Blaues Klettband hält sie zusammen
      b.box(0.028, 0.6, 0.078, 0x2456c8, [-0.1, 0.06, 0]);
    },

    // Sechs Leitkegel ineinander gesteckt; im Vorschaubild einer
    'traffic-cones-6'(b, preview = false) {
      for (let i = 0; i < (preview ? 1 : 6); i++) cone(b, (preview ? -0.24 : -0.32) + i * 0.034);
    },

    // Zwei Warnblitzleuchten nebeneinander; im Vorschaubild eine
    'warning-lights-2'(b, preview = false) {
      if (preview) standingLight(b, true);
      else for (const x of [-0.065, 0.065]) flashLight(b, x);
    },

    // Vier Warnblitzleuchten flach übereinander, Leuchte nach -x; im Vorschaubild eine
    'flash-lights'(b, preview = false) {
      if (preview) return standingLight(b, true);
      const light = b.empty();
      flashLight(light, 0);
      for (let i = 0; i < 4; i++) b.merge(light, [0.02, (i - 1.5) * 0.125, 0], [0, -90, 90]);
    },

    // Karton mit Einmalhandschuhen, liegt entlang z
    'glove-carton': (b) => gloveCarton(b),

    // Vier Kartons mit Einmalhandschuhen übereinander, der oberste ist offen
    'disposable-gloves'(b) {
      for (let i = 0; i < 4; i++) gloveCarton(b, (i - 1.5) * 0.071, i === 3);
    },

    // Zwei Atemschutzgeräte nebeneinander; im Vorschaubild eines
    'breathing-apparatus-2'(b, preview = false) {
      for (const x of preview ? [0] : [-0.17, 0.17]) b.model('breathing-apparatus', [x, 0, 0]);
    },

    // Zwei Atemschutzmasken im Beutel; im Vorschaubild eine ohne Beutel
    'masks-2'(b, preview = false) {
      if (preview) mask(b);
      else {
        maskBag(b, -0.1, 14);
        maskBag(b, 0.1, -10);
      }
    },

    // Drei Feuerwehrleinen im Beutel; im Vorschaubild eine
    'rescue-ropes-3'(b, preview = false) {
      for (const [x, y, turn] of preview ? [[0, 0, 0]] : [[-0.08, -0.06, 48], [0.08, -0.06, -48], [0, 0.075, 0]]) ropeBag(b, x, y, { turn });
    },

    // Kleiner CO2-Löscher: rote Flasche, Messingventil, roter Hebel und schwenkbares rotes Schneerohr
    'extinguisher-co2-small'(b) {
      const { T } = b;
      b.cyl(0.055, 0.34, RED, [0, -0.06, 0], [90, 0, 0], { seg: 28 });
      b.add(new T.SphereGeometry(0.055, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2), RED, [0, 0.11, 0], undefined, false);
      b.cyl(0.0535, 0.02, COLORS.black, [0, -0.24, 0], [90, 0, 0], { seg: 28 });
      sticker(b, 0.055, 0.13, -0.05, COLORS.grey, 100);
      b.cyl(0.017, 0.07, COLORS.ochre, [0, 0.185, 0], [90, 0, 0]).box(0.03, 0.03, 0.05, COLORS.ochre, [0, 0.21, 0]);
      b.box(0.026, 0.014, 0.15, RED, [0, 0.262, 0.045], [-35, 0, 0]).box(0.022, 0.01, 0.1, RED, [0, 0.225, 0.05]).ring(0.018, 0.0025, COLORS.steel, [0.03, 0.215, 0.02]);
      // Schneerohr als Trichter zur Seite
      b.cyl(0.011, 0.06, COLORS.ochre, [-0.04, 0.2, 0], [0, 90, 0]).add(new T.CylinderGeometry(0.018, 0.045, 0.13, 24, 1).rotateZ(-40 * DEG), RED, [-0.1, 0.14, 0]);
      b.ring(0.056, 0.006, ORANGE, [0, -0.12, 0], [90, 0, 0]);
    },

    // Zwei Anhaltestäbe; im Vorschaubild einer
    'stop-paddles-2'(b, preview = false) {
      for (const x of preview ? [0] : [-0.12, 0.12]) b.model('stop-paddle', [x, 0, 0]);
    },

    // Abnehmbare Anhängerkupplung: gebogener Kugelhals mit Kupplungskugel und Verriegelung
    'tow-ball'(b) {
      b.tube([[-0.11, -0.05, 0], [-0.05, -0.055, 0], [0.03, -0.045, 0], [0.075, -0.005, 0], [0.08, 0.05, 0]], 0.02, COLORS.black);
      b.cyl(0.013, 0.04, COLORS.black, [0.08, 0.065, 0], [90, 0, 0]).add(new b.T.SphereGeometry(0.026, 24, 16), COLORS.steel, [0.08, 0.095, 0], undefined, false);
      b.box(0.07, 0.055, 0.05, COLORS.black, [-0.125, -0.045, 0]).cyl(0.02, 0.04, COLORS.steel, [-0.17, -0.045, 0], [0, 90, 0]);
      b.cyl(0.026, 0.03, COLORS.black, [-0.12, -0.04, 0.04]).cyl(0.018, 0.034, COLORS.red, [-0.12, -0.04, 0.042]).box(0.03, 0.007, 0.008, COLORS.white, [-0.12, -0.04, 0.062]);
      b.ring(0.014, 0.004, COLORS.steel, [0.0, -0.08, 0]);
    }
  });
})();
