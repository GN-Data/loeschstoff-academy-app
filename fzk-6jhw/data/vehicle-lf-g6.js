// Fahrzeugkunde: Gerätefach G6 hinten auf der Beifahrerseite des Löschfahrzeugs 41/1.
// Haspel mit Schlauch und Strahlrohr ist fest verbaut und wird nicht abgefragt. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// Die Maße sind die des ganzen Fahrzeugs: u auf Seite B ist 4,34 - x, d zählt von der Außenseite; Straße bei v = 0.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'LF-G6',
  title: 'G6 Beifahrerseite hinten',
  vehicle: 'Löschfahrzeug',
  bay: true,
  yaw: 2.84,
  pitch: 0.1,
  infosUnverified: true,
  size: { width: 8.68, height: 3.35, depth: 2.53 },
  body: 'bay-lf-g6',
  rails: [],
  panels: [],
  bars: [],
  shelves: [],
  compartments: [
    {
      id: 'LF-G6_1', name: 'Ablage links', face: 'B', at: 0.06, opening: [1.12, 1.64, 1.72, 1.95], view: [1.4, 1.85, 0.85, 10, 0.4],
      items: [
        { name: 'Seilschlauchhalter', count: 5, model: 'rope-hose-holders-5',
          info: 'Kurzes Seil mit Schlaufe und Holzknebel. Damit wird eine Schlauchleitung festgebunden und vom Zug entlastet.',
          rest: [1.39, 1.75, 0.45, 0, 0, 0], out: [1.55, 1.95, -0.55, 0, 0, 0] },
        { name: 'Schlüssel für Überflurhydrant', count: 1, model: 'hydrant-key',
          info: 'Öffnet und schließt einen Überflurhydranten und die Deckkapseln an seinen Abgängen.',
          rest: [1.38, 1.74, 0.16, 90, 0, 0], out: [1.4, 2.05, -0.55, 0, 0, -10] },
        { name: 'Kupplungsschlüssel', count: 2, model: 'coupling-wrenches-2',
          info: 'Zum Festziehen und Lösen von Storz-Kupplungen.',
          rest: [1.38, 1.74, 0.27, 90, 0, 0], out: [1.2, 1.8, -0.55, 0, 0, 0] }
      ]
    },
    {
      id: 'LF-G6_2', name: 'Schlauchfächer unten links', face: 'B', at: 0.06, opening: [1.14, 1.63, 1.09, 1.69], view: [1.4, 1.4, 0.95, 10, 0.1],
      items: [
        { name: 'Druckschlauch B 20 m', count: 4, model: 'hose-rolls-4',
          info: 'B-Schlauch, zum Rollen doppelt gelegt. Die hellen Schläuche sind älter, die gelben neuer. Jede Rolle steht in ihrem eigenen Fach und ist mit einem Gurt gesichert.',
          rest: [1.384, 1.35, 0.4, 0, 0, 0], out: [1.35, 1.45, -0.55, 0, 25, 0] }
      ]
    },
    {
      id: 'LF-G6_3', name: 'Ablage Mitte oben', face: 'B', at: 0.06, opening: [1.7, 1.93, 2.0, 2.55], view: [1.82, 2.25, 0.8, 10, 0.25],
      items: [
        { name: 'Schaumaufsatz für Hohlstrahlrohr', count: 1, model: 'foam-attachment',
          info: 'Wird vorn auf das Hohlstrahlrohr gesetzt. Er mischt Luft in das Wasser mit Schaummittel, so entsteht Löschschaum.',
          rest: [1.83, 2.15, 0.235, 0, 0, 0], out: [1.65, 2.25, -0.55, 25, 0, 0] },
        { name: 'Hydroschild C', count: 1, model: 'hydro-shield',
          info: 'Erzeugt eine breite Wand aus Wasser. Sie schirmt Hitze ab und schützt zum Beispiel Nachbargebäude.',
          rest: [1.82, 2.15, 0.52, 0, 0, 0], out: [1.98, 2.25, -0.55, 0, 0, 0] }
      ]
    },
    {
      id: 'LF-G6_4', name: 'Auszug Feuerlöscher', face: 'B', at: 0.04, opening: [1.65, 1.89, 1.09, 1.96], box: 0.6, carrier: 'slide-lf-g6-extinguishers', pull: 0.5, view: [1.8, 1.55, 1.1, 22, 0.15],
      items: [
        { name: 'Feuerlöscher AB Schaum 6 l', count: 1, model: 'extinguisher-foam',
          info: 'Für brennbare feste Stoffe wie Holz und Papier (Brandklasse A) und für brennbare Flüssigkeiten (Brandklasse B).',
          rest: [1.78, 1.31, 0.2, 0, 0, 0], out: [1.6, 1.5, -0.95, 0, 0, 0] },
        { name: 'Feuerlöscher ABC Pulver 6 kg', count: 1, model: 'extinguisher-powder',
          info: 'Für brennbare feste Stoffe, Flüssigkeiten und Gase (Brandklassen A, B und C). Das Pulver verschmutzt die Umgebung stark.',
          rest: [1.78, 1.3, 0.48, 0, 0, 0], out: [2.0, 1.5, -0.95, 0, 0, 0] }
      ]
    },
    {
      id: 'LF-G6_5', name: 'Auszugswand, linke Seite', face: 'B', at: 0.04, opening: [1.92, 2.08, 1.09, 2.52], box: 0.6, carrier: 'slide-lf-g6-left', pull: 0.7, view: [1.95, 1.85, 1.35, -58, 0.05],
      items: [
        { name: 'Hohlstrahlrohr C', count: 3, model: 'hollow-nozzles-c-3',
          info: 'Gibt Wasser als Vollstrahl oder Sprühstrahl ab. Der Bügel öffnet und schließt den Durchfluss.',
          rest: [2.0, 2.04, 0.316, 0, 0, 0], out: [1.75, 2.1, -0.95, 0, -60, 0] },
        { name: 'Feuerlöscher CO₂ 5 kg', count: 1, model: 'extinguisher-co2',
          info: 'Für brennbare Flüssigkeiten (Brandklasse B). Kohlendioxid löscht ohne Rückstände. In engen Räumen besteht Erstickungsgefahr.',
          rest: [1.945, 1.36, 0.56, 0, 0, 0], out: [1.6, 1.5, -0.7, 0, -40, 0] },
        { name: 'Zumischer Z4 R', count: 1, model: 'foam-inductor',
          info: 'Saugt Schaummittel aus dem Kanister an und mischt es in das Löschwasser. Am Drehknopf wird der Anteil eingestellt.',
          rest: [2.0, 1.34, 0.16, 0, -90, 0], out: [1.75, 1.45, -1.0, 0, -50, 0] },
        { name: 'Schachthaken', count: 2, model: 'manhole-hooks-chain-2',
          info: 'Damit werden Schachtdeckel und Gullyroste angehoben. Die Spitze greift in die Öffnung, gezogen wird am Griff. Die beiden Haken sind mit einer Kette verbunden.',
          rest: [2.05, 1.42, 0.37, 0, -90, 0], out: [1.65, 1.95, -0.7, 0, -50, 0] }
      ]
    },
    {
      id: 'LF-G6_6', name: 'Auszugswand, rechte Seite', face: 'B', at: 0.04, opening: [2.085, 2.245, 1.09, 2.4], box: 0.6, carrier: 'slide-lf-g6-right', pull: 0.7, view: [2.2, 1.85, 1.35, 58, 0.05],
      items: [
        { name: 'Mehrzweckstrahlrohr BM mit Stützkrümmer', count: 2, model: 'nozzles-bm-2',
          info: 'Gibt mehr Wasser ab als ein C-Rohr. Der rote Stützkrümmer leitet den Rückstoß zum Boden ab und macht das Rohr leichter zu halten.',
          rest: [2.165, 1.89, 0.3, 0, 90, 0], out: [2.5, 2.2, -0.85, 0, 50, 30] },
        { name: 'Übergangsstück B-C', count: 1, model: 'adapter-b-c',
          info: 'Verbindet eine B-Kupplung mit einer C-Kupplung.',
          rest: [2.175, 1.91, 0.16, 0, 90, 0], out: [2.4, 1.9, -1.0, 0, 40, 0] },
        { name: 'Kugelabsperrhahn B', count: 1, model: 'ball-valve',
          info: 'Absperrhahn mit einer B-Kupplung an jedem Ende. Er wird in eine Schlauchleitung eingesetzt. Mit dem Hebel lässt sich der Wasserfluss sperren und wieder öffnen.',
          rest: [2.17, 1.48, 0.2, 0, 90, 0], out: [2.45, 1.55, -0.95, 0, 30, 0] },
        { name: 'Kugelabsperrhahn C mit Übergangsstück C-D', count: 1, model: 'ball-valve-c-d',
          info: 'Absperrhahn mit C-Kupplungen. Mit dem Übergangsstück lässt sich ein D-Schlauch anschließen.',
          rest: [2.16, 1.75, 0.5, 0, 90, 0], out: [2.7, 1.8, -0.75, 0, 40, 0] },
        { name: 'Rückflussverhinderer', count: 1, model: 'check-valve',
          info: 'Verhindert, dass Löschwasser in das Trinkwassernetz zurückfließt. Der Pfeil zeigt die Fließrichtung.',
          rest: [2.165, 1.24, 0.16, 0, 0, 0], out: [2.35, 1.25, -1.0, 0, 30, 0] },
        { name: 'Feuerlöschdecke', count: 1, model: 'fire-blanket',
          info: 'Zum Abdecken und Ersticken kleiner Brände. Sie liegt gefaltet in einer Folie.',
          rest: [2.165, 1.3, 0.456, 0, 0, 90], out: [2.75, 1.35, -0.75, 50, 0, 0] },
        { name: 'Wasserhahn Hygienearmatur', count: 1, model: 'hygiene-tap',
          info: 'Wird an eine Kupplung angeschlossen und liefert Wasser zum Händewaschen an der Einsatzstelle.',
          rest: [2.18, 1.6, 0.5, 0, 90, 0], out: [2.75, 1.6, -0.8, 0, 20, 0] }
      ]
    },
    {
      id: 'LF-G6_7', name: 'Seitenwand rechts oben', face: 'B', at: 0.06, opening: [2.1, 2.25, 2.41, 2.55], view: [2.12, 2.4, 0.7, 8, -0.12],
      items: [
        { name: 'Handkurbel für die Schnellangriffshaspel', count: 1, model: 'hand-crank',
          info: 'Damit lässt sich der Schlauch der Haspel von Hand aufwickeln, wenn der Antrieb ausfällt.',
          rest: [2.225, 2.45, 0.3, 180, 90, 0], out: [2.1, 2.45, -0.55, 0, 0, 0] }
      ]
    }
  ]
});
