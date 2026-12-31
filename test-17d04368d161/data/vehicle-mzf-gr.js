// Fahrzeugkunde: Heck (GR) des Mehrzweckfahrzeugs 11/1. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// Am Fahrzeug stehen keine Fachnummern, deshalb tragen die Fächer Namen (name). Seite A ist die offene Seite hinten, Boden bei v = 0.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'MZF-GR',
  title: 'GR Heck',
  vehicle: 'Mehrzweckfahrzeug',
  bay: true,
  yaw: 0.25,
  infosUnverified: true,
  size: { width: 1.6, height: 1.5, depth: 1.22 },
  body: 'bay-mzf-rear',
  rails: [],
  panels: [],
  bars: [],
  shelves: [],
  compartments: [
    {
      id: 'MZF-GR_1', name: 'Kiste oben links', face: 'A', opening: [0.18, 0.79, 1.17, 1.43], box: 0.8, view: [0.5, 1.3, 0.72, 17],
      items: [
        { name: 'Ersatzkleidung für Atemschutz', count: 10, model: 'spare-clothes',
          info: 'Zum Umziehen nach einem Einsatz unter Atemschutz: Jogginganzüge und ältere Einsatzkleidung in Beuteln, nach Größen beschriftet.',
          rest: [0.485, 1.29, 0.43, 0, 0, 0], out: [0.45, 1.5, -0.75, 38, 12, 0] }
      ]
    },
    {
      id: 'MZF-GR_2', name: 'Kiste oben rechts', face: 'A', opening: [0.81, 1.42, 1.17, 1.43], box: 0.8, view: [1.1, 1.3, 0.72, -17],
      items: [
        { name: 'Tragetasche mit 5 Fluchthauben', count: 1, model: 'escape-hood-bag',
          info: 'Eine Fluchthaube schützt eine Person ohne Atemschutzgerät eine begrenzte Zeit vor Brandrauch, während sie aus dem verrauchten Bereich geführt wird.',
          rest: [1.07, 1.3, 0.38, 0, 0, 0], out: [1.12, 1.48, -0.6, 25, -30, 0] }
      ]
    },
    {
      id: 'MZF-GR_3', name: 'Ablage links', face: 'A', opening: [-0.08, 0.14, 0.79, 1.1], view: [0.1, 1.0, 0.75, 22],
      items: [
        { name: 'Warndreieck', count: 2, model: 'warning-triangle-cases-2',
          info: 'Warnt den Verkehr vor einem stehenden Fahrzeug. Jedes steckt zusammengeklappt in seiner roten Hülle.',
          rest: [0, 0.862, 0.56, 0, 0, 0], out: [0.08, 1.14, -0.5, 0, 65, 0] },
        { name: 'Schlüssel für Überflurhydrant', count: 1, model: 'hydrant-key',
          info: 'Öffnet und schließt einen Überflurhydranten und die Deckkapseln an seinen Abgängen.',
          rest: [0.112, 0.835, 0.45, 0, -90, 0], out: [0.47, 0.6, -0.55, 0, 14, -10] }
      ]
    },
    {
      id: 'MZF-GR_4', name: 'Regal links', face: 'A', opening: [0.2, 0.74, 0.8, 1.13], strap: 'upright', view: [0.45, 0.98, 0.62, 17],
      items: [
        { name: 'Notfalltasche', count: 1, model: 'emergency-bag',
          info: 'Material zur medizinischen Erstversorgung. Die Tasche ist verplombt: Ist die Plombe offen, muss der Inhalt geprüft und ergänzt werden.',
          rest: [0.46, 0.915, 0.24, 0, 0, 0], out: [0.42, 1.0, -0.5, 6, 18, 0] }
      ]
    },
    {
      id: 'MZF-GR_5', name: 'Regal rechts', face: 'A', opening: [0.75, 1.42, 0.8, 1.13], view: [1.12, 1.0, 0.8, 17],
      items: [
        { name: 'Notfallrucksack mit CO-Warngerät', count: 1, model: 'emergency-backpack',
          info: 'Material zur medizinischen Erstversorgung, verplombt. Das CO-Warngerät am Griff warnt vor Kohlenmonoxid, bevor man zum Patienten geht.',
          rest: [0.91, 0.895, 0.27, 0, 0, 0], out: [0.64, 1.05, -0.5, 28, 14, 0] },
        { name: 'Defibrillator mit Ersatzakku', count: 1, model: 'defibrillator',
          info: 'Für eine Person mit Herz-Kreislauf-Stillstand. Das Gerät prüft den Herzrhythmus, gibt Anweisungen und bei Bedarf einen Schock ab. Akku, Elektroden und Elektroden für Kinder sind dabei. Der Ersatzakku steckt in der länglichen schwarzen Tasche, die hinten fest am Trageriemen hängt.',
          rest: [1.27, 0.937, 0.27, 0, 0, 0], out: [1.13, 1.06, -0.5, 0, 14, 0],
          parts: [
            { name: 'Elektroden', model: 'electrodes-adult' },
            { name: 'Elektroden für Kinder', model: 'electrodes-child' },
            { name: 'Akku', count: 2, model: 'defibrillator-batteries-2' }
          ] }
      ]
    },
    {
      id: 'MZF-GR_6', name: 'Kiste hinter der Notfalltasche', face: 'A', at: 0.7, opening: [0.2, 0.78, 0.785, 1.14], box: 0.4, pull: 0.06, view: [0.45, 1.05, 0.85, 17],
      items: [
        { name: 'Absperrband rot-weiß', count: 4, model: 'barrier-tape-red-white',
          info: 'Kennzeichnet den Gefahrenbereich, damit ihn niemand unbeabsichtigt betritt. Zwei der Rollen stecken auf einem blauen Abroller.',
          rest: [0.38, 0.89, 0.92, 0, 0, 0], out: [0.26, 1.14, -0.45, 50, 10, 0] },
        { name: 'Absperrband gelb-schwarz', count: 2, model: 'barrier-tapes-2',
          info: 'Kennzeichnet den Gefahrenbereich, damit ihn niemand unbeabsichtigt betritt.',
          rest: [0.65, 0.86, 0.9, 0, 90, 0], out: [0.72, 1.14, -0.45, 35, 10, 0] }
      ]
    },
    {
      id: 'MZF-GR_7', name: 'Kiste hinter dem Notfallrucksack', face: 'A', at: 0.7, opening: [0.82, 1.4, 0.785, 1.14], box: 0.4, pull: 0.06, view: [1.1, 1.05, 0.85, 12],
      items: [
        { name: 'Wolldecke', count: 3, model: 'wool-blankets-3',
          info: 'Hält verletzte oder unterkühlte Personen warm.',
          rest: [1.11, 0.92, 0.92, 0, 0, 0], out: [1.08, 1.14, -0.5, 22, 14, 0] }
      ]
    },
    {
      id: 'MZF-GR_8', name: 'Ablage rechts', face: 'A', opening: [1.46, 1.68, 0.79, 1.4], view: [1.5, 1.05, 0.85, -18],
      items: [
        { name: 'Halligan-Tool', count: 1, model: 'halligan',
          info: 'Brechwerkzeug mit Klaue, Dorn und Querhaupt, zum Beispiel zum Öffnen von Türen.',
          rest: [1.575, 0.83, 0.5, 90, 180, 0], out: [1.12, 1.0, -0.5, 0, 0, 25] },
        { name: 'Teleskopleiter', count: 1, model: 'telescopic-ladder',
          info: 'Leiter, die sich Sprosse für Sprosse ausziehen lässt. Vor dem Besteigen prüfen, ob alle Sprossen eingerastet sind.',
          rest: [1.5, 1.155, 0.93, 0, -90, 0], out: [1.52, 1.1, -0.45, 0, -20, 0] }
      ]
    },
    {
      id: 'MZF-GR_9', name: 'Unten links', face: 'A', opening: [-0.04, 0.27, 0.05, 0.7], view: [0.2, 0.5, 0.85, 20],
      items: [
        { name: 'Verkehrsleitkegel', count: 6, model: 'traffic-cones-6',
          info: 'Sichern die Einsatzstelle im Straßenverkehr und leiten den Verkehr vorbei.',
          rest: [0.11, 0.47, 0.72, 70, 0, 0], out: [0.03, 0.45, -0.5, 0, 15, 0] },
        { name: 'Warnblitzleuchte LED „Feuerwehr“', count: 2, model: 'warning-lights-2',
          info: 'Gelbe Blitzleuchte zum Absichern der Einsatzstelle im Verkehr. Im Fahrzeug steckt sie in ihrer Ladehalterung.',
          rest: [0.11, 0.16, 0.42, 0, 0, 0], out: [0.42, 0.68, -0.5, -90, 0, 50] },
        { name: 'Einmalschutzhandschuhe', count: 1, model: 'glove-carton',
          info: 'Dünne Schutzhandschuhe für die Versorgung von Verletzten. Nach einmaligem Gebrauch wegwerfen.',
          rest: [0.1, 0.066, 0.2, 0, 0, 0], out: [0.44, 0.3, -0.5, 35, 30, 0] }
      ]
    },
    // Herausnehmbare Wanne, in echt leer
    { id: 'MZF-GR_10', name: 'Wanne', face: 'A', opening: [0.295, 0.865, 0.04, 0.31], box: 1.08, carrier: 'tray-mzf', pull: 0.45, view: [0.58, 0.5, 0.85, 17], items: [] },
    {
      id: 'MZF-GR_11', name: 'Auszug', face: 'A', opening: [0.9, 1.36, 0.025, 0.72], box: 1.1, carrier: 'slide-mzf', pull: 0.55, view: [1.08, 0.62, 1.15, -24, 0.24],
      items: [
        { name: 'Atemschutzgerät', count: 2, model: 'breathing-apparatus-2',
          info: 'Versorgt eine Person mit Atemluft aus der Flasche, unabhängig von der Luft in der Umgebung. Im Fahrzeug steht es mit Gurten gesichert auf dem Auszug.',
          rest: [1.03, 0.4, 0.4, 0, -90, 0], out: [0.36, 0.62, -0.45, 0, -20, 0] },
        { name: 'Atemschutzmaske', count: 2, model: 'masks-2',
          info: 'Wird an das Atemschutzgerät angeschlossen. Die Maske muss dicht am Gesicht sitzen, vor dem Einsatz die Dichtheit prüfen.',
          rest: [1.13, 0.58, 0.936, 0, 0, 0], out: [1.05, 1.12, -0.5, 10, -15, 0] },
        { name: 'Feuerwehrleine', count: 3, model: 'rescue-ropes-3',
          info: '30 m lange Leine im Beutel, zum Beispiel zum Sichern und Retten von Personen und zum Hochziehen von Geräten.',
          rest: [1.13, 0.2, 0.936, 0, 90, 0], out: [0.4, 0.05, -0.65, 15, 35, 0] },
        { name: 'Feuerlöscher ABC Pulver 6 kg', count: 1, model: 'extinguisher-powder',
          info: 'Für brennbare feste Stoffe, Flüssigkeiten und Gase (Brandklassen A, B und C). Das Pulver verschmutzt die Umgebung stark.',
          rest: [1.285, 0.245, 0.196, 0, 0, 0], out: [1.6, 0.4, -0.5, 0, -15, 0] },
        { name: 'Feuerlöscher CO₂ 2 kg', count: 1, model: 'extinguisher-co2-small',
          info: 'Für brennbare Flüssigkeiten (Brandklasse B). Kohlendioxid löscht ohne Rückstände. In engen Räumen besteht Erstickungsgefahr.',
          rest: [1.285, 0.31, 0.476, 0, 90, 0], out: [1.62, 0.95, -0.5, 0, 0, 0] }
      ]
    },
    {
      id: 'MZF-GR_12', name: 'Unten rechts', face: 'A', opening: [1.38, 1.66, 0.1, 0.7], view: [1.5, 0.5, 0.78, -20],
      items: [
        { name: 'Handlampe', count: 2, model: 'hand-lamps-2',
          info: 'Akku-Handlampe. Sie steckt im Fahrzeug in ihrer Ladehalterung.',
          rest: [1.48, 0.285, 0.28, 0, 90, 0], out: [1.08, 0.55, -0.5, 0, 0, 0] },
        { name: 'Anhaltestab „Feuerwehr“', count: 2, model: 'stop-paddles-2',
          info: 'Beleuchtete Kelle, um im Einsatz Fahrzeuge anzuhalten.',
          rest: [1.6, 0.53, 0.35, 0, -90, 0], out: [1.5, 0.8, -0.5, 0, -15, 0] },
        { name: 'Anhängerkupplung abnehmbar', count: 1, model: 'tow-ball',
          info: 'Kugelhals, der zum Ziehen eines Anhängers am Heck eingesteckt und verriegelt wird. Vor der Fahrt prüfen, ob er fest eingerastet ist.',
          rest: [1.49, 0.2, 0.63, 0, 0, 35], out: [1.5, 0.3, -0.5, 0, -20, 0] }
      ]
    }
  ]
});
