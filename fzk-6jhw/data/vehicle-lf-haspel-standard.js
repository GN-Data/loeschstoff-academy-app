// Fahrzeugkunde: Haspel Standard des Löschfahrzeugs 41/1, abgenommen und von allen Seiten zu sehen. Format: siehe Kopf von data/vehicle-rc4.js.
// Man öffnet sie im GR (detail in data/vehicle-lf-gr.js). Dort stehen dieselben Geräte für Üben und Prüfung, hier gibt es keine Fragen.
// Seite A ist die Seite mit dem Griff: u = x + 0,57, d = 0,45 - z; Seite B die Seite der Trommel: u = 0,57 - x, d = 0,45 + z.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'LF-Haspel-Standard',
  title: 'Haspel Standard',
  vehicle: 'Löschfahrzeug',
  word: 'Modell',
  quiz: false,
  yaw: 0.5,
  pitch: 0.3,
  infosUnverified: true,
  size: { width: 1.14, height: 1.47, depth: 0.9 },
  body: 'reel-frame-standard',
  rails: [],
  panels: [],
  bars: [],
  shelves: [],
  compartments: [
    {
      id: 'LF-Haspel-Standard_1', name: 'Trommel', face: 'B', at: 0.05, opening: [0.26, 0.88, 0.1, 0.74], view: [0.57, 0.72, 1.15, -14, 0.2],
      items: [
        { name: 'Druckschlauch B 20 m', count: 5, model: 'reel-hoses-yellow',
          info: 'Fünf B-Schläuche hintereinander auf der Trommel. Beim Vorgehen rollen sie von der Haspel ab.',
          rest: [0.57, 0.42, 0.33, 0, 180, 0], out: [0.57, 0.36, -0.4, 0, 180, 0] },
        { name: 'Abdeckplane', count: 1, model: 'reel-cover',
          info: 'Schützt die Schläuche vor Schmutz und hält sie auf der Trommel. Zwei Riemen schließen sie.',
          rest: [0.57, 0.42, 0.33, 0, 180, 0], out: [0.57, 1.0, -0.3, 0, 180, 0] }
      ]
    },
    {
      id: 'LF-Haspel-Standard_2', name: 'Halter am Griff', face: 'A', at: 0.2, opening: [0.0, 1.14, 0.66, 1.12], view: [0.57, 1.0, 1.15, 12, 0.2],
      items: [
        { name: 'Standrohr B', count: 1, model: 'standpipe-b',
          info: 'Wird auf einen Unterflurhydranten gesetzt. Es hat zwei B-Abgänge mit Ventilen.',
          rest: [0.57, 0.95, 0.42, 0, 0, 90], out: [0.4, 1.25, -0.2, 0, 0, 0] },
        { name: 'Schlüssel für Unterflurhydrant', count: 1, model: 'underground-hydrant-key',
          info: 'Damit wird der Deckel abgehoben und das Ventil des Unterflurhydranten geöffnet.',
          rest: [0.59, 0.86, 0.34, 180, 0, 90], out: [1.1, 1.1, -0.2, 0, 0, 0] },
        { name: 'Schlüssel für Überflurhydrant', count: 1, model: 'hydrant-key',
          info: 'Öffnet und schließt einen Überflurhydranten und die Deckkapseln an seinen Abgängen.',
          rest: [1.04, 0.9, 0.29, 0, 60, -90], out: [0.85, 1.35, -0.2, 0, 0, -10] },
        { name: 'Kugelabsperrhahn B', count: 1, model: 'ball-valve',
          info: 'Absperrhahn mit einer B-Kupplung an jedem Ende. Er wird in eine Schlauchleitung eingesetzt. Mit dem Hebel lässt sich der Wasserfluss sperren und wieder öffnen.',
          rest: [0.05, 0.76, 0.33, 0, 0, 90], out: [-0.05, 0.9, -0.2, 0, 20, 0] },
        { name: 'Kupplungsschlüssel', count: 1, model: 'coupling-wrench',
          info: 'Zum Festziehen und Lösen von Storz-Kupplungen.',
          rest: [0.19, 0.86, 0.29, 0, 0, 62], out: [0.15, 1.3, -0.2, 0, 0, 0] }
      ]
    }
  ]
});
