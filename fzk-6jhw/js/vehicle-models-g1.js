/**
 * Geräte und Bauform für G1 des Gerätewagens 59/1 mit Schwenkwand für die 3D-Ansicht der Fahrzeugkunde.
 * Aufbau und Regeln: siehe Kopf von js/vehicle-models-rc4.js.
 */
(function() {
  const { COLORS, DEG, plate, chequer, bayFrame, windings, coil, cloth, loft } = window.Vehicle3D.kit;
  const LIME = 0xb9d532;
  const SAW = 0xf26a1b; // Orange der Motorsäge und ihres Zubehörs
  const NAVY = 0x24408f; // Dunkelblau des Rettungssatzes
  const DARK = 0x4a525c;
  const WOOD = 0xc99a5f;
  const BLOCK = 0xa98d68; // Holz der Unterbauklötze
  const STRAP = 0x2456c8;
  const WINCH = 0xf08a1d;
  const GREEN = 0x4f8a3c;
  const BRASS = 0xc9a24a;
  const SHIELD = 0xd3e2ea; // durchsichtiger Kunststoff
  const REFLEX = 0xd9f020;

  // Stiel oder Rohr entlang y
  function rod(b, radius, y0, y1, color, x = 0, z = 0, seg = 14) {
    return b.cyl(radius, y1 - y0, color, [x, (y0 + y1) / 2, z], [90, 0, 0], { seg });
  }

  // Rot-gelber Warnstreifen entlang z auf der Seite x
  function stripe(b, x, y, z0, z1) {
    const count = Math.round((z1 - z0) / 0.1);
    const step = (z1 - z0) / count;
    for (let i = 0; i < count; i++) b.box(0.012, 0.035, step, i % 2 ? COLORS.yellow : COLORS.red, [x, y, z0 + (i + 0.5) * step]);
  }

  // Rettungszylinder: stehender Kolben mit Krone, daneben der Bediengriff mit Schlauch; Länge h
  function ram(b, h, radius, color, wheel) {
    rod(b, radius, -h / 2, h / 2 - 0.05, color, 0, 0, 28);
    rod(b, radius * 1.12, h * 0.12, h * 0.34, color, 0, 0, 28);
    rod(b, radius * 1.1, -h / 2, -h / 2 + 0.06, color, 0, 0, 28);
    rod(b, radius * 0.7, h / 2 - 0.05, h / 2 - 0.02, COLORS.steel, 0, 0, 20);
    for (const turn of [0, 90]) b.box(radius * 1.7, 0.035, 0.02, COLORS.steel, [0, h / 2 - 0.005, 0], [0, turn, 0]);
    b.box(0.13, 0.05, 0.05, color, [0.085, h * 0.23, 0]);
    rod(b, 0.03, h * 0.23 - 0.06, h * 0.23 - 0.025, wheel, 0.13, 0, 18);
    rod(b, 0.02, h * 0.23 - 0.18, h * 0.23 - 0.06, COLORS.black, 0.13);
    b.tube([[0.13, h * 0.23 - 0.18, 0], [0.125, h * 0.23 - 0.26, 0.01], [0.12, h * 0.23 - 0.32, 0]], 0.011, COLORS.steel);
    rod(b, 0.019, h * 0.23 - 0.42, h * 0.23 - 0.31, COLORS.black, 0.12);
    rod(b, 0.013, h * 0.23 - 0.45, h * 0.23 - 0.42, COLORS.steel, 0.12);
  }

  // Zusammengelegte Rundschlinge: langes Oval entlang x aus zwei Lagen mit Etikett
  function sling(b, x, y, z, color, length = 0.36) {
    const loop = (half, wide, r, dy) => {
      const points = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16 * Math.PI * 2;
        const side = Math.abs(Math.cos(t)) ** 0.45 * Math.sign(Math.cos(t));
        points.push([x + side * half, y + dy, z + Math.sin(t) * wide]);
      }
      b.tube(points, r, color);
    };
    loop(length / 2 - 0.024, 0.038, 0.024, 0);
    loop(length / 2 - 0.06, 0.016, 0.02, 0.018);
    b.box(0.07, 0.012, 0.05, COLORS.foil, [x + length * 0.2, y + 0.026, z + 0.034], [20, 0, 0]);
  }

  // Hebekissen: schwarze Gummimatte mit gelbem Kreuz, Hinweiszeichen und Traglast
  function liftingBag(b, size, load, p) {
    const part = b.empty();
    const [q, c] = [size / 2, size * 0.09];
    plate(part, [[-q, -q + c], [-q + c, -q], [q - c, -q], [q, -q + c], [q, q - c], [q - c, q], [-q + c, q], [-q, q - c]], 0.026, DARK);
    plate(part, [[-q + c, -q + c * 1.6], [-q + c * 1.6, -q + c], [q - c * 1.6, -q + c], [q - c, -q + c * 1.6], [q - c, q - c * 1.6], [q - c * 1.6, q - c], [-q + c * 1.6, q - c], [-q + c, q - c * 1.6]], 0.034, COLORS.black);
    for (const turn of [45, -45]) part.box(size * 0.76, size * 0.075, 0.004, COLORS.yellow, [0, 0, 0.0185], [0, 0, turn]);
    for (const s of [-1, 1]) {
      for (const y of [-0.08, 0, 0.08]) part.cyl(size * 0.03, 0.004, s < 0 ? STRAP : COLORS.yellow, [s * size * 0.31, y * size, 0.018], undefined, { seg: 12 });
      part.box(0.004, size * 0.1, 0.004, COLORS.white, [s * q * 0.9, size * 0.27, 0.015]).box(size * 0.1, 0.004, 0.004, COLORS.white, [size * 0.24 * s, q * 0.9, 0.015]);
    }
    part.decal(size * 0.26, size * 0.1, (g, w, h) => {
      g.fillStyle = '#FFFFFF';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = `800 ${h * 0.9}px Arial, sans-serif`;
      g.fillText(load, w / 2, h / 2);
    }, [0, -size * 0.31, 0.0195]);
    part.cyl(0.011, 0.04, BRASS, [q - c * 0.4, -q + c * 0.4, 0], [90, 0, 45], { seg: 10 });
    b.merge(part, p, [0, 0, 0]);
  }

  // Doppel-Steuerorgan: zwei Manometer, vier Tasten, drei Kupplungen aus Messing
  function controller(b, [x, y, z]) {
    b.box(0.1, 0.17, 0.05, COLORS.black, [x, y, z]).box(0.125, 0.07, 0.05, COLORS.black, [x, y + 0.055, z]).box(0.09, 0.035, 0.004, COLORS.yellow, [x, y + 0.005, z + 0.027]).box(0.06, 0.02, 0.004, COLORS.yellow, [x, y - 0.072, z + 0.027]);
    for (const s of [-1, 1]) {
      b.cyl(0.028, 0.012, DARK, [x + s * 0.031, y + 0.055, z + 0.028], undefined, { seg: 20 }).cyl(0.022, 0.014, COLORS.foil, [x + s * 0.031, y + 0.055, z + 0.029], undefined, { seg: 20 }).line([x + s * 0.031, y + 0.055, z + 0.037], [x + s * 0.031 + 0.012, y + 0.066, z + 0.037]);
      b.cyl(0.013, 0.012, GREEN, [x + s * 0.022, y - 0.026, z + 0.027], undefined, { seg: 14 }).cyl(0.013, 0.012, COLORS.red, [x + s * 0.022, y - 0.054, z + 0.027], undefined, { seg: 14 });
      b.cyl(0.015, 0.05, BRASS, [x + s * 0.034, y + 0.112, z], [90, 0, 0], { seg: 14 });
    }
    b.cyl(0.015, 0.05, BRASS, [x, y - 0.108, z], [90, 0, 0], { seg: 14 });
  }

  // Druckminderer: schwarzer Körper mit gelbem Drehknopf, Manometer und Flaschenanschluss aus Messing
  function regulator(b, [x, y, z]) {
    b.cyl(0.05, 0.09, COLORS.black, [x, y, z], [90, 0, 0], { seg: 24 }).cyl(0.04, 0.03, DARK, [x, y - 0.055, z], [90, 0, 0], { seg: 24 }).box(0.022, 0.03, 0.05, COLORS.yellow, [x + 0.01, y + 0.06, z]);
    b.cyl(0.036, 0.03, DARK, [x + 0.02, y - 0.005, z + 0.05], [0, 20, 0], { seg: 24 }).cyl(0.029, 0.033, COLORS.white, [x + 0.02, y - 0.005, z + 0.05], [0, 20, 0], { seg: 24 }).line([x + 0.026, y - 0.005, z + 0.068], [x + 0.014, y + 0.01, z + 0.069]);
    b.cyl(0.02, 0.03, BRASS, [x + 0.06, y + 0.02, z], [0, 90, 0], { seg: 16 }).cyl(0.012, 0.05, BRASS, [x + 0.09, y + 0.02, z], [0, 90, 0], { seg: 12 }).cyl(0.01, 0.05, COLORS.black, [x - 0.065, y, z], [0, 90, 0], { seg: 12 });
  }

  // Schäkel in U-Form mit Bolzen, Bogen oben
  function shackle(b, x, y, z, size, color) {
    const r = size * 0.32;
    b.ring(r, size * 0.09, color, [x, y, z], [0, 0, 0], Math.PI);
    for (const s of [-1, 1]) rod(b, size * 0.09, y - size * 0.55, y, color, x + s * r, z, 12).add(new b.T.SphereGeometry(size * 0.15, 12, 10), color, [x + s * r, y - size * 0.55, z], undefined, false);
    b.cyl(size * 0.08, size * 1.05, COLORS.steel, [x + size * 0.04, y - size * 0.55, z], [0, 90, 0], { seg: 12 }).box(size * 0.08, size * 0.2, size * 0.2, COLORS.steel, [x + size * 0.55, y - size * 0.55, z]);
  }

  // Setzt ein einzeln gezeichnetes Teil an seinen Platz
  function place(b, draw, p, r = [0, 0, 0]) {
    const part = b.empty();
    draw(part);
    b.merge(part, p, r);
  }

  // Glassäge: gelber T-Griff links, Holm mit schwarzem Griff, Sägeblatt und Handschutz rechts
  function glassSaw(b) {
    plate(b, [[-0.225, 0.085], [-0.19, 0.085], [-0.19, 0.02], [-0.198, -0.02], [-0.19, -0.05], [-0.198, -0.075], [-0.19, -0.1], [-0.198, -0.135], [-0.228, -0.105]], 0.024, COLORS.yellow, [0, 0, 0]);
    b.box(0.235, 0.028, 0.024, COLORS.yellow, [-0.08, 0.012, 0]).box(0.05, 0.02, 0.026, COLORS.black, [-0.1, 0.012, 0]);
    b.cyl(0.016, 0.1, COLORS.black, [-0.02, 0.075, 0], [90, 0, 5], { seg: 18 });
    plate(b, [[0.035, 0.012], [0.06, 0.03], [0.165, -0.03], [0.172, -0.055], [0.165, -0.075]], 0.005, COLORS.steel, [0, 0, 0]);
    plate(b, [[0.025, 0.002], [0.165, -0.078], [0.16, -0.09], [0.022, -0.012]], 0.014, DARK, [0, 0, 0]);
    b.tube([[0.04, 0.02, 0.008], [0.06, 0.055, 0.008], [0.065, 0.11, 0.008]], 0.009, COLORS.yellow).cyl(0.01, 0.036, COLORS.black, [0.04, 0.014, 0], undefined, { seg: 12 });
  }

  // Hebeleisen: orangefarbener Griff oben, schwarze Stange mit gekröpfter Spitze; Länge h
  function pryBar(b, h) {
    const [top, bottom] = [h / 2, -h / 2];
    b.box(0.038, 0.095, 0.034, SAW, [0, top - 0.055, 0]).box(0.03, 0.115, 0.027, SAW, [0, top - 0.0575, 0]).box(0.034, 0.012, 0.034, SAW, [0, top - 0.112, 0]);
    rod(b, 0.0075, bottom + 0.06, top - 0.11, COLORS.black, 0, 0, 8);
    plate(b, [[-0.007, 0.062], [0.007, 0.062], [-0.006, 0.03], [-0.004, 0], [-0.03, 0], [-0.022, 0.03]], 0.008, COLORS.black, [0, bottom, 0]);
  }

  // Lösehebel für Türverkleidungen: schwarzer Griff oben, kurze Stange, Gabel unten
  function trimLever(b) {
    rod(b, 0.017, 0.04, 0.135, COLORS.black, 0, 0, 16);
    rod(b, 0.021, 0.03, 0.044, COLORS.black, 0, 0, 16);
    rod(b, 0.006, -0.05, 0.03, COLORS.steel, 0, 0, 6);
    plate(b, [[-0.006, -0.045], [0.006, -0.045], [0.008, -0.085], [0.022, -0.105], [0.02, -0.14], [0.011, -0.14], [0.004, -0.112], [-0.004, -0.112], [-0.011, -0.14], [-0.02, -0.14], [-0.022, -0.105], [-0.008, -0.085]], 0.007, COLORS.black, [0, 0, 0]);
  }

  // Stufenbohrer, Spitze oben
  function stepDrill(b) {
    const BRONZE = 0x6b4c42;
    for (let i = 0; i < 12; i++) rod(b, 0.022 - i * 0.0016, -0.01 + i * 0.0065, -0.0035 + i * 0.0065, BRONZE, 0, 0, 20);
    rod(b, 0.013, -0.027, -0.01, BRONZE, 0, 0, 18);
    rod(b, 0.006, -0.038, -0.027, COLORS.red, 0, 0, 12);
    rod(b, 0.0055, -0.078, -0.038, COLORS.black, 0, 0, 6);
    plate(b, [[-0.012, -0.008], [-0.001, -0.008], [0.004, 0.06], [0.001, 0.06]], 0.004, COLORS.black, [0, 0, 0.0195], [-14, 0, 0]);
  }

  // Seitenschneider mit rot-gelben Griffen, Schneiden oben
  function sideCutter(b) {
    for (const s of [-1, 1]) {
      b.tube([[s * 0.006, 0.022, 0], [s * 0.026, 0.004, 0], [s * 0.034, -0.045, 0], [s * 0.036, -0.105, 0]], 0.009, COLORS.red).tube([[s * 0.03, -0.005, 0.005], [s * 0.037, -0.045, 0.005], [s * 0.038, -0.095, 0.005]], 0.0065, COLORS.yellow);
      plate(b, [[0, 0.02], [s * 0.017, 0.028], [s * 0.021, 0.05], [s * 0.012, 0.072], [s * 0.002, 0.076]], 0.012, COLORS.steel, [0, 0, 0]);
    }
    b.cyl(0.013, 0.018, COLORS.steel, [0, 0.025, 0], undefined, { seg: 18 });
  }

  // Zusammengelegte Schutzdecke, rot mit grauem Reflexstreifen
  function cover(b, w, h) {
    for (let i = 0; i < 3; i++) b.box(w, h, 0.006, i % 2 ? COLORS.darkRed : COLORS.red, [i * 0.004, i * -0.005, i * -0.008]);
    b.box(w, 0.016, 0.004, 0xc4ccd3, [0, -h / 2 + 0.016, 0.006]);
  }

  // Cluster-Haken: großer Haken, Kettenglieder, kleiner Haken und Langglied, liegend
  function clusterHook(b) {
    b.tube([[0.01, 0.0, 0], [0.05, 0.012, 0], [0.08, 0.04, 0], [0.08, 0.08, 0], [0.05, 0.1, 0], [0.022, 0.088, 0]], 0.0085, COLORS.steel);
    b.ring(0.012, 0.005, COLORS.steel, [0.0, -0.006, 0]).ring(0.013, 0.0045, COLORS.steel, [-0.02, -0.014, 0], [70, 0, 20]).ring(0.012, 0.005, COLORS.steel, [-0.04, -0.02, 0]);
    b.tube([[-0.05, -0.022, 0], [-0.085, -0.032, 0], [-0.09, -0.05, 0], [-0.075, -0.062, 0]], 0.0075, COLORS.steel);
    b.tube([[-0.045, -0.025, 0.008], [-0.055, -0.04, 0.008], [-0.053, -0.068, 0.008], [-0.04, -0.078, 0.008], [-0.027, -0.068, 0.008], [-0.026, -0.04, 0.008], [-0.045, -0.025, 0.008]], 0.0045, COLORS.steel);
  }

  // Seilzugratsche: schwarzes Gehäuse, Seil und zwei S-Haken
  function ropeRatchet(b) {
    const hook = (x, y) => b.tube([[x + 0.012, y - 0.022, 0], [x, y - 0.03, 0], [x - 0.012, y - 0.018, 0], [x + 0.01, y + 0.018, 0], [x, y + 0.03, 0], [x - 0.012, y + 0.022, 0]], 0.0045, COLORS.steel);
    hook(0, 0.15);
    plate(b, [[-0.012, 0.13], [0.012, 0.13], [0.032, 0.075], [0.028, 0.055], [-0.028, 0.055], [-0.032, 0.075]], 0.03, COLORS.black, [0, 0, 0]);
    for (const [x, y] of [[0, 0.12], [-0.02, 0.09], [0.02, 0.09], [-0.022, 0.065], [0.022, 0.065]]) b.cyl(0.0035, 0.034, COLORS.steel, [x, y, 0], undefined, { seg: 8 });
    b.tube([[-0.014, 0.06, 0], [-0.02, -0.02, 0], [-0.026, -0.1, 0]], 0.0055, COLORS.black).tube([[0.014, 0.06, 0], [0.02, -0.04, 0], [0.034, -0.17, 0], [0.04, -0.2, 0]], 0.0055, COLORS.black);
    b.ring(0.009, 0.005, COLORS.black, [-0.026, -0.108, 0]);
    hook(-0.026, -0.14);
  }

  // Rettungsmesser, aufgeklappt: gelb-schwarzer Griff mit Gurtschneider und Glasbrecher unten, Klinge mit Wellenschliff oben
  function rescueKnife(b) {
    plate(b, [[-0.014, 0.01], [0.012, 0.01], [0.016, -0.03], [0.012, -0.06], [0.017, -0.1], [0.006, -0.115], [-0.012, -0.11], [-0.016, -0.05]], 0.018, COLORS.yellow, [0, 0, 0]);
    plate(b, [[-0.008, -0.012], [0.007, -0.012], [0.009, -0.045], [0.006, -0.06], [0.009, -0.082], [-0.006, -0.082], [-0.009, -0.045]], 0.021, COLORS.black, [0, 0, 0]);
    plate(b, [[-0.01, 0.005], [0.011, 0.005], [0.013, 0.02], [0.01, 0.028], [0.013, 0.036], [0.01, 0.044], [0.013, 0.052], [0.01, 0.075], [-0.002, 0.095], [-0.011, 0.075]], 0.005, COLORS.steel, [0, 0, 0]);
    b.cyl(0.006, 0.024, COLORS.steel, [0, 0.0, 0], undefined, { seg: 14 }).cyl(0.004, 0.012, COLORS.steel, [-0.003, -0.118, 0], [90, 0, 0], { seg: 8 });
    b.box(0.008, 0.02, 0.022, COLORS.black, [0.013, -0.098, 0], [0, 0, 25]);
  }

  // Schutzbrille mit klaren Scheiben
  function goggles(b) {
    for (const s of [-1, 1]) {
      plate(b, [[s * 0.006, 0.008], [s * 0.012, 0.022], [s * 0.062, 0.02], [s * 0.068, 0], [s * 0.05, -0.022], [s * 0.022, -0.02]], 0.004, SHIELD, [0, 0, 0]);
      b.box(0.005, 0.01, 0.1, COLORS.black, [s * 0.07, 0.012, -0.05]);
    }
    b.box(0.13, 0.006, 0.006, COLORS.black, [0, 0.022, 0]);
  }

  // Schlanker roter Werkzeugkoffer, hochkant; grip ist die Seite des Griffs
  function redCase(b) {
    b.box(0.1, 0.26, 0.34, COLORS.red, [0, 0, 0]).box(0.07, 0.29, 0.32, COLORS.red, [0, 0, 0]);
    for (let i = 0; i < 5; i++) b.box(0.106, 0.012, 0.3, COLORS.darkRed, [0, -0.09 + i * 0.045, 0]);
    b.box(0.008, 0.27, 0.345, COLORS.darkRed, [0, 0, 0]);
    b.tube([[0, 0.135, -0.07], [0, 0.17, -0.06], [0, 0.175, 0], [0, 0.17, 0.06], [0, 0.135, 0.07]], 0.011, COLORS.black);
    b.box(0.045, 0.02, 0.004, COLORS.white, [0, -0.02, 0.172]);
  }

  // Schwarze Stofftasche mit gerundeten Kanten und Gurt
  function pouch(b, w, h, d) {
    b.box(w, h - 0.04, d, COLORS.black, [0, 0, 0]).box(w - 0.04, h, d - 0.03, COLORS.black, [0, 0, 0]).box(w - 0.05, h - 0.06, d + 0.012, DARK, [0, 0, 0]);
  }

  // Bolzenschneider, liegt entlang x, Backen links; second färbt die zweite Griffkappe
  function boltCutter(b, second = COLORS.red) {
    for (const s of [-1, 1]) {
      b.tube([[-0.24, s * 0.02, 0], [-0.1, s * 0.045, 0], [0.1, s * 0.06, 0], [0.28, s * 0.05, 0]], 0.014, COLORS.red);
      b.tube([[0.27, s * 0.05, 0], [0.36, s * 0.044, 0], [0.44, s * 0.04, 0]], 0.019, s > 0 ? STRAP : second);
      plate(b, [[-0.42, 0.004], [-0.36, 0.04], [-0.28, 0.045], [-0.22, 0.03], [-0.22, 0.004]].map(([x, y]) => [x, y * s]), 0.022, COLORS.black);
    }
    for (const x of [-0.31, -0.245]) b.cyl(0.013, 0.034, COLORS.steel, [x, 0, 0]);
  }

  window.Vehicle3D.addModels({
    // Innenausbau des G1 ohne Schwenkwand: Regal hinten, Fach für das Seil links und Drehplatte des Rettungssatzes
    'bay-g1'(b, front = false) {
      bayFrame(b, front);
      // Regal: Pfosten, Böden mit Profil davor
      for (const x of [-0.59, 0.59]) b.box(0.04, 1.42, 0.04, COLORS.alu, [x, 0.71, 0]);
      for (const y of [0.62, 1.0]) {
        b.box(1.16, 0.045, 0.045, COLORS.alu, [0, y, 0]).line([-0.58, y, 0.024], [0.58, y, 0.024], COLORS.aluDark);
        b.box(1.18, 0.015, 0.56, COLORS.steel, [0, y + 0.02, -0.29]);
      }
      // Podest der Koffer, daneben die Rückseite der Schublade des G2
      b.box(0.28, 0.02, 0.34, COLORS.alu, [-0.44, 0.685, -0.18]);
      for (const x of [-0.57, -0.31]) b.box(0.025, 0.05, 0.3, COLORS.alu, [x, 0.655, -0.18]);
      b.box(0.86, 0.15, 0.02, COLORS.steel, [0.14, 0.83, -0.1]);
      chequer(b, 0.84, 0.13, (s, t) => [s - 0.28, 0.765 + t, -0.088]);
      // Oben links Blechwanne, rechts Gestell über der Kiste
      b.box(0.58, 0.015, 0.5, COLORS.steel, [-0.3, 1.4, -0.26]).box(0.58, 0.075, 0.015, COLORS.steel, [-0.3, 1.43, -0.005]).box(0.035, 0.4, 0.035, COLORS.alu, [-0.03, 1.21, -0.02]);
      chequer(b, 0.56, 0.06, (s, t) => [s - 0.58, 1.4 + t, 0.004]);
      b.box(0.42, 0.035, 0.035, COLORS.alu, [0.2, 1.26, -0.02]).box(0.42, 0.015, 0.5, COLORS.steel, [0.2, 1.255, -0.27]).box(0.035, 0.26, 0.035, COLORS.alu, [0.4, 1.14, -0.02]);
      // Halter links an der Wand für die Bügelsäge, Tasche für das Seil und gelber Griff
      b.box(0.02, 0.28, 0.5, COLORS.steel, [-0.5, 0.76, 0.28]).box(0.1, 0.02, 0.5, COLORS.steel, [-0.55, 0.63, 0.28]);
      chequer(b, 0.48, 0.26, (s, t) => [-0.489, 0.63 + t, 0.04 + s]);
      for (const z of [0.02, 0.5]) b.box(0.03, 0.02, 0.05, COLORS.black, [-0.61, 1.5, z]);
      b.tube([[-0.6, 1.02, 0.53], [-0.55, 1.03, 0.53], [-0.54, 1.12, 0.53], [-0.55, 1.23, 0.53], [-0.6, 1.24, 0.53]], 0.013, COLORS.yellow);
      // Rote Haken des Spineboards an der rechten Wand
      for (const z of [-0.35, 0.2]) b.tube([[0.63, 1.94, z], [0.57, 1.94, z], [0.55, 1.98, z]], 0.012, COLORS.red);
      // Blechwinkel der Klötze und Drehplatte des Rettungssatzes mit Warnstreifen
      b.box(0.44, 0.04, 0.38, COLORS.steel, [-0.37, 0.035, 0.3]);
      b.box(0.72, 0.03, 0.46, DARK, [0.26, 0.05, 0.3]);
      for (let i = 0; i < 7; i++) b.box(0.1, 0.035, 0.012, i % 2 ? COLORS.yellow : COLORS.red, [-0.04 + i * 0.1, 0.05, 0.535]);
      // Dunkle Matte hinter der Tasche des Splitterschutz-Sets
      b.box(0.03, 0.4, 0.5, DARK, [0.52, 1.22, -0.23]);
      // Rauchmelder unter dem Dach
      b.cyl(0.05, 0.03, COLORS.white, [0, 2.1, -0.1], [90, 0, 0], { seg: 24 });
    },

    // Schwenkwand des G1, um 90 Grad aufgeschwenkt: Säule, Rahmen, Rückwand der Werkzeuge und Köcher
    'bay-g1-swing'(b) {
      b.cyl(0.028, 1.05, DARK, [0.6, 1.14, 0.55], [90, 0, 0], { seg: 18 });
      b.box(0.42, 0.05, 0.06, DARK, [0.35, 0.655, 0.58]).box(0.06, 0.05, 0.86, DARK, [0.47, 0.655, 1.01]);
      // Rahmen aus Profilen
      for (const z of [0.57, 1.45]) {
        b.box(0.04, 0.95, 0.04, COLORS.alu, [0.11, 1.155, z]).box(0.04, 0.95, 0.04, COLORS.alu, [0.45, 1.155, z]);
        for (const y of [0.7, 1.08]) b.box(0.32, 0.04, 0.04, COLORS.alu, [0.28, y, z]);
      }
      for (const y of [0.7, 1.08]) b.box(0.04, 0.04, 0.86, COLORS.alu, [0.11, y, 1.01]).line([0.089, y, 0.59], [0.089, y, 1.43], COLORS.aluDark);
      b.box(0.04, 0.04, 0.86, COLORS.alu, [0.45, 1.62, 1.01]);
      b.box(0.36, 0.012, 0.86, COLORS.steel, [0.28, 0.72, 1.01]).box(0.36, 0.012, 0.86, COLORS.steel, [0.28, 1.1, 1.01]);
      b.box(0.012, 0.92, 0.92, COLORS.steel, [0.474, 1.16, 1.01]);
      for (const y of [0.74, 1.58]) for (const z of [0.59, 1.43]) b.cyl(0.01, 0.006, COLORS.grey, [0.482, y, z], [0, 90, 0], { seg: 10 });
      // Köcher für Spalthammer, Halligan-Tool und Axt, Absätze der Rettungszylinder und Warnstreifen
      b.box(0.15, 0.02, 0.92, COLORS.steel, [0.55, 0.7, 1.01]);
      for (const [z, w] of [[1.36, 0.2], [0.69, 0.2]]) {
        b.box(0.012, 0.16, w, COLORS.steel, [0.615, 0.79, z]);
        for (const s of [-1, 1]) b.box(0.13, 0.16, 0.012, COLORS.steel, [0.55, 0.79, z + s * w / 2]);
      }
      b.box(0.12, 0.05, 0.12, COLORS.steel, [0.55, 0.735, 1.17]).box(0.12, 0.17, 0.12, COLORS.steel, [0.55, 0.795, 0.9]);
      stripe(b, 0.628, 0.7, 0.55, 1.47);
      // Blaue Gurte und Klettbänder
      for (const [z, y] of [[1.17, 1.13], [0.9, 1.15]]) b.box(0.012, 0.03, 0.2, STRAP, [0.612, y, z]);
      // Boden der Tasche an der Stirnseite
      b.box(0.5, 0.03, 0.14, COLORS.alu, [0.31, 0.68, 1.54]).box(0.44, 0.03, 0.012, STRAP, [0.3, 1.0, 1.618]);
    },

    // Spalthammer: grün-schwarzer Stiel, Kopf unten
    'splitting-maul'(b) {
      rod(b, 0.019, -0.4, 0.2, LIME);
      rod(b, 0.021, 0.18, 0.45, COLORS.black);
      for (const y of [0.05, 0.32]) b.box(0.012, 0.05, 0.043, y > 0.2 ? LIME : COLORS.black, [0, y, 0]);
      plate(b, [[-0.09, 0.035], [0.04, 0.035], [0.1, 0.012], [0.1, -0.012], [0.04, -0.035], [-0.09, -0.035]], 0.055, DARK, [0, -0.4, 0]);
    },

    // Halligan-Tool aus blankem Stahl: Stange mit zwei gerändelten Griffen, unten gegabelte Klaue, oben Querhaupt mit Schneide und gebogenem Dorn
    'halligan'(target, preview = false) {
      const b = target.empty();
      rod(b, 0.0125, -0.26, 0.34, COLORS.steel);
      for (const from of [-0.21, 0.15]) for (let i = 0; i < 12; i++) b.ring(0.0128, 0.0016, COLORS.grey, [0, from + i * 0.011, 0], [90, 0, 0]);
      // Klaue: Schulter und zwei Zinken, die nach vorne gebogen und zur Spitze flacher werden
      const block = (y, x, w, z, d) => [[x - w / 2, y, z - d / 2], [x + w / 2, y, z - d / 2], [x + w / 2, y, z + d / 2], [x - w / 2, y, z + d / 2]];
      loft(b, [block(-0.235, 0, 0.034, 0, 0.034), block(-0.25, 0, 0.044, 0, 0.036), block(-0.29, 0, 0.056, 0, 0.032)], COLORS.steel);
      for (const s of [-1, 1]) loft(b, [block(-0.285, s * 0.015, 0.026, 0, 0.032), block(-0.33, s * 0.021, 0.02, 0.004, 0.024), block(-0.375, s * 0.023, 0.019, 0.013, 0.014), block(-0.415, s * 0.024, 0.02, 0.028, 0.004)], COLORS.steel);
      // Querhaupt: Block, breite Schneide zur Seite, Dorn nach vorne
      b.box(0.042, 0.05, 0.042, COLORS.steel, [0, 0.35, 0]);
      const blade = (x, y, h, d) => [[x, y - h / 2, -d / 2], [x, y + h / 2, -d / 2], [x, y + h / 2, d / 2], [x, y - h / 2, d / 2]];
      loft(b, [blade(0.018, 0.355, 0.036, 0.04), blade(0.05, 0.36, 0.018, 0.05), blade(0.14, 0.375, 0.004, 0.056)], COLORS.steel);
      const spike = [[0, 0.355, 0.015, 0.014], [0, 0.36, 0.05, 0.011], [0, 0.357, 0.09, 0.007], [0, 0.345, 0.13, 0.0015]];
      loft(b, spike.map(([x, y, z, r]) => Array.from({ length: 10 }, (_, i) => [x + Math.cos(i * 36 * DEG) * r, y + Math.sin(i * 36 * DEG) * r, z])), COLORS.steel);
      target.merge(b, [0, 0, 0], preview ? [30, 0, -55] : [0, 0, 0]);
    },

    // Halligan-Tool und Holzspalthammer, mit zwei Klettbändern und Tragegriff zu einem Gerät verbunden
    'halligan-maul'(target, preview = false) {
      const b = target.empty();
      b.model('splitting-maul', [-0.04, 0.02, 0]).model('halligan', [0.04, -0.02, 0.03]);
      for (const y of [-0.14, 0.16]) {
        b.box(0.128, 0.04, 0.006, COLORS.black, [0, y, 0.05]).box(0.128, 0.04, 0.006, COLORS.black, [0, y, -0.024]);
        for (const s of [-1, 1]) b.box(0.006, 0.04, 0.076, COLORS.black, [s * 0.064, y, 0.013]);
        b.box(0.036, 0.034, 0.003, COLORS.grey, [0.022, y, 0.0545]);
      }
      b.tube([[-0.02, -0.13, 0.052], [-0.02, -0.09, 0.088], [-0.02, 0.11, 0.088], [-0.02, 0.15, 0.052]], 0.008, COLORS.black).tube([[-0.02, -0.05, 0.09], [-0.02, 0.07, 0.09]], 0.0125, DARK);
      target.merge(b, [0, 0, 0], preview ? [28, 0, -52] : [0, 0, 0]);
    },

    // Langer schwarzer Rettungszylinder
    'rescue-ram-long'(b) {
      ram(b, 0.62, 0.05, COLORS.black, COLORS.red);
      b.box(0.06, 0.05, 0.004, COLORS.white, [0, -0.04, 0.05]);
    },

    // Kurzer silberner Rettungszylinder
    'rescue-ram-short'(b) {
      ram(b, 0.48, 0.05, COLORS.steel, COLORS.grey);
    },

    // Axt mit langem hellem Stiel, Griff rot, Kopf unten
    'axe-long'(b) {
      rod(b, 0.018, -0.36, 0.2, WOOD);
      b.tube([[0, 0.18, 0], [0, 0.28, 0], [0.004, 0.35, 0], [0.018, 0.4, 0]], 0.02, COLORS.red);
      plate(b, [[-0.045, 0.035], [0.02, 0.03], [0.11, 0.06], [0.125, 0], [0.11, -0.065], [0.02, -0.03], [-0.045, -0.035]], 0.032, COLORS.black, [0, -0.36, 0]);
      b.box(0.012, 0.115, 0.018, COLORS.steel, [0.118, -0.362, 0]);
    },

    // Werkzeugtasche, schwarz-grün mit Dreieck
    'tool-bag'(b) {
      b.box(0.37, 0.5, 0.12, COLORS.black, [0, 0, 0]).box(0.35, 0.52, 0.1, COLORS.black, [0, 0, 0]);
      plate(b, [[-0.17, -0.1], [0.17, -0.1], [0.17, 0.05], [0.1, 0.05], [0.06, 0.2], [-0.06, 0.2], [-0.1, 0.05], [-0.17, 0.05]], 0.006, LIME, [0, 0, 0.062]);
      plate(b, [[-0.075, 0], [0.075, 0], [0, 0.15]], 0.006, COLORS.white, [0, -0.02, 0.067]);
      plate(b, [[-0.028, 0.025], [0.028, 0.025], [0, 0.085]], 0.006, LIME, [0, -0.02, 0.071]);
      b.box(0.35, 0.04, 0.006, 0xe9f2a0, [0, -0.14, 0.062]).box(0.35, 0.05, 0.006, COLORS.foil, [0, -0.205, 0.062]);
      b.tube([[-0.06, 0.255, 0], [-0.05, 0.3, 0], [0.05, 0.3, 0], [0.06, 0.255, 0]], 0.012, LIME);
    },

    // Bereitstellungsplane, hell, zusammengelegt und hochkant
    'staging-sheet'(b) {
      for (const [x, w] of [[-0.028, 0.03], [0.004, 0.034], [0.034, 0.024]]) b.box(w, 0.76, 0.12, 0xe9e6da, [x, 0, 0]);
      b.line([-0.012, -0.38, 0.061], [-0.012, 0.38, 0.061]).line([0.021, -0.38, 0.061], [0.021, 0.38, 0.061]).box(0.004, 0.76, 0.122, LIME, [-0.012, 0, 0]);
      for (const y of [-0.33, 0.33]) b.ring(0.01, 0.004, COLORS.grey, [0.033, y, 0.061], [0, 0, 0]);
    },

    // Großer Bolzenschneider mit roten Griffen, waagerecht
    'bolt-cutter': (b) => boltCutter(b),
    'bolt-cutter-blue': (b) => boltCutter(b, STRAP),

    // Zehn Rundschlingen in vier Farben; im Vorschaubild drei
    'round-slings'(b, preview = false) {
      const [brown, grey, yellow] = [0xa9753f, 0xb9c2ca, 0xe9c52a];
      if (preview) {
        [brown, GREEN, yellow].forEach((color, i) => sling(b, (i - 1) * 0.04, 0, (i - 1) * 0.13, color));
        return;
      }
      const colors = [yellow, GREEN, yellow, GREEN, yellow, GREEN, yellow, brown, brown, grey];
      colors.forEach((color, i) => {
        const row = i < 6 ? (i >> 1) - 1 : (i >> 1) - 3.5;
        sling(b, (i % 2 - 0.5) * 0.37, i < 6 ? -0.05 : 0.01, row * 0.095, color);
      });
    },

    // Acht Schäkel in vier Größen; im Vorschaubild drei
    'shackles'(b, preview = false) {
      const list = preview ? [[-0.12, 0.13, COLORS.grey], [0.03, 0.09, COLORS.steel], [0.14, 0.06, COLORS.steel]]
        : [[-0.24, 0.12, COLORS.grey], [-0.13, 0.12, COLORS.grey], [-0.02, 0.11, 0x9a6b2f], [0.07, 0.08, COLORS.steel], [0.14, 0.08, COLORS.steel], [0.21, 0.08, COLORS.steel], [0.27, 0.05, COLORS.steel], [0.32, 0.05, COLORS.steel]];
      for (const [x, size, color] of list) shackle(b, x, 0, 0, size, color);
    },

    // Kettensäge mit Bügel, hinterem Griff und orangem Schwertschutz nach rechts
    'chainsaw'(b) {
      b.box(0.25, 0.15, 0.15, SAW, [-0.22, 0, 0]).box(0.21, 0.05, 0.13, COLORS.foil, [-0.22, -0.09, 0]).box(0.17, 0.05, 0.12, SAW, [-0.24, 0.09, 0]);
      b.box(0.07, 0.12, 0.155, DARK, [-0.12, -0.01, 0]).cyl(0.05, 0.02, COLORS.foil, [-0.25, 0, 0.08], undefined, { seg: 22 });
      for (let i = 0; i < 5; i++) b.line([-0.29 + i * 0.02, -0.035, 0.0915], [-0.29 + i * 0.02, 0.035, 0.0915]);
      b.tube([[-0.33, 0.07, 0], [-0.39, 0.075, 0], [-0.42, 0.02, 0], [-0.41, -0.07, 0], [-0.33, -0.095, 0]], 0.017, COLORS.black);
      b.tube([[-0.16, -0.1, 0.09], [-0.15, 0.06, 0.1], [-0.15, 0.17, 0.06], [-0.15, 0.18, -0.05], [-0.16, 0.08, -0.1], [-0.17, -0.08, -0.09]], 0.014, COLORS.black);
      plate(b, [[-0.045, 0], [0.045, 0], [0.055, 0.11], [-0.055, 0.11]], 0.014, COLORS.black, [-0.085, 0.09, 0], [0, 90, 0]);
      plate(b, [[-0.1, -0.045], [0.27, -0.05], [0.32, -0.03], [0.34, 0], [0.32, 0.03], [0.27, 0.05], [-0.1, 0.045]], 0.03, SAW, [0, -0.03, 0.03]);
      b.line([-0.02, -0.03, 0.046], [0.27, -0.03, 0.046], COLORS.darkRed);
    },

    // Kombikanister für Kraftstoff und Kettenöl
    'combi-can'(b) {
      b.box(0.17, 0.2, 0.15, SAW, [-0.06, -0.02, 0]).box(0.09, 0.17, 0.15, SAW, [0.08, -0.035, 0]).box(0.24, 0.03, 0.03, SAW, [0, 0.12, 0]);
      for (const x of [-0.11, 0.1]) b.box(0.03, 0.08, 0.03, SAW, [x, 0.085, 0]);
      for (const [x, y] of [[-0.05, 0.095], [0.06, 0.065]]) rod(b, 0.024, y - 0.02, y + 0.02, COLORS.black, x, 0.045);
      b.line([0.03, -0.12, 0.076], [0.03, 0.05, 0.076]).box(0.09, 0.07, 0.003, COLORS.white, [-0.065, -0.02, 0.077]);
    },

    // Zusammengelegte Schnittschutzhose, grün mit orangem Streifen
    'saw-trousers'(b) {
      cloth(b, [0.33, 0.05, 0.25], GREEN, [0, -0.025, 0]);
      cloth(b, [0.32, 0.045, 0.24], GREEN, [0, 0.012, 0]);
      for (const s of [-1, 1]) {
        const [size, p, r] = [[0.28, 0.035, 0.12], [0.01, 0.04, s * 0.055], [0, s * -4, 0]];
        cloth(b, size, 0x3f7230, p, { r });
        cloth(b, size, SAW, p, { from: 0.4, to: 0.55, r });
      }
    },

    // Forsthelm mit Gittervisier und Gehörschutz
    'forestry-helmet'(b) {
      const { T } = b;
      b.add(new T.SphereGeometry(0.115, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.92, 1.05, 1.12), SAW, [0, 0, 0], undefined, false);
      b.box(0.17, 0.012, 0.06, SAW, [0, 0.004, 0.13], [10, 0, 0]).box(0.05, 0.004, 0.11, COLORS.white, [0, 0.12, 0.01]);
      for (const s of [-1, 1]) b.cyl(0.043, 0.04, SAW, [s * 0.115, -0.05, 0], [0, 90, 0], { seg: 20 }).cyl(0.035, 0.05, COLORS.black, [s * 0.108, -0.05, 0], [0, 90, 0], { seg: 20 }).box(0.012, 0.06, 0.02, COLORS.black, [s * 0.115, 0, 0]);
      // Visier aus Gitterlinien in schwarzem Rahmen
      const at = (a, y) => [Math.sin(a) * 0.125, y, Math.cos(a) * 0.125 + 0.03];
      for (let i = 0; i < 12; i++) b.line(at(-1.1 + i * 0.2, -0.02), at(-1.1 + i * 0.2, -0.13), COLORS.black);
      for (let j = 0; j < 6; j++) for (let i = 0; i < 11; i++) b.line(at(-1.1 + i * 0.2, -0.02 - j * 0.022), at(-0.9 + i * 0.2, -0.02 - j * 0.022), COLORS.black);
      for (const y of [-0.01, -0.135]) b.tube([-1.15, -0.6, 0, 0.6, 1.15].map((a) => at(a, y)), 0.007, COLORS.black);
    },

    // Bügelsäge: oranger Bügel, gerades Sägeblatt
    'bow-saw'(b) {
      b.tube([[-0.37, -0.1, 0], [-0.37, 0.05, 0], [-0.33, 0.13, 0], [-0.2, 0.15, 0], [0.18, 0.12, 0], [0.32, 0.05, 0], [0.37, -0.1, 0]], 0.014, SAW);
      b.box(0.74, 0.022, 0.004, COLORS.steel, [0, -0.11, 0]);
      for (let i = 0; i < 24; i++) b.line([-0.35 + i * 0.03, -0.121, 0], [-0.335 + i * 0.03, -0.131, 0]).line([-0.335 + i * 0.03, -0.131, 0], [-0.32 + i * 0.03, -0.121, 0]);
      b.box(0.022, 0.09, 0.02, COLORS.red, [-0.34, -0.03, 0.012], [0, 0, -14]);
    },

    // Aufgerolltes Abschleppseil aus Stahl mit Schlaufe
    'tow-cable'(b) {
      for (let i = 0; i < 4; i++) b.ring(0.15 - i * 0.012, 0.011, i % 2 ? COLORS.grey : 0x7b8793, [0, 0, (i - 1.5) * 0.02], [0, 0, i * 20]);
      b.tube([[0.05, 0.13, 0.035], [0.03, 0.2, 0.04], [0.07, 0.25, 0.04], [0.11, 0.2, 0.04], [0.09, 0.12, 0.035]], 0.011, COLORS.grey);
      for (const [x, y, turn] of [[-0.135, 0, 0], [0.12, -0.06, 25]]) b.box(0.07, 0.05, 0.09, COLORS.black, [x, y, 0], [0, 0, turn]);
    },

    // Umlenkrolle des Greifzugs mit Haken, liegt auf der Seite
    'pulley-block'(b) {
      b.cyl(0.115, 0.025, WINCH, [0, 0, 0.032], undefined, { seg: 30 }).cyl(0.115, 0.025, WINCH, [0, 0, -0.032], undefined, { seg: 30 });
      b.cyl(0.095, 0.045, COLORS.grey, [0, 0, 0], undefined, { seg: 26 });
      // Laschen über beide Seiten mit Achse, Gelenk oben und Bügel unten
      for (const s of [-1, 1]) b.box(0.052, 0.27, 0.012, WINCH, [0, 0.02, s * 0.05]).cyl(0.034, 0.008, WINCH, [0, 0, s * 0.059], undefined, { seg: 24 }).cyl(0.024, 0.022, COLORS.steel, [0, 0, s * 0.064], undefined, { seg: 6 }).cyl(0.012, 0.016, COLORS.steel, [0, -0.095, s * 0.058], undefined, { seg: 6 });
      b.cyl(0.02, 0.075, WINCH, [0, 0.135, 0], [0, 90, 0], { seg: 18 }).box(0.06, 0.07, 0.06, WINCH, [0, 0.17, 0]).cyl(0.021, 0.04, WINCH, [0, 0.215, 0], [90, 0, 0]);
      b.tube([[0.03, -0.1, 0], [0.032, -0.135, 0], [0.016, -0.152, 0], [-0.016, -0.152, 0], [-0.032, -0.135, 0], [-0.03, -0.1, 0]], 0.009, WINCH);
      // Haken mit Sicherungsklappe
      b.tube([[0, 0.225, 0], [0.03, 0.245, 0], [0.066, 0.275, 0], [0.074, 0.318, 0], [0.05, 0.357, 0], [0.008, 0.368, 0], [-0.034, 0.352, 0], [-0.052, 0.315, 0], [-0.045, 0.287, 0]], 0.021, WINCH);
      b.tube([[0.006, 0.25, 0], [-0.03, 0.288, 0]], 0.007, COLORS.steel);
    },

    // Kantenreiter des Greifzugs: zwei orange Winkelbleche wie ein Dach, dazwischen drei Rohre, vorn ein Griffbügel
    'edge-rider'(b) {
      const roof = [[-0.125, -0.085], [-0.1, -0.1], [0, 0.0], [0.1, -0.1], [0.125, -0.085], [0.125, -0.05], [0.012, 0.085], [-0.012, 0.085], [-0.125, -0.05]];
      for (const z of [-0.09, 0.09]) plate(b, roof, 0.016, WINCH, [0, 0, z]);
      for (const [x, y] of [[0, 0.045], [-0.09, -0.055], [0.09, -0.055]]) b.cyl(0.019, 0.17, WINCH, [x, y, 0], undefined, { seg: 18 });
      b.tube([[-0.06, -0.015, 0.098], [-0.062, -0.03, 0.14], [-0.05, -0.05, 0.15], [0.05, -0.05, 0.15], [0.062, -0.03, 0.14], [0.06, -0.015, 0.098]], 0.0085, WINCH);
    },

    // Schwelleraufsatz: langer gelber Stahlträger mit zwei schrägen Zähnen und hohem Block am rechten Ende
    'sill-adapter'(b) {
      const outline = [[-0.22, 0], [0.19, 0], [0.212, 0.022], [0.212, 0.15], [0.162, 0.15], [0.162, 0.068], [0.122, 0.032], [0.04, 0.032], [0.04, 0.074], [0.032, 0.074], [-0.006, 0.032],
        [-0.08, 0.032], [-0.08, 0.074], [-0.088, 0.074], [-0.126, 0.032], [-0.22, 0.032]].map(([x, y]) => [x, y - 0.055]);
      for (const z of [-0.044, 0.044]) plate(b, outline, 0.012, COLORS.yellow, [0, 0, z]);
      // Stege zwischen den beiden Platten
      b.box(0.4, 0.024, 0.078, COLORS.yellow, [-0.015, -0.039, 0]).box(0.042, 0.14, 0.078, COLORS.yellow, [0.186, 0.02, 0]);
      for (const x of [0.03, -0.09]) b.box(0.012, 0.045, 0.078, COLORS.yellow, [x, -0.007, 0]);
    },

    // Blaue Kiste, gefüllt mit roten Spanngurten
    'strap-crate'(b) {
      b.model('blue-crate', [0, 0, 0]);
      b.box(0.34, 0.09, 0.52, COLORS.darkRed, [0, 0, 0]);
      for (const [x, z, r] of [[-0.08, 0.16, 0.075], [0.09, 0.12, 0.065], [-0.05, -0.02, 0.07], [0.09, -0.06, 0.07], [-0.07, -0.18, 0.07], [0.08, -0.2, 0.06]]) {
        b.cyl(r, 0.05, COLORS.red, [x, 0.07, z], [78, 0, x * 90], { seg: 22 });
        b.ring(r * 0.6, 0.005, COLORS.darkRed, [x, 0.097, z], [78, 0, 0]).box(0.05, 0.02, 0.07, COLORS.steel, [x + 0.05, 0.1, z + 0.04], [0, 30, 0]);
      }
    },

    // Schwarze Rolltasche des Hebekissen-Sets, liegt entlang x; im Vorschaubild mit dem ganzen Inhalt
    'lifting-bag-kit'(b, preview = false) {
      const [l, h, d] = [0.56, 0.3, 0.24];
      b.box(l, h - 0.03, d, COLORS.black, [0, 0, 0]).box(l - 0.03, h, d - 0.03, COLORS.black, [0, 0, 0]).box(l - 0.08, 0.012, d - 0.07, DARK, [0, h / 2, 0]);
      for (const s of [-1, 1]) {
        // Reflexstreifen, Trageschlaufe und Rolle auf jeder Seite
        const z = s * (d / 2 + 0.002);
        b.box(0.42, 0.055, 0.006, REFLEX, [0.05, -0.06, z]).box(0.42, 0.018, 0.009, COLORS.steel, [0.05, -0.06, z]);
        b.tube([[-0.1, 0.09, z], [-0.08, -0.02, z + s * 0.02], [-0.02, -0.08, z + s * 0.025], [0.1, -0.08, z + s * 0.025], [0.15, -0.02, z + s * 0.02], [0.16, 0.09, z]], 0.011, DARK);
        b.box(0.14, 0.05, 0.02, DARK, [-0.21, -0.12, s * (d / 2 - 0.004)]).cyl(0.042, 0.026, COLORS.black, [-0.24, -0.135, s * (d / 2 + 0.008)], undefined, { seg: 20 }).cyl(0.026, 0.03, COLORS.steel, [-0.24, -0.135, s * (d / 2 + 0.008)], undefined, { seg: 14 });
      }
      for (const x of [-0.17, 0.12]) b.tube([[x - 0.06, 0.14, 0], [x - 0.04, 0.175, 0], [x + 0.04, 0.175, 0], [x + 0.06, 0.14, 0]], 0.014, DARK);
      // Vorderes Ende mit weißen Pfeilen und Griff
      for (const y of [0.04, -0.05]) plate(b, [[0, -0.035], [0, 0.035], [-0.045, 0]], 0.004, COLORS.white, [l / 2 + 0.002, y, 0.03], [0, 90, 0]);
      b.tube([[l / 2, -0.09, -0.06], [l / 2 + 0.022, -0.08, -0.06], [l / 2 + 0.022, 0.08, -0.06], [l / 2, 0.09, -0.06]], 0.011, COLORS.grey);
      if (preview) b.model('lifting-bag-content', [0, 0, 0]);
    },

    // Inhalt des Hebekissen-Sets, ausgelegt um die Rolltasche
    'lifting-bag-content'(b) {
      liftingBag(b, 0.38, '14 t', [0.6, 0.1, -0.12]);
      liftingBag(b, 0.38, '14 t', [0.68, 0.04, 0.02]);
      liftingBag(b, 0.27, '5,7 t', [-0.16, -0.33, 0.14]);
      controller(b, [0.1, -0.34, 0.16]);
      regulator(b, [0.31, -0.36, 0.16]);
      // Verbindungsschlauch schwarz, Füllschläuche gelb und rot
      [[0.5, COLORS.black, 0.085, 3], [0.71, COLORS.yellow, 0.095, 4], [0.93, COLORS.red, 0.095, 6]].forEach(([x, color, r, turns]) => {
        b.tube(coil(r, r, turns, 0.02 * turns, 0.004).map(([u, v, w]) => [x + u, -0.36 + v, 0.16 + w]), 0.0105, color);
        for (const q of [-1, 1]) b.cyl(0.013, 0.045, BRASS, [x + r, -0.36 + q * 0.024, 0.16 + q * 0.01 * turns], [90, 0, 0], { seg: 12 });
      });
    },

    // Orange Blechkiste des Greifzugs, hochkant
    'winch-case'(b, preview = false) {
      if (preview) b.model('winch-content', [0, 0, 0]);
      b.box(0.19, 0.33, 0.38, WINCH, [0, 0, 0]).box(0.196, 0.02, 0.386, 0xd97712, [0, 0.12, 0]);
      b.tube([[-0.05, 0.05, 0.19], [-0.05, 0.03, 0.21], [0.05, 0.03, 0.21], [0.05, 0.05, 0.19]], 0.008, WINCH);
      b.box(0.11, 0.06, 0.004, 0xd97712, [0, 0.05, 0.192]).box(0.06, 0.025, 0.004, COLORS.white, [0, 0.085, 0.193]);
      for (const s of [-1, 1]) b.box(0.025, 0.025, 0.392, DARK, [s * 0.085, -0.155, 0]);
    },

    // Inhalt der Greifzug-Kiste: Greifzug, Hebelstange, Seil auf der Spindel, Seile mit Augen und Werkzeugkiste
    'winch-content'(b) {
      // Greifzug aus Aluminium mit Hebeln und gelbem Schild
      place(b, (part) => {
        plate(part, [[-0.18, -0.045], [-0.09, -0.055], [0.18, -0.055], [0.18, 0.035], [0.14, 0.05], [0.07, 0.05], [0.055, 0.07], [-0.03, 0.07], [-0.05, 0.03], [-0.18, 0.03]], 0.07, COLORS.steel, [0, 0, 0]);
        part.box(0.05, 0.05, 0.004, COLORS.yellow, [-0.105, -0.008, 0.038]).box(0.05, 0.012, 0.005, COLORS.black, [-0.105, 0.01, 0.038]).cyl(0.012, 0.016, COLORS.black, [-0.16, -0.008, 0.038], undefined, { seg: 14 });
        part.box(0.016, 0.11, 0.02, COLORS.steel, [-0.085, 0.08, 0]).cyl(0.012, 0.08, COLORS.steel, [0.05, 0.1, 0], [90, 0, -30], { seg: 14 }).box(0.03, 0.045, 0.02, COLORS.yellow, [0.105, 0.07, 0], [0, 0, 15]);
        for (const [x, y] of [[-0.06, -0.042], [0.08, -0.042], [0.165, -0.04], [0.165, 0.02], [0.02, 0.055]]) part.cyl(0.006, 0.012, DARK, [x, y, 0.036], undefined, { seg: 8 });
      }, [0.36, 0.05, 0.15]);
      b.cyl(0.013, 0.46, COLORS.steel, [0.4, -0.1, 0.15], [0, 90, 0], { seg: 16 });
      for (const x of [0.17, 0.63]) b.cyl(0.017, 0.045, DARK, [x, -0.1, 0.15], [0, 90, 0], { seg: 16 });
      // Stahlseil auf der orangen Spindel mit Lasthaken
      place(b, (part) => {
        part.ring(0.075, 0.016, WINCH, [0, 0, 0]);
        for (let i = 0; i < 4; i++) part.ring(0.094 + i * 0.012, 0.009, i % 2 ? COLORS.grey : COLORS.steel, [0, 0, (i % 2 - 0.5) * 0.012]);
        for (const a of [40, 160, 280]) part.box(0.012, 0.075, 0.034, COLORS.steel, [Math.sin(a * DEG) * 0.11, Math.cos(a * DEG) * 0.11, 0], [0, 0, -a]);
        part.tube([[0.1, -0.09, 0.02], [0.14, -0.1, 0.02], [0.17, -0.085, 0.02]], 0.008, COLORS.steel);
        part.tube([[0.17, -0.085, 0.02], [0.2, -0.06, 0.02], [0.225, -0.08, 0.02], [0.22, -0.112, 0.02], [0.19, -0.12, 0.02]], 0.01, WINCH);
      }, [-0.02, -0.33, 0.15]);
      // Orange Werkzeugkiste, offen, mit Tuch, Hammer und Ölflasche
      place(b, (part) => {
        part.box(0.22, 0.09, 0.012, WINCH, [0, 0.09, -0.05]).box(0.22, 0.012, 0.1, WINCH, [0, -0.06, 0]).box(0.22, 0.1, 0.01, 0xd97712, [0, -0.01, -0.05]).box(0.22, 0.03, 0.01, WINCH, [0, -0.045, 0.05]);
        for (const s of [-1, 1]) part.box(0.01, 0.1, 0.1, WINCH, [s * 0.11, -0.01, 0]).box(0.05, 0.012, 0.01, 0xd97712, [0.03, 0.09 + s * 0.02, -0.042]);
        cloth(part, [0.19, 0.03, 0.05], COLORS.white, [0, 0.022, -0.025]);
        part.cyl(0.022, 0.12, COLORS.foil, [0.03, -0.022, 0.018], [0, 90, 0], { seg: 18 }).cyl(0.008, 0.03, COLORS.white, [-0.045, -0.022, 0.018], [0, 90, 0], { seg: 10 });
        part.cyl(0.007, 0.15, WOOD, [-0.005, 0.012, 0.02], [0, 90, 0], { seg: 10 }).box(0.022, 0.06, 0.022, DARK, [-0.085, 0.004, 0.02]);
      }, [0.42, -0.34, 0.15]);
      // Zwei Stahlseile, an jedem Ende eine Öse mit Hülse
      for (const [x, z] of [[0.7, 0.13], [0.735, 0.17]]) {
        b.tube([[x, -0.24, z], [x - 0.005, 0.02, z], [x + 0.03, 0.13, z], [x + 0.1, 0.17, z], [x + 0.17, 0.13, z], [x + 0.205, 0.02, z], [x + 0.2, -0.24, z]], 0.008, COLORS.steel);
        for (const end of [x, x + 0.2]) rod(b, 0.012, -0.24, -0.2, COLORS.white, end, z).tube([[end, -0.24, z], [end - 0.03, -0.3, z], [end - 0.026, -0.35, z], [end, -0.37, z], [end + 0.026, -0.35, z], [end + 0.03, -0.3, z], [end, -0.24, z]], 0.008, COLORS.steel);
      }
    },

    // THL-Kiste: gelochte Aluminiumkiste mit schwarzem Griffbrett und rotem Tuch
    'thl-box'(b, preview = false) {
      if (preview) b.model('thl-content', [0, 0, 0]);
      const [w, h, d] = [0.36, 0.18, 0.44];
      b.box(w, 0.012, d, COLORS.steel, [0, -h / 2, 0]).box(w - 0.03, 0.05, d - 0.03, COLORS.red, [0, h / 2 - 0.035, 0]);
      for (const s of [-1, 1]) b.box(0.01, h, d, COLORS.steel, [s * w / 2, 0, 0]).box(w, h, 0.01, COLORS.steel, [0, 0, s * d / 2]).box(w + 0.02, 0.014, 0.018, COLORS.alu, [0, h / 2, s * d / 2]).box(0.018, 0.014, d, COLORS.alu, [s * w / 2, h / 2, 0]);
      for (const y of [-0.07, 0.065]) for (let i = 0; i < 11; i++) b.cyl(0.006, 0.002, DARK, [-0.15 + i * 0.03, y, d / 2 + 0.006], undefined, { seg: 8 });
      b.box(0.25, 0.085, 0.008, COLORS.black, [0, -0.005, d / 2 + 0.008]);
      b.tube([[-0.06, 0.03, d / 2 + 0.01], [-0.05, 0.03, d / 2 + 0.035], [0.05, 0.03, d / 2 + 0.035], [0.06, 0.03, d / 2 + 0.01]], 0.01, COLORS.black);
      b.box(0.035, 0.004, d - 0.02, COLORS.black, [0, h / 2 + 0.004, 0]);
    },

    // Inhalt der THL-Kiste, ausgelegt neben und unter der Kiste
    'thl-content'(b) {
      // Schutzdeckenset: rote Tasche mit Griff, davor die zusammengelegten Decken
      place(b, (set) => {
        set.box(0.46, 0.34, 0.02, COLORS.red, [0, 0.03, -0.03]).tube([[-0.06, 0.2, -0.03], [-0.045, 0.225, -0.03], [0.045, 0.225, -0.03], [0.06, 0.2, -0.03]], 0.01, COLORS.black);
        place(set, (part) => cover(part, 0.24, 0.1), [-0.09, -0.06, 0.02], [0, 0, 5]);
        place(set, (part) => cover(part, 0.2, 0.09), [0.13, -0.07, 0.0], [0, 0, -4]);
        place(set, (part) => cover(part, 0.2, 0.09), [-0.07, -0.15, 0.045]);
        place(set, (part) => cover(part, 0.2, 0.09), [0.11, -0.15, 0.03], [0, 0, 6]);
      }, [0.5, 0.05, 0.1]);
      place(b, glassSaw, [0.06, -0.3, 0.2]);
      [0.45, 0.3, 0.2].forEach((h, i) => place(b, (part) => pryBar(part, h), [0.8 + i * 0.075, 0.22 - h / 2, 0.15]));
      place(b, trimLever, [0.33, -0.32, 0.2]);
      place(b, sideCutter, [0.42, -0.29, 0.2]);
      place(b, stepDrill, [0.52, -0.3, 0.2]);
      // Automatischer Glaskörner und Maßband
      place(b, (part) => {
        rod(part, 0.008, -0.05, 0.03, COLORS.steel);
        rod(part, 0.0095, 0.03, 0.055, COLORS.steel);
        rod(part, 0.003, -0.07, -0.05, COLORS.steel, 0, 0, 8);
      }, [0.6, -0.3, 0.2]);
      b.box(0.066, 0.062, 0.034, COLORS.yellow, [0.68, -0.3, 0.2]).cyl(0.022, 0.036, COLORS.black, [0.68, -0.3, 0.2], undefined, { seg: 20 }).box(0.022, 0.003, 0.018, COLORS.steel, [0.722, -0.329, 0.2]);
      // Klebeband auf dem Abroller, Schutzbrillen, Reinigungstuch
      b.ring(0.038, 0.013, 0xc9a877, [0.8, -0.3, 0.2]).cyl(0.026, 0.03, COLORS.red, [0.8, -0.3, 0.2], undefined, { seg: 20 }).box(0.022, 0.1, 0.02, COLORS.red, [0.835, -0.34, 0.2], [0, 0, 28]);
      place(b, rescueKnife, [0.255, -0.48, 0.2]);
      place(b, goggles, [0.42, -0.52, 0.2], [0, -14, 0]);
      place(b, goggles, [0.6, -0.52, 0.2], [0, -14, 0]);
      cloth(b, [0.17, 0.03, 0.13], 0x7fb2dd, [0.79, -0.52, 0.2], { r: [50, 0, 0] });
      for (const x of [-0.1, 0.1]) place(b, clusterHook, [x, -0.5, 0.2]);
      place(b, ropeRatchet, [0.95, -0.36, 0.2]);
    },

    // Splitterschutz-Set: rote Tasche mit Griff und Klettverschluss; im Vorschaubild daneben die beiden durchsichtigen Schilde
    'splinter-set'(b, preview = false) {
      const bag = b.empty();
      bag.box(0.5, 0.4, 0.03, COLORS.red, [0, 0, 0]).box(0.48, 0.42, 0.022, COLORS.red, [0, 0, 0]).line([-0.24, 0.18, 0.016], [0.24, 0.18, 0.016], COLORS.darkRed).line([-0.24, -0.18, 0.016], [0.24, -0.18, 0.016], COLORS.darkRed);
      for (const y of [-0.14, 0, 0.14]) bag.box(0.03, 0.06, 0.006, COLORS.black, [0.225, y, 0.016]);
      bag.tube([[-0.07, 0.2, 0], [-0.065, 0.24, 0], [-0.04, 0.255, 0], [0.04, 0.255, 0], [0.065, 0.24, 0], [0.07, 0.2, 0]], 0.011, COLORS.black);
      b.merge(bag, [0, 0, 0], [0, 90, 0]);
      if (preview) b.model('splinter-content', [0, 0, 0]);
    },

    // Inhalt des Splitterschutz-Sets: rechteckiger und dreieckiger Schild neben der Tasche
    'splinter-content'(set) {
      const b = set.empty();
      const grip = (x, y, z, turn) => {
        const part = b.empty();
        part.box(0.15, 0.03, 0.008, COLORS.black, [0, 0, 0]).tube([[-0.06, 0, 0.004], [-0.04, 0, 0.028], [0.04, 0, 0.028], [0.06, 0, 0.004]], 0.011, DARK);
        b.merge(part, [x, y, z], [0, 0, turn]);
      };
      plate(b, [[0.02, -0.06], [0.04, -0.08], [0.6, -0.08], [0.62, -0.06], [0.62, 0.31], [0.6, 0.33], [0.04, 0.33], [0.02, 0.31]], 0.008, SHIELD, [0, 0, -0.02]);
      grip(0.32, 0.27, -0.016, 0);
      grip(0.08, 0.14, -0.016, 90);
      grip(0.56, 0.14, -0.016, 90);
      plate(b, [[-0.17, -0.42], [0.42, -0.34], [0.43, -0.31], [0.23, -0.11], [0.19, -0.09], [0.14, -0.1], [-0.18, -0.38]], 0.008, SHIELD, [0, 0, 0.04]);
      grip(0.03, -0.25, 0.044, 40);
      grip(0.26, -0.21, 0.044, -52);
      set.merge(b, [0.06, -0.12, -0.32], [0, 90, 0]);
    },

    // Koffer des Akkuschraubers, rund gewölbt
    'drill-case'(b) {
      redCase(b);
      b.cyl(0.035, 0.003, COLORS.black, [0, 0.07, 0.171], undefined, { seg: 18 });
    },

    // Koffer des Winkelschleifers mit gezeichneter Trennscheibe
    'grinder-case'(b) {
      redCase(b);
      b.cyl(0.036, 0.003, COLORS.white, [0, 0.07, 0.171], undefined, { seg: 20 }).cyl(0.011, 0.005, COLORS.black, [0, 0.07, 0.172], undefined, { seg: 14 });
    },

    // Spineboard: gelbes Tragebrett mit Grifflöchern, liegt entlang x
    'spineboard'(b) {
      const [l, h] = [0.58, 0.19];
      const holes = [];
      for (let i = 0; i < 6; i++) for (const s of [-1, 1]) holes.push([-0.45 + i * 0.18, s * 0.145, 0.055, 0.019]);
      for (const x of [-0.3, 0.1]) for (const s of [-1, 1]) holes.push([x, s * 0.05, 0.03, 0.014]);
      plate(b, [[-l, -0.1], [-l + 0.07, -h], [l - 0.05, -h], [l, -h + 0.06], [l, h - 0.06], [l - 0.05, h], [-l + 0.07, h], [-l, 0.1]], 0.04, COLORS.yellow, undefined, undefined, holes);
    },

    // Kopffixierung in schwarzer Tasche mit Gurt
    'head-immobilizer'(b) {
      pouch(b, 0.29, 0.36, 0.12);
      b.box(0.045, 0.37, 0.142, COLORS.black, [0.05, 0, 0], [0, 0, 24]).box(0.1, 0.05, 0.004, COLORS.foil, [-0.07, 0.09, 0.069]);
      b.tube([[0.1, -0.16, 0.05], [0.11, -0.24, 0.05], [0.1, -0.3, 0.045]], 0.011, COLORS.black);
      b.line([-0.13, -0.09, 0.068], [0.12, -0.09, 0.068], COLORS.grey);
    },

    // Gurtsystem für das Spineboard: schwarzer Längsgurt mit farbigen Quergurten
    'spider-straps'(b) {
      b.box(0.05, 0.46, 0.02, COLORS.black, [0, 0, 0]);
      [[0.17, COLORS.red], [0.06, COLORS.yellow], [-0.05, GREEN], [-0.17, COLORS.black]].forEach(([y, color]) => {
        b.box(0.32, 0.035, 0.014, color, [0, y, 0.012]);
        for (const s of [-1, 1]) b.box(0.05, 0.045, 0.02, COLORS.black, [s * 0.14, y, 0.016]);
      });
      for (const s of [-1, 1]) b.box(0.035, 0.18, 0.012, COLORS.black, [s * 0.06, 0.24, 0.004], [0, 0, s * -36]);
    },

    // Stab-Pack: gestapelte Unterbauklötze und Keile aus Holz
    'stab-pack'(b) {
      for (const [x, z, rows] of [[-0.115, 0.05, 5], [0.115, -0.03, 4]]) {
        for (let i = 0; i < rows; i++) {
          b.box(0.2, 0.042, 0.25, BLOCK, [x, -0.14 + i * 0.044, z]);
          b.line([x - 0.09, -0.14 + i * 0.044, z + 0.126], [x + 0.08, -0.136 + i * 0.044, z + 0.126], 0x6f5638);
        }
        const y = -0.14 + rows * 0.044;
        for (const s of [-1, 1]) {
          plate(b, [[-0.1, -0.022], [0.1, -0.022], [0.1, 0.05], [-0.1, 0.012]], 0.11, BLOCK, [x, y, z + s * 0.06], [0, s > 0 ? 0 : 180, 0]);
          b.tube([[x - 0.035, y + 0.035, z + s * 0.06], [x - 0.035, y + 0.065, z + s * 0.06], [x + 0.035, y + 0.065, z + s * 0.06], [x + 0.035, y + 0.035, z + s * 0.06]], 0.004, COLORS.steel);
        }
      }
    },

    // Aggregat des Rettungssatzes: graues Gestell mit zwei blauen Schlauchhaspeln und Elektropumpe
    'hydraulic-unit'(b) {
      b.box(0.64, 0.02, 0.4, COLORS.grey, [0, -0.21, 0]);
      for (const x of [-0.3, 0, 0.3]) for (const z of [-0.18, 0.18]) rod(b, 0.012, -0.2, 0.2, COLORS.grey, x, z, 12);
      for (const z of [-0.18, 0.18]) b.box(0.66, 0.035, 0.03, COLORS.grey, [0, 0.205, z]);
      for (const x of [-0.31, 0.31]) b.box(0.03, 0.035, 0.38, COLORS.grey, [x, 0.205, 0]);
      // Haspeln links, dazwischen heller Schlauch
      windings(b, 0.13, 0.22, COLORS.foil, 0.016, -0.15);
      for (const z of [-0.12, 0.12]) {
        b.cyl(0.165, 0.014, NAVY, [-0.15, 0, z], undefined, { seg: 34 }).cyl(0.05, 0.02, COLORS.black, [-0.15, 0, z], undefined, { seg: 20 });
        for (let i = 0; i < 18; i++) {
          const a = i / 18 * Math.PI * 2;
          b.line([-0.15 + Math.cos(a) * 0.07, Math.sin(a) * 0.07, z + 0.008], [-0.15 + Math.cos(a) * 0.155, Math.sin(a) * 0.155, z + 0.008], 0x5a78c8);
        }
      }
      b.tube([[-0.29, 0.08, 0.1], [-0.33, 0.13, 0.13], [-0.32, 0.22, 0.13], [-0.27, 0.27, 0.12]], 0.013, NAVY);
      // Pumpe rechts: Ölwanne, Motor mit Rippen, Ventilblock
      b.box(0.25, 0.1, 0.28, COLORS.grey, [0.16, -0.14, 0]).cyl(0.09, 0.03, COLORS.steel, [0.16, -0.08, 0], [90, 0, 0], { seg: 24 }).cyl(0.075, 0.2, COLORS.grey, [0.16, 0.03, 0], [90, 0, 0], { seg: 24 });
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2;
        b.box(0.012, 0.17, 0.02, COLORS.grey, [0.16 + Math.cos(a) * 0.078, 0.03, Math.sin(a) * 0.078], [0, -a / DEG + 90, 0]);
      }
      b.box(0.05, 0.17, 0.06, COLORS.steel, [0.26, -0.01, 0.13]);
      for (const y of [-0.06, -0.01, 0.04]) b.tube([[0.24, y, 0.14], [0.17, y + 0.01, 0.15], [0.09, y, 0.14], [0.04, y - 0.01, 0.12]], 0.008, COLORS.foil);
      b.box(0.07, 0.3, 0.012, COLORS.grey, [0.02, 0, 0.17]);
    },

    // Spreizer: blauer Körper, helle Arme nach rechts, Griff links
    'rescue-spreader'(b) {
      b.cyl(0.055, 0.2, COLORS.steel, [-0.08, 0, 0], [0, 90, 0], { seg: 26 }).cyl(0.032, 0.12, NAVY, [-0.24, 0, 0], [0, 90, 0], { seg: 18 }).cyl(0.045, 0.025, COLORS.steel, [-0.18, 0, 0], [0, 90, 0], { seg: 18 });
      b.cyl(0.055, 0.12, NAVY, [0.08, 0, 0], [0, 90, 0], { seg: 4, front: 0.09 });
      for (const s of [-1, 1]) {
        plate(b, [[0.1, 0.01], [0.13, 0.07], [0.2, 0.09], [0.29, 0.065], [0.34, 0.012], [0.31, 0.005], [0.25, 0.03], [0.17, 0.035]].map(([x, y]) => [x, y * s]), 0.035, COLORS.steel);
      }
      b.tube([[0.03, 0.04, -0.055], [0.03, 0.12, -0.06], [0.03, 0.13, 0], [0.03, 0.12, 0.06], [0.03, 0.04, 0.055]], 0.011, COLORS.steel);
      b.box(0.012, 0.115, 0.115, COLORS.black, [-0.06, 0, 0]);
    },

    // Schere: schwarzer Körper, roter Bügel, gebogene Messer
    'rescue-cutter'(b) {
      b.cyl(0.055, 0.17, COLORS.steel, [-0.12, 0, 0], [0, 90, 0], { seg: 26 }).cyl(0.04, 0.05, COLORS.red, [-0.23, 0, 0], [0, 90, 0], { seg: 10 }).cyl(0.024, 0.1, COLORS.black, [-0.3, 0, 0], [0, 90, 0], { seg: 14 });
      b.box(0.17, 0.11, 0.1, COLORS.black, [0.05, 0, 0]);
      for (const s of [-1, 1]) plate(b, [[0.1, 0], [0.12, 0.055], [0.2, 0.075], [0.29, 0.05], [0.34, 0.015], [0.27, 0.02], [0.2, 0.025], [0.15, 0]].map(([x, y]) => [x, y * s]), 0.022, COLORS.steel, [0, 0, s * 0.012]);
      b.cyl(0.024, 0.07, COLORS.steel, [0.13, 0, 0], undefined, { seg: 16 });
      b.tube([[-0.05, 0.03, 0.06], [-0.03, 0.1, 0.09], [0, 0.125, 0.05], [0, 0.125, -0.05], [-0.03, 0.1, -0.09], [-0.05, 0.03, -0.06]], 0.013, COLORS.red);
    }
  });
})();
