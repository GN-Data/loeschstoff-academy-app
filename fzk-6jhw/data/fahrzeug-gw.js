// Fahrzeugkunde: Gerätewagen 59/1 als ganzes Fahrzeug mit seinen Bereichen (Issue #10).
// Maße in Metern wie in js/vehicle-body-gw.js: x von der Front zum Heck, z zur Fahrerseite (+) und Beifahrerseite (-).
// Seiten: A Fahrerseite, B Beifahrerseite, C Front, D Heck. u läuft auf jeder Seite von links nach rechts, v von unten nach oben.
//
// name:   Zugehörigkeit; Bereiche in data/vehicle-*.js mit demselben Wert in „vehicle“ gehören zu diesem Fahrzeug
// body:   Zeichnung aus js/vehicle-body-*.js
// signs:  Schilder am Fahrzeug: [Text, Seite, u, v, Vergrößerung]
// areas:  Bereiche in der Reihenfolge der Liste
//   view:   Blick der Kamera: yaw und pitch im Bogenmaß, box [x0, x1, y0, y1, z0, z1] ist der gezeigte Ausschnitt
//   planes: Tippflächen [Seite, u0, u1, v0, v1]
//   lift:   true, wenn sich beim Auswählen die Ladebordwand öffnet
//   ghostView: Blick von schräg oben, solange „Durchblick“ an ist
//   units:  Rollcontainer mit Platz: { id, x, z, place }, von hinten gesehen, erst die vordere Reihe, je Reihe von links nach rechts
//   ready:  false, solange die Beladung noch nicht gebaut ist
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
      id: 'GR',
      title: 'Heck mit Rollcontainern',
      ready: true,
      lift: true,
      info: 'Vorn oben über den Rollcontainern liegt der Alkoven, er ist leer. Die Ladebordwand wird mit der roten Kabelfernbedienung bewegt, die rechts über dem RC3 hängt, oder von außen an der Klappe hinter dem rechten Hinterrad.',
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
      id: 'G1',
      title: 'Gerätefach Fahrerseite',
      ready: false,
      view: { yaw: -0.25, pitch: 0.1, box: [-0.8, 0.9, 0.35, 3.3, 0.6, 1.25] },
      planes: [['A', 3, 4.48, 0.4, 3.3]]
    },
    {
      id: 'G2',
      title: 'Gerätefach Beifahrerseite',
      ready: false,
      view: { yaw: 3.39, pitch: 0.1, box: [-0.8, 0.9, 0.35, 3.3, -1.25, -0.6] },
      planes: [['B', 2.92, 4.4, 0.4, 3.3]]
    },
    {
      id: 'Kabine',
      title: 'Mannschaftskabine',
      ready: false,
      view: { yaw: -0.55, pitch: 0.12, box: [-3.75, -0.85, 0.3, 2.9, -1.25, 1.25] },
      planes: [['A', 0, 2.8, 0.4, 2.7], ['B', 4.6, 7.4, 0.4, 2.7], ['C', 0.05, 2.45, 0.4, 2.7]]
    }
  ]
});
