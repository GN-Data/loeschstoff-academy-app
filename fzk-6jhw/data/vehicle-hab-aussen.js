// Fahrzeugkunde: Geräte außen an der Hubarbeitsbühne 33/1. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// Die Maße sind die des ganzen Fahrzeugs: u auf Seite A ist x + 4,65, auf Seite B 4,65 - x; Straße bei v = 0.
// quiz: false, weil diese Geräte schon über „Nur außen“ und „Ganzes Fahrzeug“ abgefragt werden (entschieden, 30.12.2026).
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'HAB-Aussen',
  title: 'Außen am Fahrzeug',
  vehicle: 'Hubarbeitsbühne',
  bay: true,
  yaw: 3.6,
  pitch: 0.2,
  quiz: false,
  infosUnverified: true,
  size: { width: 9.3, height: 3.45, depth: 2.51 },
  body: 'bay-hab-outside',
  rails: [],
  panels: [],
  bars: [],
  shelves: [],
  compartments: [
    {
      id: 'HAB-Aussen_1', name: 'Kasten vor dem G1', face: 'A', at: 0.04, opening: [4.66, 5.02, 1.18, 1.56], view: [4.84, 1.5, 0.8, -16, 0.2],
      items: [
        { name: 'Verkehrsleitkegel', count: 5, model: 'traffic-cones',
          info: 'Zum Absichern der Einsatzstelle im Verkehr. Sie leiten den Verkehr an der Einsatzstelle vorbei.',
          rest: [4.84, 1.37, 0.375, -90, 0, 0], out: [4.6, 1.75, -0.35, 0, 0, 0] }
      ]
    },
    {
      id: 'HAB-Aussen_2', name: 'Kasten neben dem G2', face: 'B', at: 1.05, opening: [4.24, 4.6, 1.34, 2.06], view: [4.45, 1.8, 0.85, 22, 0.3],
      items: [
        { name: 'Feuerlöscher Schaum 6\u00a0l', count: 1, model: 'extinguisher-foam',
          info: 'Löscht Brände von festen Stoffen und Flüssigkeiten (Brandklassen A und B). Er steckt im rot-schwarzen Kasten an der Stirnwand des Aufbaus.',
          rest: [4.4, 1.66, 1.205, 0, 0, 0], out: [4.75, 1.85, 0.3, 0, 10, 0] }
      ]
    },
    {
      id: 'HAB-Aussen_3', name: 'Unter der Plattform', face: 'B', at: 0.02, opening: [6.28, 6.74, 0.5, 0.98], view: [6.5, 0.85, 0.8, 14, 0.2],
      items: [
        { name: 'Kraftstoffkanister 10\u00a0l', count: 1, model: 'fuel-canister',
          info: 'Kraftstoff für den Stromerzeuger. Der Ausgießer dazu liegt im G2.',
          rest: [6.51, 0.64, 0.27, -75, 0, 0], out: [6.45, 0.85, -0.45, 0, 12, 0] }
      ]
    },
    {
      id: 'HAB-Aussen_4', name: 'Heckplattform', face: 'B', at: 0.12, opening: [1.52, 2.06, 1.16, 1.78], view: [1.8, 1.6, 0.95, 14, 0.2],
      items: [
        { name: 'Stromerzeuger', count: 1, model: 'generator-hab',
          info: 'Erzeugt Strom an der Einsatzstelle. Er steht unter der schwarzen Plane.',
          rest: [1.79, 1.44, 0.51, 0, 90, 0], out: [1.95, 1.75, -0.6, 0, 10, 0] }
      ]
    },
    {
      id: 'HAB-Aussen_5', name: 'Unter der Heckplattform links', face: 'A', at: 0.1, opening: [7.08, 7.46, 0.68, 1.04], view: [7.3, 0.9, 0.8, 14, 0.1],
      items: [
        { name: 'Unterlegkeil', count: 1, model: 'wheel-chock-steel',
          info: 'Wird vor oder hinter ein Rad gelegt und sichert das Fahrzeug gegen Wegrollen.',
          rest: [7.27, 0.86, 0.5, 0, 0, 0], out: [7.3, 0.9, -0.4, 0, 25, 0] }
      ]
    },
    {
      id: 'HAB-Aussen_6', name: 'Unter der Heckplattform rechts', face: 'B', at: 0.1, opening: [1.84, 2.22, 0.68, 1.04], view: [2.0, 0.9, 0.8, -14, 0.1],
      items: [
        { name: 'Unterlegkeil', count: 1, model: 'wheel-chock-steel',
          info: 'Wird vor oder hinter ein Rad gelegt und sichert das Fahrzeug gegen Wegrollen.',
          rest: [2.03, 0.86, 0.5, 0, 0, 0], out: [2.0, 0.9, -0.4, 0, -25, 0] }
      ]
    }
  ]
});
