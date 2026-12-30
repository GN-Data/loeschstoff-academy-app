/**
 * Geräte und Bauformen am Heck des Löschfahrzeugs 41/1 (Pumpenstand, Auszug, Schlauchhaspeln) und unter dem Aufbau für die 3D-Ansicht der Fahrzeugkunde.
 * Aufbau und Regeln: siehe Kopf von js/vehicle-models-rc4.js.
 */
(function() {
  const { COLORS, DEG, coil, plate, chequer, rounded, loft, band, coupling, tire, handset, part, block, slide } = window.Vehicle3D.kit;
  const DARK = 0x2b323b;
  const RED = 0xd62b20;
  const TARP = 0xb3202c; // rote Abdeckplane der Haspeln
  const FRAME = 0xeceadf; // Gestell der Haspeln
  const NEON = 0xdbe52c;
  const STRAP = 0x2456c8; // blauer Haltegurt
  const PANEL = 0x1f4fb0; // Bedientafel der Pumpe
  const GREEN = 0x1f9a5a;
  const CASTING = 0xa9aeb0; // rohes Aluminiumgussteil
  const PURPLE = 0xa8328f; // Kennzeichnung der Kupplungen

  // ---------- Bausteine ----------

  // Handrad mit fünf Speichen, Achse entlang z
  function wheel(b, r, color, p) {
    b.ring(r, r * 0.17, color, p).cyl(r * 0.28, 0.04, DARK, p);
    for (let i = 0; i < 5; i++) b.box(r, r * 0.2, 0.01, color, [p[0] + Math.cos(i * 72 * DEG) * r * 0.5, p[1] + Math.sin(i * 72 * DEG) * r * 0.5, p[2]], [0, 0, i * 72]);
  }

  // Abgang der Pumpe mit farbiger Blindkupplung und schwarzer Halteschlaufe, zeigt nach +z
  function outlet(b, p, r, color) {
    part(b, p, [12, 0, 0], (g) => {
      g.cyl(r * 0.8, 0.16, CASTING, [0, 0, -0.1]).cyl(r * 1.15, 0.02, COLORS.steel, [0, 0, -0.05]);
      coupling(g, r, [0, 0, 0]);
      g.cyl(r * 0.72, 0.012, color, [0, 0, 0.018]).cyl(r * 0.2, 0.03, COLORS.grey, [0, 0, 0.03]);
      g.tube([[0, 0, 0.04], [-0.02, -r * 0.7, 0.06], [0, -r * 1.7, 0.04], [0.02, -r * 1.1, 0.0]], 0.009, COLORS.black);
    });
  }

  // Stange des Haspelgriffs mit roten und weißen Ringen von p nach q
  function stripedBar(b, p, q, r) {
    const n = 11;
    for (let i = 0; i < n; i++) {
      const [s, t] = [i / n, (i + 1) / n];
      b.tube([p.map((v, k) => v + (q[k] - v) * s), p.map((v, k) => v + (q[k] - v) * t)], r, i % 2 ? RED : FRAME);
    }
  }

  // Fünf B-Schläuche, auf die Trommel der Haspel gewickelt; Ursprung in der Achse, die entlang x läuft
  function reelHoses(b, standard) {
    const color = standard ? NEON : 0xe4ddca;
    b.cyl(0.24, 0.62, color, [0, 0, 0], [0, 90, 0], { seg: 32 });
    for (const s of [-1, 1]) {
      b.cyl(0.09, 0.004, DARK, [s * 0.311, 0, 0], [0, 90, 0]);
      for (let r = 0.1; r < 0.235; r += 0.017) b.ring(r, 0.003, standard ? 0x9aa516 : 0xb3ab96, [s * 0.311, 0, 0], [0, 90, 0]);
    }
    band(b, [-60, 0, 60, 110, 150].map((a) => [0.03, Math.sin(a * DEG) * 0.279, -Math.cos(a * DEG) * 0.279]), 0.07, 0.004, standard ? NEON : 0x9a9c94);
  }

  // Rote Plane um die Schläuche mit zwei schwarzen Riemen
  function reelCover(b) {
    loft(b, [-0.24, -0.08, 0.1, 0.27].map((x, k) => Array.from({ length: 24 }, (_, i) => {
      const [a, r] = [i * 15 * DEG, 0.262 + Math.sin(i * 2.3 + k) * 0.006];
      return [x, Math.sin(a) * r, -Math.cos(a) * r];
    })), TARP);
    for (const x of [-0.17, 0.17]) {
      band(b, Array.from({ length: 11 }, (_, i) => i * 36 * DEG).map((a) => [x, Math.sin(a) * 0.275, -Math.cos(a) * 0.275]), 0.022, 0.005, COLORS.black);
      for (const s of [-1, 1]) b.box(0.034, 0.03, 0.01, COLORS.steel, [x, 0.02, s * 0.278]);
    }
  }

  // Handkurbel zum Aufrollen, Griff zeigt nach +z
  const CRANK = [0.5, 0.5, -0.12]; // Platz an der Haspel Wasser
  const reelCrank = (b) => b.box(0.03, 0.18, 0.012, COLORS.steel, [0, 0, 0]).cyl(0.016, 0.12, COLORS.black, [0, 0.08, 0.06]).cyl(0.02, 0.02, COLORS.steel, [0, -0.07, 0]);

  // Einpersonen-Haspel: rote Trommel mit Plane, zwei Luftreifen, weißes Gestell mit Griffbügel; Ursprung am Boden in der Mitte, der Griff zeigt nach +z
  // bare: nur das Gestell mit leerer Trommel, für die Ansicht der einzelnen Haspel
  function hoseReel(b, standard, bare = false) {
    const drum = [0.42, -0.12]; // Höhe und Tiefe der Trommelachse
    for (const s of [-1, 1]) {
      // Seitenscheibe mit gewölbtem Rand, Rad mit roter Felge, Platte dazwischen
      b.cyl(0.33, 0.014, TARP, [s * 0.32, ...drum], [0, s * 90, 0], { seg: 44 }).ring(0.325, 0.012, 0xc4303a, [s * 0.33, ...drum], [0, 90, 0]).ring(0.17, 0.006, 0x8f1822, [s * 0.332, ...drum], [0, 90, 0]);
      part(b, [s * 0.44, 0.235, 0.06], [0, 90, 0], (g) => {
        tire(g, [0, 0, 0], 0.235, 0.036, DARK);
        g.cyl(0.185, 0.078, TARP, [0, 0, 0], undefined, { seg: 40 }).ring(0.18, 0.009, 0xc4303a, [0, 0, s * 0.038]).ring(0.12, 0.005, 0x8f1822, [0, 0, s * 0.04]).cyl(0.026, 0.12, COLORS.steel, [0, 0, s * 0.02]);
      });
      plate(b, rounded([[-0.17, 0.4], [-0.1, 0.52], [0.2, 0.74], [0.26, 0.72], [0.1, 0.34], [0.04, 0.12], [0.0, 0.12], [-0.02, 0.32]], 0.03), 0.012, COLORS.steel, [s * 0.36, 0, 0], [0, -90, 0]);
      b.cyl(0.05, 0.03, COLORS.grey, [s * 0.37, ...drum], [0, 90, 0]);
      // Kurzer Schiebegriff mit schwarzer Kappe
      b.tube([[s * 0.4, 0.72, 0.2], [s * 0.42, 0.64, 0.3], [s * 0.43, 0.6, 0.36]], 0.016, FRAME).cyl(0.022, 0.09, COLORS.black, [s * 0.434, 0.58, 0.385], [32, 0, 0]);
      // Griffbügel: außen gestreift, innen zwei weiße Stangen
      stripedBar(b, [s * 0.2, 0.75, 0.2], [s * 0.255, 1.22, 0.3], 0.017);
      b.tube([[s * 0.1, 0.75, 0.2], [s * 0.115, 1.0, 0.26], [s * 0.12, 1.45, 0.34]], 0.013, FRAME);
    }
    b.tube([[-0.255, 1.22, 0.3], [-0.265, 1.36, 0.325], [-0.21, 1.445, 0.34], [0, 1.455, 0.342], [0.21, 1.445, 0.34], [0.265, 1.36, 0.325], [0.255, 1.22, 0.3]], 0.0175, FRAME);
    b.box(0.86, 0.05, 0.03, FRAME, [0, 0.735, 0.2]).box(0.8, 0.02, 0.02, COLORS.steel, [0, 0.775, 0.18]).cyl(0.016, 0.9, COLORS.steel, [0, 0.235, 0.06], [0, 90, 0]);
    if (bare) b.cyl(0.09, 0.62, 0x8f1822, [0, ...drum], [0, 90, 0]);
    else {
      part(b, [0, ...drum], [0, 0, 0], (g) => { reelHoses(g, standard); reelCover(g); });
      if (!standard) part(b, CRANK, [0, 90, 0], reelCrank);
    }
    if (standard) {
      // Halter für das Standrohr und die Schlüssel
      for (const x of [-0.33, 0.36]) b.box(0.03, 0.13, 0.03, COLORS.steel, [x, 0.83, 0.12]).box(0.03, 0.02, 0.16, COLORS.steel, [x, 0.89, 0.06]);
      b.box(0.02, 0.05, 0.02, RED, [-0.33, 0.8, 0.145]);
      // Blauer Gurt um Standrohr und Schlüssel, das Ende steht nach oben ab
      const loop = [[0.12, 0.1], [0.13, 0.03], [0.11, -0.025], [0.05, -0.035], [-0.02, -0.005], [-0.035, 0.05], [-0.115, 0.11], [-0.115, 0.145], [-0.03, 0.15], [0.05, 0.13], [0.12, 0.1]].map(([y, z]) => [0.02, 0.88 + y, z]);
      band(b, loop.slice(0, 11), 0.032, 0.004, STRAP);
      band(b, [[0.02, 0.995, 0.105], [0.022, 1.04, 0.125], [0.03, 1.09, 0.12], [0.034, 1.12, 0.14]], 0.03, 0.004, STRAP);
      b.box(0.045, 0.04, 0.008, COLORS.steel, [0.02, 0.96, 0.142], [-30, 0, 0]);
      // Hülsen für den Kupplungs- und den Hydrantenschlüssel
      b.box(0.05, 0.05, 0.03, COLORS.steel, [-0.39, 0.845, 0.16], [0, 0, -28]).box(0.05, 0.05, 0.03, COLORS.steel, [0.47, 0.82, 0.16], [0, 60, 0]).box(0.1, 0.02, 0.02, COLORS.steel, [0.42, 0.82, 0.14]);
    }
  }

  // Zubehör an der Haspel Standard: Modell, Lage und Drehung; die Lage in data/vehicle-lf-gr.js folgt daraus
  const REEL_GEAR = [
    ['standpipe-b', [0.0, 0.95, 0.03], [0, 0, 90]],
    ['underground-hydrant-key', [0.02, 0.86, 0.11], [180, 0, 90]],
    ['hydrant-key', [0.47, 0.9, 0.16], [0, 60, -90]],
    ['ball-valve', [-0.52, 0.76, 0.12], [0, 0, 90]],
    ['coupling-wrench', [-0.38, 0.86, 0.16], [0, 0, 62]]
  ];

  window.Vehicle3D.addModels({
    // ---------- Bauformen ----------

    // GR: Pumpenstand mit Bedientafel, Abgängen und Schlauchvorrat; x zählt wie u von links nach rechts, +z zeigt nach hinten; Ursprung in der Fahrzeugmitte auf der Straße
    'bay-lf-gr': (target) => part(target, [0, 0, 0], [0, 90, 0], (b) => {
      const y0 = 1.075;
      chequer(b, 0.94, 0.9, (u, v) => [u - 0.47, y0, 2.36 + v], 0.07);
      // Obere Leiste mit Schaltern und Uhr
      part(b, [0, 1.735, 2.8], [-14, 0, 0], (g) => {
        g.box(0.78, 0.13, 0.05, PANEL, [0, 0, 0]);
        g.cyl(0.03, 0.02, COLORS.black, [0.02, 0.01, 0.03]).cyl(0.032, 0.02, COLORS.black, [0.29, 0.02, 0.03]).cyl(0.02, 0.02, COLORS.black, [-0.28, 0.01, 0.03]);
        for (const [x, y] of [[-0.36, 0.02], [-0.2, 0.02], [-0.25, -0.035], [-0.215, -0.035], [-0.18, -0.035], [0.13, 0.03], [0.165, 0.03], [0.13, -0.03], [0.2, -0.03], [0.235, -0.03], [0.27, -0.035], [0.22, 0.03]]) g.cyl(0.012, 0.014, COLORS.white, [x, y, 0.03]);
      });
      // Untere Tafel mit Druckmessern, Schlitzen der Hebel und Beschriftung
      plate(b, rounded([[-0.4, 1.66], [0.4, 1.66], [0.42, 1.6], [0.42, 1.45], [0.34, 1.38], [0.16, 1.38], [0.12, 1.44], [0.05, 1.4], [-0.34, 1.38], [-0.42, 1.45], [-0.42, 1.6]], 0.02), 0.03, PANEL, [0, 0, 2.86]);
      for (const x of [-0.05, 0.06]) b.cyl(0.048, 0.03, COLORS.steel, [x, 1.525, 2.885]).cyl(0.04, 0.004, COLORS.white, [x, 1.525, 2.902]).line([x, 1.525, 2.906], [x - 0.02, 1.552, 2.906], RED);
      for (const x of [-0.12, 0.13]) b.box(0.014, 0.11, 0.006, COLORS.black, [x, 1.61, 2.878]).box(0.012, 0.02, 0.07, COLORS.black, [x, 1.66, 2.91]).box(0.05, 0.02, 0.02, DARK, [x, 1.665, 2.945]);
      for (const [x, y, n] of [[-0.24, 1.47, 6], [-0.13, 1.44, 5], [0.27, 1.45, 4]]) for (let i = 0; i < n; i++) b.line([x - 0.04, y - i * 0.013, 2.877], [x + 0.035, y - i * 0.013, 2.877], 0x9fbbf0);
      b.box(0.06, 0.03, 0.004, COLORS.white, [0.0, 1.62, 2.878]);
      wheel(b, 0.045, GREEN, [-0.35, 1.53, 2.92]);
      wheel(b, 0.045, GREEN, [0.26, 1.54, 2.92]);
      wheel(b, 0.045, COLORS.yellow, [0.375, 1.54, 2.92]);
      // Pumpengehäuse mit Saugstutzen A in der Mitte
      b.box(0.34, 0.26, 0.3, CASTING, [0, 1.26, 2.72]).box(0.17, 0.17, 0.04, CASTING, [0, 1.27, 2.94]).cyl(0.075, 0.12, CASTING, [0, 1.25, 2.97], [8, 0, 0]);
      for (const x of [-0.07, 0.07]) for (const y of [-0.07, 0.07]) b.cyl(0.011, 0.025, COLORS.steel, [x, 1.27 + y, 2.965], undefined, { seg: 6 });
      part(b, [0, 1.235, 3.06], [10, 0, 0], (g) => {
        coupling(g, 0.09, [0, 0, 0]);
        g.cyl(0.07, 0.014, CASTING, [0, 0, 0.02]).ring(0.045, 0.004, COLORS.grey, [0, 0, 0.028]).cyl(0.015, 0.03, COLORS.steel, [0, 0, 0.035]).tube([[0, 0, 0.05], [0, -0.06, 0.07], [0.01, -0.115, 0.05], [0.03, -0.09, 0.0]], 0.01, COLORS.black);
      });
      // Umschaltklappe mit rotem Hebel, daneben die Abgänge
      b.box(0.05, 0.17, 0.12, CASTING, [0.14, 1.28, 2.9]).box(0.012, 0.19, 0.14, COLORS.steel, [0.12, 1.28, 2.9]).box(0.012, 0.19, 0.14, COLORS.steel, [0.17, 1.28, 2.9]);
      b.box(0.13, 0.03, 0.035, RED, [0.21, 1.39, 2.95], [0, 0, -12]).box(0.03, 0.09, 0.02, DARK, [-0.13, 1.34, 2.96], [-20, 0, 0]).cyl(0.02, 0.09, CASTING, [-0.13, 1.25, 2.93], [0, 90, 0]);
      outlet(b, [-0.27, 1.27, 3.02], 0.054, RED);
      outlet(b, [-0.25, 1.165, 3.13], 0.054, RED);
      outlet(b, [0.27, 1.26, 3.02], 0.054, 0x2f63c8);
      for (const [x, z] of [[-0.27, 2.94], [-0.25, 3.05]]) b.cyl(0.028, 0.05, CASTING, [x, 1.33 - (z - 2.94), z], [90, 0, 0]).add(new b.T.SphereGeometry(0.013, 12, 8), 0x7a2222, [x - 0.06, 1.35 - (z - 2.94), z], undefined, false);
      for (const s of [-1, 1]) b.tube([[s * 0.44, 1.12, 2.98], [s * 0.36, 1.25, 2.9], [s * 0.28, 1.4, 2.8]], 0.032, CASTING);
      // Links gelber Schlauch auf seinem Haken, rechts Schild und Bedienteil mit Spiralkabel
      for (let i = 0; i < 6; i++) b.ring(0.13 - i * 0.013, 0.008, i % 2 ? 0xa8ad2e : NEON, [-0.465 + (i % 2) * 0.008, 1.42, 2.6], [0, 90, 0]);
      b.box(0.006, 0.22, 0.2, COLORS.yellow, [0.488, 1.52, 2.75]);
      for (let i = 0; i < 6; i++) b.line([0.484, 1.6 - i * 0.025, 2.68], [0.484, 1.6 - i * 0.025, 2.82], COLORS.black);
      handset(b, [0.485, 1.5, 3.0], [0, -90, 0]);
      b.tube(coil(0.022, 0.022, 13, 0.34).map(([x, y, z]) => [0.45 + x * 0.6, 1.24 + z, 3.02 + y]), 0.005, COLORS.black);
      // Schräge Rückwand der Saugschlauchlade und Führungen des Auszugs
      b.box(0.94, 0.01, 0.3, COLORS.alu, [0, 2.31, 2.46], [55, 0, 0]);
      for (const s of [-1, 1]) block(b, [s * 0.49 - 0.012, s * 0.49 + 0.012], [1.84, 1.88], [2.5, 3.26], COLORS.grey);
    }),

    // Auszug unter der Saugschlauchlade; unter dem Boden hängt der Schutzkorb für den Saugkorb; Ursprung unten in der Mitte
    'slide-lf-gr'(b) {
      slide(b, 0.92, 0.12, 0.66);
      b.box(0.9, 0.08, 0.008, COLORS.alu, [0, 0.05, -0.02]).box(0.008, 0.08, 0.3, COLORS.alu, [-0.06, 0.05, -0.17]);
      // Gelochtes Blech rechts mit den Schlitzen der Kupplungsschlüssel
      for (let i = 0; i < 4; i++) b.box(0.006, 0.05, 0.42, COLORS.steel, [0.33 + i * 0.034, 0.04, -0.09]);
      const dome = (r) => new b.T.SphereGeometry(r, 26, 8, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38).scale(1, 0.75, 1);
      b.add(dome(0.15), 0x8f979c, [0.17, 0.06, 0.1], undefined, false);
      for (let i = 0; i < 12; i++) {
        const a = i * 30 * DEG;
        b.line([0.17 + Math.cos(a) * 0.14, 0.015, 0.1 + Math.sin(a) * 0.14], [0.17, -0.055, 0.1], COLORS.steel);
      }
      for (const [r, y] of [[0.14, 0.012], [0.11, -0.022], [0.07, -0.043]]) b.ring(r, 0.004, COLORS.steel, [0.17, y, 0.1], [90, 0, 0]);
    },

    // Halter unter dem Fahrzeug: schwarze Leiste mit roten Klemmen vor den Unterlegkeilen; Ursprung in der Fahrzeugmitte auf der Straße
    'bay-lf-chassis'(b) {
      b.box(0.52, 0.05, 0.02, DARK, [-1.6, 0.73, 1.09]).box(0.52, 0.02, 0.26, DARK, [-1.6, 0.712, 0.97]);
      for (const x of [-1.74, -1.46]) b.cyl(0.012, 0.03, COLORS.steel, [x, 0.735, 1.105]).box(0.06, 0.014, 0.012, RED, [x, 0.735, 1.122], [0, 0, x < -1.6 ? 15 : -15]);
      b.tube([[-1.64, 0.82, 1.06], [-1.62, 0.76, 1.09], [-1.6, 0.8, 1.1], [-1.58, 0.76, 1.09], [-1.56, 0.82, 1.06]], 0.006, DARK);
    },

    // ---------- Auszug GR ----------

    // Sammelstück: zwei B-Eingänge vorn, ein A-Ausgang oben; Ursprung in der Mitte
    'collecting-piece'(b) {
      b.cyl(0.062, 0.08, CASTING, [0, 0.05, -0.02], [-80, 0, 0], { front: 0.072 });
      coupling(b, 0.092, [0, 0.105, -0.03], [-80, 0, 0]);
      b.add(new b.T.SphereGeometry(0.07, 22, 14).scale(1.15, 0.8, 0.9), CASTING, [0, 0.01, 0], undefined, false);
      for (const s of [-1, 1]) {
        b.tube([[s * 0.02, 0.02, 0], [s * 0.05, 0, 0.03], [s * 0.075, -0.025, 0.06]], 0.046, CASTING);
        coupling(b, 0.066, [s * 0.088, -0.035, 0.085], [20, s * 38, 0]);
        b.line([s * 0.03, 0.05, 0.052], [s * 0.045, 0.02, 0.07], COLORS.grey);
      }
      b.tube([[0.09, 0.09, -0.02], [0.115, 0.06, 0.0], [0.11, 0.02, 0.02], [0.1, 0.0, 0.04]], 0.004, COLORS.steel);
    },

    // Blinddeckel A: flacher Deckel mit zwei Ringen und Knauf in der Mitte, liegt auf dem Rücken
    'blind-cap-a'(b, preview = false) {
      part(b, [0, 0, 0], preview ? [0, -25, 0] : [-90, 0, 0], (g) => {
        g.cyl(0.092, 0.03, CASTING, [0, 0, 0], undefined, { seg: 40 }).cyl(0.075, 0.02, COLORS.steel, [0, 0, 0.018], undefined, { seg: 36 }).ring(0.062, 0.006, COLORS.grey, [0, 0, 0.028]).cyl(0.045, 0.014, CASTING, [0, 0, 0.03]).ring(0.03, 0.003, COLORS.grey, [0, 0, 0.038]).cyl(0.014, 0.02, COLORS.steel, [0, 0, 0.042]);
        for (const s of [-1, 1]) g.box(0.05, 0.024, 0.024, COLORS.steel, [0, s * 0.082, 0.014]);
        g.cyl(0.006, 0.02, COLORS.steel, [0.085, 0.04, 0.014]);
      });
    },

    // Saugkorb A: Gusskörper mit A-Kupplung oben, zwei Griffen und flachem Lochkorb unten
    'suction-strainer'(b) {
      coupling(b, 0.092, [0, 0.105, 0], [-90, 0, 0]);
      const circle = (r, y) => Array.from({ length: 28 }, (_, i) => [Math.sin(i / 28 * Math.PI * 2) * r, y, Math.cos(i / 28 * Math.PI * 2) * r]);
      loft(b, [circle(0.076, 0.09), circle(0.074, 0.072), circle(0.088, 0.045), circle(0.09, 0.015), circle(0.078, -0.015), circle(0.09, -0.034), circle(0.122, -0.044)], CASTING);
      b.cyl(0.125, 0.016, CASTING, [0, -0.05, 0], [90, 0, 0], { seg: 40 }).cyl(0.12, 0.05, 0x8b8f90, [0, -0.08, 0], [90, 0, 0], { seg: 40 });
      for (let j = 0; j < 3; j++) for (let i = 0; i < 34; i++) {
        const a = (i + (j % 2) * 0.5) * 360 / 34;
        b.add(new b.T.CircleGeometry(0.006, 8), COLORS.black, [Math.sin(a * DEG) * 0.1212, -0.066 - j * 0.015, Math.cos(a * DEG) * 0.1212], [0, a, 0], false);
      }
      for (let i = 0; i < 8; i++) b.cyl(0.006, 0.005, COLORS.grey, [Math.sin(i * 45 * DEG) * 0.112, -0.04, Math.cos(i * 45 * DEG) * 0.112], [90, 0, 0], { seg: 6 });
      for (const s of [-1, 1]) b.tube([[s * 0.085, 0.085, 0], [s * 0.125, 0.08, 0], [s * 0.135, 0.02, 0], [s * 0.118, -0.04, 0]], 0.009, CASTING);
    },

    // Kurzer gelber Schlauch, oval aufgerollt, mit zwei Kupplungen; liegt flach
    'hose-short-yellow'(b, preview = false) {
      part(b, [0, 0, 0], preview ? [50, -20, 0] : [0, 0, 0], (g) => {
        const oval = (k) => Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2; return [Math.cos(a) * 0.15 * k, 0, Math.sin(a) * 0.105 * k]; });
        loft(g, [-0.04, 0.04].map((y) => oval(1).map(([x, , z]) => [x, y, z])), NEON);
        for (const k of [0.94, 0.82, 0.7, 0.58, 0.46, 0.34]) for (const y of [-0.041, 0.041]) g.tube(oval(k).map(([x, , z]) => [x, y, z]), 0.0035, 0x9aa516, true);
        g.box(0.09, 0.06, 0.012, NEON, [-0.15, 0, 0.07], [0, 25, 0]);
        coupling(g, 0.05, [-0.21, 0, 0.09], [0, -65, 0], PURPLE);
        coupling(g, 0.045, [0.03, 0.06, 0.0], [-90, 0, 0], COLORS.grey);
      });
    },

    // Zwei Beutel mit Mehrzweckleine, liegen nebeneinander; im Vorschaubild einer
    'utility-ropes-2'(b, preview = false) {
      for (const x of preview ? [0] : [-0.09, 0.09]) b.model('utility-rope', [x, 0, 0], preview ? [0, 0, 0] : [-70, 0, x < 0 ? 6 : -8]);
    },

    // Drei Kupplungsschlüssel im Halter; im Vorschaubild einer
    'coupling-wrenches-3'(b, preview = false) {
      for (const z of preview ? [0] : [-0.034, 0, 0.034]) b.model('coupling-wrench', [0, 0, z]);
    },

    // ---------- Haspeln und Unterbau ----------

    'hose-reel-standard': (b) => hoseReel(b, true),
    'hose-reel-water': (b) => hoseReel(b, false),
    // Einzelne Haspel in eigener Ansicht: Gestell, Schläuche, Plane und Kurbel getrennt; Ursprung wie bei der ganzen Haspel
    'reel-frame-standard': (b) => hoseReel(b, true, true),
    'reel-frame-water': (b) => hoseReel(b, false, true),
    'reel-hoses-yellow': (b) => reelHoses(b, true),
    'reel-hoses-white': (b) => reelHoses(b, false),
    'reel-cover': (b) => reelCover(b),
    'reel-crank': (b) => reelCrank(b),
    // Haspel Standard mit allem Zubehör, wie sie am Heck hängt
    'hose-reel-loaded'(b) {
      hoseReel(b, true);
      for (const [model, p, r] of REEL_GEAR) b.model(model, p, r);
    },

    // Zwei gelbe Unterlegkeile nebeneinander; im Vorschaubild einer
    'wheel-chocks-row-2'(b, preview = false) {
      for (const x of preview ? [0] : [-0.13, 0.13]) part(b, [x, 0, 0], preview ? [0, -30, 0] : [0, 0, 0], (g) => {
        plate(g, [[-0.095, -0.11], [0.095, -0.11], [0.08, 0.11], [-0.08, 0.11]], 0.014, COLORS.yellow, [0, 0, 0.035], [-14, 0, 0], [[-0.048, -0.01, 0.015, 0.055], [0.048, -0.01, 0.015, 0.055]]);
        g.box(0.16, 0.21, 0.01, COLORS.yellow, [0, 0, -0.06]).box(0.19, 0.012, 0.13, COLORS.yellow, [0, -0.108, 0]);
        for (const s of [-1, 1]) g.box(0.012, 0.21, 0.02, COLORS.yellow, [s * 0.08, 0, 0.045], [-14, 0, 0]);
        g.tube([[0.0, 0.09, 0.02], [0.015, 0.06, 0.05], [0.005, 0.0, 0.065], [0.01, -0.06, 0.085]], 0.004, DARK);
      });
    }
  });
})();
