// Fahrzeugkunde: Mannschaftskabine des Gerätewagens 59/1. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// Der Innenraum ist ohne Dach gezeichnet. Seite A ist die Fahrerseite, C vorn, D hinten; Boden bei v = 0.
// Die Sitzbank ist aufgeklappt, die Geräte an der Trennwand sieht man von der Sitzbank aus.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'Kabine',
  title: 'Mannschaftskabine',
  vehicle: 'Gerätewagen',
  bay: true,
  yaw: -0.35,
  pitch: 0.55,
  radius: 0.95,
  infosUnverified: true,
  size: { width: 2, height: 1.45, depth: 2.3 },
  body: 'bay-cab',
  rails: [],
  panels: [],
  bars: [],
  shelves: [],
  compartments: [
    {
      id: 'Kabine_1', name: 'Trennwand Fahrerseite', face: 'D', at: 1.13, opening: [0.05, 0.88, 0.22, 1.12], view: [0.52, 0.75, 0.58, -10], cut: 0.69,
      items: [
        { name: 'Atemschutzgerät', count: 1, model: 'breathing-apparatus',
          info: 'Versorgt eine Person mit Atemluft aus der Flasche, unabhängig von der Luft in der Umgebung.',
          rest: [0.24, 0.52, 1.03, 0, 0, 0], out: [0.27, 0.6, 0.94, 0, -10, 0] },
        { name: 'Handfunkgerät', count: 1, model: 'hand-radio',
          info: 'Digitalfunkgerät mit Sprechgarnitur für die Verständigung an der Einsatzstelle.',
          rest: [0.53, 0.78, 1.08, 0, 0, 0], out: [0.6, 0.72, 0.8, 0, -10, 0] },
        { name: 'Handlampe', count: 1, model: 'hand-lamp',
          info: 'Akku-Handlampe. Sie steckt im Fahrzeug in ihrer Ladehalterung.',
          rest: [0.77, 0.94, 1.1, 0, 0, 0], out: [0.83, 0.85, 0.85, 0, -10, 0] }
      ]
    },
    {
      id: 'Kabine_2', name: 'Trennwand Beifahrerseite', face: 'D', at: 1.13, opening: [1.42, 2.25, 0.22, 1.12], view: [1.78, 0.75, 0.58, 10], cut: 0.69,
      items: [
        { name: 'Atemschutzgerät', count: 1, model: 'breathing-apparatus',
          info: 'Versorgt eine Person mit Atemluft aus der Flasche, unabhängig von der Luft in der Umgebung.',
          rest: [2.06, 0.52, 1.03, 0, 0, 0], out: [2.03, 0.6, 0.94, 0, 10, 0] },
        { name: 'Handfunkgerät', count: 1, model: 'hand-radio',
          info: 'Digitalfunkgerät mit Sprechgarnitur für die Verständigung an der Einsatzstelle.',
          rest: [1.77, 0.78, 1.08, 0, 0, 0], out: [1.7, 0.72, 0.8, 0, 10, 0] },
        { name: 'Handlampe', count: 1, model: 'hand-lamp',
          info: 'Akku-Handlampe. Sie steckt im Fahrzeug in ihrer Ladehalterung.',
          rest: [1.53, 0.94, 1.1, 0, 0, 0], out: [1.47, 0.85, 0.85, 0, 10, 0] }
      ]
    },
    {
      id: 'Kabine_3', name: 'Blaue Kiste oben', face: 'D', at: 0.92, opening: [0.93, 1.37, 0.99, 1.26], view: [1.15, 1.2, 0.5, -20], cut: 0.5,
      items: [
        { name: 'Blaue Kiste (leer)', count: 1, model: 'blue-crate',
          rest: [1.15, 1.12, 1.23, 0, 0, 0], out: [1.15, 1.25, 0.8, 14, -20, 0] }
      ]
    },
    {
      id: 'Kabine_4', name: 'Blaue Kiste Mitte', face: 'D', at: 0.92, opening: [0.93, 1.37, 0.68, 0.95], view: [1.15, 0.92, 0.5, -8], cut: 0.69,
      items: [
        { name: 'Schnittschutzjacke', count: 1, model: 'saw-jacket',
          info: 'Schützt den Oberkörper bei Arbeiten mit der Kettensäge.',
          rest: [1.15, 0.77, 1.1, 0, 0, 0], out: [1.13, 1.12, 0.79, 35, -8, 0] },
        { name: 'Schnittschutzhose schwarz', count: 1, model: 'saw-trousers-black',
          info: 'Schützt die Beine bei Arbeiten mit der Kettensäge.',
          rest: [1.15, 0.77, 1.37, 0, 0, 0], out: [1.13, 0.76, 0.66, 35, -8, 0] }
      ]
    },
    {
      id: 'Kabine_5', name: 'Blaue Kiste unten', face: 'D', at: 0.92, opening: [0.93, 1.37, 0.38, 0.65], view: [1.15, 0.7, 0.5, -10], cut: 0.69,
      items: [
        { name: 'Feuerwehrleine', count: 2, model: 'rescue-ropes-2',
          info: '30 m lange Leine im Beutel, zum Beispiel zum Sichern und Retten von Personen und zum Hochziehen von Geräten.',
          rest: [1.15, 0.49, 1.21, 0, 0, 0], out: [1.15, 0.77, 0.8, 20, -40, 0] }
      ]
    },
    {
      id: 'Kabine_6', name: 'Zwischen den Vordersitzen', face: 'C', at: 0.2, opening: [0.92, 1.38, 0.24, 0.95], view: [1.15, 0.8, 0.62, 25],
      items: [
        { name: 'Handlampe', count: 2, model: 'hand-lamps-2',
          info: 'Akku-Handlampe. Sie steckt im Fahrzeug in ihrer Ladehalterung.',
          rest: [1.15, 0.79, 0.17, 0, 0, 0], out: [1.12, 1.0, -0.2, 0, 25, 0] },
        { name: 'Handfunkgerät', count: 2, model: 'hand-radios-2',
          info: 'Digitalfunkgerät mit Sprechgarnitur für die Verständigung an der Einsatzstelle.',
          rest: [1.15, 0.52, 0.17, 0, 0, 0], out: [1.15, 0.6, -0.25, 0, 25, 0] }
      ]
    },
    {
      id: 'Kabine_7', name: 'Beifahrersitz', face: 'C', at: 0.12, opening: [0.22, 0.72, 0.38, 0.62], view: [0.47, 0.6, 0.55, 20],
      items: [
        { name: 'Weste Gruppenführer mit CO-Warngerät', count: 1, model: 'command-vest',
          info: 'Die Weste kennzeichnet den Gruppenführer. Das CO-Warngerät warnt vor Kohlenmonoxid und zeigt seine restliche Lebensdauer in Monaten an. Beides hat keinen festen Platz und liegt meist auf dem Beifahrersitz.',
          rest: [0.47, 0.445, 0.31, 0, -90, 0], out: [0.47, 0.76, -0.1, 70, 15, 0] }
      ]
    },
    {
      id: 'Kabine_8', name: 'Tür Fahrerseite', onDoor: true, face: 'D', at: 0.96, opening: [-0.82, -0.08, 0.02, 0.56], view: [-0.38, 0.4, 0.62, -30],
      items: [
        { name: 'Warndreieck', count: 1, model: 'warning-triangle',
          info: 'Warnt den Verkehr vor einem stehenden Fahrzeug.',
          rest: [-0.56, 0.23, 0.95, 0, 0, 0], out: [-0.62, 0.42, 0.6, 0, -20, 0] },
        { name: 'Anhaltestab „Feuerwehr“', count: 1, model: 'stop-paddle',
          info: 'Beleuchtete Kelle, um im Einsatz Fahrzeuge anzuhalten.',
          rest: [-0.22, 0.33, 0.94, 0, 0, -20], out: [-0.2, 0.52, 0.6, 0, -20, 0] }
      ]
    },
    {
      id: 'Kabine_9', name: 'Tür Beifahrerseite', onDoor: true, face: 'D', at: 0.96, opening: [2.38, 3.12, 0.02, 0.56], view: [2.7, 0.4, 0.62, 28],
      items: [
        { name: 'Warndreieck', count: 1, model: 'warning-triangle',
          info: 'Warnt den Verkehr vor einem stehenden Fahrzeug.',
          rest: [2.86, 0.23, 0.95, 0, 0, 0], out: [2.92, 0.42, 0.6, 0, 20, 0] },
        { name: 'Anhaltestab „Feuerwehr“', count: 1, model: 'stop-paddle',
          info: 'Beleuchtete Kelle, um im Einsatz Fahrzeuge anzuhalten.',
          rest: [2.52, 0.33, 0.94, 0, 0, 20], out: [2.48, 0.52, 0.6, 0, 20, 0] }
      ]
    },
    {
      id: 'Kabine_10', name: 'Sitzbank vorn', face: 'C', at: 1.49, opening: [1.72, 2.16, 0, 0.4], view: [1.93, 0.72, 0.6, 10, 0.24], cut: 1.36,
      items: [
        { name: 'Bordwerkzeug', count: 1, model: 'onboard-tools',
          info: 'Werkzeug für kleine Arbeiten am Fahrzeug, in einer schwarzen Stofftasche.',
          rest: [1.84, 0.33, 1.72, 0, 25, 0], out: [1.76, 0.95, 1.68, 30, 10, 0] },
        { name: 'Kühlerschutzmatte', count: 1, model: 'radiator-mat',
          info: 'Deckt den Kühler bei extremen Minusgraden ab. Sie liegt länglich zusammengerollt unter den anderen Sachen.',
          rest: [1.93, 0.065, 1.86, 0, 0, 0], out: [1.75, 0.76, 1.66, 15, 15, 0] },
        { name: 'Teleskopstange', count: 1, model: 'telescopic-rod',
          info: 'Verlängerung für den Eiskratzer und den Abzieher aus der Kiste daneben.',
          rest: [1.93, 0.26, 1.53, 0, 0, 0], out: [1.74, 0.58, 1.62, 0, 10, 0] },
        { name: 'Wagenheber', count: 1, model: 'bottle-jack',
          info: 'Zum Anheben des Fahrzeugs, zum Beispiel beim Radwechsel.',
          rest: [2, 0.14, 1.72, 0, 0, 0], out: [2.12, 0.86, 1.66, 0, 10, 0] },
        { name: 'Kfz-Verbandskasten', count: 1, model: 'car-first-aid',
          info: 'Weiche Tasche mit Material für die Erste Hilfe, Inhalt nach DIN 13164.',
          rest: [1.99, 0.12, 1.59, 0, 0, 0], out: [2.12, 0.53, 1.62, 0, 10, 0] }
      ]
    },
    {
      id: 'Kabine_11', name: 'Sitzbank Kiste 1', face: 'C', at: 1.49, opening: [1.22, 1.7, 0, 0.4], view: [1.46, 0.68, 0.52, 8, 0.24], cut: 1.36,
      items: [
        { name: 'Eiskratzer-Scheibenwisch-Set', count: 1, model: 'ice-scraper-set',
          info: 'Eiskratzer und Abzieher mit Schwamm. Die Teleskopstange dazu liegt vorn in der Sitzbank.',
          rest: [1.47, 0.14, 1.72, -90, 90, 0], out: [1.44, 0.84, 1.66, 0, 8, 0] },
        { name: 'LED-Warnblinkleuchte, orange und schwarz', count: 2, model: 'flashers-slim',
          info: 'Zum Absichern der Einsatzstelle oder eines liegen gebliebenen Fahrzeugs.',
          rest: [1.47, 0.06, 1.74, -90, 0, 0], out: [1.46, 0.5, 1.62, 0, 8, 0] }
      ]
    },
    {
      id: 'Kabine_12', name: 'Sitzbank Kiste 2', face: 'C', at: 1.49, opening: [0.7, 1.18, 0, 0.4], view: [0.94, 0.66, 0.5, -8, 0.24], cut: 1.36,
      items: [
        { name: 'LED-Warnblinkleuchte, gelb', count: 2, model: 'flashers-yellow',
          info: 'Zum Absichern der Einsatzstelle oder eines liegen gebliebenen Fahrzeugs.',
          rest: [0.95, 0.07, 1.68, -90, 0, 0], out: [0.94, 0.84, 1.66, 0, -8, 0] },
        { name: 'Warndreieck', count: 1, model: 'warning-triangle-case',
          info: 'Warnt den Verkehr vor einem stehenden Fahrzeug. Dieses liegt in einem gelben Kasten.',
          rest: [0.95, 0.24, 1.76, -20, 90, 0], out: [0.94, 0.5, 1.62, 0, -8, 0] }
      ]
    },
    {
      id: 'Kabine_13', name: 'Sitzbank hinten', face: 'C', at: 1.49, opening: [0.16, 0.66, 0, 0.4], view: [0.41, 0.62, 0.46, -10, 0.24], cut: 1.36,
      items: [
        { name: 'Wolldecke', count: 2, model: 'wool-blankets-2',
          info: 'Zum Zudecken und Warmhalten von Personen.',
          rest: [0.43, 0.36, 1.72, 0, 0, 0], out: [0.41, 0.66, 1.66, 25, -10, 0] }
      ]
    }
  ]
});
