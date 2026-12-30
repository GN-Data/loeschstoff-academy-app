/**
 * Geräte des Rollcontainers RC3 für die 3D-Ansicht der Fahrzeugkunde.
 * Aufbau und Regeln: siehe Kopf von js/vehicle-models-rc4.js.
 */
(function() {
  const { COLORS, DEG } = window.Vehicle3D.kit;
  const CAN = 0xf5e64e; // helles Gelb der Kunststoffkanister
  const CAN_DARK = 0xdccb35;
  const HOPPER = 0xf5b81f;
  const ZINC = 0xb9c4cd;
  const ZINC_DARK = 0x98a5b0;
  const WOOD = 0xd2a066;

  // Form aus ebenen Vierecken, Ecken jeweils gegen den Uhrzeigersinn von außen gesehen
  function quads(b, list, color, p, r) {
    const points = list.flatMap(([a, c, d, e]) => [a, c, d, a, d, e]).flat();
    const geometry = new b.T.BufferGeometry();
    geometry.setAttribute('position', new b.T.Float32BufferAttribute(points, 3));
    geometry.computeVertexNormals();
    return b.add(geometry, color, p, r);
  }

  // Offene Wanne mit schrägen Wänden und Rand: oben w × d, unten kleiner, Boden bei y = 0
  function basin(b, w, d, h, inset, color, inner, p, r) {
    const part = b.empty();
    const corners = (y, gap) => {
      const t = (h - y) / h;
      const x = w / 2 - inset * t - gap;
      const z = d / 2 - inset * t - gap;
      return [[-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]];
    };
    const [low, high, lowIn, highIn] = [corners(0, 0), corners(h, 0), corners(0.006, 0.006), corners(h, 0.006)];
    const sides = [0, 1, 2, 3].map((i) => [i, (i + 1) % 4]);
    quads(part, [...sides.map(([i, k]) => [low[i], low[k], high[k], high[i]]), [low[3], low[2], low[1], low[0]]], color);
    quads(part, [...sides.map(([i, k]) => [lowIn[k], lowIn[i], highIn[i], highIn[k]]), [lowIn[0], lowIn[1], lowIn[2], lowIn[3]]], inner);
    for (const side of [-1, 1]) {
      part.box(w + 0.03, 0.01, 0.018, color, [0, h, side * (d / 2 + 0.006)]).box(0.018, 0.01, d + 0.03, color, [side * (w / 2 + 0.006), h, 0]);
    }
    return b.merge(part, p, r);
  }

  // Gelber Kanister mit Griffloch, eingeprägtem Kreuz und Verschluss, 0,4 × 0,37 × 0,16 m; Ölbinder trägt orange, Chemikalienbinder weiße Aufkleber
  function binderCan(b, p, { turn = 0, chemical = false } = {}) {
    const { T } = b;
    const part = b.empty();
    const outline = [[-0.17, -0.185], [0.17, -0.185], [0.2, -0.155], [0.2, 0.09], [0.165, 0.145], [0.1, 0.15], [0.085, 0.175], [-0.165, 0.175], [-0.2, 0.14], [-0.2, -0.155]];
    const grip = [[-0.09, 0.145], [0.055, 0.145], [0.035, 0.105], [-0.07, 0.105]];
    const shape = new T.Shape(outline.map(([x, y]) => new T.Vector2(x, y)));
    shape.holes.push(new T.Path(grip.map(([x, y]) => new T.Vector2(x, y))));
    part.add(new T.ExtrudeGeometry(shape, { depth: 0.13, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.008, bevelSegments: 1 }), CAN, [0, 0, -0.065]);
    for (const z of [-0.081, 0.081]) {
      for (const side of [-1, 1]) for (const end of [-1, 1]) part.box(0.1, 0.01, 0.006, CAN_DARK, [end * 0.105, -0.045 + side * end * 0.06, z], [0, 0, side * 38]);
      part.box(0.13, 0.055, 0.005, CAN_DARK, [0, -0.045, z]);
    }
    part.cyl(0.03, 0.045, CAN_DARK, [0.155, 0.165, 0], [-90, 28, 0]).ring(0.018, 0.004, CAN_DARK, [0.172, 0.195, 0], [0, 0, 0]);
    for (const x of [-1, 1]) part.box(0.004, chemical ? 0.022 : 0.17, chemical ? 0.12 : 0.09, chemical ? COLORS.white : COLORS.orange, [x * 0.209, chemical ? 0.05 : -0.055, 0]);
    b.merge(part, p, [0, turn, 0]);
  }

  // Stiel von oben nach unten; im Vorschaubild kurz, damit der Kopf groß genug zu sehen ist
  function stick(b, radius, top, length, color, z, preview) {
    const shown = preview ? 0.4 : length;
    b.cyl(radius, shown, color, [0, top - shown / 2, z], [90, 0, 0], { seg: 12 });
  }

  // Straßenbesen, Kopf mit Borsten oben, Höhe 1,66 m
  function streetBroom(b, z, preview) {
    stick(b, 0.013, 0.63, 1.46, COLORS.steel, z, preview);
    b.cyl(0.019, 0.09, COLORS.white, [0, 0.59, z], [90, 0, 0], { seg: 12 });
    b.box(0.6, 0.045, 0.07, COLORS.black, [0, 0.665, z], [14, 0, 0]);
    b.box(0.59, 0.12, 0.062, 0x252b33, [0, 0.745, z + 0.02], [14, 0, 0]);
    for (let i = 0; i < 24; i++) {
      const x = -0.28 + i * 0.0243;
      b.line([x, 0.695, z + 0.043], [x + 0.004, 0.8, z + 0.068], 0x66717d);
    }
  }

  // Kehrschaufel aus Blech mit Handbesen, Öffnung oben, Stiel unten
  function dustpanSet(b, x, z, handle) {
    const part = b.empty();
    part.box(0.22, 0.2, 0.004, COLORS.alu, [0, 0.07, 0]);
    for (const side of [-1, 1]) part.box(0.004, 0.19, 0.04, COLORS.alu, [side * 0.11, 0.065, 0.018]);
    part.box(0.22, 0.004, 0.045, COLORS.alu, [0, -0.03, 0.02]).box(0.14, 0.05, 0.004, COLORS.steel, [0, -0.005, 0.042]);
    part.cyl(0.013, 0.16, COLORS.steel, [0, -0.105, 0.015], [90, 0, 0]);
    // Handbesen liegt auf dem Blech
    part.box(0.035, 0.16, 0.018, handle, [0.03, 0.075, 0.05]).box(0.05, 0.155, 0.03, COLORS.black, [-0.01, 0.075, 0.035]);
    part.cyl(0.012, 0.15, handle, [0.035, -0.075, 0.05], [90, 0, 0]);
    b.merge(part, [x, 0, z], [0, 0, 0]);
  }

  // Zusammengeklapptes Faltsignal in roter Hülle, Höhe 0,86 m
  function foldedSign(b, x) {
    b.cyl(0.05, 0.8, COLORS.red, [x, 0.03, 0], [-90, 0, 0], { front: 0.062, seg: 10 }).cyl(0.044, 0.06, COLORS.darkRed, [x, -0.4, 0], [90, 0, 0], { seg: 10 });
    b.cyl(0.0575, 0.035, COLORS.darkRed, [x, -0.12, 0], [90, 0, 0], { seg: 10 }).box(0.03, 0.045, 0.012, COLORS.steel, [x, -0.12, 0.06]);
    b.ring(0.018, 0.004, COLORS.steel, [x, -0.165, 0.06]);
  }

  // Aufgestelltes Faltsignal: weiße Pyramide mit Warndreieck
  function openSign(b) {
    const top = [0, 0.42, 0];
    const feet = [30, 150, 270].map((angle) => [Math.cos(angle * DEG) * 0.42, -0.28, Math.sin(angle * DEG) * 0.42]);
    const flat = (points, color) => {
      const geometry = new b.T.BufferGeometry();
      geometry.setAttribute('position', new b.T.Float32BufferAttribute(points.flat(), 3));
      geometry.computeVertexNormals();
      b.add(geometry, color);
    };
    flat([top, feet[1], feet[0], top, feet[2], feet[1], top, feet[0], feet[2]], COLORS.white);
    // Punkte auf der Vorderseite: a quer, t von der Unterkante zur Spitze
    const [left, right] = [feet[1], feet[0]];
    const at = (a, t, lift) => [0, 1, 2].map((i) => {
      const base = (left[i] + right[i]) / 2 + (right[i] - left[i]) * a;
      return base + (top[i] - base) * t + [0, 0.29, 0.96][i] * lift;
    });
    flat([at(-0.4, 0.2, 0.006), at(0.4, 0.2, 0.006), at(0, 0.86, 0.006)], COLORS.red);
    flat([at(-0.27, 0.27, 0.01), at(0.27, 0.27, 0.01), at(0, 0.7, 0.01)], COLORS.white);
    b.tube([at(0, 0.38, 0.014), at(0, 0.45, 0.014), at(0, 0.55, 0.014)], 0.014, COLORS.black).cyl(0.016, 0.01, COLORS.black, at(0, 0.32, 0.014), [-17, 0, 0]);
    for (const [x, , z] of feet) b.tube([[x * 0.97, -0.26, z * 0.97], [x * 1.04, -0.34, z * 1.04], [x * 1.1, -0.42, z * 1.1]], 0.012, COLORS.steel);
    b.ring(0.03, 0.005, COLORS.steel, [0, 0.455, 0]);
  }

  // Kehrmaschine hochkant, große Räder unten; der Schiebebügel ist nach oben umgeklappt.
  // Für das Vorschaubild ist er ausgeklappt, und die Tellerbürsten sind aufgesteckt.
  function sweeperBody(b, unfolded) {
    const { T } = b;
    b.box(0.5, 0.74, 0.12, COLORS.black, [0, 0, -0.03]).box(0.56, 0.13, 0.11, COLORS.black, [0, 0.33, -0.02]);
    const cover = new T.Shape([[-0.15, -0.31], [0.15, -0.31], [0.2, -0.22], [0.2, 0.17], [0.15, 0.25], [-0.15, 0.25], [-0.2, 0.17], [-0.2, -0.22]].map(([x, y]) => new T.Vector2(x, y)));
    b.add(new T.ExtrudeGeometry(cover, { depth: 0.045, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 1 }), COLORS.yellow, [0, 0, 0.03]);
    b.box(0.17, 0.045, 0.006, COLORS.steel, [0, 0.17, 0.092]);
    for (const side of [-1, 1]) b.box(0.008, 0.3, 0.006, COLORS.ochre, [side * 0.12, -0.06, 0.091]);
    // Griffmulde, Handbügel und Drehknöpfe der Seitenbesen
    b.box(0.16, 0.035, 0.012, 0x14181d, [0, 0.33, 0.036]).tube([[-0.09, -0.29, 0.08], [-0.08, -0.33, 0.11], [0.08, -0.33, 0.11], [0.09, -0.29, 0.08]], 0.013, COLORS.black);
    for (const x of [-0.22, 0.22]) {
      b.cyl(0.05, 0.05, COLORS.grey, [x, 0.33, 0.055], [0, 0, 0], { seg: 10 });
      if (unfolded) b.cyl(0.1, 0.03, 0x252b33, [x * 0.9, 0.33, -0.105], [0, 0, 0], { front: 0.05, seg: 20 });
    }
    b.cyl(0.055, 0.4, 0x252b33, [0, -0.1, -0.09], [0, 90, 0]);
    // Räder mit gelben Kappen
    for (const side of [-1, 1]) {
      b.cyl(0.1, 0.05, COLORS.black, [side * 0.255, -0.31, -0.04], [0, 90, 0]).cyl(0.083, 0.056, COLORS.yellow, [side * 0.255, -0.31, -0.04], [0, 90, 0]);
    }
    const bow = unfolded
      ? [[-0.23, -0.25, 0.06], [-0.23, -0.5, 0.33], [-0.23, -0.72, 0.62], [-0.17, -0.77, 0.68], [0.17, -0.77, 0.68], [0.23, -0.72, 0.62], [0.23, -0.5, 0.33], [0.23, -0.25, 0.06]]
      : [[-0.265, -0.2, 0.05], [-0.265, 0.2, 0.05], [-0.265, 0.78, 0], [-0.2, 0.86, 0], [0.2, 0.86, 0], [0.265, 0.78, 0], [0.265, 0.2, 0.05], [0.265, -0.2, 0.05]];
    b.tube(bow, 0.014, COLORS.black);
  }

  // Tellerbürste: runde Nabe, Borsten schräg nach außen, Öffnung oben
  function sideBrush(b, p) {
    const part = b.empty();
    part.cyl(0.055, 0.05, 0x252b33, [0, 0, 0], [-90, 0, 0], { front: 0.125, seg: 32 }).cyl(0.045, 0.006, COLORS.black, [0, 0.026, 0], [90, 0, 0]);
    part.ring(0.045, 0.005, COLORS.grey, [0, 0.028, 0], [90, 0, 0]).cyl(0.022, 0.004, COLORS.grey, [0, 0.03, 0], [90, 0, 0]);
    for (let i = 0; i < 40; i++) {
      const [x, z] = [Math.cos(i * 9 * DEG), Math.sin(i * 9 * DEG)];
      part.line([x * 0.052, 0.027, z * 0.052], [x * 0.123, 0.027, z * 0.123], 0x7c8792).line([x * 0.058, -0.024, z * 0.058], [x * 0.126, 0.025, z * 0.126], 0x66717d);
    }
    b.merge(part, p, [0, 0, 0]);
  }

  // Zwei Faltsignale in roter Hülle bei ±x; im Vorschaubild ein aufgestelltes und eines in der Hülle
  function signPair(b, x, preview) {
    if (preview) openSign(b);
    for (const at of preview ? [0.58] : [-x, x]) foldedSign(b, at);
  }

  // Aufgestelltes Faltsignal bei x als Inhalt eines Sets; tilt gleicht die Neigung des Sets aus
  function signBeside(b, x, tilt = 0) {
    const sign = b.empty();
    openSign(sign);
    b.merge(sign, [x, 0, 0.27], [-tilt, 0, 0]);
  }

  Object.assign(window.Vehicle3D.kit, { openSign, signBeside }); // auch für js/vehicle-models-lf-kabine.js

  window.Vehicle3D.addModels({
    // Vier Kanister Ölbindemittel hintereinander
    'binder-cans-row'(b) {
      for (const z of [-0.255, -0.085, 0.085, 0.255]) binderCan(b, [0, 0, z]);
    },

    // Zwei Kanister Ölbindemittel übereinander
    'binder-cans-stack'(b) {
      for (const y of [-0.195, 0.195]) binderCan(b, [0, y, 0]);
    },

    // Zwei Kanister Chemikalienbinder nebeneinander, Verschluss hinten
    'binder-cans'(b) {
      for (const x of [-0.09, 0.09]) binderCan(b, [x, 0, 0], { turn: 90, chemical: true });
    },

    // Viereckiges Paket aus weißem Vlies, Lage auf Lage
    'binder-fleece'(b) {
      for (let i = 0; i < 20; i++) {
        const shift = Math.sin(i * 2.3) * 0.004;
        b.add(new b.T.BoxGeometry(0.34, 0.011, 0.27), i % 2 ? COLORS.white : 0xe9eef2, [shift, -0.114 + i * 0.012, shift / 2], [0, 0, 0], i === 0 || i === 19);
        b.line([-0.17 + shift, -0.12 + i * 0.012, 0.137], [0.17 + shift, -0.12 + i * 0.012, 0.137], COLORS.grey);
      }
    },

    // Runde Spülmittelflasche mit weißem Verschluss, gleiche Form wie beim RC6
    'dish-soap-bottle'(b) {
      b.cyl(0.034, 0.18, 0x8fd46a, [0, -0.03, 0], [90, 0, 0], { seg: 20 }).cyl(0.034, 0.03, 0x8fd46a, [0, 0.075, 0], [-90, 0, 0], { seg: 20, front: 0.014 });
      b.cyl(0.015, 0.032, COLORS.white, [0, 0.105, 0], [90, 0, 0], { seg: 12 });
      b.cyl(0.0348, 0.075, COLORS.white, [0, -0.035, 0], [90, 0, 0], { seg: 20, open: true }).box(0.03, 0.022, 0.003, 0x3f9d3a, [0, -0.03, 0.035]);
    },

    // Zwei Kehrschaufeln mit Handbesen; im Vorschaubild nebeneinander, in der Kiste halb übereinander
    'dustpan-sets'(b, preview = false) {
      const gap = preview ? 0.14 : 0.075;
      dustpanSet(b, -gap, preview ? 0 : -0.035, COLORS.red);
      dustpanSet(b, gap, preview ? 0 : 0.035, WOOD);
    },

    // Eine Kehrschaufel mit Handbesen
    'dustpan-set'(b) {
      dustpanSet(b, 0, 0, WOOD);
    },

    // Rolle schwarzer Müllsäcke mit heller Banderole
    'bin-bags'(b) {
      b.cyl(0.044, 0.3, COLORS.black, [0, 0, 0], [0, 90, 0], { seg: 28 }).cyl(0.0452, 0.075, COLORS.white, [-0.02, 0, 0], [0, 90, 0], { seg: 28 });
      b.box(0.035, 0.03, 0.003, 0x2458c9, [-0.02, 0.005, 0.045]);
      for (const x of [-0.151, 0.151]) for (const r of [0.012, 0.024, 0.034]) b.ring(r, 0.0015, COLORS.grey, [x, 0, 0], [0, 90, 0]);
      b.box(0.3, 0.003, 0.03, COLORS.black, [0, -0.042, 0.02], [-12, 0, 0]);
    },

    // Schneeschaufel: Holzstiel unten, breites Aluminiumblatt oben, Höhe 1,66 m
    'snow-shovel'(b, preview = false) {
      stick(b, 0.018, 0.445, 1.235, WOOD, 0, preview);
      b.cyl(0.024, 0.2, COLORS.alu, [0, 0.4, 0], [90, 0, 0]);
      const blade = b.empty();
      const t = 0.003;
      const front = [[-0.13, 0, 0], [0.13, 0, 0], [0.2, 0.09, 0.015], [0.19, 0.42, 0], [-0.19, 0.42, 0], [-0.2, 0.09, 0.015]];
      const back = front.map(([x, y, z]) => [x, y, z - t * 2]);
      const faces = ([p0, p1, p2, p3, p4, p5]) => [[p0, p1, p2, p5], [p5, p2, p3, p4]];
      quads(blade, faces(front), COLORS.alu);
      quads(blade, faces(back).map((face) => [...face].reverse()), COLORS.steel);
      blade.box(0.38, 0.022, 0.01, 0x8a6a55, [0, 0.415, -0.003]);
      for (const side of [-1, 1]) blade.box(0.006, 0.34, 0.03, COLORS.steel, [side * 0.196, 0.25, 0.01], [0, 0, side * 1.7]);
      blade.cyl(0.024, 0.24, COLORS.steel, [0, 0.12, 0.002], [90, 0, 0], { front: 0.006 }).box(0.12, 0.05, 0.012, COLORS.steel, [0, 0.03, 0.006]);
      b.merge(blade, [0, 0.45, 0.01], [-10, 0, 0]);
    },

    // Waschbürste: Aluminiumstiel, weißer Bürstenkopf mit hellen Borsten oben, Höhe 1,58 m
    'scrub-brush'(b, preview = false) {
      stick(b, 0.012, 0.61, 1.4, COLORS.steel, 0, preview);
      b.cyl(0.018, 0.11, COLORS.white, [0, 0.64, 0], [90, 0, 0], { seg: 12 });
      const head = b.empty();
      head.box(0.3, 0.035, 0.06, COLORS.white, [0, 0, 0]).box(0.29, 0.055, 0.052, 0xdfe6ec, [0, 0.043, 0]);
      for (let i = 0; i < 16; i++) head.line([-0.138 + i * 0.0184, 0.018, 0.0275], [-0.138 + i * 0.0184, 0.068, 0.0275], COLORS.grey);
      b.merge(head, [0, 0.705, 0], [18, 0, 0]);
    },

    // Drei Straßenbesen hintereinander
    'street-brooms'(b, preview = false) {
      for (const z of [-0.1, 0, 0.1]) streetBroom(b, z, preview);
    },

    // Streuwagen, aufrecht: gelber Trog zwischen zwei Luftreifen, schwarzer Schiebebügel mit rotem Hebel
    spreader(b) {
      const cart = b.empty(); // Ursprung in der Radachse
      basin(cart, 0.54, 0.32, 0.25, 0.085, HOPPER, COLORS.ochre, [0, -0.04, 0], [0, 0, 0]);
      for (const side of [-1, 1]) for (const x of [-0.14, -0.045, 0.045, 0.14]) cart.box(0.008, 0.19, 0.008, COLORS.ochre, [x, 0.08, side * 0.121], [side * 19, 0, 0]);
      cart.cyl(0.01, 0.74, COLORS.steel, [0, 0, 0], [0, 90, 0]).cyl(0.012, 0.36, COLORS.steel, [0, -0.02, 0], [0, 90, 0]);
      for (const side of [-1, 1]) {
        cart.cyl(0.125, 0.07, COLORS.black, [side * 0.335, 0, 0], [0, 90, 0]).cyl(0.07, 0.076, 0x4a525c, [side * 0.335, 0, 0], [0, 90, 0]);
        cart.cyl(0.022, 0.09, COLORS.steel, [side * 0.335, 0, 0], [0, 90, 0]);
        for (let i = 0; i < 12; i++) cart.box(0.066, 0.012, 0.012, COLORS.black, [side * 0.335, Math.cos(i * 30 * DEG) * 0.125, Math.sin(i * 30 * DEG) * 0.125], [i * 30, 0, 0]);
        cart.box(0.03, 0.24, 0.008, COLORS.black, [side * 0.17, 0.09, -0.115], [-19, 0, 0]);
      }
      // Bügel schräg nach hinten, 25 Grad
      const bar = b.empty();
      bar.tube([[-0.17, 0.1, 0], [-0.17, 0.5, 0], [-0.17, 0.86, 0], [-0.13, 0.92, 0], [0.13, 0.92, 0], [0.17, 0.86, 0], [0.17, 0.5, 0], [0.17, 0.1, 0]], 0.012, COLORS.black);
      for (const x of [-0.17, 0.17]) for (const y of [0.42, 0.47]) bar.box(0.045, 0.012, 0.02, COLORS.black, [x, y, 0]);
      bar.box(0.012, 0.13, 0.04, COLORS.steel, [-0.17, 0.75, 0.02]).cyl(0.02, 0.08, COLORS.red, [-0.17, 0.8, 0.07], [0, 0, 0], { seg: 10 });
      bar.tube([[-0.17, 0.72, 0.03], [-0.1, 0.5, 0.05], [-0.05, 0.3, 0.05], [-0.03, 0.12, 0.06]], 0.004, COLORS.black);
      cart.merge(bar, [0, 0, 0], [-25, 0, 0]);
      b.merge(cart, [0, -0.43, 0.2], [0, 0, 0]);
    },

    // Kehrmaschine: hochkant mit umgeklapptem Bügel; im Vorschaubild in Arbeitsstellung
    sweeper(b, preview = false) {
      const body = b.empty();
      sweeperBody(body, preview);
      if (preview) b.merge(body, [0, 0, 0], [-90, 0, 180]);
      else b.merge(body, [0, -0.235, 0], [0, 0, 0]);
    },

    // Zwei Tellerbürsten der Kehrmaschine: am Container übereinander, im Vorschaubild nebeneinander
    'side-brushes'(b, preview = false) {
      for (const side of [-1, 1]) sideBrush(b, preview ? [side * 0.135, 0, 0] : [0, side * 0.027, 0]);
    },

    // Zwei Faltsignale, am RC3 mit Abstand, im G2 dicht nebeneinander
    'folding-signs': (b, preview) => signPair(b, 0.27, preview),
    'folded-signs': (b, preview) => signPair(b, 0.064, preview),
    // Aufgestelltes Faltsignal rechts neben den Hüllen, im RC3 mit mehr Abstand
    'folding-sign-content': (b) => signBeside(b, 0.65),
    'folding-sign-wide-content': (b) => signBeside(b, 0.83),

    // Drei verzinkte Auffangwannen, umgedreht gestapelt; im Vorschaubild mit der Öffnung nach oben
    'drip-trays'(b, preview = false) {
      const stack = b.empty();
      for (const i of [2, 1, 0]) {
        const y = i * 0.026;
        basin(stack, 0.58, 0.38, 0.115, 0.08, ZINC, ZINC_DARK, [0, y, 0], [0, 0, 0]);
        // Griffbügel an den Stirnseiten
        for (const side of [-1, 1]) {
          stack.tube([[side * 0.262, y + 0.085, -0.07], [side * 0.285, y + 0.05, -0.07], [side * 0.285, y + 0.05, 0.07], [side * 0.262, y + 0.085, 0.07]], 0.006, COLORS.steel);
        }
      }
      b.merge(stack, [0, preview ? -0.084 : 0.084, 0], [preview ? 0 : 180, 0, 0]);
    }
  });
})();
