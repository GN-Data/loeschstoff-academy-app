// Fahrzeugkunde: Mehrzweckfahrzeug 11/1 als ganzes Fahrzeug mit seinen Bereichen (Issue #10).
// Maße in Metern wie in js/vehicle-body-mzf.js. Aufbau der Angaben: siehe Kopf von data/fahrzeug-gw.js.
(window.DEFAULT_VEHICLES = window.DEFAULT_VEHICLES || []).push({
  id: 'mzf',
  title: '11/1 Mehrzweckfahrzeug',
  name: 'Mehrzweckfahrzeug',
  body: 'mzf',
  size: { width: 5.8, height: 2.55, depth: 1.93 },
  signs: [],
  areas: [
    {
      id: 'Kabine',
      title: 'Fahrerraum und Mannschaftsraum',
      inText: 'in der Kabine',
      info: 'Der Mannschaftsraum hat eine Schiebetür auf der Beifahrerseite. Zwei Sitzbänke stehen sich gegenüber, dazwischen ist ein Tisch.',
      view: { yaw: -2.85, pitch: 0.12, box: [-1.7, 2.1, 0.3, 2.4, -1.1, -0.8] },
      planes: [['A', 1.2, 3.72, 0.4, 2.3], ['B', 2.08, 4.6, 0.4, 2.3], ['C', 0.1, 1.83, 0.4, 2.3]],
      bay: { id: 'MZF-Kabine', x: -0.28, y: 0.63, z: 0, turn: 0, alone: true }
    },
    {
      id: 'GR',
      locker: true,
      title: 'Heck',
      outside: true,
      info: 'Hinter den zwei Flügeltüren am Heck. Beide Türen schwenken nach außen auf. Unten rechts lässt sich der Auszug mit Atemschutzgeräten und Feuerlöschern am schwarzen Griff herausziehen, die Wanne daneben kann man herausnehmen.',
      view: { yaw: 1.4, pitch: 0.14, box: [2.4, 2.8, 0.2, 2.6, -1.35, 1.35] },
      planes: [['D', 0.05, 1.88, 0.5, 2.3], ['A', 3.72, 5.4, 0.4, 2.3], ['B', 0.4, 2.08, 0.4, 2.3]],
      bay: { id: 'MZF-GR', x: 1.9, y: 0.634, z: 0, turn: 90 }
    }
  ]
});
