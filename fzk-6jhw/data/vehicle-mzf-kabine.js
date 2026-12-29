// Fahrzeugkunde: Fahrerraum und Mannschaftsraum des Mehrzweckfahrzeugs 11/1. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// Der Innenraum ist ohne Dach gezeichnet, die Schiebetür auf der Beifahrerseite (B) fehlt. Seite C ist vorn, D hinten; Boden bei v = 0.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'MZF-Kabine',
  title: 'Fahrerraum und Mannschaftsraum',
  vehicle: 'Mehrzweckfahrzeug',
  bay: true,
  yaw: -2.85,
  pitch: 0.75,
  radius: 0.88,
  infosUnverified: true,
  size: { width: 3.1, height: 1.45, depth: 1.8 },
  body: 'bay-mzf-cab',
  rails: [],
  panels: [],
  bars: [],
  shelves: [],
  compartments: [
    {
      id: 'MZF-Kabine_1', name: 'Mittelkonsole', face: 'C', at: 0.38, opening: [0.72, 1.08, 0.2, 0.5], view: [0.98, 1.2, 0.55, -8, 0.8],
      items: [
        { name: 'Handfunkgerät digital', count: 3, model: 'hand-radios-3',
          info: 'Digitalfunkgerät mit Sprechgarnitur für die Verständigung an der Einsatzstelle. Die drei Geräte stecken vorn an der Mittelkonsole in ihren Ladehalterungen.',
          rest: [0.9, 0.35, 0.365, 0, 0, 0], out: [0.8, 0.86, 0.42, -30, -8, 0] },
        { name: 'Weste Einsatzleiter', count: 1, model: 'vest-incident-commander',
          info: 'Die gelbe Weste kennzeichnet den Einsatzleiter.',
          rest: [0.9, 0.36, 0.995, 0, 180, 0], out: [1.17, 0.9, 0.52, 20, -8, 0] }
      ]
    },
    {
      id: 'MZF-Kabine_2', name: 'Beifahrersitz', face: 'B', at: 0.2, opening: [1.88, 2.5, 0.36, 1.15], view: [2.1, 0.8, 0.62, 12],
      items: [
        { name: 'Weste Gruppenführer mit CO-Warngerät', count: 1, model: 'vest-group-leader',
          info: 'Die blaue Weste kennzeichnet den Gruppenführer. Sie hängt über der Lehne des Beifahrersitzes. Das CO-Warngerät warnt vor Kohlenmonoxid und zeigt seine restliche Lebensdauer an.',
          rest: [2.05, 0.82, 0.43, -7, 90, 0], out: [2.12, 0.92, -0.15, 0, 12, 0] }
      ]
    },
    {
      id: 'MZF-Kabine_3', name: 'Beifahrertür', onDoor: true, face: 'D', at: 2.76, opening: [1.95, 2.7, 0, 0.24], view: [2.28, 0.4, 0.55, 22],
      items: [
        { name: 'Weste Zugführer', count: 1, model: 'vest-platoon-leader',
          info: 'Die rote Weste kennzeichnet den Zugführer.',
          rest: [2.58, 0.13, 2.81, 0, 0, 0], out: [2.56, 0.42, 2.45, 10, 15, 0] },
        { name: 'Weste Atemschutzüberwachung', count: 1, model: 'vest-breathing-control',
          info: 'Die weiße Weste kennzeichnet die Person, die die Atemschutzüberwachung übernimmt.',
          rest: [2.28, 0.13, 2.81, 0, 0, 0], out: [2.16, 0.42, 2.45, 10, 15, 0] }
      ]
    },
    {
      id: 'MZF-Kabine_4', name: 'Fußraum Beifahrer', face: 'B', at: 0.14, opening: [2.48, 2.9, -0.18, 0.02], view: [2.62, 0.32, 0.6, -26, 0.6],
      items: [
        { name: 'Wagenheber', count: 1, model: 'bottle-jack-blue',
          info: 'Zum Anheben des Fahrzeugs, zum Beispiel beim Radwechsel. Er ist unter der schwarzen Klappe festgespannt.',
          rest: [2.69, -0.1, 0.48, 0, 0, 0], out: [2.69, 0.5, 0.1, 0, 10, 0] },
        { name: 'Bordwerkzeug', count: 1, model: 'onboard-tools-beige',
          info: 'Werkzeug für kleine Arbeiten am Fahrzeug, in einer beigen Tasche. Es liegt neben dem Wagenheber unter der schwarzen Klappe.',
          rest: [2.69, -0.12, 0.26, 0, 0, 0], out: [2.69, 0.22, -0.02, 0, 10, 0] }
      ]
    },
    {
      id: 'MZF-Kabine_5', name: 'Unter der Sitzbank', face: 'B', at: 0.76, opening: [0.32, 0.7, 0.01, 0.3], box: 0.6, carrier: 'crate-mzf-cab', pull: 0.34, view: [0.6, 0.45, 0.55, 22, 0.5],
      items: [
        { name: 'Kfz-Einspeisekabel 20\u00a0m', count: 1, model: 'feed-cable',
          info: 'Versorgt das Fahrzeug im Stand mit Strom.',
          rest: [0.51, 0.12, 1.22, -90, 0, 0], out: [0.5, 0.64, 0.12, 0, 15, 0] },
        { name: 'Warnweste', count: 7, model: 'safety-vests-7',
          info: 'Damit man auf und neben der Straße gesehen wird.',
          rest: [0.51, 0.13, 0.93, 0, 0, 0], out: [0.84, 0.6, 0.2, 25, 15, 0] }
      ]
    },
    {
      id: 'MZF-Kabine_6', name: 'Am Tisch', face: 'B', at: 1.52, opening: [1.18, 1.36, 0.64, 1.0], view: [1.15, 0.9, 0.5, -14, 0.35],
      items: [
        { name: 'Handfunkgerät analog', count: 1, model: 'hand-radio-analog',
          info: 'Analoges Funkgerät. Es steckt senkrecht in der Halterung rechts neben den Funkhörern.',
          rest: [1.265, 0.83, 1.68, 0, 0, 0], out: [1.3, 0.95, 1.25, 0, -10, 0] }
      ]
    }
  ]
});
