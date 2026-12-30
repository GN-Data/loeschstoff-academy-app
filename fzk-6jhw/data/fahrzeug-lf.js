// Fahrzeugkunde: Löschfahrzeug 41/1 als ganzes Fahrzeug mit seinen Bereichen (Issue #10).
// Maße in Metern wie in js/vehicle-body-lf.js. Aufbau der Angaben: siehe Kopf von data/fahrzeug-gw.js.
// d bei Schildern und als sechster Wert der Tippflächen: Abstand der Fläche nach innen, am Heck sitzt sie vor den Haspeln.
(window.DEFAULT_VEHICLES = window.DEFAULT_VEHICLES || []).push({
  id: 'lf',
  title: '41/1 Löschfahrzeug',
  name: 'Löschfahrzeug',
  body: 'lf',
  size: { width: 8.68, height: 3.35, depth: 2.53 },
  signs: [
    { text: 'G1', face: 'A', u: 4.33, v: 1.45, scale: 2 },
    { text: 'G3', face: 'A', u: 5.77, v: 1.45, scale: 2 },
    { text: 'G5', face: 'A', u: 7.03, v: 1.45, scale: 2 },
    { text: 'G2', face: 'B', u: 4.35, v: 1.45, scale: 2 },
    { text: 'G4', face: 'B', u: 2.91, v: 1.45, scale: 2 },
    { text: 'G6', face: 'B', u: 1.65, v: 1.45, scale: 2 },
    { text: 'GR', face: 'D', u: 1.265, v: 1.45, scale: 2, d: 0.98 }
  ],
  areas: [
    {
      id: 'Kabine',
      title: 'Fahrerhaus und Mannschaftskabine',
      inText: 'in der Kabine',
      info: 'Hinter den vier Türen der Kabine. Vorne sitzen Fahrer und Gruppenführer, dahinter liegt ohne Trennwand die Mannschaftskabine.',
      view: { yaw: -0.5, pitch: 0.14, box: [-4.4, -0.9, 0.3, 2.9, 0.9, 2.1] },
      planes: [['A', 0.05, 1.5, 0.35, 2.8], ['A', 1.5, 3.4, 0.9, 2.8], ['B', 5.28, 8.63, 0.35, 2.8], ['C', 0.05, 2.48, 0.35, 2.8]],
      bay: { id: 'LF-Kabine', x: -2.54, y: 1.045, z: 0, turn: 0, alone: true }
    },
    {
      id: 'G1',
      locker: true,
      title: 'Gerätefach Fahrerseite vorn',
      outside: true,
      info: 'Der Rollladen läuft nach oben.',
      view: { yaw: -0.3, pitch: 0.1, box: [-1, 1, 0.3, 2.9, 0.9, 1.7] },
      planes: [['A', 3.5, 5.14, 0.4, 2.95]],
      bay: { id: 'LF-G1', x: 0, y: 0, z: 0, turn: 0, through: 'G2' }
    },
    {
      id: 'G2',
      locker: true,
      title: 'Gerätefach Beifahrerseite vorn',
      outside: true,
      info: 'Der Rollladen läuft nach oben.',
      view: { yaw: 2.84, pitch: 0.1, box: [-1, 1, 0.3, 2.9, -1.7, -0.9] },
      planes: [['B', 3.54, 5.18, 0.4, 2.95]],
      bay: { id: 'LF-G2', x: 0, y: 0, z: 0, turn: 0, through: 'G1' }
    },
    {
      id: 'G3',
      locker: true,
      title: 'Gerätefach Fahrerseite über dem Hinterrad',
      outside: true,
      info: 'Der Rollladen läuft nach oben.',
      view: { yaw: -0.3, pitch: 0.1, box: [0.6, 2.2, 0.8, 2.9, 0.9, 1.7] },
      planes: [['A', 5.16, 6.38, 1.1, 2.95]],
      bay: { id: 'LF-G3', x: 0, y: 0, z: 0, turn: 0 }
    },
    {
      id: 'G4',
      locker: true,
      title: 'Gerätefach Beifahrerseite über dem Hinterrad',
      outside: true,
      info: 'Der Rollladen läuft nach oben.',
      view: { yaw: 3.44, pitch: 0.1, box: [0.6, 2.2, 0.8, 2.9, -1.7, -0.9] },
      planes: [['B', 2.3, 3.52, 1.1, 2.95]],
      bay: { id: 'LF-G4', x: 0, y: 0, z: 0, turn: 0 }
    },
    {
      id: 'G5',
      locker: true,
      title: 'Gerätefach Fahrerseite hinten',
      outside: true,
      info: 'Der Rollladen läuft nach oben.',
      view: { yaw: 0.3, pitch: 0.1, box: [1.9, 3.5, 0.8, 2.9, 0.9, 1.7] },
      planes: [['A', 6.4, 7.7, 1.04, 2.95]],
      bay: { id: 'LF-G5', x: 0, y: 0, z: 0, turn: 0 }
    },
    {
      id: 'G6',
      locker: true,
      title: 'Gerätefach Beifahrerseite hinten',
      outside: true,
      info: 'Der Rollladen läuft nach oben.',
      view: { yaw: 2.84, pitch: 0.1, box: [1.9, 3.5, 0.8, 2.9, -1.7, -0.9] },
      planes: [['B', 0.98, 2.28, 1.04, 2.95]],
      bay: { id: 'LF-G6', x: 0, y: 0, z: 0, turn: 0 }
    },
    {
      id: 'GR',
      locker: true,
      title: 'Heck mit Pumpe',
      outside: true,
      info: 'Der Rollladen läuft nach oben. Dahinter ist der Pumpenstand.',
      view: { yaw: 1.4, pitch: 0.14, box: [2.8, 4.7, 0.1, 2.8, -2, 2] },
      planes: [['D', 0, 2.53, 0.3, 2.95, 0.98], ['D', 0, 2.53, 0.3, 1.5, 0.1], ['A', 7.74, 8.6, 0.3, 1.5, 0.1], ['B', 0.08, 0.94, 0.3, 1.5, 0.1]],
      bay: { id: 'LF-GR', x: 0, y: 0, z: 0, turn: 0 }
    },
    {
      id: 'Unterbau',
      title: 'Unter dem Aufbau, Fahrerseite',
      inText: 'im Unterbau links',
      outside: true,
      info: 'Die Unterlegkeile stehen über der Trittstufe der Mannschaftskabine, der Abgasschlauch steckt hinter dem Klappfach in einem Kanal.',
      view: { yaw: -0.1, pitch: 0.08, box: [-2.3, 3.5, 0.2, 1.4, 0.9, 1.4] },
      planes: [['A', 1.9, 3.4, 0.33, 0.9], ['A', 7.42, 7.72, 0.5, 0.95]],
      bay: { id: 'LF-Unterbau', x: 0, y: 0, z: 0, turn: 0, always: true }
    },
    {
      id: 'Klappfach links',
      title: 'Hinter dem Hinterrad, Fahrerseite',
      inText: 'im Klappfach links',
      outside: true,
      info: 'Die Klappe unter dem G5 geht nach unten auf.',
      view: { yaw: 0.2, pitch: 0.2, box: [1.9, 3.3, 0.2, 1.4, 0.9, 1.9] },
      planes: [['A', 6.42, 7.38, 0.5, 1.02]],
      bay: { id: 'LF-Klappfach-links', x: 0, y: 0, z: 0, turn: 0 }
    },
    {
      id: 'Klappfach rechts',
      title: 'Hinter dem Hinterrad, Beifahrerseite',
      inText: 'im Klappfach rechts',
      outside: true,
      info: 'Die Klappe unter dem G6 geht nach unten auf.',
      view: { yaw: 2.94, pitch: 0.2, box: [1.9, 3.3, 0.2, 1.4, -1.9, -0.9] },
      planes: [['B', 1.42, 2.26, 0.5, 1.02]],
      bay: { id: 'LF-Klappfach-rechts', x: 0, y: 0, z: 0, turn: 0 }
    },
    {
      id: 'Dach',
      title: 'Leitern, Wasserwerfer und Schlauchbrücken',
      inText: 'auf dem Dach',
      outside: true,
      info: 'Über die Leiter am Heck kommt man auf das Dach. Die Leitern liegen auf den Deckeln der beiden Dachkästen.',
      view: { yaw: -0.45, pitch: 0.6, box: [-3.4, 3.6, 2.7, 3.5, -1.2, 1.2] },
      // Seitenflächen in der Fahrzeugmitte mit Lücke: Dort ist der eingefahrene Lichtmast selbst antippbar
      planes: [['A', 0.9, 3.2, 2.9, 3.2, 1.26], ['A', 3.65, 8.1, 2.9, 3.2, 1.26], ['B', 0.5, 5.03, 2.9, 3.2, 1.26], ['B', 5.48, 7.0, 2.9, 3.2, 1.26], ['T', -3.6, -1.25, -1.2, 1.2, 2.8], ['T', -0.95, 3.3, -0.56, 0.56, 2.77],
        // Seitlich bleibt vor dem Lichtmast eine Lücke. Enden der Steckleiter links und der Schiebeleiter rechts, die Mitte gehört zum Dachkasten darunter
        ['T', -2.1, -0.55, 0.56, 1.27, 3.1, 'LF-Dach_3'], ['T', 1.55, 2.32, 0.56, 1.27, 3.1, 'LF-Dach_3'],
        ['A', 2.24, 3.2, 3.06, 3.35, 0, 'LF-Dach_3'], ['A', 5.89, 6.66, 3.06, 3.35, 0, 'LF-Dach_3'],
        ['B', 4.89, 6.44, 3.06, 3.35, 1.83, 'LF-Dach_3'], ['B', 2.02, 2.79, 3.06, 3.35, 1.83, 'LF-Dach_3'],
        ['T', -1.94, -0.5, -1.27, -0.56, 3.1, 'LF-Dach_4'], ['T', 2.6, 3.78, -1.27, -0.56, 3.1, 'LF-Dach_4'],
        ['B', 5.48, 6.28, 3.1, 3.4, 0, 'LF-Dach_4'], ['B', 0.56, 1.74, 3.1, 3.4, 0, 'LF-Dach_4'],
        ['A', 2.4, 3.84, 3.1, 3.4, 1.83, 'LF-Dach_4'], ['A', 6.94, 8.12, 3.1, 3.4, 1.83, 'LF-Dach_4']],
      bay: { id: 'LF-Dach', x: 0, y: 0, z: 0, turn: 0, always: true }
    },
    {
      id: 'Dachbox links',
      title: 'Dachkasten auf der Fahrerseite',
      inText: 'in der Dachbox links',
      outside: true,
      info: 'Der Deckel geht zur Fahrerseite hin auf und nimmt die Steckleiter mit.',
      view: { yaw: 3.3, pitch: 0.75, box: [-0.9, 2.3, 2.7, 3.5, 0.5, 1.3] },
      planes: [['T', -0.55, 1.55, 0.56, 1.27, 3.1], ['A', 3.65, 5.89, 3.06, 3.35], ['A', 3.4, 6.6, 2.9, 3.06], ['B', 2.79, 4.89, 3.06, 3.35, 1.83], ['B', 2.09, 5.29, 2.78, 3.06, 1.83]],
      bay: { id: 'LF-Dachbox-links', x: 0, y: 0, z: 0, turn: 0 }
    },
    {
      id: 'Dachbox rechts',
      title: 'Dachkasten auf der Beifahrerseite',
      inText: 'in der Dachbox rechts',
      outside: true,
      info: 'Der Deckel geht zur Beifahrerseite hin auf und nimmt die Schiebeleiter mit.',
      view: { yaw: -0.15, pitch: 0.75, box: [-0.9, 3.3, 2.7, 3.5, -1.3, -0.5] },
      planes: [['T', -0.5, 2.6, -1.27, -0.56, 3.1], ['B', 1.74, 5.03, 3.1, 3.4], ['B', 1.04, 5.29, 2.9, 3.1], ['A', 3.84, 6.94, 3.1, 3.4, 1.83], ['A', 3.4, 7.64, 2.78, 3.1, 1.83]],
      bay: { id: 'LF-Dachbox-rechts', x: 0, y: 0, z: 0, turn: 0 }
    },
    {
      id: 'Lichtmast',
      title: 'Auf dem Dach vor dem Wasserwerfer',
      info: 'Fest verbaut. Zum Ausleuchten der Einsatzstelle fährt er senkrecht nach oben aus. Bedient wird er am schmalen blauen Kasten im G2.',
      view: { yaw: 0.75, pitch: 0.12, box: [-2.2, 1.2, 2.5, 5.7, -0.8, 0.8] }
    }
  ]
});
