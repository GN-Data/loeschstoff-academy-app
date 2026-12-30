/**
 * Geräte und Bauformen der Fahrerseite des Löschfahrzeugs 41/1 (G1, G3, G5 und Klappfach) für die 3D-Ansicht der Fahrzeugkunde.
 * Aufbau und Regeln: siehe Kopf von js/vehicle-models-rc4.js.
 */
(function() {
  const { COLORS, DEG, coil, plate, chequer, cloth, rounded, loft, band, standingLight, coupling, hoseRoll, spareBottle, greyStretcher } = window.Vehicle3D.kit;
  const DARK = 0x2b323b;
  const RED = 0xd62b20;
  const CRIMSON = 0xa81f2e; // rotes Nylon der Taschen
  const ORANGE = 0xff6a1c;
  const SHELL = 0xf2641a; // Kunststoff der Korbtrage
  const NEON = 0xdbe52c;
  const WOOD = 0xc99657;
  const TIMBER = 0xa9774a; // Rüstholz
  const TUB = 0x7d858d; // graue Kunststoffwanne
  const CANVAS = 0xe9e3d2;
  const STRAP = 0x2456c8; // blaue Haltegurte
  const TOOL_BLUE = 0x2d5f86;
  const HOSE = 0xece6d6;
  const PURPLE = 0xa8328f; // Kennzeichnung der Kupplungen
  const GREEN = 0x1f8a4c;
  const SHEET = 0xe4e8ec; // hell lackiertes Blech
  const STEEL_DARK = 0x8d9298; // Schäkel
  const CLOTH = 0xefeadd; // Tuch der Rauchschutzvorhänge
  const CHOCK = 0xf4f6f7; // weißer Kunststoff der Unterlegkeile
  const HANDLE_BLUE = 0x2f86d6; // Handräder der Atemluftflaschen

  // ---------- Bausteine ----------

  // Kasten aus seinen Grenzen in x, y und z
  const block = (b, [x0, x1], [y0, y1], [z0, z1], color) => b.box(x1 - x0, y1 - y0, z1 - z0, color, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);

  // Abgerundetes Rechteck w × h mit Mitte (x, y)
  const round = (w, h, r, x = 0, y = 0) => rounded([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], r);

  // Zeichnet draw als eigenes Teil an p mit Drehung r
  function part(b, p, r, draw) {
    const g = b.empty();
    draw(g);
    b.merge(g, p, r);
    return b;
  }

  // Schwarzer Klappgriff auf dunkler Platte, Außenseite nach +z
  function recessedGrip(b, p, w = 0.13) {
    b.box(w, 0.08, 0.008, DARK, p).box(w * 0.72, 0.045, 0.01, COLORS.black, [p[0], p[1], p[2] + 0.003]).box(w * 0.66, 0.018, 0.02, DARK, [p[0], p[1] + 0.006, p[2] + 0.012]);
  }

  // Auszug: Boden aus Riffelblech, glatte Blende mit schwarzem Griff und Drehknopf; Ursprung unten in der Mitte, vorn ist +z
  function slide(b, w, h, d, { side = 0.05 } = {}) {
    b.box(w, 0.014, d, COLORS.steel, [0, 0.007, 0]);
    chequer(b, w - 0.04, d - 0.06, (u, v) => [u - w / 2 + 0.02, 0.015, v - d / 2 + 0.03], 0.11);
    for (const s of [-1, 1]) b.box(0.014, side, d, COLORS.alu, [s * w / 2, side / 2, 0]);
    b.box(w, side, 0.014, COLORS.alu, [0, side / 2, 0.007 - d / 2]).box(w + 0.03, h, 0.02, COLORS.alu, [0, h / 2, d / 2 - 0.01]);
    latch(b, [0, h / 2, d / 2]);
  }

  // Griffleiste eines Auszugs mit rundem Knopf in der Mitte
  function latch(b, [x, y, z]) {
    plate(b, [[-0.17, -0.01], [-0.15, 0.012], [0.15, 0.012], [0.17, -0.01], [0.05, -0.018], [-0.05, -0.018]], 0.02, DARK, [x, y, z + 0.012]);
    b.cyl(0.02, 0.012, COLORS.steel, [x, y, z + 0.028]);
  }

  // Riffelblechkiste ohne Deckel; Ursprung unten in der Mitte, back ist die Höhe der Rückwand
  function openBox(b, w, h, d, back = h) {
    b.box(w, 0.01, d, COLORS.steel, [0, 0.005, 0]).box(w, h, 0.01, COLORS.alu, [0, h / 2, d / 2]).box(w, back, 0.01, COLORS.alu, [0, back / 2, -d / 2]);
    for (const s of [-1, 1]) {
      plate(b, [[-d / 2, 0], [d / 2, 0], [d / 2, back], [-d / 2, h]], 0.01, COLORS.alu, [s * w / 2, 0, 0], [0, 90, 0]);
      chequer(b, d, h, (u, v) => [s * (w / 2 + 0.006), v, u - d / 2], 0.06);
    }
    chequer(b, w, h, (u, v) => [u - w / 2, v, d / 2 + 0.006], 0.06);
  }

  // Blauer Haltegurt waagerecht vor einem Gerät, mit Metallschnalle und gelben Zeichen
  function beltFront(b, x0, x1, y, z) {
    b.box(x1 - x0, 0.045, 0.006, STRAP, [(x0 + x1) / 2, y, z]).box(0.045, 0.055, 0.012, COLORS.steel, [x0 + 0.05, y, z + 0.004]);
    const count = Math.max(1, Math.floor((x1 - x0) / 0.17));
    for (let i = 0; i < count; i++) beltMark(b, [x0 + 0.08 + (i + 0.5) * (x1 - x0 - 0.08) / count, y, z + 0.004]);
  }

  // Gelbes S auf einem blauen Haltegurt
  const beltMark = (b, [x, y, z]) => b.line([x + 0.013, y + 0.01, z], [x - 0.008, y + 0.007, z], COLORS.yellow).line([x - 0.008, y + 0.007, z], [x + 0.008, y - 0.007, z], COLORS.yellow).line([x + 0.008, y - 0.007, z], [x - 0.013, y - 0.01, z], COLORS.yellow);

  // Schwarzes Hohlstrahlrohr entlang x, Strahlkopf bei +x: head ist die Farbe des Kopfs, lever die des Hebels, grip die des Pistolengriffs (ohne = kein Griff); loop macht aus dem Hebel einen Bügel
  function hollowNozzle(b, p, r, { head = COLORS.black, lever = COLORS.black, grip, loop = false } = {}) {
    part(b, p, r, (g) => {
      const along = [0, 90, 0];
      g.cyl(0.031, 0.17, COLORS.black, [0, 0, 0], along).cyl(0.035, 0.05, DARK, [-0.01, 0, 0], along).cyl(0.034, 0.022, COLORS.grey, [0.045, 0, 0], along).cyl(0.036, 0.03, COLORS.black, [0.07, 0, 0], along);
      g.cyl(0.043, 0.045, head, [0.108, 0, 0], along, { front: 0.049 }).cyl(0.036, 0.004, DARK, [0.132, 0, 0], along).cyl(0.016, 0.006, COLORS.black, [0.134, 0, 0], along);
      for (let i = 0; i < 10; i++) g.box(0.03, 0.012, 0.012, head, [0.115, Math.cos(i * 36 * DEG) * 0.046, Math.sin(i * 36 * DEG) * 0.046], [i * 36, 0, 0]);
      coupling(g, 0.05, [-0.098, 0, 0], [0, -90, 0]);
      for (const s of [-1, 1]) g.cyl(0.013, 0.01, COLORS.steel, [-0.012, 0, s * 0.043]);
      if (loop) g.tube([[-0.012, 0, 0.042], [0.005, 0.05, 0.042], [0.03, 0.095, 0.036], [0.035, 0.105, 0], [0.03, 0.095, -0.036], [0.005, 0.05, -0.042], [-0.012, 0, -0.042]], 0.009, lever);
      else for (const s of [-1, 1]) g.box(0.115, 0.024, 0.01, lever, [0.02, 0.042, s * 0.041], [0, 0, 52]);
      if (!loop) g.box(0.035, 0.024, 0.09, lever, [0.052, 0.083, 0], [0, 0, 52]);
      if (grip !== undefined) plate(g, rounded([[-0.032, 0], [0.012, 0], [0.004, -0.045], [0.0, -0.085], [0.004, -0.125], [-0.04, -0.125], [-0.036, -0.06]], 0.01), 0.03, grip, [0, -0.026, 0]);
    });
  }

  // Boden eines Klappfachs, hinten schräg wie die Klappe; s = 1 links, s = -1 rechts, end ist das hintere Ende
  function flapFloor(b, s, end) {
    const [z0, z1, bend] = [0.74, 1.24, end - 0.42];
    const [mid, turn] = [(z0 + z1) / 2, Math.atan2(0.166, 0.41) / DEG];
    b.box(bend - 2.11, 0.012, z1 - z0, COLORS.steel, [s * (bend + 2.11) / 2, 0.546, mid]).box(0.442, 0.012, z1 - z0, COLORS.steel, [s * (bend + 0.205), 0.629, mid], [0, 0, s * turn]);
    b.box(end - 2.12, 0.29, 0.01, COLORS.alu, [s * (end + 2.12) / 2, 0.855, z0 + 0.005]).box(bend - 2.1, 0.17, 0.01, COLORS.alu, [s * (bend + 2.1) / 2, 0.63, z0 + 0.005]);
    chequer(b, bend - 2.12, 0.48, (u, v) => [s * (2.12 + u), 0.554, z0 + 0.01 + v], 0.09);
    chequer(b, 0.4, 0.48, (u, v) => [s * (bend + 0.01 + u), 0.561 + u * 0.405, z0 + 0.01 + v], 0.09);
    chequer(b, end - 2.14, 0.24, (u, v) => [s * (2.13 + u), 0.75 + v, z0 + 0.012], 0.09);
    // Ovales Griffloch in der Wand am Rad
    plate(b, round(0.1, 0.035, 0.017), 0.004, COLORS.black, [s * 2.124, 0.93, 1.05], [0, 90, 0]);
  }

  // B-Schlauch im Klappfach: flache ovale Rolle, das lose Ende liegt darüber und steckt in einer Kupplung, die neben der Rolle steht.
  // s = 1: Kupplung rechts, s = -1: Kupplung links; feed zeichnet dazu das andere Ende auf der Gegenseite
  function flapHose(b, color, s, feed) {
    part(b, [0, 0, 0], [38, 0, s * 6], (g) => {
      const turns = 7;
      const at = (i) => { const [a, r] = [i / 16 * Math.PI * 2, 0.045 + i / (turns * 16) * 0.115]; return [Math.cos(a) * r * s, 0, Math.sin(a) * r * 0.72]; };
      for (let k = 0; k < turns; k++) band(g, Array.from({ length: 17 }, (_, i) => at(k * 16 + i)), 0.1, 0.0115, k % 2 ? color : shade(color), [0, 1, 0]);
    });
    const end = s > 0 ? 0.29 : 0.25; // rechts ist das Fach kürzer
    band(b, [[-s * 0.13, 0.06, 0.06], [-s * 0.08, 0.13, 0.05], [s * 0.04, 0.165, 0.04], [s * (end - 0.115), 0.15, 0.04], [s * (end - 0.025), 0.09, 0.04], [s * end, 0.02, 0.04]], 0.105, 0.012, color, [0, 0.12, 1]);
    b.cyl(0.05, 0.05, DARK, [s * end, 0.012, 0.04], [90, 0, 0]);
    coupling(b, 0.07, [s * end, -0.03, 0.04], [90, 0, 0], PURPLE);
    if (feed) {
      band(b, [[-s * 0.1, -0.05, -0.09], [-s * 0.17, -0.02, -0.07], [-s * 0.215, -0.035, -0.02]], 0.1, 0.012, color, [0, 1, 0.2]);
      coupling(b, 0.066, [-s * 0.235, -0.04, 0.0], [0, -s * 80, 0], PURPLE);
    }
  }

  // Etwas dunklerer Ton derselben Farbe für jede zweite Lage
  const shade = (color) => [16, 8, 0].reduce((sum, bit) => sum + (Math.round((color >> bit & 255) * 0.9) << bit), 0);

  // Sack entlang y aus runden Querschnitten [y, rx, rz]
  function sack(b, rows, color, sides = 20) {
    loft(b, rows.map(([y, rx, rz], k) => Array.from({ length: sides }, (_, i) => {
      const a = i / sides * Math.PI * 2;
      const wave = 1 + Math.sin(i * 2.6 + k * 1.7) * 0.025;
      return [Math.cos(a) * rx * wave, y, Math.sin(a) * rz * wave];
    })), color);
  }

  // Ring aus Gurtband um einen Sack auf der Höhe y
  const sackBand = (b, y, rx, rz, h, color) => sack(b, [[y - h / 2, rx, rz], [y + h / 2, rx, rz]], color, 24);

  // ---------- Geräte G1 ----------

  // Graue Kunststoffwanne, lang entlang z; Ursprung unten in der Mitte
  function tub(b, w, h, d) {
    const ring = (kw, kd, y) => round(w * kw, d * kd, 0.05).map(([x, z]) => [x, y, z]);
    loft(b, [ring(0.88, 0.92, 0), ring(0.95, 0.965, h - 0.03), ring(1, 1, h - 0.028), ring(1, 1, h), ring(0.92, 0.945, h), ring(0.85, 0.895, 0.012)], TUB);
    for (const s of [-1, 1]) for (const k of [-0.3, 0, 0.3]) b.line([s * w * 0.448, 0.01, k * d], [s * w * 0.476, h - 0.035, k * d]);
    for (const s of [-1, 1]) for (const k of [-0.25, 0.25]) b.line([k * w, 0.01, s * d * 0.462], [k * w, h - 0.035, s * d * 0.484]);
  }

  // Rote Tasche einer Fluchthaube mit blauem Band, liegt flach
  function hoodPouch(b, p, turn = 0) {
    part(b, p, [0, turn, 0], (g) => {
      cloth(g, [0.29, 0.1, 0.21], CRIMSON, [0, 0, 0]);
      g.line([-0.12, 0.05, 0.02], [0.12, 0.053, 0.03], 0x7d1420).line([-0.1, 0.045, -0.06], [0.05, 0.05, -0.05], 0x7d1420);
      g.tube([[-0.11, 0.05, 0.08], [-0.02, 0.063, 0.04], [0.05, 0.06, -0.03], [0.1, 0.055, 0.02], [0.06, 0.062, 0.07], [0.0, 0.06, 0.0], [-0.06, 0.055, -0.08]], 0.006, STRAP);
    });
  }

  // Handpumpe mit T-Griff, Fußbügel und klarem Schlauch, steht entlang y
  function footPump(b) {
    b.cyl(0.032, 0.26, COLORS.steel, [0, 0, 0], [90, 0, 0]).cyl(0.036, 0.02, DARK, [0, 0.13, 0], [90, 0, 0]).cyl(0.037, 0.025, DARK, [0, -0.13, 0], [90, 0, 0]);
    b.cyl(0.007, 0.13, COLORS.grey, [0, 0.2, 0], [90, 0, 0]).cyl(0.013, 0.1, COLORS.steel, [0, 0.265, 0], [0, 90, 0]);
    b.tube([[0, -0.14, 0], [-0.045, -0.18, 0], [-0.045, -0.24, 0], [0.045, -0.24, 0], [0.045, -0.18, 0], [0, -0.14, 0]], 0.007, 0x7a3b2c);
    b.tube([[0.02, -0.14, 0.02], [0.1, -0.22, 0.03], [0.2, -0.16, 0.03], [0.21, 0.02, 0.02], [0.11, 0.14, 0.02], [-0.04, 0.12, 0.035], [-0.1, 0.02, 0.03]], 0.008, 0xf3c79a);
  }

  // Kletterhelm in Leuchtgelb mit grauen Reflexstreifen und Lüftungsschlitzen, vorn ist +z
  function helmet(b, p, turn) {
    part(b, p, [0, turn, 0], (g) => {
      const { T } = g;
      const at = (a, h, k = 1) => [Math.sin(a) * Math.cos(h) * 0.108 * k, Math.sin(h) * 0.135 * k, Math.cos(a) * Math.cos(h) * 0.138 * k];
      g.add(new T.SphereGeometry(1, 30, 16, 0, Math.PI * 2, 0, Math.PI * 0.55).scale(0.108, 0.135, 0.138), NEON, [0, 0, 0], undefined, false);
      loft(g, [0, 1].map((i) => Array.from({ length: 28 }, (_, k) => { const a = k / 28 * Math.PI * 2; return [Math.sin(a) * 0.112, -0.03 + i * 0.018, Math.cos(a) * 0.143]; })), NEON);
      g.tube(Array.from({ length: 24 }, (_, k) => { const a = k / 24 * Math.PI * 2; return [Math.sin(a) * 0.1, -0.036, Math.cos(a) * 0.13]; }), 0.008, DARK, true);
      for (const s of [-1, 1]) {
        // Schlitze oben an der Seite, darunter ein grauer Reflexstreifen
        for (let i = 0; i < 4; i++) g.tube([at(s * (0.75 + i * 0.4), 0.75, 1.005), at(s * (0.8 + i * 0.4), 0.98, 1.005)], 0.008, DARK);
        for (const [a, c] of [[0.9, 1.5], [1.75, 2.3]]) band(g, [at(s * a, 0.34, 1.01), at(s * (a + c) / 2, 0.36, 1.012), at(s * c, 0.34, 1.01)], 0.035, 0.004, 0xc9ced2, [0, 1, 0]);
      }
      g.tube([at(1.3, -0.15), [0.07, -0.14, 0.05], [0, -0.17, 0.07], [-0.07, -0.14, 0.05], at(-1.3, -0.15)], 0.006, DARK);
    });
  }

  // Schwarzer Hartschalenkoffer mit Metallrahmen, liegt flach; Griff vorn (+z), Ursprung in der Mitte
  function hardCase(b, w, h, d) {
    for (const s of [-1, 1]) {
      const ring = (k, y) => round(w * k, d * k, 0.05).map(([x, z]) => [x, s * y, z]);
      loft(b, [ring(1, 0.01), ring(1, h / 2 - 0.02), ring(0.94, h / 2)], DARK);
      // Eckverstärkungen
      for (const x of [-1, 1]) for (const z of [-1, 1]) b.line([x * w * 0.33, s * (h / 2 + 0.001), z * d * 0.46], [x * w * 0.46, s * (h / 2 + 0.001), z * d * 0.3], COLORS.grey);
    }
    loft(b, [-0.012, 0.012].map((y) => round(w * 1.012, d * 1.014, 0.05).map(([x, z]) => [x, y, z])), COLORS.alu);
    b.add(new b.T.CircleGeometry(1, 28).scale(0.035, 0.022, 1), COLORS.steel, [0, h / 2 + 0.002, 0], [-90, 0, 0], false);
    b.tube([[-0.07, 0.02, d / 2], [-0.065, 0.02, d / 2 + 0.04], [0.065, 0.02, d / 2 + 0.04], [0.07, 0.02, d / 2]], 0.01, COLORS.black);
    for (const s of [-1, 1]) b.box(0.05, 0.05, 0.014, COLORS.steel, [s * w * 0.34, 0, d / 2 + 0.006]);
    b.box(0.09, 0.018, 0.004, COLORS.white, [0, -0.01, d / 2 + 0.009]);
  }

  // Akkuschrauber, steht auf dem Akku, Bohrfutter nach +x
  function drill(b, p, turn = [0, 0, 0]) {
    part(b, p, turn, (g) => {
      g.cyl(0.032, 0.13, TOOL_BLUE, [0, 0.1, 0], [0, 90, 0]).cyl(0.026, 0.05, DARK, [0.09, 0.1, 0], [0, 90, 0], { front: 0.018 }).cyl(0.006, 0.05, COLORS.steel, [0.135, 0.1, 0], [0, 90, 0]);
      plate(g, rounded([[-0.03, -0.03], [0.012, -0.03], [0.03, 0.085], [-0.02, 0.085]], 0.01), 0.036, TOOL_BLUE);
      g.box(0.1, 0.045, 0.065, DARK, [0, -0.045, 0]).box(0.012, 0.028, 0.012, RED, [0.026, 0.055, 0]);
    });
  }

  // Handfräse mit langem Körper und Fräser vorn, Achse entlang x
  function millingTool(b, p, turn = [0, 0, 0]) {
    part(b, p, turn, (g) => {
      g.cyl(0.032, 0.17, 0x1f7f88, [-0.05, 0, 0], [0, 90, 0]).cyl(0.034, 0.03, DARK, [-0.14, 0, 0], [0, 90, 0]).cyl(0.026, 0.09, COLORS.steel, [0.08, 0, 0], [0, 90, 0], { front: 0.014 });
      g.cyl(0.004, 0.07, COLORS.steel, [0.155, 0, 0], [0, 90, 0]).cyl(0.009, 0.025, COLORS.grey, [0.185, 0, 0], [0, 90, 0]);
      g.tube([[-0.155, 0, 0], [-0.2, 0.01, 0.01], [-0.23, -0.03, 0.05], [-0.18, -0.03, 0.09], [-0.08, -0.03, 0.08]], 0.006, DARK);
    });
  }

  // Verteiler C-CC mit zwei Kugelhähnen, liegt flach; Eingang nach +z
  function manifoldC(b, p, turn) {
    part(b, p, turn, (g) => {
      g.cyl(0.028, 0.08, RED, [0, 0, 0.03]);
      coupling(g, 0.048, [0, 0, 0.09]);
      for (const s of [-1, 1]) {
        g.cyl(0.027, 0.11, RED, [s * 0.035, 0, -0.045], [0, s * -40, 0]).cyl(0.03, 0.04, RED, [s * 0.05, 0.02, -0.06], [90, 0, 0]);
        coupling(g, 0.044, [s * 0.082, 0, -0.1], [0, 180 - s * 40, 0]);
        g.cyl(0.018, 0.02, COLORS.steel, [s * 0.05, 0.045, -0.06], [90, 0, 0]).tube([[s * 0.05, 0.055, -0.06], [s * 0.045, 0.075, -0.09], [s * 0.03, 0.09, -0.16]], 0.008, COLORS.steel).add(new g.T.SphereGeometry(0.013, 12, 8), COLORS.steel, [s * 0.03, 0.09, -0.165], undefined, false);
      }
    });
  }

  // Oranger Schlauch in ovalen Lagen, hochkant stehend, liegt in der Ebene x/z; hx und hz sind die halben Maße
  function hoseLoops(b, [x, z], hx, hz, layers, turn = 0) {
    part(b, [x, 0, z], [0, turn, 0], (g) => {
      for (let i = 0; i < layers; i++) {
        const [rx, rz] = [hx - i * 0.024, hz - i * 0.024];
        const at = (k) => { const a = k / 20 * Math.PI * 2; return [Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.8 * rx, 0, Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.62 * rz]; };
        const ring = Array.from({ length: 20 }, (_, k) => at(k));
        band(g, [...ring, ring[0]], 0.062, 0.019, i % 2 ? 0xff9a5c : 0xff8544, [0, 1, 0]);
        ring.forEach((p, k) => { const q = ring[(k + 1) % 20]; if (k % 2) g.line([p[0], 0.0325, p[2]], [q[0], 0.0325, q[2]], NEON); });
      }
    });
  }

  // Schwarzer Klettgurt um ein Schlauchbündel mit gelbem Ende, quer entlang x
  function packStrap(b, x, z, w, turn = 0) {
    part(b, [x, 0, z], [0, turn, 0], (g) => {
      g.box(w, 0.006, 0.05, DARK, [0, 0.036, 0]).box(w, 0.006, 0.05, DARK, [0, -0.035, 0]);
      for (const s of [-1, 1]) g.box(0.006, 0.076, 0.05, DARK, [s * w / 2, 0, 0]);
      g.box(0.03, 0.007, 0.04, NEON, [w / 2 - 0.02, 0.0385, 0]);
    });
  }

  // Dunkle Absperrstange entlang y mit geringelter Öse am Ende
  function ironStake(b, x, z, length, turn) {
    part(b, [x, 0, z], [0, turn, 0], (g) => {
      g.cyl(0.007, length, 0x3a3536, [0, 0, 0], [90, 0, 0]).cyl(0.007, 0.03, 0x3a3536, [0, -length / 2 - 0.014, 0], [90, 0, 0], { front: 0.001 });
      g.tube([[0, length / 2, 0], [0.004, length / 2 + 0.03, 0], [0.03, length / 2 + 0.05, 0.004], [0.045, length / 2 + 0.025, 0.008], [0.025, length / 2, 0.012], [0.004, length / 2 + 0.012, 0.016]], 0.007, 0x3a3536);
    });
  }

  // Holzkeil hochkant, die breite Seite nach vorn: unten dick mit Bohrung, nach oben dünner; w ist die Breite, t die Dicke am unteren Ende
  function wedge(b, p, turn, h, w, t, color = TIMBER) {
    part(b, p, turn, (g) => {
      const cut = (y, d) => [[-w / 2, y, -t / 2], [w / 2, y, -t / 2], [w / 2, y, d - t / 2], [-w / 2, y, d - t / 2]];
      loft(g, [cut(0, t), cut(h * 0.3, t), cut(h, t * 0.35)], color);
      // Bohrung und Maserung auf der Vorderseite
      g.cyl(0.016, 0.004, 0x4a2f1a, [0, h * 0.24, t / 2 + 0.001]).ring(0.017, 0.002, 0x6f4a2a, [0, h * 0.24, t / 2 + 0.002]);
      for (const x of [-0.33, -0.1, 0.18, 0.36]) g.line([w * x, h * 0.34, t / 2 + 0.001], [w * (x + 0.05), h * 0.96, -t * 0.12 + 0.001], 0x6f4a2a);
    });
  }

  // Schnittholz stehend mit Jahresringen an der Stirnseite oben
  function timber(b, x, z, top, w, d, turn = 0) {
    part(b, [x, top - 0.1, z], [0, turn, 0], (g) => {
      g.box(w, 0.2, d, TIMBER, [0, 0, 0]).box(w - 0.004, 0.003, d - 0.004, 0xc89a64, [0, 0.1, 0]);
      for (const k of [0.3, 0.55, 0.8]) g.tube(Array.from({ length: 7 }, (_, i) => { const a = i * 30 * DEG; return [Math.cos(a) * w * k * 0.5, 0.102, d / 2 - Math.sin(a) * d * k]; }), 0.0012, 0x8a5f36);
    });
  }

  // ---------- Geräte G3, G5 und Klappfach ----------

  // Getränkekasten ohne Beschriftung mit Griffloch; Ursprung unten in der Mitte
  function drinkCrate(b, p, w, h, d) {
    part(b, p, [0, 0, 0], (g) => {
      g.box(w, h, d, GREEN, [0, h / 2, 0]).box(w - 0.03, 0.004, d - 0.03, DARK, [0, h + 0.001, 0]);
      for (const s of [-1, 1]) {
        g.box(w + 0.012, 0.03, 0.012, GREEN, [0, h - 0.015, s * d / 2]).box(w + 0.012, 0.03, 0.012, GREEN, [0, 0.015, s * d / 2]).box(0.11, 0.035, 0.004, DARK, [0, h - 0.065, s * (d / 2 + 0.002)]);
        g.box(w * 0.62, h * 0.38, 0.004, 0x2f9d5c, [0, h * 0.36, s * (d / 2 + 0.002)]);
      }
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) g.cyl(0.016, 0.03, COLORS.yellow, [(i - 1.5) * w * 0.22, h + 0.01, (j - 1) * d * 0.28], [90, 0, 0]);
    });
  }

  // Langer Schlauchtragekorb aus Draht mit C-Schläuchen in Buchten, Breite entlang x; Mitte bei 0
  function hoseBasket(b, z, detail) {
    const [w, h, d] = [0.68, 0.46, 0.155];
    part(b, [0, 0, z], [0, 0, 0], (g) => {
      // Schlauchlagen: gestapelt mit Wellen, an den Enden umgelegt
      const layers = detail ? 13 : 7;
      for (let i = 0; i < layers; i++) {
        const y = -h / 2 + 0.03 + i * (h - 0.1) / layers;
        const lean = Math.sin(i * 1.3) * 0.02;
        const x1 = w / 2 - 0.035;
        band(g, [[-x1, y + 0.012, 0], [-x1 * 0.5, y + lean, 0], [0, y + 0.004, 0], [x1 * 0.5, y - lean + 0.01, 0], [x1, y + 0.014, 0]], d * 0.86, detail ? 0.02 : 0.036, i % 3 === 1 ? 0xdcd5c2 : HOSE, [0, 0, 1]);
        if (detail && i % 2) for (const s of [-1, 1]) g.cyl(0.021, d * 0.84, i % 4 === 1 ? HOSE : 0xdcd5c2, [s * x1, y + 0.028, 0]);
      }
      // Kupplungen mit lila Ring schauen vorn heraus
      if (detail) {
        for (const [x, y, turn] of [[-0.18, -0.13, 25], [0.2, -0.05, -20], [-0.29, -0.2, 10]]) coupling(g, 0.036, [x, y, d / 2 - 0.004], [0, turn, 0], PURPLE);
        band(g, [[-0.26, 0.12, d / 2 - 0.02], [-0.1, 0.02, d / 2], [0.02, 0.1, d / 2 - 0.01], [0.16, 0.15, d / 2 - 0.02]], 0.05, 0.008, HOSE, [0.3, 1, 0]);
      }
      // Rahmen aus Rohr vorn und hinten, Zickzackdraht und Griffblech oben
      for (const s of [-1, 1]) {
        const at = s * d / 2;
        g.tube([[-w / 2, h / 2, at], [-w / 2, -h / 2 + 0.04, at], [-w / 2 + 0.03, -h / 2, at], [w / 2 - 0.03, -h / 2, at], [w / 2, -h / 2 + 0.04, at], [w / 2, h / 2 - 0.03, at], [w / 2 - 0.04, h / 2, at], [-w / 2, h / 2, at]], 0.007, COLORS.steel);
        if (s > 0 && detail) [-0.3, -0.21, -0.12, 0.02, 0.1, 0.22].forEach((x, i) => g.cyl(0.003, h, COLORS.steel, [x + 0.02, 0, at + 0.004], [90, i % 2 ? 14 : -14, 0]));
      }
      g.box(w * 0.7, 0.008, d + 0.01, COLORS.alu, [0.02, h / 2 + 0.004, 0]).box(0.16, 0.012, 0.03, DARK, [0.02, h / 2 + 0.012, 0]);
      for (const x of [-0.2, 0.24]) g.cyl(0.022, 0.012, DARK, [x, h / 2 + 0.012, 0], [90, 0, 0]);
    });
  }

  // Entfalteter Rauchschutzvorhang: helles Tuch am Rahmen aus Querstange und zwei Seitenstangen, Spannstange davor, unten fällt das Tuch in Falten; Mitte bei 0
  function smokeCurtain(b) {
    const [w, h] = [1.1, 1.5];
    const top = h / 2;
    const n = 26;
    loft(b, Array.from({ length: 12 }, (_, k) => {
      const t = k / 11;
      const depth = Math.max(0, t - 0.28) * 0.034; // im Rahmen glatt, darunter Falten
      const x = (i) => (i / n - 0.5) * w * (1 + t * 0.05);
      const wave = (i) => Math.sin(i * 0.95 + t * 1.6) * depth + Math.sin(i * 0.43 + 1) * depth * 0.6;
      const y = (i) => top - t * h - (k === 11 ? Math.sin(i * 0.7) * 0.015 : 0);
      return [...Array.from({ length: n + 1 }, (_, i) => [x(i), y(i), wave(i) + 0.005]), ...Array.from({ length: n + 1 }, (_, i) => [x(n - i), y(n - i), wave(n - i) - 0.005])];
    }), CLOTH);
    // Umgenähter Saum mit Querstange, Klettflecken und Schlaufen
    b.box(w + 0.03, 0.07, 0.03, 0xfbf9f3, [0, top - 0.015, 0]);
    for (const x of [-0.26, 0.2]) b.box(0.035, 0.074, 0.034, 0x59636f, [x, top - 0.015, 0]);
    for (let x = -w / 2 + 0.03; x < w / 2 - 0.03; x += 0.05) b.line([x, top - 0.044, 0.016], [x + 0.03, top - 0.044, 0.016], COLORS.grey);
    for (const s of [-1, 1]) b.box(0.034, 0.4, 0.026, 0x59636f, [s * (w / 2 - 0.01), top - 0.24, 0.018]).box(0.05, 0.04, 0.034, DARK, [s * (w / 2 - 0.01), top - 0.45, 0.018]);
    // Spannstange zum Festklemmen im Türrahmen
    const y = top - 0.27;
    b.cyl(0.013, w - 0.06, COLORS.steel, [0, y, 0.045], [0, 90, 0]).cyl(0.018, 0.52, 0x2456a8, [0.24, y, 0.045], [0, 90, 0]).cyl(0.021, 0.16, COLORS.black, [-0.08, y, 0.045], [0, 90, 0]).box(0.07, 0.05, 0.05, DARK, [-0.4, y, 0.045]).box(0.02, 0.09, 0.02, COLORS.steel, [-0.36, y + 0.045, 0.055], [0, 0, -30]);
    b.cyl(0.0185, 0.09, COLORS.white, [0.2, y, 0.045], [0, 90, 0]).cyl(0.0188, 0.02, RED, [0.27, y, 0.045], [0, 90, 0]);
    // Schwarze Klettflächen auf dem Tuch und Etikett unten
    b.box(0.17, 0.12, 0.004, DARK, [-0.36, y + 0.07, 0.009]).box(0.14, 0.12, 0.004, DARK, [-0.34, y - 0.16, 0.012]).box(0.13, 0.05, 0.004, COLORS.white, [0.36, -top + 0.13, 0.045]).box(0.1, 0.02, 0.005, DARK, [0.36, -top + 0.135, 0.046]);
  }

  // Saugschlauch A entlang z: schwarzer Rippenschlauch mit Kupplungen an beiden Enden
  function suctionHose(b, x, y, length, half = false) {
    const r = 0.055;
    b.cyl(r - 0.006, length - 0.08, DARK, [x, y, 0]);
    for (let z = -length / 2 + 0.09; z < length / 2 - 0.08; z += half ? 0.05 : 0.035) b.ring(r - 0.004, 0.008, 0x3d4650, [x, y, z]);
    for (const s of [-1, 1]) {
      b.cyl(r + 0.001, 0.05, COLORS.grey, [x, y, s * (length / 2 - 0.055)]);
      coupling(b, 0.072, [x, y, s * (length / 2 - 0.012)], [0, s < 0 ? 180 : 0, 0]);
    }
  }

  Object.assign(window.Vehicle3D.kit, { part, block, slide, latch, openBox, recessedGrip, beltFront, beltMark, flapFloor, hollowNozzle }); // auch für js/vehicle-models-lf-rechts.js

  window.Vehicle3D.addModels({
    // ---------- Bauformen, Ursprung in der Fahrzeugmitte auf der Straße ----------

    // G1 unten: Regal für Äxte und Koffer links, Riffelblechwand, Führungen der drei Auszüge
    'bay-lf-g1'(b) {
      const [z0, z1] = [0.04, 1.2];
      block(b, [-0.79, -0.37], [1.165, 1.18], [z0, z1], DARK);
      block(b, [-0.79, -0.37], [1.16, 1.205], [z1 - 0.012, z1], COLORS.alu);
      block(b, [-0.385, -0.37], [0.46, 1.165], [z0, z1], COLORS.steel);
      block(b, [-0.79, -0.385], [0.85, 0.865], [z0, z1], COLORS.steel);
      block(b, [-0.79, -0.385], [0.845, 0.89], [z1 - 0.012, z1], COLORS.alu);
      chequer(b, 0.4, 0.04, (u, v) => [-0.785 + u, 1.163 + v, z1 + 0.001], 0.045);
      chequer(b, 0.39, 0.04, (u, v) => [-0.785 + u, 0.847 + v, z1 + 0.001], 0.045);
      // Roter Schnellverschluss am Kofferfach, Schwelle vorn, schwarze Schiene hinten
      b.box(0.03, 0.06, 0.012, RED, [-0.59, 0.88, z1 + 0.008]).box(0.05, 0.025, 0.008, DARK, [-0.59, 0.86, z1 + 0.004]);
      block(b, [-0.8, 0.78], [0.46, 0.5], [z1 + 0.005, z1 + 0.02], COLORS.steel);
      block(b, [-0.25, 0.2], [1.24, 1.275], [z0, z0 + 0.03], DARK);
      for (const y of [1.3, 1.62, 1.97]) for (const x of [-0.79, 0.77]) block(b, [x - 0.012, x + 0.012], [y - 0.012, y + 0.02], [-0.9, z1], COLORS.grey);
    },

    // Auszüge des G1; Ursprung unten in der Mitte
    'slide-lf-g1-top': (b) => slide(b, 1.5, 0.15, 1.75),
    'slide-lf-g1-middle'(b) {
      slide(b, 1.5, 0.085, 2.1, { side: 0.04 });
      // Schmale Rinne der Brechstangen, Wanne aus Riffelblech für die beiden Krankentragen und Auflagen der Korbtrage
      for (const x of [-0.6, -0.225]) {
        b.box(0.01, 0.1, 2.08, COLORS.alu, [x, 0.05, -0.02]);
        for (const s of [-1, 1]) chequer(b, 2.06, 0.1, (u, v) => [x + s * 0.006, v, u - 1.05], 0.06);
      }
      for (const z of [-1.06, 1.01]) { b.box(0.375, 0.1, 0.01, COLORS.alu, [-0.4125, 0.05, z]); chequer(b, 0.37, 0.1, (u, v) => [-0.597 + u, v, z + (z < 0 ? -0.006 : 0.006)], 0.06); }
      // Rolle am hinteren Ende, über die die Korbtrage läuft
      b.box(0.5, 0.012, 0.09, 0x6d4a3c, [0.29, 0.004, -1.07]).cyl(0.02, 0.44, COLORS.steel, [0.29, -0.012, -1.1], [0, 90, 0]);
      for (const s of [-1, 1]) b.box(0.012, 0.05, 0.08, 0x6d4a3c, [0.29 + s * 0.235, -0.01, -1.09]);
      for (const z of [-0.6, 0.7]) for (const x of [0.12, 0.44]) b.box(0.07, 0.035, 0.12, COLORS.grey, [x, 0.03, z]);
    },
    'slide-lf-g1-bottom'(b) {
      slide(b, 1.5, 0.085, 1.2, { side: 0.06 });
      // Kasten der Absperrstangen rechts, Trennblech neben den Koffern
      for (const x of [0.5, 0.73]) { b.box(0.01, 0.2, 1.17, COLORS.alu, [x, 0.1, 0]); chequer(b, 1.16, 0.2, (u, v) => [x - 0.006, v, u - 0.58], 0.07); }
      b.box(0.23, 0.2, 0.01, COLORS.alu, [0.615, 0.1, 0.578]).box(0.01, 0.1, 1.17, COLORS.alu, [-0.13, 0.05, 0]);
      chequer(b, 0.22, 0.19, (u, v) => [0.507 + u, v, 0.584], 0.06);
    },

    // G3: Riffelblech, Trennwand, Zwischenboden mit zwei Getränkekästen
    'bay-lf-g3'(b) {
      const [z0, z1] = [0.64, 1.2];
      block(b, [1.43, 1.442], [1.15, 2.6], [z0, z1], COLORS.steel);
      block(b, [0.85, 1.43], [2.0, 2.015], [z0, z1], COLORS.steel);
      block(b, [0.85, 1.43], [1.985, 2.03], [z1 - 0.012, z1], COLORS.alu);
      for (const z of [0.79, 1.04]) drinkCrate(b, [1.13, 2.02, z], 0.4, 0.29, 0.235);
      beltFront(b, 0.87, 1.42, 2.22, 1.17);
      chequer(b, 0.55, 0.9, (u, v) => [1.45 + u, 1.45 + v, 0.632], 0.09);
      // Zwei Gurte vor dem Sprungretter und der Tasche der Rauchschutzvorhänge
      for (const y of [1.36, 1.87]) {
        beltFront(b, 1.445, 2.005, y, 1.192);
        for (const x of [1.447, 2.003]) b.box(0.012, 0.06, 0.05, COLORS.steel, [x, y, 1.175]);
      }
    },

    // Auszug der Atemschutzgeräte: Mittelwand, vorn zwei schräge Halteblenden, blauer Gurt; Ursprung unten in der Mitte
    'slide-lf-g3'(b) {
      b.box(0.5, 0.02, 0.52, SHEET, [0, 0.012, 0]).box(0.012, 0.72, 0.46, SHEET, [0, 0.38, -0.02]);
      for (const s of [-1, 1]) plate(b, [[s * 0.012, 0.06], [s * 0.225, 0.06], [s * 0.15, 0.55], [s * 0.012, 0.58]], 0.008, SHEET, [0, 0, 0.26]);
      for (const s of [-1, 1]) b.cyl(0.008, 0.006, COLORS.grey, [s * 0.08, 0.34, 0.266]).cyl(0.008, 0.006, COLORS.grey, [s * 0.19, 0.09, 0.266]);
      for (const y of [0.18, 0.42]) b.cyl(0.01, 0.06, COLORS.grey, [0, y, 0.267], [90, 0, 0]);
      // Blaue Gurte über den beiden Geräten
      for (const s of [-1, 1]) {
        band(b, [[s * 0.02, 0.44, 0.2], [s * 0.16, 0.44, 0.215], [s * 0.252, 0.44, 0.16], [s * 0.262, 0.44, 0], [s * 0.252, 0.44, -0.16], [s * 0.16, 0.44, -0.215]], 0.045, 0.006, STRAP, [0, 1, 0]);
      }
      b.box(0.012, 0.62, 0.03, SHEET, [0, 0.44, 0.24]).box(0.36, 0.03, 0.02, DARK, [0, 0.05, 0.275]).cyl(0.02, 0.012, COLORS.steel, [0, 0.05, 0.29]);
    },

    // G5: Köcher der Reserveflaschen, Trennwand, Zwischenboden und Ladehalter der Warnblitzleuchten
    'bay-lf-g5'(b) {
      const [z0, z1] = [0.58, 1.2];
      block(b, [2.09, 3.29], [1.81, 1.825], [z0, z1], COLORS.steel);
      block(b, [2.09, 3.29], [1.8, 1.85], [z1 - 0.012, z1], COLORS.alu);
      block(b, [2.525, 2.54], [1.82, 2.6], [z0, z1], COLORS.steel);
      latch(b, [2.85, 1.826, z1]);
      // Gitter aus drei Spalten und drei Reihen
      for (const x of [2.095, 2.238, 2.381, 2.52]) block(b, [x - 0.004, x + 0.004], [1.83, x > 2.3 && x < 2.5 ? 2.27 : 2.48], [z0, z1 - 0.02], COLORS.alu);
      for (const y of [2.045, 2.265]) block(b, [2.095, 2.52], [y, y + 0.008], [z0, z1 - 0.02], COLORS.alu);
      for (const x of [2.8775, 2.9725, 3.0675, 3.1625]) block(b, [x - 0.042, x + 0.042], [1.83, 1.86], [0.86, 0.98], RED);
      block(b, [2.485, 2.5], [1.08, 1.8], [z0, z1 - 0.1], COLORS.steel);
      chequer(b, 0.7, 0.4, (u, v) => [2.56 + u, 1.86 + v, 0.572], 0.1);
      b.box(0.05, 0.03, 0.02, RED, [2.49, 1.5, z1 - 0.05]).box(0.05, 0.03, 0.02, RED, [2.49, 1.58, z1 - 0.05]);
    },

    // Auszug der Saugschläuche; Ursprung unten in der Mitte
    'slide-lf-g5': (b) => slide(b, 0.66, 0.12, 1.62),

    // Klappfach: Boden aus Riffelblech, Wände und schräge Blechschale des Druckbegrenzungsventils
    'bay-lf-flap-left'(b) {
      flapFloor(b, 1, 3.02);
      part(b, [2.735, 0.625, 0.93], [0, 0, 22], (g) => {
        g.box(0.21, 0.008, 0.15, COLORS.steel, [0, 0, 0]);
        for (const z of [-0.075, 0.075]) { g.box(0.21, 0.075, 0.008, COLORS.alu, [0, 0.034, z]).box(0.21, 0.01, 0.012, DARK, [0, 0.074, z]); chequer(g, 0.2, 0.07, (u, v) => [u - 0.1, v, z + 0.006], 0.05); }
      });
    },

    // ---------- G1, obere Schublade ----------

    // Zwei graue Wannen hintereinander; im Vorschaubild eine schräg von oben
    'tubs-grey-2'(b, preview = false) {
      if (preview) part(b, [0, 0, 0], [35, 0, 0], (g) => part(g, [0, 0, 0], [0, 55, 0], (t) => tub(t, 0.6, 0.2, 0.84)));
      else for (const z of [-0.425, 0.425]) part(b, [0, 0, z], [0, 0, 0], (t) => tub(t, 0.7, 0.2, 0.84));
    },

    // Sechs Fluchthauben in roten Taschen, zwei nebeneinander; im Vorschaubild eine
    'escape-hoods-6'(b, preview = false) {
      if (preview) part(b, [0, 0, 0], [50, 0, 0], (g) => hoodPouch(g, [0, 0, 0], -12));
      else for (let i = 0; i < 6; i++) hoodPouch(b, [i % 2 ? 0.148 : -0.148, 0, (Math.floor(i / 2) - 1) * 0.225], i % 2 ? 6 : -4);
    },

    // Vakuummatratze im orangen Packsack, oben zugebunden, dahinter die Handpumpe mit Schlauch; steht entlang y
    'vacuum-mattress'(b, preview = false) {
      sack(b, [[-0.36, 0.2, 0.09], [-0.34, 0.24, 0.115], [-0.1, 0.25, 0.13], [0.15, 0.245, 0.125], [0.26, 0.21, 0.11], [0.31, 0.1, 0.06], [0.335, 0.07, 0.045], [0.37, 0.12, 0.08], [0.395, 0.1, 0.06]], ORANGE);
      for (const [x, y, u, v] of [[-0.15, 0.24, -0.05, 0.3], [0, 0.2, 0.0, 0.3], [0.14, 0.22, 0.05, 0.3], [-0.2, -0.1, -0.1, 0.05], [0.18, -0.2, 0.08, -0.05]]) b.line([x, y, 0.125], [u, v, y > 0.1 ? 0.06 : 0.135], 0xb8430c);
      b.tube([[0.07, 0.335, 0.03], [0.2, 0.31, 0.05], [0.26, 0.15, 0.03], [0.27, -0.1, 0.01], [0.24, -0.33, 0.02]], 0.009, 0xd9520c);
      b.ring(0.06, 0.008, 0xd9520c, [0, 0.325, 0], [90, 0, 0]);
      if (preview) part(b, [0.46, -0.08, 0.05], [0, 0, 0], footPump);
      else part(b, [-0.02, -0.05, -0.17], [0, 180, 0], footPump);
    },

    // Platzhalter Flaschenzugsatz: gelbe Reisetasche mit schwarzen Kanten und Gurten, lang entlang x
    'pulley-kit-bag'(b) {
      const cut = (x, k) => round(0.3 * k, 0.27 * k, 0.07).map(([z, y]) => [x, y, z]);
      loft(b, [cut(-0.3, 0.92), cut(-0.285, 1), cut(0.285, 1), cut(0.3, 0.92)], 0xf6c81c);
      for (const s of [-1, 1]) {
        loft(b, [cut(s * 0.275, 1.025), cut(s * 0.293, 1.025)], DARK);
        for (const x of [-0.14, 0.14]) band(b, [[x, -0.13, s * 0.11], [x, -0.05, s * 0.153], [x, 0.06, s * 0.153], [x, 0.13, s * 0.1]], 0.04, 0.006, DARK);
        band(b, [[-0.14, 0.08, s * 0.15], [-0.1, 0.17, s * 0.09], [0, 0.2, s * 0.06], [0.1, 0.17, s * 0.09], [0.14, 0.08, s * 0.15]], 0.035, 0.008, DARK, [0, 0, 1]);
        b.tube([[s * 0.3, 0.05, -0.05], [s * 0.33, 0.04, 0], [s * 0.3, 0.05, 0.05]], 0.01, DARK);
      }
      b.box(0.5, 0.008, 0.018, DARK, [0, 0.137, 0]).box(0.02, 0.012, 0.03, COLORS.steel, [0.2, 0.142, 0]);
    },

    // Platzhalter Gerätesatz Absturzsicherung: großer oranger Sack mit schwarzem Boden, Rollverschluss und Tragegurten, steht entlang y
    'fall-arrest-sack'(b) {
      sack(b, [[-0.33, 0.15, 0.13], [-0.32, 0.165, 0.145], [-0.24, 0.17, 0.15]], DARK);
      sack(b, [[-0.24, 0.17, 0.15], [0, 0.175, 0.155], [0.2, 0.165, 0.145], [0.28, 0.155, 0.09], [0.33, 0.16, 0.025]], ORANGE);
      b.box(0.33, 0.05, 0.045, DARK, [0, 0.345, 0]).box(0.05, 0.03, 0.06, COLORS.black, [0, 0.35, 0.01]);
      for (const s of [-1, 1]) band(b, [[s * 0.07, 0.2, 0.145], [s * 0.085, 0.1, 0.2], [s * 0.09, -0.08, 0.2], [s * 0.08, -0.22, 0.152]], 0.045, 0.01, DARK);
      sackBand(b, 0.08, 0.178, 0.158, 0.03, DARK);
      b.box(0.1, 0.07, 0.004, COLORS.white, [0, -0.02, 0.158]);
    },

    // ---------- G1, mittlere Schublade ----------

    // Korbtrage: orange Schale mit Rohrrand, darin Schaufeltrage, Rettungstücher, Matte und Gehänge; der blaue Gurt läuft an beiden Enden herunter; lang entlang x, vorn ist +x; im Vorschaubild nach vorn gekippt
    'basket-stretcher'(target, preview = false) {
      const b = target.empty();
      const ring = (w, d, y, r = 0.22) => rounded([[-w / 2, -d / 2 + 0.05], [w / 2, -d / 2 + 0.02], [w / 2, d / 2 - 0.02], [-w / 2, d / 2 - 0.05]], Math.min(r, d / 2 - 0.05)).map(([x, z]) => [x, y, z]);
      loft(b, [ring(1.85, 0.4, 0), ring(2.02, 0.52, 0.05), ring(2.08, 0.58, 0.16), ring(2.1, 0.61, 0.2), ring(2.1, 0.61, 0.215), ring(2.05, 0.555, 0.215), ring(1.98, 0.5, 0.08), ring(1.86, 0.4, 0.035)], SHELL);
      b.tube(ring(2.09, 0.6, 0.212), 0.013, COLORS.steel, true);
      for (const s of [-1, 1]) {
        // Grifflöcher und weiße Leine außen
        for (let i = 0; i < 6; i++) b.box(0.12, 0.035, 0.012, DARK, [-0.78 + i * 0.31, 0.17, s * 0.29], [s * 14, 0, 0]);
        for (let i = 0; i < 5; i++) b.tube([[-0.68 + i * 0.31, 0.125, s * 0.272], [-0.6 + i * 0.31, 0.105, s * 0.285], [-0.5 + i * 0.31, 0.125, s * 0.272]], 0.007, COLORS.white);
      }
      for (const s of [-1, 1]) for (const z of [-0.1, 0.1]) {
        b.add(new b.T.SphereGeometry(0.022, 12, 8), COLORS.white, [s * 1.045, 0.12, z], undefined, false).tube([[s * 1.04, 0.115, z], [s * 1.06, 0.09, z + 0.012], [s * 1.045, 0.07, z + 0.005]], 0.007, COLORS.white);
        b.box(0.012, 0.035, 0.1, DARK, [s * 1.052, 0.172, z * 1.9]);
      }
      // Rahmen der Schaufeltrage
      b.tube([[-0.85, 0.12, -0.16], [0.1, 0.12, -0.18], [0.3, 0.16, -0.13], [0.36, 0.17, 0], [0.3, 0.16, 0.13], [0.1, 0.12, 0.18], [-0.85, 0.12, 0.16], [-0.9, 0.12, 0]], 0.014, COLORS.steel, true);
      b.box(1.5, 0.05, 0.36, DARK, [-0.1, 0.085, 0]);
      // Von links: helles Tuch, orange Matte, rote Tasche, orange Packsack
      cloth(b, [0.6, 0.12, 0.4], CANVAS, [-0.66, 0.17, 0]);
      cloth(b, [0.52, 0.06, 0.36], 0xd9d1bb, [-0.64, 0.24, 0.01]);
      cloth(b, [0.42, 0.11, 0.3], ORANGE, [-0.12, 0.17, 0]);
      cloth(b, [0.5, 0.12, 0.42], CRIMSON, [0.42, 0.19, 0]);
      cloth(b, [0.36, 0.08, 0.4], 0xe85a14, [0.8, 0.12, 0]); // darauf liegt der Beutel der Mehrzweckleine
      b.box(0.012, 0.004, 0.13, COLORS.white, [0.4, 0.256, 0.0], [0, 8, 0]);
      for (const x of [-0.72, -0.14]) band(b, [[x, 0.12, -0.2], [x, 0.23, -0.17], [x, x < -0.5 ? 0.282 : 0.236, 0], [x, 0.23, 0.17], [x, 0.12, 0.2]], 0.045, 0.006, DARK);
      band(b, [[-1.0, 0.0, 0], [-1.05, 0.05, 0], [-1.078, 0.13, 0], [-1.078, 0.21, 0], [-1.04, 0.236, 0], [-0.85, 0.27, 0], [-0.5, 0.285, 0], [-0.1, 0.25, 0], [0.42, 0.265, 0], [0.72, 0.18, 0], [1.04, 0.236, 0], [1.078, 0.21, 0], [1.078, 0.13, 0], [1.05, 0.05, 0], [1.0, 0.0, 0]], 0.065, 0.006, STRAP, [0, 0, 1]);
      target.merge(b, [0, 0, 0], preview ? [32, 0, 0] : [0, 0, 0]);
    },

    // Zwei zusammengelegte Krankentragen, lang entlang x; im Vorschaubild eine, kürzer
    'stretchers-grey-2'(b, preview = false) {
      if (preview) greyStretcher(b, 0.42);
      else for (const s of [-1, 1]) greyStretcher(b, 0.98, { z: s * 0.088, color: s > 0 ? 0x737b80 : undefined });
    },

    // Vier Kletterhelme hintereinander entlang z; im Vorschaubild einer von der Seite
    'climbing-helmets-4'(b, preview = false) {
      if (preview) part(b, [0, 0, 0], [16, 0, 0], (g) => helmet(g, [0, 0, 0], 62));
      else for (let i = 0; i < 4; i++) helmet(b, [(i % 2 ? 0.012 : -0.012), 0, (i - 1.5) * 0.29], i % 2 ? 20 : -15);
    },

    // Zwei Brechstangen; im Vorschaubild eine
    'crowbars-2'(b, preview = false) {
      for (const [x, z] of preview ? [[0, 0]] : [[-0.025, 0], [0.025, 0.01]]) b.model('crowbar', [x, 0, z]);
    },

    // ---------- G1, untere Schublade ----------

    'door-case-tools': (b, preview = false) => part(b, [0, 0, 0], preview ? [38, -16, 0] : [0, 0, 0], (g) => hardCase(g, 0.57, 0.17, 0.44)),

    // Koffer mit den Maschinen; im Vorschaubild steht der Inhalt davor
    'door-case-machine'(b, preview = false) {
      if (!preview) { hardCase(b, 0.5, 0.15, 0.38); return; }
      part(b, [0, 0, 0], [68, 0, 0], (g) => hardCase(g, 0.5, 0.15, 0.38));
      drill(b, [-0.13, -0.18, 0.24]);
      millingTool(b, [0.13, -0.2, 0.22]);
    },

    // Inhalt des Koffers: Akkuschrauber, Handfräse und Einspannvorrichtung zum Ziehen von Schließzylindern
    'door-machine-content'(b) {
      drill(b, [-0.24, 0.02, 0]);
      millingTool(b, [0.12, 0.13, 0]);
      b.box(0.2, 0.03, 0.03, COLORS.steel, [0.12, -0.02, 0]).cyl(0.012, 0.16, COLORS.grey, [0.12, -0.06, 0], [90, 0, 0]).cyl(0.016, 0.02, DARK, [0.12, 0.03, 0], [90, 0, 0], { seg: 6 });
      for (const x of [0.045, 0.195]) b.cyl(0.009, 0.1, COLORS.steel, [x, -0.07, 0], [90, 0, 0]);
      b.box(0.17, 0.018, 0.035, COLORS.grey, [0.12, -0.13, 0]);
    },

    // Vorschlaghammer: Holzstiel, eckiger Stahlkopf oben
    'sledge-hammer'(b) {
      b.cyl(0.017, 0.72, WOOD, [0, -0.08, 0], [90, 0, 0]).cyl(0.021, 0.08, WOOD, [0, -0.42, 0], [90, 0, 0]);
      b.box(0.12, 0.066, 0.066, 0x59636f, [0, 0.29, 0]);
      for (const s of [-1, 1]) b.cyl(0.037, 0.04, 0x59636f, [s * 0.075, 0.29, 0], [0, s * 90, 0], { seg: 8, front: 0.031 });
      b.box(0.03, 0.01, 0.02, COLORS.steel, [0, 0.327, 0]);
    },

    // Schlauchpaket: oranger C-Schlauch in Lagen mit Klettgurten, Hohlstrahlrohr in der Mitte und Verteiler C-CC am Ende; liegt in der Ebene x/z
    'hose-pack-c'(b, preview = false) {
      part(b, [0, 0, 0], preview ? [62, 0, 0] : [0, 0, 0], (g) => {
        hoseLoops(g, [-0.06, 0.06], 0.13, 0.4, 4, 4);
        hoseLoops(g, [0.1, -0.02], 0.085, 0.31, 3, 16);
        packStrap(g, -0.06, 0.26, 0.29);
        packStrap(g, 0.11, 0.2, 0.2, 14);
        packStrap(g, -0.08, -0.14, 0.27, 4);
        hollowNozzle(g, [-0.06, 0.03, 0.06], [-90, 0, 90], { head: RED, lever: RED });
        manifoldC(g, [0.1, 0.03, -0.36], [0, 18, 0]);
        band(g, [[-0.05, 0.05, 0.3], [0.02, 0.09, 0.36], [0.1, 0.07, 0.42], [0.16, 0.02, 0.36]], 0.05, 0.007, DARK, [0, 0.4, 1]);
      });
    },

    // Zehn dunkle Absperrstangen, eng gebündelt entlang y; im Vorschaubild drei kürzere
    'barrier-stakes-iron-10'(b, preview = false) {
      if (preview) for (const x of [-0.1, 0, 0.1]) ironStake(b, x, 0, 0.7, 0);
      else for (let i = 0; i < 10; i++) ironStake(b, ((i % 5) - 2) * 0.032, (i < 5 ? -1 : 1) * 0.02, 1.02, i % 2 ? 180 : 0);
    },

    // Kiste aus Riffelblech mit dem Abschleppseil und zwei Schäkeln; Ursprung unten in der Mitte
    'tow-cable-box'(b, preview = false) {
      part(b, [0, 0, 0], preview ? [32, 0, 0] : [0, 0, 0], (g) => {
        openBox(g, 0.5, 0.12, 0.34);
        for (const [r, y] of [[0.145, 0.05], [0.13, 0.075], [0.15, 0.1]]) g.ring(r, 0.012, COLORS.grey, [-0.06, y, 0], [90, 0, 0]);
        g.tube([[0.08, 0.1, 0.02], [0.14, 0.12, 0.03], [0.17, 0.125, 0.0], [0.14, 0.12, -0.03], [0.08, 0.1, -0.02]], 0.011, COLORS.grey);
        for (const z of [-0.09, 0.1]) {
          part(g, [0.16, 0.1, z], [-60, 0, 12], (s) => s.tube([[-0.03, -0.035, 0], [-0.034, 0.02, 0], [0, 0.055, 0], [0.034, 0.02, 0], [0.03, -0.035, 0]], 0.013, STEEL_DARK).cyl(0.012, 0.1, COLORS.steel, [0, -0.035, 0], [0, 90, 0]).cyl(0.018, 0.012, COLORS.grey, [0.052, -0.035, 0], [0, 90, 0], { seg: 6 }).ring(0.013, 0.004, COLORS.yellow, [-0.034, 0.02, 0], [90, 0, 0]));
        }
        g.tube([[-0.07, 0.05, 0.176], [-0.068, 0.05, 0.215], [0.068, 0.05, 0.215], [0.07, 0.05, 0.176]], 0.009, DARK);
      });
    },

    // ---------- G1, unten ----------

    // Axt mit langem Holzstiel: Griffende und Kopf orange, Stahlhülse und blanke Schneide; Kopf unten
    'axe-orange'(b) {
      const shaft = (from, to, color, k = 1) => loft(b, [from, (from + to) / 2, to].map((y) => round(0.04 * k, 0.027 * k, 0.012).map(([x, z]) => [x + (y > 0.3 ? (y - 0.3) * 0.16 : 0), y, z])), color);
      shaft(-0.38, 0.2, WOOD);
      shaft(0.2, 0.33, ORANGE, 1.05);
      shaft(0.33, 0.42, ORANGE, 1.15);
      b.box(0.044, 0.1, 0.034, COLORS.steel, [0, -0.255, 0]);
      plate(b, [[-0.035, 0.036], [0.03, 0.034], [0.085, 0.052], [0.085, -0.062], [0.03, -0.04], [-0.035, -0.038]], 0.04, ORANGE, [0, -0.36, 0]);
      plate(b, [[0.085, 0.052], [0.125, 0.068], [0.133, 0], [0.122, -0.085], [0.085, -0.062]], 0.022, COLORS.steel, [0, -0.36, 0]);
    },

    // Feuerwehraxt: Holzstiel, roter Kopf mit Schneide und Dorn, Stahlfedern am Stiel; Kopf oben
    'fire-axe'(b) {
      loft(b, [[-0.42, 0.024, 0.017], [-0.38, 0.021, 0.015], [-0.1, 0.018, 0.013], [0.36, 0.021, 0.013]].map(([y, w, d]) => round(w * 2, d * 2, 0.009).map(([x, z]) => [x + (y < -0.35 ? 0.008 : 0), y, z])), WOOD);
      plate(b, [[-0.03, 0.27], [0.03, 0.27], [0.09, 0.235], [0.15, 0.215], [0.158, 0.31], [0.15, 0.385], [0.09, 0.355], [0.03, 0.35], [-0.03, 0.35], [-0.09, 0.325], [-0.15, 0.27], [-0.08, 0.29]], 0.034, RED);
      plate(b, [[0.135, 0.22], [0.15, 0.215], [0.158, 0.31], [0.15, 0.385], [0.135, 0.379]], 0.036, COLORS.steel);
      for (const s of [-1, 1]) b.box(0.022, 0.2, 0.004, COLORS.grey, [0, 0.18, s * 0.017]).cyl(0.005, 0.004, COLORS.steel, [0, 0.12, s * 0.02], undefined, { seg: 10 });
    },

    // Blauer Werkzeugkoffer aus Metall zum Aufklappen, Stirnseite nach +z; Ursprung in der Mitte
    'toolbox-blue'(b, preview = false) {
      part(b, [0, 0, 0], preview ? [18, -38, 0] : [0, 0, 0], (g) => {
        const [w, d] = [0.27, 0.5];
        g.box(w, 0.11, d, TOOL_BLUE, [0, -0.055, 0]);
        for (const s of [-1, 1]) {
          g.box(w / 2 - 0.003, 0.05, d, 0x356c95, [s * w / 4, 0.027, 0]).box(w / 2 - 0.003, 0.05, d, TOOL_BLUE, [s * w / 4, 0.08, 0]);
          plate(g, [[s * 0.002, 0.106], [s * w / 2, 0.106], [s * w / 2, 0.112], [s * 0.05, 0.128], [s * 0.002, 0.128]], d + 0.008, 0x356c95);
          // Hebelarme mit Nieten an beiden Stirnseiten
          for (const e of [-1, 1]) {
            for (const [x, y, turn, length] of [[0.075, -0.01, 52, 0.19], [0.045, -0.02, -52, 0.1]]) g.box(length, 0.02, 0.006, 0x24506f, [s * x, y, e * (d / 2 + 0.005)], [0, 0, -s * turn]);
            for (const [x, y] of [[0.115, -0.075], [0.02, 0.07], [0.07, -0.055], [0.115, 0.03]]) g.cyl(0.007, 0.012, COLORS.steel, [s * x, y, e * (d / 2 + 0.006)], undefined, { seg: 12 });
          }
        }
        g.tube([[0, 0.1, d / 2 + 0.01], [-0.03, 0.15, d / 2 - 0.02], [-0.03, 0.155, 0], [-0.03, 0.15, 0.02 - d / 2], [0, 0.1, -d / 2 - 0.01]], 0.011, 0x24506f);
      });
    },

    // Repeaterkoffer: Alukoffer mit Rahmenprofil und schwarzen Ecken, steht hochkant, Griff oben; vorn der blaue Haltegurt
    'repeater-case'(b, preview = false) {
      part(b, [0, 0, 0], preview ? [10, -52, 0] : [0, 0, 0], (g) => {
        const [w, h, d] = [0.17, 0.33, 0.46];
        g.box(w, h, d, 0xd3dae0, [0, 0, 0]);
        for (const x of [-0.03, 0.03]) g.box(0.022, h + 0.008, d + 0.008, COLORS.alu, [x, 0, 0]);
        g.line([0, -h / 2, d / 2 + 0.001], [0, h / 2, d / 2 + 0.001]).line([0, h / 2 + 0.001, -d / 2], [0, h / 2 + 0.001, d / 2]);
        for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) g.box(0.035, 0.035, 0.035, DARK, [x * (w / 2 - 0.014), y * (h / 2 - 0.014), z * (d / 2 - 0.014)]);
        g.tube([[0, h / 2, -0.06], [0, h / 2 + 0.04, -0.05], [0, h / 2 + 0.04, 0.05], [0, h / 2, 0.06]], 0.01, DARK);
        for (const z of [-0.15, 0.15]) g.box(0.05, 0.012, 0.04, COLORS.steel, [0, h / 2 + 0.006, z]).box(0.02, 0.008, 0.02, RED, [0.035, h / 2 + 0.006, z]);
        if (!preview) beltFront(g, -0.1, 0.1, 0.03, d / 2 + 0.01);
      });
    },

    // Akkulüfter auf Rädern: silberner Rohrrahmen, roter Ring mit Gitter, darunter der Kasten mit Bedienfeld und Ladestecker
    'fan-trolley'(b) {
      const [w, h] = [0.56, 0.62];
      // Rahmen vorn und hinten mit schwarzen Griffpolstern
      for (const z of [-0.1, 0.13]) {
        b.tube([[-w / 2 + 0.02, -h / 2, z], [-w / 2, -h / 2 + 0.05, z], [-w / 2, 0.16, z], [-w / 2 + 0.07, h / 2 - 0.03, z], [-w / 2 + 0.12, h / 2, z], [w / 2 - 0.12, h / 2, z], [w / 2 - 0.07, h / 2 - 0.03, z], [w / 2, 0.16, z], [w / 2, -h / 2 + 0.05, z], [w / 2 - 0.02, -h / 2, z]], 0.013, COLORS.steel);
        b.cyl(0.018, 0.22, DARK, [0, h / 2, z], [0, 90, 0]);
        for (const s of [-1, 1]) b.cyl(0.018, 0.09, DARK, [s * (w / 2 - 0.035), h / 2 - 0.1, z], [90, 0, s * 26]);
      }
      for (const s of [-1, 1]) b.cyl(0.013, 0.24, COLORS.steel, [s * (w / 2 - 0.02), -h / 2, 0.015]);
      // Lüfter
      const y = 0.06;
      b.cyl(0.24, 0.17, RED, [0, y, 0.01], undefined, { seg: 40, open: true }).cyl(0.225, 0.02, DARK, [0, y, -0.02], undefined, { seg: 40 });
      for (let i = 0; i < 7; i++) b.box(0.19, 0.055, 0.008, 0x4a535d, [Math.cos(i * 0.897) * 0.115, y + Math.sin(i * 0.897) * 0.115, 0.02], [24, 0, i * 51.4]);
      for (let r = 0.03; r < 0.24; r += 0.021) b.ring(r, 0.0028, COLORS.black, [0, y, 0.098]);
      for (let i = 0; i < 12; i++) b.line([Math.cos(i * 0.5236) * 0.04, y + Math.sin(i * 0.5236) * 0.04, 0.102], [Math.cos(i * 0.5236) * 0.235, y + Math.sin(i * 0.5236) * 0.235, 0.102], 0x7a848e);
      // Vorderseite mit Gitter und roter Nabe
      for (let r = 0.066; r < 0.24; r += 0.028) b.ring(r, 0.0035, COLORS.black, [0, y, -0.077]);
      for (let i = 0; i < 6; i++) b.box(0.008, 0.46, 0.006, COLORS.black, [0, y, -0.077], [0, 0, i * 30]);
      b.cyl(0.045, 0.02, RED, [0, y, -0.077]).ring(0.24, 0.014, RED, [0, y, -0.075]);
      b.ring(0.24, 0.014, RED, [0, y, 0.095]).cyl(0.045, 0.01, DARK, [0, y, 0.102]).box(0.14, 0.03, 0.012, COLORS.black, [0, y + 0.228, 0.103]);
      for (let i = 0; i < 8; i++) b.cyl(0.006, 0.006, COLORS.steel, [Math.cos(i * 0.785 + 0.2) * 0.24, y + Math.sin(i * 0.785 + 0.2) * 0.24, 0.111], undefined, { seg: 10 });
      // Kasten mit Akku, Drehknopf, blauem Stecker und Kabel
      b.box(0.5, 0.16, 0.23, COLORS.alu, [0, -0.205, 0.02]).box(0.18, 0.24, 0.05, DARK, [0.15, -0.13, 0.13]).box(0.2, 0.05, 0.008, COLORS.black, [-0.13, -0.17, 0.138]);
      for (const x of [-0.19, -0.14, -0.09]) b.cyl(0.011, 0.012, x < -0.1 ? RED : COLORS.steel, [x, -0.17, 0.145]);
      plate(b, round(0.12, 0.045, 0.018, 0.14, 0.0), 0.012, DARK, [0, 0, 0.16], undefined, [[0.14, 0, 0.04, 0.011]]);
      b.cyl(0.02, 0.05, HANDLE_BLUE, [0.05, -0.19, 0.17], [0, 90, 0]).cyl(0.026, 0.014, HANDLE_BLUE, [0.02, -0.19, 0.17], [0, 90, 0]);
      b.tube([[0.075, -0.19, 0.17], [0.13, -0.2, 0.19], [0.14, -0.25, 0.18], [0.04, -0.265, 0.165], [-0.12, -0.262, 0.16], [-0.2, -0.24, 0.15]], 0.008, COLORS.black);
      // Kufe vorn und Rad
      b.tube([[-w / 2 + 0.02, -h / 2, 0.13], [-0.1, -h / 2 + 0.005, 0.18], [0.12, -h / 2 + 0.02, 0.18], [w / 2 - 0.05, -h / 2 + 0.01, 0.13]], 0.01, COLORS.steel);
      for (const z of [-0.12, 0.155]) b.cyl(0.042, 0.03, COLORS.black, [w / 2 - 0.05, -h / 2 + 0.015, z]).cyl(0.022, 0.034, COLORS.steel, [w / 2 - 0.05, -h / 2 + 0.015, z]);
    },

    // Hohe Kiste aus Riffelblech voller Rüstholz: hinten Keile mit Loch, davor Kanthölzer und Rundhölzer; Ursprung unten in der Mitte
    'wood-crate'(b) {
      const [w, h, d] = [0.4, 0.52, 0.56];
      openBox(b, w, h, d, 0.6);
      b.box(w - 0.02, 0.01, d - 0.02, 0x5a3b22, [0, h - 0.2, 0]);
      for (const [x, z, y, turn, color] of [[-0.135, -0.15, 0.27, 4, 0xa9774a], [-0.035, -0.17, 0.3, -3, 0xb98654], [0.07, -0.16, 0.26, 5, 0x9c6c42], [0.15, -0.12, 0.22, -4, 0xb07d4e], [-0.09, -0.06, 0.17, -2, 0xb98654]]) wedge(b, [x, y, z], [-9, turn, 0], 0.38, 0.088, 0.08, color);
      for (const [x, z, y, tw, td, turn] of [[0.03, -0.02, 0.47, 0.1, 0.08, 4], [0.14, 0.02, 0.49, 0.085, 0.1, -5], [-0.14, 0.05, 0.47, 0.09, 0.09, 3], [-0.03, 0.08, 0.45, 0.1, 0.1, -3], [-0.12, 0.19, 0.44, 0.12, 0.12, 2], [0.02, 0.2, 0.43, 0.1, 0.1, 6]]) timber(b, x, z, y, tw, td, turn);
      for (const [x, z, y, r] of [[0.13, 0.13, 0.48, 0.048], [0.14, 0.22, 0.45, 0.04]]) {
        b.cyl(r, 0.24, 0xc49259, [x, y - 0.12, z], [-90, 0, 0]);
        for (const k of [0.3, 0.6, 0.85]) b.ring(r * k, 0.0014, 0x8a5f36, [x, y + 0.001, z], [90, 0, 0]);
      }
      recessedGrip(b, [0, h - 0.09, d / 2 + 0.01]);
      beltFront(b, -w / 2 - 0.02, w / 2 + 0.02, h - 0.17, d / 2 + 0.014);
    },

    // Zwei weiße Unterlegkeile aus Kunststoff, geschwungen und innen hohl mit Rippen; im Vorschaubild einer
    'wheel-chocks-white-2'(b, preview = false) {
      const chock = (g) => {
        const top = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [-0.11 + t * 0.2, 0.012 + 0.098 * t ** 1.7]; });
        for (const s of [-1, 1]) plate(g, [[-0.11, 0], [0.11, 0], [0.1, 0.11], ...[...top].reverse()], 0.006, CHOCK, [0, 0, s * 0.057]);
        band(g, [[-0.11, 0.012, 0], ...top.slice(1).map(([x, y]) => [x, y, 0]), [0.103, 0.112, 0]], 0.125, 0.007, CHOCK, [0, 0, 1]);
        g.box(0.014, 0.008, 0.125, CHOCK, [-0.108, 0.004, 0]).box(0.22, 0.005, 0.11, 0xcfd5da, [0, 0.003, 0]);
        for (const [x, h] of [[-0.02, 0.025], [0.035, 0.055], [0.085, 0.09]]) g.box(0.005, h, 0.115, 0xdfe4e8, [x, h / 2, 0]);
        for (const z of [-0.02, 0.02]) g.box(0.1, h0, 0.005, 0xdfe4e8, [0.05, h0 / 2, z]);
      };
      const h0 = 0.045;
      if (preview) part(b, [0, 0, 0], [18, 150, 0], chock);
      else { part(b, [-0.09, 0, 0], [0, -82, 0], chock); part(b, [0.055, 0.012, 0.02], [0, -108, 0], chock); }
    },

    // ---------- G3 ----------

    // Zwei Atemschutzgeräte, Rücken an die Mittelwand gehängt, Bänder nach außen; im Vorschaubild ein stehendes Gerät
    'breathing-apparatus-sides-2'(b, preview = false) {
      if (preview) b.model('breathing-apparatus', [0, 0, 0]);
      else for (const s of [-1, 1]) b.model('breathing-apparatus', [s * 0.108, 0, 0], [0, s * 90, 0]);
    },

    // Sprungretter im hohen orangen Packsack mit schwarzen Gurten, steht entlang y
    'jump-cushion'(b) {
      sack(b, [[-0.4, 0.13, 0.15], [-0.385, 0.16, 0.19], [-0.15, 0.17, 0.2], [0.1, 0.17, 0.2], [0.28, 0.165, 0.185], [0.35, 0.13, 0.13], [0.39, 0.15, 0.09], [0.42, 0.12, 0.04]], ORANGE);
      for (const y of [-0.24, 0.12]) sackBand(b, y, 0.176, 0.207, 0.035, DARK);
      for (const s of [-1, 1]) band(b, [[s * 0.07, 0.12, 0.2], [s * 0.09, 0.02, 0.235], [s * 0.09, -0.12, 0.235], [s * 0.07, -0.24, 0.2]], 0.035, 0.008, DARK);
      b.tube([[-0.03, -0.02, 0.2], [-0.05, -0.07, 0.215], [0, -0.13, 0.215], [0.05, -0.07, 0.215], [0.03, -0.02, 0.2]], 0.006, DARK).box(0.04, 0.03, 0.01, DARK, [0, 0.0, 0.205]);
      for (const [x, u] of [[-0.09, -0.12], [0.02, 0.04], [0.1, 0.07]]) b.line([x, 0.3, 0.16], [u, 0.18, 0.195], 0xb8430c).line([x, -0.3, 0.19], [u, -0.35, 0.185], 0xb8430c);
    },

    // Zwei Rauchschutzvorhänge in einer gemeinsamen roten Tasche: zwei Hälften, hinten am Rücken zusammengenäht wie ein Buch, steht hochkant entlang y; im Vorschaubild mit dem entfalteten Vorhang
    'smoke-curtains-2'(b, preview = false) {
      // Eine Hälfte ab dem Rücken bei x = 0 nach außen, Klappe mit Reißverschluss auf der Seite +z
      const half = (g, s) => {
        loft(g, [[-0.47, 0.13, 0.012], [-0.45, 0.165, 0.034], [0.1, 0.172, 0.038], [0.42, 0.165, 0.034], [0.45, 0.13, 0.012]].map(([y, w, d]) => round(w * 2, d * 2, 0.02).map(([x, z]) => [s * 0.178 + x, y, z])), CRIMSON);
        g.tube([[s * 0.05, -0.38, 0.037], [s * 0.05, 0.36, 0.04], [s * 0.3, 0.36, 0.04]], 0.004, 0x6d101b);
        for (const x of [0.1, 0.125]) g.cyl(0.007, 0.56, COLORS.white, [s * (x + 0.19), 0.02, 0.046], [90, 0, 0]);
        band(g, [[s * 0.11, -0.36, 0.04], [s * 0.11, 0.0, 0.044], [s * 0.12, 0.2, 0.05], [s * 0.18, 0.3, 0.066], [s * 0.24, 0.2, 0.05], [s * 0.25, 0.0, 0.044], [s * 0.25, -0.36, 0.04]], 0.032, 0.006, DARK, [1, 0, 0]);
        g.box(0.1, 0.05, 0.004, COLORS.white, [s * 0.18, -0.4, 0.038]);
      };
      if (preview) {
        // Entfalteter Vorhang, davor eine Hälfte der Tasche
        smokeCurtain(b);
        part(b, [-0.52, -0.42, 0.3], [-6, 24, 4], (g) => half(g, 1));
        return;
      }
      // Zugeklappt: Rücken hinten, beide Hälften nach vorn, außen die Klappen
      for (const s of [-1, 1]) part(b, [s * 0.043, 0, -0.18], [0, s > 0 ? -90 : 90, 0], (g) => half(g, s));
      b.box(0.15, 0.86, 0.02, CRIMSON, [0, 0, -0.19]);
      // Vordere Kante mit Reißverschluss, weißen Stangen und herabhängendem Gurt
      for (const s of [-1, 1]) b.cyl(0.007, 0.5, COLORS.white, [s * 0.016, 0.02, 0.178], [90, 0, 0]);
      band(b, [[0.05, 0.44, 0.1], [0.0, 0.3, 0.192], [-0.01, 0.1, 0.196], [0.02, -0.1, 0.194], [0.0, -0.32, 0.196], [-0.04, -0.44, 0.2]], 0.03, 0.006, DARK, [1, 0, 0]);
      // Trageriemen über der Oberkante
      band(b, [[-0.05, 0.36, 0.08], [-0.03, 0.46, 0.1], [0.02, 0.49, 0.09], [0.05, 0.42, 0.06]], 0.035, 0.006, DARK, [0, 0, 1]);
    },

    // Entfalteter Rauchschutzvorhang links neben der Tasche
    'smoke-curtain-content': (b) => part(b, [-0.8, 0.05, 0], [0, 0, 0], smokeCurtain),

    // ---------- G5 ----------

    // Sechs Reserveflaschen in ihren Köchern, Ventil vorn; im Vorschaubild eine
    'spare-bottles-rack-6'(b, preview = false) {
      if (preview) { spareBottle(b, 0, 0); return; }
      for (const [col, row] of [[-1, 1], [-1, 0], [0, 0], [1, 0], [-1, -1], [0, -1]]) {
        spareBottle(b, col * 0.143, row * 0.22, 0.066, row === 1 || (col === 0 && row === 0) ? DARK : undefined);
      }
    },

    // Lange schmale Kiste aus Blech mit Kartons für Atemfilter; Ursprung unten in der Mitte
    'filter-box'(b, preview = false) {
      part(b, [0, 0, 0], preview ? [38, -20, 0] : [0, 0, 0], (g) => {
        const [w, h, d] = [0.225, 0.17, 0.52];
        g.box(w, 0.008, d, COLORS.steel, [0, 0.004, 0]);
        for (const s of [-1, 1]) g.box(0.008, h, d, COLORS.alu, [s * w / 2, h / 2, 0]).box(w, h, 0.008, COLORS.alu, [0, h / 2, s * d / 2]);
        for (const x of [-0.052, 0.052]) for (const z of [-0.15, 0.03]) {
          g.box(0.098, 0.1, 0.17, 0xc79a63, [x, 0.06, z]).box(0.02, 0.002, 0.17, 0xddb888, [x, 0.111, z]).box(0.05, 0.03, 0.002, COLORS.white, [x, 0.07, z + 0.086]);
        }
        recessedGrip(g, [0, h / 2, d / 2 + 0.008], 0.14);
      });
    },

    // Vier Saugschläuche A nebeneinander entlang z; im Vorschaubild zwei kurze von schräg
    'suction-hoses-4'(b, preview = false) {
      if (preview) part(b, [0, 0, 0], [14, -58, 0], (g) => { for (const x of [-0.085, 0.085]) suctionHose(g, x, 0, 0.7); });
      else for (let i = 0; i < 4; i++) suctionHose(b, (i - 1.5) * 0.155, 0, 1.55, true);
    },

    // Fünf Verkehrsleitkegel ineinander, liegend mit der Öffnung nach vorn; im Vorschaubild ein stehender Stapel
    'traffic-cones-lying-5'(b, preview = false) {
      if (preview) { b.model('traffic-cones', [0, 0, 0]); return; }
      for (let i = 0; i < 5; i++) b.box(0.27, 0.27, 0.022, DARK, [0, 0, 0.2 - i * 0.035]);
      b.cyl(0.1, 0.36, COLORS.orange, [0, 0, -0.12], [0, 180, 0], { front: 0.03 }).cyl(0.075, 0.07, COLORS.white, [0, 0, -0.14], [0, 180, 0], { front: 0.062 });
      // Blick in den vorderen Kegel
      b.cyl(0.1, 0.006, RED, [0, 0, 0.212]).cyl(0.086, 0.004, 0x9c1f18, [0, 0, 0.2155]).cyl(0.045, 0.004, 0x5a1512, [0, 0, 0.218]).ring(0.1, 0.008, RED, [0, 0, 0.213]);
      for (let i = 0; i < 4; i++) b.box(0.03, 0.03, 0.006, RED, [Math.cos(i * 1.571 + 0.785) * 0.108, Math.sin(i * 1.571 + 0.785) * 0.108, 0.212], [0, 0, 45]);
    },

    // Vier Warnblitzleuchten nebeneinander im Ladehalter, Scheiben senkrecht mit der schmalen Seite und dem Bügel nach vorn; im Vorschaubild eine
    'flash-lights-row-4'(b, preview = false) {
      if (preview) { standingLight(b, true); return; }
      const lamp = b.empty();
      part(lamp, [0, 0, 0], [90, 0, 0], (g) => standingLight(g, false));
      for (let i = 0; i < 4; i++) b.merge(lamp, [(i - 1.5) * 0.108, 0, 0], [0, 0, 90]);
    },

    // Kiste der Tauchpumpe TP8 aus Riffelblech: vorn der gelbe B-Schlauch, dahinter die Pumpe, hinten Kabel und Stecker; Ursprung unten in der Mitte
    'pump-crate'(b, preview = false) {
      part(b, [0, 0, 0], preview ? [34, 0, 0] : [0, 0, 0], (g) => {
        const [w, h, d] = [0.34, 0.45, 0.56];
        openBox(g, w, h, d);
        for (const z of [0.1, -0.17]) g.box(w - 0.01, h - 0.02, 0.008, COLORS.steel, [0, h / 2 - 0.01, z]);
        // Schlauchrolle mit Kupplungen
        g.cyl(0.08, 0.2, NEON, [0, 0.35, 0.19], [0, 90, 0]);
        for (const r of [0.03, 0.05, 0.07]) for (const s of [-1, 1]) g.ring(r, 0.003, 0x9aa516, [s * 0.101, 0.35, 0.19], [0, 90, 0]);
        coupling(g, 0.05, [-0.06, 0.445, 0.19], [-80, 0, 0]);
        coupling(g, 0.05, [0.125, 0.4, 0.18], [0, 90, 0]);
        // Pumpe mit Bügel und B-Abgang
        g.cyl(0.115, 0.4, COLORS.steel, [-0.04, 0.24, -0.035], [90, 0, 0]).cyl(0.115, 0.05, 0xdfe5ea, [-0.04, 0.465, -0.035], [-90, 0, 0], { front: 0.08 }).tube([[-0.12, 0.46, -0.035], [-0.11, 0.54, -0.035], [0.02, 0.54, -0.035], [0.03, 0.46, -0.035]], 0.009, DARK);
        g.cyl(0.035, 0.12, COLORS.steel, [0.115, 0.4, -0.03], [90, 0, 0]);
        coupling(g, 0.055, [0.112, 0.47, -0.03], [-90, 0, 0]);
        // Kabel mit rotem Stecker und Personenschutzschalter
        for (let i = 0; i < 4; i++) g.tube([[-0.12, 0.38 + i * 0.014, -0.225], [-0.05, 0.4 + i * 0.014, -0.2], [0.06, 0.39 + i * 0.014, -0.25], [0.13, 0.4 + i * 0.014, -0.215]], 0.008, COLORS.black);
        g.cyl(0.028, 0.08, COLORS.white, [-0.05, 0.46, -0.225], [0, 90, 0]).cyl(0.034, 0.05, RED, [-0.115, 0.46, -0.225], [0, 90, 0]);
        recessedGrip(g, [0, h - 0.09, d / 2 + 0.01]);
        beltFront(g, -w / 2 - 0.01, w / 2 + 0.01, 0.14, d / 2 + 0.014);
      });
    },

    // Inhalt der Kiste: Tauchpumpe, B-Schlauch, Kabel mit Personenschutzschalter und Kantenschutz
    'pump-crate-content'(b) {
      b.model('submersible-pump-large', [-0.34, 0, 0]);
      part(b, [0.02, 0.08, 0], [0, 0, 0], (g) => hoseRoll(g, 0.14, 0.1, NEON, 0.062));
      b.tube(coil(0.1, 0.075, 4, 0.05).map(([x, y, z]) => [x + 0.34, y + 0.1, z]), 0.008, COLORS.black);
      b.box(0.07, 0.11, 0.045, COLORS.yellow, [0.3, -0.09, 0]).box(0.04, 0.03, 0.004, DARK, [0.3, -0.07, 0.024]).cyl(0.03, 0.07, RED, [0.42, -0.08, 0], [0, 90, 0]);
      for (const y of [-0.155, -0.12]) plate(b, [[-0.13, -0.012], [0.13, -0.012], [0.13, 0.012], [-0.13, 0.012]], 0.09, y < -0.13 ? DARK : 0x59636f, [0.0, y, 0]);
    },

    // Vier Schlauchtragekörbe hintereinander, Breite entlang x; im Vorschaubild einer
    'hose-baskets-long-4'(b, preview = false) {
      if (preview) hoseBasket(b, 0, true);
      else for (let i = 0; i < 4; i++) hoseBasket(b, (1.5 - i) * 0.165, i === 0);
    },

    // ---------- Klappfach ----------

    'hose-b-yellow': (b, preview = false) => part(b, [0, 0, 0], preview ? [18, 0, 0] : [0, 0, 0], (g) => flapHose(g, NEON, 1)),
    'hose-b-light': (b, preview = false) => part(b, [0, 0, 0], preview ? [18, 0, 0] : [0, 0, 0], (g) => flapHose(g, HOSE, -1, true)),

    // Druckbegrenzungsventil B: rotes Gehäuse mit gelber Einstellkappe, B-Kupplung an beiden Enden, Abgang nach unten
    'pressure-valve-b'(b) {
      b.cyl(0.052, 0.17, RED, [0, 0, 0], [0, 90, 0]).cyl(0.045, 0.11, RED, [0, 0.06, 0], [90, 0, 0]).cyl(0.055, 0.02, COLORS.steel, [0, 0.12, 0], [90, 0, 0]).cyl(0.047, 0.05, COLORS.yellow, [0, 0.155, 0], [-90, 0, 0], { front: 0.041 });
      for (const s of [-1, 1]) coupling(b, 0.066, [s * 0.11, 0, 0], [0, s * 90, 0]);
      b.cyl(0.03, 0.06, COLORS.steel, [0, -0.06, 0.02], [90, 0, 0]).tube([[-0.055, 0.115, 0.04], [0, 0.115, 0.08], [0.055, 0.115, 0.04]], 0.007, COLORS.steel);
      for (let i = 0; i < 10; i++) b.line([Math.cos(i * 0.628) * 0.047, 0.135, Math.sin(i * 0.628) * 0.047], [Math.cos(i * 0.628) * 0.042, 0.178, Math.sin(i * 0.628) * 0.042], 0xb08a12);
    },

    // Übergangsstück B-C: große B-Kupplung unten, kleine C-Kupplung oben
    'adapter-b-c'(b) {
      part(b, [0, 0, 0], [0, -35, 0], (g) => {
        coupling(g, 0.068, [0, 0, -0.05], [0, 180, 0]);
        g.cyl(0.05, 0.05, COLORS.steel, [0, 0, -0.005], undefined, { front: 0.036 });
        coupling(g, 0.05, [0, 0, 0.055]);
      });
    }
  });
})();
