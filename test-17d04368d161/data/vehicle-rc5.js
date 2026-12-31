// Fahrzeugkunde: Rollcontainer RC5 mit Fächern und Geräten (Issue #262). Aufbau und Felder: siehe Kopf von data/vehicle-rc4.js.
// Maße aus Fotos geschätzt.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'RC5',
  title: 'RC5 Beleuchtung',
  vehicle: 'Gerätewagen',
  infosUnverified: true,
  size: { width: 1.2, height: 1.65, depth: 0.8 },
  // Keine umlaufenden Querprofile: Die Stirnseite C ist für Stative und Beleuchtung über die ganze Höhe offen
  rails: [],
  panels: [['A', 0.265, 1.14, 0.6725, 1.2275, 0.53]], // Trennwand zwischen Kabeltrommeln und Akku-Leuchten
  bars: [
    ['A', 0.06, 1.14, 0.6275, 0.6725], ['A', 0.06, 1.14, 1.2275, 1.2725], ['A', 0.22, 0.265, 0.6725, 1.6],
    ['A', 0.79, 1.14, 0.08, 0.2],
    ['B', 0.06, 1.14, 0.6275, 0.6725], ['B', 0.06, 1.14, 1.2275, 1.2725], ['B', 0.895, 0.94, 0.6725, 1.6],
    ['B', 0.455, 0.5, 0.6725, 1.2275], ['B', 0.94, 1.14, 0.8, 0.84],
    ['D', 0.06, 0.74, 0.6275, 0.6725], ['D', 0.06, 0.74, 1.2275, 1.2725], ['D', 0.06, 0.74, 0.9, 0.94]
  ],
  shelves: [[-0.35, 0.57, 0.655, -0.37, 0.37], [-0.35, 0.57, 1.255, -0.37, 0.37]],
  compartments: [
    {
      id: 'RC5_1', face: 'D', opening: [0.28, 0.74, 0.08, 0.6275], label: [0.5, 0.65],
      alsoOn: [['B', 0.06, 0.92, 0.08, 0.6275]],
      items: [
        { name: 'Stromerzeuger', count: 1, model: 'generator',
          info: 'Ein Benzinmotor treibt einen Generator an. Er liefert Strom für Beleuchtung und Geräte. Elektrische Geräte werden bei der Feuerwehr nur an eigene Stromerzeuger angeschlossen. Wegen der Abgase läuft er nur im Freien. Verbraucher erst einschalten, wenn der Motor läuft. Vor dem Abstellen alle Verbraucher ausschalten.',
          rest: [0.55, 0.335, 0.46, 0, 90, 0], out: [0.62, 0.4, -0.55, 0, 66, 0] }
      ]
    },
    {
      id: 'RC5_2', face: 'A', opening: [0.79, 1.14, 0.08, 0.6275], label: [0.965, 0.04],
      alsoOn: [['D', 0.06, 0.26, 0.08, 0.6275]],
      items: [
        { name: 'Kraftstoffkanister 20\u00a0L', count: 1, model: 'fuel-can',
          info: 'Vorrat an Kraftstoff für den Stromerzeuger. Zum Nachtanken den Motor abstellen und Zündquellen fernhalten.',
          rest: [0.965, 0.31, 0.145, 0, 0, 0], out: [0.965, 0.36, -0.45, 0, -28, 0] }
      ]
    },
    {
      id: 'RC5_3', face: 'A', opening: [0.06, 0.77, 0.08, 0.6275], label: [0.42, 0.04],
      alsoOn: [['C', 0.46, 0.74, 0.08, 0.6275]],
      items: [
        { name: 'Scheinwerferbrücke für 2x LED-Scheinwerfer', count: 1, model: 'light-bridge',
          info: 'Tragegestell mit zwei fest eingebauten LED-Scheinwerfern und ihren Kabeln. Sie kommt auf das Dreibeinstativ und leuchtet die Einsatzstelle von oben aus. Den Strom liefert der Stromerzeuger.',
          rest: [0.415, 0.27, 0.185, 0, 0, 0], out: [0.415, 0.36, -0.5, 0, 22, 0] }
      ]
    },
    {
      id: 'RC5_4', face: 'A', opening: [0.265, 1.14, 0.6725, 1.2275], label: [0.7, 0.65], strap: true,
      alsoOn: [['D', 0.06, 0.5, 0.6725, 1.2275]],
      items: [
        { name: 'Kabeltrommel Kunststoff 50 m', count: 3, model: 'yellow-reels',
          info: 'Bringt Strom vom Stromerzeuger zum Gerät. Das Kabel immer ganz abrollen, sonst kann es zu heiß werden.',
          rest: [0.7, 0.81, 0.27, 0, 0, 0], out: [0.7, 0.88, -0.5, 14, -20, 0] }
      ]
    },
    {
      id: 'RC5_5', face: 'A', opening: [0.71, 1.14, 1.2725, 1.6], label: [0.925, 1.25], box: true,
      alsoOn: [['D', 0.06, 0.39, 1.2725, 1.6]],
      items: []
    },
    {
      id: 'RC5_6', face: 'A', opening: [0.27, 0.69, 1.2725, 1.6], label: [0.48, 1.25], box: true,
      items: [
        { name: 'Fäustel', count: 1, model: 'club-hammer',
          info: 'Kurzer, schwerer Hammer. Mit ihm werden zum Beispiel die Erdnägel aus dem Abspann-Set eingeschlagen.',
          rest: [0.48, 1.348, 0.09, 0, 0, 75], out: [0.68, 1.84, -0.42, 0, -25, 20] },
        { name: 'Abspann-Set Teleskop-Dreibeinstativ', count: 2, model: 'guy-sets',
          info: 'Sichert ein aufgestelltes Stativ gegen Umkippen und wird immer verwendet. Je Set gibt es drei Seile und drei Erdnägel. Die Seile werden am Stativ befestigt und mit den Erdnägeln im Boden verankert.',
          rest: [0.48, 1.4, 0.25, -20, 0, 0], out: [0.36, 1.7, -0.42, 0, -18, 0] }
      ]
    },
    {
      id: 'RC5_7', face: 'C', opening: [0.06, 0.74, 0.6725, 1.6], label: [0.4, 0.04], strap: true,
      alsoOn: [['C', 0.06, 0.44, 0.08, 0.6275], ['A', 0.06, 0.22, 0.6725, 1.6], ['B', 0.94, 1.14, 0.08, 0.6275], ['B', 0.94, 1.14, 0.6725, 1.6]],
      items: [
        { name: 'Teleskop-Dreibeinstativ 4,7 m', count: 2, model: 'tripods',
          info: 'Standfuß für Beleuchtung. Die drei Beine ganz spreizen, die Mitte lässt sich nach oben ausziehen. So leuchtet das Licht von oben und blendet weniger. Das Stativ wird immer abgespannt. Für jedes Stativ liegt ein Abspann-Set in RC5_6.',
          rest: [0.24, 0.6, 0.14, 0, 0, 0], out: [0.16, 0.62, -0.5, 0, 14, 0] },
        { name: '360-Grad-Einsatzstellenbeleuchtung', count: 1, model: 'area-light',
          info: 'Leuchtet rundum und beleuchtet eine große Fläche. Sie kommt auf ein Stativ oder wird zum Beispiel unten an eine Hubarbeitsbühne gehängt. Strom bekommt sie über Kabel, gesteuert wird sie mit dem Bedienelement.',
          rest: [0.62, 1.15, 0.14, 0, 0, 0], out: [0.66, 1.15, -0.5, 0, 14, 0] }
      ]
    },
    {
      id: 'RC5_8', face: 'B', opening: [0.5, 0.895, 0.6725, 1.2275], label: [0.7, 0.65], strap: true,
      items: [
        { name: 'Akku-Leuchte mit Mast', count: 1, model: 'mast-light',
          info: 'Starke Leuchte mit eigenem Akku für schnelles Licht. Der Mast wird aufgestellt und ausgezogen. Sie braucht am Einsatzort weder Kabel noch Stromerzeuger.',
          rest: [0.7, 0.935, 0.15, 0, 0, 0], out: [0.7, 1, -0.45, 0, -26, 0] }
      ]
    },
    {
      id: 'RC5_9', face: 'B', opening: [0.06, 0.455, 0.6725, 1.2275], label: [0.26, 0.65], strap: true,
      alsoOn: [['D', 0.52, 0.74, 0.6725, 1.2275]],
      items: [
        { name: 'Akku-Leuchte mit Mast', count: 1, model: 'mast-light',
          info: 'Starke Leuchte mit eigenem Akku für schnelles Licht. Der Mast wird aufgestellt und ausgezogen. Sie braucht am Einsatzort weder Kabel noch Stromerzeuger.',
          rest: [0.26, 0.935, 0.15, 0, 0, 0], out: [0.26, 1, -0.45, 0, -26, 0] }
      ]
    },
    {
      id: 'RC5_10', face: 'B', opening: [0.485, 0.89, 1.2725, 1.6], label: [0.69, 1.25], box: true,
      items: [
        { name: 'Bedienelement der 360-Grad-Beleuchtung', count: 1, model: 'light-control',
          info: 'Wird per Kabel angeschlossen. Damit wird die 360-Grad-Beleuchtung vom Boden aus gesteuert.',
          rest: [0.688, 1.372, 0.2, -90, 0, 0], out: [0.6875, 1.72, -0.42, 0, -24, 0] }
      ]
    },
    {
      id: 'RC5_11', face: 'B', opening: [0.06, 0.465, 1.2725, 1.6], label: [0.26, 1.25], box: true,
      alsoOn: [['D', 0.41, 0.74, 1.2725, 1.6]],
      items: []
    }
  ]
});
