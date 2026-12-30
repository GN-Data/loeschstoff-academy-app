/**
 * Geräte und Bauform für die Mannschaftskabine des Gerätewagens 59/1 für die 3D-Ansicht der Fahrzeugkunde.
 * Aufbau und Regeln: siehe Kopf von js/vehicle-models-rc4.js.
 */
(function() {
  const { COLORS, DEG, plate, chequer, cloth, rounded, loft, band, ropeBag } = window.Vehicle3D.kit;
  const PAINT = 0xd62b20; // Rot des Fahrzeugs
  const CRATE = 0x1f6fe0; // Blau der Kisten
  const SEAT = 0x3a4048;
  const SEAT_LIGHT = 0x565e69;
  const DARK = 0x2b323b;
  const LAMP = 0xf2d21b; // Gelb der Handlampen
  const ORANGE = 0xf2791b;
  const STRAP = 0x2456c8;
  const GREEN = 0x2f5a42; // Lungenautomat
  const STRIPE = 0x35a45c; // Flaschengurt der Atemschutzgeräte
  const PLATE = 0x47505c; // Trageplatte der Atemschutzgeräte
  const NAVY = 0x26324a;
  const BLUE = 0x2f86d6; // Handrad der Atemluftflasche
  const REFLEX = 0xe9f2a0;
  const REFLEX_NEON = 0xe2ec2f; // Leuchtstreifen und Schnallen der Leinenbeutel
  const BRASS = 0xe0c98a; // helle Ringe am Leinenbeutel
  const VEST = 0xd9f020; // Leuchtstreifen der Weste
  const HOLE = 0x12161b; // offene Ablagen
  const GLOVE = 0x3fa9dc;
  const GLOVE_BOX = 0x2f4f8f;

  // Atemluftflasche im dunkelblauen Überzug: runde Schulter am Hals, runder Boden; p ist das Ende am Hals, von dort läuft sie entlang y
  function airBottle(b, radius, length, p, r) {
    const [neck, shoulder, bottom] = [0.028, radius * 1.05, radius * 0.85];
    const arc = Array.from({ length: 13 }, (_, i) => i / 12 * Math.PI / 2);
    const points = [
      [0, 0], [neck, 0], ...arc.map((a) => [neck + (radius - neck) * Math.sin(a), 0.01 + shoulder * (1 - Math.cos(a))]),
      ...arc.map((a) => [radius * Math.cos(a), length - bottom * (1 - Math.sin(a))])
    ];
    b.add(new b.T.LatheGeometry(points.map(([x, y]) => new b.T.Vector2(Math.max(x, 0.0001), y)), 32), NAVY, p, r);
  }

  // Blaue Kiste, oben offen, mit Griffloch an den Enden der z-Achse; Mitte p
  function crate(b, w, h, d, [x, y, z]) {
    b.box(w, 0.012, d, CRATE, [x, y - h / 2, z]);
    for (const s of [-1, 1]) {
      b.box(0.012, h, d, CRATE, [x + s * w / 2, y, z]).box(0.03, 0.022, d + 0.03, CRATE, [x + s * w / 2, y + h / 2, z]).box(w + 0.03, 0.022, 0.03, CRATE, [x, y + h / 2, z + s * d / 2]);
      b.box(w, h - 0.08, 0.012, CRATE, [x, y - 0.04, z + s * d / 2]);
      for (const q of [-1, 1]) b.box(w * 0.32, 0.08, 0.012, CRATE, [x + q * w * 0.34, y + h / 2 - 0.04, z + s * d / 2]).box(0.012, h - 0.02, 0.018, 0x1a5cc0, [x + q * w * 0.34, y - 0.01, z + s * (d / 2 + 0.008)]);
    }
  }

  // Sitz mit Lehne und Kopfstütze, Blick nach -x; Mitte der Sitzfläche bei x, z
  function seat(b, x, z) {
    b.box(0.34, 0.26, 0.3, DARK, [x, 0.13, z]);
    b.box(0.5, 0.14, 0.48, SEAT, [x, 0.33, z]).box(0.4, 0.015, 0.28, SEAT_LIGHT, [x - 0.02, 0.405, z]);
    const back = b.empty();
    back.box(0.12, 0.62, 0.46, SEAT, [0, 0.31, 0]).box(0.09, 0.66, 0.38, SEAT, [0, 0.33, 0]).box(0.015, 0.5, 0.26, SEAT_LIGHT, [-0.063, 0.31, 0]).box(0.1, 0.2, 0.28, SEAT, [0, 0.76, 0]);
    b.merge(back, [x + 0.25, 0.38, z], [0, 0, -8]);
  }

  // Geöffnete Tür auf der Seite s, innen mit Riffelblech, darüber das Fenster
  function openDoor(b, s) {
    const [x, z] = [0, s * 1.6];
    const bar = (h, w, y, q) => b.box(0.05, h, w, PAINT, [x, y, z + q]);
    bar(0.72, 0.78, 0.3, 0);
    bar(0.72, 0.07, 1.0, 0.355);
    bar(0.72, 0.07, 1.0, -0.355);
    bar(0.07, 0.78, 1.33, 0);
    b.box(0.012, 0.6, 0.62, 0x9db6c7, [x, 0.98, z]).box(0.03, 0.1, 0.7, DARK, [x + 0.03, 0.61, z]);
    b.box(0.01, 0.48, 0.7, COLORS.steel, [x + 0.03, 0.27, z]).box(0.03, 0.025, 0.62, COLORS.alu, [x + 0.045, 0.1, z]);
    chequer(b, 0.68, 0.46, (u, v) => [x + 0.036, 0.04 + v, z - 0.34 + u]);
  }

  // Warnblinkleuchte: flaches Gehäuse mit Lampenfeld am rechten Ende
  function flasher(b, x, y, z, color, lens, turn = 0) {
    const part = b.empty();
    part.box(0.2, 0.075, 0.035, color, [0, 0, 0]).box(0.055, 0.06, 0.012, lens, [0.065, 0, 0.022]).box(0.05, 0.035, 0.004, COLORS.white, [-0.02, 0, 0.019]);
    part.tube([[-0.1, 0.05, -0.01], [0.02, 0.055, -0.01], [0.1, 0.05, -0.01]], 0.006, COLORS.black);
    for (const r of [0.012, 0.022]) part.ring(r, 0.002, COLORS.ochre, [0.065, 0, 0.029]);
    b.merge(part, [x, y, z], [0, 0, turn]);
  }

  // Weiße Aufschrift, die die Fläche in der Breite ausfüllt
  function label(content, color = '#FFFFFF') {
    return (g, w, h) => {
      g.fillStyle = color;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = `700 ${h * 0.8}px Arial, sans-serif`;
      g.fillText(content, w / 2, h / 2, w);
    };
  }

  // Offene Weste von vorn, ohne Angabe blau; folded = nur die Brusthälfte, der untere Teil liegt dahinter
  function vest(b, folded = false, { color = STRAP, pocket = 0x1f4bab, inner = 0x142a66 } = {}) {
    for (const s of [-1, 1]) {
      const half = (points, depth, z) => plate(b, (s > 0 ? points : [...points].reverse()).map(([x, y]) => [x * s, y]), depth, color, [0, 0, z]);
      const chest = [[0.24, 0.1], [0.265, 0.24], [0.25, 0.265], [0.1, 0.32], [0.08, 0.3], [0.004, 0.1]];
      half([...(folded ? [[0.004, -0.06], [0.25, -0.06]] : [[0.004, -0.3], [0.03, -0.32], [0.25, -0.31], [0.255, -0.02]]), ...chest], 0.03, 0);
      // Leuchtstreifen, Klettfläche und Taschen
      b.box(0.045, 0.2, 0.006, VEST, [s * 0.185, 0.045, 0.016]).box(0.018, 0.2, 0.009, COLORS.foil, [s * 0.185, 0.045, 0.016]).box(0.115, 0.045, 0.01, COLORS.black, [s * 0.155, 0.17, 0.017]);
      b.box(0.07, 0.15, 0.024, pocket, [s * 0.115, 0.045, 0.02]).box(0.072, 0.05, 0.03, color, [s * 0.115, 0.1, 0.021]);
      if (folded) {
        // Runder Falz und der nach hinten geschlagene Teil mit dem Saum
        b.cyl(0.032, 0.246, color, [s * 0.127, -0.06, -0.017], [0, 90, 0], { seg: 20 });
        half([[0.004, -0.06], [0.25, -0.06], [0.255, 0.16], [0.24, 0.19], [0.03, 0.2], [0.004, 0.18]], 0.03, -0.034);
        continue;
      }
      for (const y of [-0.28, -0.215]) b.box(0.24, 0.048, 0.006, VEST, [s * 0.131, y, 0.016]).box(0.24, 0.018, 0.009, COLORS.foil, [s * 0.131, y, 0.016]);
      b.box(0.15, 0.1, 0.022, pocket, [s * 0.14, -0.13, 0.02]).box(0.154, 0.045, 0.03, color, [s * 0.14, -0.085, 0.021]);
    }
    // Reißverschluss und Innenseite des Rückens
    if (folded) b.box(0.008, 0.16, 0.034, COLORS.black, [0, 0.02, 0]);
    else b.box(0.008, 0.4, 0.034, COLORS.black, [0, -0.1, 0]);
    b.box(0.16, folded ? 0.24 : 0.3, 0.006, inner, [0, folded ? 0.17 : 0.14, -0.014]);
  }

  // CO-Warngerät: dunkles Gehäuse mit Leuchte, zwei Tasten und Anzeige
  function gasDetector(b, p, r, scale) {
    const part = b.empty();
    const k = scale;
    part.box(0.05 * k, 0.08 * k, 0.026 * k, DARK, [0, 0, 0]).box(0.056 * k, 0.05 * k, 0.022 * k, DARK, [0, -0.008 * k, 0]).box(0.054 * k, 0.014 * k, 0.022 * k, COLORS.grey, [0, 0.034 * k, 0]);
    part.cyl(0.008 * k, 0.006 * k, COLORS.foil, [0, 0.027 * k, 0.013 * k], undefined, { seg: 18 });
    for (const s of [-1, 1]) part.cyl(0.0075 * k, 0.005 * k, s < 0 ? COLORS.black : COLORS.grey, [s * 0.012 * k, 0.01 * k, 0.013 * k], undefined, { seg: 18 });
    part.box(0.032 * k, 0.016 * k, 0.003 * k, 0xb9bf9a, [0, -0.009 * k, 0.0135 * k]).box(0.032 * k, 0.012 * k, 0.003 * k, COLORS.white, [0, -0.025 * k, 0.0135 * k]).decal(0.026 * k, 0.012 * k, label('CO', '#1B2430'), [0, -0.025 * k, 0.0158 * k]);
    b.merge(part, p, r);
  }

  // Dreieck mit rotem Rand
  function triangle(b, size, z = 0) {
    const h = size * 0.866;
    const side = (turn) => {
      const part = b.empty();
      part.box(size, 0.05, 0.014, COLORS.red, [0, -h / 3 + 0.03, 0]).box(size * 0.86, 0.014, 0.004, ORANGE, [0, -h / 3 + 0.03, 0.009]);
      b.merge(part, [0, 0, z], [0, 0, turn]);
    };
    for (const turn of [0, 120, 240]) side(turn);
  }

  // Wendelkabel als lose Schlaufe zwischen zwei Punkten, hängt um drop durch
  function cord(b, from, to, drop) {
    const points = [];
    for (let i = 0; i <= 56; i++) {
      const t = i / 56;
      const at = (k) => from[k] + (to[k] - from[k]) * t;
      points.push([at(0) + Math.cos(i * 1.1) * 0.006, at(1) - Math.sin(t * Math.PI) * drop + Math.sin(i * 1.1) * 0.006, at(2)]);
    }
    b.tube(points, 0.003, COLORS.black);
  }

  // Tasten eines Handfunkgeräts: Steuerkreuz, grüne und rote Taste, zwölf Ziffern; y ist die Oberkante, z die Vorderseite
  function radioKeys(b, y, z) {
    const key = (w, h, color, u, v) => b.box(w, h, 0.004, color, [0.002 + u, y + v, z]);
    for (const [u, v] of [[0, -0.008], [0, -0.026], [-0.0085, -0.017], [0.0085, -0.017]]) key(0.0085, 0.0065, SEAT_LIGHT, u, v);
    for (const s of [-1, 1]) {
      key(0.007, 0.008, SEAT_LIGHT, s * 0.0185, -0.009);
      key(0.007, 0.008, s < 0 ? 0x1f9a78 : 0xd8434f, s * 0.0185, -0.024);
    }
    for (let i = 0; i < 12; i++) key(0.011, 0.0075, SEAT_LIGHT, (i % 3 - 1) * 0.0155, -0.04 - Math.floor(i / 3) * 0.0115);
  }

  // Drehknopf, Antenne und seitlicher Stecker der digitalen Handfunkgeräte
  function radioTop(b) {
    b.cyl(0.009, 0.02, DARK, [-0.018, 0.085, 0], [90, 0, 0], { seg: 14 }).cyl(0.0085, 0.03, COLORS.black, [0.02, 0.09, 0], [90, 0, 0], { seg: 12 }).cyl(0.0065, 0.07, COLORS.black, [0.02, 0.135, 0], [90, 0, 0], { seg: 12 }).cyl(0.0075, 0.014, DARK, [0.02, 0.168, 0], [90, 0, 0], { seg: 12 });
    b.box(0.014, 0.055, 0.02, DARK, [0.041, 0.036, 0]).cyl(0.006, 0.026, COLORS.black, [0.046, 0.074, 0], [80, 0, 0], { seg: 10 });
  }

  // Digitales Handfunkgerät mit hohem Display, darunter ein Streifen
  function tallRadio(b, stripe = DARK) {
    b.box(0.066, 0.1, 0.034, COLORS.black, [0, 0.026, 0]).box(0.06, 0.07, 0.032, COLORS.black, [0.001, -0.056, 0]);
    b.box(0.052, 0.074, 0.003, DARK, [0.002, 0.032, 0.018]).box(0.038, 0.05, 0.003, 0xb5bfc4, [0.002, 0.026, 0.02]).box(0.052, 0.007, 0.004, stripe, [0.002, -0.009, 0.0185]);
    for (let i = 0; i < 5; i++) b.box(0.002, 0.007, 0.003, SEAT_LIGHT, [i * 0.004 - 0.006, 0.062, 0.02]);
    radioKeys(b, -0.012, 0.0175);
    radioTop(b);
  }

  Object.assign(window.Vehicle3D.kit, { airBottle, vest, gasDetector, cord, radioKeys, radioTop }); // auch für js/vehicle-models-mzf-kabine.js

  // Rote Feuerwehrleinen-Tasche, liegt entlang z: oben zwei Taschen mit Klappe, vorn Leuchtstreifen und Leinenende, seitlich Tragegriff und schwarzer Ring
  function redRopeBag(b, x) {
    const part = b.empty();
    const r = 0.072;
    const oval = (k, y, z) => Array.from({ length: 22 }, (_, i) => [Math.cos(i / 22 * 6.283) * r * k, y + Math.sin(i / 22 * 6.283) * r * k, z]);
    loft(part, [oval(0.7, 0, -0.2), oval(0.95, 0, -0.185), oval(1, 0, -0.1), oval(1, 0, 0.17), oval(0.93, -0.002, 0.192), oval(0.66, -0.004, 0.2)], COLORS.red);
    // Leuchtstreifen vorn
    part.cyl(r + 0.0015, 0.05, REFLEX_NEON, [0, 0, 0.135], undefined, { seg: 28 }).cyl(r + 0.0025, 0.017, COLORS.foil, [0, 0, 0.135], undefined, { seg: 28 });
    // Zwei aufgesetzte Taschen, die Klappen mit Leuchtstreifen und schwarzer Einfassung
    for (const [z, d] of [[-0.125, 0.085], [0.025, 0.12]]) {
      const pocket = (w, y, h) => rounded([[-w, z - h], [w, z - h], [w, z + h], [-w, z + h]], 0.012).map(([p, q]) => [p, y, q]);
      loft(part, [pocket(0.058, 0.03, d / 2), pocket(0.052, 0.07, d / 2 - 0.002), pocket(0.044, 0.079, d / 2 - 0.008)], COLORS.red);
      part.box(0.112, 0.006, d * 0.8, COLORS.black, [0, 0.08, z - d * 0.12]).box(0.102, 0.007, d * 0.8 - 0.01, COLORS.red, [0, 0.0805, z - d * 0.12]);
      part.box(0.102, 0.0075, 0.038, REFLEX_NEON, [0, 0.081, z - d * 0.16]).box(0.102, 0.0085, 0.013, COLORS.foil, [0, 0.081, z - d * 0.16]);
      for (const s of [-1, 1]) part.box(0.005, 0.022, d * 0.8, COLORS.black, [s * 0.0555, 0.071, z - d * 0.12]);
    }
    for (const s of [-1, 1]) {
      // Gelbe Steckschnalle mit Gurt
      part.box(0.005, 0.02, 0.13, DARK, [s * (r + 0.001), 0.024, 0.1]).box(0.012, 0.028, 0.042, REFLEX_NEON, [s * (r + 0.003), 0.024, 0.085]).box(0.014, 0.014, 0.012, COLORS.black, [s * (r + 0.003), 0.024, 0.085]);
      // Druckknöpfe an der Stirnseite
      part.cyl(0.0075, 0.005, COLORS.black, [s * 0.034, 0.026, 0.2], undefined, { seg: 14 });
    }
    // Tragegriff an der Seite, an hellen Rechteckringen; vorne der schwarze Ring
    const side = -r - 0.006;
    part.box(0.007, 0.026, 0.05, DARK, [side + 0.003, -0.026, -0.14]).box(0.007, 0.026, 0.04, DARK, [side + 0.003, -0.026, 0.075]);
    band(part, [[side, -0.026, -0.12], [side - 0.018, -0.028, -0.08], [side - 0.02, -0.028, 0.01], [side, -0.026, 0.055]], 0.034, 0.009, COLORS.black, [0, 1, 0]);
    for (const z of [-0.12, 0.055]) part.tube([[side - 0.003, -0.046, z - 0.008], [side - 0.003, -0.006, z - 0.008], [side - 0.003, -0.006, z + 0.008], [side - 0.003, -0.046, z + 0.008]], 0.003, BRASS, true);
    part.ring(0.034, 0.0055, COLORS.black, [side - 0.012, -0.04, 0.085], [0, -78, 0]);
    // Weißes Leinenende mit roten Kennfäden als Schlaufe vorn
    part.tube([[-0.006, -0.026, 0.196], [-0.002, -0.03, 0.225], [0.012, -0.05, 0.238], [0.028, -0.04, 0.228], [0.032, -0.02, 0.196]], 0.0085, COLORS.white);
    for (const [p, q, z] of [[-0.004, -0.02, 0.215], [0.006, -0.033, 0.241], [0.02, -0.038, 0.2425], [0.031, -0.024, 0.222]]) part.line([p - 0.003, q - 0.003, z], [p + 0.003, q + 0.003, z], COLORS.red);
    b.merge(part, [x, 0, 0]);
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
    const g = b.empty();
    loft(g, [circle(0.024, 0.012), circle(0.045, 0.028), circle(0.053, 0.05), circle(0.053, 0.056)], COLORS.black);
    loft(g, [circle(0.055, 0.054), circle(0.06, 0.062), circle(0.058, 0.088), circle(0.052, 0.098)], LAMP);
    g.cyl(0.046, 0.004, COLORS.white, [0, 0.099, 0], [-90, 0, 0], { seg: 28 }).cyl(0.022, 0.002, 0xfff3bf, [0, 0.102, 0], [-90, 0, 0], { seg: 20 }).ring(0.034, 0.0015, COLORS.grey, [0, 0.102, 0], [90, 0, 0]);
    g.cyl(0.014, 0.012, LAMP, [0.052, 0.038, 0], [0, 90, 0], { seg: 16 }).cyl(0.009, 0.018, COLORS.black, [0.053, 0.038, 0], [0, 90, 0], { seg: 14 });
    b.merge(g, [0, 0.178, 0], [tilt, 0, 0]);
    return b;
  }

  Object.assign(window.Vehicle3D.kit, { redRopeBag, handLamp }); // auch für js/vehicle-models-lf-kabine.js

  window.Vehicle3D.addModels({
    // Innenraum ohne Dach: Vordersitze, Trennwand mit Gestell, Konsole, Sitzbank mit offener Klappe; front zeichnet Boden und Türen dazu
    'bay-cab'(b, front = false) {
      b.box(2, 0.02, 2.3, 0x4a525c, [0, -0.01, 0]);
      for (const z of [-0.68, 0.68]) seat(b, -0.62, z);
      // Trennwand aus Riffelblech auf beiden Seiten des Gestells
      for (const s of [-1, 1]) {
        b.box(0.03, 0.9, 0.82, COLORS.steel, [-0.17, 0.47, s * 0.66]).box(0.045, 0.045, 0.84, COLORS.alu, [-0.17, 0.94, s * 0.66]);
        chequer(b, 0.8, 0.88, (u, v) => [-0.153, 0.03 + v, s * 0.66 - 0.4 + u], 0.065);
        // Ladehalterungen der Handlampen
        b.box(0.12, 0.012, 0.14, COLORS.alu, [-0.1, 0.735, s * 0.38]).box(0.09, 0.07, 0.11, COLORS.black, [-0.1, 0.775, s * 0.38]).box(0.004, 0.03, 0.07, COLORS.white, [-0.054, 0.775, s * 0.38]);
        // Ladehalterungen der Handfunkgeräte
        b.box(0.1, 0.055, 0.085, COLORS.black, [-0.1, 0.7, s * 0.62]).cyl(0.004, 0.004, 0x3fd06a, [-0.048, 0.7, s * 0.62 - 0.025], [0, 90, 0], { seg: 10 });
      }
      // Gestell der drei blauen Kisten; sie ragen auf ihren Schienen über die Konsole
      for (const z of [-0.24, 0.24]) {
        for (const x of [-0.17, -0.72]) b.box(0.04, x < -0.5 ? 0.95 : 1.42, 0.04, COLORS.alu, [x, x < -0.5 ? 0.475 : 0.71, z]);
        for (const y of [0.385, 0.69, 0.995]) b.box(0.78, 0.03, 0.03, COLORS.alu, [-0.33, y, z]);
      }
      for (const y of [0.385, 0.69, 0.995]) b.box(0.03, 0.03, 0.51, COLORS.alu, [0.06, y, 0]);
      b.box(0.04, 0.04, 0.5, COLORS.alu, [-0.17, 1.41, 0]);
      // Untere und mittlere Kiste; die obere ist leer und zählt als Gerät
      crate(b, 0.6, 0.21, 0.4, [-0.23, 0.51, 0]);
      crate(b, 0.6, 0.21, 0.4, [-0.23, 0.815, 0]);
      // Platte zwischen den Vordersitzen mit zwei weiteren Ladehalterungen
      b.box(0.03, 0.62, 0.5, COLORS.steel, [-0.77, 0.36, 0]).box(0.2, 0.22, 0.5, COLORS.steel, [-0.88, 0.11, 0]);
      chequer(b, 0.48, 0.38, (u, v) => [-0.787, 0.25 + v, -0.24 + u]);
      for (const z of [-0.07, 0.07]) b.box(0.09, 0.07, 0.11, COLORS.black, [-0.83, 0.62, z]);
      // Gerade Konsole hinter der Trennwand, oben schwarz mit Ablagen: je Seite Fach, Becherhalter und Deckel, in der Mitte ein breites Fach
      b.box(0.3, 0.34, 1.1, DARK, [0, 0.17, 0]).box(0.32, 0.02, 1.12, SEAT, [0, 0.35, 0]).box(0.012, 0.31, 1.06, COLORS.steel, [0.155, 0.175, 0]);
      chequer(b, 1.04, 0.3, (u, v) => [0.163, 0.03 + v, -0.52 + u]);
      const tray = (x, z, w, d) => b.box(w + 0.02, 0.006, d + 0.02, SEAT_LIGHT, [x, 0.361, z]).box(w, 0.004, d, HOLE, [x, 0.364, z]);
      tray(0.03, 0, 0.2, 0.24);
      for (const s of [-1, 1]) {
        tray(0.03, s * 0.225, 0.19, 0.1);
        b.cyl(0.05, 0.006, SEAT_LIGHT, [-0.05, 0.361, s * 0.41], [90, 0, 0], { seg: 26 }).cyl(0.041, 0.006, HOLE, [-0.05, 0.363, s * 0.41], [90, 0, 0], { seg: 26 });
        b.box(0.08, 0.012, 0.12, DARK, [0.075, 0.363, s * 0.41]).box(0.012, 0.008, 0.05, SEAT_LIGHT, [0.108, 0.372, s * 0.41]);
        // Einmalhandschuhe in zwei Schachteln neben der Konsole, Griff eines Handschuhs hängt heraus
        for (const y of [0.265, 0.315]) b.box(0.13, 0.045, 0.2, y > 0.3 ? COLORS.white : GLOVE_BOX, [-0.07, y, s * 0.675]).box(0.004, 0.02, 0.17, COLORS.red, [-0.003, y, s * 0.675]);
        cloth(b, [0.05, 0.075, 0.13], GLOVE, [0.01, 0.24, s * 0.67]);
        for (const q of [-0.04, 0, 0.04]) b.cyl(0.009, 0.05, GLOVE, [0.018, 0.19, s * 0.67 + q], [80, 0, 0], { seg: 10 });
      }
      // Beifahrerseite: Handdesinfektion im Fach und Feuchttücher auf den Handschuhen
      b.box(0.05, 0.09, 0.035, COLORS.white, [0.05, 0.395, -0.225]).cyl(0.012, 0.02, 0x2f8f6b, [0.05, 0.45, -0.225], [90, 0, 0], { seg: 12 }).box(0.002, 0.045, 0.03, 0x2f8f6b, [0.0765, 0.395, -0.225]);
      cloth(b, [0.12, 0.07, 0.19], COLORS.white, [-0.07, 0.372, -0.675]);
      b.box(0.06, 0.01, 0.08, 0x8ccf4d, [-0.07, 0.41, -0.675]);
      // Kasten der Sitzbank mit Riffelblech, darin zwei blaue Kisten und eine dritte unter den Wolldecken
      b.box(0.02, 0.36, 2.04, COLORS.steel, [0.5, 0.18, 0]).box(0.02, 0.36, 2.04, COLORS.black, [0.95, 0.18, 0]).box(0.45, 0.012, 2.04, COLORS.black, [0.725, 0.01, 0]);
      for (const z of [-1.02, 1.02]) b.box(0.47, 0.36, 0.02, COLORS.black, [0.725, 0.18, z]);
      chequer(b, 2.02, 0.34, (u, v) => [0.489, 0.01 + v, -1.01 + u], 0.065);
      for (const z of [0.32, -0.2, -0.72]) crate(b, 0.38, 0.25, 0.46, [0.725, 0.15, z]);
      // Holzbrett unter den Warnblinkleuchten
      b.box(0.24, 0.012, 0.36, 0xd9ab72, [0.725, 0.042, 0.32]);
      // Halter des Wagenhebers
      b.box(0.16, 0.012, 0.2, COLORS.black, [0.72, 0.022, 0.85]);
      // Hochgeklappte Sitzfläche und Lehnen mit Kopfstützen
      const lid = b.empty();
      lid.box(0.11, 0.44, 2.04, SEAT, [0, 0.22, 0]).box(0.012, 0.4, 1.98, 0xb9bfc6, [-0.06, 0.22, 0]);
      for (const y of [0.12, 0.3]) lid.box(0.012, 0.03, 1.7, COLORS.black, [-0.068, y, 0]);
      b.merge(lid, [0.87, 0.38, 0], [0, 0, 6]);
      for (const z of [-0.77, -0.26, 0.26, 0.77]) b.box(0.08, 0.72, 0.49, SEAT, [0.96, 0.74, z]).box(0.08, 0.18, 0.28, SEAT, [0.96, 1.2, z]);
      for (const z of [-0.6, 0.6]) b.box(0.03, 0.03, 0.04, COLORS.steel, [0.8, 0.4, z]);
      if (!front) return;
      // Unterkante der Kabine und geöffnete Türen; am Fahrzeug gehören sie zur Karosserie
      for (const s of [-1, 1]) {
        b.box(2, 0.1, 0.04, PAINT, [0, -0.06, s * 1.17]);
        openDoor(b, s);
      }
    },

    // Handlampe, steckt mit dem Kopf nach oben im Ladehalter; im Vorschaubild mit dem Kopf nach vorn
    'hand-lamp'(b, preview = false) {
      b.merge(handLamp(b.empty(), preview ? 80 : 0), [0, -0.145, 0], [0, preview ? -62 : 0, 0]);
    },

    // Zwei Handlampen nebeneinander; im Vorschaubild eine
    'hand-lamps-2'(b, preview = false) {
      if (preview) b.merge(handLamp(b.empty(), 80), [0, 0, 0], [0, -62, 0]);
      else for (const x of [-0.07, 0.07]) b.model('hand-lamp', [x, 0, 0]);
    },

    // Handfunkgerät mit der größeren Sprechgarnitur und ihrem roten Knopf, wie an der Trennwand
    'hand-radio'(b) {
      tallRadio(b);
      const mic = b.empty();
      mic.box(0.062, 0.1, 0.03, DARK, [0, 0, 0]).box(0.05, 0.112, 0.026, DARK, [0, 0, 0]).box(0.04, 0.042, 0.008, 0xd8392b, [0.006, 0.016, 0.016]).box(0.014, 0.012, 0.006, ORANGE, [-0.02, 0.044, 0.015]);
      for (let i = 0; i < 4; i++) mic.box(0.036, 0.003, 0.004, COLORS.black, [0.004, -0.016 - i * 0.008, 0.016]);
      mic.cyl(0.007, 0.03, COLORS.black, [0, -0.068, 0], [90, 0, 0], { seg: 12 });
      b.merge(mic, [0.058, 0.03, 0.045], [0, 0, -6]);
      b.tube([[0.044, 0.07, 0], [0.03, 0.108, 0.03], [-0.03, 0.105, 0.035], [-0.05, 0.06, 0.02]], 0.0035, COLORS.black);
      cord(b, [-0.05, 0.06, 0.02], [-0.03, -0.1, 0.035], 0.01);
      b.tube([[-0.03, -0.1, 0.035], [0.02, -0.115, 0.04], [0.05, -0.055, 0.045]], 0.0035, COLORS.black);
    },

    // Zwei Handfunkgeräte zwischen den Vordersitzen: eins mit blauem Streifen, eins ganz schwarz, mit schmaler Sprechgarnitur
    'hand-radios-2'(b, preview = false) {
      const gap = preview ? 0.09 : 0.2;
      for (const [x, stripe] of [[-gap, 0x2f7fe0], [gap, DARK]]) {
        const part = b.empty();
        tallRadio(part, stripe);
        const mic = part.empty();
        mic.box(0.042, 0.075, 0.024, DARK, [0, 0, 0]).box(0.036, 0.084, 0.02, DARK, [0, 0, 0]).cyl(0.006, 0.006, LAMP, [0, 0.043, 0], [90, 0, 0], { seg: 12 });
        for (let i = 0; i < 4; i++) mic.box(0.028, 0.003, 0.004, COLORS.black, [0, 0.022 - i * 0.011, 0.012]);
        for (const q of [-1, 0, 1]) mic.box(0.007, 0.007, 0.004, COLORS.grey, [q * 0.01, -0.025, 0.012]);
        part.merge(mic, [0.075, -0.02, 0.016], [0, 0, -4]);
        cord(part, [0.046, 0.078, 0], [0.075, 0.024, 0.014], -0.03);
        b.merge(part, [x, 0, 0], [0, 0, 0]);
      }
    },

    // Atemschutzgerät: schwarze Trageplatte mit Durchbrüchen, dahinter die Flasche im dunkelblauen Überzug mit grünem Gurt, Ventil unten;
    // vorne gepolsterte Schultergurte, Hüftgurt, Lungenautomat und Manometer
    'breathing-apparatus'(b) {
      // Flasche mit Ventil und blauem Handrad
      airBottle(b, 0.082, 0.52, [0, -0.215, -0.075]);
      for (const s of [-1, 1]) b.box(0.022, 0.3, 0.004, COLORS.white, [s * 0.05, 0.055, -0.142], [0, s * 38, 0]);
      b.cyl(0.02, 0.05, COLORS.steel, [0, -0.22, -0.075], [90, 0, 0], { seg: 18 }).cyl(0.026, 0.034, BLUE, [0, -0.262, -0.075], [90, 0, 0], { front: 0.03, seg: 8 }).cyl(0.014, 0.05, COLORS.steel, [0, -0.222, -0.045], undefined, { seg: 16 });
      // Trageplatte
      const { T } = b;
      const shape = new T.Shape([[-0.05, 0.3], [-0.03, 0.265], [0.03, 0.265], [0.05, 0.3], [0.085, 0.31], [0.115, 0.27], [0.135, 0.16], [0.15, 0.02], [0.145, -0.03], [0.115, -0.06], [0.11, -0.14], [0.06, -0.25], [0.045, -0.3], [-0.045, -0.3], [-0.06, -0.25], [-0.11, -0.14], [-0.115, -0.06], [-0.145, -0.03], [-0.15, 0.02], [-0.135, 0.16], [-0.115, 0.27], [-0.085, 0.31]].map(([x, y]) => new T.Vector2(x, y)));
      const holes = [[[-0.022, 0.245], [0.022, 0.245], [0.034, 0.215], [0.02, 0.19], [-0.02, 0.19], [-0.034, 0.215]]];
      for (const s of [-1, 1]) holes.push([[s * 0.07, 0.255], [s * 0.082, 0.255], [s * 0.088, 0.2], [s * 0.076, 0.2]], [[s * 0.085, 0.13], [s * 0.112, 0.13], [s * 0.128, 0.02], [s * 0.12, -0.01], [s * 0.085, -0.01]], [[s * 0.07, -0.1], [s * 0.088, -0.1], [s * 0.066, -0.17], [s * 0.056, -0.17]]);
      for (const hole of holes) shape.holes.push(new T.Path(hole.map(([x, y]) => new T.Vector2(x, y))));
      b.add(new T.ExtrudeGeometry(shape, { depth: 0.016, bevelEnabled: false }).translate(0, 0, 0.012), PLATE);
      plate(b, [[-0.05, 0.17], [0.05, 0.17], [0.06, -0.02], [0.035, -0.24], [-0.035, -0.24], [-0.06, -0.02]], 0.012, 0x58626f, [0, 0, 0.032]);
      // Flaschengurt läuft vorne quer über die Platte
      b.box(0.24, 0.046, 0.006, COLORS.black, [0, 0.155, 0.04]).box(0.22, 0.018, 0.008, STRIPE, [0, 0.15, 0.04]);
      // Anschlag und Druckminderer unten, Ösen aus Stahl am Rand
      b.box(0.1, 0.035, 0.07, COLORS.black, [0, -0.3, -0.005]).cyl(0.026, 0.05, COLORS.steel, [0, -0.255, 0.045], undefined, { seg: 20 }).cyl(0.016, 0.054, COLORS.black, [0, -0.255, 0.046], undefined, { seg: 16 });
      for (const s of [-1, 1]) for (const [x, y, turn] of [[0.085, 0.288, 30], [0.115, -0.1, 0], [0.09, -0.19, 35]]) {
        const [w, h] = [0.013, 0.02];
        const eye = b.empty();
        eye.tube([[-w, -h, 0], [w, -h, 0], [w, h, 0], [-w, h, 0]], 0.0035, COLORS.steel, true);
        b.merge(eye, [s * x, y, 0.031], [0, 0, s * turn]);
      }
      // Flaschengurt mit grünem Streifen und Spannbügel
      for (const [y, h, r, color] of [[0.13, 0.044, 0.0845, COLORS.black], [0.13, 0.018, 0.086, STRIPE]]) b.cyl(r, h, color, [0, y, -0.075], [90, 0, 0], { seg: 28 });
      b.box(0.04, 0.035, 0.012, DARK, [0.03, 0.13, -0.158], [0, -20, 0]).tube([[0.05, 0.145, -0.152], [0.075, 0.165, -0.128], [0.082, 0.1, -0.122], [0.052, 0.115, -0.152]], 0.003, COLORS.steel);
      // Gepolsterte Schultergurte mit Schnallen, unten schmale Zuggurte
      for (const s of [-1, 1]) {
        band(b, [[s * 0.075, 0.28, 0.03], [s * 0.085, 0.29, 0.075], [s * 0.095, 0.2, 0.125], [s * 0.1, 0.06, 0.135], [s * 0.105, -0.04, 0.115]], 0.058, 0.018, DARK);
        band(b, [[s * 0.075, 0.276, 0.026], [s * 0.085, 0.284, 0.068], [s * 0.095, 0.196, 0.114], [s * 0.1, 0.06, 0.124], [s * 0.105, -0.045, 0.104]], 0.066, 0.008, GREEN);
        for (const [x, y, z] of [[0.0925, 0.215, 0.13], [0.0975, 0.1, 0.145]]) b.box(0.06, 0.006, 0.006, COLORS.black, [s * x, y, z]);
        band(b, [[s * 0.105, -0.03, 0.125], [s * 0.115, -0.11, 0.1], [s * 0.1, -0.2, 0.035]], 0.026, 0.005, COLORS.black);
        b.box(0.046, 0.034, 0.014, COLORS.black, [s * 0.106, -0.05, 0.124], [18, 0, 0]).box(0.03, 0.006, 0.006, COLORS.steel, [s * 0.106, -0.05, 0.133], [18, 0, 0]);
        // Hüftgurt mit Polster
        band(b, [[s * 0.05, -0.23, 0.045], [s * 0.13, -0.225, 0.065], [s * 0.15, -0.23, 0.11], [s * 0.08, -0.24, 0.145], [0, -0.243, 0.152]], 0.04, 0.007, COLORS.black, [0, 1, 0]);
        band(b, [[s * 0.06, -0.228, 0.06], [s * 0.125, -0.223, 0.078], [s * 0.138, -0.228, 0.112]], 0.062, 0.016, GREEN, [0, 1, 0]);
      }
      b.box(0.058, 0.044, 0.016, COLORS.black, [0, -0.243, 0.158]).box(0.012, 0.03, 0.018, COLORS.grey, [0, -0.243, 0.159]);
      // Lungenautomat links am Schultergurt, Mitteldruckleitung im Bogen nach unten
      b.cyl(0.036, 0.034, COLORS.black, [-0.115, 0.13, 0.168], [0, -20, 0], { seg: 24 }).cyl(0.028, 0.04, GREEN, [-0.115, 0.13, 0.169], [0, -20, 0], { seg: 24 }).cyl(0.018, 0.044, COLORS.black, [-0.115, 0.13, 0.17], [0, -20, 0], { seg: 20 }).cyl(0.012, 0.03, COLORS.steel, [-0.125, 0.085, 0.162], [90, 0, 0], { seg: 14 });
      b.tube([[-0.125, 0.07, 0.162], [-0.14, -0.04, 0.16], [-0.145, -0.17, 0.165], [-0.1, -0.29, 0.14], [-0.04, -0.29, 0.07], [0, -0.265, 0.07]], 0.0095, COLORS.black);
      // Manometer rechts am Schultergurt
      b.tube([[0.03, 0.27, 0.04], [0.07, 0.31, 0.08], [0.1, 0.22, 0.142], [0.108, 0.06, 0.155], [0.115, -0.07, 0.15]], 0.007, COLORS.black);
      b.cyl(0.036, 0.022, COLORS.black, [0.118, -0.105, 0.152], undefined, { seg: 24 }).cyl(0.028, 0.025, COLORS.white, [0.118, -0.105, 0.152], undefined, { seg: 24 }).line([0.118, -0.105, 0.1655], [0.133, -0.09, 0.1655], COLORS.red).cyl(0.004, 0.027, COLORS.black, [0.118, -0.105, 0.152], undefined, { seg: 10 });
      for (let i = 0; i < 7; i++) {
        const a = (-30 + i * 40) * DEG;
        b.line([0.118 + Math.cos(a) * 0.02, -0.105 + Math.sin(a) * 0.02, 0.1655], [0.118 + Math.cos(a) * 0.026, -0.105 + Math.sin(a) * 0.026, 0.1655]);
      }
    },

    // Schnittschutzjacke, orange, zusammengelegt mit Kragen und umgelegtem Ärmel
    'saw-jacket'(b) {
      cloth(b, [0.32, 0.055, 0.26], ORANGE, [0, -0.025, 0]);
      cloth(b, [0.3, 0.05, 0.25], ORANGE, [0, 0.018, 0]);
      cloth(b, [0.3, 0.05, 0.25], REFLEX, [0, 0.018, 0], { from: 0.32, to: 0.46 });
      cloth(b, [0.2, 0.04, 0.075], ORANGE, [0.015, 0.052, 0.035], { r: [0, 32, 0] });
      cloth(b, [0.2, 0.04, 0.075], REFLEX, [0.015, 0.052, 0.035], { from: 0.45, to: 0.62, r: [0, 32, 0] });
      cloth(b, [0.06, 0.045, 0.17], DARK, [-0.115, 0.045, -0.01]);
    },

    // Schnittschutzhose, schwarz, zusammengelegt mit übereinander liegenden Beinen
    'saw-trousers-black'(b) {
      cloth(b, [0.32, 0.05, 0.25], COLORS.black, [0, -0.028, 0]);
      cloth(b, [0.31, 0.045, 0.24], DARK, [0, 0.01, 0]);
      cloth(b, [0.27, 0.04, 0.12], COLORS.black, [0.012, 0.042, -0.05], { r: [0, 4, 0] });
      cloth(b, [0.27, 0.04, 0.12], COLORS.black, [0.012, 0.045, 0.055], { r: [0, -5, 0] });
      for (const [z, turn] of [[-0.05, 4], [0.055, -5]]) cloth(b, [0.27, 0.04, 0.12], ORANGE, [0.012, z < 0 ? 0.042 : 0.045, z], { from: 0.6, to: 0.7, r: [0, turn, 0] });
    },

    // Zwei Feuerwehrleinen im Beutel: das rote Modell mit Taschen und das dunkelblaue; das Vorschaubild zeigt beide
    'rescue-ropes-2'(b) {
      redRopeBag(b, -0.09);
      ropeBag(b, 0.09, 0, { length: 0.4 });
    },

    // Aufgestelltes Warndreieck
    'warning-triangle'(b) {
      triangle(b, 0.4);
      b.cyl(0.02, 0.02, COLORS.black, [0, 0.215, 0], undefined, { seg: 14 });
    },

    // Anhaltestab: runde Scheibe mit rotem Ring und Leuchte, weißer Griff
    'stop-paddle'(b) {
      b.cyl(0.085, 0.018, COLORS.white, [0, 0.07, 0], undefined, { seg: 32 }).ring(0.072, 0.011, COLORS.red, [0, 0.07, 0.008]).cyl(0.046, 0.034, 0xa3172a, [0, 0.07, 0], undefined, { seg: 26 });
      b.ring(0.025, 0.003, COLORS.red, [0, 0.07, 0.018]).cyl(0.015, 0.16, COLORS.white, [0, -0.09, 0], [90, 0, 0], { seg: 14 }).cyl(0.018, 0.05, COLORS.white, [0, -0.02, 0], [90, 0, 0], { front: 0.03, seg: 14 });
      b.box(0.012, 0.03, 0.01, COLORS.black, [0, -0.07, 0.014]);
    },

    // Weste Gruppenführer, an der Hüfte einmal nach hinten gefaltet, mit dem CO-Warngerät an der Brust; im Vorschaubild ganz ausgebreitet
    'command-vest'(b, preview = false) {
      if (preview) {
        vest(b);
        gasDetector(b, [0.4, -0.16, 0.08], [0, 0, 0], 2.2);
        return;
      }
      const top = b.empty();
      vest(top, true);
      gasDetector(top, [0.155, 0.155, 0.036], [0, 0, 0], 1.1);
      b.merge(top, [0, 0.02, 0.12], [-90, 0, 0]);
    },


    // Kühlerschutzmatte, schwarzes Planenstück, länglich zusammengerollt; im Vorschaubild ausgebreitet mit zehn Löchern und Haken
    'radiator-mat'(b, preview = false) {
      if (!preview) {
        b.cyl(0.045, 0.44, DARK, [0, 0, 0], [0, 90, 0], { seg: 26 }).box(0.44, 0.006, 0.03, COLORS.black, [0, 0.03, 0.034], [45, 0, 0]);
        for (const s of [-1, 1]) for (const r of [0.014, 0.027, 0.04]) b.ring(r, 0.003, COLORS.black, [s * 0.221, 0, 0], [0, 90, 0]);
        for (const x of [-0.13, 0.13]) b.ring(0.046, 0.004, COLORS.black, [x, 0, 0], [0, 90, 0]);
        return;
      }
      const holes = [];
      for (const x of [0.16, 0.25]) for (let i = 0; i < 5; i++) holes.push([x, -0.2 + i * 0.1, 0.032, 0.032]);
      plate(b, [[-0.42, -0.3], [0.42, -0.31], [0.42, 0.31], [-0.42, 0.3]], 0.008, DARK, undefined, undefined, holes);
      b.box(0.03, 0.61, 0.014, COLORS.black, [-0.405, 0, 0]).box(0.03, 0.62, 0.014, COLORS.black, [0.405, 0, 0]).line([-0.39, 0, 0.005], [0.12, 0.005, 0.005], COLORS.grey);
      for (const s of [-1, 1]) b.tube([[0.41, s * 0.29, 0.008], [0.43, s * 0.32, 0.012], [0.425, s * 0.35, 0.01], [0.405, s * 0.335, 0.008]], 0.005, COLORS.steel).cyl(0.008, 0.03, COLORS.steel, [-0.41, s * 0.31, 0], [90, 0, 0], { seg: 10 });
    },

    // Wagenheber: roter Stempelwagenheber mit gewölbter Sechskantkappe und Pumpe
    'bottle-jack'(b) {
      const x = 0;
      b.box(0.14, 0.03, 0.13, COLORS.red, [x, -0.1, 0]).box(0.11, 0.025, 0.1, COLORS.red, [x, -0.075, 0]).cyl(0.045, 0.12, COLORS.red, [x, -0.01, 0], [90, 0, 0], { seg: 26 }).cyl(0.047, 0.03, DARK, [x, -0.02, 0], [90, 0, 0], { seg: 26 });
      b.cyl(0.055, 0.035, COLORS.red, [x, 0.06, 0], [90, 0, 0], { seg: 26 }).cyl(0.052, 0.022, COLORS.red, [x, 0.088, 0], [90, 0, 0], { seg: 6 }).cyl(0.036, 0.016, COLORS.red, [x, 0.106, 0], [90, 0, 0], { front: 0.028, seg: 22 });
      // Pumpe mit Kolben und Aufnahme der Stange
      b.cyl(0.018, 0.06, COLORS.red, [x + 0.045, -0.05, 0.05], [90, 0, 0], { seg: 16 }).cyl(0.008, 0.12, COLORS.steel, [x + 0.045, 0.01, 0.05], [90, 0, 0], { seg: 12 }).box(0.05, 0.02, 0.02, COLORS.steel, [x + 0.045, 0.02, 0.055]).cyl(0.012, 0.02, COLORS.steel, [x + 0.045, -0.02, 0.05], [90, 0, 0], { seg: 6 });
    },

    // Kfz-Verbandskasten: weiche schwarze Tasche in Folie mit weißem Kreuz im Umriss
    'car-first-aid'(b) {
      cloth(b, [0.26, 0.09, 0.16], COLORS.black, [0, 0, 0], { r: [90, 0, 0] });
      const z = 0.049;
      const cross = [[-0.01, 0.03], [0.01, 0.03], [0.01, 0.01], [0.03, 0.01], [0.03, -0.01], [0.01, -0.01], [0.01, -0.03], [-0.01, -0.03], [-0.01, -0.01], [-0.03, -0.01], [-0.03, 0.01], [-0.01, 0.01]];
      cross.forEach(([x, y], i) => {
        const [u, v] = cross[(i + 1) % cross.length];
        b.box(Math.abs(u - x) + 0.004, Math.abs(v - y) + 0.004, 0.004, COLORS.white, [(x + u) / 2 - 0.075, (y + v) / 2 - 0.01, z]);
      });
      b.decal(0.17, 0.02, label('Kraftwagen-Verbandtasche'), [0.02, 0.045, z + 0.002]);
      for (const s of [-1, 1]) b.tube([[s * 0.122, -0.05, 0.02], [s * 0.128, 0, 0.03], [s * 0.12, 0.05, 0.02]], 0.004, COLORS.foil);
    },

    // Eiskratzer und Abzieher mit Schwamm
    'ice-scraper-set'(b) {
      plate(b, [[-0.07, 0.15], [0.07, 0.15], [0.055, 0.06], [0.018, 0], [0.018, -0.17], [-0.018, -0.17], [-0.018, 0], [-0.055, 0.06]], 0.022, DARK, [-0.13, 0, 0]);
      b.box(0.145, 0.025, 0.014, COLORS.red, [-0.13, 0.162, 0]);
      b.box(0.24, 0.035, 0.03, COLORS.black, [0.08, 0.13, 0]).box(0.25, 0.022, 0.008, COLORS.steel, [0.08, 0.158, 0]).box(0.23, 0.03, 0.035, 0x9fb5a8, [0.08, 0.1, 0]);
      b.cyl(0.016, 0.24, DARK, [0.08, -0.03, 0], [90, 0, 0], { seg: 14 });
    },

    // Teleskopstange zu Eiskratzer und Abzieher, Griff aus schwarzem Schaumstoff mit roten Ringen
    'telescopic-rod'(b) {
      b.cyl(0.014, 0.28, COLORS.steel, [-0.1, 0, 0], [0, 90, 0], { seg: 16 }).cyl(0.02, 0.2, COLORS.black, [0.13, 0, 0], [0, 90, 0], { seg: 18 });
      for (let i = 0; i < 6; i++) b.ring(0.0195, 0.002, COLORS.red, [0.045 + i * 0.034, 0, 0], [0, 90, 0]);
    },

    // Zwei Warnblinkleuchten mit kleinem Lampenfeld, eine orange, eine schwarz
    'flashers-slim'(b) {
      flasher(b, 0, 0.05, 0, ORANGE, COLORS.white, 0);
      flasher(b, 0, -0.06, 0, COLORS.black, COLORS.white, 0);
    },

    // Zwei gelbe Warnblinkleuchten mit großem Lampenfeld
    'flashers-yellow'(b) {
      for (const y of [-0.06, 0.05]) flasher(b, 0, y, 0, 0xf0a51e, ORANGE, 0);
    },

    // Bordwerkzeug in einer länglichen schwarzen Stofftasche, ein Ende umgeschlagen und mit Klett geschlossen
    'onboard-tools'(b) {
      cloth(b, [0.4, 0.085, 0.13], DARK, [-0.03, 0, 0]);
      cloth(b, [0.2, 0.1, 0.14], DARK, [0.12, 0.004, 0], { r: [0, 4, 0] });
      b.box(0.045, 0.006, 0.06, COLORS.black, [0.055, 0.052, 0.01], [0, 4, 0]).box(0.006, 0.05, 0.03, COLORS.black, [0.022, 0.01, 0.07]);
      b.tube([[-0.22, 0.01, 0.03], [-0.265, 0.015, 0.02], [-0.265, 0.015, -0.02], [-0.22, 0.01, -0.03]], 0.007, COLORS.black);
    },

    // Warndreieck im flachen gelben Kasten
    'warning-triangle-case'(b) {
      b.box(0.36, 0.14, 0.06, 0xe5b81c, [0, 0, 0]).box(0.38, 0.12, 0.05, 0xe5b81c, [0, 0, 0]).box(0.385, 0.01, 0.066, COLORS.ochre, [0, 0.02, 0]);
      b.box(0.2, 0.05, 0.004, COLORS.ochre, [-0.03, -0.025, 0.032]);
    }
  });
})();
