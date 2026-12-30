// Fahrzeugkunde: Kabine des Löschfahrzeugs 41/1. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// Fahrerhaus und Mannschaftskabine sind ein Raum ohne Trennwand: Fächer 1 bis 6 vorn, 7 bis 13 hinten.
// Der Raum hat eine eigene Ansicht ohne Dach und Türen. Seite C ist vorn, D hinten; Boden bei v = 0.
// Seite C: u = z + 1,14 und d = x + 1,5; Seite D: u = 1,14 - z und d = 1,5 - x (z zur Fahrerseite, x nach hinten).
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'LF-Kabine',
  title: 'Kabine',
  vehicle: 'Löschfahrzeug',
  bay: true,
  yaw: -0.35,
  pitch: 0.95,
  radius: 0.86,
  infosUnverified: true,
  size: { width: 3.0, height: 1.55, depth: 2.28 },
  body: 'bay-lf-cab',
  rails: [],
  panels: [],
  bars: [],
  shelves: [],
  compartments: [
    {
      id: 'LF-Kabine_1', name: 'Lochwand hinter den Sitzen', face: 'C', at: 1.3, opening: [0.68, 1.64, 0.74, 1.16], view: [1.14, 0.96, 0.72, -4, 0.12], cut: 0.52,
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
      id: 'LF-Kabine_2', name: 'Alukiste zwischen den Sitzen', face: 'C', at: 0.66, opening: [0.76, 1.2, 0.28, 0.5], view: [0.98, 0.62, 0.62, 10, 0.28], cut: 0.5,
      items: [
        { name: 'Funktionswesten', count: 7, model: 'function-vests-7',
          info: 'Kennzeichnen die Führungskräfte: Gruppenführer blau, Zugführer rot, Einsatzleiter gelb, Atemschutzüberwachung und drei Abschnittsleiter weiß.',
          rest: [0.98, 0.38, 0.9, 0, 0, 0], out: [0.98, 0.78, 0.92, 28, 0, 0] }
      ]
    },
    {
      id: 'LF-Kabine_3', name: 'Boden hinter den Sitzen', face: 'C', at: 1.08, opening: [1.24, 1.46, 0, 0.2], view: [1.34, 0.24, 0.42, 6, 0.35], cut: 0.97,
      items: [
        { name: 'Mehrgasmessgerät', count: 1, model: 'gas-detector-station',
          info: 'Misst mehrere Gase in der Luft und warnt bei gefährlichen Werten. Das Gerät steckt in seiner Ladestation.',
          rest: [1.35, 0.012, 1.17, 0, 0, 0], out: [1.33, 0.17, 1.12, 20, -12, 0] }
      ]
    },
    {
      id: 'LF-Kabine_4', name: 'Beifahrersitz', face: 'C', at: 0.86, opening: [0.2, 0.72, 0.5, 1.14], view: [0.5, 0.85, 0.72, 8, 0.15], cut: 0.5,
      items: [
        { name: 'Atemschutzgerät', count: 1, model: 'breathing-apparatus',
          info: 'Versorgt eine Person mit Atemluft aus der Flasche, unabhängig von der Luft in der Umgebung. Es steckt in der Lehne und kann schon während der Fahrt angelegt werden.',
          rest: [0.46, 0.81, 1.08, 0, 0, 0], out: [0.62, 0.92, 0.72, 0, 18, 0] }
      ]
    },
    {
      id: 'LF-Kabine_5', name: 'Umhängemappe hinter der Alukiste', face: 'C', at: 1.16, opening: [0.79, 1.17, 0.02, 0.36], view: [0.98, 0.4, 0.66, 0, 0.08], cut: 1.14,
      items: [
        { name: 'Tafel für Atemschutzüberwachung', count: 1, model: 'scba-control-board',
          info: 'Darauf hält die Atemschutzüberwachung Namen, Zeiten und Flaschendruck der Trupps fest. Sie steckt in der schwarzen Umhängemappe zwischen Fahrer und Beifahrer.',
          rest: [0.98, 0.185, 1.202, -6, 0, 0], out: [0.98, 0.54, 1.24, 0, 0, 0] }
      ]
    },
    {
      id: 'LF-Kabine_6', name: 'Ablagefach über dem Beifahrersitz', face: 'D', at: 2.48, opening: [1.54, 2.09, 1.38, 1.53], view: [1.82, 1.42, 0.6, 0, -0.05], cut: 2.2,
      items: [
        { name: 'Ersatzglas für Brandmelder', count: 1, model: 'alarm-spare-glass',
          info: 'Ersetzt die eingeschlagene Scheibe eines Druckknopfmelders.',
          rest: [1.82, 1.45, 2.56, -10, 0, 0], out: [1.82, 1.33, 2.3, 0, 0, 0] }
      ]
    },
    {
      id: 'LF-Kabine_7', name: 'Vordere Sitzbank, Lehnen', face: 'D', at: 1.3, opening: [0.4, 1.88, 0.5, 1.12], view: [1.14, 0.85, 0.95, 0, 0.12], cut: 0.62,
      items: [
        { name: 'Atemschutzgerät', count: 3, model: 'breathing-apparatus-seats-3',
          info: 'Versorgt eine Person mit Atemluft aus der Flasche, unabhängig von der Luft in der Umgebung. Es steckt in der Lehne und kann schon während der Fahrt angelegt werden.',
          rest: [1.14, 0.81, 1.36, 0, 0, 0], out: [1.14, 0.86, 0.75, 0, 0, 0] }
      ]
    },
    {
      id: 'LF-Kabine_8', name: 'Unter der vorderen Sitzbank', face: 'D', at: 0.98, opening: [0.4, 1.88, 0.05, 0.19], view: [1.14, 0.3, 0.9, 0, 0.3], cut: 0.46,
      items: [
        { name: 'Feuerwehrleine', count: 7, model: 'rescue-ropes-7',
          info: '30 m lange Leine im Beutel, zum Beispiel zum Sichern und Retten von Personen und zum Hochziehen von Geräten. In jeder der drei roten Taschen stecken zusätzlich eine Fluchthaube, eine Bandschlinge, eine Rettungsschere und zwei Holzkeile.',
          rest: [1.14, 0.09, 1.22, 0, 0, 0], out: [1.14, 0.32, 0.72, 20, 0, 0],
          parts: [
            { name: 'Fluchthaube', count: 3, model: 'escape-hood-pouch' },
            { name: 'Bandschlinge', count: 3, model: 'tape-sling' },
            { name: 'Rettungsschere', count: 3, model: 'rescue-scissors' },
            { name: 'Holzkeil', count: 6, model: 'wood-wedges-2' }
          ] }
      ]
    },
    {
      id: 'LF-Kabine_9', name: 'In der vorderen Sitzbank', face: 'D', at: 0.98, opening: [0.38, 1.9, 0.21, 0.42], flap: { model: 'lid-lf-bench-1', at: [0.42, 1.33], turn: -78 }, view: [1.14, 0.7, 1.0, 0, 0.3], cut: 0.6,
      items: [
        { name: 'Faltsignal „Feuerwehr“', count: 4, model: 'folded-signs-4',
          info: 'Zusammenklappbares Warnzeichen. Es wird aufgestellt und warnt den Verkehr vor der Einsatzstelle.',
          rest: [1.14, 0.255, 1.16, 0, 0, 0], out: [1.14, 1.12, 1.00, 40, 0, 0],
          parts: [{ name: 'Faltsignal aufgestellt', model: 'folding-sign-open' }] },
        { name: 'Arbeitshandschuhe', count: 4, model: 'work-gloves-4',
          info: 'Vier Paar Handschuhe aus Leder. Sie schützen die Hände bei Arbeiten ohne Brandeinwirkung.',
          rest: [1.05, 0.31, 1.16, 0, 90, 0], out: [1.14, 0.84, 0.95, 40, 60, 0] },
        { name: 'Bolzenschneider klein', count: 1, model: 'bolt-cutter-small',
          info: 'Schneidet Schlösser, Ketten und Drähte.',
          rest: [0.66, 0.24, 1.03, -90, 0, 0], out: [0.55, 0.62, 0.80, 0, 0, 12] },
        { name: 'Bolzenschneider groß', count: 1, model: 'bolt-cutter-tubes',
          info: 'Schneidet Schlösser, Ketten und Stäbe aus Metall.',
          rest: [0.9, 0.385, 1.06, -90, 0, 0], out: [0.62, 0.42, 0.72, 0, 0, 8] },
        { name: 'Brecheisen klein', count: 1, model: 'crowbar-small',
          info: 'Hebelwerkzeug zum Aufhebeln und Auseinanderdrücken.',
          rest: [0.7, 0.4, 1.26, -90, 0, 0], out: [0.5, 0.82, 0.90, 0, 0, 10] },
        { name: 'Bügelsäge', count: 1, model: 'bow-saw-steel',
          info: 'Handsäge für Äste und Holz.',
          rest: [1.5, 0.4, 1.2, -90, 0, 0], out: [1.72, 0.84, 0.90, 0, 0, -6] },
        { name: 'Warnweste', count: 9, model: 'safety-vests-bag-9',
          info: 'Macht Personen im Straßenverkehr besser sichtbar. Die Westen liegen zusammen in einer Folie.',
          rest: [1.68, 0.35, 1.2, 0, 0, 0], out: [1.72, 1.12, 0.95, 35, 0, 0] },
        { name: 'Warndreieck', count: 1, model: 'warning-triangle-case',
          info: 'Sichert ein liegen gebliebenes Fahrzeug oder eine Unfallstelle nach hinten ab.',
          rest: [1.4, 0.24, 1.03, 0, 0, 0], out: [1.45, 0.42, 0.70, 0, 0, 0] },
        { name: 'LED-Warnblinkleuchte orange', count: 2, model: 'flashers-orange-2',
          info: 'Zum Absichern der Einsatzstelle oder eines liegen gebliebenen Fahrzeugs.',
          rest: [1.36, 0.33, 1.1, -90, 0, 0], out: [1.12, 0.52, 0.72, 0, 0, 0] },
        { name: 'Panzertape', count: 1, model: 'duct-tape',
          info: 'Reißfestes Gewebeklebeband zum Fixieren und für behelfsmäßige Reparaturen.',
          rest: [1.64, 0.25, 1.04, -90, 0, 0], out: [1.72, 0.58, 0.78, 20, -20, 0] },
        { name: 'Absperrband', count: 2, model: 'barrier-tapes-flat-2',
          info: 'Sperrt Bereiche an der Einsatzstelle gut sichtbar ab.',
          rest: [1.79, 0.25, 1.04, 0, 0, 0], out: [1.95, 0.44, 0.72, 45, 0, 0] }
      ]
    },
    {
      id: 'LF-Kabine_10', name: 'Hintere Sitzbank', face: 'C', at: 2.6, opening: [0.06, 2.22, 0.03, 0.43], flap: { model: 'lid-lf-bench-2', at: [0.43, 2.96], turn: -78 }, view: [1.14, 0.62, 1.1, 0, 0.3], cut: 2.22,
      items: [
        { name: 'Kfz-Verbandskasten', count: 1, model: 'car-first-aid',
          info: 'Verbandmaterial für die Erste Hilfe, wie es jedes Fahrzeug mitführen muss.',
          rest: [0.21, 0.12, 2.68, -20, 0, 0], out: [0.32, 0.36, 2.38, 0, 0, 0] },
        { name: 'FFP2-Masken', count: 1, model: 'ffp2-carton',
          info: 'Karton mit Schutzmasken. Sie schützen vor Staub und Krankheitserregern in der Luft.',
          rest: [0.21, 0.1, 2.85, 0, 0, 0], out: [0.28, 0.66, 2.44, 15, 10, 0] },
        { name: 'Defibrillator mit Ersatzakku', count: 1, model: 'defibrillator',
          info: 'Für eine Person mit Herz-Kreislauf-Stillstand. Das Gerät prüft den Herzrhythmus, gibt Anweisungen und bei Bedarf einen Schock ab. Zwei Akkus, Elektroden und Elektroden für Kinder sind dabei.',
          rest: [0.21, 0.28, 2.76, -80, 0, 0], out: [0.34, 1.06, 2.53, 0, 10, 0],
          parts: [
            { name: 'Elektroden', model: 'electrodes-adult' },
            { name: 'Elektroden für Kinder', model: 'electrodes-child' },
            { name: 'Akku', count: 2, model: 'defibrillator-batteries-2' }
          ] },
        { name: 'Bordwerkzeug', count: 1, model: 'onboard-tools',
          info: 'Werkzeug des Fahrzeugs in einer schwarzen Tasche.',
          rest: [0.5, 0.36, 2.9, 0, 0, 0], out: [0.82, 0.96, 2.53, 10, 0, 0] },
        { name: 'Wolldecke', count: 1, model: 'wool-blanket',
          info: 'Zum Wärmeerhalt für verletzte oder betroffene Personen.',
          rest: [0.63, 0.08, 2.78, 0, 0, 0], out: [0.8, 0.34, 2.38, 30, 0, 0] },
        { name: 'Notfallrucksack mit CO-Warngerät', count: 1, model: 'emergency-backpack',
          info: 'Material zur medizinischen Erstversorgung, verplombt. Das CO-Warngerät am Griff warnt vor Kohlenmonoxid, bevor man zum Patienten geht.',
          rest: [0.74, 0.25, 2.78, 0, 90, 0], out: [1.24, 0.66, 2.43, 10, 0, 0] },
        { name: 'Notfalltasche', count: 1, model: 'emergency-bag',
          info: 'Material zur medizinischen Erstversorgung. Die Tasche ist verplombt: Ist die Plombe offen, muss der Inhalt geprüft und ergänzt werden.',
          rest: [1.36, 0.2, 2.78, 0, 0, 0], out: [1.36, 0.28, 2.38, 10, 0, 0] },
        { name: 'Schutzanzug Form 2', count: 6, model: 'overalls-6',
          info: 'Leichter Overall gegen Spritzer von Chemikalien, für Arbeiten ohne direkten Kontakt mit dem Stoff.',
          rest: [1.95, 0.2, 2.78, 0, 0, 0], out: [1.9, 0.62, 2.43, 30, 0, 0] },
        { name: 'Chemikalien-Klebeband für CSA', count: 1, model: 'chemical-tape-1',
          info: 'Dichtet beim Schutzanzug Form 2 die Übergänge ab, zum Beispiel zwischen Ärmel und Handschuh.',
          rest: [1.72, 0.1, 2.9, 0, 0, 0], out: [1.9, 0.98, 2.53, 10, -20, 0] }
      ]
    },
    {
      id: 'LF-Kabine_11', name: 'Neben der Fahrertür hinten', face: 'D', at: 1.12, opening: [0.02, 0.36, 0.42, 0.76], view: [0.26, 0.66, 0.5, -18, 0.2], cut: 0.62,
      items: [
        { name: 'Handfunkgerät digital', count: 3, model: 'hand-radios-black-3',
          info: 'Digitalfunkgerät mit Sprechgarnitur für die Verständigung an der Einsatzstelle. Die drei schwarzen Geräte sind für die Trupps.',
          rest: [0.185, 0.56, 1.255, 0, 0, 0], out: [0.3, 0.7, 0.85, 0, -10, 0] }
      ]
    },
    {
      id: 'LF-Kabine_12', name: 'Neben der Beifahrertür hinten', face: 'D', at: 1.05, opening: [1.9, 2.26, 0.42, 0.76], view: [2.04, 0.62, 0.5, 18, 0.25], cut: 0.62,
      items: [
        { name: 'Wärmebildkamera', count: 1, model: 'thermal-camera',
          info: 'Zeigt Temperaturunterschiede als Bild, auch bei dichtem Rauch. Damit findet man Personen und Glutnester.',
          rest: [1.995, 0.422, 1.3, 0, 0, 0], out: [1.68, 0.5, 0.88, 0, 10, 0] },
        { name: 'Handlampe', count: 3, model: 'hand-lamps-charger-3',
          info: 'Tragbare Lampe für den Trupp. Sie steckt in der Ladestation und ist dadurch immer geladen.',
          rest: [2.17, 0.422, 1.23, 0, 0, 0], out: [1.98, 0.5, 0.8, 0, -50, 0] }
      ]
    },
    {
      id: 'LF-Kabine_13', name: 'Netze an der Decke', face: 'D', at: 1.25, opening: [0.45, 1.83, 1.38, 1.55], view: [1.14, 1.28, 0.95, 0, 0.05], cut: 0.62,
      items: [
        { name: 'Atemschutzmasken in Folie', count: 1, model: 'masks-net-3',
          info: 'Saubere Masken zum Wechseln, einzeln in Folie verpackt.',
          rest: [1.14, 1.46, 1.38, 0, 0, 0], out: [1.14, 1.26, 0.85, 0, 0, 0] }
      ]
    }
  ]
});
