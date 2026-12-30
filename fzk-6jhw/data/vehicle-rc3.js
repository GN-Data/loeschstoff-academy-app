// Fahrzeugkunde: Rollcontainer RC3 mit Fächern und Geräten (Issue #10). Aufbau und Felder: siehe Kopf von data/vehicle-rc4.js.
// Maße aus Fotos geschätzt. Das Ende mit Kehrmaschine und Streuwagen (Seite C) ist niedriger und oben offen.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'RC3',
  title: 'RC3 Ölschaden',
  vehicle: 'Gerätewagen',
  infosUnverified: true,
  size: { width: 1.2, height: 1.42, depth: 0.8 },
  low: { width: 0.535, height: 1, roof: 0.66 },
  handle: 0.76,
  rails: [],
  panels: [['B', 0.06, 0.495, 0.5225, 1.37, 0.2]], // Trennwand zwischen Kanistern und Kisten
  bars: [
    ['A', 0.535, 0.58, 0.08, 1.37], ['A', 0.66, 0.705, 0.08, 1.37],
    ['A', 0.06, 0.535, 0.31, 0.35], ['A', 0.06, 0.535, 0.6, 0.64],
    ['A', 0.085, 0.12, 1, 1.13], ['A', 0.42, 0.455, 1, 1.13],
    ['A', 0.705, 1.14, 0.4775, 0.5225], ['A', 0.705, 1.14, 0.92, 0.9645],
    ['C', 0.06, 0.74, 1.37, 1.42, 0.5575], ['C', 0.06, 0.74, 0.955, 1, 0.5575],
    // Halterung der Tellerbürsten
    ['C', 0.385, 0.415, 1, 1.12, 0.52], ['C', 0.385, 0.415, 0.97, 1, 0.52],
    // Erhöhte Halterung der Straßenbesen
    ['B', 0.495, 0.54, 0.08, 1.56], ['B', 0.62, 0.665, 0.08, 1.56],
    ['B', 0.495, 0.54, 1.42, 1.56, 0.33], ['B', 0.62, 0.665, 1.42, 1.56, 0.33],
    ['C', 0.05, 0.31, 1.515, 1.56, 0.5575], ['C', 0.05, 0.31, 1.515, 1.56, 0.6825],
    ['B', 0.665, 1.14, 0.31, 0.35], ['B', 0.665, 1.14, 0.6, 0.64],
    ['B', 0.745, 0.78, 1, 1.13], ['B', 1.08, 1.115, 1, 1.13],
    ['B', 0.06, 0.495, 0.4775, 0.5225],
    ['D', 0.06, 0.74, 0.15, 0.19], ['D', 0.06, 0.74, 0.3, 0.34], ['D', 0.53, 0.575, 0.34, 1.37],
    ['D', 0.06, 0.53, 0.4775, 0.5225], ['D', 0.06, 0.53, 0.8, 0.84], ['D', 0.06, 0.53, 0.92, 0.9645], ['D', 0.06, 0.53, 1.24, 1.28],
    ['D', 0.575, 0.74, 0.4775, 0.5225], ['D', 0.575, 0.74, 0.87, 0.91]
  ],
  shelves: [[0.1, 0.57, 0.5, -0.37, 0.37], [0.1, 0.57, 0.942, -0.2, 0.37]],
  compartments: [
    {
      id: 'RC3_1', face: 'A', opening: [0.705, 1.14, 0.08, 0.4775], label: [0.92, 0.04], strap: true,
      alsoOn: [['B', 0.06, 0.495, 0.08, 0.4775], ['D', 0.06, 0.74, 0.08, 0.4775]],
      items: [
        { name: 'Ölbindemittel Kanister', count: 4, model: 'binder-cans-row',
          info: 'Das Bindemittel saugt ausgelaufenes Öl oder Kraftstoff auf. Es wird auf die Fläche gestreut und mit dem Besen eingekehrt. Danach wird es wieder aufgenommen.',
          rest: [0.92, 0.268, 0.4, 0, 0, 0], out: [1.06, 0.36, -0.58, 0, -46, 0] }
      ]
    },
    {
      id: 'RC3_2', face: 'A', opening: [0.705, 1.14, 0.5225, 0.92], label: [0.92, 0.5], box: 0.5,
      alsoOn: [['D', 0.06, 0.53, 0.5225, 0.92]],
      items: [
        { name: 'Ölbindevlies', count: 1, model: 'binder-fleece',
          info: 'Saugt Öl und Kraftstoff auf. Es wird auf kleine Lachen oder unter eine tropfende Stelle gelegt.',
          rest: [0.9225, 0.68, 0.2, 0, 0, 0], out: [0.9225, 1.12, -0.44, 0, -24, 0] }
      ]
    },
    {
      id: 'RC3_3', face: 'A', opening: [0.705, 1.14, 0.9645, 1.37], label: [0.92, 0.9425], box: 0.5,
      alsoOn: [['D', 0.06, 0.53, 0.9645, 1.37]],
      items: [
        { name: 'Handbesen und Kehrschaufel', count: 2, model: 'dustpan-sets',
          rest: [0.922, 1.265, 0.224, -90, 0, 0], out: [0.9, 1.56, -0.42, -8, 14, 0] },
        { name: 'Spülmittel', count: 1, model: 'dish-soap-bottle',
          rest: [0.822, 1.105, 0.2, 0, 0, 0], out: [0.74, 1.12, -0.56, 0, 14, 0] },
        { name: 'Mülltüten 120 L (Rolle)', count: 1, model: 'bin-bags',
          rest: [1.023, 1.03, 0.2, 0, 90, 0], out: [1.1, 1.22, -0.56, 0, 14, 0] }
      ]
    },
    {
      id: 'RC3_4', face: 'A', opening: [0.38, 0.71, 1.44, 1.76], label: [0.62, 1.395],
      alsoOn: [['A', 0.58, 0.66, 0.08, 1.37]],
      items: [
        { name: 'Schneeschaufel', count: 1, model: 'snow-shovel',
          info: 'Breite Schaufel mit langem Stiel. Damit wird zusammengekehrtes Bindemittel aufgenommen.',
          rest: [0.62, 0.885, 0.07, 0, 0, 0], out: [0.36, 0.98, -0.45, 0, 12, 0] },
        { name: 'Waschbürste mit Stiel', count: 1, model: 'scrub-brush',
          info: 'Zum Nachreinigen der Fläche mit Wasser und Spülmittel.',
          rest: [0.62, 0.89, 0.27, 0, 0, 0], out: [0.78, 1.1, -0.45, 0, 12, 0] }
      ]
    },
    {
      id: 'RC3_5', face: 'C', opening: [0.06, 0.74, 0.08, 1.37], label: [0.4, 0.04], strap: true,
      alsoOn: [['A', 0.06, 0.535, 0.08, 0.955], ['B', 0.665, 1.14, 0.08, 0.955], ['A', 0.06, 0.535, 1, 1.37], ['B', 0.665, 1.14, 1, 1.37]],
      items: [
        { name: 'Kehrmaschine', count: 1, model: 'sweeper',
          info: 'Wird von Hand geschoben. Die Bürsten kehren den Schmutz in einen Behälter. So lässt sich eine größere Fläche schneller aufkehren als mit dem Besen.',
          rest: [0.4, 0.725, 0.43, 0, 0, 0], out: [0.12, 0.7, -0.3, 0, 14, 0] },
        { name: 'Faltsignal „Feuerwehr“', count: 2, model: 'folding-signs',
          info: 'Zusammenklappbares Warnzeichen. Es wird aufgestellt und warnt den Verkehr vor der Einsatzstelle.',
          rest: [0.4, 0.51, 0.12, 0, 0, 0], out: [0.8, 0.5, -0.36, 0, 50, 0],
          content: { model: 'folding-sign-wide-content', out: [0, 0.75, -0.7, 0, 0, 0], view: [0.45, 0.78, 1.0, 4] } },
        { name: 'Streuwagen', count: 1, model: 'spreader',
          info: 'Verteilt das Bindemittel beim Schieben gleichmäßig auf einer größeren Fläche. Mit dem Hebel am Griff wird die Öffnung unten im Behälter bedient.',
          rest: [0.4, 0.655, 0.27, 205, 0, 0], out: [0.82, 1.2, -0.4, 0, 24, 0] },
        { name: 'Tellerbürste für Kehrmaschine', count: 2, model: 'side-brushes',
          info: 'Runde Bürsten für die Kehrmaschine. Sie werden vor dem Einsatz an der Kehrmaschine aufgesteckt.',
          rest: [0.4, 1.06, 0.535, 0, 0, 0], out: [0.12, 1.2, -0.42, 35, 14, 0] }
      ]
    },
    {
      id: 'RC3_6', face: 'B', opening: [0.5, 0.88, 1.56, 1.78], label: [0.58, 1.395],
      alsoOn: [['B', 0.54, 0.62, 0.08, 1.37]],
      items: [
        { name: 'Straßenbesen mit Stiel', count: 3, model: 'street-brooms',
          info: 'Zum Einkehren und Zusammenkehren des Bindemittels auf der Fahrbahn.',
          rest: [0.58, 0.935, 0.17, 0, 0, 0], out: [0.56, 0.93, -0.4, 0, 24, 0] }
      ]
    },
    {
      id: 'RC3_7', face: 'B', opening: [0.06, 0.495, 0.5225, 1.37], label: [0.28, 0.5], strap: true,
      alsoOn: [['D', 0.575, 0.74, 0.5225, 1.37]],
      items: [
        { name: 'Ölbindemittel Kanister', count: 2, model: 'binder-cans-stack',
          info: 'Das Bindemittel saugt ausgelaufenes Öl oder Kraftstoff auf. Es wird auf die Fläche gestreut und mit dem Besen eingekehrt. Danach wird es wieder aufgenommen.',
          rest: [0.28, 0.9, 0.115, 0, 0, 0], out: [0.28, 0.95, -0.42, 0, 24, 0] }
      ]
    },
    {
      id: 'RC3_oben', face: 'D', opening: [0.08, 0.72, 1.44, 1.62], label: [0.4, 1.395],
      alsoOn: [['A', 0.72, 1.14, 1.44, 1.62], ['B', 0.06, 0.48, 1.44, 1.62]],
      items: [
        { name: 'Auffangwanne aus Metall', count: 3, model: 'drip-trays',
          info: 'Wird unter eine undichte Stelle gestellt und fängt auslaufende Flüssigkeit auf, zum Beispiel Öl oder Kraftstoff.',
          rest: [0.4, 1.522, 0.28, 0, 0, 0], out: [0.4, 1.7, -0.42, 25, 0, 0] }
      ]
    }
  ]
});
