/**
 * Geräte des Rollcontainers RC6 für die 3D-Ansicht der Fahrzeugkunde.
 * Aufbau und Regeln: siehe Kopf von js/vehicle-models-rc4.js.
 */
(function() {
  const { COLORS, DEG } = window.Vehicle3D.kit;
  const BLUE = 0x2458c9;
  const SHEET_BLUE = 0x2f9be0;
  const GLOVE_GREEN = 0x2f5a48;
  const SUIT_ORANGE = 0xe9573a;
  const WOOD = 0xc98f4e;
  const IRON = 0x3b3f45;

  // Klebebandrolle mit der Achse quer (x)
  function tapeRoll(b, radius, width, color, core, x = 0, z = 0) {
    b.cyl(radius, width, color, [x, 0, z], [0, 90, 0], { seg: 36 });
    for (const side of [-1, 1]) {
      b.cyl(radius * 0.56, 0.003, core, [x + side * width / 2, 0, z], [0, 90, 0], { seg: 28 });
      b.cyl(radius * 0.48, 0.004, COLORS.black, [x + side * width / 2, 0, z], [0, 90, 0], { seg: 28 });
    }
  }

  // Rolle gelb-schwarzes Absperrband, Achse quer (x), das Ende hängt lose
  function barrierTape(b) {
    tapeRoll(b, 0.064, 0.075, COLORS.black, COLORS.yellow, 0, 0);
    for (const x of [-0.034, 0.034]) b.cyl(0.0648, 0.008, COLORS.yellow, [x, 0, 0], [0, 90, 0], { seg: 36 });
    b.box(0.075, 0.003, 0.05, COLORS.yellow, [0, -0.052, 0.063], [14, 0, 0]).box(0.03, 0.004, 0.051, COLORS.black, [0.01, -0.051, 0.063], [14, 0, 0]);
  }

  // Gummistiefel, Spitze nach +z, Höhe 0,31 m
  function boot(b, x) {
    b.cyl(0.036, 0.2, COLORS.black, [x, 0.055, -0.03], [90, 0, 0], { seg: 18 }).ring(0.036, 0.004, COLORS.grey, [x, 0.153, -0.03], [90, 0, 0]);
    b.cyl(0.037, 0.09, COLORS.black, [x, -0.08, -0.03], [90, 0, 0], { seg: 18 });
    b.add(new b.T.SphereGeometry(0.036, 18, 12).scale(1, 1.15, 2.7), COLORS.black, [x, -0.098, 0.052], [0, 0, 0], false);
    b.box(0.07, 0.022, 0.22, COLORS.grey, [x, -0.135, 0.045]);
  }

  // Handschuh mit langer Stulpe, Finger nach oben, Länge 0,3 m
  function glove(b, x, z, thumb) {
    b.cyl(0.036, 0.16, GLOVE_GREEN, [x, -0.07, z], [90, 0, 0], { seg: 18, front: 0.045 });
    b.box(0.075, 0.08, 0.026, GLOVE_GREEN, [x, 0.04, z]);
    for (let i = 0; i < 4; i++) b.cyl(0.0105, 0.075, GLOVE_GREEN, [x - 0.029 + i * 0.0195, 0.108 - Math.abs(i - 1.5) * 0.006, z], [90, 0, 0], { seg: 10 });
    b.cyl(0.011, 0.07, GLOVE_GREEN, [x + thumb * 0.048, 0.045, z + 0.004], [90, thumb * 35, 0], { seg: 10 });
  }

  // Absperrstange mit Öse links und Haken rechts, Spitze unten; low ist das untere Ende
  function stake(b, x, z, thick = 1, low = -0.58) {
    const red = COLORS.red;
    b.cyl(0.007 * thick, 0.62 - low, red, [x, (0.62 + low) / 2, z], [90, 0, 0], { seg: 8 }).cyl(0.001, 0.05, red, [x, low - 0.02, z], [90, 0, 0], { seg: 8, front: 0.007 * thick });
    b.tube([[x, 0.61, z], [x - 0.045, 0.61, z], [x - 0.05, 0.6, z], [x - 0.05, 0.36, z], [x - 0.045, 0.35, z], [x, 0.35, z]], 0.005 * thick, red);
    b.tube([[x, 0.6, z], [x + 0.045, 0.6, z], [x + 0.05, 0.59, z], [x + 0.05, 0.51, z], [x + 0.038, 0.49, z], [x + 0.022, 0.5, z], [x + 0.02, 0.52, z]], 0.005 * thick, red);
  }

  // Schachthaken: ovaler Griff quer zum Rundstahl, unten eine Pfeilspitze
  function manholeHook(b, p) {
    const oval = [];
    for (const s of [1, -1]) for (let i = 0; i <= 6; i++) {
      const t = (-90 + i * 30) * DEG;
      oval.push([s * (0.03 + Math.cos(t) * 0.042), 0.16 + s * Math.sin(t) * 0.042, 0]);
    }
    b.merge(b.empty().tube(oval, 0.008, IRON, true).cyl(0.008, 0.2, IRON, [0, 0.018, 0], [90, 0, 0]).cyl(0.022, 0.05, IRON, [0, -0.1, 0], [90, 0, 0], { front: 0.002, seg: 4 }), p);
  }

  Object.assign(window.Vehicle3D.kit, { manholeHook }); // auch für js/vehicle-models-lf-rechts.js

  window.Vehicle3D.addModels({
    // Zwei breite gelbe Klebebandrollen nebeneinander
    'chemical-tape-1': (b) => tapeRoll(b, 0.076, 0.058, COLORS.yellow, COLORS.white),
    'chemical-tape'(b) {
      for (const x of [-0.031, 0.031]) tapeRoll(b, 0.076, 0.058, COLORS.yellow, COLORS.white, x);
    },

    // Silbergraue Gewebebandrolle
    'duct-tape'(b) {
      tapeRoll(b, 0.056, 0.05, COLORS.grey, COLORS.red);
      b.box(0.05, 0.026, 0.002, COLORS.steel, [0, 0, 0.0565]);
    },

    // Vier Schutzanzug-Sets im durchsichtigen Beutel als Stapel, im Vorschaubild eines:
    // orange gefaltet, darauf Unterziehanzug, Handschuh und Begleitblatt
    'chemical-suit-set'(b, preview = false) {
      const stack = b;
      b = stack.empty();
      if (!preview) {
        for (const z of [-0.066, -0.132, -0.198]) {
          b.box(0.44, 0.31, 0.004, COLORS.foil, [0, 0, z - 0.045]).box(0.4, 0.29, 0.058, SUIT_ORANGE, [-0.01, 0, z - 0.014]);
        }
      }
      b.box(0.44, 0.31, 0.004, COLORS.foil, [0, 0, -0.045]).box(0.018, 0.31, 0.012, COLORS.foil, [0.218, 0, -0.03]);
      b.box(0.4, 0.29, 0.045, SUIT_ORANGE, [-0.01, 0, -0.022]).box(0.38, 0.27, 0.03, SUIT_ORANGE, [-0.01, 0.005, 0.012]);
      b.box(0.34, 0.22, 0.016, 0x3f62a8, [0, 0.015, 0.034]).box(0.11, 0.22, 0.004, COLORS.black, [0.11, 0.015, 0.043]);
      b.box(0.09, 0.06, 0.014, COLORS.grey, [0.13, 0.09, 0.05], [0, 0, -20]);
      for (let i = 0; i < 4; i++) b.cyl(0.009, 0.06, COLORS.black, [0.06, 0.112 - i * 0.017, 0.052], [0, 90, 0], { seg: 10 });
      b.box(0.21, 0.15, 0.003, COLORS.white, [-0.03, -0.02, 0.054], [0, 0, 5]);
      for (let i = 0; i < 5; i++) b.box(0.15 - (i % 2) * 0.03, 0.004, 0.002, COLORS.grey, [-0.035, 0.025 - i * 0.02, 0.056], [0, 0, 5]);
      stack.merge(b, [0, 0, preview ? 0 : 0.095], [0, 0, 0]);
    },

    // Schlosserhammer: schwarzer Kopf mit Finne, Holzstiel mit schwarzem Griff
    hammer(b) {
      b.box(0.055, 0.036, 0.036, COLORS.black, [0.028, 0.13, 0]).box(0.02, 0.04, 0.04, COLORS.black, [0.062, 0.13, 0]);
      b.box(0.03, 0.03, 0.036, COLORS.black, [-0.014, 0.13, 0]).box(0.035, 0.016, 0.036, COLORS.black, [-0.045, 0.125, 0], [0, 0, 14]);
      b.cyl(0.011, 0.16, 0x7a5a3a, [0, 0.045, 0], [90, 0, 0], { seg: 14 });
      b.cyl(0.015, 0.13, COLORS.black, [0, -0.095, 0], [90, 0, 0], { seg: 14 }).cyl(0.018, 0.012, COLORS.black, [0, -0.158, 0], [90, 0, 0], { seg: 14 });
      b.box(0.012, 0.004, 0.022, WOOD, [0, 0.15, 0]);
    },

    // Rolle gelb-schwarzes Absperrband, das Ende hängt lose
    'barrier-tape': (b) => barrierTape(b),

    // Zwei Rollen gelb-schwarzes Absperrband nebeneinander
    'barrier-tapes-2'(b) {
      for (const [x, turn] of [[-0.085, 6], [0.085, -14]]) {
        const roll = b.empty();
        barrierTape(roll);
        b.merge(roll, [x, 0, 0], [0, turn, 0]);
      }
    },

    // Vier Paar schwarze Gummistiefel nebeneinander; im Vorschaubild ein Paar
    'rubber-boots'(b, preview = false) {
      const count = preview ? 2 : 8;
      for (let i = 0; i < count; i++) boot(b, (i - (count - 1) / 2) * (preview ? 0.1 : 0.073));
    },

    // Acht gefaltete blaue Abdeckungen als Stapel
    'drain-covers'(b) {
      for (let i = 0; i < 8; i++) {
        const shift = Math.sin(i * 2.3) * 0.008;
        b.box(0.47 - (i % 3) * 0.012, 0.27, 0.017, i % 2 ? SHEET_BLUE : 0x2587c8, [shift, -shift, (i - 3.5) * 0.0185], [0, 0, shift * 150]);
      }
      // Schweißnähte und Falten der obersten Abdeckung
      b.box(0.44, 0.006, 0.004, 0x7cc4f2, [0, 0.12, 0.075]).box(0.006, 0.24, 0.004, 0x7cc4f2, [-0.03, 0, 0.075], [0, 0, 6]);
      b.tube([[0.05, 0.11, 0.074], [0.08, 0.02, 0.078], [0.06, -0.12, 0.074]], 0.004, 0x7cc4f2);
    },

    // Vier Schachthaken in zwei Lagen; im Vorschaubild zwei
    'manhole-hooks'(b, preview = false) {
      if (preview) for (const s of [-1, 1]) manholeHook(b, [s * 0.1, 0, 0]);
      else for (const z of [-0.018, 0.018]) for (const s of [-1, 1]) manholeHook(b, [s * 0.08 + z * 0.9, 0, z]);
    },

    // Faltbare rote Auffangwanne, zusammengelegt; im Vorschaubild aufgestellt mit Seilen an den Ecken
    'folding-basin'(b, preview = false) {
      if (!preview) {
        for (let i = 0; i < 5; i++) b.box(0.31 - (i % 2) * 0.012, 0.27 - (i % 2) * 0.01, 0.011, i % 2 ? COLORS.darkRed : COLORS.red, [0, 0, (i - 2) * 0.0125]);
        b.box(0.05, 0.055, 0.004, COLORS.black, [0, 0.09, 0.033]).box(0.03, 0.012, 0.005, COLORS.steel, [0, 0.102, 0.034]);
        for (const x of [-0.12, 0.12]) b.box(0.03, 0.02, 0.005, COLORS.steel, [x, 0.115, 0.033]).ring(0.012, 0.003, COLORS.steel, [x, 0.14, 0.03]);
        return;
      }
      const w = 0.6;
      const h = 0.18;
      b.box(w, 0.008, w, COLORS.darkRed, [0, -h / 2, 0]);
      for (const side of [-1, 1]) {
        b.box(w, h, 0.01, COLORS.red, [0, 0, side * w / 2]).box(0.01, h, w, COLORS.red, [side * w / 2, 0, 0]);
      }
      for (const x of [-1, 1]) for (const z of [-1, 1]) {
        const a = [x * 0.12, h / 2 + 0.005, z * w / 2];
        const c = [x * w / 2, h / 2 + 0.005, z * 0.12];
        b.tube([a, [x * 0.19, h / 2 - 0.02, z * 0.19], c], 0.004, COLORS.steel);
        b.box(0.035, 0.05, 0.018, COLORS.steel, [a[0], h / 2 - 0.012, a[2]]).box(0.018, 0.05, 0.035, COLORS.steel, [c[0], h / 2 - 0.012, c[2]]);
      }
    },

    // Drei ineinandergesteckte blaue Eimer mit Drahtbügeln
    buckets(b) {
      b.cyl(0.095, 0.24, BLUE, [0, -0.03, 0], [-90, 0, 0], { front: 0.122, seg: 36, open: true });
      b.cyl(0.094, 0.006, BLUE, [0, -0.147, 0], [90, 0, 0], { seg: 36 }).ring(0.097, 0.005, BLUE, [0, -0.146, 0], [90, 0, 0]);
      for (const y of [0.09, 0.118, 0.146]) {
        b.cyl(0.123, 0.02, BLUE, [0, y - 0.008, 0], [90, 0, 0], { seg: 36, open: true }).ring(0.125, 0.006, 0x3f74e0, [0, y, 0], [90, 0, 0]);
        b.tube([[-0.128, y, 0], [-0.1, y - 0.04, 0.085], [0, y - 0.065, 0.13], [0.1, y - 0.04, 0.085], [0.128, y, 0]], 0.003, COLORS.steel);
      }
    },

    // Fünf Paar dunkelgrüne Schutzhandschuhe als Bündel; im Vorschaubild ein Paar
    'chemical-gloves'(b, preview = false) {
      if (preview) {
        glove(b, -0.065, 0, 1);
        glove(b, 0.065, 0, -1);
        return;
      }
      for (let i = 0; i < 5; i++) for (const side of [-1, 1]) glove(b, side * 0.032 + (i - 2) * 0.003, (i - 2) * 0.007, side);
    },

    // Fünf Flaschen Spülmittel, drei vorn und zwei hinten
    'dish-soap'(b) {
      for (const [x, z] of [[-0.075, 0.037], [0, 0.037], [0.075, 0.037], [-0.0375, -0.037], [0.0375, -0.037]]) {
        b.cyl(0.034, 0.18, 0x8fd46a, [x, -0.03, z], [90, 0, 0], { seg: 20 }).cyl(0.034, 0.03, 0x8fd46a, [x, 0.075, z], [-90, 0, 0], { seg: 20, front: 0.014 });
        b.cyl(0.015, 0.032, COLORS.white, [x, 0.105, z], [90, 0, 0], { seg: 12 });
        b.cyl(0.0348, 0.075, COLORS.white, [x, -0.035, z], [90, 0, 0], { seg: 20, open: true }).box(0.03, 0.022, 0.003, 0x3f9d3a, [x, -0.03, z + 0.035]);
      }
    },

    // Bündel schwarzer Kabelbinder
    'cable-ties'(b) {
      for (let i = 0; i < 9; i++) {
        const x = (i % 3 - 1) * 0.008;
        const z = (Math.floor(i / 3) - 1) * 0.006;
        b.box(0.005, 0.2, 0.002, COLORS.black, [x + (i - 4) * 0.0006, 0, z], [0, 0, (i - 4) * 0.7]).box(0.008, 0.009, 0.006, COLORS.black, [x, 0.103, z]);
      }
      b.box(0.034, 0.012, 0.024, COLORS.yellow, [0, 0, 0]);
    },

    // Gefaltete blaue Folie mit umgeschlagener Kante
    'plastic-sheet'(b) {
      for (let i = 0; i < 4; i++) b.box(0.34 - i * 0.006, 0.22 - (i % 2) * 0.008, 0.018, i % 2 ? SHEET_BLUE : 0x2380b8, [0, 0, (i - 1.5) * 0.02]);
      b.cyl(0.026, 0.34, 0x2380b8, [0, 0.105, 0], [0, 90, 0], { seg: 18 });
      b.tube([[-0.1, 0.07, 0.041], [-0.04, 0, 0.044], [0.05, -0.09, 0.041]], 0.003, 0x7cc4f2).tube([[0.13, 0.08, 0.041], [0.1, 0.02, 0.044], [0.12, -0.06, 0.041]], 0.003, 0x7cc4f2);
    },

    // Blaue Überziehschuhe: zwei geraffte Hüllen mit Gummizug
    'shoe-covers'(b) {
      for (const x of [-0.065, 0.065]) {
        b.cyl(0.04, 0.1, SHEET_BLUE, [x, -0.005, 0.02], [0, 0, 0], { seg: 14, front: 0.032 }).cyl(0.04, 0.05, SHEET_BLUE, [x, -0.005, -0.045], [0, 0, 0], { seg: 14 });
        b.box(0.072, 0.012, 0.15, 0x2587c8, [x, -0.036, 0.005]);
        b.add(new b.T.TorusGeometry(0.024, 0.009, 8, 24).scale(1, 1.5, 1), 0x7cc4f2, [x, 0.03, -0.02], [90, 0, 0], false);
        b.add(new b.T.CircleGeometry(0.022, 20).scale(1, 1.5, 1), COLORS.black, [x, 0.036, -0.02], [-90, 0, 0], false);
      }
    },

    // Zehn rote Absperrstangen, eng gebündelt; im Vorschaubild drei nebeneinander
    'barrier-stakes'(b, preview = false) {
      if (preview) for (const x of [-0.16, 0, 0.16]) stake(b, x, 0, 1.6);
      else for (let i = 0; i < 10; i++) {
        stake(b, ((i % 5) - 2) * 0.026 + (i < 5 ? 0 : 0.01), i < 5 ? 0.01 : -0.01);
      }
    },

    // Sieben kürzere Absperrstangen, zum Platzsparen hochkant gedreht; im Vorschaubild drei
    'barrier-stakes-7'(b, preview = false) {
      if (preview) { for (const x of [-0.16, 0, 0.16]) stake(b, x, 0, 1.6, -0.38); return; }
      for (let i = 0; i < 7; i++) {
        const part = b.empty();
        stake(part, 0, 0, 1.4, -0.38);
        b.merge(part, [(i - 3) * 0.012, -0.1, 0], [0, 90, 0]);
      }
    }
  });
})();
