// Fahrzeugkunde: Gerätefach G2 der Hubarbeitsbühne 33/1 auf der Beifahrerseite. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// Kiste 6 trägt am Fahrzeug eine Nummer, die übrigen Plätze Namen (name). Seite A ist die offene Seite, Boden bei v = 0.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'HAB-G2',
  title: 'G2 Beifahrerseite',
  vehicle: 'Hubarbeitsbühne',
  bay: true,
  yaw: -0.25,
  infosUnverified: true,
  size: { width: 1.58, height: 1.1, depth: 1.1 },
  body: 'bay-hab-g2',
  rails: [],
  panels: [],
  bars: [],
  shelves: [],
  compartments: [
    {
      id: 'HAB-G2_1', name: 'Kiste 6', face: 'A', opening: [0.14, 0.62, 0.556, 0.85], box: 0.86, carrier: 'crate-hab-6', pull: 0.42, view: [0.45, 1.0, 0.85, 12, 0.3],
      items: [
        { name: 'Tragetasche mit 10 Fluchthauben', count: 1, model: 'escape-hood-bag-large',
          info: 'Eine Fluchthaube schützt eine Person beim Verlassen eines verrauchten Bereichs für kurze Zeit vor Brandrauch.',
          rest: [0.38, 0.75, 0.24, 0, 0, 0], out: [0.2, 1.24, -0.5, 25, 14, 0] },
        { name: 'Feuerwehrleine', count: 3, model: 'rescue-ropes-row-3',
          info: '30 m lange Leine im Beutel, zum Beispiel zum Sichern und Retten von Personen und zum Hochziehen von Geräten.',
          rest: [0.38, 0.65, 0.63, 0, 0, 0], out: [0.84, 1.22, -0.5, 50, -14, 0] }
      ]
    },
    {
      id: 'HAB-G2_2', name: 'Links', face: 'A', opening: [0.02, 0.315, 0.03, 0.5], view: [0.4, 0.6, 1.0, 12, 0.15],
      items: [
        { name: 'Bolzenschneider', count: 1, model: 'bolt-cutter-blue',
          info: 'Zum Durchtrennen von Ketten, Schlössern und Stäben. Er hängt an der linken Seitenwand.',
          rest: [0.055, 0.46, 0.13, 0, 90, -90], out: [-0.12, 0.98, -0.5, 0, 0, -90] },
        { name: 'Tragetasche mit 10 Fluchthauben', count: 1, model: 'escape-hood-bag-long',
          info: 'Eine Fluchthaube schützt eine Person beim Verlassen eines verrauchten Bereichs für kurze Zeit vor Brandrauch.',
          rest: [0.235, 0.17, 0.36, 0, 0, 0], out: [0.32, 0.36, -0.55, 15, 40, 0] },
        { name: 'Atemschutzmaske', count: 2, model: 'masks-2',
          info: 'Wird an das Atemschutzgerät angeschlossen. Die Maske muss dicht am Gesicht sitzen, vor dem Einsatz die Dichtheit prüfen.',
          rest: [0.235, 0.15, 0.85, 0, 90, 0], out: [0.68, 0.88, -0.5, 20, 0, 0] }
      ]
    },
    {
      id: 'HAB-G2_3', name: 'Offene Wanne', face: 'A', opening: [0.32, 0.62, 0.03, 0.5], view: [0.55, 0.6, 0.95, 4, 0.2],
      items: [
        { name: 'Halligan-Tool mit Holzspalthammer', count: 1, model: 'halligan-maul',
          info: 'Zwei Werkzeuge, mit Klett und Tragehalterung verbunden, damit immer beide mitgenommen werden. Das Halligan-Tool hat Klaue, Schneide und Dorn und öffnet Türen und Fenster. Mit dem Spalthammer wird es eingeschlagen.',
          rest: [0.46, 0.1, 0.53, 90, 0, 0], out: [0.3, 0.68, -0.5, 0, 0, 0] },
        { name: 'Gurtset für die Krankentragenhalterung', count: 1, model: 'stretcher-strap-set',
          info: 'Spanngurte in einer orangen Tasche. Damit wird die Krankentrage in ihrer Halterung am Korb gesichert.',
          rest: [0.565, 0.23, 0.68, 0, -80, 0], out: [0.76, 0.86, -0.5, 0, -12, 0] }
      ]
    },
    {
      id: 'HAB-G2_4', name: 'Auszug', face: 'A', opening: [0.645, 1.085, 0.03, 0.78], box: 1.02, carrier: 'slide-hab', pull: 0.6, view: [0.86, 0.62, 1.15, 22, 0.24],
      items: [
        { name: 'Atemschutzgerät', count: 2, model: 'breathing-apparatus-racked-2',
          info: 'Versorgt eine Person mit Atemluft aus der Flasche, unabhängig von der Luft in der Umgebung. Im Fahrzeug ist es mit blauen Gurten auf dem Auszug gesichert.',
          rest: [0.865, 0.385, 0.55, 0, 0, 0], out: [1.3, 0.72, -0.75, 0, 62, 0] }
      ]
    },
    {
      id: 'HAB-G2_5', name: 'Rechts', face: 'A', opening: [1.11, 1.56, 0.03, 0.66], view: [1.25, 0.55, 0.95, -12, 0.15],
      items: [
        { name: 'Warnblitzleuchte LED „Feuerwehr“', count: 2, model: 'warning-lights-upright-2',
          info: 'Gelbe Blitzleuchte zum Absichern der Einsatzstelle. Im Fahrzeug steht sie im roten Ladehalter.',
          rest: [1.3, 0.21, 0.18, 0, 0, 0], out: [1.2, 0.36, -0.5, 0, 0, 0] },
        { name: 'Reserveflasche Atemschutz', count: 2, model: 'spare-bottles-2',
          info: 'Volle Atemluftflasche zum Wechseln. Sie wird gegen die leere Flasche am Atemschutzgerät getauscht.',
          rest: [1.295, 0.375, 0.8, 0, 0, 0], out: [1.12, 0.86, -0.5, 0, -30, 0] },
        { name: 'Ausgießer für den Kraftstoffkanister', count: 1, model: 'canister-spout',
          info: 'Wird auf den Kraftstoffkanister gesetzt, um den Stromerzeuger ohne Verschütten zu betanken.',
          rest: [1.5, 0.35, 0.19, 0, 90, 0], out: [1.52, 0.6, -0.5, 0, -15, 0] }
      ]
    }
  ]
});
