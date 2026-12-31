// Fahrzeugkunde: Geräte auf dem Dach des Löschfahrzeugs 41/1. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// Die Maße sind die des ganzen Fahrzeugs: u auf Seite A ist x + 4,34, auf Seite B 4,34 - x, d zählt von der Außenseite; Straße bei v = 0.
// Die Leitern liegen auf den Deckeln der Dachkästen (onDoor): am ganzen Fahrzeug zeichnet sie der Deckel, Lage wie in js/vehicle-body-lf.js.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'LF-Dach',
  title: 'Auf dem Dach',
  vehicle: 'Löschfahrzeug',
  bay: true,
  yaw: -0.45,
  pitch: 0.6,
  infosUnverified: true,
  size: { width: 8.68, height: 3.35, depth: 2.53 },
  body: 'bay-lf-roof',
  rails: [],
  panels: [],
  bars: [],
  shelves: [],
  compartments: [
    {
      id: 'LF-Dach_1', name: 'Auf dem Fahrerhaus', face: 'A', at: 0.85, opening: [1.0, 3.14, 2.78, 3.0], view: [2.1, 3.2, 1.35, -14, 0.5],
      items: [
        { name: 'Schlauchbrücke', count: 4, model: 'hose-bridges-4',
          info: 'Schützt Schläuche, die über eine Straße liegen. Fahrzeuge können darüber fahren.',
          rest: [2.07, 2.89, 1.265, 0, 0, 0], out: [2.07, 3.35, 0.7, 25, 0, 0] }
      ]
    },
    {
      id: 'LF-Dach_2', name: 'Mitte vorn', face: 'A', at: 0.95, opening: [3.75, 5.35, 2.78, 3.35], view: [4.6, 3.3, 1.2, 20, 0.45],
      items: [
        { name: 'Wasserwerfer (Monitor)', count: 1, model: 'water-cannon-lf',
          info: 'Wirft viel Wasser über große Entfernungen. Er lässt sich vom Dach aus schwenken. Mit der mobilen Halterung aus der Dachbox rechts ist er auch am Boden einsetzbar.',
          rest: [4.44, 2.76, 1.265, 0, 0, 0], out: [4.44, 3.3, 0.8, 0, 0, 0] }
      ]
    },
    {
      id: 'LF-Dach_3', name: 'Auf der Dachbox links', below: 'Dachbox links', onDoor: true, face: 'A', at: 0.05, opening: [2.25, 6.65, 3.06, 3.3], view: [4.45, 3.4, 2.3, -10, 0.45],
      items: [
        { name: 'Steckleiter 4-teilig', count: 1, model: 'section-ladders-4',
          info: 'Vier gleiche Teile, die sich zusammenstecken lassen. Damit kommt man bis in das zweite Obergeschoss.',
          rest: [4.44, 3.155, 0.375, 0, 0, 0], out: [4.44, 3.75, 0.1, 40, 0, 0] }
      ]
    },
    {
      id: 'LF-Dach_4', name: 'Auf der Dachbox rechts', below: 'Dachbox rechts', onDoor: true, face: 'A', at: 1.85, opening: [2.4, 8.1, 3.06, 3.4], view: [5.2, 3.5, 2.7, 10, 0.5],
      items: [
        { name: 'Schiebeleiter 3-teilig', count: 1, model: 'extension-ladder-3',
          info: 'Drei Leiterteile, die sich mit einem Seil ausziehen lassen. Die beiden Stützstangen sichern sie gegen Umkippen.',
          rest: [5.26, 3.225, 2.175, 0, 0, 0], out: [5.26, 3.95, 1.75, 40, 0, 0] }
      ]
    }
  ]
});
