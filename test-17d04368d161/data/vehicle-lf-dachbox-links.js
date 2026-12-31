// Fahrzeugkunde: Dachkasten auf der Fahrerseite des Löschfahrzeugs 41/1. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// Die Maße sind die des ganzen Fahrzeugs: u auf Seite A ist x + 4,34, auf Seite B 4,34 - x, d zählt von der Außenseite; Straße bei v = 0.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'LF-Dachbox-links',
  title: 'Dachbox links',
  vehicle: 'Löschfahrzeug',
  bay: true,
  yaw: 3.3,
  pitch: 0.75,
  infosUnverified: true,
  size: { width: 8.68, height: 3.35, depth: 2.53 },
  body: 'bay-lf-box-left',
  rails: [],
  panels: [],
  bars: [],
  shelves: [],
  compartments: [
    {
      id: 'LF-Dachbox-links_1', name: 'Ganz vorn', face: 'B', at: 1.86, opening: [4.05, 5.14, 2.79, 3.1], view: [4.65, 3.25, 1.05, 0, 0.6],
      items: [
        { name: 'Hitzeschutzanzug', count: 2, model: 'heat-suits-2',
          info: 'Schützt kurze Zeit vor starker Strahlungswärme. Er wird über der Einsatzkleidung und dem Atemschutzgerät getragen.',
          rest: [4.6, 2.905, 2.155, 0, 180, 0], out: [4.75, 3.55, 1.7, -40, 180, 0] }
      ]
    },
    {
      id: 'LF-Dachbox-links_2', name: 'Mitte vorn', face: 'B', at: 1.86, opening: [3.7, 4.03, 2.79, 3.1], view: [3.95, 3.25, 0.9, 0, 0.6],
      items: [
        { name: 'Hygienekiste für Atemschutz', count: 1, model: 'hygiene-box',
          info: 'Für die Reinigung nach einem Atemschutzeinsatz. Sie steht vorn an der Kastenwand neben der Ersatzkleidung.',
          rest: [3.94, 2.89, 2.155, 0, 0, 0], out: [4.05, 3.5, 1.7, 40, 0, 0] }
      ]
    },
    {
      id: 'LF-Dachbox-links_3', name: 'Mitte hinten', face: 'B', at: 1.86, opening: [2.99, 3.68, 2.79, 3.1], view: [3.35, 3.25, 0.95, 0, 0.6],
      items: [
        { name: 'Ersatzkleidung für Atemschutz', count: 6, model: 'spare-clothes-6',
          info: 'Saubere Kleidung zum Wechseln nach dem Atemschutzeinsatz. Die Pakete sind eingeschweißt und tragen die Größe.',
          rest: [3.38, 2.84, 2.155, 0, 0, 0], out: [3.3, 3.55, 1.7, 45, 0, 0] }
      ]
    },
    {
      id: 'LF-Dachbox-links_4', name: 'Hinten', face: 'B', at: 1.86, opening: [2.16, 2.97, 2.79, 3.1], view: [2.55, 3.2, 0.95, 0, 0.6],
      items: [
        { name: 'Kombinationsschaumrohr S4/M4', count: 1, model: 'foam-pipe-combi',
          info: 'Erzeugt Schwerschaum oder Mittelschaum, umschaltbar am Rohr. Es verbraucht 400 Liter in der Minute.',
          rest: [2.55, 2.91, 2.155, -90, 0, 55], out: [2.55, 3.55, 1.7, 0, 0, 20] }
      ]
    }
  ]
});
