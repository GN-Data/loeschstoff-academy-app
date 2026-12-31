// Fahrzeugkunde: Gerätefach G1 der Hubarbeitsbühne 33/1 auf der Fahrerseite. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// Die fünf Kisten tragen am Fahrzeug Nummern, die losen Plätze Namen (name). Seite A ist die offene Seite, Boden bei v = 0.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'HAB-G1',
  title: 'G1 Fahrerseite',
  vehicle: 'Hubarbeitsbühne',
  bay: true,
  yaw: -0.25,
  infosUnverified: true,
  size: { width: 1.58, height: 1.1, depth: 1.1 },
  body: 'bay-hab-g1',
  rails: [],
  panels: [],
  bars: [],
  shelves: [],
  compartments: [
    {
      id: 'HAB-G1_1', name: 'Kiste 1', face: 'A', opening: [0.085, 0.445, 0.556, 0.85], box: 0.86, carrier: 'crate-hab-1', pull: 0.42, view: [0.4, 0.95, 0.85, 12, 0.3],
      items: [
        { name: 'Kettensäge elektrisch', count: 1, model: 'electric-chainsaw',
          info: 'Motorsäge mit Elektromotor, zum Beispiel zum Sägen aus dem Korb. Den Strom liefert der Stromerzeuger. Dabei sind Kettenöl, eine Ersatzkette und das Werkzeug. Nur mit Schnittschutzkleidung und Helm benutzen.',
          rest: [0.27, 0.68, 0.47, 0, 90, 0], out: [0.14, 1.24, -0.5, 0, -10, 0],
          parts: [
            { name: 'Kettenöl', model: 'chain-oil' },
            { name: 'Ersatzkette', model: 'chain-box' },
            { name: 'Werkzeug', model: 'saw-tool-pouch' }
          ] },
        { name: 'Schnittschutzjacke XXL', count: 1, model: 'saw-jacket',
          info: 'Gehört zur Schutzkleidung für Arbeiten mit der Kettensäge.',
          rest: [0.265, 0.77, 0.6, 0, 0, 0], out: [0.86, 1.14, -0.5, 25, -12, 0] },
        { name: 'Schnittschutzhose grün L', count: 1, model: 'saw-trousers',
          info: 'Schützt die Beine bei Arbeiten mit der Kettensäge. Einlagen im Stoff bremsen die laufende Kette.',
          rest: [0.265, 0.63, 0.73, 0, 0, 0], out: [0.86, 0.82, -0.5, 25, -12, 0] },
        { name: 'Helmset für die Kettensäge', count: 1, model: 'forestry-helmet',
          info: 'Helm mit Gittervisier und Gehörschutz für Arbeiten mit der Kettensäge.',
          rest: [0.265, 0.85, 0.78, 0, 0, 0], out: [0.02, 0.8, -0.5, 0, 20, 0] }
      ]
    },
    {
      id: 'HAB-G1_2', name: 'Kiste 2', face: 'A', opening: [0.45, 0.96, 0.556, 0.85], box: 0.86, carrier: 'crate-hab-2', pull: 0.42, view: [0.71, 1.0, 0.85, 10, 0.3],
      items: [
        { name: 'Schnittschutzjacke XL', count: 1, model: 'saw-jacket',
          info: 'Gehört zur Schutzkleidung für Arbeiten mit der Kettensäge.',
          rest: [0.7, 0.75, 0.42, 0, 0, 0], out: [0.34, 1.0, -0.5, 25, 12, 0] },
        { name: 'Schnittschutzhose schwarz XL', count: 1, model: 'saw-trousers-black',
          info: 'Schützt die Beine bei Arbeiten mit der Kettensäge. Einlagen im Stoff bremsen die laufende Kette.',
          rest: [0.7, 0.63, 0.24, 0, 0, 0], out: [1.1, 1.0, -0.5, 25, -12, 0] },
        { name: 'Helmset für die Kettensäge', count: 1, model: 'forestry-helmet',
          info: 'Helm mit Gittervisier und Gehörschutz für Arbeiten mit der Kettensäge.',
          rest: [0.72, 0.73, 0.72, 0, 0, 0], out: [0.72, 1.34, -0.5, 0, 15, 0] }
      ]
    },
    {
      id: 'HAB-G1_3', name: 'Kiste 3', face: 'A', opening: [0.965, 1.475, 0.556, 0.85], box: 0.86, carrier: 'crate-hab-3', pull: 0.42, view: [1.2, 0.95, 0.75, -10, 0.3],
      items: [
        { name: 'Höhensicherungsgerät', count: 2, model: 'fall-arresters-2',
          info: 'Sichert Personen im Korb gegen Absturz. Das Gurtband läuft bei Bewegungen mit und blockiert bei einem Sturz. Jedes Gerät liegt in einer roten Tasche.',
          rest: [1.22, 0.67, 0.33, 0, 0, 0], out: [1.2, 1.12, -0.5, 30, 14, 0],
          parts: [
            { name: 'Höhensicherungsgerät', count: 2, model: 'fall-arresters-pair' }
          ] }
      ]
    },
    {
      id: 'HAB-G1_4', name: 'Kiste 4', face: 'A', opening: [0.475, 0.975, 0.034, 0.33], box: 0.86, carrier: 'crate-hab-4', pull: 0.42, view: [0.72, 0.62, 0.95, 10, 0.3],
      items: [
        { name: 'Verteiler B-CBC mit Handrädern', count: 1, model: 'manifold-wheels',
          info: 'Teilt eine B-Leitung auf drei Abgänge auf: zweimal C und einmal B. Mit den Handrädern werden die Abgänge einzeln geöffnet. Am B-Abgang sitzt ein Übergangsstück auf C.',
          rest: [0.68, 0.11, 0.27, 0, 0, 0], out: [0.25, 0.95, -0.5, 45, 0, 0],
          parts: [
            { name: 'Übergangsstück B-C', model: 'adapter-b-c' }
          ] },
        { name: 'Verteiler B-CBC mit Kugelhähnen', count: 1, model: 'manifold-levers',
          info: 'Teilt eine B-Leitung auf drei Abgänge auf: zweimal C und einmal B. Die Hebel öffnen und schließen die Abgänge. Am B-Abgang sitzt ein Übergangsstück auf C.',
          rest: [0.7, 0.11, 0.62, 0, 0, 0], out: [0.76, 0.7, -0.5, 45, 0, 0],
          parts: [
            { name: 'Übergangsstück B-C', model: 'adapter-b-c' }
          ] },
        { name: 'Rückflussverhinderer', count: 1, model: 'check-valve',
          info: 'Verhindert, dass Löschwasser in das Trinkwassernetz zurückfließt. Der Pfeil zeigt die Fließrichtung.',
          rest: [0.9, 0.17, 0.57, 0, 0, 0], out: [1.28, 0.95, -0.5, 0, 0, 0] },
        { name: 'Hohlstrahlrohr C', count: 1, model: 'hollow-nozzle-c',
          info: 'Gibt Wasser als Vollstrahl oder Sprühstrahl ab. Der Bügel öffnet und schließt den Durchfluss.',
          rest: [0.54, 0.17, 0.47, 0, 0, 90], out: [0.18, 0.3, -0.75, 0, 0, 0] },
        { name: 'Mehrzweckleine', count: 1, model: 'utility-rope',
          info: 'Leine zum Befestigen, Sichern und Hochziehen von Geräten. Sie ist nicht zum Sichern von Personen gedacht.',
          rest: [0.89, 0.13, 0.29, -90, 0, 0], out: [1.25, 0.32, -0.75, 0, -20, 0] }
      ]
    },
    {
      id: 'HAB-G1_5', name: 'Kiste 5', face: 'A', opening: [0.98, 1.48, 0.034, 0.33], box: 0.86, carrier: 'crate-hab-5', pull: 0.42, view: [1.12, 0.55, 1.0, -10, 0.3],
      items: [
        { name: 'Druckschlauch B 20 m', count: 1, model: 'hose-b-20',
          info: 'Schlauch mit B-Kupplung, zum Beispiel vom Hydranten zum Verteiler.',
          rest: [1.26, 0.2, 0.72, 0, 0, 0], out: [0.62, 0.98, -0.5, 0, -28, 0] },
        { name: 'Druckschlauch C 20 m', count: 2, model: 'hoses-c-20',
          info: 'Schlauch mit C-Kupplung, zum Beispiel vom Verteiler zum Strahlrohr.',
          rest: [1.25, 0.182, 0.475, 0, 0, 0], out: [1.14, 0.98, -0.5, 0, -28, 0] },
        { name: 'Druckschlauch C 5 m', count: 1, model: 'hose-c-5',
          info: 'Kurzer Schlauch mit C-Kupplung.',
          rest: [1.37, 0.136, 0.14, 0, 0, 0], out: [1.6, 0.98, -0.5, 40, -20, 0] },
        { name: 'C-Schlauch für den Korb, ca. 2 m', count: 1, model: 'hose-c-basket',
          info: 'Verbindet im Korb den Anschluss mit dem Hohlstrahlrohr.',
          rest: [1.13, 0.12, 0.14, 0, 0, 0], out: [0.62, 0.62, -0.5, 0, 14, 0] },
        { name: 'Feuerlöschdecke', count: 1, model: 'fire-blanket',
          info: 'Zum Abdecken und Ersticken kleiner Brände. Sie liegt gefaltet in einer Folie.',
          rest: [1.24, 0.38, 0.68, 0, 0, 0], out: [1.12, 0.62, -0.5, 40, 0, 0] },
        { name: 'Seilschlauchhalter', count: 3, model: 'hose-ropes-3',
          info: 'Kurzes Seil mit Schlaufe und Holzknebel. Damit wird eine Schlauchleitung festgebunden und vom Zug entlastet.',
          rest: [1.23, 0.085, 0.17, -90, 0, 0], out: [1.6, 0.62, -0.5, 0, -10, 0] },
        { name: 'Schlauchhalter', count: 2, model: 'hose-straps-2',
          info: 'Gurtband mit Haken aus Stahl. Es hält eine Schlauchleitung, zum Beispiel an einem Geländer.',
          rest: [1.18, 0.1, 0.84, 0, 0, 90], out: [0.28, 0.75, -0.5, 0, 14, 0] }
      ]
    },
    {
      id: 'HAB-G1_6', name: 'Unten links', face: 'A', opening: [0.03, 0.47, 0.02, 0.45], view: [0.4, 0.5, 1.0, 14, 0.2],
      items: [
        { name: 'Standrohr B', count: 1, model: 'standpipe-b',
          info: 'Kommt auf einen Unterflurhydranten. Oben sind zwei Abgänge mit B-Kupplung, die sich einzeln mit den Handrädern öffnen lassen.',
          rest: [0.21, 0.345, 0.6, 90, 0, 0], out: [-0.12, 0.62, -0.5, 0, 0, 0] },
        { name: 'Krankentrage', count: 1, model: 'stretcher-folded',
          info: 'Zusammengeklappte Trage zum Transport liegender Personen. Mit der Halterung lässt sie sich am Korb befestigen.',
          rest: [0.205, 0.14, 0.53, 0, 90, 0], out: [0.66, 0.92, -0.5, 0, 0, 0] },
        { name: 'Kupplungsschlüssel', count: 2, model: 'coupling-wrenches-2',
          info: 'Zum Festziehen und Lösen von Storz-Kupplungen.',
          rest: [0.423, 0.14, 0.26, 0, 90, 0], out: [0.52, 0.62, -0.5, 0, 25, 0] },
        { name: 'Schlüssel für Überflurhydrant', count: 1, model: 'hydrant-key-red',
          info: 'Öffnet und schließt einen Überflurhydranten und die Deckkapseln an seinen Abgängen.',
          rest: [0.423, 0.13, 0.31, 0, 90, 0], out: [0.72, 0.34, -0.5, 0, 14, 0] }
      ]
    },
    {
      id: 'HAB-G1_7', name: 'Unter dem Zwischenboden', face: 'A', opening: [0.52, 1.1, 0.39, 0.53], view: [0.8, 0.55, 0.8, 10],
      items: [
        { name: 'Schlüssel für Unterflurhydrant', count: 1, model: 'underground-hydrant-key',
          info: 'Öffnet und schließt einen Unterflurhydranten. Mit der Spitze am Quergriff lässt sich der Deckel anheben.',
          rest: [0.83, 0.455, 0.45, 90, 0, 0], out: [0.8, 0.55, -0.5, 0, 0, 0] }
      ]
    }
  ]
});
