// Fahrzeugkunde: Fahrerhaus der Hubarbeitsbühne 33/1. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// Der Innenraum ist ohne Dach und Scheibe gezeichnet, beide Türen sind offen. Seite C ist vorn, D hinten; Boden bei v = 0.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'HAB-Kabine',
  title: 'Fahrerhaus',
  vehicle: 'Hubarbeitsbühne',
  bay: true,
  yaw: -1.9,
  pitch: 0.85,
  radius: 0.95,
  infosUnverified: true,
  size: { width: 1.6, height: 1.45, depth: 2.3 },
  body: 'bay-hab-cab',
  rails: [],
  panels: [],
  bars: [],
  shelves: [],
  compartments: [
    {
      id: 'HAB-Kabine_1', name: 'Zwischen den Sitzen', face: 'C', at: 1.05, opening: [1.18, 1.62, 0.36, 1.08], view: [1.4, 0.86, 0.62, -8, 0.3], cut: 0.74,
      items: [
        { name: 'Handfunkgerät digital', count: 3, model: 'hand-radios-hab-3',
          info: 'Digitalfunkgerät mit Sprechgarnitur für die Verständigung an der Einsatzstelle. Die drei Geräte stecken an der Rückwand in ihren Ladehalterungen. Das blaue auf der Beifahrerseite ist für den Gruppenführer.',
          rest: [1.42, 0.86, 1.49, 0, 0, 0], out: [1.38, 1.04, 1.0, -15, -8, 0] },
        { name: 'Handlampe', count: 2, model: 'hand-lamps-2',
          info: 'Akku-Handlampe. Sie steckt im Fahrzeug in ihrer Ladehalterung.',
          rest: [1.4, 0.53, 1.22, 0, 0, 0], out: [1.38, 0.66, 0.88, 0, -8, 0] }
      ]
    },
    {
      id: 'HAB-Kabine_2', name: 'Mittlerer Sitz', face: 'C', at: 0.8, opening: [0.7, 1.16, 0.4, 0.75], view: [0.93, 0.72, 0.6, 8, 0.4], cut: 0.6,
      items: [
        { name: 'Weste Gruppenführer mit CO-Warngerät', count: 1, model: 'command-vest',
          info: 'Die Weste kennzeichnet den Gruppenführer. Das CO-Warngerät warnt vor Kohlenmonoxid und zeigt seine restliche Lebensdauer in Monaten an. Beides liegt auf dem mittleren Sitz.',
          rest: [0.93, 0.505, 1.06, 0, -90, 0], out: [0.93, 0.8, 1.0, 70, 8, 0] }
      ]
    },
    {
      id: 'HAB-Kabine_3', name: 'Unter dem Beifahrersitz', face: 'C', at: 0.76, opening: [0.15, 0.63, 0.02, 0.42], view: [0.39, 0.6, 0.62, 6, 0.5], cut: 0.62,
      items: [
        { name: 'Warndreieck', count: 2, model: 'warning-triangles-yellow-2',
          info: 'Warnt den Verkehr vor einem stehenden Fahrzeug. Jedes liegt in einem gelben Kasten.',
          rest: [0.25, 0.22, 1.04, 0, 90, 0], out: [0.12, 0.72, 1.02, 20, 6, 0] },
        { name: 'Kfz-Verbandskasten', count: 1, model: 'car-first-aid',
          info: 'Material für die Erste Hilfe, Inhalt nach DIN 13164.',
          rest: [0.39, 0.2, 1.04, 0, 75, 0], out: [0.6, 0.74, 0.98, 20, 6, 0] },
        { name: 'Wagenheber', count: 1, model: 'bottle-jack-light',
          info: 'Zum Anheben des Fahrzeugs, zum Beispiel beim Radwechsel.',
          rest: [0.53, 0.17, 1.04, 0, 80, 0], out: [0.4, 0.46, 0.86, 20, 6, 0] }
      ]
    },
    {
      id: 'HAB-Kabine_4', name: 'Fahrertür', onDoor: true, face: 'D', at: 1.36, opening: [-1.08, -0.1, 0, 0.5], view: [-0.6, 0.4, 0.62, -26],
      items: [
        { name: 'Anhaltestab „Feuerwehr“', count: 1, model: 'stop-paddle',
          info: 'Beleuchtete Kelle, um im Einsatz Fahrzeuge anzuhalten.',
          rest: [-0.55, 0.15, 1.43, 0, 0, -78], out: [-0.55, 0.45, 1.1, 0, -15, -20] }
      ]
    },
    {
      id: 'HAB-Kabine_5', name: 'Beifahrertür', onDoor: true, face: 'D', at: 1.36, opening: [2.4, 3.38, 0, 0.5], view: [2.9, 0.4, 0.62, 26],
      items: [
        { name: 'Anhaltestab „Feuerwehr“', count: 1, model: 'stop-paddle',
          info: 'Beleuchtete Kelle, um im Einsatz Fahrzeuge anzuhalten.',
          rest: [2.85, 0.15, 1.43, 0, 0, 78], out: [2.85, 0.45, 1.1, 0, 15, 20] }
      ]
    }
  ]
});
