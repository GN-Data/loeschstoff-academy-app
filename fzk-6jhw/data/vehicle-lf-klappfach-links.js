// Fahrzeugkunde: Klappfach hinter dem Hinterrad auf der Fahrerseite des Löschfahrzeugs 41/1. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// Die Maße sind die des ganzen Fahrzeugs: u auf Seite A ist x + 4,34, d zählt von der Außenseite; Straße bei v = 0.
// quiz: false, weil es nur ein Fach ist.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'LF-Klappfach-links',
  title: 'Klappfach links',
  vehicle: 'Löschfahrzeug',
  bay: true,
  yaw: 0.1,
  pitch: 0.25,
  quiz: false,
  infosUnverified: true,
  size: { width: 8.68, height: 3.35, depth: 2.53 },
  body: 'bay-lf-flap-left',
  rails: [],
  panels: [],
  bars: [],
  shelves: [],
  compartments: [
    {
      id: 'LF-Klappfach-links_1', name: 'Klappfach', face: 'A', at: 0.03, opening: [6.44, 7.36, 0.55, 1.0], view: [6.9, 0.85, 1.0, 6, 0.2],
      items: [
        { name: 'Verteiler B-CBC', count: 1, model: 'manifold-wheels',
          info: 'Teilt eine B-Leitung in zwei C-Leitungen und eine B-Leitung auf. Jeder Abgang hat ein Handrad.',
          rest: [6.62, 0.7, 0.33, 0, 0, 0], out: [6.5, 0.9, -0.65, 40, 0, 0] },
        { name: 'Druckschlauch B 20 m', count: 1, model: 'hose-b-yellow',
          info: 'Leuchtgelber B-Schlauch, zum Rollen doppelt gelegt.',
          rest: [6.87, 0.71, 0.32, 0, -55, 0], out: [6.85, 1.15, -0.6, 0, 0, 0] },
        { name: 'Druckbegrenzungsventil B', count: 1, model: 'pressure-valve-b',
          info: 'Schützt Schläuche und Geräte vor zu hohem Druck. Steigt der Druck über den eingestellten Wert, lässt es Wasser ab.',
          rest: [6.97, 0.66, 0.22, 0, 0, 0], out: [7.1, 0.8, -0.7, 0, -15, 0] },
        { name: 'Übergangsstück B-C', count: 1, model: 'adapter-b-c',
          info: 'Verbindet eine B-Kupplung mit einer C-Kupplung.',
          rest: [7.22, 0.64, 0.3, 0, 0, 0], out: [7.35, 1.15, -0.6, 0, 0, 0] }
      ]
    }
  ]
});
