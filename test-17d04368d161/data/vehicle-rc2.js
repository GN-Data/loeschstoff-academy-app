// Fahrzeugkunde: Rollcontainer RC2 mit Fächern und Geräten (Issue #10). Aufbau und Felder: siehe Kopf von data/vehicle-rc4.js.
// Maße aus Fotos geschätzt.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'RC2',
  title: 'RC2 Wasserschaden',
  vehicle: 'Gerätewagen',
  infosUnverified: true,
  size: { width: 1.2, height: 1.65, depth: 0.8 },
  rails: [0.99],
  // Oberstes Fach: Platten mit je drei Fenstern auf A, B und C, zusammengesetzt aus Streifen
  panels: [
    ['A', 0.16, 1.14, 1.3825, 1.42], ['A', 0.16, 1.14, 1.56, 1.6],
    ['A', 0.16, 0.2, 1.42, 1.56], ['A', 0.44, 0.52, 1.42, 1.56], ['A', 0.76, 0.84, 1.42, 1.56], ['A', 1.08, 1.14, 1.42, 1.56],
    ['B', 0.06, 1.04, 1.3825, 1.42], ['B', 0.06, 1.04, 1.56, 1.6],
    ['B', 0.06, 0.12, 1.42, 1.56], ['B', 0.36, 0.44, 1.42, 1.56], ['B', 0.68, 0.76, 1.42, 1.56], ['B', 1.0, 1.04, 1.42, 1.56],
    ['C', 0.06, 0.74, 1.3825, 1.42], ['C', 0.06, 0.74, 1.56, 1.6],
    ['C', 0.06, 0.11, 1.42, 1.56], ['C', 0.25, 0.33, 1.42, 1.56], ['C', 0.47, 0.55, 1.42, 1.56], ['C', 0.69, 0.74, 1.42, 1.56]
  ],
  bars: [
    ['A', 0.06, 1.14, 1.3375, 1.3825], ['A', 0.115, 0.16, 1.3825, 1.6],
    ['B', 0.06, 1.14, 1.3375, 1.3825], ['B', 1.04, 1.085, 1.3825, 1.6], ['B', 0.51, 0.555, 0.08, 0.9675], ['B', 0.555, 1.14, 0.45, 0.49],
    ['C', 0.06, 0.74, 1.3375, 1.3825], ['C', 0.06, 0.74, 0.45, 0.49],
    ['D', 0.06, 0.74, 0.675, 0.7], ['D', 0.06, 0.74, 0.24, 0.28], ['D', 0.06, 0.74, 0.12, 0.16], ['D', 0.3, 0.34, 0.16, 0.24]
  ],
  shelves: [[-0.55, 0.57, 1.36, -0.37, 0.37], [-0.55, 0.57, 0.99, -0.37, 0.37], [0.09, 0.57, 0.685, -0.37, 0]],
  compartments: [
    {
      id: 'RC2_1', face: 'D', opening: [0.06, 0.74, 1.28, 1.6], label: [0.4, 1.625], flap: true,
      alsoOn: [['A', 0.16, 1.14, 1.3825, 1.6], ['B', 0.06, 1.04, 1.3825, 1.6]],
      items: [
        { name: 'Wasserschlucker', count: 1, model: 'water-ramp',
          info: 'Faltbare Auspumphilfe für flaches Wasser auf dem Boden. Die Tauchpumpe steht in der Mitte. Beim Hineinschieben des Wassers klappt die Rampe vorn herunter. Drückt das Wasser von innen dagegen, stellt sie sich etwas auf. So staut sich das Wasser und die Pumpe kann es absaugen.',
          rest: [0.32, 1.52, 0.26, 0, 90, 0], out: [0.4, 1.9, -0.42, 25, 20, 0] },
        { name: 'Druckschlauch B', count: 2, model: 'pressure-hoses-b',
          info: 'Leitet das Wasser nach draußen. Den Schlauch ohne Knicke verlegen, sonst fließt weniger Wasser ab.',
          rest: [0.4, 1.4325, 0.55, 0, 180, 0], out: [0.4, 1.56, -0.52, 32, 0, 0] },
        { name: 'Druckschlauch C', count: 2, model: 'pressure-hoses-c',
          info: 'Leitet das Wasser nach draußen. Den Schlauch ohne Knicke verlegen, sonst fließt weniger Wasser ab.',
          rest: [0.4, 1.415, 0.2, 0, 180, 0], out: [0.4, 1.2, -0.5, 32, 0, 0] }
      ]
    },
    {
      id: 'RC2_2', face: 'A', opening: [0.72, 1.14, 0.08, 0.9675], label: [0.93, 0.04], strap: true,
      alsoOn: [['D', 0.06, 0.38, 0.08, 0.675]],
      items: [
        { name: 'Tauchpumpe TP8', count: 1, model: 'submersible-pump-large',
          info: 'Große Tauchpumpe für überflutete Keller und Schächte. Sie fördert bis zu 800 Liter pro Minute bei 1 bar und braucht 400 V. Die Pumpe an einer Leine am Tragegriff ablassen, nie am Kabel. Der Personenschutzschalter im Kabel schaltet bei einem gefährlichen Fehlerstrom ab.',
          rest: [0.95, 0.37, 0.19, 0, 0, 0], out: [0.93, 0.42, -0.5, 0, -22, 0] }
      ]
    },
    {
      id: 'RC2_3', face: 'A', opening: [0.06, 0.7, 0.08, 0.9675], label: [0.38, 0.04], strap: true,
      items: [
        { name: 'Wassersauger mit Pumpe', count: 1, model: 'wet-vacuum',
          info: 'Saugt Wasser vom Boden auf, das für Tauchpumpen zu flach steht. Die eingebaute Pumpe drückt das aufgesaugte Wasser über einen Schlauch gleich wieder hinaus. So muss der Behälter nicht ständig von Hand geleert werden. Schlauch, Rohre und Bodendüse liegen in der Metallkiste in RC2_6.',
          rest: [0.4, 0.515, 0.3, 0, 0, 0], out: [0.36, 0.48, -0.55, 0, 24, 0] },
        { name: 'Kugelabsperrhahn B', count: 1, model: 'ball-valve',
          info: 'Absperrhahn mit einer B-Kupplung an jedem Ende. Er wird in eine Schlauchleitung eingesetzt. Mit dem Hebel lässt sich der Wasserfluss sperren und wieder öffnen. Liegt oben auf dem Wassersauger.',
          rest: [0.4, 0.883, 0.3, 0, 70, 0], out: [0.36, 0.98, -0.55, 10, 24, 0] }
      ]
    },
    {
      id: 'RC2_4', face: 'A', opening: [0.5, 1.12, 1.0125, 1.3], label: [0.81, 0.99], box: true,
      alsoOn: [['D', 0.06, 0.39, 1.0125, 1.27]],
      items: []
    },
    {
      id: 'RC2_5', face: 'C', opening: [0.06, 0.74, 0.08, 1.6], label: [0.4, 0.04],
      items: [
        { name: 'Wasserabzieher mit Stiel', count: 4, model: 'squeegees',
          info: 'Schieben Wasser auf glatten Böden mit der Gummilippe zusammen, zum Beispiel zum Wasserschlucker, zum Wassersauger oder zu einem Ablauf.',
          rest: [0.4, 0.87, -0.05, 0, 0, 0], out: [0.4, 1.0, -0.45, 0, 18, 0] }
      ]
    },
    {
      id: 'RC2_6', face: 'B', opening: [0.555, 1.14, 0.08, 0.45], label: [0.85, 0.47],
      items: [
        { name: 'Zubehör für Wassersauger', count: 1, model: 'vacuum-kit',
          info: 'Metallkiste mit dem Zubehör für den Wassersauger. Darin liegen der Saugschlauch mit Handgriff, zwei Saugrohre aus Edelstahl und die Bodensaugdüse.',
          rest: [0.85, 0.285, 0.13, 0, 0, 0], out: [0.85, 0.36, -0.5, 0, -24, 0],
          parts: [
            { name: 'Saugschlauch mit Handgriff', model: 'suction-hose-black' },
            { name: 'Saugrohr', count: 2, model: 'suction-tubes-2' },
            { name: 'Bodensaugdüse', model: 'floor-nozzle' }
          ] }
      ]
    },
    {
      id: 'RC2_7', face: 'B', opening: [0.06, 0.51, 0.08, 0.66], label: [0.28, 0.04], strap: true,
      alsoOn: [['D', 0.42, 0.74, 0.08, 0.675]],
      items: [
        { name: 'Kabeltrommel Kunststoff 50 m', count: 1, model: 'yellow-reel',
          info: 'Bringt Strom vom Stromerzeuger zum Gerät. Das Kabel immer ganz abrollen, sonst kann es zu heiß werden.',
          rest: [0.285, 0.215, 0.15, 0, 0, 0], out: [0.285, 0.34, -0.45, 0, 26, 0] }
      ]
    },
    {
      id: 'RC2_8', face: 'B', opening: [0.06, 0.51, 0.7, 0.9675], label: [0.17, 0.99], box: true,
      alsoOn: [['D', 0.42, 0.74, 0.7, 0.9675]],
      items: [
        { name: 'Tauchpumpe TP4', count: 1, model: 'submersible-pump-small',
          info: 'Kleinere und leichtere Tauchpumpe zum Auspumpen von Kellern und Schächten. Sie fördert bis zu 400 Liter pro Minute bei 1 bar. Die Pumpe an einer Leine am Tragegriff ablassen, nie am Kabel. Der Personenschutzschalter im Kabel schaltet bei einem gefährlichen Fehlerstrom ab.',
          rest: [0.285, 0.795, 0.2, 0, 0, 90], out: [0.285, 1.08, -0.47, 0, -20, 0] }
      ]
    },
    {
      id: 'RC2_9', face: 'B', opening: [0.72, 1.12, 1.0125, 1.3], label: [0.92, 0.99], box: true,
      alsoOn: [['A', 0.08, 0.48, 1.0125, 1.3]],
      items: [
        { name: 'Mehrzweckleine', count: 4, model: 'rope-bags',
          info: 'Leine im Beutel, zum Beispiel um eine Tauchpumpe am Tragegriff abzulassen und zu sichern. Sie ist nicht zum Sichern von Personen gedacht. Dafür gibt es die Feuerwehrleine.',
          rest: [0.92, 1.14, 0.2, 0, 0, 0], out: [0.92, 1.45, -0.45, 0, -20, 0] }
      ]
    },
    {
      id: 'RC2_10', face: 'B', opening: [0.06, 0.7, 1.0125, 1.3], label: [0.42, 0.99], box: true,
      alsoOn: [['D', 0.41, 0.74, 1.0125, 1.27]],
      items: [
        { name: 'Wathose', count: 2, model: 'waders',
          info: 'Wasserdichte Hose mit angesetzten Stiefeln und Hosenträgern. Sie hält beim Arbeiten im Wasser trocken. Läuft Wasser von oben hinein, wird sie schwer und gefährlich. Deshalb nur in flachem Wasser ohne Strömung einsetzen. Vor dem Betreten muss der Strom im Gebäude abgeschaltet sein.',
          rest: [0.38, 1.13, 0.2, 0, 0, 0], out: [0.38, 1.52, -0.45, 12, 18, 0] }
      ]
    }
  ]
});
