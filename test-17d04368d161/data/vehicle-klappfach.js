// Fahrzeugkunde: Klappfach des Gerätewagens 59/1 hinter dem rechten Hinterrad. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// quiz: false, weil diese Geräte schon über „Nur außen“ und „Ganzes Fahrzeug“ abgefragt werden (entschieden, 31.12.2026).
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'Klappfach',
  title: 'Klappfach rechts',
  vehicle: 'Gerätewagen',
  bay: true,
  yaw: 0.25,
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
      id: 'Klappfach_1', name: 'Klappfach rechts', face: 'A', opening: [0.06, 1.3, 0.04, 0.48], view: [0.66, 0.4, 0.68, 17],
      items: [
        { name: 'Steuerung der Ladebordwand', count: 1, model: 'lift-control',
          info: 'Fest eingebaut. Mit den Hebeln wird die Ladebordwand bewegt. Vorher muss sie im Fahrerhaus mit einem Knopf freigegeben werden. Ihn gibt es an zwei Stellen: neben dem Lenkrad beim Licht und an der Fahrertür.',
          rest: [0.26, 0.34, 0.16, 0, 0, 0], out: [0.16, 0.62, -0.4, 0, 0, 0] },
        { name: 'Verkehrsleitkegel', count: 5, model: 'traffic-cones',
          info: 'Zum Absichern der Einsatzstelle im Verkehr. Sie leiten den Verkehr an der Einsatzstelle vorbei.',
          rest: [1.12, 0.25, 0.3, -90, 0, 0], out: [1.12, 0.5, -0.5, 0, 0, 0] },
        { name: 'Unterlegkeil', count: 2, model: 'wheel-chocks',
          info: 'Wird vor oder hinter ein Rad gelegt und sichert das Fahrzeug gegen Wegrollen.',
          rest: [0.62, 0.27, 0.12, 0, 0, 0], out: [0.6, 0.22, -0.5, 0, 25, 0] }
      ]
    }
  ]
});
