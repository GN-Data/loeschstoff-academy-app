// Fahrzeugkunde: Hubarbeitsbühne 33/1 als ganzes Fahrzeug mit seinen Bereichen (Issue #10).
// Maße in Metern wie in js/vehicle-body-hab.js. Aufbau der Angaben: siehe Kopf von data/fahrzeug-gw.js.
(window.DEFAULT_VEHICLES = window.DEFAULT_VEHICLES || []).push({
  id: 'hab',
  title: '33/1 Hubarbeitsbühne',
  name: 'Hubarbeitsbühne',
  body: 'hab',
  size: { width: 9.3, height: 3.45, depth: 2.51 },
  signs: [
    { text: 'G1', face: 'A', u: 5.9, v: 1.5, scale: 2 },
    { text: 'G2', face: 'B', u: 3.4, v: 1.5, scale: 2 }
  ],
  areas: [
    {
      id: 'Kabine',
      title: 'Fahrerhaus',
      inText: 'in der Kabine',
      info: 'Das Fahrerhaus hat zwei Türen und drei Sitze. Der Beifahrersitz ganz außen ist hochgeklappt, darunter ist ein Staukasten.',
      view: { yaw: 2.88, pitch: 0.1, box: [-4.7, -2.9, 0.4, 2.9, -2, -0.9] },
      planes: [['A', 0.05, 1.8, 0.4, 2.9], ['B', 7.5, 9.25, 0.4, 2.9], ['C', 0.05, 2.45, 0.4, 2.9]],
      bay: { id: 'HAB-Kabine', x: -3.7, y: 1.1, z: 0, turn: 0, alone: true }
    },
    {
      id: 'G1',
      locker: true,
      title: 'Gerätefach Fahrerseite',
      outside: true,
      info: 'Der Rollladen läuft nach oben.',
      view: { yaw: -0.3, pitch: 0.1, box: [0.3, 2.3, 0.6, 2.7, 0.9, 1.7] },
      planes: [['A', 5.05, 6.75, 1.2, 2.5]],
      bay: { id: 'HAB-G1', x: 1.25, y: 1.24, z: 0.67, turn: 0 }
    },
    {
      id: 'G2',
      locker: true,
      title: 'Gerätefach Beifahrerseite',
      outside: true,
      info: 'Der Rollladen läuft nach oben.',
      view: { yaw: 3.44, pitch: 0.1, box: [0.3, 2.3, 0.6, 2.7, -1.7, -0.9] },
      planes: [['B', 2.55, 4.25, 1.2, 2.5]],
      bay: { id: 'HAB-G2', x: 1.25, y: 1.24, z: -0.67, turn: 180 }
    },
    {
      id: 'Außen',
      title: 'Geräte außen am Fahrzeug',
      inText: 'außen am Fahrzeug',
      outside: true,
      info: 'Diese Geräte liegen nicht in einem Gerätefach, sondern in Kästen und Halterungen auf und unter der Plattform.',
      view: { yaw: 3.6, pitch: 0.2, box: [-2.4, 3.4, 0.3, 2.4, -1.5, -0.9] },
      planes: [['B', 1.2, 2.13, 0.6, 1.8], ['B', 4.3, 6.75, 0.45, 1.9], ['A', 2.5, 5.02, 0.45, 1.9], ['A', 7.1, 8.1, 0.6, 1.5]],
      bay: { id: 'HAB-Aussen', x: 0, y: 0, z: 0, turn: 0, always: true }
    }
  ]
});
