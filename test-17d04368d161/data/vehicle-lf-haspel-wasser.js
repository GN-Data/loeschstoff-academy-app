// Fahrzeugkunde: Haspel Wasser des Löschfahrzeugs 41/1, abgenommen und von allen Seiten zu sehen. Format: siehe Kopf von data/vehicle-rc4.js.
// Man öffnet sie im GR (detail in data/vehicle-lf-gr.js). Dort stehen dieselben Geräte für Üben und Prüfung, hier gibt es keine Fragen.
// Seite A ist die Seite mit dem Griff: u = x + 0,57, d = 0,45 - z; Seite B die Seite der Trommel: u = 0,57 - x, d = 0,45 + z; Seite D: u = 0,45 - z, d = 0,57 - x.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'LF-Haspel-Wasser',
  title: 'Haspel Wasser',
  vehicle: 'Löschfahrzeug',
  word: 'Modell',
  quiz: false,
  yaw: 0.5,
  pitch: 0.3,
  infosUnverified: true,
  size: { width: 1.14, height: 1.47, depth: 0.9 },
  body: 'reel-frame-water',
  rails: [],
  panels: [],
  bars: [],
  shelves: [],
  compartments: [
    {
      id: 'LF-Haspel-Wasser_1', name: 'Trommel', face: 'B', at: 0.05, opening: [0.26, 0.88, 0.1, 0.74], view: [0.57, 0.72, 1.15, -14, 0.2],
      items: [
        { name: 'Druckschlauch B 20 m', count: 5, model: 'reel-hoses-white',
          info: 'Fünf B-Schläuche hintereinander auf der Trommel. Beim Vorgehen rollen sie von der Haspel ab.',
          rest: [0.57, 0.42, 0.33, 0, 180, 0], out: [0.57, 0.36, -0.4, 0, 180, 0] },
        { name: 'Abdeckplane', count: 1, model: 'reel-cover',
          info: 'Schützt die Schläuche vor Schmutz und hält sie auf der Trommel. Zwei Riemen schließen sie.',
          rest: [0.57, 0.42, 0.33, 0, 180, 0], out: [0.57, 1.0, -0.3, 0, 180, 0] }
      ]
    },
    {
      id: 'LF-Haspel-Wasser_2', name: 'Handkurbel rechts', face: 'D', at: 0.02, opening: [0.42, 0.72, 0.36, 0.64], view: [0.57, 0.6, 0.85, 14, 0.2],
      items: [
        { name: 'Handkurbel für die Haspel', count: 1, model: 'reel-crank',
          info: 'Damit wickelt man die Schläuche nach dem Einsatz wieder auf die Trommel.',
          rest: [0.57, 0.5, 0.07, 0, 0, 0], out: [0.57, 0.75, -0.25, 0, -25, 0] }
      ]
    }
  ]
});
