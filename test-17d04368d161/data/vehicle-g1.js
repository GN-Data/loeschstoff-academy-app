// Fahrzeugkunde: Gerätefach G1 des Gerätewagens 59/1 auf der Fahrerseite. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// Am Fahrzeug stehen keine Fachnummern, deshalb tragen die Fächer Namen (name). Seite A ist die offene Seite.
// Die Schwenkwand ist aufgeschwenkt gezeichnet: Sie steht vor dem Fach (d kleiner als 0), Werkzeuge an Seite D, Ablagen an Seite C.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'G1',
  title: 'G1 Fahrerseite',
  vehicle: 'Gerätewagen',
  bay: true,
  yaw: -0.5,
  infosUnverified: true,
  size: { width: 1.3, height: 2.15, depth: 1.2 },
  body: 'bay-g1',
  swing: { x: 0.6, z: 0.55, body: 'bay-g1-swing' },
  rails: [],
  panels: [['B', 0, 1.3, 0.51, 2.15, 0.006], ['C', 0, 1.2, 0.51, 2.15, 0.006], ['C', 0.44, 1.2, 0, 0.51, 0.006],
    ['D', 0, 1.2, 0.51, 2.15, 0.006], ['D', 0, 0.76, 0, 0.51, 0.006]],
  bars: [],
  shelves: [[-0.65, 0.65, 2.15, -0.6, 0.6]],
  compartments: [
    {
      id: 'G1_1', name: 'Schwenkwand Werkzeuge', face: 'D', swing: true, opening: [-0.87, 0.05, 0.7, 1.62], view: [-0.41, 1.15, 0.8, -18],
      items: [
        { name: 'Halligan-Tool mit Holzspalthammer', count: 1, model: 'halligan-maul',
          info: 'Zwei Werkzeuge, mit Klett und Tragehalterung verbunden, damit immer beide mitgenommen werden. Das Halligan-Tool hat Klaue, Schneide und Dorn und öffnet Türen und Fenster. Mit dem Spalthammer wird es eingeschlagen.',
          rest: [-0.755, 1.16, 0.1, 0, 0, 0], out: [-0.76, 1.18, -0.35, 0, 0, 0] },
        { name: 'Rettungszylinder lang', count: 1, model: 'rescue-ram-long',
          info: 'Schwarz. Drückt Fahrzeugteile auseinander. Eingefahren ist er 62,5 cm lang, ausgefahren 1,50 m. Gehört zum hydraulischen Rettungssatz unten im Fach.',
          rest: [-0.57, 1.07, 0.1, 0, 0, 0], out: [-0.42, 1.34, -0.35, 0, 0, 0] },
        { name: 'Rettungszylinder kurz', count: 1, model: 'rescue-ram-short',
          info: 'Silbern. Drückt Fahrzeugteile auseinander, wenn weniger Platz ist. Eingefahren ist er 48 cm lang, ausgefahren 1,05 m. Gehört zum hydraulischen Rettungssatz unten im Fach.',
          rest: [-0.3, 1.12, 0.1, 0, 0, 0], out: [-0.16, 1.1, -0.35, 0, 0, 0] },
        { name: 'Axt', count: 1, model: 'axe-long',
          info: 'Zum Fällen, Entasten und Spalten von Holz.',
          rest: [-0.09, 1.13, 0.1, 0, 0, 0], out: [0.1, 1.3, -0.35, 0, 0, 0] }
      ]
    },
    {
      id: 'G1_2', name: 'Schwenkwand Stirnseite', face: 'A', at: -0.87, swing: true, opening: [0.74, 1.24, 0.7, 1.5], view: [0.95, 1.12, 0.72, -25],
      items: [
        { name: 'Tasche Handwerkzeug', count: 1, model: 'tool-bag',
          info: 'Werkzeugtasche mit Handwerkzeug für kleinere technische Hilfeleistungen.',
          rest: [0.93, 0.98, -0.945, 0, 0, 0], out: [0.76, 1.08, -1.4, 0, 0, 0] },
        { name: 'Bereitstellungsplane THL', count: 1, model: 'staging-sheet',
          info: 'Wird am Boden ausgelegt. Darauf liegen die Geräte für die technische Hilfeleistung geordnet bereit.',
          rest: [1.16, 1.1, -0.93, 0, 0, 0], out: [1.2, 1.1, -1.4, 0, 20, 0] }
      ]
    },
    {
      id: 'G1_3', name: 'Schwenkwand hinten oben', face: 'C', at: 0.74, swing: true, opening: [1.2, 2.02, 1.34, 1.6], view: [1.61, 1.5, 0.72, 20],
      items: [
        { name: 'Bolzenschneider groß', count: 1, model: 'bolt-cutter',
          info: 'Zum Durchtrennen von Ketten, Bügelschlössern und Stäben.',
          rest: [1.6, 1.42, 1.09, 0, 0, 15], out: [1.6, 1.72, 0.5, 0, 0, 8] }
      ]
    },
    {
      id: 'G1_4', name: 'Schwenkwand hinten Mitte', face: 'C', at: 0.74, box: 0.34, swing: true, opening: [1.2, 2.02, 1.12, 1.3], view: [1.61, 1.35, 0.72, 20],
      items: [
        { name: 'Rundschlinge', count: 10, model: 'round-slings',
          info: 'Zum Anheben und Ziehen von Lasten. Die Farbe zeigt die Tragfähigkeit: vier gelbe mit 3 t, drei grüne mit 2 t, zwei braune mit 6 t und eine graue mit 4 t. Die Länge steht auf dem Etikett.',
          rest: [1.6, 1.21, 0.936, 0, 0, 0], out: [1.45, 1.42, 0.4, 25, 0, 0] },
        { name: 'Schäkel', count: 8, model: 'shackles',
          info: 'Verbindet Seile, Ketten und Rundschlingen. Die Tragfähigkeit steht auf dem Bügel.',
          rest: [1.6, 1.222, 0.8, 0, 0, 0], out: [1.72, 1.2, 0.35, 0, 0, 0] }
      ]
    },
    {
      id: 'G1_5', name: 'Schwenkwand hinten unten', face: 'C', at: 0.74, box: 0.34, swing: true, opening: [1.2, 2.02, 0.74, 1.02], view: [1.61, 0.98, 0.76, 20],
      items: [
        { name: 'Kettensäge', count: 1, model: 'chainsaw',
          info: 'Motorsäge mit Benzinmotor zum Sägen von Holz. Nur mit Schnittschutzkleidung und Helm benutzen. Dabei sind Werkzeug, eine Ersatzkette, zwei Alukeile und ein Ausgießer.',
          rest: [1.656, 0.872, 0.975, 0, 0, 0], out: [1.42, 1.28, 0.35, 0, 0, 0],
          parts: [
            { name: 'Werkzeug', model: 'saw-tool-pouch' },
            { name: 'Ersatzkette', model: 'chain-box' },
            { name: 'Alukeil', count: 2, model: 'felling-wedges-alu-2' },
            { name: 'Ausgießer', model: 'combi-spout' }
          ] },
        { name: 'Kombikanister Kettensäge', count: 1, model: 'combi-can',
          info: 'Zwei Kammern in einem Kanister: Kraftstoff und Öl für die Sägekette.',
          rest: [1.366, 0.88, 0.857, 0, 0, 0], out: [1.98, 0.95, 0.35, 0, 0, 0] },
        { name: 'Schnittschutzhose grün', count: 1, model: 'saw-trousers',
          info: 'Schützt die Beine bei Arbeiten mit der Kettensäge.',
          rest: [1.66, 0.81, 0.906, 0, 0, 0], out: [1.62, 1.0, 0.3, 25, 0, 0] },
        { name: 'Helmset für die Kettensäge', count: 1, model: 'forestry-helmet',
          info: 'Helm mit Gittervisier und Gehörschutz für Arbeiten mit der Kettensäge.',
          rest: [1.86, 1, 0.941, 0, 0, 0], out: [1.26, 0.86, 0.3, 0, 0, 0] }
      ]
    },
    {
      id: 'G1_6', name: 'Wand links oben', face: 'A', opening: [0.02, 0.16, 1.2, 1.75], view: [0.25, 1.45, 0.72, -10],
      items: [
        { name: 'Bügelsäge', count: 1, model: 'bow-saw',
          info: 'Handsäge für Äste und Holz.',
          rest: [0.05, 1.6, 0.35, 0, 90, 0], out: [0.25, 1.68, -0.45, 0, 0, 0] }
      ]
    },
    {
      id: 'G1_7', name: 'Wand links unten', face: 'A', opening: [0.02, 0.16, 0.64, 1.15], view: [0.25, 1.0, 0.72, -10],
      items: [
        { name: 'Abschleppseil', count: 1, model: 'tow-cable',
          info: 'Stahlseil zum Abschleppen von Fahrzeugen.',
          rest: [0.1, 0.83, 0.33, 0, 90, 0], out: [0.2, 1.05, -0.45, 0, 0, 0] }
      ]
    },
    {
      id: 'G1_8', name: 'Regal oben', face: 'A', opening: [0.06, 1.05, 1.4, 1.66], view: [0.5, 1.5, 0.82, -20],
      items: [
        { name: 'Umlenkrolle – Greifzug', count: 1, model: 'pulley-block',
          info: 'Gehört zum Greifzug. Sie lenkt das Zugseil um oder verringert die nötige Zugkraft.',
          rest: [0.17, 1.47, 0.85, -90, 0, 0], out: [0.0, 1.45, -0.3, 0, 0, 0] },
        { name: 'Kantenreiter – Greifzug', count: 1, model: 'edge-rider',
          info: 'Gehört zum Greifzug. Er schützt das Seil an Kanten.',
          rest: [0.2, 1.46, 1.07, 0, 0, 0], out: [0.02, 1.78, -0.3, 15, -20, 0] },
        { name: 'Schwelleraufsatz', count: 1, model: 'sill-adapter',
          info: 'Auflage für den Rettungszylinder am Schweller. Sie verteilt den Druck, damit der Zylinder nicht durchbricht.',
          rest: [0.45, 1.475, 0.86, -90, 0, -90], out: [0.4, 1.68, -0.35, 12, -20, 0] },
        { name: 'Kiste Transportsicherung', count: 1, model: 'strap-crate',
          info: 'Enthält Spanngurte, Halter für Transportschienen und Zurrpunkte. Damit wird Ladung gesichert.',
          rest: [0.84, 1.39, 0.88, 0, 0, 0], out: [0.78, 1.45, -0.05, 15, 0, 0] }
      ]
    },
    {
      id: 'G1_9', name: 'Regal Mitte', face: 'A', opening: [0.06, 1.24, 1.03, 1.38], view: [0.55, 1.25, 0.86, -20],
      items: [
        { name: 'Hebekissen-Set', count: 1, model: 'lifting-bag-kit',
          info: 'Hebt schwere Lasten mit Druckluft an. In der Rolltasche liegen zwei Hebekissen mit 14 t und eins mit 5,7 t, Druckminderer, Doppel-Steuerorgan (12,4 bar), ein schwarzer Verbindungsschlauch vom Druckminderer zum Steuerorgan und zwei Füllschläuche in Gelb und Rot.',
          rest: [0.19, 1.2, 0.93, 0, -90, 0], out: [0.1, 1.08, -0.4, 0, -55, 0],
          parts: [
            { name: 'Hebekissen 14 t', count: 2, model: 'lifting-bags-large-2' },
            { name: 'Hebekissen 5,7 t', model: 'lifting-bag-small' },
            { name: 'Steuerorgan', model: 'lifting-bag-controller' },
            { name: 'Druckminderer', model: 'pressure-regulator' },
            { name: 'Verbindungsschlauch schwarz', model: 'air-hose-black' },
            { name: 'Füllschlauch gelb', model: 'air-hose-yellow' },
            { name: 'Füllschlauch rot', model: 'air-hose-red' }
          ] },
        { name: 'Greifzug mit Zubehör', count: 1, model: 'winch-case',
          info: 'Seilzug von Hand, 1.600 daN Zugkraft. In der Kiste liegen auch Hammer, Öl, ein Stahlseil auf der Spindel, zwei Stahlseile mit Augen und die Hebelstange. Umlenkrolle und Kantenreiter liegen im Regal darüber.',
          rest: [0.47, 1.19, 0.83, 0, 0, 0], out: [0.36, 1.38, -0.35, 0, 0, 0],
          parts: [
            { name: 'Greifzug', model: 'cable-puller' },
            { name: 'Hebelstange', model: 'winch-lever' },
            { name: 'Stahlseil auf Spindel', model: 'winch-cable' },
            { name: 'Stahlseil mit Augen', count: 2, model: 'wire-ropes-eyes-2' },
            { name: 'Werkzeugkiste mit Hammer und Öl', model: 'winch-toolbox' }
          ] },
        { name: 'THL-Kiste', count: 1, model: 'thl-box',
          info: 'Werkzeug für die Technische Hilfeleistung. Inhalt: Schutzdeckenset zum Abdecken scharfer Kanten, Glas- und Rettungssäge, drei Hebeleisen, Türverkleidungs-Lösehebel, Seitenschneider, Stufenbohrer, Seilzugratsche, zwei Cluster-Haken, Rettungsmesser, automatischer Glaskörner, zwei Schutzbrillen, Maßband 3 m, Abroller mit Klebeband und Reinigungstuch.',
          rest: [0.84, 1.12, 0.83, 0, 0, 0], out: [0.72, 1.02, -0.15, 20, 0, 0],
          parts: [
            { name: 'Schutzdeckenset', model: 'edge-covers' },
            { name: 'Glas- und Rettungssäge', model: 'glass-saw' },
            { name: 'Hebeleisen', count: 3, model: 'pry-bars-3' },
            { name: 'Türverkleidungs-Lösehebel', model: 'trim-lever' },
            { name: 'Seitenschneider', model: 'side-cutter' },
            { name: 'Stufenbohrer', model: 'step-drill' },
            { name: 'Seilzugratsche', model: 'rope-ratchet' },
            { name: 'Cluster-Haken', count: 2, model: 'cluster-hooks-2' },
            { name: 'Rettungsmesser', model: 'rescue-knife' },
            { name: 'Glaskörner automatisch', model: 'glass-punch' },
            { name: 'Schutzbrille', count: 2, model: 'safety-goggles-2' },
            { name: 'Maßband 3 m', model: 'tape-measure' },
            { name: 'Klebeband auf Abroller', model: 'packing-tape' },
            { name: 'Reinigungstuch', model: 'cleaning-cloth' }
          ] },
        { name: 'Splitterschutz-Set', count: 1, model: 'splinter-set',
          info: 'Schützt eingeklemmte Personen, wenn mit dem Rettungsgerät gearbeitet wird. In der Tasche sind zwei durchsichtige Schilde, ein rechteckiges und ein dreieckiges, je 60 × 40 cm. Sie werden zwischen Arbeitsbereich und Person gehalten.',
          rest: [1.13, 1.25, 0.83, 0, 0, 0], out: [0.8, 1.5, -0.1, 0, -75, 0],
          parts: [
            { name: 'Schild rechteckig', model: 'splinter-shield-square' },
            { name: 'Schild dreieckig', model: 'splinter-shield-triangle' }
          ] }
      ]
    },
    {
      id: 'G1_10', name: 'Regal unten', face: 'A', opening: [0.06, 0.36, 0.64, 0.98], view: [0.35, 0.95, 0.66, -15],
      items: [
        { name: 'Akkuschrauber', count: 1, model: 'drill-case',
          info: 'Im Koffer liegt auch ein Satz Metallbohrer.',
          rest: [0.15, 0.83, 0.77, 0, 0, 0], out: [0.12, 0.92, -0.35, 0, 35, 0],
          parts: [
            { name: 'Metallbohrer-Set', model: 'metal-drills' }
          ] },
        { name: 'Winkelschleifer', count: 1, model: 'grinder-case',
          info: 'Zum Trennen von Metall. Im Koffer liegen Ersatzscheiben und zwei Schutzbrillen.',
          rest: [0.27, 0.83, 0.77, 0, 0, 0], out: [0.52, 0.92, -0.35, 0, 35, 0],
          parts: [
            { name: 'Ersatzscheiben', model: 'cutting-discs' },
            { name: 'Schutzbrille', count: 2, model: 'safety-goggles-2' }
          ] }
      ]
    },
    {
      id: 'G1_11', name: 'Wand rechts', face: 'A', opening: [1.08, 1.28, 1.5, 2.02], view: [0.72, 1.72, 0.98, -45],
      items: [
        { name: 'Spineboard', count: 1, model: 'spineboard',
          info: 'Brett zum Retten und Tragen verletzter Personen. Der Rücken bleibt darauf ruhig. Dazu gehören das Gurtsystem und die Kopffixierung.',
          rest: [1.24, 1.78, 0.6, 0, -90, 0], out: [0.72, 1.98, -0.15, 0, -40, 0] },
        { name: 'Gurtsystem Spineboard', count: 1, model: 'spider-straps',
          info: 'Gurte in verschiedenen Farben halten die Person auf dem Spineboard fest.',
          rest: [1.19, 1.76, 0.5, 0, -90, 0], out: [0.24, 1.56, -0.35, 0, -30, 0] },
        { name: 'Kopffixierung Spineboard', count: 1, model: 'head-immobilizer',
          info: 'Hält den Kopf der Person auf dem Spineboard ruhig.',
          rest: [1.15, 1.74, 0.2, 0, -90, 0], out: [0.86, 1.4, -0.55, 0, -40, 0] }
      ]
    },
    {
      id: 'G1_12', name: 'Boden links', face: 'A', opening: [0.05, 0.5, 0.03, 0.61], view: [0.35, 0.45, 0.75, -20],
      items: [
        { name: 'Stab-Pack', count: 1, model: 'stab-pack',
          info: 'Klötze und Keile zum Unterbauen, damit ein verunfalltes Fahrzeug nicht wegrutscht oder kippt.',
          rest: [0.27, 0.2, 0.3, 0, 0, 0], out: [0.1, 0.35, -0.45, 0, 20, 0] }
      ]
    },
    {
      id: 'G1_13', name: 'Boden rechts', face: 'A', together: true, opening: [0.54, 1.25, 0.03, 0.61], view: [0.7, 0.55, 0.95, -25],
      items: [
        { name: 'Hydraulischer Rettungssatz', count: 1, model: 'hydraulic-unit',
          info: 'Elektrisches Aggregat mit zwei Schlauchhaspeln. Es treibt Spreizer, Schere und Rettungszylinder mit Öldruck an. Die beiden Rettungszylinder hängen an der Schwenkwand.',
          rest: [0.93, 0.29, 0.3, 0, 0, 0], out: [0.86, 0.32, -0.35, 0, 0, 0] },
        { name: 'Spreizer', count: 1, model: 'rescue-spreader',
          info: 'Drückt Türen und Fahrzeugteile auseinander.',
          rest: [0.9, 0.58, 0.22, 0, 0, 0], out: [0.48, 1.02, -0.5, 0, 0, 0] },
        { name: 'Schere', count: 1, model: 'rescue-cutter',
          info: 'Schneidet Holme und Streben von Fahrzeugen durch.',
          rest: [0.9, 0.58, 0.42, 0, 0, 0], out: [0.62, 0.76, -0.45, 0, 0, 0] }
      ]
    }
  ]
});
