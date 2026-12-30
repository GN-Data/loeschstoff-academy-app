// Fahrzeugkunde: Gerätefach G3 über dem Hinterrad auf der Fahrerseite des Löschfahrzeugs 41/1. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// Die Maße sind die des ganzen Fahrzeugs: u auf Seite A ist x + 4,34, d zählt von der Außenseite; Straße bei v = 0.
// Die beiden Getränkekästen sind nur zu sehen und werden nie abgefragt (entschieden, 30.12.2026).
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'LF-G3',
  title: 'G3 Fahrerseite Mitte',
  vehicle: 'Löschfahrzeug',
  bay: true,
  yaw: -0.3,
  pitch: 0.1,
  infosUnverified: true,
  size: { width: 8.68, height: 3.35, depth: 2.53 },
  body: 'bay-lf-g3',
  rails: [],
  panels: [],
  bars: [],
  shelves: [],
  compartments: [
    {
      id: 'LF-G3_1', name: 'Auszug links', face: 'A', at: 0.03, opening: [5.2, 5.76, 1.155, 1.98], box: 0.52, carrier: 'slide-lf-g3', pull: 0.5, view: [5.5, 1.6, 1.15, 24, 0.15],
      items: [
        { name: 'Atemschutzgerät', count: 2, model: 'breathing-apparatus-sides-2',
          info: 'Umluftunabhängiger Atemschutz mit Atemluftflasche. Die beiden Geräte hängen am Auszug und können beim Herausziehen von der Seite angelegt werden.',
          rest: [5.48, 1.55, 0.33, 0, 0, 0], out: [5.48, 1.7, -0.75, 0, 0, 0] }
      ]
    },
    {
      id: 'LF-G3_2', name: 'Mitte', face: 'A', at: 0.06, opening: [5.79, 6.13, 1.16, 2.1], view: [5.95, 1.6, 0.95, -12],
      items: [
        { name: 'Sprungretter', count: 1, model: 'jump-cushion',
          info: 'Luftkissen, das sich mit Druckluft aufstellt. Es fängt Personen auf, die sich nur noch durch einen Sprung retten können.',
          rest: [5.97, 1.565, 0.33, 0, 0, 0], out: [5.95, 1.65, -0.65, 0, -15, 0] }
      ]
    },
    {
      id: 'LF-G3_3', name: 'Rechts', face: 'A', at: 0.06, opening: [6.14, 6.36, 1.16, 2.1], view: [6.05, 1.65, 1.05, -25],
      items: [
        { name: 'Rauchschutzvorhang', count: 2, model: 'smoke-curtains-2',
          info: 'Wird in den Türrahmen geklemmt und hält Brandrauch zurück. Beide stecken in einer gemeinsamen roten Tasche. Einer passt für Türen von 90 bis 150 cm Breite, der andere für 80 bis 140 cm.',
          rest: [6.215, 1.65, 0.32, 0, 0, 0], out: [6.1, 1.75, -0.65, 0, -50, 0],
          content: { model: 'smoke-curtain-content', out: [6.35, 1.75, -0.8, 0, 0, 0], view: [5.75, 1.75, 1.3, -4] } }
      ]
    }
  ]
});
