// Fahrzeugkunde: Rollcontainer RC6 mit Fächern und Geräten (Issue #10). Aufbau und Felder: siehe Kopf von data/vehicle-rc4.js.
// Maße aus Fotos geschätzt.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'RC6',
  title: 'RC6 Chemie',
  vehicle: 'Gerätewagen',
  infosUnverified: true,
  size: { width: 1.2, height: 1, depth: 0.8 },
  handle: 0.86,
  rails: [0.515],
  panels: [],
  bars: [
    ['A', 0.685, 0.73, 0.08, 0.95], ['B', 0.47, 0.515, 0.08, 0.95],
    ['D', 0.06, 0.74, 0.17, 0.21], ['D', 0.06, 0.74, 0.27, 0.31]
  ],
  shelves: [[-0.57, 0.57, 0.53, -0.37, 0.37]],
  compartments: [
    {
      id: 'RC6_1', face: 'D', opening: [0.3, 0.5, 0.5375, 0.7975], label: [0.4, 0.515], box: true,
      items: [
        { name: 'Chemikalien-Klebeband für CSA', count: 2, model: 'chemical-tape',
          info: 'Dichtet beim Schutzanzug Form 2 die Übergänge ab, zum Beispiel zwischen Ärmel und Handschuh.',
          rest: [0.4, 0.635, 0.115, 0, 0, 0], out: [0.24, 0.66, -0.5, 0, -24, 0] },
        { name: 'Panzertape', count: 1, model: 'duct-tape',
          info: 'Reißfestes Gewebeklebeband zum Fixieren und für behelfsmäßige Reparaturen.',
          rest: [0.4, 0.615, 0.27, 0, 0, 0], out: [0.54, 0.93, -0.45, 0, -40, 0] }
      ]
    },
    {
      id: 'RC6_2', face: 'A', opening: [0.73, 1.14, 0.08, 0.39], label: [0.935, 0.04], box: 0.265,
      alsoOn: [['D', 0.06, 0.29, 0.08, 0.39]],
      items: []
    },
    {
      id: 'RC6_3', face: 'A', opening: [0.06, 0.685, 0.08, 0.44], label: [0.37, 0.04], box: true,
      alsoOn: [['C', 0.46, 0.74, 0.08, 0.44]],
      items: [
        { name: 'CSA Form 2 Anzug-Set', count: 4, model: 'chemical-suit-set',
          info: 'Schutzanzug für Einsätze mit gefährlichen Stoffen. Er schützt gegen feste und begrenzt gegen flüssige Stoffe, aber nicht gegen Gase und Hitze. Zum Set gehören auch ein Unterziehanzug und Schnittschutzhandschuhe zum Überziehen.',
          rest: [0.3, 0.253, 0.2, -90, 0, 0], out: [0.24, 0.55, -0.5, -12, 12, 0],
          parts: [
            { name: 'Schutzanzug', model: 'chemical-suit-orange' },
            { name: 'Unterziehanzug', model: 'under-suit-blue' },
            { name: 'Schnittschutzhandschuhe', model: 'cut-gloves' }
          ] },
        { name: 'Einmalschutzhandschuhe', count: 4, model: 'disposable-gloves',
          rest: [0.6, 0.243, 0.2, 0, 0, 0], out: [0.75, 0.52, -0.45, 12, 45, 0] }
      ]
    },
    {
      id: 'RC6_4', face: 'A', opening: [0.73, 1.14, 0.5375, 0.8475], label: [0.935, 0.515], box: 0.265,
      alsoOn: [['D', 0.06, 0.29, 0.5375, 0.8475]],
      items: [
        { name: 'Fäustel', count: 1, model: 'club-hammer',
          info: 'Kurzer, schwerer Hammer. Mit ihm werden zum Beispiel die Absperrstangen in den Boden geschlagen.',
          rest: [0.89, 0.59, 0.1, -90, 0, 75], out: [0.68, 0.98, -0.42, 0, -25, 20] },
        { name: 'Hammer 1000 g', count: 1, model: 'hammer',
          rest: [0.89, 0.59, 0.169, -90, 0, 75], out: [1.04, 0.98, -0.42, 0, -25, 20] },
        { name: 'Absperrband gelb-schwarz', count: 1, model: 'barrier-tape',
          info: 'Kennzeichnet den Gefahrenbereich, damit ihn niemand unbeabsichtigt betritt. Es wird zum Beispiel zwischen den Absperrstangen gespannt.',
          rest: [1.075, 0.625, 0.175, 0, 180, 0], out: [0.88, 0.7, -0.5, 0, -50, 0] }
      ]
    },
    {
      id: 'RC6_5', face: 'A', opening: [0.06, 0.685, 0.5375, 0.8975], label: [0.37, 0.515], box: true,
      alsoOn: [['C', 0.46, 0.74, 0.5375, 0.8975]],
      items: [
        { name: 'Feuerwehr-Gummistiefel F3A (Paar)', count: 4, model: 'rubber-boots',
          rest: [0.37, 0.635, 0.2, -90, 0, 0], out: [0.37, 1.02, -0.5, 8, 18, 0] }
      ]
    },
    {
      id: 'RC6_6', face: 'B', opening: [0.515, 1.14, 0.08, 0.44], label: [0.83, 0.04], box: true,
      alsoOn: [['C', 0.06, 0.34, 0.08, 0.44]],
      items: [
        { name: 'Kanalabdichtung (Gullyabdeckung)', count: 8, model: 'drain-covers',
          info: 'Deckt Gullys und Kanaleinläufe ab. Sie soll verhindern, dass ausgelaufene Stoffe oder verschmutztes Löschwasser in die Kanalisation fließen.',
          rest: [0.825, 0.31, 0.2, -90, 0, 0], out: [1.02, 0.56, -0.5, -15, -14, 0] },
        { name: 'Schachthaken', count: 4, model: 'manhole-hooks',
          info: 'Damit werden Schachtdeckel und Gullyroste angehoben. Die Spitze greift in die Öffnung, gezogen wird am Griff.',
          rest: [0.83, 0.15, 0.2, -90, 0, 90], out: [0.56, 0.6, -0.45, 0, 15, 0] }
      ]
    },
    {
      id: 'RC6_7', face: 'B', opening: [0.06, 0.47, 0.08, 0.4925], label: [0.265, 0.04], strap: true,
      alsoOn: [['D', 0.42, 0.74, 0.08, 0.4925]],
      items: [
        { name: 'Chemikalienbinder (Kanister)', count: 2, model: 'binder-cans',
          info: 'Streumittel, das ausgelaufene Flüssigkeiten auf festem Boden aufsaugt. Der Stoff wird dabei nicht neutralisiert, sondern bleibt gefährlich. Das benutzte Bindemittel deshalb nur mit Schutzausrüstung aufnehmen.',
          rest: [0.265, 0.275, 0.235, 0, 0, 0], out: [0.265, 0.34, -0.5, 0, 32, 0] }
      ]
    },
    {
      id: 'RC6_8', face: 'B', opening: [0.515, 1.14, 0.5375, 0.8975], label: [0.83, 0.515], box: true,
      alsoOn: [['C', 0.06, 0.34, 0.5375, 0.8975]],
      items: [
        { name: 'Faltbare Auffangwanne', count: 1, model: 'folding-basin',
          info: 'Fängt auslaufende Flüssigkeiten auf, zum Beispiel unter einem undichten Behälter. Zum Einsatz wird sie auseinandergefaltet. Vier Seile mit Karabinern halten die Ecken.',
          rest: [1.075, 0.7, 0.2, 0, 90, 0], out: [1.22, 0.99, -0.45, 0, -20, 0],
          parts: [
            { name: 'Seil mit Karabiner', count: 4, model: 'basin-ropes-4' }
          ] },
        { name: 'Plastikeimer 10\u00a0L blau', count: 3, model: 'buckets',
          rest: [0.7, 0.72, 0.235, 0, 0, 90], out: [0.44, 0.99, -0.45, 14, 0, 0] },
        { name: 'Mülltüten 120\u00a0L (Rolle)', count: 1, model: 'bin-bags',
          rest: [0.7, 0.61, 0.09, 0, 0, 0], out: [0.44, 0.66, -0.5, 0, 20, 0] },
        { name: 'Chemikalien-Schutzhandschuhe (Paar)', count: 5, model: 'chemical-gloves',
          rest: [0.945, 0.715, 0.1, 0, 0, 0], out: [0.83, 0.57, -0.55, 0, 0, 0] },
        { name: 'Handspülmittel 1\u00a0L', count: 5, model: 'dish-soap',
          rest: [0.95, 0.69, 0.252, 0, 90, 0], out: [1.22, 0.67, -0.5, 0, -15, 0] },
        { name: 'Handbesen und Kehrschaufel', count: 1, model: 'dustpan-set',
          rest: [0.72, 0.72, 0.235, 0, 0, 90], out: [0.83, 1.2, -0.45, 0, 15, 0] },
        { name: 'Kabelbinder', count: 1, model: 'cable-ties',
          rest: [0.7, 0.675, 0.065, 0, 0, 90], out: [0.44, 0.44, -0.5, 0, 0, 80] }
      ]
    },
    {
      id: 'RC6_9', face: 'B', opening: [0.06, 0.47, 0.5375, 0.8475], label: [0.265, 0.515], box: 0.265,
      alsoOn: [['D', 0.51, 0.74, 0.5375, 0.8475]],
      items: [
        { name: 'Wasserdichte Folie', count: 1, model: 'plastic-sheet',
          info: 'Stabile, biegsame Folie. Sie kann untergelegt werden oder etwas abdecken und hält dabei Flüssigkeit zurück.',
          rest: [0.265, 0.7, 0.24, 0, 0, 0], out: [0.12, 1.02, -0.45, 0, 15, 0] },
        { name: 'Überziehschuhe', count: 1, model: 'shoe-covers',
          info: 'Dünne Überzieher für normale Schuhe. Sie halten Schmutz ab, ersetzen aber keine Chemikalienschutzstiefel.',
          rest: [0.24, 0.605, 0.119, 0, 0, 0], out: [0.46, 0.76, -0.5, 0, -15, 0] }
      ]
    },
    {
      // Die Stangen stehen außen an der Stirnseite C und ragen über den Container hinaus
      id: 'RC6_hinten', face: 'C', opening: [0.1, 0.7, 0.9, 1.2], label: [0.4, 0.04],
      alsoOn: [['C', 0.34, 0.46, 0.08, 0.9]],
      items: [
        { name: 'Absperrstangen', count: 10, model: 'barrier-stakes',
          info: 'Werden in den Boden gesteckt oder eingeschlagen. An den Haken wird das Absperrband geführt, um den Gefahrenbereich abzusperren.',
          rest: [0.4, 0.72, -0.03, 0, 0, 0], out: [0.4, 1.07, -0.45, 0, 20, 0] }
      ]
    }
  ]
});
