// Fahrzeugkunde: Gerätefach G5 hinten auf der Fahrerseite des Löschfahrzeugs 41/1. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// Die Maße sind die des ganzen Fahrzeugs: u auf Seite A ist x + 4,34, d zählt von der Außenseite; Straße bei v = 0.
// Die Saugschläuche liegen quer im Fahrzeug über dem Pumpenraum.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'LF-G5',
  title: 'G5 Fahrerseite hinten',
  vehicle: 'Löschfahrzeug',
  bay: true,
  yaw: -0.25,
  pitch: 0.1,
  infosUnverified: true,
  size: { width: 8.68, height: 3.35, depth: 2.53 },
  body: 'bay-lf-g5',
  rails: [],
  panels: [],
  bars: [],
  shelves: [],
  compartments: [
    {
      id: 'LF-G5_1', name: 'Köcher links oben', face: 'A', at: 0.06, opening: [6.43, 6.86, 1.83, 2.27], view: [6.75, 2.15, 0.9, -12, 0.1],
      items: [
        { name: 'Reserveflasche Atemschutz', count: 6, model: 'spare-bottles-rack-6',
          info: 'Volle Atemluftflasche zum Tauschen, wenn ein Atemschutzgerät leer geatmet ist.',
          rest: [6.65, 2.155, 0.405, 0, 0, 0], out: [6.7, 2.2, -0.6, 0, -20, 0] }
      ]
    },
    {
      id: 'LF-G5_2', name: 'Ganz oben links', face: 'A', at: 0.06, opening: [6.58, 6.86, 2.28, 2.5], view: [6.8, 2.4, 0.8, -12, 0.35],
      items: [
        { name: 'Kiste Atemfilter', count: 1, model: 'filter-box',
          info: 'Kartons mit Filtern für die Atemschutzmaske. Filter reinigen nur die Umgebungsluft, sie liefern keine eigene Luft.',
          rest: [6.735, 2.277, 0.37, 0, 0, 0], out: [6.8, 2.35, -0.5, 35, -20, 0] }
      ]
    },
    {
      id: 'LF-G5_3', name: 'Auszug rechts oben', face: 'A', at: 0.03, opening: [6.9, 7.62, 2.19, 2.5], box: 1.62, carrier: 'slide-lf-g5', pull: 0.7, view: [7.2, 2.35, 1.35, 22, 0.35],
      items: [
        { name: 'Saugschlauch A', count: 4, model: 'suction-hoses-4',
          info: 'Formstabiler Schlauch, 1,60 m lang, zum Ansaugen von Wasser aus offenen Gewässern oder Behältern.',
          rest: [7.26, 2.295, 0.866, 0, 0, 0], out: [7.2, 2.5, -0.75, 15, 58, 0] }
      ]
    },
    {
      id: 'LF-G5_4', name: 'Mitte', face: 'A', at: 0.06, opening: [6.88, 7.15, 1.84, 2.11], view: [7.0, 1.98, 0.8, -12],
      items: [
        { name: 'Verkehrsleitkegel', count: 5, model: 'traffic-cones-lying-5',
          info: 'Zum Absichern der Einsatzstelle im Straßenverkehr.',
          rest: [7.01, 1.975, 0.31, 0, 0, 0], out: [7.0, 2.02, -0.6, 0, -50, 0] }
      ]
    },
    {
      id: 'LF-G5_5', name: 'Mitte rechts', face: 'A', at: 0.06, opening: [7.16, 7.62, 1.84, 2.11], view: [7.3, 2.0, 0.85, -10],
      items: [
        { name: 'Warnblitzleuchte LED „Feuerwehr“', count: 4, model: 'flash-lights-row-4',
          info: 'Sichert die Einsatzstelle ab. Mehrere Leuchten stimmen ihr Blitzen aufeinander ab. Sie stehen in Ladehaltern im Fahrzeug.',
          rest: [7.36, 2.0, 0.32, 0, 0, 0], out: [7.32, 2.05, -0.6, 0, -35, 0] }
      ]
    },
    {
      id: 'LF-G5_6', name: 'Unten links', face: 'A', at: 0.06, opening: [6.45, 6.83, 1.08, 1.79], view: [6.8, 1.45, 0.95, -12, 0.35],
      items: [
        { name: 'Tauchpumpe TP8 mit Zubehör', count: 1, model: 'pump-crate',
          info: 'Elektrische Pumpe für überflutete Keller und Schächte. In der Kiste liegen auch ein B-Schlauch 20 m, der Kantenschutz und das Stromkabel mit Personenschutzschalter.',
          rest: [6.64, 1.082, 0.38, 0, 0, 0], out: [6.7, 1.2, -0.55, 15, -20, 0],
          parts: [
            { name: 'Tauchpumpe TP8', model: 'submersible-pump-large' },
            { name: 'B-Schlauch 20 m', model: 'hose-b-roll' },
            { name: 'Kantenschutz', model: 'edge-guard' },
            { name: 'Stromkabel mit Personenschutzschalter', model: 'power-cable-prcd' }
          ] }
      ]
    },
    {
      id: 'LF-G5_7', name: 'Unten rechts', face: 'A', at: 0.06, opening: [6.87, 7.62, 1.08, 1.62], view: [7.2, 1.42, 1.05, -14, 0.15],
      items: [
        { name: 'Schlauchtragekorb 3× C', count: 4, model: 'hose-baskets-long-4',
          info: 'In jedem Korb liegen drei zusammengekuppelte C-Schläuche von je 15 m in Buchten. Beim Vorgehen laufen sie von selbst aus.',
          rest: [7.24, 1.325, 0.44, 0, 0, 0], out: [7.2, 1.45, -0.75, 0, -22, 0] }
      ]
    }
  ]
});
