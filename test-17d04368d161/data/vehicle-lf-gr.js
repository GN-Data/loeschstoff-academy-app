// Fahrzeugkunde: Heck (GR) des Löschfahrzeugs 41/1 mit Auszug und den beiden Haspeln. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// Die Maße sind die des ganzen Fahrzeugs: u auf Seite D ist 1,265 - z, d zählt vom Ende der Haspeln (x = 4,34); Straße bei v = 0.
// Der Pumpenstand ist fest verbaut und wird nicht abgefragt. Die Haspeln stehen abgenommen links und rechts hinter dem Fahrzeug.
// Am ganzen Fahrzeug zeichnet sie js/vehicle-body-lf.js (onDoor).
// Die Lage des Zubehörs an der Haspel Standard entspricht REEL_GEAR in js/vehicle-models-lf-heck.js.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'LF-GR',
  title: 'GR Heck mit Pumpe',
  vehicle: 'Löschfahrzeug',
  bay: true,
  yaw: 1.57,
  pitch: 0.12,
  infosUnverified: true,
  size: { width: 8.68, height: 3.35, depth: 2.53 },
  body: 'bay-lf-gr',
  rails: [],
  panels: [],
  bars: [],
  shelves: [],
  compartments: [
    {
      id: 'LF-GR_1', name: 'Auszug', face: 'D', at: 1.06, opening: [0.8, 1.73, 1.84, 2.17], box: 0.66, carrier: 'slide-lf-gr', pull: 0.5, view: [1.265, 2.05, 1.35, -14, 0.5],
      items: [
        { name: 'Sammelstück A auf 2× B', count: 1, model: 'collecting-piece',
          info: 'Führt zwei B-Leitungen zu einem A-Anschluss zusammen, zum Beispiel für die Wasserversorgung der Pumpe.',
          rest: [0.95, 1.94, 1.25, 0, 0, 0], out: [0.85, 2.2, 0.0, 0, -15, 0] },
        { name: 'Blinddeckel A', count: 1, model: 'blind-cap-a',
          info: 'Verschließt einen offenen A-Anschluss.',
          rest: [1.21, 1.875, 1.24, 0, 0, 0], out: [1.2, 2.1, -0.1, 70, 0, 0] },
        { name: 'Saugkorb A', count: 1, model: 'suction-strainer',
          info: 'Sitzt am Ende der Saugleitung im Wasser und hält grobe Teile zurück. Der Schutzkorb dazu hängt unter dem Auszug.',
          rest: [1.435, 1.985, 1.27, 0, 0, 0], out: [1.6, 2.2, 0.0, 15, 0, 0],
          parts: [
            { name: 'Schutzkorb', model: 'strainer-guard' }
          ] },
        { name: 'Mehrzweckleine', count: 2, model: 'utility-ropes-2',
          info: 'Leine zum Sichern und Ziehen von Gegenständen. Sie dient nicht zum Retten oder Selbstretten von Personen.',
          rest: [1.0, 1.93, 1.58, 0, 0, 0], out: [0.95, 2.55, 0.2, 60, 0, 0] },
        { name: 'Druckschlauch B 5 m', count: 1, model: 'hose-short-yellow',
          info: 'Kurzer Schlauch, zum Beispiel vom Hydranten zur Pumpe, wenn das Fahrzeug direkt daneben steht.',
          rest: [1.4, 1.91, 1.58, 0, 0, 0], out: [1.45, 2.6, 0.2, 40, 0, 0] },
        { name: 'Übergangsstück B-C', count: 1, model: 'adapter-b-c',
          info: 'Verbindet eine B-Kupplung mit einer C-Kupplung.',
          rest: [1.21, 1.94, 1.43, 0, 0, 0], out: [1.2, 2.4, 0.0, 0, 0, 0] },
        { name: 'Kupplungsschlüssel', count: 3, model: 'coupling-wrenches-3',
          info: 'Zum Festziehen und Lösen von Storz-Kupplungen.',
          rest: [1.646, 1.92, 1.48, 0, 90, 0], out: [1.85, 2.4, 0.1, 0, 30, 0] }
      ]
    },
    {
      id: 'LF-GR_2', name: 'Haspel Standard links', detail: 'LF-Haspel-Standard', onDoor: true, face: 'D', at: -0.3, opening: [-0.95, 0.15, 0.05, 1.5], view: [-0.38, 0.75, 1.3, -12, 0.25],
      items: [
        { name: 'Schlauchhaspel B Standard', count: 1, model: 'hose-reel-standard',
          info: 'Einpersonen-Haspel mit 5 B-Schläuchen von je 20 m und Zubehör für die Wasserentnahme aus dem Hydranten. Eine Person kann damit die Leitung verlegen.',
          rest: [-0.385, 0.0, 0.000, 0, 0, 0], out: [-0.385, 0.0, -0.6, 0, -25, 0] },
        { name: 'Standrohr B', count: 1, model: 'standpipe-b',
          info: 'Wird auf einen Unterflurhydranten gesetzt. Es hat zwei B-Abgänge mit Ventilen.',
          rest: [-0.385, 0.95, -0.030, 0, 0, 90], out: [-0.6, 1.45, -0.6, 0, 0, 0] },
        { name: 'Schlüssel für Unterflurhydrant', count: 1, model: 'underground-hydrant-key',
          info: 'Damit wird der Deckel abgehoben und das Ventil des Unterflurhydranten geöffnet.',
          rest: [-0.365, 0.86, -0.110, 180, 0, 90], out: [0.15, 1.3, -0.6, 0, 0, 0] },
        { name: 'Schlüssel für Überflurhydrant', count: 1, model: 'hydrant-key',
          info: 'Öffnet und schließt einen Überflurhydranten und die Deckkapseln an seinen Abgängen.',
          rest: [0.085, 0.9, -0.160, 0, 60, -90], out: [-0.1, 1.55, -0.6, 0, 0, -10] },
        { name: 'Kugelabsperrhahn B', count: 1, model: 'ball-valve',
          info: 'Absperrhahn mit einer B-Kupplung an jedem Ende. Er wird in eine Schlauchleitung eingesetzt. Mit dem Hebel lässt sich der Wasserfluss sperren und wieder öffnen.',
          rest: [-0.905, 0.76, -0.120, 0, 0, 90], out: [-1.0, 1.1, -0.6, 0, 20, 0] },
        { name: 'Kupplungsschlüssel', count: 1, model: 'coupling-wrench',
          info: 'Zum Festziehen und Lösen von Storz-Kupplungen.',
          rest: [-0.765, 0.86, -0.160, 0, 0, 62], out: [-0.8, 1.5, -0.6, 0, 0, 0] }
      ]
    },
    {
      id: 'LF-GR_3', name: 'Haspel Wasser rechts', detail: 'LF-Haspel-Wasser', onDoor: true, face: 'D', at: -0.3, opening: [2.4, 3.45, 0.05, 1.5], view: [2.915, 0.75, 1.3, 12, 0.25],
      items: [
        { name: 'Schlauchhaspel B Wasser', count: 1, model: 'hose-reel-water',
          info: 'Einpersonen-Haspel mit 5 B-Schläuchen von je 20 m und Handkurbel zum Aufrollen. Eine Person kann damit eine lange Leitung verlegen.',
          rest: [2.915, 0.0, 0.0, 0, 0, 0], out: [2.915, 0.0, -0.6, 0, 25, 0] }
      ]
    }
  ]
});
