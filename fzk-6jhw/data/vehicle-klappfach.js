// Fahrzeugkunde: Klappfach des Gerätewagens 59/1 hinter dem rechten Hinterrad. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// Mit nur zwei Geräten lassen sich keine Fragen mit vier Antworten bilden, deshalb quiz: false.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'Klappfach',
  title: 'Klappfach rechts',
  vehicle: 'Gerätewagen',
  bay: true,
  quiz: false,
  infosUnverified: true,
  size: { width: 1.36, height: 0.52, depth: 0.56 },
  body: 'bay-flap',
  rails: [],
  panels: [],
  bars: [],
  shelves: [],
  compartments: [
    {
      id: 'Klappfach_1', name: 'Klappfach rechts', face: 'A', opening: [0.45, 1.3, 0.04, 0.48],
      items: [
        { name: 'Verkehrsleitkegel', count: 5, model: 'traffic-cones',
          info: 'Zum Absichern der Einsatzstelle im Verkehr. Sie leiten den Verkehr an der Einsatzstelle vorbei.',
          rest: [1.12, 0.25, 0.3, -90, 0, 0], out: [1.12, 0.5, -0.5, 0, 0, 0] },
        { name: 'Unterlegkeil', count: 2, model: 'wheel-chocks',
          info: 'Wird vor oder hinter ein Rad gelegt und sichert das Fahrzeug gegen Wegrollen.',
          rest: [0.62, 0.27, 0.12, 0, 0, 0], out: [0.55, 0.42, -0.5, 0, 25, 0] }
      ]
    }
  ]
});
