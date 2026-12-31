/**
 * 3D-Ansicht der Fahrzeugkunde (Issue #10): zeichnet einen Rollcontainer aus data/vehicle-*.js
 * oder ein ganzes Fahrzeug aus data/fahrzeug-*.js im Zeichenstil, lässt ihn drehen und zoomen und fährt die Geräte aus den Fächern.
 * Gemeinsamer Teil für alle Rollcontainer; die Geräte stehen in js/vehicle-models-*.js,
 * die Fahrzeuge in js/vehicle-body-*.js.
 * Three.js (js/lib/) wird erst beim ersten Öffnen geladen, damit der App-Start nicht langsamer wird.
 */
(function() {
  const THREE_URL = 'js/lib/three-0.159.0.min.js';
  const INK = 0x1b2430;
  const DEG = Math.PI / 180;
  // Blickrichtung je Seite: Drehung um die Hochachse, sodass +z des Modells aus dieser Seite zeigt
  const FACE_YAW = { A: 0, B: Math.PI, C: -Math.PI / 2, D: Math.PI / 2 };
  const COLORS = {
    alu: 0xe3eaf0, aluDark: 0x8795a3, panel: 0x4a5b70, sheen: 0x66788f, floor: 0x5d6a78, red: 0xe8392c, darkRed: 0xb3261e,
    black: 0x343c46, grey: 0x8f9ca9, steel: 0xcdd6de, yellow: 0xffd021, orange: 0xff7f2a, white: 0xffffff,
    ochre: 0xe0b03c, crate: 0x9aa5af, foil: 0xeef4f8, tire: 0x8c98a4, arrow: 0x5cb8ff
  };

  const SHARP = Math.min(window.devicePixelRatio || 1, 3); // Bildpunkte je CSS-Pixel im Stillstand
  const COARSE = Math.min(SHARP, 1.5); // so grob darf es in Bewegung höchstens werden, darunter wirkt das Bild verwaschen
  let motionRatio = Math.min(SHARP, 2); // in Bewegung; sinkt, wenn das Gerät nicht flüssig zeichnet

  const LAY_GAP = 0.07; // Abstand in Metern zwischen Geräten, die bei „Alles heraus“ nebeneinander liegen
  const PART_SHARE = 0.3; // so groß ist jedes Zubehörteil im Vergleich zu seinem Gerät mindestens
  const MAX_PART_SCALE = 2.4; // stärker wird ein Teil dafür nicht vergrößert

  const CREW_SECONDS = 1.5; // so lange winkt die Besatzung hinter der klaren Frontscheibe
  const CREW_WIPE = 0.45; // Sekunden, bis die Scheibe frei gewischt ist

  let threePromise = null;

  // Lädt Three.js genau einmal; nach einem Fehler ist ein neuer Versuch möglich
  function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (!threePromise) {
      threePromise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = THREE_URL;
        script.onload = () => (window.THREE ? resolve(window.THREE) : reject(new Error('Three.js fehlt')));
        script.onerror = () => { threePromise = null; script.remove(); reject(new Error('Three.js nicht geladen')); };
        document.head.appendChild(script);
      });
    }
    return threePromise;
  }

  // Gemeinsame Materialien des Comic-Stils: harte Schattenstufen mit Schraffur, Glanzlichter und Tuschestriche.
  // Die Farben werden ohne Umrechnung ausgegeben, damit sie so kräftig wirken wie im Farbton angegeben.
  function createStyle(T) {
    const screen = { value: new T.Vector2(1, 1) }; // Bildgröße in Bildpunkten, für gleich breite Striche
    const pixel = { value: 1 }; // Bildpunkte je CSS-Pixel
    const sun = { value: new T.Vector3(-0.55, 0.72, 0.62) }; // Richtung zum Licht, von der Kamera aus gesehen
    return {
      screen,
      pixel,
      sun,
      toon: () => new T.ShaderMaterial({
        uniforms: { opacity: { value: 1 }, marked: { value: 0 }, sun },
        vertexColors: true,
        vertexShader: `
          varying vec3 vColor; varying vec3 vNormal; varying vec3 vPos; varying vec3 vView;
          void main() {
            vColor = color;
            vPos = position;
            vNormal = normalMatrix * normal;
            vec4 p = modelViewMatrix * vec4(position, 1.0);
            vView = -p.xyz;
            gl_Position = projectionMatrix * p;
          }`,
        fragmentShader: `
          uniform float opacity; uniform float marked; uniform vec3 sun;
          varying vec3 vColor; varying vec3 vNormal; varying vec3 vPos; varying vec3 vView;
          // Wolken aus drei Wellen; echtes Rauschen wäre auf Handys zu langsam
          float cloud(vec3 p) { return 0.5 + 0.5 * sin(p.x + 1.7 * sin(p.y)) * sin(p.y + 1.7 * sin(p.z)) * sin(p.z + 1.7 * sin(p.x)); }
          void main() {
            vec3 n = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
            vec3 light = normalize(sun);
            float d = dot(n, light);
            float lit = smoothstep(0.52, 0.60, d);
            float dark = 1.0 - smoothstep(0.16, 0.26, d);
            // Aquarell: leicht wolkiger Farbauftrag
            vec3 c = vColor * (0.95 + 0.10 * cloud(vPos * 14.0));
            vec3 shade = c * vec3(0.60, 0.64, 0.76);
            c = mix(c * 0.92, min(c * 1.06 + 0.05, 1.0), lit);
            c = mix(c, shade, dark);
            // Schraffur im Schatten
            float s = (vPos.x + vPos.y - vPos.z) * 48.0;
            float stripe = 1.0 - smoothstep(0.10, 0.10 + fwidth(s) * 1.2, abs(fract(s) - 0.5));
            c = mix(c, shade * 0.62, stripe * dark * 0.55 * (1.0 - smoothstep(0.35, 0.8, fwidth(s))));
            // Glanzlicht nur auf gewölbten Flächen
            float curved = smoothstep(0.002, 0.006, length(fwidth(vNormal)));
            float glint = smoothstep(0.935, 0.95, dot(n, normalize(light + normalize(vView))));
            c = mix(c, vec3(1.0), glint * curved * 0.75);
            c = mix(c, vec3(1.0, 0.76, 0.10), marked * 0.12);
            gl_FragColor = vec4(c, opacity);
          }`
      }),
      // Außenumriss: Rückseiten, die mit dem Abstand zur Kamera leicht aufgeblasen werden, mit wechselnder Strichstärke.
      // Bei steady = 1 bleibt der Strich gleich stark, sonst wirken große Rundungen eckig.
      hull: new T.ShaderMaterial({
        side: T.BackSide,
        uniforms: { ink: { value: inkColor(T, INK) } },
        vertexShader: `attribute float steady; void main() {
          vec4 p = modelViewMatrix * vec4(position, 1.0);
          float pen = 0.0030 + 0.0010 * (1.0 - steady) * sin(position.x * 23.0 + position.y * 31.0 + position.z * 19.0);
          p.xyz += normalize(normalMatrix * normal) * pen * -p.z;
          gl_Position = projectionMatrix * p;
        }`,
        fragmentShader: 'uniform vec3 ink; void main() { gl_FragColor = vec4(ink, 1.0); }'
      }),
      // Gelber Schein um ein ausgewähltes Gerät, liegt hinter dem Gerät
      halo: new T.ShaderMaterial({
        side: T.BackSide,
        vertexShader: `void main() {
          vec4 p = modelViewMatrix * vec4(position, 1.0);
          p.xyz += normalize(normalMatrix * normal) * 0.0095 * -p.z;
          p.xyz *= 1.01;
          gl_Position = projectionMatrix * p;
        }`,
        fragmentShader: 'void main() { gl_FragColor = vec4(1.0, 0.76, 0.03, 1.0); }'
      }),
      // Tuschestriche: WebGL-Linien sind nur einen Bildpunkt breit, deshalb wird jeder Strich als schmales Viereck gezeichnet
      lines: () => new T.ShaderMaterial({
        side: T.DoubleSide,
        transparent: true,
        uniforms: { opacity: { value: 1 }, screen, pixel },
        vertexShader: `
          uniform vec2 screen; uniform float pixel;
          attribute vec3 from; attribute vec3 to; attribute vec3 ink;
          varying vec3 vColor;
          void main() {
            vColor = ink;
            // position.x: Ende des Strichs, position.y: Seite. Ein Tausendstel näher an der Kamera, damit der Strich vor seiner eigenen Fläche liegt
            vec3 here = mix(from, to, position.x), there = mix(to, from, position.x);
            vec4 a = projectionMatrix * vec4((modelViewMatrix * vec4(here, 1.0)).xyz * 0.999, 1.0);
            vec4 b = projectionMatrix * vec4((modelViewMatrix * vec4(there, 1.0)).xyz * 0.999, 1.0);
            float weight = ink.r < 0.11 ? 0.85 : 0.6; // Tusche ist kräftiger als farbige Hilfslinien
            vec2 dir = (b.xy / b.w - a.xy / a.w) * screen;
            dir = length(dir) > 0.0001 ? normalize(dir) : vec2(1.0, 0.0);
            float press = 0.85 + 0.35 * sin(here.x * 41.0 + here.y * 37.0 + here.z * 29.0);
            vec2 shift = vec2(-dir.y, dir.x) * position.y * weight * press - dir * 0.6;
            a.xy += shift * pixel * 2.0 / screen * a.w;
            gl_Position = a;
          }`,
        fragmentShader: 'uniform float opacity; varying vec3 vColor; void main() { gl_FragColor = vec4(vColor, opacity); }'
      })
    };
  }

  // Drehung um die Hochachse und danach nach oben oder unten, im Bogenmaß
  function turned(T, y, x) {
    return new T.Quaternion().setFromEuler(new T.Euler(x, y, 0, 'YXZ'));
  }

  // Farbe mit den Werten, die auch am Bildschirm ankommen sollen
  function inkColor(T, hex) {
    return new T.Color().setHex(hex, T.LinearSRGBColorSpace);
  }

  // Verschiebung p und Drehung r (Grad) als Matrix
  function placed(T, p, r, scale = [1, 1, 1]) {
    return new T.Matrix4().compose(new T.Vector3(...p),
      new T.Quaternion().setFromEuler(new T.Euler(...r.map((v) => v * DEG))), new T.Vector3(...scale));
  }

  // Hängt Punkte oder Richtungen (w = 0) mit der Matrix umgerechnet an target an; ausgeschrieben, weil das beim Laden am meisten Zeit kostet
  function append(target, list, { elements: e }, w = 1) {
    for (let i = 0; i < list.length; i += 3) {
      const x = list[i], y = list[i + 1], z = list[i + 2];
      const a = e[0] * x + e[4] * y + e[8] * z + e[12] * w;
      const b = e[1] * x + e[5] * y + e[9] * z + e[13] * w;
      const c = e[2] * x + e[6] * y + e[10] * z + e[14] * w;
      const size = w ? 1 : Math.sqrt(a * a + b * b + c * c) || 1;
      target.push(a / size, b / size, c / size);
    }
  }

  const SHAPES = new Map(); // Maße -> Grundkörper: Gleiche Körper werden nur einmal berechnet
  const DRAWN = new Map(); // Gerät -> fertig gezeichneter Baukasten

  // Punkte, Richtungen, Dreiecke und Kanten einer Form
  function shapeOf(T, geometry, edges = true) {
    const { position, normal } = geometry.attributes;
    return {
      pos: position.array, nor: normal.array, idx: geometry.index?.array || position.array.map((_, i) => i).subarray(0, position.count),
      edges: edges ? new T.EdgesGeometry(geometry, 40).attributes.position.array : []
    };
  }

  // Sammelt Grundkörper und verschmilzt sie zu wenigen Netzen, damit auch schwächere Handys flüssig zeichnen
  class ModelBuilder {
    constructor(T, style) {
      Object.assign(this, { T, style, pos: [], nor: [], idx: [], col: [], steady: [], linePos: [], lineCol: [], decals: [] });
    }

    // Fügt eine Form an Position p mit Drehung r (Grad) hinzu; steady zeichnet den Umriss gleichmäßig stark
    add(geometry, color, p, r, edges = true, steady = false) {
      return this.put(shapeOf(this.T, geometry, edges), color, p, r, undefined, steady);
    }

    // Wie add, aber mit einem gemerkten Grundkörper; make erzeugt ihn beim ersten Mal
    addShape(key, make, color, p, r, edges, scale) {
      if (!SHAPES.has(key)) SHAPES.set(key, shapeOf(this.T, make(), edges));
      return this.put(SHAPES.get(key), color, p, r, scale);
    }

    put({ pos, nor, idx, edges }, color, p = [0, 0, 0], r = [0, 0, 0], scale, steady = false) {
      const matrix = placed(this.T, p, r, scale);
      const first = this.pos.length / 3;
      for (const i of idx) this.idx.push(first + i);
      append(this.pos, pos, matrix);
      append(this.nor, nor, matrix, 0);
      append(this.linePos, edges, matrix);
      const c = inkColor(this.T, color);
      const ink = inkColor(this.T, INK);
      for (let i = 0; i < pos.length; i += 3) { this.col.push(c.r, c.g, c.b); this.steady.push(steady ? 1 : 0); }
      for (let i = 0; i < edges.length; i += 6) this.lineCol.push(ink.r, ink.g, ink.b);
      return this;
    }

    box(w, h, d, color, p, r) { return this.addShape('box', () => new this.T.BoxGeometry(1, 1, 1), color, p, r, true, [w, h, d]); }

    // Zylinder oder Rohrstück entlang der z-Achse
    cyl(radius, length, color, p, r, { front = radius, seg = radius < 0.02 ? 14 : 28, open = false } = {}) {
      return this.addShape(['cyl', radius, length, front, seg, open].join(), () => new this.T.CylinderGeometry(front, radius, length, seg, 1, open).rotateX(Math.PI / 2), color, p, r);
    }

    ring(radius, tube, color, p, r, arc = Math.PI * 2) {
      return this.addShape(['ring', radius, tube, arc].join(), () => new this.T.TorusGeometry(radius, tube, tube < 0.012 ? 5 : 6, radius < 0.06 ? 18 : 28, arc), color, p, r, false);
    }

    // Rohr oder Kabel durch mehrere Punkte
    tube(points, radius, color, closed = false) {
      const curve = new this.T.CatmullRomCurve3(points.map((q) => new this.T.Vector3(...q)), closed, 'catmullrom', 0.3);
      return this.add(new this.T.TubeGeometry(curve, Math.min(points.length * 7, 40 + points.length * 2), radius, radius < 0.012 ? 6 : 8, closed), color, undefined, undefined, false);
    }

    line(a, b, color = INK) {
      const c = inkColor(this.T, color);
      this.linePos.push(...a, ...b);
      this.lineCol.push(c.r, c.g, c.b);
      return this;
    }

    // Rundes Drahtgitter mit Radius r in der Ebene z
    mesh(r, z, color, step = 0.03) {
      for (let q = -r + step / 2; q < r; q += step) {
        const h = Math.sqrt(r * r - q * q);
        this.line([q, -h, z], [q, h, z], color).line([-h, q, z], [h, q, z], color);
      }
      return this;
    }

    // Jede Linie ist ein Viereck, das die Grafikkarte aus Anfang, Ende und Farbe selbst aufspannt
    strokeGeometry() {
      const { T } = this;
      const geometry = new T.InstancedBufferGeometry();
      geometry.setAttribute('position', new T.Float32BufferAttribute([0, 1, 0, 0, -1, 0, 1, -1, 0, 1, 1, 0], 3));
      geometry.setIndex([0, 1, 2, 2, 1, 3]);
      const ends = new T.InstancedInterleavedBuffer(new Float32Array(this.linePos), 6);
      geometry.setAttribute('from', new T.InterleavedBufferAttribute(ends, 3, 0));
      geometry.setAttribute('to', new T.InterleavedBufferAttribute(ends, 3, 3));
      geometry.setAttribute('ink', new T.InstancedBufferAttribute(new Float32Array(this.lineCol), 3));
      return geometry;
    }

    // Zwei schräge Glanzstreifen, wie sie im Comic glatte Platten kennzeichnen; Mitte p, Größe w × h
    sheen(w, h, p, r) {
      const { T } = this;
      const s = Math.min(w, h);
      for (const [x, width] of [[-0.02, 0.10], [0.15, 0.04]]) {
        const shape = new T.Shape();
        const left = -w / 2 + s * (0.18 + x);
        [[left, -h / 2 + s * 0.3], [left + s * width, -h / 2 + s * 0.3], [left + s * (width + 0.45), h / 2 - s * 0.08], [left + s * 0.45, h / 2 - s * 0.08]]
          .forEach(([a, b], i) => (i ? shape.lineTo(a, b) : shape.moveTo(a, b)));
        this.add(new T.ShapeGeometry(shape), COLORS.sheen, p, r, false);
      }
      return this;
    }

    // Aufkleber: paint zeichnet auf eine durchsichtige Fläche von w × h Metern mit der Mitte p, fine sind die Bildpunkte je Meter
    decal(w, h, paint, p, r = [0, 0, 0], fine = 500) {
      this.decals.push({ w, h, paint, fine, matrix: placed(this.T, p, r) });
      return this;
    }

    // Netz eines Aufklebers bei kleinen Flächen feiner als verlangt
    decalMesh({ w, h, paint, fine, matrix }) {
      const { T } = this;
      const scale = Math.max(fine, 256 / w);
      const c = document.createElement('canvas');
      c.width = Math.round(w * scale);
      c.height = Math.round(h * scale);
      paint(c.getContext('2d'), c.width, c.height);
      const texture = new T.CanvasTexture(c);
      texture.colorSpace = T.SRGBColorSpace;
      texture.anisotropy = 8;
      const mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }));
      mesh.applyMatrix4(matrix);
      return mesh;
    }

    // Umriss ohne Lücken an den Ecken: gemittelte Richtung aller Flächen, die sich an einem Punkt treffen
    closedHull(geometry) {
      const { T, pos, nor } = this;
      const sums = new Map();
      const keys = [];
      for (let i = 0; i < pos.length; i += 3) {
        const key = `${Math.round(pos[i] * 2000)},${Math.round(pos[i + 1] * 2000)},${Math.round(pos[i + 2] * 2000)}`;
        keys.push(key);
        const sum = sums.get(key) || [0, 0, 0];
        for (let k = 0; k < 3; k++) sum[k] += nor[i + k];
        sums.set(key, sum);
      }
      const hull = new T.BufferGeometry();
      hull.setIndex(geometry.index);
      hull.setAttribute('position', geometry.attributes.position);
      hull.setAttribute('steady', geometry.attributes.steady);
      hull.setAttribute('normal', new T.Float32BufferAttribute(keys.flatMap((key, i) => {
        const sum = sums.get(key);
        return Math.hypot(...sum) > 0.01 ? sum : nor.slice(i * 3, i * 3 + 3);
      }), 3));
      return hull;
    }

    // Baut Fläche, Umriss, Kanten und Aufkleber als eine Gruppe; closed schließt den Umriss an den Ecken
    build({ outline = true, closed = false } = {}) {
      const { T, style } = this;
      const group = new T.Group();
      const geometry = new T.BufferGeometry();
      geometry.setIndex(this.idx);
      geometry.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3));
      geometry.setAttribute('normal', new T.Float32BufferAttribute(this.nor, 3));
      geometry.setAttribute('color', new T.Float32BufferAttribute(this.col, 3));
      geometry.setAttribute('steady', new T.Uint8BufferAttribute(this.steady, 1));
      group.fill = new T.Mesh(geometry, style.toon());
      group.add(group.fill);
      if (outline) {
        group.hull = new T.Mesh(closed ? this.closedHull(geometry) : geometry, style.hull);
        group.add(group.hull);
      }
      group.lines = new T.Mesh(this.strokeGeometry(), style.lines());
      group.lines.frustumCulled = false;
      group.add(group.lines);
      group.decals = this.decals.map((decal) => this.decalMesh(decal));
      group.decals.forEach((mesh) => group.add(mesh));
      return group;
    }
  }

  // Punkte einer Schlaufe für aufgewickelte Kabel
  function coil(rx, ry, turns, spread, wobble = 0.012) {
    const points = [];
    for (let i = 0; i <= turns * 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const w = 1 + Math.sin(i * 1.7) * wobble / rx;
      points.push([Math.cos(a) * rx * w, Math.sin(a) * ry * w, (i / (turns * 12) - 0.5) * spread]);
    }
    return points;
  }

  // Kabelhaspel: Windungen als Ringe nebeneinander um die z-Achse
  function windings(b, radius, length, color, wire, x = 0) {
    const count = Math.round(length / (wire * 2));
    b.cyl(radius - wire, length, color, [x, 0, 0]);
    for (let i = 0; i < count; i++) b.ring(radius, wire, color, [x, 0, (i + 0.5) * (length / count) - length / 2]);
  }

  // Zusammengelegter Stoff [w, h, d] als weiches Kissen mit leichten Wellen; from und to (-1 bis 1) schneiden entlang x einen Streifen heraus
  function cloth(b, [w, h, d], color, p, { from = -1, to = 1, r } = {}) {
    const band = from > -1 || to < 1;
    const [rings, sides, positions, index] = [band ? 4 : 18, 24, [], []];
    const round = (value, power) => Math.sign(value) * Math.abs(value) ** power;
    const lift = band ? 0.0025 : 0; // Streifen liegen knapp auf dem Stoff
    for (let i = 0; i <= rings; i++) {
      const t = band ? from + (to - from) * i / rings : Math.sin((i / rings - 0.5) * Math.PI);
      const end = (1 - Math.abs(t) ** 5) ** 0.2;
      for (let k = 0; k < sides; k++) {
        const a = k / sides * Math.PI * 2;
        const [y, z] = [round(Math.sin(a), 0.75) * (h / 2 * end + lift), round(Math.cos(a), 0.55) * (d / 2 * end + lift)];
        const wave = Math.sin(t * 5 + z * 9 + p[1] * 40) * h * 0.07;
        positions.push(t * w / 2 + Math.sin(z * 14 + p[1] * 30) * w * 0.01, y + wave, z + Math.sin(t * 4 + p[1] * 50) * d * 0.018);
        const [q, next] = [i * sides + k, i * sides + (k + 1) % sides];
        if (i < rings) index.push(q, q + sides, next, next, q + sides, next + sides);
      }
    }
    const geometry = new b.T.BufferGeometry();
    geometry.setAttribute('position', new b.T.Float32BufferAttribute(positions, 3));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    return b.add(geometry, color, p, r, false);
  }

  // Platte aus Punkten in der Ebene x/y mit Löchern, Dicke depth um z = 0
  function plate(b, points, depth, color, p, r, holes = []) {
    const { T } = b;
    const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
    for (const [x, y, rx, ry] of holes) shape.holes.push(new T.Path().absellipse(x, y, rx, ry, 0, Math.PI * 2, true));
    return b.add(new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false }).translate(0, 0, -depth / 2), color, p, r);
  }

  // Geriffeltes Blech: kurze schräge Striche auf einer Fläche; at rechnet (s, t) in einen Punkt um
  function chequer(b, w, h, at, step = 0.055) {
    for (let i = 0; i * step < w - step / 2; i++) for (let j = 0; j * step < h - step / 2; j++) {
      const [s, t] = [(i + 0.5) * step, (j + 0.5) * step];
      const d = (i + j) % 2 ? 0.013 : -0.013;
      b.line(at(s - 0.013, t - d), at(s + 0.013, t + d), COLORS.aluDark);
    }
  }

  // ---------- Hilfen für die ganzen Fahrzeuge in js/vehicle-body-*.js ----------

  // Schneidet ein Vieleck an der Geraden a·x + b·y <= c ab
  function clip(points, a, b, c) {
    const out = [];
    points.forEach((p, i) => {
      const q = points[(i + 1) % points.length];
      const [dp, dq] = [a * p[0] + b * p[1] - c, a * q[0] + b * q[1] - c];
      if (dp <= 0) out.push(p);
      if (dp * dq < 0) out.push([p[0] + (q[0] - p[0]) * dp / (dp - dq), p[1] + (q[1] - p[1]) * dp / (dp - dq)]);
    });
    return out;
  }

  // Rechteck aus seinen Grenzen als Vieleck
  const rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

  // Kasten aus seinen Grenzen in x, y und z
  function block(b, [x0, x1], [y0, y1], [z0, z1], color) {
    return b.box(x1 - x0, y1 - y0, z1 - z0, color, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
  }

  // Platte quer zum Fahrzeug, Punkte in z/y, von x aus um thick nach vorn
  function cross(b, points, x, thick, color) {
    const shape = new b.T.Shape(points.map(([z, y]) => new b.T.Vector2(z, y)));
    return b.add(new b.T.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false }), color, [x, 0, 0], [0, -90, 0]);
  }

  // Umriss mit runden Ecken, r ist der größte Radius
  function rounded(points, r) {
    const out = [];
    points.forEach((p, i) => {
      const before = points[(i + points.length - 1) % points.length];
      const after = points[(i + 1) % points.length];
      const toward = (q) => {
        const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const t = Math.min(0.45, r / length);
        return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      };
      const [from, to] = [toward(before), toward(after)];
      for (const t of [0, 0.33, 0.67, 1]) {
        out.push([0, 1].map((k) => (1 - t) ** 2 * from[k] + 2 * t * (1 - t) * p[k] + t * t * to[k]));
      }
    });
    return out;
  }

  // Gewölbter Körper durch mehrere Querschnitte mit gleich vielen Punkten [x, y, z], an beiden Enden geschlossen.
  // Der Umlaufsinn der Punkte ist egal: Das Vorzeichen des Rauminhalts zeigt, ob die Flächen nach innen weisen.
  function loft(b, sections, color) {
    const n = sections[0].length;
    const last = sections.length - 1;
    const positions = sections.flat(2);
    const index = [];
    for (let s = 0; s < last; s++) for (let i = 0; i < n; i++) {
      const [p, q] = [s * n + i, s * n + (i + 1) % n];
      index.push(p, q, p + n, q, q + n, p + n);
    }
    const end = last * n;
    for (let i = 1; i < n - 1; i++) index.push(0, i + 1, i, end, end + i, end + i + 1);
    const corner = (i) => new b.T.Vector3().fromArray(positions, index[i] * 3);
    let volume = 0;
    for (let i = 0; i < index.length; i += 3) volume += corner(i).dot(corner(i + 1).cross(corner(i + 2)));
    if (volume < 0) index.reverse();
    const geometry = new b.T.BufferGeometry();
    geometry.setAttribute('position', new b.T.Float32BufferAttribute(positions, 3));
    geometry.setIndex(index);
    const facets = geometry.toNonIndexed(); // ohne gemeinsame Ecken, sonst überstrahlt das Glanzlicht die Aufschrift
    facets.computeVertexNormals();
    return b.add(facets, color);
  }

  // Zeichnung für einen Schriftzug, der die Fläche genau ausfüllt; so sieht er mit jeder Schrift des Geräts gleich breit aus
  function lettering(text, color, font = 'italic 900') {
    return (g, w, h) => {
      g.font = `${font} 100px "Arial Black", "Roboto", Arial, sans-serif`;
      const m = g.measureText(text);
      const width = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      const height = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      g.scale(w / width, h / height);
      g.fillStyle = color;
      g.fillText(text, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
      // Kräftiger nachziehen, weil nicht jedes Gerät eine sehr fette Schrift hat
      g.strokeStyle = color;
      g.lineWidth = 4;
      g.strokeText(text, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
    };
  }

  // Kleiner runder Punkt ohne Tuscherand für Löcher und Schrauben, sichtbar zur Seite side
  function dot(b, radius, color, [x, y, z], side) {
    return b.add(new b.T.CircleGeometry(radius, 14), color, [x, y, z + side * 0.004], [0, side > 0 ? 0 : 180, 0], false);
  }

  // Reifen mit gerundeten Schultern und gleichmäßigem Umriss, half ist die halbe Breite
  function tire(b, p, radius, half, color) {
    const { T } = b;
    const shoulder = 0.035;
    const arc = (sign) => [0, 1, 2, 3, 4].map((i) => {
      const a = i * 22.5 * DEG;
      return new T.Vector2(radius - shoulder + Math.sin(a) * shoulder, sign * (half - shoulder + Math.cos(a) * shoulder));
    });
    const profile = [new T.Vector2(radius - 0.208, -half), ...arc(-1), ...arc(1).reverse(), new T.Vector2(radius - 0.208, half)];
    b.add(new T.LatheGeometry(profile, 72).rotateX(Math.PI / 2), color, p, undefined, false, true);
  }

  // Lkw-Rad auf der Straße mit Felge, Lüftungslöchern und Radmuttern; dish: nach innen gewölbte Felge der Hinterachse, black: schwarz lackierte Felge
  function truckWheel(b, x, z, side, dish, radius, black = false) {
    const k = radius / 0.408; // gezeichnet für 265/70 R17,5
    const dark = 0x2b323b;
    const [rim, inner, hole] = black ? [0x46515d, COLORS.black, 0x161b21] : [COLORS.steel, COLORS.grey, dark];
    tire(b, [x, radius, z], radius, 0.13, dark);
    const face = z + side * 0.131;
    b.ring(0.3 * k, 0.012, COLORS.black, [x, radius, face]);
    b.cyl(0.24 * k, 0.01, rim, [x, radius, face], undefined, { seg: 40 }).ring(0.232 * k, 0.014, rim, [x, radius, face + side * 0.004]);
    const holes = dish ? 8 : 6;
    const hub = dish ? 0.012 : 0.07;
    b.cyl(0.15 * k, hub, dish ? inner : rim, [x, radius, face + side * hub / 2]).cyl(0.065 * k, 0.05, dish ? dark : inner, [x, radius, face + side * hub]);
    for (let i = 0; i < holes; i++) {
      const a = (i + 0.5) * 360 / holes * DEG;
      dot(b, 0.026 * k, hole, [x + Math.cos(a) * 0.19 * k, radius + Math.sin(a) * 0.19 * k, face + side * 0.006], side);
      dot(b, 0.014 * k, black ? COLORS.grey : dark, [x + Math.cos(a) * 0.112 * k, radius + Math.sin(a) * 0.112 * k, face + side * (hub + 0.002)], side);
    }
  }

  // Gemeinsame Gerätesammlung: Name -> Zeichenfunktion, gefüllt von js/vehicle-models-*.js
  const MODELS = {};

  // Ganze Fahrzeuge: Name -> Teile, gefüllt von js/vehicle-body-*.js
  const VEHICLES = {};

  // Nimmt die Zeichnung eines ganzen Fahrzeugs auf
  function addVehicle(name, parts) {
    VEHICLES[name] = parts;
  }

  // Besatzung hinter der Frontscheibe, gefüllt von js/vehicle-crew.js
  let crewParts = null;

  // Nimmt die Zeichnung der Besatzung auf
  function addCrew(parts) {
    crewParts = parts;
  }

  // Nimmt Geräte in die Sammlung auf; jeder Name darf nur einmal vorkommen
  function addModels(models) {
    for (const [name, draw] of Object.entries(models)) {
      if (MODELS[name]) throw new Error(`Gerät doppelt gezeichnet: ${name}`);
      MODELS[name] = draw;
    }
  }

  // Leerer Baukasten im selben Stil, für Teile, die als Ganzes gedreht werden
  ModelBuilder.prototype.empty = function() {
    return new ModelBuilder(this.T, this.style);
  };

  // Übernimmt den Inhalt eines anderen Baukastens, als Ganzes verschoben und gedreht
  ModelBuilder.prototype.merge = function(other, p = [0, 0, 0], r = [0, 0, 0]) {
    const matrix = placed(this.T, p, r);
    const first = this.pos.length / 3;
    for (const i of other.idx) this.idx.push(first + i);
    append(this.pos, other.pos, matrix);
    append(this.nor, other.nor, matrix, 0);
    append(this.linePos, other.linePos, matrix);
    for (const key of ['col', 'steady', 'lineCol']) for (const v of other[key]) this[key].push(v);
    other.decals.forEach((decal) => this.decals.push({ ...decal, matrix: matrix.clone().multiply(decal.matrix) }));
    return this;
  };

  // Gerät der Sammlung als Baukasten; gezeichnet wird es nur beim ersten Mal
  function drawn(T, name) {
    if (!DRAWN.has(name)) {
      const part = new ModelBuilder(T);
      MODELS[name](part);
      DRAWN.set(name, part);
    }
    return DRAWN.get(name);
  }

  // Setzt ein Gerät der Sammlung ein
  ModelBuilder.prototype.model = function(name, p, r) {
    return this.merge(drawn(this.T, name), p, r);
  };

  // Platzhalter für Geräte ohne Bild: grauer Karton mit gelbem Fragezeichen auf allen vier Seiten
  addModels({
    placeholder(b) {
      b.box(0.26, 0.24, 0.2, COLORS.grey, [0, 0, 0]);
      const mark = [[-0.038, 0.038, 0], [-0.03, 0.068, 0], [0, 0.08, 0], [0.032, 0.066, 0], [0.036, 0.036, 0], [0.012, 0.008, 0], [0, -0.012, 0], [0, -0.034, 0]];
      for (const [x, z, turn] of [[0, 0.103, 0], [0, -0.103, 180], [0.133, 0, 90], [-0.133, 0, -90]]) {
        const side = b.empty();
        side.tube(mark, 0.012, COLORS.yellow).cyl(0.015, 0.018, COLORS.yellow, [0, -0.07, 0]);
        b.merge(side, [x, 0, z], [0, turn, 0]);
      }
    }
  });

  // Zeichnet eine Fläche mit Fragezeichen in den Maßen des Fachs (Meter); gelb, wenn nach dem Fach gefragt wird
  function shieldCanvas(width, height, asked) {
    const c = document.createElement('canvas');
    const w = c.width = Math.round(width * 640);
    const h = c.height = Math.round(height * 640);
    const g = c.getContext('2d');
    g.fillStyle = asked ? '#F9B321' : '#4A5B70';
    g.fillRect(0, 0, w, h);
    // Schraffur und Tuscherahmen
    g.strokeStyle = asked ? 'rgba(27,36,48,0.16)' : 'rgba(255,255,255,0.12)';
    g.lineWidth = 12;
    g.beginPath();
    for (let x = -h; x < w; x += 38) {
      g.moveTo(x, 0);
      g.lineTo(x + h, h);
    }
    g.stroke();
    g.strokeStyle = '#1B2430';
    g.lineWidth = 10;
    g.strokeRect(5, 5, w - 10, h - 10);
    // Kreis mit Fragezeichen
    const r = Math.min(w * 0.3, h * (w > h * 3 ? 0.38 : 0.3)); // auf flachen Fächern größer
    g.beginPath();
    g.arc(w / 2, h / 2, r, 0, Math.PI * 2);
    g.fillStyle = asked ? '#FFF7D6' : '#FFFFFF';
    g.fill();
    g.stroke();
    g.fillStyle = '#1B2430';
    g.font = `900 ${Math.round(r * 1.4)}px "Chalkboard SE", "Comic Neue", "Comic Sans MS", system-ui, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('?', w / 2, h / 2 + r * 0.08);
    return c;
  }

  // Zeichnet die Teile eines Rollcontainers; Grundlage der Bühne und der geschlossenen Rollcontainer im Fahrzeug
  class UnitDrawing {
    constructor(T, unit, style) {
      Object.assign(this, { T, unit, style });
    }

    // Rechnet Seiten-Koordinaten (u, v, Tiefe) in Containerkoordinaten um
    toLocal(face, u, v, d = 0) {
      const { width: w, depth: t } = this.unit.size;
      const spots = { A: [u - w / 2, v, t / 2 - d], B: [w / 2 - u, v, -t / 2 + d], C: [-w / 2 + d, v, u - t / 2], D: [w / 2 - d, v, t / 2 - u] };
      return new this.T.Vector3(...spots[face]);
    }

    // Rechteck auf einer Seite als flacher Kasten
    faceBox(b, face, [u0, u1, v0, v1], thick, d, color) {
      const p = this.toLocal(face, (u0 + u1) / 2, (v0 + v1) / 2, d);
      b.box(u1 - u0, v1 - v0, thick, color, p.toArray(), [0, FACE_YAW[face] / DEG, 0]);
    }

    // Übliches Gestell aus Profilen mit Boden, Dach, Rollen und Griffen
    buildFrame(frame) {
      const { unit } = this;
      const { width: w, height: h, depth: t } = unit.size;
      const low = unit.low || { width: 0, height: h, roof: 0 };
      for (const x of [-1, 1]) for (const z of [-1, 1]) {
        const top = x < 0 ? low.height : h;
        frame.box(0.06, top, 0.06, COLORS.alu, [x * (w / 2 - 0.03), top / 2, z * (t / 2 - 0.03)]);
        for (const [dx, dz] of [[0.0305, 0], [0, 0.0305]]) {
          const px = x * (w / 2 - 0.03 + dx);
          const pz = z * (t / 2 - 0.03 + dz);
          frame.line([px, 0.02, pz], [px, top - 0.02, pz], COLORS.aluDark);
        }
      }
      const rail = (face, u0, u1, y, bh) => {
        this.faceBox(frame, face, [u0, u1, y - bh / 2, y + bh / 2], 0.045, 0.026, COLORS.alu);
        frame.line(this.toLocal(face, u0, y, 0.002).toArray(), this.toLocal(face, u1, y, 0.002).toArray(), COLORS.aluDark);
      };
      for (const face of ['A', 'B', 'C', 'D']) {
        const len = face === 'A' || face === 'B' ? w : t;
        for (const [y, bh] of [[0.04, 0.08], ...unit.rails.map((y) => [y, 0.045])]) rail(face, 0.06, len - 0.06, y, bh);
      }
      // Obere Profile; an einem niedrigeren Ende liegen sie tiefer
      const step = Math.max(0.06, low.width);
      rail('D', 0.06, t - 0.06, h - 0.025, 0.05);
      rail('C', 0.06, t - 0.06, low.height - 0.025, 0.05);
      rail('A', step, w - 0.06, h - 0.025, 0.05);
      rail('B', 0.06, w - step, h - 0.025, 0.05);
      if (unit.low) {
        rail('A', 0.06, step, low.height - 0.025, 0.05);
        rail('B', w - step, w - 0.06, low.height - 0.025, 0.05);
      }
      unit.bars.forEach(([face, u0, u1, v0, v1, d = 0.028]) => this.faceBox(frame, face, [u0, u1, v0, v1], 0.04, d, COLORS.alu));
      frame.box(w - 0.06, 0.02, t - 0.06, COLORS.floor, [0, 0.062, 0]).box(w - low.roof, 0.02, t, COLORS.floor, [low.roof / 2, h + 0.01, 0]);

      // Lenkrollen, Zuggriff und Bremsstange an der Stirnseite D
      for (const x of [-1, 1]) for (const z of [-1, 1]) {
        const px = x * (w / 2 - 0.13);
        const pz = z * (t / 2 - 0.09);
        frame.box(0.1, 0.012, 0.09, COLORS.steel, [px, -0.006, pz]).box(0.05, 0.09, 0.06, COLORS.steel, [px, -0.05, pz]);
        frame.cyl(0.085, 0.036, COLORS.tire, [px + 0.02, -0.115, pz]).cyl(0.045, 0.044, COLORS.steel, [px + 0.02, -0.115, pz]);
      }
      const grip = unit.handle || 0.61;
      frame.cyl(0.013, t - 0.14, COLORS.red, [w / 2 + 0.02, grip, 0]).cyl(0.012, t - 0.16, COLORS.black, [w / 2 + 0.03, grip - 0.06, 0]);
      frame.cyl(0.016, 0.34, COLORS.black, [w / 2 + 0.09, -0.02, 0]).box(0.12, 0.012, 0.08, COLORS.steel, [w / 2 + 0.03, -0.01, 0]);
    }

    // Gestell mit Rollen und Griffen oder eigene Bauform; alone: in der eigenen Ansicht, nicht eingebaut im Fahrzeug
    frameBuilder(alone = false) {
      const frame = new ModelBuilder(this.T, this.style);
      if (this.unit.body) MODELS[this.unit.body](frame, alone);
      else this.buildFrame(frame);
      if (alone && this.unit.swing) MODELS[this.unit.swing.body](frame);
      return frame;
    }

    // Seitenplatten mit Glanzstreifen
    panelBuilder() {
      const panels = new ModelBuilder(this.T, this.style);
      this.unit.panels.forEach(([face, u0, u1, v0, v1, d = 0.03]) => this.faceBox(panels, face, [u0, u1, v0, v1], 0.012, d, COLORS.panel));
      this.unit.panels.forEach(([face, u0, u1, v0, v1, d = 0.03]) => panels.sheen(u1 - u0, v1 - v0,
        this.toLocal(face, (u0 + u1) / 2, (v0 + v1) / 2, d - 0.009).toArray(), [0, FACE_YAW[face] / DEG, 0]));
      return panels;
    }

    // Zwischenböden
    shelfBuilder() {
      const shelves = new ModelBuilder(this.T, this.style);
      this.unit.shelves.forEach(([x0, x1, y, z0, z1]) => shelves.box(x1 - x0, 0.012, z1 - z0, COLORS.floor, [(x0 + x1) / 2, y, (z0 + z1) / 2]));
      return shelves;
    }

    // Platz des Scharniers: unten an der Öffnung, bei einem eigenen Deckel an der Stelle at
    flapHome(comp) {
      const [u0, u1, v0] = comp.opening;
      const [v, d] = comp.flap.at || [v0, 0.012];
      return this.toLocal(comp.face, (u0 + u1) / 2, v, d);
    }

    // Klappe mit zwei roten Verschlüssen oder eigener Deckel; Ursprung am Scharnier in der Mitte
    flapBuilder(comp) {
      const b = new ModelBuilder(this.T, this.style);
      if (comp.flap.model) return b.model(comp.flap.model);
      const [u0, u1, v0, v1] = comp.opening;
      const w = u1 - u0;
      const h = v1 - v0;
      b.box(w - 0.008, h - 0.008, 0.014, COLORS.panel, [0, h / 2, 0]).sheen(w * 0.8, h, [0, h / 2, 0.01], [0, 0, 0]);
      for (const x of [-1, 1]) {
        b.box(0.1, 0.04, 0.012, COLORS.black, [x * (w / 2 - 0.055), h - 0.07, 0.013]);
        b.box(0.03, 0.026, 0.012, COLORS.red, [x * (w / 2 - 0.055), h - 0.07, 0.021]);
        b.box(0.07, 0.016, 0.01, COLORS.steel, [x * w * 0.3, 0.008, 0.012]);
      }
      return b;
    }

    // Tiefe einer Kiste, ohne eigene Angabe bis zur Mitte des Containers
    crateDepth(comp) {
      return comp.box === true ? this.unit.size.depth / 2 - 0.05 : comp.box;
    }

    // Platz der geschlossenen Kiste
    crateHome(comp) {
      const [u0, u1, v0] = comp.opening;
      return this.toLocal(comp.face, (u0 + u1) / 2, v0 + 0.004, 0.026 + this.crateDepth(comp) / 2 + (comp.at || 0));
    }

    // Auszug aus Metall mit niedrigen Wänden aus Riffelblech und Griffleiste, für einen Behälter mit drawer
    drawerBuilder(b, w, h, depth) {
      b.box(w, 0.012, depth, COLORS.steel, [0, 0.006, 0]);
      for (const s of [-1, 1]) {
        b.box(0.012, h, depth, COLORS.alu, [s * (w / 2 - 0.006), h / 2, 0]).box(w, h, 0.012, COLORS.alu, [0, h / 2, s * (depth / 2 - 0.006)]);
        chequer(b, depth, h, (u, v) => [s * (w / 2 + 0.001), v, u - depth / 2]);
      }
      chequer(b, w, h, (u, v) => [u - w / 2, v, depth / 2 + 0.001]);
      b.box(0.36, 0.034, 0.014, COLORS.steel, [0, 0.017, depth / 2 + 0.007]).box(0.026, 0.026, 0.02, COLORS.red, [0, 0.017, depth / 2 + 0.022]);
      for (const s of [-1, 1]) b.box(0.13, 0.026, 0.024, COLORS.black, [s * 0.09, 0.017, depth / 2 + 0.022]);
      return b;
    }

    // Kiste, oben offen, vorn mit Griffloch
    crateBuilder(comp) {
      const b = new ModelBuilder(this.T, this.style);
      const [u0, u1, v0, v1] = comp.opening;
      const w = u1 - u0 - 0.02;
      const h = v1 - v0 - 0.04;
      const depth = this.crateDepth(comp);
      if (comp.carrier) return b.model(comp.carrier);
      if (comp.drawer) return this.drawerBuilder(b, w, comp.drawer, depth);
      b.box(w, 0.012, depth, COLORS.crate, [0, 0.006, 0]);
      for (const x of [-1, 1]) {
        b.box(0.012, h, depth, COLORS.crate, [x * (w / 2 - 0.006), h / 2, 0]);
        b.box(0.022, h - 0.03, 0.01, COLORS.crate, [x * (w / 2 - 0.05), h / 2 - 0.01, depth / 2 + 0.004]);
      }
      b.box(w, h, 0.012, COLORS.crate, [0, h / 2, 0.006 - depth / 2]);
      const hole = 0.14;
      const side = (w - hole) / 2;
      b.box(w, h - 0.08, 0.012, COLORS.crate, [0, (h - 0.08) / 2, depth / 2 - 0.006]);
      for (const x of [-1, 1]) b.box(side, 0.05, 0.012, COLORS.crate, [x * (hole + side) / 2, h - 0.055, depth / 2 - 0.006]);
      b.box(w + 0.012, 0.03, 0.022, COLORS.crate, [0, h - 0.015, depth / 2 - 0.004]);
      return b;
    }

    // Rotes Sicherungsband vor einem Fach
    strapBuilder(comp) {
      const b = new ModelBuilder(this.T, this.style);
      const [u0, u1, v0, v1] = comp.opening;
      const vm = v0 + (v1 - v0) * 0.55;
      const um = (u0 + u1) / 2;
      this.faceBox(b, comp.face, comp.strap === 'upright' ? [um - 0.022, um + 0.022, v0, v0 + 0.36] : [u0 - 0.02, u1 + 0.02, vm - 0.022, vm + 0.022], 0.006, -0.002, COLORS.red);
      this.faceBox(b, comp.face, comp.strap === 'upright' ? [um - 0.028, um + 0.028, v0 + 0.2, v0 + 0.23] : [um - 0.09, um - 0.06, vm - 0.028, vm + 0.028], 0.01, -0.005, COLORS.steel);
      return b;
    }

    // Weißes Schild mit einer Kennung, größer als am Original
    sign(text, face, u, v) {
      const { T } = this;
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 72;
      const g = c.getContext('2d');
      g.fillStyle = '#FFFFFF';
      g.fillRect(0, 0, 256, 72);
      g.strokeStyle = '#1B2430';
      g.lineWidth = 6;
      g.strokeRect(3, 3, 250, 66);
      g.fillStyle = '#1B2430';
      g.font = '800 50px system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(text, 128, 39, 232); // lange Kennungen werden schmaler
      const texture = new T.CanvasTexture(c);
      texture.colorSpace = T.SRGBColorSpace;
      texture.anisotropy = 4;
      const label = new T.Mesh(new T.PlaneGeometry(0.2, 0.056), new T.MeshBasicMaterial({ map: texture }));
      label.position.copy(this.toLocal(face, u, v, -0.014));
      label.rotation.y = FACE_YAW[face];
      return label;
    }

    // Lage eines Geräts aus [u, v, d, rx, ry, rz]
    pose(face, [u, v, d, rx, ry, rz]) {
      const { T } = this;
      return {
        p: this.toLocal(face, u, v, d),
        q: new T.Quaternion().setFromEuler(new T.Euler(0, FACE_YAW[face], 0))
          .multiply(new T.Quaternion().setFromEuler(new T.Euler(rx * DEG, ry * DEG, rz * DEG, 'YXZ')))
      };
    }

    // Geschlossener Rollcontainer mit Beladung als ein einziges Netz; swing liefert nur die Schwenkwand, sonst fehlt sie
    closedBuilder(swing = false) {
      const { T, unit } = this;
      const none = [0, 0, 0];
      const b = swing ? new ModelBuilder(T, this.style) : this.frameBuilder();
      if (swing) MODELS[unit.swing.body](b);
      else b.merge(this.panelBuilder(), none, none).merge(this.shelfBuilder(), none, none);
      for (const comp of unit.compartments.filter((c) => Boolean(c.swing) === swing && !c.onDoor)) {
        const turn = [0, FACE_YAW[comp.face] / DEG, 0];
        if (comp.flap) b.merge(this.flapBuilder(comp), this.flapHome(comp).toArray(), turn);
        if (comp.box) b.merge(this.crateBuilder(comp), this.crateHome(comp).toArray(), turn);
        if (comp.strap) b.merge(this.strapBuilder(comp), none, none);
        for (const item of comp.items) {
          const { p, q } = this.pose(comp.face, item.rest);
          const r = new T.Euler().setFromQuaternion(q);
          b.model(item.model, p.toArray(), [r.x / DEG, r.y / DEG, r.z / DEG]);
        }
      }
      return b;
    }
  }

  // Eine 3D-Bühne mit einem Rollcontainer. onPick(fachId, geräteNr) meldet ein angetipptes Fach oder herausgezogenes Gerät,
  // ohne Angaben einen kurzen Tipp ins Freie, als drittes true bei einem Tipp auf die offene Tür. Mit around steht das Fach am Fahrzeug: { stage, area } ist die Bühne des ganzen Fahrzeugs
  // und der Bereich. Sie wird schrittweise vorgebaut (buildNext); enter() übernimmt Zeichenfläche und Fahrzeug, bis release() sie zurückgibt.
  class VehicleStage extends UnitDrawing {
    constructor(T, host, unit, onPick, around = null) {
      super(T, unit, around ? around.stage.style : createStyle(T));
      const vehicle = around && !around.area.bay.alone ? around.stage : null; // Fahrzeug, das um das Fach stehen bleibt
      Object.assign(this, { around, vehicle, paused: true, toBuild: [...unit.compartments] });
      this.parts = new Map(); // Fach-ID -> { flap, crate, strap, planes, items, open }
      this.onlyItem = null; // Nummer des Geräts, das allein herausfährt
      this.reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.covers = {}; // Fach-ID -> 'plain' | 'asked': Fach ist mit einem Fragezeichen verdeckt
      this.ghost = 0;
      this.ghostGoal = 0;

      // Zeichenfläche, Kamera und Licht
      this.renderer = around ? around.stage.renderer : new T.WebGLRenderer({ antialias: true, alpha: true });
      if (!around) this.renderer.setPixelRatio(SHARP); // sonst bleibt die Auflösung der laufenden Bühne
      this.canvas = this.renderer.domElement;
      this.canvas.className = 'vehicle-canvas';
      this.canvas.setAttribute('role', 'img');
      this.labelLayer = document.createElement('div');
      this.labelLayer.className = 'vehicle-callouts';
      this.scene = new T.Scene();
      this.camera = new T.PerspectiveCamera(30, 1, 0.4, around ? 60 : 25);
      this.root = new T.Group();
      this.root.position.y = 0.2;
      this.scene.add(this.root);
      this.buildBody();
      this.view = { yaw: 0.6, pitch: 0.2, dist: 6, x: 0, y: 1, z: 0, clip: 30 };
      this.goal = { ...this.view };
      this.laid = 0; // Abstand der Kamera, solange bei „Alles heraus“ alles nebeneinander liegt, sonst 0
      if (!around) this.enter(host, onPick);
    }

    // Baut das nächste Fach
    buildNext() {
      if (this.toBuild.length > 0) this.buildCompartment(this.toBuild.shift());
    }

    // Baut fertig, was noch fehlt
    finish() {
      while (this.toBuild.length > 0) this.buildNext();
      // Höchster Punkt über dem Fahrgestell, auch von Geräten, die oben herausragen
      this.top = Math.max(this.unit.size.height, ...[...this.parts.values()].flatMap((part) => part.items.map((entry) => entry.top)));
    }

    // Zeigt die Bühne im Element host, am Fahrzeug mit dessen Blick
    enter(host, onPick) {
      const { around } = this;
      this.finish();
      if (around) {
        this.attachVehicle();
        Object.assign(this.view, this.movedView(around.stage.view));
      }
      this.resume(host, onPick);
      this.resetView();
      if (!around) Object.assign(this.view, this.goal, { yaw: this.goal.yaw - (this.reduceMotion ? 0 : 1.1) });
    }

    // Zeigt die Bühne im Element host und nimmt Eingaben an
    resume(host, onPick) {
      Object.assign(this, { host, onPick, paused: false });
      this.canvas.setAttribute('aria-label', `3D-Ansicht ${this.unit.title}.${this.unit.compartments.length > 0 ? ' Die Fächer lassen sich auch über die Knöpfe darunter wählen.' : ''}`);
      host.append(this.canvas, this.labelLayer);
      this.bindInput();
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(host);
      this.resize();
    }

    // Hält die Bühne an, solange eine andere ihre Zeichenfläche nutzt
    pause() {
      this.paused = true;
      cancelAnimationFrame(this.frame);
      clearTimeout(this.sharpen);
      this.endFade();
      this.frame = 0;
      this.resizeObserver.disconnect();
      this.input.abort();
      this.labelLayer.remove();
    }

    // Gibt Zeichenfläche und Fahrzeug an die Bühne des ganzen Fahrzeugs zurück und liefert sie
    release() {
      const { stage, area } = this.around;
      this.pause();
      Object.assign(stage.view, this.movedView(this.view, true));
      stage.doors.get(area.id).hidden = false;
      stage.root.position.set(0, 0, 0);
      stage.root.rotation.y = 0;
      stage.scene.add(stage.root);
      if (!this.vehicle) stage.resetView();
      return stage;
    }

    // Rechnet einen Blick vom ganzen Fahrzeug in das Fach um, back wieder zurück
    movedView(view, back = false) {
      const { x, y, z, turn } = this.around.area.bay;
      const axis = new this.T.Vector3(0, 1, 0);
      const place = new this.T.Vector3(x, y, z);
      const lift = new this.T.Vector3(0, this.root.position.y, 0);
      const target = new this.T.Vector3(view.x, view.y, view.z);
      if (back) target.sub(lift).applyAxisAngle(axis, turn * DEG).add(place);
      else target.sub(place).applyAxisAngle(axis, -turn * DEG).add(lift);
      return { ...view, x: target.x, y: target.y, z: target.z, yaw: view.yaw + (back ? turn : -turn) * DEG };
    }

    // Gestell mit Rollen und Griffen oder eigene Bauform, dazu Platten, Böden und Bodenschatten
    buildBody() {
      const { width: w, depth: t } = this.unit.size;
      const { vehicle, unit } = this;
      // Am Fahrzeug fehlen Trittklappe und Rollladenkasten, sie gehören dort zum Fahrzeug
      const body = this.frameBuilder(!vehicle);
      if (vehicle && unit.swing) MODELS[unit.swing.body](body);
      this.body = body.build();
      this.root.add(this.body);

      // Platten und Böden getrennt, damit „Durchblick“ sie durchsichtig machen kann
      this.panels = this.panelBuilder().build({ outline: false });
      this.shelves = this.shelfBuilder().build({ outline: false });
      this.root.add(this.panels, this.shelves);

      if (!vehicle) this.scene.add(this.shadow(w + 1.1, t + 1));
    }

    // Holt das Fahrzeug von seiner Bühne und stellt es um das Fach, außer das Fach hat eine eigene Ansicht
    attachVehicle() {
      // Fahrzeug so drehen und schieben, dass sein Platz für das Fach genau hier liegt
      const { stage, area } = this.around;
      const { x, y, z, turn } = area.bay;
      stage.pause();
      if (stage.lift) stage.lift.open = false;
      stage.doors.forEach((door, id) => { door.open = door.hidden = id === area.id; });
      if (!this.vehicle) return;
      stage.root.position.set(-x, -y, -z).applyAxisAngle(new this.T.Vector3(0, 1, 0), -turn * DEG);
      stage.root.rotation.y = -turn * DEG;
      this.root.add(stage.root);
    }

    // Weicher Bodenschatten
    shadow(width, depth) {
      const { T } = this;
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d');
      const grad = g.createRadialGradient(64, 64, 10, 64, 64, 64);
      grad.addColorStop(0, 'rgba(15,23,42,.42)');
      grad.addColorStop(1, 'rgba(15,23,42,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, 128, 128);
      const shadow = new T.Mesh(new T.PlaneGeometry(width, depth),
        new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }));
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.001;
      return shadow;
    }

    // Ein Fach: Klappe, Kiste oder Gurt, Beschriftung, Tippflächen und Geräte
    buildCompartment(comp) {
      const { T, style, root } = this;
      const [u0, u1, v0, v1] = comp.opening;
      const part = { comp, open: false, flapT: 0, flapV: 0, crateT: 0, crateV: 0, planes: [], shields: {}, items: [] };
      const yaw = FACE_YAW[comp.face];

      // Klappe mit Scharnier unten und zwei roten Verschlüssen
      if (comp.flap) {
        const flap = this.flapBuilder(comp).build({ outline: Boolean(comp.flap.model) });
        part.flap = new T.Group();
        part.flap.position.copy(this.flapHome(comp));
        part.flap.rotation.y = yaw;
        part.flap.inner = flap;
        part.flap.add(flap);
        if (comp.flap.model) flap.fill.userData = { id: comp.id, lid: true }; // eigener Deckel, z. B. eine Sitzbank, ist selbst antippbar
        root.add(part.flap);
      }

      // Kiste, oben offen, ohne eigene Tiefe bis zur Mitte des Containers; beim Öffnen fährt sie ein Stück heraus
      if (comp.box) {
        part.crate = this.crateBuilder(comp).build({ outline: Boolean(comp.carrier) });
        part.crate.fill.userData = { id: comp.id };
        part.crate.home = this.crateHome(comp);
        part.crate.pull = this.toLocal(comp.face, 0, 0, -(comp.pull ?? 0.24)).sub(this.toLocal(comp.face, 0, 0, 0));
        part.crate.position.copy(part.crate.home);
        part.crate.rotation.y = yaw;
        root.add(part.crate);
      }

      // Rotes Sicherungsband
      if (comp.strap) {
        part.strap = this.strapBuilder(comp).build({ outline: false });
        root.add(part.strap);
      }

      // Beschriftung wie am echten Container, nur größer; Gerätefächer im Fahrzeug haben keine
      if (comp.label) root.add(this.sign(comp.id, comp.face, ...comp.label));

      // Tippflächen; sichtbar nur als Markierung
      for (const [face, a0, a1, b0, b1] of [[comp.face, ...comp.opening], ...(comp.alsoOn || [])]) {
        const plane = new T.Mesh(new T.PlaneGeometry(a1 - a0, b1 - b0),
          new T.MeshBasicMaterial({ transparent: true, opacity: 0.45, depthWrite: false, visible: false }));
        plane.position.copy(this.toLocal(face, (a0 + a1) / 2, (b0 + b1) / 2, (comp.at || 0) - 0.03));
        plane.rotation.y = FACE_YAW[face];
        plane.userData.id = comp.id;
        plane.renderOrder = 5;
        part.planes.push(plane);
        root.add(plane);
      }

      // Weitere Tippfläche ohne Markierung und Sichtschutz
      if (comp.touch) {
        const [face, a0, a1, b0, b1, at] = comp.touch;
        part.touch = new T.Mesh(new T.PlaneGeometry(a1 - a0, b1 - b0), new T.MeshBasicMaterial({ visible: false }));
        part.touch.position.copy(this.toLocal(face, (a0 + a1) / 2, (b0 + b1) / 2, at));
        part.touch.rotation.y = FACE_YAW[face];
        part.touch.userData.id = comp.id;
        root.add(part.touch);
      }

      // Geräte mit Ruhelage und herausgezogener Lage
      comp.items.forEach((item, index) => {
        const object = new ModelBuilder(T, style).model(item.model).build();
        object.halo = new T.Mesh(object.fill.geometry, style.halo);
        object.halo.visible = false;
        object.add(object.halo);
        const callout = document.createElement('div');
        callout.className = 'vehicle-callout';
        callout.hidden = true;
        this.labelLayer.append(callout);
        root.add(object);
        const text = calloutText(item);
        object.fill.userData = { id: comp.id, index };
        const frame = this.touchFrame(object);
        const entry = { item, text, object, frame, callout, rest: this.pose(comp.face, item.rest), out: this.pose(comp.face, item.out), t: 0, v: 0, laidT: 0, laidV: 0, partsT: 0, partsV: 0 };
        // Halbe Höhe im herausgezogenen Zustand, damit der Name darunter statt auf dem Gerät steht
        object.quaternion.copy(entry.out.q);
        object.updateWorldMatrix(true, true);
        entry.drop = -new T.Box3().setFromObject(object.fill, true).min.y + root.position.y;
        object.position.copy(entry.rest.p);
        object.quaternion.copy(entry.rest.q);
        object.updateWorldMatrix(true, true);
        entry.top = new T.Box3().setFromObject(object.fill, true).max.y - root.position.y;
        this.addMotionMarks(comp, entry, root);
        part.items.push(entry);
      });
      this.parts.set(comp.id, part);
    }

    // Unsichtbarer Rahmen um das ganze Gerät oder Teil als Tippfläche samt Lücken
    touchFrame(object) {
      const { T } = this;
      object.fill.geometry.computeBoundingBox();
      const { boundingBox } = object.fill.geometry;
      const frame = new T.Mesh(new T.BoxGeometry(...boundingBox.getSize(new T.Vector3()).addScalar(0.04).toArray()), new T.MeshBasicMaterial({ visible: false }));
      boundingBox.getCenter(frame.position);
      frame.userData = object.fill.userData;
      object.add(frame);
      return frame;
    }

    // Zubehör eines Geräts als einzelne Teile; gezeichnet wird es erst, wenn man das Gerät zum ersten Mal allein öffnet
    accessories(entry) {
      const { T, style, root } = this;
      entry.parts ??= (entry.item.parts || []).map(({ name, count, model }, part) => {
        const object = new ModelBuilder(T, style).model(model).build();
        object.halo = new T.Mesh(object.fill.geometry, style.halo);
        object.halo.visible = object.visible = false;
        object.add(object.halo);
        object.fill.userData = { ...entry.object.fill.userData, part };
        root.add(object);
        const callout = document.createElement('div');
        callout.className = 'vehicle-callout vehicle-callout-part';
        callout.hidden = true;
        this.labelLayer.append(callout);
        return { text: calloutText({ name, count }), object, frame: this.touchFrame(object), callout };
      });
      return entry.parts;
    }

    // Blauer Pfeil und gestrichelte Linien vom Fach zum Gerät, wie in einer Explosionszeichnung
    addMotionMarks(comp, entry, root) {
      const { T, style } = this;
      const [u0, u1, v0, v1] = comp.opening;
      const box = new T.Box3().setFromObject(entry.object.fill, true);
      const size = box.getSize(new T.Vector3());
      const yaw = FACE_YAW[comp.face];
      const right = new T.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
      const wide = (comp.face === 'C' || comp.face === 'D' ? size.z : size.x) * 0.45;
      const high = size.y * 0.42;
      const b = new ModelBuilder(T, style);
      const midU = Math.max(u0 + 0.05, Math.min(u1 - 0.05, entry.item.rest[0]));
      for (const [sx, sy] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
        const from = this.toLocal(comp.face, Math.max(u0, Math.min(u1, midU + sx * wide)), sy < 0 ? v0 + 0.02 : v1 - 0.02, comp.at);
        const to = entry.out.p.clone().addScaledVector(right, sx * wide).add(new T.Vector3(0, sy * high, 0));
        const steps = Math.max(4, Math.round(from.distanceTo(to) / 0.045));
        for (let i = 0; i < steps; i++) {
          b.line(from.clone().lerp(to, i / steps).toArray(), from.clone().lerp(to, (i + 0.55) / steps).toArray());
        }
      }

      // Pfeil über dem Gerät, von der Fachkante nach außen
      const shape = new T.Shape();
      [[0, -0.016], [0.2, -0.02], [0.2, -0.05], [0.32, 0], [0.2, 0.05], [0.2, 0.02], [0, 0.016]]
        .forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
      const base = this.toLocal(comp.face, midU, v1, (comp.at || 0) - 0.06);
      base.y = entry.out.p.y + size.y / 2 + 0.07;
      b.add(new T.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: false }), COLORS.arrow, base.toArray(), [0, yaw / DEG - 90, 0]);
      entry.marks = b.build();
      entry.marks.visible = false;
      root.add(entry.marks);
    }

    // ---------- Steuerung von außen ----------

    // Öffnet genau die genannten Fächer, alle anderen schließen sich; mit onlyItem kommt nur dieses Gerät heraus
    setOpen(ids, onlyItem = null) {
      this.onlyItem = onlyItem;
      this.parts.forEach((part, id) => { part.open = ids.includes(id); });
      this.wake();
    }

    // Sichtschutz beim Abfragen: { fachId: 'plain' | 'asked' }. Verdeckte Fächer zeigen auch keine Geräte.
    // Fächer mit Klappe oder Kiste sind schon zu und bekommen das Fragezeichen nur, wenn nach ihnen gefragt wird.
    setCovers(covers) {
      this.covers = covers;
      this.parts.forEach((part, id) => {
        const kind = (part.comp.flap || (part.comp.box && !part.comp.carrier)) && covers[id] === 'plain' ? null : covers[id];
        if (kind && !part.shields[kind]) part.shields[kind] = this.buildShields(part, kind === 'asked');
        Object.entries(part.shields).forEach(([key, meshes]) => meshes.forEach((mesh) => { mesh.visible = key === kind; }));
      });
      this.wake();
    }

    // Flächen mit Fragezeichen für alle Seiten eines Fachs, passend zu seinen Tippflächen
    buildShields(part, asked) {
      // Die Tippfläche liegt 3 cm vor der Seite: bei offenen Fächern zurück ins Gestell rücken
      const shields = part.planes.map((plane) => this.buildShield(plane, part.comp.flap ? -0.01 : -0.042, asked));
      // Im Innenraum steht oft etwas davor, z. B. die Wand der Sitzbank: Das gefragte Fach ist trotzdem ganz zu sehen
      if (asked && part.comp.cut !== undefined) shields.forEach((mesh) => this.bringForward(mesh));
      return shields;
    }

    // Zeichnet eine Fläche leicht durchscheinend vor allem, was davor steht; von hinten ist sie nicht zu sehen
    bringForward(mesh) {
      Object.assign(mesh.material, { depthTest: false, transparent: true, opacity: 0.88, side: this.T.FrontSide });
      mesh.renderOrder = 9;
    }

    // Fläche mit Fragezeichen über einer Tippfläche, um offset nach außen gerückt
    buildShield(plane, offset, asked) {
      const { T } = this;
      const { width, height } = plane.geometry.parameters;
      const texture = new T.CanvasTexture(shieldCanvas(width, height, asked));
      texture.colorSpace = T.SRGBColorSpace;
      texture.anisotropy = 4;
      const mesh = new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({ map: texture, side: T.DoubleSide }));
      mesh.position.copy(plane.position);
      mesh.rotation.copy(plane.rotation);
      mesh.translateZ(offset);
      this.root.add(mesh);
      return mesh;
    }

    // Macht Platten, Klappen und Kisten durchsichtig
    setGhost(on) {
      this.ghostGoal = on ? 1 : 0;
      this.wake();
    }

    // Markiert Fächer farbig: { fachId: '#RRGGBB' }
    highlight(marks) {
      this.parts.forEach((part, id) => part.planes.forEach((plane) => {
        plane.material.visible = Boolean(marks[id]);
        if (marks[id]) plane.material.color.set(marks[id]);
      }));
      this.wake();
    }

    // Hinterlegt ein Gerät oder mit partIndex ein Teil seines Zubehörs gelb; ohne Angabe wird die Markierung entfernt
    markItem(id = null, index = 0, partIndex = null) {
      const mark = ({ object, callout }, on) => {
        object.halo.visible = on;
        object.fill.material.uniforms.marked.value = on ? 1 : 0;
        callout.classList.toggle('marked', on);
      };
      this.parts.forEach((part) => part.items.forEach((entry, i) => {
        const on = part.comp.id === id && i === index;
        mark(entry, on && partIndex === null);
        entry.parts?.forEach((piece, k) => mark(piece, on && partIndex === k));
      }));
      this.wake();
    }

    // Fährt die Kamera vor ein Fach; front zeigt es mittig und fast gerade oder unter dem Winkel aus den Daten, ohne Platz für Geräte; view ersetzt den Ausschnitt aus den Daten
    focus(id, front = false, view = null) {
      const { comp } = this.parts.get(id);
      const [u0, u1, v0, v1] = comp.opening;
      const at = comp.at || 0;
      // Abstand der Schnittebene für eine Zielebene in dieser Tiefe
      const clip = (depth) => comp.cut === undefined ? {} : { clip: depth - comp.cut };
      if (front) {
        const c = this.toLocal(comp.face, (u0 + u1) / 2, (v0 + v1) / 2, comp.at);
        this.moveTo({ yaw: FACE_YAW[comp.face] + (comp.view?.[3] * DEG || 0.18), pitch: 0.1, x: c.x, y: c.y, z: c.z, dist: Math.max(2.6, this.fitDistance(0.5)), ...clip(at) });
        return;
      }
      // Ausschnitt aus der Größe des Fachs, bei langen oder vielen Geräten aus den Daten
      const [u, v, radius, turn = 0.5 / DEG, pitch = 0.16] = view || comp.view || [(u0 + u1) / 2, (v0 + v1) / 2 + 0.2, 0.32 + (u1 - u0) * 0.55];
      const p = this.toLocal(comp.face, u, v, at - 0.28);
      const goal = { yaw: FACE_YAW[comp.face] + turn * DEG, pitch, x: p.x, y: p.y, z: p.z, dist: this.fitDistance(radius), ...clip(at - 0.28) };
      this.moveTo({ ...goal, ...this.fitOut(goal, this.parts.get(id).items) });
    }

    // Mitte und Abstand, bei denen alle herausgezogenen Geräte ganz im Bild sind; passt schon alles, bleibt der Blick
    fitOut({ yaw, pitch, x, y, z, dist }, items) {
      const { T } = this;
      const [right, up, toward] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((axis) => new T.Vector3(...axis).applyQuaternion(turned(T, yaw, -pitch)));
      const center = new T.Vector3(x, y, z);
      const tall = Math.tan(this.camera.fov * DEG / 2);
      const half = [tall * this.camera.aspect, tall]; // halbe Breite und Höhe des Bildes im Abstand 1
      const reach = half.map(() => ({ max: -Infinity, min: Infinity }));
      const v = new T.Vector3();
      for (const { object, out } of items) {
        const matrix = new T.Matrix4().compose(out.p, out.q, object.scale);
        const { position } = object.fill.geometry.attributes;
        for (let i = 0; i < position.count; i++) {
          v.fromBufferAttribute(position, i).applyMatrix4(matrix).add(this.root.position).sub(center);
          const near = v.dot(toward); // was näher an der Kamera ist, braucht mehr Platz
          [right, up].forEach((axis, k) => {
            const side = v.dot(axis);
            reach[k].max = Math.max(reach[k].max, side + near * half[k]);
            reach[k].min = Math.min(reach[k].min, side - near * half[k]);
          });
        }
      }
      if (reach.every(({ max, min }, k) => max <= dist * half[k] && -min <= dist * half[k])) return {};
      const room = [half[0] * 0.96, half[1] * 0.92]; // Rand, unten steht der Name
      const far = Math.max(dist, ...reach.map(({ max, min }, k) => (max - min) / 2 / room[k]));
      // So wenig wie möglich zur Seite und nach oben oder unten rücken
      const shift = reach.map(({ max, min }, k) => Math.max(max - far * room[k], Math.min(0, min + far * room[k])));
      center.addScaledVector(right, shift[0]).addScaledVector(up, shift[1]);
      return { x: center.x, y: center.y, z: center.z, dist: far };
    }

    // Ganzer Container von schräg vorn, ein Gerätefach am Fahrzeug wie dort
    resetView() {
      if (this.vehicle) {
        const { yaw, pitch } = this.movedView({ ...this.view, ...this.around.area.view });
        this.moveTo({ yaw, pitch, ...this.placeView(yaw, pitch) });
        return;
      }
      this.moveTo(this.startView());
    }

    // Blick, mit dem die eigene Ansicht beginnt
    startView() {
      return { yaw: this.unit.yaw ?? 0.6, pitch: this.unit.pitch ?? 0.2, ...this.wholeView() };
    }

    // Mitte und Abstand für das Fach am Fahrzeug, derselbe Ausschnitt wie beim ganzen Fahrzeug
    placeView(yaw, pitch) {
      const [x0, x1, y0, y1, z0, z1] = this.around.area.view.box;
      const [a, b] = [[x0, y0, z0], [x1, y1, z1]].map(([x, y, z]) => this.movedView({ x, y, z, yaw: 0 }));
      return this.boxView(['x', 'y', 'z'].flatMap((key) => [Math.min(a[key], b[key]), Math.max(a[key], b[key])]), yaw, pitch);
    }

    // Mitte und Abstand für den ganzen Container; radius gilt für die Maße des RC4 und wächst mit der Größe
    wholeView(radius = this.unit.radius ?? 1.08) {
      const { width } = this.unit.size;
      const reach = this.unit.swing ? 0.5 : 0; // Platz für die Schwenkwand vor dem Fach
      const depth = this.unit.size.depth + reach;
      const height = this.top;
      // Flache Container füllen im Hochformat die Breite, deshalb zählt auch die Grundfläche allein
      const scale = Math.max(Math.hypot(width, height, depth) / Math.hypot(1.2, 1.65, 0.8), Math.hypot(width, depth) / Math.hypot(1.2, 0.8));
      return { x: 0, y: 0.93 * height / 1.65, z: reach / 2, dist: this.fitDistance(radius * scale) };
    }

    // Mitte und Abstand, bei denen ein Quader aus dieser Richtung ganz ins Bild passt
    boxView([x0, x1, y0, y1, z0, z1], yaw, pitch) {
      const [x, y, z] = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
      const tall = Math.tan(this.camera.fov * DEG / 2);
      const wide = tall * this.camera.aspect;
      let dist = 0;
      for (const cx of [x0, x1]) for (const cy of [y0, y1]) for (const cz of [z0, z1]) {
        const flat = (cx - x) * Math.sin(yaw) + (cz - z) * Math.cos(yaw);
        const near = flat * Math.cos(pitch) + (cy - y) * Math.sin(pitch);
        const right = Math.abs((cx - x) * Math.cos(yaw) - (cz - z) * Math.sin(yaw));
        const up = Math.abs((cy - y) * Math.cos(pitch) - flat * Math.sin(pitch));
        dist = Math.max(dist, near + right / wide, near + up / tall);
      }
      return { x, y, z, dist: dist * 1.06 };
    }

    // Ganzer Container von der Seite, auf der man gerade steht; wide zeigt alle Geräte, am Fahrzeug nebeneinander davor
    showAll(wide = false) {
      if (wide && this.around) { this.layOut(); return; }
      if (this.vehicle) {
        this.moveTo({ yaw: this.goal.yaw, pitch: 0.2, ...this.placeView(this.goal.yaw, 0.2) });
        return;
      }
      this.moveTo({ yaw: this.goal.yaw, pitch: this.unit.pitch ?? (wide ? 0.3 : 0.2), ...this.wholeView(wide ? 1.55 : undefined) });
    }

    // Legt alle Geräte ohne Überdeckung vor ein helles Tuch zwischen Kamera und Fahrzeug und rückt die Kamera passend davor
    layOut() {
      const { yaw, pitch } = this.vehicle ? this.movedView({ ...this.view, ...this.around.area.view }) : this.startView();
      const center = this.vehicle ? this.placeView(yaw, pitch) : this.wholeView();
      const cells = [...this.parts.values()].flatMap((part) => part.items.map((entry) => this.layCell(entry, part.comp.face, entry.out.q)));
      const [freeWidth, freeHeight] = this.freeShare();
      const { width, height } = placeInRows(cells, (this.camera.aspect * freeWidth) / freeHeight);
      this.unpacked = null;
      this.spread(cells, { yaw, pitch, center, width, height });
    }

    // Legt ein Gerät mit seinem Zubehör genauso hin, jedes Teil mit seinem Namen darunter
    unpack(id, index) {
      const { comp, items } = this.parts.get(id);
      const entry = items[index];
      const [u0, u1, v0, v1] = comp.opening;
      const main = this.layCell(entry, comp.face, entry.out.q);
      const largest = Math.max(main.size.x, main.size.y);
      const cells = [main, ...this.accessories(entry).map((piece) => {
        const cell = this.layCell(piece, 'A', new this.T.Quaternion());
        // Kleine Teile größer zeichnen, sonst erkennt man sie neben dem Gerät nicht
        const scale = Math.min(MAX_PART_SCALE, Math.max(1, PART_SHARE * largest / Math.max(cell.size.x, cell.size.y)));
        return { ...cell, scale, size: cell.size.multiplyScalar(scale), middle: cell.middle.multiplyScalar(scale) };
      })];

      // Platz für die Namen: Sie sind auf dem Bildschirm immer gleich groß, in Metern hängt das vom Abstand ab
      const dense = cells.length > 8 && this.host.clientWidth < 500;
      this.labelLayer.classList.toggle('vehicle-callouts-dense', dense);
      const space = dense ? 3 : 10;
      const labels = cells.map(({ entry: { callout, text } }) => {
        const { hidden } = callout;
        callout.hidden = false;
        callout.textContent = text;
        const size = [callout.offsetWidth + space, callout.offsetHeight + space];
        callout.hidden = hidden;
        return size;
      });
      const [freeWidth, freeHeight] = this.freeShare();
      let meter = 0; // Meter je Bildpunkt
      let whole;
      for (let round = 0; round < 8; round++) {
        cells.forEach((cell, i) => {
          const [w, h] = labels[i].map((px) => px * meter);
          cell.width = Math.max(cell.size.x + LAY_GAP / 2, w);
          cell.height = cell.size.y + h + LAY_GAP / 2;
          cell.label = h;
        });
        whole = placeInRows(cells, (this.camera.aspect * freeWidth) / freeHeight);
        meter = whole.height / freeHeight / Math.max(1, this.host.clientHeight);
      }
      cells.forEach((cell) => { cell.y += cell.label / 2; });
      this.unpacked = entry;
      this.spread(cells, { yaw: FACE_YAW[comp.face] + 0.02, pitch: 0.06, center: this.toLocal(comp.face, (u0 + u1) / 2, (v0 + v1) / 2, comp.at), ...whole });
      this.labelLayer.classList.toggle('vehicle-callouts-dense', dense); // spread hat die Kennung entfernt
    }

    // Lage und Maße eines Geräts oder Teils, von schräg vorn auf die Seite face, auf der es herauskommt
    layCell(entry, face, turn) {
      const { T } = this;
      const { object } = entry;
      const q = turned(T, 0.35, -0.2).invert().multiply(turned(T, FACE_YAW[face], 0).invert()).multiply(turn);
      object.position.set(0, -this.root.position.y, 0);
      object.quaternion.copy(q);
      object.scale.setScalar(1);
      object.updateWorldMatrix(true, true);
      const box = new T.Box3().setFromObject(object.fill, true);
      const size = box.getSize(new T.Vector3());
      const gap = LAY_GAP + size.z * 0.15; // tiefe Geräte ragen zur Kamera und wirken dadurch größer
      return { entry, q, size, middle: box.getCenter(new T.Vector3()), width: size.x + gap, height: size.y + gap, label: 0, scale: 1 };
    }

    // Verteilt die Zellen vor dem Tuch und rückt die Kamera davor
    spread(cells, { yaw, pitch, center, width, height }) {
      const { T } = this;
      const facing = turned(T, yaw, -pitch);
      const [right, up, toward] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((axis) => new T.Vector3(...axis).applyQuaternion(facing));

      // Das Tuch steht vor dem Fahrzeug samt allem, was herausragt; davor schweben die Geräte mit ihrer Mitte in einer Ebene
      const target = new T.Vector3(center.x, center.y, center.z);
      const reach = Math.max(...this.outerPoints().map((point) => point.sub(target).dot(toward)));
      const deepest = Math.max(...cells.map(({ size }) => size.z)) / 2;
      const cloth = target.clone().addScaledVector(toward, reach + 0.3);
      target.copy(cloth).addScaledVector(toward, deepest + 0.05);
      for (const { entry, q, size, middle, x, y, scale } of cells) {
        entry.laid = {
          p: target.clone().addScaledVector(right, x - middle.x).addScaledVector(up, y - middle.y).addScaledVector(toward, -middle.z),
          q: facing.clone().multiply(q),
          scale
        };
        entry.laid.p.y -= this.root.position.y;
        entry.laidDrop = size.y / 2 - middle.y;
      }
      this.cloth ??= new T.Mesh(undefined, new T.MeshBasicMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0 }));
      this.cloth.geometry.dispose();
      this.cells = cells;
      const dist = this.laidDistance();
      const behind = 1 + (deepest + 0.05) / dist; // weiter hinten wirkt das Tuch kleiner
      this.cloth.geometry = new T.PlaneGeometry(width * behind + 0.1, height * behind + 0.1);
      this.cloth.position.copy(cloth);
      this.cloth.quaternion.copy(facing);
      this.scene.add(this.cloth);

      this.moveTo({ yaw, pitch, x: target.x, y: target.y, z: target.z, dist });
      this.laid = this.goal.dist;
    }

    // Anteil der Breite und Höhe, der neben der Werkzeugleiste und dem ✕ frei bleibt
    freeShare() {
      const { clientWidth, clientHeight } = this.host;
      return [Math.max(0.5, 1 - 92 / clientWidth), Math.max(0.5, 1 - 28 / clientHeight)];
    }

    // Abstand, bei dem alle nebeneinander liegenden Geräte ganz zu sehen sind
    laidDistance() {
      const [freeWidth, freeHeight] = this.freeShare();
      const tall = Math.tan(this.camera.fov * DEG / 2);
      return Math.max(...this.cells.map(({ x, y, size, label }) => size.z / 2 + Math.max(
        (Math.abs(x) + size.x / 2) / (tall * this.camera.aspect * freeWidth),
        (Math.abs(y - label / 2) + (size.y + label) / 2) / (tall * freeHeight))));
    }

    // Äußerste Punkte von Fahrzeug oder Kabine und den herausgezogenen Geräten
    outerPoints() {
      const { T } = this;
      // Die Kabine reicht mit offenen Türen über ihre Maße hinaus
      const { width, height, depth } = this.vehicle?.unit.size || {};
      const { min, max } = this.vehicle ? { min: new T.Vector3(-width / 2, 0, -depth / 2), max: new T.Vector3(width / 2, height, depth / 2) }
        : new T.Box3().setFromObject(this.body);
      const corners = [min.x, max.x].flatMap((x) => [min.y, max.y].flatMap((y) => [min.z, max.z].map((z) => {
        const p = this.vehicle ? this.movedView({ x, y, z, yaw: 0 }) : { x, y, z };
        return new T.Vector3(p.x, p.y, p.z);
      })));
      return [...corners, ...[...this.parts.values()].flatMap((part) => part.items.map((entry) => entry.out.p.clone()))];
    }

    // Kameraziel setzen; dreht auf dem kürzeren Weg. Nebeneinander liegende Geräte kehren dabei zurück, nur spread legt sie wieder hin
    moveTo(goal) {
      this.laid = 0;
      this.labelLayer.classList.remove('vehicle-callouts-dense');
      const turn = Math.PI * 2;
      const delta = ((goal.yaw - this.view.yaw + Math.PI) % turn + turn) % turn - Math.PI;
      this.goal = { clip: 30, ...goal, yaw: this.view.yaw + delta };
      this.wake();
    }

    // Abstand, bei dem eine Kugel mit diesem Radius ganz ins Bild passt
    fitDistance(radius) {
      const half = this.camera.fov * DEG / 2;
      const side = Math.atan(Math.tan(half) * this.camera.aspect);
      return radius / Math.sin(Math.min(half, side * 1.18));
    }

    // Größter Abstand beim Zoomen
    maxDistance() {
      return Math.max(this.fitDistance(this.vehicle ? 5 : 1.9), this.laid);
    }

    // ---------- Eingabe ----------

    // Ein Finger dreht, zwei Finger zoomen, kurzes Tippen wählt ein Fach
    bindInput() {
      const pointers = new Map();
      this.input = new AbortController(); // nimmt mit pause() alle Eingaben weg
      const { signal } = this.input;
      let moved = 0;
      let pressed = 0; // Zeitpunkt des Aufsetzens
      let pinch = 0;
      const spread = () => {
        const [a, b] = [...pointers.values()];
        return Math.hypot(a.x - b.x, a.y - b.y);
      };
      const zoom = (factor) => {
        this.goal.dist = Math.max(1.3, Math.min(this.maxDistance(), this.goal.dist * factor));
        this.wake();
      };
      this.canvas.addEventListener('pointerdown', (e) => {
        this.canvas.setPointerCapture(e.pointerId);
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.size === 1) { moved = 0; pressed = e.timeStamp; }
        if (pointers.size === 2) { pinch = spread(); moved = 99; }
      }, { signal });
      this.canvas.addEventListener('pointermove', (e) => {
        const last = pointers.get(e.pointerId);
        if (!last) return;
        const dx = e.clientX - last.x;
        const dy = e.clientY - last.y;
        last.x = e.clientX;
        last.y = e.clientY;
        moved += Math.abs(dx) + Math.abs(dy);
        if (pointers.size === 1 && moved > 6) {
          this.goal.yaw -= dx * 0.0085;
          this.goal.pitch = Math.max(-0.1, Math.min(1.25, this.goal.pitch + dy * 0.006));
          this.wake();
        } else if (pointers.size === 2) {
          const now = spread();
          if (pinch > 0 && now > 0) zoom(pinch / now);
          pinch = now;
        }
      }, { signal });
      const release = (e) => {
        const tapped = pointers.size === 1 && moved <= 6 && e.type === 'pointerup';
        pointers.delete(e.pointerId);
        if (!tapped) return;
        const hit = this.pick(e.clientX, e.clientY);
        if (hit?.tap) hit.tap();
        else if (hit) this.onPick(hit.id, hit.index, hit);
        else if (e.timeStamp - pressed < 400) this.onPick(null, this.hitsBody(e.clientX, e.clientY)); // kurzer Tipp daneben, kein Festhalten
      };
      this.canvas.addEventListener('pointerup', release, { signal });
      this.canvas.addEventListener('pointercancel', release, { signal });
      this.canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.003));
      }, { passive: false, signal });
    }

    // Zubehörteile, die gerade neben ihrem Gerät liegen
    laidParts(entry) {
      return this.laid && entry === this.unpacked ? entry.parts : [];
    }

    // Gerät oder Fach unter dem Finger als { id, index }, beim Zubehör mit part, die offene Tür am Fahrzeug als { id: null, door: true }, ein anderer Bereich wie in pickNeighbour. Ein Gerät zählt, wenn es zu sehen ist, auch in seinem Fach;
    // knapp daneben reicht, weil manche Geräte schmal sind. Bei Geräten, die draußen sind, zählt der ganze Rahmen samt Lücken.
    pick(clientX, clientY) {
      const parts = [...this.parts.values()];
      const items = parts.filter((part) => !this.covers[part.comp.id]).flatMap((part) => part.items.flatMap((entry) =>
        [entry, ...this.laidParts(entry)].map(({ object }) => object.fill)));
      const crates = parts.filter((part) => part.crate && !this.covers[part.comp.id]).map((part) => part.crate.fill); // von allen Seiten antippbar
      if (!this.laid) items.push(...parts.filter((part) => part.comp.flap?.model).map((part) => part.flap.inner.fill));
      const walls = this.laid ? [this.cloth] : [this.body, ...(this.vehicle ? [this.vehicle.base] : []), ...(this.ghostGoal ? [] : this.ghostGroups())].map((group) => group.fill);
      // Ein zweiter Eingang: Die offene Tür verdeckt, was dahinter liegt
      const doors = this.vehicle && this.around.area.bay.only ? this.around.stage.doors.get(this.around.area.id).leaves.map(({ object }) => object.fill) : [];
      if (doors.includes(this.hit(clientX, clientY, [...items, ...crates, ...walls, ...doors])?.object)) return { id: null, door: true };
      let crate = null; // Kisten zählen erst, wenn kein Gerät getroffen ist
      for (const [dx, dy] of [[0, 0], [0, -7], [0, 7], [-7, 0], [7, 0]]) {
        const found = this.hit(clientX + dx, clientY + dy, [...items, ...crates, ...walls])?.object.userData;
        if (found?.index !== undefined || found?.lid) return found;
        crate = crate || (found?.id && found);
      }
      const frames = parts.flatMap((part) => part.items.filter((entry) => part.open && entry.t > 0.8 && entry.object.visible).flatMap((entry) => [entry, ...this.laidParts(entry)].map(({ frame }) => frame)));
      const framed = this.hit(clientX, clientY, [...frames, ...crates, ...walls])?.object.userData;
      if (framed?.id || crate) return framed?.id ? framed : crate;
      if (this.laid) return undefined; // neben den Geräten liegt nur das Tuch
      const own = this.hit(clientX, clientY, parts.flatMap((part) => [...part.planes, ...(part.touch ? [part.touch] : [])]));
      return this.pickNeighbour(clientX, clientY, own?.distance) || own?.object.userData;
    }

    // Anderer Bereich des Fahrzeugs unter dem Finger als { id: null, area, comp }, wenn davor nichts vom offenen Fach liegt; before: Abstand zum Fach dahinter
    pickNeighbour(clientX, clientY, before = Infinity) {
      if (!this.vehicle) return null;
      const { id: open } = this.around.area;
      const leaves = this.vehicle.doors.get(open).leaves.map(({ object }) => object.fill);
      const found = this.hit(clientX, clientY, [...this.vehicle.planes, ...leaves, this.body.fill]);
      const { id, index } = found?.object.userData || {};
      return id && id !== open && found.distance < before ? { id: null, area: id, comp: index } : null;
    }

    // true, wenn in einer eigenen Ansicht ohne Fahrzeug die Kabine, der Container oder die Haspel unter dem Finger liegt
    hitsBody(clientX, clientY) {
      return !this.vehicle && !this.laid && Boolean(this.hit(clientX, clientY, [this.body, ...this.ghostGroups()].map((group) => group.fill)));
    }

    // Vorderster Treffer unter dem Finger
    hit(clientX, clientY, objects) {
      const { T } = this;
      const box = this.canvas.getBoundingClientRect();
      const ray = new T.Raycaster();
      ray.near = this.camera.near;
      ray.setFromCamera(new T.Vector2(((clientX - box.left) / box.width) * 2 - 1, 1 - ((clientY - box.top) / box.height) * 2), this.camera);
      return ray.intersectObjects(objects, false)[0];
    }

    // ---------- Zeichnen ----------

    resize() {
      const w = Math.max(1, this.host.clientWidth);
      const h = Math.max(1, this.host.clientHeight);
      const before = this.fitDistance(1);
      const size = this.renderer.getSize(new this.T.Vector2());
      const same = size.x === w && size.y === h;
      if (same && Math.abs(this.camera.aspect - w / h) < 0.001) return; // Beobachter meldet sich auch ohne Änderung
      this.endFade();
      if (!same) this.renderer.setSize(w, h, false);
      this.setRatio(this.renderer.getPixelRatio()); // scharf wird es erst im Stillstand, sonst springt das Bild mitten in der Bewegung
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      // Bildausschnitt beibehalten, wenn sich die Höhe der Leiste darunter ändert
      const whole = this.laid > 0 && this.goal.dist === this.laid; // Alles heraus, noch nicht selbst gezoomt
      const scale = whole ? this.laidDistance() / this.laid : this.fitDistance(1) / before;
      this.view.dist *= scale;
      this.goal.dist *= scale;
      if (whole) this.laid = this.goal.dist;
      if (whole && this.unpacked) this.unpackAgain();
      // Sofort zeichnen: Die Größenänderung leert das Bild, sonst blitzt der Hintergrund auf
      this.update(0);
      this.renderer.render(this.scene, this.camera);
      this.wake();
    }

    // Verteilt Gerät und Zubehör nach einer Größenänderung neu; liegt schon alles, springt der Blick gleich mit
    unpackAgain() {
      const still = this.unpacked.laidT > 0.98;
      const [id, part] = [...this.parts].find(([, { items }]) => items.includes(this.unpacked));
      this.unpack(id, part.items.indexOf(this.unpacked));
      if (still) Object.assign(this.view, this.goal);
    }

    // Stellt die Auflösung ein; die Striche behalten ihre Breite
    setRatio(ratio) {
      if (this.renderer.getPixelRatio() !== ratio) this.renderer.setPixelRatio(ratio);
      this.renderer.getDrawingBufferSize(this.style.screen.value);
      this.style.pixel.value = ratio;
    }

    // Senkt die Auflösung in Bewegung, wenn zehn Bilder im Schnitt länger als 24 ms brauchen
    checkSpeed(ms) {
      if (ms > 250) return; // Pause, kein langsames Bild
      this.times.push(ms);
      if (this.times.length < 10) return;
      if (this.times.reduce((sum, v) => sum + v) > 240) motionRatio = Math.max(COARSE, motionRatio - 0.25);
      this.times = [];
    }

    // Startet das Zeichnen; es endet von selbst, sobald nichts mehr in Bewegung ist (schont den Akku)
    wake() {
      if (this.frame || this.disposed || this.paused) return;
      clearTimeout(this.sharpen);
      this.lastTime = 0;
      this.times = [];
      this.frame = requestAnimationFrame((now) => this.tick(now));
    }

    tick(now) {
      this.frame = 0;
      const dt = this.lastTime ? Math.min(0.04, (now - this.lastTime) / 1000) : 1 / 60;
      if (this.lastTime) this.checkSpeed(now - this.lastTime);
      const moving = this.update(dt);
      if (moving) {
        this.endFade();
        this.setRatio(motionRatio);
      }
      this.renderer.render(this.scene, this.camera);
      this.placeCallouts();
      if (moving && !this.disposed) {
        this.lastTime = now;
        this.frame = requestAnimationFrame((t) => this.tick(t));
      } else if (this.renderer.getPixelRatio() !== SHARP) {
        // Erst kurz nach dem Stillstand scharf stellen, sonst hakt das Ende der Bewegung
        this.sharpen = setTimeout(() => this.sharpenImage(), 120);
      }
    }

    // Zeichnet das ruhende Bild scharf; das gröbere liegt noch darüber und blendet aus, damit nichts springt
    sharpenImage() {
      this.endFade();
      const { canvas } = this;
      const fade = document.createElement('canvas');
      fade.className = 'vehicle-fade';
      fade.setAttribute('aria-hidden', 'true');
      [fade.width, fade.height] = [canvas.width, canvas.height];
      this.renderer.render(this.scene, this.camera); // die Kopie gelingt nur direkt nach dem Zeichnen
      fade.getContext('2d').drawImage(canvas, 0, 0);
      canvas.after(fade);
      this.fade = fade;
      this.setRatio(SHARP);
      this.renderer.render(this.scene, this.camera);
      fade.addEventListener('animationend', () => fade.remove());
    }

    // Entfernt das ausblendende Bild, sobald sich wieder etwas bewegt
    endFade() {
      this.fade?.remove();
      this.fade = null;
    }

    // Bewegt Kamera, Klappen und Geräte einen Schritt weiter; false, wenn alles ruht
    update(dt) {
      let moving = false;
      const ease = this.reduceMotion ? 1 : 1 - Math.exp(-dt * 7);
      for (const key of Object.keys(this.view)) {
        const gap = this.goal[key] - this.view[key];
        if (Math.abs(gap) > 0.0008) moving = true;
        this.view[key] += Math.abs(gap) > 0.0008 ? gap * ease : gap;
      }
      const { yaw, pitch, dist, x, y, z, clip } = this.view;
      this.camera.position.set(x + Math.sin(yaw) * Math.cos(pitch) * dist, y + Math.sin(pitch) * dist, z + Math.cos(yaw) * Math.cos(pitch) * dist);
      this.camera.lookAt(x, y, z);
      // Feder mit leichtem Überschwingen; stiff bestimmt das Tempo
      const spring = (state, posKey, velKey, target, stiff = 95) => {
        if (this.reduceMotion) { state[posKey] = target; return; }
        state[velKey] += ((target - state[posKey]) * stiff - state[velKey] * Math.sqrt(stiff) * 1.436) * dt;
        state[posKey] += state[velKey] * dt;
        if (Math.abs(target - state[posKey]) < 0.001 && Math.abs(state[velKey]) < 0.01) state[posKey] = target;
        else moving = true;
      };
      if (this.moveParts(spring)) moving = true;
      // Was weiter als clip vor dem Ziel liegt, wird abgeschnitten, damit es das Fach nicht verdeckt; Geräte draußen bleiben ganz
      this.camera.near = Math.max(0.4, Math.min(dist - clip, this.nearestOut()));
      this.camera.updateProjectionMatrix();

      // Tuch hinter nebeneinander liegenden Geräten
      if (this.cloth) {
        const gap = (this.laid ? 0.88 : 0) - this.cloth.material.opacity;
        if (Math.abs(gap) > 0.005) moving = true;
        this.cloth.material.opacity += Math.abs(gap) > 0.005 ? gap * ease : gap;
        this.cloth.visible = this.cloth.material.opacity > 0;
      }

      // „Durchblick“: Platten, Klappen und Kisten ein- oder ausblenden
      const ghostGap = this.ghostGoal - this.ghost;
      if (Math.abs(ghostGap) > 0.005) moving = true;
      this.ghost += Math.abs(ghostGap) > 0.005 ? ghostGap * ease : ghostGap;
      this.ghostGroups().forEach((group) => {
        const ghost = this.ghost * (1 - (group.ajar || 0)); // offene Türen und Klappen verdecken nichts und bleiben fest
        const { material } = group.fill;
        material.transparent = ghost > 0.01;
        material.depthWrite = !material.transparent;
        material.uniforms.opacity.value = 1 - ghost * 0.88;
        if (group.veil) group.veil.visible = material.transparent;
        if (group.hull) group.hull.visible = !material.transparent; // sonst scheint der Umriss dunkel durch
        group.lines.material.uniforms.opacity.value = 1 - ghost * 0.55;
        group.decals.forEach((mesh) => { mesh.material.opacity = 1 - ghost * 0.88; });
      });
      return moving;
    }

    // Abstand der Kamera zur vordersten Ecke aller herausgenommenen Geräte, in Blickrichtung gemessen
    nearestOut() {
      const { T, camera } = this;
      camera.updateMatrixWorld();
      const matrix = new T.Matrix4();
      const corner = new T.Vector3();
      let near = Infinity;
      this.parts.forEach((part) => part.items.forEach((entry) => {
        if (entry.t < 0.02) return;
        for (const { object: { fill } } of [entry, ...(entry.partsT > 0.02 ? entry.parts : [])]) {
          fill.updateWorldMatrix(true, false);
          matrix.multiplyMatrices(camera.matrixWorldInverse, fill.matrixWorld);
          if (!fill.geometry.boundingBox) fill.geometry.computeBoundingBox();
          const { min, max } = fill.geometry.boundingBox;
          for (const x of [min.x, max.x]) for (const y of [min.y, max.y]) for (const z of [min.z, max.z]) near = Math.min(near, -corner.set(x, y, z).applyMatrix4(matrix).z);
        }
      }));
      return near - 0.02; // Platz für den Umriss
    }

    // Teile, die „Durchblick“ durchsichtig macht
    ghostGroups() {
      return [this.panels, this.shelves, ...(this.vehicle ? this.vehicle.ghostGroups() : []), ...[...this.parts.values()].flatMap((part) => [part.flap?.inner, part.crate]).filter(Boolean)];
    }

    // Bewegt Klappen, Kisten und Geräte; true, wenn noch ein Gerät auf seinen Einsatz wartet
    moveParts(spring) {
      let waiting = false;
      if (this.vehicle) {
        this.vehicle.ghost = this.ghost;
        this.vehicle.moveParts(spring);
      }
      this.parts.forEach((part) => {
        const itemsHome = part.items.every((entry) => entry.t < 0.25);
        if (part.flap) {
          spring(part, 'flapT', 'flapV', part.open || !itemsHome ? 1 : 0);
          part.flap.inner.rotation.x = Math.max(0, part.flapT) * (part.comp.flap.turn || 172) * DEG;
        }
        if (part.crate) {
          spring(part, 'crateT', 'crateV', part.open || !itemsHome ? 1 : 0);
          part.crate.position.copy(part.crate.home).addScaledVector(part.crate.pull, part.crateT);
        }
        if (part.strap) part.strap.visible = !part.open && itemsHome && !this.covers[part.comp.id];
        // Geräte kommen erst, wenn Klappe oder Kiste fast offen ist, und leicht versetzt nacheinander
        part.items.forEach((entry, i) => {
          const ready = (!part.flap || part.flapT > 0.7) && (!part.crate || part.crateT > 0.7);
          const previous = part.items[i - 1];
          const wanted = part.open && (this.onlyItem === null || this.onlyItem === i);
          const go = wanted && ready && (this.onlyItem !== null || !previous || previous.t > 0.3);
          if (wanted && !go) waiting = true;
          spring(entry, 't', 'v', go ? 1 : 0);
          const out = { p: entry.out.p, q: entry.out.q };
          if (entry.laid) {
            spring(entry, 'laidT', 'laidV', this.laid && (!this.unpacked || this.unpacked === entry) ? 1 : 0);
            out.p = out.p.clone().lerp(entry.laid.p, entry.laidT);
            out.q = out.q.clone().slerp(entry.laid.q, Math.max(0, Math.min(1, entry.laidT)));
          }
          const host = part.items[entry.item.on];
          if (host) {
            // Liegt auf einem anderen Gerät und folgt ihm, bis es selbst herauskommt
            const turn = host.object.quaternion.clone().multiply(host.rest.q.clone().invert());
            entry.object.position.copy(entry.rest.p).sub(host.rest.p).applyQuaternion(turn).add(host.object.position).lerp(out.p, entry.t);
            entry.object.quaternion.copy(turn).multiply(entry.rest.q).slerp(out.q, Math.max(0, Math.min(1, entry.t)));
          } else {
            entry.object.position.lerpVectors(entry.rest.p, out.p, entry.t);
            // Solange das Gerät in der Kiste liegt, fährt es mit ihr mit
            if (part.crate) entry.object.position.addScaledVector(part.crate.pull, part.crateT * (1 - entry.t));
            entry.object.quaternion.slerpQuaternions(entry.rest.q, out.q, Math.max(0, Math.min(1, entry.t)));
          }
          const shown = !this.covers[part.comp.id];
          entry.object.visible = shown;
          entry.marks.visible = shown && go && entry.t > 0.85 && !(entry.laidT > 0.1);
          if (entry.parts) {
            // Das Zubehör kommt aus dem Gerät, wenn es fast draußen ist, und verschwindet vor dem Einräumen
            const unpack = go && this.laid > 0 && this.unpacked === entry;
            if (unpack && entry.t <= 0.8) waiting = true;
            spring(entry, 'partsT', 'partsV', unpack && entry.t > 0.8 ? 1 : 0);
            const size = Math.max(0, entry.partsT);
            for (const { object, laid } of entry.parts) {
              object.visible = shown && size > 0.02;
              if (!object.visible) continue;
              object.position.lerpVectors(entry.object.position, laid.p, size);
              object.quaternion.copy(laid.q);
              object.scale.setScalar(Math.max(0.02, size) * laid.scale);
            }
          }
        });
      });
      return waiting;
    }

    // Setzt die Namen an die ausgefahrenen Geräte
    placeCallouts() {
      const { T } = this;
      const labels = [];
      const view = new T.Vector3(Math.sin(this.view.yaw), 0, Math.cos(this.view.yaw));
      const openCount = [...this.parts.values()].filter((part) => part.open).length;
      this.parts.forEach((part) => {
        const yaw = FACE_YAW[part.comp.face];
        const facing = view.x * Math.sin(yaw) + view.z * Math.cos(yaw) > 0.25;
        part.items.forEach((entry) => {
          // Sind viele Fächer offen, steht je Fach nur die Fachnummer dort, sonst überdecken sich die Namen
          const crowded = openCount > 1;
          // Bei mehr als sechs Geräten in einem Fach steht der Name nur am gewählten
          const single = part.items.length <= 6 || this.onlyItem !== null;
          // Liegt alles nebeneinander, steht der Name nur am gewählten Gerät, beim Zubehör an jedem Teil
          const unpacked = this.laid > 0 && this.unpacked === entry;
          const named = this.laid ? unpacked || entry.object.halo.visible : facing && (crowded ? entry === part.items[0] : single);
          const show = !this.covers[part.comp.id] && part.open && entry.t > 0.8 && named;
          labels.push(this.placeCallout(entry, show, crowded && !this.laid ? part.comp.name || part.comp.id : entry.text, this.laid ? entry.laidDrop : entry.drop));
          entry.parts?.forEach((piece) => labels.push(this.placeCallout(piece, show && unpacked && entry.partsT > 0.8, piece.text, piece.laidDrop)));
        });
      });
      const shown = labels.filter(Boolean);
      this.spreadCallouts(shown);
      shown.forEach(({ callout, x, y }) => { callout.style.transform = `translate(-50%, 0) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; });
    }

    // Schiebt Namen auseinander, die sich überdecken: jeweils beide gleich weit auf dem kürzeren Weg, nie aus dem Bild
    spreadCallouts(labels) {
      const GAP = 2;
      for (let round = 0, moved = true; moved && round < 60; round++) {
        moved = false;
        labels.forEach((a, i) => labels.slice(i + 1).forEach((b) => {
          const wide = (a.width + b.width) / 2 + GAP - Math.abs(a.x - b.x);
          const high = (a.height + b.height) / 2 + GAP - Math.abs(a.y + a.height / 2 - b.y - b.height / 2);
          if (wide < 0.5 || high < 0.5) return;
          moved = true;
          const [key, by] = wide < high ? ['x', wide / 2] : ['y', high / 2];
          const sign = (key === 'x' ? a.x - b.x : a.y + a.height / 2 - b.y - b.height / 2) < 0 ? -1 : 1;
          this.keepInside(a, key, a[key] + sign * by);
          this.keepInside(b, key, b[key] - sign * by);
        }));
      }
    }

    // Setzt einen Namen auf eine Stelle, höchstens bis an den Bildrand; x ist seine Mitte, y seine Oberkante
    keepInside(label, key, value) {
      const { clientWidth, clientHeight } = this.host;
      const half = label.width / 2 + 4;
      label[key] = key === 'x' ? Math.max(half, Math.min(clientWidth - half, value)) : Math.max(4, Math.min(clientHeight - label.height - 4, value));
    }

    // Liefert Größe und Stelle für einen Namen um drop unter dem Gerät oder blendet ihn aus
    placeCallout({ object, callout }, show, text, drop) {
      callout.hidden = !show;
      if (!show) return null;
      const { clientWidth: w, clientHeight: h } = this.host;
      callout.textContent = text;
      const p = object.getWorldPosition(new this.T.Vector3());
      p.y -= drop;
      p.project(this.camera);
      const label = { callout, width: callout.offsetWidth, height: callout.offsetHeight };
      this.keepInside(label, 'x', (p.x + 1) / 2 * w);
      this.keepInside(label, 'y', (1 - p.y) / 2 * h);
      return label;
    }

    // Gibt Grafikspeicher und Beobachter frei
    dispose() {
      this.pause();
      this.disposed = true;
      if (this.around) this.around.stage.disposed = true;
      this.disposeScene();
      this.renderer.dispose();
      this.renderer.forceContextLoss();
      this.canvas.remove();
    }

    // Gibt den Grafikspeicher aller gezeichneten Teile frei
    disposeScene() {
      this.scene.traverse((node) => {
        node.geometry?.dispose();
        node.material?.map?.dispose();
        node.material?.dispose?.();
      });
    }
  }

  // Anzahl und Name am Modell; ein festes Leerzeichen hält „14 t“ zusammen
  function calloutText({ name, count }) {
    return `${count > 1 ? `${count}× ` : ''}${name}`.replace(/(?<=\d) (?=(?:t|m|g|mm)\b)/g, '\u00a0');
  }

  // Verteilt Zellen { width, height } der Reihe nach auf Zeilen, sodass sie ein Bild mit diesem Seitenverhältnis möglichst groß füllen.
  // Setzt x und y ihrer Mitte und liefert die Maße des Ganzen.
  function placeInRows(cells, aspect) {
    const total = cells.reduce((sum, cell) => sum + cell.width, 0);
    const widest = Math.max(...cells.map((cell) => cell.width));
    let best = null;
    for (let step = 0; step <= 60; step++) {
      const limit = widest + (total - widest) * (step / 60) + 1e-6;
      const rows = [];
      let row = null;
      for (const cell of cells) {
        if (!row || row.width + cell.width > limit) rows.push(row = { cells: [], width: 0, height: 0 });
        row.cells.push(cell);
        row.width += cell.width;
        row.height = Math.max(row.height, cell.height);
      }
      const width = Math.max(...rows.map((entry) => entry.width));
      const height = rows.reduce((sum, entry) => sum + entry.height, 0);
      const size = Math.max(width, height * aspect);
      if (!best || size < best.size) best = { rows, size, width: size, height: size / aspect, used: height };
    }
    // Übriger Platz verteilt sich gleichmäßig zwischen Geräten und Zeilen
    const rowSpace = (best.height - best.used) / best.rows.length;
    let y = best.height / 2;
    for (const row of best.rows) {
      const space = (best.width - row.width) / row.cells.length;
      let x = -best.width / 2;
      for (const cell of row.cells) {
        cell.x = x + (cell.width + space) / 2;
        cell.y = y - (row.height + rowSpace) / 2;
        x += cell.width + space;
      }
      y -= row.height + rowSpace;
    }
    return best;
  }

  // Bühne mit einem ganzen Fahrzeug aus data/fahrzeug-*.js. onPick(id, fachId) meldet einen Bereich, an manchen Stellen mit Fach, oder einen Rollcontainer, ohne Angabe einen Tipp ins Freie.
  class WholeVehicleStage extends VehicleStage {
    // Zeichnet die festen und beweglichen Teile, Schilder und Tippflächen
    buildBody() {
      const { T, unit, style, root } = this;
      const parts = VEHICLES[unit.body];
      const group = (draw) => {
        const b = new ModelBuilder(T, style);
        draw(b);
        return b.build({ closed: true });
      };
      root.position.y = 0;
      this.camera.far = 60;
      this.shell = group((b) => { parts.shell(b); parts.title?.(b); });
      this.inside = group(parts.inside);
      this.inside.visible = false;
      this.base = group(parts.base);
      this.cladding = group(parts.cladding);
      this.lining = parts.lining ? group(parts.lining) : null; // nicht an jedem Fahrzeug
      this.shine = group(parts.crew.shine); // Glanz auf der dunklen Frontscheibe
      root.add(this.base, this.shell, this.cladding, this.shine, this.inside);
      if (this.lining) root.add(this.lining);
      this.lift = null; // Ladebordwand, nicht an jedem Fahrzeug
      if (parts.lift) {
        this.lift = { t: 0, v: 0, open: false, object: group(parts.lift) };
        this.lift.object.position.set(...parts.hinge);
        root.add(this.lift.object);
      }
      // Rollläden und Klappen je Bereich: move setzt die Lage zwischen zu (0) und offen (1)
      this.doors = new Map(Object.entries(parts.doors).map(([id, leaves]) => [id, {
        t: 0, v: 0, open: false,
        leaves: leaves.map(({ draw, hinge, move, lamps = [], load, solid = Boolean(load) }) => {
          const object = group(draw);
          object.lamps = lamps.map((lamp) => this.lamp(lamp));
          if (lamps.length > 0) object.add(...object.lamps);
          object.position.set(...hinge);
          root.add(object);
          return { object, move, load, solid, hinge };
        })
      }]));
      this.signs = new Map(); // Bereich -> Kennung auf dem Rollladen
      for (const { text, face } of unit.signs) {
        const spot = this.doorPlane(text, face);
        const sign = this.lettering(text, Math.min(spot.geometry.parameters.width * 0.8, 0.95));
        sign.position.copy(spot.position);
        sign.rotation.copy(spot.rotation);
        sign.translateZ(0.03); // vor die Rillen der Rollläden
        sign.renderOrder = 9; // nach den Tuschestrichen, sonst laufen die Rillen durch die Buchstaben
        root.add(sign);
        this.doors.get(text).leaves[0].object.attach(sign);
        this.signs.set(text, sign);
      }
      this.planes = unit.areas.flatMap((area) => (area.planes || []).map(([face, u0, u1, v0, v1, d = 0, comp]) => {
        const plane = new T.Mesh(new T.PlaneGeometry(u1 - u0, v1 - v0), new T.MeshBasicMaterial({ visible: false }));
        if (face === 'T') { // waagerecht von oben: x0, x1, z0, z1 und die Höhe
          plane.position.set((u0 + u1) / 2, d, (v0 + v1) / 2);
          plane.rotation.x = -Math.PI / 2;
        } else {
          plane.position.copy(this.toLocal(face, (u0 + u1) / 2, (v0 + v1) / 2, d - 0.03));
          plane.rotation.y = FACE_YAW[face];
        }
        Object.assign(plane.userData, { id: area.id, index: comp });
        root.add(plane);
        return plane;
      }));
      unit.areas.filter((area) => !area.planes).forEach((area) => this.planes.push(...this.touchBoxes(area.id)));
      this.buildBeacons(parts.beacons);
      this.buildScreen(parts.crew);
      this.rig = null; // Stützen und Mast, nicht an jedem Fahrzeug
      if (parts.rig) this.buildRig(parts.rig, group);
      this.containers = new Map();
      this.shields = new Map(); // Bereich -> gelbe Fläche mit Fragezeichen
      this.ghostGroups().forEach((part) => this.addVeil(part));
      this.ground = this.shadow(unit.size.width + 1.6, unit.size.depth + 1.6);
      root.add(this.ground);
      this.buildAhead();
    }

    // Damit „Durchblick“ nur die vorderste Lage der Verkleidung zeigt: Ein unsichtbarer Schleier merkt sich erst ihre Tiefe,
    // danach wird sie gezeichnet. Die Beladung samt ihren Strichen kommt vorher und bleibt deshalb ganz zu sehen.
    addVeil(group) {
      const { T } = this;
      group.veil = new T.Mesh(group.fill.geometry, new T.MeshBasicMaterial({
        colorWrite: false, transparent: true, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1
      }));
      group.veil.visible = false;
      group.veil.renderOrder = 6;
      group.fill.renderOrder = 7;
      [group.lines, ...group.decals].forEach((mesh) => { mesh.renderOrder = 8; });
      group.add(group.veil);
    }

    // Ruft action auf, wenn zwei Tipps innerhalb einer halben Sekunde kommen
    doubleTap(action) {
      let last = -Infinity;
      return () => {
        const now = performance.now();
        const second = now - last < 500;
        last = second ? -Infinity : now;
        if (second) action();
      };
    }

    // Verstecktes Extra: Ein Doppeltipp auf Stützen, Mast oder Korb fährt alles nacheinander aus und wieder ein
    buildRig({ nodes, move, seconds, mastAt, legsBox, box }, group) {
      const { T } = this;
      this.rig = { t: 0, open: false, hurry: false, move, seconds, mastAt, legsBox, box, nodes: new Map(), live: [], touch: [] };
      const tap = this.doubleTap(() => this.setRig(!this.rig.open));
      for (const { id, parent, at = [0, 0, 0], turn = 0, draw, touch, live } of nodes) {
        const object = group(draw);
        object.position.set(...at);
        object.rotation.z = turn * DEG;
        (this.rig.nodes.get(parent) || this.root).add(object);
        this.rig.nodes.set(id, object);
        if (live) this.rig.live.push({ object, redraw: (t) => group((b) => draw(b, t)) });
        if (!touch) continue;
        const area = touch === 'box' ? this.touchBox(object, 0.15) : object.fill;
        area.userData.tap = tap;
        this.rig.touch.push(area);
      }
    }

    // Ausschnitt für das ganze Fahrzeug, passend zum Stand von Stützen und Mast
    wholeBox() {
      const { rig } = this;
      const { width, height, depth } = this.unit.size;
      if (rig && rig.t >= rig.mastAt) return rig.box;
      const closed = [-width / 2, width / 2, 0, height, -depth / 2, depth / 2];
      if (rig?.open) return rig.legsBox;
      return this.allOpen ? this.openBox ??= this.measureOpen(closed) : closed;
    }

    // Erweitert den Ausschnitt um alle offenen Türen, Klappen und abgenommenen Haspeln
    measureOpen([x0, x1, y0, y1, z0, z1]) {
      const { T } = this;
      const box = new T.Box3(new T.Vector3(x0, y0, z0), new T.Vector3(x1, y1, z1));
      const add = (object) => {
        object.updateMatrix();
        object.fill.geometry.computeBoundingBox();
        box.union(object.fill.geometry.boundingBox.clone().applyMatrix4(object.matrix));
      };
      this.doors.forEach((door, id) => {
        if (this.opensWithAll(id)) door.leaves.forEach(({ object, move }) => { move(object, 1); add(object); });
      });
      if (this.lift) {
        this.lift.object.rotation.z = -90 * DEG;
        add(this.lift.object);
      }
      this.wake(); // das nächste Bild stellt alles wieder auf seinen Stand
      return [box.min.x, box.max.x, box.min.y, box.max.y, box.min.z, box.max.z];
    }

    // Fährt Stützen und Mast aus oder ein, die Kamera geht mit
    setRig(open) {
      this.rig.open = open;
      this.rig.hurry = false;
      this.look(null, { yaw: this.goal.yaw, pitch: this.goal.pitch });
      this.wake();
    }

    // Bewegt Stützen und Mast um dt Sekunden weiter; true, solange sie unterwegs sind
    moveRig(dt) {
      const { rig } = this;
      const target = rig?.open ? 1 : 0;
      if (!rig || rig.t === target) return false;
      const step = this.reduceMotion ? 1 : dt / rig.seconds * (rig.hurry ? 6 : 1);
      const mast = rig.t >= rig.mastAt;
      rig.t = rig.open ? Math.min(1, rig.t + step) : Math.max(0, rig.t - step);
      this.placeRig();
      // Sobald sich der Mast hebt oder wieder liegt, passt der Ausschnitt neu
      if (mast !== rig.t >= rig.mastAt && this.untouched && !this.framed.areaId) this.look(null, { yaw: this.goal.yaw, pitch: this.goal.pitch });
      return rig.t !== target;
    }

    // Stellt Stützen und Mast auf ihren Stand; der Schatten bleibt am Boden, wenn sich das Fahrzeug hebt
    placeRig() {
      const { rig, root, ground } = this;
      root.position.y = rig.move(rig.nodes, rig.t);
      ground.position.y = 0.001 - root.position.y;
      for (const { object, redraw } of rig.live) {
        const next = redraw(rig.t);
        for (const part of ['fill', 'hull', 'lines']) {
          object[part].geometry.dispose();
          object[part].geometry = next[part].geometry;
        }
      }
    }

    // Verstecktes Extra: Ein Doppeltipp auf das Blaulicht schaltet es ein und aus
    buildBeacons(lamps) {
      const { T } = this;
      const tap = this.doubleTap(() => this.setBeacons(!this.beaconTimer));
      this.beacons = lamps.map((entry) => {
        const light = this.lamp(entry);
        light.turn = entry.turn;
        this.root.add(light);
        if (entry.tap) {
          const touch = new T.Mesh(new T.BoxGeometry(0.6, 0.45, 0.8), new T.MeshBasicMaterial({ visible: false }));
          touch.userData.tap = tap;
          touch.position.set(...entry.at);
          this.planes.push(touch);
          this.root.add(touch);
        }
        return light;
      });
    }

    // Leuchtende Lampe, zuerst aus: helle Fläche in der Größe size und ein Schein mit dem Durchmesser shine in der Farbe color, um offset davor
    lamp({ at, size, shine, color, core, offset = 0 }) {
      const { T } = this;
      if (!this.glow) {
        const c = document.createElement('canvas');
        c.width = c.height = 64;
        const g = c.getContext('2d');
        const glow = g.createRadialGradient(32, 32, 2, 32, 32, 32);
        [[0, 1], [0.25, 0.85], [1, 0]].forEach(([stop, alpha]) => glow.addColorStop(stop, `rgba(255,255,255,${alpha})`));
        g.fillStyle = glow;
        g.fillRect(0, 0, 64, 64);
        this.glow = new T.CanvasTexture(c);
      }
      const light = new T.Group();
      const halo = new T.Sprite(new T.SpriteMaterial({ map: this.glow, color, transparent: true, depthWrite: false }));
      halo.scale.setScalar(shine);
      halo.position.x = offset;
      const face = new T.Mesh(new T.BoxGeometry(...size), new T.MeshBasicMaterial({ color: core, transparent: true }));
      face.renderOrder = 1; // über dem Schein
      light.add(halo, face);
      light.position.set(...at);
      light.visible = false;
      return light;
    }

    // Blaulicht und Rückwarneinrichtung an oder aus: abwechselnd zwei Blitze je Gruppe, höchstens drei in der Sekunde; bei reduzierter Bewegung leuchtet alles nur
    setBeacons(on) {
      clearInterval(this.beaconTimer);
      this.beaconTimer = null;
      let step = 0;
      const flash = () => {
        this.beacons.forEach((light) => { light.visible = on && (this.reduceMotion || (step % 2 === 0 && Math.floor(step / 4) % 2 === light.turn)); });
        step++;
        this.wake();
      };
      flash();
      if (on) this.beaconTimer = setInterval(flash, 170);
    }

    // Verstecktes Extra: Ein Doppeltipp auf die Frontscheibe zeigt die winkende Besatzung.
    // Die Scheibe ist ein Fenster in einen eigenen Innenraum, weil das Vorderteil der Fahrzeuge massiv gezeichnet ist:
    // Die Maske merkt sich, wo die Scheibe zu sehen ist. Nur dort wird die Tiefe geleert, die Besatzung gezeichnet und zuletzt klares Glas davorgesetzt.
    buildScreen({ screen, at, scale, ...place }) {
      const { T, style } = this;
      const b = new ModelBuilder(T, style);
      screen(b);
      const shape = new T.BufferGeometry();
      shape.setIndex(b.idx);
      shape.setAttribute('position', new T.Float32BufferAttribute(b.pos, 3));
      shape.computeBoundingBox();
      const { min, max } = shape.boundingBox;
      const uniforms = { wipe: { value: 0 }, low: { value: min.y }, side: { value: new T.Vector2(min.z, max.z) } };
      // Punkt der Scheibe an die Fragmente weitergeben; far schiebt ihn ganz nach hinten
      const vertex = (far) => `varying vec3 vPos; void main() {
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        ${far ? 'gl_Position.z = gl_Position.w * 0.99999;' : ''}
      }`;
      const inside = { transparent: true, stencilWrite: true, stencilRef: 1, stencilFunc: T.EqualStencilFunc };
      const layer = (order, options) => {
        const mesh = new T.Mesh(shape, new T.ShaderMaterial({ transparent: true, stencilWrite: true, stencilRef: 1, ...options }));
        mesh.renderOrder = order;
        return mesh;
      };
      const group = new T.Group();
      group.visible = false;
      group.add(
        // Wischt schräg über die Scheibe, dahinter wird sie klar
        layer(-9, {
          uniforms, colorWrite: false, depthWrite: false, stencilZPass: T.ReplaceStencilOp, vertexShader: vertex(false),
          fragmentShader: `uniform float wipe; uniform float low; uniform vec2 side; varying vec3 vPos; void main() {
            if ((vPos.z - side.x + (vPos.y - low) * 0.5) / (side.y - side.x + 0.5) > wipe) discard;
            gl_FragColor = vec4(1.0);
          }`
        }),
        layer(-8, { ...inside, colorWrite: false, depthFunc: T.AlwaysDepth, vertexShader: vertex(true), fragmentShader: 'void main() { gl_FragColor = vec4(1.0); }' }),
        // Klares Glas mit zwei Glanzstreifen; es stellt die Tiefe der Scheibe wieder her
        layer(-5, {
          ...inside, uniforms, depthFunc: T.AlwaysDepth, vertexShader: vertex(false),
          fragmentShader: `uniform float low; uniform vec2 side; varying vec3 vPos;
          float stripe(float q, float from, float to) { return step(from, q) * step(q, to); }
          void main() {
            float q = (vPos.z - (vPos.y - low) * 0.35 - side.x) / (side.y - side.x);
            float glint = max(stripe(q, 0.80, 0.85), max(stripe(q, 0.87, 0.885), stripe(q, 0.08, 0.10)));
            gl_FragColor = vec4(mix(vec3(0.62, 0.78, 0.88), vec3(1.0), glint), 0.07 + glint * 0.24);
          }`
        })
      );
      this.root.add(group);
      // Tippfläche mit der Form der Scheibe, zählt als Kabine
      this.screen = new T.Mesh(shape, new T.MeshBasicMaterial({ visible: false }));
      this.screen.userData = { id: this.unit.areas.find((area) => area.id === 'Kabine').id, screen: true };
      this.root.add(this.screen);
      this.crew = { t: 0, open: false, time: 0, group, wipe: uniforms.wipe, inside, at, scale, place, people: null };
    }

    // Zeichnet Innenraum und Besatzung, erst beim ersten Mal
    buildCrew() {
      const { T, style, crew } = this;
      const cabin = new T.Group();
      cabin.position.set(...crew.at);
      cabin.rotation.y = -Math.PI / 2; // schaut zur Front
      cabin.scale.setScalar(crew.scale);
      const hull = Object.assign(style.hull.clone(), crew.inside);
      const add = (parent, draw, outline = true) => {
        const b = new ModelBuilder(T, style);
        draw(b);
        const part = b.build({ outline });
        Object.assign(part.fill.material, crew.inside);
        Object.assign(part.lines.material, crew.inside);
        part.fill.renderOrder = -7;
        part.lines.renderOrder = -6;
        if (part.hull) Object.assign(part.hull, { material: hull, renderOrder: -7 });
        parent.add(part);
        return part;
      };
      add(cabin, (b) => crewParts.room(b, crew.place), false);
      crew.people = crewParts.people.map((person, i) => {
        const body = add(cabin, person.body);
        body.position.x = crew.place.seats[i];
        const [head, arm] = [add(body, person.head), add(body, person.arm)];
        arm.position.set(...person.elbow);
        return { ...person, body, head, arm };
      });
      crew.group.add(cabin);
    }

    // Zeigt die Besatzung für CREW_SECONDS; die Kamera fährt vor die Frontscheibe und danach zurück, außer jemand hat inzwischen selbst gedreht
    showCrew() {
      const { crew } = this;
      if (crew.open) return;
      const { yaw, pitch } = this.goal;
      crew.view = { yaw, pitch };
      const { min, max } = this.screen.geometry.boundingBox;
      this.look(null, { yaw: -Math.PI / 2 + 0.22, pitch: 0.12, box: [min.x, max.x, min.y - 0.35, max.y + 0.65, min.z - 0.15, max.z + 0.15] });
      this.setCrew(true);
    }

    // Beendet das Winken nach Ablauf der Zeit
    endCrew() {
      this.setCrew(false);
      if (this.untouched) this.look(null, this.crew.view);
    }

    // Macht die Frontscheibe klar oder wieder dunkel
    setCrew(open) {
      const { crew } = this;
      if (crew.open === open) return;
      clearTimeout(crew.timer);
      crew.timer = null;
      if (open && !crew.people) this.buildCrew();
      crew.open = open;
      this.wake();
    }

    // Wischt die Scheibe frei und lässt beide winken; true, solange sich etwas bewegt. Bei reduzierter Bewegung halten sie nur die Hand hoch
    moveCrew(dt) {
      const { crew } = this;
      if (!crew.open && crew.t === 0) return false;
      const step = this.reduceMotion ? 1 : dt / CREW_WIPE;
      crew.t = crew.open ? Math.min(1, crew.t + step) : Math.max(0, crew.t - step);
      if (crew.open && crew.t === 1) crew.timer ??= setTimeout(() => this.endCrew(), CREW_SECONDS * 1000); // die Zeit zählt erst, wenn die Scheibe frei ist
      crew.wipe.value = crew.t;
      crew.group.visible = crew.t > 0;
      this.shine.visible = !crew.group.visible; // Glanz der dunklen Scheibe
      if (!this.reduceMotion) crew.time += dt;
      for (const { wave, beat, head, arm, body } of crew.people) {
        const phase = crew.time * 12 + beat; // knapp zweimal hin und her je Sekunde, damit man das Winken in der kurzen Zeit erkennt
        arm.rotation.set(0.1, 0, (-wave * 4 + Math.sin(phase) * 19) * DEG);
        head.rotation.set(0, Math.sin(phase * 0.15) * 6 * DEG, Math.sin(phase * 0.3) * 5 * DEG);
        body.position.y = Math.abs(Math.sin(phase * 0.3)) * 0.008;
      }
      return !this.reduceMotion;
    }

    // Beim Wechsel in ein Gerätefach und beim Schließen geht das Blaulicht aus, Stützen und Mast stehen in Fahrstellung, die Frontscheibe ist wieder dunkel
    pause() {
      this.setBeacons(false);
      this.setCrew(false);
      this.crew.t = 0;
      this.crew.group.visible = false;
      this.shine.visible = true;
      if (this.rig?.t) {
        Object.assign(this.rig, { t: 0, open: false });
        this.placeRig();
      }
      super.pause();
    }

    // Unsichtbare Kästen um bewegliche Teile, etwas größer, damit man auch schmale trifft
    touchBoxes(id) {
      return this.doors.get(id).leaves.map(({ object }) => {
        const mesh = this.touchBox(object, 0.1);
        mesh.userData.id = id;
        return mesh;
      });
    }

    // Unsichtbarer Kasten um ein bewegliches Teil, ringsum um margin größer; er bewegt sich mit
    touchBox(object, margin) {
      const { T } = this;
      object.fill.geometry.computeBoundingBox();
      const box = object.fill.geometry.boundingBox.clone().expandByScalar(margin);
      const mesh = new T.Mesh(new T.BoxGeometry(...box.getSize(new T.Vector3()).toArray()), new T.MeshBasicMaterial({ visible: false }));
      box.getCenter(mesh.position);
      object.add(mesh);
      return mesh;
    }

    // Baut die Beladung in kleinen Schritten vor, solange nichts in Bewegung ist: Das Fahrzeug ist früher zu sehen und die Bereiche öffnen ohne Wartezeit
    buildAhead() {
      const { areas } = this.unit;
      const units = areas.flatMap((area) => [area.bay?.unit, ...area.units.map((place) => place.unit)]).filter(Boolean);
      const items = units.flatMap((unit) => unit.compartments.flatMap((comp) => comp.items));
      this.bays = new Map(); // Bereich -> vorgebaute Bühne seines Gerätefachs
      areas.filter((area) => area.bay?.always).forEach((area) => {
        this.buildBay(area);
        this.doors.get(area.id).always = true;
      });
      const jobs = [
        ...[...new Set(items.flatMap((item) => [item.model, ...(item.parts || []).map((part) => part.model)]))].map((name) => () => drawn(this.T, name)),
        ...areas.filter((area) => area.bay).flatMap((area) => [
          () => { this.buildBay(area); this.warm(this.doors.get(area.id).bay); },
          ...area.bay.unit.compartments.map(() => () => this.bayStage(area).buildNext()),
          () => this.warm(this.bayStage(area).scene)
        ]),
        ...areas.flatMap((area) => area.units).map((place) => () => { this.buildContainer(place); this.warm(this.containers.get(place.id)); })
      ];
      const next = () => {
        if (this.disposed || jobs.length === 0) return;
        if (!this.front.frame || this.crew.open) jobs.shift()(); // die Besatzung winkt ohne Pause
        setTimeout(next, 16);
      };
      setTimeout(next, 16);
    }

    // Bühne, die gerade zu sehen ist: das ganze Fahrzeug oder ein Gerätefach daran
    get front() {
      return [...this.bays.values()].find((stage) => !stage.paused) || this;
    }

    // Bühne eines Gerätefachs am Fahrzeug; bleibt nach dem Schließen für das nächste Mal erhalten
    bayStage(area) {
      if (!this.bays.has(area.id)) this.bays.set(area.id, new VehicleStage(this.T, null, area.bay.unit, null, { stage: this, area }));
      return this.bays.get(area.id);
    }

    // Lädt ein Teil vorab in die Grafikkarte: einmal in einen einzigen Bildpunkt zeichnen, danach gleich wieder das richtige Bild
    warm(object) {
      const { renderer, front } = this;
      const { visible } = object;
      const size = renderer.getSize(new this.T.Vector2());
      object.visible = true;
      renderer.autoClear = false;
      renderer.setViewport(0, 0, 1, 1);
      renderer.render(object, new this.T.OrthographicCamera(-20, 20, 20, -20, -20, 20)); // sieht alles, damit nichts ausgelassen wird
      renderer.setViewport(0, 0, size.x, size.y);
      renderer.autoClear = true;
      object.visible = visible;
      if (!front.paused) renderer.render(front.scene, front.camera);
    }

    // Stellt einen Rollcontainer an seinen Platz, falls er noch fehlt
    buildContainer({ id, x, z, unit }) {
      if (this.containers.has(id)) return;
      const { floor } = VEHICLES[this.unit.body];
      const object = new UnitDrawing(this.T, unit, this.style).closedBuilder().build();
      object.halo = new this.T.Mesh(object.fill.geometry, this.style.halo);
      object.halo.visible = false;
      object.add(object.halo);
      object.fill.userData.id = id;
      object.position.set(x, floor + 0.2, z); // 0,2 m hohe Rollen
      object.callout = document.createElement('div');
      object.callout.className = 'vehicle-callout';
      object.callout.hidden = true;
      object.callout.textContent = id;
      object.callout.at = new this.T.Vector3(x, floor + 0.2 + unit.size.height, z);
      this.labelLayer.append(object.callout);
      // Blinde Kiste, die beim Üben die Beladung verdeckt
      object.fill.geometry.computeBoundingBox();
      const box = object.fill.geometry.boundingBox;
      const [size, middle] = [box.getSize(new this.T.Vector3()), box.getCenter(new this.T.Vector3())];
      object.cover = new ModelBuilder(this.T, this.style).box(size.x, size.y, size.z, COLORS.steel, middle.toArray()).build();
      object.cover.visible = false;
      object.add(object.cover);
      this.inside.add(object);
      this.containers.set(id, object);
    }

    // Setzt ein beladenes Gerätefach hinter seinen Rollladen oder seine Klappe, falls es noch fehlt
    buildBay(area) {
      const door = this.doors.get(area.id);
      if (door.bay) return;
      const { x, y, z, turn, unit } = area.bay;
      const drawing = new UnitDrawing(this.T, unit, this.style);
      door.bay = drawing.closedBuilder().build();
      door.bay.position.set(x, y, z);
      door.bay.rotation.y = turn * DEG;
      door.bay.visible = false;
      Object.assign(door, { unitId: unit.id, only: Boolean(area.bay.only) });
      door.through = this.doors.get(area.bay.through); // Fach gegenüber, durch das man dieses auch sieht
      if (unit.swing) {
        // Schwenkwand dreht sich um ihre Säule bei x, z
        door.swing = new this.T.Group();
        door.swing.position.set(unit.swing.x, 0, unit.swing.z);
        const wall = drawing.closedBuilder(true).build();
        wall.position.set(-unit.swing.x, 0, -unit.swing.z);
        door.swing.add(wall);
        door.bay.add(door.swing);
      }
      this.root.add(door.bay);
    }

    // Zeigt einen Bereich, darin markiert einen Rollcontainer; ohne Bereich ist das Fahrzeug geschlossen.
    // Rollcontainer aus covered sind verdeckt, die Beladung von Gerätefächern daraus bleibt auch bei „Durchblick“ verborgen.
    // asked: Bereich oder Rollcontainer, nach dessen Inhalt gefragt wird; er trägt ein gelbes Fragezeichen.
    // Ohne Bereich steht nach setAllOpen alles offen, was sich von außen öffnen lässt.
    show(areaId, containerId, ghost, covered = [], asked = null) {
      const askedArea = this.unit.areas.find((a) => a.id === asked);
      if (askedArea && !this.shields.has(asked)) this.shields.set(asked, this.buildAskedShield(askedArea));
      this.shields.forEach((mesh, id) => { mesh.visible = id === asked; });
      this.signs.forEach((sign, id) => { sign.visible = id !== asked && !ghost; }); // sonst schimmert die Kennung durch das Gelb oder verdeckt bei „Durchblick“ die Beladung
      const area = this.unit.areas.find((a) => a.id === areaId);
      const all = this.wideOpen = Boolean(this.allOpen && !area);
      if (area || all || ghost) this.setCrew(false);
      if (this.lift) this.lift.open = Boolean(area?.lift) || all;
      if (this.rig && (area || all)) Object.assign(this.rig, { open: false, hurry: true }); // Fächer öffnen sich nur in Fahrstellung
      if (this.lift?.open || ghost) this.unit.areas.forEach((a) => a.units.forEach((place) => this.buildContainer(place)));
      if (ghost || all) this.unit.areas.filter((a) => a.bay).forEach((a) => this.buildBay(a));
      this.doors.forEach((door, id) => {
        door.open = all ? this.opensWithAll(id) : id === areaId;
        door.covered = covered.includes(id);
        if (door.open && area?.bay) this.buildBay(area);
      });
      this.unit.areas.filter((other) => areaId && other.bay?.through === areaId).forEach((other) => this.buildBay(other));
      this.containers.forEach((object, id) => {
        for (const part of object.children) part.visible = part === object.cover ? covered.includes(id) : !covered.includes(id);
        object.halo.visible = id === containerId;
        for (const { fill } of [object, object.cover]) fill.material.uniforms.marked.value = id === containerId ? 1 : 0;
        object.callout.classList.toggle('marked', id === containerId);
        object.callout.textContent = id === asked ? `${id} ?` : id;
      });
      this.setGhost(ghost);
    }

    // Fläche in der Größe des geschlossenen Rollladens, der Klappe oder der Flügeltüren eines Bereichs, außen auf der Seite face
    doorPlane(id, face) {
      const { T } = this;
      const signed = this.unit.signs.some(({ text }) => text === id);
      const box = new T.Box3();
      this.doors.get(id).leaves.filter((leaf, i) => !leaf.load && (!signed || i === 0)).forEach(({ object, hinge }) => { // am Rollladen ohne Griffstange und Trittklappe
        object.fill.geometry.computeBoundingBox();
        box.union(object.fill.geometry.boundingBox.clone().translate(new T.Vector3(...hinge)));
      });
      const [size, middle] = [box.getSize(new T.Vector3()), box.getCenter(new T.Vector3())];
      const side = face === 'A' || face === 'B';
      const plane = new T.Mesh(new T.PlaneGeometry(side ? size.x : size.z, size.y));
      plane.position.copy(middle);
      if (side) plane.position.z = face === 'A' ? box.max.z : box.min.z;
      else plane.position.x = face === 'D' ? box.max.x : box.min.x;
      plane.rotation.y = FACE_YAW[face];
      return plane;
    }

    // Kennung in weißen Buchstaben mit Tuscherand, ohne Hintergrund; width ist die Breite der Fläche in Metern
    lettering(text, width) {
      const { T } = this;
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 320;
      const g = c.getContext('2d');
      g.font = '900 290px system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineJoin = 'round';
      g.lineWidth = 30;
      g.strokeStyle = '#1B2430';
      g.strokeText(text, 256, 172, 470);
      g.fillStyle = '#FFFFFF';
      g.fillText(text, 256, 172, 470);
      const texture = new T.CanvasTexture(c);
      texture.colorSpace = T.SRGBColorSpace;
      texture.anisotropy = 4;
      return new T.Mesh(new T.PlaneGeometry(width, width * 0.625), new T.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }));
    }

    // Gelbe Fläche mit Fragezeichen auf Rollladen, Klappe oder Hecktüren; ohne sie auf der Tippfläche, die im Blick des Bereichs am größten zu sehen ist
    buildAskedShield({ id, view: { yaw, pitch }, bay }) {
      const sight = new this.T.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
      const seen = ({ quaternion, geometry: { parameters: p } }) => new this.T.Vector3(0, 0, 1).applyQuaternion(quaternion).dot(sight) * p.width * p.height;
      const best = this.planes.filter((plane) => plane.userData.id === id).reduce((a, b) => (seen(b) > seen(a) ? b : a));
      const face = Object.keys(FACE_YAW).find((key) => FACE_YAW[key] === best.rotation.y);
      const hasDoor = !best.rotation.x && !bay.alone && this.doors.get(id).leaves.length > 0;
      const mesh = this.buildShield(hasDoor ? this.doorPlane(id, face) : best, 0.03, true);
      if (bay.alone) mesh.scale.setScalar(0.6); // Kabine: nur ein Schild auf der schrägen Seite
      if (mesh.rotation.x && Math.cos(yaw) < 0) mesh.rotateZ(Math.PI); // auf dem Dach steht das Fragezeichen aus dem Blick der Kamera richtig herum
      this.bringForward(mesh);
      return mesh;
    }

    // Öffnet oder schließt alles, was sich von außen öffnen lässt; show setzt es um. Die Kamera zeigt das ganze Fahrzeug von etwas weiter oben
    setAllOpen(on) {
      this.allOpen = on;
      this.setCrew(false);
      if (this.rig && on) this.rig.open = false;
      this.look(null);
    }

    // true, wenn dieser Bereich bei setAllOpen mit aufgeht: jeder mit Tür, Klappe oder Rollladen, nicht der Lichtmast
    opensWithAll(id) {
      return this.doors.get(id).leaves.length > 0 && Boolean(this.unit.areas.find((area) => area.id === id)?.bay);
    }

    // Kamera auf einen Bereich oder das ganze Fahrzeug; yaw und pitch überschreiben den Blick des Bereichs
    look(areaId, view = {}) {
      const area = this.unit.areas.find((a) => a.id === areaId);
      const { yaw, pitch, box } = { yaw: this.goal.yaw, pitch: this.allOpen && !area ? 0.36 : 0.16, box: this.wholeBox(), ...area?.view, ...view };
      this.moveTo({ yaw, pitch, ...this.boxView(box, yaw, pitch) });
      this.framed = { areaId, view: { ...view, yaw }, goal: { ...this.goal } };
    }

    // Kamera auf einen Bereich, der gerade aufgeht; hat er eine eigene Ansicht, gleich dorthin, wo sie beginnt
    approach(areaId) {
      const area = this.unit.areas.find((a) => a.id === areaId);
      if (!area?.bay?.alone) { this.look(areaId); return; }
      const bay = this.bayStage(area);
      bay.finish();
      bay.camera.aspect = this.camera.aspect;
      this.moveTo(bay.movedView(bay.startView(), true));
      this.framed = null;
    }

    // true, wenn Rollladen, Klappe oder Tür und die Schwenkwand ganz offen sind und der Mast in Fahrstellung liegt
    isOpen(areaId) {
      return this.doors.get(areaId).t > 0.99 && !this.rig?.t;
    }

    // Ändert sich die Größe, passt der Ausschnitt neu, solange niemand selbst gedreht oder gezoomt hat
    resize() {
      const { framed, untouched } = this;
      super.resize();
      if (untouched) this.look(framed.areaId, framed.view);
    }

    // true, solange niemand den Ausschnitt selbst gedreht oder gezoomt hat
    get untouched() {
      return Boolean(this.framed) && ['yaw', 'pitch', 'dist'].every((key) => this.goal[key] === this.framed.goal[key]);
    }

    // Startansicht: Front und Fahrerseite
    resetView() {
      this.look(null, { yaw: -0.65 });
    }

    // Ganzes Fahrzeug von der Seite, auf der man gerade steht
    showAll() {
      this.look(null);
    }

    maxDistance() {
      return this.fitDistance(this.rig?.t > 0 ? 9 : 6);
    }

    // Rollcontainer zählen, sobald man sie sieht: durch das offene Heck oder die durchsichtigen Wände
    pick(clientX, clientY) {
      const anyOpen = [...this.doors.values()].some((door) => door.open);
      if (this.wideOpen) {
        const found = this.pickOpen(clientX, clientY);
        if (found) return found;
      }
      // Frontscheibe und Blaulicht, wenn nichts davor steht; von vorn läge sonst die Tippfläche der Kabine darüber
      const front = this.hit(clientX, clientY, [this.screen, this.base.fill, this.cladding.fill, ...this.planes.filter((plane) => plane.userData.tap)])?.object;
      if (front?.userData.screen || front?.userData.tap) return front.userData;
      const visible = this.lift?.open && (this.ghostGoal || Math.sin(this.view.yaw) > 0.3);
      return ((visible && this.hit(clientX, clientY, [...this.containers.values()].map((object) => object.fill)))
        || this.hit(clientX, clientY, [...this.planes, ...(anyOpen ? [] : this.rig?.touch || [])]))?.object.userData;
    }

    // Steht alles offen, zählt der vorderste Treffer: der Bereich, seine offene Tür oder eine abgenommene Haspel. Vor den Rollcontainern liegt nur die Fläche des Hecks
    pickOpen(clientX, clientY) {
      const leaves = new Map([...this.doors].flatMap(([id, door]) => (door.open ? door.leaves.map(({ object, load }) => [object.fill, load || id]) : [])));
      const found = this.hit(clientX, clientY, [...this.planes, ...leaves.keys()])?.object;
      if (!found) return null;
      const id = leaves.get(found) || found.userData.id;
      const area = this.unit.areas.find((entry) => entry.id === id);
      return area?.units.length > 0 ? null : (leaves.has(found) ? { id } : found.userData);
    }

    // true, wenn das Fahrzeug unter dem Finger liegt
    hitsBody(clientX, clientY) {
      return Boolean(this.hit(clientX, clientY, [this.base, ...this.ghostGroups()].map((group) => group.fill)));
    }

    // Alles, was die Beladung verdeckt: Wände, Verkleidung, Türen, Rollläden, Klappen und Ladebordwand
    ghostGroups() {
      const leaves = [...this.doors.values()].flatMap((door) => door.leaves.filter((leaf) => !leaf.solid).map((leaf) => leaf.object));
      return [this.shell, this.cladding, this.shine, this.lining, this.lift?.object, ...leaves].filter(Boolean);
    }

    // Zusätzlich zu Kamera und Türen bewegen sich Stützen und Mast
    update(dt) {
      const moving = super.update(dt);
      return [this.moveRig(dt), this.moveCrew(dt), moving].some(Boolean);
    }

    // Bewegt Ladebordwand, Rollläden und Klappen; der Innenraum wird nur gezeichnet, wenn man hineinsehen kann
    moveParts(spring) {
      if (this.lift) {
        spring(this.lift, 't', 'v', this.lift.open ? 1 : 0, 22);
        this.lift.object.rotation.z = -Math.max(0, Math.min(1.02, this.lift.t)) * 90 * DEG;
        this.lift.object.ajar = Math.max(0, Math.min(1, this.lift.t));
      }
      this.doors.forEach((door) => {
        spring(door, 't', 'v', door.open ? 1 : 0, 22);
        const t = Math.max(0, Math.min(1, door.t));
        door.leaves.forEach(({ object, move, load }) => {
          move(object, t);
          object.ajar = t;
          if (load) object.visible = !this.doors.get(load).hidden; // Geräte am Deckel zeichnet das Fach selbst, solange es offen ist
          object.lamps.forEach((lamp) => { lamp.visible = door.open && t > 0.9; }); // Lichtmast leuchtet, sobald er oben ist
        });
        // hidden: Das Fach ist gerade offen und wird mit einzelnen Geräten gezeichnet
        if (door.bay) door.bay.visible = (t > 0.005 || door.always || door.through?.t > 0.005 || this.seenThrough(door)) && !door.hidden && !this.shownByTwin(door);
        // Die Schwenkwand folgt erst, wenn der Rollladen halb offen ist
        if (door.swing) door.swing.rotation.y = (Math.max(0, t * 2 - 1) - 1) * 90 * DEG;
      });
      // Ohne Ladebordwand sieht man durch jede offene Tür hinein
      const openings = this.lift ? [this.lift] : [...this.doors.values()];
      this.inside.visible = this.ghost > 0.01 || openings.some((opening) => opening.t > 0.005);
      if (this.lining) this.lining.visible = this.inside.visible;
      return false;
    }

    // true, wenn eine zweite Tür mit derselben Beladung (only) sie schon zeigt: Sind beide offen, zeichnet sie die Haupttür; ist der zweite Eingang gewählt, nur dieser
    shownByTwin(door) {
      return [...this.doors.values()].some((other) => other !== door && other.unitId && other.unitId === door.unitId && (door.only ? other.t > 0.005 : other.hidden));
    }

    // true, wenn man die Beladung hinter dieser Tür bei „Durchblick“ sieht; haben zwei Türen dieselbe Beladung, zählt nur eine davon
    seenThrough(door) {
      if (this.ghost <= 0.01 || door.only || door.covered) return false;
      return ![...this.doors.values()].some((other) => other.only && other.unitId === door.unitId && (other.hidden || other.t > 0.005));
    }

    // Kennungen an den Rollcontainern: alle bei „Durchblick“, sonst nur am gewählten
    placeCallouts() {
      const { clientWidth: w, clientHeight: h } = this.host;
      this.containers.forEach((object) => {
        const { callout } = object;
        callout.hidden = this.lift.t < 0.8 || !(this.ghostGoal || object.halo.visible);
        if (callout.hidden) return;
        const p = callout.at.clone().project(this.camera);
        callout.style.transform = `translate(-50%, -50%) translate(${((p.x + 1) / 2 * w).toFixed(1)}px, ${((1 - p.y) / 2 * h).toFixed(1)}px)`;
      });
    }
  }

  // Zeichnet ein Gerät allein und liefert das Bild als Daten-Adresse. Genutzt von scripts/geraete-bilder.js
  async function preview(model, width, height, margin = 1.12) {
    const T = await loadThree();
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1);
    renderer.setSize(width, height);
    const style = createStyle(T);
    style.screen.value.set(width, height);
    style.pixel.value = width / 480;
    // Fahrzeuge zeigt das Bild von schräg vorn auf die Fahrerseite, das Licht kommt dann von vorn, damit diese Seite hell ist
    const vehicle = model.startsWith('vehicle-');
    if (vehicle) style.sun.value.set(0.05, 0.62, 0.8);
    const scene = new T.Scene();
    const builder = new ModelBuilder(T, style);
    MODELS[model](builder, true);
    const object = builder.build({ closed: builder.decals.length > 0 });
    object.rotation.set(...(vehicle ? [0.2, 0.62, 0] : [0.28, -0.5, 0]));
    object.updateMatrixWorld(true);
    scene.add(object);
    // Kamera so weit weg, dass alles mit etwas Rand ins Bild passt
    const box = new T.Box3().setFromObject(object.fill, true);
    const center = box.getCenter(new T.Vector3());
    const size = box.getSize(new T.Vector3());
    const camera = new T.PerspectiveCamera(26, width / height, 0.05, 20);
    const half = Math.tan(13 * DEG);
    const distance = Math.max(size.y / 2 / half, size.x / 2 / (half * camera.aspect)) * margin + size.z / 2;
    camera.position.set(center.x, center.y, center.z + distance);
    if (vehicle) camera.setViewOffset(width, height, -0.04 * width, 0.07 * height, width, height); // die nahe Vorderachse zieht das Bild sonst nach links unten
    renderer.render(scene, camera);
    const url = renderer.domElement.toDataURL('image/webp', 0.85);
    renderer.dispose();
    renderer.forceContextLoss();
    return url;
  }

  window.Vehicle3D = {
    preview,
    addModels,
    addVehicle,
    addCrew,
    kit: { COLORS, DEG, coil, windings, plate, chequer, cloth, clip, rounded, loft, lettering, dot, tire, truckWheel, rect, block, cross }, // Hilfen zum Zeichnen der Geräte und Fahrzeuge
    get modelNames() { return Object.keys(MODELS); },
    get vehicleNames() { return Object.keys(VEHICLES); },
    // Lädt Three.js bei Bedarf und baut die Bühne im Element host auf; unit ist ein Rollcontainer oder ein ganzes Fahrzeug
    async create(host, unit, onPick) {
      const T = await loadThree();
      // compartments sind beim ganzen Fahrzeug nur die Antworten beim Üben, keine gezeichneten Fächer
      return unit.areas ? new WholeVehicleStage(T, host, { ...unit, compartments: [] }, onPick) : new VehicleStage(T, host, unit, onPick);
    },
    // Führt mit einer laufenden Bühne des ganzen Fahrzeugs weiter: mit area in dessen Gerätefach, sonst zurück zum ganzen Fahrzeug
    proceed(host, unit, onPick, { stage, area }) {
      if (area) {
        const bay = stage.bayStage(area);
        bay.enter(host, onPick);
        return bay;
      }
      stage.resume(host, onPick);
      return stage;
    }
  };
})();
