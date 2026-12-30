// Fahrzeugkunde: Dachkasten auf der Beifahrerseite des Löschfahrzeugs 41/1. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// Die Maße sind die des ganzen Fahrzeugs: u auf Seite A ist x + 4,34, auf Seite B 4,34 - x, d zählt von der Außenseite; Straße bei v = 0.
// Was am Deckel hängt (onDoor), zeichnet am ganzen Fahrzeug der Deckel; die Lage gilt für den offenen Deckel.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'LF-Dachbox-rechts',
  title: 'Dachbox rechts',
  vehicle: 'Löschfahrzeug',
  bay: true,
  yaw: -0.15,
  pitch: 0.75,
  infosUnverified: true,
  size: { width: 8.68, height: 3.35, depth: 2.53 },
  body: 'bay-lf-box-right',
  rails: [],
  panels: [],
  bars: [],
  shelves: [],
  compartments: [
    {
      id: 'LF-Dachbox-rechts_1', name: 'Vorderer Teil', face: 'A', at: 1.86, opening: [3.54, 5.2, 2.79, 3.1], view: [4.45, 3.35, 1.45, 0, 0.6],
      items: [
        { name: 'Ölbindemittel Kanister', count: 2, model: 'binder-cans-stack',
          info: 'Bindet ausgelaufenes Öl und andere Flüssigkeiten auf der Straße.',
          rest: [3.97, 2.88, 2.1, -90, 0, -90], out: [3.68, 3.62, 1.6, 0, 0, 0] },
        { name: 'Auffangwanne aus Metall', count: 3, model: 'drip-trays',
          info: 'Fängt auslaufende Flüssigkeiten auf, zum Beispiel unter einem Fahrzeug.',
          rest: [4.82, 2.95, 2.13, 180, 0, 0], out: [4.35, 3.62, 1.6, -127, 0, 0] },
        { name: 'Steckleiter-Verbindungsteil', count: 1, model: 'ladder-connector',
          info: 'Verbindet Teile der Steckleiter zu einer frei stehenden Bockleiter.',
          rest: [4.6, 3.0, 2.17, 0, 0, 0], out: [5.02, 3.88, 1.6, 35, -30, 0] },
        { name: 'Mobile Halterung für den Wasserwerfer', count: 1, model: 'monitor-stand',
          info: 'Gestell mit vier Beinen. Darauf steht der Wasserwerfer, wenn er vom Dach genommen und am Boden eingesetzt wird.',
          rest: [4.8, 2.86, 1.95, 0, 0, 0], out: [5.05, 3.42, 1.6, 40, 0, 0] }
      ]
    },
    {
      id: 'LF-Dachbox-rechts_2', name: 'Hinterer Teil', face: 'A', at: 1.86, opening: [5.25, 7.55, 2.79, 3.1], view: [6.35, 3.6, 2.0, 0, 0.45],
      items: [
        { name: 'Kehrbesen', count: 2, model: 'brooms-red-2',
          info: 'Zum Reinigen der Straße und zum Verteilen von Bindemittel.',
          rest: [6.35, 2.98, 2.1, 90, 0, 92], out: [5.2, 3.95, 1.55, 0, 0, 0] },
        { name: 'Schaufel rot mit Stiel', count: 3, model: 'shovels-red-3',
          info: 'Zum Aufnehmen und Verteilen von Erde, Sand und Bindemittel.',
          rest: [6.25, 2.9, 2.3, 0, 0, 88], out: [5.55, 3.95, 1.55, 0, 0, 0] },
        { name: 'Spaten mit T-Stiel', count: 1, model: 'spade-t',
          info: 'Zum Graben, zum Beispiel nach Glutnestern.',
          rest: [6.8, 2.84, 2.36, 0, 0, -90], out: [5.83, 3.85, 1.55, 0, 0, 0] },
        { name: 'Schneeschaufel', count: 1, model: 'snow-shovel',
          info: 'Zum Räumen von Schnee, Splitt und Scherben.',
          rest: [6.45, 2.85, 2.2, 90, 0, -88], out: [6.15, 3.9, 1.55, 0, 0, 0] },
        { name: 'Dunghaken', count: 2, model: 'dung-hooks-2',
          info: 'Zum Auseinanderziehen von Brandgut wie Heu und Stroh.',
          rest: [6.7, 2.88, 2.24, 90, 0, -90], out: [6.5, 3.95, 1.55, 0, 0, 0] },
        { name: 'Wasserabzieher mit Stiel', count: 3, model: 'squeegees-blue-3',
          info: 'Schiebt Wasser vom Boden.',
          rest: [6.5, 2.9, 2.34, 90, 0, -91], out: [6.85, 3.9, 1.55, 0, 0, 0] },
        { name: 'Abstützstange für das Fahrerhaus', count: 1, model: 'cab-support-pole',
          info: 'Sichert das gekippte Fahrerhaus gegen Zurückfallen.',
          rest: [6.45, 2.82, 2.16, 0, 0, 90], out: [7.1, 3.9, 1.55, 0, 0, 0] },
        { name: 'Abschleppstange', count: 1, model: 'tow-bar',
          info: 'Starre Verbindung zum Abschleppen eines Fahrzeugs.',
          rest: [6.4, 2.83, 1.93, 0, 0, 90], out: [7.32, 3.9, 1.55, 0, 0, 0] },
        { name: 'Mobile Anschlageinrichtung', count: 1, model: 'anchor-bag',
          info: 'Fester Punkt zum Einhängen eines Seils, wo sonst keiner ist. Sie steckt in einer schwarzen Packtasche.',
          rest: [6.55, 2.87, 2.05, 0, 0, 90], out: [7.58, 3.9, 1.55, 0, 0, 0] }
      ]
    },
    {
      id: 'LF-Dachbox-rechts_3', name: 'Deckel', onDoor: true, face: 'A', at: 2.3, opening: [3.9, 7.2, 3.1, 3.72], view: [5.55, 3.9, 2.1, 0, 0.35],
      items: [
        { name: 'Feuerpatsche mit Stiel', count: 4, model: 'fire-beaters-fan-4',
          info: 'Zum Ausschlagen von kleinen Flammen, zum Beispiel bei Wiesenbränden. Sie hängen innen am Deckel.',
          rest: [5.54, 3.316, 2.366, 12, 0, -90], out: [5.54, 3.85, 1.7, 0, 0, -90] },
        { name: 'Einreißhaken', count: 1, model: 'ceiling-hook',
          info: 'Zum Herunterziehen von Decken und Verkleidungen aus sicherem Abstand. Der Stiel lässt sich mit der zweiten Stange verlängern. Er liegt außen auf dem Deckel neben der Schiebeleiter.',
          rest: [5.64, 3.695, 2.372, -78, 0, 90], out: [5.64, 4.35, 1.7, 0, 0, 90] }
      ]
    }
  ]
});
