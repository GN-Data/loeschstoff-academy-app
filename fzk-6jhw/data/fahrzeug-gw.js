// Fahrzeugkunde: Gerätewagen 59/1 als ganzes Fahrzeug mit seinen Bereichen (Issue #10).
// Maße in Metern wie in js/vehicle-body-gw.js: x von der Front zum Heck, z zur Fahrerseite (+) und Beifahrerseite (-).
// Seiten: A Fahrerseite, B Beifahrerseite, C Front, D Heck. u läuft auf jeder Seite von links nach rechts, v von unten nach oben.
//
// name:   Zugehörigkeit; Bereiche in data/vehicle-*.js mit demselben Wert in „vehicle“ gehören zu diesem Fahrzeug
// body:   Zeichnung aus js/vehicle-body-*.js
// signs:  Schilder am Fahrzeug: [Text, Seite, u, v, Vergrößerung]
// areas:  Bereiche in der Reihenfolge der Liste
//   locker: true bei den Gerätefächern, die in der Fahrzeugauswahl gezählt werden
//   outside: true, wenn man das Fach von außen öffnet; zählt beim Üben zu „Nur außen“
//   inText: Ortsangabe im Satz, wenn „im <Kennung>“ nicht passt
//   view:   Blick der Kamera: yaw und pitch im Bogenmaß, box [x0, x1, y0, y1, z0, z1] ist der gezeigte Ausschnitt
//   planes: Tippflächen [Seite, u0, u1, v0, v1]; ohne Angabe zählt das bewegliche Teil selbst.
//           ['T', x0, x1, z0, z1, y] ist eine waagerechte Fläche von oben in der Höhe y;
//           an siebter Stelle die Kennung eines Fachs, das nach dem Antippen gleich aufgeht
//   lift:   true, wenn sich beim Auswählen die Ladebordwand öffnet
//   ghostView: Blick von schräg oben, solange „Durchblick“ an ist
//   units:  Rollcontainer mit Platz: { id, x, z, place }, von hinten gesehen, erst die vordere Reihe, je Reihe von links nach rechts
//   bay:    Gerätefach hinter Rollladen oder Klappe mit Platz am Fahrzeug: { id, x, y, z, turn }, turn dreht es um die Hochachse (Grad)
//           always: true, wenn die Beladung ohne Tür immer zu sehen ist
//           only: Kennungen der Fächer, wenn man durch diese Tür nur einen Teil von einem Fach mit eigener Ansicht sieht;
//           der Bereich ist dann ein zweiter Eingang und zählt bei Übung und Prüfung nicht extra
//           through: Bereich gegenüber, dessen Fach man durch dieses hindurch sieht; seine Beladung wird mitgezeichnet
//           alone: true, wenn das Fach eine eigene Ansicht ohne das Fahrzeug braucht, weil Dach und Wände die Sicht nehmen
(window.DEFAULT_VEHICLES = window.DEFAULT_VEHICLES || []).push({
  id: 'gw',
  title: '59/1 Gerätewagen',
  name: 'Gerätewagen',
  body: 'gw',
  size: { width: 7.4, height: 3.35, depth: 2.5 },
  signs: [
    { text: 'G1', face: 'A', u: 3.42, v: 1.12, scale: 2 },
    { text: 'G2', face: 'B', u: 3.34, v: 1.12, scale: 2 }
  ],
  areas: [
    {
      id: 'Kabine',
      title: 'Mannschaftskabine',
      inText: 'in der Kabine',
      info: 'Hinter den beiden hinteren Türen. Die Sitzfläche der Sitzbank wird hochgeklappt, darunter liegen weitere Geräte.',
      view: { yaw: 0.42, pitch: 0.14, box: [-2.5, -0.85, 0.5, 2.7, 0.9, 2.1] },
      planes: [['A', 0, 2.8, 0.4, 2.7], ['B', 4.6, 7.4, 0.4, 2.7], ['C', 0.05, 2.45, 0.4, 2.7]],
      bay: { id: 'Kabine', x: -1.95, y: 1, z: 0, turn: 0, alone: true }
    },
    {
      id: 'G1',
      locker: true,
      title: 'Gerätefach Fahrerseite',
      outside: true,
      info: 'Der Rollladen läuft nach oben. Die Klappe darunter wird als Tritt heruntergeklappt. Danach lässt sich die Schwenkwand mit den Werkzeugen nach außen drehen.',
      view: { yaw: -0.45, pitch: 0.12, box: [-0.75, 1.1, 0.3, 2.8, 0.9, 2.2] },
      planes: [['A', 3, 4.48, 0.4, 3.3]],
      bay: { id: 'G1', x: 0.085, y: 0.47, z: 0.64, turn: 0 }
    },
    {
      id: 'G2',
      locker: true,
      title: 'Gerätefach Beifahrerseite',
      outside: true,
      info: 'Der Rollladen läuft nach oben. Die Klappe darunter wird als Tritt heruntergeklappt.',
      view: { yaw: 3.39, pitch: 0.12, box: [-0.75, 0.9, 0.3, 2.8, -1.7, -0.9] },
      planes: [['B', 2.92, 4.4, 0.4, 3.3]],
      bay: { id: 'G2', x: 0.085, y: 0.47, z: -0.64, turn: 180 }
    },
    {
      id: 'Klappfach',
      title: 'Rechts hinter dem Hinterrad',
      outside: true,
      info: 'Klappe hinter dem rechten Hinterrad, sie geht nach oben auf. Links im Fach sitzt die Steuerung der Ladebordwand. Sie muss vorher im Fahrerhaus mit einem Knopf freigegeben werden.',
      view: { yaw: 3.39, pitch: 0.05, box: [1.8, 3.5, 0.2, 1.5, -1.7, -0.9] },
      planes: [['B', 0.35, 1.8, 0.4, 0.98]],
      bay: { id: 'Klappfach', x: 2.64, y: 0.43, z: -0.94, turn: 180 }
    },
    {
      id: 'GR',
      locker: true,
      title: 'Heck mit Rollcontainern',
      lift: true,
      info: 'Vorn oben über den Rollcontainern liegt der Alkoven, er ist leer. Die Ladebordwand wird mit der roten Kabelfernbedienung bewegt, die rechts über dem RC3 hängt, oder von außen im Klappfach hinter dem rechten Hinterrad. Vorher muss sie im Fahrerhaus mit einem Knopf freigegeben werden.',
      view: { yaw: 1.32, pitch: 0.2, box: [1.3, 4.5, 0.9, 3.3, -1.25, 1.25] },
      ghostView: { yaw: 1.2, pitch: 0.72, box: [0.7, 3.9, 1, 3.2, -1.25, 1.25] },
      planes: [['D', 0.02, 2.48, 1.05, 3.3], ['A', 4.5, 7.25, 1, 3.3], ['B', 0.15, 2.9, 1, 3.3]],
      units: [
        { id: 'RC2', x: 1.44, z: 0.81, place: 'vorn links' },
        { id: 'RC5', x: 1.44, z: 0, place: 'vorn in der Mitte' },
        { id: 'RC6', x: 1.44, z: -0.81, place: 'vorn rechts' },
        { id: 'RC4', x: 2.8, z: 0.81, place: 'hinten links' },
        { id: 'RC1', x: 2.77, z: 0, place: 'hinten in der Mitte' },
        { id: 'RC3', x: 2.8, z: -0.81, place: 'hinten rechts' }
      ]
    },
    {
      id: 'Lichtmast',
      title: 'Zwischen Kabine und Aufbau',
      info: 'Fest verbaut auf der Beifahrerseite. Zum Ausleuchten der Einsatzstelle fährt er senkrecht nach oben aus.',
      view: { yaw: -2.2, pitch: 0.1, box: [-2.2, 0.8, 1.6, 5.9, -1.25, 0] }
    }
  ]
});
