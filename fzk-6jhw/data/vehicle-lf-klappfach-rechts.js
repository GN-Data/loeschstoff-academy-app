// Fahrzeugkunde: Klappfach hinter dem Hinterrad auf der Beifahrerseite des Löschfahrzeugs 41/1. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// Die Maße sind die des ganzen Fahrzeugs: u auf Seite B ist 4,34 - x, d zählt von der Außenseite; Straße bei v = 0.
// quiz: false, weil es zu wenige Fächer für eindeutige Fragen sind.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'LF-Klappfach-rechts',
  title: 'Klappfach rechts',
  vehicle: 'Löschfahrzeug',
  bay: true,
  yaw: 3.04,
  pitch: 0.25,
  quiz: false,
  infosUnverified: true,
  size: { width: 8.68, height: 3.35, depth: 2.53 },
  body: 'bay-lf-flap-right',
  rails: [],
  panels: [],
  bars: [],
  shelves: [],
  compartments: [
    {
      id: 'LF-Klappfach-rechts_1', name: 'Klappfach', face: 'B', at: 0.03, opening: [1.32, 2.24, 0.55, 1.0], view: [1.78, 0.85, 1.0, 6, 0.2],
      items: [
        { name: 'Verteiler B-CBC', count: 1, model: 'manifold-wheels',
          info: 'Teilt eine B-Leitung in zwei C-Leitungen und eine B-Leitung auf. Jeder Abgang hat ein Handrad.',
          rest: [2.04, 0.7, 0.33, 0, 0, 0], out: [2.1, 0.95, -0.65, 40, 0, 0] },
        { name: 'Druckschlauch B 20 m', count: 1, model: 'hose-b-20',
          info: 'Schlauch mit B-Kupplung, zum Beispiel vom Hydranten zum Verteiler.',
          rest: [1.72, 0.74, 0.3, 0, 0, 0], out: [1.7, 1.15, -0.65, 0, -28, 0] },
        { name: 'Übergangsstück B-C', count: 1, model: 'adapter-b-c',
          info: 'Verbindet eine B-Kupplung mit einer C-Kupplung.',
          rest: [1.45, 0.72, 0.36, 0, 0, 0], out: [1.35, 0.95, -0.65, 0, 0, 0] }
      ]
    }
  ]
});
