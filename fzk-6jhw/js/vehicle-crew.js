/**
 * Besatzung hinter der Frontscheibe, verstecktes Extra der Fahrzeugkunde (Issue #10): zwei winkende Feuerwehrleute.
 * Helm und Jacke sind nach einem Foto gezeichnet, die Gesichter sind frei erfunden.
 * Maße in Metern. Ursprung jeder Person ist die Mitte zwischen den Schultern, sie schaut nach +z; x zeigt von vorn gesehen nach rechts.
 * Die Bühne (js/vehicle-3d.js) dreht alles zur Front des Fahrzeugs und bewegt Kopf und Unterarm.
 */
(function() {
  const { COLORS, DEG, plate, rounded } = window.Vehicle3D.kit;
  const HELMET = 0xf1edb4; // nachleuchtendes Hellgelb
  const JACKET = 0x5d5c61;
  const WEAVE = 0x7b7a80; // helle Fäden im Stoff
  const PATCH = 0x3b3c42; // Kragen, Klett und Taschenklappen
  const NEON = 0xf5ec1c;
  const SILVER = 0xc3c8cf;
  const DARK = 0x2b323b;
  const SEAT = 0x3b444f;
  const LIP = 0xa8483f;
  const INK = 0x1b2430;
  const BLUE = 0x1f63c9;

  // Weicher Körper aus Ringen [y, halbe Breite, halbe Tiefe, z-Mitte], unten und oben geschlossen
  function soft(b, rings, color, p, r) {
    const sides = 28;
    const [positions, index] = [[], []];
    const closed = [[rings[0][0], 0.0001, 0.0001, rings[0][3]], ...rings, [rings.at(-1)[0], 0.0001, 0.0001, rings.at(-1)[3]]];
    closed.forEach(([y, w, d, z = 0], i) => {
      for (let k = 0; k < sides; k++) {
        const a = k / sides * Math.PI * 2;
        positions.push(Math.sin(a) * w, y, Math.cos(a) * d + z);
        const [q, next] = [i * sides + k, i * sides + (k + 1) % sides];
        if (i < closed.length - 1) index.push(q, next, q + sides, next, next + sides, q + sides);
      }
    });
    const geometry = new b.T.BufferGeometry();
    geometry.setAttribute('position', new b.T.Float32BufferAttribute(positions, 3));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    return b.add(geometry, color, p, r, false, true);
  }

  // Ellipsoid mit den halben Maßen x, y, z
  function ball(b, [x, y, z], color, p, r) {
    return b.add(new b.T.SphereGeometry(1, 24, 16).scale(x, y, z), color, p, r, false, true);
  }

  // Reflexstreifen gelb-silber-gelb um einen Ärmel, von y an nach oben
  function band(b, y, w, d) {
    [NEON, SILVER, NEON].forEach((color, i) => soft(b, [[y + i * 0.02, w, d], [y + i * 0.02 + 0.02, w, d]], color));
  }

  // Helm mit Kopf, Kragen bleibt am Körper; look nennt Haut, Haar und Gesicht
  function drawHead(b, { skin, hair, braid, beard }) {
    // Hals, Gesicht, Ohren
    soft(b, [[-0.02, 0.062, 0.062], [0.1, 0.06, 0.06]], skin);
    ball(b, [0.098, 0.125, 0.104], skin, [0, 0.165, 0.005]);
    // Nackenleder und Futter hinter dem Gesicht
    soft(b, [[0.07, 0.112, 0.075, -0.06], [0.16, 0.122, 0.085, -0.05], [0.26, 0.122, 0.1, -0.03]], DARK);
    for (const s of [-1, 1]) {
      ball(b, [0.018, 0.032, 0.02], skin, [s * 0.1, 0.16, 0.022]);
      b.tube([[s * 0.108, 0.24, 0.02], [s * 0.1, 0.13, 0.045], [s * 0.06, 0.052, 0.07], [0, 0.036, 0.082]], 0.006, DARK);
      // Augen mit Glanzpunkt, Brauen und rote Wangen
      ball(b, [0.0185, 0.0205, 0.006], COLORS.white, [s * 0.04, 0.187, 0.098], [-6, s * 20, 0]);
      b.add(new b.T.CircleGeometry(1, 24).scale(0.0115, 0.0155, 1), INK, [s * 0.0405, 0.186, 0.1065], [-4, s * 16, 0], false);
      b.add(new b.T.CircleGeometry(0.0045, 12), COLORS.white, [s * 0.0405 + 0.004, 0.192, 0.109], undefined, false);
      b.tube([[s * 0.018, 0.219, 0.104], [s * 0.04, 0.228, 0.101], [s * 0.062, 0.217, 0.09]], 0.0055, hair);
      ball(b, [0.018, 0.011, 0.005], 0xe98f7c, [s * 0.058, 0.142, 0.088], [0, s * 34, 0]);
    }
    ball(b, [0.016, 0.02, 0.017], skin, [0, 0.158, 0.112]);
    // Lachender Mund mit Zähnen
    const mouth = Array.from({ length: 13 }, (_, i) => [Math.cos(Math.PI + i / 12 * Math.PI) * 0.042, Math.sin(Math.PI + i / 12 * Math.PI) * 0.036]);
    plate(b, mouth, 0.012, LIP, [0, 0.12, 0.1], [12, 0, 0]);
    plate(b, [[-0.034, -0.001], [-0.03, -0.012], [0.03, -0.012], [0.034, -0.001]], 0.014, COLORS.white, [0, 0.12, 0.101], [12, 0, 0]);
    if (beard) for (const s of [-1, 1]) ball(b, [0.03, 0.0115, 0.011], hair, [s * 0.023, 0.131, 0.107], [0, s * 16, s * -14]);
    if (braid) {
      // Seitlich herausschauendes Haar und geflochtener Zopf über der Schulter
      for (const s of [-1, 1]) ball(b, [0.018, 0.05, 0.03], hair, [s * 0.098, 0.2, 0.045]);
      for (let i = 0; i < 6; i++) ball(b, [0.023 - i * 0.0015, 0.021, 0.021], hair, [braid * (0.108 + Math.sin(i * 0.6) * 0.012), 0.1 - i * 0.031, 0.04 + i * 0.017], [0, 0, i % 2 ? 24 : -24]);
      b.cyl(0.015, 0.014, COLORS.red, [braid * 0.112, -0.085, 0.142], [70, 0, 0]);
    }
    drawHelmet(b);
  }

  // Helm wie auf dem Foto: hellgelbe Schale mit Reflexband, blauem Oval vorn und heruntergezogenem Rand
  function drawHelmet(b) {
    const g = b.empty();
    const shell = [[0, 0.146, 0.172], [0.035, 0.143, 0.167], [0.07, 0.137, 0.16], [0.105, 0.123, 0.144], [0.135, 0.099, 0.117], [0.156, 0.066, 0.08], [0.167, 0.03, 0.038]];
    soft(g, shell, HELMET);
    // Rand: vorn kurz, hinten und seitlich tiefer
    soft(g, [[-0.022, 0.158, 0.188], [-0.014, 0.16, 0.19], [0.006, 0.147, 0.173]], HELMET);
    soft(g, [[0.026, 0.1452, 0.1697], [0.056, 0.1405, 0.164]], SILVER);
    ball(g, [0.013, 0.018, 0.005], BLUE, [0, 0.092, 0.152], [-22, 0, 0]);
    for (const s of [-1, 1]) g.cyl(0.02, 0.014, DARK, [s * 0.15, 0.012, 0.02], [0, 90, 0]);
    b.merge(g, [0, 0.252, -0.012], [-5, 0, 0]);
  }

  // Punkt auf der Vorderseite der Jacke
  const chest = (x, y, out = 0.004) => {
    const [w, d] = [0.215 + Math.min(0, y + 0.06) * 0.06, 0.135];
    return [x, y, Math.sqrt(Math.max(0, 1 - (x / w) ** 2)) * d + out];
  };

  // Rumpf mit Schultern, Kragen, Streifen, Karabiner und Funkgerätetasche; der Ärmel auf der Seite wave ist zum Winken gehoben
  function drawBody(b, { wave, wheel }) {
    soft(b, [[-0.55, 0.2, 0.135], [-0.3, 0.205, 0.137], [-0.1, 0.215, 0.135], [-0.04, 0.205, 0.125], [0, 0.165, 0.105], [0.03, 0.1, 0.085]], JACKET);
    // Feines Karo des Stoffs als helle Fäden
    for (let y = -0.5; y < -0.04; y += 0.024) for (let x = -0.13; x < 0.13; x += 0.026) b.line(chest(x, y), chest(x + 0.026, y), WEAVE);
    for (let x = -0.13; x < 0.135; x += 0.026) for (let y = -0.5; y < -0.08; y += 0.07) b.line(chest(x, y), chest(x, y + 0.07), WEAVE);
    // Offener Kragen
    soft(b, [[0, 0.112, 0.1, -0.004], [0.05, 0.1, 0.092, -0.012], [0.075, 0.104, 0.092, -0.02]], PATCH);
    for (const s of [-1, 1]) b.merge(b.empty().box(0.075, 0.075, 0.016, JACKET, [0, 0, 0]), [s * 0.052, 0.018, 0.108], [-24, s * 24, s * 26]);
    // Verschlussleiste, senkrechte Leuchtstreifen und Streifen am Bauch
    const strip = (x, w, y0, y1, color, out) => {
      for (let y = y0; y < y1 - 0.001; y += (y1 - y0) / 4) {
        const [, cy, z] = chest(x, y + (y1 - y0) / 8, out);
        b.add(new b.T.BoxGeometry(w, (y1 - y0) / 4 + 0.001, 0.008), color, [x, cy, z], [0, Math.asin(x / 0.215) / DEG * 0.7, 0], false);
      }
    };
    strip(0, 0.045, -0.5, -0.03, JACKET, 0.004);
    for (const s of [-1, 1]) strip(s * 0.145, 0.022, -0.4, -0.1, NEON, 0.006);
    [NEON, SILVER, NEON].forEach((color, i) => soft(b, [[-0.46 + i * 0.022, 0.209, 0.141], [-0.438 + i * 0.022, 0.209, 0.141]], color));
    // Tasche für das Funkgerät mit leerem Klettfeld, gegenüber Schlaufe mit Karabiner
    b.box(0.075, 0.15, 0.03, PATCH, [0.082, -0.2, 0.132], [0, 20, 0]).box(0.08, 0.045, 0.036, JACKET, [0.082, -0.14, 0.134], [0, 20, 0]).box(0.09, 0.02, 0.01, DARK, [0.08, -0.09, 0.13], [0, 20, 0]);
    const hook = b.empty();
    hook.tube([[-0.018, 0.04, 0], [0.018, 0.04, 0], [0.024, 0, 0], [0.02, -0.045, 0], [-0.004, -0.055, 0], [-0.022, -0.04, 0]], 0.0065, COLORS.steel, true).cyl(0.011, 0.03, 0xc98a3c, [0.023, 0.004, 0], [90, 0, 0]);
    hook.box(0.034, 0.04, 0.018, PATCH, [-0.004, 0.052, 0]);
    b.merge(hook, [-0.082, -0.17, 0.142], [0, -20, 0]);
    // Oberarm zum Winken: schräg nach außen und vorn bis zum Ellbogen
    const upper = b.empty();
    soft(upper, [[-0.26, 0.062, 0.064], [-0.12, 0.074, 0.076], [-0.02, 0.078, 0.082], [0.03, 0.05, 0.055]], JACKET);
    band(upper, -0.18, 0.0755, 0.078);
    b.merge(upper, [wave * 0.18, -0.05, 0], [-28, 0, wave * 30]);
    // Anderer Arm: am Lenkrad oder entspannt auf dem Schoß
    const rest = b.empty();
    soft(rest, [[-0.28, 0.064, 0.066], [-0.12, 0.074, 0.076], [-0.02, 0.078, 0.082], [0.03, 0.05, 0.055]], JACKET);
    band(rest, -0.18, 0.0755, 0.078);
    b.merge(rest, [wave * -0.185, -0.05, 0], [-14, 0, wave * -12]);
    const lower = b.empty();
    drawForearm(lower, wave, false);
    b.merge(lower, [wave * -0.24, -0.31, 0.07], wheel ? [72, 0, wave * -22] : [100, 0, wave * -40]);
  }

  // Unterarm mit Streifen, Klettriegel und Hand, Ursprung am Ellbogen, zeigt nach oben; open: offene Hand zum Winken, sonst Faust
  function drawForearm(b, side, open = true, skin = 0xf0b48c) {
    soft(b, [[-0.045, 0.045, 0.047], [0, 0.063, 0.065], [0.1, 0.06, 0.062], [0.2, 0.056, 0.058], [0.225, 0.054, 0.056]], JACKET);
    band(b, 0.105, 0.0625, 0.0645);
    soft(b, [[0.195, 0.058, 0.06], [0.222, 0.057, 0.059]], PATCH);
    soft(b, [[0.2, 0.034, 0.03], [0.262, 0.03, 0.024]], skin);
    if (!open) { ball(b, [0.046, 0.05, 0.042], skin, [0, 0.29, 0]); return; }
    // Handfläche nach vorn, vier Finger gespreizt, Daumen zur Körpermitte
    soft(b, [[0.245, 0.03, 0.02], [0.28, 0.045, 0.022], [0.32, 0.047, 0.021], [0.342, 0.04, 0.017]], skin);
    [[-0.036, 0.055, 15], [-0.013, 0.07, 5], [0.012, 0.072, -5], [0.035, 0.06, -15]].forEach(([x, length, lean]) => {
      const finger = b.empty();
      soft(finger, [[-0.012, 0.0115, 0.0115], [length - 0.01, 0.0112, 0.0112], [length, 0.008, 0.008], [length + 0.004, 0.003, 0.003]], skin);
      b.merge(finger, [x, 0.335, 0], [0, 0, lean]);
    });
    const thumb = b.empty();
    soft(thumb, [[-0.015, 0.014, 0.014], [0.045, 0.0125, 0.0125], [0.056, 0.007, 0.007]], skin);
    b.merge(thumb, [-side * 0.04, 0.283, 0.004], [0, 0, side * 48]);
    b.line([-side * 0.026, 0.283, 0.0235], [side * 0.01, 0.312, 0.0235], 0xc98560);
  }

  // Innenraum, den man durch die Scheibe sieht: Rückwand, Decke, Sitze und Armaturenbrett; half ist die halbe Breite, low und high begrenzen die Höhe
  function drawRoom(b, { half, low, high, seats, deep = 0.75, front = 0.42 }) {
    const [mid, tall] = [(low + high) / 2, high - low];
    const long = deep + front;
    b.box(half * 2, tall, 0.02, 0xd7dbd4, [0, mid, -deep]);
    for (const s of [-1, 1]) b.box(0.02, tall, long, COLORS.crate, [s * half, mid, (front - deep) / 2]);
    b.box(half * 2, 0.02, long, 0xb8bfc4, [0, high, (front - deep) / 2]).box(half * 2, 0.02, long, DARK, [0, low, (front - deep) / 2]);
    b.box(half * 2, 0.012, 0.012, COLORS.aluDark, [0, high - 0.12, -deep + 0.016]);
    for (const x of [-half * 0.5, 0, half * 0.5]) b.line([x, low, -deep + 0.012], [x, high - 0.12, -deep + 0.012], COLORS.aluDark);
    for (const x of seats) {
      soft(b, [[-0.75, 0.24, 0.07], [-0.1, 0.235, 0.075], [0.0, 0.2, 0.065]], SEAT, [x, 0, -0.24]);
      soft(b, [[0.06, 0.12, 0.05], [0.1, 0.14, 0.055], [0.24, 0.135, 0.055], [0.27, 0.11, 0.045]], SEAT, [x, 0, -0.26]);
    }
  }

  // Lenkrad vor der Person bei x
  function drawWheel(b, x) {
    const g = b.empty();
    g.ring(0.2, 0.015, DARK, [0, 0, 0]).cyl(0.055, 0.03, COLORS.black, [0, 0, -0.01]);
    for (const a of [0, 180, 270]) g.box(0.15, 0.03, 0.012, DARK, [Math.cos(a * DEG) * 0.12, Math.sin(a * DEG) * 0.12, -0.006], [0, 0, a]);
    b.merge(g, [x, -0.36, 0.34], [-52, 0, 0]);
  }

  // wave: Seite des winkenden Arms, immer zur Fahrzeugmitte
  const PEOPLE = [
    { side: 1, wave: -1, wheel: true, beat: 0, look: { skin: 0xf0b48c, hair: 0x6b4128, beard: true } },
    { side: -1, wave: 1, wheel: false, beat: 1.9, look: { skin: 0xf6c6a4, hair: 0xe0b04a, braid: -1 } }
  ];

  window.Vehicle3D.addCrew({
    room(b, place) {
      drawRoom(b, place);
      drawWheel(b, place.seats[0]);
    },
    people: PEOPLE.map(({ side, wave, wheel, beat, look }) => ({
      side,
      wave,
      beat,
      elbow: [wave * 0.18 + wave * 0.115, -0.05 - 0.2, 0.108],
      body: (b) => drawBody(b, { wave, wheel }),
      head: (b) => drawHead(b, look),
      arm: (b) => drawForearm(b, wave, true, look.skin)
    }))
  });
})();
