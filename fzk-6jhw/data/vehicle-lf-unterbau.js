// Fahrzeugkunde: Geräte unter dem Aufbau auf der Fahrerseite des Löschfahrzeugs 41/1. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// Die Maße sind die des ganzen Fahrzeugs: u auf Seite A ist x + 4,34, d zählt von der Außenseite; Straße bei v = 0.
// quiz: false, weil es nur zwei Geräte sind.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'LF-Unterbau',
  title: 'Unterbau links',
  vehicle: 'Löschfahrzeug',
  bay: true,
  yaw: -0.1,
  pitch: 0.08,
  quiz: false,
  infosUnverified: true,
  size: { width: 8.68, height: 3.35, depth: 2.53 },
  body: 'bay-lf-chassis',
  rails: [],
  panels: [],
  bars: [],
  shelves: [],
  compartments: [
    {
      id: 'LF-Unterbau_1', name: 'Unter der Mannschaftskabine', face: 'A', at: 0.1, opening: [2.45, 3.03, 0.7, 0.95], view: [2.75, 0.7, 1.1, 6, 0.1],
      items: [
        { name: 'Unterlegkeil', count: 2, model: 'wheel-chocks-row-2',
          info: 'Sichert das Fahrzeug gegen Wegrollen. Der Keil wird dicht an den Reifen gelegt.',
          rest: [2.74, 0.83, 0.3, 0, 0, 0], out: [2.74, 0.85, -0.5, 0, -15, 0] }
      ]
    },
    {
      id: 'LF-Unterbau_2', name: 'Hinter dem Klappfach', face: 'A', at: 0.02, opening: [7.5, 7.66, 0.58, 0.74], view: [7.55, 0.7, 1.2, 10, 0.1],
      items: [
        { name: 'Abgasschlauch', count: 1, model: 'exhaust-hose',
          info: 'Wird an den Auspuff gesteckt und leitet die Abgase von der Arbeitsstelle weg.',
          rest: [7.58, 0.66, 0.52, 90, 0, 0], out: [7.4, 0.95, -0.6, 0, 0, 70] }
      ]
    }
  ]
});
