// Fahrzeugkunde: Fahrerhaus des Löschfahrzeugs 41/1. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// Der Raum hat eine eigene Ansicht ohne Dach und Türen. Seite C ist vorn, D hinten; Boden bei v = 0.
// Seite C: u = z + 1,14 und d = x + 1,5 (z zur Fahrerseite, x nach hinten).
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'LF-Fahrerhaus',
  title: 'Fahrerhaus',
  vehicle: 'Löschfahrzeug',
  bay: true,
  yaw: -1.95,
  pitch: 0.85,
  radius: 0.7,
  infosUnverified: true,
  size: { width: 3.0, height: 1.55, depth: 2.28 },
  body: 'bay-lf-cab-front',
  rails: [],
  panels: [],
  bars: [],
  shelves: [],
  compartments: [
    {
      id: 'LF-Fahrerhaus_1', name: 'Lochwand hinter den Sitzen', face: 'C', at: 1.3, opening: [0.68, 1.64, 0.74, 1.16], view: [1.14, 0.96, 0.72, -4, 0.12], cut: 0.52,
      items: [
        { name: 'Anhaltestab', count: 2, model: 'stop-paddles-rack-2',
          info: 'Beleuchtete rote Kelle, um andere Verkehrsteilnehmer anzuhalten.',
          rest: [0.77, 1.0, 1.32, 0, 0, 0], out: [0.68, 1.12, 0.88, 0, 10, 0] },
        { name: 'Handfunkgerät digital', count: 3, model: 'hand-radios-lf-3',
          info: 'Digitalfunkgerät mit Sprechgarnitur für die Verständigung an der Einsatzstelle. Das blaue ist für den Gruppenführer, das orange für den Repeater-Betrieb, das schwarze steckt beim Fahrer.',
          rest: [1.14, 0.93, 1.325, 0, 0, 0], out: [1.12, 0.84, 0.86, 0, 0, 0] },
        { name: 'LED-Warnblinkleuchte', count: 1, model: 'flasher-wall',
          info: 'Zum Absichern der Einsatzstelle oder eines liegen gebliebenen Fahrzeugs.',
          rest: [1.54, 0.98, 1.33, 0, 0, 0], out: [1.5, 1.08, 0.86, 0, -10, 0] }
      ]
    },
    {
      id: 'LF-Fahrerhaus_2', name: 'Alukiste zwischen den Sitzen', face: 'C', at: 0.66, opening: [0.76, 1.2, 0.28, 0.5], view: [0.98, 0.62, 0.62, 10, 0.28], cut: 0.5,
      items: [
        { name: 'Funktionswesten', count: 7, model: 'function-vests-7',
          info: 'Kennzeichnen die Führungskräfte: Gruppenführer blau, Zugführer rot, Einsatzleiter gelb, Atemschutzüberwachung und drei Abschnittsleiter weiß.',
          rest: [0.98, 0.38, 0.9, 0, 0, 0], out: [0.98, 0.78, 0.92, 28, 0, 0] }
      ]
    },
    {
      id: 'LF-Fahrerhaus_3', name: 'Boden hinter den Sitzen', face: 'C', at: 1.08, opening: [1.24, 1.46, 0, 0.2], view: [1.34, 0.24, 0.42, 6, 0.35], cut: 0.97,
      items: [
        { name: 'Mehrgasmessgerät', count: 1, model: 'gas-detector-station',
          info: 'Misst mehrere Gase in der Luft und warnt bei gefährlichen Werten. Das Gerät steckt in seiner Ladestation.',
          rest: [1.35, 0.012, 1.17, 0, 0, 0], out: [1.33, 0.17, 1.12, 20, -12, 0] }
      ]
    },
    {
      id: 'LF-Fahrerhaus_4', name: 'Beifahrersitz', face: 'C', at: 0.86, opening: [0.2, 0.72, 0.5, 1.14], view: [0.5, 0.85, 0.72, 8, 0.15], cut: 0.5,
      items: [
        { name: 'Atemschutzgerät', count: 1, model: 'breathing-apparatus',
          info: 'Versorgt eine Person mit Atemluft aus der Flasche, unabhängig von der Luft in der Umgebung. Es steckt in der Lehne und kann schon während der Fahrt angelegt werden.',
          rest: [0.46, 0.81, 1.08, 0, 0, 0], out: [0.62, 0.92, 0.72, 0, 18, 0] }
      ]
    },
    {
      id: 'LF-Fahrerhaus_5', name: 'Umhängemappe hinter der Alukiste', face: 'C', at: 1.16, opening: [0.79, 1.17, 0.02, 0.36], view: [0.98, 0.4, 0.66, 0, 0.08], cut: 1.14,
      items: [
        { name: 'Tafel für Atemschutzüberwachung', count: 1, model: 'scba-control-board',
          info: 'Darauf hält die Atemschutzüberwachung Namen, Zeiten und Flaschendruck der Trupps fest. Sie steckt in der schwarzen Umhängemappe zwischen Fahrer und Beifahrer.',
          rest: [0.98, 0.185, 1.202, -6, 0, 0], out: [0.98, 0.54, 1.24, 0, 0, 0] }
      ]
    },
    {
      id: 'LF-Fahrerhaus_6', name: 'Ablagefach über dem Beifahrersitz', face: 'D', at: 2.48, opening: [1.54, 2.09, 1.38, 1.53], view: [1.82, 1.42, 0.6, 0, -0.05], cut: 2.2,
      items: [
        { name: 'Ersatzglas für Brandmelder', count: 1, model: 'alarm-spare-glass',
          info: 'Ersetzt die eingeschlagene Scheibe eines Druckknopfmelders.',
          rest: [1.82, 1.45, 2.56, -10, 0, 0], out: [1.82, 1.33, 2.3, 0, 0, 0] }
      ]
    }
  ]
});
