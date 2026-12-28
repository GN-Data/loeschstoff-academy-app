/**
 * 3D-Ansicht der Fahrzeugkunde (Issue #10): zeichnet einen Rollcontainer aus data/vehicle-*.js
 * im Zeichenstil, lässt ihn drehen und zoomen und fährt die Geräte aus den Fächern.
 * Gemeinsamer Teil für alle Rollcontainer; die Geräte stehen in js/vehicle-models-*.js.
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
    return {
      screen,
      pixel,
      toon: () => new T.ShaderMaterial({
        uniforms: { opacity: { value: 1 }, marked: { value: 0 } },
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
          uniform float opacity; uniform float marked;
          varying vec3 vColor; varying vec3 vNormal; varying vec3 vPos; varying vec3 vView;
          float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
          float noise(vec3 p) {
            vec3 i = floor(p), f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
                       mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
          }
          void main() {
            vec3 n = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
            vec3 light = normalize(vec3(-0.55, 0.72, 0.62));
            float d = dot(n, light);
            float lit = smoothstep(0.52, 0.60, d);
            float dark = 1.0 - smoothstep(0.16, 0.26, d);
            // Aquarell: leicht wolkiger Farbauftrag
            vec3 c = vColor * (0.95 + 0.10 * noise(vPos * 9.0));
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
      // Außenumriss: Rückseiten, die mit dem Abstand zur Kamera leicht aufgeblasen werden, mit wechselnder Strichstärke
      hull: new T.ShaderMaterial({
        side: T.BackSide,
        uniforms: { ink: { value: inkColor(T, INK) } },
        vertexShader: `void main() {
          vec4 p = modelViewMatrix * vec4(position, 1.0);
          float pen = 0.0030 + 0.0010 * sin(position.x * 23.0 + position.y * 31.0 + position.z * 19.0);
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
        vertexColors: true,
        uniforms: { opacity: { value: 1 }, screen, pixel },
        vertexShader: `
          uniform vec2 screen; uniform float pixel;
          attribute vec3 other; attribute vec2 pen;
          varying vec3 vColor;
          void main() {
            vColor = color;
            // Ein Tausendstel näher an der Kamera, damit der Strich vor seiner eigenen Fläche liegt
            vec4 a = projectionMatrix * vec4((modelViewMatrix * vec4(position, 1.0)).xyz * 0.999, 1.0);
            vec4 b = projectionMatrix * vec4((modelViewMatrix * vec4(other, 1.0)).xyz * 0.999, 1.0);
            vec2 dir = (b.xy / b.w - a.xy / a.w) * screen;
            dir = length(dir) > 0.0001 ? normalize(dir) : vec2(1.0, 0.0);
            float press = 0.85 + 0.35 * sin(position.x * 41.0 + position.y * 37.0 + position.z * 29.0);
            vec2 shift = vec2(-dir.y, dir.x) * pen.x * pen.y * press - dir * 0.6;
            a.xy += shift * pixel * 2.0 / screen * a.w;
            gl_Position = a;
          }`,
        fragmentShader: 'uniform float opacity; varying vec3 vColor; void main() { gl_FragColor = vec4(vColor, opacity); }'
      })
    };
  }

  // Farbe mit den Werten, die auch am Bildschirm ankommen sollen
  function inkColor(T, hex) {
    return new T.Color().setHex(hex, T.LinearSRGBColorSpace);
  }

  // Sammelt Grundkörper und verschmilzt sie zu wenigen Netzen, damit auch schwächere Handys flüssig zeichnen
  class ModelBuilder {
    constructor(T, style) {
      Object.assign(this, { T, style, pos: [], nor: [], col: [], linePos: [], lineCol: [] });
    }

    // Fügt eine Form an Position p mit Drehung r (Grad) hinzu
    add(geometry, color, p = [0, 0, 0], r = [0, 0, 0], edges = true) {
      const { T } = this;
      const matrix = new T.Matrix4().compose(
        new T.Vector3(...p),
        new T.Quaternion().setFromEuler(new T.Euler(r[0] * DEG, r[1] * DEG, r[2] * DEG)),
        new T.Vector3(1, 1, 1)
      );
      const flat = (geometry.index ? geometry.toNonIndexed() : geometry.clone()).applyMatrix4(matrix);
      const c = inkColor(T, color);
      for (const v of flat.attributes.position.array) this.pos.push(v);
      for (const v of flat.attributes.normal.array) this.nor.push(v);
      for (let i = 0; i < flat.attributes.position.count; i++) this.col.push(c.r, c.g, c.b);
      if (edges) {
        const edge = new T.EdgesGeometry(geometry, 40).applyMatrix4(matrix);
        const ink = inkColor(T, INK);
        for (const v of edge.attributes.position.array) this.linePos.push(v);
        for (let i = 0; i < edge.attributes.position.count; i++) this.lineCol.push(ink.r, ink.g, ink.b);
        edge.dispose();
      }
      flat.dispose();
      geometry.dispose();
      return this;
    }

    box(w, h, d, color, p, r) { return this.add(new this.T.BoxGeometry(w, h, d), color, p, r); }

    // Zylinder oder Rohrstück entlang der z-Achse
    cyl(radius, length, color, p, r = [0, 0, 0], opts = {}) {
      const g = new this.T.CylinderGeometry(opts.front ?? radius, radius, length, opts.seg || 28, 1, Boolean(opts.open));
      return this.add(g.rotateX(Math.PI / 2), color, p, r);
    }

    ring(radius, tube, color, p, r, arc = Math.PI * 2) {
      return this.add(new this.T.TorusGeometry(radius, tube, 6, 32, arc), color, p, r, false);
    }

    // Rohr oder Kabel durch mehrere Punkte
    tube(points, radius, color, closed = false) {
      const curve = new this.T.CatmullRomCurve3(points.map((q) => new this.T.Vector3(...q)), closed, 'catmullrom', 0.3);
      return this.add(new this.T.TubeGeometry(curve, points.length * 7, radius, 8, closed), color, undefined, undefined, false);
    }

    line(a, b, color = INK) {
      const c = inkColor(this.T, color);
      this.linePos.push(...a, ...b);
      this.lineCol.push(c.r, c.g, c.b, c.r, c.g, c.b);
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

    // Macht aus jeder Linie ein Viereck: pen = [Seite, halbe Breite]; Tusche ist kräftiger als farbige Hilfslinien
    strokeGeometry() {
      const { T, linePos, lineCol } = this;
      const position = [], other = [], color = [], pen = [], index = [];
      const ink = inkColor(T, INK);
      for (let i = 0; i < linePos.length; i += 6) {
        const a = linePos.slice(i, i + 3);
        const b = linePos.slice(i + 3, i + 6);
        const c = lineCol.slice(i, i + 3);
        const half = Math.abs(c[0] - ink.r) < 0.01 && Math.abs(c[2] - ink.b) < 0.01 ? 0.85 : 0.6;
        const n = position.length / 3;
        for (const [from, to, side] of [[a, b, 1], [a, b, -1], [b, a, -1], [b, a, 1]]) {
          position.push(...from);
          other.push(...to);
          color.push(...c);
          pen.push(side, half);
        }
        index.push(n, n + 1, n + 2, n + 2, n + 1, n + 3);
      }
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position', new T.Float32BufferAttribute(position, 3));
      geometry.setAttribute('other', new T.Float32BufferAttribute(other, 3));
      geometry.setAttribute('color', new T.Float32BufferAttribute(color, 3));
      geometry.setAttribute('pen', new T.Float32BufferAttribute(pen, 2));
      geometry.setIndex(index);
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

    // Baut Fläche, Umriss und Kanten als eine Gruppe
    build({ outline = true } = {}) {
      const { T, style } = this;
      const group = new T.Group();
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3));
      geometry.setAttribute('normal', new T.Float32BufferAttribute(this.nor, 3));
      geometry.setAttribute('color', new T.Float32BufferAttribute(this.col, 3));
      group.fill = new T.Mesh(geometry, style.toon());
      group.add(group.fill);
      if (outline) {
        group.hull = new T.Mesh(geometry, style.hull);
        group.add(group.hull);
      }
      group.lines = new T.Mesh(this.strokeGeometry(), style.lines());
      group.lines.frustumCulled = false;
      group.add(group.lines);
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

  // Gemeinsame Gerätesammlung: Name -> Zeichenfunktion, gefüllt von js/vehicle-models-*.js
  const MODELS = {};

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
  ModelBuilder.prototype.merge = function(other, p, r) {
    const { T } = this;
    const matrix = new T.Matrix4().compose(new T.Vector3(...p),
      new T.Quaternion().setFromEuler(new T.Euler(...r.map((v) => v * DEG))), new T.Vector3(1, 1, 1));
    const transform = (list, normal) => {
      const v = new T.Vector3();
      const out = [];
      for (let i = 0; i < list.length; i += 3) {
        v.set(list[i], list[i + 1], list[i + 2]);
        if (normal) v.transformDirection(matrix); else v.applyMatrix4(matrix);
        out.push(v.x, v.y, v.z);
      }
      return out;
    };
    const append = (target, list) => { for (const v of list) target.push(v); };
    append(this.pos, transform(other.pos, false));
    append(this.nor, transform(other.nor, true));
    append(this.col, other.col);
    append(this.linePos, transform(other.linePos, false));
    append(this.lineCol, other.lineCol);
    return this;
  };

  // Setzt ein vorhandenes Gerät der Sammlung ein, z. B. für eine Gruppe aus mehreren gleichen
  ModelBuilder.prototype.model = function(name, p, r = [0, 0, 0]) {
    const part = this.empty();
    MODELS[name](part);
    return this.merge(part, p, r);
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
    const r = Math.min(w, h) * 0.3;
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

  // Eine 3D-Bühne mit einem Rollcontainer. onPick(fachId, geräteNr) meldet ein angetipptes Fach oder herausgezogenes Gerät.
  class VehicleStage {
    constructor(T, host, unit, onPick) {
      Object.assign(this, { T, host, unit, onPick });
      this.parts = new Map(); // Fach-ID -> { flap, crate, strap, planes, items, open }
      this.onlyItem = null; // Nummer des Geräts, das allein herausfährt
      this.reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.covers = {}; // Fach-ID -> 'plain' | 'asked': Fach ist mit einem Fragezeichen verdeckt
      this.ghost = 0;
      this.ghostGoal = 0;

      // Zeichenfläche, Kamera und Licht
      this.renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.canvas = this.renderer.domElement;
      this.canvas.className = 'vehicle-canvas';
      this.canvas.setAttribute('role', 'img');
      this.canvas.setAttribute('aria-label', `3D-Ansicht ${unit.title}.${unit.compartments.length > 0 ? ' Die Fächer lassen sich auch über die Knöpfe darunter wählen.' : ''}`);
      this.labelLayer = document.createElement('div');
      this.labelLayer.className = 'vehicle-callouts';
      host.append(this.canvas, this.labelLayer);
      this.scene = new T.Scene();
      this.camera = new T.PerspectiveCamera(30, 1, 0.4, 25);
      this.root = new T.Group();
      this.root.position.y = 0.2;
      this.scene.add(this.root);
      this.style = createStyle(T);
      this.buildBody();
      unit.compartments.forEach((c) => this.buildCompartment(c));
      // Höchster Punkt über dem Fahrgestell, auch von Geräten, die oben herausragen
      this.top = Math.max(unit.size.height, ...[...this.parts.values()].flatMap((part) => part.items.map((entry) => entry.top)));

      this.view = { yaw: 0.6, pitch: 0.2, dist: 6, x: 0, y: 1, z: 0 };
      this.goal = { ...this.view };
      this.bindInput();
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(host);
      this.resize();
      this.resetView();
      Object.assign(this.view, this.goal, { yaw: this.goal.yaw - (this.reduceMotion ? 0 : 1.1) });
      this.wake();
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

    // Gestell mit Rollen und Griffen oder eigene Bauform, dazu Platten, Böden und Bodenschatten
    buildBody() {
      const { T, unit, style } = this;
      const { width: w, depth: t } = unit.size;
      const frame = new ModelBuilder(T, style);
      if (unit.body) MODELS[unit.body](frame);
      else this.buildFrame(frame);
      this.root.add(frame.build());

      // Platten und Böden getrennt, damit „Durchblick“ sie durchsichtig machen kann
      const panels = new ModelBuilder(T, style);
      unit.panels.forEach(([face, u0, u1, v0, v1, d = 0.03]) => this.faceBox(panels, face, [u0, u1, v0, v1], 0.012, d, COLORS.panel));
      unit.panels.forEach(([face, u0, u1, v0, v1, d = 0.03]) => panels.sheen(u1 - u0, v1 - v0,
        this.toLocal(face, (u0 + u1) / 2, (v0 + v1) / 2, d - 0.009).toArray(), [0, FACE_YAW[face] / DEG, 0]));
      this.panels = panels.build({ outline: false });
      const shelves = new ModelBuilder(T, style);
      unit.shelves.forEach(([x0, x1, y, z0, z1]) => shelves.box(x1 - x0, 0.012, z1 - z0, COLORS.floor, [(x0 + x1) / 2, y, (z0 + z1) / 2]));
      this.shelves = shelves.build({ outline: false });
      this.root.add(this.panels, this.shelves);

      // Weicher Bodenschatten
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d');
      const grad = g.createRadialGradient(64, 64, 10, 64, 64, 64);
      grad.addColorStop(0, 'rgba(15,23,42,.42)');
      grad.addColorStop(1, 'rgba(15,23,42,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, 128, 128);
      const shadow = new T.Mesh(new T.PlaneGeometry(w + 1.1, t + 1),
        new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }));
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.001;
      this.scene.add(shadow);
    }

    // Ein Fach: Klappe, Kiste oder Gurt, Beschriftung, Tippflächen und Geräte
    buildCompartment(comp) {
      const { T, style, root } = this;
      const [u0, u1, v0, v1] = comp.opening;
      const part = { comp, open: false, flapT: 0, flapV: 0, crateT: 0, crateV: 0, planes: [], shields: {}, items: [] };
      const yaw = FACE_YAW[comp.face];

      // Klappe mit Scharnier unten und zwei roten Verschlüssen
      if (comp.flap) {
        const b = new ModelBuilder(T, style);
        const w = u1 - u0;
        const h = v1 - v0;
        b.box(w - 0.008, h - 0.008, 0.014, COLORS.panel, [0, h / 2, 0]).sheen(w * 0.8, h, [0, h / 2, 0.01], [0, 0, 0]);
        for (const x of [-1, 1]) {
          b.box(0.1, 0.04, 0.012, COLORS.black, [x * (w / 2 - 0.055), h - 0.07, 0.013]);
          b.box(0.03, 0.026, 0.012, COLORS.red, [x * (w / 2 - 0.055), h - 0.07, 0.021]);
          b.box(0.07, 0.016, 0.01, COLORS.steel, [x * w * 0.3, 0.008, 0.012]);
        }
        const flap = b.build({ outline: false });
        part.flap = new T.Group();
        part.flap.position.copy(this.toLocal(comp.face, (u0 + u1) / 2, v0, 0.012));
        part.flap.rotation.y = yaw;
        part.flap.inner = flap;
        part.flap.add(flap);
        root.add(part.flap);
      }

      // Kiste, oben offen, ohne eigene Tiefe bis zur Mitte des Containers; beim Öffnen fährt sie ein Stück heraus
      if (comp.box) {
        const b = new ModelBuilder(T, style);
        const w = u1 - u0 - 0.02;
        const h = v1 - v0 - 0.04;
        const depth = comp.box === true ? this.unit.size.depth / 2 - 0.05 : comp.box;
        b.box(w, 0.012, depth, COLORS.crate, [0, 0.006, 0]);
        for (const x of [-1, 1]) {
          b.box(0.012, h, depth, COLORS.crate, [x * (w / 2 - 0.006), h / 2, 0]);
          b.box(0.022, h - 0.03, 0.01, COLORS.crate, [x * (w / 2 - 0.05), h / 2 - 0.01, depth / 2 + 0.004]);
        }
        b.box(w, h, 0.012, COLORS.crate, [0, h / 2, 0.006 - depth / 2]);
        // Vorderwand mit Griffloch
        const hole = 0.14;
        const side = (w - hole) / 2;
        b.box(w, h - 0.08, 0.012, COLORS.crate, [0, (h - 0.08) / 2, depth / 2 - 0.006]);
        for (const x of [-1, 1]) b.box(side, 0.05, 0.012, COLORS.crate, [x * (hole + side) / 2, h - 0.055, depth / 2 - 0.006]);
        b.box(w + 0.012, 0.03, 0.022, COLORS.crate, [0, h - 0.015, depth / 2 - 0.004]);
        part.crate = b.build({ outline: false });
        part.crate.home = this.toLocal(comp.face, (u0 + u1) / 2, v0 + 0.004, 0.026 + depth / 2);
        part.crate.pull = this.toLocal(comp.face, 0, 0, -0.24).sub(this.toLocal(comp.face, 0, 0, 0));
        part.crate.position.copy(part.crate.home);
        part.crate.rotation.y = yaw;
        root.add(part.crate);
      }

      // Rotes Sicherungsband
      if (comp.strap) {
        const b = new ModelBuilder(T, style);
        const vm = v0 + (v1 - v0) * 0.55;
        const um = (u0 + u1) / 2;
        this.faceBox(b, comp.face, comp.strap === 'upright' ? [um - 0.022, um + 0.022, v0, v0 + 0.36] : [u0 - 0.02, u1 + 0.02, vm - 0.022, vm + 0.022], 0.006, -0.002, COLORS.red);
        this.faceBox(b, comp.face, comp.strap === 'upright' ? [um - 0.028, um + 0.028, v0 + 0.2, v0 + 0.23] : [um - 0.09, um - 0.06, vm - 0.028, vm + 0.028], 0.01, -0.005, COLORS.steel);
        part.strap = b.build({ outline: false });
        root.add(part.strap);
      }

      // Beschriftung wie am echten Container, nur größer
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
      g.fillText(comp.id, 128, 39, 232); // lange Kennungen werden schmaler
      const texture = new T.CanvasTexture(c);
      texture.colorSpace = T.SRGBColorSpace;
      texture.anisotropy = 4;
      const label = new T.Mesh(new T.PlaneGeometry(0.2, 0.056), new T.MeshBasicMaterial({ map: texture }));
      label.position.copy(this.toLocal(comp.face, ...comp.label, -0.014));
      label.rotation.y = yaw;
      root.add(label);

      // Tippflächen; sichtbar nur als Markierung
      for (const [face, a0, a1, b0, b1] of [[comp.face, ...comp.opening], ...(comp.alsoOn || [])]) {
        const plane = new T.Mesh(new T.PlaneGeometry(a1 - a0, b1 - b0),
          new T.MeshBasicMaterial({ transparent: true, opacity: 0.45, depthWrite: false, visible: false }));
        plane.position.copy(this.toLocal(face, (a0 + a1) / 2, (b0 + b1) / 2, -0.03));
        plane.rotation.y = FACE_YAW[face];
        plane.userData.id = comp.id;
        plane.renderOrder = 5;
        part.planes.push(plane);
        root.add(plane);
      }

      // Geräte mit Ruhelage und herausgezogener Lage
      const pose = ([u, v, d, rx, ry, rz]) => ({
        p: this.toLocal(comp.face, u, v, d),
        q: new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0))
          .multiply(new T.Quaternion().setFromEuler(new T.Euler(rx * DEG, ry * DEG, rz * DEG, 'YXZ')))
      });
      comp.items.forEach((item, index) => {
        const b = new ModelBuilder(T, style);
        MODELS[item.model](b);
        const object = b.build();
        object.halo = new T.Mesh(object.fill.geometry, style.halo);
        object.halo.visible = false;
        object.add(object.halo);
        const callout = document.createElement('div');
        callout.className = 'vehicle-callout';
        callout.hidden = true;
        this.labelLayer.append(callout);
        root.add(object);
        const text = item.count > 1 ? `${item.count}× ${item.name}` : item.name;
        object.fill.userData = { id: comp.id, index };
        const entry = { item, text, object, callout, rest: pose(item.rest), out: pose(item.out), t: 0, v: 0 };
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
        const from = this.toLocal(comp.face, Math.max(u0, Math.min(u1, midU + sx * wide)), sy < 0 ? v0 + 0.02 : v1 - 0.02, 0);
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
      const base = this.toLocal(comp.face, midU, v1, -0.06);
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
        const kind = (part.comp.flap || part.comp.box) && covers[id] === 'plain' ? null : covers[id];
        if (kind && !part.shields[kind]) part.shields[kind] = this.buildShields(part, kind === 'asked');
        Object.entries(part.shields).forEach(([key, meshes]) => meshes.forEach((mesh) => { mesh.visible = key === kind; }));
      });
      this.wake();
    }

    // Flächen mit Fragezeichen für alle Seiten eines Fachs, passend zu seinen Tippflächen
    buildShields(part, asked) {
      const { T } = this;
      return part.planes.map((plane) => {
        const { width, height } = plane.geometry.parameters;
        const texture = new T.CanvasTexture(shieldCanvas(width, height, asked));
        texture.colorSpace = T.SRGBColorSpace;
        texture.anisotropy = 4;
        const mesh = new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({ map: texture, side: T.DoubleSide }));
        // Die Tippfläche liegt 3 cm vor der Seite: bei offenen Fächern zurück ins Gestell rücken
        mesh.position.copy(plane.position);
        mesh.rotation.copy(plane.rotation);
        mesh.translateZ(part.comp.flap ? -0.01 : -0.042);
        this.root.add(mesh);
        return mesh;
      });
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

    // Hinterlegt ein Gerät gelb; ohne Angabe wird die Markierung entfernt
    markItem(id = null, index = 0) {
      this.parts.forEach((part) => part.items.forEach((entry, i) => {
        const on = part.comp.id === id && i === index;
        entry.object.halo.visible = on;
        entry.object.fill.material.uniforms.marked.value = on ? 1 : 0;
        entry.callout.classList.toggle('marked', on);
      }));
      this.wake();
    }

    // Fährt die Kamera vor ein Fach; front zeigt es fast gerade von vorn und mittig, ohne Platz für Geräte
    focus(id, front = false) {
      const { comp } = this.parts.get(id);
      const [u0, u1, v0, v1] = comp.opening;
      if (front) {
        const c = this.toLocal(comp.face, (u0 + u1) / 2, (v0 + v1) / 2, 0);
        this.moveTo({ yaw: FACE_YAW[comp.face] + 0.18, pitch: 0.1, x: c.x, y: c.y, z: c.z, dist: Math.max(2.6, this.fitDistance(0.5)) });
        return;
      }
      const p = this.toLocal(comp.face, (u0 + u1) / 2, (v0 + v1) / 2, -0.28);
      this.moveTo({ yaw: FACE_YAW[comp.face] + 0.5, pitch: 0.16, x: p.x, y: p.y + 0.2, z: p.z, dist: this.fitDistance(0.32 + (u1 - u0) * 0.55) });
    }

    // Ganzer Container von schräg vorn
    resetView() {
      this.moveTo({ yaw: 0.6, pitch: 0.2, ...this.wholeView(1.08) });
    }

    // Mitte und Abstand für den ganzen Container; radius gilt für die Maße des RC4 und wächst mit der Größe
    wholeView(radius) {
      const { width, depth } = this.unit.size;
      const height = this.top;
      // Flache Container füllen im Hochformat die Breite, deshalb zählt auch die Grundfläche allein
      const scale = Math.max(Math.hypot(width, height, depth) / Math.hypot(1.2, 1.65, 0.8), Math.hypot(width, depth) / Math.hypot(1.2, 0.8));
      return { x: 0, y: 0.93 * height / 1.65, z: 0, dist: this.fitDistance(radius * scale) };
    }

    // Ganzer Container von der Seite, auf der man gerade steht; wide lässt Platz für ausgefahrene Geräte
    showAll(wide = false) {
      this.moveTo({ yaw: this.goal.yaw, pitch: wide ? 0.3 : 0.2, ...this.wholeView(wide ? 1.55 : 1.08) });
    }

    // Kameraziel setzen; dreht auf dem kürzeren Weg
    moveTo(goal) {
      const turn = Math.PI * 2;
      const delta = ((goal.yaw - this.view.yaw + Math.PI) % turn + turn) % turn - Math.PI;
      this.goal = { ...goal, yaw: this.view.yaw + delta };
      this.wake();
    }

    // Abstand, bei dem eine Kugel mit diesem Radius ganz ins Bild passt
    fitDistance(radius) {
      const half = this.camera.fov * DEG / 2;
      const side = Math.atan(Math.tan(half) * this.camera.aspect);
      return radius / Math.sin(Math.min(half, side * 1.18));
    }

    // ---------- Eingabe ----------

    // Ein Finger dreht, zwei Finger zoomen, kurzes Tippen wählt ein Fach
    bindInput() {
      const pointers = new Map();
      let moved = 0;
      let pinch = 0;
      const spread = () => {
        const [a, b] = [...pointers.values()];
        return Math.hypot(a.x - b.x, a.y - b.y);
      };
      const zoom = (factor) => {
        this.goal.dist = Math.max(1.3, Math.min(this.fitDistance(1.9), this.goal.dist * factor));
        this.wake();
      };
      this.canvas.addEventListener('pointerdown', (e) => {
        this.canvas.setPointerCapture(e.pointerId);
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.size === 1) moved = 0;
        if (pointers.size === 2) { pinch = spread(); moved = 99; }
      });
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
      });
      const release = (e) => {
        const tapped = pointers.size === 1 && moved <= 6 && e.type === 'pointerup';
        pointers.delete(e.pointerId);
        if (tapped) this.pick(e.clientX, e.clientY);
      };
      this.canvas.addEventListener('pointerup', release);
      this.canvas.addEventListener('pointercancel', release);
      this.canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.003));
      }, { passive: false });
    }

    // Sucht das Gerät oder Fach unter dem Finger; Geräte zählen nur, wenn sie herausgezogen sind
    pick(clientX, clientY) {
      const { T } = this;
      const box = this.canvas.getBoundingClientRect();
      const ray = new T.Raycaster();
      ray.setFromCamera(new T.Vector2(((clientX - box.left) / box.width) * 2 - 1, 1 - ((clientY - box.top) / box.height) * 2), this.camera);
      const parts = [...this.parts.values()];
      const items = parts.filter((part) => part.open && !this.covers[part.comp.id])
        .flatMap((part) => part.items.filter((entry) => entry.t > 0.5).map((entry) => entry.object.fill));
      const hit = ray.intersectObjects([...items, ...parts.flatMap((part) => part.planes)], false)[0];
      if (hit) this.onPick(hit.object.userData.id, hit.object.userData.index);
    }

    // ---------- Zeichnen ----------

    resize() {
      const w = Math.max(1, this.host.clientWidth);
      const h = Math.max(1, this.host.clientHeight);
      const before = this.fitDistance(1);
      this.renderer.setSize(w, h, false);
      this.renderer.getDrawingBufferSize(this.style.screen.value);
      this.style.pixel.value = this.renderer.getPixelRatio();
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      // Bildausschnitt beibehalten, wenn sich die Höhe der Leiste darunter ändert
      const scale = this.fitDistance(1) / before;
      this.view.dist *= scale;
      this.goal.dist *= scale;
      // Sofort zeichnen: Die Größenänderung leert das Bild, sonst blitzt der Hintergrund auf
      this.update(0);
      this.renderer.render(this.scene, this.camera);
      this.wake();
    }

    // Startet das Zeichnen; es endet von selbst, sobald nichts mehr in Bewegung ist (schont den Akku)
    wake() {
      if (this.frame || this.disposed) return;
      this.lastTime = 0;
      this.frame = requestAnimationFrame((now) => this.tick(now));
    }

    tick(now) {
      this.frame = 0;
      const dt = this.lastTime ? Math.min(0.04, (now - this.lastTime) / 1000) : 1 / 60;
      const moving = this.update(dt);
      this.renderer.render(this.scene, this.camera);
      this.placeCallouts();
      if (moving && !this.disposed) {
        this.lastTime = now;
        this.frame = requestAnimationFrame((t) => this.tick(t));
      }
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
      const { yaw, pitch, dist, x, y, z } = this.view;
      this.camera.position.set(x + Math.sin(yaw) * Math.cos(pitch) * dist, y + Math.sin(pitch) * dist, z + Math.cos(yaw) * Math.cos(pitch) * dist);
      this.camera.lookAt(x, y, z);

      // Feder mit leichtem Überschwingen
      const spring = (state, posKey, velKey, target) => {
        if (this.reduceMotion) { state[posKey] = target; return; }
        state[velKey] += ((target - state[posKey]) * 95 - state[velKey] * 14) * dt;
        state[posKey] += state[velKey] * dt;
        if (Math.abs(target - state[posKey]) < 0.001 && Math.abs(state[velKey]) < 0.01) state[posKey] = target;
        else moving = true;
      };
      this.parts.forEach((part) => {
        const itemsHome = part.items.every((entry) => entry.t < 0.25);
        if (part.flap) {
          spring(part, 'flapT', 'flapV', part.open || !itemsHome ? 1 : 0);
          part.flap.inner.rotation.x = Math.max(0, part.flapT) * 172 * DEG;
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
          if (wanted && !go) moving = true;
          spring(entry, 't', 'v', go ? 1 : 0);
          entry.object.position.lerpVectors(entry.rest.p, entry.out.p, entry.t);
          // Solange das Gerät in der Kiste liegt, fährt es mit ihr mit
          if (part.crate) entry.object.position.addScaledVector(part.crate.pull, part.crateT * (1 - entry.t));
          entry.object.quaternion.slerpQuaternions(entry.rest.q, entry.out.q, Math.max(0, Math.min(1, entry.t)));
          const shown = !this.covers[part.comp.id];
          entry.object.visible = shown;
          entry.marks.visible = shown && go && entry.t > 0.85;
        });
      });

      // „Durchblick“: Platten, Klappen und Kisten ein- oder ausblenden
      const ghostGap = this.ghostGoal - this.ghost;
      if (Math.abs(ghostGap) > 0.005) moving = true;
      this.ghost += Math.abs(ghostGap) > 0.005 ? ghostGap * ease : ghostGap;
      const fronts = [...this.parts.values()].flatMap((part) => [part.flap?.inner, part.crate]).filter(Boolean);
      [this.panels, this.shelves, ...fronts].forEach((group) => {
        const material = group.fill.material;
        material.transparent = this.ghost > 0.01;
        material.depthWrite = !material.transparent;
        material.uniforms.opacity.value = 1 - this.ghost * 0.88;
        group.lines.material.uniforms.opacity.value = 1 - this.ghost * 0.55;
      });
      return moving;
    }

    // Setzt die Namen an die ausgefahrenen Geräte
    placeCallouts() {
      const { T } = this;
      const w = this.host.clientWidth;
      const h = this.host.clientHeight;
      const view = new T.Vector3(Math.sin(this.view.yaw), 0, Math.cos(this.view.yaw));
      const openCount = [...this.parts.values()].filter((part) => part.open).length;
      this.parts.forEach((part) => {
        const yaw = FACE_YAW[part.comp.face];
        const facing = view.x * Math.sin(yaw) + view.z * Math.cos(yaw) > 0.25;
        part.items.forEach((entry) => {
          // Sind viele Fächer offen, steht je Fach nur die Fachnummer dort, sonst überdecken sich die Namen
          const crowded = openCount > 1;
          const show = !this.covers[part.comp.id] && part.open && entry.t > 0.8 && facing && (!crowded || entry === part.items[0]);
          entry.callout.hidden = !show;
          if (!show) return;
          entry.callout.textContent = crowded ? part.comp.id : entry.text;
          const p = entry.object.getWorldPosition(new T.Vector3());
          p.y -= entry.drop;
          p.project(this.camera);
          const half = entry.callout.offsetWidth / 2 + 4;
          const px = Math.max(half, Math.min(w - half, (p.x + 1) / 2 * w));
          entry.callout.style.transform = `translate(-50%, 0) translate(${px.toFixed(1)}px, ${Math.min(h - 40, (1 - p.y) / 2 * h).toFixed(1)}px)`;
        });
      });
    }

    // Gibt Grafikspeicher und Beobachter frei
    dispose() {
      this.disposed = true;
      cancelAnimationFrame(this.frame);
      this.resizeObserver.disconnect();
      this.scene.traverse((node) => {
        node.geometry?.dispose();
        node.material?.map?.dispose();
        node.material?.dispose?.();
      });
      this.renderer.dispose();
      this.renderer.forceContextLoss();
      this.canvas.remove();
      this.labelLayer.remove();
    }
  }

  // Zeichnet ein Gerät allein und liefert das Bild als Daten-Adresse; genutzt von scripts/geraete-bilder.js
  async function preview(model, width, height) {
    const T = await loadThree();
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1);
    renderer.setSize(width, height);
    const style = createStyle(T);
    style.screen.value.set(width, height);
    style.pixel.value = width / 480;
    const builder = new ModelBuilder(T, style);
    MODELS[model](builder, true);
    const object = builder.build();
    object.rotation.set(0.28, -0.5, 0);
    object.updateMatrixWorld(true);
    const scene = new T.Scene();
    scene.add(object);
    // Kamera so weit weg, dass das ganze Gerät mit etwas Rand ins Bild passt
    const box = new T.Box3().setFromObject(object.fill, true);
    const center = box.getCenter(new T.Vector3());
    const size = box.getSize(new T.Vector3());
    const camera = new T.PerspectiveCamera(26, width / height, 0.05, 20);
    const half = Math.tan(13 * DEG);
    const distance = Math.max(size.y / 2 / half, size.x / 2 / (half * camera.aspect)) * 1.12 + size.z / 2;
    camera.position.set(center.x, center.y, center.z + distance);
    renderer.render(scene, camera);
    const url = renderer.domElement.toDataURL('image/webp', 0.85);
    renderer.dispose();
    renderer.forceContextLoss();
    return url;
  }

  window.Vehicle3D = {
    preview,
    addModels,
    kit: { COLORS, DEG, coil, windings }, // Hilfen zum Zeichnen der Geräte
    get modelNames() { return Object.keys(MODELS); },
    // Lädt Three.js bei Bedarf und baut die Bühne im Element host auf
    async create(host, unit, onPick) {
      const T = await loadThree();
      return new VehicleStage(T, host, unit, onPick);
    }
  };
})();
