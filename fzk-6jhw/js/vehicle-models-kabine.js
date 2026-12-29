/**
 * Geräte und Bauform für die Mannschaftskabine des Gerätewagens 59/1 für die 3D-Ansicht der Fahrzeugkunde.
 * Aufbau und Regeln: siehe Kopf von js/vehicle-models-rc4.js.
 */
(function() {
  const { COLORS, plate, chequer, cloth } = window.Vehicle3D.kit;
  const PAINT = 0xd62b20; // Rot des Fahrzeugs
  const CRATE = 0x1f6fe0; // Blau der Kisten
  const SEAT = 0x3a4048;
  const SEAT_LIGHT = 0x565e69;
  const DARK = 0x2b323b;
  const LAMP = 0xf2d21b; // Gelb der Handlampen
  const ORANGE = 0xf2791b;
  const STRAP = 0x2456c8;
  const GREEN = 0x3f7a4c;
  const WOOL = 0x8b8279;
  const REFLEX = 0xe9f2a0;
  const VEST = 0xd9f020; // Leuchtstreifen der Weste
  const HOLE = 0x12161b; // offene Ablagen
  const GLOVE = 0x3fa9dc;
  const GLOVE_BOX = 0x2f4f8f;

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

  Object.assign(window.Vehicle3D.kit, { vest, gasDetector, cord, radioKeys, radioTop }); // auch für js/vehicle-models-mzf-kabine.js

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

    // Handlampe mit rundem Kopf, steht aufrecht
    'hand-lamp'(b) {
      b.box(0.055, 0.2, 0.05, LAMP, [0, -0.03, 0]).box(0.06, 0.05, 0.06, COLORS.black, [0, -0.12, 0]).box(0.02, 0.11, 0.006, COLORS.black, [0, -0.03, 0.028]);
      b.cyl(0.036, 0.05, COLORS.black, [0, 0.095, 0], [90, 0, 0], { seg: 20 }).cyl(0.046, 0.045, LAMP, [0, 0.14, 0], [90, 0, 0], { seg: 8 }).cyl(0.036, 0.006, COLORS.white, [0, 0.164, 0], [90, 0, 0], { seg: 20 });
      b.box(0.035, 0.018, 0.006, 0x7a1f3d, [0, 0.095, 0.035]).cyl(0.012, 0.02, COLORS.black, [0.042, 0.095, 0], [0, 90, 0]);
    },

    // Zwei Handlampen nebeneinander; im Vorschaubild eine
    'hand-lamps-2'(b, preview = false) {
      for (const x of preview ? [0] : [-0.07, 0.07]) b.model('hand-lamp', [x, 0, 0]);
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

    // Atemschutzgerät: Flasche im dunkelblauen Überzug, schwarze Trage mit Bebänderung, Lungenautomat und Manometer
    'breathing-apparatus'(b) {
      b.cyl(0.085, 0.44, 0x26324a, [0, 0.04, -0.06], [90, 0, 0], { seg: 28 }).cyl(0.06, 0.05, 0x26324a, [0, 0.285, -0.06], [90, 0, 0], { seg: 24 }).box(0.03, 0.2, 0.004, COLORS.white, [-0.05, 0.12, 0.012]);
      plate(b, [[-0.1, -0.3], [0.1, -0.3], [0.13, -0.18], [0.09, 0.02], [0.11, 0.24], [0.05, 0.3], [-0.05, 0.3], [-0.11, 0.24], [-0.09, 0.02], [-0.13, -0.18]], 0.025, COLORS.black, [0, 0, 0.045]);
      for (const s of [-1, 1]) {
        b.tube([[s * 0.05, 0.27, 0.06], [s * 0.085, 0.2, 0.12], [s * 0.09, 0.05, 0.13], [s * 0.1, -0.12, 0.08]], 0.02, DARK);
        b.box(0.035, 0.03, 0.02, COLORS.steel, [s * 0.09, 0.02, 0.152]).tube([[s * 0.12, -0.2, 0.06], [s * 0.15, -0.23, 0.11], [s * 0.06, -0.25, 0.13]], 0.016, COLORS.black);
      }
      b.tube([[-0.05, 0.3, 0.05], [-0.03, 0.34, 0.08], [0.03, 0.34, 0.08], [0.05, 0.3, 0.05]], 0.01, 0xc9a86a);
      b.box(0.3, 0.03, 0.01, STRAP, [0, 0.08, 0.158]).box(0.06, 0.04, 0.02, COLORS.black, [0, -0.25, 0.14]);
      b.cyl(0.045, 0.05, GREEN, [0.1, -0.1, 0.13], [0, 20, 0], { seg: 20 }).cyl(0.03, 0.06, COLORS.black, [0.1, -0.1, 0.135], [0, 20, 0], { seg: 18 });
      b.tube([[0.1, -0.12, 0.12], [0.18, -0.22, 0.12], [0.14, -0.34, 0.1], [0.02, -0.33, 0.06]], 0.011, COLORS.black).tube([[-0.08, 0.1, 0.13], [-0.13, -0.05, 0.14], [-0.12, -0.18, 0.14]], 0.009, COLORS.black);
      b.cyl(0.034, 0.02, COLORS.black, [-0.12, -0.21, 0.14], undefined, { seg: 22 }).cyl(0.026, 0.023, COLORS.white, [-0.12, -0.21, 0.14], undefined, { seg: 22 }).line([-0.12, -0.21, 0.153], [-0.105, -0.195, 0.153]);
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

    // Zwei Feuerwehrleinen im Beutel, einer rot, einer dunkelblau; liegen entlang z
    'rescue-ropes-2'(b, preview = false) {
      for (const [x, color] of preview ? [[0, COLORS.red]] : [[-0.09, COLORS.red], [0.09, 0x26324a]]) {
        b.cyl(0.075, 0.4, color, [x, 0, 0], undefined, { seg: 24 });
        for (const z of [-0.12, 0.02, 0.16]) b.ring(0.0755, 0.006, REFLEX, [x, 0, z]).ring(0.0755, 0.005, COLORS.white, [x, 0, z + 0.014]);
        b.cyl(0.05, 0.03, color, [x, 0, 0.21], undefined, { seg: 20 }).ring(0.02, 0.004, COLORS.steel, [x, 0.03, 0.235]);
        b.tube([[x, 0.075, -0.15], [x + 0.03, 0.12, -0.05], [x + 0.03, 0.12, 0.05], [x, 0.075, 0.15]], 0.008, COLORS.black);
      }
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
    },

    // Zwei Wolldecken, graubraun mit hellen Streifen, je einmal umgeschlagen
    'wool-blankets-2'(b) {
      for (const [y, x] of [[-0.05, 0], [0.05, 0.012]]) {
        for (const q of [-0.024, 0.022]) {
          const size = [0.39 - Math.abs(q) * 0.3, 0.056, 0.33];
          cloth(b, size, WOOL, [x, y + q, 0]);
          for (const [from, to] of [[-0.62, -0.52], [0, 0.04], [0.1, 0.16], [0.22, 0.26], [0.56, 0.66]]) cloth(b, size, COLORS.foil, [x, y + q, 0], { from, to });
        }
      }
    }
  });
})();
