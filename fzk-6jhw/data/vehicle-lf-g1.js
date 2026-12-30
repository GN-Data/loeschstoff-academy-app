// Fahrzeugkunde: Gerätefach G1 auf der Fahrerseite des Löschfahrzeugs 41/1. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// Die Maße sind die des ganzen Fahrzeugs: u auf Seite A ist x + 4,34, d zählt von der Außenseite; Straße bei v = 0.
// Über den unteren Fächern ist das Fahrzeug bis zur Beifahrerseite offen, deshalb sind die Auszüge oben und in der Mitte länger als das halbe Fahrzeug.
// Flaschenzugsatz und Gerätesatz Absturzsicherung sind Platzhalter ohne Inhalt, bis die Geräte erfasst sind (entschieden, 30.12.2026).
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'LF-G1',
  title: 'G1 Fahrerseite vorn',
  vehicle: 'Löschfahrzeug',
  bay: true,
  yaw: -0.3,
  pitch: 0.1,
  infosUnverified: true,
  size: { width: 8.68, height: 3.35, depth: 2.53 },
  body: 'bay-lf-g1',
  rails: [],
  panels: [],
  bars: [],
  shelves: [],
  compartments: [
    {
      id: 'LF-G1_1', name: 'Auszug oben', face: 'A', at: 0.03, opening: [3.55, 5.11, 1.97, 2.5], box: 1.75, carrier: 'slide-lf-g1-top', pull: 0.75, view: [4.35, 2.35, 1.75, -14, 0.42],
      items: [
        { name: 'Auffangwanne aus Kunststoff', count: 2, model: 'tubs-grey-2',
          info: 'Zum Auffangen von Flüssigkeiten. Im Auszug liegen darin die Fluchthauben und die Vakuummatratze.',
          rest: [3.96, 1.99, 0.93, 0, 0, 0], out: [3.75, 2.0, -0.55, 0, 0, 0] },
        { name: 'Fluchthaube', count: 6, model: 'escape-hoods-6',
          info: 'Schützt Personen kurze Zeit vor Brandrauch, wenn sie durch einen verrauchten Bereich gerettet werden. Die roten Taschen liegen in der vorderen Wanne.',
          rest: [3.96, 2.09, 0.505, 0, 0, 0], out: [3.7, 2.8, -0.75, 50, 0, 0] },
        { name: 'Vakuummatratze mit Handpumpe', count: 1, model: 'vacuum-mattress',
          info: 'Auch „Erdnussbett“ genannt. Die Matratze passt sich dem Körper an. Mit der Handpumpe wird die Luft herausgezogen, dann wird sie fest und stellt die Person ruhig.',
          rest: [3.96, 2.15, 1.35, 90, 0, 0], out: [4.3, 2.6, -0.7, 0, 0, 0],
          parts: [
            { name: 'Handpumpe', model: 'hand-pump' }
          ] },
        { name: 'Flaschenzugsatz', count: 1, model: 'pulley-kit-bag',
          info: 'Zum Heben und Ablassen von Lasten und Personen am Seil. Der Inhalt der Tasche wird noch erfasst.',
          rest: [4.74, 2.135, 0.44, 0, 90, 0], out: [4.95, 2.02, -0.85, 0, -15, 0] },
        { name: 'Gerätesatz Absturzsicherung', count: 1, model: 'fall-arrest-sack',
          info: 'Sichert Einsatzkräfte an Stellen, an denen sie abstürzen können. Der Inhalt des Sacks wird noch erfasst.',
          rest: [4.74, 2.155, 1.12, 90, 0, 0], out: [5.05, 2.78, -0.6, 0, 0, 0] }
      ]
    },
    {
      id: 'LF-G1_2', name: 'Auszug Mitte', face: 'A', at: 0.03, opening: [3.55, 5.11, 1.62, 1.95], box: 2.1, carrier: 'slide-lf-g1-middle', pull: 0.75, view: [4.4, 2.1, 1.75, -10, 0.4],
      items: [
        { name: 'Korbtrage mit Zubehör', count: 1, model: 'basket-stretcher',
          info: 'Zum Retten von Personen, auch senkrecht am Seil oder durch enge Stellen. In der Trage liegen die Schaufeltrage, zwei Rettungstücher, die Evakuierungsmatte und das Transportgehänge.',
          rest: [4.62, 1.668, 1.115, 0, -90, 0], out: [4.45, 2.62, -0.9, 35, 0, 0],
          parts: [
            { name: 'Schaufeltrage', model: 'scoop-stretcher' },
            { name: 'Rettungstuch rot', model: 'rescue-cloth-red' },
            { name: 'Rettungstuch alt', model: 'rescue-cloth-white' },
            { name: 'Evakuierungsmatte', model: 'evacuation-mat' },
            { name: 'Transportgehänge', model: 'stretcher-sling' }
          ] },
        { name: 'Krankentrage', count: 2, model: 'stretchers-grey-2',
          info: 'Zusammenlegbare Trage nach DIN 13024 mit Tragetuch.',
          rest: [3.93, 1.69, 1.03, 0, 90, 0], out: [4.2, 2.1, -0.95, 20, 0, 0] },
        { name: 'Kletterhelm', count: 4, model: 'climbing-helmets-4',
          info: 'Industrie-Kletterhelm für Arbeiten in der Höhe und im Seil.',
          rest: [4.235, 1.7, 0.62, 0, 0, 0], out: [4.25, 1.72, -1.0, 15, -75, 0] },
        { name: 'Brechstange', count: 2, model: 'crowbars-2',
          info: 'Zum Hebeln und Aufbrechen. Die Stangen sind 1,5 m lang und liegen ganz links in der Rinne.',
          rest: [3.64, 1.665, 1.0, 90, 0, 0], out: [3.3, 2.05, -0.8, 0, 0, 0] },
        { name: 'Mehrzweckleine', count: 1, model: 'utility-rope',
          info: 'Leine zum Sichern und Ziehen von Gegenständen. Der Beutel liegt oben in der Korbtrage. Sie dient nicht zum Retten oder Selbstretten von Personen.',
          rest: [4.75, 1.878, 0.31, -90, 0, 15], out: [5.3, 1.85, -0.9, 0, 0, 0], on: 0 }
      ]
    },
    {
      id: 'LF-G1_3', name: 'Auszug unten', face: 'A', at: 0.03, opening: [3.55, 5.11, 1.33, 1.6], box: 1.2, carrier: 'slide-lf-g1-bottom', pull: 0.7, view: [4.35, 1.8, 1.7, -10, 0.45],
      items: [
        { name: 'Türöffnungskoffer 1 – Handwerkzeug', count: 1, model: 'door-case-tools',
          info: 'Koffer 1 von 2. Handwerkzeug zum Öffnen verschlossener Türen. Außer den gezeigten Teilen liegen darin auch Lockmastersatz, Zahnarztbesteck, Kanülen, Bohrschablone, Schließzylinder mit Knauf, Türgriff-Vierkant, Saugglocke, Zugschnur, Schlossspray, Baustellenschlüssel, die Vorrichtung zum Öffnen von Fenstern und zwei Werkzeuge für Aufzüge (Bremshebel und Innendreikant).',
          rest: [3.86, 1.434, 0.34, 0, 0, 0], out: [3.7, 1.85, -0.85, 40, 0, 0],
          parts: [
            { name: 'Tasche mit Ziehwerkzeug', model: 'puller-pouch' },
            { name: 'Öffnungsblech', count: 2, model: 'opening-sheets-2' },
            { name: 'Dietrich', count: 10, model: 'lock-picks-10' },
            { name: 'Dreikantschlüssel', model: 'triangle-key' },
            { name: 'Schlüssel mit T-Griff', model: 'key-t-handle' },
            { name: 'Kombizange', model: 'pliers-combi-blue' },
            { name: 'Seitenschneider', model: 'pliers-cut-blue' },
            { name: 'Spitzzange', model: 'pliers-needle' },
            { name: 'Spitzzange gekröpft', model: 'pliers-needle-bent' },
            { name: 'Rohrzange', model: 'pipe-pliers' },
            { name: 'Schlitz-Schraubendreher', count: 5, model: 'screwdrivers-flat-5' },
            { name: 'Kreuz-Schraubendreher', count: 2, model: 'screwdrivers-cross-2' },
            { name: 'Bit-Schraubendreher', model: 'screwdriver-bit' },
            { name: 'Hammer 500 g', model: 'hammer-black' },
            { name: 'Nageleisen', model: 'claw-bar' },
            { name: 'Spachtel', model: 'spatula' },
            { name: 'Holzkeil', count: 6, model: 'wood-wedges-6' },
            { name: 'Schutzbrille', count: 2, model: 'full-view-goggles' }
          ] },
        { name: 'Türöffnungskoffer 2 – Maschine', count: 1, model: 'door-case-machine',
          info: 'Koffer 2 von 2. Darin liegen die Maschinen: Mit Zugschrauben, Akkuschrauber und Einspannvorrichtung wird der Schließzylinder gezogen, mit der Handfräse wird er aufgefräst.',
          rest: [3.86, 1.424, 0.76, 0, 0, 0], out: [3.75, 2.3, -0.7, 40, 0, 0],
          parts: [
            { name: 'Akkuschrauber', model: 'cordless-drill' },
            { name: 'Handfräse', model: 'milling-tool' },
            { name: 'Einspannvorrichtung für Zugschrauben', model: 'cylinder-puller' },
            { name: 'Zugschrauben, Größe 1 bis 3', count: 3, model: 'pull-screws-3' },
            { name: 'Bohrersatz 1–10 mm', model: 'drill-bit-box' },
            { name: 'Bit-Satz mit Ratsche', model: 'bit-ratchet-set' },
            { name: 'Fräser und Schleifköpfe', count: 4, model: 'milling-bits' },
            { name: 'Taschenlampe', model: 'pocket-torch' },
            { name: 'Maulschlüssel schwarz', count: 2, model: 'open-wrenches-2' },
            { name: 'Schutzbrille', model: 'safety-goggles' }
          ] },
        { name: 'Halligan-Tool mit Holzspalthammer', count: 1, model: 'halligan-maul',
          info: 'Zwei Werkzeuge, die zusammengehören. Das Halligan-Tool hat Klaue, Schneide und Dorn und öffnet Türen und Fenster. Mit dem Spalthammer wird es eingeschlagen.',
          rest: [4.235, 1.45, 0.52, 90, 0, 0], out: [4.3, 2.0, -0.9, 0, 0, 0] },
        { name: 'Vorschlaghammer', count: 1, model: 'sledge-hammer',
          info: 'Schwerer Hammer mit langem Stiel zum Einschlagen und Lösen. Er liegt bei den Absperrstangen.',
          rest: [4.945, 1.502, 0.62, -90, 0, 0], out: [4.62, 2.15, -0.7, 0, 0, 0] },
        { name: 'Schlauchpaket C mit Verteiler und Hohlstrahlrohr', count: 1, model: 'hose-pack-c',
          info: 'Oranger C-Schlauch, 30 m lang, in Buchten gelegt und mit Klettgurten gebündelt. Hohlstrahlrohr und Verteiler C-CC sind schon angekuppelt. Das Paket wird im Treppenraum bis vor die Tür getragen.',
          rest: [4.6, 1.39, 0.6, 0, 0, 0], out: [4.85, 1.75, -1.0, 55, 0, 0],
          parts: [
            { name: 'Hohlstrahlrohr C', model: 'hollow-nozzle-red' },
            { name: 'Verteiler C-CC', model: 'manifold-c-cc' }
          ] },
        { name: 'Absperrstangen', count: 10, model: 'barrier-stakes-iron-10',
          info: 'Werden in den Boden gesteckt. Daran hängt das Absperrband.',
          rest: [4.955, 1.42, 0.66, 90, 0, 0], out: [5.25, 2.1, -0.7, 0, 0, 6] },
        { name: 'Abschleppseil mit 2 Schäkeln', count: 1, model: 'tow-cable-box',
          info: 'Stahlseil zum Abschleppen von Fahrzeugen. Es liegt mit den Schäkeln in einer Kiste aus Riffelblech hinter den Türöffnungskoffern.',
          rest: [3.86, 1.346, 1.08, 0, 0, 0], out: [4.35, 2.6, -0.5, 30, 0, 0],
          parts: [
            { name: 'Schäkel', count: 2, model: 'tow-shackles-2' }
          ] }
      ]
    },
    {
      id: 'LF-G1_4', name: 'Ablage links', face: 'A', at: 0.06, opening: [3.55, 3.97, 1.19, 1.32], view: [3.85, 1.3, 0.95, -12, 0.2],
      items: [
        { name: 'Axt', count: 1, model: 'axe-orange',
          info: 'Zum Fällen, Entasten und Spalten von Holz.',
          rest: [3.87, 1.215, 0.6, -90, 0, 0], out: [4.05, 1.35, -0.6, 0, 0, 0] },
        { name: 'Feuerwehraxt', count: 1, model: 'fire-axe',
          info: 'Mit Schneide und Dorn. Zum Aufbrechen von Türen, Verkleidungen und Dächern.',
          rest: [3.72, 1.21, 0.56, -90, 0, 0], out: [3.75, 1.35, -0.6, 0, 0, 0] },
        { name: 'Kabelbinder', count: 1, model: 'cable-ties',
          info: 'Zum Befestigen und Bündeln.',
          rest: [3.595, 1.205, 0.42, -90, 0, 0], out: [3.45, 1.35, -0.6, 0, 0, 0] }
      ]
    },
    {
      id: 'LF-G1_5', name: 'Regal links Mitte', face: 'A', at: 0.06, opening: [3.55, 3.95, 0.87, 1.15], view: [3.85, 1.05, 0.8, -12, 0.2],
      items: [
        { name: 'Werkzeugkoffer Metall', count: 1, model: 'toolbox-blue',
          info: 'Blauer Metallkoffer zum Aufklappen mit Handwerkzeug.',
          rest: [3.75, 0.98, 0.36, 0, 0, 0], out: [3.75, 1.1, -0.6, 0, -30, 0],
          parts: [
            { name: 'Ringschlüssel-Satz', count: 11, model: 'ring-wrenches' },
            { name: 'Gabelschlüssel-Satz', count: 13, model: 'open-wrenches' },
            { name: 'Schlitz-Schraubendreher', count: 4, model: 'screwdrivers-flat-4' },
            { name: 'Kreuz-Schraubendreher', count: 2, model: 'screwdrivers-cross-2' },
            { name: 'Bit-Schraubendreher', model: 'screwdriver-bit' },
            { name: 'Bit-Satz mit Ratsche', model: 'bit-ratchet-set' },
            { name: 'Innensechskant-Satz', model: 'hex-keys' },
            { name: 'Kombizange', count: 2, model: 'pliers-combi-red' },
            { name: 'Seitenschneider', model: 'pliers-cut-red' },
            { name: 'Rundzange', model: 'pliers-round' },
            { name: 'Beißzange', model: 'pliers-pincer' },
            { name: 'Rohrzange', model: 'pipe-pliers' },
            { name: 'Hammer 500 g', model: 'hammer-red' },
            { name: 'Fäustel', model: 'club-hammer' },
            { name: 'Meißel', count: 2, model: 'chisels-2' },
            { name: 'Durchtreiber-Satz', model: 'pin-punches' },
            { name: 'Multimeter', model: 'multimeter' },
            { name: 'Zollstock', model: 'folding-rule' },
            { name: 'Teppichmesser', model: 'cutter-knife' },
            { name: 'Isolierband', model: 'insulating-tapes' },
            { name: 'Schlauchschellen', model: 'hose-clamps' }
          ] }
      ]
    },
    {
      id: 'LF-G1_6', name: 'Regal links unten', face: 'A', at: 0.06, opening: [3.55, 3.95, 0.47, 0.84], view: [3.85, 0.7, 0.8, -12, 0.15],
      items: [
        { name: 'Digitalfunk-Repeaterkoffer', count: 1, model: 'repeater-case',
          info: 'Verstärkt den Digitalfunk in Gebäuden mit schlechtem Empfang. Im Koffer liegen zwei Akkus, Lautsprecher, Handhörer, Ladegerät, Kofferantenne und Stromkabel.',
          rest: [3.76, 0.645, 0.32, 0, 0, 0], out: [3.75, 0.75, -0.6, 0, -35, 0],
          parts: [
            { name: 'Akku', count: 2, model: 'repeater-batteries-2' },
            { name: 'Lautsprecher', model: 'repeater-speaker' },
            { name: 'Handhörer', model: 'repeater-handset' },
            { name: 'Ladegerät', model: 'repeater-charger' },
            { name: 'Kofferantenne', model: 'repeater-antenna' },
            { name: 'Stromkabel', model: 'mains-cable' }
          ] }
      ]
    },
    {
      id: 'LF-G1_7', name: 'Unten Mitte', face: 'A', at: 0.06, opening: [3.98, 4.55, 0.47, 1.18], view: [4.3, 0.85, 1.0, -8, 0.12],
      items: [
        { name: 'Akkulüfter', count: 1, model: 'fan-trolley',
          info: 'Überdrucklüfter mit Akku auf Rädern. Er drückt Luft in das Gebäude, damit der Rauch durch die Abluftöffnung entweicht. Auch mit Netzstrom möglich.',
          rest: [4.265, 0.815, 0.36, 0, 0, 0], out: [4.3, 0.85, -0.7, 0, -20, 0] }
      ]
    },
    {
      id: 'LF-G1_8', name: 'Unten rechts', face: 'A', at: 0.06, opening: [4.57, 5.1, 0.47, 1.18], view: [4.75, 1.0, 0.95, -14, 0.35],
      items: [
        { name: 'Kiste Rüstholz', count: 1, model: 'wood-crate',
          info: 'Holzkeile mit Loch, Kanthölzer und Rundhölzer zum Unterbauen und Abstützen. Oben auf dem Holz liegen die weißen Unterlegkeile.',
          rest: [4.83, 0.472, 0.36, 0, 0, 0], out: [4.7, 0.65, -0.6, 0, -15, 0] },
        { name: 'Unterlegkeil THL', count: 2, model: 'wheel-chocks-white-2',
          info: 'Weiße Keile aus Kunststoff. Sie sichern Fahrzeuge bei der technischen Hilfeleistung gegen Wegrollen und liegen lose auf dem Rüstholz.',
          rest: [4.84, 0.965, 0.2, 6, 0, 0], out: [5.0, 1.32, -0.6, 0, -20, 0], on: 0 }
      ]
    }
  ]
});
