// Fahrzeugkunde: Gerätefach G4 über dem Hinterrad auf der Beifahrerseite des Löschfahrzeugs 41/1. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// Die Maße sind die des ganzen Fahrzeugs: u auf Seite B ist 4,34 - x, d zählt von der Außenseite; Straße bei v = 0.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'LF-G4',
  title: 'G4 Beifahrerseite über dem Hinterrad',
  vehicle: 'Löschfahrzeug',
  bay: true,
  yaw: 3.44,
  pitch: 0.1,
  infosUnverified: true,
  size: { width: 8.68, height: 3.35, depth: 2.53 },
  body: 'bay-lf-g4',
  rails: [],
  panels: [],
  bars: [],
  shelves: [],
  compartments: [
    {
      id: 'LF-G4_1', name: 'Links unten', face: 'B', at: 0.06, opening: [2.34, 2.76, 1.16, 1.9], view: [2.6, 1.55, 1.0, -12, 0.2],
      items: [
        { name: 'Schaummittelkanister', count: 3, model: 'foam-cans-3',
          info: 'Wird mit dem Zumischer in das Löschwasser gemischt. Daraus entsteht am Strahlrohr Löschschaum.',
          rest: [2.555, 1.175, 0.345, 0, 0, 0], out: [2.55, 1.3, -0.65, 0, -30, 0] }
      ]
    },
    {
      id: 'LF-G4_3', name: 'Auszug links oben', face: 'B', at: 0.05, opening: [2.34, 2.78, 1.992, 2.56], box: 0.52, carrier: 'slide-lf-g4-tank', pull: 0.45, view: [2.6, 2.25, 0.95, -12, 0.2],
      items: [
        { name: 'Schaummitteltank', count: 1, model: 'foam-tank',
          info: 'Fest eingebauter Vorrat an Schaummittel für die Zumischanlage. Er steht auf einem Auszug. Schläuche verbinden ihn mit der Anlage.',
          rest: [2.56, 2.012, 0.34, 0, 0, 0], out: [2.55, 2.0, -0.7, 0, -22, 0] }
      ]
    },
    {
      id: 'LF-G4_2', name: 'Rechts', face: 'B', at: 0.06, opening: [2.82, 3.48, 1.16, 2.58], view: [3.1, 1.95, 1.4, -10],
      items: [
        { name: 'Wassersauger', count: 1, model: 'wet-vacuum-trolley',
          info: 'Saugt Wasser vom Boden auf, das für Tauchpumpen zu flach steht. Er steht auf einer Karre mit zwei Rädern. Saugschlauch, Handrohr, C-Schlauch und Kugelabsperrhahn liegen oben in der schwarzen Wanne. Das Saugrohr mit der Bodendüse ist hinten an der Rückwand befestigt.',
          rest: [3.15, 1.79, 0.36, 0, 0, 0], out: [3.1, 1.85, -0.7, 0, -25, 0],
          parts: [
            { name: 'Saugschlauch', model: 'suction-hose-grey' },
            { name: 'Handrohr', model: 'suction-hand-tube' },
            { name: 'Saugrohr mit Bodendüse', model: 'suction-tube-nozzle' },
            { name: 'C-Schlauch', model: 'c-hose-yellow' },
            { name: 'Kugelabsperrhahn', model: 'ball-valve' }
          ] }
      ]
    }
  ]
});
