/**
 * Geräte der Fahrzeugkunde, zuerst gezeichnet für den RC4 (Issue #10).
 * Alle Dateien js/vehicle-models-*.js bilden eine gemeinsame Sammlung: Jeder Rollcontainer darf jedes Gerät nutzen.
 * Vorderseite zeigt nach +z, Ursprung in der Mitte, Maße in Metern. b ist der Baukasten ModelBuilder aus js/vehicle-3d.js,
 * preview ist beim Zeichnen des Vorschaubilds true.
 */
(function() {
  const { COLORS, DEG, coil, windings } = window.Vehicle3D.kit;

  window.Vehicle3D.addModels({
    // Be- und Entlüftungsgerät: großer roter Axiallüfter mit Schaltkasten
    'duct-fan'(b) {
      b.cyl(0.2, 0.34, COLORS.red, [0, 0, 0], [0, 0, 0], { open: true, seg: 36 });
      b.cyl(0.197, 0.01, COLORS.black, [0, 0, -0.1], [0, 0, 0], { seg: 36 });
      b.ring(0.205, 0.014, COLORS.ochre, [0, 0, 0.17]).ring(0.205, 0.014, COLORS.red, [0, 0, -0.17]);
      for (let i = 0; i < 8; i++) {
        const a = i * 45;
        b.box(0.075, 0.125, 0.008, COLORS.darkRed,
          [Math.sin(-a * DEG) * 0.12, Math.cos(a * DEG) * 0.12, 0.04], [0, 32, a]);
      }
      b.cyl(0.06, 0.12, COLORS.red, [0, 0, 0.06]).cyl(0.026, 0.012, COLORS.yellow, [0, 0, 0.126]);
      b.mesh(0.2, 0.172, COLORS.steel, 0.025);
      // Ecklaschen, Tragrohre, Füße
      for (const x of [-1, 1]) {
        b.box(0.07, 0.05, 0.03, COLORS.red, [x * 0.175, 0.17, 0.16], [0, 0, x * -40]);
        b.cyl(0.014, 0.36, COLORS.red, [x * 0.185, 0.185, 0]);
        b.box(0.05, 0.05, 0.32, COLORS.darkRed, [x * 0.12, -0.2, 0]);
      }
      // Schaltkasten mit Stecker
      b.box(0.17, 0.09, 0.14, COLORS.grey, [-0.02, 0.24, -0.02]).box(0.12, 0.04, 0.1, COLORS.black, [-0.02, 0.3, -0.02]);
      b.cyl(0.028, 0.11, COLORS.black, [0.12, 0.25, 0.05], [0, 60, 0]);
    },

    // Turbolüfter: schwarzer Korb, rote Nabe, rotes Fahrgestell
    'turbo-fan'(b) {
      b.cyl(0.19, 0.13, COLORS.black, [0, 0, 0], [0, 0, 0], { open: true, seg: 36 });
      b.cyl(0.186, 0.01, 0x4a525c, [0, 0, -0.03], [0, 0, 0], { seg: 36 });
      for (let i = 0; i < 24; i++) {
        const a = i * 15 * DEG;
        b.box(0.007, 0.115, 0.007, COLORS.black, [Math.sin(a) * 0.13, Math.cos(a) * 0.13, 0.064], [0, 0, -i * 15]);
      }
      b.ring(0.192, 0.009, COLORS.red, [0, 0, 0.066]).ring(0.13, 0.004, COLORS.black, [0, 0, 0.068]);
      b.cyl(0.074, 0.02, COLORS.red, [0, 0, 0.066]).box(0.075, 0.035, 0.006, COLORS.yellow, [0, 0, 0.08]);
      b.cyl(0.075, 0.13, COLORS.steel, [0, 0, -0.13]).box(0.12, 0.08, 0.09, COLORS.white, [0, 0.1, -0.13]);
      for (const x of [-0.15, 0.15]) {
        b.tube([[x, -0.225, 0.1], [x, -0.225, -0.17], [x, 0.05, -0.13], [x, 0.2, -0.1]], 0.011, COLORS.red);
        b.cyl(0.055, 0.035, COLORS.black, [x * 1.2, -0.19, -0.19], [0, 90, 0]);
        b.cyl(0.028, 0.045, COLORS.red, [x * 1.2, -0.19, -0.19], [0, 90, 0]);
      }
      b.cyl(0.011, 0.36, COLORS.red, [0, -0.225, 0.1], [0, 90, 0]).cyl(0.011, 0.36, COLORS.red, [0, 0.2, -0.1], [0, 90, 0]);
    },

    // Orangefarbenes Verlängerungskabel mit Stecker und Kupplung
    'orange-cable'(b) {
      b.tube(coil(0.14, 0.095, 5, 0.05), 0.008, COLORS.orange);
      b.cyl(0.02, 0.07, COLORS.orange, [0.15, -0.06, 0.05], [0, 90, 35]).cyl(0.017, 0.06, COLORS.orange, [-0.14, -0.08, 0.04], [0, 90, -30]);
      for (const y of [-0.005, 0.012]) b.cyl(0.003, 0.03, COLORS.steel, [0.196, -0.03 + y, 0.05], [0, 90, 35], { seg: 8 });
    },

    // Leichtschaumvorsatz: rote Trommel mit Sieb, Ventil und Kupplung
    'foam-head'(b) {
      b.cyl(0.19, 0.18, COLORS.red, [0, 0, 0], [0, 0, 0], { open: true, seg: 40 });
      b.cyl(0.187, 0.008, 0xaab3bb, [0, 0, 0.06], [0, 0, 0], { seg: 40 });
      b.mesh(0.186, 0.066, 0x5d6771, 0.016);
      for (const z of [-0.09, 0, 0.09]) b.ring(0.192, z === 0 ? 0.006 : 0.011, COLORS.red, [0, 0, z]);
      b.ring(0.085, 0.004, COLORS.steel, [0, 0, 0.074]);
      b.cyl(0.004, 0.37, COLORS.steel, [0, 0, 0.074], [90, 0, 0], { seg: 8 }).cyl(0.004, 0.37, COLORS.steel, [0, 0, 0.074], [0, 90, 0], { seg: 8 });
      // Spannverschlüsse
      for (const y of [-1, 1]) b.box(0.03, 0.016, 0.09, COLORS.steel, [0.02, y * 0.2, 0.05]);
      // Zulauf mit Ventil „Schaummittel“ und B-Kupplung
      b.cyl(0.018, 0.2, COLORS.red, [0.225, 0.02, -0.01]).box(0.05, 0.1, 0.055, COLORS.red, [0.225, 0.05, -0.02]);
      b.box(0.004, 0.035, 0.045, COLORS.black, [0.252, 0.07, -0.02]);
      b.box(0.014, 0.12, 0.026, COLORS.darkRed, [0.255, 0.01, 0.045], [0, 0, 8]);
      b.tube([[0.225, 0.02, 0.08], [0.225, 0.015, 0.115], [0.225, -0.03, 0.125]], 0.02, COLORS.red);
      b.cyl(0.036, 0.035, COLORS.steel, [0.225, -0.055, 0.125], [90, 0, 0]).cyl(0.044, 0.014, COLORS.steel, [0.225, -0.075, 0.125], [90, 0, 0]);
      b.cyl(0.026, 0.035, COLORS.red, [0.225, 0.02, -0.12], [0, 0, 0], { seg: 6 });
      b.cyl(0.009, 0.32, COLORS.steel, [0.06, -0.19, -0.1], [0, 0, 0]);
    },

    // Turbolüfter Akku: roter Ring, schwarzes Gitter, Griffbügel
    'battery-fan'(b) {
      b.cyl(0.215, 0.12, COLORS.red, [0, 0, 0], [0, 0, 0], { open: true, seg: 40 });
      b.cyl(0.21, 0.008, 0x4a525c, [0, 0, 0], [0, 0, 0], { seg: 40 });
      for (let r = 0.04; r < 0.21; r += 0.028) b.ring(r, 0.0035, COLORS.black, [0, 0, 0.062]);
      for (let i = 0; i < 6; i++) b.cyl(0.004, 0.42, COLORS.black, [0, 0, 0.06], [90, 0, 0].map((v, k) => (k === 1 ? i * 30 : v)), { seg: 6 });
      b.cyl(0.045, 0.02, COLORS.red, [0, 0, 0.062]).ring(0.216, 0.008, COLORS.red, [0, 0, 0.06]);
      // Umlaufender Bügel mit Schaumgriffen
      b.tube([[-0.2, 0.17, -0.04], [-0.265, 0.1, -0.03], [-0.265, -0.13, -0.03], [-0.17, -0.245, -0.03], [0.17, -0.245, -0.03], [0.265, -0.13, -0.03], [0.265, 0.1, -0.03], [0.2, 0.17, -0.04]], 0.011, COLORS.steel);
      b.cyl(0.019, 0.17, COLORS.black, [0, -0.247, -0.03], [0, 90, 0]);
      for (const x of [-0.265, 0.265]) b.cyl(0.018, 0.12, COLORS.black, [x, -0.01, -0.03], [90, 0, 0]);
      // Akkukasten hinten, Aufkleber an der Unterkante
      b.box(0.24, 0.16, 0.07, COLORS.black, [0, 0.02, -0.085]).box(0.14, 0.006, 0.07, COLORS.white, [-0.02, -0.215, 0]);
      b.box(0.07, 0.03, 0.05, COLORS.yellow, [0.12, -0.18, 0], [0, 0, 34]);
    },

    // Gelbe Kunststoff-Kabeltrommel im Chromgestell
    'yellow-reel'(b) {
      windings(b, 0.092, 0.13, COLORS.yellow, 0.008);
      for (const z of [-0.075, 0.075]) b.cyl(0.118, 0.014, COLORS.black, [0, 0, z], [0, 0, 0], { seg: 32 });
      for (let i = 0; i < 6; i++) b.box(0.012, 0.18, 0.008, 0x4a525c, [0, 0, 0.084], [0, 0, i * 30]);
      b.cyl(0.03, 0.02, 0x4a525c, [0, 0, 0.088]).cyl(0.012, 0.012, COLORS.yellow, [0.055, 0.045, 0.09]);
      for (const z of [-0.1, 0.1]) {
        b.tube([[-0.13, -0.125, z], [-0.1, -0.06, z], [-0.05, 0.1, z], [0, 0.128, z], [0.05, 0.1, z], [0.1, -0.06, z], [0.13, -0.125, z]], 0.008, COLORS.steel);
      }
      for (const x of [-0.13, 0.13]) b.cyl(0.008, 0.2, COLORS.steel, [x, -0.125, 0]);
      b.cyl(0.013, 0.2, COLORS.black, [0, 0.128, 0]);
      b.cyl(0.02, 0.06, 0x5b6b5e, [0.07, -0.1, 0.03], [0, 60, 0]);
    },

    // Große EX-geschützte Kabeltrommel: schwarzes Kabel, Stahlscheiben, Trommelachse quer
    'black-reel'(b) {
      const reel = b.empty();
      windings(reel, 0.115, 0.34, COLORS.black, 0.011);
      for (const z of [-0.18, 0.18]) reel.cyl(0.158, 0.01, COLORS.steel, [0, 0, z], [0, 0, 0], { seg: 36 });
      windings(reel, 0.085, 0.07, COLORS.black, 0.011);
      reel.cyl(0.135, 0.01, COLORS.steel, [0, 0, 0.26], [0, 0, 0], { seg: 36 }).cyl(0.05, 0.07, COLORS.steel, [0, 0, 0.22]);
      reel.cyl(0.02, 0.6, COLORS.grey, [0, 0, 0.02]);
      b.merge(reel, [-0.03, 0, 0], [0, 90, 0]);
      // Gestell, Griffstange, Kupplung oben, roter Stecker rechts
      for (const z of [-0.12, 0.12]) b.cyl(0.009, 0.62, COLORS.steel, [0, -0.165, z], [0, 90, 0]);
      for (const x of [-0.3, 0.29]) b.tube([[x, -0.165, 0.12], [x, 0, 0.03], [x, 0.17, 0], [x, 0, -0.03], [x, -0.165, -0.12]], 0.01, COLORS.steel);
      b.cyl(0.012, 0.6, COLORS.steel, [0, 0.175, 0], [0, 90, 0]).cyl(0.018, 0.04, COLORS.black, [0.31, 0.175, 0], [0, 90, 0]);
      b.cyl(0.036, 0.17, COLORS.black, [0.02, 0.14, 0.1], [0, 82, 8]).cyl(0.039, 0.02, COLORS.yellow, [0.05, 0.142, 0.098], [0, 82, 8]);
      b.cyl(0.03, 0.09, COLORS.red, [0.23, 0.05, 0.11], [70, 0, 0]);
    },

    // Phasenwender: Adapterkabel mit rotem CEE-Stecker
    'phase-changer'(b) {
      b.tube(coil(0.15, 0.06, 3, 0.05).map(([x, y, z]) => [x, z * 0.8 - 0.045, y]), 0.009, COLORS.black);
      b.cyl(0.036, 0.17, COLORS.black, [-0.06, 0, 0.03], [0, 78, 0]).box(0.07, 0.085, 0.075, COLORS.black, [-0.16, 0, 0.05], [0, -12, 0]);
      b.box(0.03, 0.03, 0.004, COLORS.yellow, [-0.04, 0.02, 0.066], [-20, -12, 0]);
      b.tube([[0.02, 0, 0.02], [0.06, 0.05, 0], [0.09, 0.075, 0]], 0.01, COLORS.black);
      b.cyl(0.028, 0.075, COLORS.red, [0.13, 0.08, 0], [0, 90, 0]).cyl(0.036, 0.055, COLORS.red, [0.19, 0.08, 0], [0, 90, 0]);
      for (let i = 0; i < 4; i++) b.cyl(0.004, 0.03, COLORS.steel, [0.225, 0.08 + Math.cos(i * 1.57) * 0.016, Math.sin(i * 1.57) * 0.016], [0, 90, 0], { seg: 6 });
    },

    // Drei zusammengeschobene Lutten
    ducts(b) {
      for (const [x, z, len] of [[-0.27, 0, 0.4], [0.2, 0.06, 0.28], [0.2, -0.21, 0.13]]) {
        const count = Math.round(len / 0.022);
        b.cyl(0.183, len, COLORS.black, [x, 0, z], [0, 0, 0], { open: true, seg: 32 });
        for (let i = 0; i < count; i++) b.ring(0.186, 0.009, 0x353b43, [x, 0, z - len / 2 + (i + 0.5) * (len / count)]);
        b.cyl(0.178, 0.006, 0x14181d, [x, 0, z - len / 2 + 0.01], [0, 0, 0], { seg: 32 });
      }
    },

    // Zwei dunkle Luttenverbinder mit abgewetzten Kanten: links mit schmalem Rand, rechts mit dickem Wulst
    'alu-rings'(b) {
      const dark = 0x3d464f;
      const worn = 0xa3adb6;
      for (const [x, tube] of [[-0.2, 0.006], [0.2, 0.015]]) {
        b.cyl(0.158, 0.09, dark, [x, 0, 0], [0, 0, 0], { open: true, seg: 40 });
        b.ring(0.16, tube, 0x4b555f, [x, 0, 0.045]).ring(0.159, 0.005, dark, [x, 0, -0.045]).ring(0.159, 0.004, dark, [x, 0, 0.005]);
        // Feine Schrammen auf der Vorderkante, an denen die schwarze Farbe ab ist
        for (const [start, length, shift] of [[12, 40, 0.3], [30, 26, -0.3], [82, 30, 0], [128, 22, 0.4], [150, 44, -0.2], [215, 36, 0.2], [236, 30, -0.4], [290, 48, 0]]) {
          b.ring(0.16 + shift * tube, tube * 0.2, worn, [x, 0, 0.045 + tube * 0.92], [0, 0, start], length * DEG);
        }
        // Kleine Klammer unten am Rand
        b.box(0.012, 0.022, 0.012, COLORS.black, [x + 0.075, -0.16, 0.03], [0, 0, 25]);
        b.ring(0.012, 0.004, COLORS.black, [x + 0.084, -0.181, 0.03], [0, 0, 145], 260 * DEG);
      }
    },

    // Fünf schwarze Spannbänder: flaches Band, oben offen und mit einem Hebelverschluss aus Stahl zusammengezogen
    straps(b) {
      for (let i = 0; i < 5; i++) {
        const x = (i - 2) * 0.19;
        // Band als Bogen aus kurzen Stücken, mit Lücke unter dem Verschluss
        const parts = 30;
        for (let n = 0; n < parts; n++) {
          const angle = 102 + (n + 0.5) * (336 / parts);
          b.add(new b.T.BoxGeometry(0.0172, 0.005, 0.036), COLORS.black,
            [x + Math.cos(angle * DEG) * 0.08, Math.sin(angle * DEG) * 0.08, 0], [0, 0, angle - 90], false);
        }
        for (const side of [-1, 1]) b.box(0.026, 0.006, 0.03, COLORS.steel, [x + side * 0.03, 0.079, 0], [0, 0, side * -21]);
        for (const z of [-0.009, 0.009]) b.cyl(0.003, 0.05, COLORS.steel, [x, 0.089, z], [0, 90, 0], { seg: 8 });
        b.box(0.056, 0.006, 0.016, COLORS.alu, [x + 0.042, 0.087, 0], [0, 0, -30]);
      }
    },

    // Zwei Rollen Folienlutte; im Fach liegen sie außen, im Vorschaubild dicht beieinander
    'foil-ducts'(b, preview = false) {
      const gap = preview ? 0.085 : 0.44;
      for (const x of [-gap, gap]) {
        b.cyl(0.055, 0.3, COLORS.foil, [x, 0, 0]);
        for (const r of [0.018, 0.034]) b.ring(r, 0.002, COLORS.grey, [x, 0, 0.151]);
      }
    }
  });
})();
