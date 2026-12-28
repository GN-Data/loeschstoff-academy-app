/**
 * Rollcontainer RC1 (Wanne) für die 3D-Ansicht der Fahrzeugkunde, als Ganzes gezeichnet.
 * Aufbau und Regeln: siehe Kopf von js/vehicle-models-rc4.js.
 */
(function() {
  const { COLORS } = window.Vehicle3D.kit;
  const TUB = 0xaab6c2; // graublauer Kunststoff der Wanne
  const TUB_LIGHT = 0xb9c4cf;
  const DECK = 0x2f353d;
  const BRASS = 0xc9c2ae;
  const MID = -0.045; // Mitte der Wanne, sie steht versetzt neben dem Bügel
  const TUB_BOTTOM = 0.2;
  const TUB_TOP = 0.83;

  // Halbe Länge und Tiefe der Wanne in der Höhe y; nach unten wird sie schmaler
  function tubHalf(y) {
    const t = (y - TUB_BOTTOM) / (TUB_TOP - TUB_BOTTOM);
    return [0.545 + 0.03 * t, 0.355 + 0.03 * t];
  }

  // Punkt auf einer Seite der Wanne: q quer zur Mitte, y Höhe, out Abstand vor der Fläche
  function onTub(side, q, y, out = 0.003) {
    const [hx, hz] = tubHalf(y);
    return { A: [MID + q, y, hz + out], B: [MID - q, y, -hz - out], C: [MID - hx - out, y, q], D: [MID + hx + out, y, -q] }[side];
  }

  // Schräger Körper der Wanne ohne Rand und Deckel
  function tubBody(b) {
    const [topX, topZ] = tubHalf(TUB_TOP);
    const [lowX, lowZ] = tubHalf(TUB_BOTTOM);
    const body = new b.T.BoxGeometry(topX * 2, TUB_TOP - TUB_BOTTOM, topZ * 2);
    const pos = body.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      if (pos.getY(i) < 0) pos.setXYZ(i, Math.sign(pos.getX(i)) * lowX, pos.getY(i), Math.sign(pos.getZ(i)) * lowZ);
    }
    const flat = body.toNonIndexed();
    flat.computeVertexNormals();
    b.add(flat, TUB, [MID, (TUB_TOP + TUB_BOTTOM) / 2, 0]);
  }

  // Eingeprägte Fläche einer Seitenwand: Trapez mit doppelter Kante
  function recess(b, side, wide) {
    for (const [inset, out] of [[0, 0.003], [0.022, 0.003]]) {
      const top = wide - inset;
      const low = wide * 0.86 - inset;
      const corners = [[-top, 0.77 - inset], [-low, 0.36 + inset], [-low + 0.05, 0.31 + inset], [low - 0.05, 0.31 + inset], [low, 0.36 + inset], [top, 0.77 - inset]];
      corners.forEach((corner, i) => b.line(onTub(side, ...corner, out), onTub(side, ...corners[(i + 1) % corners.length], out), i % 2 || inset ? COLORS.aluDark : undefined));
    }
  }

  // Roter Gurt quer über den Deckel, an beiden Seiten am Fahrgestell eingehängt
  function lashing(b, x) {
    for (const z of [-1, 1]) {
      const low = [0.1, 0.392];
      const high = [0.905, 0.408];
      const tilt = Math.atan2(high[1] - low[1], high[0] - low[0]) * 180 / Math.PI;
      b.box(0.028, high[0] - low[0], 0.005, COLORS.red, [x, (low[0] + high[0]) / 2, z * (low[1] + high[1]) / 2], [z * tilt, 0, 0]);
      b.box(0.05, 0.03, 0.012, COLORS.steel, [x, 0.095, z * 0.396]).ring(0.016, 0.004, COLORS.steel, [x, 0.118, z * 0.398]);
    }
    b.box(0.028, 0.005, 0.816, COLORS.red, [x, 0.909, 0]);
  }

  window.Vehicle3D.addModels({
    // Graue Wanne mit Deckel und zwei roten Gurten auf einem flachen Fahrgestell, am Bügel Ablasshahn und Bremsstange.
    // Anders als bei den Geräten liegt der Ursprung unten am Fahrgestell, die Rollen reichen bis -0,2 m.
    'tub-trolley'(b) {
      // Fahrgestell mit dunkler Bodenplatte und vier Rollen
      for (const z of [-1, 1]) {
        b.box(1.3, 0.075, 0.045, COLORS.alu, [0, 0.0375, z * 0.3775]);
        for (const y of [0.025, 0.05]) b.line([-0.64, y, z * 0.4015], [0.64, y, z * 0.4015], COLORS.aluDark);
      }
      for (const x of [-1, 1]) b.box(0.045, 0.075, 0.71, COLORS.alu, [x * 0.6275, 0.0375, 0]);
      b.box(1.27, 0.014, 0.77, DECK, [0, 0.08, 0]);
      for (const x of [-1, 1]) for (const z of [-1, 1]) {
        const [px, pz] = [x * 0.5, z * 0.31];
        b.box(0.11, 0.012, 0.09, COLORS.steel, [px, -0.006, pz]).box(0.05, 0.09, 0.06, COLORS.steel, [px, -0.05, pz]);
        b.cyl(0.085, 0.036, COLORS.tire, [px + 0.02, -0.115, pz]).cyl(0.045, 0.044, COLORS.steel, [px + 0.02, -0.115, pz]);
      }

      // Wanne auf vier Füßen, Rand mit zwei Rippen
      for (const x of [-1, 1]) for (const z of [-1, 1]) {
        b.box(0.2, 0.09, 0.15, TUB, [MID + x * 0.44, 0.155, z * 0.275]).box(0.19, 0.024, 0.14, COLORS.black, [MID + x * 0.44, 0.099, z * 0.275]);
      }
      b.box(0.17, 0.05, 0.7, TUB, [MID, 0.185, 0]);
      tubBody(b);
      for (const [y, grow] of [[0.795, 0.006], [0.84, 0.014]]) b.box(1.15 + grow * 2, 0.016, 0.77 + grow * 2, TUB_LIGHT, [MID, y, 0]);
      for (const [side, wide] of [['A', 0.41], ['B', 0.41], ['C', 0.255], ['D', 0.255]]) recess(b, side, wide);
      // Zwei Löcher unten in jeder Wand; am Bügel stecken dort die roten Knebel
      for (const side of ['A', 'B', 'C']) for (const q of [-0.035, 0.035]) {
        b.cyl(0.01, 0.004, COLORS.black, onTub(side, q, 0.225), [0, side === 'C' ? 90 : 0, 0], { seg: 12 });
      }

      // Deckel mit umlaufender Kante, acht Stapelnocken und zwei flachen Feldern
      b.box(1.18, 0.045, 0.8, TUB_LIGHT, [MID, 0.872, 0]);
      for (const z of [-0.2, 0.2]) b.box(1.02, 0.008, 0.24, TUB, [MID, 0.8985, z]);
      for (const x of [-1, 1]) {
        b.box(0.022, 0.03, 0.13, TUB_LIGHT, [MID + x * 0.579, 0.909, 0]);
        for (const z of [-1, 1]) {
          b.box(0.19, 0.03, 0.022, TUB_LIGHT, [MID + x * 0.495, 0.909, z * 0.389]);
          b.box(0.022, 0.03, 0.1, TUB_LIGHT, [MID + x * 0.579, 0.909, z * 0.328]);
        }
      }
      for (const z of [-1, 1]) b.box(0.15, 0.03, 0.022, TUB_LIGHT, [MID, 0.909, z * 0.389]);

      // Zwei Gurte, einer mit Klemmschloss, einer mit Ratsche
      lashing(b, MID - 0.2);
      lashing(b, MID + 0.2);
      b.box(0.045, 0.012, 0.06, COLORS.steel, [MID + 0.2, 0.916, 0.12]);
      b.box(0.07, 0.03, 0.09, COLORS.red, [MID - 0.2, 0.925, -0.05]).box(0.085, 0.014, 0.03, COLORS.darkRed, [MID - 0.2, 0.945, -0.02]);
      b.tube([[MID + 0.2, 0.915, 0.15], [MID + 0.225, 0.93, 0.28], [MID + 0.23, 0.915, 0.4], [MID + 0.235, 0.8, 0.418], [MID + 0.23, 0.68, 0.412]], 0.007, COLORS.red);

      // Bügel an der Stirnseite: zwei Pfosten mit schwarzen Kappen und drei Querprofile
      for (const z of [-1, 1]) {
        b.box(0.07, 0.87, 0.045, COLORS.alu, [0.605, 0.49, z * 0.3775]).box(0.074, 0.012, 0.049, COLORS.black, [0.605, 0.93, z * 0.3775]);
        b.box(0.012, 0.08, 0.05, COLORS.black, [0.654, 0.0375, z * 0.3775]);
        for (const x of [0.59, 0.62]) b.line([x, 0.09, z * 0.4015], [x, 0.92, z * 0.4015], COLORS.aluDark);
        b.line([0.6415, 0.09, z * 0.3775], [0.6415, 0.92, z * 0.3775], COLORS.aluDark);
      }
      for (const y of [0.9, 0.55, 0.17]) {
        b.box(0.03, 0.045, 0.71, COLORS.alu, [0.615, y, 0]).line([0.6315, y, -0.35], [0.6315, y, 0.35], COLORS.aluDark);
      }

      // Rote Griffstange und schwarze Bremsstange, unten der Fußhebel und zwei Stellfüße
      b.cyl(0.013, 0.71, COLORS.red, [0.655, 0.78, 0]).cyl(0.012, 0.67, COLORS.black, [0.665, 0.7, 0]);
      for (const z of [-1, 1]) b.box(0.03, 0.1, 0.012, COLORS.steel, [0.65, 0.735, z * 0.348]);
      b.box(0.1, 0.012, 0.08, COLORS.steel, [0.68, -0.01, 0]).cyl(0.016, 0.34, COLORS.black, [0.74, -0.02, 0]);
      for (const z of [-1, 1]) b.cyl(0.012, 0.06, COLORS.steel, [0.665, -0.03, z * 0.31], [90, 0, 0]).box(0.05, 0.012, 0.08, COLORS.steel, [0.67, -0.062, z * 0.31]);

      // Ablasshahn mit rotem Hebel
      b.cyl(0.034, 0.09, COLORS.black, [0.54, 0.27, 0.16], [0, 90, 0]).cyl(0.026, 0.1, BRASS, [0.625, 0.27, 0.16], [0, 90, 0]);
      b.cyl(0.034, 0.03, BRASS, [0.685, 0.27, 0.16], [0, 90, 0], { seg: 8 }).cyl(0.019, 0.004, COLORS.black, [0.702, 0.27, 0.16], [0, 90, 0]);
      b.cyl(0.01, 0.045, COLORS.steel, [0.64, 0.31, 0.16], [90, 0, 0]).box(0.022, 0.008, 0.13, COLORS.red, [0.645, 0.338, 0.215], [10, 0, 0]);

      // Zwei Bolzen mit roten Knebeln halten die Wanne am Bügel
      for (const z of [-0.035, 0.035]) {
        b.cyl(0.011, 0.09, COLORS.steel, [0.6, 0.215, z], [0, 90, 0]).box(0.016, 0.014, 0.05, COLORS.red, [0.65, 0.212, z + 0.008], [20, 0, 0]);
      }
    }
  });
})();
