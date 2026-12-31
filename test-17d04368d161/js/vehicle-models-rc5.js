/**
 * Geräte des Rollcontainers RC5 für die 3D-Ansicht der Fahrzeugkunde.
 * Aufbau und Regeln: siehe Kopf von js/vehicle-models-rc4.js.
 */
(function() {
  const { COLORS, DEG, coil } = window.Vehicle3D.kit;
  const NEON = 0xf2ee3a; // Gelb der Rohrgestelle und Leuchtstreifen
  const OLIVE = 0x66713f;
  const SOCKET = 0x6d7565;
  const LEG = 0xff9a24;
  const BLUE = 0x2f78c4;

  // Zusammengeklapptes Stativ mit Teller unten und Steckzapfen oben, Höhe 1,02 m
  function foldedTripod(b, x, color) {
    b.cyl(0.075, 0.012, COLORS.steel, [x, -0.5, 0], [90, 0, 0], { seg: 3 });
    for (const angle of [90, 210, 330]) {
      const dx = Math.cos(angle * DEG) * 0.046;
      const dz = Math.sin(angle * DEG) * 0.046;
      b.cyl(0.015, 0.78, color, [x + dx, -0.05, dz], [90, 0, 0], { seg: 14 });
      b.cyl(0.019, 0.05, COLORS.black, [x + dx, -0.46, dz], [90, 0, 0], { seg: 14 });
    }
    b.cyl(0.012, 0.9, COLORS.steel, [x, -0.05, 0], [90, 0, 0], { seg: 12 });
    b.cyl(0.05, 0.022, COLORS.black, [x, -0.12, 0], [90, 0, 0], { seg: 6 });
    b.cyl(0.068, 0.05, COLORS.black, [x, 0.35, 0], [90, 0, 0], { seg: 6 });
    b.cyl(0.022, 0.08, COLORS.steel, [x, 0.41, 0], [90, 0, 0]).cyl(0.015, 0.09, COLORS.steel, [x, 0.48, 0], [90, 0, 0]);
    b.ring(0.024, 0.005, COLORS.steel, [x, 0.43, 0], [90, 0, 0]);
  }

  // Aufgestelltes Stativ, nur für das Vorschaubild
  function openTripod(b, color) {
    for (const angle of [90, 210, 330]) {
      const dx = Math.cos(angle * DEG);
      const dz = Math.sin(angle * DEG);
      b.tube([[dx * 0.05, 0.3, dz * 0.05], [dx * 0.19, -0.1, dz * 0.19], [dx * 0.33, -0.5, dz * 0.33]], 0.016, color);
      b.tube([[0, -0.25, 0], [dx * 0.12, -0.25, dz * 0.12], [dx * 0.24, -0.25, dz * 0.24]], 0.007, COLORS.steel);
      b.cyl(0.024, 0.05, COLORS.black, [dx * 0.335, -0.51, dz * 0.335], [90, 0, 0], { seg: 12 });
    }
    b.cyl(0.014, 0.95, COLORS.steel, [0, 0.2, 0], [90, 0, 0]).cyl(0.02, 0.09, COLORS.steel, [0, 0.68, 0], [90, 0, 0]);
    b.cyl(0.07, 0.05, COLORS.black, [0, 0.31, 0], [90, 0, 0], { seg: 6 }).cyl(0.03, 0.03, COLORS.black, [0, -0.25, 0], [90, 0, 0]);
  }

  // Gelbe Koffer der Akku-Leuchte mit schwarzem Mittelteil, stehend, Höhe 0,5 m
  function lightCase(b) {
    b.box(0.13, 0.36, 0.11, COLORS.black, [0, 0, -0.035]);
    for (const x of [-1, 1]) for (const y of [-1, 1]) {
      b.box(0.125, 0.19, 0.18, COLORS.yellow, [x * 0.105, y * 0.15, 0]);
      b.box(0.1, 0.012, 0.188, COLORS.ochre, [x * 0.105, y * 0.105, 0]).box(0.1, 0.012, 0.188, COLORS.ochre, [x * 0.105, y * 0.2, 0]);
    }
    for (const x of [-1, 1]) b.box(0.07, 0.12, 0.13, COLORS.yellow, [x * 0.085, 0, -0.01]).box(0.03, 0.04, 0.012, COLORS.black, [x * 0.085, 0, 0.06]);
  }

  window.Vehicle3D.addModels({
    // Stromerzeuger im gelben Rohrgestell: links Schalttafel mit Steckdosen, rechts schwarzer Motor
    generator(b) {
      for (const z of [-0.17, 0.17]) {
        b.tube([[-0.34, -0.22, z], [-0.36, -0.1, z], [-0.36, 0.16, z], [-0.32, 0.215, z], [0, 0.22, z], [0.32, 0.215, z], [0.36, 0.16, z], [0.36, -0.1, z], [0.34, -0.22, z]], 0.015, COLORS.yellow);
        b.box(0.72, 0.045, 0.02, COLORS.steel, [0, -0.225, z]);
      }
      for (const x of [-0.36, 0.36]) b.cyl(0.013, 0.34, COLORS.yellow, [x, 0.1, 0]);
      b.box(0.6, 0.05, 0.3, COLORS.yellow, [0.02, 0.2, 0]);
      // Schalttafel
      b.box(0.24, 0.36, 0.27, COLORS.yellow, [-0.21, -0.02, 0.01]);
      b.box(0.12, 0.05, 0.008, COLORS.black, [-0.255, 0.125, 0.148]).box(0.06, 0.06, 0.008, COLORS.white, [-0.135, 0.12, 0.148]);
      b.cyl(0.032, 0.03, SOCKET, [-0.275, 0.05, 0.158], [0, 0, 0], { seg: 16 });
      for (const x of [-0.275, -0.205, -0.135]) b.cyl(0.028, 0.03, SOCKET, [x, -0.025, 0.158], [0, 0, 0], { seg: 16 });
      b.box(0.08, 0.02, 0.008, COLORS.black, [-0.25, -0.1, 0.148]).cyl(0.012, 0.02, COLORS.steel, [-0.13, -0.12, 0.155]);
      // Generator mit Kühlrippen und Motor
      b.cyl(0.11, 0.14, COLORS.ochre, [-0.02, -0.06, 0], [0, 90, 0]);
      for (let i = 0; i < 4; i++) b.ring(0.112, 0.006, COLORS.yellow, [-0.065 + i * 0.03, -0.06, 0], [0, 90, 0]);
      b.box(0.22, 0.26, 0.24, COLORS.black, [0.18, 0, 0]).box(0.09, 0.075, 0.03, COLORS.steel, [0.16, 0.09, 0.13]);
      b.cyl(0.1, 0.05, COLORS.black, [0.31, -0.02, 0], [0, 90, 0]).cyl(0.035, 0.09, COLORS.black, [0.13, -0.12, 0.15], [60, 0, 0]);
      b.cyl(0.035, 0.012, COLORS.steel, [0.13, -0.095, 0.19], [60, 0, 0]);
      for (let i = 0; i < 4; i++) b.box(0.008, 0.12, 0.012, 0x5a646f, [0.22 + i * 0.018, -0.02, 0.124]);
    },

    // Olivgrüner Blechkanister mit drei Griffen und eingeprägtem Kreuz
    'fuel-can'(b) {
      b.box(0.33, 0.37, 0.15, OLIVE, [0, -0.045, 0]).box(0.22, 0.05, 0.13, OLIVE, [0.03, 0.16, 0]);
      b.box(0.34, 0.012, 0.012, 0x56613a, [0, -0.045, 0.078]).box(0.012, 0.37, 0.012, 0x56613a, [0, -0.045, 0.078]);
      for (const side of [-1, 1]) b.box(0.4, 0.014, 0.008, 0x56613a, [0, -0.045, 0.079], [0, 0, side * 46]);
      for (const z of [-0.042, 0, 0.042]) b.tube([[-0.05, 0.185, z], [-0.045, 0.222, z], [0.03, 0.225, z], [0.11, 0.222, z], [0.12, 0.185, z]], 0.01, OLIVE);
      // Verschluss mit Bügel
      b.cyl(0.03, 0.07, OLIVE, [-0.125, 0.155, 0], [-90, -25, 0]).box(0.08, 0.014, 0.05, 0x56613a, [-0.14, 0.19, 0], [0, 0, 25]);
    },

    // Scheinwerferbrücke: gelbes Rohrgestell mit zwei schwarzen LED-Scheinwerfern, Spiralkabel und blau-weißen Steckern
    'light-bridge'(b) {
      b.box(0.68, 0.012, 0.27, NEON, [0, -0.17, 0]);
      for (const z of [-0.12, 0.12]) {
        b.tube([[-0.32, -0.165, z], [-0.33, 0, z], [-0.32, 0.12, z], [-0.27, 0.165, z], [0, 0.17, z], [0.27, 0.165, z], [0.32, 0.12, z], [0.33, 0, z], [0.32, -0.165, z]], 0.013, NEON);
      }
      b.cyl(0.013, 0.24, NEON, [0, 0.17, 0]).box(0.02, 0.12, 0.02, NEON, [0, -0.11, 0]);
      for (const x of [-0.155, 0.155]) {
        // Kühlkörper hinten sichtbar, Lichtseite mit Leuchtfeldern nach hinten
        b.box(0.25, 0.19, 0.07, COLORS.black, [x, 0.03, -0.01], [-14, 0, 0]).box(0.23, 0.17, 0.008, COLORS.white, [x, 0.02, -0.052], [-14, 0, 0]);
        for (let i = 0; i < 5; i++) b.box(0.2, 0.008, 0.075, 0x5a646f, [x, 0.085 - i * 0.012, -0.024], [-14, 0, 0]);
        for (const side of [-1, 1]) b.tube([[x + side * 0.09, 0.08, 0.035], [x + side * 0.125, 0.06, 0.065], [x + side * 0.125, -0.02, 0.085], [x + side * 0.09, -0.04, 0.06]], 0.007, COLORS.black);
        // Kabelschlaufen auf der Rückwand
        for (const r of [0.05, 0.065, 0.08]) b.ring(r, 0.005, COLORS.black, [x, 0.02, 0.048], [-14, 0, 0]);
        // Steckdose mit blau-weißem Stecker
        b.box(0.055, 0.045, 0.05, COLORS.white, [x * 1.1, -0.142, 0.09]).cyl(0.023, 0.03, COLORS.white, [x * 1.1, -0.105, 0.09], [90, 0, 0]);
        b.cyl(0.021, 0.035, BLUE, [x * 1.1, -0.075, 0.09], [90, 0, 0]).cyl(0.012, 0.04, COLORS.white, [x * 1.1, -0.045, 0.09], [90, 0, 0]);
      }
      // Spiralkabel quer in der Mitte
      b.box(0.17, 0.04, 0.06, NEON, [0, -0.145, 0.085]);
      for (let i = 0; i < 15; i++) b.ring(0.02, 0.006, COLORS.black, [-0.105 + i * 0.015, -0.1 + Math.sin(i * 0.45) * 0.012, 0.09], [0, 90, 0]);
    },

    // Drei gelbe Kabeltrommeln: zwei vorn, eine dahinter
    'yellow-reels'(b) {
      b.model('yellow-reel', [-0.19, 0, 0.11]).model('yellow-reel', [0.19, 0, 0.11]).model('yellow-reel', [0.19, 0, -0.13]);
    },

    // Fäustel: kurzer Holzstiel mit schwerem Stahlkopf
    'club-hammer'(b) {
      b.cyl(0.015, 0.25, 0xc98d4b, [0, -0.03, 0], [90, 0, 0]).cyl(0.018, 0.09, 0xb87a3a, [0, -0.11, 0], [90, 0, 0]);
      b.box(0.075, 0.044, 0.044, COLORS.grey, [0, 0.095, 0]);
      for (const x of [-1, 1]) b.cyl(0.026, 0.022, COLORS.steel, [x * 0.048, 0.095, 0], [0, 90, 0], { seg: 8 });
    },

    // Zwei Abspann-Sets nebeneinander: je drei aufgewickelte Seile und drei Erdnägel mit Haken
    'guy-sets'(b) {
      for (const x of [-0.095, 0.095]) {
        for (const [y, z] of [[0.012, -0.03], [0, 0], [-0.012, 0.03]]) {
          for (const r of [0.036, 0.045, 0.054]) b.ring(r, 0.0052, COLORS.white, [x - 0.03, y, z]);
          b.cyl(0.012, 0.03, COLORS.grey, [x - 0.03, y + 0.045, z], [90, 0, 0], { seg: 8 });
        }
        for (const i of [0, 1, 2]) {
          const px = x + 0.042 + i * 0.02;
          b.cyl(0.007, 0.2, COLORS.steel, [px, -0.01, 0], [90, 0, 0], { seg: 8 });
          b.tube([[px, 0.085, 0], [px, 0.104, 0.004], [px, 0.108, 0.02], [px, 0.092, 0.028]], 0.006, COLORS.steel);
        }
      }
    },

    // Zwei Dreibeinstative mit orangen Beinen; im Vorschaubild ein aufgestelltes
    tripods(b, preview = false) {
      if (preview) openTripod(b, LEG);
      else for (const x of [-0.095, 0.095]) foldedTripod(b, x, LEG);
    },

    // Dasselbe Stativ einzeln mit gelben Beinen
    'tripod-single'(b, preview = false) {
      if (preview) openTripod(b, COLORS.yellow);
      else foldedTripod(b, 0, COLORS.yellow);
    },

    // 360-Grad-Beleuchtung: klarer Zylinder mit gelben Streifen und schwarzen Kappen
    'area-light'(b) {
      b.cyl(0.082, 0.7, COLORS.foil, [0, 0, 0], [90, 0, 0], { seg: 32 });
      for (let i = 0; i < 6; i++) {
        const angle = i * 60 + 30;
        b.box(0.02, 0.7, 0.014, NEON, [Math.sin(angle * DEG) * 0.084, 0, Math.cos(angle * DEG) * 0.084], [0, angle, 0]);
      }
      for (const y of [-0.21, -0.07, 0.07, 0.21]) b.ring(0.083, 0.0025, COLORS.grey, [0, y, 0], [90, 0, 0]);
      for (const y of [-1, 1]) b.cyl(0.094, 0.05, COLORS.black, [0, y * 0.37, 0], [90, 0, 0], { seg: 32 });
      b.cyl(0.02, 0.06, COLORS.steel, [0, -0.42, 0], [90, 0, 0]).ring(0.016, 0.004, COLORS.steel, [0, 0.41, 0]);
    },

    // Akku-Leuchte mit eingeklapptem Mast; im Vorschaubild liegt der Koffer und der Mast steht
    'mast-light'(b, preview = false) {
      if (!preview) {
        lightCase(b);
        b.cyl(0.014, 0.44, COLORS.black, [0, 0, 0.055], [90, 0, 0]).box(0.15, 0.05, 0.06, COLORS.black, [0, 0.225, 0.065]);
        for (const y of [0.13, 0.09, 0.05, 0.01]) b.cyl(0.021, 0.028, COLORS.black, [0, y, 0.055], [90, 0, 0]);
        b.cyl(0.021, 0.045, COLORS.red, [0, -0.13, 0.055], [90, 0, 0]).box(0.05, 0.05, 0.05, COLORS.black, [0, -0.205, 0.05]);
        return;
      }
      const body = b.empty();
      lightCase(body);
      b.merge(body, [0, 0, 0], [-90, 0, 90]);
      b.cyl(0.014, 0.75, COLORS.black, [0.17, 0.4, 0], [90, 0, 0]);
      for (const y of [0.24, 0.29, 0.34, 0.39]) b.cyl(0.022, 0.028, COLORS.black, [0.17, y, 0], [90, 0, 0]);
      b.box(0.24, 0.15, 0.05, COLORS.black, [0.17, 0.83, 0.01], [-8, 0, 0]);
      for (const x of [-1, 1]) for (const y of [-1, 0, 1]) b.cyl(0.018, 0.012, COLORS.white, [0.17 + x * 0.065, 0.83 + y * 0.042, 0.04], [-8, 0, 0], { seg: 14 });
      b.box(0.05, 0.02, 0.008, COLORS.red, [0.17, 0.875, 0.032], [-8, 0, 0]);
    },

    // Handsteuerung: gelbes Gehäuse mit zwei Tastern und Drehschalter an gelbem Kabel
    'light-control'(b) {
      b.tube(coil(0.12, 0.1, 3, 0.05).map(([x, y, z]) => [x, y, z - 0.05]), 0.007, COLORS.yellow);
      b.box(0.07, 0.17, 0.05, NEON, [0, 0, 0.02]);
      for (const y of [-1, 1]) b.cyl(0.016, 0.03, COLORS.black, [0, y * 0.1, 0.02], [90, 0, 0]);
      b.tube([[0, 0.11, 0.02], [0.01, 0.14, 0.01], [0.06, 0.13, -0.02], [0.1, 0.055, -0.03]], 0.007, COLORS.yellow);
      b.tube([[0, -0.11, 0.02], [-0.01, -0.14, 0.01], [-0.06, -0.13, -0.03], [-0.1, -0.055, -0.05]], 0.007, COLORS.yellow);
      for (const y of [0.05, 0.005]) b.cyl(0.02, 0.008, COLORS.white, [0, y, 0.048]).cyl(0.014, 0.014, COLORS.ochre, [0, y, 0.05]);
      b.cyl(0.021, 0.008, COLORS.white, [0, -0.045, 0.048]).cyl(0.015, 0.014, COLORS.black, [0, -0.045, 0.05]).box(0.01, 0.034, 0.014, COLORS.black, [0, -0.045, 0.06], [0, 0, -40]);
    }
  });
})();
